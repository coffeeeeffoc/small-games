import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openClub, identityCache } from '../src/cloud.mjs';
import { onlineRace, predictRival } from '../src/online-race.mjs';
import { newRun, advanceTicks } from '../src/flight.mjs';
import { checkpoint, VERSION } from '../src/protocol.mjs';
import { GAME } from '../src/invites.mjs';
import { freshWallet } from '../src/progression.mjs';

const denied = (code) => Object.assign(Error(), { code });
const flush = () => new Promise((resolve) => setImmediate(resolve));
function memory() {
  const saved = new Map();
  return {
    read: async (k) => structuredClone(saved.get(k)),
    async write(k, value, version) {
      const prior = saved.get(k)?.version ?? null;
      if (version !== prior) throw Error('Stale write');
      const data = { version: (version ?? 0) + 1, value: structuredClone(value) };
      saved.set(k, data);
      return data;
    },
  };
}
function setup() {
  const storage = memory();
  let playerId = 'a',
    at = 3000;
  const notices = [],
    wallet = freshWallet(),
    calls = [];
  const room = {
    code: 'ABCDEF123456',
    version: VERSION,
    game: GAME,
    seq: 0,
    startedAt: 0,
    status: 'playing',
    players: [{ id: 'a' }, { id: 'b' }],
    you: 0,
    state: {
      mode: 'snowline',
      seed: 90,
      lanes: [0, 1].map(() => checkpoint(newRun('snowline', 90))),
    },
  };
  const state = () => structuredClone({ ...room, serverNow: at });
  const services = {
    savedOwner: () => ({ playerId }),
    session: async () => ({ playerId }),
    authority: 'offline-fixture',
    async club(action, cmd) {
      if (action === 'lobby')
        return { me: { id: playerId }, inbox: [], incoming: [], announcements: [] };
      assert.equal(action, 'wallet');
      if (cmd) calls.push(cmd);
      return { serverNow: Date.now(), wallet: structuredClone(wallet), message: '成功' };
    },
    startRun: async () => ({ id: 'run', seed: 20 }),
    getRun: async () => ({ status: 'active' }),
    appendFrames: async (f) => calls.push(f),
    finishRun: async () => ({ gain: { coins: 6 } }),
    match: async () => state(),
    getRoom: async () => state(),
    metadata: async () => ({ versions: { multiplayer: VERSION } }),
  };
  const time = () => at;
  const open = () =>
    openClub({ storage, time, services, change() {}, notice: (x) => notices.push(x) });
  return {
    open,
    storage,
    services,
    calls,
    wallet,
    notices,
    room,
    time,
    clock: (ms) => (at += ms),
    player: (id) => (playerId = id),
  };
}
test('two identity mirrors cannot replace the other tab’s renewed session', async () => {
  const storage = memory();
  const a = identityCache(storage),
    b = identityCache(storage);
  for (const c of [a, b]) assert.equal(c.getItem('identity'), null);
  const writes = await Promise.all(
    [a, b].map((c, i) => c.compareAndSet('identity', null, 'session-' + i)),
  );
  assert.equal(writes.filter(Boolean).length, 1);
  await b.refresh();
  assert.equal(b.getItem('identity'), a.getItem('identity'));
  assert.equal(await b.compareAndSet('identity', null, 'forgotten'), false);
});
test('a lost purchase receipt belongs to the original player only, with one idempotency key', async () => {
  const h = setup(),
    n = await h.open(),
    club = h.services.club;
  h.services.club = async (...args) => {
    const res = await club(...args);
    if (args[1]) throw denied('SERVICE_UNAVAILABLE');
    return res;
  };
  await assert.rejects(n.order('purchase', 'bracer'), { code: 'SERVICE_UNAVAILABLE' });
  assert.equal(n.pending, true);
  await n.close();
  h.services.club = club;
  h.player('other');
  const other = await h.open();
  assert.equal(other.pending, false);
  assert.equal(h.calls.length, 1);
  h.player('a');
  await assert.rejects(other.messages(), { code: 'IDENTITY_CHANGED' });
  await other.close();
  const resumed = await h.open();
  assert.equal(h.calls.length, 2);
  assert.deepEqual(h.calls[1], h.calls[0]);
  assert.equal(resumed.pending, false);
});
test('late failure of settlement reopens exactly its receipt and terminal cancellation unblocks the next run', async () => {
  const h = setup(),
    n = await h.open();
  const ticket = await n.start('snowline', true);
  ticket.input({ jump: true }, 3);
  ticket.input({ steer: 0.2 }, 4);
  h.services.finishRun = async () => {
    throw denied('SERVICE_UNAVAILABLE');
  };
  await assert.rejects(n.settle(ticket), { code: 'SERVICE_UNAVAILABLE' });
  assert.ok(n.pending);
  assert.equal(h.calls[0].frames[0].input.jump, true);
  await n.close();
  h.services.getRun = async () => ({ status: 'finished', settlement: { gain: { coins: 9 } } });
  const other = await h.open();
  assert.equal(other.pending, false);
  assert.equal(h.calls.length, 1);
  const next = await other.start('snowline', false);
  h.services.getRun = async () => ({ status: 'finished' });
  await assert.rejects(other.settle(next), (e) => e.retired && e.code === 'RUN_FINISHED');
  assert.equal(other.pending, false);
  h.services.getRun = async () => {
    throw denied('GAME_CANCELLED');
  };
  await assert.rejects(
    other.settle(await other.start('snowline', true)),
    (e) => e.retired && e.code === 'GAME_CANCELLED',
  );
  assert.equal(other.pending, false);
  assert.ok(await other.start('snowline', true));
});
test('a second tab reading mail does not displace a pending run or stale its settlement', async () => {
  const h = setup(),
    a = await h.open(),
    b = await h.open();
  const t = await a.start('snowline', true);
  t.input({ jump: true }, 5);
  const letter = { id: 8, playerId: 'friend' };
  b.mark(letter);
  b.remember(16);
  await flush();
  const finish = h.services.finishRun;
  h.services.finishRun = async () => {
    throw denied('SERVICE_UNAVAILABLE');
  };
  await assert.rejects(a.settle(t), { code: 'SERVICE_UNAVAILABLE' });
  b.mark({ ...letter, id: 9 });
  await Promise.all([a.close(), b.close()]);
  h.services.finishRun = finish;
  const c = await h.open();
  assert.equal(c.pending, false);
  assert.equal(c.unseen(letter), false);
  assert.equal(c.unseen({ ...letter, id: 9 }), false);
  assert.equal(c.seen, 16);
  assert.deepEqual(
    h.calls.map((f) => f.runId),
    ['run', 'run'],
  );
  assert.deepEqual(h.calls[1], h.calls[0]);
  await c.close();
});
test('storage exhaustion never loses online results or misreports a confirmed purchase', async () => {
  const h = setup(),
    n = await h.open(),
    write = h.storage.write;
  const t = await n.start('dream', false);
  t.input({ jump: true }, 9);
  h.storage.write = async () => {
    throw Error('quota');
  };
  assert.equal((await n.settle(t)).gain.coins, 6);
  assert.equal(h.calls.length, 1);
  assert.equal(n.pending, false);
  assert(h.notices.some((s) => s.includes('窗口')));
  await assert.rejects(n.order('purchase', 'bracer'), /可用空间/);
  assert.equal(h.calls.length, 1);
  h.storage.write = (...args) => {
    h.storage.write = async () => {
      throw Error('quota');
    };
    return write(...args);
  };
  assert.equal(await n.order('purchase', 'bracer'), '成功');
  assert.equal(n.pending, false);
  assert.equal(h.calls.length, 2);
  await n.close();
});
test('lost connection stows a seat, an expired room or a new rules version can no longer launch', async () => {
  const h = setup(),
    n = await h.open(),
    get = h.services.getRoom;
  await n.match('snowline');
  h.services.getRoom = h.services.roomAction = async () => {
    throw denied('SERVICE_UNAVAILABLE');
  };
  const d = onlineRace(n, h.time);
  h.clock(10);
  d.tick({}, 0.01);
  await flush();
  h.clock(14000);
  d.tick({}, 0.01);
  assert.equal(n.driver, null);
  assert.equal(d.run.race.interrupted, true);
  assert.equal(n.returning, true);
  await assert.rejects(n.start('snowline', false), /房间/);
  h.services.getRoom = get;
  await n.refreshRoom();
  assert.equal(n.seat.code, h.room.code);
  h.room.version = 'new-rules';
  await assert.rejects(n.refreshRoom(), { code: 'RULE_VERSION_CHANGED' });
  assert.equal(n.seat, null);
  assert.equal(n.returning, false);
  h.services.metadata = async () => ({ versions: { multiplayer: 'new-rules' } });
  await assert.rejects(n.create({ mode: 'snowline' }), { code: 'RULE_VERSION_CHANGED' });
});
test('recovery of a lost match never submits a second pairing request, including on reload', async () => {
  const h = setup(),
    n = await h.open();
  const match = h.services.match,
    requests = [];
  let lost = true;
  h.services.match = async (options) => {
    requests.push(options);
    if (lost) throw denied('SERVICE_UNAVAILABLE');
    assert.equal(options.recover, true);
    return match(options);
  };
  await assert.rejects(n.match('snowline'), /恢复房间/);
  assert.equal(n.returning, true);
  await assert.rejects(n.start('dream', false), /房间/);
  await n.close();
  lost = false;
  const reopened = await h.open();
  assert.equal(reopened.seat.code, h.room.code);
  assert.deepEqual(requests, [
    { mode: 'snowline' },
    { mode: 'snowline', recover: true },
    { mode: 'snowline', recover: true },
  ]);
  await reopened.close();
  const h2 = setup(),
    n2 = await h2.open();
  h2.services.match = async (options) => {
    throw denied(options.recover ? 'ROOM_NOT_FOUND' : 'SERVICE_UNAVAILABLE');
  };
  await assert.rejects(n2.match('snowline'), { code: 'SERVICE_UNAVAILABLE' });
  assert.equal(n2.returning, false);
  assert.ok(await n2.start('dream', false));
});
test('a dropped action reply never duplicates an impulse; a simultaneous finish is read via GET', async () => {
  const h = setup(),
    n = await h.open();
  await n.match('snowline');
  const mine = newRun('snowline', 90);
  let count = 0;
  h.services.roomAction = async ({ body }) => {
    count++;
    if (count === 1) {
      assert.equal(body.action.start, 0);
      for (const { input, ticks } of body.action.frames) advanceTicks(mine, input, ticks);
      h.room.seq++;
      h.room.state.lanes[0] = checkpoint(mine);
      throw denied('SERVICE_UNAVAILABLE');
    }
    assert.equal(body.action.start, mine.tick);
    assert.equal(body.seq, 2);
    assert.ok(!body.action.frames.some((f) => f.input.jump));
    h.room.status = 'finished';
    h.room.results = [{ rated: true }, { rated: true }];
    throw denied('MATCH_CLOSED');
  };
  const d = onlineRace(n, h.time);
  for (const ms of [70, 300, 200, 300]) {
    h.clock(ms);
    d.tick({ jump: ms === 70 }, ms / 1000);
    await flush();
  }
  assert.equal(count, 2);
  assert.equal(mine.jumps, 1);
  assert.equal(d.run.race.done, true);
  assert.equal(d.run.race.rating.rated, true);
  assert.equal(n.driver, null);
});
test('a slow startup never changes the active journal and an abandoned run is cancelled once', async () => {
  const { timely } = await import('../src/expedition.mjs');
  let complete;
  const slow = new Promise((r) => {
      complete = r;
    }),
    abandoned = [];
  const ticket = await timely(slow, 10, (item) => abandoned.push(item.id));
  assert.equal(ticket, null);
  complete({ id: 'late' });
  await flush();
  assert.deepEqual(abandoned, ['late']);
  const live = await timely(Promise.resolve({ id: 'current' }), 10, (item) =>
    abandoned.push(item.id),
  );
  assert.equal(live.id, 'current');
  assert.deepEqual(abandoned, ['late']);
});

test('racing side by side has no artificial trailing distance and prediction expires on a lost reply', () => {
  const courier = newRun('snowline', 90);
  courier.speed = 30;
  const projected = { ...courier };
  for (let i = 0; i < 12; i++) {
    const original = checkpoint(courier);
    for (let frame = 1; frame <= 10; frame++) {
      const target = i * 20 + frame * 2;
      predictRival(projected, courier, target, 1 / 60);
      assert.ok(
        Math.abs(projected.d - courier.d - ((target - courier.tick) * courier.speed) / 120) < 0.01,
      );
    }
    assert.deepEqual(checkpoint(courier), original);
    advanceTicks(courier, {}, 20);
  }
  for (let t = 242; t <= 600; t += 2) predictRival(projected, courier, t, 1 / 60);
  assert.ok(projected.d <= courier.d + courier.speed * 0.42 + 0.01);
  advanceTicks(courier, {}, 400);
  assert.equal(courier.status, 'failed');
  predictRival(projected, courier, 640, 1 / 60);
  assert.deepEqual(projected, courier);
});

test('a spectator of the start hears three notes and a launch once, never while reconnecting mid-course', async () => {
  const h = setup(),
    n = await h.open();
  h.room.startedAt = 3000;
  await n.match('snowline');
  const driver = onlineRace(n, h.time);
  const values = [];
  for (let i = 0; i < 190; i++) {
    driver.tick({}, 1 / 60);
    for (const e of driver.run.events) if (e.type === 'count') values.push(e.value);
    h.clock(1000 / 60);
  }
  assert.deepEqual(values, [3, 2, 1, 0]);
  driver.stop();
  await n.refreshRoom();
  const rejoined = onlineRace(n, h.time);
  rejoined.tick({}, 1 / 60);
  assert(!rejoined.run.events.some((e) => e.type === 'count'));
  rejoined.stop();
  await n.close();
});
