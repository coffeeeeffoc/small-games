import { expect, it } from 'vitest';
import {
  createOrchard,
  diaryAction,
  orchardClimate,
  orchardAction,
  validPostcard,
} from '../src/competition/orchard.js';
import { controlDatabase, gateFixture } from './control-fixture.js';

function encode(data: number[]) {
  return (
    'v2' +
    Buffer.from([...data, data.reduce((n, b) => (n * 31 + b) & 255, 0)]).toString('base64url')
  );
}

it('serves a versioned region catalogue and bounded regional cards', () => {
  expect(orchardAction.safeParse({ action: 'weather', version: 0 }).success).toBe(true);
  expect(orchardAction.safeParse({ action: 'weather', version: -1 }).success).toBe(false);
  expect(orchardAction.safeParse({ action: 'weather', version: 0, seed: 1 }).success).toBe(false);
  expect(orchardClimate.regions.length).toBeGreaterThanOrEqual(8);
  expect(orchardClimate.version).toBe(2);
  expect(orchardClimate.regions.map((region) => region.name)).toEqual([
    '青竹湖畔',
    '雪杉岭',
    '紫香原',
    '暖沙绿洲',
    '松风湾',
    '蓝花屿',
    '翠雨林',
    '绯枫溪',
  ]);
  const trees = Array.from({ length: 168 }, () => [0, 6]).flat();
  const regional = [170, 0, 0, 0, ...trees, ...Array(14).fill(0), 204, 228, 0, 0, 0, 0, 0, 0];
  const newer = [...regional];
  newer[0] = 177;
  newer[3] = (5 * 5 + 4) << 3;
  expect(validPostcard(encode(newer))).toBe(true);
  newer[3] = 255;
  expect(validPostcard(encode(newer))).toBe(false);
  expect(encode(regional)).toHaveLength(486);
  expect(validPostcard(encode(regional))).toBe(true);
  regional[5] = 221;
  regional[4] = 25;
  expect(validPostcard(encode(regional))).toBe(true);
  regional[4] = 0;
  regional[5] = 6;
  regional[regional.length - 6] = 255;
  expect(validPostcard(encode(regional))).toBe(false);
});

it('accepts legacy and fully planted decorated orchard snapshots', () => {
  const basic = encode([120, 0, 0, 0, 0, 6, 255, 119]);
  expect(orchardAction.parse({ action: 'publish', card: basic })).toEqual({
    action: 'publish',
    card: basic,
  });
  const trees = Array.from({ length: 168 }, () => [0, 6]).flat();
  const layout = [...Array(16).fill(81), 112, 124, 138, 142];
  const full = encode([169, 167, 255, 128, ...trees, ...layout]);
  expect(full).toHaveLength(484);
  expect(validPostcard(full)).toBe(true);
  expect(validPostcard(full.slice(0, -2))).toBe(false);
  expect(validPostcard(encode([169, 0, 0, 0, ...trees, ...layout.slice(0, 19), 138]))).toBe(false);
});

it('rejects invalid layout, pet and plot state, injected identity and scores', () => {
  for (const bytes of [
    [120, 1, 0, 0, 0, 6, 255, 119],
    [120, 0, 1, 136, 0, 6, 255, 119],
    [121, 0, 0, 0, 0, 6, 255, 119],
    [120, 0, 0, 0, 0, 6, 255, 120],
    [120, 0, 0, 0, 16, 8, 255, 119],
  ]) {
    expect(validPostcard(encode(bytes))).toBe(false);
  }
  for (const request of [
    { action: 'list', sort: 'coins', page: 0 },
    { action: 'list', sort: 'likes', page: -1 },
    { action: 'like', owner: 'bad' },
    { action: 'close', owner: 'someone' },
    { action: 'publish', card: encode([120, 0, 0, 0, 0, 6, 255, 119]), score: 20 },
  ])
    expect(orchardAction.safeParse(request).success).toBe(false);
});
it('keeps private diary requests off public postcards and bounds both payload dimensions', () => {
  const note = { at: 1797721350000, city: 1, text: '🍃'.repeat(240) };
  const entries = Array(48).fill(note);
  const write = { action: 'write-diary', revision: 0, entries };
  expect(diaryAction.parse(write)).toEqual(write);
  const multiline = { ...write, entries: [{ ...note, text: '池边看小鸭。🍃\n听到了鸟鸣。' }] };
  expect(diaryAction.parse(multiline)).toEqual(multiline);
  expect(Buffer.byteLength(JSON.stringify(write))).toBeLessThan(56 * 1024);
  expect(diaryAction.safeParse({ action: 'read-diary' }).success).toBe(true);
  expect(orchardAction.safeParse(write).success).toBe(false);
  expect(orchardAction.safeParse({ action: 'read-diary' }).success).toBe(false);
  for (const invalid of [
    { ...write, owner: 'another player' },
    { action: 'read-diary', owner: 'anonymous' },
    { ...write, revision: -1 },
    { ...write, revision: 1.2 },
    { ...write, entries: [...entries, note] },
    ...[
      { text: ' ' },
      { text: 'x'.repeat(241) },
      { text: '\ud83c' },
      { text: 'a\0b' },
      { text: 'a\tb' },
      { text: 'a\rb' },
      { text: 'a\u001fb' },
      { text: 'a\u007fb' },
      { text: 'a\udfff' },
      { city: 15 },
      { at: -1 },
      { likes: 1 },
    ].map((bad) => ({ ...write, entries: [{ ...note, ...bad }] })),
  ])
    expect(diaryAction.safeParse(invalid).success).toBe(false);
  expect(diaryAction.safeParse({ ...write, entries: [] }).success).toBe(true);
});

it('uses the published game control and immutable account-private orchard grant receipts', async () => {
  const gate = gateFixture();
  let at = 15;
  const gift = {
    id: 'opening',
    title: '果园开张',
    body: '欢迎回来',
    enabled: true,
    startsAt: 10,
    compensation: { coins: 12, claimUntil: 20 },
  };
  const receipts = new Map<string, number>();
  const { db, queries } = controlDatabase((query, params) => {
    const key = JSON.stringify(params.slice(0, 2));
    if (query.includes('insert into runtime.orchard_bulletin_receipts')) {
      if (!receipts.has(key)) receipts.set(key, Number(params[2]));
    } else if (query.includes('select coins from runtime.orchard_bulletin_receipts')) {
      const coins = receipts.get(key);
      return coins === undefined ? [] : [{ coins }];
    } else if (query.includes('select bulletin_id,coins')) {
      const coins = receipts.get(key);
      return coins === undefined ? [] : [{ bulletin_id: params[1], coins }];
    } else if (query.includes('carrom_operations.game_published')) {
      return [{ announcements: [gift] }];
    }
    return [];
  });
  const orchard = createOrchard(db, () => at, gate.control);
  const claim = { action: 'claim-announcement', id: 'opening' } as const;
  expect(await orchard('a', { action: 'announcements' })).toMatchObject({
    me: 'a',
    announcements: [{ id: 'opening', coins: 12, claimed: false }],
  });
  expect(await orchard('a', claim)).toEqual({ me: 'a', receipt: { id: 'opening', coins: 12 } });
  expect(await orchard('a', { action: 'announcements' })).toMatchObject({
    announcements: [{ claimed: true, receipt: { id: 'opening', coins: 12 } }],
  });
  at = 21;
  expect(await orchard('a', claim)).toEqual({ me: 'a', receipt: { id: 'opening', coins: 12 } });
  await expect(orchard('b', claim)).rejects.toMatchObject({ code: 'BULLETIN_UNAVAILABLE' });
  expect(receipts.size).toBe(1);
  expect(
    queries.filter((item) => item.sql.includes('insert into runtime.orchard_bulletin_receipts')),
  ).toHaveLength(1);
  gate.set('draining', 2);
  await expect(orchard('a', { action: 'announcements' })).resolves.toMatchObject({ me: 'a' });
  await expect(orchard('a', claim)).rejects.toMatchObject({ code: 'GAME_DRAINING' });
  await expect(orchard('a', { action: 'read-diary' })).resolves.toMatchObject({ diary: [] });
  await expect(orchard('a', { action: 'close' })).resolves.toEqual({ published: false });
  gate.set('disabled', 3);
  await expect(orchard('a', { action: 'read-diary' })).rejects.toMatchObject({
    code: 'GAME_DISABLED',
  });
  await expect(orchard('a', claim)).rejects.toMatchObject({ code: 'GAME_DISABLED' });
});

it('bounds orchard cultivar extensions, binds the two fields and keeps empty land empty', () => {
  function publish(base: number[], high: number[]) {
    const card = encode(base);
    const data = [...Buffer.from(card.slice(2), 'base64url'), ...high];
    const cultivars = Buffer.from([
      ...high,
      data.reduce((sum, n) => (sum * 31 + n) & 255, 0),
    ]).toString('base64url');
    return { action: 'publish', card, cultivars };
  }
  const last = [120, 119, 0, 0, 255, 119, 5 << 5, 6];
  const high = [...Array(29).fill(0), 192];
  const valid = publish(last, high);
  expect(orchardAction.parse(valid)).toEqual(valid);
  const all = publish(
    [
      170,
      0,
      0,
      0,
      ...Array(168)
        .fill([5 << 5, 6])
        .flat(),
      ...Array(22).fill(0),
    ],
    Array(42).fill(255),
  );
  expect(orchardAction.parse(all)).toEqual(all);
  expect(Buffer.byteLength(JSON.stringify(all))).toBeLessThan(1024);
  for (const input of [
    { ...valid, cultivars: valid.cultivars + 'A' },
    { ...valid, card: encode([...last.slice(0, -1), 7]) },
    publish(last, Array(30).fill(0)),
    publish(last, Array(30).fill(255)),
    publish(last, high.concat(0)),
    publish([120, 119, 0, 0, 255, 119, 6 << 5, 6], high),
  ])
    expect(orchardAction.safeParse(input).success).toBe(false);
});

it('checks the orchard yard against its postcard, crop positions, neighbours and support layers', () => {
  const card = encode([170, 0, 0, 0, ...Array(168).fill([0, 6]).flat(), ...Array(22).fill(0)]);
  const piece = (k: number, x = 7, z = 5, r = 0, off = false) => [
    2 * k + Number(off),
    64 * r + ((x + 22) >> 2),
    ((x + 22) & 3) * 64 + z + 18,
  ];
  const pack = (parts: number[][], base = card) => {
    const data = [1, parts.length, ...parts.flat()];
    const check = [...Buffer.from(base), ...data].reduce((v, n) => (v * 31 + n) & 255, 0);
    return Buffer.from([...data, check]).toString('base64url');
  };
  const request = (pieces: number[][]) => ({ action: 'publish', card, yard: pack(pieces) });
  const house = request([piece(14), piece(12), piece(5), piece(19, 7, 5, 3, true), piece(8)]);
  expect(orchardAction.safeParse(request([piece(7, 26, 5, 1), piece(6, -22, 7, 3)])).success).toBe(
    true,
  );
  expect(orchardAction.parse(house)).toEqual(house);
  const field = Array.from({ length: 240 }, (_, i) =>
    piece(1, (i % 40) - 19, 9 + 2 * Math.floor(i / 40)),
  );
  const bits = [...Array(42).fill(1)];
  bits.push(
    [...Buffer.from(card.slice(2), 'base64url'), ...bits].reduce((v, n) => (v * 31 + n) & 255, 0),
  );
  const cultivars = Buffer.from(bits).toString('base64url');
  const full = { action: 'publish', card, cultivars, yard: pack(field, card + '~' + cultivars) };
  expect(full.yard).toHaveLength(964);
  expect(Buffer.byteLength(JSON.stringify(full))).toBeLessThan(2048);
  expect(orchardAction.parse(full)).toEqual(full);
  for (const pieces of [
    [],
    [piece(28)],
    [piece(4, 27)],
    [piece(0, 2, -3)],
    [piece(0, 0, 0)],
    [piece(8, 1, 5)],
    [piece(7, 27, 5, 3)],
    [piece(12, 0, 6)],
    [piece(17, 7, 5, 0, true)],
    [piece(14)],
    [piece(7), piece(9, 7, 6, 2)],
    [piece(1), piece(4)],
    [piece(12), piece(27)],
  ])
    expect(orchardAction.safeParse(request(pieces)).success).toBe(false);
  for (const input of [
    { ...house, stock: [1] },
    { ...house, yard: house.yard + 'AAAA' },
    { ...full, cultivars: undefined },
    { ...full, yard: full.yard.slice(4) },
    { ...full, yard: full.yard + 'AAAA' },
  ])
    expect(orchardAction.safeParse(input).success).toBe(false);
  const decorated = encode([121, 0, 0, 0, 0, 6, 255, 119, 1, ...Array(19).fill(0)]);
  expect(validPostcard(decorated, undefined, pack([piece(0, -1, 1)], decorated))).toBe(false);
});
