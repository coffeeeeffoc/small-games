import { test } from 'node:test';
import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { invitedRoom } from '../assets/scripts/Relay.ts';
import { biliConfig, biliHost } from '../scripts/bilibili.mjs';

// Exercise the exact self-contained script inserted into game.js, with an isolated SDK double.
test('Bilibili entry selects bl exclusively, does not start without a unit, and requires a completed view', async () => {
  assert.throws(() => biliConfig({ TOWER_BRAKE_BILIBILI_AD_UNIT_ID: 'YOUR_ID' }));
  assert.throws(() => biliConfig({ TOWER_BRAKE_BILIBILI_AD_UNIT_ID: 'two units' }));
  const unit = 'tower-brake-unit-fixture';
  const ad = biliConfig({ TOWER_BRAKE_BILIBILI_AD_UNIT_ID: unit });
  const [off, on] = await Promise.all([biliHost(biliConfig({}), 'test'), biliHost(ad, 'test')]);
  let calls = 0,
    wrong = 0,
    status = true;
  const sdk = {
    createRewardedVideoAd({ adUnitId }) {
      assert.equal(adUnitId, unit);
      calls++;
      let close;
      return {
        onError() {},
        onClose(fn) {
          close = fn;
        },
        offClose() {},
        offError() {},
        destroy() {},
        async load() {
          if (status === 'empty') throw Error('Unavailable');
        },
        async show() {
          if (status !== 'cancel') queueMicrotask(() => close({ isEnded: status }));
          else
            queueMicrotask(() => {
              active.cancel();
              close({ isEnded: true });
            });
        },
      };
    },
  };
  const start = (code, bl) => {
    const context = {
      bl,
      wx: {
        createRewardedVideoAd() {
          wrong++;
        },
      },
      setTimeout,
      clearTimeout,
    };
    runInNewContext(code, context);
    assert.equal(context.__COMPETITION_CONFIG__.enabled, false);
    assert.equal(context.SmallGamesPublishingConfig.platform, 'bilibili');
    return context.SmallGamesRewardAds;
  };
  const offer = (p) => p.offer({ id: 'tower-brake:gift' });
  for (const p of [start(off, sdk), start(on, undefined)]) {
    assert.equal(p.available, false);
    assert.equal((await offer(p)).status, 'unavailable');
  }
  assert.equal(calls, 0);
  const active = start(on, sdk);
  for (const [mode, result] of [
    [false, 'dismissed'],
    [true, 'completed'],
    ['empty', 'failed'],
    ['cancel', 'dismissed'],
  ]) {
    status = mode;
    assert.equal(active.available, true);
    const attempt = offer(active);
    assert.equal((await offer(active)).status, 'unavailable');
    assert.equal((await attempt).status, result);
  }
  assert.equal(calls, 4);
  assert.equal(wrong, 0);
  active.dispose();
  assert.equal(active.available, false);
});

test('native safe areas, haptics and share use only their own host', async () => {
  const startup = (
    await readFile(new URL('../startup/wechat.js', import.meta.url), 'utf8')
  ).replace(/^import [\s\S]*?from '[^']+';/, '');
  for (const platform of ['wechat', 'bilibili']) {
    let calls = [],
      show;
    const fake = (id) => ({
      onShow(fn) {
        show = fn;
      },
      offShow(fn) {
        assert.equal(fn, show);
        show = undefined;
      },
      getWindowInfo: () => ({ screenHeight: 812, safeArea: { top: 42, bottom: 780 } }),
      getMenuButtonBoundingClientRect: () => ({ bottom: id === 'wechat' ? 94 : 56 }),
      vibrateShort: () => calls.push(id),
      shareAppMessage: ({ query }) => calls.push(query),
    });
    const env = {
      bl: fake('bilibili'),
      wx: fake('wechat'),
      __COMPETITION_CONFIG__: { platform, enabled: false },
    };
    runInNewContext(startup, env);
    const host = env.__towerHost;
    assert.equal(host.insets().top, platform === 'wechat' ? 94 : 56);
    assert.equal(host.insets().bottom, 32);
    host.haptic();
    assert.deepEqual(calls, [platform]);
    if (platform === 'wechat') {
      await host.shareRoom('A0B2C3D4E5F6');
      assert.ok(calls[1].includes('towerRoom=A0B2C3D4E5F6'));
      let code = '';
      const stop = host.watchInvites((id) => (code = invitedRoom(id)));
      show({ query: { towerRoom: 'A0B2C3D4E5F6' } });
      assert.equal(code, 'A0B2C3D4E5F6');
      show({ query: {} });
      assert.equal(code, 'A0B2C3D4E5F6');
      show({ query: { towerRoom: '112233AABBCC' } });
      assert.equal(code, '112233AABBCC');
      show({ query: { towerRoom: 'malformed' } });
      assert.equal(code, '');
      stop();
      assert.equal(show, undefined);
    } else {
      assert.equal(host.shareRoom, undefined);
      assert.equal(host.share, undefined);
    }
  }
});

test('the Web entry exposes only home or playing to its own Shell, once per transition', async () => {
  const startup = (await readFile(new URL('../startup/host.js', import.meta.url), 'utf8')).replace(
    /^import .*;$/gm,
    '',
  );
  const canvas = {
    getBoundingClientRect: () => ({ x: 0, y: 0, width: 320, height: 568 }),
    setAttribute() {},
  };
  const messages = [];
  const origin = 'https://game.example';
  const env = {
    location: { origin },
    parent: {
      postMessage(payload, target) {
        messages.push([JSON.stringify(payload), target]);
      },
    },
    document: {
      createElement: () => ({ children: [], setAttribute() {} }),
      head: { append() {} },
      body: { dataset: {} },
      addEventListener() {},
      getElementById: (id) => (id === 'GameCanvas' ? canvas : null),
    },
  };
  runInNewContext(startup, env);
  const display = (screen) =>
    env.__towerHost.sync({
      screen,
      controls: [],
      assetReady: true,
      width: 360,
      height: 640,
      environment: { name: '夜空' },
    });
  for (const id of [
    'home',
    'home',
    'settings',
    'home',
    'friends',
    'playing',
    'paused',
    'result',
    'home',
  ])
    display(id);
  assert.deepEqual(
    messages.map(([data, target]) => [JSON.parse(data), target]),
    ['home', 'playing', 'home', 'playing', 'home'].map((screen) => [
      {
        type: 'small-games:display-state',
        gameId: 'tower-brake',
        screen,
      },
      origin,
    ]),
  );
  env.location.origin = 'null';
  display('playing');
  assert.equal(messages.length, 5);
});
