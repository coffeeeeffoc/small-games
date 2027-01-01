import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fresh, enterGarden, valid } from '../creator/Orchard.ts';
import { mature } from '../creator/Crops.ts';
import { postcard } from '../creator/Invite.ts';
import { SaveStore, storageBytes } from '../creator/SaveStore.ts';
import { validEntries, linesOf } from '../creator/Diary.ts';
import { Soundscape, indoors, outdoors, insects } from '../creator/Soundscape.ts';
import { Game } from '../creator/Game.ts';
import { CameraRig } from '../creator/Camera.ts';
import { nativeEditor } from '../creator/Keyboard.ts';
import { HerdLibrary, animalFiles, animalScale } from '../creator/HerdRig.ts';
import { Grazing } from '../creator/Grazing.ts';
import { Riding } from '../creator/Riding.ts';
import { pondCount } from '../creator/Husbandry.ts';
import { bankRadius, onPasture, drinking, gateX, gateZ, pond, hut } from '../creator/Paths.ts';
import { Shoal, bottom, pool } from '../creator/Pond.ts';
import { add, sub, len, project, rad } from '../creator/Geometry.ts';
const now = Date.UTC(2026, 11, 20, 4);
const herd = new HerdLibrary(
  animalFiles.map((name) =>
    name.startsWith('herd')
      ? new Uint8Array(readFileSync(new URL('../creator/art/' + name + '.bin', import.meta.url)))
          .buffer
      : undefined,
  ),
);
const entry = { at: now, city: 1, text: '🍎'.repeat(360) };

function sdk() {
  const records = new Map();
  return {
    records,
    used: 20,
    writes: 0,
    getStorageSync(name) {
      return records.get(name) || '';
    },
    setStorageSync(name, value) {
      this.writes++;
      records.set(name, value);
    },
    getStorageInfoSync() {
      return { currentSize: this.used, limitSize: 10240 };
    },
  };
}

test('15 full-sized orchards and an emoji notebook fit in separate storage slots', async () => {
  const device = sdk(),
    store = new SaveStore(device);
  await store.open();
  const s = fresh(now);
  s.coins = 90000;
  const policy = s.climate.policy;
  s.climate.policy = {
    ...policy,
    regions: Array.from({ length: 15 }, (_, id) => ({ ...policy.regions[id % 8], id })),
  };
  for (let id = 0; id < 15; id++) {
    assert(enterGarden(s, id, id ? 'coins' : 'visit'));
    s.plots = Array.from({ length: 168 }, (_, i) => mature(i % 30, s.now, i));
  }
  assert(valid(s));
  assert.equal(s.estates.length, 14);
  const packed = JSON.stringify(s);
  const notes = Array(85).fill(entry);
  assert(validEntries(notes));
  const diary = JSON.stringify(notes);
  assert(validEntries([...notes, entry]));
  assert(validEntries([{ ...entry, text: entry.text + 'x' }]));
  assert(!validEntries([{ ...entry, text: '\ud800' }]));
  assert(!validEntries([{ ...entry, text: ' \n ' }]));
  assert(storageBytes(packed) < 768 * 1024 && storageBytes(diary) > 56 * 1024);
  for (const text of [packed, diary, 'a\u007f\u0080中🐮\ud800!\udfff']) {
    assert.equal(storageBytes(text), Buffer.byteLength(text));
  }
  console.log('FULL_ORCHARD_AND_LONG_DIARY_BYTES', storageBytes(packed), storageBytes(diary));
  assert(await store.write(s));
  await store.journal({ previous: '', next: diary });
  assert.equal(device.records.size, 2);
  assert.equal(await store.journal(), diary);
  assert.equal((await new SaveStore(device).open()).estates.length, 14);
});

test('preflight, write-time quota errors, stale tabs and oversized records leave stored data intact', async () => {
  const device = sdk(),
    store = new SaveStore(device);
  await store.open();
  const s = fresh(now);
  s.coins = 125;
  assert(await store.write(s));
  const original = JSON.stringify(s);
  const saved = JSON.stringify([{ ...entry, text: '春天' }]);
  await store.journal({ previous: '', next: saved });
  device.used = 10239;
  s.coins = 12000;
  assert.equal(await store.write(s), false);
  assert(store.full && store.failed);
  assert.equal(device.writes, 2);
  await assert.rejects(
    store.journal({ previous: saved, next: JSON.stringify([entry]) }),
    /STORAGE_FULL/,
  );
  assert.equal(await store.journal(), saved);
  assert.equal((await new SaveStore(device).open()).coins, 125);
  device.used = 21;
  await assert.rejects(store.journal({ previous: '', next: '[]' }), /STALE_DIARY/);
  const large = JSON.stringify([{ ...entry, text: '猫🐈'.repeat(180000) }]);
  assert(validEntries(JSON.parse(large)));
  await store.journal({ previous: saved, next: large });
  assert.equal(await store.journal(), large);
  await store.journal({ previous: large, next: saved });
  assert.equal(await store.write({ ...s, extra: 'x'.repeat(800 * 1024) }), false);
  assert.equal(device.records.get('my-orchard-v1'), original);
  const failing = new SaveStore({
    ...device,
    setStorageSync() {
      throw { name: 'QuotaExceededError' };
    },
  });
  await failing.open();
  assert.equal(await failing.write(s), false);
  assert(failing.full);
  assert.equal(device.records.get('my-orchard-v1'), original);
  assert(await store.write(s));
  assert(!store.failed && !store.full);
  assert.equal(await store.journal(), saved);
});

test('the notebook survives upgrades, preserves long drafts and never sends entries', async () => {
  const dev = sdk(),
    store = new SaveStore(dev);
  await store.open();
  const save = fresh(now);
  save.climate.city = 0;
  const calls = [];
  const game = new Game(save, store, {
    sound() {},
    music() {},
    network: async (input) => {
      calls.push(input);
      return {};
    },
  });
  const old = { ...entry, text: '今日赏花。\n🍃' };
  await store.journal({ previous: '', next: JSON.stringify([old]) });
  game.visit('cabin');
  const d = game.diary,
    code = postcard(save);
  await d.open(game);
  assert.equal(d.entries[0].text, old.text);
  const note = '  春种一株杏 🌳\n'.repeat(5200);
  assert(linesOf(note).length === 5201);
  d.begin(game, true);
  d.draft = note;
  dev.used = 10239;
  await d.commit(game);
  assert(d.editing && d.draft === note);
  assert.equal(d.entries.length, 1);
  dev.used = 12;
  await d.commit(game);
  assert.equal(d.entries.length, 2);
  assert.equal(postcard(game.save), code);
  d.close(game);
  await d.open(game);
  assert.equal(d.entries[0].text, note);
  d.begin(game, false);
  d.draft += '变化';
  d.close(game);
  assert.equal(d.confirm, 'discard');
  await d.accept(game);
  assert.equal(d.entries[0].text, note);
  d.confirm = 'delete';
  await d.accept(game);
  assert.deepEqual(d.entries, [old]);
  d.begin(game, false);
  d.draft = '蝴蝶';
  await store.journal({ previous: JSON.stringify([old]), next: JSON.stringify([entry]) });
  await d.commit(game);
  assert(d.editing && d.draft === '蝴蝶');
  assert.equal(JSON.parse(await store.journal())[0].text, entry.text);
  assert(
    !calls.some((c) => JSON.stringify(c).includes('赏花') || String(c.action).includes('diary')),
  );
  game.trial = true;
  await d.open(game);
  assert.equal(d.entries.length, 0);
  d.begin(game, true);
  d.draft = 'trial';
  await d.commit(game);
  assert.equal(d.confirm, undefined);
  assert(!(await store.journal()).includes('trial'));
  game.trial = false;
  game.visitor = fresh(now);
  game.go('play');
  await d.open(game);
  assert.equal(game.page, 'play');
});

test('native keyboard completes once and unregisters its listener, including failures', async () => {
  const listeners = new Set();
  const api = {
    showKeyboard(opt) {
      assert.equal(opt.defaultValue, '田园');
      assert.equal(opt.multiple, true);
      assert.equal(opt.maxLength, -1);
    },
    onKeyboardComplete(fn) {
      listeners.add(fn);
    },
    offKeyboardComplete(fn) {
      listeners.delete(fn);
    },
  };
  const draft = nativeEditor(api)('田园', () => {}, false);
  assert.equal(listeners.size, 1);
  for (const f of listeners) f({ value: '落雨\n🍎' });
  assert.equal(await draft, '落雨\n🍎');
  assert.equal(listeners.size, 0);
  await assert.rejects(
    nativeEditor({
      ...api,
      showKeyboard(o) {
        o.fail();
      },
    })('', () => {}, false),
  );
  assert.equal(listeners.size, 0);
  assert.equal(nativeEditor({}), undefined);
});
test('the full rigs deform, articulate the drinking chain and cast planted foot contacts', () => {
  for (let kind = 0; kind < 7; kind++) {
    const rig = herd.create(kind);
    const { meta, weights } = rig.body;
    assert.equal(meta.names.length, kind < 2 ? 53 : kind >= 5 ? 52 : 32);
    assert(rig.body.feet.length >= 2 && weights.some((v) => v > 0 && v < 1));
    const p = rig.geometry.positions;
    rig.animate('rest', 0.05);
    const initial = p.slice();
    rig.animate('walk', 0.2, 0.073);
    assert(p.some((x, k) => Math.abs(x - initial[k]) > 0.001));
    const lifted = rig.muzzle[1];
    // Individuals peck on different beats. Check the full cycle, including
    // the brief instant the beak touches grass and the lift between pecks.
    let lowest = Infinity,
      highest = -Infinity;
    for (let j = 0; j < 30; j++) {
      rig.animate('graze', 0.05, 0);
      lowest = Math.min(lowest, rig.muzzle[1]);
      highest = Math.max(highest, rig.muzzle[1]);
    }
    assert(lowest < lifted * 0.45 && p.every(Number.isFinite));
    if (rig.body.bird) assert(highest - lowest > lifted * 0.47);
    if (kind < 5) {
      rig.animate('drink', 0.86, 0, 0, kind < 2 ? 0.08 : 0.217);
      assert(rig.muzzle[1] < lifted);
      if (kind >= 2) assert(Math.abs(rig.muzzle[1] * (kind === 2 ? 1.16 : 1) - 0.23) < 0.089);
    }
    for (const model of rig.draw([0, 0, 0], 0)) {
      assert(['solid', 'shadow'].includes(model.mesh.texture));
      assert(model.mesh.indices16.every((id) => id * 3 < model.mesh.positions.length));
    }
  }
});

test('walk through the west gate, keep visitors inside, walk the bank, row, lie down and return', () => {
  const s = fresh(now),
    c = new CameraRig();
  c.feet = [gateX + 0.6, 0, gateZ];
  c.yaw = -Math.PI / 2;
  c.keys.add('KeyW');
  for (let i = 0; i < 34; i++) c.update(s, 0.04, false);
  assert(c.feet[0] > gateX);
  c.explore = true;
  for (let i = 0; i < 34; i++) c.update(s, 0.04, false);
  assert(c.feet[0] < gateX);
  c.visit('pond');
  c.keys.add('KeyW');
  for (let i = 0; i < 110; i++) c.update(s, 0.04, false);
  assert(len(sub(c.feet, pond)) > bankRadius);
  c.setBoat(true);
  c.keys.add('KeyW');
  for (let i = 0; i < 234; i++) {
    c.update(s, 0.04, false);
    assert(len(sub(c.feet, pond)) < bankRadius - 1.32);
  }
  c.setBoat(false);
  assert(!c.boat && len(sub(pond, c.feet)) > bankRadius);
  c.visit('orchard');
  const original = c.feet;
  c.visit('cabin');
  const previous = c.feet;
  c.lie(false);
  c.keys.add('KeyW');
  for (let i = 0; i < 50; i++) c.update(s, 0.04, false);
  assert(c.view.eye[1] < 1.1 && c.view.eye[1] > 0.92);
  assert.equal(c.rest, 1);
  assert(len(sub(c.feet, hut)) < 3);
  c.lie(true);
  assert.deepEqual(c.feet, previous);
  c.visit('orchard');
  assert.deepEqual(c.feet, original);
});

test('turning in place and a blocked path do not cycle feet or trigger mounted hoofbeats', () => {
  const c = new CameraRig(),
    g = new Grazing(herd);
  const origin = [-36, 0, -1];
  for (const a of g.herd.slice(0, 5)) {
    a.release(origin, Math.PI);
    a.approach(add(origin, [0, 0, 4]));
    c.feet = add(origin, [0, 0, a.radius + 0.27]);
    for (let j = 0; j < 42; j++) {
      a.update(0.05, j * 0.05, [a], c, false);
      a.draw(herd, c.view);
    }
    assert.deepEqual(a.pos, origin);
    assert(Math.abs(a.yaw - Math.PI) > 2);
    assert.equal(a.rig.stride, 0);
    assert.equal(a.action, 'rest');
    if (a.kind < 2) continue;
    const mount = new Riding(a.owner, 0, herd.create(a.kind));
    mount.fast = true;
    for (let j = 0; j < 20; j++) mount.step(origin, j * 0.15, [0, 0, 0], 0.05, false);
    assert.equal(mount.stride, 0);
    for (let j = 0; j < 20; j++)
      mount.step(add(origin, [0, 0, j * 0.05]), Math.PI, [0, 0, 0.05], 0.05, false);
    assert(mount.stride > 0);
  }
});

test('pasture animals slow down on short approaches, including at high frame rates', () => {
  const c = new CameraRig();
  for (const dt of [1 / 20, 1 / 120]) {
    for (const a of new Grazing(herd).herd.slice(0, 5)) {
      const start = [-36, 0, -1];
      const advance = (range) => {
        a.release(start, 0);
        c.feet = add(start, [0, 0, range + a.radius + 0.94]);
        a.approach(c.feet);
        for (let t = 0; t < 0.2; t += dt) a.update(dt, t, [a], c, false);
        return len(sub(a.pos, start));
      };
      const far = advance(3),
        near = advance(0.18);
      assert(near > 0 && near < far * 0.5);
      for (let t = 0; t < 3; t += dt) a.update(dt, t, [a], c, false);
      assert.equal(a.action, 'call');
    }
  }
});

test('hens, ducks and their young plant alternate feet and keep their bills steady while walking', () => {
  const g = new Grazing(herd);
  for (const kind of [0, 1, 5, 6]) {
    const rig = herd.create(kind),
      scale = animalScale[kind];
    const step = g.herd[kind].speed / 60;
    const heights = [],
      reach = [],
      slip = [],
      lift = [0, 0];
    let last;
    for (let j = 0; j < 120; j++) {
      rig.animate('walk', 1 / 60, step);
      const feet = ['Toes_L', 'Toes_R'].map((name) => rig.socket(name));
      heights.push(rig.muzzle[1] * scale);
      reach.push(rig.muzzle[2] * scale);
      for (const side of [0, 1]) {
        const sole = rig.body.meta.bind[rig.body.feet[side]][1];
        const foot = feet[side];
        lift[side] = Math.max(lift[side], (foot[1] - sole) * scale);
        if (last && Math.max(foot[1], last[side][1]) < sole * 1.05)
          slip.push(Math.abs(1 + ((foot[2] - last[side][2]) * scale) / step));
      }
      last = feet;
    }
    const span = (values) => Math.max(...values) - Math.min(...values);
    const adult = kind < 2;
    assert.equal(rig.stride, adult ? 4 : 9);
    assert(span(heights) < (adult ? 0.01 : 0.002));
    if (kind === 0) assert(span(reach) > 0.015, 'a forward reach without nodding');
    assert(lift.every((h) => h > (adult ? 0.018 : 0.005)));
    slip.sort((a, b) => a - b);
    assert(slip.length > 30 && slip[slip.length >> 1] < 0.1, 'planted toe ' + kind);
  }
});

test('independent pasture routines reach grazing and drinking without jumps or intersecting neighbours', () => {
  const g = new Grazing(herd),
    c = new CameraRig(),
    v = c.view;
  c.visit('pasture');
  // Exercise the simulation off-screen so no full mesh uploads are required.
  v.eye = [4, 1.6, 0];
  const actions = g.herd.map(() => new Set()),
    start = g.herd.map((a) => a.pos);
  let worst = Infinity;
  for (let i = 0; i < 2400; i++) {
    const before = g.herd.map((a) => a.pos);
    g.draw(c, v, i / 20, 0.05, -1);
    for (const a of g.herd) {
      actions[a.id].add(a.action);
      assert(len(sub(a.pos, before[a.id])) < 0.085, 'uninterrupted step ' + a.id);
      for (const b of g.herd)
        if (a !== b) worst = Math.min(worst, len(sub(a.pos, b.pos)) - a.radius - b.radius);
    }
  }
  assert(worst >= -0.001, 'minimum clearance ' + worst);
  for (let i = 0; i < 5; i++) {
    assert(
      actions[i].has('walk') && actions[i].has('graze') && actions[i].has('drink'),
      i + ' ' + [...actions[i]].join('/'),
    );
    assert(len(sub(g.herd[i].pos, start[i])) > 0.1);
  }
});

test('swimmers stay below the water, dive under a passing keel, and return to their shoal without teleporting', () => {
  const fish = new Shoal(),
    dt = 1 / 30;
  const meshes = pool();
  assert.equal(meshes.water.texture, 'shadow');
  assert.equal(meshes.bed.texture, 'solid');
  const before = Array.from({ length: 16 }, (_, i) => fish.at(i, 0).pos);
  let closest = 9,
    dives = 0;
  for (let i = 0; i < 590; i++) {
    const t = i * dt;
    if (i === 163) fish.sprinkle(pond);
    const hull = i < 53 ? before[2] : add(pond, [Math.sin(t * 1.6) * 3, 0, Math.cos(t) * 0.4]);
    fish.step(t, dt, hull, t * 0.47);
    for (let id = 0; id < 16; id++) {
      const { pos, yaw } = fish.at(id, t);
      assert(Number.isFinite(yaw) && pos[1] < 0.04 && pos[1] > bottom);
      assert(len(sub(pos, before[id])) < 0.039, 'continuous approach ' + id);
      assert(len(sub(pos, pond)) < bankRadius - 0.57);
      before[id] = pos;
      if (id === 2 && pos[1] < -0.29) dives++;
      if (i >= 185 && i < 351) closest = Math.min(closest, len(sub(pos, pond)));
    }
  }
  assert(closest < 0.59 && dives > 1);
  assert.equal(fish.grains, undefined);
});

test('album follows each swimmer above the card and returns the player to the same boat and heading', () => {
  const game = new Game(fresh(now), new SaveStore(sdk()), { music() {}, sound() {} });
  game.save.reduced = true;
  game.visit('pond');
  game.boardBoat();
  const c = game.camera;
  c.switchBoatView();
  c.zoomBy(game.save, 1.35);
  c.yaw += 1.37;
  c.pitch = -0.67;
  const { feet, yaw, pitch, boatYaw } = c;
  c.update(game.save, 0.033, false);
  assert.equal(c.boatYaw, boatYaw);
  for (let i = 0; i < 16; i++) {
    game.observe(i);
    c.update(game.save, 0.04, false);
    const farm = game.yard.farm,
      v = farm.portrait(c.view, i, 2);
    const p = project(v, farm.swim(i, 2).pos);
    const models = farm.draw(game.save, c, v, 2, 0, i);
    assert(!models.some(({ mesh }) => mesh === farm.hull || mesh === farm.landing));
    assert(models.some(({ mesh }) => mesh === farm.spines.get(i)?.mesh));
    assert.equal(
      models.filter(({ mesh }) => [...farm.spines.values()].some((spine) => spine.mesh === mesh))
        .length,
      1,
    );
    assert(
      p.z > 0 &&
        Math.abs(p.x / v.width - 0.5) < 0.001 &&
        p.y / v.height < 0.44 &&
        p.y / v.height > 0.35,
    );
  }
  game.leaveAlbum();
  assert(c.boat && c.boatThird && c.area === 'pond');
  const farm = game.yard.farm;
  assert(farm.draw(game.save, c, c.view, 2, 0, -1).some(({ mesh }) => mesh === farm.hull));
  assert.equal(c.zoom, 1.35);
  assert.deepEqual(
    { feet: c.feet, yaw: c.yaw, pitch: c.pitch, boatYaw: c.boatYaw },
    { feet, yaw, pitch, boatYaw },
  );
});

test('an async storage check leaves room for identity and coalesces only queued autosaves', async () => {
  const device = sdk();
  delete device.getStorageInfoSync;
  device.getStorageInfo = (o) => Promise.resolve({ limitSize: 2048, currentSize: device.used });
  const store = new SaveStore(device);
  const s = await store.open();
  const saves = [];
  for (let i = 0; i < 120; i++) {
    s.coins = i;
    saves.push(store.write(s, true));
  }
  saves.push(store.write({ ...s, coins: 300 }));
  saves.push(store.write({ ...s, coins: 301 }, true), store.write({ ...s, coins: 302 }, true));
  assert((await Promise.all(saves)).every(Boolean));
  assert.equal(device.writes, 3);
  assert.equal(JSON.parse(device.records.get('my-orchard-v1')).coins, 302);
  device.used = 2040;
  await assert.rejects(
    store.journal({ previous: '', next: JSON.stringify([entry]) }),
    /STORAGE_FULL/,
  );
  assert.equal(device.records.size, 1);
  device.used = 101;
  assert.equal(await store.write({ ...s, extra: 'x'.repeat(501 * 1024) }), false);
  assert.equal(JSON.parse(device.records.get('my-orchard-v1')).coins, 302);
});

test('native draft survives backgrounding and SDKs with only confirm or promise failures release listeners', async () => {
  const listeners = new Map();
  const sdk = { showKeyboard() {}, hideKeyboard() {} };
  for (const event of ['Confirm', 'Input']) {
    sdk['onKeyboard' + event] = (fn) => listeners.set(event, fn);
    sdk['offKeyboard' + event] = (fn) => {
      if (listeners.get(event) === fn) listeners.delete(event);
    };
  }
  const edit = nativeEditor(sdk);
  let shown = '';
  const first = edit(
    '春',
    (text) => {
      shown = text;
    },
    false,
  );
  listeners.get('Input')({ value: '春暖花开' });
  assert.equal(shown, '春暖花开');
  edit.cancel();
  assert.equal(await first, '春暖花开');
  assert.equal(listeners.size, 0);
  const next = edit('春', () => {}, false);
  listeners.get('Confirm')({ value: '雨后' });
  assert.equal(await next, '雨后');
  sdk.showKeyboard = () => Promise.reject(Error('no keyboard'));
  await assert.rejects(
    edit('', () => {}, false),
    /UNAVAILABLE/,
  );
  assert.equal(listeners.size, 0);
});

test('a notebook write racing the last autosave cannot spend its quota twice', async () => {
  const device = sdk();
  const value = JSON.stringify(Array.from({ length: 85 }, () => entry));
  const initial = Math.ceil(Math.max(value.length * 2, storageBytes(value)) / 1024) + 16;
  let free = initial;
  const checked = [];
  device.getStorageInfoSync = () => undefined;
  device.getStorageInfo = ({ success }) => {
    const estimate = free;
    checked.push(estimate);
    setTimeout(() => success({ limitSize: 1024, currentSize: 1024 - estimate }), 0);
  };
  const write = device.setStorageSync.bind(device);
  device.setStorageSync = (name, value) => {
    free -= Math.ceil(Math.max(value.length * 2, storageBytes(value)) / 1024);
    write(name, value);
  };
  const store = new SaveStore(device);
  const s = await store.open();
  const main = store.write(s, true);
  const note = store.journal({ previous: '', next: value });
  assert(await main);
  assert(free >= 16);
  await assert.rejects(note, /STORAGE_FULL/);
  assert.deepEqual(checked, [initial, free]);
  assert.equal(device.writes, 1);
  assert.equal(await store.journal(), '');
  free = 1024;
  assert.equal(await store.journal({ previous: '', next: value }), value);
});

test('a grazing mount can ride out of the trough and leave a safe landing on the open side', () => {
  for (let i = 18; i <= 20; i++) {
    const g = new Grazing(herd),
      a = g.find(i);
    a.release(
      add(drinking, [a.radius + 0.39, 0, i === 20 ? -2.44 : i === 18 ? 2.37 : 0]),
      -Math.PI / 2,
    );
    const { pos, facing } = g.departure(i);
    for (let n = 0.1; n <= 3; n += 0.1) {
      const p = add(pos, rad(facing, n));
      assert(len(sub(onPasture(g.avoid(p, a.radius, i), a.radius), p)) < 0.01);
    }
    const feet = g.dismount(i, pos, 0);
    for (const o of g.herd) assert(len(sub(o.pos, feet)) >= o.radius + 0.289);
    assert.deepEqual(onPasture(feet, 0.29), feet);
  }
});

test('music and insects shuffle independently, with fresh defaults on entering the cabin', () => {
  const sound = new Soundscape();
  for (let i = 0; i < 32; i++) {
    const previous = { ...sound };
    sound.nextOutdoor();
    assert.ok(outdoors.includes(sound.garden));
    assert.notEqual(sound.garden, previous.garden);
    sound.enterRoom();
    assert.ok(sound.music && sound.ambience);
    assert.ok(indoors.includes(sound.room) && insects.includes(sound.insect));
    assert.notEqual(sound.room, sound.garden);
    assert.notEqual(sound.room, previous.room);
    assert.notEqual(sound.insect, previous.insect);
    const { room, insect, garden } = sound;
    assert.equal(sound.ended(garden, true), false);
    assert.ok(sound.ended(insect, true));
    assert.notEqual(sound.insect, insect);
    assert.equal(sound.room, room);
    assert.ok(sound.ended(room, true));
    assert.notEqual(sound.room, room);
    sound.music = sound.ambience = false;
    assert.equal(sound.ended(sound.room, true), false);
    assert.equal(sound.ended(sound.insect, true), false);
    assert.ok(sound.ended(garden, false));
    assert.notEqual(sound.garden, garden);
  }
});

test('TapTap menu clears orchard, trees, pets, boat and riding controls', () => {
  const paw = new Uint8Array(readFileSync(new URL('../creator/art/paw0.bin', import.meta.url)))
    .buffer;
  const game = new Game(fresh(now), new SaveStore(sdk()), { music() {}, sound() {}, pets: [paw] });
  game.save.cat = 0;
  game.save.reduced = true;
  game.save.welcome = false;
  game.save.pets = 1;
  game.save.plots[0] = mature(1, now, 0);
  game.save.plots[1] = mature(0, now, 1);
  const paint = { box() {}, image() {}, text() {} };
  for (const [h, status, menuLeft, bottom, menuRight = 390] of [
    [844, 44, 284, 80],
    [648, 34, 259, 78],
    [844, 44, 140, 80, 250],
  ]) {
    const edge = menuLeft - 6;
    game.tap = {
      top: status,
      rightAt: (x, y) => (y < bottom + 6 ? Math.min(x, edge) : x),
      below: (x, y, w) => (x < menuRight + 6 && x + w > edge ? Math.max(y, bottom + 6) : y),
    };
    const check = (ids) => {
      game.draw(paint, h, 0, true, 390);
      const boxes = ids.map((id) => {
        const hit = game.hits.find((t) => t.id === id);
        assert(hit, id + ' missing in ' + game.camera.mode);
        return hit;
      });
      for (const [i, a] of boxes.entries()) {
        assert(a.y - a.h / 2 >= status, a.id + ' under status');
        assert(
          a.x + a.w / 2 <= edge || a.x - a.w / 2 >= menuRight + 6 || a.y - a.h / 2 >= bottom + 5,
          a.id + ' under menu',
        );
        for (const b of boxes.slice(i + 1))
          assert(
            Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.y - b.y) >= (a.h + b.h) / 2,
            a.id + '/' + b.id,
          );
      }
    };
    game.home();
    check(['settings', 'start']);
    game.play();
    game.camera.back(true);
    const top = ['settings', 'light', 'outfit', 'scenery'];
    check([...top, 'world', 'atlas', 'invite', 'mailbox']);
    game.inspect(1);
    check([...top, 'prev', 'next', 'zoom-in', 'zoom-out', 'whole', 'back-walk']);
    game.watchPet(0);
    check([...top, 'pets', 'zoom-in', 'zoom-out', 'back-walk']);
    game.visit('pond');
    check(['return-garden', 'quiet-country', 'pasture', 'residents']);
    game.boardBoat();
    check(['return-garden', 'quiet-country', 'pasture', 'residents', 'boat-view']);
    game.observe(0);
    check(['close']);
    game.leaveAlbum();
    game.visit('pasture');
    check(['return-garden', 'quiet-country', 'pond', 'residents']);
    game.animal = pondCount + 2;
    game.save.livestock[game.animal] = 0;
    game.ride();
    check(['dismount', 'ride-view', 'ride-quiet', 'gait']);
    game.dismount();
    game.visit('orchard');
  }
});
