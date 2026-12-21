import test from 'node:test';
import assert from 'node:assert/strict';
import { CASES, RACE_LENGTH, caseAt, validateCases } from '../assets/scripts/core/cases.ts';
import {
  act,
  advanceSteps,
  createRun,
  pauseRun,
  rewardProtection,
} from '../assets/scripts/core/simulation.ts';
import {
  checkpoint,
  recover,
  pilot,
  replay,
  appendFrame,
  validateFrames,
  compare,
  stars,
} from '../assets/scripts/core/race.ts';

function steer(r, frames) {
  const moves = pilot(r);
  for (const move of moves) act(r, move);
  appendFrame(frames, moves, 1);
  advanceSteps(r, 1);
}
test('all 18 pursuits can earn three stars with normal controls, including every quota and fork', () => {
  validateCases();
  assert.equal(CASES.length, 18);
  assert.throws(() => caseAt(0));
  assert.throws(() => caseAt(19));
  for (const entry of CASES) {
    const options = { mode: 'campaign', level: entry.order };
    const r = createRun(options),
      log = [];
    while (r.phase === 'running' && r.ticks < 4500) steer(r, log);
    assert.equal(r.phase, 'won', entry.name);
    assert.equal(stars(r), 3, entry.name);
    assert.equal(r.seed, entry.seed);
    assert.equal(r.departure, entry.district);
    assert.ok(r.s <= entry.limit && r.coins >= entry.target && r.bursts > 0);
    assert.ok(r.inputs > 0 && !r.invincible && !r.rewardProtectionUsed && !r.practice);
    const r2 = createRun(options);
    replay(r2, log);
    assert.deepEqual(checkpoint(r2), checkpoint(r));
    const idle = createRun(options);
    advanceSteps(idle, 5000);
    assert.equal(idle.phase, 'lost', entry.name + ' requires participation');
  }
});
test('reconnecting after physics checkpoints preserves the same race through forks and gaps', () => {
  for (const seed of [1, 55, 204, 2012, 8531, 61111]) {
    const r = createRun({ mode: 'race', seed });
    let copy = recover(checkpoint(r));
    while (r.phase === 'running' && r.ticks < 4000) {
      const log = [];
      for (let i = 0; i < 37 && r.phase === 'running'; i++) steer(r, log);
      assert.ok(validateFrames(log, 76, 52) <= 37);
      replay(copy, log);
      assert.deepEqual(checkpoint(copy), checkpoint(r));
      copy = recover(JSON.parse(JSON.stringify(checkpoint(r))));
    }
    assert.equal(r.phase, 'won');
    assert.ok(r.s >= RACE_LENGTH && r.forks > 0);
    assert.equal(compare(copy, r), 0);
    assert.ok(compare(copy, { ...r, ticks: r.ticks + 1 }) > 0);
    assert.ok(
      compare({ ...r, phase: 'lost', s: 10 }, { ...r, phase: 'lost', reason: '中途退出' }) > 0,
    );
  }
});
test('compressed inputs replay once when an acknowledgement splits an earlier input frame', () => {
  const log = [],
    r = createRun({ mode: 'race', seed: 704 });
  appendFrame(log, ['left'], 1);
  appendFrame(log, [], 20);
  appendFrame(log, ['jump'], 7);
  assert.equal(log.length, 2);
  const original = replay(r, log),
    resumed = createRun({ mode: 'race', seed: 704 });
  act(resumed, 'left');
  advanceSteps(resumed, 18);
  replay(resumed, log, 18);
  assert.deepEqual(checkpoint(resumed), checkpoint(original));
  for (const input of [
    null,
    [],
    [{ ticks: 3, input: { actions: [] } }],
    [{ ticks: 2, input: { score: 9, actions: [] } }],
    [{ ticks: 2, input: { actions: ['teleport'] } }],
    [{ ticks: 2, input: { actions: Array(6).fill('dash') } }],
    [{ ticks: 2, input: { actions: [] }, s: 500 }],
    [{ ticks: 2402, input: { actions: [] } }],
  ])
    assert.throws(() => validateFrames(input));
});
test('lightning collects across lanes and smashes ordinary props, but leaves open water deadly', () => {
  for (const type of ['crate', 'gap']) {
    const r = createRun({ seed: 9 });
    assert.equal(act(r, 'dash'), false);
    r.energy = 100;
    assert.equal(act(r, 'dash'), true);
    assert.equal(act(r, 'dash'), false);
    r.obstacles = [{ type, at: 6, lane: 1, wave: 0, resolved: false, offset: 0, id: 'single' }];
    r.pickups = [{ id: 'side', lane: 2, at: 2, collected: false, value: 1 }];
    advanceSteps(r, 32);
    assert.equal(r.coins, 1);
    assert.equal(r.bursts, 1);
    assert.equal(r.energy, 0);
    assert.equal(r.phase, type === 'gap' ? 'lost' : 'running');
    assert.equal(r.health, type === 'gap' ? 0 : 3);
    if (type === 'crate')
      assert.ok(r.events.some((e) => e.type === 'smash' && e.obstacleId === 'single'));
  }
  for (const settings of [{ mode: 'race' }, { mode: 'campaign' }, { practice: true }]) {
    const r = createRun(settings);
    pauseRun(r);
    assert.equal(rewardProtection(r), false);
  }
});

test('only the struck prop animates, including a final hit or a shield, outside replay state', () => {
  for (const protectedRun of [false, true]) {
    const r = createRun({ seed: 421 });
    r.health = 1;
    r.protection = protectedRun ? 1 : 0;
    r.obstacles = [0, 1, 2].map((lane) => ({
      id: 'row-' + lane,
      type: 'crate',
      lane,
      at: 3,
      wave: 0,
      resolved: false,
      offset: 0,
    }));
    advanceSteps(r, 18);
    const strikes = r.events.filter((e) => e.obstacleId);
    assert.equal(strikes.length, 1);
    assert.equal(strikes[0].obstacleId, 'row-1');
    assert.equal(strikes[0].type, protectedRun ? 'deflect' : 'collision');
    assert.equal(r.phase, protectedRun ? 'running' : 'lost');
    assert.equal(r.health, protectedRun ? 1 : 0);
    const state = checkpoint(r);
    r.events.length = 0;
    assert.deepEqual(checkpoint(r), state);
  }
});
