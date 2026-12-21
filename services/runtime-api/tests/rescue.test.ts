import { expect, it } from 'vitest';
import type { Rule } from '../src/competition/types.js';

const url = new URL('../rules/rescue.mjs', import.meta.url).href;
const { default: rule } = (await import(url)) as { default: Rule };
type Lane = {
  people: { status: string; x: number; y: number }[];
  paddle: { x: number };
  score: number;
  totalRescued: number;
  raceTick: number;
};
const start = (mode = 'sprint') =>
  rule.initial(11, mode) as { lanes: [Lane, Lane]; ms: number; played: boolean[] };
const frame = (x = 270, ticks = 120, offset = 0) => ({ start: offset, frames: [{ ticks, x }] });

it('runs exactly two independent copies of the selected course and limits the opponent view', () => {
  expect(rule.id).toBe('cage-rescue');
  expect(rule.modes?.map((m) => m.id)).toEqual(['sprint', 'split']);
  expect(() => start('other')).toThrow();
  for (const mode of ['split', 'sprint']) {
    const race = start(mode);
    expect(race.lanes[0]).toEqual(race.lanes[1]);
    expect(race.lanes[0]).not.toBe(race.lanes[1]);
    rule.action(race, frame(), 4000, 0);
    expect(race.lanes[0].raceTick).toBe(120);
    expect(race.lanes[1].raceTick).toBe(0);
    for (const seat of [0, 1]) {
      const { lanes } = rule.view(race, seat) as { lanes: unknown[] };
      expect(lanes[seat]).toHaveProperty('cages');
      expect(lanes[1 - seat]).not.toHaveProperty('people');
      expect(lanes[1 - seat]).not.toHaveProperty('cages');
      expect(lanes[1 - seat]).toHaveProperty('paddle');
    }
  }
});
it('rejects impossible packet lengths, fields, positions and clocks without applying a prefix', () => {
  const race = start();
  const original = structuredClone(race);
  const ok = frame(260, 1);
  for (const bad of [
    null,
    {},
    { ...ok, score: 99999 },
    { ...ok, frames: [] },
    frame(100, 1, 1),
    frame(100, 1, -1),
    frame(391),
    frame(-1),
    frame(25.5),
    frame(250, 0),
    frame(250, 1.5),
    frame(250, 241),
    { start: 0, frames: Array(121).fill({ ticks: 1, x: 200 }) },
    {
      start: 0,
      frames: [
        { x: 220, ticks: 240 },
        { x: 220, ticks: 1 },
      ],
    },
    ...[{ bolt: 'yes' }, { launch: true }, { ball: 2 }].map((extra) => ({
      start: 0,
      frames: [
        { x: 100, ticks: 1 },
        { x: 240, ticks: 1, ...extra },
      ],
    })),
  ])
    expect(() => rule.action(race, bad, 6000, 0)).toThrow();
  expect(() => rule.action(race, ok, 2999, 0)).toThrow();
  expect(() => rule.action(race, ok, 3000, 0)).toThrow();
  expect(() => rule.action(race, ok, 3010, 2)).toThrow();
  expect(race).toEqual(original);
});
it('keeps two seconds for jitter, ignores acknowledged controls and never rewinds', () => {
  const delayed = start();
  const live = start();
  rule.advance!(delayed, 5500);
  expect(delayed.lanes[0].raceTick).toBe(60);
  rule.advance!(delayed, 4100);
  expect(delayed.ms).toBe(5500);
  rule.action(
    delayed,
    {
      start: 0,
      frames: [
        { x: 0, ticks: 60 },
        { x: 300, ticks: 180 },
      ],
    },
    5500,
    0,
  );
  rule.advance!(live, 5500);
  rule.action(live, frame(300, 180, 60), 5500, 0);
  expect(delayed).toEqual(live);
  expect(() => rule.action(live, frame(140, 240), 5500, 0)).toThrow();
  expect(delayed).toEqual(live);
  rule.advance!(delayed, rule.durationMs);
  expect(delayed.lanes.map((l) => l.raceTick)).toEqual([7200, 7200]);
  expect(rule.result(delayed, 0)).toMatchObject({ finished: true, eligible: false });
});
it.each(['sprint', 'split'])(
  'replays a full %s duel, including packet boundaries and reconnect',
  (mode) => {
    let race = start(mode);
    for (let n = 0; n < 60; n++) {
      if (n === 24) race = JSON.parse(JSON.stringify(race)) as typeof race;
      for (const seat of [0, 1] as const) {
        const person = race.lanes[seat].people
          .filter((p) => p.status === 'falling')
          .sort((a, b) => b.y - a.y)[0];
        const x = seat ? 190 : Math.round(person?.x ?? (n % 2 ? 180 : 207));
        rule.action(
          race,
          { start: n * 120, frames: [{ ticks: 120, x, bolt: true }] },
          4000 + n * 1000,
          seat,
        );
      }
      expect(rule.result(race, 0).finished).toBe(n === 59);
    }
    expect(race.lanes[0].totalRescued).toBeGreaterThan(6);
    expect(rule.result(race, 0)).toMatchObject({ eligible: true, score: 3 });
    expect(rule.result(race, 1)).toMatchObject({ eligible: true, score: 0 });
    const final = structuredClone(race);
    rule.advance!(race, rule.durationMs + 99999);
    expect(race.lanes).toEqual(final.lanes);
    expect(() => rule.action(race, frame(100, 1, 7200), rule.durationMs, 1)).toThrow();
  },
);
it('does not score a countdown exit or an idle opponent, and closes both lanes on withdrawal', () => {
  const race = start();
  expect(rule.withdraw!(race, 2999, 0)).toBe(false);
  expect(rule.result(race, 0).finished).toBe(false);
  expect(rule.withdraw!(race, 5100, 0)).toBe(true);
  expect(rule.result(race, 0)).toMatchObject({ finished: true, eligible: false, score: 0 });
  expect(rule.result(race, 1)).toMatchObject({ finished: true, eligible: false, score: 3 });
  expect(() => rule.action(race, frame(210, 1, 12), 5150, 0)).toThrow();
});
