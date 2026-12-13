import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createFriendsClient, invitationURL, listenForInvitations } from '../src/friends.mjs';
const code = 'ABCDEF123456';
const snapshot = () => ({
  code,
  game: 'carrom-club',
  version: 1,
  you: 3,
  seq: 0,
  round: 1,
  revision: 8,
  status: 'playing',
  players: [],
  state: { shots: 0, turnNumber: 1 },
});
const memory = () => {
  const values = new Map();
  return {
    getItem: (key) => values.get(key),
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
};
const options = (request, extra = {}) => ({
  client: { request },
  setTimer: () => 0,
  clearTimer: () => {},
  ...extra,
});
test('lost multiplayer shot responses retain the exact payload through reload and clear only after authoritative acknowledgement', async () => {
  const room = snapshot(),
    attempts = [],
    storage = memory();
  let accepted = 0;
  const request = async (path, init) => {
    if (path.endsWith('/shoot')) {
      const input = JSON.parse(init.body);
      attempts.push(input);
      if (input.seq > room.seq) {
        accepted++;
        room.seq = input.seq;
        room.state.shots++;
      }
      if (attempts.length === 1) {
        const error = new Error('response lost');
        error.code = 'SERVICE_UNAVAILABLE';
        throw error;
      }
    }
    return structuredClone(room);
  };
  const first = createFriendsClient(options(request, { storage }));
  await first.join(code);
  await assert.rejects(first.shoot({ position: 400, dx: 1, dy: 0, power: 0.4 }), /response lost/);
  assert.equal(first.pending, true);
  await first.retry();
  assert.deepEqual(attempts[0], attempts[1]);
  assert.equal(accepted, 1);
  assert.equal(first.pending, false);
  first.destroy();
  const restored = createFriendsClient(options(request, { storage }));
  assert.equal(restored.recoverable, true);
  await restored.resume();
  assert.equal(restored.room.you, 3);
  assert.equal(restored.room.state.shots, 1);
  restored.destroy();
});
test('settings and start use observed revision; completed rooms continue polling for host rematch', async () => {
  const room = { ...snapshot(), status: 'waiting' },
    calls = [],
    timers = [];
  const friends = createFriendsClient(
    options(
      async (path, init) => {
        calls.push([path, init?.body ? JSON.parse(init.body) : undefined]);
        if (path.endsWith('/start')) room.status = 'finished';
        return structuredClone(room);
      },
      {
        setTimer: (fn) => {
          timers.push(fn);
          return 1;
        },
      },
    ),
  );
  await friends.create({ mode: 'colors', board: 'random' });
  await friends.settings({ mode: 'colors', board: 'ordinary' });
  await friends.ready(true);
  await friends.start();
  assert.deepEqual(calls.slice(1), [
    [
      `/carrom/rooms/${code}/settings`,
      { revision: 8, settings: { mode: 'colors', board: 'ordinary' } },
    ],
    [`/carrom/rooms/${code}/ready`, { ready: true, revision: 8 }],
    [`/carrom/rooms/${code}/start`, { revision: 8 }],
  ]);
  assert.equal(timers.length, 4);
  assert.equal(
    invitationURL(code, 'https://example.com/carrom/?dev=1&token=secret#play'),
    'https://example.com/carrom/?pk=ABCDEF123456',
  );
  friends.destroy();
});

test('an unacknowledged shot survives page reload and is retried with the original round and sequence', async () => {
  const room = snapshot(),
    storage = memory(),
    attempts = [];
  let unavailable = true;
  const request = async (path, init) => {
    if (path.endsWith('/shoot')) {
      const payload = JSON.parse(init.body);
      attempts.push(payload);
      if (unavailable) {
        const error = new Error('offline');
        error.code = 'SERVICE_UNAVAILABLE';
        throw error;
      }
      room.seq = payload.seq;
      room.state.shots++;
    }
    return structuredClone(room);
  };
  const initial = createFriendsClient(options(request, { storage }));
  await initial.join(code);
  await assert.rejects(initial.shoot({ position: 510, dx: 0.2, dy: -1, power: 0.75 }), /offline/);
  initial.destroy();
  const resumed = createFriendsClient(options(request, { storage }));
  await resumed.resume();
  assert.equal(resumed.pending, true);
  unavailable = false;
  await resumed.retry();
  assert.deepEqual(attempts[0], attempts[1]);
  assert.equal(resumed.pending, false);
  assert.equal(resumed.room.state.shots, 1);
  resumed.destroy();
});

test('recovery discards a shot from an earlier round instead of replaying it into a new match', async () => {
  const room = snapshot(),
    storage = memory();
  let requests = 0;
  const request = async (path) => {
    if (path.endsWith('/shoot')) {
      requests++;
      const error = new Error('offline');
      error.code = 'SERVICE_UNAVAILABLE';
      throw error;
    }
    return structuredClone(room);
  };
  const first = createFriendsClient(options(request, { storage }));
  await first.join(code);
  await assert.rejects(first.shoot({ position: 500, dx: 0, dy: -1, power: 0.4 }), /offline/);
  assert.equal(first.pending, true);
  first.destroy();
  room.round++;
  const restored = createFriendsClient(options(request, { storage }));
  await restored.resume();
  assert.equal(restored.pending, false);
  await restored.retry();
  assert.equal(requests, 1);
  assert.equal(restored.room.state.shots, 0);
  restored.destroy();
});

test('a timeout clears an unaccepted pending gesture before the player receives another turn', async () => {
  const room = snapshot(),
    storage = memory();
  let shots = 0;
  const request = async (path) => {
    if (path.endsWith('/shoot')) {
      shots++;
      const error = new Error('offline');
      error.code = 'SERVICE_UNAVAILABLE';
      throw error;
    }
    return structuredClone(room);
  };
  const friends = createFriendsClient(options(request, { storage }));
  await friends.join(code);
  await assert.rejects(friends.shoot({ position: 500, dx: 1, dy: 0, power: 0.3 }), /offline/);
  assert.equal(friends.pending, true);
  room.state.turnNumber += 2;
  await friends.refresh();
  assert.equal(friends.pending, false);
  await friends.retry();
  assert.equal(shots, 1);
  friends.destroy();
});

test('every room call advertises current rules, including resume, refresh, retry and actions', async () => {
  const paths = [],
    storage = memory(),
    room = snapshot();
  const api = async (path) => {
    paths.push(path);
    return structuredClone(room);
  };
  const first = createFriendsClient(options(api, { storage, rulesRevision: 2 }));
  await first.create({ mode: 'count' });
  await first.refresh();
  await first.ready();
  await first.shoot({ position: 500, dx: 0, dy: -1, power: 0.5 });
  await first.retry();
  first.destroy();
  const second = createFriendsClient(options(api, { storage, rulesRevision: 2 }));
  await second.resume();
  await second.join(code);
  await second.start();
  await second.settings({ mode: 'count' });
  await second.leave();
  assert(paths.every((p) => p.endsWith('?rules=2') && p.indexOf('?') === p.lastIndexOf('?')));
  assert(paths.includes(`/carrom/rooms/${code}?rules=2`));
  second.destroy();
});

test('room passwords travel only in the request body and random joins send no room hints', async () => {
  const requests = [], storage = memory();
  const api = async (path, { body }) => {
    requests.push([path, JSON.parse(body)]);
    return snapshot();
  };
  const friends = createFriendsClient(options(api, { storage, rulesRevision: 2 }));
  await friends.join(code, 'secret42');
  assert.deepEqual(requests[0], ['/carrom/rooms/join?rules=2', {code, password:'secret42'}]);
  assert.ok(!storage.getItem('carrom-friend-room-v2').includes('secret42'));
  assert.equal(friends.shareUrl('https://example.org/'), 'https://example.org/?pk=' + code);
  await assert.rejects(friends.match(), /退出当前房间/);
  await friends.leave();
  await friends.match();
  assert.deepEqual(requests.at(-1), ['/carrom/rooms/join?rules=2', {random:true}]);
  friends.destroy();
});

test('native invites take priority at launch, accept new links on show and detach on destroy', () => {
  const next = '000000000002';
  const opened = [];
  let callback;
  const wx = {
    getLaunchOptionsSync: () => ({ query: { pk: next } }),
    getEnterOptionsSync: () => ({ query: { pk: code } }),
    onShow: (listen) => { callback = listen; },
    offShow: (listen) => { assert.equal(listen, callback); callback = undefined; },
  };
  const host = { wx, location: { href: invitationURL(next, 'https://example.test/carrom') } };
  const stop = listenForInvitations(host, (value) => opened.push(value));
  callback({ query: { pk: code } });
  callback({ query: { pk: next } });
  callback({ query: {} });
  callback({ query: { pk: next } });
  assert.deepEqual(opened, [code, next, next]);
  stop();
  assert.equal(callback, undefined);
  listenForInvitations({ location: host.location }, (value) => opened.push(value))();
  assert.equal(opened.at(-1), next);
});
