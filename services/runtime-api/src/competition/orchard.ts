import type { FastifyInstance } from 'fastify';
import { sql } from 'drizzle-orm';
import { carromAnnouncementsSchema, type openDatabase } from '@coffeeeeffoc/service-kit';
import { z } from 'zod';
import { diaryAction, diaryList } from './orchard-diary.js';
import { bulletinCoins } from '../carrom/wallet.js';
import { assertResourceAuth, playerIdOf, type PlayerAuth } from './auth.js';
import { CompetitionError } from './types.js';
import { assertGameControl, gamePolicy, type CompetitionControl } from './control.js';
import { orchardClimate, validPostcard } from './orchard-postcard.js';

export { diaryAction, orchardClimate, validPostcard };

export const orchardAction = z.discriminatedUnion('action', [
  z.object({ action: z.literal('weather'), version: z.number().int().nonnegative() }).strict(),
  z
    .object({
      action: z.literal('list'),
      sort: z.enum(['likes', 'guests', 'trips']),
      page: z.number().int().min(0).max(999),
    })
    .strict(),
  z
    .object({
      action: z.literal('publish'),
      card: z.string().max(486),
      cultivars: z.string().min(42).max(58).optional(),
      yard: z.string().min(8).max(964).optional(),
    })
    .strict()
    .refine(({ card, cultivars, yard }) => validPostcard(card, cultivars, yard)),
  z.object({ action: z.literal('close') }).strict(),
  z.object({ action: z.literal('visit'), owner: z.string().uuid() }).strict(),
  z.object({ action: z.literal('like'), owner: z.string().uuid() }).strict(),
  z.object({ action: z.literal('announcements') }).strict(),
  z
    .object({
      action: z.literal('claim-announcement'),
      id: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/),
    })
    .strict(),
]);

export function registerOrchard(
  routes: FastifyInstance,
  orchard: ReturnType<typeof createOrchard>,
  player: (authorization: string | undefined) => Promise<PlayerAuth>,
) {
  routes.post(
    '/games/my-orchard',
    { bodyLimit: 2048, config: { rateLimit: { max: 60, timeWindow: '1 minute' } } },
    async (request) =>
      orchard(await player(request.headers.authorization), orchardAction.parse(request.body)),
  );
  routes.post(
    '/games/my-orchard/diary',
    { bodyLimit: 56 * 1024, config: { rateLimit: { max: 20, timeWindow: '1 minute' } } },
    async (request) =>
      orchard(await player(request.headers.authorization), diaryAction.parse(request.body)),
  );
}

type Database = ReturnType<typeof openDatabase>['db'];
export function createOrchard(db: Database, now: () => number, control?: CompetitionControl) {
  return (auth: PlayerAuth, input: z.infer<typeof orchardAction> | z.infer<typeof diaryAction>) =>
    db.transaction(async (tx) => {
      const me = playerIdOf(auth);
      const policy = await gamePolicy(control, tx, 'my-orchard');
      await assertResourceAuth(tx, auth, 'my-orchard', now());
      // Orchard operations are self-contained; maintenance allows announcements, private reads and unpublishing.
      assertGameControl(
        policy,
        policy?.killEpoch,
        !['announcements', 'read-diary', 'close'].includes(input.action),
      );
      if (input.action === 'announcements' || input.action === 'claim-announcement') {
        const at = now();
        const readReceipt = async (id: string) => {
          const [row] = await tx.execute(sql`select coins from runtime.orchard_bulletin_receipts
            where player_id=${me} and bulletin_id=${id}`);
          return row && { id, coins: Number(row.coins) };
        };
        if (input.action === 'claim-announcement') {
          const receipt = await readReceipt(input.id);
          if (receipt) return { me, receipt };
        }
        const [row] =
          await tx.execute(sql`select announcements from carrom_operations.game_published
          where game='my-orchard'`);
        const active = carromAnnouncementsSchema
          .parse(row?.announcements)
          .filter((item) => item.enabled && item.startsAt <= at && at < (item.endsAt ?? Infinity));
        if (input.action === 'announcements') {
          const rows = active.length
            ? await tx.execute(sql`select bulletin_id,coins from runtime.orchard_bulletin_receipts
              where player_id=${me} and bulletin_id in (${sql.join(
                active.map((item) => sql`${item.id}`),
                sql`,`,
              )})`)
            : [];
          const receipts = new Map(
            rows.map((entry) => [String(entry.bulletin_id), Number(entry.coins)]),
          );
          return {
            me,
            announcements: active.map((item) => {
              const coins = receipts.get(item.id);
              const receipt = coins === undefined ? undefined : { id: item.id, coins };
              return { ...item, coins: bulletinCoins(item, at), claimed: !!receipt, receipt };
            }),
          };
        }
        const item = active.find((entry) => entry.id === input.id);
        const coins = item && bulletinCoins(item, at);
        if (!coins) throw new CompetitionError('BULLETIN_UNAVAILABLE', 409);
        await tx.execute(sql`insert into runtime.orchard_bulletin_receipts(player_id,bulletin_id,coins,claimed_at)
          values(${me},${input.id},${coins},${at}) on conflict do nothing`);
        const receipt = await readReceipt(input.id);
        if (!receipt) throw new CompetitionError('BULLETIN_UNAVAILABLE', 409);
        return { me, receipt };
      }
      if (input.action === 'read-diary') {
        const rows = await tx.execute(sql`select value,version from runtime.cloud_saves
          where player_id=${me} and game_id='my-orchard' and save_key='competition.diary.v1'`);
        const record = rows[0];
        return {
          me,
          revision: record ? Number(record.version) : 0,
          diary: record ? diaryList.parse(record.value) : [],
        };
      }
      if (input.action === 'write-diary') {
        // PostgreSQL arbitrates simultaneous first writes and later revisions.
        // Emptying the notebook retains the revision to reject stale restores.
        const value = JSON.stringify(input.entries);
        const rows =
          input.revision === 0
            ? await tx.execute(sql`insert into runtime.cloud_saves(player_id,game_id,save_key,value,version,updated_at)
            values(${me},'my-orchard','competition.diary.v1',${value}::jsonb,1,${now()})
            on conflict do nothing returning version`)
            : await tx.execute(sql`update runtime.cloud_saves set value=${value}::jsonb,version=version+1,updated_at=${now()}
            where player_id=${me} and game_id='my-orchard' and save_key='competition.diary.v1'
              and version=${input.revision} returning version`);
        if (!rows.length) throw new CompetitionError('DIARY_CONFLICT', 409);
        return { me, revision: Number(rows[0]!.version) };
      }
      if (input.action === 'weather')
        return {
          time: now(),
          version: orchardClimate.version,
          policy: input.version === orchardClimate.version ? undefined : orchardClimate,
        };
      if (input.action === 'publish' || input.action === 'close') {
        const data =
          input.action === 'publish'
            ? { owner: me, card: input.card, cultivars: input.cultivars, yard: input.yard }
            : { owner: me };
        await tx.execute(sql`insert into runtime.competition_matches(id,board,data,created_at)
        values(${'orchard:card:' + me},'orchard:card',${JSON.stringify(data)}::jsonb,${now()})
        on conflict(id) do update set data=excluded.data,created_at=excluded.created_at`);
        return { published: input.action === 'publish' };
      }
      if (input.action === 'visit' || input.action === 'like') {
        const owner = input.owner;
        if (me === owner) throw new CompetitionError('OWN_GARDEN', 403);
        const card =
          await tx.execute(sql`select data->>'card' as card, data->>'cultivars' as cultivars, data->>'yard' as yard from runtime.competition_matches
        where id=${'orchard:card:' + owner} for share`);
        if (!card[0]?.card) throw new CompetitionError('GARDEN_CLOSED', 404);
        const id = 'orchard:visit:' + owner + ':' + me;
        if (input.action === 'like') {
          const visit = await tx.execute(
            sql`update runtime.competition_matches set data=data||'{"liked":true}'::jsonb where id=${id} returning id`,
          );
          if (!visit.length) throw new CompetitionError('VISIT_FIRST', 403);
          return { liked: true };
        }
        await tx.execute(sql`insert into runtime.competition_matches(id,board,data,created_at)
        values(${id},'orchard:visit',${JSON.stringify({ owner, visitor: me, liked: false })}::jsonb,${now()})
        on conflict(id) do nothing`);
        const visit = await tx.execute(
          sql`select data->'liked' as liked from runtime.competition_matches where id=${id}`,
        );
        return {
          card: card[0].card,
          cultivars: card[0].cultivars ?? undefined,
          yard: card[0].yard ?? undefined,
          liked: visit[0]?.liked,
        };
      }
      const metric = { likes: sql`likes`, guests: sql`guests`, trips: sql`trips` }[input.sort];
      // Aggregate incoming and outgoing edges separately to avoid multiplying counts.
      const offset = input.page * 5;
      const rows = await tx.execute(sql`with visits as (
        select data->>'owner' as host,data->>'visitor' as guest,data->'liked'='true'::jsonb as liked
        from runtime.competition_matches where board='orchard:visit'
      ), totals as (
        select data->>'owner' as owner,coalesce(likes,0) likes,coalesce(guests,0) guests,coalesce(trips,0) trips
        from runtime.competition_matches
        left join (select host,count(*) guests,count(*) filter(where liked) likes from visits group by host) a on host=data->>'owner'
        left join (select guest,count(*) trips from visits group by guest) b on guest=data->>'owner'
        where board='orchard:card' and data ? 'card'
      ), ranked as (
        select owner,${metric}::int as score,rank() over(order by ${metric} desc)::int as rank,
        row_number() over(order by ${metric} desc,owner)::int as pos from totals
      ) select * from ranked where owner=${me} or (pos>${offset} and pos<=${offset + 6}) order by pos`);
      return {
        me,
        yardVersion: 1,
        mine: rows.find((r) => r.owner === me) ?? null,
        entries: rows.filter((r) => Number(r.pos) > offset && Number(r.pos) <= offset + 5),
        more: rows.some((r) => Number(r.pos) === offset + 6),
      };
    });
}
