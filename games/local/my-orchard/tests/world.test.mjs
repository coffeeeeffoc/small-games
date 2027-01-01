import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { sceneScale } from '../WebField.ts';
import { Board } from '../creator/Board.ts';
import { mature, origin, phase, seedling, species, water, varieties } from '../creator/Crops.ts';
import { fresh, models, trialGarden } from '../creator/Orchard.ts';
import { Grove, atPlot, scaffolds, treeSize } from '../creator/Botany.ts';
import { CameraRig } from '../creator/Camera.ts';
import { Yard } from '../creator/Yard.ts';
import { animalFiles } from '../creator/HerdRig.ts';
import { pond, fieldEntry } from '../creator/Paths.ts';
import { bowl, bounds, waterLevel } from '../creator/Meadow.ts';
import { Kennel, Companion } from '../creator/Pets.ts';
import { ball, glove } from '../creator/Fetch.ts';
import { Rig, still } from '../creator/Rig.ts';
import {
  Surface,
  add,
  along,
  len,
  mix,
  pointAt,
  project,
  rad,
  sub,
  up,
} from '../creator/Geometry.ts';

const now = Date.UTC(2026, 9, 10, 5);
const data = models.map(
  (_, i) =>
    new Uint8Array(readFileSync(new URL('../creator/art/paw' + i + '.bin', import.meta.url)))
      .buffer,
);
test('software rasterization caps pixel count in both orientations without changing hardware resolution', () => {
  for (const [w, h, dpr] of [
    [1280, 720, 1],
    [390, 844, 3],
    [844, 390, 3],
    [2048, 1152, 2],
  ]) {
    const regular = sceneScale(w, h, dpr, false);
    const fallback = sceneScale(w, h, dpr, true);
    assert.equal(regular, Math.min(2.1, dpr, 1340 / h, 1800 / w));
    assert(fallback > 0 && fallback < regular);
    assert(Math.round(w * fallback) * Math.round(h * fallback) <= 129000);
    assert(Math.abs(Math.round(w * fallback) / Math.round(h * fallback) - w / h) < 0.01);
  }
  assert.equal(sceneScale(200, 180, 1, true), 1);
});

test('budgeted scenery restores close-up leaves and fruit when the player inspects a tree', () => {
  const s = fresh(now),
    grove = new Grove(),
    view = {
      eye: add(atPlot(origin), [0, 1.62, 3]),
      pitch: 0,
      yaw: 0,
      fov: 1.18,
      width: 390,
      height: 844,
    };
  s.plots[origin] = mature(0, now, origin);
  const count = (focus) =>
    grove
      .draw(s.plots, now, view, focus)
      .reduce((sum, model) => sum + model.mesh.indices16.length, 0);
  const detailed = count(-1);
  grove.detailedNeighbours = 0;
  const distant = count(-1);
  assert(distant > 0 && distant < detailed);
  assert.equal(count(origin), detailed);
  assert.equal(count(-1), distant);
});

function stationaryFrame(yard, s, width = 390, height = 844) {
  let frame;
  yard.render(
    s,
    0,
    width,
    height,
    true,
    'garden',
    -1,
    () => {},
    (f) => (frame = f),
  );
  return frame;
}

test('turning in place reveals the lake, distant swimmers and livestock without crossing the gate', () => {
  const assets = animalFiles.map((name) =>
    name === 'herd4'
      ? new Uint8Array(readFileSync(new URL('../creator/art/herd4.bin', import.meta.url))).buffer
      : undefined,
  );
  const yard = new Yard(assets),
    s = fresh(now),
    c = yard.camera;
  const start = [...c.feet];
  function look(yaw, pitch = -0.04) {
    c.yaw = yaw;
    c.pitch = pitch;
    return stationaryFrame(yard, s);
  }
  const has = (frame, material) => frame.models.some((m) => m.mesh.colors[3] === material);
  const lake = look(pointAt(start, pond).yaw);
  assert(lake.reflectPond && has(lake, Surface.Pond) && has(lake, Surface.PondBed));
  const school = lake.models.filter((m) => m.mesh.colors[3] === Surface.Scales);
  assert.equal(school.length, 1);
  assert(school[0].mesh.positions.some((x) => x < -31));
  const edge = look(lake.view.yaw + 0.51);
  assert(project(edge.view, pond).x < 0);
  assert(edge.reflectPond && has(edge, Surface.Pond));
  const horse = yard.farm.grazing.herd[4];
  assert(len(sub(horse.pos, start)) > 26);
  const pasture = look(pointAt(start, horse.pos).yaw);
  assert(pasture.models.some((m) => m.mesh === horse.rig?.geometry));
  const away = look(Math.PI / 2);
  assert(!away.reflectPond && !has(away, Surface.Pond));
  assert(!away.models.some((m) => m.mesh === horse.rig.geometry));
  assert(!look(lake.view.yaw, 1.4).reflectPond);
  assert(look(lake.view.yaw).reflectPond);
  assert.deepEqual(c.feet, start);
  assert.equal(c.area, 'orchard');
});

test('stationary wide views finish loading grass, including after an about-face, and retain visible patches', () => {
  const yard = new Yard([]),
    s = fresh(now),
    c = yard.camera;
  const draw = () =>
    stationaryFrame(yard, s, 900, 390)
      .models.map((m) => m.mesh)
      .filter((g) => g.colors[3] === Surface.Grass);
  const settle = () => {
    const first = draw();
    for (let i = 0; i < 28; i++) draw();
    const loaded = draw();
    assert(loaded.length > first.length);
    const next = draw();
    assert.equal(next.length, loaded.length);
    assert(loaded.every((mesh) => next.includes(mesh)));
    return loaded;
  };
  const growsAt = (patches, x, z) =>
    patches.some(({ positions: p }) => {
      for (let i = 0; i < p.length; i += 3)
        if (Math.abs(p[i] - x) < 1 && Math.abs(p[i + 2] - z) < 1 && p[i + 1] < 0) return true;
      return false;
    });
  c.yaw = -Math.PI / 2;
  const west = settle();
  assert(growsAt(west, -21, 8) && growsAt(west, -55, -6));
  c.yaw = Math.PI / 2;
  const east = settle();
  assert(growsAt(east, 26, 8) && !growsAt(east, -21, 8));
  c.yaw = -Math.PI / 2;
  assert(growsAt(settle(), -55, -6));
});

test('a view back into the orchard retains unpicked fruit and companions without enabling distant picking', () => {
  const yard = new Yard(data),
    s = fresh(now),
    c = yard.camera;
  s.pets = 1;
  s.cat = 0;
  stationaryFrame(yard, s);
  const pet = yard.kennel.byId(0);
  c.place('pasture', fieldEntry, Math.PI / 2, 0);
  const fruit = (m) => m.mesh.colors.some((x, i) => i % 4 === 3 && x === 256 + Surface.Fruit);
  const scene = stationaryFrame(yard, s).models;
  assert(scene.some(fruit));
  assert(scene.some((m) => m.mesh === pet.rig.geometry));
  assert.deepEqual(yard.trees(s), []);
  s.plots[origin].picked = 0xfff;
  assert(!stationaryFrame(yard, s).models.some(fruit));
});

test('a draggable H5 toggle can only move the close button when it covers the target', () => {
  let toggle;
  const board = new Board(() => toggle);
  const draw = (width = 390) => {
    board.layout({ image() {}, box() {}, text() {} }, 702, width);
    board.panel('田园日记', 566, () => {});
    const close = board.hits.find((hit) => hit.id === 'close');
    assert.equal(close.y, 81);
    return close.x;
  };
  assert.equal(draw(), 344);
  toggle = { left: 337, right: 384, top: 79, bottom: 120 };
  assert.equal(draw(), 46);
  assert.equal(draw(900), 344);
  toggle = { left: 15, right: 60, top: 73, bottom: 117 };
  assert.equal(draw(), 344);
  toggle = { left: 337, right: 384, top: 130, bottom: 171 };
  assert.equal(draw(), 344);
});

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
    const v = varieties[kind],
      growth = (k) => (v.sapling + (v.bearing - v.sapling) * k) / v.days;
    const bud = growth(0.48);
    for (const ratio of [0.01, growth(0.15), bud, growth(0.68), growth(0.89), 0.88, 1]) {
      s.now = t.start + Math.round((t.ripeAt - t.start) * ratio);
      const plot = g.tree(t, origin, 0, s.now);
      for (const mesh of plot.crown.mesh) meshOk(mesh);
      if (plot.crop) meshOk(plot.crop);
      if (ratio === bud) camera.seek(s, 0, true);
      camera.update(s, 0.04, true);
      if (ratio < bud) continue;
      const { arms, sites } = plot.branches;
      const shoot = add(
        along(kind === 0 ? sites[0].attach : mix(arms[0].bend, arms[0].tip, 0.91), up, 0.043),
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

test('all 360 ripe positions are pickable through a full turn and after zooming; geometry stays cultivar-sized', () => {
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

test('stationary look near a trunk stays outside the wood and ignores stick drift', () => {
  const s = fresh(now),
    c = new CameraRig();
  const position = [-0.39297, 0, 0.161863];
  c.feet = [...position];
  c.yaw = 1.18;
  c.pitch = -1.49;
  c.stick = [6 / 36, 0];
  c.keys.add('ArrowRight');
  for (let j = 0; j < 96; j++) {
    c.update(s, 1 / 30, false);
    assert.deepEqual(c.feet, position);
    assert(Math.hypot(c.view.eye[0], c.view.eye[2]) > 0.32);
    assert.equal(c.walking, false);
  }
});
test('boots take alternating steps, make contact to the beat and settle on stopping', () => {
  const yard = new Yard([]),
    c = yard.camera,
    s = fresh(now);
  const sounds = [];
  c.rotate(0, -350);
  c.keys.add('KeyW');
  const stride = (reduced) =>
    yard.render(s, 1 / 60, 390, 844, reduced, 'garden', -1, (n) => sounds.push(n));
  const lifted = [0, 0];
  let anchor;
  for (let i = 0; i < 126; i++) {
    stride(false);
    const [body, shadow] = c.walker.draw(c.feet, c.yaw, s.outfit);
    if (!i) {
      meshOk(body.mesh);
      meshOk(shadow.mesh);
    }
    const feet = c.walker.feet;
    const support = (c.stride + 1) % 2;
    assert.equal(feet[support][1], 0);
    if (anchor?.side === support) assert.deepEqual(feet[support], anchor.at);
    anchor = { side: support, at: feet[support] };
    for (let j = 0; j < 2; j++) lifted[j] = Math.max(lifted[j], feet[j][1]);
    assert(c.view.eye[1] >= 1.5 && c.view.eye[1] <= 1.58);
  }
  assert(lifted.every((h) => h > 0.1));
  assert.deepEqual(sounds, ['step1', 'step0', 'step1', 'step0', 'step1']);
  c.keys.clear();
  for (let i = 0; i < 28; i++) stride(false);
  assert.equal(c.view.eye[1], 1.54);
  c.keys.add('KeyW');
  for (let i = 0; i < 20; i++) {
    stride(true);
    assert.equal(c.view.eye[1], 1.54);
    assert.equal(c.view.eye[0], c.feet[0]);
  }
});
test('wind advances in the garden and freezes for reduced motion and paused frames', () => {
  const s = fresh(now),
    yard = new Yard([]);
  function time(dt, reduced) {
    let frame;
    yard.render(
      s,
      dt,
      390,
      844,
      reduced,
      'garden',
      -1,
      () => {},
      (f) => (frame = f),
    );
    assert(frame.models.some((m) => m.mesh.texture === 'plants' && m.mesh.colors[3] >= 256));
    return frame.wind;
  }
  const start = time(0.02, false);
  const next = time(0.1, false);
  assert(next > start);
  assert.equal(time(0.1, true), next);
  assert.equal(time(0, false), next);
});
test('dogs step through a turn, cats pivot, and neither walks through a blocked step', () => {
  const s = fresh(now),
    c = new CameraRig();
  c.feet = [2, 0, 6];
  for (const [id, bytes] of data.entries()) {
    const start = [2, 0, 4];
    const turner = new Companion(new Rig(id, bytes), start);
    const clips = new Set();
    turner.rig.update = ({ clip }) => clips.add(clip);
    turner.yaw = Math.PI;
    turner.order('idle', s, c);
    for (let j = 0; j < 22; j++) turner.step(s, c, 0.04, [], () => {});
    assert.notEqual(turner.yaw, Math.PI);
    if (turner.cat) {
      assert.deepEqual(turner.pos, start);
      assert.deepEqual([...clips], ['Idle']);
    } else {
      assert(len(sub(turner.pos, start)) > 0.22);
      assert(clips.has('Walk'));
    }
    clips.clear();
    const pet = new Companion(turner.rig, start);
    pet.yaw = 0;
    pet.order('run', s, c);
    pet.goal = [2, 0, 4.38];
    for (let j = 0; j < 10; j++) {
      pet.move(s, c, 0.04, [], () => {});
      assert(pet.pos[2] > start[2]);
      pet.pos = start; // A neighbour cancels the entire attempted step.
      pet.finishStep(c, 0.04);
    }
    assert.deepEqual([...clips], ['Idle']);
    for (let j = 0; j < 60 && pet.state === 'run'; j++) pet.step(s, c, 0.04, [], () => {});
    assert.equal(pet.state, 'idle');
    assert.deepEqual([...clips], ['Idle', 'Walk']);
  }
});

test('all eight animals lift their feet and keep the loaded paw planted while walking', () => {
  const s = fresh(now),
    c = new CameraRig();
  for (const [id, raw] of data.entries()) {
    const rig = new Rig(id, raw),
      pet = new Companion(rig, [2, 0, 1]);
    assert(rig.speed.Run > rig.speed.Trot && rig.speed.Trot > rig.speed.Walk && rig.speed.Walk > 0);
    pet.order('walk', s, c);
    pet.goal = [2, 0, 6];
    const j = rig.meta.names.indexOf('Front_Paw_L'),
      floor = rig.meta.bind[j][1];
    const slip = [];
    let lift = 0,
      last;
    for (let k = 0; k < 94; k++) {
      const old = pet.pos[2];
      pet.step(s, c, 1 / 60, undefined, () => {});
      const p = rig.previous[j].p;
      lift = Math.max(lift, p[1] - floor);
      if (k > 20 && Math.max(last[1], p[1]) < floor + 0.001)
        slip.push(Math.abs(1 + (p[2] - last[2]) / (pet.pos[2] - old)));
      last = p;
    }
    slip.sort((a, b) => a - b);
    assert(
      lift > 0.01 && slip.length > 5 && slip[slip.length >> 1] < 0.25,
      models[id] + ' lift=' + lift + ' slip=' + slip[slip.length >> 1],
    );
  }
});
test('coat roots stay attached through sitting and reaching, with lighter mid-distance meshes', () => {
  for (const [i, raw] of data.entries()) {
    const rig = new Rig(i, raw);
    rig.update({ ...still(), clip: 'Sit', time: 1 }, 1);
    const coat = rig.fur(true);
    meshOk(coat);
    const before = coat.positions.slice();
    rig.update({ ...still(), drink: 1, clock: 0.19 }, 1);
    assert.equal(rig.fur(true), coat);
    assert.ok(coat.positions.some((v, k) => Math.abs(v - before[k]) > 0.005));
    meshOk(coat);
    for (let v = 0; v < coat.positions.length; v += 9) {
      const p = coat.positions;
      assert.ok(
        Math.hypot(p[v] - p[v + 6], p[v + 1] - p[v + 7], p[v + 2] - p[v + 8]) < rig.shoulder * 0.18,
      );
    }
    rig.releaseDetail();
    assert.ok(rig.fur(false).positions.length < before.length / 3);
  }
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

test('all adopted pets coexist, respond independently and share the water bowl', () => {
  const s = trialGarden(now),
    c = new CameraRig(),
    k = new Kennel(data);
  k.sync(s, c);
  assert.equal(k.pets.length, 8);
  const a = k.byId(0),
    b = k.byId(2);
  a.order('sit', s, c);
  b.order('thirsty', s, c);
  k.byId(5).order('thirsty', s, c);
  k.step(s, c, 0.04, () => {});
  assert.equal(a.state, 'sit');
  assert.equal(b.waiting, false);
  assert.equal(k.byId(5).waiting, true);
  assert.equal(k.byId(3).state, 'greet');
  b.order('follow', s, c);
  k.step(s, c, 0.04, () => {});
  assert.equal(k.byId(5).waiting, false);
});
test('crowded pets separate continuously through turns, fetch and the shared water queue', () => {
  const s = trialGarden(now),
    c = new CameraRig(),
    k = new Kennel(data);
  k.sync(s, c);
  const pets = k.pets;
  // Exercise the logical steps without re-skinning all eight meshes for each sample.
  for (const pet of pets) pet.rig.update = () => {};
  function advance(dt) {
    const last = pets.map((p) => p.pos);
    k.step(s, c, dt, () => {});
    for (let i = 0; i < pets.length; i++) {
      const a = pets[i];
      assert(len(sub(last[i], a.pos)) <= dt * 5.46, 'no snapping');
      for (const b of pets.slice(i + 1))
        assert(
          len(sub(a.pos, b.pos)) >= (a.rig.length + b.rig.length) * 0.5,
          'no intersecting bodies',
        );
    }
    assert(pets.filter((p) => p.state === 'drink').length <= 1);
  }
  for (const pet of pets) pet.order('circle', s, c);
  for (let i = 0; i < 170; i++) advance(i % 4 === 0 ? 0.09 : 0.025);
  for (const pet of pets) pet.order('thirsty', s, c);
  const drinks = new Set();
  for (let i = 0; i < 2000 && drinks.size < 8; i++) {
    advance(0.05);
    for (const p of pets) if (p.state === 'drink') drinks.add(p.id);
  }
  assert.equal(drinks.size, 8);
  for (const pet of pets) {
    const next = new Kennel(data);
    next.sync(s, c);
    for (const a of next.pets) a.rig.update = () => {};
    const courier = next.byId(pet.id);
    courier.order('fetch', s, c);
    for (let i = 0; i < 450 && courier.state !== 'offer'; i++) next.step(s, c, 0.04, () => {});
    assert.equal(courier.state, 'offer', 'returned through the crowd ' + pet.id);
  }
});
test('each animal grips the grounded ball, carries it in frame and releases it into the palm', () => {
  for (const [id, bytes] of data.entries()) {
    const s = fresh(now),
      c = new CameraRig(),
      pet = new Companion(new Rig(id, bytes), [1, 0, 4]);
    c.watch(id, pet.yaw, true);
    pet.order('fetch', s, c);
    const phases = new Set();
    let offer = 0,
      grip,
      released = false;
    for (let i = 0; i < 380; i++) {
      pet.step(s, c, 0.04, undefined, () => {});
      c.update(s, 0.04, false, pet.watch);
      const state = pet.state;
      phases.add(state);
      const parts = pet.draw(c);
      const toy = parts.find((m) => m.mesh === ball);
      if (state === 'pickup') {
        assert(Math.abs(toy.pos[1] - pet.rig.radius) < 1e-6);
        if (pet.remaining < 0.15) assert(len(sub(toy.pos, pet.mouth)) < 0.002, 'pickup ' + id);
      }
      if (state === 'bring' || state === 'offer') {
        assert.deepEqual(toy.pos, pet.mouth);
        const screen = project(c.view, toy.pos);
        assert(
          screen.x > 0 && screen.x < c.width && screen.y > 0 && screen.y < c.height,
          'visible ' + id,
        );
      }
      if (state === 'offer' && ++offer === 18) pet.receive();
      if (state === 'drop') {
        const hand = parts.find((m) => m.mesh === glove);
        if (!hand) {
          assert(!toy);
          break;
        }
        const above = add(hand.pos, [0, pet.rig.radius, 0]);
        if (len(sub(toy.pos, above)) < 0.0001) {
          grip ??= toy.pos;
          if (len(sub(toy.pos, grip)) > 0.45) released = true;
        }
      }
    }
    assert.deepEqual([...phases], ['fetch', 'pickup', 'bring', 'offer', 'drop']);
    assert(released, 'hand receives ball ' + id);
  }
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

test('a newly seeded bed hugs the turf, and six real leaves offer distinct macro views', () => {
  const s = fresh(now),
    grove = new Grove(),
    c = new CameraRig(grove);
  const seed = seedling(22, now, origin);
  s.plots[origin] = seed;
  c.tree(s, true);
  c.update(s, 0.064, true);
  assert(c.view.eye[1] > 0.25);
  const bed = grove.tree(seed, origin, 0, now).crown.mesh;
  let grains = 0;
  for (const m of bed)
    for (let j = 0; j < m.positions.length / 3; j++) {
      if (Math.abs((m.colors[4 * j + 3] % 32) - Surface.Loam) > 0.001) continue;
      assert(m.positions[3 * j + 1] < 0.024);
      grains++;
    }
  assert(grains > 250);
  for (const kind of [0, 5, 11, 15, 20, 29]) {
    const tree = (s.plots[origin] = mature(kind, now, origin));
    const crown = grove.tree(tree, origin, 0, now).crown;
    assert.equal(crown.perches.length, 6);
    const starts = crown.perches.map((perch) => perch().look);
    assert.equal(new Set(starts.map((x) => x.join(','))).size, 6);
    let last = crown.insect.look;
    for (let i = 0; i < 7; i++) {
      c.insect(s, grove, true);
      c.update(s, 0.04, true);
      assert.notDeepEqual(crown.insect.look, last);
      last = crown.insect.look;
      const p = project(c.view, along(atPlot(origin), last, treeSize(tree, now)));
      assert(p.z > 0 && Math.hypot(p.x - c.width / 2, p.y - c.height / 2) < 0.4);
    }
    assert.deepEqual(grove.tree(tree, origin, 0, now).crown.insect.look, last);
  }
});
