// Opens the extracted H5 artifact, including its real channel bootstrap.
// Online tests talk only to games-test. Only --rewards uses a simulated ad
// surface, with an offline test package and no changes to the bundled port.
import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { gpuArgs, checkBrowser, screen } from '../scripts/browser-tools.mjs';
import { readTestBatch } from '../scripts/test-package.mjs';
import { checkH5Rewards, installRewardSDK } from './channel-rewards.mjs';

const preview = process.argv.includes('--preview'),
  rewards = process.argv.includes('--rewards');
assert.ok(!preview || !rewards);
const { pkg, files } = await readTestBatch(
  path.resolve(process.argv[2]),
  preview ? undefined : process.argv[3],
  rewards,
);
const pageUrl = preview
  ? new URL('/games-test/play/skybound-odyssey/', pkg.apiUrl).href
  : 'http://127.0.0.1:4173/index.html';
const browser = await chromium.launch({ channel: 'chromium', headless: true, args: gpuArgs });
const errors = [],
  calls = [];
let receipts = 0;
try {
  const page = await browser.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 844, height: 390 },
  });
  checkBrowser(page, errors);
  if (rewards) await page.addInitScript(installRewardSDK, 'tap');
  // Local H5 preview origin already registered on the test runtime.
  const { origin } = new URL(pageUrl);
  if (!preview)
    await page.route('**/*', (r) => {
      const url = new URL(r.request().url());
      if (url.origin === origin) {
        const file = files.get(url.pathname.slice(1));
        return file ? r.fulfill({ path: file }) : r.fulfill({ status: 404 });
      }
      if (pkg.serviceEnabled && url.href.startsWith(pkg.apiUrl + '/')) return r.continue();
      errors.push('unexpected host ' + url.origin);
      return r.abort();
    });
  page.on('response', async (r) => {
    if (
      !pkg.serviceEnabled ||
      !r.url().startsWith(pkg.apiUrl + '/') ||
      r.request().method() === 'OPTIONS'
    )
      return;
    calls.push([r.request().method(), r.status()]);
    if (r.ok()) {
      const body = await r.json().catch(() => ({}));
      if (body.wallet) receipts++;
    }
  });
  const tap = async (id) => page.locator(id.startsWith('#') ? id : '[data-act="' + id + '"]').tap();
  const load = async () => {
    await page.goto(pageUrl);
    await screen(page, 'home');
    assert.deepEqual(
      await page.evaluate(() => [
        globalThis.SmallGamesH5Package.offline,
        globalThis.__COMPETITION_CONFIG__.competitionEnabled,
        globalThis.SmallGamesPublishingConfig.adsEnabled,
      ]),
      [!pkg.serviceEnabled, pkg.serviceEnabled, rewards],
    );
  };
  await load();
  if (pkg.serviceEnabled) {
    await tap('#race');
    await tap('rooms');
    await page.waitForSelector('[data-page="rooms"]');
    await tap('back');
    await tap('back');
    await screen(page, 'home');
    assert.ok(receipts > 0);
  }
  await tap('#start-game');
  await screen(page, 'play');
  await screen(page, 'result');
  assert.match(await page.innerText('#reason'), /坠入云隙/);
  assert.ok(await page.locator('#supplies').isHidden());
  await tap('#retry');
  await screen(page, 'play');
  await page.waitForSelector('#game[data-urgent="true"]');
  await tap('#jump');
  await screen(page, 'result');
  assert.match(await page.textContent('#travelled'), /2\d{2} m/);
  await page.waitForSelector('#retry:enabled');
  assert.match(await page.textContent('#gains'), /金币/);
  if (rewards) await checkH5Rewards(page, tap);
  if (pkg.serviceEnabled) {
    const saved = receipts;
    await load();
    assert.ok(receipts > saved, 'online wallet was not restored');
  } else assert.equal(calls.length, 0);
  assert.deepEqual(errors, []);
  console.log({
    sha256: pkg.sha256,
    files: files.size,
    online: pkg.serviceEnabled,
    apiCalls: calls.length,
    wallets: receipts,
  });
} catch (e) {
  console.error({ errors, calls });
  throw e;
} finally {
  await browser.close();
}
