import assert from 'node:assert/strict';
import test from 'node:test';
import { welcome } from '../welcome.mjs';
import { alignSimulatorMenu } from '../landscape.mjs';

function fixture({ width = 414, height = 736, preload = [], stored = '' } = {}) {
  const actions = new Map(),
    hooks = {},
    calls = [],
    launched = [],
    packages = [];
  const noop = () => {};
  const gradient = () => ({ addColorStop: noop });
  const context = new Proxy(
    {
      createLinearGradient: gradient,
      createRadialGradient: gradient,
      fillText: (label, x, y) => actions.set(label, { clientX: x, clientY: y, identifier: 3 }),
    },
    { get: (state, key) => state[key] ?? noop },
  );
  const canvas = {
    width,
    height,
    getContext(kind) {
      assert.equal(kind, '2d');
      return context;
    },
  };
  const sdk = {
    getSystemInfoSync: () => ({
      windowWidth: width,
      windowHeight: height,
      pixelRatio: 2,
      safeArea: { left: 6, top: 20, right: width - 6, bottom: height - 18 },
    }),
    getMenuButtonBoundingClientRect: () => ({ bottom: 45 }),
    getLaunchOptionsSync: () => ({ scene: '0' }),
    getStorageSync: () => stored,
    setStorageSync(key, data) {
      assert.equal(key, 'bilibili:demo:entry-gifts');
      stored = data;
      calls.push('saved');
    },
    createCanvas: () => canvas,
    createImage: () => ({}),
    addShortcut(options) {
      calls.push('shortcut');
      options.success();
    },
    navigateToScene(options) {
      calls.push(options.scene);
      options.success();
    },
    loadSubpackage(options) {
      packages.push(options);
    },
  };
  for (const type of [
    'TouchStart',
    'TouchMove',
    'TouchEnd',
    'TouchCancel',
    'Show',
    'Hide',
    'WindowResize',
  ]) {
    const set = (hooks[type] = new Set());
    sdk['on' + type] = (fn) => set.add(fn);
    sdk['off' + type] = (fn) => set.delete(fn);
  }
  const emit = (type, event) => [...hooks[type]].map((f) => f(event));
  const touch = (phase, point, touches = [point]) =>
    emit('Touch' + phase, { changedTouches: [point], touches })[0];
  const tap = (label) => {
    const p = actions.get(label);
    assert(p);
    touch('Start', p);
    return touch('End', p, []);
  };
  welcome(
    sdk,
    {
      gameId: 'demo',
      title: '联调',
      icon: 'logo.png',
      color: '#223344',
      accent: '#ffde77',
      engine: 'canvas',
      preload,
    },
    (c) => launched.push(c),
  );
  return { actions, calls, hooks, emit, touch, tap, launched, canvas, packages };
}

test('portrait and landscape share a single canvas and exclude the top capsule and bottom inset', async () => {
  for (const [width, height] of [
    [320, 568],
    [414, 736],
    [736, 414],
    [812, 375],
    [390, 844],
  ]) {
    const f = fixture({ width, height });
    for (const label of ['联调', '进入游戏', '小游戏中心礼包', '添加到桌面', '每日收藏签  0']) {
      const p = f.actions.get(label);
      assert(
        p && p.clientY > 45 && p.clientY < height - 18 && p.clientX > 6 && p.clientX < width - 6,
        label,
      );
    }
    await f.tap('进入游戏');
    await f.tap('进入游戏');
    assert.deepEqual(f.launched, [f.canvas]);
    for (const [key, hooks] of Object.entries(f.hooks))
      assert.equal(hooks.size, key === 'Show' ? 1 : 0);
    f.emit('Show', { scene: 10004 });
    assert.deepEqual(f.calls, ['saved']);
  }
});

test('dragging off, extra fingers, interruption and hide cannot accidentally start or navigate', () => {
  const f = fixture(),
    p = f.actions.get('进入游戏'),
    q = f.actions.get('添加到桌面');
  for (const interrupt of [
    () => f.touch('Move', q),
    () => f.touch('Start', q, [p, q]),
    () => f.touch('Cancel', p),
    () => f.emit('WindowResize'),
    () => {
      f.emit('Hide');
      f.emit('Show', { scene: '0' });
    },
  ]) {
    f.touch('Start', p);
    interrupt();
    f.touch('End', p, []);
  }
  f.touch('Start', p);
  f.touch('End', { ...p, identifier: 5 }, []);
  assert.deepEqual(f.launched, []);
  assert.deepEqual(f.calls, []);
});

test('entry actions use the latest scene and only real returns can add daily gifts', () => {
  const f = fixture();
  f.tap('小游戏中心礼包');
  f.tap('添加到桌面');
  assert.deepEqual(f.calls, ['gamecenter', 'shortcut']);
  for (const scene of [10004, '10004', 10002, '10002']) f.emit('Show', { scene });
  assert.deepEqual(f.calls, ['gamecenter', 'shortcut', 'saved', 'saved']);
  assert(f.actions.has('每日收藏签  2'));
  const broken = fixture({ stored: 'corrupt' });
  broken.emit('Show', { scene: '10004' });
  assert.deepEqual(broken.calls, []);
  assert(broken.actions.has('收藏暂时无法读取，请稍后重试。'));
});

test('failed subpackage can be retried and rapid taps do not start duplicate loaders', async () => {
  const f = fixture({ preload: ['child', 'parent'] });
  const first = f.tap('进入游戏');
  f.tap('进入游戏');
  assert.equal(f.packages.length, 1);
  f.packages[0].fail();
  await first;
  assert.equal(f.launched.length, 0);
  assert(f.actions.has('资源加载失败，点进入游戏重试'));
  const retry = f.tap('进入游戏');
  f.packages[1].success();
  await Promise.resolve();
  assert.deepEqual(
    f.packages.map((p) => p.name),
    ['child', 'child', 'parent'],
  );
  f.packages[2].success();
  await retry;
  assert.deepEqual(f.launched, [f.canvas]);
});

test('a subpackage completing in the background defers the handoff until the next show', async () => {
  const f = fixture({ preload: ['child'] });
  f.tap('进入游戏');
  f.emit('Hide');
  f.packages[0].success();
  await Promise.resolve();
  assert.deepEqual(f.launched, []);
  f.emit('Show', { scene: 10004 });
  f.emit('Show', { scene: 10004 });
  assert.deepEqual(f.launched, [f.canvas]);
  assert.deepEqual(f.calls, ['saved']);
  assert.equal(f.packages.length, 1);
  assert.equal(f.hooks.Hide.size, 0);
});

test('a show during download never skips the remaining resources or retries automatically', async () => {
  const f = fixture({ preload: ['child', 'parent'] });
  f.tap('进入游戏');
  f.emit('Hide');
  f.packages[0].success();
  await Promise.resolve();
  f.emit('Show', { scene: '0' });
  assert.deepEqual(f.launched, []);
  f.emit('Hide');
  f.packages[1].fail();
  await Promise.resolve();
  f.emit('Show', { scene: '0' });
  assert.deepEqual(f.launched, []);
  assert.equal(f.packages.length, 2);
  assert(f.actions.has('资源加载失败，点进入游戏重试'));
});

test('only correct the known landscape IDE menu geometry', () => {
  const rect = { left: 323, right: 404, width: 81, top: 8, bottom: 38 };
  for (const platform of ['devtools', 'android', 'ios']) {
    let w = 736,
      h = 414;
    const sdk = {
      getSystemInfoSync: () => ({ windowWidth: w, windowHeight: h, platform }),
      getMenuButtonBoundingClientRect: () => rect,
    };
    alignSimulatorMenu(sdk);
    assert.deepEqual(
      sdk.getMenuButtonBoundingClientRect(),
      platform === 'devtools' ? { ...rect, left: 645, right: 726 } : rect,
    );
    w = 414;
    h = 736;
    assert.equal(sdk.getMenuButtonBoundingClientRect(), rect);
  }
});
