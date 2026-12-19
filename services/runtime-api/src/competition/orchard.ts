import type { FastifyInstance } from 'fastify';
import { sql } from 'drizzle-orm';
import type { openDatabase } from '@coffeeeeffoc/service-kit';
import { z } from 'zod';
import { assertResourceAuth, playerIdOf, type PlayerAuth } from './auth.js';
import { CompetitionError } from './types.js';

// Public appearance only. Match the bounded postcard wire format in my-orchard/creator/Invite.
// No owner-provided name, score, timestamp, player id, or wallet is accepted.
export function validPostcard(code: string) {
  if (!/^v2[A-Za-z0-9_-]{10,484}$/.test(code)) return false;
  const bytes = Buffer.from(code.slice(2), 'base64url');
  if (bytes.toString('base64url') !== code.slice(2) || bytes.length % 2 !== 1) return false;
  const data = Array.from(bytes);
  if (data.pop() !== data.reduce((v, b) => (v * 31 + b) & 255, 0)) return false;
  const [flag = 0, focus = 255, pets = 0, meta = 0] = data;
  const size = flag - (flag % 12);
  if (size < 120 || size > 168 || flag - size > 1 || focus >= size) return false;
  if (
    meta < 128
      ? pets >= 25 || meta >= 8
      : (pets & 15 && !(pets & (1 << ((meta >> 3) & 3)))) ||
        (pets & 240 && !(pets & (16 << ((meta >> 5) & 3))))
  )
    return false;
  if (flag !== size) {
    if (data.length < 26) return false;
    const slots = data.splice(-20);
    const ends = [100, 112, 124, 138, 142];
    if (
      slots.some((n, i) => {
        const k = Math.max(0, i - 15);
        return n > ends[k]! || (n > 0 && k > 0 && n <= ends[k - 1]!);
      })
    )
      return false;
  }
  let plot = 0,
    selected = false;
  for (let i = 4; i < data.length; i += 2) {
    const a = data[i]!,
      b = data[i + 1]!;
    if (a === 255) {
      if (!b) return false;
      plot += b;
    } else {
      const state = (a & 31) * 256 + b;
      if (state >= 6600 && (state < 6603 || state > 6605)) return false;
      if (state >= 4102 && state < 6600) {
        const second = state >= 4694;
        if ((state - (second ? 4694 : 4102)) & ~(second ? 0x6db : 0x249)) return false;
      }
      if (plot === focus) selected = true;
      plot++;
    }
  }
  return plot === size && selected;
}

export const orchardAction = z.discriminatedUnion('action', [
  z
    .object({
      action: z.literal('list'),
      sort: z.enum(['likes', 'guests', 'trips']),
      page: z.number().int().min(0).max(999),
    })
    .strict(),
  z
    .object({ action: z.literal('publish'), card: z.string().max(486).refine(validPostcard) })
    .strict(),
  z.object({ action: z.literal('close') }).strict(),
  z.object({ action: z.literal('visit'), owner: z.string().uuid() }).strict(),
  z.object({ action: z.literal('like'), owner: z.string().uuid() }).strict(),
]);

export function registerOrchard(
  routes: FastifyInstance,
  orchard: ReturnType<typeof createOrchard>,
  player: (authorization: string | undefined) => Promise<PlayerAuth>,
) {
  routes.post(
    '/games/my-orchard',
    { bodyLimit: 1024, config: { rateLimit: { max: 60, timeWindow: '1 minute' } } },
    async (request) =>
      orchard(await player(request.headers.authorization), orchardAction.parse(request.body)),
  );
}

type Database = ReturnType<typeof openDatabase>['db'];
export function createOrchard(db: Database, now: () => number) {
  return (auth: PlayerAuth, input: z.infer<typeof orchardAction>) =>
    db.transaction(async (tx) => {
      const me = playerIdOf(auth);
      await assertResourceAuth(tx, auth, 'my-orchard', now());
      if (input.action === 'publish' || input.action === 'close') {
        const data = input.action === 'publish' ? { owner: me, card: input.card } : { owner: me };
        await tx.execute(sql`insert into runtime.competition_matches(id,board,data,created_at)
        values(${'orchard:card:' + me},'orchard:card',${JSON.stringify(data)}::jsonb,${now()})
        on conflict(id) do update set data=excluded.data,created_at=excluded.created_at`);
        return { published: input.action === 'publish' };
      }
      if (input.action === 'visit' || input.action === 'like') {
        const owner = input.owner;
        if (me === owner) throw new CompetitionError('OWN_GARDEN', 403);
        const card =
          await tx.execute(sql`select data->>'card' as card from runtime.competition_matches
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
        return { card: card[0].card, liked: visit[0]?.liked };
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
        mine: rows.find((r) => r.owner === me) ?? null,
        entries: rows.filter((r) => Number(r.pos) > offset && Number(r.pos) <= offset + 5),
        more: rows.some((r) => Number(r.pos) === offset + 6),
      };
    });
}
