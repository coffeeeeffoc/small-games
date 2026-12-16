import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import * as engine from '../engine.mjs';
import * as levels from '../levels.mjs';
import * as progress from '../progress.mjs';
import * as journal from '../assets/scripts/Journal.ts';
import { Keepsakes, nativeStore } from '../assets/scripts/Keepsakes.ts';

const source = stripTypeScriptTypes(
  (await readFile(new URL('../assets/scripts/TowerBrake.ts', import.meta.url), 'utf8'))
    .replace(/^import [\s\S]*?from '[^']+';\s*/gm, '')
    .replace(/^@ccclass[^\n]*\n/gm, '')
    .replace(/@property\(Material\)\s*/g, ''),
).replace('export class TowerBrake', 'class TowerBrake');
function harness(port) {
  let invalidated = 0;
  const environment = {
    SmallGamesRewardAds: port,
    document: { removeEventListener() {} },
    __towerHost: {
      invalidate() {
        invalidated++;
      },
      finish() {},
      start(options) {
        this.run = options;
      },
      record() {},
    },
  };
  const bindings = {
    ...engine,
    ...levels,
    ...progress,
    ...journal,
    nativeStore,
    globalThis: environment,
    Component: class {},
    _decorator: {},
    input: { off() {} },
    Input: { EventType: {} },
    game: { off() {} },
    Game: {},
    view: { off() {} },
  };
  const Controller = new Function(...Object.keys(bindings), source + ';return TowerBrake;')(
    ...Object.values(bindings),
  );
  const c = new Controller();
  c.state = engine.createGame(levels.LEVELS[0]);
  c.state.paused = true;
  c.state.charge = 0;
  c.progress = progress.readProgress(null);
  c.screen = 'paused';
  c.ui = { dispose() {} };
  c.world = { dispose() {}, bump() {}, update() {} };
  c.ui.background = () => {};
  c.keeps = new Keepsakes();
  c.music = { pause() {}, stop() {} };
  c.storage = { setItem() {} };
  c.draw = () => {};
  c.windAudio = { stop() {} };
  return { c, environment, invalidated: () => invalidated };
}
function deferred() {
  let resolve,
    calls = 0,
    cancelled = 0;
  return {
    available: true,
    offer() {
      calls++;
      return new Promise((r) => (resolve = r));
    },
    cancel() {
      cancelled++;
    },
    finish(status) {
      resolve({ status });
    },
    get calls() {
      return calls;
    },
    get cancelled() {
      return cancelled;
    },
  };
}
test('refill is once per paused empty run, keeps checkpoint and excludes both campaign record kinds', () => {
  const s = engine.createGame(levels.LEVELS[0]);
  assert.equal(engine.refillBrake(s), false);
  s.charge = 0;
  assert.equal(engine.refillBrake(s), false);
  s.paused = true;
  const checkpoint = structuredClone(s.lastCheckpoint);
  assert.equal(engine.refillBrake(s), true);
  assert.equal(s.charge, 1);
  assert.equal(s.paused, true);
  assert.deepEqual(s.lastCheckpoint, checkpoint);
  s.charge = 0;
  assert.equal(engine.refillBrake(s), false);
  for (const continued of [false, true]) {
    const p = progress.readProgress(null);
    progress.recordWin(p, 0, levels.LEVELS[0].id, { ...s, elapsed: 10, continued });
    assert.equal(p.unlocked, 2);
    assert.deepEqual(p.best, {});
    assert.deepEqual(p.continuedBest, {});
  }
  s.status = 'lost';
  s.paused = false;
  assert.equal(engine.resumeCheckpoint(s), true);
  assert.equal(s.rewardRefillUsed, true);
});
test('completed refill stays paused, invalidates host and never records an assisted endless best', async () => {
  const port = deferred(),
    { c, invalidated } = harness(port);
  const pending = c.requestRefill();
  c.action('reward-refill');
  c.hide();
  assert.equal(port.calls, 1);
  assert.equal(port.cancelled, 0);
  port.finish('completed');
  await pending;
  assert.equal(c.state.charge, 1);
  assert.equal(c.screen, 'paused');
  assert.equal(invalidated(), 1);
  c.state.charge = 0;
  await c.requestRefill();
  assert.equal(port.calls, 1);
  c.state.mode = 'endless';
  c.state.totalFloors = 100;
  c.state.status = 'lost';
  c.finish();
  assert.equal(c.progress.endlessBest, 0);
});
test('unavailable, dismissed, failed and thrown offers do not grant or consume refill', async () => {
  for (const port of [
    undefined,
    { available: false },
    ...['dismissed', 'failed', 'unavailable'].map((status) => ({
      available: true,
      offer: async () => ({ status }),
    })),
    {
      available: true,
      offer: async () => {
        throw Error('offline');
      },
    },
  ]) {
    const { c } = harness(port);
    await c.requestRefill();
    assert.equal(c.state.charge, 0);
    assert.equal(c.state.rewardRefillUsed, false);
    assert.equal(c.rewardPending, false);
    assert.equal(c.screen, 'paused');
  }
});
test('cancel, navigation, restart, pagehide and destruction reject late completion', async () => {
  for (const exit of [
    (c) => c.action('reward-cancel'),
    (c) => c.action('home'),
    (c) => c.action('resume'),
    (c) => c.beginRun(0),
    (c) => c.pageHide(),
    (c) => c.onDestroy(),
  ]) {
    const port = deferred(),
      { c } = harness(port),
      old = c.state;
    const pending = c.requestRefill();
    await exit(c);
    port.finish('completed');
    await pending;
    assert.equal(old.rewardRefillUsed, false);
    assert.equal(c.state.rewardRefillUsed, false);
    assert.equal(port.cancelled, 1);
  }
});

test('all six aids debit once, apply their actual effects and cannot write a ranked best', async () => {
  for (const { id } of journal.ITEMS) {
    const { c, environment } = harness();
    c.keeps.value.items[id] = 1;
    c.equipped = id;
    await c.beginRun(0);
    assert.equal(c.trip.aid, id);
    assert.equal(c.keeps.value.items[id], 0);
    assert.equal(c.equipped, '');
    assert.equal(environment.__towerHost.run.practice, true);
    if (id === 'shield') assert.equal(c.state.shield, true);
    if (id === 'feather') assert.equal(c.state.slowLeft, 5);
    if (id === 'time' || id === 'chime') {
      c.action('brake');
      assert.equal(c.state.brakeLeft, id === 'time' ? 1.15 : 0.8);
      if (id === 'chime') {
        for (let i = 0; i < 13; i++) c.update(0.1);
        assert.equal(c.state.charge, 1);
        c.action('brake');
        for (let i = 0; i < 9; i++) c.update(0.1);
        assert.equal(c.state.charge, 0);
      }
    }
    if (id === 'spring') {
      c.state.v = 0;
      c.action('leap');
      assert.equal(c.state.leapReady, true);
      c.state.v = 0;
      c.action('leap');
      assert.equal(c.state.leapReady, false);
    }
    Object.assign(c.state, { status: 'won', passes: 10, bells: 3, elapsed: 15 });
    c.finish();
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(c.earned.coins, 40 + 9 + 74 + (id === 'magnet' ? 40 : 0));
    assert.equal(c.progress.unlocked, 2);
    assert.deepEqual(c.progress.best, {});
    assert.deepEqual(c.progress.continuedBest, {});
    await c.beginRun(0);
    assert.equal(environment.__towerHost.run.practice, false);
    assert.equal(c.trip.aid, '');
    assert.equal(c.keeps.value.items[id], 0);
  }
});
test('practice and challenges skip a selected aid; empty bag cannot start an assisted run', async () => {
  const { c } = harness();
  c.equipped = 'shield';
  c.keeps.value.items.shield = 1;
  for (const [practice, challenge] of [
    [true, false],
    [false, true],
  ]) {
    await c.beginRun(0, false, practice, challenge);
    assert.equal(c.trip, undefined);
    assert.equal(c.equipped, 'shield');
    assert.equal(c.keeps.value.items.shield, 1);
    assert.ok(!c.state.shield);
    Object.assign(c.state, { status: 'won', passes: 24 });
    c.finish();
    assert.equal(c.keeps.value.coins, 0);
    assert.equal(c.progress.unlocked, 1);
  }
  c.keeps.value.items.shield = 0;
  await c.beginRun(0);
  assert.equal(c.screen, 'home');
  assert.equal(c.equipped, '');
  assert.equal(c.trip, undefined);
});
test('a conflicting settlement can be retried once without reversing a purchase or paying a different companion', async () => {
  const { c } = harness();
  const latest = journal.readJournal(null);
  latest.friends.push('tuantuan');
  latest.actor = 'tuantuan';
  let stored = JSON.stringify(latest);
  c.keeps.store = {
    readJournal: async () => stored,
    writeJournal: async (next, expected) => {
      if (stored !== expected) return false;
      stored = next;
      return true;
    },
  };
  await c.beginRun(0);
  Object.assign(c.state, { status: 'lost', passes: 4, bells: 0, elapsed: 4 });
  c.finish();
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(c.receiptError);
  assert.equal(c.keeps.value.coins, 0);
  c.action('retry-receipt');
  c.action('retry-receipt');
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(c.receiptError, '');
  assert.equal(c.keeps.value.coins, 16);
  assert.equal(c.keeps.value.actor, 'tuantuan');
  assert.equal(c.keeps.value.bond.lili, 20);
  assert.equal(c.keeps.value.bond.tuantuan, 0);
  assert.deepEqual(c.keeps.value, JSON.parse(stored));
});

test('an upgraded feather cannot lose remaining seconds by collecting a normal slow pickup', async () => {
  const { c } = harness();
  c.progress.unlocked = 17;
  c.keeps.value.bond.lili = 1e5;
  c.keeps.value.items.feather = 1;
  c.equipped = 'feather';
  await c.beginRun(16);
  assert.equal(c.state.slowLeft, 10);
  c.windup = 0;
  const state = c.state;
  const layer = state.level.layers.find((l) => l.pickup === 'slow');
  assert.ok(layer);
  Object.assign(state, {
    nextLayer: layer.index,
    slowLeft: 6,
    v: 180,
    y: layer.y - state.ballRadius - 0.02,
  });
  const rotation = engine.getLanding(state).rotationToGap;
  assert.ok(engine.rotate(state, rotation));
  c.update(0.02);
  assert.equal(state.nextLayer, layer.index + 1);
  assert.ok(state.slowLeft > 5.96 && state.slowLeft < 6, 'preserve longer pickup time');
});

test('a native development package without the H5 dev panel cannot save, earn, submit or run ads', async () => {
  const port = deferred(),
    { c, environment } = harness(port);
  let writes = 0;
  c.storage = {
    getItem: () => null,
    setItem: () => {
      writes++;
    },
  };
  environment.__SMALL_GAMES_BUILD__ = { type: 'development' };
  c.isValid = true;
  c.book = {};
  await c.loadProgress();
  assert.equal(c.development, true);
  assert.equal(c.adsAvailable, false);
  assert.ok(c.keeps.preview);
  await c.keeps.do({ type: 'checkin' });
  c.save();
  c.screen = 'mail';
  await c.requestGift();
  await c.beginRun(0);
  assert.equal(environment.__towerHost.run.practice, true);
  assert.equal(c.trip, undefined);
  assert.equal(port.calls, 0);
  assert.equal(writes, 0);
  environment.SmallGamesDev = { isEnabled: () => true };
  for (const type of ['test', 'production']) {
    environment.__SMALL_GAMES_BUILD__ = { type };
    assert.equal(c.development, false);
  }
});
test('temporary storage hides the daily video transaction', async () => {
  const port = deferred(),
    { c } = harness(port);
  c.screen = 'mail';
  c.keeps.temporary = true;
  await c.requestGift();
  assert.equal(port.calls, 0);
  assert.equal(c.keeps.value.video, false);
});
