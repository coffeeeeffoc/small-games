import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';
import { vantage } from '../src/night/landmarks.mjs';
import { photographer } from './photographer.mjs';

const root = new URL('../', import.meta.url);
const output = new URL('../../../../.scratch/travel-bund-browser/', import.meta.url);
await mkdir(output, { recursive: true });
const dir = fileURLToPath(output);
const suite = process.argv[2] || 'main';
const server = process.env.GAME_URL
  ? null
  : await preview({ root: fileURLToPath(root), preview: { host: '127.0.0.1', port: 0 } });
const url = process.env.GAME_URL || 'http://127.0.0.1:' + server.httpServer.address().port + '/';
const executablePath = [
  process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => p && existsSync(p));
const browser = await chromium.launch({
  executablePath,
  args: [
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--enable-unsafe-swiftshader',
    ...(process.env.SOFTWARE_WEBGL === '1' ? ['--use-angle=swiftshader'] : []),
  ],
});
const errors = [];
let page;
async function visit(width = 960, height = 480, touch = false, query = '') {
  const context = await browser.newContext({
    viewport: { width, height },
    isMobile: touch,
    hasTouch: touch,
    deviceScaleFactor: 1,
    acceptDownloads: true,
  });
  const p = (page = await context.newPage());
  const requests = [],
    started = Date.now();
  p.on('pageerror', (error) => errors.push(error.message));
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push('HTTP ' + r.status() + ' ' + new URL(r.url()).pathname);
  });
  p.on('request', (r) => {
    const path = new URL(r.url()).pathname;
    if (/\.(?:glb|wasm|gltf|drc)$|\/world\//.test(path)) errors.push(path);
    if (path.includes('/roll/')) requests.push(path.split('/').at(-1));
  });
  await p.goto(url + query);
  const ready = () =>
    p.waitForFunction(() => window.__bund?.snapshot().ready, null, { timeout: 50000 });
  await ready();
  const elapsed = Date.now() - started;
  const camera = photographer(p);
  const wait = (n) => p.waitForTimeout(n);
  const click = async (id) => {
    const button = p.locator('#' + id);
    if (touch) await button.tap();
    else await button.click();
    await p.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
        ),
    );
  };
  const shot = (id) => p.screenshot({ path: dir + id + '.jpg', quality: 91 });
  const buttons = async () => {
    const items = await p.locator('dialog button,nav button').evaluateAll((nodes) =>
      nodes.map((el) => {
        const { left, right, top, bottom } = el.getBoundingClientRect();
        return { id: el.id, label: el.textContent, left, right, top, bottom };
      }),
    );
    assert(items.length);
    assert.equal(items.length, new Set(items.map((r) => r.id)).size, JSON.stringify(items));
    for (const row of items)
      assert(
        row.label &&
          row.left >= -1 &&
          row.top >= -1 &&
          row.right <= width + 1 &&
          row.bottom <= height + 1,
        JSON.stringify(row),
      );
  };
  const { state } = camera;
  const s = await state();
  assert(s.ready && s.draws === 4 && s.triangles > 20000 && s.triangles < 80000);
  const expected = await readdir(new URL('public/roll/', root));
  assert.deepEqual(requests.slice().sort(), expected.sort());
  const bytes = (
    await Promise.all(
      expected.map(async (f) => (await stat(new URL('public/roll/' + f, root))).size),
    )
  ).reduce((a, b) => a + b, 0);
  assert(bytes < 4 * 1024 * 1024);
  const onlyOnce = () =>
    assert.equal(
      requests.length,
      expected.length,
      'turning or walking must not start a texture fetch',
    );
  console.log(
    'BUND_READY',
    width + 'x' + height,
    elapsed + 'ms',
    requests.length + ' images',
    bytes + ' bytes',
  );
  return { p, context, click, wait, shot, buttons, onlyOnce, ready, ...camera };
}
async function desktop() {
  const { p, context, click, shot, state, aim, wait, buttons, onlyOnce, ready, waitScreen } =
    await visit(1080, 570);
  await buttons();
  await shot('home');
  await click('enter-world');
  await waitScreen('play');
  await expect(p.locator('canvas')).toBeFocused();
  await click('look');
  await expect(p.locator('#look')).toHaveText('Esc 释放鼠标');
  await p.keyboard.press('Escape');
  await expect(p.locator('#look')).toHaveText('鼠标环顾');
  await expect(p.locator('dialog')).toBeHidden();
  await p.keyboard.down('w');
  await wait(450);
  await p.keyboard.up('w');
  assert((await state()).cam.x > -5.9);
  for (const yaw of [1.54, 3.13, -1.57, -0.42]) await aim(yaw, 0.12, 4);
  await p.mouse.wheel(0, -239);
  await expect.poll(async () => (await state()).cam.zoom).toBeGreaterThan(1);
  await p.keyboard.press('1');
  await click('pause');
  await waitScreen('pause');
  await buttons();
  const before = await state();
  await wait(310);
  assert.equal((await state()).tick, before.tick);
  await click('grid');
  await click('sound');
  await click('help');
  await click('next');
  await click('back');
  await click('resume');
  await waitScreen('play');
  await shot('walk');
  const original = (await state()).cam;
  await click('shutter');
  await expect.poll(async () => (await state()).shots).toBe(1);
  await click('prints');
  await waitScreen('album');
  await click('plate-0');
  await waitScreen('detail');
  await expect(p.locator('#save')).toBeVisible();
  await click('back');
  await click('back');
  await waitScreen('play');
  await click('map');
  await click('stop-4');
  await waitScreen('play');
  assert.equal((await state()).cam.z, -204);
  onlyOnce();
  await click('pause');
  await click('exit');
  await waitScreen('home');
  await p.reload();
  await ready();
  assert.equal((await state()).shots, 1);
  await click('album');
  await click('tab-2');
  await click('plate-0');
  await expect(p.locator('#save')).toBeVisible();
  await shot('print');
  const pending = p.waitForEvent('download');
  await click('save');
  const download = await pending;
  assert(!(await download.failure()));
  assert((await stat(await download.path())).size > 24000);
  const print = await p.evaluate(
    async (data) => {
      const img = new Image();
      img.src = 'data:image/jpeg;base64,' + data;
      await img.decode();
      return [img.width, img.height];
    },
    (await readFile(await download.path())).toString('base64'),
  );
  assert.deepEqual(print, [1080, 570]);
  await click('revisit');
  await waitScreen('play');
  assert.deepEqual((await state()).cam, original);
  await click('map');
  await click('stop-1');
  const west = vantage('customs');
  await aim(west.yaw, west.pitch);
  await expect.poll(async () => (await state()).landmark).toBe('customs');
  await click('shutter');
  await click('guide-card');
  await waitScreen('detail');
  await shot('customs');
  await click('revisit');
  await expect.poll(async () => (await state()).landmark).toBe('customs');
  await context.close();
}
async function mobile(width = 390, height = 844) {
  const { p, context, click, state, buttons, onlyOnce, shot, wait } = await visit(
    width,
    height,
    true,
  );
  await buttons();
  await click('settings');
  await buttons();
  await click('guide');
  await click('ok');
  await click('enter-world');
  await buttons();
  const cdp = await context.newCDPSession(p);
  const point = (id, x, y) =>
    width < height
      ? { id, x: width * (1 - y), y: height * x }
      : { id, x: width * x, y: height * y };
  const touch = (type, ...touchPoints) =>
    cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await touch('touchStart', point(1, 0.133, 0.77));
  await touch('touchStart', point(1, 0.133, 0.77), point(2, 0.55, 0.54));
  await touch('touchMove', point(1, 0.133, 0.59), point(2, 0.68, 0.62));
  await wait(435);
  await touch('touchEnd');
  const s = await state();
  assert(s.cam.x > -5.9 && s.cam.yaw > 0.12, 'simultaneous walking and looking');
  await touch('touchStart', point(1, 0.4, 0.55), point(2, 0.58, 0.55));
  await touch('touchMove', point(1, 0.36, 0.55), point(2, 0.73, 0.55));
  await touch('touchEnd');
  assert((await state()).cam.zoom > 1.6);
  await click('shutter');
  await click('pause');
  await buttons();
  await shot('touch-' + width);
  await click('resume');
  await click('map');
  await click('route-bridges');
  assert.equal((await state()).goal, 'bridge');
  await p.setViewportSize({ width: height, height: width });
  await wait(320);
  await click('pause');
  await click('resume');
  assert.equal((await state()).goal, 'bridge');
  onlyOnce();
  await context.close();
}
async function puzzles() {
  const { p, context, click, state, buttons, wait, shot, onlyOnce } = await visit(844, 390, true);
  await click('enter-world');
  await click('map');
  await click('tab-1');
  await click('meet-0');
  for (const [index, answers] of [
    [0, [0]],
    [1, [0, 2, 3, 1]],
    [2, [2]],
    [3, [1, 2, 0]],
  ]) {
    assert.equal((await state()).near, index);
    await click('talk');
    await buttons();
    await shot('stamp-' + index);
    if (index === 1) await expect(p.locator('#answer-0')).toBeEnabled({ timeout: 7000 });
    for (const n of answers) await click('answer-' + n);
    if (index === 0 && (await state()).stamps === 0) await click('answer-1');
    assert.equal((await state()).stamps, index + 1);
    await click(index === 3 ? 'show' : 'find');
  }
  await wait(2250);
  const s = await state();
  assert(s.show && s.draws === 5);
  await shot('fireworks');
  await click('shutter');
  assert.equal((await state()).shots, 1);
  onlyOnce();
  await context.close();
}
async function cases() {
  const { p, context, click, state, buttons, wait, onlyOnce, shot, frame } = await visit(928, 450);
  await click('start');
  await buttons();
  await click('roll-2');
  assert.equal((await state()).screen, 'levels');
  await click('roll-1');
  await click('begin');
  for (let i = 0; i < 3; i++) {
    await wait(550);
    await click('shutter');
  }
  assert.equal((await state()).screen, 'result');
  assert.equal((await state()).unlocked, 1);
  await click('retry');
  await frame();
  await wait(440);
  await click('shutter');
  assert.equal((await state()).screen, 'result');
  assert.equal((await state()).unlocked, 2);
  await shot('result');
  await click('continue');
  await click('begin');
  await click('hint');
  await click('confirm');
  assert((await state()).assisted);
  await p.keyboard.press('p');
  await click('exit');
  await click('confirm');
  await click('duel');
  await buttons();
  await click('difficulty-2');
  await click('duel-go');
  assert.equal((await state()).mode, 'bot');
  onlyOnce();
  await context.close();
}
async function routes() {
  for (const [query, goal] of [
    ['?route=bridges', 'bridge'],
    ['?route=architecture', 'customs'],
    ['?route=skyline&renderDetail=light', 'tower'],
    ['?route=bridges&route=skyline', null],
    ['?route=__proto__', null],
  ]) {
    const { state, context } = await visit(900, 456, false, query);
    const s = await state();
    assert.equal(s.goal ?? null, goal);
    assert.equal(s.screen, goal ? 'play' : 'home');
    await context.close();
  }
}
async function menu() {
  const { context, click, buttons } = await visit(760, 388, true);
  for (const [hub, list] of [
    ['club', ['profile', 'rooms']],
    ['rewards', ['tasks', 'wheel', 'rank', 'shop', 'bag', 'album']],
  ]) {
    await click(hub);
    await buttons();
    for (const id of list) {
      await click(id);
      await buttons();
      await click('back');
    }
    await click('back');
  }
  await context.close();
}
async function practice() {
  const dev = await visit(930, 465, false, '?dev=1');
  const { p, context, state } = dev;
  await p.locator('small-games-devtools [data-toggle]').click();
  await p.locator('[aria-label="卷号"]').fill('12');
  await p.locator('[data-dev-action="bund-roll"]').click();
  await dev.waitScreen('play');
  assert.equal((await state()).goal, 'sax');
  await p.locator('small-games-devtools [data-toggle]').click();
  await p.locator('[data-dev-action="bund-studio"]').click();
  await dev.waitScreen('rewards');
  assert.equal((await state()).balance, 500);
  await p.goto(url + '?dev=0');
  await dev.ready();
  assert.equal((await state()).balance, 0);
  assert.equal((await state()).unlocked, 1);
  await context.close();
}
async function reward() {
  const { p, context, click, state, wait, waitScreen, shot } = await visit(850, 416, true);
  await p.evaluate(() => {
    let n = 0;
    window.SmallGamesRewardAds = {
      available: true,
      offer: async () => ({ status: n++ ? 'completed' : 'cancelled' }),
    };
  });
  await click('start');
  await click('roll-1');
  await click('begin');
  for (let i = 0; i < 3; i++) {
    await wait(510);
    await click('shutter');
  }
  await waitScreen('result');
  await shot('reward');
  await click('video');
  await click('cancel');
  assert.equal((await state()).screen, 'result');
  await click('video');
  await click('confirm');
  assert.equal((await state()).screen, 'result');
  await click('video');
  await click('confirm');
  await waitScreen('play');
  assert((await state()).assisted);
  await wait(520);
  await click('shutter');
  await waitScreen('result');
  assert(!(await state()).buttons.includes('video'));
  assert.equal((await state()).balance, 0);
  await context.close();
}
async function versus() {
  const { p, context, click, state, wait, waitScreen, take, shot, onlyOnce } = await visit(
    960,
    472,
  );
  const turn = async () => {
    const sequence = [];
    for (let i = 0; i < 6; i++) {
      await wait(510);
      sequence.push((await state()).goal);
      await take();
    }
    return sequence;
  };
  await click('duel');
  await click('duel-go');
  await turn();
  await waitScreen('finish');
  await shot('computer');
  await click('leave');
  await click('duel');
  await click('tab-1');
  await click('duel-go');
  const first = await turn();
  await waitScreen('handoff');
  await shot('handoff');
  const before = (await state()).tick;
  await p.waitForTimeout(300);
  assert.equal((await state()).tick, before);
  await click('second');
  assert.deepEqual(await turn(), first);
  await waitScreen('finish');
  await shot('pass');
  await click('leave');
  await waitScreen('home');
  onlyOnce();
  await context.close();
}

async function performance() {
  const { p, context, click, state, wait, onlyOnce } = await visit(844, 390, true);
  await click('enter-world');
  const results = [];
  await p.keyboard.down('ArrowRight');
  for (let i = 0; i < 6; i++) {
    await wait(1140);
    const { fps, triangles, draws, cam } = await state();
    results.push({ fps, triangles, draws, cam });
  }
  await p.keyboard.up('ArrowRight');
  onlyOnce();
  assert(results.every((s) => s.fps > 0 && s.draws === 4 && s.triangles < 80000));
  assert(new Set(results.map((s) => s.cam.yaw.toFixed(1))).size >= 4);
  await writeFile(new URL('performance.json', output), JSON.stringify(results, null, 2));
  console.log('BUND_PAN_FPS', results.map((s) => s.fps).join(','));
  await context.close();
}
try {
  const tests = {
    main: async () => {
      await desktop();
      await mobile();
      await cases();
      await puzzles();
      await menu();
      if (!process.env.GAME_URL) {
        await reward();
        await practice();
      }
    },
    reward,
    practice,
    versus,
    desktop,
    mobile: async () => {
      await mobile();
      await mobile(852, 393);
    },
    menu,
    puzzles,
    cases,
    routes,
    performance,
    story: async () => {
      const v = await visit(1100, 615);
      await v.story();
      v.onlyOnce();
      await v.context.close();
    },
  };
  assert(tests[suite]);
  await tests[suite]();
  assert.deepEqual(errors, []);
  console.log('BUND_BROWSER PASS', suite);
} catch (e) {
  const snapshot = await page?.evaluate(() => window.__bund?.snapshot()).catch(() => null);
  if (snapshot) console.log(snapshot.screen, snapshot.mode, snapshot.buttons);
  await page?.screenshot({ path: dir + 'failure.jpg' }).catch(() => {});
  throw e;
} finally {
  await browser.close();
  if (server) await new Promise((resolve) => server.httpServer.close(resolve));
}
