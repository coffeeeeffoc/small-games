// Opt-in Docker integration. The fixture creates a private PostgreSQL container,
// two separate database roles and a loopback Runtime. Never use a live admin.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { fixture, companion } from '../../../../platforms/creator-club/tests/fixture.mjs';
import { steerWithPointer } from './pointer-play.mjs';

const game = 'cage-rescue';
const cwd = fileURLToPath(new URL('../', import.meta.url));
const out = fileURLToPath(new URL('../outputs/operations/', import.meta.url));
const origin = 'http://127.0.0.1:4487';
await mkdir(out, { recursive: true });
const db = await fixture();
let preview, browser;
try {
  const api = await db.backend(origin);
  const item = await db.manage(game, 3, 88);
  const other = await companion(api, 'cops-robbers', '蓝湾队员');
  assert.deepEqual((await other.call('/club')).announcements, []);
  console.log('Management draft, stale revision rejection, publication and isolation passed');
  preview = spawn(process.execPath, ['server.mjs', '--dist'], {
    cwd,
    env: { ...process.env, HOST: '127.0.0.1', PORT: '4487' },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  await Promise.race([
    once(preview.stdout, 'data'),
    once(preview, 'exit').then(() => {
      throw Error('Preview exited');
    }),
  ]);
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  await context.addInitScript((apiUrl) => {
    globalThis.__COMPETITION_CONFIG__ = { apiUrl };
  }, api);
  const page = await context.newPage(),
    errors = [],
    claims = [];
  page.setDefaultTimeout(13000);
  page.on('pageerror', (e) => errors.push(e.message));
  let owner, auth, receipt, match;
  page.on('response', async (res) => {
    const r = res.request(),
      path = new URL(res.url()).pathname;
    if (!res.ok()) return;
    if (path.endsWith('/sessions/guest')) owner = (await res.json()).playerId;
    if (path.endsWith('/club')) auth = r.headers().authorization;
    if (path.endsWith('/finish')) match = await res.json();
  });
  await page.route('**/club/wallet', async (route) => {
    const req = route.request();
    if (req.method() === 'POST' && req.postDataJSON().action === 'claim') {
      claims.push(req.postDataJSON().requestId);
      if (claims.length === 1) {
        const response = await route.fetch();
        receipt = await response.json();
        return route.abort('connectionreset');
      }
    }
    return route.continue();
  });
  const snap = () => page.evaluate(() => globalThis.__cageRescue?.snapshot());
  const tap = (id) => page.locator('#' + id).tap();
  const shot = async (name) => {
    await page.waitForTimeout(380);
    await page.screenshot({ path: out + name + '.jpg', quality: 94 });
  };
  const until = (predicate) => expect.poll(predicate, { timeout: 10000 }).toBe(true);
  await page.goto(origin, { timeout: 50000 });
  await until(async () => !!(await snap())?.online);
  assert.equal((await snap()).balance, 0);
  assert(owner && auth);
  const call = async (path, body, status = 200) => {
    const res = await fetch(api + '/games/' + game + path, {
      method: body ? 'POST' : 'GET',
      headers: { authorization: auth, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const value = await res.json();
    assert.equal(res.status, status, path + ' ' + (value.error || ''));
    return value;
  };
  await tap('mail');
  await tap('tab-1');
  await shot('announcement');
  await tap('tab-2');
  await tap('letter-' + item.id);
  await expect(page.locator('#claim')).toHaveAttribute('aria-label', /88/);
  await shot('claim');
  await tap('claim');
  await until(() => !!receipt);
  assert.equal(receipt.wallet.balance, 88);
  await page.reload({ timeout: 35000 });
  await until(async () => claims.length >= 2 && (await snap())?.balance === 88);
  assert.equal(new Set(claims).size, 1, 'lost reply retried with the same request ID');
  await tap('mail');
  await tap('tab-2');
  await tap('letter-' + item.id);
  await expect(page.locator('#claim')).toBeDisabled();
  await shot('received');
  const order = (action, id) =>
    call('/club/wallet', { action, id, requestId: crypto.randomUUID() });
  const repeat = await order('claim', item.id);
  assert.equal(repeat.wallet.balance, 88);
  assert.equal(repeat.wallet.receipts.filter((r) => r === 'bulletin:' + item.id).length, 1);
  console.log(
    'Browser claim, dropped response, reload, same receipt and repeat suppression passed',
  );
  await tap('back');
  await tap('back');
  await tap('start');
  await until(async () => !(await snap()).starting);
  assert.equal((await snap()).competitionStatus, '成绩验证中');
  await tap('launch');
  const stop = await steerWithPointer(page, context);
  await expect(page.locator('body')).toHaveAttribute('data-screen', 'result', { timeout: 120000 });
  await stop();
  const end = (await snap()).game;
  assert.equal(end.phase, 'won');
  await until(() => !!match);
  assert.equal(match.accepted, true);
  await shot('verified');
  const score = await call('/club/rankings?board=level-score&mode=campaign&level=1');
  assert.equal(score.me.value, end.score);
  assert.equal(score.me.rank, 1);
  assert.equal((await call('/club/rankings?board=progress&mode=campaign')).me.value, 1);
  const elapsed = await call('/club/rankings?board=level-time&mode=campaign&level=1');
  assert(elapsed.me.value > 1000);
  const wallet = (await call('/club/wallet')).wallet;
  assert.equal(wallet.games, 1);
  assert.equal(wallet.balance, 98);
  assert.equal(wallet.weekPlays, 1);
  assert((await order('daily', '')).wallet.balance > 98);
  console.log(
    'Real-time campaign verified, score, progress, speed, daily and weekly counters passed',
    end.score,
    elapsed.me.value,
  );
  const sticker = () => ({
    requestId: crypto.randomUUID(),
    sticker: 'taunt',
    text: '接招 · 看我的',
  });
  await order('purchase', 'tea-stickers');
  assert.equal((await call('/club/messages', sticker(), 403)).error, 'STICKER_EXPIRED');
  await order('equip', 'tea-stickers');
  await page.waitForTimeout(3150);
  await call('/club/messages', sticker());
  await db.expire(game, owner);
  await page.waitForTimeout(3150);
  assert.equal((await call('/club/messages', sticker(), 403)).error, 'STICKER_EXPIRED');
  console.log('Paid stickers before equip, equipped and expired passed');
  await tap('home');
  await tap('versus');
  await tap('mode-2');
  await until(async () => (await snap()).roomStatus === 'waiting');
  await shot('matching');
  await tap('leave');
  await until(async () => (await snap()).screen === 'versus');
  const rival = await companion(api, game, '飞行队员');
  const queued = await rival.call('/match', {});
  assert.equal(queued.status, 'waiting', 'cancelled queue ticket should not pair');
  await tap('mode-2');
  await until(async () => (await snap()).roomStatus === 'playing');
  const same = await rival.call('/match', {});
  assert.equal(same.code, queued.code);
  assert.equal(same.players.length, 2);
  assert.equal(same.status, 'playing');
  await page.waitForTimeout(3850);
  await tap('pause');
  await shot('menu');
  const before = (await snap()).race.remaining;
  await page.waitForTimeout(710);
  assert((await snap()).race.remaining < before, 'online menu must not stop the clock');
  await tap('home');
  await tap('confirm');
  await until(async () => (await snap()).screen === 'versus');
  const finished = await rival.call('/rooms/' + same.code);
  assert.equal(finished.status, 'finished');
  assert.equal(
    finished.results.find((r) => r.playerId === rival.id).rated,
    false,
    'an idle rival cannot farm points',
  );
  assert.equal((await call('/club/wallet')).wallet.games, 1);
  assert.deepEqual(errors, []);
  console.log(
    'Quick queue, cancellation, auto-start, live clock behind menu, leave and no idle reward passed',
  );
} finally {
  preview?.kill();
  await db.close();
  await browser?.close();
}
