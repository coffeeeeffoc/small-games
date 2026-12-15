import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createRun,
  runResult,
  snapshotRun,
  restoreRun,
  advanceTicks,
  applyInput,
} from '../assets/scripts/core/session.js';
import { useSupply } from '../assets/scripts/core/supplies.js';

test('classic-only inventory; clearing never produces points or a second charge', () => {
  const run = createRun('endless', 42);
  assert.equal(useSupply(run, 'pulse', true), false);
  assert.equal(useSupply(run, 'swap', false), false);
  assert.equal(useSupply(createRun('campaign', 4, 'space-01'), 'slow', true), false);
  assert.throws(() => applyInput(run, { action: 'pulse' }));
  assert.ok(!run.assisted);
  applyInput(run, { action: 'drop' });
  const { score, lines, board } = run.game;
  const top = Math.max(...board.map((c) => c.z));
  assert.ok(useSupply(run, 'pulse', true));
  assert.deepEqual(
    run.game.board,
    board.filter((c) => c.z !== top),
  );
  assert.equal(run.game.score, score);
  assert.equal(run.game.lines, lines);
  const saved = restoreRun(snapshotRun(run));
  assert.ok(!useSupply(saved, 'pulse', true));
  applyInput(saved, { action: 'end' });
  assert.ok(!runResult(saved).eligible);
});

test('swap preserves queue, hold and future randomization through saves', () => {
  for (let seed = 0; seed < 24; seed++) {
    const run = createRun('endless', seed);
    applyInput(run, { action: 'hold' });
    const { next, held, active } = structuredClone(run.game.getSnapshot());
    assert.ok(useSupply(run, 'swap', true));
    assert.notEqual(active.id, run.game.active.id);
    assert.deepEqual(run.game.next, next);
    assert.deepEqual(run.game.held, held);
    const other = restoreRun(snapshotRun(run));
    applyInput(other, { action: 'drop' });
    applyInput(run, { action: 'drop' });
    assert.deepEqual(snapshotRun(other), snapshotRun(run));
  }
});

test('hourglass slows only gravity, preserving the elapsed clock and remaining time', () => {
  const slow = createRun(),
    fast = createRun();
  assert.ok(useSupply(slow, 'slow', true));
  advanceTicks(slow, 800);
  const saved = restoreRun(snapshotRun(slow));
  advanceTicks(saved, 640);
  advanceTicks(fast, 720);
  assert.equal(saved.ticks, 1440);
  assert.equal(saved.fallTicks, fast.fallTicks);
  assert.deepEqual(saved.game.active, fast.game.active);
  advanceTicks(saved, 80);
  advanceTicks(fast, 80);
  assert.deepEqual(saved.game.active, fast.game.active);
  assert.equal(saved.fallTicks, fast.fallTicks);
  assert.throws(() => restoreRun({ ...snapshotRun(slow), slowUntil: 9001 }));
  assert.throws(() => restoreRun({ ...snapshotRun(slow), assisted: false }));
});
