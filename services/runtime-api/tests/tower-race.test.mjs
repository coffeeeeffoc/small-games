import { expect, it } from 'vitest';
import rule from '../rules/tower.mjs';

it('rejects forged positions, scores, unbounded frames and fast-forward', () => {
  for (const action of [
    { y: 123 },
    { score: 1 },
    { frames: [] },
    { frames: Array(81).fill({ ticks: 1, input: {} }) },
    ...[-1, 1.2, 241, 120].map((ticks) => ({ frames: [{ ticks, input: {} }] })),
    { frames: [{ ticks: 1, input: { y: 2 } }] },
  ]) {
    expect(() => rule.action(rule.initial(), action, 0, 0)).toThrow();
  }
});
it('replays cloud jumps in one lane, preserves the other lane and settles server snapshots on timeout', () => {
  const s = rule.initial();
  const other = structuredClone(s.runners[1]);
  rule.action(
    s,
    {
      frames: [
        { ticks: 48, input: { rotation: Math.PI / 2 } },
        { ticks: 160, input: { leap: true } },
      ],
    },
    2000,
    0,
  );
  expect(s.runners[0].totalFloors).toBeGreaterThan(0);
  for (const runner of s.runners) {
    expect(runner).not.toHaveProperty('level');
    expect(runner).not.toHaveProperty('events');
  }
  expect(s.runners[1]).toEqual(other);
  expect(rule.view(s).winner).toBeNull();
  rule.advance(s, rule.durationMs);
  expect(rule.result(s, 0)).toMatchObject({ eligible: false, finished: true });
  expect(rule.view(s).winner).toBe(0);
  expect(() => rule.action(s, { frames: [{ ticks: 1, input: {} }] }, rule.durationMs, 0)).toThrow();
});
