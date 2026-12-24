import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Crowd, strolling } from '../src/night/crowd.ts';
import { moving, Traffic } from '../src/night/life.ts';
import { pedestrians } from '../src/night/pedestrians.ts';
import { Geometry, type Walker } from '../src/night/street.ts';
import { attention, visitor } from '../src/night/wardrobe.ts';
import {
  along,
  arrive,
  camera,
  distance,
  height,
  nodes,
  pathLength,
  route,
  seats,
  shore,
  zhongshan,
} from '../src/night/trail.mjs';

const span = [(0.476 * 844) / 390, 0.476];
test('左右袖山在前后、侧面和各档步态下均有封口，不能在肩高留下单边', () => {
  const origin = nodes.view;
  const point = (m: Float32Array, i: number) => [m[i], m[i + 1], m[i + 2]].join(',');
  for (const range of [2.6, 5.6, 7.61, 13.99, 14.01, 24])
    for (let i = 0; i < 12; i++) {
      const yaw = (i * Math.PI) / 6;
      const person = { ...origin, yaw, coat: 2, id: 211, metres: i * 0.193, passing: true };
      const cam = { ...camera('view', Math.PI), x: origin.x + range };
      const g = new Geometry();
      pedestrians(g, cam, [person], span, 1.12 + i * 0.17);
      const m = g.values;
      const edges = new Set<string>();
      let left = 0,
        right = 0;
      for (let j = 0; j < m.length; j += 27) {
        if (m[j + 8] !== 1) continue;
        for (let k = 0; k < 3; k++) {
          const a = j + 9 * k,
            b = j + 9 * ((k + 1) % 3);
          const across = Math.sin(yaw) * (m[a] - origin.x) - Math.cos(yaw) * (m[a + 2] - origin.z);
          if (m[a + 1] - height(origin) < 1.26 || Math.abs(across) < 0.155) continue;
          if (across < 0) left++;
          else right++;
          const first = point(m, a),
            last = point(m, b);
          const id = first + '>' + last,
            opposite = last + '>' + first;
          if (!edges.delete(opposite)) edges.add(id);
        }
      }
      assert.ok(left > 2 && right > 2);
      // An edge exiting the selection can have its other endpoint below the
      // shoulder. Only edges whose two ends are in the sleeve must be paired.
      for (const edge of edges) {
        const [x, y, z] = edge.split('>')[1].split(',').map(Number);
        const lateral = Math.sin(yaw) * (x - origin.x) - Math.cos(yaw) * (z - origin.z);
        assert.ok(
          y - height(origin) < 1.26 || Math.abs(lateral) < 0.155,
          'open shoulder ' + range + ' m, angle ' + i + ': ' + edge,
        );
      }
    }
});

test('人群身份不随取景顺序变化，外貌、身形、配色、步幅和随身物可独立搭配', () => {
  const cast = Array.from({ length: 384 }, (_, i) => visitor(i + 1000));
  assert.equal(new Set(cast.map((v) => v.face)).size, 12);
  assert.equal(new Set(cast.map((v) => v.hat)).size, 3);
  assert.equal(new Set(cast.map((v) => v.outer)).size, 3);
  assert.equal(new Set(cast.map((v) => v.carry)).size, 4);
  const looks = cast.map((v) => [v.face, v.outfit, v.coat, v.pants, v.hat, v.carry].join('/'));
  assert.ok(new Set(looks).size > 370);
  assert.ok(cast.some((v) => v.skirt) && cast.some((v) => v.glasses));
  assert.ok(cast.some((v) => v.pace < 1) && cast.some((v) => v.pace > 1.5));
  for (let i = cast.length - 1; i >= 0; i--) assert.equal(visitor(1000 + i), cast[i]);
  const rhythm = (phone: boolean, key: 'checking' | 'gesture') => {
    const look = cast.find((v) => v.phone === phone && v.carry === 'none')!;
    const series = Array.from({ length: 180 }, (_, i) => attention(look, i / 10, 1, true)[key]);
    assert.ok(Math.max(...series) > 0.8 && Math.min(...series) < 0.05);
    assert.ok(series.slice(1).every((value, i) => Math.abs(series[i] - value) < 0.38));
  };
  rhythm(true, 'checking');
  rhythm(false, 'gesture');
});

test('观景时放缓步频仍连续前进，掉头查看人群不会重置队形', () => {
  let previous = strolling(0, 24, 3),
    slowed = 0;
  for (let i = 1; i <= 5000; i++) {
    const now = strolling(i / 100, 24, 3);
    if (now.pace < 0.72) slowed++;
    const rate = (now.elapsed - previous.elapsed) * 100;
    assert.ok(rate >= 0.709 && rate <= 1.0001);
    assert.ok(Math.abs(now.pace - previous.pace) < 0.0032);
    assert.ok(Math.abs(rate - (now.pace + previous.pace) * 0.5) < 0.0001);
    previous = now;
  }
  assert.ok(slowed >= 590);
  const crowd = new Crowd(),
    cam = camera('view', 1.57);
  const pose = (yaw: number) =>
    crowd.at(7, { ...cam, yaw }, span, {}).map((p) => [p.id, p.x, p.z, p.yaw, p.metres]);
  const before = pose(cam.yaw);
  pose(-cam.yaw);
  assert.deepEqual(pose(cam.yaw), before);
});

test('南京路与滨江有双向人流，近处让行连续、游客看江及坐椅有落点', () => {
  let sitting = 0,
    shoreline = 0,
    paired = 0;
  for (const [from, to] of [
    ['henan', 'nanjing'],
    ['parkBend', 'bullView'],
    ['chen', 'view'],
  ]) {
    const l = route(from, to),
      crowd = new Crowd();
    let prev = new Map<number, Walker>(),
      peak = 0;
    for (let i = 0; i < 120; i++) {
      const p = along(l, (i / 30) * 3.45, 0, true),
        cam = { ...camera(p, p.yaw) };
      const people = crowd.at(21 + i / 30, cam, span, {});
      const now = new Map<number, Walker>();
      let count = 0;
      for (const w of people) {
        const dx = w.x - p.x,
          dz = w.z - p.z;
        const forward = dx * Math.cos(p.yaw) + dz * Math.sin(p.yaw);
        if (
          Math.hypot(dx, dz) > 32 ||
          Math.abs(dz * Math.cos(p.yaw) - dx * Math.sin(p.yaw)) > forward * span[0]
        )
          continue;
        count++;
        if (w.companion) paired++;
        if (w.seated) {
          assert.ok(seats.some((s: { x: number; z: number }) => distance(w, s) < 0.81));
          sitting++;
        } else if (w.overlook) {
          assert.ok(shore(w.z) - w.x >= 0.68);
          shoreline++;
        }
        const before = prev.get(w.id);
        if (before) assert.ok(distance(before, w) < 0.123, 'abrupt move ' + w.id);
        now.set(w.id, { ...w });
      }
      peak = Math.max(count, peak);
      prev = now;
    }
    assert.ok(peak > 17, 'too few pedestrians at ' + from);
  }
  assert.ok(sitting && shoreline && paired);
});

test('人行横道分批放行、车辆可恢复，路况不由镜头方向决定', () => {
  const flow = new Traffic(),
    cam = camera('peace', 0);
  const length = pathLength(zhongshan);
  let crossing = false,
    driving = false;
  for (let i = 0; i < 58 * 10; i++) {
    const t = i / 10;
    const people = flow.crowd.at(t, cam, span, {});
    flow.advance(t, arrive('view'), []);
    const group = people.filter((p) => p.x > -433 && p.x < -414 && Math.abs(p.z + 230) < 3);
    if (group.length) crossing = true;
    for (const [lane, track] of flow.lanes.entries())
      for (const [j, m] of track.entries()) {
        const car = along(
          zhongshan,
          lane === 0 ? m : length - m,
          lane === 0 ? 3.78 : lane === 1 ? -2.6 : -5.67,
        );
        if (Math.abs(car.z + 230) > 12) continue;
        if (t > 41 && Math.abs(car.z + 230) < 2) driving = true;
        for (const w of group)
          assert.ok(
            distance(car, w) > (lane === 1 && j % 4 === 0 ? 6.24 : 2.65),
            'vehicle in crossing',
          );
      }
  }
  assert.ok(crossing && driving);
});

test('沿步行街转身时远处人群仍在场，顶点缓冲复用且动态几何留有余量', () => {
  const flow = new Traffic(),
    g = new Geometry(),
    marks = new Geometry();
  const l = route('henan', 'nanjing');
  let peak = 0;
  for (let i = 0; i < 32; i++) {
    const p = along(l, i * 1.05, 0, true),
      cam = camera(p, p.yaw + Math.sin(i / 5) * 0.44);
    moving(g, cam, i * 0.19, span, {}, flow, marks);
    peak = Math.max(peak, (g.values.length + marks.values.length) / 27);
    if (i === 0) assert.ok(g.values.some((v, k) => k % 9 === 8 && v === 51));
  }
  assert.ok(peak < 44000, 'dynamic triangles ' + peak);
  const { buffer } = g.values;
  g.reset();
  assert.equal(g.values.length, 0);
  assert.equal(g.values.buffer, buffer);
});
