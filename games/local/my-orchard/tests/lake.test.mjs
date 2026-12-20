import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  add,
  along,
  angleDiff,
  dot,
  len,
  pointAt,
  project,
  rad,
  rot,
  Shape,
  sub,
} from '../creator/Geometry.ts';
import { fresh } from '../creator/Orchard.ts';
import { CameraRig } from '../creator/Camera.ts';
import {
  shore,
  deck,
  pond,
  bankRadius,
  dockAngle,
  paddock,
  onPasture,
  gateX,
} from '../creator/Paths.ts';
import { reflection, reflectable, lakeLevel, targetSize, inView } from '../creator/Water.ts';
import { pool, Shoal, fishCount, inhabitant } from '../creator/Pond.ts';
import { gripLength, hull, lock, skiff } from '../creator/Skiff.ts';
import { stroke, Rowing, rowArm } from '../creator/Crew.ts';
import { bank } from '../creator/Bank.ts';
import { Wake } from '../creator/Wake.ts';
import { Hand, handTemplate } from '../creator/Hands.ts';
import { Feeding } from '../creator/Feeding.ts';
import { animalFiles, HerdLibrary } from '../creator/HerdRig.ts';

const raw = (name) =>
  new Uint8Array(readFileSync(new URL('../creator/art/' + name + '.bin', import.meta.url))).buffer;
const profile = fresh(),
  dt = 1 / 60;
const close = (a, b, tolerance = 0.0001) => assert(Math.abs(a - b) <= tolerance, a + ' ~= ' + b);
const look = (where, at) => ({
  eye: where,
  ...pointAt(where, at),
  width: 390,
  height: 779,
  fov: 1.16,
});

test('pond radius is twenty metres with a usable walking and riding lane all the way around', () => {
  assert.equal(bankRadius, 20);
  const { bed, water } = pool();
  for (const mesh of [bed, water, skiff()]) {
    assert(mesh.positions.length / 3 < 65535);
    assert(mesh.indices16.every((i) => i * 3 < mesh.positions.length));
  }
  const positions = water.positions;
  for (let i = 3; i < positions.length; i += 6)
    close(Math.hypot(positions[i], positions[i + 2]), 20);
  for (let i = 0; i < 720; i++)
    for (const size of [0.29, 0.55, 1.04, 1.22]) {
      const feet = add(pond, rad((Math.PI * i) / 360, bankRadius + size + 0.19));
      const available = onPasture(feet, size);
      close(len(sub(available, feet)), 0);
      assert(available[0] - size > paddock.left && available[0] + size < gateX);
      assert(available[2] + size < paddock.front);
    }
  close(len(sub(deck, pond)), 18.48);
  close(len(sub(shore, pond)), 20.61);
});

test('the gravel strip never bridges a lily, loose stone or reed bed', () => {
  const mesh = bank(),
    p = mesh.positions;
  assert(p.length / 3 < 65535);
  assert(p.every(Number.isFinite));
  for (let k = 0; k < mesh.indices16.length; k += 3) {
    for (let j = 0; j < 3; j++) {
      const a = mesh.indices16[k + j] * 3,
        b = mesh.indices16[k + ((j + 1) % 3)] * 3;
      const d = Math.hypot(p[a] - p[b], p[a + 1] - p[b + 1], p[a + 2] - p[b + 2]);
      assert(d < 1.26, 'bridge of ' + d + ' m');
    }
  }
});

test('the hull has no holes or non-manifold edges and all oars stay in their sockets', () => {
  const mesh = new Shape('terrain');
  hull(mesh);
  const { indices16 } = mesh.finish();
  const pairs = new Map();
  for (let j = 0; j < indices16.length; j += 3)
    for (let k = 0; k < 3; k++) {
      const a = indices16[j + k],
        b = indices16[j + ((k + 1) % 3)];
      assert.notEqual(a, b);
      const key = Math.min(a, b) + '/' + Math.max(a, b);
      pairs.set(key, (pairs.get(key) ?? 0) + 1);
    }
  assert([...pairs.values()].every((n) => n === 2));
  assert.equal(mesh.size - pairs.size + indices16.length / 3, 2);
  for (const side of [-1, 1]) {
    let immersed = 0,
      clear = 0,
      still;
    for (let i = 0; i < 120; i++) {
      const phase = (i * Math.PI) / 60;
      const rest = stroke(side, { phase, turn: 0, power: 0 }, 0);
      if (still) assert.deepEqual(rest, still);
      still = rest;
      const o = stroke(side, { phase, turn: 0.3, power: 1 }, 0);
      assert.deepEqual(o.pivot, lock(side));
      close(len(sub(o.handle, o.pivot)), gripLength);
      close(len(sub(o.tip, o.handle)), 1.34 + gripLength);
      close(dot(o.shaft, o.bladeY), 0);
      close(dot(o.shaft, o.bladeZ), 0);
      if (o.tip[1] < 0.08) immersed++;
      if (o.tip[1] > 0.135) clear++;
    }
    assert(immersed > 32 && clear > 32);
  }
});

test('port and starboard grips share a continuous wrist and can open into a feeding gesture', () => {
  const data = handTemplate(raw('hand'));
  assert(data.count > 1000 && data.angles.length >= 18);
  const hand = new Hand(data);
  const pose = (open) =>
    hand.pose([0, 0.039, 0.086], [0.26, 0.03, 0.44], [1, 0, 0], [0, 1, 0], [0, 0, 1], open);
  const mesh = pose(-1),
    xyz = mesh.positions.slice();
  for (let i = 0; i < data.count; i++) {
    const distance = Math.hypot(xyz[3 * i + 1], xyz[3 * i + 2]);
    assert(distance > 0.018, 'finger penetrating handle');
  }
  const changing = pose(0).positions.slice();
  const palm = pose(1).positions;
  assert(changing.some((v, i) => Math.abs(v - palm[i]) > 0.024));
  assert(palm.every(Number.isFinite));
  assert(mesh.indices16.every((i) => i * 3 < mesh.positions.length));
  const feed = new Feeding(data),
    fish = new Shoal(),
    v = look(add(shore, [0, 1.55, 0]), pond);
  const aim = add(pond, rad(dockAngle, 17));
  assert(feed.request(aim));
  assert(!feed.request(aim));
  for (let i = 0; i < 100; i++) {
    const models = [];
    feed.draw(models, v, dt, false, fish);
    if (i === 21) {
      assert.equal(models.length, 2);
      assert(!fish.grains);
    }
    if (i === 38) assert(!fish.grains);
    if (i > 82) assert(!feed.active);
  }
  assert(feed.splash && fish.grains);
  close(len(sub(fish.grains.target, aim)), 0);
});

test('a cast aboard releases only the right oar, coasts and returns to a two-handed grip', () => {
  const data = handTemplate(raw('hand')),
    rowing = new Rowing(data),
    feeding = new Feeding(data);
  const rings = new Shape('shadow').finish();
  const fish = new Shoal(),
    c = new CameraRig();
  c.explore = true;
  c.visit('pond');
  c.setBoat(true, true);
  c.keys.add('KeyW');
  for (let i = 0; i < 55; i++) c.update(profile, dt, false);
  assert(feeding.request(add(deck, rad(dockAngle, -4))));
  const grip = new Hand(data).mesh.positions.length;
  let minPower = 1;
  for (let i = 0; i < 151; i++) {
    const models = [];
    c.handsBusy = feeding.active;
    c.update(profile, dt, false);
    const cast = feeding.draw(models, c.view, dt, false, fish, c.vessel);
    rowing.draw(models, c.vessel, cast, rings, dt, c.feet, 0);
    const hands = models.filter((m) => m.mesh.positions.length === grip);
    assert.equal(hands.length, 2);
    for (const hand of hands) {
      assert(hand.mesh.positions.every(Number.isFinite));
      assert(!reflectable(hand));
    }
    if (i === 27) assert(cast.open > 0 && cast.weight === 1);
    if (i >= 78) assert(!cast);
    minPower = Math.min(minPower, c.boatSpeed);
  }
  assert(minPower < 0.025 && c.boatSpeed > 0.89);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 81; i++) {
      const o = stroke(side, { ...c.vessel, phase: i * 0.08 }, 0);
      const wrist = along(along(o.handle, o.back, 0.086), o.top, 0.039);
      const { elbow } = rowArm(side, wrist, [side * 0.18, 0.83, 0.19]);
      close(len(sub(wrist, elbow)), 0.287);
    }
  }
});
test('boat orbit fits both blades, keeps the hull still and returns to the seated eye', () => {
  const c = new CameraRig();
  c.explore = true;
  c.visit('pond');
  c.update(profile, dt, false);
  c.setBoat(true);
  c.switchBoatView();
  assert(!c.boatThird);
  for (let i = 0; i < 150; i++) c.update(profile, dt, false);
  const at = c.feet,
    yaw = c.boatYaw;
  c.switchBoatView();
  assert(c.boatThird);
  for (const [w, h] of [
    [390, 844],
    [360, 640],
    [320, 760],
    [844, 390],
  ]) {
    c.width = w;
    c.height = h;
    for (let i = 0; i < 36; i++) {
      c.yaw = -yaw + (i * Math.PI) / 18;
      c.update(profile, dt, false);
      for (const side of [-1, 1]) {
        const o = stroke(side, { ...c.vessel, power: 1, phase: i * 0.71 }, 0);
        for (const point of [along(o.pivot, o.shaft, 1.464), [0, 1.37, 0.35], [0, 0.44, 1.34]]) {
          const p = project(c.view, add(at, rot(point, yaw)));
          assert(p.z > 0 && p.x > 0 && p.x < w && p.y > 0 && p.y < h);
        }
      }
    }
  }
  c.rotate(119, 44);
  c.zoomBy(profile, 1.55);
  c.update(profile, dt, false);
  assert.deepEqual(c.feet, at);
  assert.equal(c.boatYaw, yaw);
  c.switchBoatView();
  c.update(profile, dt, false);
  close(c.zoom, 1);
  close(c.yaw, -yaw);
  close(c.view.eye[1], 1.17 + c.vessel.bob);
  c.switchBoatView();
  c.setBoat(false);
  assert(!c.boatThird);
  for (let i = 0; i < 150; i++) c.update(profile, dt, false);
  assert(!c.boat && !c.transferring);
  c.setBoat(true, true);
  c.stick = [0.52, -0.83];
  for (let i = 0; i < 18; i++) c.update(profile, dt, false);
  const steering = c.yaw;
  const moving = c.vessel;
  assert(c.walking && moving.power > 0);
  c.switchBoatView();
  assert.deepEqual(c.vessel, moving);
  assert.equal(c.yaw, steering);
  c.update(profile, dt, false);
  assert(c.walking && c.boatPhase > moving.phase);
  c.visit('orchard');
  assert(!c.boatThird);
});

test('the palm and airborne grain follow the same world path across a camera switch', () => {
  function path(orbit) {
    const c = new CameraRig(),
      feeding = new Feeding(),
      fish = new Shoal();
    c.visit('pond');
    c.setBoat(true, true);
    const target = add(deck, rad(dockAngle, -4.5));
    feeding.request(target);
    const trace = [];
    for (let i = 0; i < 92; i++) {
      if (orbit && [0, 27, 39].includes(i)) c.switchBoatView();
      if (c.boatThird) c.rotate(12, 0);
      c.update(profile, dt, false);
      const models = [];
      feeding.draw(models, c.view, dt, false, fish, c.vessel);
      if (models.length) trace.push(Array.from(models[0].mesh.positions.slice(0, 3)));
    }
    close(len(sub(fish.grains.target, target)), 0);
    return trace;
  }
  const first = path(false),
    third = path(true);
  assert(first.length > 65);
  for (let i = 0; i < first.length; i++) close(len(sub(first[i], third[i])), 0, 0.012);
});
test('the wake stays in world space and decays when oars stop', () => {
  const wake = new Wake(),
    pose = { pos: deck, seated: 1, yaw: dockAngle };
  const step = () => {
    const m = [];
    wake.draw(m, pose, dt);
    return m;
  };
  for (let i = 0; i < 100; i++) {
    pose.pos = add(deck, rad(dockAngle, -i * 0.027));
    step();
  }
  const moving = step();
  assert.equal(moving.length, 2);
  const p = moving[1].mesh.positions;
  // The two crests keep spreading apart around the original centreline.
  const wave = (row) => {
    const i = 8 * 3 * row,
      dx = p[i + 12] - p[i],
      dz = p[i + 14] - p[i + 2];
    return [
      (p[i] + p[i + 12]) * 0.5,
      (p[i + 2] + p[i + 14]) * 0.5,
      Math.atan2(dz, dx),
      Math.hypot(dx, dz),
    ];
  };
  const before = wave(9);
  pose.yaw += 1.2;
  step();
  const after = [wave(9), wave(10)].find(([x]) => Math.abs(x - before[0]) < 0.0001);
  assert(after, 'a sampled crest should remain when a new pair is emitted');
  for (let i = 0; i < 3; i++) close(before[i], after[i]);
  assert(after[3] > before[3]);
  for (let i = 0; i < 198; i++) step();
  assert.equal(step().length, 1);
});

test('boarding and landing interpolate the eye and the boat, and the opposite shore remains reachable', () => {
  const c = new CameraRig();
  c.explore = true;
  c.visit('pond');
  const tick = () => c.update(profile, dt, false);
  tick();
  function cross(on) {
    const start = c.view.eye;
    c.setBoat(on);
    assert(c.transferring);
    c.setBoat(!on);
    assert.equal(c.boat, on);
    let i = 0,
      eye = start,
      boat = c.vessel.pos;
    while (c.transferring && i < 641) {
      tick();
      const d = len(sub(eye, c.view.eye));
      assert(d <= 0.113, 'step ' + d);
      assert(len(sub(c.vessel.pos, boat)) < 0.114);
      if (i === 0) assert(d < 0.028);
      eye = c.view.eye;
      boat = c.vessel.pos;
      i++;
    }
    assert(i >= 60 && i < 640);
    assert(len(sub(start, c.view.eye)) > 1.35);
  }
  cross(true);
  c.keys.add('KeyW');
  for (let i = 0; i < 1300; i++) tick();
  assert(len(sub(c.feet, deck)) > 35);
  c.keys.clear();
  cross(false);
  assert(len(sub(c.feet, shore)) > 38);
  const here = c.feet;
  cross(true);
  assert(len(sub(c.feet, here)) < 2.4);
  c.setBoat(false, true);
  assert(!c.boat && !c.transferring);
  c.setBoat(true);
  tick();
  c.visit('orchard');
  tick();
  assert(!c.transferring && !c.boat);
});

test('a point in the water plane and its reflection agree in the projected view at any pitch', () => {
  const v = look(add(shore, [0, 1.58, 0]), pond);
  for (const pitch of [-0.04, -0.34, -0.71]) {
    const view = { ...v, pitch },
      mirror = reflection(view);
    for (const radius of [0, 5, 17.6]) {
      const p = add(pond, rad(dockAngle, radius, lakeLevel));
      const real = project(view, p),
        inverse = project(mirror, p);
      close(real.x, inverse.x);
      close(real.y + inverse.y, view.height);
    }
  }
  assert(inView(v));
  assert(!inView({ ...v, yaw: v.yaw + Math.PI }));
  assert(reflectable({ mesh: skiff(), pos: deck }));
  for (const mesh of Object.values(pool())) assert(!reflectable({ mesh, pos: pond }));
  const size = targetSize(2160, 4096);
  assert(size.width * size.height < 200000);
  assert(targetSize(2160, 4096, true).width < size.width);
});

test('wild fish reach scattered food at different times of day all around the 20 m pond', () => {
  const stock = Array(16).fill(-1);
  let n = 0;
  for (const r of [0, 3, 5.8, 10.3, 15, 18]) {
    for (const angle of [0, 1.64, 2.23, 4.54, 6.1]) {
      const shoal = new Shoal(),
        food = add(pond, rad(angle, r));
      const yaw = Math.atan2(food[0] - pond[0], food[2] - pond[2]);
      const hull = add(pond, rad(yaw, r > 15 ? r - 3 : r + 3));
      let t = 31 + n++ * 311;
      shoal.step(t, 0.016, hull, yaw, stock);
      shoal.sprinkle(food);
      const arrivals = () => {
        let count = 0;
        for (let i = 0; i < fishCount; i++)
          if (inhabitant(i, stock, -1) && len(sub(shoal.at(i, t).pos, food)) < 1.65) count++;
        return count;
      };
      for (let j = 0; j < 150; j++) {
        shoal.step((t += 1 / 30), 1 / 30, hull, yaw, stock);
        if (j === 89) assert(arrivals() >= 2);
      }
      assert(arrivals() >= 3);
    }
  }
});
test('a long-running crowded shoal has finite, bounded angular acceleration at mixed frame rates', () => {
  const school = new Shoal(),
    stock = Array(16).fill(0);
  let t = 24 * 60 * 60 * 11,
    near = 0;
  school.step(t, 0.01, deck, dockAngle, stock);
  const p = add(pond, rad(dockAngle, 16.98));
  for (let frame = 0; frame < 360; frame++) {
    const h = [0.013, 0.024, 0.026, 0.047][frame % 4];
    if (frame % 112 === 0) school.sprinkle(p);
    const before = Array.from({ length: fishCount }, (_, i) => ({ ...school.at(i, t) }));
    school.step((t += h), h, deck, dockAngle, stock);
    let here = 0;
    for (let i = 0; i < fishCount; i++) {
      const cur = school.at(i, t),
        old = before[i];
      assert(len(sub(old.pos, cur.pos)) < h * 1.105);
      assert(Math.abs(angleDiff(old.yaw, cur.yaw)) < h * 2.3);
      assert(Math.abs(old.rate - cur.rate) < h * 28.2);
      if (len(sub(cur.pos, p)) < 1.55) here++;
    }
    near = Math.max(near, here);
  }
  assert(near >= 5);
});

test('fur, plumage and wool follow the rig weights without billboards or out-of-range faces', () => {
  const lib = new HerdLibrary(animalFiles.map(raw));
  for (const kind of [0, 1, 2, 3, 4, 5, 6]) {
    const rig = lib.create(kind),
      mesh = rig.geometry;
    if (kind !== 3) assert(mesh.positions.length > rig.body.meta.count * 3);
    const j = rig.body.meta.count * 3;
    const bind = mesh.positions.slice(j);
    rig.animate('walk', 0.23, 0.076);
    assert(mesh.positions.every(Number.isFinite));
    assert(mesh.positions.length / 3 < 65535 && mesh.texture === 'solid');
    if (bind.length) assert(mesh.positions.slice(j).some((x, k) => Math.abs(x - bind[k]) > 0.001));
  }
});
