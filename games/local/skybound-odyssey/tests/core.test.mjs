import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  JOURNEY,
  ROUTES,
  LENGTH,
  WIDTH,
  STEP,
  landscape,
  jumpHeight,
  wingAt,
  validate,
  routeById,
  randomFor,
  smooth,
  sceneAt,
} from '../src/content.mjs';
import {
  advance,
  newRun,
  patterns,
  pilot,
  score,
  takeControl,
  upcomingGate,
} from '../src/flight.mjs';
import { finish, nextFlight, openArchive, readProgress, unlocked } from '../src/archive.mjs';
import { gravity, lean, toLocal } from '../src/controls.mjs';
import { lesson } from '../src/tutorial.mjs';

test('jump coaching distinguishes a premature tap, low energy and a jump on the bell', () => {
  const run = newRun('snowline', 1);
  const jump = () => lesson(run, { jump: true }, 0, false);
  assert.match(jump()[1], /双铃.*现在起跳/);
  run.air = 0.5;
  assert.equal(jump()[2], false);
  run.air = 0;
  run.energy = 0;
  assert.match(jump()[1], /回能/);
  run.items.find((o) => o.type === 'gap').chimed = true;
  assert.equal(jump()[0], 16);
  run.air = 0.5;
  assert.equal(jump()[0], 1);
  run.air = 0;
  run.clearedGaps = 1;
  assert.equal(jump()[0], 1);
});
import { floorHeight, location } from '../src/world/terrain.mjs';
import { blend } from '../src/world/ink.mjs';

const travel = (r, cmd = {}, end = r.length) => {
  for (let i = 0; i < 18000 && r.status === 'playing' && r.d < end; i++)
    advance(r, typeof cmd === 'function' ? cmd(r) : cmd, 0.05);
  return r;
};
const approx = (a, b, delta = 1e-6) =>
  assert.ok(Math.abs(a - b) <= delta, a + ' should match ' + b);

test('ten landscapes meet continuously, including the leap from the branch', () => {
  const r = newRun('dream', 38);
  assert.equal(JOURNEY.length, 10);
  assert.equal(r.length, 3360);
  for (let i = 1; i < 10; i++) {
    const d = i * LENGTH;
    const a = landscape(r, d - 0.01),
      b = landscape(r, d + 0.01);
    assert.equal(b.key, JOURNEY[i]);
    approx(a.x, b.x, 0.0001);
    approx(a.y, b.y, 0.0001);
    approx(jumpHeight(r, d - 0.001), jumpHeight(r, d + 0.001), 0.002);
    approx(wingAt(r, d - 0.001), wingAt(r, d + 0.001), 0.002);
    approx(floorHeight(a, 0), floorHeight(b, 0));
  }
  assert.ok(jumpHeight(r, 2 * LENGTH) > 4);
  assert.equal(wingAt(r, 2 * LENGTH + 80), 1);
  assert.equal(wingAt(r, 3 * LENGTH + 149), 0);
  assert.equal(wingAt(r, 3 * LENGTH + 284), 1);
  for (let d = 0; d < r.length; d += 1.87) {
    for (const x of [-WIDTH, 0, WIDTH]) assert.ok(location(r, d, x).every(Number.isFinite));
  }
  assert.equal(blend(0, 0xffffff, 1.05), 0xffffff);
  assert.equal(smooth(1, 0, 0.5), 0.5);
});

test('malformed routes and out-of-range practice shortcuts cannot start', () => {
  assert.throws(() => validate([{ ...ROUTES[0], scenes: ['x'] }]));
  assert.throws(() => validate([{ ...ROUTES[1], unlock: 'wavecrest' }]));
  assert.throws(() => validate([ROUTES[1], ROUTES[1]]));
  assert.throws(() => validate([{ ...ROUTES[1], difficulty: 8 }]));
  assert.throws(() => newRun('other', 0));
  for (const options of [
    { scene: 2 },
    { scene: 10, practice: true },
    { scene: -1, practice: true },
    { practice: true, scene: 0.3 },
  ])
    assert.throws(() => newRun('dream', 1, options));
  const r = newRun('dream', 7, { practice: true, scene: 9 });
  assert.equal(r.key, 'orbit');
  assert.equal(r.length, LENGTH);
  assert.ok(r.items.every((i) => i.d < LENGTH));
  assert.equal(travel(r, pilot).status, 'complete');
});

test('a seed fixes the pattern and a retry reproduces the same flight at 30, 60 and 120 fps', () => {
  const fly = (fps) => {
    const r = newRun('snowline', 0xdeadbeef);
    for (let i = 0; i < fps * 3; i++) advance(r, { steer: 0.116, throttle: 0.5 }, 1 / fps);
    return [r.x, r.d, r.vx, r.speed, r.stars, r.streak, score(r)];
  };
  assert.deepEqual(fly(30), fly(60));
  assert.deepEqual(fly(30), fly(120));
  const r = newRun('cloudpass', 4);
  assert.deepEqual(r.items, [...patterns(r, 0), ...patterns(r, 1)]);
  assert.notDeepEqual(r.items, newRun('cloudpass', 207).items);
  advance(r, {}, NaN);
  advance(r, {}, -0.6);
  assert.equal(r.d, 0);
  advance(r, {}, 5);
  assert.ok(r.time <= 0.12000001);
});

test('seeded steering reaches all ten horizons and every challenge without a collision', () => {
  for (const { id } of ROUTES)
    for (let i = 0; i < 80; i++) {
      const r = newRun(id, i, { watch: true });
      const seen = new Set([r.key]);
      const max = id === 'endless' ? 7500 : r.length;
      while (r.status === 'playing' && r.d < max) {
        advance(r, {}, 1 / 15);
        seen.add(r.key);
        assert.ok(r.time < 600);
        assert.ok(!r.events.some((e) => e.type === 'hit'), id + ' ' + i);
        assert.ok(r.items.length < 60);
      }
      assert.equal(r.status, id === 'endless' ? 'playing' : 'complete');
      assert.equal(r.rings, id === 'endless' ? 22 : r.route.scenes.length);
      assert.equal(seen.size, r.route.scenes.length);
      if (id === 'dream') assert.equal(r.stars, 230);
    }
});

test('a rider must act on every route, even if the throttle or steering key is held', () => {
  for (const { id } of ROUTES)
    for (let seed = 1; seed <= 50; seed++)
      for (const input of [{}, { throttle: 1 }, { throttle: -1 }, { steer: 1 }]) {
        const r = travel(newRun(id, seed), input);
        assert.equal(r.status, 'failed');
        assert.ok(r.d < 110 && r.time < 9);
        assert.match(r.reason, /云隙|逆风|航线/);
      }
  const t = travel(newRun('dream', 1049, { watch: true }));
  assert.equal(t.status, 'complete');
  assert.equal(t.clearedGaps, 20);
  assert.equal(t.jumps, 20);
  assert.ok(t.practice);
});

test('lifting a thumb at the lip arrests momentum; holding a turn still sends the rider over', () => {
  for (const scene of [0, 2, 7]) {
    for (const sign of [-1, 1]) {
      const start = () =>
        Object.assign(newRun('dream', 1049, { scene, practice: true }), {
          x: sign * (WIDTH - 0.28),
          vx: sign * 9.5,
        });
      const released = start(),
        held = start();
      for (let i = 0; i < 13; i++) {
        advance(released, {}, 0.05);
        advance(held, { steer: sign }, 0.05);
      }
      assert.equal(released.status, 'playing');
      assert.ok(Math.abs(released.x) < WIDTH && released.edge === 0);
      assert.equal(held.status, 'failed');
      assert.match(held.reason, /滑出了航线/);
    }
  }
});

test('manual speed, neutral glide, brake and glider wind are distinct', () => {
  const apply = (throttle) => {
    const r = newRun('dream', 57);
    for (let i = 0; i < 20; i++) advance(r, { throttle }, 0.05);
    return r;
  };
  assert.ok(apply(-1).speed < 16);
  assert.ok(apply(0).speed > 28 && apply(0).speed < 31);
  assert.ok(apply(1).speed > 39);
  assert.ok(apply(-1).braking);
  const glider = travel(newRun('dream', 14, { scene: 2, practice: true }), {}, 24);
  assert.notEqual(glider.x, 0);
});

test('on the same challenge gate, late braking, missing, and a clean crossing resolve once', () => {
  function cross(x, speed) {
    const r = newRun('snowline', 47);
    r.d = 273.91;
    r.speed = speed;
    r.x = x;
    r.items = [{ type: 'gate', d: 274, x: 1.2, r: 2.1 }];
    assert.equal(upcomingGate(r), r.items[0]);
    advance(r, { throttle: speed < 25 ? -1 : 0 }, STEP);
    assert.equal(upcomingGate(r), undefined);
    const events = r.events.slice();
    advance(r, {}, 0.05);
    assert.equal(r.events.length, 0);
    return { r, events };
  }
  assert.match(cross(1, 27).events[0].value, /90/);
  assert.match(cross(-3, 19).events[0].value, /错过/);
  const { r, events } = cross(1, 22);
  assert.equal(events[0].type, 'ring');
  assert.equal(r.points, 120);
  assert.equal(r.health, 100);
});

test('successive stars charge a boost and contact breaks the combo, with a short recovery window', () => {
  const r = newRun('snowline', 47);
  r.items = Array.from({ length: 6 }, (_, j) => ({
    type: 'star',
    x: 0,
    d: 0.1 + j * 0.234,
    r: 1.3,
  }));
  advance(r, {}, 0.091);
  assert.equal(r.stars, 6);
  assert.ok(r.events.some((e) => e.type === 'rush'));
  assert.ok(r.boost > 1);
  r.items = [0.1, 0.21].map((delta) => ({ type: 'shard', x: 0, d: r.d + delta, r: 1.2 }));
  advance(r, {}, 0.042);
  assert.equal(r.streak, 0);
  assert.equal(r.boost, 0);
  assert.equal(r.health, 60);
  assert.equal(r.events.filter((e) => e.type === 'hit').length, 1);
  r.items = [{ type: 'shard', x: 2, d: r.d + 0.141, r: 1.2 }];
  advance(r, {}, 0.042);
  assert.equal(r.dodges, 1);
});

test('all failures explain the cause, stop the clock and avoid unlocking routes', () => {
  const r = travel(newRun('snowline', 31));
  assert.equal(r.status, 'failed');
  assert.ok(r.reason);
  const clock = r.time;
  advance(r, {}, 1);
  assert.equal(r.time, clock);
  const p = readProgress(null);
  assert.ok(finish(p, r));
  assert.equal(p.runs, 1);
  assert.equal(finish(p, r), false);
  assert.equal(p.runs, 1);
  assert.equal(unlocked(p, routeById('cloudpass')), false);
});

test('finishing one route opens exactly its successor; practice and takeover never farm records', () => {
  const p = readProgress(null);
  const t = newRun('dream', 22, { watch: true });
  travel(t, {}, 112);
  takeControl(t);
  assert.equal(t.watch, false);
  assert.ok(t.practice);
  assert.equal(t.events.at(-1).type, 'takeover');
  travel(t);
  assert.equal(finish(p, t), false);
  assert.equal(finish(p, newRun('snowline', 1)), false);
  const forbidden = travel(newRun('cloudpass', 24), pilot);
  assert.equal(finish(p, forbidden), false);
  for (const [id, next] of [
    ['snowline', 'cloudpass'],
    ['cloudpass', 'wavecrest'],
    ['wavecrest', 'endless'],
  ]) {
    const r = travel(newRun(id, 24), pilot);
    assert.ok(unlocked(p, r.route));
    assert.ok(finish(p, r));
    assert.equal(nextFlight(r).id, next);
    assert.ok(unlocked(p, nextFlight(r)));
    assert.equal(p.records[id], score(r));
  }
  assert.equal(p.runs, 3);
});

test('endless mirrors the next orbit and bounds live collision objects', () => {
  const r = newRun('endless', 0, { watch: true });
  const lap = JOURNEY.length * LENGTH;
  assert.equal(sceneAt(r, JOURNEY.length), 'snow');
  assert.equal(landscape(r, lap + 110).x, -landscape(r, 110).x);
  travel(r, {}, lap * 4);
  assert.ok(r.d >= lap * 4);
  assert.ok(r.items.length < 60);
  assert.ok(r.items.every((o) => o.d >= lap * 4));
});

test('gravity calibration follows orientation, deadzone, wraparound and pitch', () => {
  const zero = { roll: 0, pitch: 0 };
  for (const [b, g, a] of [
    [0, 17, 0],
    [17, 0, 90],
    [0, -17, 180],
    [-17, 0, 270],
    [-17, 0, -90],
  ]) {
    const sample = gravity(b, g, a);
    approx(lean(zero, sample).steer, 1);
    approx(lean(zero, gravity(-b, -g, a)).steer, -1);
  }
  approx(lean(zero, gravity(-19, 0, 0)).throttle, 1);
  approx(lean(zero, gravity(0, -19, 90)).throttle, -1);
  approx(lean({ roll: 1, pitch: 179 }, { roll: 2, pitch: -179 }).throttle, 0);
  approx(lean(zero, gravity(1.6, 1.4, 0)).steer, 0);
  const rectangle = { left: 10, top: 10, width: 100, height: 200 };
  assert.deepEqual(toLocal(rectangle, 35, 160, true), { x: 0.75, y: 0.75 });
  assert.deepEqual(toLocal(rectangle, 35, 160, false), { x: 0.25, y: 0.75 });
});

test('v1 migration keeps valid records, drops invalid counters and respects unlocks', () => {
  const source = readProgress(
    {
      version: 1,
      completed: ['snowline', 'wavecrest', 'invalid'],
      records: { dream: -1, snowline: 1183 },
      sound: false,
      bestScore: 2.9,
      seen: NaN,
    },
    true,
  );
  assert.deepEqual(source.completed, ['snowline']);
  assert.equal(source.records.snowline, 1183);
  assert.equal(source.records.dream, 0);
  assert.equal(source.version, 3);
  assert.equal(source.sound, false);
  assert.equal(source.reduced, true);
  assert.equal(source.seen, 0);
  assert.equal(source.bestScore, 0);
  assert.equal(readProgress({ reduced: false }, true).reduced, false);
});

test('the storage queue snapshots values and serializes revisions', async () => {
  const writes = [];
  const a = await openArchive(
    {
      storage: {
        read: async () => null,
        write: async (k, v, version) => {
          writes.push([k, v.runs, version]);
          return { value: v, version: String(writes.length) };
        },
      },
    },
    () => assert.fail('should save'),
  );
  a.progress.runs = 1;
  const one = a.save();
  a.progress.runs = 2;
  const two = a.save();
  await Promise.all([two, one]);
  await a.close();
  assert.deepEqual(writes, [
    ['progress', 1, null],
    ['progress', 2, '1'],
  ]);
});

test('storage faults do not overwrite a newer, unreadable or unknown save', async () => {
  for (const reason of ['read', 'write', 'unknown']) {
    let warnings = 0,
      attempts = 0;
    const a = await openArchive(
      {
        storage: {
          async read() {
            if (reason === 'read') throw Error('blocked');
            return reason === 'write' ? null : { value: { version: 3 } };
          },
          async write() {
            attempts++;
            throw Error('stale revision');
          },
        },
      },
      () => warnings++,
    );
    await a.save();
    await a.save();
    await a.close();
    assert.equal(warnings, 1);
    assert.equal(attempts, reason === 'write' ? 1 : 0);
  }
});
