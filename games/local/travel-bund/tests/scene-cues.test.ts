import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bridgeLength, bridgeCos, bridgeSin, bridgeDeck } from '../src/night/bridge.ts';
import { Field } from '../src/night/field.mjs';
import { Crowd } from '../src/night/crowd.ts';
import { footLevel } from '../src/night/furniture.ts';
import { illumination, silhouette } from '../src/night/lighting.ts';
import { bags } from '../src/night/pedestrians.ts';
import { renderProp } from '../src/night/relics.ts';
import { Geometry, type Prop, type Point } from '../src/night/street.ts';
import { camera, missions, start, scene, nodes } from '../src/night/trail.mjs';
import { dial, cloth, metal, enamel, leather, sole } from '../src/night/workshop.ts';

function inspect(p: Prop, range = 3) {
  const mesh = new Geometry(),
    decals = new Geometry();
  const view = camera({ ...p, x: p.x + range }, Math.PI);
  renderProp(mesh, decals, view, p, 0.89, bags);
  const values = mesh.values,
    marks = decals.values;
  const kinds = new Set<number>();
  assert.ok(values.length > 0 && values.length % 27 === 0 && values.every(Number.isFinite), p.kind);
  assert.ok(marks.every(Number.isFinite));
  assert.equal(mesh.offset, 0);
  assert.equal(decals.offset, 0);
  let low = Infinity,
    high = -Infinity;
  for (let i = 0; i < values.length; i += 9) {
    kinds.add(values[i + 8]);
    low = Math.min(low, values[i + 1]);
    high = Math.max(high, values[i + 1]);
  }
  return { values, marks, kinds, low, high, triangles: values.length / 27 };
}

test('近看道具的包角、皮纹、表盘和伞骨各有独立材质，远看保留全形和落点', () => {
  const patterns: [string, number[]][] = [
    ['case', [metal, leather]],
    ['lock', [metal, leather]],
    ['clock', [metal, dial]],
    ['umbrella', [cloth, metal]],
    ['barrier', [enamel]],
    ['satchel', [metal, leather]],
    ['display', [metal, dial]],
    ['lamp', [6]],
    ['tag', [metal]],
    ['print', [sole]],
    ['flag', [cloth]],
  ];
  let near = 0,
    far = 0;
  for (const [kind, finish] of patterns) {
    const p = { ...nodes.view, kind, yaw: 0.273, angle: -0.671 };
    const a = inspect(p),
      b = inspect(p, 89);
    for (const f of finish) assert.ok(a.kinds.has(f) && b.kinds.has(f), kind + ' ' + f);
    assert.ok(Math.abs(a.low - b.low) < 0.002 && Math.abs(a.high - b.high) < 0.002, kind);
    if (!['print', 'flag', 'satchel'].includes(kind))
      assert.ok(a.marks.length > 0, kind + ' missing contact');
    if (['clock', 'barrier', 'case', 'umbrella'].includes(kind)) {
      assert.ok(a.triangles > b.triangles, kind);
      assert.ok(Math.abs(a.low - footLevel(p)) < 0.002, kind + ' feet');
      near += a.triangles;
      far += b.triangles;
    }
  }
  assert.ok(near < 3700 && far < 1450, JSON.stringify({ near, far }));
});

test('展柜里的怀表与本局物证一致，回放进度不会带动坏表', () => {
  const field = new Field();
  for (const seed of [1, 19, 28, 91]) {
    const run = start(
      missions.find((m) => m.method === 'watch'),
      seed,
    );
    run.phase = 1;
    field.session = { run };
    for (const tick of [19, 182, 375]) {
      run.tick = tick;
      field.focusNow();
      const watch = field.layer.props.find((p: Prop) => p.kind === 'display');
      assert.equal(Math.round((30 * watch.angle) / Math.PI), run.def.minute + 5);
      const { values } = inspect(watch);
      let longest = 0;
      for (let i = 0; i < values.length; i += 9) {
        if (values[i + 8] !== enamel || values[i + 3] < 0.45 || values[i + 4] > 0.15) continue;
        const x = values[i] - watch.x,
          z = values[i + 2] - watch.z;
        const front = x * Math.cos(watch.yaw) + z * Math.sin(watch.yaw);
        const horizontal = (x * Math.sin(watch.yaw) - z * Math.cos(watch.yaw)) * Math.sign(front);
        const vertical = values[i + 1] - footLevel(watch) - 1.485;
        longest = Math.max(
          longest,
          horizontal * Math.sin(watch.angle) + vertical * Math.cos(watch.angle),
        );
      }
      assert.ok(Math.abs(longest - 0.288 * 0.411) < 0.001);
    }
  }
});

test('红色分针两面同向，异常倒转不随玩家朝向改变', () => {
  for (const yaw of [0, 0.73, -1.49, Math.PI])
    for (const direct of [1, -1]) {
      const p = { ...nodes.view, kind: 'clock', yaw, angle: Math.PI * 0.5 * direct };
      const { values } = inspect(p);
      const hands = [0, 0],
        tips = [0, 0];
      for (let i = 0; i < values.length; i += 9) {
        if (values[i + 8] !== enamel || values[i + 3] < 0.45 || values[i + 4] > 0.15) continue;
        const x = values[i] - p.x,
          z = values[i + 2] - p.z;
        const side = Math.sign(x * Math.cos(yaw) + z * Math.sin(yaw));
        const end = (x * Math.sin(yaw) - z * Math.cos(yaw)) * side * direct;
        const j = side > 0 ? 1 : 0;
        hands[j]++;
        tips[j] = Math.max(tips[j], end);
      }
      assert.deepEqual(hands, [12, 12]);
      for (const tip of tips) assert.ok(Math.abs(tip - 0.288) < 0.001);
    }
});

test('腾空的物件与落地的阴影分离，桥顶前后和两侧的受光及投影都贴合桥面', () => {
  for (const kind of ['case', 'umbrella', 'barrier']) {
    const p = { ...nodes.henan, x: nodes.henan.x + 6, kind };
    const a = inspect(p),
      b = inspect({ ...p, altitude: 1.07 });
    assert.ok(Math.abs(b.low - a.low - 1.07) < 0.001);
    for (let i = 1; i < a.marks.length; i += 9)
      assert.ok(Math.abs(b.marks[i] - a.marks[i]) < 0.001);
  }
  for (const direction of [-1, 1])
    for (const s of [11, bridgeLength * 0.5 - 0.15, bridgeLength * 0.5 + 0.15, bridgeLength - 5]) {
      const k = direction * 8.28;
      const p = {
        x: -420.5 + bridgeCos * s - bridgeSin * k,
        z: -648 + bridgeSin * s + bridgeCos * k,
      };
      const light = illumination(p);
      const toward =
        (Math.cos(light.yaw) * bridgeSin - Math.sin(light.yaw) * bridgeCos) * direction;
      assert.ok(toward > 0.99);
      const decals = new Geometry();
      const y = footLevel(p);
      silhouette(decals, p, light, y + 0.006, 1, 1, false, 0);
      const a = decals.values;
      assert.ok(a.length >= 54 * 3);
      for (let j = 0; j < a.length; j += 9) {
        const delta = a[j + 1] - bridgeDeck(a[j], a[j + 2]);
        assert.ok(Math.abs(delta - 0.006) < 0.0001, delta + ' m above deck');
      }
    }
});

test('进入搜寻和侦查时能看到第一件物证，附近保留人群，转动视角不挪动路人与线索', () => {
  let visible = 0;
  for (const mission of missions.filter((m) => m.mode === 'odd' || m.mode === 'detect')) {
    const g = start(mission, 19),
      layer = scene(g),
      f = new Crowd();
    const snapshot = JSON.stringify(layer),
      cam = g.cam,
      target: Point = layer.props[0];
    const x = target.x - cam.x,
      z = target.z - cam.z,
      d = Math.hypot(x, z);
    const sample = (yaw: number) =>
      f.at(0, { ...cam, yaw }, [1.03, 0.476], layer).map((p) => ({ ...p }));
    const before = sample(cam.yaw);
    let count = 0;
    for (const actor of before) {
      const u = actor.x - cam.x,
        v = actor.z - cam.z;
      const depth = (u * x + v * z) / d,
        side = Math.abs((v * x - u * z) / d);
      if (depth > 0.15 && depth < d - 0.23)
        assert.ok(side > 0.35, mission.id + ' occluded by ' + actor.id);
      if (depth > 0 && depth < 30 && side < 8) count++;
    }
    // The narrower bridge has fewer people than the promenade. No
    // empty stage, and retain a busy foreground across all eight starts.
    assert.ok(count >= 3);
    visible += count;
    sample(cam.yaw + 0.94);
    assert.deepEqual(
      sample(cam.yaw).map((p) => [p.id, p.x, p.z]),
      before.map((p) => [p.id, p.x, p.z]),
    );
    assert.equal(JSON.stringify(layer), snapshot);
  }
  assert.ok(visible >= 155);
});
