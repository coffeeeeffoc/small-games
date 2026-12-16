import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { HEROES } from '../src/progression.mjs';
import {
  runBrowser,
  checkBrowser,
  screen,
  click,
  installClock,
  frame,
} from '../scripts/browser-tools.mjs';
const dir = 'outputs/qa-trials';
await mkdir(dir, { recursive: true });
const read = (page) => page.evaluate(() => window.SmallGamesDev.inspect().game);
await runBrowser(async (b, url) => {
  const page = await b.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 844, height: 390 },
  });
  const errors = [];
  checkBrowser(page, errors);
  await installClock(page);
  try {
    await page.goto(url + '?dev=1');
    await screen(page, 'home');
    let start;
    const press = async (id) => {
      const selector = id.startsWith('#') ? id : '[data-act="' + id + '"]';
      await page.waitForSelector(selector);
      await click(page, selector);
    };
    const snap = async (name) => {
      if (process.env.CAPTURE) {
        await page.waitForTimeout(410);
        await page.screenshot({ path: dir + '/' + name + '.png' });
      }
    };
    await press('#port');
    await screen(page, 'lodge');
    await press('heroes');
    start = (await read(page)).progress;
    await page.evaluate(() => window.sessionDriver.arm());
    for (const h of HEROES) {
      await press(h.id);
      await press('trial');
      await screen(page, 'play');
      assert.equal(await page.textContent('#skill small'), h.skill);
      await press('#skill');
      await frame(page, 0.1);
      assert.equal((await read(page)).skills, 1);
      await snap('cast-' + h.id);
      await frame(page, 0.1);
      await press('#pause-button');
      await screen(page, 'pause');
      await press('#pause-retry');
      await screen(page, 'play');
      assert.equal(await page.textContent('#skill small'), h.skill);
      for (let f = 0; f < 38; f++) await frame(page, 0.1);
      await screen(page, 'result');
      await snap('result-' + h.id);
      await press('#result-screen [data-go=home]');
      await screen(page, 'lodge');
      assert.equal((await read(page)).page, 'heroes');
      const after = (await read(page)).progress;
      for (const k of ['wallet', 'runs', 'completed', 'records', 'bestDistance', 'bestScore'])
        assert.deepEqual(after[k], start[k], k);
    }
  } finally {
    await page.close();
    assert.deepEqual(errors, []);
  }
  console.log(
    'All four playable trials, skills, retry, return to gallery, journal & ranking isolation passed',
  );
});
