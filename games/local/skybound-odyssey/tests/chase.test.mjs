import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chaseRig, frameRival } from '../src/world/chase.mjs';
import { courier } from '../src/world/courier.mjs';
import { paints, releaseGeometry, V } from '../src/world/ink.mjs';
import { advance, newRun, pilot } from '../src/flight.mjs';

test('the nose and tail stay in frame over steep slopes, near the edge, and on high jumps', () => {
  const art = paints();
  const rider = courier(art);
  const rig = chaseRig();
  const { camera } = rig;
  try {
    for (const mode of ['watch', 'normal', 'slow', 'edge', 'reduced']) {
      const reduced = mode === 'reduced';
      const run = newRun('dream', 1049, { watch: mode === 'watch' });
      rig.reset();
      camera.aspect = mode === 'watch' ? 16 / 9 : 844 / 390;
      let checks = 0;
      for (let i = 0; run.status === 'playing' && i < 12000; i++) {
        const input = pilot(run);
        if (mode === 'edge' || reduced)
          input.steer = Math.max(-1, Math.min(1, input.steer + 0.82 * Math.sin(i * 0.068)));
        if (mode === 'edge' || reduced || mode === 'slow') input.throttle = -0.85;
        advance(run, input, 1 / 45);
        const pose = rig.track(run, 1 / 45, reduced);
        if (i % 9) continue;
        camera.updateMatrixWorld();
        rider.root.position.copy(pose.pos);
        rider.root.rotation.copy(pose.rotation);
        rider.pose(run, pose.wing, pose.jump, pose.landing, reduced);
        rider.root.updateMatrixWorld();
        const board = rider.root.children[0];
        for (const end of [-1, 1]) {
          const point = V(0, 0.04, end * 1.238)
            .applyMatrix4(board.matrixWorld)
            .project(camera);
          assert.ok(
            Math.abs(point.x) < 0.98 && Math.abs(point.y) < 0.99 && point.z < 1,
            mode + ' at ' + run.d,
          );
        }
        checks++;
      }
      assert.equal(run.status, 'complete', mode + ' ' + run.d + ' ' + run.reason);
      assert.ok(checks > 380);
    }
  } finally {
    releaseGeometry(rider.root);
    art.dispose();
  }
});

test('a close pass separates both silhouettes without moving the racers or hiding the road', () => {
  const mine = newRun('snowline', 90),
    other = newRun('snowline', 90),
    camera = chaseRig();
  mine.d = 35;
  for (const [gap, dx] of [
    [0, 0],
    [1, 0.1],
    [10, 0],
    [0, 3],
    [-4, 0],
  ]) {
    Object.assign(other, { d: mine.d + gap, x: dx });
    const view = camera.track(other, 1 / 60, false);
    const x = view.pos.x,
      y = view.pos.y;
    const { scale } = frameRival(view, mine, other, 1);
    if (gap === 0 && dx === 0) {
      assert.ok(view.pos.x - x > 1.5 && scale > 0.8);
    } else if (gap === 10 || dx === 3) {
      assert.equal(view.pos.x, x);
      assert.equal(view.pos.y, y);
    } else if (gap < -3.6) assert.equal(scale, 0);
    assert.equal(other.x, dx);
    assert.equal(other.d, mine.d + gap);
  }
});
