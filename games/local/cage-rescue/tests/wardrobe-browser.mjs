// Public controls only. This test uses the local wallet, without any service or account.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { THEMES } from '../src/progress.mjs';
import { goods } from '../src/club.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const shots = root + 'test-results/wardrobe/';
await mkdir(shots, { recursive: true });
const server = spawn(process.execPath, ['server.mjs', '--dist'], {
  cwd: root,
  env: { ...process.env, PORT: '4497', HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('Preview stopped');
    }),
  ]);
  browser = await chromium.launch({
    executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await context.addInitScript(() => (globalThis.__COMPETITION_CONFIG__ = { enabled: false }));
  const page = await context.newPage(),
    errors = [];
  page.setDefaultTimeout(6500);
  page.on('pageerror', (e) => errors.push(e.message));
  const snap = () => page.evaluate(() => globalThis.__cageRescue.snapshot());
  const wait = (ms) => page.waitForTimeout(ms);
  const tap = async (...ids) => {
    for (const id of ids) await page.locator('#' + id).tap();
  };
  const check = async (screen, tab, p) => {
    await expect(page.locator('body')).toHaveAttribute('data-screen', screen);
    const s = await snap();
    if (tab !== undefined) assert.equal(s.view.tab, tab);
    if (p !== undefined) assert.equal(s.view.page, p);
    assert.equal(
      new Set(s.buttons.map((b) => b.id)).size,
      s.buttons.length,
      screen + ' has duplicate controls',
    );
    for (const b of s.buttons) {
      assert(
        b.x >= -1 && b.y >= -1 && b.x + b.w <= 391 && b.y + b.h <= s.size.h + 1,
        screen + ' ' + b.id + ' outside canvas',
      );
      assert(b.label && b.w >= 35 && b.h >= 37, screen + ' ' + b.id + ' touch target');
    }
    return s;
  };
  const photo = async (id) => {
    await wait(310);
    const url = await page
      .locator('#scene')
      .evaluate((canvas) => canvas.toDataURL('image/jpeg', 0.96));
    await writeFile(shots + id + '.jpg', Buffer.from(url.split(',')[1], 'base64'));
  };
  await page.goto('http://127.0.0.1:4497/?dev=0');
  await check('home');
  await tap('settings', 'guide', 'back', 'store');
  await check('store', 0, 0);
  await photo('store');
  const themes = [...THEMES, ...goods.filter((g) => g.slot === '主题')];
  assert.equal(themes.length, 9);
  for (const [n, theme] of themes.entries()) {
    if (n === 6) await tap('next');
    await tap('item-' + theme.id);
    await check('item');
    await tap('try');
    await check('preview');
    await tap('try-level');
    const s = await check('play');
    assert.equal(s.theme, theme.id);
    assert.equal(s.trial, true);
    assert.equal(s.balance, 0);
    assert.equal(s.unlocked, 1);
    await photo(theme.id);
    await tap('launch', 'pause', 'pause-settings');
    await check('settings');
    await tap('back', 'return-preview');
    await check('preview');
    await tap('return', 'back');
    const next = await check('store', 0, n < 6 ? 0 : 1);
    assert.equal(next.theme, 'rescue');
    assert.equal(next.balance, 0);
    assert.equal(next.unlocked, 1);
  }
  await tap('bag', 'store', 'bag', 'store');
  await check('store', 0, 1);
  await tap('back');
  await check('home');
  console.log(
    'Nine route trials, nested settings, repeated bag shortcut, original page and zero spend passed',
  );
  await tap('store');
  await check('store', 0, 1);
  for (let i = 1; i <= 5; i++) {
    await tap('tab-' + i);
    const s = await check('store', i, 0);
    for (const item of s.buttons.filter((b) => b.id.startsWith('item-'))) {
      await tap(item.id, 'try');
      await check('preview');
      if (item.id === 'item-slide' || item.id === 'item-chime') await tap('replay');
      await tap('return', 'back');
      await check('store', i, 0);
    }
  }
  await tap('collect', 'sign');
  await expect.poll(async () => (await snap()).balance).toBe(30);
  await tap('tab-1', 'wheel');
  await check('wheel');
  await photo('wheel');
  await tap('prizes');
  await check('prizes');
  await photo('prizes');
  await tap('back', 'back');
  await check('tasks', 1);
  await tap('back');
  await check('store', 5);
  await tap('item-slide', 'apply');
  await check('confirm');
  await tap('cancel');
  assert.equal((await snap()).balance, 30);
  await tap('apply', 'confirm');
  await expect.poll(async () => (await snap()).balance).toBe(15);
  await tap('apply', 'back', 'bag');
  await check('bag', 5);
  await expect(page.locator('#item-slide')).toHaveAttribute('aria-label', /使用中/);
  await page.reload();
  await check('home');
  await tap('bag', 'tab-5');
  await expect(page.locator('#item-slide')).toHaveAttribute('aria-label', /使用中/);
  await tap('back', 'wheel', 'spin');
  await expect(page.locator('#spin')).toBeDisabled();
  await expect(page.locator('#spin')).toBeEnabled({ timeout: 8500 });
  const won = (await snap()).balance;
  assert(won >= 15);
  await tap('history');
  await check('history');
  await photo('history');
  await tap('back', 'spin');
  if (won >= 30) {
    await check('confirm');
    await tap('cancel');
  } else await check('wheel');
  assert.equal((await snap()).balance, won);
  await tap('back', 'settings', 'guide', 'back');
  await page.setViewportSize({ width: 320, height: 568 });
  for (const id of ['home', 'store', 'tasks', 'wheel', 'leaderboard', 'versus', 'settings']) {
    if (id !== 'home') await tap(id);
    await check(id);
    await photo('small-' + id);
    if (id !== 'home') await tap('back');
  }
  assert.deepEqual(errors, []);
  console.log(
    'All cosmetic categories, purchase cancel/confirm, equip, reload, sign-in, draw history, small-screen targets passed',
  );
} finally {
  server.kill();
  await browser?.close();
}
