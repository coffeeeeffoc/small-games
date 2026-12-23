import assert from 'node:assert/strict';
import { test } from 'node:test';
import { footLevel } from '../src/night/furniture.ts';
import { promenade } from '../src/night/life.ts';
import { environment, sceneFragment } from '../src/night/optics.ts';
import { appearance, pedestrians, stride } from '../src/night/pedestrians.ts';
import { eyeClosure, portrait } from '../src/night/portrait.ts';
import { Geometry } from '../src/night/street.ts';
import { nodes } from '../src/night/trail.mjs';

test('晴天道路和广场只使用世界坐标着色，倒影留在江面', () => {
  assert.doesNotMatch(sceneFragment, /reflection|gl_FragCoord/);
  assert.match(environment, /texture2D\(reflection/);
});

test('同款衣服的追踪目标和干扰者有不同的脸', () => {
  const cast = [211, 212, 213].map((id) =>
    appearance({ ...nodes.view, id, coat: 1, metres: 0, yaw: 0 }),
  );
  assert.deepEqual(
    cast.map((actor) => actor.outfit),
    [1, 1, 1],
  );
  assert.equal(new Set(cast.map((actor) => actor.face)).size, 3);
});

test('每个细节级别的正侧面采样都留在同一人物的图集行内', () => {
  for (let face = 0; face < 6; face++) {
    let previous = Infinity;
    for (let detail = 0; detail < 4; detail++) {
      const g = new Geometry();
      portrait(g, face, detail, (x, y, z) => [x, y, z], 1, false, 1);
      assert.ok(g.values.length > 0 && g.values.length < previous);
      assert.equal(g.values.length % 27, 0);
      previous = g.values.length;
      assert.ok(g.values.every(Number.isFinite));
      for (let i = 0; i < g.values.length; i += 9) {
        for (const column of [4, 6]) {
          const u = g.values[i + column];
          const row = g.values[i + column + 1] * 6 - face;
          assert.ok(u >= 0 && u <= 1 && row > 0 && row < 1);
        }
        assert.ok(g.values[i + 8] >= 21 && g.values[i + 8] <= 22);
      }
    }
  }
});

test('近景眨眼短暂、错开，镜头离开再回来不重置动作', () => {
  const series = (id: number) => Array.from({ length: 500 }, (_, i) => eyeClosure(id, i / 100));
  const first = series(8);
  assert.ok(Math.max(...first) > 0.98);
  assert.ok(first.filter((value) => value > 0).length < 40);
  assert.notDeepEqual(first, series(9));
  assert.deepEqual(first, series(8));
});

test('脚掌在支撑期不滑动，抬腿和落地时脚踝连续', () => {
  const length = 1.31;
  const ankle = (phase: number) => stride(phase, length, 0.923);
  for (let i = 0; i <= 100; i++) {
    const t = i / 100;
    const { z, y } = ankle(t);
    assert.ok(y >= 0.086);
    if (t <= 0.6) assert.ok(Math.abs(t * length + z - length * 0.3) < 1e-8);
  }
  assert.ok(ankle(0.8).y > 0.18);
  for (const t of [0.6, 1]) {
    const left = ankle(t - 0.00001),
      right = ankle(t + 0.00001);
    assert.ok(Math.hypot(left.z - right.z, left.y - right.y) < 0.00004);
  }
});

test('走到街角减速转身，方向和累计步程连续', () => {
  for (const length of [2, 36]) {
    const half = length + Math.min(0.86, length * 0.19);
    const sample = (at: number) => promenade(at, length);
    assert.equal(sample(0).at, 0);
    assert.equal(sample(half).at, length);
    assert.equal(sample(half).pace, 0);
    assert.equal(sample(half * 2).at, 0);
    assert.equal(sample(half * 2).advance, length * 2);
    let last = sample(0);
    for (let i = 1; i <= 2000; i++) {
      const now = sample((half * 2 * i) / 2000);
      assert.ok(now.advance >= last.advance);
      assert.ok(Math.cos(now.angle - last.angle) > 0.99);
      last = now;
    }
    assert.ok(Math.cos(last.angle - sample(0).angle) > 0.999);
  }
});

test('六种体形的鞋底及独立阴影贴合步行街、观景台和外白渡桥桥面', () => {
  for (const [p, level] of [
    [{ x: nodes.henan.x + 1, z: nodes.henan.z }, 0.055],
    [nodes.view, 3.15],
    [nodes.bridge, 1.28253],
  ] as const) {
    assert.ok(Math.abs(footLevel(p) - level) < 0.00001);
    for (let id = 1; id <= 6; id++) {
      const g = new Geometry(),
        decals = new Geometry();
      pedestrians(
        g,
        { ...p, x: p.x - 2, yaw: 0, pitch: 0, zoom: 1 },
        [{ ...p, id, metres: 0, yaw: Math.PI, idle: true }],
        [1.5, 0.8],
        0,
        decals,
      );
      const minimum = (mesh: Geometry) => Math.min(...mesh.values.filter((_, i) => i % 9 === 1));
      assert.ok(Math.abs(minimum(g) - level) < 0.002);
      assert.ok(minimum(decals) > level && minimum(decals) < level + 0.01);
      assert.equal(g.offset, 0);
      assert.equal(decals.offset, 0);
    }
  }
});
