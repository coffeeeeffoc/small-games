// Two independent browsers, real gestures, no session injection. Point only at
// an isolated test runtime. This test creates guests and writes test messages.
import assert from 'node:assert/strict';
import { runBrowser, screen } from '../scripts/browser-tools.mjs';
const remote = process.env.SKYBOUND_TEST_URL;
if (
  !remote ||
  (!/^http:\/\/(localhost|127\.0\.0\.1):\d+\/api\/competition\/v1$/.test(remote) &&
    !/^https:\/\/[a-z0-9.-]+(?::\d+)?\/games-test\/api\/competition\/v1$/.test(remote))
)
  throw Error('Expected SKYBOUND_TEST_URL for an isolated server');
const capture = !!process.env.CAPTURE;
const dest = 'outputs/qa-club/';
const act = (id) => (id.startsWith('#') ? id : '[data-act="' + id + '"]');
const local = remote.startsWith('http:');
const preview = process.argv.includes('--preview');
const slowStart = process.argv.includes('--slow-start');
const entry = new URL('/games-test/play/skybound-odyssey/', remote).href;
if (preview && local) throw Error('Use a mounted HTTPS test package with --preview');
const errors = [];
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
await runBrowser(async (browser, url) => {
  const users = [];
  async function user(name, viewport) {
    const p = await browser.newPage({ hasTouch: true, isMobile: true, viewport });
    p.setDefaultTimeout(8500);
    const state = { name, p };
    let delayFirstGuest = slowStart && name === 'a';
    p.on('pageerror', (e) => errors.push(e.message));
    if (!preview)
      await p.addInitScript(() => {
        globalThis.__COMPETITION_CONFIG__ = {
          game: 'skybound-odyssey',
          apiUrl: '/bridge',
          platform: 'h5',
          competitionEnabled: true,
        };
      });
    const apiBase = preview ? remote : url.slice(0, -1) + '/bridge';
    await p.route(apiBase + '/**', async (route) => {
      const req = route.request();
      const path = req.url().slice(apiBase.length);
      const headers = req.headers(),
        method = req.method();
      if (delayFirstGuest && path.endsWith('/guest')) {
        delayFirstGuest = false;
        await pause(3100);
      }
      if (state.blockRetry && method === 'POST' && path.endsWith('/runs')) {
        state.rejected = true;
        return route.abort();
      }
      if (path.endsWith('/match') && req.postDataJSON()?.recover) state.recovered = true;
      let res, data;
      try {
        res = preview
          ? await route.fetch({ timeout: 12000 })
          : await p.request.fetch(remote + path, {
              method,
              headers: {
                'content-type': 'application/json',
                ...(headers.authorization ? { authorization: headers.authorization } : {}),
              },
              data: req.postData() ?? undefined,
              timeout: 12000,
            });
        data = await res.json();
      } catch (err) {
        console.error(name, method, 'request failed', err.name);
        errors.push(
          name +
            ' ' +
            method +
            ' ' +
            path.split('/').at(-1) +
            ' ' +
            (res?.status() ?? 'unreachable'),
        );
        return route.abort();
      }
      if (path.endsWith('/cancel') && res.ok()) state.cancelled = true;
      if (data.error && data.error !== 'INVALID_PASSWORD') {
        console.log(name, path.split('/').at(-1), data.error);
        if (!['MATCH_CLOSED', 'PLAYER_FINISHED'].includes(data.error)) errors.push(data.error);
      }
      if (data.wallet) state.wallet = data.wallet;
      if (data.me?.id && data.online) state.box = data;
      if (data.code && data.players) state.room = data;
      if (data.gain) state.settled = data;
      if (state.lose && path.endsWith(state.lose) && method === 'POST') {
        state.lose = null;
        return route.abort();
      }
      await route.fulfill({ response: res });
    });
    async function shot(key, force = false) {
      if (!capture && !force) return;
      await p.waitForTimeout(300);
      await p.screenshot({ path: dest + name + '-' + key + '.png' });
    }
    async function press(...ids) {
      for (const id of ids) {
        state.last = id;
        await p.locator(act(id)).tap();
        await p.waitForFunction(
          () =>
            !document.querySelector('#letter-form[hidden]') ||
            !document.querySelector('#lodge-screen[aria-busy="true"]'),
        );
        await p.waitForTimeout(80);
      }
    }
    async function enter(text) {
      await p.fill('#letter', text);
      await press('#letter-form [type=submit]');
    }
    async function visit() {
      await p.goto(preview ? entry : url);
      await p.waitForFunction(() =>
        ['home', 'lodge'].includes(document.querySelector('#game').dataset.screen),
      );
      if ((preview || slowStart) && (await p.locator('#inbox').getAttribute('hidden')) !== null) {
        // Startup is time-bounded so a slow tunnel cannot stall local play.
        // Exercise the same recovery a player uses, without reloading or
        // replacing the existing SDK or session.
        assert.match(await p.textContent('#notice'), /云端暂未连接/);
        await press('#race', 'sync');
        if ((await p.locator('#lodge-screen').getAttribute('data-page')) === 'race')
          await press('back');
        state.reconnected = true;
      }
      await p.waitForSelector('#inbox:not([hidden])', { state: 'attached' });
    }
    async function selectPlayer(peer, tab) {
      const id = peer.box.me.publicId;
      const pos = state.box[tab].findIndex((x) => x.id === peer.box.me.id);
      assert.ok(pos >= 0);
      for (let i = 0; i < Math.floor(pos / 4); i++) await press('next');
      const member = 'member' + (pos % 4);
      assert.ok((await p.locator(act(member)).getAttribute('aria-label')).endsWith('编号 ' + id));
      await press(member);
      assert.ok(
        (await p.locator(act('relation')).getAttribute('aria-label')).endsWith('编号 ' + id),
      );
    }
    Object.assign(state, { press, shot, enter, visit, selectPlayer });
    users.push(state);
    await visit();
    return state;
  }
  try {
    const a = await user('a', { width: 844, height: 390 });
    if (slowStart) assert.ok(a.reconnected, 'slow startup should reconnect via 竞逐');
    const b = await user('b', { width: 360, height: 740 });
    await b.shot('home');
    await a.press('#profile', 'rename');
    await a.enter('试航云雀');
    const player = a.box.me.id;
    assert.equal(a.box.me.name, '试航云雀');
    await a.press('back', '#port', 'tasks');
    a.lose = '/wallet'; // drop only the reply, server has already committed
    await a.press('sign');
    await a.visit();
    assert.equal(a.box.me.id, player);
    assert.equal(a.wallet.balance, 90);
    await a.press('#race', 'people', 'refresh');
    await a.shot('online');
    await a.selectPlayer(b, 'online');
    await a.press('relation');
    await b.press('#inbox', 'refresh', 'requests');
    await b.selectPlayer(a, 'incoming');
    await b.shot('request');
    await b.press('relation');
    assert.ok(b.box.friends.find((x) => x.id === player));
    await a.press('refresh', 'friends');
    await a.selectPlayer(b, 'friends');
    await a.press('write');
    await a.enter('一起飞过云海');
    await b.press('back', 'refresh', 'direct', 'message0');
    await b.shot('letter');
    assert.equal(b.box.inbox[0].text, '一起飞过云海');
    console.log('Guest ID, interrupted receipt, friend request, accept and DM passed.');
    await a.press('back', 'back', 'rooms', 'create', 'private', 'open');
    await a.enter('8355');
    await a.shot('waiting');
    assert.ok(a.room.locked);
    const roomCode = a.room.code;
    await a.visit();
    await screen(a.p, 'lodge');
    assert.equal(a.room.code, roomCode);
    await a.press('invite');
    await a.selectPlayer(b, 'friends');
    await pause(3100);
    await a.press('invite', 'confirm', 'back', 'back');
    await b.press('back', 'refresh', 'invites', 'message0', 'join', 'join');
    await b.enter('8355');
    await b.shot('joined');
    assert.equal(b.room.players.length, 2);
    await Promise.all([a.press('ready'), b.press('ready')]);
    await Promise.all([screen(a.p, 'play'), screen(b.p, 'play')]);
    await a.shot('countdown');
    await Promise.all(
      [a, b].map(async (u) => {
        await u.p.waitForFunction(() => document.querySelector('#game').dataset.urgent === 'true');
        await u.p.locator(u === a ? '#jump' : '#skill').tap({ force: true });
      }),
    );
    // At the apex the ground can leave the jumping player's field of view.
    // Keep both real viewpoints to check the two silhouettes during a pass.
    await Promise.all([a.shot('play'), b.shot('play')]);
    await Promise.all([screen(a.p, 'result'), screen(b.p, 'result')]);
    await a.shot('result');
    assert.equal(a.room.status, 'finished');
    assert.equal(b.room.status, 'finished');
    assert.ok(a.room.state.lanes.every((l) => l.clearedGaps >= 1));
    assert.ok(b.room.results.every((r) => r.rated));
    console.log(
      'Reconnect, private invitation, synchronized race, two different controls and rated settlement passed.',
    );
    await a.press('#retry', 'rematch');
    await b.press('#retry', 'rematch');
    await b.enter('8355');
    assert.equal(a.room.code, b.room.code);
    assert.notEqual(a.room.code, roomCode);
    await a.press('leave', 'confirm', 'rankings', 'board3');
    await a.shot('rank');
    await a.press('board4', 'board5', 'board2', 'route', 'fair', 'route1');
    await a.shot('fair');
    await a.press('fly');
    await screen(a.p, 'play');
    await a.press('#pause-button');
    a.blockRetry = true;
    await a.press('#pause-retry');
    await screen(a.p, 'pause');
    assert.equal(a.rejected, true);
    assert.ok(!a.cancelled);
    a.blockRetry = false;
    await a.press('#resume-game');
    await screen(a.p, 'play');
    await a.p.waitForFunction(() => document.querySelector('#game').dataset.urgent === 'true');
    await a.p.keyboard.press('Space');
    await screen(a.p, 'result');
    await a.p.waitForSelector('#retry:enabled');
    assert.ok(a.settled?.gain.coins);
    assert.equal(a.settled.assisted, false);
    await a.press('#result-screen [data-go=home]', '#start-game');
    await screen(a.p, 'play');
    await a.press('#pause-button', '#pause-screen [data-go=home]');
    await screen(a.p, 'home');
    for (let i = 0; i < 32 && !a.cancelled; i++) await pause(100);
    assert.ok(a.cancelled);
    console.log('Rematch, ranking, verified solo, pause and cancellation passed.');
    if (local) {
      a.lose = '/match';
      await a.press('#race', 'match', 'confirm');
      await a.shot('queue');
      assert.ok(a.recovered, 'a read-only request must recover the original seat');
      assert.ok(a.room.quickMatch);
      await a.press('leave', 'confirm');
      assert.equal(a.room.status, 'abandoned');
      await a.press('rooms', 'create', 'public', 'open', 'recruit', 'invite', 'confirm');
      await a.shot('recruit');
      await b.visit();
      await b.press('#race', 'lobby', 'refresh');
      assert.equal(b.box.publicMessages[0].roomCode, a.room.code);
      await b.press('message0', 'join', 'join');
      assert.equal(b.room.code, a.room.code);
      assert.equal(b.room.players.length, 2);
      await b.press('leave', 'confirm');
      console.log('Match recovery, cancellation, public recruitment and join passed.');
    }
    assert.deepEqual(errors, []);
  } catch (e) {
    console.log('Network and page errors:', errors);
    for (const u of users) {
      console.log(
        'At',
        u.name,
        u.last,
        await u.p.getAttribute('#game', 'data-screen'),
        await u.p.getAttribute('#lodge-screen', 'data-page'),
        await u.p.locator('#notice').textContent(),
      );
      await u.shot('failure', true);
    }
    throw e;
  } finally {
    for (const u of users) await u.p.unrouteAll({ behavior: 'wait' });
  }
});
