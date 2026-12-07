import { sql } from 'drizzle-orm';
import { z } from 'zod';
import type { openDatabase } from '@coffeeeeffoc/service-kit';
import type { FastifyInstance } from 'fastify';
import { assertResourceAuth, playerIdOf, type PlayerAuth } from '../competition/auth.js';
import { assertGameControl, gamePolicy, type CompetitionControl } from '../competition/control.js';
import { publicProfile } from '../competition/profile.js';
import { chatSendSchema } from '../competition/night-chat-input.js';
import { CompetitionError } from '../competition/types.js';

type Database = ReturnType<typeof openDatabase>['db'];
type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];
const game = 'carrom-club';
const post = chatSendSchema.refine((input) => !!input.text && !input.roomCode);
const action = z
  .object({ playerId: z.uuid(), action: z.enum(['request', 'accept', 'decline']) })
  .strict();

export function createClubStore(db: Database, now: () => number, control?: CompetitionControl) {
  const access = async (tx: Tx, auth: PlayerAuth) => {
    const policy = await gamePolicy(control, tx, game);
    assertGameControl(policy, policy?.killEpoch, true);
    await assertResourceAuth(tx, auth, game, now());
  };
  const person = (row: Record<string, unknown>) => ({
    id: String(row.id),
    name: publicProfile(row).nickname,
  });
  return {
    async lobby(auth: PlayerAuth) {
      return db.transaction(async (tx) => {
        await access(tx, auth);
        const owner = playerIdOf(auth);
        const [me] = await tx.execute(
          sql`select id,display_name from runtime.competition_players where id=${owner}`,
        );
        if (!me) throw new CompetitionError('SESSION_EXPIRED', 401);
        const rows =
          await tx.execute(sql`select m.seq,m.body,m.created_at,m.recipient_id,p.id,p.display_name
          from runtime.carrom_club_messages m join runtime.competition_players p on p.id=m.player_id
          where (m.recipient_id is null or m.recipient_id=${owner} or m.player_id=${owner})
          and m.created_at>=${now() - 7 * 86400000} order by m.seq desc limit 50`);
        const relations = await tx.execute(sql`select p.id,p.display_name,f.accepted,f.requested_by
          from runtime.carrom_club_friends f join runtime.competition_players p
          on p.id=case when f.player_a=${owner} then f.player_b else f.player_a end
          where f.player_a=${owner} or f.player_b=${owner} order by f.created_at desc`);
        return {
          me: person(me),
          messages: rows.map((r) => ({
            id: String(r.seq),
            playerId: String(r.id),
            name: publicProfile(r).nickname,
            text: String(r.body),
            recipientId: r.recipient_id ? String(r.recipient_id) : null,
            createdAt: Number(r.created_at),
          })),
          friends: relations.filter((r) => r.accepted).map(person),
          incoming: relations.filter((r) => !r.accepted && r.requested_by !== owner).map(person),
          outgoing: relations.filter((r) => !r.accepted && r.requested_by === owner).map(person),
        };
      });
    },
    async post(auth: PlayerAuth, value: unknown) {
      const input = post.parse(value),
        owner = playerIdOf(auth);
      return db.transaction(async (tx) => {
        // Serialize per sender across Runtime replicas; retries reuse the original message.
        await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${owner},7142909))`);
        await access(tx, auth);
        const [old] = await tx.execute(
          sql`select seq,body,recipient_id from runtime.carrom_club_messages where player_id=${owner} and request_id=${input.requestId}`,
        );
        if (old) {
          if (old.body !== input.text || old.recipient_id !== (input.recipientId ?? null))
            throw new CompetitionError('SEQUENCE_CONFLICT');
          return { id: String(old.seq) };
        }
        if (input.recipientId) {
          const [a, b] = [owner, input.recipientId].sort();
          const [relation] = await tx.execute(
            sql`select 1 from runtime.carrom_club_friends where player_a=${a} and player_b=${b} and accepted for share`,
          );
          if (!relation) throw new CompetitionError('RECIPIENT_UNAVAILABLE', 422);
        }
        const [recent] = await tx.execute(
          sql`select 1 from runtime.carrom_club_messages where player_id=${owner} and created_at>${now() - 3000} limit 1`,
        );
        if (recent) throw new CompetitionError('CHAT_RATE_LIMIT', 429);
        const [item] =
          await tx.execute(sql`insert into runtime.carrom_club_messages(player_id,request_id,recipient_id,body,created_at)
          values(${owner},${input.requestId},${input.recipientId ?? null},${input.text},${now()}) returning seq`);
        return { id: String(item!.seq) };
      });
    },
    async friend(auth: PlayerAuth, value: unknown) {
      const input = action.parse(value),
        owner = playerIdOf(auth),
        peer = input.playerId;
      if (owner === peer) throw new CompetitionError('RECIPIENT_UNAVAILABLE', 422);
      const [a, b] = [owner, peer].sort();
      return db.transaction(async (tx) => {
        // Lock in stable UUID order so simultaneous invitations and roster limits agree.
        for (const id of [a!, b!])
          await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${id},7142910))`);
        await access(tx, auth);
        const [target] = await tx.execute(
          sql`select 1 from runtime.player_game_access where player_id=${peer} and game=${game}`,
        );
        if (!target) throw new CompetitionError('RECIPIENT_UNAVAILABLE', 422);
        const [old] = await tx.execute(
          sql`select requested_by,accepted from runtime.carrom_club_friends where player_a=${a} and player_b=${b}`,
        );
        if (input.action === 'request') {
          if (!old) {
            const [count] =
              await tx.execute(sql`select count(*) filter(where player_a=${owner} or player_b=${owner})::int as mine,
              count(*) filter(where player_a=${peer} or player_b=${peer})::int as theirs
              from runtime.carrom_club_friends where player_a in (${a}::uuid,${b}::uuid) or player_b in (${a}::uuid,${b}::uuid)`);
            if (Number(count!.mine) >= 200 || Number(count!.theirs) >= 200)
              throw new CompetitionError('FRIEND_LIMIT', 422);
            await tx.execute(
              sql`insert into runtime.carrom_club_friends values(${a},${b},${owner},false,${now()})`,
            );
          }
        } else if (input.action === 'accept' && old?.accepted) {
          return { ok: true };
        } else {
          if (!old || old.accepted || old.requested_by === owner)
            throw new CompetitionError('FRIEND_REQUEST_NOT_FOUND', 404);
          if (input.action === 'accept')
            await tx.execute(
              sql`update runtime.carrom_club_friends set accepted=true where player_a=${a} and player_b=${b}`,
            );
          else
            await tx.execute(
              sql`delete from runtime.carrom_club_friends where player_a=${a} and player_b=${b}`,
            );
        }
        return { ok: true };
      });
    },
  };
}

export function registerClubRoutes(
  routes: FastifyInstance,
  store: ReturnType<typeof createClubStore>,
  player: (authorization: string | undefined) => Promise<PlayerAuth>,
) {
  routes.get('/carrom/club', async (request) =>
    store.lobby(await player(request.headers.authorization)),
  );
  const options = { bodyLimit: 2048, config: { rateLimit: { max: 30, timeWindow: '1 minute' } } };
  routes.post('/carrom/club/messages', options, async (request) =>
    store.post(await player(request.headers.authorization), request.body),
  );
  routes.post('/carrom/club/friends', options, async (request) =>
    store.friend(await player(request.headers.authorization), request.body),
  );
}
