import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { mkdir, cp, writeFile, readFile } from 'node:fs/promises';
import { saveEvidence } from '../scripts/evidence.mjs';
import { chromium, expect } from '@playwright/test';
import { exerciseStandalone } from '../../../../apps/shell-web/scripts/standalone-game-checks.mjs';
import { gpuArgs } from '../scripts/browser-tools.mjs';
import { buildId, sha256 } from '../scripts/identity.mjs';
const root = path.resolve('../../..');
const shell = path.join(root, 'apps/shell-web');
const req = createRequire(path.join(shell, 'package.json'));
const { build, preview } = await import(pathToFileURL(req.resolve('vite')).href);
// Build an isolated Pages host. Never replace the shared dist or rebuild unrelated games.
const workspace = path.resolve('outputs/shell-smoke');
const id = 'skybound-odyssey';
const outDir = path.join(workspace, 'apps/shell-web/dist');
const config = {
  root: shell,
  mode: 'pages',
  publicDir: false,
  build: { outDir, emptyOutDir: false },
  logLevel: 'warn',
};
await mkdir(outDir, { recursive: true });
await build(config);
const copy = (source, dest) => cp(source, dest, { recursive: true });
await copy('dist', path.join(outDir, 'games', id));
if (process.argv.includes('--dev-fixture')) {
  // The repository's dev-mode smoke test uses wulong-city as the mobile panel fixture.
  await copy('dist', path.join(workspace, 'games/local', id, 'dist'));
  for (const src of [
    'scripts/test-game-dev-mode.mjs',
    'apps/shell-web/src/game-meta.json',
    'apps/shell-web/src/standalone-games.json',
    'games/local/wulong-city/dist',
  ]) {
    await copy(path.join(root, src), path.join(workspace, src));
  }
  const command = JSON.parse(await readFile(path.join(root, 'package.json'))).scripts[
    'test:dev-mode:browser'
  ];
  await writeFile(
    path.join(workspace, 'package.json'),
    JSON.stringify({
      private: true,
      type: 'module',
      scripts: { 'test:dev-mode:browser': command },
    }),
  );
}
const report = {
  warnings: [],
  game: id,
  runtime: await buildId(),
  build: 'Pages with target game mounted in isolated public directory',
  shellManifest: await sha256(path.join(outDir, '.vite/manifest.json')),
  checks: [],
  errors: [],
};
assert.equal(
  await sha256(path.join(outDir, 'games', id, 'flight.js')),
  await sha256('dist/flight.js'),
);
const server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0 } });
const browser = await chromium.launch({ channel: 'chromium', args: gpuArgs, headless: true });
const origin = 'http://127.0.0.1:' + server.httpServer.address().port + '/';
try {
  for (const [width, height, mobile] of [
    [1366, 768, false],
    [844, 390, true],
    [390, 844, true],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: mobile,
      hasTouch: mobile,
    });
    page.on('pageerror', (error) => report.errors.push(String(error)));
    page.on('response', (r) => {
      if (r.status() >= 400) report.errors.push(r.status() + ' ' + r.url());
    });
    page.on('console', (m) => {
      if (m.type() !== 'error') return;
      if (m.location().url === origin + 'favicon.ico' && m.text().includes('404'))
        report.warnings.push(
          'Shell root /favicon.ico 404 (automatic browser request, outside game)',
        );
      else report.errors.push(m.text().slice(0, 150));
    });
    const press = (el) => (mobile ? el.tap() : el.click());
    // Hold the title while entering the game. A delayed iframe load must
    // never cover the health and energy bars with the shell exit.
    const title = Promise.withResolvers();
    await page.route('**/skybound-odyssey/art/title.webp', async (route) => {
      await title.promise;
      await route.continue();
    });
    await page.goto(origin + '#/games/' + id, { waitUntil: 'domcontentloaded' });
    const shellPage = page.locator('.standalone-page');
    await expect(shellPage).toHaveAttribute('data-immersive', 'true');
    const surface = page.locator('iframe');
    const frame = await (await surface.elementHandle()).contentFrame();
    const back = shellPage.getByRole('button', { name: '返回目录' });
    await expect(frame.locator('#game')).toHaveAttribute('data-screen', 'home', { timeout: 25000 });
    await expect(back).toBeVisible();
    await press(frame.locator('#start-game'));
    await expect(frame.locator('#game')).toHaveAttribute('data-screen', 'play');
    await expect(shellPage).toHaveAttribute('data-screen', 'playing');
    assert.equal(await frame.evaluate(() => document.readyState), 'interactive');
    title.resolve();
    await frame.waitForLoadState('load');
    await frame.waitForFunction(() => Number(document.querySelector('#game').dataset.distance) > 35);
    await expect(shellPage).toHaveAttribute('data-screen', 'playing');
    await expect(back).toBeHidden();
    await press(frame.locator('#pause-button'));
    await expect(back).toBeHidden();
    await press(frame.locator('#pause-screen [data-go=home]'));
    await expect(back).toBeVisible();
    await page.waitForTimeout(465);
    await page.screenshot({ path: 'outputs/shell-' + width + '.png' });
    for (const section of ['routes', 'settings', 'help']) {
      await press(frame.locator('#' + section + '-button'));
      await expect(frame.locator('#game')).toHaveAttribute('data-screen', section);
      await expect(shellPage).toHaveAttribute('data-screen', 'playing');
      await expect(back).toBeHidden();
      await press(frame.locator('#' + section + '-screen .back'));
      await expect(frame.locator('#game')).toHaveAttribute('data-screen', 'home');
      await expect(back).toBeVisible();
    }
    await exerciseStandalone(frame, id, mobile);
    await expect(back).toBeVisible();
    // The embedded route must enter manual play. A return from pause must not
    // leave steering held, and a fresh run must still require a timed jump.
    const game = frame.locator('#game');
    await press(frame.locator('#start-game'));
    await expect(game).toHaveAttribute('data-screen', 'play');
    await expect(game).toHaveAttribute('data-watch', 'false');
    await expect(game).toHaveAttribute('data-screen', 'result', { timeout: 30000 });
    await expect(frame.locator('#reason')).toContainText('坠入云隙');
    await expect(frame.locator('#travelled')).toContainText('里程 94 m');
    await press(frame.locator('#retry'));
    await expect(game).toHaveAttribute('data-screen', 'play');
    await frame.waitForSelector('#game[data-urgent="true"]', { timeout: 30000 });
    if (mobile) await press(frame.locator('#jump'));
    else await page.keyboard.press('Space');
    await expect(game).toHaveAttribute('data-screen', 'result', { timeout: 30000 });
    await expect(frame.locator('#travelled')).toContainText(/里程 2\d{2} m/);
    await press(frame.locator('#result-screen [data-go=home]'));
    await expect(back).toBeVisible();
    await press(back);
    await expect(surface).toHaveCount(0);
    report.checks.push({
      viewport: [width, height],
      mobile,
      passed: [
        'routes',
        'settings',
        'help',
        'outer navigation',
        'late title load during play',
        'exerciseStandalone',
        'edge fall',
        'pause on retry',
        'idle fall',
        'jump on retry',
        'exit',
      ],
    });
    console.log('Shell controls passed', width, height);
    await page.close();
  }
  assert.deepEqual(report.errors, []);
} finally {
  await browser.close();
  await server.close();
  const dir = process.argv.includes('--evidence') ? 'docs/qa' : 'outputs';
  await saveEvidence(dir + '/shell.json', JSON.stringify(report, null, 2) + '\n');
}
