import { clubRoomClosed } from './room-setup.js';
import { clubBoard } from './rankings.js';
import { createCarromWallet, assertCarromSticker, bulletinCoins } from './wallet.js';
import type { CarromAnnouncement, ClubGame, openDatabase } from '@coffeeeeffoc/service-kit';
import type { Room } from './types.js';
import { sql } from 'drizzle-orm';
import { emoteSchema, roomCodeSchema, clubPostSchema, friendActionSchema } from './club-input.js';
import { courtyardVersion } from '../competition/courtyard-release.js';
import { flightVersion } from '../competition/nullrange-release.js';
import { assertResourceAuth, playerIdOf, type PlayerAuth } from '../competition/auth.js';
import { assertGameControl, gamePolicy, type CompetitionControl } from '../competition/control.js';
import { publicProfile } from '../competition/profile.js';
import { CompetitionError } from '../competition/types.js';

type Database = ReturnType<typeof openDatabase>['db'];
type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];

const presenceTTL = 90_000;

export function createClubStore(
  db: Database,
  now: () => number,
  control?: CompetitionControl,
  game: ClubGame = 'carrom-club',
  version?: string,
  roomSize?: (mode?: string) => number,
) {
  const access = async (tx: Tx, auth: PlayerAuth) => {
    const policy = await gamePolicy(control, tx, game);
    assertGameControl(policy, policy?.killEpoch, true);
    await assertResourceAuth(tx, auth, game, now());
  };
  const touch = (tx: Tx, owner: string) =>
    tx.execute(
      sql`insert into runtime.carrom_presence(game,player_id,seen_at) values(${game},${owner},${now()})
    on conflict(game,player_id) do update set seen_at=greatest(runtime.carrom_presence.seen_at,excluded.seen_at)
    where runtime.carrom_presence.seen_at < excluded.seen_at - 10000`,
    );
  async function memberRoom(tx: Tx, code: string, auth: PlayerAuth) {
    const policy = await gamePolicy(control, tx, game);
    await assertResourceAuth(tx, auth, game, now());
    const [row] = await tx.execute(
      sql`select data from runtime.competition_rooms where code=${code} for share`,
    );
    const room = row?.data as Room | undefined;
    if (room?.game !== game || !room.players.some((p) => p.id === playerIdOf(auth)))
      throw new CompetitionError('NOT_A_MEMBER', 403);
    assertGameControl(policy, room.killEpoch ?? 0);
    if (clubRoomClosed(room, now())) throw new CompetitionError('MATCH_CLOSED');
    return room;
  }
  const person = (row: Record<string, unknown>) => ({
    id: String(row.id),
    name: publicProfile(row).nickname,
    publicId: String(row.carrom_public_id),
  });
  return {
    wallet: createCarromWallet(db, now, control, game),
    async board(auth: PlayerAuth, query: unknown, build?: unknown) {
      return db.transaction(async (tx) => {
        await access(tx, auth);
        if (!version) throw new CompetitionError('BOARD_UNAVAILABLE', 404);
        return clubBoard(
          tx,
          game,
          courtyardVersion(game, build) ?? flightVersion(game, build) ?? version,
          playerIdOf(auth),
          query,
        );
      });
    },
    async presence(auth: PlayerAuth) {
      return db.transaction(async (tx) => {
        await access(tx, auth);
        await touch(tx, playerIdOf(auth));
        return { ok: true };
      });
    },
    async lobby(auth: PlayerAuth, build?: unknown) {
      return db.transaction(async (tx) => {
        await access(tx, auth);
        const owner = playerIdOf(auth);
        await touch(tx, owner);
        const [me] = await tx.execute(sql`select p.id,p.display_name,p.carrom_public_id,
          coalesce(t.points,0) as points from runtime.competition_players p
          left join ${game === 'carrom-club' ? sql`runtime.carrom_duel_totals` : sql`(select player_id,score as points from runtime.competition_best where board=${game + ':' + (courtyardVersion(game, build) ?? flightVersion(game, build) ?? version)})`} t on t.player_id=p.id where p.id=${owner}`);
        if (!me) throw new CompetitionError('SESSION_EXPIRED', 401);
        const recent = now() - 7 * 86400000;
        const feed = async (direct: boolean) => {
          const where = direct
            ? sql`m.recipient_id is not null and (m.recipient_id=${owner} or m.player_id=${owner})`
            : sql`m.recipient_id is null`;
          const rows =
            await tx.execute(sql`select m.seq,m.body,m.created_at,m.recipient_id,m.room_code,m.sticker,
            p.id,p.display_name,p.carrom_public_id,
            r.display_name as recipient_name,r.carrom_public_id as recipient_number
            from runtime.carrom_club_messages m join runtime.competition_players p on p.id=m.player_id
            left join runtime.competition_players r on r.id=m.recipient_id
            where m.game=${game} and (${where}) and m.created_at>=${recent} order by m.seq desc limit 50`);
          return rows.map((r) => ({
            ...person(r),
            id: String(r.seq),
            playerId: String(r.id),
            text: String(r.body),
            sticker: r.sticker ?? null,
            roomCode: r.room_code ? String(r.room_code) : null,
            recipientId: r.recipient_id ? String(r.recipient_id) : null,
            recipientName: r.recipient_id
              ? publicProfile({ display_name: r.recipient_name }).nickname
              : null,
            recipientPublicId: r.recipient_number ? String(r.recipient_number) : null,
            createdAt: Number(r.created_at),
          }));
        };
        const publicMessages = await feed(false),
          inbox = await feed(true);
        const online =
          await tx.execute(sql`select p.id,p.display_name,p.carrom_public_id, count(*) over() as total
          from runtime.carrom_presence s join runtime.competition_players p on p.id=s.player_id
          where s.game=${game} and s.seen_at>${now() - presenceTTL} and s.player_id<>${owner}
          order by s.seen_at desc,p.id limit 100`);
        const relations =
          await tx.execute(sql`select p.id,p.display_name,p.carrom_public_id,f.accepted,f.requested_by
          from runtime.carrom_club_friends f join runtime.competition_players p
          on p.id=case when f.player_a=${owner} then f.player_b else f.player_a end
          where f.game=${game} and (f.player_a=${owner} or f.player_b=${owner}) order by f.created_at desc`);
        const [bulletin] = await tx.execute(
          sql`select announcements from carrom_operations.game_published where game=${game}`,
        );
        const announcements = (bulletin!.announcements as CarromAnnouncement[]).filter(
          (a) => a.enabled && a.startsAt <= now() && (a.endsAt === undefined || now() < a.endsAt),
        );
        return {
          me: { ...person(me), points: Number(me.points) },
          onlineCount: Number(online[0]?.total ?? 0) + 1,
          online: online.map(person),
          publicMessages,
          inbox,
          announcements: announcements.map((item) => ({
            ...item,
            coins: bulletinCoins(item, now()),
          })),
          messages: [...publicMessages, ...inbox]
            .sort((a, b) => (BigInt(a.id) > BigInt(b.id) ? -1 : 1))
            .slice(0, 50),
          friends: relations.filter((r) => r.accepted).map(person),
          incoming: relations.filter((r) => !r.accepted && r.requested_by !== owner).map(person),
          outgoing: relations.filter((r) => !r.accepted && r.requested_by === owner).map(person),
        };
      });
    },
    async post(auth: PlayerAuth, value: unknown) {
      const input = clubPostSchema.parse(value),
        owner = playerIdOf(auth);
      return db.transaction(async (tx) => {
        // Serialize per sender across Runtime replicas; retries reuse the original message.
        await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${owner},7142909))`);
        await access(tx, auth);
        const [old] = await tx.execute(
          sql`select seq,body,recipient_id,room_code,sticker from runtime.carrom_club_messages where game=${game} and player_id=${owner} and request_id=${input.requestId}`,
        );
        if (old) {
          if (
            old.sticker !== (input.sticker ?? null) ||
            old.room_code !== (input.roomCode ?? null) ||
            old.body !== input.text ||
            old.recipient_id !== (input.recipientId ?? null)
          )
            throw new CompetitionError('SEQUENCE_CONFLICT');
          return { id: String(old.seq) };
        }
        if (input.sticker && input.sticker !== 'hello')
          await assertCarromSticker(tx, owner, now(), game);
        if (input.roomCode) {
          const room = await memberRoom(tx, input.roomCode, auth);
          if (
            (game !== 'carrom-club' &&
              !input.recipientId &&
              (!('visibility' in room) || room.visibility !== 'public' || room.passwordHash)) ||
            room.quickMatch ||
            room.status !== 'waiting' ||
            room.players.length >=
              (game === 'carrom-club'
                ? room.settings.maxPlayers
                : (roomSize?.(
                    'mode' in room && typeof room.mode === 'string' ? room.mode : undefined,
                  ) ?? 2))
          )
            throw new CompetitionError('INVITATION_UNAVAILABLE', 422);
        }
        if (input.recipientId) {
          if (input.recipientId === owner) throw new CompetitionError('RECIPIENT_UNAVAILABLE', 422);
          const [a, b] = [owner, input.recipientId].sort();
          const [relation] = await tx.execute(
            sql`select 1 from runtime.carrom_club_friends where game=${game} and player_a=${a} and player_b=${b} and accepted for share`,
          );
          if (!relation) {
            const [available] = await tx.execute(sql`select 1 from runtime.carrom_presence
              where game=${game} and player_id=${input.recipientId} and seen_at>${now() - presenceTTL}`);
            if (!available) throw new CompetitionError('RECIPIENT_UNAVAILABLE', 422);
          }
        }
        const [recent] = await tx.execute(
          sql`select 1 from runtime.carrom_club_messages where game=${game} and player_id=${owner} and created_at>${now() - 3000} limit 1`,
        );
        if (recent) throw new CompetitionError('CHAT_RATE_LIMIT', 429);
        const [item] =
          await tx.execute(sql`insert into runtime.carrom_club_messages(game,player_id,request_id,recipient_id,body,room_code,sticker,created_at)
          values(${game},${owner},${input.requestId},${input.recipientId ?? null},${input.text},${input.roomCode ?? null},${input.sticker ?? null},${now()}) returning seq`);
        return { id: String(item!.seq) };
      });
    },
    async emotes(auth: PlayerAuth, code: string, value?: unknown) {
      const input = value === undefined ? null : emoteSchema.parse(value);
      return db.transaction(async (tx) => {
        const owner = playerIdOf(auth),
          room = await memberRoom(tx, roomCodeSchema.parse(code), auth),
          round = game === 'carrom-club' ? room.round : 1;
        if (input) {
          if (room.status !== 'playing' || input.round !== round)
            throw new CompetitionError('MATCH_CLOSED');
          await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${owner},7142911))`);
          const [old] =
            await tx.execute(sql`select seq,code,round,emote from runtime.carrom_room_emotes
            where game=${game} and player_id=${owner} and request_id=${input.requestId}`);
          if (old) {
            if (old.code !== code || Number(old.round) !== round || old.emote !== input.emote)
              throw new CompetitionError('SEQUENCE_CONFLICT');
            return { id: String(old.seq) };
          }
          const [recent] = await tx.execute(sql`select 1 from runtime.carrom_room_emotes
            where game=${game} and player_id=${owner} and created_at>${now() - 3000} limit 1`);
          if (recent) throw new CompetitionError('CHAT_RATE_LIMIT', 429);
          if (input.emote !== 'hello') await assertCarromSticker(tx, owner, now(), game);
          const [receipt] = await tx.execute(sql`insert into runtime.carrom_room_emotes
            (game,code,round,player_id,request_id,emote,created_at)
            values(${game},${code},${round},${owner},${input.requestId},${input.emote},${now()}) returning seq`);
          return { id: String(receipt!.seq) };
        }
        const rows =
          await tx.execute(sql`select e.seq,e.emote,e.created_at,p.id,p.carrom_public_id,p.display_name
          from runtime.carrom_room_emotes e join runtime.competition_players p on p.id=e.player_id
          where e.game=${game} and e.code=${code} and e.round=${round} and e.created_at>=${now() - 30000}
          order by e.seq desc limit 10`);
        return {
          emotes: rows.map((r) => ({
            ...person(r),
            id: String(r.seq),
            playerId: String(r.id),
            emote: r.emote,
            createdAt: Number(r.created_at),
          })),
        };
      });
    },
    async friend(auth: PlayerAuth, value: unknown) {
      const input = friendActionSchema.parse(value),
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
          sql`select requested_by,accepted from runtime.carrom_club_friends where game=${game} and player_a=${a} and player_b=${b}`,
        );
        if (input.action === 'request') {
          if (!old) {
            const [count] =
              await tx.execute(sql`select count(*) filter(where player_a=${owner} or player_b=${owner})::int as mine,
              count(*) filter(where player_a=${peer} or player_b=${peer})::int as theirs
              from runtime.carrom_club_friends where game=${game} and (player_a in (${a}::uuid,${b}::uuid) or player_b in (${a}::uuid,${b}::uuid))`);
            if (Number(count!.mine) >= 200 || Number(count!.theirs) >= 200)
              throw new CompetitionError('FRIEND_LIMIT', 422);
            await tx.execute(
              sql`insert into runtime.carrom_club_friends(game,player_a,player_b,requested_by,accepted,created_at) values(${game},${a},${b},${owner},false,${now()})`,
            );
          }
        } else if (input.action === 'withdraw' || input.action === 'remove') {
          // Reject a stale withdrawal after acceptance, or removal of a new
          // pending request. Neither action can affect a different game.
          if (!old) return { ok: true };
          if (
            input.action === 'withdraw' ? old.accepted || old.requested_by !== owner : !old.accepted
          )
            throw new CompetitionError('FRIEND_REQUEST_NOT_FOUND', 404);
          await tx.execute(sql`delete from runtime.carrom_club_friends
            where game=${game} and player_a=${a} and player_b=${b}`);
        } else if (input.action === 'accept' && old?.accepted) {
          return { ok: true };
        } else {
          if (!old || old.accepted || old.requested_by === owner)
            throw new CompetitionError('FRIEND_REQUEST_NOT_FOUND', 404);
          if (input.action === 'accept')
            await tx.execute(
              sql`update runtime.carrom_club_friends set accepted=true where game=${game} and player_a=${a} and player_b=${b}`,
            );
          else
            await tx.execute(
              sql`delete from runtime.carrom_club_friends where game=${game} and player_a=${a} and player_b=${b}`,
            );
        }
        return { ok: true };
      });
    },
  };
}
