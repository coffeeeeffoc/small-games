import assert from 'node:assert/strict';
import { test } from 'node:test';
import { OrbitMatch } from '../assets/scripts/core/match.js';
import {
  ARENA_VERSION,
  advanceArena,
  arenaStart,
  applyBatch,
  solution,
} from '../assets/scripts/core/arena.js';

const events = {
  change() {},
  notify() {},
  error(e) {
    throw e;
  },
};
function instance(mode = 'race') {
  return {
    code: 'AB3456789012',
    version: ARENA_VERSION,
    seq: 0,
    mode,
    status: 'playing',
    players: [{}, {}],
    you: 0,
    state: advanceArena(arenaStart(98, mode), 3000),
  };
}
test('bots play ordinary moves at three different speeds', () => {
  for (let seed = 0; seed < 100; seed++) {
    const times = [];
    for (let difficulty = 0; difficulty < 3; difficulty++) {
      const m = new OrbitMatch(null, events);
      m.localGame('bot', seed, null, difficulty);
      while (m.live && m.clock < 94000) m.tick(100);
      assert.equal(m.other.stars, 5);
      assert.equal(m.result, '惜败');
      times.push(m.clock);
    }
    assert.ok(times[0] > times[1] && times[1] > times[2], 'difficulty for seed ' + seed);
  }
});

test('same seed, separate clocks and private handover for two people', () => {
  const m = new OrbitMatch(null, events);
  m.localGame('pass', 188);
  m.tick(4400);
  const initial = m.game.board;
  for (let k = 0; k < 5; k++) {
    for (const cmd of solution(m.state)) assert.equal(m.input(cmd), true);
    if (k < 4) m.tick(800);
  }
  assert.ok(m.pass);
  m.tick(6000);
  m.handOver();
  assert.equal(m.state.ms, 0);
  assert.deepEqual(m.game.board, initial);
  m.tick(3300);
  for (let k = 0; k < 5; k++) {
    for (const cmd of solution(m.state)) assert.ok(m.input(cmd));
    if (k < 4) m.tick(600);
  }
  assert.equal(m.result, '胜利');
  assert.equal(m.other.stars, 5);
});
for (const applied of [true, false])
  test('ambiguous POST recovery, committed=' + applied, async () => {
    const server = instance();
    const writes = [];
    const m = new OrbitMatch(
      {
        async getRoom() {
          return structuredClone(server);
        },
        async roomAction({ body }) {
          writes.push(body);
          assert.equal(body.seq, server.seq + 1);
          if (applied || writes.length > 1) {
            server.state = applyBatch(server.state, body.action, server.state.ms, 0);
            server.seq++;
          }
          if (writes.length === 1) throw Error('simulated disconnect');
          return structuredClone(server);
        },
      },
      events,
    );
    m.accept(structuredClone(server));
    for (const cmd of solution(m.state)) assert.ok(m.input(cmd));
    assert.equal(m.lane.stars, 1);
    assert.equal(server.state.lanes[0].stars, 0);
    m.tick(130);
    await m.pending;
    assert.ok(m.lost);
    assert.ok(!m.input({ action: 'drop' }));
    m.tick(701);
    await m.pending;
    m.tick(130);
    await m.pending;
    assert.equal(server.seq, 1);
    assert.equal(writes.length, applied ? 1 : 2);
    if (!applied) assert.deepEqual(writes[0], writes[1]);
    assert.equal(m.lane.turn, 1);
    assert.equal(m.lane.stars, 1);
    assert.equal(m.queue.length, 0);
  });

test('in-flight poll discards confirmation for a pose my partner has changed', async () => {
  let reply;
  const room = instance('pair');
  room.you = 1;
  room.state = advanceArena(arenaStart(69, 'pair'), 3000);
  const m = new OrbitMatch(
    {
      getRoom: () =>
        new Promise((resolve) => {
          reply = resolve;
        }),
    },
    events,
  );
  m.accept(structuredClone(room));
  m.tick(300);
  const pending = m.pending;
  assert.ok(m.input({ action: 'drop' }));
  assert.equal(m.queue[0].cmd.revision, 0);
  const moved = solution(room.state)[0];
  room.state = applyBatch(
    room.state,
    { turn: 0, inputs: [moved, { action: 'drop', revision: 1, ready: true }] },
    3300,
    0,
  );
  reply(room);
  await pending;
  assert.equal(m.queue.length, 0);
  assert.equal(m.lane.turn, 0);
  assert.equal(m.lane.ready[1], -1);
  assert.equal(m.lane.ready[0], 3300);
  assert.ok(m.input({ action: 'drop' }));
  assert.equal(m.queue[0].cmd.revision, 1);
  assert.equal(m.lane.turn, 1);
});
for (const code of ['INVITATION_NOT_FOUND', 'GAME_CANCELLED', 'RULE_VERSION_CHANGED']) {
  test('unrecoverable room stops polling: ' + code, async () => {
    const seen = [];
    const m = new OrbitMatch(
      {
        async getRoom() {
          throw Object.assign(Error(code), { code });
        },
      },
      {
        change: (status) => seen.push(status),
        error: (e) => seen.push(e.code),
      },
    );
    m.accept(instance());
    m.tick(300);
    await m.pending;
    assert.equal(m.room, null);
    assert.equal(m.lost, false);
    m.tick(5000);
    assert.deepEqual(seen, ['playing', 'closed', code]);
  });
}
for (const lost of [true, false])
  test('leave during outage returns locally and ignores late replies, lost=' + lost, async () => {
    const seen = [];
    let reply;
    const m = new OrbitMatch(
      {
        getRoom: () =>
          new Promise((resolve) => {
            reply = resolve;
          }),
        async roomAction() {
          throw Error('offline');
        },
      },
      {
        change: (status) => seen.push(status),
        notify: () => seen.push('notice'),
      },
    );
    m.accept(instance());
    if (lost) m.tick(300);
    const pending = m.pending;
    m.lost = lost;
    await m.operation('leave');
    assert.equal(m.room, null);
    assert.equal(m.busy, false);
    if (lost) {
      reply(instance());
      await pending;
      assert.equal(m.room, null);
    }
    assert.deepEqual(seen, ['playing', 'detached', 'notice']);
  });
test('a long stale poll freezes extrapolation, late reply cannot replace another room', async () => {
  let reply;
  const room = instance('pair');
  const m = new OrbitMatch(
    {
      getRoom: () =>
        new Promise((r) => {
          reply = r;
        }),
    },
    events,
  );
  m.accept(room);
  m.tick(280);
  const pending = m.pending;
  m.tick(4800);
  assert.ok(m.lost);
  assert.ok(m.state.ms <= 3750);
  m.localGame('bot', 2345);
  reply(room);
  await pending;
  assert.equal(m.state.seed, 2345);
  assert.equal(m.local, 'bot');
});

test('practice partner alternates legal move and rotation input and waits for my confirmation', () => {
  for (let seed = 1; seed <= 96; seed++) {
    const m = new OrbitMatch(null, events);
    m.localGame('bot', seed, null, seed % 3, 'pair');
    m.tick(2800);
    for (let k = 0; k < 5; k++) {
      const plan = solution(m.state);
      if (m.role === 'rotate') {
        for (const cmd of plan.filter((c) => c.action === 'rotate')) assert.ok(m.input(cmd));
      }
      for (let t = 0; t < 50; t++) m.tick(100);
      if (m.role === 'move') {
        for (const cmd of plan.filter((c) => c.action === 'move')) assert.ok(m.input(cmd));
      }
      assert.equal(m.lane.turn, k, 'cannot drop for me');
      assert.ok(m.input({ action: 'drop' }));
      for (let t = 0; t < 11; t++) m.tick(100);
      assert.equal(m.lane.stars, k + 1, 'seed ' + seed + ' gate ' + k);
    }
    assert.equal(m.lane.harmony, 5);
    assert.equal(m.result, '胜利');
  }
});
test('relay bots drive only the seats they own and hand off on every attempt', () => {
  for (let seed = 1; seed <= 32; seed++) {
    const m = new OrbitMatch(null, events);
    m.localGame('bot', seed, null, 1, 'relay');
    m.tick(2900);
    assert.equal(m.role, 'pilot');
    assert.ok(m.input({ action: 'drop' }));
    assert.equal(m.role, 'wait');
    assert.equal(m.input({ action: 'drop' }), false);
    const before = m.state.inputs[0];
    while (m.role === 'wait' && m.live) m.tick(100);
    assert.equal(m.state.inputs[0], before);
    assert.equal(m.lane.stars, 1);
    assert.equal(m.role, 'pilot');
    while (m.live) m.tick(100);
    assert.ok(m.state.inputs.every((n) => n > 0));
    assert.equal(m.other.stars, 5);
  }
});
