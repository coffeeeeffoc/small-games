import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CRAFTS, MISSIONS, PULSE_RANGE, validateMission } from '../assets/scripts/core/content.ts';
import { FLIGHT_CEILING, CRUISE_ALTITUDE } from '../assets/scripts/core/terrain.ts';
import {
  airframeSamples,
  cameraView,
  GATE_RADIUS,
  crossesGate,
  supplyGates,
  gateDistance,
  surfaceHeight,
} from '../assets/scripts/core/flight-geometry.ts';
import {
  advanceFlight,
  createRun,
  step,
  DT,
  direction,
  distance,
  CHARGE_SECONDS,
  sightSolution,
  pulseAim,
  terrainAlert,
  PULSE_SPEED,
  DIVE_DROP,
} from '../assets/scripts/core/rules.ts';
import { dogfight } from '../assets/scripts/core/duel.ts';
import { leadArrow, safeBounds, ZERO_INSETS } from '../assets/scripts/core/presentation.ts';
import { approachGate } from './pilot.mjs';

function checkRound(s, shot) {
  const aim = sightSolution(s),
    v = shot.velocity;
  const at = (t) => ({ x: shot.x + t * v.x, y: shot.y + t * v.y, z: shot.z + t * v.z });
  const origin = at(-DT);
  const nose = airframeSamples(s.player, s.craft.samples)[3];
  assert.ok(distance(origin, nose) < 1e-7, 'starts at actual nose');
  assert.ok(distance(origin, aim.from) < 1e-7);
  assert.ok(
    distance(at(distance(origin, aim.point) / PULSE_SPEED - DT), aim.point) < 1e-7,
    'passes through sight',
  );
}
test('all noses, bank, vertical attitude and lateral lead use the same pulse as the gunsight', () => {
  for (const craft of CRAFTS)
    for (const tracking of [false, true]) {
      const s = createRun(undefined, craft);
      const p = s.player;
      Object.assign(p, { y: 3500, pitch: 0.42, roll: 0.53, yaw: 0.65 });
      const d = direction(p.yaw, p.pitch);
      const e = s.enemies[0];
      Object.assign(e, {
        x: p.x + d.x * 900,
        y: p.y + d.y * 900,
        z: p.z + d.z * 900,
        yaw: 2,
        pitch: -0.04,
        speed: 275,
      });
      s.enemies = tracking ? [e] : [{ ...e, z: 5000 }];
      step(s, { x: 0.78, y: 0.31, fire: true, boost: true });
      const b = s.shots.find((b) => b.owner === 'player' && !b.missile);
      checkRound(s, b);
      const aim = sightSolution(s);
      assert.equal(aim.tracked, tracking ? e.id : 0);
      if (tracking) assert.ok(aim.point.x > e.x + 100);
      else assert.ok(Math.abs(distance(aim.point, aim.from) - PULSE_RANGE) < 1e-7);
    }
  const s = createRun(),
    [ahead, close] = s.enemies;
  Object.assign(ahead, { z: -1320 });
  Object.assign(close, { x: 65, z: -360 });
  assert.equal(
    sightSolution(s).tracked,
    ahead.id,
    'a near off-axis target should not steal the shot',
  );
  const blocked = pulseAim(
    { ...s.player, y: 100 },
    s.craft,
    { ...ahead, x: 5200, y: 100, z: -2000, speed: 0 },
    ahead.id,
  );
  assert.equal(blocked.tracked, 0);
});
test('unassisted shots converge on the first surface when aiming into water or a mountain', () => {
  const { player, craft } = createRun();
  for (const [x, y, pitch] of [
    [0, 160, -1],
    [1850, 1980, -0.95],
    [-2150, 1980, -0.87],
  ]) {
    const p = { ...player, x, y, pitch };
    const aim = pulseAim(p, craft);
    const r = distance(aim.from, aim.point);
    assert.ok(r > 1 && r < PULSE_RANGE, 'terrain in range');
    // The ray can enter the side of a tree, not just the top of a hill.
    const lead = direction(p.yaw, p.pitch);
    const point = aim.point;
    assert.ok(point.y <= surfaceHeight(point.x, point.z));
    assert.ok(
      point.y - lead.y * 0.02 > surfaceHeight(point.x - lead.x * 0.02, point.z - lead.z * 0.02),
    );
    assert.ok(Math.abs((aim.point.y - aim.from.y) / r - Math.sin(pitch)) < 1e-8);
  }
});
test('a duel shares the projected shot, climb and recovery but no solo supply or burst bonuses', () => {
  const g = dogfight.initial(119);
  const order = { x: 0, y: 0, fire: false, boost: false, scan: false, special: false };
  for (let tick = 1; tick <= 196; tick++) {
    dogfight.step(g, [{ ...order, fire: tick === 79, y: tick > 79 ? -1 : 0 }, order], tick);
    const s = dogfight.seat(g, 0);
    if (tick === 79) checkRound(s, s.shots[0]);
    assert.deepEqual(s.gates, []);
    assert.equal(s.dive.rounds, 0);
  }
  assert.ok(g.pilots[0].player.y < 1780 - DIVE_DROP);
  assert.deepEqual(
    dogfight.unpack(JSON.parse(JSON.stringify(dogfight.pack(g)))).pilots[0].burst,
    g.pilots[0].burst,
  );
});
test('a same-speed target at 1700 m in pursuit can actually be hit in either duel seat', () => {
  for (const shooter of [0, 1]) {
    const g = dogfight.initial(23);
    for (const [i, s] of g.pilots.entries())
      Object.assign(s.player, { x: 0, z: i === shooter ? 0 : -1700, yaw: 0 });
    const victim = g.pilots[1 - shooter];
    const shield = victim.player.shield;
    for (let tick = 1; tick <= 155; tick++) {
      dogfight.step(
        g,
        [0, 1].map((i) => ({
          fire: tick === 1 && i === shooter,
          x: 0,
          y: 0,
          scan: false,
          special: false,
          boost: false,
        })),
        tick,
      );
      if (tick === 1) assert.equal(g.pilots[shooter].burst.tracked, 2);
      if (tick === 104) assert.equal(g.rounds.length, 1);
    }
    assert.equal(victim.player.shield, shield - 4);
    assert.equal(g.pilots[shooter].score, 4);
  }
});
test('an offscreen vertical lead indicates its actual direction below the instruments', () => {
  const s = createRun(),
    e = s.enemies[0],
    p = s.player;
  s.enemies = [e];
  p.y = 6600;
  Object.assign(e, { x: 0, z: -1400, y: 6872, yaw: 0, pitch: 0.94, speed: 337 });
  const { position, target } = cameraView(p, false, 1);
  const angle = (q) => Math.atan2(q.y - position.y, position.z - q.z);
  const lead = angle(sightSolution(s).point) - angle(target);
  const y = 195 * (1 - Math.tan(lead) / Math.tan((27 * Math.PI) / 180));
  assert.ok(y < 0);
  const a = safeBounds(844, 390, ZERO_INSETS, ZERO_INSETS);
  const arrow = leadArrow(422, y, 844, 390, a, true);
  assert.ok(arrow.y > 80 && arrow.y < 195 && arrow.dy === -1 && arrow.x === 422);
  assert.equal(leadArrow(422, 155, 844, 390, a, false), null);
});
test('a fighter that has reached the enemy ceiling no longer predicts a phantom climb', () => {
  const s = createRun(),
    e = s.enemies[0];
  s.enemies = [e];
  s.player.y = FLIGHT_CEILING;
  Object.assign(e, {
    x: 0,
    y: FLIGHT_CEILING - 15,
    z: -1280,
    yaw: Math.PI,
    pitch: 0.1,
    phase: Math.PI / 2,
    cooldown: 7,
  });
  for (let i = 1; i <= 95; i++) {
    step(s, { fire: i === 30 });
    if (i === 30) {
      assert.equal(e.pitch, 0);
      assert.equal(s.burst.point.y, e.y);
    }
  }
  assert.equal(e.hp, e.maxHp - 18);
});
test('climb stays continuous, ascent tapers, diving accelerates and the ceiling never kicks the nose down', () => {
  for (const craft of CRAFTS) {
    const up = createRun(undefined, craft).player,
      down = { ...up };
    let ascent = 0,
      boost = false;
    while (up.y < FLIGHT_CEILING && ascent < 90 * 60) {
      const h = up.y;
      boost = advanceFlight(up, craft, { y: 1, boost: true }, boost);
      assert.ok(up.y >= h && up.pitch >= 0 && up.y <= FLIGHT_CEILING);
      ascent++;
      if (ascent === 120) {
        assert.ok(up.speed < craft.boost);
        assert.ok(up.y > CRUISE_ALTITUDE + 200);
      }
    }
    assert.equal(up.y, FLIGHT_CEILING);
    assert.ok(ascent > 25 * 60);
    for (let i = 0; i < 120; i++) advanceFlight(up, craft, { y: 1 }, false);
    assert.equal(up.y, FLIGHT_CEILING);
    assert.equal(up.pitch, 0);
    advanceFlight(up, craft, { y: -1 }, false);
    assert.ok(up.pitch < 0 && up.y < FLIGHT_CEILING);
    for (let i = 0; i < 180; i++) advanceFlight(down, craft, { y: -1 }, false);
    assert.ok(down.y < CRUISE_ALTITUDE - 400);
    assert.ok(down.speed > craft.speed * 1.17);
  }
});
test('both supply routes are physically flyable and one pass consumes the pair', () => {
  for (const craft of CRAFTS)
    for (const index of [0, 1]) {
      const s = createRun(MISSIONS[1], craft),
        p = s.player;
      const gate = s.gates[index];
      assert.ok(gate.y > surfaceHeight(gate.x, gate.z) + GATE_RADIUS);
      const before = s.missiles;
      for (let t = 0; t < 720 && s.gates.length; t++) step(s, approachGate(p, gate));
      assert.equal(s.tactics.passes, 1, craft.id + ' ' + gate.kind);
      assert.equal(s.tactics.dives, index, craft.id + ' can chain the low approach into a dive');
      assert.equal(s.gates.length, 0);
      assert.equal(s.missiles, before + (index === 0 ? 2 : 0));
      if (index === 1) assert.ok(p.shield >= craft.shield);
      for (let j = 0; j < 60; j++) step(s);
      assert.equal(s.tactics.passes, 1);
    }
});
test('gate sweep is one-way, expires, respects radius, and rejects unsafe or unknown routes', () => {
  const s = createRun(MISSIONS[1]);
  const g = s.gates[0];
  const a = { ...g, z: g.z + 50 },
    b = { ...g, z: g.z - 50 };
  assert.ok(gateDistance(g, a) > 0 && crossesGate(g, a, b));
  assert.ok(!crossesGate(g, b, a));
  assert.ok(
    !crossesGate(g, { ...a, y: a.y + GATE_RADIUS + 1 }, { ...b, y: b.y + GATE_RADIUS + 1 }),
  );
  assert.deepEqual(supplyGates({ ...s.player, y: FLIGHT_CEILING }, false), []);
  s.tick = s.gateExpiry - 1;
  step(s);
  assert.deepEqual(s.gates, []);
  assert.equal(s.tactics.passes, 0);
  const bad = structuredClone(MISSIONS[0]);
  bad.waves[1].supply = 'bad';
  assert.throws(() => validateMission(bad));
});
test('dive needs actual lost altitude, triggers once, spends at fire and expires on the run clock', () => {
  for (const fire of [true, false]) {
    const s = createRun();
    while (!s.dive.rounds && s.tick < 180) step(s, { y: -1 });
    assert.ok(s.player.y <= CRUISE_ALTITUDE - DIVE_DROP);
    assert.equal(s.tactics.dives, 1);
    assert.equal(s.dive.rounds, 6);
    let shots = 0;
    while (s.tick <= s.dive.until) {
      step(s, { fire: fire && shots < 7, y: s.player.pitch < 0 ? 1 : 0 });
      if (s.events.includes('shoot')) {
        const b = s.shots.findLast((b) => b.owner === 'player');
        assert.equal(b.charged, shots < 6);
        shots++;
      }
    }
    assert.equal(shots, fire ? 7 : 0);
    assert.equal(s.dive.rounds, 0);
    assert.equal(s.tactics.dives, 1);
  }
  const s = createRun();
  let alert = 0;
  while (s.status === 'running') {
    step(s, { y: -1 });
    if (terrainAlert(s.player) && !alert) alert = s.tick;
  }
  assert.ok(alert > 0 && s.tick - alert > 120);
  assert.ok(s.events.includes('crash'));
  assert.equal(createRun().dive.rounds, 0);
});
test('a committed salvo hits level flight and misses both a dive and a climb after warning', () => {
  for (const y of [0, -1, 1]) {
    const s = createRun(),
      e = s.enemies[0];
    s.enemies = [e];
    Object.assign(e, { kind: 'heavy', z: -1600, yaw: Math.PI, cooldown: CHARGE_SECONDS, phase: 0 });
    step(s);
    const locked = structuredClone(e.salvo);
    assert.ok(locked && e.telegraph > 0);
    let fired = false;
    for (let tick = 2; tick < 220; tick++) {
      step(s, { y: tick > 20 && tick < 80 ? y : 0 });
      if (tick === 80) assert.deepEqual(e.salvo, locked);
      if (s.events.includes('enemy-fire')) fired = true;
    }
    assert.ok(fired);
    assert.equal(s.player.shield, s.craft.shield - (y === 0 ? 14 : 0));
  }
});
test('charged fire carries its damage to impact, and two shots or one missile interrupt an actual volley', () => {
  for (const missile of [false, true]) {
    const s = createRun(),
      e = s.enemies[0];
    s.enemies = [e];
    Object.assign(e, {
      kind: 'heavy',
      hp: 300,
      maxHp: 300,
      z: -1100,
      yaw: Math.PI,
      cooldown: CHARGE_SECONDS,
      phase: 0,
    });
    s.dive.rounds = 6;
    s.dive.until = 360;
    for (let t = 0; t < 106; t++) {
      step(s, { fire: !missile && t < 9, missile: missile && t === 1 });
      if (t === 8) assert.ok(e.salvo && e.telegraph > 0);
    }
    assert.equal(e.hp, 300 - (missile ? 90 : 54));
    assert.equal(s.tactics.breaks, 1);
    assert.equal(e.telegraph, 0);
    assert.ok(e.cooldown > 2);
    assert.ok(!s.shots.some((b) => b.owner === 'enemy'));
  }
});
