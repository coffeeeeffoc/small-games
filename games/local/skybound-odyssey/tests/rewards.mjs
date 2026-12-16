// Exercise the production UI against the reward port, without an ad network.
import assert from 'node:assert/strict';
import {
  runBrowser,
  checkBrowser,
  installClock,
  click,
  screen,
  frame,
} from '../scripts/browser-tools.mjs';

const errors = [];
await runBrowser(async (browser, url) => {
  for (const [width, height] of [
    [568, 320],
    [390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      isMobile: true,
      hasTouch: true,
    });
    try {
      checkBrowser(page, errors);
      await installClock(page);
      await page.addInitScript(() => {
        globalThis.offers = [];
        globalThis.SmallGamesRewardAds = {
          available: true,
          offer(request) {
            globalThis.offers.push(request);
            return { status: globalThis.offers.length === 1 ? 'dismissed' : 'completed' };
          },
        };
      });
      await page.goto(url);
      await screen(page, 'home');
      await page.evaluate(() => window.sessionDriver.arm());
      const tap = async (id) => click(page, '#' + id);
      await tap('start-game');
      await screen(page, 'play');
      for (let i = 0; i < 98; i++) {
        if (i === 26) await tap('jump');
        const [state] = await frame(page, 0.1);
        if (state === 'result') break;
      }
      await screen(page, 'result');
      const count = () => page.evaluate(() => globalThis.offers.length);
      const visible = (id) => page.locator('#' + id).isVisible();
      const bounds = await page.locator('#result-actions button:visible').evaluateAll((buttons) =>
        buttons.every((b) => {
          const { x, y, width: w, height: h } = b.getBoundingClientRect();
          return (
            w >= 43.9 &&
            h >= 43.9 &&
            x >= 0 &&
            y >= 0 &&
            x + w <= innerWidth + 0.1 &&
            y + h <= innerHeight + 0.1
          );
        }),
      );
      assert.equal(bounds, true);
      assert.ok(await visible('supplies'));
      const shot = async (key) => {
        if (process.env.CAPTURE)
          await page.screenshot({ path: 'outputs/' + key + '-' + width + '.png' });
      };
      await shot('supplies');
      await tap('supplies');
      assert.match(await page.textContent('#gains'), /20 金币.*青泉.*3 次/);
      await shot('offer');
      await tap('bonus-cancel');
      assert.equal(await count(), 0);
      await tap('supplies');
      await tap('bonus-watch');
      assert.equal(await count(), 1);
      assert.ok(await visible('supplies'));
      await tap('supplies');
      await tap('bonus-watch');
      await page.locator('#retry:enabled').waitFor();
      assert.equal(await count(), 2);
      assert.equal(await visible('supplies'), false);
      assert.match(await page.textContent('#notice'), /补给到账/);
      console.log('Reward consent, cap, dismissed and completed states passed', width, height);
    } finally {
      await page.close();
    }
  }
});
assert.deepEqual(errors, []);
