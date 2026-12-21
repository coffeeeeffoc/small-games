import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { LEVELS } from '../src/levels.mjs';

import { RANKED_RULE_VERSION } from '../src/core.mjs';

const gameId = 'cage-rescue';
import { newWallet } from '../wallet.mjs';
const root = fileURLToPath(new URL('../', import.meta.url));
const evidence = new URL('../test-results/flight/', import.meta.url);
const port = 4473;
const origin = `http://127.0.0.1:${port}`;
execFileSync(process.execPath, ['build.mjs'], { cwd: root, stdio: 'inherit' });
const server = spawn(process.execPath, ['server.mjs', '--dist', '--port', String(port)], {
  cwd: root,
  env: { ...process.env, PORT: String(port), HOST: '127.0.0.1' },
  stdio: ['ignore', 'pipe', 'pipe'],
});
await new Promise((resolve, reject) => {
  server.stdout.once('data', resolve);
  server.once('error', reject);
});
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined,
  args: ['--no-sandbox'],
});
const report = {
  gameId,
  browser: await browser.version(),
  checks: [],
  screenshots: [],
  limitations: [
    'Desktop Chromium with emulated touch; no physical phone. API routes below are UI contract fixtures, not backend verification.',
  ],
};
const errors = [];
async function createContext() {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  // CI builds for the public gateway. Keep every fixture, including failed
  // handshakes, on the loopback API without changing the deployment artifact.
  await context.addInitScript((apiUrl) => {
    globalThis.__COMPETITION_CONFIG__ = { apiUrl };
  }, origin + '/api/competition/v1');
  await context.route(
    (url) => url.origin !== origin,
    (route) => {
      errors.push('Unexpected external request in local fixture');
      return route.abort('blockedbyclient');
    },
  );
  return context;
}
async function open(context) {
  const page = await context.newPage();
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(origin + '/?dev=0', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#endless')).toBeVisible();
  return page;
}
async function shot(page, name) {
  await page.screenshot({ path: fileURLToPath(new URL(name + '.png', evidence)) });
  report.screenshots.push(name + '.png');
}
const snap = (p) => p.evaluate(() => globalThis.__cageRescue.snapshot());
const playerId = 'fixture-reader';
const requests = [];
function fixture(route) {
  const r = route.request(),
    url = new URL(r.url()),
    path = url.pathname;
  requests.push({ path, method: r.method(), authorization: r.headers().authorization });
  if (path.endsWith('/sessions/guest')) {
    assert.deepEqual(r.postDataJSON(), { game: gameId });
    return route.fulfill({
      json: {
        userId: playerId,
        playerId,
        game: gameId,
        identityKind: 'guest',
        sessionId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
        token: 'a'.repeat(64),
        refreshToken: 'b'.repeat(64),
        expiresAt: Date.now() + 900000,
        refreshExpiresAt: Date.now() + 180 * 86400000,
      },
    });
  }
  if (path.endsWith('/games/' + gameId))
    return route.fulfill({
      json: {
        game: gameId,
        versions: { ranked: RANKED_RULE_VERSION, multiplayer: 'sky-rescue-1' },
        capabilities: { multiplayer: true, wallet: true },
      },
    });
  if (path.endsWith('/club'))
    return route.fulfill({
      json: {
        me: { id: playerId, name: '测试玩家', publicId: '12345678' },
        online: [],
        friends: [],
        incoming: [],
        outgoing: [],
        announcements: [],
        inbox: [],
        publicMessages: [],
        onlineCount: 1,
      },
    });
  if (path.endsWith('/wallet'))
    return route.fulfill({ json: { wallet: newWallet(), serverNow: Date.now() } });
  const row = {
    id: 'visitor',
    publicId: '12345677',
    rank: 1,
    name:
      url.searchParams.get('board') === 'progress' ? '<img src=x onerror=alert(1)>' : '蓝翼队员',
    score: 42,
    value: { progress: 30, 'win-rate': 40 }[url.searchParams.get('board')] ?? 12345,
    played: 5,
    wins: 2,
  };
  const me = { ...row, rank: 2, id: playerId, publicId: '12345678', name: '测试玩家' };
  if (path.includes('/leaderboards/')) return route.fulfill({ json: { top: [row], me } });
  if (path.endsWith('/rankings')) {
    const others = Array.from({ length: 13 }, (_, i) => ({
      ...row,
      id: 'pilot-' + i,
      rank: i + 3,
      publicId: String(23000500 + i),
      name: '飞行员' + (i + 3),
    }));
    return route.fulfill({ json: { entries: [row, me, ...others], me } });
  }
  return route.fulfill({ json: {} });
}
async function legacy(count) {
  const guest = await createContext();
  await guest.addInitScript(
    (ids) => {
      globalThis.__COMPETITION_CONFIG__ = { enabled: false };
      localStorage.setItem(
        'cage-rescue:host:progress',
        JSON.stringify({
          version: 'preview',
          value: {
            version: 1,
            sound: false,
            theme: 'mint',
            endlessBest: 9,
            completed: Object.fromEntries(
              ids.map((id) => [id, { rescued: 4, seconds: 37, lives: 2 }]),
            ),
          },
        }),
      );
    },
    LEVELS.slice(0, count).map((l) => l.id),
  );
  return [guest, await open(guest)];
}
try {
  await mkdir(evidence, { recursive: true });
  const context = await createContext();
  await context.route('**/api/competition/v1/**', fixture);
  const page = await open(context);
  await expect.poll(async () => (await snap(page)).online).toBe(true);
  await shot(page, 'actual-home');
  const tap = (id) => page.locator('#' + id).tap();
  await tap('levels');
  assert.equal((await snap(page)).unlocked, 1);
  const seen = new Set();
  for (let chapter = 0; chapter < 5; chapter++) {
    if (chapter) await tap('chapter-next');
    const s = await snap(page);
    assert.equal(s.view.chapter, chapter);
    for (const b of s.buttons.filter((b) => /^level-\d+$/.test(b.id))) {
      assert.equal(b.label.includes('未解锁'), b.id !== 'level-1');
      seen.add(b.id);
    }
  }
  assert.equal(seen.size, 30);
  await tap('level-30');
  await expect(page.locator('#level-start')).toBeDisabled();
  await shot(page, 'actual-levels');
  await tap('back');
  await tap('leaderboard');
  const rank = page.locator('#my-rank');
  await expect(rank).toHaveAttribute('aria-label', /2 +30 关/);
  await expect(page.locator('#status')).not.toContainText('后解锁');
  await expect(page.locator('#rank-1')).toHaveAttribute('aria-label', /<img/);
  await expect(page.locator('#targets img')).toHaveCount(0);
  for (const [tab, expected] of [
    [5, /42 人/],
    [1, /12345 分/],
    [2, /12.345 秒/],
    [3, /12345 分/],
    [4, /2\/5/],
  ]) {
    await tap('tab-' + tab);
    await expect(rank).toHaveAttribute('aria-label', expected);
  }
  assert.equal(requests.filter((r) => r.path.endsWith('/sessions/guest')).length, 1);
  assert(
    requests
      .filter((r) => !r.path.endsWith('/sessions/guest'))
      .every((r) => r.authorization === 'Bearer ' + 'a'.repeat(64)),
  );
  await shot(page, 'actual-leaderboard');
  await tap('rank-3');
  await expect(page.locator('body')).toHaveAttribute('data-screen', 'person');
  await tap('back');
  await tap('next');
  assert.equal((await snap(page)).view.page, 1);
  await tap('back');
  await tap('leaderboard');
  await expect(page.locator('#rank-3')).toBeVisible();
  assert.equal((await snap(page)).view.page, 1, 'return to the same ranking neighbourhood');
  await tap('my-rank');
  assert.equal((await snap(page)).view.page, 0);
  assert.equal((await snap(page)).view.tab, 4);
  await tap('tab-1');
  await tap('next');
  await tap('level-next');
  await expect(rank).toHaveAttribute('aria-label', /12345 分/);
  assert.equal((await snap(page)).view.page, 0, 'switching level resets pagination');
  for (const viewport of [
    { width: 320, height: 568 },
    { width: 844, height: 390 },
  ]) {
    await page.setViewportSize(viewport);
    await expect.poll(async () => (await snap(page)).size.width).toBe(viewport.width);
    for (const id of ['back', 'refresh', 'tab-0', 'my-rank']) {
      const b = await page.locator('#' + id).boundingBox();
      assert(
        b &&
          b.height > 43 * (await snap(page)).size.scale &&
          b.x >= 0 &&
          b.x + b.width <= viewport.width + 1,
        id,
      );
    }
    await shot(page, 'rank-' + viewport.width);
  }
  report.checks.push(
    '30 routes, 29 locked, six boards with safe names and authenticated reads for a single guest.',
  );
  await context.close();
  const [old, p] = await legacy(6);
  const s = await snap(p);
  assert.equal(s.unlocked, 7);
  assert.equal(s.settings.sound, false);
  assert.equal(s.theme, 'mint');
  assert.equal(s.progress.endlessBest, 9);
  for (const id of ['endless', 'launch', 'pause', 'resume', 'pause', 'home'])
    await p.locator('#' + id).tap();
  await p.reload();
  await expect(p.locator('#levels')).toBeVisible();
  assert.equal((await snap(p)).unlocked, 7);
  await old.close();
  const [advanced, q] = await legacy(24);
  for (const id of ['levels', 'level-25', 'level-start']) await q.locator('#' + id).tap();
  assert.equal((await snap(q)).game.levelIndex, 24);
  await shot(q, 'actual-mechanics');
  await advanced.close();
  report.checks.push(
    'Old four-person clears, sound, themes and endless best migrate, survive reload, and unlock later chapters.',
  );

  // Delayed optional module must not indefinitely freeze local play or start a cancelled run.
  const delayed = await createContext();
  let sessions = 0;
  await delayed.route('**/game-services.js', async (route) => {
    const response = await route.fetch();
    await new Promise((resolve) => setTimeout(resolve, 2300));
    await route.fulfill({ response }).catch(() => {});
  });
  await delayed.route('**/api/competition/v1/**', (route) => {
    if (route.request().method() === 'POST') sessions++;
    return route.abort('internetdisconnected');
  });
  const latePage = await open(delayed);
  await latePage.locator('#endless').tap();
  await latePage.locator('#pause').tap();
  await latePage.locator('#home').tap();
  await latePage.waitForTimeout(2500);
  await expect(latePage.locator('#endless')).toBeVisible();
  assert.equal(sessions, 0, 'a late module must not start a run cancelled at home');
  await latePage.locator('#endless').tap();
  {
    await expect(latePage.locator('#launch')).toBeEnabled({ timeout: 2500 });
    await latePage.locator('#launch').tap();
  }
  report.checks.push(
    'late optional module cannot restart a cancelled run; local retry remains playable',
  );
  await delayed.close();
  const blocked = await createContext();
  let releaseModule;
  const moduleGate = new Promise((resolve) => {
    releaseModule = resolve;
  });
  await blocked.route('**/game-services.js', async (route) => {
    await moduleGate;
    await route.abort('internetdisconnected').catch(() => {});
  });
  const blockedPage = await open(blocked);
  await blockedPage.locator('#endless').tap();
  {
    await expect(blockedPage.locator('#launch')).toBeEnabled({ timeout: 2500 });
    await blockedPage.locator('#launch').tap();
    await expect(blockedPage.locator('#launch')).toBeHidden();
  }
  releaseModule();
  await blocked.close();
  report.checks.push(
    '320px and landscape leaderboard controls remain touch sized; a module that never loads cannot freeze local input beyond startup timeout',
  );
  // A public gateway still serving the previous solo game must not receive v3 runs or orders.
  const previous = await createContext();
  let upgraded = true;
  const unexpected = [];
  let probes = 0;
  let holdMetadata;
  await previous.route('**/api/competition/v1/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (path.endsWith('/games/' + gameId)) {
      probes++;
      if (holdMetadata) await holdMetadata;
      if (!upgraded)
        return route.fulfill({
          json: {
            game: gameId,
            versions: { ranked: 'rescue-ranked-v2', multiplayer: null },
            capabilities: { identity: true, leaderboards: true, multiplayer: false },
          },
        });
    } else if (!path.endsWith('/sessions/guest')) {
      if (!upgraded || request.method() !== 'GET') unexpected.push(path);
      if (path.endsWith('/wallet'))
        return route.fulfill({
          json: { wallet: { ...newWallet(), balance: 87 }, serverNow: Date.now() },
        });
    }
    return fixture(route);
  });
  const switching = await open(previous);
  const balance = () => snap(switching).then((state) => state.balance);
  await expect.poll(balance).toBe(87);
  upgraded = false;
  await switching.reload();
  await expect(switching.locator('#bag')).toBeVisible();
  assert.equal(await balance(), 0, 'cached account balance is never spendable in local mode');
  const hit = (id) => switching.locator('#' + id).tap();
  await hit('tasks');
  await hit('sign');
  await expect.poll(balance).toBe(30);
  await hit('back');
  await hit('start');
  await hit('launch');
  await hit('pause');
  await hit('home');
  await switching.reload();
  await expect(switching.locator('#bag')).toBeVisible();
  assert.equal(await balance(), 30);
  upgraded = true;
  await switching.reload();
  await expect(switching.locator('#friends')).toBeVisible();
  await expect.poll(balance).toBe(87);
  upgraded = false;
  await switching.reload();
  await expect(switching.locator('#bag')).toBeVisible();
  assert.equal(await balance(), 30);
  let releaseMetadata;
  holdMetadata = new Promise((resolve) => {
    releaseMetadata = resolve;
  });
  await switching.reload({ waitUntil: 'domcontentloaded' });
  await expect(switching.locator('#start')).toBeVisible({ timeout: 4400 });
  await hit('start');
  await hit('launch');
  await hit('pause');
  await hit('home');
  releaseMetadata();
  await expect(switching.locator('#bag')).toBeVisible();
  assert.equal(await balance(), 30);
  assert.equal(probes, 6);
  assert.deepEqual(unexpected, []);
  await previous.close();
  report.checks.push(
    'v2 solo gateway uses a separate persistent wallet; v3 restores online play and the account wallet without uploading local rewards',
  );
  // Production artifact handshake: only compatible runs may submit input.
  for (const variant of ['same', 'old', 'new', 'missing', 'legacy-strict', 'rejected']) {
    const versionContext = await createContext();
    const writes = [];
    await versionContext.route('**/api/competition/v1/**', (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname;
      if (request.method() === 'POST') writes.push({ path, body: request.postDataJSON() });
      if (!path.includes('/runs')) return fixture(route);
      if (path.endsWith('/runs')) {
        assert.equal(request.postDataJSON().version, RANKED_RULE_VERSION);
        if (variant === 'legacy-strict' || variant === 'rejected')
          return route.fulfill({
            status: variant === 'legacy-strict' ? 422 : 409,
            json: { error: variant === 'legacy-strict' ? 'INVALID_INPUT' : 'RULE_VERSION_CHANGED' },
          });
        return route.fulfill({
          json: {
            id: 'version-run',
            seed: 73,
            seq: 0,
            ...(variant === 'missing'
              ? {}
              : {
                  version:
                    variant === 'same' ? RANKED_RULE_VERSION : `${RANKED_RULE_VERSION}-${variant}`,
                }),
          },
        });
      }
      return route.fulfill({ json: path.endsWith('/finish') ? { accepted: true } : {} });
    });
    const versionPage = await open(versionContext);
    await versionPage.locator('#endless').tap();
    await expect
      .poll(async () => (await snap(versionPage)).competitionStatus)
      .toBe(variant === 'same' ? '成绩验证中' : '请更新游戏后再冲榜');
    if (variant !== 'same') await expect(versionPage.locator('#status')).toContainText('更新');
    if (variant === 'new') await shot(versionPage, 'version-change');
    await versionPage.locator('#launch').tap();
    await expect(versionPage.locator('#launch')).toBeHidden();
    if (variant === 'same') {
      await expect
        .poll(() => writes.some(({ path }) => path.endsWith('/actions')), { timeout: 8000 })
        .toBe(true);
    }
    await versionPage.locator('#pause').tap();
    await versionPage.locator('#resume').tap();
    await versionPage.locator('#pause').tap();
    await versionPage.locator('#home').tap();
    await expect(versionPage.locator('#endless')).toBeVisible();
    if (variant !== 'same')
      assert.ok(!writes.some(({ path }) => /\/(actions|finish)$/.test(path)), variant);
    await versionContext.close();
  }
  report.checks.push(
    'artifact rule handshake: same version records; older/newer/missing responses and pre-handshake/updated server rejections show update prompt, allow local touch play, pause/resume/home and never upload',
  );
  assert.deepEqual(errors, []);
  report.passed = true;
} finally {
  await writeFile(
    new URL('expansion-browser-report.json', evidence),
    JSON.stringify({ ...report, errors }, null, 2) + '\n',
  );
  await browser.close();
  server.kill('SIGTERM');
}
console.log(`PASS ${gameId}: ${report.checks.length} expansion browser groups`);
