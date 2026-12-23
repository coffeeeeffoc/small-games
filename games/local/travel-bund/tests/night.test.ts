import assert from 'node:assert/strict';
import { test } from 'node:test';
import { passport, journal, nativeStore, identityCache } from '../src/night/archive.mjs';
import {
  start,
  run,
  HZ,
  race,
  compare,
  places,
  validate,
  walk,
  paths,
  nodes,
  missions,
  scene,
  route,
  along,
  pathLength,
  camera,
  bank,
  lip,
  northQuay,
  southQuay,
  towers,
  fixtures,
  distance,
  heading,
  height,
  wrap,
  shore,
  inputOK,
  arrive,
  suspects,
  memoryTime,
  unbound,
} from '../src/night/trail.mjs';
import { Geometry } from '../src/night/street.ts';
import { quays } from '../src/night/quays.ts';
import { furniture, walkingSurface } from '../src/night/furniture.ts';
import { gait, stride } from '../src/night/gait.ts';
import { computer, Rooms } from '../src/night/race.mjs';
import { still, solve } from './city-player.mjs';

import { verifyData } from '../scripts/city-data.mjs';
import { retryBatch } from '../src/night/club.mjs';
import { Traffic } from '../src/night/life.ts';
import {
  trees,
  streetLights,
  parkLights,
  projection,
  zhongshan,
  reconstruction,
} from '../src/night/trail.mjs';

test('the feet follow the eighteen Chen Yi Square treads while the camera stays smooth', () => {
  const z = -210,
    base = (lip(z - 10) + lip(z + 10)) * 0.5 - 8;
  for (let i = 0; i < 18; i++) {
    const p = { x: base + ((i + 0.5) * 8) / 18, z };
    assert(Math.abs(walkingSurface(p) - ((i + 1) * 0.175 + 0.008)) < 0.001);
    assert(Math.abs(height(p) - walkingSurface(p)) < 0.15);
  }
});

test('walkable paving stays on the same grade as walkers across plazas and park slopes', () => {
  const v = quays().values;
  let plaza = 0,
    park = 0;
  for (let j = 0; j < v.length; j += 27) {
    if (v[j + 8] !== 9 && v[j + 8] !== 17) continue;
    const mid = (axis: number) => (v[j + axis] + v[j + axis + 9] + v[j + axis + 18]) / 3;
    const x = mid(0),
      z = mid(2);
    if (z < -641 || z > 480 || x < -570 || x > -105) continue;
    if (z < -400) park++;
    if (Math.abs(z + 210) < 30 && x > -410 && x < -340) plaza++;
    const error = mid(1) - height({ x, z });
    assert(error < 0.075, 'floating pavement ' + [x, z, error]);
  }
  assert(plaza > 0 && park > 50);
});

test('both sides of every street sign read left to right from their own side of the road', () => {
  const g = new Geometry();
  furniture(g);
  const faces: Float32Array[] = [];
  // The street mesh has six vertices per quad, nine numbers per vertex.
  for (let at = 0; at < g.values.length; at += 54) {
    if (g.values[at + 8] === 14) faces.push(g.values.slice(at, at + 18));
  }
  assert(faces.length >= 52 && faces.length % 2 === 0);
  for (let n = 0; n < faces.length; n++) {
    const face = faces[n],
      reverse = faces[n ^ 1];
    const dx = face[9] - face[0],
      dz = face[11] - face[2];
    const nx = face[0] - reverse[9],
      nz = face[2] - reverse[11];
    assert.equal(face[6], reverse[6]);
    assert.equal(face[7], reverse[7]);
    assert(face[6] < face[15]);
    assert(Math.hypot(nx, nz) < 0.06);
    assert(dx * nz - dz * nx > 0, 'reversed placard ' + n);
  }
});

test('downloadable map matches the live world and trees and lamps leave the walking lanes clear', async () => {
  await verifyData();
  for (const list of [trees, streetLights, parkLights]) {
    assert(list.length > 0);
    for (const p of list)
      for (const edge of paths)
        assert(projection(p, edge).d >= 1.47, edge.a.id + ' / ' + edge.b.id);
  }
});

test('traffic waits at a zebra crossing for a player or target and moves after they leave', () => {
  const cam = { ...camera('roadN'), x: -424 };
  for (const forPlayer of [true, false]) {
    const flow = new Traffic(),
      parked = camera('view'),
      len = pathLength(zhongshan);
    const advance = (t) => flow.advance(t, forPlayer ? cam : parked, forPlayer ? [] : [cam]);
    for (let i = 0; i <= 900; i++) advance(i / 30);
    const queue = structuredClone(flow.lanes);
    advance(30.1);
    for (const [i, lane] of queue.entries()) {
      assert(lane.every((m) => distance(cam, along(zhongshan, i ? len - m : m)) > 7.7));
      assert(lane.some((m, j) => m === flow.lanes[i][j]));
    }
    for (let i = 1; i <= 90; i++) flow.advance(30.1 + i / 30, parked, []);
    for (const [i, lane] of queue.entries()) assert(lane.every((m, j) => m !== flow.lanes[i][j]));
  }
});

test('all three pedestrians keep their position and outfit when the pursuit starts', () => {
  for (const def of missions.slice(4, 8))
    for (let seed = 0; seed < 16; seed++) {
      const s = start(def, seed),
        group = scene(s).people;
      assert.equal(run(s, { op: 'pick', value: s.answer }, 0), 'follow');
      const after = scene(s).people;
      assert.equal(after.length, 3);
      for (const p of group) {
        const a = after.find((q) => q.id === p.id);
        assert(a && distance(p, a) < 1e-5);
        assert.equal(p.bag, a.bag);
        assert.equal(p.coat, a.coat);
      }
    }
});
test('flag positions and captions agree at all three moments in the replay', () => {
  for (let seed = 0; seed < 9; seed++) {
    const s = start(missions[3], seed),
      press = (op, value = 0) => run(s, { op, value }, 0);
    run(s, { ...still, x: Math.cos(s.cam.yaw), z: Math.sin(s.cam.yaw) }, HZ);
    assert.equal(press('inspect'), 'inspect');
    press('flip');
    press('replay');
    const seq = [[], []];
    for (const step of [15, 50, 87]) {
      press('scrub', step);
      const flags = scene(s).props.filter((p) => p.kind === 'flag'),
        clue = reconstruction(s);
      assert.equal(flags.length, 2);
      flags.forEach((flag, i) => {
        const direction = ['东', '南', '西', '北'][flag.angle];
        assert(clue.labels[i].endsWith(direction));
        seq[i].push(direction);
      });
    }
    assert.equal(seq[s.answer].join(''), '北东西');
    assert.notEqual(seq[1 - s.answer].join(''), '北东西');
  }
});

test('gateway disruption retries only the original batch and respects invalidation and semantic errors', async () => {
  const delays = [],
    payload = { seq: 2, runId: 'local', frames: [{ ticks: 15, input: still }] };
  let calls = 0;
  const temporary = Object.assign(new Error('gateway'), { code: 'SERVICE_UNAVAILABLE' });
  const send = async (input) => {
    assert.equal(input, payload);
    if (++calls < 4) throw temporary;
    return input.seq;
  };
  const batch = retryBatch(
    send,
    () => true,
    (ms) => delays.push(ms),
  );
  assert.equal(await batch(payload), 2);
  assert.deepEqual(delays, [500, 1200, 2300]);
  calls = 0;
  let valid = true;
  await assert.rejects(
    retryBatch(
      send,
      () => valid,
      () => {
        valid = false;
      },
    )(payload),
    { code: 'RUN_CANCELLED' },
  );
  assert.equal(calls, 1);
  for (const code of ['IDENTITY_CHANGED', 'INVALID_INPUT', 'GAME_DISABLED', 'RATE_LIMITED']) {
    calls = 0;
    await assert.rejects(
      retryBatch(
        async () => {
          calls++;
          throw { code };
        },
        () => true,
        () => {},
      )(payload),
      { code },
    );
    assert.equal(calls, 1);
  }
  calls = 0;
  await assert.rejects(
    retryBatch(
      async () => {
        calls++;
        throw temporary;
      },
      () => true,
      () => {},
    )(payload),
    { code: 'SERVICE_UNAVAILABLE' },
  );
  assert.equal(calls, 5);
});
function onWater(p) {
  const boundary = [...southQuay, ...bank, { x: 400, z: -1650 }, ...[...northQuay].reverse()];
  let inRiver = false;
  for (const [i, a] of boundary.entries()) {
    const b = boundary[(i + 1) % boundary.length];
    if (a.z > p.z !== b.z > p.z && p.x < a.x + ((p.z - a.z) * (b.x - a.x)) / (b.z - a.z))
      inRiver = !inRiver;
  }
  return inRiver;
}
test('every junction, bank, bridge and stair remains connected by physical motion in both directions', () => {
  validate();
  assert(Object.keys(nodes).length >= 155 && paths.length >= 190);
  for (const e of paths) {
    for (const [a, b] of [
      [e.a, e.b],
      [e.b, e.a],
    ]) {
      const p = camera(a);
      walk(p, (b.x - a.x) / e.length, (b.z - a.z) / e.length, e.length / 6.2, true);
      assert(distance(p, b) < 0.03, a.id + ' to ' + b.id);
    }
    for (let m = 0; m < e.length; m += 0.5)
      for (const r of [-0.96, 0, 0.96]) {
        const p = along([e.a, e.b], m, e.radius * r);
        if (e.type !== 'bridge') assert(!onWater(p), e.a.id + '/' + e.b.id + ' at ' + m + ' ' + r);
        const next = along([e.a, e.b], m + 0.5, e.radius * r);
        assert(Math.abs(height(p) - height(next)) < 0.35, 'step near ' + e.a.id);
      }
  }
});
test('geographic anchors agree with the river bend, Nanjing Road, the promenade and the two bridge decks', () => {
  const ids = (a, b) => route(a, b).map((p) => p.id);
  assert.deepEqual(
    ids('henan', 'view').filter((x) =>
      ['nanjing', 'henan', 'view', 'roadN', 'chenN', 'roadS', 'chenS'].includes(x),
    ),
    ['henan', 'nanjing', 'roadS', 'chenS', 'view'],
  );
  const shopping = ids('henan', 'view').filter((id) =>
    ['henan', 'jiangxi', 'sichuan', 'nanjing', 'view'].includes(id),
  );
  assert.deepEqual(shopping, ['henan', 'jiangxi', 'sichuan', 'nanjing', 'view']);
  const mallDistance = pathLength(route('henan', 'nanjing'));
  assert(mallDistance > 473 && mallDistance < 480);
  const front = ids('parkLook', 'yanan');
  assert.deepEqual(
    front.filter((x) => Object.hasOwn(places, x)),
    ['parkLook', 'view', 'clock', 'dome', 'bullView'],
  );
  assert(shore(-400) - shore(-142) > 29 && shore(402) - shore(-142) > 165);
  const bridge = pathLength(route('bridgeS', 'bridgeN'));
  assert(bridge >= 107 && bridge < 110);
  assert.deepEqual(ids('gardenBridge', 'hotelN'), ['gardenBridge', 'bridgeWest', 'hotelN']);
  assert(pathLength(route('signal', 'inn')) > 1220);
  // Neither approach should route you across the river and back.
  assert.deepEqual(
    ids('inn', 'mansions').filter((id) =>
      ['huangpuLine', 'damingEast', 'damingWest', 'hotelDoor'].includes(id),
    ),
    ['huangpuLine', 'damingEast', 'damingWest', 'hotelDoor'],
  );
  assert(pathLength(route('inn', 'mansions')) < 105);
  assert(ids('bridgeS', 'gardenBridge').includes('southSignal'));
  assert(pathLength(route('bridgeS', 'gardenBridge')) < 88);
  assert(height(nodes.view) > height(nodes.chen) + 3);
  assert(Object.keys(places).length >= 12);
  const degrees = (id, tower) => {
    const [x, z] = towers[tower];
    return 90 + (180 * heading(nodes[id], { x, z })) / Math.PI;
  };
  for (const [id, name, angle] of [
    ['view', 'pearl', 82.7],
    ['view', 'shanghai', 112.7],
    ['bridgeS', 'pearl', 109.6],
    ['rise', 'pearl', 44.7],
  ]) {
    assert(Math.abs(degrees(id, name) - angle) < 0.6, id + ' ' + name);
  }
  assert(degrees('view', 'maojin') < degrees('view', 'finance'));
  assert(degrees('bridgeS', 'maojin') > degrees('bridgeS', 'finance'));
  for (const id of Object.keys(places)) assert(Number.isFinite(arrive(id).yaw));
});
test('free walks are bounded and cannot cut through the rail, sculpture or the roadway', () => {
  const c = arrive('view');
  walk(c, 1, 0, 22, true);
  assert(c.x <= shore(c.z) - 0.68);
  const p = camera('statueN');
  walk(p, -4, -3, 0.5, true);
  for (const f of fixtures) assert(distance(p, f) >= f.r - 1e-6);
  const w = camera('clock');
  walk(w, -1, 0, 12, true);
  assert(w.x > nodes.customs.x);
  const a = start(unbound);
  run(a, { ...still, yaw: wrap(-22), sprint: true, x: 1, z: 1 }, 120);
  assert(Math.abs(distance(nodes.view, a.cam) - 6.2) < 0.03);
  assert.deepEqual(scene(a), {});
});
test('all twelve challenges can be solved from spawn and replayed through JSON including every decision and tick', () => {
  for (const def of missions)
    for (const seed of [0, 19, 1937764, 0xffffffff]) {
      const { game, frames } = solve(def, seed);
      assert.equal(game.state, 'won');
      assert.equal(game.misses, 0);
      let second = start(def, seed);
      for (const [index, { input, ticks }] of frames.entries()) {
        if (index % 16 === 0) second = JSON.parse(JSON.stringify(second));
        assert(inputOK(input));
        if (!ticks) run(second, input, 0);
        else for (let i = 0; i < ticks; i += 11) run(second, input, Math.min(ticks - i, 11));
      }
      assert.deepEqual(second, JSON.parse(JSON.stringify(game)), def.title);
    }
});
test('inspection needs proximity, both sides and enough playback, and the lock needs the right digits', () => {
  const s = start(missions[0], 20),
    press = (op, value = 0) => run(s, { op, value }, 0);
  assert.equal(press('inspect'), 'far');
  assert.throws(() => press('unlock'));
  run(s, { ...still, x: Math.cos(s.cam.yaw), z: Math.sin(s.cam.yaw) }, HZ);
  assert.equal(press('inspect'), 'inspect');
  assert.equal(press('replay'), 'turn');
  press('flip');
  press('replay');
  assert.equal(press('pick', s.answer), 'wait');
  press('scrub', 88);
  run(s, still, 2 * HZ);
  assert.equal(press('pick', s.answer), 'trace');
  assert.equal(press('inspect'), 'far');
  assert.throws(() => press('wheel'));
});
test('a target has two plausible decoys, can spot you or disappear, and never tolerates an early interception', () => {
  const def = missions[4];
  const s = start(def, 351),
    p = suspects(s),
    target = p[s.answer];
  assert.equal(p.filter((a) => a.coat === target.coat).length, 2);
  assert.equal(p.filter((a) => a.bag === target.bag).length, 2);
  assert.equal(p.filter((a) => a.bag === target.bag && a.coat === target.coat).length, 1);
  run(s, { op: 'pick', value: s.answer }, 0);
  assert.throws(() => run(s, { op: 'catch', value: 0 }, 0));
  const lost = structuredClone(s);
  for (let i = 0; i < 5 && lost.state === 'playing'; i++) run(lost, { ...still, hide: true }, 480);
  assert.equal(lost.state, 'lost');
  const sprint = {
    ...still,
    x: Math.cos(s.cam.yaw),
    z: Math.sin(s.cam.yaw),
    sprint: true,
    yaw: s.cam.yaw,
  };
  for (let i = 0; i < 5 && s.state === 'playing'; i++) run(s, sprint, 120);
  assert.equal(s.state, 'seen');
});
test('a wrong choice costs a try, a distant item cannot be claimed and a timed-out game is terminal', () => {
  const s = start(missions[4], 25);
  for (let i = 0; i < 3; i++)
    assert.equal(run(s, { op: 'pick', value: (s.answer + 1) % 3 }, 0), 'wrong');
  assert.equal(s.state, 'mistakes');
  assert.throws(() => run(s, still, 3));
  const a = start(missions[8], 23);
  assert.equal(run(a, { op: 'pick', value: a.items.length - 1 }, 0), 'far');
  while (a.state === 'playing') run(a, still, 600);
  assert.equal(a.state, 'time');
  assert.equal(a.tick, a.def.seconds * HZ);
  assert.throws(() => run(a, { op: 'pick', value: 1 }, 0));
});
test('memory trials change exactly one visible object on each beat, use independent clocks and finish with legal bots', () => {
  for (let seed = 1; seed < 9; seed++) {
    const def = race(seed),
      s = start(def),
      bot = start(def),
      seen = new Set();
    for (let i = 0; i < 6; i++) {
      const initial = scene(s).props.map((p) => p.kind);
      seen.add(s.cam.x + ',' + s.cam.z);
      assert.equal(run(s, { op: 'pick', value: 0 }, 0), 'wait');
      run(s, still, 3 * HZ);
      assert.equal(memoryTime(s), 0);
      const after = scene(s).props;
      const changed = after.flatMap((p, j) => (p.kind === initial[j] ? [] : [j]));
      assert.equal(changed.length, 1);
      run(s, { op: 'pick', value: changed[0] }, 0);
    }
    assert.equal(seen.size, 6);
    assert.equal(s.count, 6);
    assert.equal(s.state, 'won');
    assert.equal(bot.round, 0);
    while (bot.state === 'playing') computer(bot, 12, seed % 3);
    assert.equal(bot.round, 6);
    assert(compare(s, bot) > 0);
  }
});
test('only valid locations and challenge progress enter the city journal', async () => {
  const d = passport({
    stamps: ['view', 'view', 'not-a-place'],
    settings: { detail: 'huge', sensitivity: Infinity },
    best: { 1: { score: 2, tick: 12 }, 2: { tick: 0, score: 4 }, 99: { score: 9, tick: 3 } },
  });
  assert.deepEqual(d.stamps, ['view']);
  assert.deepEqual(Object.keys(d.best), ['1']);
  assert.equal(d.settings.sensitivity, 1);
  assert.equal(d.settings.detail, 'auto');
  const map = new Map();
  const store = nativeStore({
    getStorageSync: (k: string) => map.get(k),
    setStorageSync: (k: string, v: unknown) => map.set(k, v),
  });
  await store.write('album', {
    local: { balance: 77 },
    name: '江岸',
    best: { 1: { score: 30, tick: 78 } },
  });
  const current = await journal(store, false, () => {});
  assert.deepEqual(current.data.best, {});
  assert.equal(current.data.local.balance, 77);
  await current.write();
  assert.equal((await store.read('album')).value.best[1].score, 30);
});
test('concurrent journals and guest changes fail closed without overwriting newer records', async () => {
  const map = new Map();
  const store = nativeStore({
    getStorageSync: (k: string) => map.get(k),
    setStorageSync: (k: string, v: unknown) => map.set(k, v),
  });
  const notices: string[] = [];
  const open = () => journal(store, false, (s: string) => notices.push(s));
  const one = await open(),
    two = await open();
  one.data.name = '茶客';
  await one.write();
  two.data.name = '过客';
  await two.write();
  assert(two.temporary);
  assert.match(notices[0], /另一个窗口/);
  assert.equal((await open()).data.name, '茶客');
  const first = identityCache(store),
    other = identityCache(store);
  assert(await first.compareAndSet('guest', null, 'owner'));
  assert.equal(await other.compareAndSet('guest', null, 'late'), false);
  assert.equal(other.getItem('guest'), 'owner');
});
test('the planted foot stays still in world space through the stance phase', () => {
  const length = 1.39;
  for (const id of [211, 1004, 1013]) {
    const style = gait(id);
    for (let i = 0; i <= 60; i++) {
      const f = (i * style.support) / 60;
      const w = { id, yaw: 0, metres: length * f, x: length * f, z: 0 };
      const p = stride(w, 1, f, length, 1, 1, 1, style);
      assert(Math.abs(p.z + w.x - length * style.lead) < 0.00001);
      assert(p.lift < 1e-10);
    }
  }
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
  rooms.choice = { seq: 4 };
  await rooms.poll();
  assert(disconnected);
  assert.equal(home, 2);
  assert.equal(rooms.choice, null);
  assert(!rooms.active);
  assert.equal(club.seat, code);
});
