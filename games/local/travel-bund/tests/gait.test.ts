import assert from 'node:assert/strict';
import { test } from 'node:test';
import { advanceFeet, armPose, gait, stride } from '../src/night/gait.ts';
import { Crowd } from '../src/night/crowd.ts';
import { visitor } from '../src/night/wardrobe.ts';
import { Geometry, type Walker } from '../src/night/street.ts';
import { pedestrians } from '../src/night/pedestrians.ts';
import { footLevel } from '../src/night/furniture.ts';
import { solve } from './city-player.mjs';
import {
  camera,
  distance,
  nodes,
  HZ,
  missions,
  scene,
  start,
  run,
  route,
  pathLength,
  along,
} from '../src/night/trail.mjs';

const span = [1.03, 0.476];

test('结伴同速仍有不同步频、承重时间和手臂弧线，腕、肘和肩错峰摆动', () => {
  const rates: number[] = [],
    holds: number[] = [],
    swings: number[] = [];
  for (let id = 1000; id < 1180; id++) {
    const v = visitor(id),
      style = gait(id);
    rates.push((120 * 1.16) / (v.size * v.length));
    holds.push(style.support);
    const pose = (phase: number, side = 1, load = 1) =>
      armPose(style, phase, side, 1, 1, 0, 0, v.armSwing, v.armBend, load);
    assert.ok(pose(0).swing < 0 && pose(0, -1).swing > 0);
    assert.ok(Math.abs(pose(0, 1, 0.32).swing) < Math.abs(pose(0).swing) * 0.4);
    const peak = (key: 'swing' | 'flex' | 'wrist') => {
      const cycle = Array.from({ length: 100 }, (_, i) => pose(i / 100)[key]);
      return cycle.indexOf(Math.max(...cycle));
    };
    swings.push(pose(0.5).swing);
    assert.ok(Math.abs(peak('swing') - peak('wrist')) > 8);
    assert.ok(Math.abs(peak('swing') - peak('flex')) > 3);
  }
  const spread = (series: number[]) => Math.max(...series) - Math.min(...series);
  assert.ok(spread(rates) > 45 && spread(holds) > 0.06 && spread(swings) > 0.61);
});

function floorEdge(g: Geometry, w: Walker, side: number) {
  const style = gait(w.id),
    v = visitor(w.id),
    s = w.feet!;
  const step = stride(w, side, s.cycle, v.length, v.size, v.build, s.effort, style);
  if (step.swing) return;
  const c = Math.cos(w.yaw),
    b = Math.sin(w.yaw);
  const x = w.x + v.size * (c * step.z + b * step.x * v.build);
  const z = w.z + v.size * (b * step.z - c * step.x * v.build);
  const reach = v.size * 0.139 * (v.legStyle % 2 ? 0.94 : 1);
  const radius = step.pitch < 0 ? -reach : reach;
  const u = x + radius * Math.cos(w.yaw + step.yaw);
  const d = z + radius * Math.sin(w.yaw + step.yaw);
  const y = footLevel({ x, z }) + v.size * 0.001;
  // Inspect the actual vertices uploaded to WebGL, not just the phase.
  const mesh = g.values;
  let close = Infinity;
  for (let k = 0; k < mesh.length; k += 9)
    if (Math.abs(mesh[k + 1] - y) < 0.0001)
      close = Math.min(close, Math.hypot(mesh[k] - u, mesh[k + 2] - d));
  assert.ok(close < 0.0001, 'lost ground contact ' + w.id + ' at ' + s.cycle + ' / ' + close);
  return { x, z };
}

test('急停、原地转半圈和重启时，两脚换重心，鞋底顶点围绕触地点翻滚', () => {
  const g = new Geometry(),
    marks = new Geometry(),
    dt = 1 / 30;
  for (const [id, range] of [
    [1000, 2.5],
    [1008, 6],
    [1011, 9],
    [1015, 18],
  ]) {
    const w: Walker = { ...nodes.view, yaw: 2.94, id, metres: 0 };
    let previous: ({ x: number; z: number } | undefined)[] = [];
    let pivots = 0,
      contacts = 0,
      stopped = 0;
    for (let i = 0; i <= 188; i++) {
      const t = i * dt;
      const speed =
        t < 1.2
          ? 1.34
          : t < 1.86
            ? (1.34 * (1.86 - t)) / 0.66
            : t < 4.6
              ? 0
              : Math.min(1.16, (t - 4.6) * 2.4);
      const yaw = w.yaw;
      const f = Math.min(1, Math.max(0, (t - 2.15) / 1.81));
      const turn = 2.94 + Math.PI * f * f * (3 - 2 * f);
      w.yaw = Math.atan2(Math.sin(turn), Math.cos(turn));
      const dx = speed * dt * Math.cos(w.yaw),
        dz = speed * dt * Math.sin(w.yaw);
      w.x += dx;
      w.z += dz;
      w.metres += speed * dt;
      advanceFeet(w, visitor(id), i ? dt : -1, dx, dz, w.yaw - yaw);
      const cam = { ...camera(w, Math.PI), x: w.x + range };
      g.reset();
      marks.reset();
      pedestrians(g, cam, [w], span, t, marks);
      const now = [-1, 1].map((side) => floorEdge(g, w, side));
      assert.ok(now.some(Boolean), 'airborne');
      for (let k = 0; k < 2; k++) {
        const a = previous[k],
          b = now[k];
        if (a && b) {
          contacts++;
          assert.ok(distance(a, b) < 0.00001);
        }
        if (!a && b && f > 0 && f < 1) pivots++;
      }
      if (t > 4.41 && t < 4.6 && now.every(Boolean)) stopped++;
      previous = now;
    }
    assert.ok(
      pivots >= 2 && contacts > 155 && stopped > 0,
      'no weight transfer ' + id + ' ' + [pivots, contacts, stopped],
    );
  }
});

test('视线移开不重置落点，同一帧回看不多走一步，回放跳时重新定位', () => {
  const a = new Crowd(),
    b = new Crowd();
  const cam = camera('henan', 0);
  const poses = (c: Crowd, t: number, yaw: number) =>
    c
      .at(t, { ...cam, yaw }, span, {})
      .filter((p) => p.feet)
      .map((p) => [p.id, p.x, p.z, p.yaw, p.feet!.cycle, p.feet!.left.x, p.feet!.right.z]);
  for (let i = 0; i < 70; i++) {
    poses(a, i / 30, 0);
    poses(b, i / 30, Math.PI);
  }
  const expected = poses(a, 70 / 30, 0);
  assert.ok(expected.length > 8);
  assert.deepEqual(poses(b, 70 / 30, 0), expected);
  assert.deepEqual(poses(a, 70 / 30, 0), expected);
  assert.deepEqual(poses(a, 0, 0), poses(new Crowd(), 0, 0));
});

test('追踪回头时头肩先转，起跑和急停只改变表现，三个角色的位置、装束和判定仍与回放相同', () => {
  const def = missions[4],
    seed = 351;
  const { frames, game } = solve(def, seed);
  const s = start(def, seed);
  const crowd = new Crowd();
  let glanced = 0,
    running = 0,
    fast = 0;
  let last: Walker | undefined;
  for (const frame of frames) {
    if (!frame.ticks) {
      run(s, frame.input, 0);
      continue;
    }
    for (let ticks = frame.ticks; ticks > 0; ticks -= 8) {
      run(s, frame.input, Math.min(ticks, 8));
      const layer = { ...scene(s), glance: s.turn, sprint: s.phase === 2 };
      const seen = crowd.at(s.tick / HZ, s.cam, span, layer);
      for (const [i, p] of layer.people.entries()) {
        const w = seen[i];
        assert.deepEqual([w.x, w.z, w.id, w.bag, w.coat], [p.x, p.z, p.id, p.bag, p.coat]);
        assert.ok(w.feet && !('feet' in p));
        if (i) assert.ok(w.lookBack === 0);
      }
      const w = seen[0];
      if (s.phase) {
        if (s.turn === 1) {
          glanced++;
          assert.equal(Math.abs(w.lookBack!), 1);
          assert.ok(Math.cos(w.yaw - layer.people[0].yaw) < -0.7);
        }
        if (s.phase === 2 && w.feet!.sprint > 0.94) running++;
        if (last && s.turn > 0 && Math.cos(w.yaw - last.yaw) < 0.91) fast++;
        last = w;
      }
    }
  }
  assert.ok(glanced > 20 && running > 10);
  assert.equal(fast, 0);
  assert.deepEqual(s, game);
});

test('迎面避让和路口掉头时不会把后脚拖出正常步幅', () => {
  let turns = 0;
  for (const [from, to, speed, begin] of [
    ['henan', 'sichuan', 0, 23],
    ['nanjing', 'peace', 0, 23],
    ['chen', 'view', 3.45, 14],
    ['chen', 'view', 6.2, 0],
  ] as const) {
    const c = new Crowd(),
      line = route(from, to);
    const length = pathLength(line);
    let yielding = 0;
    for (let i = 0; i < 215; i++) {
      const t = begin + i / 30;
      const at = along(line, Math.min(t * speed, length), 0, true);
      for (const p of c.at(t, camera(at, at.yaw), span, {})) {
        const state = p.feet;
        const range = distance(p, at);
        if (!state || range > 13) continue;
        if (speed === 6.2 && t * speed < length && range < 2) {
          yielding++;
          assert.ok(range > 0.5, 'runner and visitor overlap ' + p.id + ' at ' + t);
        }
        const v = visitor(p.id);
        if (Math.abs(state.turn) > 1.6) turns++;
        const soles = [1, -1].map((d) => {
          const foot = stride(
            p,
            d,
            state.cycle,
            v.length,
            v.size,
            v.build,
            state.effort,
            gait(p.id),
          );
          assert.ok(
            Math.hypot((foot.x - d * 0.086) * v.build, foot.z) < 0.68,
            'long step ' + p.id + ' at ' + t,
          );
          return foot;
        });
        assert.ok(!soles[0].swing || !soles[1].swing);
        assert.ok(distance(soles[0], soles[1]) > 0.11);
      }
    }
    if (speed === 6.2) assert.ok(yielding > 120);
  }
  assert.ok(turns > 70);
});

test('陈毅广场双向上下阶时先跨过阶沿再承重，支撑脚跟和鞋尖都落在踏面上', () => {
  const crowd = new Crowd(),
    cam = { ...camera('view', Math.PI), x: -365, pitch: -0.22 };
  const g = new Geometry(),
    marks = new Geometry();
  let up = 0,
    down = 0,
    planted = 0;
  for (let i = 0; i < 250; i++) {
    const t = i / 30;
    for (const p of crowd.at(t, cam, [1.4, 0.8], {})) {
      const s = p.feet;
      if (!s?.steps || Math.abs(p.z + 210) > 8 || s.steps < 0.99) continue;
      const v = visitor(p.id);
      const mesh = i % 17 === 0;
      if (mesh) {
        g.reset();
        marks.reset();
        pedestrians(g, cam, [p], [1.4, 0.8], t, marks);
      }
      const soles = [1, -1].map((side) => {
        const foot = stride(p, side, s.cycle, v.length, v.size, v.build, s.effort, gait(p.id));
        const x = p.x + v.size * (Math.cos(p.yaw) * foot.z + Math.sin(p.yaw) * foot.x * v.build);
        const z = p.z + v.size * (Math.sin(p.yaw) * foot.z - Math.cos(p.yaw) * foot.x * v.build);
        const y = (foot.level ?? footLevel({ x, z })) + foot.lift * v.size;
        const yaw = p.yaw + foot.yaw;
        const r = 0.139 * v.size * (v.legStyle % 2 ? 0.94 : 1);
        for (const sign of [-1, 1]) {
          const d =
            r * (Math.cos(foot.pitch) * sign + Math.sign(foot.pitch) * (1 - Math.cos(foot.pitch)));
          const floor = footLevel({ x: x + d * Math.cos(yaw), z: z + d * Math.sin(yaw) });
          const edge = y + r * (Math.abs(Math.sin(foot.pitch)) - sign * Math.sin(foot.pitch));
          assert.ok(edge > floor - 0.01, 'stair edge ' + p.id + ' at ' + t);
        }
        if (!foot.swing) {
          if (mesh) floorEdge(g, p, side);
          planted++;
        } else if (s.target && s.target.to > s.target.from) up++;
        else if (s.target && s.target.to < s.target.from) down++;
        return { x, z };
      });
      assert.ok(distance(soles[0], soles[1]) > 0.11);
    }
  }
  assert.ok(planted > 800 && up > 120 && down > 120);
});
