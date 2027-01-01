import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFile } from 'node:fs/promises';
import { createGameServices, createRunRecorder } from '../game-services.js';
import { createStorage } from '../night-storage/store.mjs';
import { installTapCompetitionIdentity } from '../../taptap/competition-identity.mjs';
const defer = () => {
  let resolve;
  const promise = new Promise((done) => {
    resolve = done;
  });
  return { promise, resolve };
};
const turn = () => new Promise((resolve) => setImmediate(resolve));
function durableFixture({ atomic = false } = {}) {
  const values = new Map(),
    runs = new Map(),
    requests = [],
    calls = [];
  const storage = {
    get length() {
      return values.size;
    },
    key: (i) => [...values.keys()][i],
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
    removeItem: (k) => values.delete(k),
  };
  if (atomic)
    storage.compareAndSet = async (key, expected, value) => {
      if ((values.get(key) ?? null) !== expected) return false;
      if (value === null) values.delete(key);
      else values.set(key, value);
      return true;
    };
  let owner = 'pilot-a',
    offline = false,
    loseAppend = false,
    loseFinish = false,
    ahead = false;
  const unavailable = () => {
    throw Object.assign(Error(), { code: 'SERVICE_UNAVAILABLE' });
  };
  const services = {
    config: { game: 'night-overwatch', apiUrl: '/api', platform: 'h5' },
    ruleVersion: 'v8',
    session: async () => ({ playerId: owner }),
    async startRun(input) {
      requests.push(input.requestId);
      if (offline) unavailable();
      let run = runs.get(input.requestId);
      if (!run) {
        run = {
          id: input.requestId,
          board: input.mode,
          levelId: input.levelId,
          version: 'v8',
          playerId: input.playerId,
          seq: 0,
          status: 'active',
          expiresAt: Date.now() + 86400000,
          batches: [],
        };
        runs.set(input.requestId, run);
      }
      return { ...run };
    },
    async getRun({ runId, playerId }) {
      calls.push('get');
      if (offline) unavailable();
      if (owner !== playerId) throw Object.assign(Error(), { code: 'IDENTITY_CHANGED' });
      return structuredClone(runs.get(runId));
    },
    async resumeRun({ runId }) {
      calls.push('resume');
      const run = runs.get(runId);
      run.expiresAt = Date.now() + 86400000;
      return { ...run };
    },
    async cancelRun({ runId, playerId }) {
      calls.push('cancel');
      if (offline) unavailable();
      if (owner !== playerId) throw Object.assign(Error(), { code: 'IDENTITY_CHANGED' });
      const run = runs.get(runId);
      run.status = 'finished';
      return run.settlement || { ...run };
    },
    async appendFrames({ runId, seq, frames }) {
      calls.push('append');
      if (offline) unavailable();
      if (ahead) throw Object.assign(Error(), { code: 'RUN_AHEAD_OF_TIME' });
      const run = runs.get(runId),
        existing = run.batches[seq - 1];
      if (existing) assert.deepEqual(frames, existing);
      else {
        assert.equal(seq, run.seq + 1);
        run.batches.push(structuredClone(frames));
        run.seq = seq;
      }
      if (loseAppend) {
        loseAppend = false;
        unavailable();
      }
    },
    async finishRun({ runId, seq }) {
      calls.push('finish');
      if (offline) unavailable();
      const run = runs.get(runId);
      assert.equal(seq, run.seq);
      run.status = 'finished';
      run.settlement ||= { accepted: true, fastestEligible: true };
      if (loseFinish) {
        loseFinish = false;
        unavailable();
      }
      return run.settlement;
    },
  };
  return {
    storage,
    values,
    runs,
    requests,
    calls,
    services,
    recorder: () => createRunRecorder(services, { durable: { storage } }),
    offline: (v) => (offline = v),
    loseAppend: () => (loseAppend = true),
    loseFinish: () => (loseFinish = true),
    ahead: (v) => (ahead = v),
    owner: (v) => (owner = v),
  };
}
test('Night release rejections retain a savable journal instead of treating it as corrupt', async () => {
  for (const code of [
    'RULE_VERSION_CHANGED',
    'RULE_NEW_GAMES_DISABLED',
    'BUILD_DISABLED',
    'BUILD_REMOVED',
    'BACKEND_VERSION_DISABLED',
    'NIGHT_RELEASE_UNAVAILABLE',
  ]) {
    const f = durableFixture(),
      recorder = f.recorder();
    await recorder.start({ mode: 'campaign', levelId: 'first' });
    recorder.record({}, 20);
    f.services.getRun = async () => {
      throw Object.assign(Error(code), { code });
    };
    await recorder.finish();
    assert.equal(recorder.status, 'update-required', code);
    assert.equal(await recorder.saveForReentry(), true, code);
    assert(
      [...f.values.values()].some((value) => JSON.parse(value).batches?.[0]?.[0]?.ticks === 20),
      'pending actions remain on disk',
    );
  }
});

test('Night failed terminal recheck reports the actual failure and retains pending input', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  await recorder.start({ mode: 'campaign', levelId: 'first' });
  recorder.record({}, 20);
  let calls = 0;
  f.services.getRun = async () => {
    throw Object.assign(Error(), { code: ++calls === 1 ? 'RUN_EXPIRED' : 'SERVICE_UNAVAILABLE' });
  };
  await recorder.finish();
  assert.equal(calls, 2);
  assert.equal(recorder.status, 'pending-sync');
  assert.equal(await recorder.saveForReentry(), true);
});

test('Night durable completion survives lost append response and reload, querying before replay', async () => {
  const f = durableFixture(),
    first = f.recorder();
  await first.start({ mode: 'campaign', levelId: 'first' });
  first.record({}, 120);
  f.loseAppend();
  await first.finish();
  assert.equal(first.status, 'pending-sync');
  assert.equal([...f.runs.values()][0].seq, 1);
  f.calls.length = 0;
  const restored = f.recorder();
  await restored.recover();
  assert.deepEqual(f.calls, ['get', 'append', 'finish']);
  assert.equal(restored.status, 'finished');
  assert.equal(restored.pending, 0);
  assert.ok([...f.values.keys()].some((k) => k.endsWith(':synced')));
});

test('Night newer clients replay old finishing journals with original versions and request IDs', async () => {
  for (const lost of ['append', 'create', 'finish']) {
    const f = durableFixture(),
      first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    if (lost === 'finish') f.loseFinish();
    else f.loseAppend();
    await first.finish();
    const name = [...f.values.keys()].find((k) => !k.endsWith(':synced'));
    const journal = JSON.parse(f.values.get(name));
    if (lost === 'create') {
      delete journal.id;
      f.values.set(name, JSON.stringify(journal));
    }
    const start = f.services.startRun,
      get = f.services.getRun;
    f.services.startRun = (input) => {
      assert.equal(input.version, 'v8');
      assert.equal(input.requestId, journal.requestId);
      return start(input);
    };
    f.services.getRun = (input) => {
      assert.equal(input.version, 'v8');
      return get(input);
    };
    f.services.ruleVersion = 'v9';
    const restored = f.recorder();
    await restored.recover();
    await restored.recover();
    assert.equal(restored.status, 'finished');
    assert.equal(f.runs.size, 1);
    assert.deepEqual([...f.runs.values()][0].batches, [[{ input: {}, ticks: 120 }]]);
    assert.equal(f.calls.filter((c) => c === 'finish').length, 1);
  }
});

test('Night safe reentry waits for durable commit and refuses lost in-memory records', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  await recorder.start({ mode: 'campaign', levelId: 'first' });
  recorder.record({}, 20);
  let blocked = true;
  f.storage.flush = async () => {
    if (blocked) throw Error('disk');
  };
  assert.equal(await recorder.saveForReentry(), false);
  blocked = false;
  assert.equal(await recorder.saveForReentry(), true);
  assert([...f.values.values()].some((value) => JSON.parse(value).tail?.[0]?.ticks === 20));
});

test('Night storage diagnostics identify no-op readback and sanitize thrown storage messages', async () => {
  for (const fault of ['noop', 'write', 'read', 'length']) {
    const f = durableFixture();
    if (fault === 'noop') f.storage.setItem = () => {};
    if (fault === 'write')
      f.storage.setItem = () => {
        throw Object.assign(
          Error(
            'quota token=secret-player-token https://example.test/?token=secret-url {"playerId":"secret-owner","tail":[1]}',
          ),
          { name: 'QuotaExceededError', code: 'QUOTA' },
        );
      };
    if (fault === 'read')
      f.storage.getItem = () => {
        throw Object.assign(Error('Storage access denied'), { name: 'SecurityError' });
      };
    if (fault === 'length')
      Object.defineProperty(f.storage, 'length', {
        get() {
          throw Object.assign(Error('Length unavailable'), { name: 'SecurityError' });
        },
      });
    const recorder = createRunRecorder(f.services, {
      durable: { storage: f.storage, source: 'cocos.localStorage' },
    });
    await recorder.start({ mode: 'campaign', levelId: 'first' });
    const detail = recorder.storageDiagnostic;
    assert.equal(recorder.status, 'storage-unavailable');
    assert.equal(typeof detail, 'string');
    assert(detail.includes('cocos.localStorage'));
    assert(detail.includes('getItem=function'));
    assert(detail.includes('length='));
    assert(
      detail.includes(
        'stage=' + { noop: 'readback', write: 'set', read: 'get', length: 'capability' }[fault],
      ),
    );
    assert(!/secret-player-token|secret-url|secret-owner|night-pending-run-v1/.test(detail));
    if (fault === 'noop') {
      assert(detail.includes('Storage readback does not match written data'));
      assert(detail.includes('matches=false'));
      assert(detail.includes('actualType=null'));
      assert(/writeBytes=\d+/.test(detail));
    }
    if (fault === 'write')
      assert(detail.includes('QuotaExceededError') && detail.includes('code=QUOTA'));
  }
});

test('Night durable records honor the explicit shared instance and never consult raw browser storage', async () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'window');
  try {
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        get localStorage() {
          throw Error('Raw storage must not be read');
        },
      },
    });
    for (const platform of ['h5', 'wechat']) {
      const f = durableFixture();
      f.services.config.platform = platform;
      const recorder = createRunRecorder(f.services, { durable: { storage: f.storage } });
      await recorder.start({ mode: 'campaign', levelId: 'first' });
      assert.equal(recorder.status, 'recording');
      assert.equal(f.runs.size, 1);
    }
  } finally {
    if (previous) Object.defineProperty(globalThis, 'window', previous);
    else delete globalThis.window;
  }
});

test('direct Night H5 service creation requires the unified instance and accepts explicit adapters', (t) => {
  const previous = globalThis.__COMPETITION_CONFIG__,
    storage = globalThis.__nightStorage;
  t.after(() => {
    globalThis.__COMPETITION_CONFIG__ = previous;
    globalThis.__nightStorage = storage;
  });
  delete globalThis.__nightStorage;
  for (const platform of ['h5', 'web-preview', undefined]) {
    globalThis.__COMPETITION_CONFIG__ = { game: 'night-overwatch', platform };
    assert.throws(() => createGameServices({ gameId: 'night-overwatch' }), {
      code: 'STORAGE_UNAVAILABLE',
    });
    assert.doesNotThrow(() =>
      createGameServices({ gameId: 'night-overwatch', storage: durableFixture().storage }),
    );
  }
});

test('Night empty-string missing keys do not hide a server-confirmed settlement', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  f.storage.getItem = (key) => f.values.get(key) ?? '';
  const run = await recorder.start({ mode: 'campaign', levelId: 'first' });
  const reward = { accepted: true, status: 'credited', points: 100, coins: 180, xp: 120 };
  f.runs.get(run.id).settlement = reward;
  const result = await recorder.finish();
  assert.deepEqual(result, reward);
  assert.equal(recorder.status, 'finished');
  assert.deepEqual(recorder.settlement, { playerId: 'pilot-a', runId: run.id, result: reward });
  assert.equal([...f.values.keys()].filter((key) => !key.endsWith(':synced')).length, 0);
});

test('Night confirmed rewards survive marker quota errors and unrelated corrupt recovery data', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  const run = await recorder.start({ mode: 'campaign', levelId: 'first' }),
    name = [...f.values.keys()][0];
  const reward = { accepted: true, status: 'credited', points: 100, coins: 180, xp: 120 };
  const finish = f.services.finishRun;
  f.services.finishRun = async (input) => {
    f.runs.get(run.id).settlement = reward;
    return finish(input);
  };
  const set = f.storage.setItem;
  f.storage.setItem = (key, value) => {
    if (key.endsWith(':synced')) throw Error('quota');
    set(key, value);
  };
  recorder.record({}, 120);
  assert.deepEqual(await recorder.finish(), reward);
  assert.equal(recorder.status, 'finished');
  assert.deepEqual(recorder.settlement?.result, reward);
  assert(f.values.has(name), 'retry material survives failed marker persistence');
  f.values.set(name.replace(run.requestId, 'broken'), 'not JSON');
  await recorder.recover();
  assert.equal(recorder.status, 'finished');
  assert.deepEqual(recorder.settlement?.result, reward);
  f.storage.setItem = set;
  await recorder.recover();
  assert(!f.values.has(name));
  assert.equal(f.calls.filter((call) => call === 'finish').length, 1);
});

test('Night ACK compaction keeps long runs below a 16 KiB per-key limit without dropping unconfirmed frames', async () => {
  const f = durableFixture(),
    recorder = f.recorder(),
    set = f.storage.setItem;
  f.storage.setItem = (key, value) => {
    if (Buffer.byteLength(value) > 16384) throw Error('quota');
    set(key, value);
  };
  const run = await recorder.start({ mode: 'campaign', levelId: 'first' }),
    name = [...f.values.keys()][0];
  for (let i = 0; i < 24; i++) {
    recorder.record({ aim: i, payload: 'x'.repeat(1200) }, 600);
    await turn();
  }
  assert.equal(
    f.runs.get(run.id).seq,
    24,
    'every batch continues uploading after many input windows',
  );
  const journal = JSON.parse(f.values.get(name));
  assert.equal(journal.acked, 24);
  assert(journal.batches.every((batch) => batch === null));
  assert(Buffer.byteLength(f.values.get(name)) < 2000);
  f.loseAppend();
  recorder.record({ aim: 'unconfirmed' }, 600);
  await turn();
  const pending = JSON.parse(f.values.get(name));
  assert.equal(pending.acked, 24);
  assert.equal(pending.batches[24][0].input.aim, 'unconfirmed');
  await recorder.finish();
  const restored = f.recorder();
  await restored.recover();
  assert.equal(restored.status, 'finished');
  assert.equal(f.runs.get(run.id).seq, 25);
});

test('Night an already-started in-memory run can finish online when further journal writes fail', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  await recorder.start({ mode: 'campaign', levelId: 'first' });
  f.storage.setItem = () => {
    throw Error('quota');
  };
  recorder.record({ aim: 1 }, 120);
  recorder.persist();
  assert.equal(recorder.status, 'storage-unavailable');
  assert.equal((await recorder.finish())?.accepted, true);
  assert.equal(recorder.status, 'finished');
  assert.equal([...f.runs.values()][0].batches[0][0].input.aim, 1);
});

test('Night legacy ACK payloads are compacted on reload and null unconfirmed batches are rejected', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  const run = await recorder.start({ mode: 'campaign', levelId: 'first' }),
    name = [...f.values.keys()][0];
  const legacy = JSON.parse(f.values.get(name));
  legacy.batches = Array.from({ length: 18 }, (_, i) => [
    { ticks: 600, input: { aim: i, payload: 'x'.repeat(1200) } },
  ]);
  legacy.acked = 18;
  legacy.finishing = true;
  const remote = f.runs.get(run.id);
  remote.batches = structuredClone(legacy.batches);
  remote.seq = 18;
  f.values.set(name, JSON.stringify(legacy));
  const set = f.storage.setItem;
  f.storage.setItem = (key, value) => {
    if (Buffer.byteLength(value) > 16384) throw Error('quota');
    set(key, value);
  };
  await f.recorder().recover();
  assert.equal(remote.status, 'finished');
  assert(!f.values.has(name));
  assert.equal(f.calls.filter((call) => call === 'append').length, 0);
  const other = durableFixture(),
    initial = other.recorder();
  await initial.start({ mode: 'campaign', levelId: 'first' });
  const key = [...other.values.keys()][0],
    invalid = JSON.parse(other.values.get(key));
  invalid.batches = [null];
  invalid.finishing = true;
  other.values.set(key, JSON.stringify(invalid));
  other.calls.length = 0;
  const restored = other.recorder();
  await restored.recover();
  assert.equal(restored.status, 'needs-attention');
  assert.deepEqual(other.calls, []);
  assert(other.values.has(key));
});

test('Night first start-attempt persistence and unreadable live storage never bypass the journal guard', async () => {
  for (const fault of ['first-start', 'read']) {
    const f = durableFixture(),
      recorder = f.recorder(),
      set = f.storage.setItem;
    if (fault === 'first-start')
      f.storage.setItem = (key, value) => {
        if (JSON.parse(value).startAttempted) throw Error('quota');
        set(key, value);
      };
    await recorder.start({ mode: 'campaign', levelId: 'first' });
    if (fault === 'first-start') {
      assert.equal(f.requests.length, 0);
      assert.equal(recorder.status, 'storage-unavailable');
      continue;
    }
    f.calls.length = 0;
    f.storage.getItem = () => {
      throw Error('unreadable');
    };
    recorder.record({}, 120);
    await recorder.finish();
    assert.equal(recorder.status, 'storage-unavailable');
    assert.deepEqual(f.calls, []);
  }
});
test('Night cancelled initial IndexedDB commit cannot replace the newer practice status', async () => {
  const f = durableFixture(),
    recorder = f.recorder(),
    commit = defer();
  f.storage.flush = () => commit.promise;
  const start = recorder.start({ mode: 'campaign', levelId: 'first' });
  await turn();
  recorder.invalidate('practice');
  commit.resolve(Promise.reject(Object.assign(Error('aborted'), { code: 'STORAGE_UNAVAILABLE' })));
  await start;
  assert.equal(recorder.status, 'practice');
  assert.equal(recorder.storageDiagnostic, '');
  assert.equal(f.requests.length, 0);
});
test('Night cancellation during initial or active storage waits cannot create an abandoned run', async () => {
  for (const round of [1, 2, 3])
    for (const fails of [false, true]) {
      const f = durableFixture(),
        recorder = f.recorder(),
        gate = defer();
      let reads = 0;
      f.storage.refresh = () => (++reads === round ? gate.promise : Promise.resolve());
      const old = recorder.start({ mode: 'campaign', levelId: 'old' });
      await turn();
      assert.equal(reads, round);
      recorder.invalidate();
      const current = await recorder.start({ mode: 'campaign', levelId: 'current' });
      gate.resolve(fails ? Promise.reject(Error('old storage failure')) : undefined);
      assert.equal(await old, null);
      await recorder.recover();
      assert.equal(f.requests.length, 1);
      assert.equal(f.requests[0], current.requestId);
      assert.equal(recorder.status, 'recording');
      assert.equal(recorder.storageDiagnostic, '');
      assert(
        [...f.values.entries()]
          .filter(([key]) => !key.endsWith(':synced'))
          .every(([, value]) => JSON.parse(value).requestId === current.requestId),
      );
    }
});
test('Night identity storage initialization failure is reported as storage, not network failure', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  f.services.session = async () => {
    throw Object.assign(Error('IndexedDB unavailable'), { code: 'STORAGE_UNAVAILABLE' });
  };
  assert.equal(await recorder.start({ mode: 'campaign', levelId: 'first' }), null);
  assert.equal(recorder.status, 'storage-unavailable');
  assert.match(recorder.storageDiagnostic, /stage=initialize[\s\S]*IndexedDB unavailable/);
  assert.equal(f.requests.length, 0);
});

test('Night recovered tails and cancellation metadata remain strict even during quota failures', async () => {
  for (const patch of [
    { tail: [{ ticks: -1, input: {} }] },
    { tail: [{ ticks: 1, input: null }] },
    { finishing: 'true' },
    { cancelPending: 'yes' },
    { version: '' },
    { playerId: '' },
  ]) {
    const f = durableFixture(),
      recorder = f.recorder();
    await recorder.start({ mode: 'campaign', levelId: 'first' });
    const name = [...f.values.keys()][0],
      run = JSON.parse(f.values.get(name));
    Object.assign(run, { finishing: true }, patch);
    f.values.set(name, JSON.stringify(run));
    f.storage.setItem = () => {
      throw Error('quota');
    };
    f.calls.length = 0;
    const restored = f.recorder();
    await restored.recover();
    assert.equal(restored.status, 'needs-attention');
    assert.deepEqual(f.calls, []);
    assert(f.values.has(name));
  }
});

test('Night another tab acknowledgement wins when the stale journal write itself fails', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  await recorder.start({ mode: 'campaign', levelId: 'first' });
  recorder.record({}, 120);
  const name = [...f.values.keys()][0],
    run = JSON.parse(f.values.get(name));
  f.storage.setItem = () => {
    f.values.set(
      name + ':synced',
      JSON.stringify({
        schema: 1,
        synced: true,
        requestId: run.requestId,
        playerId: run.playerId,
        id: run.id,
        result: { accepted: true },
      }),
    );
    throw Error('quota');
  };
  f.calls.length = 0;
  await recorder.finish();
  assert.equal(recorder.status, 'finished');
  assert.deepEqual(f.calls, []);
  assert.equal(recorder.settlement?.result.accepted, true);
});

test('Night recovery exposes only the active owner-bound receipt before reporting completion', async () => {
  for (const nextRun of [false, true]) {
    const f = durableFixture(),
      clock = Date.now;
    const receipts = [];
    let recorder;
    recorder = createRunRecorder(f.services, {
      durable: { storage: f.storage },
      onStatus() {
        if (recorder?.settlement) receipts.push(structuredClone(recorder.settlement));
      },
    });
    const first = await recorder.start({ mode: 'campaign', levelId: 'first' });
    const reward = { accepted: false, status: 'credited', coins: 40, xp: 35 };
    f.runs.get(first.id).settlement = reward;
    recorder.record({}, 120);
    f.offline(true);
    await recorder.finish();
    f.offline(false);
    assert.equal(recorder.settlement, undefined);
    if (nextRun) await recorder.start({ mode: 'campaign', levelId: 'second' });
    try {
      Date.now = () => clock() + 120000;
      await recorder.recover();
    } finally {
      Date.now = clock;
    }
    if (nextRun) {
      assert.equal(recorder.settlement, undefined);
      assert.deepEqual(receipts, [], 'an older finished journal cannot become the active reward');
    } else {
      assert.deepEqual(recorder.settlement, {
        playerId: 'pilot-a',
        runId: first.id,
        result: reward,
      });
      assert.deepEqual(receipts.at(-1), recorder.settlement);
    }
    const restored = f.recorder();
    await restored.recover();
    assert.equal(
      restored.settlement,
      undefined,
      'a reload without an active run never presents old receipts as a new result',
    );
  }
});

test('Night durable starts retain protocol and identity failure reasons', async () => {
  for (const [code, status] of [
    ['RULE_VERSION_CHANGED', 'update-required'],
    ['IDENTITY_CHANGED', 'identity-changed'],
  ]) {
    const f = durableFixture();
    f.services.startRun = async () => {
      throw Object.assign(Error(code), { code });
    };
    const recorder = f.recorder(),
      run = await recorder.start({ mode: 'campaign', levelId: 'first' });
    assert(run && !run.loadout);
    assert.equal(recorder.status, status);
    assert.equal(recorder.settlement, undefined);
    assert.equal(f.values.size, 1);
  }
});

test('Night acknowledged journals are reclaimed after failed deletion without another request', async () => {
  for (const [silent, sameInstance] of [
    [false, false],
    [true, false],
    [false, true],
    [true, true],
  ]) {
    const f = durableFixture(),
      first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    const name = [...f.values.keys()][0],
      remove = f.storage.removeItem;
    f.storage.removeItem = () => {
      if (!silent) throw Error('storage busy');
    };
    await first.finish();
    assert.equal(first.status, 'finished', 'a confirmed reward is independent of journal cleanup');
    assert.ok(f.values.has(name));
    const marker = f.values.get(name + ':synced');
    assert.equal(JSON.parse(marker).result.accepted, true);
    f.calls.length = 0;
    const failedRecovery = f.recorder();
    await failedRecovery.recover();
    assert.equal(failedRecovery.status, 'finished');
    assert.equal(failedRecovery.pending, 0);
    f.storage.removeItem = remove;
    const restored = sameInstance ? first : f.recorder();
    await restored.recover();
    assert.equal(restored.status, 'finished');
    assert.equal(restored.pending, 0);
    assert.equal(f.values.has(name), false);
    assert.equal(f.values.get(name + ':synced'), marker);
    first.persist();
    assert.equal(f.values.has(name), false);
    assert.equal(first.status, 'finished');
    await first.finish();
    assert.equal(first.status, 'finished');
    assert.deepEqual(f.calls, []);
  }
});

test('Night only reclaims old confirmed receipts without active work, retaining recent and malformed entries', async () => {
  for (const atomic of [true, false]) {
    const f = durableFixture({ atomic });
    const first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    await first.finish();
    const receiptKey = [...f.values.keys()].find((key) => key.endsWith(':synced'));
    const original = JSON.parse(f.values.get(receiptKey));
    const old = { ...original, at: Date.now() - 8 * 86400000 };
    f.values.set(receiptKey, JSON.stringify(old));
    await first.recover();
    assert(
      f.values.has(receiptKey),
      'the active run retains its receipt even beyond the cache window',
    );
    const preserved = new Map();
    for (const [suffix, changes] of [
      ['recent', { at: Date.now() }],
      ['future', { at: Date.now() + 86400000 }],
      ['invalid-time', { at: 'yesterday' }],
      ['missing-time', { at: undefined }],
      ['invalid-result', { result: {} }],
      ['unconfirmed', { synced: false }],
    ]) {
      const requestId = original.requestId + '-' + suffix;
      const name = receiptKey.replace(original.requestId, requestId);
      preserved.set(name, JSON.stringify({ ...old, requestId, ...changes }));
    }
    preserved.set('night-pending-run-v1:other-authority:run:synced', JSON.stringify(old));
    for (const [key, value] of preserved) f.values.set(key, value);
    f.calls.length = 0;
    const restored = f.recorder();
    await restored.recover();
    assert.equal(
      f.values.has(receiptKey),
      false,
      atomic ? 'atomic storage' : 'native synchronous storage',
    );
    for (const [key, value] of preserved) assert.equal(f.values.get(key), value);
    assert.deepEqual(f.calls, []);
    assert.equal(restored.status, 'local');
  }
});

test('Night receipt cleanup cannot delete a newer receipt or one whose journal remains', async () => {
  for (const atomic of [true, false]) {
    const f = durableFixture({ atomic });
    const first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    const journalKey = [...f.values.keys()][0];
    const stale = f.values.get(journalKey);
    await first.finish();
    const receiptKey = journalKey + ':synced';
    const newer = f.values.get(receiptKey);
    const old = JSON.stringify({ ...JSON.parse(newer), at: Date.now() - 8 * 86400000 });
    f.values.set(receiptKey, old);
    f.values.set(journalKey, stale);
    const remove = f.storage.removeItem;
    f.storage.removeItem = () => {};
    await f.recorder().recover();
    assert.equal(
      f.values.get(receiptKey),
      old,
      'a journal with failed deletion retains its acknowledgement',
    );
    f.storage.removeItem = remove;
    f.values.delete(journalKey);
    if (atomic) {
      const compare = f.storage.compareAndSet;
      f.storage.compareAndSet = async (...args) => {
        f.values.set(receiptKey, newer);
        return compare(...args);
      };
    } else {
      const get = f.storage.getItem;
      let reads = 0;
      f.storage.getItem = (key) => {
        if (key === receiptKey && ++reads === 2) f.values.set(receiptKey, newer);
        return get(key);
      };
    }
    await f.recorder().recover();
    assert.equal(f.values.get(receiptKey), newer);
  }
});

test('Night a stale journal returning after receipt expiry recovers the server result without repeating rewards', async () => {
  for (const atomic of [true, false]) {
    const f = durableFixture({ atomic });
    const first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    f.offline(true);
    await first.finish();
    const journalKey = [...f.values.keys()][0];
    const stale = f.values.get(journalKey);
    f.offline(false);
    await f.recorder().recover();
    assert.equal(f.calls.filter((call) => call === 'finish').length, 1);
    const receiptKey = journalKey + ':synced';
    const result = JSON.parse(f.values.get(receiptKey)).result;
    f.values.set(
      receiptKey,
      JSON.stringify({
        ...JSON.parse(f.values.get(receiptKey)),
        at: Date.now() - 8 * 86400000,
      }),
    );
    await f.recorder().recover();
    assert.equal(f.values.has(receiptKey), false);
    f.values.set(journalKey, stale);
    f.calls.length = 0;
    const restored = f.recorder();
    await restored.recover();
    assert.equal(restored.status, 'finished');
    assert.deepEqual(f.calls, ['get']);
    assert.equal(f.values.has(journalKey), false);
    assert.deepEqual(JSON.parse(f.values.get(receiptKey)).result, result);
  }
});

test('Night cleanup failures preserve confirmed receipts without changing recovery status', async () => {
  for (const atomic of [true, false]) {
    const f = durableFixture({ atomic });
    const first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    await first.finish();
    const key = [...f.values.keys()][0];
    const value = JSON.stringify({
      ...JSON.parse(f.values.get(key)),
      at: Date.now() - 8 * 86400000,
    });
    f.values.set(key, value);
    if (atomic)
      f.storage.compareAndSet = async () => {
        throw Error('commit failed');
      };
    else f.storage.removeItem = () => {};
    const restored = f.recorder();
    await restored.recover();
    assert.equal(restored.status, 'local');
    assert.equal(f.values.get(key), value);
  }
});

test('Night retains an expired receipt until its mirrored journal deletion really commits', async () => {
  const f = durableFixture();
  const first = f.recorder();
  await first.start({ mode: 'campaign', levelId: 'first' });
  first.record({}, 120);
  const journalKey = [...f.values.keys()][0];
  const journal = f.values.get(journalKey);
  await first.finish();
  const receiptKey = journalKey + ':synced';
  const receipt = JSON.stringify({
    ...JSON.parse(f.values.get(receiptKey)),
    at: Date.now() - 8 * 86400000,
  });
  f.values.delete(receiptKey);
  f.values.set(journalKey, journal);
  f.values.set(receiptKey, receipt);
  let blocked = true;
  const storage = await createStorage({
    backend: {
      source: 'memory-test',
      readAll: async () => new Map(f.values),
      writeBatch: async (writes) => {
        if (blocked && writes.get(journalKey) === null) throw Error('journal deletion aborted');
        for (const [key, value] of writes) f.values.set(key, value);
      },
      compareAndSet: async (key, expected, value, absent) => {
        if ((f.values.has(key) ? f.values.get(key) : absent()) !== expected) return false;
        if (value === undefined) f.values.delete(key);
        else f.values.set(key, value);
        return true;
      },
      close() {},
    },
  });
  const restored = createRunRecorder(f.services, { durable: { storage } });
  await restored.recover();
  assert.equal(
    storage.getItem(journalKey),
    null,
    'the mirror is hidden before persistence succeeds',
  );
  assert.equal(f.values.get(journalKey), journal);
  assert.equal(f.values.get(receiptKey), receipt);
  blocked = false;
  await storage.flush();
  await restored.recover();
  assert.equal(f.values.has(journalKey), false);
  assert.equal(f.values.has(receiptKey), false);
});

test('Night cleaning an older confirmed journal preserves the active mission status', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  await recorder.start({ mode: 'campaign', levelId: 'first' });
  recorder.record({}, 120);
  recorder.persist();
  const name = [...f.values.keys()][0],
    stale = f.values.get(name);
  await recorder.finish();
  await recorder.start({ mode: 'campaign', levelId: 'second' });
  f.values.set(name, stale);
  await recorder.recover();
  assert.equal(recorder.status, 'recording');
  assert.equal(f.values.has(name), false);
  assert.equal(f.calls.filter((call) => call === 'finish').length, 1);
});

test('Night acknowledgement during a request stops subsequent uploads and preserves completion', async () => {
  for (const boundary of ['getRun', 'appendFrames']) {
    const f = durableFixture(),
      recorder = f.recorder(),
      hit = defer(),
      release = defer();
    await recorder.start({ mode: 'campaign', levelId: 'first' });
    recorder.record({}, 120);
    const original = f.services[boundary];
    let discarded = false;
    f.services.discardRun = () => {
      discarded = true;
    };
    f.services[boundary] = async (input) => {
      assert.equal(discarded, false, 'no request after acknowledgement');
      const result = await original(input);
      hit.resolve();
      await release.promise;
      return result;
    };
    f.services.finishRun = async () => assert.fail('confirmed run must not finish again');
    const pending = recorder.finish();
    await hit.promise;
    const name = [...f.values.keys()][0],
      run = JSON.parse(f.values.get(name));
    f.storage.setItem(
      name + ':synced',
      JSON.stringify({
        schema: 1,
        synced: true,
        requestId: run.requestId,
        playerId: run.playerId,
        id: run.id,
        result: { accepted: true, fastestEligible: true },
      }),
    );
    release.resolve();
    assert.equal(await pending, null);
    assert.equal(discarded, true);
    assert.equal(recorder.status, 'finished');
    assert.equal(f.values.has(name), false);
    assert.equal(
      f.calls.filter((call) => call === 'append').length,
      boundary === 'appendFrames' ? 1 : 0,
    );
    await recorder.recover();
    assert.equal(recorder.status, 'finished');
  }
});

test('Night acknowledgement wins over a rejected request without resuming or lowering completion', async () => {
  for (const boundary of ['getRun', 'appendFrames', 'resumeRun', 'finishRun', 'recovery-confirm']) {
    for (const code of ['RUN_EXPIRED', 'SERVICE_UNAVAILABLE']) {
      const f = durableFixture(),
        recorder = f.recorder(),
        hit = defer(),
        release = defer();
      await recorder.start({ mode: 'campaign', levelId: 'first' });
      recorder.record({}, 120);
      if (boundary === 'resumeRun') [...f.runs.values()][0].expiresAt = 0;
      const method = boundary === 'recovery-confirm' ? 'getRun' : boundary;
      const original = f.services[method];
      let firstRead = true;
      f.services[method] = async (input) => {
        if (boundary === 'recovery-confirm' && firstRead) {
          firstRead = false;
          throw Object.assign(Error('expired before confirmation'), { code: 'RUN_EXPIRED' });
        }
        await original(input);
        hit.resolve();
        await release.promise;
        throw Object.assign(Error('late rejected request'), { code });
      };
      const pending = recorder.finish();
      await hit.promise;
      const name = [...f.values.keys()][0],
        run = JSON.parse(f.values.get(name));
      const result = { accepted: true, fastestEligible: true };
      Object.assign(f.runs.get(run.id), { status: 'finished', settlement: result });
      f.storage.setItem(
        name + ':synced',
        JSON.stringify({
          schema: 1,
          synced: true,
          requestId: run.requestId,
          playerId: run.playerId,
          id: run.id,
          result,
        }),
      );
      const callsBeforeRejection = [...f.calls];
      release.resolve();
      assert.equal(await pending, null);
      assert.deepEqual(
        f.calls,
        callsBeforeRejection,
        `${boundary}/${code}: no request after confirmation`,
      );
      assert.equal(recorder.status, 'finished', `${boundary}/${code}`);
      assert.equal(f.values.has(name), false);
      assert.ok(f.values.has(name + ':synced'));
      await recorder.recover();
      assert.equal(recorder.pending, 0);
      assert.equal(recorder.status, 'finished');
    }
  }
});

test('Night rejected-request recovery preserves unreadable acknowledgements and journals', async () => {
  for (const fault of ['read', 'delete', 'malformed']) {
    const f = durableFixture(),
      recorder = f.recorder();
    await recorder.start({ mode: 'campaign', levelId: 'first' });
    recorder.record({}, 120);
    const name = [...f.values.keys()][0],
      get = f.storage.getItem;
    f.services.getRun = async () => {
      const run = JSON.parse(f.values.get(name));
      f.values.set(
        name + ':synced',
        JSON.stringify(
          fault === 'malformed'
            ? { synced: true }
            : {
                schema: 1,
                synced: true,
                requestId: run.requestId,
                playerId: run.playerId,
                id: run.id,
                result: { accepted: true },
              },
        ),
      );
      if (fault === 'read')
        f.storage.getItem = (key) => {
          if (key === name + ':synced') throw Error('storage read unavailable');
          return get(key);
        };
      if (fault === 'delete')
        f.storage.removeItem = () => {
          throw Error('storage delete unavailable');
        };
      throw Object.assign(Error('late rejection'), { code: 'RUN_EXPIRED' });
    };
    await recorder.finish();
    assert.equal(
      recorder.status,
      fault === 'malformed'
        ? 'needs-attention'
        : fault === 'delete'
          ? 'finished'
          : 'storage-unavailable',
    );
    assert.equal(JSON.parse(f.values.get(name)).batches[0][0].ticks, 120);
    assert.equal(f.calls.includes('resume'), false);
    assert.equal(f.calls.includes('finish'), false);
  }
});

test('Night acknowledgement write and readback faults preserve confirmed rewards and cleanup retry material', async () => {
  for (const boundary of ['write', 'silent-write', 'read', 'mismatch']) {
    const f = durableFixture(),
      first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    const name = [...f.values.keys()][0],
      set = f.storage.setItem,
      get = f.storage.getItem;
    let written = false;
    f.storage.setItem = (k, v) => {
      if (k.endsWith(':synced')) {
        if (boundary === 'write') throw Error('quota');
        if (boundary === 'silent-write') return;
        written = true;
      }
      set(k, v);
    };
    f.storage.getItem = (k) => {
      if (written && k.endsWith(':synced')) {
        if (boundary === 'read') throw Error('read unavailable');
        if (boundary === 'mismatch') return null;
      }
      return get(k);
    };
    assert.equal((await first.finish())?.accepted, true);
    assert.equal(first.status, 'finished', boundary);
    assert.equal(first.settlement?.result.accepted, true);
    const journal = JSON.parse(f.values.get(name));
    assert.equal(journal.finishing, true);
    assert.equal(journal.acked, 1);
    assert.equal(journal.batches[0], null, 'only the acknowledged batch is reclaimed');
    f.storage.setItem = set;
    f.storage.getItem = get;
    f.calls.length = 0;
    await f.recorder().recover();
    assert.equal(f.values.has(name), false, boundary);
    assert.equal(f.calls.includes('finish'), false, boundary);
    assert.equal(f.runs.size, 1);
    assert.equal([...f.runs.values()][0].seq, 1);
  }
});

test('Night a stale tab writing across acknowledgement cannot resurrect a journal', async () => {
  const f = durableFixture(),
    first = f.recorder();
  await first.start({ mode: 'campaign', levelId: 'first' });
  first.record({}, 120);
  f.offline(true);
  await first.finish();
  const name = [...f.values.keys()][0],
    stale = f.values.get(name);
  f.offline(false);
  await f.recorder().recover();
  const marker = f.values.get(name + ':synced');
  // Interleave another tab's durable acknowledgement after this tab's pre-write check.
  f.values.delete(name + ':synced');
  f.values.set(name, stale);
  const set = f.storage.setItem;
  f.storage.setItem = (k, v) => {
    if (k === name) f.values.set(name + ':synced', marker);
    set(k, v);
  };
  f.calls.length = 0;
  first.persist();
  assert.equal(f.values.has(name), false);
  assert.equal(f.values.get(name + ':synced'), marker);
  await f.recorder().recover();
  assert.deepEqual(f.calls, []);
});

test('Night unreadable or invalid acknowledgements never delete pending input', async () => {
  for (const malformed of [false, true]) {
    const f = durableFixture(),
      first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    f.offline(true);
    await first.finish();
    const name = [...f.values.keys()][0],
      journal = f.values.get(name),
      get = f.storage.getItem;
    if (malformed) f.values.set(name + ':synced', JSON.stringify({ synced: true }));
    else
      f.storage.getItem = (k) => {
        if (k.endsWith(':synced')) throw Error('read unavailable');
        return get(k);
      };
    f.calls.length = 0;
    const restored = f.recorder();
    await restored.recover();
    assert.equal(restored.status, malformed ? 'needs-attention' : 'storage-unavailable');
    assert.equal(f.values.get(name), journal);
    assert.deepEqual(f.calls, []);
  }
});

test('Night Tap binding recovers only its matching guest journal in place, with no account or API crossover', async () => {
  const client = await readFile(new URL('../client.js', import.meta.url), 'utf8');
  for (const mode of [
    'same-owner',
    'other-owner',
    'other-api',
    'other-app',
    'no-sdk',
    'failed-login',
  ]) {
    const f = durableFixture(),
      loginCalls = [];
    f.owner('a');
    const cfg = { game: 'night-overwatch', platform: 'h5', apiUrl: 'https://api.example.test/v1' };
    const root = { URL, Date, tap: { login: ({ success }) => success({ code: 'official-code' }) } };
    vm.runInNewContext(client, root);
    const request = async (path, body, owner) => {
      loginCalls.push({ path, body, owner });
      if (path === '/sessions/logout') return {};
      if (path === '/sessions/guest') return credential('a', undefined, cfg.game);
      assert.equal(path, '/sessions/platform');
      if (mode === 'failed-login') throw Object.assign(Error(), { code: 'SERVICE_UNAVAILABLE' });
      const id = ['other-owner', 'other-app'].includes(mode) ? 'b' : 'a';
      return {
        ...credential(id, undefined, cfg.game),
        identityKind: 'platform',
        sessionId: 'cccccccc-0000-4000-8000-000000000001',
        token: 'c'.repeat(64),
      };
    };
    const old = root.__createCompetitionIdentity({ config: cfg, storage: f.storage, request });
    Object.assign(f.services, {
      config: cfg,
      authority: old.authority,
      session: () => old.current(),
    });
    const original = f.recorder();
    await original.start({ mode: 'campaign', levelId: 'first' });
    original.record({ fire: true }, 120);
    f.offline(true);
    await original.finish();
    const journalKey = [...f.values.keys()].find((key) => key.startsWith('night-pending-run-v1:'));
    const raw = f.values.get(journalKey),
      before = JSON.parse(raw);
    f.offline(false);
    f.calls.length = loginCalls.length = 0;
    if (mode === 'no-sdk') root.tap = undefined;
    installTapCompetitionIdentity(root);
    const config = {
      ...cfg,
      identityProvider: 'taptap',
      appId: mode === 'other-app' ? 'tap-other' : 'tap-night-test',
      ...(mode === 'other-api' ? { apiUrl: 'https://other.example.test/v1' } : {}),
    };
    const auth = root.__createCompetitionIdentity({ config, storage: f.storage, request });
    const services = {
      ...f.services,
      config,
      authority: auth.authority,
      legacyGuestAuthority: auth.legacyGuestAuthority,
      session: () => auth.current(),
    };
    const restored = createRunRecorder(services, { durable: { storage: f.storage } });
    await restored.recover();
    assert(!loginCalls.some((call) => call.path === '/sessions/guest'), mode);
    if (mode === 'same-owner') {
      assert.equal(
        loginCalls.find((call) => call.path === '/sessions/platform').owner.playerId,
        'a',
      );
      assert.equal(restored.status, 'finished');
      assert.deepEqual(f.calls, ['get', 'append', 'finish']);
      assert.equal(f.values.has(journalKey), false);
      const done = JSON.parse(f.values.get(journalKey + ':synced'));
      assert.equal(done.requestId, before.requestId);
      assert.equal(done.id, before.id);
      assert.deepEqual(f.runs.get(before.id).batches, before.batches);
      original.persist(); // A late guest tab cannot resurrect data after the new session acknowledged it.
      assert.equal(f.values.has(journalKey), false);
      f.calls.length = 0;
      await restored.recover();
      assert.deepEqual(f.calls, []);
      assert(
        ![...f.values.keys()].some((key) =>
          key.startsWith('night-pending-run-v1:' + encodeURIComponent(auth.authority)),
        ),
      );
    } else {
      assert.deepEqual(f.calls, [], mode);
      assert.equal(f.values.get(journalKey), raw, mode);
      assert.equal(f.values.has(journalKey + ':synced'), false, mode);
    }
  }
});

test('a Tap app cannot recover another app journal even for the same player, and pending guest tails are not submitted', async () => {
  for (const unfinished of [false, true]) {
    const f = durableFixture();
    const guest = 'https://api.example.test/v1|h5||night-overwatch';
    f.services.authority = unfinished
      ? guest
      : 'https://api.example.test/v1|h5|tap-platform-v1:tap-first|night-overwatch';
    const original = f.recorder();
    await original.start({ mode: 'campaign', levelId: 'first' });
    original.record({}, 120);
    f.offline(true);
    if (unfinished) original.persist();
    else await original.finish();
    const saved = [...f.values];
    f.offline(false);
    f.calls.length = 0;
    Object.assign(f.services, {
      config: { ...f.services.config, identityProvider: 'taptap' },
      authority: 'https://api.example.test/v1|h5|tap-platform-v1:tap-second|night-overwatch',
      legacyGuestAuthority: guest,
    });
    await f.recorder().recover();
    assert.deepEqual(f.calls, []);
    assert.deepEqual([...f.values], saved);
  }
});
test('Night lost finish response, expired session and duplicate recovery preserve one settlement', async () => {
  const f = durableFixture(),
    first = f.recorder();
  await first.start({ mode: 'campaign', levelId: 'first' });
  first.record({}, 120);
  f.loseFinish();
  await first.finish();
  f.calls.length = 0;
  await Promise.all([f.recorder().recover(), f.recorder().recover()]);
  assert.ok(!f.calls.includes('finish'));
  assert.equal(f.runs.size, 1);
  const second = f.recorder();
  await second.start({ mode: 'campaign', levelId: 'second' });
  second.record({}, 120);
  f.offline(true);
  await second.finish();
  f.offline(false);
  [...f.runs.values()][1].expiresAt = 0;
  f.services.resumeRun = async () => {
    f.calls.push('resume');
    throw Object.assign(Error(), { code: 'RUN_EXPIRED' });
  };
  f.calls.length = 0;
  await f.recorder().recover();
  assert.deepEqual(f.calls, ['get', 'resume', 'get']);
  const ended = [...f.values]
    .filter(([key]) => key.endsWith(':synced'))
    .map(([, value]) => JSON.parse(value));
  assert.ok(ended.some((entry) => entry.result.reason === 'RUN_EXPIRED'));
  f.calls.length = 0;
  await f.recorder().recover();
  assert.deepEqual(f.calls, []);
});

test('Night retired roots persist a terminal acknowledgement and stale tabs cannot upload again', async () => {
  const f = durableFixture(),
    first = f.recorder();
  await first.start({ mode: 'campaign', levelId: 'first' });
  first.record({}, 120);
  f.offline(true);
  await first.finish();
  const name = [...f.values.keys()][0];
  [...f.runs.values()][0].status = 'finished';
  f.offline(false);
  const restored = f.recorder();
  await restored.recover();
  assert.equal(restored.status, 'expired');
  assert.equal(JSON.parse(f.values.get(name + ':synced')).result.reason, 'RUN_FINISHED');
  first.persist();
  assert.equal(f.values.has(name), false);
  f.calls.length = 0;
  await Promise.all([restored.recover(), first.finish()]);
  assert.deepEqual(f.calls, []);
  await restored.start({ mode: 'campaign', levelId: 'second' });
  assert.equal(f.runs.size, 2);
});

test('Night authoritative settlement wins over a stale shorter unfinished journal and terminal errors', async () => {
  for (const viaError of [false, true]) {
    const f = durableFixture(),
      first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    const run = [...f.runs.values()][0];
    run.seq = 3;
    run.status = 'finished';
    run.settlement = { accepted: true, fastestEligible: true };
    if (viaError) {
      const get = f.services.getRun;
      let once = true;
      f.services.getRun = async (input) => {
        if (once) {
          once = false;
          throw Object.assign(Error(), { code: 'RUN_FINISHED' });
        }
        return get(input);
      };
    }
    await first.recover();
    assert.equal(first.status, 'finished');
    assert.equal([...f.values.keys()].filter((key) => !key.endsWith(':synced')).length, 0);
    const marker = JSON.parse([...f.values.values()][0]);
    assert.equal(marker.result.accepted, true);
  }
});

test('Night terminal acknowledgement storage failures retain the journal until a durable retry', async () => {
  for (const silent of [false, true]) {
    const f = durableFixture(),
      first = f.recorder();
    await first.start({ mode: 'campaign', levelId: 'first' });
    first.record({}, 120);
    first.persist();
    const name = [...f.values.keys()][0],
      set = f.storage.setItem;
    [...f.runs.values()][0].status = 'finished';
    f.storage.setItem = (key, value) => {
      if (key.endsWith(':synced')) {
        if (silent) return;
        throw Error('quota');
      }
      return set(key, value);
    };
    await first.finish();
    assert.equal(first.status, 'expired', 'server-confirmed retirement is not a storage failure');
    assert.equal(f.values.has(name), true);
    assert.equal(f.values.has(name + ':synced'), false);
    f.storage.setItem = set;
    await f.recorder().recover();
    assert.equal(f.values.has(name), false);
    assert.equal(JSON.parse(f.values.get(name + ':synced')).result.reason, 'RUN_FINISHED');
  }
});
test('Night unavailable start is persisted before transport and retries the same request without bypassing time', async () => {
  const f = durableFixture();
  f.offline(true);
  const first = f.recorder();
  await first.start({ mode: 'campaign', levelId: 'first' });
  first.record({}, 120);
  await first.finish();
  assert.equal(first.status, 'pending-sync');
  assert.equal([...f.values.keys()].filter((k) => !k.endsWith(':synced')).length, 1);
  f.offline(false);
  f.ahead(true);
  await f.recorder().recover();
  assert.equal(new Set(f.requests).size, 1);
  assert.equal([...f.runs.values()][0].seq, 0);
  f.ahead(false);
  await f.recorder().recover();
  assert.equal([...f.runs.values()][0].settlement.accepted, true);
});
test('Night offline journal starts without a session, keeps its loadout and settles once after reconnecting', async () => {
  const f = durableFixture(),
    session = f.services.session,
    startRun = f.services.startRun,
    starts = [],
    settled = [];
  f.offline(true);
  f.services.session = async () => {
    throw Object.assign(Error(), { code: 'TAP_TIMEOUT' });
  };
  f.services.startRun = async (input) => {
    starts.push(structuredClone(input));
    return { ...(await startRun(input)), loadout: input.offline?.loadout };
  };
  f.services.finishRun = async () => ({
    accepted: true,
    offline: true,
    fastestEligible: false,
    status: 'credited',
    coins: 5,
    xp: 7,
  });
  const recorder = () =>
    createRunRecorder(f.services, {
      durable: { storage: f.storage },
      onSettled: (value) => settled.push(value),
    });
  const first = recorder(),
    loadout = { version: 'g', level: 3, effects: ['power'], skipped: ['x'] };
  assert.ok(await first.startOffline({ mode: 'level-1', levelId: '1', loadout }));
  assert.equal(first.status, 'offline');
  first.record({}, 120);
  await first.finish();
  assert.equal(first.status, 'offline', 'a host login timeout keeps waiting instead of failing');
  assert.deepEqual(starts, []);
  const [name] = [...f.values.keys()],
    journal = JSON.parse(f.values.get(name));
  assert.equal(journal.playerId, '');
  assert.deepEqual(journal.loadout, { ...loadout, skipped: [] });
  f.offline(false);
  f.services.session = session;
  const restored = recorder();
  await restored.recover();
  assert.equal(starts.length, 1);
  assert.equal(starts[0].playerId, 'pilot-a');
  assert.deepEqual(starts[0].offline, { loadout: { ...loadout, skipped: [] } });
  assert.equal(restored.status, 'offline-finished');
  assert.deepEqual(
    settled.map(({ playerId, active, result }) => [playerId, active, result.coins]),
    [['pilot-a', false, 5]],
  );
  assert.deepEqual(
    [...f.values.keys()].filter((key) => !key.endsWith(':synced')),
    [],
    'the pending journal is cleared once the server settles it',
  );
  await recorder().recover();
  assert.equal(starts.length, 1);
  assert.equal(settled.length, 1);
});
test('Night pending data stays with its owner and survives quota failure or malformed cache', async () => {
  const f = durableFixture(),
    first = f.recorder();
  await first.start({ mode: 'campaign', levelId: 'first' });
  first.record({}, 120);
  f.offline(true);
  await first.finish();
  f.offline(false);
  f.owner('pilot-b');
  const restored = f.recorder();
  await restored.recover();
  assert.equal(restored.status, 'identity-changed');
  assert.equal(f.values.size, 1);
  assert.equal([...f.runs.values()][0].seq, 0);
  f.owner('pilot-a');
  f.storage.setItem = () => {
    throw Error('quota');
  };
  const broken = f.recorder();
  await broken.recover();
  assert.equal(
    broken.status,
    'finished',
    'a complete saved journal can finish online despite new quota errors',
  );
  assert.equal([...f.runs.values()][0].seq, 1);
});
test('Night unfinished mission is never submitted as a completion on reload', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  await recorder.start({ mode: 'campaign', levelId: 'first' });
  recorder.record({}, 120);
  recorder.persist();
  await f.recorder().recover();
  assert.ok(!f.calls.includes('finish'));
});
test('Night rejects the Cocos no-op storage fallback instead of claiming progress is cached', async () => {
  const f = durableFixture();
  const storage = { length: 0, key() {}, getItem() {}, setItem() {}, removeItem() {} };
  const recorder = createRunRecorder(f.services, { durable: { storage } });
  assert.equal(await recorder.start({ mode: 'campaign', levelId: 'first' }), null);
  assert.equal(recorder.status, 'storage-unavailable');
  assert.equal(f.requests.length, 0);
});
test('Night retries do not retain abandoned journals or drop completed pending missions', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  for (let i = 0; i < 12; i++) {
    await recorder.start({ mode: 'campaign', levelId: 'first' });
    recorder.record({}, 120);
  }
  assert.equal([...f.values.keys()].filter((k) => !k.endsWith(':synced')).length, 1);
  f.offline(true);
  await recorder.finish();
  await recorder.start({ mode: 'campaign', levelId: 'second' });
  recorder.invalidate();
  const pending = [...f.values.entries()]
    .filter(([k]) => !k.endsWith(':synced'))
    .map(([, v]) => JSON.parse(v));
  assert(pending.some((run) => run.finishing));
  assert(pending.filter((run) => !run.finishing).every((run) => run.cancelPending));
});
test('Night lost start response retains its request until reload confirms cancellation', async () => {
  const f = durableFixture(),
    original = f.services.startRun;
  let lost = true;
  f.services.startRun = async (input) => {
    const run = await original(input);
    if (lost) {
      lost = false;
      throw Object.assign(Error(), { code: 'SERVICE_UNAVAILABLE' });
    }
    return run;
  };
  const recorder = f.recorder();
  await recorder.start({ mode: 'campaign', levelId: 'first' });
  const request = f.requests[0];
  recorder.invalidate();
  const journal = JSON.parse([...f.values.values()][0]);
  assert(journal.startAttempted && journal.cancelPending);
  assert.equal(journal.requestId, request);
  await f.recorder().recover();
  assert.equal(f.runs.size, 1);
  assert.equal(f.runs.get(request).status, 'finished');
  assert(f.requests.every((id) => id === request));
  assert(!f.calls.includes('append'));
  assert(!f.calls.includes('finish'));
  assert([...f.values.keys()].every((k) => k.endsWith(':synced')));
});
test('Night invalidation during start cancels the late run before replay, including a stale tab', async () => {
  const f = durableFixture(),
    gate = defer(),
    original = f.services.startRun;
  f.services.startRun = async (input) => {
    const run = await original(input);
    await gate.promise;
    return run;
  };
  const recorder = f.recorder(),
    starting = recorder.start({ mode: 'campaign', levelId: 'first' });
  await turn();
  recorder.invalidate();
  gate.resolve();
  assert.equal(await starting, null);
  await turn();
  assert.equal(f.calls.filter((c) => c === 'cancel').length, 1);
  assert(!f.calls.includes('append'));
  assert(!f.calls.includes('get'));
  await f.recorder().recover();
  assert.equal(f.calls.filter((c) => c === 'cancel').length, 1);
});
test('Night cancellation failures remain owner-bound and completed journals settle alongside them', async () => {
  const f = durableFixture(),
    recorder = f.recorder();
  await recorder.start({ mode: 'campaign', levelId: 'complete' });
  recorder.record({}, 120);
  f.offline(true);
  await recorder.finish();
  f.offline(false);
  await recorder.start({ mode: 'campaign', levelId: 'cancel' });
  f.offline(true);
  recorder.invalidate();
  await turn();
  const pending = [...f.values.values()].map((raw) => JSON.parse(raw));
  assert(pending.some((r) => r.finishing));
  assert(pending.some((r) => r.cancelPending));
  f.offline(false);
  f.owner('pilot-b');
  await f.recorder().recover();
  assert([...f.values.values()].some((v) => JSON.parse(v).cancelPending));
  f.owner('pilot-a');
  await f.recorder().recover();
  assert([...f.values.keys()].every((k) => k.endsWith(':synced')));
  const results = [...f.values.values()].map((v) => JSON.parse(v).result);
  assert(results.some((r) => r.accepted));
  assert(results.some((r) => r.reason === 'CANCELLED'));
});
test('Night expired cached identity remains recoverable when refresh is temporarily offline', async (t) => {
  const f = authFixture(t, {
    initial: JSON.stringify(credential('a', Date.now() - 1000, 'night-overwatch')),
  });
  f.respond = async () => {
    throw Error('offline');
  };
  const services = createGameServices({
    storage: globalThis.localStorage,
    gameId: 'night-overwatch',
    ruleVersion: 'v8',
  });
  const storage = durableFixture().storage;
  const recorder = createRunRecorder(services, { durable: { storage } });
  await recorder.start({ mode: 'campaign', levelId: 'first' });
  recorder.record({}, 120);
  await recorder.finish();
  assert.equal(recorder.status, 'pending-sync');
  const saved = JSON.parse(storage.getItem(storage.key(0)));
  assert.equal(saved.playerId, 'a');
  assert.equal(saved.finishing, true);
  assert.equal('token' in saved, false);
  assert.equal('refreshToken' in saved, false);
});
test('profile reads and updates reuse the same game-scoped owner', async (t) => {
  const f = authFixture(t, { initial: null });
  const api = createGameServices({ gameId: 'tower-brake' });
  await api.profile();
  await api.profile({ nickname: '旅人' });
  assert.equal(f.calls.filter((call) => call.url.endsWith('/sessions/guest')).length, 1);
  assert.equal(f.calls.at(-2).url, '/api/competition/v1/me');
  assert.equal(f.calls.at(-1).token, f.calls.at(-2).token);
  assert.deepEqual(f.calls.at(-1).body, { nickname: '旅人' });
});
test('Night cached account A cannot read or mutate assets using a newly selected account B', async (t) => {
  const f = authFixture(t, {
    initial: JSON.stringify(credential('a', Date.now() + 900000, 'night-overwatch')),
  });
  const api = createGameServices({ storage: globalThis.localStorage, gameId: 'night-overwatch' });
  await api.session();
  f.setStorage(JSON.stringify(credential('b', Date.now() + 900000, 'night-overwatch')));
  const before = f.calls.length;
  await assert.rejects(api.nightAssetCommand({ kind: 'checkin', requestId: 'intent-a' }, 'a'), {
    code: 'IDENTITY_CHANGED',
  });
  await assert.rejects(api.nightAssets('a'), { code: 'IDENTITY_CHANGED' });
  assert.equal(f.calls.length, before);
});
test('Night chat uses scoped credentials, bounded polling, stable intents and invitation generation', async (t) => {
  const f = authFixture(t, {
    initial: JSON.stringify(credential('a', Date.now() + 900000, 'night-overwatch')),
  });
  const api = createGameServices({ storage: globalThis.localStorage, gameId: 'night-overwatch' }),
    cursor = 'a'.repeat(64);
  await api.nightPresence('a');
  assert.equal(f.calls.at(-1).url, '/api/competition/v1/games/night-overwatch/presence');
  assert.deepEqual(f.calls.at(-1).body, {});
  await api.nightChat({ cursor, waitMs: 5000 }, 'a');
  assert.equal(
    f.calls.at(-1).url,
    '/api/competition/v1/games/night-overwatch/chat?cursor=' + cursor + '&waitMs=5000',
  );
  await api.sendNightChat({ requestId: 'stable-intent', text: '来一局', roomCode: '123456' }, 'a');
  assert.deepEqual(f.calls.at(-1).body, {
    requestId: 'stable-intent',
    text: '来一局',
    roomCode: '123456',
  });
  await api.reportNightChat({ id: '123', reason: '垃圾信息' }, 'a');
  assert.equal(f.calls.at(-1).url, '/api/competition/v1/games/night-overwatch/chat/report');
  await api.joinRoom({ code: '123456', createdAt: 1793580000000 });
  assert.deepEqual(f.calls.at(-1).body, { code: '123456', createdAt: 1793580000000 });
  assert(f.calls.every((c) => c.token === 'Bearer ' + 'a'.repeat(64)));
  f.setStorage(JSON.stringify(credential('b', Date.now() + 900000, 'night-overwatch')));
  const count = f.calls.length;
  await assert.rejects(api.sendNightChat({ requestId: 'stale-a', text: '旧草稿' }, 'a'), {
    code: 'IDENTITY_CHANGED',
  });
  await assert.rejects(api.nightChat({}, 'a'), { code: 'IDENTITY_CHANGED' });
  await assert.rejects(api.nightPresence('a'), { code: 'IDENTITY_CHANGED' });
  assert.equal(f.calls.length, count);
  await assert.rejects(createGameServices({ gameId: 'wulong-city' }).nightChat(), {
    code: 'GAME_UNAVAILABLE',
  });
  await assert.rejects(createGameServices({ gameId: 'wulong-city' }).nightPresence(), {
    code: 'GAME_UNAVAILABLE',
  });
});

test('Night chat rejects late account A responses after selecting account B', async (t) => {
  const f = authFixture(t, {
    initial: JSON.stringify(credential('a', Date.now() + 900000, 'night-overwatch')),
  });
  const api = createGameServices({ storage: globalThis.localStorage, gameId: 'night-overwatch' });
  f.respond = async () => {
    f.setStorage(JSON.stringify(credential('b', Date.now() + 900000, 'night-overwatch')));
    return { messages: [{ playerId: 'a', text: '迟到' }] };
  };
  await assert.rejects(api.sendNightChat({ requestId: 'a-intent', text: '旧草稿' }, 'a'), (error) =>
    ['IDENTITY_CHANGED', 'SESSION_CHANGED'].includes(error.code),
  );
});

test('shared development assets use each game scope and Night forwards its existing journal ID', async (t) => {
  const f = authFixture(t, {
    initial: JSON.stringify(credential('a', Date.now() + 900000, 'night-overwatch')),
  });
  const original = f.respond;
  f.respond = async (url, init) => {
    await original(url, init);
    return { playerId: 'a', coins: 25 };
  };
  const api = createGameServices({ storage: globalThis.localStorage, gameId: 'night-overwatch' });
  await api.nightAssetCommand(
    { kind: 'dev-adjust', requestId: 'same-id', coinsDelta: -7, xpDelta: 20 },
    'a',
  );
  assert.equal(f.calls.at(-1).url, '/api/competition/v1/games/night-overwatch/development/assets');
  assert.deepEqual(f.calls.at(-1).body, { requestId: 'same-id', deltas: { coins: -7, xp: 20 } });
  f.setStorage(JSON.stringify(credential('a', Date.now() + 900000, 'wulong-city')));
  const other = createGameServices({ gameId: 'wulong-city' });
  await other.adjustDevelopmentAssets({ requestId: 'other-id', deltas: { energy: 3 } }, 'a');
  assert.equal(f.calls.at(-1).url, '/api/competition/v1/games/wulong-city/development/assets');
  const before = f.calls.length;
  await assert.rejects(
    other.adjustDevelopmentAssets({ requestId: 'wrong-owner', deltas: { energy: 1 } }, 'b'),
    { code: 'IDENTITY_CHANGED' },
  );
  assert.equal(f.calls.length, before);
});
test('shared development mutations reject ownership changes and mismatched response owners', async (t) => {
  const f = authFixture(t),
    api = createGameServices({ gameId: 'tower-brake' });
  await api.session();
  f.respond = async () => ({ playerId: 'other' });
  await assert.rejects(
    api.adjustDevelopmentAssets({ requestId: 'id', deltas: { coins: 1 } }, 'a'),
    { code: 'IDENTITY_CHANGED' },
  );
  f.respond = async () => {
    f.setStorage(JSON.stringify(credential('b')));
    return { playerId: 'a' };
  };
  await assert.rejects(
    api.adjustDevelopmentAssets({ requestId: 'id', deltas: { coins: 1 } }, 'a'),
    { code: 'SESSION_CHANGED' },
  );
});
function recorderFixture(options = {}) {
  const calls = [],
    statuses = [];
  let count = 0;
  const services = {
    startRun: async () => ({ id: `run-${++count}`, seq: 0, seed: 42 }),
    appendFrames: async (input) => {
      calls.push(['append', structuredClone(input)]);
    },
    finishRun: async (input) => {
      calls.push(['finish', input]);
      return { accepted: true };
    },
    discardRun: (id) => calls.push(['discard', id]),
    ...options,
  };
  const recorder = createRunRecorder(services, {
    onStatus: (status) => statuses.push(status),
    startTimeoutMs: 15,
  });
  return { recorder, services, calls, statuses };
}
const credential = (letter = 'a', expiresAt = Date.now() + 900000, game = 'tower-brake') => ({
  userId: letter,
  playerId: letter,
  identityKind: 'guest',
  game,
  sessionId: `${letter.repeat(8)}-0000-4000-8000-000000000001`,
  token: letter.repeat(64),
  refreshToken: 'f'.repeat(64),
  refreshExpiresAt: Date.now() + 86400000,
  expiresAt,
  apiAuthority: `/api/competition/v1|h5||${game}`,
});
function authFixture(t, { initial = JSON.stringify(credential()), config = {} } = {}) {
  const old = Object.fromEntries(
    ['localStorage', '__competition', '__COMPETITION_CONFIG__', 'wx'].map((key) => [
      key,
      globalThis[key],
    ]),
  );
  t.after(() => Object.assign(globalThis, old));
  let storage = initial,
    sequence = 0;
  const calls = [],
    writes = [];
  globalThis.__COMPETITION_CONFIG__ = config;
  globalThis.localStorage = {
    getItem: () => storage,
    setItem: (_key, value) => {
      storage = value;
      writes.push(value);
    },
  };
  const fixture = {
    calls,
    writes,
    fresh: credential('c'),
    login: null,
    setStorage(value) {
      storage = value;
    },
    get storage() {
      return storage;
    },
    respond: async (url, init) => {
      calls.push({
        url,
        token: init.headers?.authorization,
        body: init.body ? JSON.parse(init.body) : undefined,
      });
      if (url.includes('/sessions/')) return fixture.login ? fixture.login() : fixture.fresh;
      if (url.endsWith('/runs')) return { id: 'run-' + ++sequence, version: 'v1' };
      if (url.endsWith('/finish')) return { accepted: true };
      if (url.includes('/rooms') || url.endsWith('/match')) return { code: 'ABCDEF123456' };
      return { identity: { kind: 'account' }, top: [], me: { rank: 1 } };
    },
  };
  t.mock.method(globalThis, 'fetch', async (url, init) => ({
    status: 200,
    json: async () => fixture.respond(url, init),
  }));
  return fixture;
}
test('Night authenticated retired old-version reads are allowed without allowing active or other-game roots', async (t) => {
  const owner = credential('a', Date.now() + 900000, 'night-overwatch');
  const f = authFixture(t, { initial: JSON.stringify(owner) }),
    api = createGameServices({
      storage: globalThis.localStorage,
      gameId: 'night-overwatch',
      ruleVersion: 'v12',
    });
  let remote = {
    id: 'retired-run',
    game: 'night-overwatch',
    version: 'v8',
    status: 'finished',
    settlement: null,
  };
  f.respond = async () => remote;
  assert.deepEqual(await api.getRun({ runId: remote.id, playerId: owner.playerId }), remote);
  remote = { ...remote, status: 'active' };
  await assert.rejects(api.getRun({ runId: remote.id, playerId: owner.playerId }), {
    code: 'RULE_VERSION_CHANGED',
  });
  assert.deepEqual(
    await api.getRun({ runId: remote.id, playerId: owner.playerId, version: 'v8' }),
    remote,
  );
  remote = { ...remote, status: 'finished', game: 'tower-brake' };
  await assert.rejects(api.getRun({ runId: remote.id, playerId: owner.playerId }), {
    code: 'RULE_VERSION_CHANGED',
  });
});

test('Only the upgraded flight client selects the new simulation on the wire', async (t) => {
  const gameId = 'vibeJam-myself-nullrange';
  const owner = credential('a', Date.now() + 900000, gameId);
  const f = authFixture(t, { initial: JSON.stringify(owner), config: { platform: 'h5' } });
  const headers = [];
  f.respond = async (_url, input) => {
    headers.push(input.headers['X-Game-Build']);
    return {};
  };
  for (const ruleVersion of ['nullrange-dogfight-v1', 'nullrange-dogfight-v2']) {
    const api = createGameServices({ gameId, ruleVersion });
    await api.metadata();
    await api.leaderboard({ boardId: 'campaign' });
  }
  assert.deepEqual(headers, [
    undefined,
    undefined,
    'nullrange-dogfight-v2',
    'nullrange-dogfight-v2',
  ]);
});
test('Night carries the stamped build on requests without weakening owner or version validation', async (t) => {
  const owner = credential('a', Date.now() + 900000, 'night-overwatch');
  const f = authFixture(t, {
    initial: JSON.stringify(owner),
    config: { platform: 'h5', release: { buildId: 'night-fixture' } },
  });
  const api = createGameServices({
    gameId: 'night-overwatch',
    ruleVersion: 'v9',
    storage: globalThis.localStorage,
  });
  const seen = [];
  f.respond = async (_url, input) => {
    seen.push(input);
    return input.body ? { id: 'old-run', version: JSON.parse(input.body).version } : {};
  };
  await api.metadata();
  await api.startRun({
    mode: 'campaign',
    requestId: 'original',
    playerId: owner.playerId,
    version: 'v8',
  });
  assert(seen.every((input) => input.headers['X-Game-Build'] === 'night-fixture'));
  assert.equal(JSON.parse(seen[1].body).version, 'v8');
  await assert.rejects(api.startRun({ mode: 'campaign', playerId: 'other', version: 'v8' }), {
    code: 'IDENTITY_CHANGED',
  });
  await assert.rejects(api.startRun({ mode: 'campaign', version: '../rule' }), {
    code: 'RULE_VERSION_CHANGED',
  });
});

test('first guest reads and writes automatically share one scoped credential', async (t) => {
  const f = authFixture(t, { initial: null }),
    api = createGameServices({ gameId: 'tower-brake', ruleVersion: 'v1' });
  for (const operation of [
    () => api.metadata(),
    () => api.identity(),
    () => api.listBoards(),
    () => api.leaderboard({ boardId: 'endless' }),
    () => api.startRun({ mode: 'endless' }),
    () => api.createRoom(),
  ])
    await operation();
  assert.equal(f.calls.filter((c) => c.url.includes('/sessions/guest')).length, 1);
  assert(
    f.calls
      .filter((c) => !c.url.includes('/sessions/'))
      .every((c) => c.token === 'Bearer ' + 'c'.repeat(64)),
  );
  const same = createGameServices({ gameId: 'tower-brake', ruleVersion: 'v1' });
  await same.session();
  assert.equal(f.calls.filter((c) => c.url.includes('/sessions/')).length, 1);
  f.fresh = credential('d', Date.now() + 900000, 'cage-rescue');
  const other = createGameServices({ gameId: 'cage-rescue' });
  assert.equal((await other.session()).userId, 'd');
});
test('switching accounts rejects old runs and rooms before sending any mutation', async (t) => {
  const f = authFixture(t),
    api = createGameServices({ gameId: 'tower-brake', ruleVersion: 'v1' });
  const run = await api.startRun({ mode: 'endless' }),
    room = await api.createRoom();
  f.setStorage(JSON.stringify(credential('b')));
  const count = f.calls.length;
  await assert.rejects(api.appendFrames({ runId: run.id, seq: 1, frames: [] }), {
    code: 'SESSION_CHANGED',
  });
  await assert.rejects(api.roomAction({ code: room.code, operation: 'rematch' }), {
    code: 'SESSION_CHANGED',
  });
  assert.equal(f.calls.length, count);
});

test('Bund separates single roll and duel versions and pins new requests to the active photographer', async (t) => {
  const gameId = 'travel-bund';
  const user = (id) => JSON.stringify(credential(id, Date.now() + 900000, gameId));
  const f = authFixture(t, { initial: user('a') });
  const api = createGameServices({
    gameId,
    ruleVersion: 'v1',
    multiplayerVersion: 'bund-race-v1',
    sessionOwner: () => 'a',
  });
  await api.startRun({ mode: 'campaign', levelId: '1', playerId: 'a' });
  assert.equal(f.calls.at(-1).body.version, 'v1');
  await api.match({ mode: 'sprint', recover: true });
  assert.deepEqual(f.calls.at(-1).body, { mode: 'sprint', version: 'bund-race-v1', recover: true });
  f.setStorage(user('b'));
  const n = f.calls.length;
  await assert.rejects(api.listRooms(), { code: 'IDENTITY_CHANGED' });
  await assert.rejects(api.createRoom(), { code: 'IDENTITY_CHANGED' });
  await assert.rejects(api.startRun({ mode: 'campaign', levelId: '1', playerId: 'a' }), {
    code: 'IDENTITY_CHANGED',
  });
  assert.equal(f.calls.length, n);
});

test('match retries retain the queue owner and a matched room can be cancelled', async (t) => {
  const f = authFixture(t),
    api = createGameServices({ gameId: 'tower-brake' });
  const room = await api.match();
  await api.match();
  assert(
    f.calls
      .filter((call) => call.url.endsWith('/match'))
      .every((call) => call.token === 'Bearer ' + 'a'.repeat(64)),
  );
  f.setStorage(JSON.stringify(credential('b')));
  const count = f.calls.length;
  await assert.rejects(api.match(), { code: 'SESSION_CHANGED' });
  assert.equal(f.calls.length, count);
  f.setStorage(JSON.stringify(credential('a')));
  await api.roomAction({ code: room.code, operation: 'leave' });
  assert(f.calls.at(-1).url.endsWith('/rooms/ABCDEF123456/leave'));
});
test('late room and run responses cannot populate caches after logout', async (t) => {
  const f = authFixture(t),
    gate = defer(),
    api = createGameServices({ gameId: 'tower-brake', ruleVersion: 'v1' });
  const respond = f.respond;
  f.respond = (url, init) => (url.endsWith('/rooms') ? gate.promise : respond(url, init));
  const pending = api.createRoom();
  await turn();
  await api.logout();
  gate.resolve({ code: 'ABCDEF123456' });
  await assert.rejects(pending, { code: 'SESSION_CHANGED' });
  assert.equal(f.storage, '');
});
test('journal preserves zero-tick actions, compresses held input and finishes once', async () => {
  const { recorder, calls } = recorderFixture();
  assert.equal((await recorder.start({ mode: 'campaign', levelId: 'first' })).seed, 42);
  recorder.record({ rotation: 1 }, 0);
  recorder.record({ brake: true }, 0);
  recorder.record({}, 1);
  recorder.record({}, 1);
  const first = recorder.finish(),
    second = recorder.finish();
  assert.equal(first, second);
  assert.deepEqual(await first, { accepted: true });
  assert.deepEqual(calls[0][1].frames, [
    { input: { rotation: 1 }, ticks: 0 },
    { input: { brake: true }, ticks: 0 },
    { input: {}, ticks: 2 },
  ]);
  assert.equal(calls.filter(([kind]) => kind === 'finish').length, 1);
});
test('finishing result survives immediate next run without overwriting its status', async () => {
  const gate = defer();
  const { recorder, calls, statuses } = recorderFixture({
    appendFrames: async (input) => {
      calls.push(['append', input]);
      await gate.promise;
    },
  });
  await recorder.start({ mode: 'endless' });
  recorder.record({}, 1);
  const done = recorder.finish();
  await recorder.start({ mode: 'endless' });
  gate.resolve();
  assert.deepEqual(await done, { accepted: true });
  assert.equal(calls.find(([kind]) => kind === 'finish')[1].runId, 'run-1');
  assert.equal(recorder.status, 'recording');
  assert.equal(statuses.at(-1), 'recording');
});
test('timeout and cancellation discard late runs; practice creates no run', async () => {
  const gate = defer();
  const { recorder, calls } = recorderFixture({ startRun: () => gate.promise });
  assert.equal(await recorder.start({ mode: 'endless' }), null);
  gate.resolve({ id: 'late', seed: 123 });
  await turn();
  assert(calls.some(([kind, id]) => kind === 'discard' && id === 'late'));
  assert.equal(recorder.status, 'unavailable');
  assert.equal(await recorder.start({ mode: 'endless', practice: true }), null);
  assert.equal(recorder.status, 'practice');
});
test('temporary network retry preserves sequence and payload; expired identity is never retried', async () => {
  let attempts = 0;
  const requests = [];
  const { recorder } = recorderFixture({
    appendFrames: async (input) => {
      requests.push(structuredClone(input));
      if (++attempts === 1)
        throw Object.assign(new Error('offline'), { code: 'SERVICE_UNAVAILABLE' });
    },
  });
  await recorder.start({ mode: 'endless' });
  recorder.record({}, 1);
  await recorder.finish();
  assert.deepEqual(requests[0], requests[1]);
  const expired = recorderFixture({
    appendFrames: async () => {
      attempts++;
      throw Object.assign(new Error('expired'), { code: 'SESSION_EXPIRED' });
    },
  });
  await expired.recorder.start({ mode: 'endless' });
  expired.recorder.record({}, 1);
  assert.equal(await expired.recorder.finish(), null);
  assert.equal(attempts, 3);
  assert.equal(expired.recorder.status, 'unavailable');
});
test('a blocked network has a bounded journal and cannot retain an endless history', async () => {
  const gate = defer();
  const { recorder } = recorderFixture({ appendFrames: () => gate.promise });
  await recorder.start({ mode: 'endless' });
  for (let index = 0; index < 2500; index++) recorder.record({ rotation: index }, 0);
  assert.equal(recorder.status, 'unavailable');
  assert.equal(await recorder.finish(), null);
  gate.resolve();
  await turn();
  assert.equal(recorder.status, 'unavailable');
});

test('cached credentials cannot bypass missing native configuration', async (t) => {
  const fixture = authFixture(t, {
    initial: JSON.stringify(credential('a')),
    config: { platform: 'wechat', appId: 'wx-test' },
  });
  await assert.rejects(
    createGameServices({ gameId: 'tower-brake', ruleVersion: 'v1' }).startRun({ mode: 'endless' }),
    { code: 'PLATFORM_LOGIN_UNAVAILABLE' },
  );
  assert.equal(fixture.calls.length, 0);
});
test('ranked start binds the artifact version and rejects incompatible or missing server versions before uploads', async (t) => {
  for (const [client, server] of [
    ['v1', 'v1'],
    ['v1', 'v2'],
    ['v2', 'v1'],
    ['v1', undefined],
    ['v1', ''],
    ['v1', null],
  ])
    await t.test(`${client}/${server}`, async (t) => {
      const fixture = authFixture(t);
      const respond = fixture.respond;
      fixture.respond = async (url, init) => ({
        ...(await respond(url, init)),
        ...(url.endsWith('/runs') ? { version: server, seed: 73 } : {}),
      });
      const services = createGameServices({ gameId: 'tower-brake', ruleVersion: client });
      const statuses = [];
      const recorder = createRunRecorder(services, { onStatus: (status) => statuses.push(status) });
      const run = await recorder.start({ mode: 'campaign', levelId: 'first-brake' });
      assert.deepEqual(fixture.calls.at(-1).body, {
        board: 'campaign',
        levelId: 'first-brake',
        version: client,
      });
      recorder.record({ rotation: 0.2 }, 0);
      if (client === server) {
        assert.equal(run.seed, 73);
        assert.deepEqual(await recorder.finish(), { accepted: true });
        assert.equal(recorder.status, 'finished');
        assert.ok(fixture.calls.some(({ url }) => url.endsWith('/actions')));
        assert.ok(fixture.calls.some(({ url }) => url.endsWith('/finish')));
      } else {
        assert.equal(run, null);
        assert.equal(recorder.status, 'update-required');
        assert.ok(!statuses.includes('recording'));
        assert.equal(await recorder.finish(), null);
        await assert.rejects(services.finishRun({ runId: 'run-1', seq: 0 }), {
          code: 'SESSION_EXPIRED',
        });
        assert.ok(!fixture.calls.some(({ url }) => /\/(actions|finish)$/.test(url)));
      }
    });
});

test('missing artifact versions cannot start ranked runs while authenticated reads and local practice remain available', async (t) => {
  for (const ruleVersion of [undefined, null, '', 1])
    await t.test(String(ruleVersion), async (t) => {
      const fixture = authFixture(t);
      const services = createGameServices({ gameId: 'tower-brake', ruleVersion });
      assert.equal((await services.identity()).kind, 'account');
      const recorder = createRunRecorder(services);
      assert.equal(await recorder.start({ mode: 'endless' }), null);
      assert.equal(recorder.status, 'update-required');
      recorder.record({}, 600);
      assert.equal(await recorder.finish(), null);
      assert.equal(await recorder.start({ mode: 'endless', practice: true }), null);
      assert.equal(recorder.status, 'practice');
      assert.ok(fixture.calls.every(({ body }) => body === undefined));
    });
});

test('new client handles pre-handshake strict servers and explicit version rejection without retry or upload', async (t) => {
  for (const code of ['INVALID_INPUT', 'RULE_VERSION_CHANGED'])
    await t.test(code, async (t) => {
      const fixture = authFixture(t, { initial: JSON.stringify(credential('a')) });
      t.mock.method(globalThis, 'fetch', async (url, init) => {
        await fixture.respond(url, init);
        return {
          status: code === 'INVALID_INPUT' ? 422 : 409,
          json: async () => ({ error: code }),
        };
      });
      const recorder = createRunRecorder(
        createGameServices({ gameId: 'tower-brake', ruleVersion: 'v2' }),
      );
      assert.equal(await recorder.start({ mode: 'endless' }), null);
      assert.equal(recorder.status, 'update-required');
      recorder.record({}, 600);
      assert.equal(await recorder.finish(), null);
      assert.equal(fixture.calls.length, 1);
    });
});

test('late version rejection cannot overwrite a newer recording or a timed out local run', async () => {
  for (const timeout of [false, true]) {
    let reject;
    const late = new Promise((_resolve, fail) => {
      reject = fail;
    });
    let starts = 0;
    const { recorder } = recorderFixture({
      startRun: () => (++starts === 1 ? late : Promise.resolve({ id: 'new', seed: 42 })),
    });
    const first = recorder.start({ mode: 'endless' });
    await turn();
    if (timeout) assert.equal(await first, null);
    else await recorder.start({ mode: 'endless' });
    reject(Object.assign(new Error('old version'), { code: 'RULE_VERSION_CHANGED' }));
    assert.equal(await first, null);
    assert.equal(recorder.status, timeout ? 'unavailable' : 'recording');
  }
});

test('lobby SDK preserves passwords in POST bodies, renews leases, rotates connections and reads history', async (t) => {
  const f = authFixture(t),
    api = createGameServices({ gameId: 'tower-brake' });
  const base = f.respond;
  f.respond = async (url, init) => {
    const result = await base(url, init);
    if (url.endsWith('/rooms') && init.body) return { code: '123456', leaseId: 'lease-1' };
    if (url.endsWith('/connect')) return { code: '123456', leaseId: 'lease-2' };
    return result;
  };
  await api.listRooms();
  assert.equal(f.calls.at(-1).body, undefined);
  await api.createRoom({ mode: 'friend', visibility: 'private', password: 'four' });
  assert.deepEqual(f.calls.at(-1).body, {
    mode: 'friend',
    visibility: 'private',
    password: 'four',
  });
  await api.getRoom({ code: '123456' });
  assert(f.calls.at(-1).url.endsWith('/rooms/123456?leaseId=lease-1'));
  await api.connectRoom({ code: '123456' });
  assert.deepEqual(f.calls.at(-1).body, {});
  await api.roomAction({
    code: '123456',
    operation: 'actions',
    body: { seq: 1, action: { commands: [] } },
  });
  assert.equal(f.calls.at(-1).body.leaseId, 'lease-2');
  await api.joinRoom({ code: '654321', password: 'secret' });
  assert.deepEqual(f.calls.at(-1).body, { code: '654321', password: 'secret' });
  await api.spectateRoom({ code: '654321', password: 'secret' });
  assert(f.calls.at(-1).url.endsWith('/rooms/654321/spectate'));
  assert.deepEqual(f.calls.at(-1).body, { password: 'secret' });
  await api.history({ cursor: 'opaque+/' });
  assert(f.calls.at(-1).url.endsWith('/history?cursor=opaque%2B%2F'));
  assert(f.calls.every((call) => !call.url.includes('secret')));
});
test('updateProfile returns /me and updates the scoped identity cache', async (t) => {
  const f = authFixture(t),
    api = createGameServices({ gameId: 'tower-brake' }),
    base = f.respond;
  f.respond = async (url, init) => {
    const result = await base(url, init);
    return url.endsWith('/me')
      ? { ...credential(), nickname: '夜航玩家', name: '夜航玩家', profileUpdatedAt: 100 }
      : result;
  };
  assert.equal((await api.updateProfile({ nickname: '夜航玩家' })).nickname, '夜航玩家');
  assert.equal((await api.session()).nickname, '夜航玩家');
});
