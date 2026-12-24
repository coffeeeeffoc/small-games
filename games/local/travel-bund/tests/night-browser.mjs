import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { preview } from 'vite';
import { calls } from '../src/night/listening.mjs';
import { missions, start, nodes, distance, viewpoints, heading } from '../src/night/trail.mjs';
import { walker, fixedClock } from './walker.mjs';
const seed = 19;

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
async function visit(width = 960, height = 480, touch = false, query = '', manual = false) {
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
  p.on(
    'pageerror',
    (error) => (console.log(error.stack?.slice(0, 480)), errors.push(error.message)),
  );
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push('HTTP ' + r.status() + ' ' + new URL(r.url()).pathname);
  });
  p.on('request', (r) => {
    const path = new URL(r.url()).pathname;
    if (/\.(?:glb|wasm|gltf|drc)$|\/world\//.test(path)) errors.push(path);
    if (path.includes('/roll/')) requests.push(path.split('/').at(-1));
  });
  p.setDefaultTimeout(7700);
  if (manual) await p.addInitScript(fixedClock, seed);
  await p.goto(url + query);
  const ready = () =>
    p.waitForFunction(() => window.__bund?.snapshot().ready, null, {
      timeout: 50000,
      polling: 100,
    });
  await ready();
  const elapsed = Date.now() - started;
  const shot = async (name) => {
    await p.mouse.move(1, 1);
    await p.screenshot({ path: dir + name + '.jpg', quality: 94, timeout: 4500 });
  };
  const camera = walker(p, { touch, manual, shot });
  const { button: click, state } = camera;
  if (manual) await camera.wait(490);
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
  const s = await state();
  assert(s.ready && s.draws >= 4 && s.draws <= 8 && s.triangles > 40000 && s.triangles < 152000);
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
  return { p, context, click, buttons, onlyOnce, shot, ready, requests, elapsed, bytes, ...camera };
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
  assert((await state()).cam.x > nodes.view.x + 0.28);
  for (const yaw of [1.54, 3.13, -1.57, -0.42]) await aim(yaw, 0.12, 4);
  await p.mouse.wheel(0, -239);
  await expect.poll(async () => (await state()).cam.zoom).toBeGreaterThan(1);

  await click('pause');
  await waitScreen('pause');
  await buttons();
  const before = await state();
  await wait(310);
  assert.equal((await state()).tick, before.tick);
  await click('directions');
  await click('sound');
  await click('help');
  await click('next');
  await click('back');
  await click('resume');
  await waitScreen('play');
  await shot('walk');

  await click('map');
  await buttons();
  await click('place-nanjing');
  await click('navigate');
  assert.equal((await state()).target, 'nanjing');
  await click('stop-guidance');
  await click('pause');
  await click('exit');
  await waitScreen('home');
  await click('album');
  await click('next');
  await click('landmark-clock');
  await click('visit');
  await waitScreen('play');
  assert.equal((await state()).near, 'clock');
  await wait(355);
  await shot('clock');
  await click('action');
  await waitScreen('detail');
  await click('back');
  await waitScreen('play');
  await p.keyboard.press('g');
  await waitScreen('levels');
  await click('free-mode');
  onlyOnce();
  await p.reload();
  await ready();
  assert((await state()).stampsFound.includes('clock'));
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
  assert(s.cam.x > nodes.view.x + 0.26 && s.cam.yaw > 0.12, 'simultaneous walking and looking');
  await touch('touchStart', point(1, 0.4, 0.55), point(2, 0.58, 0.55));
  await touch('touchMove', point(1, 0.36, 0.55), point(2, 0.73, 0.55));
  await touch('touchEnd');
  assert((await state()).cam.zoom > 1.6);

  await touch('touchStart', point(2, 0.12, 0.77));
  await touch('touchMove', point(2, 0.12, 0.58));
  await touch('touchCancel');
  await wait(90);
  const before = await state();
  await wait(172);
  assert(distance(before.cam, (await state()).cam) < 0.03);

  const long = Math.max(width, height),
    short = Math.min(width, height);
  const scale = Math.min(long / 760, short / 388);
  for (const [x, y] of [
    [0.28, 0.36],
    [0.54, 0.53],
    [0.76, 0.42],
    [0.65, 0.79],
  ]) {
    await touch('touchStart', point(3, x, y));
    const pad = (await state()).stick;
    assert(
      pad && Math.abs(pad.x - (x * long) / scale) < 1 && Math.abs(pad.y - (y * short) / scale) < 1,
      'floating stick follows the first contact at ' + [x, y],
    );
    await touch('touchMove', point(3, x + 0.054, y + 0.01));
    assert((await state()).stick.dx > 0.999);
    assert.equal((await state()).stick.dy, 0);
    await touch('touchCancel');
    assert(!(await state()).stick);
  }
  for (const direction of [-1, 1]) {
    const origin = (await state()).cam;
    await touch(
      'touchStart',
      point(4, ((82 + direction * 40) * scale) / long, 1 - (80 * scale) / short),
    );
    assert((await state()).stick.dx * direction > 0.999);
    await wait(275);
    await touch('touchEnd');
    const end = (await state()).cam;
    assert((end.z - origin.z) * direction > 0.2, 'press either horizontal arrow to sidestep');
  }
  const yaw = (await state()).cam.yaw;
  await touch('touchStart', point(5, 1 - (59 * scale) / long, (144 * scale) / short));
  await touch('touchMove', point(5, 1 - (16 * scale) / long, (144 * scale) / short));
  await wait(270);
  await touch('touchEnd');
  assert((await state()).cam.yaw > yaw + 0.06, 'hold the view handle to look right');
  await click('pause');
  await buttons();
  await shot('touch-' + width);
  await click('resume');
  await click('map');
  await click('place-peace');
  await click('map-zoom');
  await click('navigate');
  assert.equal((await state()).target, 'peace');
  await p.setViewportSize({ width: height, height: width });
  await wait(340);
  await click('pause');
  await click('resume');
  assert.equal((await state()).target, 'peace');
  await click('modes');
  await click('mode-detect');
  await click('mission-1');
  await click('begin');
  const turn =
    width > height
      ? (x, y) => ({ x: height * (1 - y), y: width * x, id: 1 })
      : (x, y) => ({ x: height * x, y: width * y, id: 1 });
  await touch('touchStart', turn(0.12, 0.76));
  await touch('touchMove', turn(0.12, 0.55));
  await wait(779);
  await touch('touchEnd');
  await click('action');
  assert((await state()).paper);
  await click('turn-token');
  await click('replay');
  await wait(285);
  assert.equal((await state()).stage, 1);
  await shot('touch-scene-' + width);
  onlyOnce();
  await context.close();
}
async function story(ids) {
  const { select, solve, shot, context, onlyOnce, state, wait, buttons, click } = await visit(
    1160,
    558,
    false,
    '',
    true,
  );
  for (const def of missions.filter((m) => ids.includes(+m.id))) {
    await select(def);
    await wait(650);
    await buttons();
    await shot('start-' + def.id);
    await solve(def, seed);
    await buttons();
    console.log('CASE_OK', def.title, (await state()).score);
  }
  assert.equal((await state()).completed.length, ids.length);
  await click('roam');
  assert.equal((await state()).mode, 'free');
  onlyOnce();
  await context.close();
}
async function versus() {
  const { click, state, wait, shot, buttons, memory, waitScreen, onlyOnce, context } = await visit(
    1000,
    485,
    false,
    '',
    true,
  );
  const turn = async () => {
    const choices = [];
    for (let i = 0; i < 6; i++) {
      await wait(505);
      await buttons();
      if (i === 0) await shot('memory');
      choices.push(await memory());
    }
    assert.equal((await state()).count, 6);
    return choices;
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
  await click('second');
  assert.deepEqual(await turn(), first);
  await waitScreen('finish');
  await shot('duel-result');
  onlyOnce();
  await context.close();
}
async function listening() {
  const { p, state, click, aim, buttons, shot, wait, context, onlyOnce } = await visit(
    1010,
    490,
    false,
    '',
    true,
  );
  await click('enter-world');
  await click('listen');
  await wait(440);
  await buttons();
  await shot('listen');
  await click('listen-again');
  await click('action');
  assert(!(await state()).listening.solved);
  for (let i = 0; i < calls.length; i++) {
    const { cam, listening } = await state();
    assert.equal(listening.index, i);
    const origin = calls.find((c) => c.id === listening.id).origin;
    await aim(heading(cam, nodes[origin]), 0.143);
    await wait(420);
    await click('action');
    await wait(390);
    assert((await state()).listening.solved);
    if (i === 1) await shot('heard');
    await click('action');
  }
  assert.equal((await state()).heard.length, calls.length);
  assert(!(await state()).listening);
  const origin = (await state()).cam;
  await click('modes');
  await click('mode-detect');
  await shot('nearby');
  await click('mission-1');
  await click('begin');
  await click('pause');
  await click('exit');
  await click('confirm');
  await click('enter-world');
  assert.equal((await state()).cam.yaw, origin.yaw);
  assert(distance((await state()).cam, origin) < 0.01);
  await click('listen');
  await click('stop-listening');
  onlyOnce();
  await context.close();
}
async function streets() {
  const { p, state, click, aim, buttons, shot, wait, context, onlyOnce } = await visit(
    1280,
    640,
    true,
    '',
    true,
  );
  const cdp = await context.newCDPSession(p);
  const touch = (type, x, y) =>
    cdp.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: x === undefined ? [] : [{ id: 1, x: 1280 * x, y: 640 * y }],
    });
  await click('enter-world');
  await wait(925);
  await shot('free-stick');
  await touch('touchStart', 0.665, 0.775);
  await touch('touchMove', 0.665, 0.642);
  await wait(370);
  assert((await state()).stick.dy < -0.99);
  await shot('floating-stick');
  await wait(2150);
  assert.match((await state()).obstruction, /江边/);
  await shot('rail-guide');
  await touch('touchEnd');
  await wait(1600);
  assert(!(await state()).obstruction);
  await click('listen');
  await touch('touchStart', 0.475, 0.76);
  await touch('touchMove', 0.475, 0.58);
  await wait(325);
  assert.match((await state()).obstruction, /江边/);
  await shot('listen-guide');
  await touch('touchCancel');
  await click('listen-again');
  await click('stop-listening');
  await click('map');
  await click('place-nanjing');
  await click('teleport');
  await aim(0, -0.07);
  await touch('touchStart', 0.66, 0.52);
  await touch('touchMove', 0.66, 0.32);
  await wait(4120);
  const curb = await state();
  assert.match(curb.obstruction, /斑马线.*左侧/);
  await shot('curb-stick');
  await touch('touchEnd');
  const scale = 640 / 388;
  await touch('touchStart', (42 * scale) / 1280, 1 - (80 * scale) / 640);
  await wait(6010);
  await touch('touchEnd');
  assert((await state()).cam.z < curb.cam.z - 19);
  assert(!(await state()).obstruction);
  await touch('touchStart', 0.3, 0.5);
  await touch('touchMove', 0.3, 0.35);
  await wait(3400);
  await shot('zebra-stick');
  await wait(4000);
  await touch('touchEnd');
  assert((await state()).cam.x > -412, 'cross the street at the zebra line');
  await buttons();
  onlyOnce();
  await context.close();
}

async function routes() {
  const { p, state, click, aim, buttons, walkTo, shot, wait, context, onlyOnce } = await visit(
    1152,
    564,
    false,
    '',
    true,
  );
  await click('enter-world');
  await click('map');
  await click('place-peace');
  await click('map-zoom');
  await shot('map-zoom');
  await click('navigate');
  await walkTo('peace', async (p) => {
    if (p.id === 'chenN') await shot('crossing');
  });
  assert.equal((await state()).target, null);
  await aim(-2.87, 0.53);
  await shot('peace');
  await walkTo('henan', async (p) => {
    if (p.id === 'sichuan' || p.id === 'jiangxi') await shot('walk-' + p.id);
  });
  assert.equal((await state()).near, 'henan');
  await aim(-0.39, 0.08);
  await shot('nanjing');
  const crossings = [];
  await walkTo('view', async (p) => {
    if (!['jiangxi', 'sichuan', 'nanjing', 'roadS', 'steps'].includes(p.id)) return;
    crossings.push(p.id);
    if (p.id === 'sichuan' || p.id === 'jiangxi') await aim(heading(p, nodes[p.id + 'East']), 0.16);
    await shot('east-' + p.id);
  });
  assert.deepEqual(crossings, ['jiangxi', 'sichuan', 'nanjing', 'roadS', 'steps']);
  assert.equal((await state()).near, 'view');
  await click('map');
  for (
    let i = 0;
    i < Math.ceil(viewpoints.length / 4) && !(await state()).buttons.includes('place-parkLook');
    i++
  )
    await click('next');
  await click('place-parkLook');
  await click('teleport');
  await walkTo('inn', async (p) => {
    if (['gateNorth', 'suzhou', 'bridgeS', 'bridge'].includes(p.id)) {
      await wait(240);
      await shot('route-' + p.id);
    }
  });
  assert.equal((await state()).near, 'inn');
  await walkTo('mansions', async (p) => {
    if (p.id === 'damingEast') await shot('north-crossing');
  });
  assert.equal((await state()).near, 'mansions');
  await walkTo('bridgeS', async (p) => {
    if (p.id === 'bridgeWest') await shot('west-sidewalk');
  });
  assert.equal((await state()).near, 'bridgeS');
  await click('map');
  for (const id of viewpoints) {
    for (
      let i = 0;
      i < Math.ceil(viewpoints.length / 4) && !(await state()).buttons.includes('place-' + id);
      i++
    )
      await click('next');
    await click('place-' + id);
    await click('teleport');
    assert.equal((await state()).near, id);
    await wait(910);
    await shot('landmark-' + id);
    if (id === 'nanjing') {
      await aim(0, 0);
      await p.keyboard.down('w');
      await wait(4200);
      await p.keyboard.up('w');
      const curb = await state();
      assert(curb.cam.x > -436 && curb.cam.x < -435);
      assert.match(curb.obstruction, /过街请走斑马线.*左侧.*米/);
      await shot('road-guide');
      await p.keyboard.down('a');
      await wait(860);
      await p.keyboard.up('a');
      assert((await state()).cam.z < curb.cam.z - 2.4);
      assert(!(await state()).obstruction);
    }
    await click('map');
    await buttons();
  }
  assert.equal((await state()).stamps, viewpoints.length);
  await click('back');
  await click('pause');
  await click('exit');
  await click('album');
  await click('show');
  await wait(3290);
  assert((await state()).show);
  await shot('fireworks');
  onlyOnce();
  await context.close();
}
async function menu() {
  const { context, click, buttons, shot, wait } = await visit(760, 388, true);
  for (const [hub, list] of [
    ['club', ['profile', 'rooms']],
    ['rewards', ['tasks', 'wheel', 'rank', 'shop', 'bag', 'album']],
  ]) {
    await click(hub);
    await buttons();
    for (const id of list) {
      await click(id);
      await wait(320);
      await shot(id);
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
  await p.locator('[aria-label="挑战编号"]').fill('12');
  await p.locator('[data-dev-action="bund-roll"]').click();
  await dev.waitScreen('play');
  assert.equal((await state()).mission, '12');
  await p.locator('small-games-devtools [data-toggle]').click();
  await p.locator('[data-dev-action="bund-studio"]').click();
  await dev.waitScreen('rewards');
  assert.equal((await state()).balance, 500);
  await p.goto(url + '?dev=0');
  await dev.ready();
  assert.equal((await state()).balance, 0);
  assert.equal((await state()).unlocked, 12);
  await context.close();
}
async function reward() {
  const { p, context, click, state, wait, waitScreen, shot } = await visit(
    850,
    416,
    true,
    '',
    true,
  );
  await p.evaluate(() => {
    let n = 0;
    window.SmallGamesRewardAds = {
      available: true,
      offer: async () => ({ status: n++ ? 'completed' : 'cancelled' }),
    };
  });

  await click('start');
  await click('mode-tail');
  await click('mission-5');
  await click('begin');
  await click('hint');
  await click('confirm');
  assert((await state()).assisted);
  await click('pause');
  await click('exit');
  await click('confirm');
  await click('start');
  await click('mode-tail');
  await click('mission-5');
  await click('begin');
  const wrong = await p.locator('button[id^="pick-"]').evaluateAll((btns) => btns.map((b) => b.id));
  assert.equal(wrong.length, 3);
  await wait(125);
  const bad = 'pick-' + ((start(missions[4], seed).answer + 1) % 3);
  for (let i = 0; i < 3; i++) await click(bad);
  await waitScreen('result');
  await shot('reward');
  await click('extra');
  await click('cancel');
  await click('extra');
  await click('confirm');
  await waitScreen('result');
  await click('extra');
  await click('confirm');
  await waitScreen('play');
  assert((await state()).assisted);
  await click(bad);
  await waitScreen('result');
  assert(!(await state()).buttons.includes('extra'));
  assert.equal((await state()).balance, 0);
  await context.close();
}
async function performance() {
  const { p, context, click, state, wait, onlyOnce, bytes, elapsed } = await visit(844, 390, true);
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
  console.log('BUND_DRAW', results.map((s) => [s.fps, s.draws, s.triangles].join('/')).join(' '));
  assert(results.every((s) => s.fps > 0 && s.draws <= 8 && s.triangles < 154000));
  assert(new Set(results.map((s) => s.cam.yaw.toFixed(1))).size >= 4);
  await writeFile(new URL('performance.json', output), JSON.stringify(results, null, 2));
  console.log('BUND_PRELOAD', bytes, elapsed, 'ms');
  console.log('BUND_PAN_FPS', results.map((s) => s.fps).join(','));
  await context.close();
}

try {
  const all = missions.map((m) => Number(m.id));
  const tests = {
    desktop,
    mobile: async () => {
      await mobile();
      await mobile(852, 393);
    },
    menu,
    versus,
    reward,
    practice,
    performance,
    streets,
    routes,
    listening,
    cases: () => story([1, 2, 3, 4]),
    puzzles: () => story([9, 10, 11, 12]),
    tail: () => story([5, 6, 7, 8]),
    story: () => story(all),
    main: async () => {
      await desktop();
      await mobile();
      await menu();
      if (!process.env.GAME_URL) await listening();
      if (!process.env.GAME_URL) {
        await story([1, 5, 10]);
        await versus();
        await reward();
        await practice();
      }
    },
  };
  assert(tests[suite]);
  await tests[suite]();
  assert.deepEqual(errors, []);
  console.log('BUND_BROWSER PASS', suite);
} catch (e) {
  const snapshot = await page?.evaluate(() => window.__bund?.snapshot()).catch(() => null);
  if (snapshot)
    console.log(
      snapshot.screen,
      snapshot.mode,
      snapshot.buttons,
      snapshot.cam,
      snapshot.stage,
      snapshot.tick,
    );
  await page?.screenshot({ path: dir + 'failure.jpg' }).catch(() => {});
  throw e;
} finally {
  await browser.close();
  if (server) await new Promise((resolve) => server.httpServer.close(resolve));
}
