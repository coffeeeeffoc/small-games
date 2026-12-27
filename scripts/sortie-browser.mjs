import { chromium, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat, mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const games = ['ashfall-front', 'vibeJam-myself-nullrange'];
export const readGame = () => window.Ashfall?.snapshot() || window.SmallGamesDev?.inspect().game;
export async function serveGame(game, { dist = 'dist', port = 0, api } = {}) {
  assert(games.includes(game));
  const dir = path.resolve(root, 'games/local', game, dist);
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (api && pathname.startsWith('/api/competition/v1/')) {
        // Local fixture only. The browser sends the same relative URLs as the native preview.
        const body = [];
        for await (const b of req) body.push(b);
        const upstream = await fetch(
          api +
            pathname.replace('/api/competition/v1', '') +
            (req.url.includes('?') ? '?' + req.url.split('?')[1] : ''),
          {
            method: req.method,
            headers: {
              'content-type': 'application/json',
              ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}),
            },
            ...(body.length ? { body: Buffer.concat(body) } : {}),
          },
        );
        res.writeHead(upstream.status, { 'content-type': 'application/json' });
        res.end(Buffer.from(await upstream.arrayBuffer()));
        return;
      }
      const file = path.resolve(dir, '.' + pathname.replace(/\/$/, '/index.html'));
      if (!file.startsWith(dir + path.sep) || !(await stat(file)).isFile())
        throw Error('file not found');
      const mime = {
        '.html': 'text/html;charset=UTF-8',
        '.json': 'application/json',
        '.js': 'application/javascript',
        '.wasm': 'application/wasm',
        '.jpg': 'image/jpeg',
        '.png': 'image/png',
        '.wav': 'audio/wav',
        '.css': 'text/css',
      };
      res.writeHead(200, {
        'content-type': mime[path.extname(file)] || 'application/octet-stream',
      });
      createReadStream(file).pipe(res);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return { url: 'http://127.0.0.1:' + server.address().port + '/', close: () => server.close() };
}
export async function pilotPage(
  browser,
  game,
  url,
  folder,
  { width = 844, height = 390, connected = false, setup } = {},
) {
  await mkdir(folder, { recursive: true });
  const front = game === games[0];
  const page = await browser.newPage({
    viewport: { width, height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 1,
  });
  const errors = [],
    checks = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error' && !/preventDefault|AudioContext|favicon/.test(m.text()))
      errors.push(m.text().slice(0, 280));
  });
  page.on('response', async (r) => {
    if (r.status() < 400 || !r.url().includes('/api/')) return;
    const { code, error } = await r.json().catch(() => ({}));
    const entry = [
      new URL(r.url()).pathname,
      r.status(),
      code || error?.code || String(error).slice(0, 60),
    ];
    checks.push(entry);
    console.log('API rejection', ...entry);
  });
  const read = () => page.evaluate(readGame);
  const wait = async (test, timeout = 16000) => {
    try {
      await expect
        .poll(async () => test(await read()), { timeout, intervals: [55, 120, 200] })
        .toBeTruthy();
    } catch (e) {
      const s = await read();
      console.log(
        'State',
        s?.screen,
        s?.operations,
        s?.controls?.map((b) => b.id),
        errors.slice(-3),
        checks.slice(-4),
      );
      throw e;
    }
  };
  if (connected)
    await page.addInitScript(
      ({ game }) => {
        window.__COMPETITION_CONFIG__ = {
          game,
          platform: 'h5',
          competitionEnabled: true,
          apiUrl: location.origin + '/api/competition/v1',
        };
      },
      { game },
    );
  const point = async (id) => {
    await wait(
      (s) =>
        s?.controls?.some((b) => b.id === id && !b.disabled) &&
        ![
          '确认中',
          '更新房间',
          '正在同步',
          '正在连接',
          '发送中',
          '切换档案',
          '更新呼号',
          '同步好友',
          '正在离开',
          '准备再战',
        ].includes(s?.operations?.notice),
      6500,
    );
    const s = await read(),
      box = s.controls.find((b) => b.id === id);
    assert(
      box && !box.disabled,
      JSON.stringify([id, s.screen, s.operations, s.controls.map((c) => c.id)]),
    );
    const scale = front ? 1 : s.scale;
    let x = (box.x + box.w / 2) * scale,
      y = (box.y + box.h / 2) * scale;
    if (!front && width < height) [x, y] = [width - y, x];
    return [x, y];
  };
  const tap = async (id, target) => {
    await page.touchscreen.tap(...(await point(id)));
    if (target)
      await wait(
        (s) => s?.operations?.page === target || (s?.screen === target && !s?.operations?.page),
      );
    await page.waitForTimeout(155);
  };
  const snap = async (name) => {
    const s = await read();
    await page.screenshot({ path: path.join(folder, name + '.png') });
    await writeFile(
      path.join(folder, name + '.json'),
      JSON.stringify(
        { screen: s.screen, controls: s.controls, operations: s.operations, world: s.world },
        null,
        2,
      ),
    );
    const cs = s.controls;
    for (const [i, c] of cs.entries()) {
      const scale = front ? 1 : s.scale;
      const W = front ? width : s.width,
        H = front ? height : s.height;
      assert(
        c.x >= -1 && c.y >= -1 && c.x + c.w <= W + 1 && c.y + c.h <= H + 1,
        JSON.stringify([name, c, W, H]),
      );
      if (!s.operations?.page) continue;
      assert(c.w * scale >= 43.9 && c.h * scale >= 43.9, JSON.stringify([name, c, scale]));
      for (const k of cs.slice(i + 1)) {
        const dx = Math.min(c.x + c.w, k.x + k.w) - Math.max(c.x, k.x),
          dy = Math.min(c.y + c.h, k.y + k.h) - Math.max(c.y, k.y);
        assert(dx < 0.5 || dy < 0.5, JSON.stringify([name, c, k]));
      }
    }
  };
  if (setup) await setup(page);
  let beforeConsent = 0;
  const track = (req) => {
    if (/\/(?:api\/competition|small-games)\/v1\//.test(new URL(req.url()).pathname))
      beforeConsent++;
  };
  if (connected) page.on('request', track);
  await page.goto(url);
  await wait((s) => s?.operations && (front ? s.ready : s.world?.ready), 40000);
  await expect(page.locator(front ? '#ashfall-loading' : '#nullrange-loading')).toBeHidden();
  if (connected && !front) {
    const state = await read();
    assert.equal(
      state.operations.networkChoice,
      null,
      'guest boot never records privacy authorization',
    );
    assert.ok(!state.controls.some((c) => c.id === 'privacy-online'));
    await wait((s) => s.operations.connected);
    page.off('request', track);
    assert(beforeConsent > 0, 'the air game connects without a mode prompt');
    if (!(await read()).operations.page) {
      const home = await read();
      assert.ok(!home.controls.some((c) => c.id === 'privacy'));
      assert.ok(home.onlineCount >= 1);
      await tap('presence', 'friends');
      await wait((s) => !s.operations.notice.includes('同步'));
      await snap('presence');
      await tap('back', 'home');
    }
  } else if (connected) {
    const opening = await read();
    assert.equal(opening.operations.page, 'privacy');
    assert.equal(opening.operations.connected, false);
    assert.equal(opening.operations.networkChoice, null);
    await snap('network-choice');
    await tap('policy', 'policy');
    await snap('policy');
    await tap('back', 'privacy');
    page.off('request', track);
    assert.equal(beforeConsent, 0, 'competition API was contacted before consent');
    await tap('privacy-online');
    await wait((s) => s.operations.connected);
  }
  await page.waitForTimeout(340);
  return { page, read, wait, tap, point, snap, errors, checks };
}
async function offline(game, opts) {
  const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] });
  const server = await serveGame(game, opts);
  const folder = path.join(root, 'outputs/sortie/review', game, opts.width + 'x' + opts.height);
  try {
    const { read, tap, wait, snap, errors, page } = await pilotPage(
      browser,
      game,
      server.url,
      folder,
      opts,
    );
    await snap('home');
    if (game === games[1])
      assert.deepEqual((await read()).world.airframeMaterials.sort(), [
        'Amber',
        'Glass',
        'Ivory',
        'Navy',
        'Steel',
      ]);
    await tap('station', 'station');
    await snap('base');
    await tap('page:orders', 'orders');
    await snap('orders');
    await tap('trade:sign');
    await wait((s) => s.operations.balance === 30);
    await tap('back', 'station');
    await tap('page:shop', 'shop');
    await snap('shop');
    await tap('gear:aurora', 'item');
    await snap('gear');
    await tap('trade:purchase:aurora', 'confirm');
    await snap('purchase');
    await tap('confirm', 'item');
    await wait((s) => s.operations.balance === 5);
    await tap('apply:equip:aurora');
    await wait((s) => s.operations.gear['皮肤'] === 'aurora');
    await tap('back', 'shop');
    await tap('page:bag', 'bag');
    await snap('bag');
    await tap('back', 'shop');
    await tap('back', 'station');
    await tap('page:wheel', 'wheel');
    await snap('wheel');
    await tap('trade:draw');
    await wait((s) => !s.operations.spinning && s.controls.some((c) => c.id === 'trade:drawPaid'));
    await tap('page:history', 'history');
    await snap('history');
    await tap('back', 'wheel');
    await tap('page:odds', 'odds');
    await snap('odds');
    await tap('back', 'wheel');
    await tap('back', 'station');
    for (const k of ['profile', 'mail', 'friends', 'loadout', 'ranks', 'records']) {
      await tap('page:' + k, k);
      await snap(k);
      await tap('guide', 'help');
      await snap(k + '-help');
      await tap('back', k);
      await tap('back', 'station');
    }
    await tap('back', 'home');
    await tap('online', 'online');
    await snap('online');
    await tap('mode:2');
    await tap('cpu', 'playing');
    await snap('countdown');
    await wait((s) => s.operations.tick > 50);
    await snap('cpu');
    await tap('pause', 'pause-match');
    await snap('freeze');
    const tick = (await read()).operations.tick;
    await page.waitForTimeout(250);
    assert.equal((await read()).operations.tick, tick);
    await tap('resume', 'playing');
    await wait((s) => s.operations.tick > tick);
    await tap('pause', 'pause-match');
    await tap('leave', 'confirm');
    await tap('confirm', 'home');
    await page.reload();
    await wait((s) => s?.operations?.gear?.['皮肤'] === 'aurora' && (s.ready || s.world?.ready));
    assert.deepEqual(errors, []);
    console.log(game, 'PASS local operations, receipt, input, reload, HUD');
  } finally {
    await browser.close();
    server.close();
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2],
    width = Number(process.argv[3] || 844),
    height = Number(process.argv[4] || 390);
  for (const game of arg === 'both' ? games : [arg]) await offline(game, { width, height });
}
