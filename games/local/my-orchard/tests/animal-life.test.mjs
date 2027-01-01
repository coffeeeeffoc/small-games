import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { aquatic, Spine } from '../creator/FarmScene.ts';
import { HerdLibrary, animalFiles } from '../creator/HerdRig.ts';
import { Grazing } from '../creator/Grazing.ts';
import { CameraRig } from '../creator/Camera.ts';
import { pondCount } from '../creator/Husbandry.ts';
import { Rig } from '../creator/Rig.ts';
import { Companion, Kennel } from '../creator/Pets.ts';
import { fresh } from '../creator/Orchard.ts';
import { Cabin } from '../creator/Cabin.ts';
import { wardrobe } from '../creator/Wardrobe.ts';
import { add, sub, rot, angleDiff, project } from '../creator/Geometry.ts';
import { rotate } from '../creator/Skin.ts';
import { lane, lapSeconds } from '../creator/Canter.ts';

const bytes = (name) =>
  new Uint8Array(readFileSync(new URL('../creator/art/' + name + '.bin', import.meta.url))).buffer;
const finite = (mesh) =>
  assert(mesh.positions.every(Number.isFinite) && mesh.normals.every(Number.isFinite));

test('each fish bends from a stable head to a moving tail without changing the shared mesh or stretching its normals', () => {
  for (let id = 0; id < pondCount; id++) {
    const [body, tail] = aquatic(id);
    const rest = body.positions.slice(),
      shrimp = id >= 12;
    const a = new Spine(body, shrimp),
      b = new Spine(body, shrimp);
    const end = a.swim(Math.PI / 2, 0.82);
    assert(end.x > 0 && end.x < 0.1 && Number.isFinite(end.angle));
    assert(b.swim(-Math.PI / 2, 0.82).x < 0);
    finite(tail);
    finite(a.mesh);
    assert.deepEqual(rest, body.positions);
    let head = 0,
      fin = 0,
      feeler = 0;
    for (let i = 0; i < rest.length; i += 3) {
      const z = rest[i + 2];
      const delta = Math.abs(a.mesh.positions[i] - rest[i]);
      if (z > 0.243 && z < 0.285) {
        assert(delta < 0.0001);
        head++;
      }
      if (z < -0.264 && delta > 0.01) fin++;
      if (z > 0.48 && delta > 0.007) feeler++;
      const mag = (n) => Math.hypot(n[i], n[i + 1], n[i + 2]);
      assert(Math.abs(mag(body.normals) - mag(a.mesh.normals)) < 0.0001);
    }
    assert(head && fin);
    if (shrimp) assert(feeler);
    const original = a.mesh.positions,
      rev = a.mesh.revision;
    a.swim(0, 0.13);
    assert.equal(a.mesh.positions, original);
    assert.equal(a.mesh.revision, rev + 1);
  }
});

test('watching either family keeps its young upright and siblings peck at different times', () => {
  const lib = new HerdLibrary(
    animalFiles.map((name) => (name.startsWith('herd') ? bytes(name) : undefined)),
  );
  const grazing = new Grazing(lib);
  const c = new CameraRig();
  for (const family of [0, 1]) {
    const birds = grazing.herd.filter((o) => o.owner === pondCount + family);
    assert.equal(birds.length, 3);
    const [x, , z] = birds[0].pos;
    c.feet = [x + 0.2, 0, z + 1.54];
    for (let i = 0; i < 36; i++)
      for (const a of birds) {
        a.action = 'rest';
        a.update(0.04, i * 0.04, birds, c, true);
        assert(Number.isFinite(a.yaw));
        a.draw(lib, { eye: c.feet });
        finite(a.rig.geometry);
      }
    const [first, second] = birds.slice(1).map((o) => lib.create(o.kind, o.id));
    for (let i = 0; i < 10; i++) {
      first.animate('graze', 0.05);
      second.animate('graze', 0.05);
    }
    assert.notDeepEqual(first.geometry.positions, second.geometry.positions);
  }
});

test('a retriever catches its breath gradually after a run while an idle cat keeps its own pose', () => {
  const dog = new Companion(new Rig(5, bytes('paw5')), [0, 0, 0]);
  const cat = new Companion(new Rig(0, bytes('paw0')), [0, 0, 0]);
  for (const pet of [dog, cat]) {
    for (let i = 0; i < 25; i++) pet.gait(0.14, 0.04, 0);
    finite(pet.rig.geometry);
  }
  const hot = dog.pose.pant;
  assert(hot > 0.7);
  assert(!cat.pose.pant);
  dog.gait(0, 0.04, 0);
  assert(dog.pose.pant < hot && dog.pose.pant > hot * 0.9);
  for (let i = 0; i < 50; i++) dog.gait(0, 0.11, 0);
  assert(dog.pose.pant < 0.06);
  finite(dog.rig.geometry);
});

test('both resting legs stay extended with separated ankles and heels in every outfit', () => {
  const cabin = new Cabin();
  const standing = cabin.draw(false, 0);
  for (let i = 0; i < wardrobe.length; i++) {
    const lying = cabin.draw(true, i);
    assert.equal(lying.length, standing.length + 1);
    const legs = lying.at(-1).mesh;
    finite(legs);
    for (const side of [-1, 1]) {
      const ankle = [],
        knee = [],
        heel = [];
      const v = legs.positions;
      for (let j = 0; j < v.length; j += 3) {
        const x = (v[j] - 2.35) * side,
          y = v[j + 1],
          z = v[j + 2];
        if (x <= 0) continue;
        if (z > 0.05 && z < 0.12) ankle.push([x, y]);
        if (z > -0.49 && z < -0.39) knee.push([x, y]);
        if (z > 0.17 && y < 0.72) heel.push([x, y]);
      }
      assert(heel.length > 10 && knee.length > 10 && ankle.length > 10);
      // The embroidered knee has more vertices on top than underneath.
      const center = (points) =>
        [0, 1].map((k) => {
          const axis = points.map((p) => p[k]);
          return (Math.min(...axis) + Math.max(...axis)) / 2;
        });
      const [a, h] = center(ankle),
        [b, j] = center(knee);
      assert(Math.abs(a - b) < 0.06 && Math.abs(h - j) < 0.09);
      assert(ankle.every(([x]) => x > 0.054) && heel.every(([x]) => x > 0.075));
      assert(j < 0.8 && h > 0.66);
    }
  }
});

test('first pet zoom keeps seated paws above the controls on tall, short and wide screens', () => {
  const save = fresh();
  for (let i = 0; i < 8; i++) {
    const rig = new Rig(i, bytes('paw' + i)),
      pet = new Companion(rig, [0, 0, 3]),
      c = new CameraRig();
    pet.yaw = 0;
    c.watch(i, 0, true);
    pet.order('sit', save, c);
    for (let j = 0; j < 131; j++) pet.step(save, c, 1 / 60, [], () => {});
    for (const [w, h] of [
      [390, 844],
      [390, 693],
      [390, 648],
      [630, 648],
      [1152, 648],
    ]) {
      c.width = w;
      c.height = h;
      c.zoom = 1.65;
      c.update(save, 1 / 60, true, pet.watch);
      const p = rig.geometry.positions;
      let top = h,
        bottom = 0;
      for (let j = 0; j < p.length; j += 3) {
        const point = add(pet.pos, rot([p[j], p[j + 1], p[j + 2]], pet.yaw));
        const y = project(c.view, point).y;
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
      assert(top > 135 && bottom < h - (w >= 800 ? 0 : 161), [i, w, h, top, bottom].join('/'));
      assert(bottom - top > h * 0.33);
    }
  }
});

test('a companion walks to its kennel, rests there and keeps its nose clear of new walls', () => {
  const s = fresh(1750000000000),
    owner = new CameraRig();
  const k = new Kennel({ 5: bytes('paw5') });
  s.pets = 32;
  s.dog = 5;
  k.sync(s, owner);
  s.lot.pieces = [{ k: 23, x: 6, z: 6, r: 0, c: 0 }];
  const dog = k.dog,
    bed = [7.2, 0, 8.47];
  dog.pos = [7.2, 0, 10.2];
  dog.yaw = Math.PI;
  dog.bedtime(s, bed);
  for (let i = 0; i < 103; i++) k.step(s, owner, 0.04, () => {});
  assert.equal(dog.state, 'sleep');
  assert(Math.hypot(dog.pos[0] - bed[0], dog.pos[2] - bed[2]) < 0.11);
  s.lot.pieces = [{ k: 7, x: 6, z: 7, r: 2, c: 0 }];
  dog.pos = [7.2, 0, 8.02];
  dog.yaw = Math.PI;
  k.step(s, owner, 0.04, () => {});
  assert(dog.pos[2] - 0.49 > 7.86);
});

test('the title dog walks two tangent U-turns and joins the loop without sliding or spinning', () => {
  const dt = 1 / 60;
  let arc = 0,
    travel = 0,
    peak = 0,
    rate = 0;
  for (let i = 1; i <= Math.round(lapSeconds / dt); i++) {
    const a = lane((i - 1) * dt),
      b = lane(i * dt);
    const angle = angleDiff(a.yaw, b.yaw);
    const [side, , step] = rot(sub(b.pos, a.pos), -a.yaw - angle * 0.5);
    arc += angle;
    travel += step;
    peak = Math.max(peak, Math.abs(angle));
    assert(Math.abs(side) < 0.00012 && step >= -0.00001);
    assert(Math.abs(angle - rate) < 0.004, 'continuous entry and exit');
    if (Math.abs(angle) > 0.004) assert(step > 0.002, 'step through the bend');
    rate = angle;
  }
  assert(Math.abs(arc - 2 * Math.PI) < 0.00001 && travel > 7 && peak < 0.06);
});
test('all dog rigs lead with their heads, step around to face the owner and plant their loaded pads', () => {
  for (let id = 4; id < 8; id++) {
    const rig = new Rig(id, bytes('paw' + id)),
      s = fresh(),
      c = new CameraRig();
    const dog = new Companion(rig, [2, 0, 4]);
    c.feet = [2, 0, 6];
    dog.yaw = Math.PI;
    dog.order('idle', s, c);
    let distance = 0,
      arc = 0,
      prev = 0,
      lead = false,
      plants = new Map(),
      drifts = [];
    for (let i = 0; i < 112; i++) {
      const yaw = dog.yaw,
        pos = dog.pos;
      dog.step(s, c, 1 / 60, [], () => {});
      const sweep = angleDiff(yaw, dog.yaw);
      const [side, , travel] = rot(sub(dog.pos, pos), -yaw - sweep * 0.5);
      assert(Math.abs(sweep) < 0.054 && Math.abs(prev - sweep) < 0.012);
      assert(Math.abs(side) < 0.0001);
      if (Math.abs(sweep) > 0.004) assert(travel > 0);
      if (i < 20 && dog.pose.look * sweep > 0) lead = true;
      distance += travel;
      arc += Math.abs(sweep);
      prev = sweep;
      if (Math.abs(sweep) <= 0.012) {
        plants.clear();
        continue;
      }
      for (const j of rig.paws) {
        const b = rig.previous[j],
          y = rig.meta.bind[j][1];
        if (b.p[1] > y + 0.003) {
          plants.delete(j);
          continue;
        }
        const world = add(dog.pos, rot(add(b.p, rotate(b.q, [0, -y, 0.5 * y])), dog.yaw));
        if (plants.has(j)) {
          const [x, , z] = sub(world, plants.get(j));
          drifts.push(Math.hypot(x, z));
        }
        plants.set(j, world);
      }
    }
    drifts.sort((a, b) => a - b);
    assert(lead && distance > rig.length * 0.86 && arc > 3 && arc < 3.6);
    assert(
      drifts.length > 60 && drifts[Math.floor(drifts.length * 0.9)] < 0.007 && drifts.at(-1) < 0.02,
    );
  }
});
test('a resting dog follows the same arc when frame intervals vary during a turn', () => {
  const s = fresh();
  for (let id = 4; id < 8; id++) {
    const turn = (rates) => {
      const c = new CameraRig();
      const dog = new Companion(new Rig(id, bytes('paw' + id)), [2, 0, 4]);
      c.feet = [2, 0, 2];
      dog.yaw = Math.PI;
      dog.order('idle', s, c);
      const step = (dt) => dog.step(s, c, dt, [], () => {});
      for (let i = 0; i < 36; i++) step(1 / 60);
      c.feet = [2, 0, 6];
      let distance = 0;
      for (let t = 0, i = 0; t < 1.85 - 1e-6; i++) {
        const dt = Math.min(1.85 - t, 1 / rates[i % rates.length]);
        const { pos, yaw } = dog;
        step(dt);
        const angle = angleDiff(yaw, dog.yaw);
        const [side, , forward] = rot(sub(dog.pos, pos), -yaw - angle / 2);
        assert(Math.abs(angle) <= 3.2 * dt && Math.abs(side) < 0.0001);
        if (Math.abs(angle) > 0.72 * dt) assert(forward > 0.1 * dt);
        distance += forward;
        t += dt;
      }
      return { pos: dog.pos, yaw: dog.yaw, distance };
    };
    const expected = turn([60]);
    for (const rates of [[24], [30], [60, 24, 45, 30, 22, 60, 30]]) {
      const actual = turn(rates);
      assert(Math.hypot(...sub(actual.pos, expected.pos)) < 0.012);
      assert(Math.abs(actual.distance - expected.distance) < 0.012);
      assert(Math.abs(angleDiff(actual.yaw, expected.yaw)) < 0.02);
    }
  }
});
test('dogs approach a ball or bowl from their actual bearing without a final stationary spin', () => {
  for (let id = 4; id < 8; id++)
    for (const action of ['thirsty', 'fetch']) {
      const pet = new Companion(new Rig(id, bytes('paw' + id)), [1, 0, 4]);
      const s = fresh(),
        c = new CameraRig();
      pet.order(action, s, c);
      let stationary = 0;
      for (let i = 0; i < 320 && pet.state === action; i++) {
        const yaw = pet.yaw,
          pos = pet.pos;
        pet.step(s, c, 1 / 30, [], () => {});
        if (Math.hypot(...sub(pet.pos, pos)) < 0.002)
          stationary += Math.abs(angleDiff(yaw, pet.yaw));
      }
      assert.equal(pet.state, action === 'thirsty' ? 'drink' : 'pickup');
      assert(stationary < 0.12, 'no pirouette at the end of ' + action);
    }
});

test('a dog facing directly away from its bowl walks clear and turns before drinking', async () => {
  const { bowl } = await import('../creator/Meadow.ts');
  for (let id = 4; id < 8; id++) {
    const rig = new Rig(id, bytes('paw' + id)),
      c = new CameraRig(),
      s = fresh();
    const dog = new Companion(rig, add(bowl, [0, 0, rig.reach]));
    dog.order('thirsty', s, c);
    let travel = 0,
      pivot = 0;
    for (let i = 0; i < 240 && dog.state === 'thirsty'; i++) {
      const pos = dog.pos,
        yaw = dog.yaw;
      dog.step(s, c, 1 / 60, [], () => {});
      const step = Math.hypot(...sub(dog.pos, pos));
      travel += step;
      if (step < 0.001) pivot += Math.abs(angleDiff(yaw, dog.yaw));
    }
    assert(travel > 0.45 && pivot < 0.3, 'step away ' + id + ' ' + travel + ' ' + pivot);
    assert.equal(dog.state, 'drink');
  }
});

test('companions nap on the reachable side of a fence, round its end or walk through an offset arch', () => {
  for (const layout of ['arch', 'fence', 'closed'])
    for (const id of [0, 4, 5]) {
      const c = new CameraRig(),
        s = fresh();
      const wall = (x, r, k = 6) => s.lot.pieces.push({ x, z: 1, k, r, c: 0 });
      for (let x = 3; x <= 7; x++) {
        wall(x, 0, layout === 'arch' && x === 7 ? 10 : 6);
        if (layout !== 'fence') wall(x, 2);
      }
      if (layout !== 'fence') {
        wall(3, 3);
        wall(7, 1);
      }
      c.feet = [6, 0, 4.8];
      s.pets = 1 << id;
      const kennel = new Kennel({ [id]: bytes('paw' + id) });
      kennel.sync(s, c);
      const [pet] = kennel.pets;
      pet.pos = [...c.feet];
      pet.yaw = 0;
      pet.bedtime(s, [6, 0, 1.2]);
      let crossing = 0;
      for (let step = 0; step < 600 && pet.state === 'settle'; step++) {
        const prev = pet.pos;
        kennel.step(s, c, 1 / 30, () => {});
        assert(Math.hypot(...sub(pet.pos, prev)) < 0.078);
        if (pet.pos[2] < 1.8 && prev[2] >= 1.8) crossing = pet.pos[0];
      }
      assert.equal(pet.state, 'sleep');
      if (layout === 'closed') {
        assert.equal(crossing, 0);
        assert(pet.pos[2] > 2.1);
      } else {
        if (layout === 'arch') assert(Math.abs(crossing - 8.4) < 0.24);
        else assert(crossing > 9.25 || crossing < 2.75);
        assert(Math.hypot(...sub(pet.pos, [6, 0, 1.2])) < 0.12);
      }
    }
});
