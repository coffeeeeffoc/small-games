import { sql } from 'drizzle-orm';
import { createHash } from 'node:crypto';
import type { openDatabase } from '@coffeeeeffoc/service-kit';
import { CompetitionError } from '../competition/types.js';
import { createClubStore } from './community.js';
import { createRankings, recordDuelRound } from './rankings.js';
import { roomMs } from './room-setup.js';
import { createCarromRooms, offlineMs } from './rooms.js';
import type { Engine, Level, Repository, Room } from './types.js';
import { assertGameControl, gamePolicy, type CompetitionControl } from '../competition/control.js';
import { assertResourceAuth } from '../competition/auth.js';

type Database = ReturnType<typeof openDatabase>['db'];
const insertRoom = (room: Room) =>
  sql`insert into runtime.competition_rooms values(${room.code},${JSON.stringify(room)}::jsonb,${room.deadline})`;
/** Reuse durable room storage and identity; serialize every mutation under a row lock. */
export function createCarromStore(
  db: Database,
  engine: Engine,
  levels: Level[],
  now = Date.now,
  control?: CompetitionControl,
) {
  const repository: Repository = {
    async name(playerId) {
      const rows = await db.execute(
        sql`select carrom_public_id, coalesce(display_name,'棋友') as name from runtime.competition_players where id=${playerId}`,
      );
      if (!rows[0]) throw new CompetitionError('SESSION_EXPIRED', 401);
      return { name: String(rows[0].name), publicId: String(rows[0].carrom_public_id) };
    },
    async create(room, auth) {
      await db.transaction(async (tx) => {
        const policy = await gamePolicy(control, tx, 'carrom-club');
        assertGameControl(policy, policy?.killEpoch, true);
        if (auth) await assertResourceAuth(tx, auth, room.game, now());
        room.killEpoch = policy?.killEpoch ?? 0;
        await tx.execute(insertRoom(room));
      });
    },
    async mutate(code, change, operation, input, playerId, auth, createMatch) {
      return db.transaction(async (tx) => {
        const policy =
          operation === 'leave' ? undefined : await gamePolicy(control, tx, 'carrom-club');
        // Community invitations and emotes take identity before the room lock too.
        if (auth) await assertResourceAuth(tx, auth, 'carrom-club', now());
        // Select and claim the seat in the same transaction as a code-based join.
        // Generic competition rooms share the game id, but have a different version.
        if (code === null) {
          assertGameControl(policy, policy?.killEpoch, true);
          // Row locks cannot protect an empty pool. Serialize matching per engine
          // version so a concurrent player sees the waiting host after commit.
          await tx.execute(
            sql`select pg_advisory_xact_lock(hashtext('carrom-match'), ${engine.multiplayerVersion}::int)`,
          );
          // A committed join can lose its reply. Recover the same seat even if the
          // table is now full. The identity lock serializes simultaneous retries.
          const previous = await tx.execute(sql`
            select code from runtime.competition_rooms
            where data->>'game'='carrom-club' and data->>'version'=${String(engine.multiplayerVersion)}
              and data->>'quickMatch'='true' and data->>'status' in ('waiting','playing') and expires_at>${now()}
              and coalesce((data->>'killEpoch')::bigint,0)=${policy?.killEpoch ?? 0}
              and exists (select 1 from jsonb_array_elements(data->'players') p where (p->>'lastSeen')::bigint > ${now() - roomMs})
              and data->'players' @> ${JSON.stringify([{ id: playerId, matched: true }])}::jsonb
            limit 1 for update`);
          if (previous[0]) code = String(previous[0].code);
        }
        const rows = await tx.execute(
          code === null
            ? sql`
          select data from runtime.competition_rooms
          where data->>'game'='carrom-club' and data->>'version'=${String(engine.multiplayerVersion)}
            and data->>'status'='waiting' and expires_at>${now()}
            and coalesce((data->>'killEpoch')::bigint,0)=${policy?.killEpoch ?? 0}
            and data->>'quickMatch'='true' and data->>'passwordHash' is null and data->>'inviteOnly' is distinct from 'true'
            and (${(input?.rulesRevision ?? 1) >= 2} or data->'settings'->>'mode' in ('singles','doubles','colors'))
            and jsonb_array_length(data->'players') between 1 and (data->'settings'->>'maxPlayers')::int - 1
            and not exists (select 1 from jsonb_array_elements(data->'players') p
              where p->>'id'=${playerId} or coalesce((p->>'lastSeen')::bigint,0)<=${now() - offlineMs})
          order by random() limit 1 for update`
            : sql`select data from runtime.competition_rooms where code=${code} for update`,
        );
        if (!rows[0]) {
          if (code !== null || !createMatch)
            throw new CompetitionError('INVITATION_NOT_FOUND', 404);
          const waiting = createMatch();
          waiting.killEpoch = policy?.killEpoch ?? 0;
          const result = change(waiting);
          await tx.execute(insertRoom(waiting));
          return result;
        }
        const room = rows[0].data as Room;
        if (room.game !== 'carrom-club') throw new CompetitionError('WRONG_GAME');
        const finishedRead = operation === 'get' && room.status === 'finished';
        const shotHash =
          operation === 'shoot'
            ? createHash('sha256')
                .update(
                  JSON.stringify({
                    round: input?.round,
                    expectedTurnNumber: input?.expectedTurnNumber,
                    shot: input?.shot,
                  }),
                )
                .digest('hex')
            : undefined;
        const duplicate =
          shotHash &&
          room.players.some(
            (member) =>
              member.id === playerId && member.seq === input?.seq && member.lastHash === shotHash,
          );
        if (operation !== 'leave' && !duplicate && !finishedRead)
          assertGameControl(
            policy,
            room.killEpoch ?? 0,
            ['join', 'ready', 'start', 'rematch'].includes(operation ?? ''),
          );
        const previouslySettled = room.settledRound;
        const result = change(room);
        if (duplicate || finishedRead) return result;
        await recordDuelRound(tx, room, previouslySettled);
        await tx.execute(
          sql`update runtime.competition_rooms set data=${JSON.stringify(room)}::jsonb,expires_at=${room.deadline} where code=${room.code}`,
        );
        return result;
      });
    },
  };
  return {
    ...createCarromRooms(repository, engine, levels, now),
    club: createClubStore(db, now, control),
    rankings: createRankings(db, now, control),
  };
}
