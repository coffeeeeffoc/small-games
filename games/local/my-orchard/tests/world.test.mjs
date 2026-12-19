import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mature, origin, phase, seedling, species, water } from '../creator/Crops.ts';
import { fresh, models, trialGarden } from '../creator/Orchard.ts';
import { Grove, atPlot, scaffolds, treeSize } from '../creator/Botany.ts';
import { CameraRig } from '../creator/Camera.ts';
import { Yard } from '../creator/Yard.ts';
import { bowl, bounds, waterLevel } from '../creator/Meadow.ts';
import { Kennel, Companion } from '../creator/Pets.ts';
import { Rig, still } from '../creator/Rig.ts';
import { Surface, add, along, len, mix, project, rad, sub, up } from '../creator/Geometry.ts';

const now = Date.UTC(2026, 9, 10, 5);
const data = models.map(
  (_, i) =>
    new Uint8Array(readFileSync(new URL('../creator/art/paw' + i + '.bin', import.meta.url)))
      .buffer,
);
function meshOk(mesh) {
  const n = mesh.positions.length / 3;
  assert(n > 0 && n <= 65535);
  assert.equal(mesh.uvs.length, 2 * n);
  assert.equal(mesh.normals.length, n * 3);
  assert.equal(mesh.colors.length, n * 4);
  assert(mesh.positions.every(Number.isFinite));
  assert(mesh.normals.every(Number.isFinite));
  assert(mesh.indices16.every((i) => i < n));
}
test('each cultivar remains in frame from bud to blossom, even as the branch rises', () => {
  const s = fresh(now),
    g = new Grove();
  for (let kind = 0; kind < species.length; kind++) {
    const t = (s.plots[origin] = seedling(kind, now, origin)),
      camera = new CameraRig();
    water(t, now);
    camera.tree(s, true);
    for (const ratio of [0.01, 0.29, 0.44, 0.67, 0.93, 1]) {
      s.now = t.start + Math.round((t.ripeAt - t.start) * ratio);
      const plot = g.tree(t, origin, 0, s.now);
      for (const mesh of plot.crown.mesh) meshOk(mesh);
      if (plot.crop) meshOk(plot.crop);
      if (ratio === 0.44) camera.seek(s, 0, true);
      camera.update(s, 0.04, true);
      if (ratio < 0.44) continue;
      const { arms, sites } = plot.branches;
      const shoot = add(
        along(mix(arms[0].bend, arms[0].tip, 0.91), up, 0.043),
        rad(arms[0].angle, 0.026),
      );
      const point = phase(t, s.now) < 5 ? shoot : sites[0].center;
      const world = along(atPlot(origin), point, treeSize(t, s.now));
      const p = project(camera.view, world);
      assert(p.z > 0);
      assert(
        Math.hypot(p.x - camera.width / 2, p.y - camera.height / 2) < 0.2,
        species[kind] + ' ' + ratio,
      );
    }
  }
});

test('all 96 ripe positions are pickable through a full turn and after zooming; geometry stays cultivar-sized', () => {
  const s = fresh(now),
    yard = new Yard([]),
    c = yard.camera;
  for (let i = 0; i < species.length; i++) {
    const t = (s.plots[origin] = mature(i, now, origin));
    const { sites } = scaffolds(t);
    assert(Math.max(...sites.map((f) => f.radius)) < (i === 4 ? 0.017 : 0.052));
    c.tree(s, true);
    for (let j = 0; j < 12; j++) {
      c.seek(s, undefined, true);
      c.update(s, 0.016, true);
      for (const d of [0, Math.PI / 0.011, Math.PI / 0.011]) {
        c.rotate(d, 0);
        c.update(s, 0.016, true);
        const hit = yard.berries(s, []).find((h) => h.site === j);
        assert(hit, species[i] + ' fruit ' + j);
        assert(hit.radius > 24);
        assert(Math.hypot(hit.x - 195, hit.y - 422) < 0.01);
      }
      c.zoomBy(s, 50);
      c.update(s, 0.016, true);
      assert(c.zoom <= 170 && c.zoom > 15);
      assert(yard.berries(s, []).some((h) => h.site === j));
      t.picked |= 1 << j;
      assert(!yard.berries(s, []).some((h) => h.site === j));
    }
  }
});

test('wheel zoom can lock onto bark and orbiting to the other side stays outside the trunk', () => {
  const s = fresh(now),
    yard = new Yard([]),
    c = yard.camera;
  for (let i = 0; i < 8; i++) {
    const t = (s.plots[origin] = mature(i, now, origin));
    c.tree(s, true);
    c.update(s, 0.04, true);
    const trunk = scaffolds(t).trunk;
    const bark = project(c.view, mix(trunk[1], trunk[2], 0.42));
    c.zoomBy(s, 12, bark.x, bark.y);
    assert.equal(c.anchor?.site, -2, 'free zoom to trunk ' + species[i]);
    c.update(s, 0.04, true);
    const target = project(c.view, along(atPlot(origin), c.anchor.point, treeSize(t, s.now)));
    assert(Math.abs(target.x - 195) < 0.01 && Math.abs(target.y - 422) < 0.01);
    for (let site = 0; site < 12; site++) {
      c.seek(s, site, site === 0);
      for (let j = 0; j < 18; j++) {
        c.update(s, 0.03, false);
        const [x, , z] = c.view.eye;
        assert(Math.hypot(x, z) > 0.39, species[i] + ' ' + site);
      }
      assert(!c.turning);
    }
  }
});
test('walk, rotate, stop, stay inside the orchard and avoid trunks and bowl', () => {
  const s = trialGarden(now),
    c = new CameraRig(),
    b = bounds(s.plots.length);
  c.enter(s);
  const start = c.feet;
  c.keys.add('KeyW');
  c.keys.add('ShiftLeft');
  for (let j = 0; j < 160; j++) {
    c.update(s, 0.08, false);
    assert(c.feet[2] > b.back && c.feet[0] < b.right);
    assert(len(sub(c.feet, bowl)) > 0.4);
    assert(s.plots.every((_, i) => len(sub(c.feet, atPlot(i))) > 0.41));
  }
  assert(len(sub(start, c.feet)) > 15);
  c.stop();
  const before = c.feet;
  c.rotate(153, 34);
  c.update(s, 0.1, false);
  assert.deepEqual(c.feet, before);
  assert(!c.walking);
});

test('eight weighted rigs: closed eyes, planted front paws and lapping the actual water level', () => {
  for (const [i, raw] of data.entries()) {
    const rig = new Rig(i, raw);
    rig.update({ ...still(), clip: 'Sit', time: 1 }, 1);
    const poses = rig.previous;
    const paws = rig.meta.names.map((n, i) => (n.includes('Paw') ? i : -1)).filter((x) => x > 0);
    assert.equal(paws.length, 4);
    for (const j of paws) assert(Math.abs(poses[j].p[1] - rig.meta.bind[j][1]) < 0.002);
    const { positions: points } = rig.geometry;
    const a = poses[1].p[2] * 0.72,
      b = poses[8].p[2];
    let low = Infinity;
    for (let j = 0; j < points.length; j += 3) {
      if (points[j + 2] > b && points[j + 2] < a) low = Math.min(low, points[j + 1]);
    }
    assert(low < 0.007, 'seated haunch clearance ' + i + ' ' + low);
    rig.update({ ...still(), rest: 1 }, 1);
    meshOk(rig.geometry);
    assert(rig.muzzle[1] < 0.097 && rig.muzzle[1] > 0.018);
    assert(rig.geometry.colors.some((v, k) => k % 4 === 3 && v === 4 + 6 * 32));
    const cat = i < 4 ? new Companion(rig, [0, 0, 0]) : null;
    let lo = Infinity,
      hi = -Infinity;
    for (let j = 0; j < 14; j++) {
      rig.update({ ...still(), clock: j * 0.05, drink: 1 }, 0.05);
      assert(Math.abs(rig.muzzle[2] - rig.reach) < 0.01);
      let lowest = Infinity;
      const { colors, positions } = rig.geometry;
      if (cat) {
        const tip = cat.tongue.positions;
        for (let k = 1; k < tip.length; k += 3) lowest = Math.min(lowest, tip[k] + rig.muzzle[1]);
      } else {
        for (let k = 3; k < colors.length; k += 4)
          if (colors[k] === Surface.Tongue) {
            const n = (k - 3) * 0.75;
            lowest = Math.min(lowest, positions[n + 1]);
            if (positions[n + 1] <= waterLevel)
              assert(Math.hypot(positions[n], positions[n + 2] - rig.reach) < 0.114);
          }
      }
      for (const side of ['L', 'R']) {
        const paw = rig.meta.names.indexOf('Front_Paw_' + side);
        assert.deepEqual(rig.previous[paw].p, rig.meta.bind[paw]);
      }
      lo = Math.min(lo, lowest);
      hi = Math.max(hi, lowest);
    }
    assert(lo < waterLevel && hi > waterLevel, models[i] + ' ' + lo + ' ' + hi);
  }
});

test('paw contacts follow the moving legs and a preview cannot wake a sleeping companion', () => {
  const s = fresh(now),
    c = new CameraRig(),
    k = new Kennel(data);
  s.pets = 32;
  s.dog = 5;
  k.sync(s, c);
  const rig = k.dog.rig;
  rig.update({ ...still(), clip: 'Trot' }, 1);
  const before = rig.shadow.positions.slice(),
    tint = rig.shadow.colors.slice();
  for (let j = 1; j <= 4; j++) rig.update({ ...still(), clip: 'Trot', time: 0.05 * j }, 0.05);
  assert.notDeepEqual(before, rig.shadow.positions);
  assert.notDeepEqual(tint, rig.shadow.colors);
  assert.equal(rig.shadow.revision, rig.shadow.tintRevision);
  rig.update({ ...still(), rest: 1 }, 1);
  const face = rig.face,
    shadow = rig.shadow.revision;
  const display = k.preview(5, 0.14, 1, false, false);
  assert.notEqual(display.rig, rig);
  assert.equal(rig.shadow.revision, shadow);
  assert.deepEqual(rig.face, face);
});

test('an unattended dog runs, fetches and returns, drinks, barks and sleeps; waking or recalling cannot teleport it', () => {
  const s = fresh(now),
    c = new CameraRig(),
    k = new Kennel(data);
  s.pets = 33;
  s.dog = 5;
  s.cat = 0;
  k.sync(s, c);
  const seen = new Set(),
    sounds = [];
  const step = () => {
    const p = k.dog.pos;
    k.step(s, c, 0.08, (sound) => sounds.push(sound));
    seen.add(k.dog.state);
    assert(len(sub(k.dog.pos, p)) < 0.47);
  };
  for (let i = 0; i < 1100; i++) step();
  for (const a of ['run', 'fetch', 'bring', 'drop', 'thirsty', 'drink', 'sleep', 'circle'])
    assert(seen.has(a), a);
  assert(sounds.some((x) => x.startsWith('bark')) && sounds.includes('lap'));
  k.dog.order('thirsty', s, c);
  for (let i = 0; i < 300 && k.dog.state !== 'drink'; i++) step();
  assert.equal(k.dog.state, 'drink');
  for (let i = 0; i < 18; i++) step();
  k.dog.order('fetch', s, c);
  for (let i = 0; i < 25; i++) step();
});
