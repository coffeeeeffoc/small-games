import type { FastifyInstance } from 'fastify';
import { sql } from 'drizzle-orm';
import { carromAnnouncementsSchema, type openDatabase } from '@coffeeeeffoc/service-kit';
import { z } from 'zod';
import { bulletinCoins } from '../carrom/wallet.js';
import { assertResourceAuth, playerIdOf, type PlayerAuth } from './auth.js';
import { CompetitionError } from './types.js';
import { assertGameControl, gamePolicy, type CompetitionControl } from './control.js';

// Game climate, not live observations. IDs are stable across catalogue releases.
// Increment version on seed, algorithm, region or climate changes.
export const orchardClimate = {
  version: 2,
  algorithm: 1,
  seed: 81357,
  regions: [
    { id: 0, name: '青竹湖畔', zone: 8, cold: 5, warm: 29, land: 0, wet: 65 },
    { id: 1, name: '雪杉岭', zone: 9, cold: -4, warm: 22, land: 1, wet: 54 },
    { id: 2, name: '紫香原', zone: 1, cold: 7, warm: 25, land: 2, wet: 31 },
    { id: 3, name: '暖沙绿洲', zone: 2, cold: 14, warm: 31, land: 3, wet: 7 },
    { id: 4, name: '松风湾', zone: -8, cold: 4, warm: 19, land: 4, wet: 71 },
    { id: 5, name: '蓝花屿', zone: 10, cold: 23, warm: 13, land: 5, wet: 49 },
    { id: 6, name: '翠雨林', zone: 8, cold: 27, warm: 29, land: 6, wet: 80 },
    { id: 7, name: '绯枫溪', zone: 9, cold: 5, warm: 28, land: 7, wet: 56 },
  ],
};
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
  if (size < 120 || size > 168 || flag - size > 9 || focus >= size) return false;
  const extra = flag - size - 2;
  if (extra > 0) {
    const mask = pets | (extra << 8),
      cat = [0, 1, 2, 3, 8, 9][Math.floor((meta >> 3) / 5)],
      dog = [4, 5, 6, 7, 10][(meta >> 3) % 5];
    if (
      cat === undefined ||
      dog === undefined ||
      (mask & 783 && !(mask & (1 << cat))) ||
      (mask & 1264 && !(mask & (1 << dog)))
    )
      return false;
  } else if (
    meta < 128
      ? pets >= 25 || meta >= 8
      : (pets & 15 && !(pets & (1 << ((meta >> 3) & 3)))) ||
        (pets & 240 && !(pets & (16 << ((meta >> 5) & 3))))
  )
    return false;
  if (flag - size >= 2) {
    // 16 seven-bit planting IDs, 4 four-bit options, 6 bytes of local climate.
    if (data.length < 28) return false;
    const ext = data.splice(-22);
    let bits = 0,
      word = 0;
    for (const n of ext.slice(0, 14)) {
      word = (word << 8) | n;
      bits += 8;
      while (bits >= 7) {
        bits -= 7;
        if (((word >>> bits) & 127) > 100) return false;
      }
    }
    const f = ext[14]!,
      w = ext[15]!,
      city = ext[16]!;
    if (
      f >> 4 > 12 ||
      (f & 15) > 12 ||
      w >> 4 > 14 ||
      (w & 15) > 4 ||
      ((city >> 4) & 3) === 3 ||
      city >> 6 === 3 ||
      ((city & 15) !== 15 && !orchardClimate.regions.some((r) => r.id === (city & 15)))
    )
      return false;
  } else if (flag !== size) {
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
      if (state >= 6620 && state <= 6627) {
        if (plot === focus) selected = true;
        plot++;
        continue;
      }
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
  z.object({ action: z.literal('weather'), version: z.number().int().nonnegative() }).strict(),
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
  z.object({ action: z.literal('announcements') }).strict(),
  z
    .object({
      action: z.literal('claim-announcement'),
      id: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/),
    })
    .strict(),
]);

// This is an account-private backup, separate from the public postcard.
// Only the authenticated player can address it. Keep the public 1 KiB limit.
const diaryEntry = z
  .object({
    at: z.number().int().min(946684800000).max(253402300799999),
    city: z.number().int().min(0).max(14),
    text: z
      .string()
      .min(1)
      .max(480)
      .refine((text) => {
        const characters = Array.from(text);
        if (!text.trim() || characters.length > 240) return false;
        // Keep line breaks and complete emoji. Reject the same C0 controls,
        // DEL and unpaired UTF-16 surrogates as the local notebook.
        return characters.every((character) => {
          const code = character.codePointAt(0) ?? 0;
          return (
            character === '\n' || (code >= 32 && code !== 127 && (code < 0xd800 || code > 0xdfff))
          );
        });
      }),
  })
  .strict();
const diaryList = z.array(diaryEntry).max(48);
export const diaryAction = z.discriminatedUnion('action', [
  z.object({ action: z.literal('read-diary') }).strict(),
  z
    .object({
      action: z.literal('write-diary'),
      revision: z
        .number()
        .int()
        .min(0)
        .max(Number.MAX_SAFE_INTEGER - 1),
      entries: diaryList,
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
    { bodyLimit: 1024, config: { rateLimit: { max: 60, timeWindow: '1 minute' } } },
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
