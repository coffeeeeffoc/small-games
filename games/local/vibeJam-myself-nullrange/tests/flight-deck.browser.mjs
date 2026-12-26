import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { serveGame, pilotPage } from '../../../../scripts/sortie-browser.mjs';
import { trainingDrops } from '../assets/scripts/core/presentation.ts';

const id = 'vibeJam-myself-nullrange',
  server = await serveGame(id);
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
try {
  const { page, read, tap, wait, snap, point, errors } = await pilotPage(
    browser,
    id,
    server.url,
    'reports/deck',
    {
      setup: (page) =>
        page.addInitScript(() =>
          window.addEventListener('load', () => {
            window.placements = [];
            window.SmallGamesRewardAds = {
              available: true,
              offer: async ({ placement }) => {
                window.placements.push(placement);
                if (window.outcome === 'pending')
                  return new Promise((resolve) => {
                    window.finishVideo = () => resolve({ status: 'completed' });
                  });
                if (window.outcome === 'throw') throw Error('unavailable');
                return { status: window.outcome };
              },
            };
          }),
        ),
    },
  );
  const reply = (r) => page.evaluate((r) => (window.outcome = r), r);
  const finish = async () => {
    await wait((s) => !s.operations.spinning);
    const { wheelAngle, wheelStop } = await read();
    assert.ok(
      wheelStop >= 0 && Math.abs(Math.cos(wheelAngle + (wheelStop * Math.PI) / 4) - 1) < 1e-6,
    );
  };
  await tap('page:orders', 'orders');
  await tap('trade:sign');
  await wait((s) => s.operations.balance === 30);
  await tap('back', 'home');
  await tap('page:wheel', 'wheel');
  await snap('wheel');
  const pos = await point('trade:draw');
  await page.touchscreen.tap(...pos);
  await wait((s) => s.operations.spinning);
  const a = (await read()).wheelAngle;
  await page.touchscreen.tap(...pos);
  await page.waitForTimeout(180);
  assert.ok((await read()).wheelAngle > a);
  await snap('rotating');
  await finish();
  await snap('landed');
  const first = await read();
  assert.ok(first.controls.find((c) => c.id === 'trade:draw').disabled);
  assert.equal(first.operations.balance, 30 + [5, 30, 10, 100, 15, 50, 20, 0][first.wheelStop]);
  await tap('trade:drawPaid', 'confirm');
  await tap('back-cancel', 'wheel');
  assert.equal((await read()).operations.balance, first.operations.balance);
  await tap('trade:drawPaid', 'confirm');
  await tap('confirm', 'wheel');
  await finish();
  const second = await read();
  assert.equal(
    second.operations.balance,
    first.operations.balance - 30 + [5, 30, 10, 100, 15, 50, 20, 0][second.wheelStop],
  );
  for (const status of ['dismissed', 'failed', 'throw']) {
    await reply(status);
    await tap('wheel-video');
    const s = await read();
    assert.ok(
      !s.operations.spinning && s.controls.some((c) => c.id === 'wheel-video' && !c.disabled),
    );
  }
  await reply('pending');
  const video = await point('wheel-video');
  await page.touchscreen.tap(...video);
  await page.touchscreen.tap(...video);
  await page.evaluate(() => window.finishVideo());
  await wait((s) => s.operations.spinning);
  await finish();
  const winner = await read();
  assert.equal(winner.operations.balance, second.operations.balance);
  assert.equal(await page.evaluate(() => window.placements.length), 4);
  assert.ok(!winner.controls.some((c) => c.id === 'wheel-video'));
  await snap('video-result');
  await tap('page:odds', 'odds');
  await snap('odds');
  await tap('back', 'wheel');
  await tap('page:history', 'history');
  await snap('history');
  await tap('back', 'wheel');
  await page.reload();
  await wait((s) => s?.world?.ready, 40000);
  await tap('page:wheel', 'wheel');
  await tap('equip-drop');
  await tap('back', 'home');
  await tap('start', 'playing');
  await tap('pause', 'paused');
  const loaded = await read(),
    drop = trainingDrops[winner.wheelStop];
  assert.ok(loaded.practice);
  assert.equal(loaded.state.missiles, loaded.state.craft.missiles + drop.missiles);
  assert.equal(loaded.state.player.shield, loaded.state.craft.shield + drop.shield);
  await reply('completed');
  await tap('supply', 'paused');
  assert.equal((await read()).state.player.shield, loaded.state.player.shield + 40);
  await tap('home', 'home');
  await tap('page:wheel', 'wheel');
  await tap('equip-drop');
  await tap('back', 'home');
  await tap('start', 'playing');
  await tap('pause', 'paused');
  await snap('pause');
  const intact = await read();
  assert.ok(!intact.practice);
  await reply('dismissed');
  await tap('supply', 'paused');
  assert.equal((await read()).state.tick, intact.state.tick);
  await reply('pending');
  await tap('supply');
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.finishVideo());
  assert.ok(!(await read()).adTaken);
  await reply('completed');
  await tap('supply', 'paused');
  await snap('supply');
  const supplied = await read();
  assert.ok(
    supplied.adTaken && supplied.practice && !supplied.controls.some((c) => c.id === 'supply'),
  );
  assert.equal(supplied.state.missiles, intact.state.missiles + 2);
  assert.equal(supplied.state.tick, intact.state.tick);
  await tap('resume', 'playing');
  await tap('scan');
  await snap('magnet');
  assert.ok((await read()).state.scanTime > 0);
  assert.deepEqual(errors, []);
  console.log(
    'PASS rotating wheel, odds, sign, free/paid/video, duplicate taps, practice gear after reload, direct pause reward, late completion, magnetic pickup',
  );
} finally {
  await browser.close();
  server.close();
}
