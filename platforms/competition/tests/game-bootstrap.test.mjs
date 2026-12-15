import test from 'node:test';
import assert from 'node:assert/strict';
import { connectGameServices } from '../game-bootstrap.js';

test('Tetracube waits for the vault and binds club commands to the active player and room', async (t) => {
  const keys = [
    'window',
    '__COMPETITION_CONFIG__',
    '__tetracubeVault',
    '__tetracubeVaultReady',
    'SmallGamesServices',
  ];
  const saved = keys.map((k) => Object.getOwnPropertyDescriptor(globalThis, k));
  t.after(() => {
    keys.forEach((k, i) => {
      if (saved[i]) Object.defineProperty(globalThis, k, saved[i]);
      else delete globalThis[k];
    });
  });
  const game = 'tetracube',
    apiUrl = 'https://test.example/v1';
  const calls = [],
    values = new Map();
  let resume;
  globalThis.window = globalThis;
  globalThis.__COMPETITION_CONFIG__ = { game, apiUrl, platform: 'h5', competitionEnabled: true };
  globalThis.__tetracubeVaultReady = new Promise((resolve) => {
    resume = resolve;
  });
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push([url.slice(apiUrl.length), init.method, init.body && JSON.parse(init.body)]);
    return {
      status: 200,
      json: async () =>
        url.endsWith('/sessions/guest')
          ? {
              game,
              playerId: 'orbit',
              identityKind: 'guest',
              token: 'a'.repeat(64),
              sessionId: '00000000-0000-4000-8000-000000000004',
              refreshToken: 'b'.repeat(64),
              expiresAt: Date.now() + 900000,
              refreshExpiresAt: Date.now() + 86400000,
            }
          : { game, capabilities: { identity: true }, boards: [] },
    };
  });
  await import('../game-bootstrap.js?orbit');
  assert.equal(globalThis.SmallGamesServices, undefined);
  assert.deepEqual(calls, []);
  globalThis.__tetracubeVault = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  resume();
  await globalThis.__tetracubeVaultReady;
  const { ready, services } = globalThis.SmallGamesServices;
  assert.equal((await ready).game, game);
  assert.ok(values.size > 0);
  const { playerId } = await services.session();
  assert.equal(playerId, 'orbit');
  calls.length = 0;
  for (const owner of [undefined, 'other'])
    await assert.rejects(services.club('wallet', { action: 'sign' }, owner), {
      code: 'IDENTITY_CHANGED',
    });
  await assert.rejects(services.club('emotes', { code: 'bad' }, playerId), {
    code: 'INVALID_ROOM',
  });
  await assert.rejects(services.club('unknown', {}, playerId), { code: 'INVALID_OPERATION' });
  assert.deepEqual(calls, []);
  const code = '123456ABCD78',
    message = { emote: 'hello', round: 1 };
  await services.club('lobby', undefined, playerId);
  await services.club('wallet', { action: 'sign' }, playerId);
  await services.club('rankings', { board: 'level-time', level: 'a b&c' }, playerId);
  await services.club('emotes', { code }, playerId);
  await services.club('emotes', { code, message }, playerId);
  const path = '/games/tetracube/club';
  assert.deepEqual(calls, [
    [path, 'GET', undefined],
    [path + '/wallet', 'POST', { action: 'sign' }],
    [path + '/rankings?board=level-time&level=a%20b%26c', 'GET', undefined],
    [path + '/rooms/' + code + '/emotes', 'GET', undefined],
    [path + '/rooms/' + code + '/emotes', 'POST', message],
  ]);
  assert.equal((await connectGameServices().ready).game, game);
  assert.equal(calls.filter(([url]) => url.endsWith('/sessions/guest')).length, 0);
});

test('normal startup creates game-scoped anonymous identity, reads metadata and never submits scores', async (t) => {
  const previous = globalThis.__COMPETITION_CONFIG__,
    previousStorage = globalThis.__nightStorage;
  const values = new Map();
  globalThis.__nightStorage = {
    get length() {
      return values.size;
    },
    key: (index) => [...values.keys()][index],
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  t.after(() => {
    globalThis.__COMPETITION_CONFIG__ = previous;
    globalThis.__nightStorage = previousStorage;
  });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push([url, init.body && JSON.parse(init.body)]);
    const game = globalThis.__COMPETITION_CONFIG__.game;
    return {
      status: 200,
      json: async () =>
        url.endsWith('/sessions/guest')
          ? {
              game,
              playerId: game,
              identityKind: 'guest',
              token: 'a'.repeat(64),
              sessionId: '00000000-0000-4000-8000-000000000001',
              refreshToken: 'b'.repeat(64),
              expiresAt: Date.now() + 900000,
              refreshExpiresAt: Date.now() + 86400000,
            }
          : { game, capabilities: { identity: true, leaderboards: false }, boards: [] },
    };
  });
  const respond = globalThis.fetch;
  for (const game of [
    'carding-car',
    'vibeJam-myself-history-guess',
    'wulong-city',
    'night-overwatch',
    'letters-words2',
  ]) {
    globalThis.__COMPETITION_CONFIG__ = {
      game,
      platform: 'h5',
      apiUrl: 'https://api.example.test/v1',
      competitionEnabled: true,
    };
    const bridge = connectGameServices();
    assert.equal(bridge.status, 'connecting');
    assert.equal((await bridge.ready).game, game);
    assert.equal(bridge.status, 'ready');
    assert.deepEqual(calls.at(-2)[1], { game });
    if (game === 'night-overwatch') {
      const results = [];
      const removeThrowing = bridge.subscribeRequests(() => {
        throw Error('observer');
      });
      const unsubscribe = bridge.subscribeRequests((result) => results.push(result));
      await bridge.refresh();
      assert.deepEqual(results, [], 'metadata checks never notify or recurse');
      await bridge.services.listRooms();
      assert.deepEqual(results, [
        { path: '/games/night-overwatch/rooms', method: 'GET', playerId: game },
      ]);
      t.mock.method(globalThis, 'fetch', async () => ({
        status: 409,
        json: async () => ({ error: 'BUILD_DISABLED' }),
      }));
      await assert.rejects(bridge.services.match(), { code: 'BUILD_DISABLED' });
      assert.equal(results.at(-1).error, 'BUILD_DISABLED');
      assert.equal(results.at(-1).method, 'POST');
      const recorder = bridge.createRecorder('v8', {
        durable: { storage: globalThis.__nightStorage },
      });
      await recorder.start({ mode: 'campaign', levelId: 'first' });
      assert(
        results.some(
          (result) =>
            result.path === '/games/night-overwatch/runs' && result.error === 'BUILD_DISABLED',
        ),
        JSON.stringify({
          results,
          status: recorder.status,
          diagnostic: recorder.storageDiagnostic,
        }),
      );
      const count = results.length;
      unsubscribe();
      removeThrowing();
      await assert.rejects(bridge.services.listRooms());
      assert.equal(results.length, count);
      t.mock.method(globalThis, 'fetch', respond);
    }
  }
  assert(calls.every(([url]) => url.includes('/sessions/guest') || url.includes('/games/')));
  t.mock.method(globalThis, 'fetch', async () => {
    throw Error('offline');
  });
  const offline = connectGameServices();
  assert.equal(await offline.ready, undefined);
  assert.equal(offline.status, 'offline');
  t.mock.method(globalThis, 'fetch', async () => ({
    status: 200,
    json: async () => ({ game: 'letters-words2', capabilities: { identity: true }, boards: [] }),
  }));
  assert.equal((await offline.refresh()).game, 'letters-words2');
  assert.equal(offline.status, 'ready');
  globalThis.__COMPETITION_CONFIG__ = { competitionEnabled: false, apiUrl: '' };
  assert.equal(connectGameServices(), undefined);
});
