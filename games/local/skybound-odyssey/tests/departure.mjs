// Keep one real WebGL texture in flight while the title, guide and input
// are already working. Do not advance any gameplay clock during the hold.
import assert from 'node:assert/strict';
import { checkBrowser, runBrowser, screen } from '../scripts/browser-tools.mjs';
import { saveEvidence } from '../scripts/evidence.mjs';

const capture = process.argv.includes('--evidence');
await runBrowser(async (browser, url) => {
  const errors = [];
  for (const [width, height] of [
    [844, 390],
    [390, 844],
    [568, 320],
    [1024, 768],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
    });
    checkBrowser(p, errors);
    let downloads = 0;
    const gate = Promise.withResolvers();
    await p.route('**/art/vistas/snow.webp', async (r) => {
      downloads++;
      const response = await r.fetch();
      await gate.promise;
      await r.fulfill({ response });
    });
    const photo = async (id) => {
      const file = 'departure-' + id + '-' + width + 'x' + height + '.png';
      const folder = capture && width === 844 ? 'docs/qa/' : 'outputs/';
      // Holding a resource open can keep document.fonts.ready pending.
      // Capture the compositor directly while the document is still loading.
      const session = await p.context().newCDPSession(p);
      try {
        const { data } = await session.send('Page.captureScreenshot', { format: 'png' });
        await saveEvidence(folder + file, Buffer.from(data, 'base64'));
      } finally {
        await session.detach();
      }
    };
    const tap = (id) => p.locator(id).tap();
    const visible = async (id) => {
      const b = await p.locator(id).boundingBox();
      assert.ok(
        b &&
          b.x >= -0.5 &&
          b.y >= -0.5 &&
          b.x + b.width <= width + 0.5 &&
          b.y + b.height <= height + 0.5,
      );
      assert.ok(b.width >= 43.9 && b.height >= 43.9, id + ' touch area');
    };
    try {
      await p.goto(url, { waitUntil: 'domcontentloaded' });
      await screen(p, 'home');
      await tap('#help-button');
      await screen(p, 'help');
      await tap('#help-screen [data-back]');
      await tap('#settings-button');
      await screen(p, 'settings');
      await tap('#settings-screen [data-back]');
      await screen(p, 'home');
      await tap('#start-game');
      await screen(p, 'loading');
      await p.waitForSelector('#snow-progress[aria-valuenow="5"]');
      await visible('#departure-back');
      assert.equal(await p.locator('#snow-progress .lit').count(), 5);
      assert.equal(downloads, 1);
      await p.waitForTimeout(380);
      await photo('hold');
      await tap('#departure-back');
      await screen(p, 'home');
      if (width === 568) {
        gate.resolve();
        await p.waitForLoadState('load');
        await p.waitForTimeout(700);
        await screen(p, 'home');
        assert.equal(await p.locator('#take-off').isVisible(), false);
      } else {
        await tap('#start-game');
        await screen(p, 'loading');
        await p.waitForTimeout(2300);
        assert.equal(await p.locator('#take-off').isVisible(), false);
        gate.resolve();
        await p.waitForSelector('#take-off:visible');
        await visible('#take-off');
        await visible('#departure-back');
        assert.equal(await p.locator('#snow-progress .lit').count(), 6);
        await p.waitForTimeout(420);
        await photo('ready');
        if (width === 844) {
          // Waiting longer than an entire hands-off run must be harmless.
          await p.waitForTimeout(3400);
          await screen(p, 'loading');
          await tap('#take-off');
          await screen(p, 'play');
          await screen(p, 'result');
          assert.match(await p.textContent('#travelled'), /94 m/);
          assert.match(await p.textContent('#reason'), /坠入云隙/);
          await tap('#result-screen [data-go=home]');
        } else {
          await p.keyboard.press('Escape');
        }
        await screen(p, 'home');
      }
      // The same textures stay in memory. No further press is required.
      await tap('#start-game');
      await screen(p, 'play');
      assert.equal(downloads, 1);
      assert.equal(await p.locator('#take-off').isVisible(), false);
      console.log(
        'PASS early home, guide, settings, pending scene, cancel, warm start',
        width,
        height,
      );
    } finally {
      gate.resolve();
      await p.close();
    }
  }
  // Deliver an unreadable response while prefetching, then while launching.
  // The same page should keep its menu and recover on the next action.
  const p = await browser.newPage({ viewport: { width: 844, height: 390 } });
  checkBrowser(p, errors);
  let requests = 0,
    scripts = 0;
  p.on('request', (request) => {
    if (request.url().endsWith('/flight.js')) scripts++;
  });
  await p.route('**/art/vistas/snow.webp', async (route) => {
    if (++requests <= 2) await route.fulfill({ contentType: 'image/webp', body: 'truncated' });
    else await route.continue();
  });
  try {
    await p.goto(url);
    await screen(p, 'home');
    assert.equal(requests, 1);
    await p.locator('#start-game').click();
    await p.waitForFunction(() =>
      document.getElementById('notice').textContent.includes('未能载入'),
    );
    await screen(p, 'home');
    assert.equal(requests, 2);
    await p.locator('#start-game').click();
    await screen(p, 'play');
    assert.equal(requests, 3);
    assert.equal(scripts, 1);
    console.log('PASS damaged background and foreground snow, retry in place, one script request');
  } finally {
    await p.close();
  }
  assert.deepEqual(errors, []);
});
