// Validate the files a reviewer can open directly, without a running game or web server.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 800 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('requestfailed', (r) => errors.push(r.url()));
  await page.goto(new URL('../docs/design/atlas.html', import.meta.url).href);
  const nav = page.locator('nav button');
  const count = await nav.count();
  assert.equal(count, 36);
  const destinations = await page.evaluate(async () => {
    const nav = [...document.querySelectorAll('nav button')];
    const links = [];
    for (const control of nav) {
      control.click();
      const frame = document.querySelector('section');
      const image = frame.querySelector('img');
      await image.decode();
      const anchor = frame.getBoundingClientRect();
      const bounds = image.getBoundingClientRect();
      if (
        !image.naturalWidth ||
        !document.querySelector('p').innerText ||
        control.getAttribute('aria-current') !== 'true' ||
        anchor.height < 1 ||
        bounds.top > anchor.top + 1 ||
        bounds.left > anchor.left + 1 ||
        bounds.bottom < anchor.bottom - 1 ||
        bounds.right < anchor.right - 1
      )
        throw Error('Missing page or invalid crop ' + control.innerText);
      const buttons = [...document.querySelectorAll('aside button,section button')];
      if (!buttons.length) throw Error('No navigation ' + control.innerText);
      for (const button of buttons) {
        control.click();
        button.click();
        const current = document.querySelector('nav button[aria-current="true"]');
        if (!current) throw Error('Invalid destination ' + button.outerHTML);
        links.push(current.innerText);
      }
    }
    return links.length;
  });
  await page.keyboard.press('Escape');
  assert.equal(await nav.first().getAttribute('aria-current'), 'true');
  await page.goto(new URL('../docs/qa/comparison.html', import.meta.url).href);
  let images = 0;
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 844 });
    images = await page.evaluate(async () => {
      for (const el of document.images) {
        await el.decode();
        if (!el.alt || !el.naturalWidth || el.width < 1 || el.closest('a')?.href !== el.src)
          throw Error('Unusable image ' + el.src);
      }
      const portraits = document.querySelectorAll('#wechat img, #duel img');
      for (const image of portraits) {
        if (image.naturalWidth >= image.naturalHeight) continue;
        const rect = image.getBoundingClientRect(),
          parent = image.parentElement.getBoundingClientRect();
        if (
          rect.width < rect.height ||
          Math.abs(rect.width - parent.width) > 1 ||
          Math.abs(rect.height - parent.height) > 1
        )
          throw Error('Clipped landscape preview ' + image.src);
      }
      for (const link of document.querySelectorAll('a[href^="#"]')) {
        if (!document.getElementById(link.hash.slice(1)))
          throw Error('Missing section ' + link.hash);
      }
      if (document.documentElement.scrollWidth > innerWidth + 1) throw Error('Page overflow');
      return document.images.length;
    });
  }
  assert.ok(images >= 53);
  assert.deepEqual(errors, []);
  console.log({ pages: count, destinations, images, widths: [1440, 390] });
} finally {
  await browser.close();
}
