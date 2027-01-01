import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { context } from 'esbuild';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const social = process.argv.includes('--social');
const classicBoard = social && process.argv.includes('--classic-board');
let expectedRejection;
const bulletins = process.argv.includes('--bulletins');
const record = process.argv.includes('--record');
const release = process.argv.includes('--h5-release');
if (release)
  assert(
    process.env.ORCHARD_DIST && !social,
    '--h5-release requires an extracted ORCHARD_DIST and simulated network',
  );
const out = process.env.ORCHARD_CHECK_DIR
  ? process.env.ORCHARD_CHECK_DIR + '/'
  : fileURLToPath(new URL('../outputs/check/', import.meta.url));
await mkdir(out, { recursive: true });
const server = await context({});
const { port } = await server.serve({
  servedir:
    process.env.ORCHARD_DIST ||
    fileURLToPath(new URL(social ? '../outputs/connected-test/' : '../dist/', import.meta.url)),
  host: '127.0.0.1',
  port: social ? 4178 : 0,
});
const url = 'http://127.0.0.1:' + port + '/';
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || process.env.CHROMIUM_PATH,
  ...(process.env.ORCHARD_CHROME ? { channel: 'chrome' } : {}),
  args:
    process.platform === 'win32'
      ? ['--use-angle=d3d11', '--ignore-gpu-blocklist']
      : ['--enable-unsafe-swiftshader'],
});
const errors = [];
const base = Date.UTC(2026, 9, 10, 4); // Noon in Hangzhou regardless of the runner's time zone.
const forecasts = new WeakMap();
const options = { viewport: { width: 390, height: 844 }, hasTouch: true };
const bulletinPlayer = '00000000-0000-4000-8000-000000000001';
const bulletinReceipt = { id: 'browser-grant', coins: 120 };
let noMail = false,
  bulletinClaimed = false,
  bulletinClaims = 0;
function observe(page) {
  page.setDefaultTimeout(25000);
  page.on('pageerror', (e) => {
    console.error(e.message);
    errors.push(e.message);
  });
  page.on('response', (r) => {
    if (
      social &&
      r.url().endsWith('/games/my-orchard') &&
      r.request().method() === 'POST' &&
      r.request().postDataJSON()?.action === 'weather'
    )
      forecasts.set(page, r);
    if (
      classicBoard &&
      !expectedRejection &&
      r.status() === 422 &&
      r.url().endsWith('/games/my-orchard') &&
      r.request().method() === 'POST' &&
      r.request().postDataJSON()?.action === 'publish' &&
      r.request().postDataJSON()?.cultivars
    )
      expectedRejection = r;
    else if (r.status() >= 400 && !r.url().endsWith('favicon.ico'))
      errors.push(r.status() + ' ' + r.url());
  });
}
const clock = (p, ms) => p.clock.setFixedTime(new Date(base + ms));
async function open(opts = options, link = url) {
  const p = await (await browser.newContext(opts)).newPage();
  observe(p);
  if (social && process.env.ORCHARD_TEST_LOOPBACK_PORT) {
    const port = Number(process.env.ORCHARD_TEST_LOOPBACK_PORT);
    assert(Number.isInteger(port) && port > 1024 && port < 65536);
    await p.addInitScript((port) => {
      window.__COMPETITION_CONFIG__ = {
        game: 'my-orchard',
        platform: 'h5',
        competitionEnabled: true,
        apiUrl: 'http://127.0.0.1:' + port + '/api/competition/v1',
      };
    }, port);
  }
  if (!social) await clock(p, 0);
  if (process.argv.includes('--cabin'))
    await p.addInitScript(() => {
      const active = new Set();
      const proto = AudioBufferSourceNode.prototype;
      const { start, stop } = proto;
      proto.start = function (...args) {
        const result = start.apply(this, args);
        if (this.buffer.duration > 10) {
          active.add(this);
          this.addEventListener('ended', () => active.delete(this), { once: true });
        }
        return result;
      };
      proto.stop = function (...args) {
        active.delete(this);
        return stop.apply(this, args);
      };
      window.finishAudio = (song) =>
        [...active].find((src) => src.buffer.duration > 30 === song)?.stop();
      window.orchardAudio = () => [...active].map((src) => src.buffer.duration);
    });
  // Never write a test invitation to a developer's system clipboard.
  await p.addInitScript(() => {
    Object.defineProperty(navigator, 'share', { value: undefined });
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (t) => {
          window.invitation = t;
        },
      },
    });
  });
  // Exercise the exact upload ZIP without creating production players or claims.
  if (release)
    await p.addInitScript(() => {
      window.adCalls = [];
      window.adOutcome = 'cancel';
      window.tap = {
        createRewardedVideoAd: ({ adUnitId }) => {
          let close, fail;
          return {
            onClose(fn) {
              close = fn;
            },
            offClose(fn) {
              if (close === fn) close = null;
            },
            onError(fn) {
              fail = fn;
            },
            offError(fn) {
              if (fail === fn) fail = null;
            },
            load: async () => {},
            destroy() {},
            async show() {
              window.adCalls.push(adUnitId);
              if (window.adOutcome === 'error') {
                fail?.({ errCode: 1003 });
                return;
              }
              const done = close;
              done?.({ isEnded: window.adOutcome === 'complete' });
              done?.({ isEnded: true });
            },
          };
        },
      };
    });
  if (bulletins || release)
    await p.route(release ? /^https:\/\// : 'https://orchard-test.invalid/**', async (route) => {
      if (
        release &&
        !route.request().url().startsWith('https://api.nenggongzhiren.cn/small-games/v1/')
      ) {
        errors.push('Unexpected external URL on release fixture');
        return route.abort();
      }
      const request = route.request(),
        endpoint = new URL(request.url()).pathname;
      const headers = {
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'POST, OPTIONS',
        'access-control-allow-headers': 'authorization, content-type',
      };
      if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
      const input = request.postDataJSON();
      let result;
      if (endpoint.endsWith('/sessions/guest') || endpoint.endsWith('/sessions/refresh'))
        result = {
          identityKind: 'guest',
          game: 'my-orchard',
          playerId: bulletinPlayer,
          sessionId: '00000000-0000-4000-8000-000000000002',
          token: 'a'.repeat(64),
          refreshToken: 'b'.repeat(64),
          expiresAt: base + 3600000,
          refreshExpiresAt: base + 7200000,
        };
      else if (input.action === 'weather') result = { me: bulletinPlayer, time: base, version: 1 };
      else if (input.action === 'announcements')
        result = {
          me: bulletinPlayer,
          announcements: noMail
            ? []
            : [
                {
                  id: bulletinReceipt.id,
                  title: '果园维护补偿',
                  body: '感谢耐心等待，欢迎回到果园。',
                  coins: bulletinClaimed ? 0 : bulletinReceipt.coins,
                  claimed: bulletinClaimed,
                  ...(bulletinClaimed ? { receipt: bulletinReceipt } : {}),
                },
              ],
        };
      else if (input.action === 'claim-announcement') {
        assert.equal(input.id, bulletinReceipt.id);
        assert.equal(request.headers().authorization, 'Bearer ' + 'a'.repeat(64));
        bulletinClaimed = true;
        bulletinClaims++;
        result = { me: bulletinPlayer, receipt: bulletinReceipt };
      } else throw Error('Unexpected bulletin fixture request');
      return route.fulfill({ status: 200, headers, json: result });
    });
  await p.goto(link);
  return p;
}
const value = (p, key) => p.locator('body').getAttribute('data-' + key);
// SwiftShader can take over a second per 3D frame. Simulation steps are
// capped at 94 ms, so only camera and pet animations get extra wall time.
const motionTimeout =
  process.platform === 'linux' ? { pet: 120_000, turning: 45_000, mode: 45_000 } : {};
async function wait(p, key, v) {
  try {
    await p.locator('body[data-' + key + '="' + v + '"]').waitFor({ timeout: motionTimeout[key] });
  } catch (error) {
    console.error(
      'State before timeout',
      await p.evaluate(() => ({ ...document.body.dataset })).catch(() => null),
    );
    throw error;
  }
}
const state = (p, v) => wait(p, 'screen', v);
const still = (p) => wait(p, 'turning', 'false');
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function coords(p, id, settled = false) {
  // The buttons and the picking canvas share the same viewport. Resolve the
  // current target and read its position together, including after a seek.
  const selector = (settled ? 'body[data-turning="false"] ' : '') + '#' + id;
  return p.locator(selector).evaluate(
    (el) => {
      const b = el.getBoundingClientRect();
      if (!b.width || !b.height) throw Error('No target bounds: ' + el.id);
      return [b.x + b.width / 2, b.y + b.height / 2];
    },
    undefined,
    { timeout: settled ? motionTimeout.turning : undefined },
  );
}
async function tap(p, id) {
  // Use the real picking ray even when several small fruit hit areas overlap.
  try {
    await p.touchscreen.tap(...(await coords(p, id)));
    if (id === 'start') {
      await p.waitForFunction(() => ['welcome', 'play'].includes(document.body.dataset.screen));
      if ((await value(p, 'screen')) === 'welcome') {
        await tap(p, 'settle');
        await state(p, 'play');
      }
    }
  } catch (e) {
    console.error(
      'Missing ' + id,
      await p.evaluate(() => [
        JSON.stringify(document.body.dataset),
        Array.from(document.querySelectorAll('nav button'), (b) => b.id).slice(0, 29),
      ]),
    );
    throw e;
  }
}
async function shot(p, name) {
  await pause(175);
  await p.screenshot({ path: out + name + '.jpg', quality: 94 });
}
async function drag(p, from, to, steps = 9) {
  await p.mouse.move(...from);
  await p.mouse.down();
  await p.mouse.move(...to, { steps });
  await p.mouse.up();
}
async function walkAndLook(p) {
  const c = await p.context().newCDPSession(p);
  const [x, y] = await coords(p, 'move');
  assert.equal(await p.locator('#look').count(), 0);
  const [u, v] = [299, 569];
  const left = { x, y: y - 39, id: 1 };
  const right = { x: u, y: v + 38, id: 2 };
  const touch = (type, ...touchPoints) => c.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', { x: 145, y: 180, id: 3 }, { x: 245, y: 180, id: 4 });
  await touch('touchMove', { x: 115, y: 120, id: 3 }, { x: 275, y: 240, id: 4 });
  await wait(p, 'zoom', '2.00');
  await touch('touchMove', { x: 145, y: 180, id: 3 }, { x: 245, y: 180, id: 4 });
  await touch('touchEnd');
  await wait(p, 'zoom', '1.00');
  assert.equal(await value(p, 'mode'), 'walk');
  await touch('touchStart', right);
  await touch('touchMove', { ...right, y: 188 });
  await p.locator('#tree-53').waitFor({ state: 'detached' });
  await pause(800);
  await shot(p, 'boots');
  await touch('touchStart', { ...right, y: 188 }, left);
  await pause(345);
  await shot(p, 'walk-step');
  await touch('touchMove', { ...right, x: u - 18, y: v - 35 }, left);
  await pause(670);
  assert.equal(await value(p, 'mode'), 'walk');
  assert.equal(await value(p, 'picked'), '0');
  await shot(p, 'walk-turn');
  await touch('touchEnd');
  await c.detach();
  await p.reload();
  await tap(p, 'start');
}
async function pinch(p) {
  const c = await p.context().newCDPSession(p);
  const touch = (type, d) =>
    c.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: d
        ? [
            { x: 195 - d, y: 400, id: 1 },
            { x: 195 + d, y: 400, id: 2 },
          ]
        : [],
    });
  await touch('touchStart', 32);
  for (const d of [41, 50, 73, 92, 109, 135]) await touch('touchMove', d);
  await touch('touchEnd', 0);
  await c.detach();
  await wait(p, 'mode', 'tree');
  assert(Number(await value(p, 'zoom')) > 2);
}
async function toggleMotion(p, reduced) {
  await tap(p, 'settings');
  await tap(p, 'reduced');
  assert.equal(await p.locator('#reduced').getAttribute('aria-label'), reduced ? '开启' : '关闭');
  await tap(p, 'resume');
  await state(p, 'play');
}
async function harvest(p, offset = 0) {
  assert.equal(await p.locator('#auto-seek').count(), 0);
  for (let i = 0; i < 12; i++) {
    await tap(p, 'seek');
    const [x, y] = await coords(p, 'pick-' + i, true);
    const viewport = p.viewportSize();
    assert(Math.hypot(x - viewport.width / 2, y - viewport.height / 2) < 3, 'focus ' + i);
    await p.mouse.click(x, y);
    await wait(p, 'picked', offset + i + 1);
  }
}
async function buy(p, id, next = 'play') {
  await tap(p, 'item-' + id);
  await state(p, 'detail');
  await tap(p, 'confirm');
  await state(p, next);
}
async function visit(p) {
  await state(p, 'arrival');
  await tap(p, 'visit');
  await state(p, 'play');
  await tap(p, 'map');
  assert.equal(await p.locator('#map-shop,#select-seed,#expand').count(), 0);
  await tap(p, 'plot-53');
  await tap(p, 'locate');
  await still(p);
  await tap(p, 'seek');
  await still(p);
  assert.equal(await p.locator('[id^=pick-],#auto-seek').count(), 0);
  await p.touchscreen.tap(195, 422);
  assert.equal(await p.locator('#basket,#shop,#outfit,#water').count(), 0);
  await shot(p, 'visitor');
  await tap(p, 'return');
  assert.equal(await value(p, 'picked'), '0');
}
async function check() {
  const p = await open();
  await state(p, 'home');
  await shot(p, 'home');
  await tap(p, 'start');
  assert.equal(await p.locator('#light').getAttribute('aria-label'), '当前白天，点击切换星夜');
  await shot(p, 'day');
  await walkAndLook(p);
  const [fx, fy] = await coords(p, 'pick-0');
  await drag(p, [fx, fy], [fx + 36, fy - 12]);
  assert.equal(await value(p, 'picked'), '0');
  await pinch(p);
  await shot(p, 'pinch');
  assert.equal(await value(p, 'picked'), '0');
  await tap(p, 'back-walk');
  await still(p);
  await p.reload();
  await tap(p, 'start');
  const stale = await p.context().newPage();
  observe(stale);
  await stale.goto(url);
  await state(stale, 'home');
  // Keep the original save loaded without animating a second WebGL scene.
  await tap(stale, 'settings');
  await state(stale, 'settings');
  await p.bringToFront();
  await p.mouse.move(193, 418);
  await p.mouse.wheel(0, -136);
  await wait(p, 'mode', 'tree');
  await still(p);
  await tap(p, 'bug');
  await still(p);
  await shot(p, 'ladybird');
  assert(Number(await value(p, 'zoom')) > 20);
  await tap(p, 'whole');
  await still(p);
  await drag(p, [161, 386], [303, 392]);
  await tap(p, 'scenery');
  await wait(p, 'scenery', true);
  assert.equal(await p.locator('#basket').count(), 0);
  await p.touchscreen.tap(109, 98);
  await wait(p, 'scenery', false);
  await harvest(p);
  await pause(550);
  await shot(p, 'clear');
  await tap(p, 'basket');
  await shot(p, 'basket');
  await tap(p, 'sell');
  await state(p, 'receipt');
  await shot(p, 'receipt');
  assert.equal(await value(p, 'coins'), '72');
  await tap(p, 'continue');
  await tap(p, 'back-walk');
  await tap(p, 'tasks');
  await shot(p, 'tasks');
  for (let i = 0; i < 3; i++) {
    await tap(p, 'claim-' + i);
    await p.locator('#claim-' + i).waitFor({ state: 'detached' });
  }
  await tap(p, 'close');
  await wait(p, 'coins', 147);
  console.log('HARVEST_AND_SALE_OK');
  await tap(p, 'shop');
  await shot(p, 'shop');
  await tap(p, 'item-4');
  await shot(p, 'seeds');
  await tap(p, 'confirm');
  await state(p, 'map');
  assert.equal(await p.locator('[id^=plot-]').count(), 120);
  await shot(p, 'map');
  await tap(p, 'plot-54');
  await tap(p, 'map-zoom');
  await shot(p, 'map-near');
  await tap(p, 'sow');
  await state(p, 'play');
  await still(p);
  await wait(p, 'phase', 0);
  await shot(p, 'planted');
  await tap(p, 'water');
  await wait(p, 'phase', 1);
  await pause(498);
  await shot(p, 'watering');
  await tap(p, 'feed');
  await shot(p, 'feed');
  await tap(p, 'apply-0');
  await shot(p, 'fertilizer');
  await buy(p, 20, 'feed');
  await tap(p, 'apply-0');
  await state(p, 'play');
  await wait(p, 'coins', 87);
  const ripeAt = 5.75 * 86400000;
  await clock(p, ripeAt * 0.29);
  await wait(p, 'phase', 2);
  await shot(p, 'sapling');
  await clock(p, ripeAt * 0.375);
  await wait(p, 'phase', 3);
  await tap(p, 'seek');
  await still(p);
  await shot(p, 'bud');
  await clock(p, ripeAt * 0.42);
  await wait(p, 'phase', 4);
  await shot(p, 'flower');
  await clock(p, ripeAt * 0.47);
  await wait(p, 'phase', 5);
  await tap(p, 'seek');
  await still(p);
  await shot(p, 'green');
  // Close the page during fruit set. A new JS engine must derive the ripe
  // wave before the first render without receiving any server timestamp.
  await p.goto('about:blank');
  await clock(p, ripeAt + 1200);
  await p.goto(url);
  await state(p, 'home');
  await wait(p, 'phase', 6);
  await wait(p, 'tree', 54);
  await tap(p, 'start');
  await tap(p, 'map');
  await tap(p, 'locate');
  await still(p);
  await clock(p, ripeAt + 20000);
  await pause(850);
  await tap(p, 'pick-0');
  await still(p);
  assert.equal(await value(p, 'picked'), '12');
  assert(Number(await value(p, 'zoom')) > 13);
  await shot(p, 'cherry');
  await drag(p, [115, 397], [249, 403]);
  await p.mouse.move(190, 406);
  await p.mouse.wheel(0, -720);
  await pause(118);
  assert(Number(await value(p, 'zoom')) > 25);
  await shot(p, 'rotate');
  await tap(p, 'whole');
  await still(p);
  // First crop uses animated seeks. Exercise reduced motion on the repeats.
  // All 60 fruit still need a centered hit, a manual pick and a count check.
  await toggleMotion(p, true);
  await harvest(p, 12);
  await tap(p, 'basket');
  await tap(p, 'sell');
  await state(p, 'receipt');
  await wait(p, 'coins', 207);
  // Earn the remaining pet budget from three independent later harvests.
  for (let round = 1; round <= 3; round++) {
    await tap(p, 'continue');
    await clock(p, ripeAt + round * 26 * 3600000 + 30000);
    await p.locator('#seek[aria-label="找果子"]').waitFor({ state: 'attached' });
    await tap(p, 'whole');
    await still(p);
    await harvest(p, 12 + 12 * round);
    if (round === 3) await toggleMotion(p, false);
    await tap(p, 'basket');
    await tap(p, 'sell');
    await state(p, 'receipt');
    await wait(p, 'coins', 207 + 120 * round);
  }
  console.log('OFFLINE_CHERRY_OK');
  await tap(p, 'plant');
  await tap(p, 'tab-3');
  await shot(p, 'dogs');
  await tap(p, 'item-13');
  await shot(p, 'dog-preview');
  await drag(p, [154, 304], [271, 305]);
  await tap(p, 'confirm');
  await wait(p, 'mode', 'pet');
  await still(p);
  await tap(p, 'order-thirsty');
  await wait(p, 'pet', 'drink');
  await pause(1400);
  await shot(p, 'drink');
  await tap(p, 'order-fetch');
  await wait(p, 'pet', 'bring');
  await shot(p, 'fetch');
  await wait(p, 'pet', 'drop');
  await tap(p, 'order-circle');
  await wait(p, 'pet', 'circle');
  await shot(p, 'circle');
  await tap(p, 'order-sleep');
  await wait(p, 'pet', 'sleep');
  await pause(1650);
  await shot(p, 'nap');
  await tap(p, 'order-follow');
  await wait(p, 'mode', 'walk');
  await still(p);
  await p.keyboard.down('w');
  await pause(550);
  await p.keyboard.up('w');
  await tap(p, 'shop');
  await tap(p, 'tab-2');
  await shot(p, 'cats');
  await buy(p, 8);
  await still(p);
  await shot(p, 'cat');
  await tap(p, 'order-fetch');
  await wait(p, 'pet', 'pickup');
  await pause(380);
  await shot(p, 'cat-pickup');
  await wait(p, 'pet', 'bring');
  await wait(p, 'pet', 'offer');
  await pause(530);
  await shot(p, 'cat-offer');
  await tap(p, 'order-receive');
  await wait(p, 'pet', 'drop');
  await pause(344);
  await shot(p, 'cat-handover');
  await pause(1100);
  await tap(p, 'back-walk');
  await tap(p, 'pets');
  await shot(p, 'companions');
  await tap(p, 'close');
  await tap(p, 'outfit');
  await shot(p, 'outfit');
  await buy(p, 17, 'detail');
  await p.locator('#confirm[aria-label="换上它"]').waitFor();
  await tap(p, 'confirm');
  await state(p, 'play');
  await tap(p, 'shop');
  await tap(p, 'tab-3');
  await buy(p, 15);
  await wait(p, 'mode', 'pet');
  await still(p);
  await shot(p, 'husky');
  await tap(p, 'back-walk');
  await tap(p, 'shop');
  await tap(p, 'tab-3');
  await buy(p, 13);
  await wait(p, 'coins', 57);
  await tap(p, 'back-walk');
  await still(p);
  console.log('ANIMALS_AND_OUTFIT_OK');
  await clock(p, 10 * 86400000 + 10 * 3600000);
  await wait(p, 'phase', 6);
  await p.locator('body.night').waitFor();
  assert.equal(await p.locator('#light').getAttribute('aria-label'), '当前星夜，点击切换白天');
  await shot(p, 'night');
  await tap(p, 'settings');
  await shot(p, 'settings');
  await tap(p, 'credits');
  await state(p, 'credits');
  await shot(p, 'credits');
  await tap(p, 'close');
  await tap(p, 'help');
  await shot(p, 'help');
  await tap(p, 'learn');
  await tap(p, 'invite');
  await shot(p, 'invite');
  await tap(p, 'share');
  await p.waitForFunction(() => window.invitation?.includes('visit='));
  const link = await p.evaluate(() => window.invitation);
  assert.equal(new URL(link).origin, new URL(url).origin);
  await stale.bringToFront();
  await tap(stale, 'resume');
  await state(stale, 'home');
  await tap(stale, 'start');
  await tap(stale, 'light');
  await wait(stale, 'save', false);
  await stale.close();
  await p.reload();
  await tap(p, 'start');
  await wait(p, 'picked', 60);
  await wait(p, 'coins', 57);
  await tap(p, 'settings');
  await state(p, 'settings');
  const q = await open(options, link);
  await state(q, 'arrival');
  await shot(q, 'arrival');
  await visit(q);
  await tap(q, 'settle');
  await state(q, 'play');
  await tap(q, 'invite');
  await tap(q, 'read');
  await q.getByRole('textbox', { name: '果园码' }).fill(link);
  await q.locator('#read-code button[value=ok]').click();
  await visit(q);
  await q.context().close();
  await p.bringToFront();
  await tap(p, 'resume');
  await state(p, 'play');
  for (const [width, height] of [
    [320, 568],
    [430, 932],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await shot(p, 'size-' + width);
    await tap(p, 'settings');
    await tap(p, 'resume');
    await tap(p, 'map');
    await tap(p, 'close');
  }
  await tap(p, 'settings');
  await tap(p, 'home');
  await state(p, 'home');
  await p.context().close();
  const moon = await open();
  await tap(moon, 'start');
  await tap(moon, 'light');
  await moon.locator('body.night').waitFor();
  assert.equal(await moon.locator('#light').getAttribute('aria-label'), '当前星夜，点击切换白天');
  await tap(moon, 'light');
  await moon.locator('body:not(.night)').waitFor();
  assert.equal(await moon.locator('#light').getAttribute('aria-label'), '当前白天，点击切换星夜');
  await tap(moon, 'light');
  await moon.locator('body.night').waitFor();
  await tap(moon, 'inspect');
  await wait(moon, 'mode', 'tree');
  await still(moon);
  await tap(moon, 'seek');
  await still(moon);
  await moon.mouse.move(...(await coords(moon, 'pick-0')));
  await shot(moon, 'moon-apple');
  assert.equal(await value(moon, 'picked'), '0');
  await moon.context().close();
}
async function expansion(entry = url) {
  const p = await open(options, entry + '?dev=1');
  await state(p, 'home').catch(async (error) => {
    console.error(await p.locator('body').innerText(), errors);
    throw error;
  });
  await tap(p, 'start');
  await tap(p, 'settings');
  await tap(p, 'slower');
  await shot(p, 'slower');
  await tap(p, 'faster');
  await tap(p, 'resume');
  await tap(p, 'shop');
  await tap(p, 'dev-coins');
  await wait(p, 'coins', 1000);
  await shot(p, 'dev-coins');
  await tap(p, 'gallery');
  await shot(p, 'gallery');
  for (const [group, id] of [
    [0, 1],
    [1, 49],
    [2, 81],
    [3, 101],
    [4, 113],
    [5, 125],
    [6, 139],
  ]) {
    await tap(p, 'section-' + group);
    await tap(p, 'style-' + id);
    await state(p, 'sample');
    if (group < 3) {
      await tap(p, 'spot-next');
      await tap(p, 'spot-prev');
    }
    await shot(p, 'garden-' + id);
    if (group === 4 || group === 5 || group === 6) {
      for (let k = 1; k < (group === 4 ? 12 : group === 5 ? 14 : 4); k++) {
        await tap(p, 'spot-next');
        await shot(p, 'garden-' + (id + k));
      }
    }
    await tap(p, 'close');
    await wait(p, 'coins', 1000);
  }
  await tap(p, 'section-0');
  await tap(p, 'style-1');
  await tap(p, 'apply-style');
  await wait(p, 'coins', 974);
  await tap(p, 'section-7');
  await tap(p, 'style-1');
  await tap(p, 'clear-style');
  await wait(p, 'coins', 974);
  await tap(p, 'close');
  await tap(p, 'close');
  await tap(p, 'tasks');
  await tap(p, 'weekly');
  await shot(p, 'week');
  await tap(p, 'draw');
  await shot(p, 'prizes');
  await tap(p, 'prize-info');
  await shot(p, 'wheel-info');
  await tap(p, 'dismiss-prizes');
  await tap(p, 'draw-prize');
  await p.locator('#draw-prize').waitFor({ state: 'detached' });
  await shot(p, 'wheel-spin');
  await pause(3500);
  await shot(p, 'wheel-award');
  await pause(1450);
  await p.locator('#demo-spin').waitFor({ state: 'attached' });
  await shot(p, 'wheel-done');
  const won = await value(p, 'coins');
  await tap(p, 'demo-disc');
  await p.locator('#demo-spin').waitFor({ state: 'detached' });
  await shot(p, 'wheel-demo');
  await p.locator('#demo-spin').waitFor({ state: 'attached' });
  await shot(p, 'wheel-repeat');
  assert.equal(await value(p, 'coins'), won);
  await tap(p, 'close');
  await tap(p, 'close');
  await tap(p, 'shop');
  for (const id of [8, 10, 12, 13]) {
    await tap(p, id < 12 ? 'tab-2' : 'tab-3');
    await buy(p, id);
    await tap(p, 'back-walk');
    if (id !== 13) await tap(p, 'shop');
  }
  await tap(p, 'pets');
  assert.equal(await p.locator('[id^=see-]').count(), 4);
  await shot(p, 'multi-pets');
  await tap(p, 'see-0');
  await tap(p, 'order-sit');
  await wait(p, 'pet', 'sit');
  await tap(p, 'pets');
  await tap(p, 'see-1');
  await tap(p, 'order-sleep');
  await wait(p, 'pet', 'sleep');
  await tap(p, 'pets');
  await tap(p, 'see-0');
  await wait(p, 'pet', 'sit');
  await p.reload();
  await state(p, 'home');
  await wait(p, 'coins', 0);
  await tap(p, 'title-coins');
  await tap(p, 'trial');
  await state(p, 'play');
  await wait(p, 'coins', 16000);
  await shot(p, 'full-garden');
  await tap(p, 'shop');
  await tap(p, 'item-0');
  await state(p, 'detail');
  assert.equal(await p.locator('#more').count(), 0);
  await shot(p, 'full-seed');
  await tap(p, 'return-seed');
  await wait(p, 'coins', 16018);
  assert.equal(await p.locator('#return-seed').count(), 0);
  await tap(p, 'confirm');
  await state(p, 'expand');
  await wait(p, 'coins', 16018);
  await tap(p, 'close');
  await state(p, 'map');
  for (let n = 120; n < 168; n += 12) {
    assert.equal(await p.locator('[id^=plot-]').count(), n);
    await tap(p, 'expand');
    await tap(p, 'confirm-expand');
    await state(p, 'map');
  }
  assert.equal(await p.locator('#expand').count(), 0);
  assert.equal(await p.locator('[id^=plot-]').count(), 168);
  await wait(p, 'coins', 15298);
  await tap(p, 'map-shop');
  await tap(p, 'item-0');
  await tap(p, 'row-quantity');
  await shot(p, 'row-buy');
  await tap(p, 'confirm');
  await state(p, 'map');
  await wait(p, 'coins', 15082);
  await tap(p, 'row');
  await shot(p, 'row-plan');
  await tap(p, 'row');
  await tap(p, 'plot-120');
  await tap(p, 'row');
  await tap(p, 'sow');
  await p.locator('#water-row').waitFor();
  await shot(p, 'row-sown');
  await tap(p, 'water-row');
  await wait(p, 'tree', 120);
  await wait(p, 'phase', 1);
  await still(p);
  await shot(p, 'row-water');
  await tap(p, 'map');
  await tap(p, 'select-seed');
  await tap(p, 'seed-4');
  await tap(p, 'plot-167');
  await shot(p, 'last-tile');
  await tap(p, 'sow');
  await wait(p, 'tree', 167);
  await wait(p, 'phase', 0);
  await tap(p, 'water');
  await wait(p, 'phase', 1);
  await tap(p, 'back-walk');
  await still(p);
  await tap(p, 'invite');
  await tap(p, 'share');
  await p.waitForFunction(() => window.invitation?.includes('grove='));
  const link = await p.evaluate(() => window.invitation);
  const params = new URL(link).searchParams;
  assert.equal(params.get('visit').length, 250);
  assert(params.get('grove').length > 0);
  assert.deepEqual([...params.keys()].sort(), ['cultivars', 'grove', 'visit']);
  assert.equal(params.get('cultivars').length, 58);
  const q = await open(options, link);
  await state(q, 'arrival');
  await tap(q, 'visit');
  await tap(q, 'map');
  assert.equal(await q.locator('[id^=plot-]').count(), 168);
  await tap(q, 'plot-131');
  assert.equal(await q.locator('#water-row,#sow,#row,#select-seed').count(), 0);
  await tap(q, 'plot-167');
  await tap(q, 'locate');
  await still(q);
  await wait(q, 'tree', 167);
  await wait(q, 'phase', 1);
  assert.equal(await q.locator('#water,#feed,#shop').count(), 0);
  await shot(q, 'guest-sprout');
  await q.context().close();
  await p.bringToFront();
  await p.reload();
  await state(p, 'home');
  await wait(p, 'coins', 0);
  await tap(p, 'start');
  await tap(p, 'map');
  assert.equal(await p.locator('[id^=plot-]').count(), 120);
  await p.context().close();
  console.log('EXPANSION_AND_LONG_INVITE_OK');
}
async function privateDiary(p) {
  const note = '田园日记 · 看小鸭游泳 🦆';
  const sent = [];
  const inspect = (request) => {
    if (request.url().includes('/diary') || request.postData()?.includes('看小鸭游泳'))
      sent.push(request.url());
  };
  p.on('request', inspect);
  await tap(p, 'cabin');
  await tap(p, 'diary');
  await tap(p, 'diary-write');
  await p.locator('#note-body').fill(note);
  await p.locator('#write-entry button[value=ok]').click();
  await p.locator('#diary-edit').waitFor();
  assert.equal(await p.locator('#backup,#restore,#clear-cloud').count(), 0);
  await tap(p, 'diary-edit');
  assert.equal(await p.locator('#note-body').inputValue(), note);
  await p.locator('#write-entry button[value=cancel]').click();
  await tap(p, 'close');
  await tap(p, 'diary-delete');
  await tap(p, 'yes');
  await p.locator('#diary-write').waitFor();
  await tap(p, 'close');
  await tap(p, 'return-garden');
  p.off('request', inspect);
  assert.deepEqual(sent, []);
  console.log('ORCHARD_DIARY_STAYS_ON_DEVICE_OK');
}
async function cabinFlow() {
  const p = await open();
  await tap(p, 'start');
  await state(p, 'play');
  const cloudButtons = await p.locator('#ranking').count();
  if (!process.env.ORCHARD_DIST) assert.equal(cloudButtons, 0);
  await shot(p, 'compact-hud');
  const left = ['invite', 'tasks', 'wheel-open', 'go-home'],
    right = ['atlas', 'farm', 'pond', 'cabin'];
  for (let i = 0; i < left.length; i++) {
    const [x, y] = await coords(p, left[i]),
      [x2, y2] = await coords(p, right[i]);
    assert(Math.abs(y - y2) < 1.1 && Math.abs(x + x2 - 390) < 1.1);
    if (i) assert(Math.abs(y - (await coords(p, left[i - 1]))[1] - 56) < 1.1);
  }
  await tap(p, 'farm');
  await wait(p, 'area', 'pasture');
  await shot(p, 'free-meadow');
  await drag(p, [141, 421], [256, 401]);
  await tap(p, 'crouch');
  await tap(p, 'residents');
  await state(p, 'farm');
  await shot(p, 'hen-family');
  await tap(p, 'animal-next');
  await shot(p, 'white-duck');
  await tap(p, 'befriend');
  await state(p, 'play');
  if (await p.locator('#pond').count()) await tap(p, 'pond');
  await wait(p, 'area', 'pond');
  const boat = (text) =>
    p.locator('#boat[aria-label="' + text + '"]').waitFor({ state: 'attached' });
  await shot(p, 'shoreline');
  await tap(p, 'boat');
  await boat('登船中');
  await pause(313);
  await shot(p, 'boarding');
  await still(p);
  await boat('靠岸');
  assert((await coords(p, 'residents'))[1] < (await coords(p, 'sprinkle'))[1]);
  const clearOfTools = await p.evaluate(() => {
    const tab = document
      .querySelector('[data-game-dev-tools]')
      ?.shadowRoot?.querySelector('[data-toggle]')
      ?.getBoundingClientRect();
    if (!tab?.width) return true;
    return ['residents', 'pasture', 'boat-view', 'quiet-country'].every((id) => {
      const b = document.getElementById(id).getBoundingClientRect();
      return (
        b.right <= tab.left || b.left >= tab.right || b.top >= tab.bottom || b.bottom <= tab.top
      );
    });
  });
  assert(clearOfTools, 'developer tab obscures an action while rowing');
  await shot(p, 'on-water');
  await tap(p, 'sprinkle');
  await pause(201);
  await shot(p, 'scattering');
  await pause(1440);
  const view = (text) =>
    p.locator('#boat-view[aria-label="' + text + '"]').waitFor({ state: 'attached' });
  await view('第三人称');
  await tap(p, 'boat-view');
  await view('第一人称');
  await p.keyboard.down('w');
  await pause(2550);
  await shot(p, 'rowing');
  await p.keyboard.up('w');
  await drag(p, [108, 394], [336, 384]);
  await shot(p, 'rowing-side');
  await tap(p, 'sprinkle');
  await pause(260);
  await shot(p, 'rowing-cast');
  await tap(p, 'boat-view');
  await view('第三人称');
  await pause(1250);
  await tap(p, 'boat-view');
  await tap(p, 'residents');
  await state(p, 'farm');
  await tap(p, 'close');
  await state(p, 'play');
  await boat('靠岸');
  await view('第一人称');
  await tap(p, 'boat');
  await boat('靠岸中');
  await shot(p, 'landing');
  await still(p);
  await boat('上船');
  assert.equal(await p.locator('#boat-view').count(), 0);
  await tap(p, 'return-garden');
  await tap(p, 'cabin');
  await wait(p, 'area', 'cabin');
  await shot(p, 'indoors');
  await p.waitForFunction(() => window.orchardAudio().length === 2);
  const change = async (song) => {
    const last = await p.evaluate((song) => {
      const old = window.orchardAudio().find((d) => d > 30 === song);
      window.finishAudio(song);
      return old;
    }, song);
    await p.waitForFunction(
      ({ last, song }) =>
        window.orchardAudio().length === 2 &&
        window.orchardAudio().some((d) => d > 30 === song && d !== last),
      { last, song },
    );
  };
  await change(true);
  await change(false);
  await tap(p, 'cabin-next');
  await p.waitForFunction(() => window.orchardAudio().length === 2);
  await tap(p, 'cabin-music');
  await p.waitForFunction(() => window.orchardAudio().length === 1);
  await tap(p, 'insects');
  await p.waitForFunction(() => window.orchardAudio().length === 0);
  await tap(p, 'cabin-music');
  await tap(p, 'insects');
  await p.waitForFunction(() => window.orchardAudio().length === 2);
  await tap(p, 'rest');
  await still(p);
  await pause(1600);
  await shot(p, 'resting');
  await tap(p, 'quiet-country');
  await wait(p, 'scenery', 'true');
  await tap(p, 'show');
  await tap(p, 'rest');
  await still(p);
  await tap(p, 'diary');
  await p.locator('#diary-write').waitFor();
  // An Android GPU reset can also clear the HUD transform, without resizing
  // the canvas. The notebook is static, so it must be repainted on restore.
  assert(
    await p.locator('#hud').evaluate((canvas) => {
      const ctx = canvas.getContext('2d');
      const { a, d } = ctx.getTransform();
      ctx.setTransform(0.25, 0, 0, 0.25, 0, 0);
      canvas.dispatchEvent(new Event('contextrestored'));
      return ctx.getTransform().a === a && ctx.getTransform().d === d;
    }),
  );
  await tap(p, 'diary-write');
  // Android Chrome 113 can retarget the opening finger's zero-detail
  // click to the Cancel button underneath it.
  const dialog = p.locator('#write-entry');
  await dialog.waitFor({ state: 'visible' });
  assert(
    await dialog.evaluate((editor) => {
      const click = new PointerEvent('click', {
        bubbles: true,
        cancelable: true,
        detail: 0,
        pointerType: 'touch',
      });
      return !editor.querySelector('button[value=cancel]').dispatchEvent(click) && editor.open;
    }),
  );
  const note = '午后，和小鸭一起看水纹。🍃\n天黑了，小屋的灯亮了。';
  const textBox = p.locator('#note-body');
  assert.equal(await textBox.getAttribute('maxlength'), null);
  await textBox.fill(note);
  await p.locator('.nib img').waitFor();
  const pen = () => p.locator('.nib img').boundingBox();
  await shot(p, 'write-entry');
  const box = await dialog.boundingBox();
  assert(box.y > options.viewport.height * 0.32);
  assert(!(await p.locator('nav button').count()));
  const before = await pen();
  await textBox.press('Home');
  await p.waitForFunction(
    (x) => document.querySelector('.nib img').getBoundingClientRect().left < x - 8,
    before.x,
  );
  await p.locator('#write-entry button[value=ok]').click();
  await p.locator('#diary-edit').waitFor();
  for (const name of ['backup', 'restore', 'clear-cloud'])
    assert.equal(await p.locator('#' + name).count(), 0);
  await shot(p, 'local-note');
  await tap(p, 'close');
  await tap(p, 'return-garden');
  await p.waitForFunction(() => window.orchardAudio().length === 1);
  await tap(p, 'go-home');
  await p.waitForFunction(() => window.orchardAudio().length === 0);
  await p.reload();
  await tap(p, 'start');
  await tap(p, 'cabin');
  await tap(p, 'diary');
  await tap(p, 'diary-edit');
  assert.equal(await p.locator('#note-body').inputValue(), note);
  await p.locator('#write-entry button[value=cancel]').click();
  await tap(p, 'close');
  await tap(p, 'diary-delete');
  await tap(p, 'yes');
  await p.locator('#diary-write').waitFor();
  assert.equal(await p.locator('#diary-edit').count(), 0);
  await tap(p, 'close');
  await tap(p, 'return-garden');
  await tap(p, 'go-home');
  await state(p, 'home');
  await p.context().close();
  console.log('ORCHARD_CABIN_OK');
}
async function animalFlow() {
  const p = await open(options, url + '?dev=1');
  const touch = async (...ids) => {
    for (const id of ids) await tap(p, id);
  };
  await touch('start', 'funds', 'digit-5', 'digit-10', 'digit-10', 'digit-10', 'add-funds');
  await wait(p, 'coins', 6000);
  await touch('shop', 'tab-3');
  for (const i of [12, 14, 15, 13]) {
    await touch('item-' + i);
    await state(p, 'detail');
    await shot(p, 'companion-' + i);
    if (i !== 13) await touch('close');
  }
  await touch('confirm');
  await wait(p, 'mode', 'pet');
  await still(p);
  await touch('order-sit');
  await wait(p, 'pet', 'sit');
  await pause(1300);
  await shot(p, 'collar');
  await touch('zoom-in');
  await shot(p, 'retriever');
  await touch('order-fetch');
  await wait(p, 'pet', 'bring');
  await shot(p, 'carry');
  await wait(p, 'pet', 'drop');
  await touch('order-thirsty');
  await wait(p, 'pet', 'drink');
  await pause(880);
  await shot(p, 'lapping');
  await touch('back-walk');
  await still(p);
  await touch('shop', 'tab-2');
  for (const i of [9, 10, 11, 8]) {
    await touch('item-' + i);
    await state(p, 'detail');
    await shot(p, 'companion-' + i);
    if (i !== 8) await touch('close');
  }
  await touch('confirm');
  await wait(p, 'mode', 'pet');
  await still(p);
  await touch('order-sit');
  await wait(p, 'pet', 'sit');
  await pause(1100);
  await touch('zoom-in');
  await shot(p, 'tabby');
  await touch('light');
  await pause(850);
  await shot(p, 'tabby-night');
  await pause(472);
  await shot(p, 'tabby-night-look');
  await touch('light', 'back-walk');
  await still(p);
  await touch('farm', 'residents');
  for (const id of ['hen', 'duck', 'sheep', 'cow', 'horse']) {
    await state(p, 'farm');
    await pause(582);
    await shot(p, 'life-' + id);
    await touch('animal-next');
  }
  await touch('close', 'return-garden', 'pond', 'residents');
  for (let i = 0; i < 16; i++) {
    if ([0, 1, 2, 5, 10, 11, 12, 13, 15].includes(i)) await shot(p, 'fish-' + i);
    await touch('animal-next');
  }
  await p.close();
}

async function buildingFlow() {
  const p = await open(options, url + '?dev=1');
  const touch = async (...keys) => {
    for (const id of keys) await tap(p, id);
  };
  const label = (id) => p.locator('#' + id).getAttribute('aria-label');
  const visible = (id) => p.locator('#' + id).waitFor({ state: 'attached' });
  const work = async () => {
    await visible('work-step');
    const before = await label('work-step');
    await tap(p, 'work-step');
    await p.waitForFunction(
      (text) => document.getElementById('work-step')?.getAttribute('aria-label') !== text,
      before,
    );
  };
  await touch('start');
  await state(p, 'play');
  await shot(p, 'yard-start');
  const emptyMarks = await p.evaluate(async () => {
    const image = new Image();
    image.src = './art/signs.png';
    await image.decode();
    const sheet = document.createElement('canvas');
    sheet.width = image.width;
    sheet.height = image.height;
    const c = sheet.getContext('2d', { willReadFrequently: true });
    c.drawImage(image, 0, 0);
    const empty = [];
    for (let y = 0; y < sheet.height; y += 72)
      for (let x = 0; x < sheet.width; x += 72) {
        const pixels = c.getImageData(x, y, 72, 72).data;
        let count = 0;
        for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 50) count++;
        if (count < 80) empty.push([x, y]);
      }
    return empty;
  });
  assert.deepEqual(emptyMarks, []);
  assert.equal(await label('build'), '搭建');
  const [hammerX, hammerY] = await coords(p, 'build');
  await p.mouse.move(hammerX, hammerY);
  await p.mouse.down();
  await shot(p, 'yard-hint');
  await p.mouse.move(hammerX - 95, hammerY - 95, { steps: 5 });
  await p.mouse.up();
  await state(p, 'play');
  await touch('build');
  await state(p, 'build');
  await shot(p, 'yard-guide');
  await touch('try-deck');
  await shot(p, 'yard-deck');
  await touch('plan-check');
  assert.match(await label('method-0'), / 0 金币/);
  await touch('confirm-build');
  await visible('work-step');
  await shot(p, 'yard-saw');
  await drag(p, [82, 716], [307, 716]);
  await drag(p, [307, 716], [82, 716]);
  await p.locator('#work-step[aria-label*="铺平"]').waitFor({ state: 'attached' });
  // Before trying developer funds, verify a real interrupted save.
  await p.reload();
  await touch('start', 'build');
  assert.match(await label('work-step'), /铺平/);
  await work();
  await visible('build-more');
  await wait(p, 'coins', 0);
  await touch('build-more');
  await shot(p, 'yard-plans');
  await touch('supplies');
  await shot(p, 'yard-market');
  await touch('shelf-1');
  await shot(p, 'yard-parts');
  await touch('shelf-2', 'supply-next', 'supply-next', 'supply-next');
  await shot(p, 'yard-ready');
  await touch('supply-return', 'close');
  await state(p, 'play');
  await touch('invite', 'share');
  await p.waitForFunction(() => window.invitation?.includes('yard='));
  const invitation = await p.evaluate(() => window.invitation);
  assert.equal(new URL(invitation).searchParams.get('yard').length, 8);
  const visitor = await open(options, invitation);
  await state(visitor, 'arrival');
  await shot(visitor, 'yard-guest-card');
  await tap(visitor, 'visit');
  await state(visitor, 'play');
  assert.equal(await visitor.locator('#build,#use-piece,#shop,#diary,#basket').count(), 0);
  await shot(visitor, 'yard-guest');
  await visitor.close();
  await p.bringToFront();
  await touch('close');
  await touch('funds', 'digit-2', 'digit-10', 'digit-10', 'digit-10', 'add-funds');
  await wait(p, 'coins', 3000);
  await touch('build', 'plans-4', 'plan-31');
  await shot(p, 'yard-house');
  await touch('orientation', 'paint');
  await shot(p, 'yard-rotate');
  await touch('orientation', 'orientation', 'orientation', 'plan-check');
  await shot(p, 'yard-bill');
  await p.mouse.move(...(await coords(p, 'confirm-build')));
  await p.mouse.down();
  await shot(p, 'yard-bill-pressed');
  await p.mouse.move(187, 351);
  await p.mouse.up();
  await wait(p, 'coins', 3000);
  await touch('method-1');
  await shot(p, 'yard-bill-parts');
  await touch('method-0', 'confirm-build');
  await work();
  await shot(p, 'yard-kiln');
  assert.match(await label('work-step'), /自动完成.*制坯烧瓦/);

  for (const i of [0, 2, 4, 6, 8, 0]) await p.touchscreen.tap(75 + i * 30, 716);
  assert.match(await label('work-step'), /制坯烧瓦/);
  await shot(p, 'yard-moulds');
  for (const i of [1, 3, 5, 7]) await p.touchscreen.tap(75 + i * 30, 716);
  await p.locator('#work-step[aria-label*="铺平"]').waitFor({ state: 'attached' });
  await shot(p, 'yard-floor');
  await touch('fit-0');
  await p.locator('#fit-0').waitFor({ state: 'detached' });
  await work();
  await shot(p, 'yard-posts');
  const balance = Number(await value(p, 'coins'));
  assert(balance < 3000);
  await touch('close');
  await state(p, 'play');
  await touch('world');
  assert.match(await label('city-0'), /施工/);
  await shot(p, 'yard-world');
  await touch('city-1');
  await shot(p, 'yard-snow');
  await touch('choose-city');
  await state(p, 'play');
  await wait(p, 'coins', balance - 1200);
  await touch('build');
  await shot(p, 'yard-new');
  await touch('supplies', 'supply-3', 'buy-supply');
  await wait(p, 'coins', balance - 1203);
  await touch('close', 'supply-return', 'close', 'world', 'city-0', 'choose-city');
  await state(p, 'play');
  await wait(p, 'coins', balance - 1203);
  await touch('build');
  await visible('work-step');
  assert.match(await label('work-step'), /立柱/);
  await work();
  await work();
  await shot(p, 'yard-frame');
  await work();
  await work();
  await visible('walk-to');
  await pause(800);
  await shot(p, 'yard-finish');
  await touch('walk-to');
  await state(p, 'play');
  await shot(p, 'yard-walk');
  await touch('map');
  const marker = p.locator('[id^="plot-"][aria-label*="院子"]').first();
  await marker.waitFor({ state: 'attached' });
  await touch(await marker.getAttribute('id'));
  await shot(p, 'yard-marked');
  await touch((await p.locator('#map-nearby').count()) ? 'map-nearby' : 'map-build');
  await visible('cycle-layer');
  await touch('leave-site', 'build', 'arrange');
  assert.match(await label('hide-roof'), /看顶/);
  await touch('hide-roof', 'hide-roof');
  await shot(p, 'yard-edit');
  await touch('pack', 'undo-edit', 'frame-box');
  await shot(p, 'yard-select');
  await p.touchscreen.tap(105, 315);
  await pause(120);
  await p.touchscreen.tap(191, 378);
  await pause(200);
  await shot(p, 'yard-corners');
  await touch('move-box', 'paint', 'plan-check');
  await visible('undo-edit');
  await touch('undo-edit', 'frame-box', 'save-box');
  await shot(p, 'yard-slots');
  await touch('store-0', 'sketch-0');
  await shot(p, 'yard-blueprint');
  await touch('close', 'close');
  await state(p, 'play');
  await touch('world', 'city-1', 'choose-city');
  await state(p, 'play');
  await touch('build', 'plans-5', 'sketch-0', 'stamp');
  await shot(p, 'yard-copy');
  await touch('plan-check', 'method-2');
  const price = Number((await label('method-2')).match(/\d+/)[0]);
  assert(price > 300);
  await touch('confirm-build');
  await visible('walk-to');
  await wait(p, 'coins', balance - 1203 - price);
  await pause(900);
  await shot(p, 'yard-new-home');
  await touch('close', 'sketch-0', 'erase', 'change-sketch');
  await p.locator('#sketch-0[aria-label*="框选"]').waitFor({ state: 'attached' });
  await touch('close', 'world', 'city-0', 'choose-city');
  await state(p, 'play');
  await wait(p, 'coins', balance - 1203 - price);
  await p.close();
  // The first deck borders the water bowl. Continue on the free side
  // without purchasing or putting the preview in the reserved cell.
  const starter = await open();
  for (const id of ['start', 'build', 'try-deck', 'plan-check', 'confirm-build'])
    await tap(starter, id);
  for (const action of ['锯木', '铺平']) {
    await starter
      .locator('#work-step[aria-label*="' + action + '"]')
      .waitFor({ state: 'attached' });
    await tap(starter, 'work-step');
  }
  await tap(starter, 'repeat-build');
  await starter.locator('#plan-check').waitFor({ state: 'attached' });
  await shot(starter, 'yard-extend');
  await tap(starter, 'plan-check');
  assert.match(await starter.locator('#method-0').getAttribute('aria-label'), / 7 金币/);
  await wait(starter, 'coins', 0);
  await starter.context().close();
}
async function workshopFlow() {
  const p = await open();
  const touch = async (...ids) => {
    for (const id of ids) await tap(p, id);
  };
  const text = (id) => p.locator('#' + id).getAttribute('aria-label');
  const stage = (name) =>
    p.locator('#work-step[aria-label*="' + name + '"]').waitFor({ state: 'attached' });
  const price = async (method, n) =>
    assert.match(await text('method-' + method), new RegExp(' ' + n + ' 金币'));
  // Use the starter wood to make a board by hand, then install it.
  await touch('start', 'build', 'skip-build', 'supplies', 'shelf-1', 'supply-10');
  await shot(p, 'shop-workbench');
  await touch('craft');
  await p.locator('#craft').waitFor({ state: 'detached' });
  await touch('close', 'shelf-3');
  assert.match(await text('supply-10'), /存 1/);
  await touch('supply-build', 'plans-0', 'plan-0', 'plan-check', 'method-1');
  await price(1, 0);
  await touch('confirm-build');
  await stage('铺平');
  await touch('work-step', 'walk-to');
  await state(p, 'play');
  await wait(p, 'coins', 0);
  // No developer tools or test credit. A full starter harvest is enough.
  await touch('map', 'plot-53', 'locate');
  await still(p);
  for (let i = 0; i < 12; i++) {
    await touch('seek');
    await still(p);
    await touch('pick-' + i);
    await wait(p, 'picked', i + 1);
  }
  await touch('back-walk');
  await still(p);
  await touch('basket', 'sell', 'continue');
  await wait(p, 'coins', 72);
  await touch('build', 'plans-4');
  await shot(p, 'shelter-book');
  await touch('plan-28');
  await shot(p, 'shelter-site');
  await touch('plan-check');
  await price(0, 44);
  await price(1, 64);
  await price(2, 90);
  await shot(p, 'shelter-bill');
  await touch('method-2');
  assert.equal(await p.locator('#confirm-build').count(), 0);
  await touch(
    'adjust-build',
    'cancel-preview',
    'supplies',
    'shelf-0',
    'supply-2',
    'five-more',
    'less',
  );
  assert.match(await text('buy-supply'), /−5/);
  await p.mouse.move(...(await coords(p, 'buy-supply')));
  await p.mouse.down();
  await shot(p, 'shelter-order');
  await p.mouse.up();
  await wait(p, 'coins', 67);
  await touch('continue-buy', 'supply-build', 'plans-4', 'plan-28', 'plan-check', 'method-0');
  await price(0, 39);
  await touch('confirm-build');
  await stage('锯木');
  await wait(p, 'coins', 28);
  await touch('stop-work', 'keep-work', 'work-step');
  await stage('编草');
  await touch('stop-work');
  await shot(p, 'shelter-cancel');
  await touch('return-stock', 'plans-4', 'plan-28', 'plan-check', 'method-0');
  await price(0, 0);
  await touch('confirm-build');
  await stage('锯木');
  await touch('work-step');
  await stage('编草');
  await shot(p, 'shelter-weave');
  await drag(p, [55, 350], [330, 350]);
  for (const name of ['铺平', '立柱', '铺草']) {
    await stage(name);
    await touch('work-step');
  }
  await p.locator('#walk-to').waitFor({ state: 'attached' });
  await pause(1100);
  await shot(p, 'shelter-built');
  await touch('walk-to');
  await wait(p, 'coins', 28);
  await shot(p, 'shelter-garden');
  await p.reload();
  await touch('start');
  await wait(p, 'coins', 28);
  await p.context().close();
  console.log('ORCHARD_FIRST_HARVEST_WORKSHOP_OK');
}
async function earningFlow() {
  const p = await open();
  const touch = async (...keys) => {
    for (const id of keys) await tap(p, id);
  };
  const waitWork = (label) =>
    p.locator('#work-step[aria-label*="' + label + '"]').waitFor({ state: 'attached' });
  await touch('start', 'build', 'try-deck', 'plan-check', 'confirm-build');
  await waitWork('锯木');
  await touch('work-step');
  await waitWork('铺平');
  await touch('work-step', 'try-dryer', 'paint', 'orientation', 'plan-check');
  await shot(p, 'earning-short');
  await touch('earn-build');
  await state(p, 'play');
  await p.locator('#build[aria-label*="继续备料"]').waitFor({ state: 'attached' });
  await touch('shop', 'building-shop', 'supply-return', 'close', 'world', 'city-0', 'choose-city');
  await p.locator('#build[aria-label*="继续备料"]').waitFor({ state: 'attached' });
  await touch('map', 'plot-53', 'locate');
  await still(p);
  const pickThree = async (from) => {
    for (let i = from; i < from + 3; i++) {
      await touch('seek');
      await still(p);
      await touch('pick-' + i);
      await wait(p, 'picked', i + 1);
    }
  };
  await pickThree(0);
  await touch('back-walk');
  await still(p);
  await touch('build', 'earn-build');
  await state(p, 'basket');
  await shot(p, 'earning-basket');
  await touch('close', 'earn-build', 'sell');
  await state(p, 'receipt');
  await wait(p, 'coins', 18);
  await touch('continue');
  await state(p, 'build');
  await shot(p, 'earning-bill');
  await touch('confirm-build');
  await waitWork('锯木');
  await wait(p, 'coins', 1);
  await touch('work-step');
  await waitWork('组装');
  await touch('work-step', 'walk-to');
  await state(p, 'play');
  await shot(p, 'earning-rack');
  await touch('map', 'plot-53', 'locate');
  await still(p);
  await pickThree(3);
  await touch('back-walk');
  await still(p);
  await touch('build', 'arrange', 'walk-piece', 'use-piece', 'dry-action');
  await state(p, 'play');
  await p.reload();
  await touch('start');
  await wait(p, 'coins', 1);
  await clock(p, 92000);
  await touch('world');
  await p.locator('#city-0[aria-label*="果干可收"]').waitFor({ state: 'attached' });
  await touch('close', 'build', 'arrange', 'walk-piece', 'use-piece', 'dry-action');
  await wait(p, 'coins', 31);
  await shot(p, 'earning-sale');
  await p.reload();
  await touch('start');
  await wait(p, 'coins', 31);
  await p.close();
  console.log('ORCHARD_EARN_AND_BUILD_OK');
}
async function fixtureFlow() {
  const p = await open({ ...options, viewport: { width: 320, height: 568 } }, url + '?dev=1');
  const touch = async (...ids) => {
    for (const id of ids) await tap(p, id);
  };
  const action = async (name) => {
    try {
      await p
        .locator('#use-piece[aria-label="' + name + '"]')
        .waitFor({ state: 'attached', timeout: 3800 });
    } catch (e) {
      await shot(p, 'fixture-missing');
      console.error(
        'Wanted',
        name,
        'found',
        await p
          .locator('#use-piece')
          .getAttribute('aria-label', { timeout: 1000 })
          .catch(() => null),
      );
      throw e;
    }
    await tap(p, 'use-piece');
  };
  const place = async (k, name) => {
    await touch('build', 'plans-3');
    if (k === 22 || k === 23 || k >= 25) await touch('plans-next');
    await touch('plan-' + k, 'plan-check', 'method-2', 'confirm-build', 'walk-to');
    await state(p, 'play');
    await still(p);
    await shot(p, 'fixture-' + name);
  };
  await touch('start', 'funds', 'digit-2', 'digit-10', 'digit-10', 'digit-10', 'add-funds');
  await wait(p, 'coins', 3000);
  await touch('map', 'plot-53', 'locate');
  await still(p);
  for (let i = 0; i < 3; i++) {
    await touch('seek');
    await still(p);
    await touch('pick-' + i);
    await wait(p, 'picked', i + 1);
  }
  await touch('back-walk');
  await still(p);
  await touch('build', 'skip-build');
  await shot(p, 'fixture-small');
  await touch('close');
  await place(24, 'dryer');
  await action('晒果干');
  await shot(p, 'fixture-drying');
  await touch('dry-action');
  await state(p, 'play');
  const before = Number(await value(p, 'coins'));
  await touch('world');
  const card = p.locator('#city-0');
  assert.match(await card.getAttribute('aria-label'), /晾晒/);
  await clock(p, 91000);
  await p.locator('#city-0[aria-label*="果干可收"]').waitFor({ state: 'attached' });
  await shot(p, 'fixture-collect');
  await touch('close');
  await action('收果干');
  await touch('dry-action');
  await wait(p, 'coins', before + 30);
  await place(17, 'seat');
  await action('坐下');
  await shot(p, 'fixture-seated');
  await touch('stand-up', 'light');
  await place(19, 'lamp');
  await action('熄灯');
  await shot(p, 'fixture-lamp-off');
  await action('开灯');
  await p.setViewportSize({ width: 844, height: 390 });
  await pause(230);
  await touch('build', 'plans-0', 'plan-0', 'overhead', 'line-length', 'line-length', 'line-width');
  await shot(p, 'fixture-wide');
  await touch('cancel-preview', 'plans-4');
  await shot(p, 'fixture-wide-book');
  await p.setViewportSize({ width: 390, height: 844 });
  await pause(280);
  await touch('plans-next', 'plan-34', 'plan-check', 'method-2', 'confirm-build');
  await pause(900);
  await shot(p, 'fixture-fire-circle');
  await touch('walk-to');
  await still(p);
  await shot(p, 'fixture-evening');
  await touch('build', 'plans-4', 'plan-29', 'plan-check', 'method-0', 'confirm-build');
  const stage = (name) =>
    p.locator('#work-step[aria-label*="' + name + '"]').waitFor({ state: 'attached' });
  await stage('锯木');
  await p.mouse.move(100, 355);
  await p.mouse.down();
  await p.mouse.move(300, 355, { steps: 10 });
  await shot(p, 'bench-saw');
  await p.mouse.move(85, 352, { steps: 11 });
  await p.mouse.up();
  await stage('缝制');
  await p.mouse.move(61, 365);
  await p.mouse.down();
  await p.mouse.move(213, 365, { steps: 7 });
  await shot(p, 'bench-canvas');
  await p.mouse.move(322, 364, { steps: 9 });
  await p.mouse.up();
  await stage('砂浆');
  await drag(p, [78, 332], [275, 388]);
  await shot(p, 'bench-mortar');
  await drag(p, [275, 348], [79, 389]);
  await stage('铺平');
  await touch('work-step', 'work-step', 'work-step', 'work-step');
  await p.locator('#walk-to').waitFor({ state: 'attached' });
  await pause(1150);
  await shot(p, 'bench-stall');
  await p.close();
}
async function regionalFlow() {
  const p = await open(options, url + '?dev=1');
  await p.touchscreen.tap(...(await coords(p, 'start')));
  await state(p, 'welcome');
  await shot(p, 'opening');
  await tap(p, 'select-city');
  await shot(p, 'world');
  await tap(p, 'city-1');
  await shot(p, 'sapporo');
  await tap(p, 'choose-city');
  await tap(p, 'choose-0');
  await shot(p, 'choose-tree');
  await tap(p, 'days-2');
  await shot(p, 'orange-calendar');
  await tap(p, 'bloom');
  await drag(p, [122, 370], [253, 373]);
  await shot(p, 'bloom');
  await tap(p, 'close');
  await tap(p, 'close');
  await tap(p, 'kind-2');
  await tap(p, 'settle');
  await state(p, 'play');
  await pause(550);
  await shot(p, 'settled');
  await tap(p, 'inspect');
  await still(p);
  await p.mouse.move(...(await coords(p, 'pick-0')));
  await shot(p, 'orange-hud');
  await tap(p, 'seek');
  await still(p);
  await p.mouse.move(...(await coords(p, 'pick-0')));
  await shot(p, 'orange-hover');
  await tap(p, 'back-walk');
  await still(p);
  await tap(p, 'atlas');
  await shot(p, 'book');
  await tap(p, 'kind-3');
  await tap(p, 'calendar-shop');
  await state(p, 'detail');
  await tap(p, 'close');
  await state(p, 'shop');
  await tap(p, 'close');
  await state(p, 'atlas');
  await tap(p, 'close');
  await state(p, 'play');
  await tap(p, 'go-home');
  await state(p, 'home');
  await tap(p, 'start');
  await tap(p, 'funds');
  for (const i of [1, 10, 10, 10]) await tap(p, 'digit-' + i);
  await tap(p, 'add-funds');
  await wait(p, 'coins', 2000);
  await tap(p, 'pond');
  await wait(p, 'area', 'pond');
  await shot(p, 'pond');
  await tap(p, 'residents');
  await tap(p, 'care');
  await tap(p, 'animal-prev');
  await shot(p, 'prawn');
  await tap(p, 'close');
  await tap(p, 'pasture');
  await tap(p, 'residents');
  await shot(p, 'hen');
  await tap(p, 'animal-prev');
  await shot(p, 'horse');
  assert.equal(await p.locator('#ride').count(), 0);
  await tap(p, 'close');
  await tap(p, 'return-garden');
  await tap(p, 'shop');
  await tap(p, 'grade-1');
  await shot(p, 'nursery');
  await tap(p, 'item-0');
  await shot(p, 'oak-price');
  await tap(p, 'growth-info');
  await tap(p, 'close');
  await tap(p, 'confirm');
  await state(p, 'map');
  await tap(p, 'sow');
  await still(p);
  await wait(p, 'phase', 2);
  await tap(p, 'water');
  await pause(620);
  await shot(p, 'sapling-return');
  await tap(p, 'back-shop');
  await state(p, 'shop');
  await tap(p, 'grade-2');
  await tap(p, 'item-0');
  await tap(p, 'confirm');
  await state(p, 'map');
  await tap(p, 'sow');
  await still(p);
  await wait(p, 'phase', 6);
  await tap(p, 'back-shop');
  await tap(p, 'tab-1');
  await shot(p, 'shop-speed');
  await tap(p, 'boost');
  await shot(p, 'accelerator');
  await tap(p, 'boost-2');
  await tap(p, 'apply-boost');
  await state(p, 'play');
  await pause(1450);
  await shot(p, 'travel');
  await pause(2250);
  await tap(p, 'back-walk');
  await still(p);
  await tap(p, 'world');
  await tap(p, 'rhythm');
  await tap(p, 'freq-1');
  await tap(p, 'span-1');
  await shot(p, 'rhythm');
  await tap(p, 'apply-rhythm');
  await state(p, 'world');
  await tap(p, 'city-3');
  await drag(p, [132, 391], [269, 378]);
  await shot(p, 'cairo');
  await tap(p, 'choose-city');
  await state(p, 'play');
  await tap(p, 'world');
  await tap(p, 'weather-tickets');
  await tap(p, 'style-128');
  await tap(p, 'save-ticket');
  await pause(240);
  await shot(p, 'ticket');
  await tap(p, 'apply-style');
  await state(p, 'gallery');
  await tap(p, 'close');
  await state(p, 'world');
  await shot(p, 'active-weather');
  await tap(p, 'close');
  await state(p, 'play');
  await shot(p, 'city-play');
  await clock(p, 86400001);
  await pause(1100);
  await tap(p, 'world');
  await shot(p, 'expired');
  await tap(p, 'city-1');
  await tap(p, 'choose-city');
  await state(p, 'play');
  await tap(p, 'pond');
  await tap(p, 'residents');
  await shot(p, 'fishready');
  await tap(p, 'care');
  await tap(p, 'close');
  await tap(p, 'return-garden');
  await tap(p, 'funds');
  for (const i of [0, 10, 10, 10]) await tap(p, 'digit-' + i);
  await tap(p, 'add-funds');
  await tap(p, 'farm');
  await tap(p, 'residents');
  for (const species of ['horse', 'cow', 'sheep']) {
    await tap(p, 'animal-prev');
    await tap(p, 'care');
    await tap(p, 'ride');
    await state(p, 'play');
    await pause(1320);
    await shot(p, 'ride-' + species);
    await tap(p, 'ride-view');
    await shot(p, 'rider-' + species);
    await tap(p, 'gait');
    await drag(p, [145, 384], [284, 391]);
    const [x, y] = await coords(p, 'move');
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x, y - 46);
    await pause(680);
    await p.mouse.up();
    await shot(p, 'move-' + species);
    await tap(p, 'ride-view');
    await tap(p, 'dismount');
    await state(p, 'play');
    await tap(p, 'residents');
    await state(p, 'farm');
  }
  await tap(p, 'close');
  await tap(p, 'return-garden');
  await tap(p, 'go-home');
  await state(p, 'home');
  await p.context().close();
  console.log('ORCHARD_REGIONS_OK');
}
async function mediaFlow() {
  const p = await (await browser.newContext(options)).newPage();
  observe(p);
  await clock(p, 0);
  await p.addInitScript(() => {
    if (location.hash === '#no-database')
      Object.defineProperty(window, 'indexedDB', { value: undefined });
  });
  const note = '静一静，听竹叶沙沙响。🐟'.repeat(5100);
  await p.goto(url + '#no-database');
  await tap(p, 'start');
  await tap(p, 'cabin');
  await tap(p, 'diary');
  await tap(p, 'diary-write');
  await p.locator('#note-body').fill(note);
  await p.locator('#write-entry button[value=ok]').click();
  await p.locator('#diary-edit').waitFor();
  const files = await p.evaluate(async () => {
    const root = await navigator.storage.getDirectory();
    const content = async (name) =>
      (await (await root.getFileHandle(name + '.dat')).getFile()).text();
    return [
      (await content('my-orchard-v1')).includes('"version":2'),
      await content('my-orchard-diary-v1'),
    ];
  });
  assert(files[0] && files[1].includes(note));
  await p.goto('about:blank');
  await p.goto(url);
  await tap(p, 'start');
  await tap(p, 'cabin');
  await tap(p, 'diary');
  await tap(p, 'diary-edit');
  assert.equal(await p.locator('#note-body').inputValue(), note);
  await p.locator('#write-entry button[value=cancel]').click();
  await tap(p, 'close');
  await tap(p, 'diary-delete');
  await tap(p, 'yes');
  await p.locator('#diary-write').waitFor();
  await p.reload();
  await tap(p, 'start');
  await tap(p, 'cabin');
  await tap(p, 'diary');
  await p.locator('#diary-write').waitFor();
  assert.equal(await p.locator('#diary-edit').count(), 0);
  // A second database outage must not revive the deleted private note.
  await p.goto('about:blank');
  await p.goto(url + '#no-database');
  await tap(p, 'start');
  await tap(p, 'cabin');
  await tap(p, 'diary');
  await p.locator('#diary-write').waitFor();
  assert.equal(await p.locator('#diary-edit').count(), 0);
  await p.context().close();
  console.log('ORCHARD_MEDIA_FALLBACK_AND_RECOVERY_OK');
}

try {
  if (bulletins) {
    const p = await open();
    await p.locator('#bulletin-ticker').waitFor({ state: 'attached' });
    await shot(p, 'home-mail');
    await tap(p, 'bulletin-ticker');
    await p.locator('#bulletin-claim').waitFor({ state: 'attached' });
    await tap(p, 'close');
    await state(p, 'home');
    await tap(p, 'mailbox');
    await p.locator('#bulletin-claim').waitFor({ state: 'attached' });
    await shot(p, 'bulletin-before-claim');
    await tap(p, 'bulletin-claim');
    await wait(p, 'coins', 120);
    await shot(p, 'bulletin-claimed');
    await p.reload();
    await tap(p, 'start');
    await wait(p, 'coins', 120);
    await tap(p, 'tasks');
    const loaded = p.waitForResponse(
      (r) =>
        r.request().method() === 'POST' &&
        r.url().endsWith('/games/my-orchard') &&
        r.request().postDataJSON()?.action === 'announcements',
    );
    await tap(p, 'announcements');
    await (await loaded).json();
    await pause(250);
    assert.equal(await p.locator('#bulletin-claim').count(), 0);
    assert.equal(await value(p, 'coins'), '120');
    assert.equal(bulletinClaims, 1);
    await tap(p, 'close');
    await tap(p, 'close');
    noMail = true;
    await tap(p, 'mailbox');
    await state(p, 'announcements');
    await pause(450);
    assert.equal(await p.locator('#bulletin-refresh,#bulletin-claim').count(), 0);
    await shot(p, 'empty-mail');
    await tap(p, 'close');
    await state(p, 'play');
    await tap(p, 'go-home');
    await state(p, 'home');
    assert.equal(await p.locator('#bulletin-ticker').count(), 0);
    await shot(p, 'home-empty');
    if (release) {
      assert.equal(await p.evaluate(() => window.__SMALL_GAMES_BUILD__.type), 'production');
      assert.equal(await p.locator('#title-coins').count(), 0);
      await tap(p, 'backpack');
      await state(p, 'seeds');
      await shot(p, 'h5-bag');
      await tap(p, 'close');
      await state(p, 'home');
      await tap(p, 'start');
      await tap(p, 'tasks');
      for (const outcome of ['cancel', 'error', 'complete']) {
        await p.evaluate((x) => {
          window.adOutcome = x;
        }, outcome);
        await tap(p, 'bonus');
        await state(p, 'bonus');
        await tap(p, 'watch');
        await state(p, 'journal');
        await pause(360);
        assert.equal(await value(p, 'coins'), outcome === 'complete' ? '150' : '120');
      }
      assert.deepEqual(await p.evaluate(() => window.adCalls), Array(3).fill('1065042'));
      assert.equal(await p.locator('#bonus').count(), 0);
      await p.reload();
      await wait(p, 'coins', 150);
      await tap(p, 'start');
      await tap(p, 'world');
      await tap(p, 'city-1');
      const progress = (n) =>
        p.locator('#choose-city[aria-label*="' + n + '/3"]').waitFor({ state: 'attached' });
      await progress(0);
      // A shortfall is displayed as a disabled button, never an active hit.
      assert.equal(await p.locator('#open-coins').count(), 0);
      await shot(p, 'h5-open-city');
      await tap(p, 'choose-city');
      await p.waitForFunction(() => window.adCalls.length === 1);
      await progress(0);
      await p.evaluate(() => (window.adOutcome = 'complete'));
      await tap(p, 'choose-city');
      await progress(1);
      await wait(p, 'coins', 150);
      await p.reload();
      await tap(p, 'start');
      await tap(p, 'world');
      await tap(p, 'city-1');
      await progress(1);
      await p.evaluate(() => (window.adOutcome = 'complete'));
      await tap(p, 'choose-city');
      await progress(2);
      await tap(p, 'choose-city');
      await state(p, 'play');
      await wait(p, 'coins', 150);
      await tap(p, 'world');
      await tap(p, 'city-0');
      await tap(p, 'choose-city');
      await state(p, 'play');
      await wait(p, 'coins', 150);
      assert.equal(await p.evaluate(() => window.adCalls.length), 2);
      console.log('ORCHARD_H5_RELEASE_REWARDS_OK');
    }
    console.log('ORCHARD_BULLETINS_OK');
  } else if (process.argv.includes('--media')) await mediaFlow();
  else if (process.argv.includes('--cabin')) await cabinFlow();
  else if (process.argv.includes('--building')) await buildingFlow();
  else if (process.argv.includes('--fixtures')) await fixtureFlow();
  else if (process.argv.includes('--earning')) await earningFlow();
  else if (process.argv.includes('--workshop')) await workshopFlow();
  else if (process.argv.includes('--animals')) await animalFlow();
  else if (process.argv.includes('--regions')) await regionalFlow();
  else if (social) {
    const a = await open();
    const readBoard = async (p, id) => {
      const response = p.waitForResponse(
        (res) =>
          res.url().endsWith('/games/my-orchard') &&
          res.request().postDataJSON()?.action === 'list',
      );
      await tap(p, id);
      const board = await (await response).json();
      await p.locator('#publish').waitFor({ state: 'attached' });
      return board;
    };
    // A like can move the owner to a different row or page.
    const visitOwner = async (p, board, owner) => {
      for (;;) {
        const i = board.entries.findIndex((entry) =>
          entry.owner.toUpperCase().startsWith(owner.toUpperCase()),
        );
        if (i >= 0) {
          await tap(p, 'visit-' + i);
          await state(p, 'play');
          return;
        }
        assert(board.more, 'missing public garden');
        board = await readBoard(p, 'rank-next');
      }
    };
    await a.touchscreen.tap(...(await coords(a, 'start')));
    await state(a, 'welcome');
    await tap(a, 'choose-0');
    await tap(a, 'gift-prev');
    await tap(a, 'kind-29');
    await tap(a, 'settle');
    await state(a, 'play');
    const forecast = forecasts.get(a) ?? (await a.waitForResponse((r) => forecasts.get(a) === r));
    const climate = await forecast.json();
    assert.equal(climate.policy.version, climate.version);
    assert(climate.policy.regions.some((r) => r.id === 0));
    await tap(a, 'world');
    assert.match(await a.locator('#city-0').getAttribute('aria-label'), /青竹湖畔/);
    await tap(a, 'close');
    await privateDiary(a);
    for (const key of ['build', 'try-deck', 'plan-check', 'confirm-build', 'work-step'])
      await tap(a, key);
    await a.locator('#work-step[aria-label*="铺平"]').waitFor({ state: 'attached' });
    await tap(a, 'work-step');
    await a.locator('#walk-to').waitFor({ state: 'attached' });
    await tap(a, 'leave-site');
    await state(a, 'play');
    const endpoint = '**/games/my-orchard';
    let interrupted = 0;
    const dropRead = async (route) => {
      assert.equal(route.request().postDataJSON()?.action, 'list');
      interrupted++;
      await route.abort('failed');
    };
    await a.route(endpoint, dropRead, { times: 1 });
    const first = await readBoard(a, 'ranking');
    assert.equal(interrupted, 1, 'transient failure was retried');
    assert.equal(first.mine, null);
    const legacy = classicBoard || process.argv.includes('--legacy-board');
    assert.equal(first.yardVersion, legacy ? undefined : 1);
    const nextPost = () =>
      a.waitForRequest(
        (req) =>
          req.url().endsWith('/games/my-orchard') &&
          req.method() === 'POST' &&
          req.postDataJSON()?.action === 'publish',
      );
    let original;
    if (classicBoard) {
      const firstPost = nextPost();
      await tap(a, 'publish');
      await a.locator('#publish-basic[aria-label="公开简版"]').waitFor({ state: 'attached' });
      assert.equal((await expectedRejection.json()).error, 'INVALID_INPUT');
      original = (await firstPost).postDataJSON();
      assert(original.cultivars && !original.yard);
      assert.equal(await a.locator('#unpublish').count(), 0);
      await shot(a, 'classic-board');
    }
    const posting = nextPost();
    const published = await readBoard(a, classicBoard ? 'publish-basic' : 'publish');
    try {
      const publicInput = (await posting).postDataJSON();
      if (classicBoard) assert.deepEqual(publicInput, { action: 'publish', card: original.card });
      else assert(publicInput.cultivars);
      const publicYard = publicInput.yard;
      assert.equal(publicYard?.length, legacy ? undefined : 8);
      assert(published.mine.rank > 0);
      await shot(a, 'rank');
      await a.route(endpoint, dropRead, { times: 2 });
      await tap(a, 'rank-refresh');
      await a.locator('#retry').waitFor({ state: 'attached' });
      assert.equal(interrupted, 3);
      assert.equal(await a.locator('#unpublish,#publish,[id^=visit-]').count(), 0);
      await shot(a, 'rank-offline');
      assert.equal((await readBoard(a, 'retry')).me, first.me);
      const b = await open();
      await tap(b, 'start');
      const neighbors = await readBoard(b, 'ranking');
      assert.notEqual(neighbors.me, first.me);
      const visiting = b.waitForResponse(
        (res) =>
          res.url().endsWith('/games/my-orchard') &&
          res.request().method() === 'POST' &&
          res.request().postDataJSON()?.action === 'visit',
      );
      await visitOwner(b, neighbors, first.me);
      assert.equal((await (await visiting).json()).yard, publicYard);
      await shot(b, 'visiting');
      await tap(b, 'map');
      assert.match(
        await b.locator('#plot-53').getAttribute('aria-label'),
        classicBoard ? /紫李/ : /山竹/,
      );
      await shot(b, classicBoard ? 'visiting-classic' : 'visiting-mangosteen');
      await tap(b, 'close');
      await state(b, 'play');
      assert.equal(
        await b.locator('#diary,#cabin,#backup,#clear-cloud,#build,#use-piece').count(),
        0,
      );
      assert.equal(await b.locator('[id^=pick-],#outfit,#basket,#shop,#water').count(), 0);
      const liked = b.waitForResponse(
        (res) =>
          res.url().endsWith('/games/my-orchard') &&
          res.request().postDataJSON()?.action === 'like',
      );
      await tap(b, 'like');
      assert.equal((await (await liked).json()).liked, true);
      await readBoard(b, 'return');
      await visitOwner(b, await readBoard(b, 'rank-0'), first.me);
      assert.equal(await b.locator('#like').count(), 0);
      await readBoard(b, 'return');
      assert.equal((await readBoard(b, 'publish')).me, neighbors.me);
      try {
        assert.equal((await readBoard(b, 'rank-2')).mine.score, 1);
      } finally {
        await readBoard(b, 'unpublish');
      }
      await b.context().close();
      await a.bringToFront();
      assert.equal((await readBoard(a, 'rank-1')).mine.score, 1);
      assert.equal((await readBoard(a, 'rank-0')).mine.score, 1);
      await shot(a, 'rank-like');
      await a.reload();
      await tap(a, 'start');
      assert.equal((await readBoard(a, 'ranking')).me, first.me);
    } finally {
      const closed = await readBoard(a, 'unpublish');
      assert.equal(closed.mine, null);
      if (classicBoard) {
        await tap(a, 'close');
        await tap(a, 'map');
        assert.match(await a.locator('#plot-53').getAttribute('aria-label'), /山竹/);
        console.log('ORCHARD_CLASSIC_OPT_IN_OK');
      }
      await a.context().close();
    }
    if (process.env.ORCHARD_TEST_PLAYERS) {
      const players = process.env.ORCHARD_TEST_PLAYERS.split(',');
      assert.equal(players.length, 4);
      const p = await open();
      await tap(p, 'start');
      for (const [n, owner] of players.entries()) {
        assert.match(owner, /^[0-9a-f]{6}$/i);
        await visitOwner(p, await readBoard(p, n ? 'rank-0' : 'ranking'), owner);
        await pause(1200);
        await shot(p, 'guest-' + n);
        assert.equal(await p.locator('[id^=pick-],#outfit,#basket,#shop,#water').count(), 0);
        await tap(p, 'guest-pets');
        await state(p, 'companions');
        assert.equal(await p.locator('[id^=see-]').count(), [3, 3, 4, 8][n]);
        assert.equal(await p.locator('#all-pets').count(), 0);
        await shot(p, 'guest-pets-' + n);
        await tap(p, 'see-0');
        await still(p);
        assert.equal(await p.locator('[id^=order-]').count(), 2);
        await tap(p, 'order-greet');
        await tap(p, 'order-circle');
        await wait(p, 'pet', 'circle');
        await shot(p, 'guest-circle-' + n);
        await tap(p, 'back-walk');
        await still(p);
        await p.locator('#like').waitFor({ state: 'attached' });
        await readBoard(p, 'return');
      }
      await p.context().close();
      console.log('ORCHARD_TEST_PLAYERS_OK');
    }
    console.log('ORCHARD_SOCIAL_OK');
  } else if (record) {
    const { capture } = await import('./capture.mjs');
    await capture({ open, options, shot, tap, wait, state, still, drag, out, pause, clock });
  } else {
    if (!process.argv.includes('--expansion')) await check();
    if (!process.env.ORCHARD_DIST) await expansion();
  }
  assert.deepEqual(errors, []);
  console.log(record ? 'ORCHARD_CAPTURE_OK' : 'ORCHARD_BROWSER_OK');
} finally {
  await browser.close();
  await server.dispose();
}
