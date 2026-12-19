import { expect, it } from 'vitest';
import { orchardAction, validPostcard } from '../src/competition/orchard.js';

function encode(data: number[]) {
  return (
    'v2' +
    Buffer.from([...data, data.reduce((n, b) => (n * 31 + b) & 255, 0)]).toString('base64url')
  );
}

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
