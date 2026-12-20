import { expect, it } from 'vitest';
import {
  diaryAction,
  orchardClimate,
  orchardAction,
  validPostcard,
} from '../src/competition/orchard.js';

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
