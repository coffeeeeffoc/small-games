import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import { active, reason } from '../assets/scripts/Harbor.ts';
import * as simulation from '../assets/scripts/core/simulation.ts';
import * as progress from '../assets/scripts/core/progress.ts';
import { pilot, compare } from '../assets/scripts/core/race.ts';
import * as route from '../assets/scripts/core/route.ts';
const compile = async (file, name, bindings) => {
  const source = stripTypeScriptTypes(
    (await readFile(new URL(file, import.meta.url), 'utf8')).replace(
      /^import [\s\S]*?from '[^']+';\s*/gm,
      '',
    ),
  ).replace(/^export /gm, '');
  return new Function(...Object.keys(bindings), source + `;return ${name};`)(
    ...Object.values(bindings),
  );
};
// Menus references the Cocos controller by type. Load its real page logic in the same Node harness.
const preparePage = await compile('../assets/scripts/Menus.ts', 'preparePage', { reason });

async function harness(port) {
  const events = new Map(),
    listeners = new Map(),
    viewEvents = new Map();
  const environment = {
    SmallGamesRewardAds: port,
    addEventListener: (key, fn) => events.set(key, fn),
    removeEventListener() {},
    document: {
      hidden: false,
      body: { dataset: {} },
      addEventListener: (key, fn) => listeners.set(key, fn),
      removeEventListener() {},
    },
  };
  const inputEvents = new Map();
  const cc = {
    input: { on: (key, fn) => inputEvents.set(key, fn), off() {} },
    Input: {
      EventType: Object.fromEntries(
        ['TOUCH_START', 'TOUCH_MOVE', 'TOUCH_END', 'TOUCH_CANCEL', 'KEY_DOWN'].map((k) => [k, k]),
      ),
    },
    view: { on: (key, fn) => viewEvents.set(key, fn), off: (key) => viewEvents.delete(key) },
    game: { on() {}, off() {} },
    Game: {},
  };
  const Controller = await compile('../assets/scripts/ChaseGame.ts', 'ChaseGame', {
    ...simulation,
    ...progress,
    ...route,
    pilot,
    compare,
    active,
    preparePage,
    globalThis: environment,
    cc,
  });
  const c = Object.create(Controller.prototype);
  Object.assign(c, {
    run: simulation.createRun(),
    progress: progress.freshProgress(),
    screen: 'paused',
    disposed: false,
    rewardToken: 0,
    rewardPending: false,
    rewardPort: null,
    removers: [],
    hud: { key: '', destroy() {} },
    world: { reset() {}, destroy() {} },
    sound: { stop() {}, node: { destroy() {} } },
    play() {},
    persist() {},
  });
  simulation.pauseRun(c.run);
  c.installInput();
  return { c, events, listeners, viewEvents, inputEvents, cc, environment };
}

test('a late disabled response refreshes local tips and closes online-only pages', async () => {
  const { c } = await harness();
  c.harbor = {
    async connect() {
      this.serviceClosed = true;
    },
  };
  c.home = () => {
    c.screen = 'home';
  };
  for (const id of ['mail', 'friends', 'board', 'profile', 'tasks']) {
    c.screen = id;
    c.page = { id };
    c.guide = '正在联网';
    await c.openArchive();
    if (id === 'mail' || id === 'friends') assert.equal(c.screen, 'home');
    else {
      assert.equal(c.screen, id);
      assert.ok(c.guide && !/在线|联网|云端/.test(c.guide));
    }
  }
});

test('swipes trigger at threshold before release, once per touch, and cancel clears pending input', async () => {
  const { c, inputEvents } = await harness();
  Object.assign(c, {
    screen: 'running',
    activeTouch: null,
    startPoint: null,
    pressed: null,
    height: 844,
  });
  simulation.resumeRun(c.run);
  c.hud.at = () => null;
  const actions = [];
  c.action = (action) => actions.push(action);
  const event = (x, y, id = 1) => ({ getID: () => id, getUILocation: () => ({ x, y: 844 - y }) });
  const send = (type, x, y, id) => inputEvents.get(type)(event(x, y, id));
  send('TOUCH_START', 200, 500);
  send('TOUCH_MOVE', 210, 500);
  assert.deepEqual(actions, []);
  send('TOUCH_MOVE', 240, 500, 2);
  assert.deepEqual(actions, []);
  send('TOUCH_MOVE', 240, 500);
  assert.deepEqual(actions, ['right']);
  send('TOUCH_MOVE', 290, 500);
  send('TOUCH_END', 290, 500);
  assert.deepEqual(actions, ['right']);
  send('TOUCH_START', 200, 500);
  send('TOUCH_CANCEL', 200, 500);
  send('TOUCH_END', 200, 430);
  assert.deepEqual(actions, ['right']);
  send('TOUCH_START', 200, 500);
  send('TOUCH_END', 200, 430);
  assert.deepEqual(actions, ['right', 'jump']);
  const commands = [];
  c.command = (id) => commands.push(id);
  c.hud.at = () => ({ id: 'pause' });
  send('TOUCH_START', 200, 500);
  send('TOUCH_MOVE', 240, 500);
  assert.deepEqual(commands, []);
  send('TOUCH_END', 240, 500);
  assert.deepEqual(commands, ['pause']);
  assert.deepEqual(actions, ['right', 'jump']);
});
test('resize updates render-buffer cameras as well as CSS-sized HUD geometry', async () => {
  const { c, cc, environment } = await harness();
  const calls = [];
  environment.document.getElementById = () => ({
    width: 640,
    height: 1136,
    clientWidth: 320,
    clientHeight: 568,
  });
  cc.ResolutionPolicy = { SHOW_ALL: 2 };
  cc.view.setDesignResolutionSize = (...args) => calls.push(['design', ...args]);
  cc.director = { root: { resize: (...args) => calls.push(['buffer', ...args]) } };
  c.hud.resize = (...args) => calls.push(['hud', ...args]);
  c.resize();
  assert.deepEqual(calls, [
    ['design', 390, 692.25, 2],
    ['buffer', 640, 1136],
    ['hud', 390, 692.25],
  ]);
});
test('engine viewport resize reapplies HUD geometry and is removed on disposal', async () => {
  const { c, viewEvents } = await harness();
  let resized = 0;
  c.resize = () => resized++;
  viewEvents.get('canvas-resize')();
  assert.equal(resized, 1);
  c.destroy();
  assert.equal(viewEvents.has('canvas-resize'), false);
});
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
const obstacle = (type) => ({
  id: type,
  at: 2,
  lane: 1,
  type,
  resolved: false,
  offset: 0,
  wave: 0,
});
test('five seconds of ordinary protection freeze while paused, expire in play, and never protect gaps', () => {
  for (const type of ['crate', 'gap']) {
    const r = simulation.createRun();
    r.obstacles = [obstacle(type)];
    assert.equal(simulation.rewardProtection(r), false);
    simulation.pauseRun(r);
    assert.equal(simulation.rewardProtection(r), true);
    assert.equal(simulation.rewardProtection(r), false);
    simulation.updateRun(r, 100);
    assert.equal(r.protection, 5);
    simulation.resumeRun(r);
    simulation.updateRun(r, 0.4);
    if (type === 'gap') {
      assert.equal(r.phase, 'lost');
      assert.equal(r.health, 0);
    } else {
      assert.equal(r.health, 3);
      assert.ok(r.protection < 5);
      r.obstacles = [];
      r.nextWave = 1000;
      simulation.updateRun(r, 5);
      assert.equal(r.protection, 0);
      r.obstacles = [{ ...obstacle('crate'), at: r.s + 1 }];
      simulation.updateRun(r, 0.4);
      assert.equal(r.health, 2);
    }
    r.phase = 'lost';
    r.s = 1000;
    const p = progress.freshProgress();
    assert.deepEqual(progress.recordRun(p, r), p);
  }
});
test('completed protection stays paused through blur/visibility and suppresses new-record UI', async () => {
  const port = deferred(),
    { c, events, listeners } = await harness(port);
  const pending = c.requestProtection();
  c.command('reward-protection');
  events.get('blur')();
  listeners.get('visibilitychange')();
  assert.equal(port.calls, 1);
  assert.equal(port.cancelled, 0);
  port.finish('completed');
  await pending;
  assert.equal(c.run.protection, 5);
  assert.equal(c.screen, 'paused');
  assert.equal(c.run.phase, 'paused');
  assert.equal(c.run.rewardProtectionUsed, true);
  c.command('resume');
  c.run.phase = 'lost';
  c.run.s = 1000;
  c.afterStep();
  assert.equal(c.resultNewRecord, false);
  assert.deepEqual(c.progress.best, {});
});
test('reward countdown uses gameplay time and cannot restart after an ordinary hit', async () => {
  const port = deferred();
  const { c } = await harness(port);
  c.run.elapsed = 12;
  c.run.lastHit = 11.9;
  c.run.protection = 1.4;
  const pending = c.requestProtection();
  port.finish('completed');
  await pending;
  assert.equal(c.rewardRemaining, 5);
  simulation.updateRun(c.run, 3);
  assert.equal(c.rewardRemaining, 5);
  c.command('resume');
  simulation.updateRun(c.run, 0.25);
  assert.ok(Math.abs(c.rewardRemaining - 4.75) < 0.02);
  c.run.elapsed = 17.1;
  c.run.protection = 1.5;
  assert.equal(c.rewardRemaining, 0);
  c.start();
  assert.equal(c.rewardRemaining, 0);
});
test('failed, dismissed, unavailable and thrown offers keep normal resume available', async () => {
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
    const { c } = await harness(port);
    await c.requestProtection();
    assert.equal(c.run.rewardProtectionUsed, false);
    assert.equal(c.run.protection, 0);
    assert.equal(c.rewardPending, false);
    c.command('resume');
    assert.equal(c.run.phase, 'running');
  }
});
test('cancel, navigation, restart, pagehide and disposal reject late protection', async () => {
  for (const exit of [
    (c) => c.command('reward-cancel'),
    (c) => c.command('home'),
    (c) => c.command('resume'),
    (c) => c.start(),
    (c, events) => events.get('pagehide')(),
    (c) => c.destroy(),
  ]) {
    const port = deferred(),
      { c, events } = await harness(port),
      old = c.run;
    const pending = c.requestProtection();
    exit(c, events);
    port.finish('completed');
    await pending;
    assert.equal(old.rewardProtectionUsed, false);
    assert.equal(c.run.rewardProtectionUsed, false);
    assert.equal(port.cancelled, 1);
  }
});
test('pause menu only offers protection for eligible runs, handles pending and settled feedback', async () => {
  const host = { SmallGamesRewardAds: { available: true } };
  const notes = [],
    controls = [];
  const draw = await compile('../assets/scripts/Play.ts', 'drawPause', {
    globalThis: host,
    ink: '#112f48',
    plain: (p, text) => notes.push(text),
  });
  const p = {
    h: 660,
    panel() {},
    crest() {},
    lifeButton(id, label, icon, x, y, d) {
      controls.push({ id, x: x - d / 2, y: y - d / 2, w: d, h: d });
    },
    text() {},
    paragraph(text) {
      notes.push(text);
    },
    button(id, label, x, y, w, h) {
      controls.push({ id, x, y, w, h });
    },
  };
  const state = {
    screen: 'paused',
    progress: progress.freshProgress(),
    run: simulation.createRun(),
  };
  const visible = (id) => controls.some((b) => b.id === id);
  function render() {
    controls.length = notes.length = 0;
    draw(p, state);
    for (const action of ['resume', 'retry', 'settings', 'home', 'return'])
      assert.ok(visible(action));
    assert.ok(
      controls.every(
        (b) =>
          b.w >= 44 && b.h >= 44 && b.x >= 0 && b.y >= 0 && b.y + b.h <= p.h && b.x + b.w <= 390,
      ),
    );
  }
  render();
  assert.ok(visible('reward-protection'));
  state.rewardPending = true;
  render();
  assert.ok(visible('reward-cancel'));
  assert.ok(!visible('reward-protection'));
  state.rewardPending = false;
  state.run.rewardProtectionUsed = true;
  state.rewardRemaining = 4.21;
  render();
  assert.ok(notes.includes('保护剩余 4.3 秒'));
  assert.ok(notes.includes('辅助局不计纪录'));
  assert.ok(!visible('reward-protection'));
  state.rewardRemaining = 0;
  render();
  assert.ok(notes.includes('本局保护已结束'));
  assert.ok(!visible('reward-protection'));
  for (const options of [{ mode: 'race' }, { mode: 'campaign' }, { practice: true }]) {
    state.run = simulation.createRun(options);
    render();
    assert.ok(!visible('reward-protection'));
  }
  host.SmallGamesRewardAds.available = false;
  state.run = simulation.createRun();
  render();
  assert.ok(!visible('reward-protection'));
});

test('coach and pass-and-play copy the selected district as well as the race seed', async () => {
  const { c } = await harness();
  c.harbor = { gear: {} };
  c.world.dress = () => {};
  c.show = (name) => {
    c.screen = name;
  };
  for (const district of ['old-town', 'market', 'alley']) {
    c.progress.selected = district;
    c.localRace('coach');
    assert.equal(c.rival.departure, district);
    assert.equal(c.run.departure, district);
    assert.equal(c.rival.seed, c.run.seed);
    c.localRace('handoff');
    c.countdown = 0;
    const history = [];
    for (let i = 0; i < 480; i++) {
      for (const k of pilot(c.run)) c.action(k);
      c.step(1 / 60);
      const { s, lane, health, jumpHeight, action, score } = c.run;
      history.push({ s, lane, health, jumpHeight, action, score });
    }
    c.first = c.run;
    c.progress.selected = district === 'alley' ? 'market' : 'alley';
    c.localRace('handoff', true);
    c.countdown = 0;
    assert.equal(c.rival.departure, district);
    assert.equal(c.run.departure, district);
    assert.equal(c.run.seed, c.first.seed);
    for (const expected of history) {
      for (const k of pilot(c.run)) c.action(k);
      c.step(1 / 60);
      const { s, lane, health, jumpHeight, action, score } = c.rival;
      assert.deepEqual({ s, lane, health, jumpHeight, action, score }, expected);
    }
  }
});
