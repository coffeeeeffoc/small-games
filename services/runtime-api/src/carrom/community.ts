import { createCarromWallet, assertCarromSticker } from './wallet.js';
import type { NightAnnouncement } from '@coffeeeeffoc/service-kit';
import type { Room } from './types.js';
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
const stickerSchema = z.enum(['hello', 'taunt', 'praise']);
const post = chatSendSchema
  .safeExtend({ sticker: stickerSchema.optional() })
  .refine((input) => !!input.text && (!input.roomCode || input.roomCode.length === 12));
const roomCodeSchema = z.string().regex(/^[0-9A-F]{12}$/);
const emoteSchema = z
  .object({
    requestId: z.uuid(),
    round: z.number().int().positive(),
    emote: stickerSchema,
  })
  .strict();
const presenceTTL = 90_000;
const action = z
  .object({ playerId: z.uuid(), action: z.enum(['request', 'accept', 'decline']) })
  .strict();

export function createClubStore(db: Database, now: () => number, control?: CompetitionControl) {
  const access = async (tx: Tx, auth: PlayerAuth) => {
    const policy = await gamePolicy(control, tx, game);
    assertGameControl(policy, policy?.killEpoch, true);
    await assertResourceAuth(tx, auth, game, now());
  };
  const touch = (tx: Tx, owner: string) =>
    tx.execute(
      sql`insert into runtime.carrom_presence(player_id,seen_at) values(${owner},${now()})
    on conflict(player_id) do update set seen_at=greatest(runtime.carrom_presence.seen_at,excluded.seen_at)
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
    if (room.deadline <= now()) throw new CompetitionError('MATCH_CLOSED');
    return room;
  }
  const person = (row: Record<string, unknown>) => ({
    id: String(row.id),
    name: publicProfile(row).nickname,
    publicId: String(row.carrom_public_id),
  });
  return {
    wallet: createCarromWallet(db, now, control),
    async presence(auth: PlayerAuth) {
      return db.transaction(async (tx) => {
        await access(tx, auth);
        await touch(tx, playerIdOf(auth));
        return { ok: true };
      });
    },
    async lobby(auth: PlayerAuth) {
      return db.transaction(async (tx) => {
        await access(tx, auth);
        const owner = playerIdOf(auth);
        await touch(tx, owner);
        const [me] = await tx.execute(sql`select p.id,p.display_name,p.carrom_public_id,
          coalesce(t.points,0) as points from runtime.competition_players p
          left join runtime.carrom_duel_totals t on t.player_id=p.id where p.id=${owner}`);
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
            where (${where}) and m.created_at>=${recent} order by m.seq desc limit 50`);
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
          where s.seen_at>${now() - presenceTTL} and s.player_id<>${owner}
          order by s.seen_at desc,p.id limit 100`);
        const relations =
          await tx.execute(sql`select p.id,p.display_name,p.carrom_public_id,f.accepted,f.requested_by
          from runtime.carrom_club_friends f join runtime.competition_players p
          on p.id=case when f.player_a=${owner} then f.player_b else f.player_a end
          where f.player_a=${owner} or f.player_b=${owner} order by f.created_at desc`);
        const [bulletin] = await tx.execute(
          sql`select announcements from carrom_operations.published`,
        );
        const announcements = (bulletin!.announcements as NightAnnouncement[]).filter(
          (a) => a.enabled && a.startsAt <= now() && (a.endsAt === undefined || now() < a.endsAt),
        );
        return {
          me: { ...person(me), points: Number(me.points) },
          onlineCount: Number(online[0]?.total ?? 0) + 1,
          online: online.map(person),
          publicMessages,
          inbox,
          announcements,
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
      const input = post.parse(value),
        owner = playerIdOf(auth);
      return db.transaction(async (tx) => {
        // Serialize per sender across Runtime replicas; retries reuse the original message.
        await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${owner},7142909))`);
        await access(tx, auth);
        const [old] = await tx.execute(
          sql`select seq,body,recipient_id,room_code,sticker from runtime.carrom_club_messages where player_id=${owner} and request_id=${input.requestId}`,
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
        if (input.sticker && input.sticker !== 'hello') await assertCarromSticker(tx, owner, now());
        if (input.roomCode) {
          const room = await memberRoom(tx, input.roomCode, auth);
          if (room.status !== 'waiting' || room.players.length >= room.settings.maxPlayers)
            throw new CompetitionError('INVITATION_UNAVAILABLE', 422);
        }
        if (input.recipientId) {
          if (input.recipientId === owner) throw new CompetitionError('RECIPIENT_UNAVAILABLE', 422);
          const [a, b] = [owner, input.recipientId].sort();
          const [relation] = await tx.execute(
            sql`select 1 from runtime.carrom_club_friends where player_a=${a} and player_b=${b} and accepted for share`,
          );
          if (!relation) {
            const [available] = await tx.execute(sql`select 1 from runtime.carrom_presence
              where player_id=${input.recipientId} and seen_at>${now() - presenceTTL}`);
            if (!available) throw new CompetitionError('RECIPIENT_UNAVAILABLE', 422);
          }
        }
        const [recent] = await tx.execute(
          sql`select 1 from runtime.carrom_club_messages where player_id=${owner} and created_at>${now() - 3000} limit 1`,
        );
        if (recent) throw new CompetitionError('CHAT_RATE_LIMIT', 429);
        const [item] =
          await tx.execute(sql`insert into runtime.carrom_club_messages(player_id,request_id,recipient_id,body,room_code,sticker,created_at)
          values(${owner},${input.requestId},${input.recipientId ?? null},${input.text},${input.roomCode ?? null},${input.sticker ?? null},${now()}) returning seq`);
        return { id: String(item!.seq) };
      });
    },
    async emotes(auth: PlayerAuth, code: string, value?: unknown) {
      const input = value === undefined ? null : emoteSchema.parse(value);
      return db.transaction(async (tx) => {
        const owner = playerIdOf(auth),
          room = await memberRoom(tx, roomCodeSchema.parse(code), auth);
        if (input) {
          if (room.status !== 'playing' || input.round !== room.round)
            throw new CompetitionError('MATCH_CLOSED');
          await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${owner},7142911))`);
          const [old] =
            await tx.execute(sql`select seq,code,round,emote from runtime.carrom_room_emotes
            where player_id=${owner} and request_id=${input.requestId}`);
          if (old) {
            if (old.code !== code || Number(old.round) !== room.round || old.emote !== input.emote)
              throw new CompetitionError('SEQUENCE_CONFLICT');
            return { id: String(old.seq) };
          }
          const [recent] = await tx.execute(sql`select 1 from runtime.carrom_room_emotes
            where player_id=${owner} and created_at>${now() - 3000} limit 1`);
          if (recent) throw new CompetitionError('CHAT_RATE_LIMIT', 429);
          if (input.emote !== 'hello') await assertCarromSticker(tx, owner, now());
          const [receipt] = await tx.execute(sql`insert into runtime.carrom_room_emotes
            (code,round,player_id,request_id,emote,created_at)
            values(${code},${room.round},${owner},${input.requestId},${input.emote},${now()}) returning seq`);
          return { id: String(receipt!.seq) };
        }
        const rows =
          await tx.execute(sql`select e.seq,e.emote,e.created_at,p.id,p.carrom_public_id,p.display_name
          from runtime.carrom_room_emotes e join runtime.competition_players p on p.id=e.player_id
          where e.code=${code} and e.round=${room.round} and e.created_at>=${now() - 30000}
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
  routes.post('/carrom/club/presence', options, async (request) =>
    store.presence(await player(request.headers.authorization)),
  );
  const params = z.object({ code: roomCodeSchema });
  routes.get('/carrom/club/rooms/:code/emotes', async (request) =>
    store.emotes(await player(request.headers.authorization), params.parse(request.params).code),
  );
  routes.post('/carrom/club/rooms/:code/emotes', options, async (request) =>
    store.emotes(
      await player(request.headers.authorization),
      params.parse(request.params).code,
      emoteSchema.parse(request.body),
    ),
  );
  routes.get('/carrom/club/wallet', async (request) =>
    store.wallet(await player(request.headers.authorization)),
  );
  routes.post('/carrom/club/wallet', options, async (request) =>
    store.wallet(await player(request.headers.authorization), request.body),
  );
  routes.post('/carrom/club/messages', options, async (request) =>
    store.post(await player(request.headers.authorization), request.body),
  );
  routes.post('/carrom/club/friends', options, async (request) =>
    store.friend(await player(request.headers.authorization), request.body),
  );
}
