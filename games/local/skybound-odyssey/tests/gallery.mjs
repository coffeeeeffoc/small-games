// Capture from the release-facing UI. No developer panel, wallet injection or
// URL unlock is used. Only the gameplay clock is stepped for reproducible flight.
import { mkdir } from 'node:fs/promises';
import { saveEvidence } from '../scripts/evidence.mjs';
import assert from 'node:assert/strict';
import {
  runBrowser,
  checkBrowser,
  snapshot,
  screen,
  click,
  installClock,
  frame,
} from '../scripts/browser-tools.mjs';
import { buildId, sha256 } from '../scripts/identity.mjs';

const dest = process.argv.includes('--evidence') ? 'docs/qa/gallery' : 'outputs/gallery';
const report = { runtime: await buildId(), viewport: [844, 390], files: {}, errors: [] };
await mkdir(dest, { recursive: true });
await runBrowser(async (browser, url) => {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 1,
  });
  checkBrowser(page, report.errors);
  await installClock(page);
  await page.goto(url + '?dev=0');
  await screen(page, 'home');
  assert.equal(await page.locator('small-games-devtools').count(), 0);
  const shot = async (name) => {
    await page.waitForTimeout(390);
    const path = dest + '/' + name + '.jpg';
    await snapshot(page, path, { type: 'jpeg', quality: 94 });
    report.files[name] = await sha256(path);
  };
  async function press(...ids) {
    for (const id of ids) {
      const selector = id.startsWith('#') ? id : '[data-act="' + id + '"]';
      await page.waitForSelector(selector);
      await click(page, selector);
      await page.waitForTimeout(280);
    }
  }
  await press('#port');
  await screen(page, 'lodge');
  await shot('hub');
  await press('heroes', 'cat');
  await shot('heroes');
  await press('attributes', 'compare');
  await shot('compare');
  await press('back', 'back');
  for (const key of [
    'gear',
    'runes',
    'talents',
    'tasks',
    'wheel',
    'shop',
    'inventory',
    'records',
  ]) {
    await press(key);
    await page.waitForSelector('#lodge-screen[data-page="' + key + '"]');
    await shot(key);
    await press('back');
  }
  await press('back', '#race');
  await shot('race');
  await press('rival');
  await shot('rival');
  await press('back', 'back', '#settings-button', '#tune');
  await shot('tune');
  await press('back', '#settings-screen .back');
  await screen(page, 'home');
  await page.evaluate(() => window.sessionDriver.arm());
  await press('#start-game');
  await screen(page, 'play');
  let distance = 0;
  async function flyTo(metres) {
    for (let i = 0; i < 200 && distance < metres; i++) {
      const [state, d] = await frame(page, 1 / 30);
      assert.equal(state, 'play');
      distance = d;
    }
    assert(distance >= metres);
  }
  await flyTo(76);
  await shot('cue');
  await click(page, '#jump');
  await flyTo(90);
  await shot('jump');
  await flyTo(108);
  await click(page, '#skill');
  await flyTo(121);
  await shot('skill');
  assert.deepEqual(report.errors, []);
  await page.close();
});
assert.equal(await buildId(), report.runtime);
await saveEvidence(dest + '/report.json', JSON.stringify(report, null, 2) + '\n');
console.log('Gallery pages', Object.keys(report.files).length);
