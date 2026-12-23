import { describe, expect, it } from 'vitest';
import match, { bundRanked as ranked } from '../rules/bund.mjs';
const still = { x: 0, z: 0, yaw: 0, pitch: 0, zoom: 1 };
const start = (level = '9') => ranked.create('campaign', 19, level);
const wait = (ticks) => ({ ticks, input: still });
const walk = (ticks) => ({
  ticks,
  input: { ...still, x: -0.141, z: -0.988, yaw: -1.713, sprint: true },
});
const pick = (value) => ({ ticks: 0, input: { op: 'pick', value } });
const choose = (seq, value) => ({ seq, input: pick(value).input });

describe('Bund city replay', () => {
  it('permits independent challenges and derives the time and score across persisted frame batches', () => {
    expect(() => ranked.create('unknown', 1, '1')).toThrow();
    expect(() => start('13')).toThrow();
    expect(start('12').run.level).toBe(12);
    const a = start();
    ranked.apply(a, [pick(2)]); // Too far away.
    expect(a.run.count).toBe(0);
    ranked.apply(a, [walk(293), pick(2)]);
    expect(a.run.count).toBe(1);
    const b = JSON.parse(JSON.stringify(a));
    expect(ranked.result(b).complete).toBe(false);
    ranked.apply(b, [walk(254), pick(4)]);
    expect(ranked.result(b)).toEqual({
      complete: true,
      cleared: true,
      eligible: true,
      score: 1137,
      secondary: 4558,
    });
    expect(() => ranked.apply(b, [wait(1)])).toThrow();
    expect(() => ranked.apply(a, [pick(2)])).toThrow();
  });
  it('rejects forged motion, score totals, skipped interactions, combined frames and illegal ticks', () => {
    for (const frame of [
      { ticks: 1, input: { ...still, x: 2 } },
      { ticks: 0, input: { ...pick(0).input, score: 100000 } },
      { ticks: 0, input: { op: 'unlock', value: 0 } },
      { ticks: 1, input: { ...still, shot: true } },
      { ticks: 1, input: pick(1).input },
      { ticks: 1, input: { ...still, hide: 1 } },
      wait(-1),
      wait(0),
      wait(601),
      wait(0.3),
      pick(100),
    ])
      expect(() => ranked.apply(start(), [frame])).toThrow();
    const fail = start();
    ranked.apply(fail, [pick(0), pick(0), pick(0)]);
    expect(ranked.result(fail)).toMatchObject({
      eligible: false,
      complete: true,
      cleared: false,
      score: 0,
    });
    const timed = start('5');
    ranked.apply(
      timed,
      Array.from({ length: 36 }, () => wait(600)),
    );
    expect(ranked.result(timed)).toMatchObject({
      eligible: false,
      complete: true,
      secondary: 180000,
    });
  });
});
describe('Bund live memory rounds', () => {
  it('only transmits the player’s current arrangement, withholding future layouts and the other lane', () => {
    const s = match.initial(629),
      v = match.view(s, 0);
    expect(v.lanes[0].display.length).toBe(4);
    expect(v.lanes[1].display).toBeUndefined();
    expect(JSON.stringify(v)).not.toMatch(/"(seed|answer|alt|sequence|items)":/);
    const initial = v.lanes[0].display.map((p) => p.kind);
    match.advance(s, 3100);
    const revealed = match.view(s, 0).lanes[0];
    expect(revealed.revealed).toBe(true);
    const change = revealed.display.findIndex((p, i) => p.kind !== initial[i]);
    match.action(s, choose(1, change), 3200, 0);
    expect(match.view(s, 0).lanes[0]).toMatchObject({ round: 1, count: 1, revealed: false });
    expect(match.view(s, 1).lanes[1].round).toBe(0);
  });
  it('keeps the same six locations in independent lanes and awaits both finishes', () => {
    const s = match.initial(713),
      locations = [];
    expect(s.lanes[0].items).toEqual(s.lanes[1].items);
    for (const seat of [0, 1]) {
      const lane = s.lanes[seat];
      for (let i = 1; i <= 6; i++) {
        if (!seat) locations.push(lane.cam);
        else expect(lane.cam).toEqual(locations[i - 1]);
        match.action(s, choose(i, lane.answer), (seat * 10 + i) * 3400, seat);
      }
      expect(lane.count).toBe(6);
      if (!seat) expect(match.result(s, 0).finished).toBe(false);
    }
    expect(match.result(s, 0)).toMatchObject({ score: 3, eligible: true, finished: true });
    expect(match.result(s, 1).score).toBe(0);
  });
  it('rejects early or duplicated picks, client flags and answers after expiry', () => {
    const s = match.initial(629);
    expect(() => match.action(s, choose(1, 0), 2910, 0)).toThrow();
    match.action(s, choose(1, 1), 3140, 0);
    for (const cmd of [
      choose(1, 1),
      choose(2, 4),
      { ...choose(2, 0), points: 99 },
      { seq: 2, input: still },
      { seq: 2, input: { ...pick(2).input, assisted: true } },
    ])
      expect(() => match.action(structuredClone(s), cmd, 7300, 0)).toThrow();
    match.advance(s, 300);
    expect(s.ms).toBe(3140);
    match.advance(s, match.durationMs + 100);
    expect(match.result(s, 0)).toMatchObject({ finished: true, eligible: false });
    expect(() => match.action(s, choose(1, 1), 300, 1)).toThrow();
  });
  it('records a withdrawal as a loss, keeping an unplayed round off the board', () => {
    const s = match.initial(9);
    match.withdraw(s, 550, 0);
    expect(match.result(s, 0)).toMatchObject({ finished: true, eligible: false, score: 0 });
    expect(match.result(s, 1).score).toBe(3);
  });
});
