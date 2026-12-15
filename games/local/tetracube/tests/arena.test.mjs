import assert from 'node:assert/strict';
import test from 'node:test';
import {
  advanceArena,
  arenaStart,
  applyBatch,
  duty,
  gate,
  gateGame,
  playArena,
  solution,
  LIMIT_MS,
  START_MS,
  TARGET,
} from '../assets/scripts/core/arena.js';

const drop = { action: 'drop' };
const confirm = (s) => ({ action: 'drop', revision: s.lanes[0].revision, ready: true });
const act = (s, seat, inputs, team = 0) =>
  applyBatch(s, { turn: s.lanes[team].turn, inputs }, s.lanes[team].at + 5, seat);
test('same-seed race: every generated floor has a legal witness on both teams', () => {
  const starts = new Set();
  for (let seed = 0; seed < 128; seed++) {
    let state = arenaStart(seed);
    starts.add(JSON.stringify(gateGame(state).board));
    for (let i = 0; i < TARGET; i++) {
      const plan = solution(state);
      assert.deepEqual(solution(state, 1), plan);
      assert.deepEqual(gateGame(state, 0).board, gateGame(state, 1).board);
      assert.equal(plan.at(-1).action, 'drop');
      state = act(state, 0, plan);
      assert.equal(state.lanes[0].stars, i + 1);
      if (i + 1 < TARGET) state = act(state, 1, plan, 1);
    }
    assert.equal(state.winner, 0);
    assert.equal(advanceArena(state, LIMIT_MS).winner, 0);
  }
  assert.ok(starts.size >= 10);
});
test('seed sweep checks opening fairness and reachable solutions for both seats at each layout', () => {
  const layouts = Array.from({ length: TARGET }, () => new Set());
  for (let seed = 0; seed < 16384; seed++) {
    for (let index = 0; index < TARGET; index++) {
      const { shape, turns, spot } = gate(seed, index);
      const key = JSON.stringify([shape.id, turns, spot]);
      if (layouts[index].has(key)) continue;
      layouts[index].add(key);
      // Reach the floor using the same actions that would be accepted by the
      // server. Compare the two possible winners from this same state.
      let s = arenaStart(seed);
      for (let prev = 0; prev < index; prev++) {
        const plan = solution(s);
        s = act(s, 0, plan);
        s = act(s, 1, plan, 1);
      }
      if (index === 0)
        assert.equal(act(s, 0, [drop]).lanes[0].stars, 0, 'free opening for seed ' + seed);
      const plan = solution(s);
      assert.deepEqual(solution(s, 1), plan);
      for (const seat of [0, 1]) {
        const next = act(s, seat, plan, seat);
        assert.equal(next.lanes[seat].stars, index + 1);
        assert.equal(next.lanes[1 - seat].stars, index);
        assert.equal(next.lanes[seat].last, 'clear');
      }
    }
  }
  assert.ok(layouts.reduce((sum, set) => sum + set.size, 0) >= 199);
});
test('cooperative locks require the same pose and two different people, swap roles on clear', () => {
  let s = arenaStart(69, 'pair');
  advanceArena(s, START_MS);
  assert.equal(duty(s, 0), 'move');
  assert.equal(duty(s, 1), 'rotate');
  assert.equal(playArena(s, 1, solution(s)[0]), false);
  assert.ok(playArena(s, 1, confirm(s)));
  assert.ok(playArena(s, 0, solution(s)[0]));
  assert.deepEqual(s.lanes[0].ready, [-1, -1]);
  assert.ok(playArena(s, 0, confirm(s)));
  advanceArena(s, START_MS + 2501);
  assert.deepEqual(s.lanes[0].ready, [-1, -1]);
  s = arenaStart(12, 'pair');
  for (let i = 0; i < TARGET; i++) {
    advanceArena(s, s.lanes[0].at);
    const driver = i % 2;
    for (const cmd of solution(s).slice(0, -1))
      assert.ok(playArena(s, cmd.action === 'move' ? driver : 1 - driver, cmd));
    assert.ok(playArena(s, 0, confirm(s)));
    assert.equal(s.lanes[0].turn, i);
    advanceArena(s, s.ms + 460);
    assert.ok(playArena(s, 1, confirm(s)));
    assert.equal(s.lanes[0].stars, i + 1);
    assert.equal(s.lanes[0].harmony, i + 1);
  }
  assert.equal(s.winner, 0);
  assert.equal(advanceArena(arenaStart(9, 'pair'), LIMIT_MS).winner, -2);
});
test('late confirmation cannot accept the other player’s newly moved piece', () => {
  const initial = advanceArena(arenaStart(69, 'pair'), START_MS);
  const stale = confirm(initial);
  const move = solution(initial)[0];
  assert.equal(move.action, 'move');
  const moved = act(initial, 0, [move, { ...stale, revision: 1 }]);
  assert.equal(moved.lanes[0].revision, 1);
  assert.ok(moved.lanes[0].ready[0] >= 0);
  const before = structuredClone(moved);
  for (const cmd of [drop, stale, { ...confirm(moved), ready: 1 }, { ...confirm(moved), score: 5 }])
    assert.throws(() => act(moved, 1, [cmd]));
  assert.deepEqual(moved, before);
  assert.equal(act(moved, 1, [confirm(moved)]).lanes[0].turn, 1);
});
test('same-pose simultaneous confirmations agree, expired withdrawal is never consent', () => {
  const initial = advanceArena(arenaStart(69, 'pair'), START_MS);
  const cmd = confirm(initial);
  const waiting = act(initial, 0, [cmd]);
  assert.throws(() => act(waiting, 0, [cmd]));
  const falling = advanceArena(structuredClone(waiting), START_MS + 1800);
  assert.equal(act(falling, 1, [cmd]).lanes[0].turn, 1);
  const cancel = { ...cmd, ready: false };
  assert.deepEqual(act(waiting, 0, [cancel]).lanes[0].ready, [-1, -1]);
  advanceArena(waiting, START_MS + 2650);
  const late = act(waiting, 1, [cmd]);
  assert.throws(() => act(late, 0, [cancel]));
  assert.equal(late.lanes[0].turn, 0);
  assert.equal(late.lanes[0].ready[0], -1);
});
test('relay hands off every attempt, stale queued actions never reach a new pilot', () => {
  let s = arenaStart(722, 'relay');
  const first = solution(s);
  for (const seat of [1, 3, 4, -1]) assert.throws(() => act(s, seat, first));
  assert.equal(duty(s, 2), 'pilot');
  s = act(s, 0, [drop]);
  assert.equal(s.lanes[0].turn, 1);
  assert.equal(s.lanes[0].stars, 0);
  assert.equal(duty(s, 1), 'pilot');
  assert.throws(() => act(s, 0, first));
  assert.throws(() => applyBatch(s, { turn: 0, inputs: first }, s.lanes[0].at, 1));
  s = act(s, 1, first);
  assert.equal(s.lanes[0].stars, 1);
  assert.equal(duty(s, 0), 'pilot');
  s = act(s, 2, first, 1);
  assert.equal(duty(s, 3), 'pilot');
});
test('atomic input validation, start barrier and no free points by waiting', () => {
  const s = arenaStart(2);
  for (const inputs of [
    [],
    [null],
    [{ action: 'hold' }],
    [{ action: 'drop', score: 9 }],
    [{ action: 'flip', turn: 'invert' }],
    [{ action: 'move', axis: 2, direction: 1 }],
    [{ action: 'rotate', plane: 'xyz', direction: -1 }],
    [drop, drop],
    Array(13).fill(drop),
  ])
    assert.throws(() => act(s, 0, inputs));
  assert.throws(() => applyBatch(s, { turn: 0, inputs: [drop] }, START_MS - 1, 0));
  assert.throws(() => applyBatch(s, { turn: 0, inputs: [drop], score: 2 }, START_MS, 0));
  assert.deepEqual(s, arenaStart(2));
  advanceArena(s, 4100);
  advanceArena(s, 2400);
  assert.equal(s.ms, 4100);
  advanceArena(s, LIMIT_MS);
  assert.equal(s.winner, -1);
  assert.equal(s.lanes[0].stars, 0);
  assert.equal(playArena(s, 0, drop), false);
});
test('a single earned storm is visual only, cannot stack or buy score or inputs', () => {
  let s = arenaStart(33);
  const storm = { action: 'storm' };
  assert.throws(() => act(s, 0, [storm]));
  s = act(s, 0, solution(s));
  const other = structuredClone(s.lanes[1]);
  s = act(s, 0, [storm]);
  assert.deepEqual(s.lanes[1], { ...other, storm: s.ms + 3400 });
  assert.throws(() => act(s, 0, [storm]));
  advanceArena(s, LIMIT_MS);
  assert.equal(s.winner, 0);
});
