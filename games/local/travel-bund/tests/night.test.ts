import assert from 'node:assert/strict';
import { test } from 'node:test';
import { album, legacy, journal, nativeStore, identityCache } from '../src/night/archive.mjs';
import {
  start,
  rolls,
  run,
  HZ,
  race,
  compare,
  focus,
  bearing,
  target,
  spawn,
  places,
  validate,
  walk,
  riverEnd,
  lights,
  people,
  goalOf,
  routes,
  inputOK,
  wrap,
} from '../src/night/trail.mjs';
import { sidewalk, stride } from '../src/night/pedestrians.ts';
import { landmarks, subject, vantage, validPose } from '../src/night/landmarks.mjs';
import { meeting, metronome, playLine, answer } from '../src/night/encounters.mjs';
import { computer, Rooms } from '../src/night/race.mjs';
import { roofStrip, roofWidth } from '../src/night/roofs.ts';

const still = { x: 0, z: 0, yaw: 0, pitch: 0, zoom: 1 };
test('all twelve rolls are reachable using finite walking, sight lines, and legal shots', () => {
  validate();
  const seen = new Set();
  for (const def of rolls) {
    const s = start(def);
    for (const id of def.goals) {
      assert.equal(goalOf(s), id);
      seen.add(id);
      const walkTo = (
        { red: -10, mail: -109, umbrella: -147, peace: -111, bridge: -195, hotel: -202 } as Record<
          string,
          number
        >
      )[id];
      if (focus(s.cam, id, s.tick / HZ).far) {
        assert(Number.isFinite(walkTo), id);
        const direction = Math.sign(walkTo - s.cam.z);
        while ((walkTo - s.cam.z) * direction > 0.06) {
          const ticks = Math.min(480, Math.ceil((Math.abs(walkTo - s.cam.z) / 7.5) * HZ));
          run(s, { ...still, z: direction }, ticks);
        }
      }
      run(s, still, HZ);
      const { yaw, pitch } = bearing(s.cam, id, s.tick / HZ);
      const check = run(s, { ...still, yaw, pitch, shot: true }, 0);
      assert.equal(check.hit, true, def.title + '/' + id);
      assert.equal(check.quality, 100);
    }
    assert.equal(s.state, 'won');
    assert(s.score >= 800 * def.goals.length);
    assert(s.tick < def.seconds * HZ);
    assert.throws(() => run(s, still, 1));
  }
  assert.equal(rolls.length, 12);
  assert.deepEqual(seen, new Set(Object.keys(places)));
  for (const ids of Object.values(routes))
    assert(ids.length === 3 && ids.every((k) => seen.has(k)));
});
test('fixed tick motion is reproducible, bounded, and avoids street furniture and visitors', () => {
  const a = spawn(),
    b = spawn();
  for (let i = 0; i < 64; i++) walk(a, -0.35, -1, 1 / 8);
  walk(b, -0.35, -1, 8);
  assert.deepEqual(a, b);
  for (const [x, z] of [
    [1, -1],
    [0, -1],
    [-1, 0],
    [-1, 1],
    [0, 1],
    [1, 0],
  ]) {
    walk(a, x, z, 38);
    assert(a.x >= -13.65 && a.x <= -0.62 && a.z >= riverEnd + 0.75 && a.z <= 94);
    for (const [px, pz] of people) assert(Math.hypot(a.x - px, a.z - pz) >= 0.675);
  }
  const c = spawn();
  c.x = -4;
  c.z = lights[4];
  walk(c, 1, 0, 1);
  assert(c.x <= -1.069);
  const p = spawn();
  p.x = -6;
  p.z = people[0][1];
  walk(p, 1, 0, 2);
  assert(p.x <= -2.67);
});
test('moving ships, camera wrap, distance and lamp occlusion are part of focus', () => {
  assert.notDeepEqual(target('boat', 0), target('boat', 23));
  assert.notDeepEqual(target('bird', 1), target('bird', 4));
  assert(Math.abs(wrap(6.29)) < 0.01);
  const cam = spawn();
  const [x, y, z] = target('pearl', 0);
  cam.z = lights[5] - ((z - lights[5]) * (-0.57 - cam.x)) / (x + 0.57);
  const { yaw, pitch } = bearing(cam, 'pearl');
  Object.assign(cam, { yaw, pitch });
  assert(focus(cam, 'pearl', 0).blocked);
  assert(!focus(cam, 'pearl', 0).hit);
  assert(focus(spawn(), 'mail', 0).far);
  assert(y > 0);
});
test('attempts end after three errors, the clock never rolls back and the shutter has a cooldown', () => {
  const s = start(rolls[0]);
  for (const input of [
    { ...still, score: 1 },
    { ...still, shot: false },
    { ...still, x: Infinity },
    { ...still, pitch: 1.9 },
    { ...still, z: -1.6 },
    { ...still, zoom: 4 },
  ])
    assert(!inputOK(input));
  for (const ticks of [0, -20, 601, 2.5]) assert.throws(() => run(s, still, ticks));
  for (let i = 0; i < 3; i++) {
    run(s, still, 48);
    run(s, { ...still, shot: true }, 0);
    assert.throws(() => run(s, { ...still, shot: true }, 0));
  }
  assert.equal(s.state, 'film');
  assert.equal(s.score, 0);
  const timeout = start(rolls[0]);
  while (timeout.state === 'playing') run(timeout, still, HZ);
  assert.equal(timeout.state, 'time');
  assert.equal(timeout.tick, rolls[0].seconds * HZ);
});
test('every duel uses an unobstructed fixed seat, common target order and legal bots', () => {
  const orders = new Set();
  for (let i = 1; i <= 80; i++) {
    const def = race(i);
    assert.deepEqual(def, race(i));
    orders.add(def.goals.join());
    assert.equal(new Set(def.goals).size, 6);
    for (const id of def.goals) {
      const cam = spawn(),
        { yaw, pitch } = bearing(cam, id);
      assert(focus({ ...cam, yaw, pitch }, id, 0).hit);
    }
  }
  assert(orders.size > 36);
  for (const difficulty of [0, 1, 2]) {
    const s = start(race(2026));
    while (s.state === 'playing') computer(s, 4, difficulty);
    assert.equal(s.state, 'won');
    assert.equal(compare(s, { ...s }), 0);
    assert(compare(s, { ...s, withdrawn: true }) > 0);
  }
});
test('roof horizons are finite and monotonic in texture-space rows', () => {
  const strip = roofStrip();
  assert.equal(strip.length, roofWidth * 5);
  assert(!strip.includes(255));
  assert(Math.max(...strip) > 150);
});
test('old visits unlock present landmarks, corrupt photos and fabricated progress do not', () => {
  const old = legacy((k: string) =>
    k.includes('visits')
      ? '["peace-hotel","no-such"]'
      : k.includes('photo-hunts')
        ? '{"completed":["clock-tower"]}'
        : 'oops',
  );
  assert.deepEqual(album(undefined, old).stamps, ['peace', 'customs']);
  const data = album({
    best: { '13': { score: 10, tick: 2 } },
    photos: Array(18).fill('id'),
    secrets: ['1', '1', '5'],
    settings: { sensitivity: 14, detail: 'unknown' },
  });
  assert.deepEqual(data.best, {});
  assert.equal(data.photos.length, 12);
  assert.deepEqual(data.secrets, ['1']);
  assert.equal(data.settings.sensitivity, 1);
  assert.equal(data.settings.detail, 'auto');
});
test('concurrent journals and guest changes fail closed without overwriting newer records', async () => {
  const map = new Map();
  const store = nativeStore({
    getStorageSync: (k: string) => map.get(k),
    setStorageSync: (k: string, v: unknown) => map.set(k, v),
  });
  const notices: string[] = [];
  const open = () => journal(store, {}, false, (s: string) => notices.push(s));
  const one = await open(),
    two = await open();
  one.data.name = '茶客';
  await one.write();
  two.data.name = '过客';
  await two.write();
  assert(two.temporary);
  assert.match(notices[0], /另一窗口/);
  assert.equal((await open()).data.name, '茶客');
  const first = identityCache(store),
    other = identityCache(store);
  assert(await first.compareAndSet('guest', null, 'owner'));
  assert.equal(await other.compareAndSet('guest', null, 'late'), false);
  assert.equal(other.getItem('guest'), 'owner');
});
test('the far sidewalk turns continuously and a planted foot stays still in world space', () => {
  for (let i = 1; i < 650; i++) {
    const a = sidewalk(i - 0.01),
      b = sidewalk(i);
    assert(Math.hypot(a.x - b.x, a.z - b.z) <= 0.01001);
    assert(Math.abs(Math.hypot(b.dx, b.dz) - 1) < 0.00001);
    assert(b.x < -55 && b.z > -209);
  }
  const length = 1.39;
  for (let i = 0; i < 60; i++) {
    const f = i / 100,
      p = stride(f, length, 0.91);
    assert(Math.abs(p.z + length * f - length * 0.3) < 0.00001);
    assert.equal(p.y, 0.086);
  }
});
test('revisiting all nine landmarks restores an unobstructed view and rejects invalid poses', () => {
  const ids = Object.keys(landmarks);
  assert.equal(ids.length, 9);
  for (const id of ids) {
    const cam = vantage(id);
    assert(validPose(cam));
    assert.equal(subject(cam, 0), id);
    assert(!validPose({ ...cam, yaw: NaN }));
    assert(!validPose({ ...cam, zoom: 0 }));
    assert(!validPose({ ...cam, z: -230 }));
  }
});
test('only committed prints replace existing pictures, even across storage and tab conflicts', async () => {
  const map = new Map();
  let full = false;
  const store = nativeStore({
    getStorageSync: (k: string) => map.get(k),
    setStorageSync: (k: string, v: unknown) => {
      if (full && k.includes('print:')) throw Error('full');
      map.set(k, v);
    },
    removeStorageSync: (k: string) => map.delete(k),
  });
  const warnings: string[] = [];
  const open = () => journal(store, {}, false, (s: string) => warnings.push(s));
  const first = await open();
  for (let i = 1; i <= 12; i++)
    await first.storePrint('test' + i, { name: 'one', image: 'print' + i });
  const a = await open(),
    b = await open();
  // New pictures can be visible before the browser finishes encoding a Blob.
  a.data.photos.shift();
  a.data.photos.push('pending');
  await a.write();
  assert.deepEqual((await open()).data.photos, b.data.photos);
  full = true;
  await a.storePrint('pending', { image: 'no space' });
  await a.write();
  assert.deepEqual((await open()).data.photos, b.data.photos);
  full = false;
  await b.storePrint('conflict', { image: 'other' });
  assert(b.temporary);
  assert((await store.read('print:test1'))?.value);
  assert.equal(await store.read('print:conflict'), null);
  await Promise.all([a.storePrint('ok', { image: 'thirteen' }), a.write()]);
  assert.equal(await store.read('print:test1'), null);
  assert.equal((await store.read('print:ok')).value.image, 'thirteen');
  assert.deepEqual((await open()).data.photos, [...b.data.photos.slice(1), 'ok']);
  assert.equal(warnings.length, 2);
});

test('a failed leave preserves the seat and identity loss stops all old actions', async () => {
  const code = '0123456789AB';
  let disconnected = false,
    home = 0,
    yes = () => {};
  const later = (e: string) => Promise.reject(Object.assign(Error(e), { code: e }));
  const club = {
    owner: 'one',
    seat: code,
    require: () => true,
    fail() {
      disconnected = true;
    },
    api: {
      roomAction: () => later('SERVICE_UNAVAILABLE'),
      getRoom: () => later('IDENTITY_CHANGED'),
    },
  };
  const app = {
    club,
    dirty() {},
    toast() {},
    exitRoom() {
      home++;
    },
    confirm(_title: string, _text: string, accept: () => void) {
      yes = accept;
    },
  };
  const rooms = new Rooms(app);
  rooms.room = { code, status: 'waiting' };
  await rooms.operate('leave');
  assert.equal(home, 0);
  assert(!rooms.changing);
  assert(rooms.active);
  yes();
  assert.equal(home, 1);
  assert(!rooms.active);
  assert.equal(club.seat, code);
  rooms.room = { code, status: 'waiting' };
  rooms.shot = { seq: 4 };
  await rooms.poll();
  assert(disconnected);
  assert.equal(home, 2);
  assert.equal(rooms.shot, null);
  assert(!rooms.active);
  assert.equal(club.seat, code);
});

test('the four encounters require the right order, with visual replay when muted', () => {
  const app = {
    clock: 0,
    view: meeting(1),
    sound: { play() {} },
    dirty() {},
    save() {},
    toast() {},
    data: { secrets: [] as string[] },
  };
  playLine(app);
  answer(app, 0);
  assert.equal(app.view.step, 0);
  app.clock = 2.7;
  metronome(app);
  assert(!app.view.listening);
  answer(app, 0);
  answer(app, 3);
  assert.equal(app.view.step, 0);
  for (const index of [1, 0, 2, 3, 3]) {
    app.view = meeting(index);
    for (const code of app.view.order) answer(app, code);
    assert(app.view.solved);
  }
  assert.deepEqual(app.data.secrets, ['1', '0', '2', '3']);
});
