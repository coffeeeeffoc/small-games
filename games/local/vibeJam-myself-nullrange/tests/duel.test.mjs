import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dogfight } from '../assets/scripts/core/duel.ts';
import { pilot } from './pilot.mjs';

test('a head-on burst leaves time to evade, turn and win a second pass', () => {
  for (const level of [0, 1, 2]) {
    const g = dogfight.initial(117);
    let tick = 0,
      firstHit = 0,
      passed = false;
    while (tick < 5400 && !dogfight.over(g)) {
      const o = pilot(dogfight.seat(g, 0));
      const axis = (v) => (Math.abs(v) > 0.12 ? Math.sign(v) : 0);
      const order = { ...o, x: axis(o.x), y: axis(o.y), special: o.missile };
      tick++;
      dogfight.step(g, [order, dogfight.bot(g, 1, level, tick)], tick);
      if (!firstHit && dogfight.score(g, 0) > 0) firstHit = tick;
      if (g.pilots[0].player.z < g.pilots[1].player.z) passed = true;
    }
    assert.ok(firstHit > 0 && firstHit < 300);
    assert.ok(passed);
    assert.ok(tick > 600 && tick < 5400, 'dogfight timed out or ended on the first pass');
    assert.ok(dogfight.compare(g) > 0);
  }
});
