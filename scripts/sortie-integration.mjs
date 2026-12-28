import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { createOwnedRuntime } from './h5-taptap-runtime.mjs';
import { serveGame, pilotPage } from './sortie-browser.mjs';
import { Archive, shareRoom, watchInvites } from '../platforms/competition/sortie/Archive.ts';
import { Squadron } from '../platforms/competition/sortie/Squadron.ts';
const games = ['ashfall-front', 'vibeJam-myself-nullrange'];

async function nativeIdentity(fixture, game) {
  // The same native store, two separate wx objects just as on a cold launch.
  const data = new Map();
  let guests = 0,
    charges = 0,
    full = false;
  const api = fixture.descriptor.api;
  assert(['localhost', '127.0.0.1', '[::1]'].includes(new URL(api).hostname));
  globalThis.__COMPETITION_CONFIG__ = {
    game,
    competitionEnabled: true,
    platform: 'wechat',
    apiUrl: api,
  };
  async function boot() {
    globalThis.wx = {
      getStorageSync: (key) => data.get(key) || '',
      setStorageSync: (key, value) => {
        if (full) throw Error('QuotaExceededError');
        data.set(key, value);
      },
      removeStorageSync: (key) => data.delete(key),
      async request({ url, method, header, data: body, success, fail }) {
        if (url.endsWith('/sessions/guest')) guests++;
        if (url.endsWith('/wallet') && body?.action) charges++;
        try {
          const r = await fetch(url, {
            method,
            headers: header,
            body: body === undefined ? undefined : JSON.stringify(body),
          });
          success({ statusCode: r.status, data: await r.json() });
        } catch (e) {
          fail(e);
        }
      },
    };
    const store = await new Archive(game).open();
    const team = new Squadron(store, { id: game }, [], () => {});
    assert(!team.availableGoods.some((g) => g.id === 'tea-stickers'));
    await team.connect();
    assert.equal(team.online, true);
    return team;
  }
  try {
    const one = await boot(),
      owner = one.owner;
    const room = 'ABCDEF123456',
      received = [];
    let card, show;
    Object.assign(globalThis.wx, {
      shareAppMessage: (data) => {
        card = data;
      },
      getLaunchOptionsSync: () => ({ query: { room } }),
      onShow: (callback) => {
        show = callback;
      },
      offShow: (callback) => {
        assert.equal(callback, show);
        show = undefined;
      },
    });
    const unsubscribe = watchInvites(game, (code, cold) => received.push([code, cold]));
    await shareRoom(game, room, '好友房', assert.fail);
    assert.deepEqual(card, { title: '好友房', query: 'game=' + game + '&room=' + room });
    show({ query: { room } });
    show({ query: { game: 'other', room: 'AAAA12345678' } });
    show({ query: { game, room: ['AAAA12345678', room] } });
    show({ query: { game, room: 'abcdef987654' } });
    assert.deepEqual(received, [
      [room, true],
      ['ABCDEF987654', false],
    ]);
    unsubscribe();
    assert.equal(show, undefined);
    await one.trade('sign');
    assert.equal(one.wallet.balance, 30);
    one.close();
    const two = await boot();
    assert.equal(guests, 1);
    assert(two.owner === owner);
    assert.equal(two.wallet.balance, 30);
    assert.equal(charges, 1);
    full = true;
    await assert.rejects(two.storage.write('read-flag', true));
    await assert.rejects(two.trade('purchase', 'aurora'));
    assert.equal(charges, 1);
    full = false;
    await two.trade('purchase', 'aurora');
    assert.equal(charges, 2);
    assert.equal(two.wallet.balance, 5);
    // Model a lost acknowledgement. A sealed batch can be sent again, but
    // neither ongoing input nor cancelling the mission may alter that batch.
    const uploaded = [];
    two.levels = [{ id: 'test' }];
    two.api.startRun = async () => ({ id: 'local-checkpoint', seed: 3 });
    two.api.cancelRun = async () => {};
    two.api.appendFrames = async (body) => {
      uploaded.push(structuredClone(body));
      if (uploaded.length === 1) throw Error('lost reply');
    };
    const log = await two.launch(1);
    const play = async () => {
      for (let i = 0; i < 1100; i++) log.input({ fire: true });
      await new Promise((resolve) => setImmediate(resolve));
    };
    await play();
    assert.equal(uploaded.length, 0);
    await play();
    assert.equal(uploaded.length, 1);
    await play();
    assert.deepEqual(
      uploaded.map((b) => b.seq),
      [1, 1, 2],
    );
    assert.deepEqual(uploaded[0], uploaded[1]);
    two.cancel(log);
    await play();
    assert.equal(uploaded.length, 3);
    two.close();
    console.log(game, 'PASS native identity, restart and durable wallet requests');
  } finally {
    delete globalThis.__COMPETITION_CONFIG__;
    delete globalThis.wx;
  }
}
async function exercise(fixture, game) {
  const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] });
  const server = await serveGame(game, { api: fixture.descriptor.api });
  const dir = path.resolve('outputs/sortie/network', game);
  try {
    const open = (who) =>
      pilotPage(browser, game, server.url, path.join(dir, who), {
        connected: true,
        setup: (page) =>
          page.addInitScript(() => {
            window.tap = {
              showShareboard: ({ templateId, sceneParam }) => {
                window.card = { templateId, sceneParam };
              },
              onShow: (callback) => {
                window.showCard = callback;
              },
              getLaunchOptionsSync: () => ({
                query: { sceneParam: sessionStorage.getItem('launchCard') },
              }),
            };
          }),
      });
    async function select(p, prefix, target) {
      const choice = (s) => s.controls.find((c) => c.id.startsWith(prefix));
      await p.wait((s) => choice(s) && !s.operations.notice.includes('同步'));
      await p.tap(choice(await p.read()).id, target);
    }
    const front = game === 'ashfall-front';
    const a = await open('one');
    await a.snap('home');
    await a.tap('station', 'station');
    await a.tap('page:profile', 'profile');
    const firstName = (await a.read()).operations.status;
    await a.tap('rename', 'alias');
    await a.tap('shuffle');
    await a.tap('part:0:prev');
    await a.tap('part:1:next');
    await a.tap('part:2:next');
    await a.snap('callsign');
    if ((await a.read()).controls.find((c) => c.id === 'alias-save').disabled)
      await a.tap('part:2:next');
    await a.tap('alias-save', 'profile');
    await a.wait((s) => s.operations.notice === '呼号已更新' && s.operations.status !== firstName);
    const callsign = (await a.read()).operations.status;
    await a.tap('back', 'station');
    await a.tap('page:orders', 'orders');
    await a.tap('trade:sign');
    await a.wait((s) => s.operations.balance === 30);
    await a.tap('back', 'station');
    await a.tap('back', 'home');
    await a.tap('online', 'online');
    await a.snap('connected');
    const b = await open('two');
    if (!front) {
      assert.equal((await b.read()).onlineCount, 2);
      await b.tap('presence', 'friends');
      await b.snap('online-players');
      await select(b, 'person:', 'peer');
      for (const id of ['send', 'friend:request', 'challenge'])
        assert((await b.read()).controls.some((c) => c.id === id && !c.disabled));
      await b.snap('presence-card');
      await b.tap('back', 'friends');
      await b.tap('back', 'home');
      await b.tap('page:wheel', 'wheel');
      const before = (await b.read()).operations.balance;
      await b.tap('wheel-preview');
      await b.wait((s) => s.wheelPreview && s.wheelAngle > 0);
      await b.wait((s) => !s.wheelPreview);
      assert.equal((await b.read()).operations.balance, before);
      await b.tap('trade:draw');
      await b.wait((s) => s.operations.spinning && s.wheelAngle > 0);
      await b.snap('online-spin');
      await b.wait((s) => !s.operations.spinning);
      const won = await b.read();
      assert.ok(Math.abs(Math.cos(won.wheelAngle + (won.wheelStop * Math.PI) / 4) - 1) < 1e-6);
      assert.equal(won.operations.balance, before + [5, 30, 10, 100, 15, 50, 20, 0][won.wheelStop]);
      await b.snap('online-receipt');
      await b.tap('back', 'home');
    }
    await b.tap('online', 'online');
    await a.tap('page:friends', 'friends');
    await select(a, 'person:', 'peer');
    await a.tap('friend:request');
    await a.wait((s) => s.controls.some((c) => c.id === 'friend:withdraw'));
    await b.tap('page:friends', 'friends');
    await b.tap('tab:2');
    await select(b, 'person:', 'peer');
    if (!front) {
      for (const id of ['send', 'friend:accept', 'friend:decline', 'challenge'])
        assert((await b.read()).controls.some((c) => c.id === id && !c.disabled));
      await b.tap('send', 'radio');
      await b.tap('back', 'peer');
    }
    await b.tap('friend:accept');
    await b.wait((s) => s.controls.some((c) => c.id === 'friend:remove'));
    await b.snap('friends');
    for (const p of [a, b]) {
      await p.tap('back', 'friends');
      await p.tap('back', 'online');
    }
    await a.tap('page:friends', 'friends');
    await a.tap('tab:1');
    await select(a, 'person:', 'peer');
    await a.tap('send', 'radio');
    assert((await a.read()).controls.find((c) => c.id === 'transmit').disabled);
    await a.tap('phrase:0');
    await a.tap('forward');
    assert((await a.read()).controls.find((c) => c.id === 'transmit').disabled);
    await select(a, 'phrase:', 'radio');
    await a.snap('radio');
    await a.tap('transmit', 'peer');
    await a.wait((s) => s.operations.notice === '消息已发送');
    await a.tap('back', 'friends');
    await a.tap('back', 'online');
    await b.tap('page:mail', 'mail');
    await b.tap('tab:2');
    await select(b, 'letter:', 'detail');
    await b.tap('reply', 'radio');
    await b.tap('phrase:0');
    await b.tap('transmit', 'detail');
    await b.wait((s) => s.operations.notice === '消息已发送');
    await b.tap('back', 'mail');
    await b.tap('tab:3');
    await b.tap('broadcast', 'radio');
    await b.tap('phrase:1');
    await b.tap('transmit', 'mail');
    await b.wait((s) => s.operations.notice === '消息已发送');
    await b.tap('back', 'online');
    if (front) await a.tap('room:create', 'room');
    else {
      await a.tap('back', 'home');
      await a.tap('presence', 'friends');
      await select(a, 'person:', 'peer');
      await a.tap('challenge', 'room');
      await a.wait((s) => s.operations.notice === '约战已送达');
    }
    const code = (await a.read()).operations.room.code;
    await a.tap('share');
    const { templateId, sceneParam } = await a.page.evaluate(() => window.card);
    assert.match(templateId, /^ST[A-Z0-9]+$/);
    assert.equal(sceneParam, game + ':' + code);
    const offer = (p, text) =>
      p.page.evaluate((value) => window.showCard({ query: { sceneParam: value } }), text);
    await offer(b, 'other:' + code);
    await offer(b, sceneParam + '&room=' + code);
    assert.equal((await b.read()).operations.page, 'online');
    await offer(b, sceneParam);
    await b.wait(
      (s) =>
        s.operations.page === 'invitation' && s.controls.some((c) => c.id === 'room:join:' + code),
    );
    assert.equal((await b.read()).operations.room, null);
    await b.snap('share-card');
    await b.tap('back-cancel', 'online');
    await offer(b, sceneParam);
    assert.equal((await b.read()).operations.page, 'online');
    await b.tap('page:rooms', 'rooms');
    await b.wait((s) => s.controls.some((c) => c.id === 'room:join:' + code));
    await b.snap('public');
    await b.tap('back', 'online');
    await a.tap('page:friends', 'friends');
    await a.tap('tab:1');
    await select(a, 'person:', 'peer');
    await a.snap('invite');
    await a.tap('invite');
    await a.wait((s) => s.operations.notice === '约战已送达', 5000);
    await a.tap('back', 'friends');
    await a.tap('back', 'room');
    await b.tap('page:mail', 'mail');
    await b.tap('tab:1');
    await select(b, 'letter:', 'detail');
    await b.snap('invitation');
    await b.tap('room:join:' + code, 'room');
    await a.wait((s) => s.operations.room?.ready?.length === 2);
    await offer(a, game + ':A1B2C3D4E5F6');
    assert.equal((await a.read()).operations.page, 'room');
    assert.equal((await a.read()).operations.room.code, code);
    await a.snap('lobby');
    await a.tap('room:ready');
    await b.tap('room:ready');
    for (const p of [a, b]) {
      await p.wait((s) => s.operations?.tick > 1);
      await p.snap('match');
    }
    await offer(b, game + ':123456ABCDEF');
    assert.equal((await b.read()).screen, 'playing');
    const tick = (await a.read()).operations.tick;
    await a.page.reload();
    await a.wait((s) => s?.operations?.connected && (s.ready || s.world?.ready), 45000);
    await a.tap('online', 'online');
    await a.tap('room:recover', 'playing');
    await a.wait((s) => s.operations.tick > tick && s.operations.room?.code === code);
    assert.equal((await a.read()).operations.balance, 30);
    await a.snap('recovered');
    await a.tap('pause', 'pause-match');
    await a.tap('leave', 'confirm');
    await a.tap('confirm');
    await b.wait((s) => s.operations?.page === 'duel-end');
    await b.snap('won');
    console.log('result', game, (await b.read()).operations.outcome);
    assert.equal((await b.read()).operations.outcome, '作战胜利');
    await b.tap('page:ranks', 'ranks');
    for (let i = 0; i < 5; i++) {
      if (i) await b.tap('tab:' + i);
      await b.wait((s) => s.operations.tab === i && !s.operations.notice);
      await b.snap('rank-' + i);
    }
    await b.tap('back', 'duel-end');
    await b.tap('home', 'home');
    await b.tap('online', 'online');
    await b.tap('page:records', 'records');
    await b.tap('tab:1');
    await b.wait((s) => s.operations.tab === 1 && !s.operations.notice);
    await b.snap('history');
    await b.tap('back', 'online');
    await a.wait((s) => s.screen === 'home');
    await a.tap('online', 'online');
    await b.tap('room:match', 'room');
    assert(!(await b.read()).controls.some((c) => c.id === 'room:ready'));
    await b.snap('searching');
    await a.tap('room:match');
    for (const p of [a, b]) await p.wait((s) => s.operations?.tick > 1);
    await a.tap('pause', 'pause-match');
    await a.tap('leave', 'confirm');
    await a.tap('confirm', 'home');
    await b.wait((s) => s.operations?.page === 'duel-end');
    await b.tap('again', 'room');
    await b.snap('rematched');
    assert(!(await b.read()).controls.some((c) => c.id === 'room:ready'));
    await b.tap('leave', 'confirm');
    await b.tap('confirm', 'home');
    // Force just the campaign allocation request offline. All other requests
    // must continue to succeed. No score or reward should cross account scopes.
    assert.deepEqual(a.errors, []);
    const offline = '**/runs';
    let denied = 0;
    await a.page.route(offline, (route) => {
      denied++;
      return route.abort('internetdisconnected');
    });
    if (!front) await a.tap('missions');
    await a.tap('start', 'practice-offer');
    assert(denied > 0);
    await a.snap('offline-offer');
    await a.page.unroute(offline);
    assert(
      a.errors.every((e) => e.includes('ERR_INTERNET_DISCONNECTED')),
      JSON.stringify(a.errors),
    );
    a.errors.length = 0;
    await a.tap('practice-offline', 'playing');
    assert.equal(front ? (await a.read()).trial : (await a.read()).practice, true);
    await a.tap('pause', 'paused');
    if (front) {
      await a.tap('leave', 'confirm');
      await a.tap('confirm', 'home');
    } else await a.tap('home', 'home');
    if (front) await a.tap('station', 'station');
    await a.tap('page:profile', 'profile');
    await a.tap('local-profile', 'confirm');
    await a.tap('confirm', 'profile');
    await a.wait((s) => !s.operations.connected && s.operations.balance === 0);
    await a.snap('local-account');
    if (!front) await a.tap('back', 'home');
    await a.page.reload();
    await a.wait((s) => s?.operations && (s.ready || s.world?.ready), 45000);
    assert.equal((await a.read()).operations.connected, false);
    await a.tap('station', 'station');
    await a.tap('reconnect');
    await a.wait((s) => s.operations.connected && s.operations.balance === 30);
    assert.equal((await a.read()).operations.status, callsign);
    await a.snap('account-restored');
    await a.tap('back', 'home');
    if (front) {
      await a.tap('privacy', 'privacy');
      await a.tap('privacy-local', 'home');
      await a.wait((s) => !s.operations.connected && s.operations.networkChoice === false);
    } else {
      // Simulate the persisted opt-out from V-20261225-2. No automatic login
      // is permitted on upgrade for these accounts.
      await a.page.evaluate(
        async () =>
          new Promise((resolve, reject) => {
            const request = indexedDB.open('vibeJam-myself-nullrange-sortie', 1);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
              const db = request.result,
                tx = db.transaction('progress', 'readwrite');
              tx.objectStore('progress').put('false', 'network-choice-v1');
              tx.oncomplete = () => {
                db.close();
                resolve();
              };
              tx.onabort = () => reject(tx.error);
            };
          }),
      );
    }
    let calls = 0;
    a.page.on('request', (req) => {
      if (new URL(req.url()).pathname.startsWith('/api/competition/')) calls++;
    });
    await a.page.reload();
    await a.wait((s) => s?.operations && (s.ready || s.world?.ready), 45000);
    if (front) {
      await a.tap('station', 'station');
      await a.tap('reconnect', 'privacy');
      await a.tap('policy', 'policy');
      for (let i = 1; i < 5; i++) {
        await a.tap('policy-next', 'policy');
        assert.equal((await a.read()).operations.index, i);
      }
      await a.snap('policy-rights');
      await a.tap('back-cancel', 'privacy');
    } else {
      const local = await a.read();
      assert.equal(local.operations.networkChoice, false);
      assert.equal(local.operations.connected, false);
      assert.equal(local.onlineCount, null);
      assert.ok(!local.controls.some((c) => ['privacy', 'presence'].includes(c.id)));
      await a.tap('page:friends', 'friends');
      await a.snap('players-local');
      assert((await a.read()).controls.some((c) => c.id === 'reconnect' && !c.disabled));
      await a.tap('back', 'home');
    }
    assert.equal(calls, 0, 'network was contacted before renewed consent');
    if (front) await a.tap('privacy-online');
    else {
      await a.tap('connect-players', 'friends');
      await a.tap('back', 'home');
      assert.equal(calls, 0, 'opening the player list must not reset the local preference');
      await a.tap('page:profile', 'profile');
      await a.tap('reconnect');
    }
    await a.wait((s) => s.operations.connected && s.operations.balance === 30);
    assert(calls > 0);
    await a.page.evaluate((value) => sessionStorage.setItem('launchCard', value), sceneParam);
    await a.page.reload();
    await a.wait(
      (s) =>
        s?.operations?.connected &&
        s.operations.page === 'invitation' &&
        (s.ready || s.world?.ready),
      45000,
    );
    assert((await a.read()).controls.some((c) => c.id === 'room:join:' + code));
    await a.tap('back-cancel', 'online');
    for (const suffix of ['&room=' + code, '&game=other']) {
      await a.page.evaluate(() => sessionStorage.removeItem('launchCard'));
      await a.page.goto(server.url + '?game=' + game + '&room=' + code + suffix);
      await a.wait((s) => s?.operations?.connected && (s.ready || s.world?.ready), 45000);
      assert.equal((await a.read()).screen, 'home');
    }
    await a.page.goto(server.url + '?game=' + game + '&room=' + code);
    await a.wait(
      (s) =>
        s?.operations?.connected &&
        s.operations.page === 'invitation' &&
        (s.ready || s.world?.ready),
      45000,
    );
    await a.tap('back-cancel', 'online');
    for (const p of [a, b]) {
      assert.deepEqual(p.errors, []);
      assert.deepEqual(p.checks, []);
    }
    console.log(game, 'PASS authenticated multiplayer');
  } finally {
    await browser.close();
    server.close();
  }
}
let fixture;
try {
  fixture = await createOwnedRuntime({});
  for (const game of games) {
    if (process.argv[2] && process.argv[2] !== game) continue;
    try {
      await exercise(fixture, game);
      await nativeIdentity(fixture, game);
    } catch (e) {
      console.error(
        game,
        e.message.slice(0, 400),
        e.stack
          ?.split('\n')
          .filter((l) => l.includes('sortie-'))
          .slice(0, 3),
      );
      process.exitCode = 1;
    }
  }
} catch (e) {
  if (e.fixtureEvidence)
    console.error('Fixture stage', e.fixtureEvidence.stage, e.fixtureEvidence.failure);
  console.error(e.message, e.stack?.split('\n').slice(1, 6).join('\n'));
  process.exitCode = 1;
} finally {
  await fixture?.close();
}
