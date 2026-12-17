import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const localApi = process.env.TOWER_BRAKE_API_URL;
assert.ok(localApi?.startsWith('https://') && localApi.endsWith('/games-test/api/competition/v1'));
const preview = process.argv.includes('--preview');
const publicEntry = new URL('/games-test/play/tower-brake/', localApi).href;
const port = 4173,
  cwd = fileURLToPath(new URL('..', import.meta.url));
const entry = new URL(preview ? publicEntry : 'http://127.0.0.1:' + port);
const server = preview
  ? null
  : spawn(process.execPath, ['scripts/serve.mjs', '--port', String(port)], {
      cwd,
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'inherit'],
    });
if (server)
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('exit', reject);
  });
const browser = await chromium.launch();
const snap = (p) => p.evaluate(() => globalThis.__tower.snapshot());
async function click(p, id) {
  const btn = p.locator('[data-control="' + id + '"]');
  await btn.evaluate(
    (b) => {
      if (b.disabled) throw Error('Disabled');
      b.click();
    },
    null,
    { timeout: 8000 },
  );
}
async function wait(p, screen) {
  await p.waitForFunction((s) => globalThis.__tower?.snapshot().screen === s, screen, {
    timeout: 16000,
  });
}
async function ready(p, id) {
  await p.waitForFunction(
    (id) => globalThis.__tower?.snapshot().controls.some((c) => c.id === id && !c.disabled),
    id,
    { timeout: 30000 },
  );
  await click(p, id);
}
const pages = [],
  bad = [];
try {
  for (let i = 0; i < 2; i++) {
    const p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    p.on('response', async (res) => {
      if (res.url().includes('/rooms/') && res.request().method() === 'POST') {
        const data = await res.json().catch(() => ({}));
        if (!data.seq || data.seq < 4)
          console.log(
            i,
            new URL(res.url()).pathname,
            data.status,
            data.you,
            data.players?.map((p) => p.ready),
          );
      }
    });
    p.on('pageerror', (e) => bad.push(e.message));
    p.on('response', async (r) => {
      if (r.status() >= 400)
        console.log(
          r.status(),
          new URL(r.url()).pathname,
          (await r.json().catch(() => ({}))).error,
        );
    });
    await p.addInitScript(({ apiUrl, preview }) => {
      if (!preview) globalThis.__COMPETITION_CONFIG__ = { apiUrl };
      Object.defineProperty(navigator, 'share', {
        value: async (data) => {
          globalThis.requestedInvite = data.url;
        },
      });
    }, { apiUrl: localApi, preview });
    await p.goto(entry.href);
    if (preview)
      assert.equal(await p.evaluate(() => globalThis.__COMPETITION_CONFIG__?.apiUrl), localApi);
    await ready(p, 'race');
    pages.push(p);
  }
  const [a, b] = pages;
  await ready(a, 'race-create');
  await a.waitForFunction(() => globalThis.__tower.snapshot().race.code);
  const code = (await snap(a)).race.code;
  await ready(b, 'race-list');
  await b.waitForFunction(
    (id) => globalThis.__tower.snapshot().controls.some((c) => c.id === id),
    'race-join-' + code,
  );
  await ready(a, 'invite');
  const link = new URL(await a.evaluate(() => globalThis.requestedInvite));
  assert.equal(link.origin, entry.origin);
  assert.equal(link.pathname, entry.pathname);
  assert.deepEqual([...link.searchParams], [['towerRoom', code]]);
  await b.goto(link.href);
  await wait(b, 'home');
  assert.equal((await snap(b)).race, null, 'an invite never auto-joins a room');
  await ready(b, 'race');
  await b.waitForFunction(
    (id) =>
      globalThis.__tower
        .snapshot()
        .controls.some((c) => c.id === id && c.label.startsWith('应邀加入')),
    'race-join-' + code,
  );
  await ready(b, 'race-join-' + code);
  await ready(a, 'race-ready');
  await ready(b, 'race-ready');
  for (const p of pages) await wait(p, 'playing');
  console.log('Both ready');
  await a.waitForFunction(() => globalThis.__tower.snapshot().race.seq >= 3, null, {
    timeout: 13000,
  });
  await a.screenshot({ path: 'reports/online-race.png' });
  const seq = (await snap(a)).race.seq;
  const ys = new Set();
  for (let i = 0; i < 12; i++) {
    ys.add((await snap(a)).race.peer);
    await a.waitForTimeout(38);
  }
  assert.ok(ys.size > 3, 'local prediction between samples');
  console.log('peer positions', ys.size, 'acknowledgments', (await snap(a)).race.seq - seq);
  for (const p of pages) {
    const client = await p.context().newCDPSession(p);
    for (const [type, x] of [
      ['touchStart', 80],
      ['touchMove', 252],
      ['touchEnd', 252],
    ]) {
      await client.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x, y: 360 }],
      });
    }
    assert.equal((await snap(p)).landing?.type, 'danger');
  }
  for (const p of pages) {
    await wait(p, 'raceResult');
    assert.equal((await snap(p)).race.result, '平分秋色');
    await click(p, 'home');
    await ready(p, 'race');
    await ready(p, 'race-match');
  }
  for (const p of pages) await wait(p, 'playing');
  assert.equal((await snap(a)).race.code, (await snap(b)).race.code);
  await click(a, 'home');
  await wait(b, 'raceResult');
  assert.equal((await snap(b)).race.result, '房间已关闭');
  assert.deepEqual(bad, []);
  console.log('Public room, invitation, ready, sync, tie, match, leave passed');
} finally {
  for (const p of pages) {
    const s = await snap(p);
    console.log(
      s.screen,
      s.race,
      s.labels
        .filter((l) => ['lobby-info', 'waiting', 'wind', 'race-result'].includes(l.id))
        .map((l) => l.text),
    );
    if (s.race) await click(p, 'home').catch(() => {});
  }
  await browser.close();
  server?.kill();
}
