import { describe, expect, it } from 'vitest';
import match, { bundRanked as ranked } from '../rules/bund.mjs';
// Independent first-station camera poses from the release walk. A change
// to the shared landmark coordinates must still accept these old recordings.
const angles = {
  dome: [2.539278, 0.313237],
  tower: [0.253707, 0.421539],
  pearl: [-0.385312, 0.255331],
  financial: [0.125904, 0.36254],
  customs: [3.064943, 0.392458],
  jinmao: [0.025933, 0.307622],
};

const still = { x: 0, z: 0, yaw: 0, pitch: 0, zoom: 1 };
const shot = (state) => {
  const [yaw, pitch] = angles[state.def.goals[state.count]];
  return { ...still, yaw, pitch, shot: true };
};
const first = () => ranked.create('campaign', 19, '1');
const wait = (ticks) => ({ ticks, input: still });
const snap = (run) => ({ ticks: 0, input: shot(run) });
describe('Bund server replay', () => {
  it('derives the roll and elapsed time from a replayed camera, not client totals', () => {
    expect(() => ranked.create('other', 1, '1')).toThrow();
    expect(() => ranked.create('campaign', 1, '13')).toThrow();
    const a = first();
    ranked.apply(a, [wait(300)]);
    const b = JSON.parse(JSON.stringify(a));
    expect(ranked.result(b).complete).toBe(false);
    ranked.apply(b, [snap(b.run)]);
    expect(ranked.result(b)).toEqual({
      complete: true,
      cleared: true,
      eligible: true,
      score: 1,
      secondary: 2500,
    });
    expect(() => ranked.apply(b, [wait(1)])).toThrow();
    const fast = first();
    ranked.apply(fast, [wait(29), snap(fast.run)]);
    expect(ranked.result(fast)).toMatchObject({ eligible: false, cleared: true });
  });
  it('rejects teleports, forged scores, combined frames and a second shutter during cooldown', () => {
    for (const frame of [
      { ticks: 31, input: shot(first().run) },
      { ticks: 1, input: { ...still, x: 2 } },
      { ticks: 0, input: { ...shot(first().run), score: 10000 } },
      wait(-1),
      wait(0),
      wait(601),
    ])
      expect(() => ranked.apply(first(), [frame])).toThrow();
    const a = first();
    const miss = { ticks: 0, input: { ...still, shot: true } };
    ranked.apply(a, [wait(30), miss, wait(47)]);
    expect(() => ranked.apply(structuredClone(a), [snap(a.run)])).toThrow();
    ranked.apply(a, [wait(1), miss, wait(48), miss]);
    expect(ranked.result(a)).toMatchObject({
      complete: true,
      cleared: false,
      eligible: false,
      score: 0,
    });
  });
});
describe('Bund same-view races', () => {
  it('keeps the same targets in independent lanes, and waits for the second finish', () => {
    const s = match.initial(713);
    expect(s.lanes[0].def.goals).toEqual(s.lanes[1].def.goals);
    expect(new Set(s.lanes[0].def.goals).size).toBe(6);
    for (const seat of [0, 1]) {
      for (let i = 1; i <= 6; i++)
        match.action(s, { seq: i, input: shot(s.lanes[seat]) }, (seat * 10 + i) * 510, seat);
      expect(s.lanes[seat].count).toBe(6);
      if (!seat) {
        expect(s.lanes[1].count).toBe(0);
        expect(match.result(s, 0).finished).toBe(false);
      }
    }
    expect(match.result(s, 0)).toMatchObject({ score: 3, eligible: true, finished: true });
    expect(match.result(s, 1).score).toBe(0);
  });
  it('rejects duplicate sequences, client flags, changing stations and actions after expiry', () => {
    const s = match.initial(629);
    match.action(s, { seq: 1, input: still }, 1000, 0);
    for (const cmd of [
      { seq: 1, input: still },
      { seq: 2, input: still, points: 1000 },
      { seq: 2, input: { ...still, x: 0.1 } },
      { seq: 2, input: { ...still, zoom: 4 } },
      { seq: 2, input: { ...still, assisted: true } },
    ])
      expect(() => match.action(structuredClone(s), cmd, 1040, 0)).toThrow();
    match.advance(s, 300);
    expect(s.ms).toBe(1000);
    match.advance(s, match.durationMs + 100);
    expect(match.result(s, 0)).toMatchObject({ finished: true, eligible: false, score: 1 });
    expect(() => match.action(s, { seq: 2, input: still }, 300, 1)).toThrow();
  });
  it('records a withdrawal as a loss and leaves an unplayed round off the board', () => {
    const s = match.initial(9);
    match.withdraw(s, 550, 0);
    expect(match.result(s, 0)).toMatchObject({ finished: true, eligible: false, score: 0 });
    expect(match.result(s, 1).score).toBe(3);
  });
});
