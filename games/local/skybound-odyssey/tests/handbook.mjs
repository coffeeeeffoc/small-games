import { chromium } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { saveEvidence } from '../scripts/evidence.mjs';
import { tree } from '../scripts/identity.mjs';
const { kit, ledger } = JSON.parse(await fs.readFile('outputs/handbook.json', 'utf8'));
const root = resolve(process.argv[2] || kit);
const paths = await tree(root);
assert.equal(Object.keys(paths).length, Object.keys(ledger).length);
for (const [name, sum] of Object.entries(ledger))
  assert.equal(paths[root.replaceAll('\\', '/') + '/' + name], sum, name);
const android = '无界滑行-安卓试玩.apk' in ledger;
const tour = '观赏.mp4' in ledger;
const message = await fs.readFile(resolve(root, '试玩说明.txt'), 'utf8');
assert.equal(message.includes('安卓试玩.apk'), android);
assert.equal(message.includes('「观赏」是'), tour);
const browser = await chromium.launch({
  channel: process.env.PLAYBACK_CHANNEL || 'chrome',
  headless: true,
  args: ['--enable-gpu', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
try {
  console.log('Browser', process.env.PLAYBACK_CHANNEL || 'chrome', browser.version());
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 620],
    [844, 390],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      offline: true,
    });
    const events = [];
    page.on('pageerror', (e) => events.push(String(e)));
    page.on('requestfailed', (req) => {
      if (!req.url().endsWith('mp4')) events.push(req.url());
    });
    page.on('request', (r) => {
      if (/^https?:/.test(r.url())) events.push(r.url());
    });
    await page.goto(pathToFileURL(resolve(root, '星海手册.html')).href);
    const review = await page.evaluate(async () => {
      for (const im of document.images) im.loading = 'eager';
      await Promise.all([...document.images].map((img) => img.decode()));
      for (const target of document.querySelectorAll('a,button')) {
        const { width, height } = target.getBoundingClientRect();
        if ((width || height) && (width < 44 || height < 44))
          throw Error('Small touch target ' + target.textContent + ' ' + width + '×' + height);
        if (target.hash && !document.getElementById(target.hash.slice(1)))
          throw Error('Missing section ' + target.hash);
      }
      return {
        links: [...document.links].map((n) => n.getAttribute('href')),
        overflow: document.documentElement.scrollWidth > innerWidth,
        images: document.images.length,
      };
    });
    assert(!review.overflow);
    for (const href of review.links.filter((h) => !h.startsWith('#'))) assert(href in ledger, href);
    assert.equal(review.images, 11);
    assert.equal(review.links.includes('无界滑行-安卓试玩.apk'), android);
    assert.equal(await page.locator('[data-film="观赏"]').count(), Number(tour));
    await saveEvidence(
      'outputs/guide-' + width + '.jpg',
      await page.screenshot({ type: 'jpeg', fullPage: width === 1440, quality: 90 }),
    );
    if (width === 1440 || width === 390) {
      const video = page.locator('#jump video');
      const slow = page.locator('#lesson');
      await slow.tap();
      await page.waitForFunction(() => {
        const v = document.querySelector('#jump video');
        return !v.paused && v.playbackRate === 0.5 && v.currentTime > 1.3;
      });
      if (width === 1440) {
        await page.waitForFunction(() => document.querySelector('#jump video').paused);
        const end = await video.evaluate((v) => v.currentTime);
        assert.ok(end >= 4 && end < 4.6, 'tutorial ends after landing');
      } else await slow.tap();
      assert.equal(await slow.getAttribute('aria-pressed'), 'false');
      assert.equal(await video.evaluate((v) => v.playbackRate), 1);
      const from = await video.evaluate((v) => {
        void v.play();
        return v.currentTime;
      });
      await page.waitForFunction(
        (t) => document.querySelector('#jump video').currentTime > t + 0.25,
        from,
      );
      for (const film of tour ? ['穿越十境', '观赏'] : ['穿越十境']) {
        await page.locator('[data-film="' + film + '"]').tap();
        await page.waitForFunction(
          () => document.querySelector('dialog[open] video')?.currentTime > 0.45,
        );
        assert(await video.evaluate((v) => v.paused));
        await page.locator('dialog button').tap();
      }
      await page.locator(width === 1440 ? '.cover a' : '#jump a').tap();
      await page.waitForSelector('#game[data-screen=home]');
      await page.locator('#start-game').tap();
      await page.waitForSelector('#game[data-screen=play]');
      await page.waitForSelector('#game[data-screen=result]');
      assert.match(await page.innerText('#reason'), /坠入云隙/);
      await page.locator('#retry').tap();
      await page.waitForSelector('#game[data-screen=play]');
      // The jump window can be shorter than a selector's retry interval.
      // Aim at the real button and react on the frame that shows the cue.
      const finger = await page.locator('#jump').evaluate((button) => {
        const box = button.getBoundingClientRect();
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        if (document.elementFromPoint(x, y)?.closest('button') !== button)
          throw Error('Jump button is covered');
        return { x, y };
      });
      await page.waitForFunction(() => document.querySelector('#game').dataset.urgent === 'true');
      await page.touchscreen.tap(finger.x, finger.y);
      await page.waitForSelector('#game[data-screen=result]');
      assert.match(await page.textContent('#travelled'), /2\d{2} m/);
    }
    assert.deepEqual(events, []);
    console.log({ width, height, images: review.images, links: review.links.length });
    await page.close();
  }
} finally {
  await browser.close();
}
