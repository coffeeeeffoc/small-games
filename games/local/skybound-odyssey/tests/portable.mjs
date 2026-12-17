import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { saveEvidence } from '../scripts/evidence.mjs';
import { chromium } from '@playwright/test';
import {
  gpuArgs,
  installClock,
  frame,
  screen,
  click,
  checkBrowser,
} from '../scripts/browser-tools.mjs';
import { buildId, sha256 } from '../scripts/identity.mjs';
import { JOURNEY, ROUTES } from '../src/content.mjs';

const file = 'outputs/无界滑行.html';
const url = pathToFileURL(resolve(file)).href;
const browser = await chromium.launch({ channel: 'chromium', args: gpuArgs, headless: true });
const report = {
  runtime: await buildId(),
  file: await sha256(file),
  browser: browser.version(),
  requests: [],
  errors: [],
  scenes: [],
};
try {
  const page = await browser.newPage({
    offline: true,
    isMobile: true,
    hasTouch: true,
    viewport: { width: 844, height: 390 },
  });
  checkBrowser(page, report.errors);
  const blobs = new Set();
  page.on('request', (r) => {
    if (r.url().startsWith('blob:')) blobs.add(r.url());
    else if (r.url() !== url && !r.url().startsWith('data:'))
      report.requests.push(r.url().slice(0, 140));
  });
  await installClock(page);
  await page.goto(url);
  await screen(page, 'home');
  const art = await page.evaluate(async () => {
    const images = Object.values(window.skyboundImages);
    const cover = window.skyboundImages['./art/cover.webp'];
    const declared = document.documentElement.style;
    const hero = getComputedStyle(document.querySelector('#home-screen')).backgroundImage;
    const style = images.map((url, i) => declared.getPropertyValue('--image-' + i));
    const decoded = await Promise.all(
      images.map(async (src) => {
        const image = new Image();
        image.src = src;
        await image.decode();
        return image.naturalWidth > 0 && image.naturalHeight > 0;
      }),
    );
    return {
      images,
      cover: hero.includes(cover),
      decoded: decoded.every(Boolean),
      compact: style.every((s, i) => s.includes(images[i]) && s.length < 150),
    };
  });
  assert.ok(art.images.length > 0 && art.images.every((s) => s.startsWith('blob:')));
  assert.ok(art.compact && art.cover && art.decoded);
  report.localImages = art.images.length;
  await click(page, '#routes-button');
  await screen(page, 'routes');
  const tickets = await page.locator('.ticket').evaluateAll(
    (els, covers) =>
      els.map((el) => {
        const expected = window.skyboundImages[covers[el.dataset.route]];
        return !!expected && getComputedStyle(el).getPropertyValue('--view').includes(expected);
      }),
    Object.fromEntries(ROUTES.slice(1).map((r) => [r.id, './art/vistas/' + r.cover + '.webp'])),
  );
  assert.deepEqual(tickets, [true, true, true, true]);
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'outputs/offline-menu.jpg', quality: 95 });
  await click(page, '#routes-screen .back');
  await screen(page, 'home');
  await click(page, '#port');
  await screen(page, 'lodge');
  for (const id of ['heroes', 'hare', 'back', 'runes', 'back', 'back']) {
    const selector = '[data-act="' + id + '"]';
    await page.waitForSelector(selector);
    await click(page, selector);
    await page.waitForTimeout(120);
  }
  await screen(page, 'home');
  report.offlineJournal = ['hub', 'heroes', 'hare', 'runes'];
  await page.evaluate(() => window.sessionDriver.arm());
  await click(page, '#watch');
  await screen(page, 'play');
  for (let i = 0; i < 1500; i++) {
    const [state, d] = await frame(page, 0.09);
    const scene = JOURNEY[Math.floor(d / 336)];
    if (scene && !report.scenes.includes(scene)) report.scenes.push(scene);
    if (i === 141) await page.screenshot({ path: 'outputs/offline-ride.jpg', quality: 95 });
    if (state === 'result') {
      report.finish = { d, text: await page.textContent('#ending') };
      break;
    }
  }
  assert.deepEqual(report.finish, { d: 3360, text: '飞越星海' });
  assert.deepEqual(report.scenes, JOURNEY);
  for (const local of blobs) assert.ok(art.images.includes(local), 'Unregistered blob URL');
  assert.deepEqual(report.requests, []);
  assert.deepEqual(report.errors, []);
  console.log('Offline tour passed', report.finish, report.file);
  const out = process.argv.includes('--evidence') ? 'docs/qa' : 'outputs';
  await saveEvidence(out + '/portable.json', JSON.stringify(report, null, 2) + '\n');
} finally {
  await browser.close();
}
