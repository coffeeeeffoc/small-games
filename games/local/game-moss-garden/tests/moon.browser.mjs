import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { readCommitted } from './browser-save.mjs';
import { withPreview } from './preview.mjs';
import { LEVELS } from '../src/content.ts';
import { solve } from '../src/rules.ts';

const dir = 'outputs/moon/' + (process.env.MOON_DIST ? 'release' : 'pages');
await mkdir(dir, { recursive: true });
const sizes = process.env.MOON_ALL_SIZES
  ? [
      [390, 844],
      [320, 568],
      [360, 640],
      [375, 812],
      [430, 932],
    ]
  : [
      [390, 844],
      [320, 568],
    ];
const checks = [],
  errors = [];
const selector = (id) => '[data-hit-id="' + id + '"]';
async function checkControls(page, label) {
  const hits = await page.locator('#controls button').evaluateAll((elements) =>
    elements.map((b) => {
      const { x, y, width, height } = b.getBoundingClientRect();
      return { id: b.dataset.hitId, x, y, width, height };
    }),
  );
  const size = page.viewportSize();
  assert.ok(hits.length > 0, label);
  for (const [i, a] of hits.entries()) {
    const { x, y, width: w, height: h, id } = a;
    const cell = /^(cell|study):\d+$/.test(id);
    assert.ok(
      x >= -1 && y >= -1 && x + w <= size.width + 1 && y + h <= size.height + 1,
      label + ' overflow ' + JSON.stringify(a),
    );
    if (!cell) assert.ok(w >= 43.9 && h >= 43.9, label + ' too small ' + JSON.stringify(a));
    for (const b of hits.slice(i + 1)) {
      const dx = Math.min(x + w, b.x + b.width) - Math.max(x, b.x);
      const dy = Math.min(y + h, b.y + b.height) - Math.max(y, b.y);
      assert.ok(dx < 1 || dy < 1, label + ' overlap ' + id + ' ' + b.id + ' ' + dx + '×' + dy);
    }
  }
}
function monitor(page) {
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url() + ' ' + r.status());
  });
  page.setDefaultTimeout(10000);
  page.setDefaultNavigationTimeout(30000);
}
async function journey(browser, url, width, height) {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
    locale: 'zh-CN',
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  monitor(page);
  const hit = (id) => page.locator(selector(id));
  const tap = async (...ids) => {
    for (const id of ids) await hit(id).tap();
  };
  const saved = () => readCommitted(page);
  const at = (name) => expect(page.locator('#garden')).toHaveAttribute('data-page', name);
  const see = async (name) => {
    await checkControls(page, width + ' ' + name);
    await page.screenshot({ path: dir + '/' + name + '-' + width + '.png' });
  };
  const solveBoard = async () => {
    const label = await page.locator('#scene').getAttribute('aria-label');
    const level = LEVELS[Number(label.match(/第 (\d+) 关/)[1]) - 1];
    for (const index of solve(level, 1)[0]) await tap('cell:' + index);
  };
  await page.goto(url);
  await at('home');
  await see('home');
  await tap('home:daily');
  await see('daily');
  await tap('daily:play-bottom');
  await see('daily-board');
  assert.equal(await hit('play:hint').count(), 0);
  await solveBoard();
  await at('result');
  await see('daily-done');
  await expect.poll(async () => (await saved()).meadow.wallet.balance).toBe(25);
  await tap('result:daily');
  await see('daily-record');
  await tap('nav:back');
  await tap('home:start');
  await at('play');
  await see('play');
  await expect(page.locator('#status')).toContainText('金框');
  await tap('cell:14', 'cell:13');
  await see('conflict');
  await tap('play:mark', 'cell:10', 'cell:11', 'play:help');
  await see('help');
  await tap('help:study');
  await see('study');
  await tap('study:0');
  await expect(page.locator('#status')).toContainText('金框');
  await tap('study:14', 'study:7', 'study:8', 'study:1');
  await see('lesson-done');
  await tap('study:reset', 'nav:back-bottom', 'help:back');
  await at('play');
  await expect(hit('cell:14')).toHaveAttribute('aria-pressed', 'true');
  await tap('play:pause');
  await see('pause');
  await tap('pause:settings');
  await see('settings');
  await tap('settings:symbols', 'settings:assist', 'settings:style');
  await see('style');
  await tap('accent:2', 'transition:1', 'nav:back', 'nav:back', 'pause:resume', 'play:seed');
  await see('marks');
  await tap('cell:7', 'cell:8', 'cell:1');
  await at('result');
  await see('result');
  await tap('result:review');
  await see('replay');
  await tap('replay:next', 'replay:next');
  await see('review-mark');
  await tap('replay:prev', 'nav:back-bottom');
  await at('result');
  await expect.poll(async () => (await saved()).meadow.wallet.balance).toBe(37);
  await tap('result:home', 'home:tasks');
  await see('tasks');
  for (const [task, balance] of [
    ['sign', 67],
    ['day', 82],
    ['first', 102],
  ]) {
    await tap('task:' + task);
    await expect.poll(async () => (await saved()).meadow.wallet.balance).toBe(balance);
    assert.equal(await hit('task:' + task).count(), 0);
  }
  await tap('nav:back', 'home:shop');
  await see('shop');
  await tap('item:tea');
  await see('preview');
  await tap('preview:apply');
  await see('buy');
  await tap('nav:back');
  assert.equal((await saved()).meadow.wallet.balance, 102);
  await tap('preview:apply', 'buy:yes');
  await at('preview');
  assert.equal((await saved()).meadow.wallet.balance, 42);
  await tap('preview:apply');
  await expect.poll(async () => (await saved()).meadow.wallet.equipped['兔子']).toBe('tea');
  await tap('nav:back', 'category:夜色', 'item:dawn');
  await see('dawn');
  await tap('preview:apply', 'buy:yes');
  await expect(page.locator('#status')).toContainText('星光不足');
  await tap('nav:back', 'nav:back', 'category:兔子', 'shop:switch');
  await see('bag');
  await tap('nav:back', 'home:wheel');
  await see('wheel');
  await tap('wheel:odds');
  await see('odds');
  await tap('nav:back', 'wheel:draw');
  await expect.poll(async () => (await saved()).meadow.wallet.recentDraws.length).toBe(1);
  await tap('wheel:draw');
  await see('confirm-spin');
  await tap('wheel:confirm');
  await expect.poll(async () => (await saved()).meadow.wallet.recentDraws.length).toBe(2);
  await tap('wheel:history');
  await see('history');
  await tap('nav:back', 'nav:back');
  await tap('home:profile');
  await see('profile');
  await tap('profile:name');
  await see('nickname');
  await tap('alias:2', 'profile:badges');
  await see('badges');
  await tap('nav:back', 'nav:back', 'home:levels');
  await see('levels');
  await tap('levels:jump', 'jump:1', 'jump:6', 'jump:7');
  await see('jump');
  await tap('jump:start');
  await expect(page.locator('#scene')).toHaveAttribute('aria-label', /第 167 章/);
  await see('locked');
  await tap('levels:continue', 'cell:0', 'play:pause', 'pause:home');
  await expect.poll(async () => (await saved()).active?.puzzle.placed).toEqual([0]);
  const active = (await saved()).active;
  await tap('home:race');
  await see('race');
  await tap('race:bot');
  await see('choose');
  await tap('pace:0');
  await see('bot');
  await solveBoard();
  await see('bot-done');
  await tap('result:race', 'race:duo', 'pace:0');
  await see('handoff');
  await tap('handoff:play');
  await solveBoard();
  await at('handoff');
  await see('handoff2');
  await tap('handoff:play');
  assert.equal(await page.locator('[aria-pressed="true"][data-hit-id^="cell:"]').count(), 0);
  await solveBoard();
  await at('result');
  await see('duo-done');
  await tap('result:home');
  await page.reload();
  await at('home');
  await see('resume');
  const after = await saved();
  assert.deepEqual(after.active, active);
  assert.equal(after.meadow.wins, 1);
  assert.equal(after.meadow.nickname, '追风耳朵');
  assert.equal(after.meadow.wallet.equipped['兔子'], 'tea');
  assert.ok(after.meadow.assist && after.meadow.symbols);
  assert.equal(after.meadow.accent, 2);
  assert.equal(after.meadow.transition, 1);
  await tap('home:bag', 'shop:reset');
  await expect.poll(async () => (await saved()).meadow.wallet.equipped['兔子']).toBe(undefined);
  await context.close();
  checks.push(
    width +
      '×' +
      height +
      ' interactive journey, touch bounds, daily, tutorial, economy, race, reload',
  );
}
await withPreview(async (browser, url) => {
  for (const [w, h] of sizes) await journey(browser, url, w, h);
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const a = await context.newPage(),
    b = await context.newPage();
  for (const p of [a, b]) {
    monitor(p);
    await p.goto(url);
    await p.locator(selector('home:tasks')).waitFor();
  }
  await a.locator(selector('home:tasks')).tap();
  await a.locator(selector('task:sign')).tap();
  await expect.poll(async () => (await readCommitted(a))?.meadow.wallet.balance).toBe(30);
  await b.locator(selector('home:start')).tap();
  await expect(b.locator('#status')).toContainText('存档未写入');
  await b.locator(selector('cell:14')).tap();
  const saved = await readCommitted(b);
  assert.equal(saved.active, null);
  assert.equal(saved.meadow.wallet.balance, 30);
  await context.close();
  checks.push('stale open tab cannot overwrite an already-committed reward');
  assert.deepEqual(errors, []);
  await writeFile(
    dir + '/browser.json',
    JSON.stringify({ checks, errors, browser: browser.version() }, null, 2),
  );
  console.log(checks);
});
