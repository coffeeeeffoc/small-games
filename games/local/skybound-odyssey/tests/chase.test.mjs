import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chaseRig } from '../src/world/chase.mjs';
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
        if (mode === 'edge' || reduced) input.steer = Math.sin(i * 0.048) * 1.35;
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
      assert.equal(run.status, 'complete');
      assert.ok(checks > 380);
    }
  } finally {
    releaseGeometry(rider.root);
    art.dispose();
  }
});
