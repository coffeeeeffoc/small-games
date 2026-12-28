import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { serveGame, pilotPage } from '../../../../scripts/sortie-browser.mjs';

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
            const fakeHost = {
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
            // A channel build may initialize the real bridge after window.load.
            // Keep this fixture stable. The packaged ZIP exercises the host bridge separately.
            Object.defineProperty(window, 'SmallGamesRewardAds', {
              configurable: true,
              get: () => fakeHost,
              set: () => {},
            });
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
  const home = await read();
  for (const [id, label] of [['page:wheel', '转盘'], ['page:friends', '在线玩家']])
    assert.equal(home.controls.find((c) => c.id === id)?.label, label);
  await snap('home');
  await tap('page:orders', 'orders');
  await snap('orders');
  await tap('trade:sign');
  await wait((s) => s.operations.balance === 30);
  await snap('signed');
  assert.ok((await read()).controls.find((c) => c.id === 'trade:sign').disabled);
  await tap('back', 'home');
  await tap('page:wheel', 'wheel');
  await snap('wheel');
  const trial = await point('wheel-preview');
  await page.touchscreen.tap(...trial);
  await wait((s) => s.wheelPreview && s.wheelAngle > 0.2);
  const preview = await read();
  assert.equal(preview.operations.spinning, false);
  assert.equal(preview.wheelStop, -1);
  assert.equal(preview.operations.balance, 30);
  await snap('preview');
  await wait((s) => !s.wheelPreview && s.wheelAngle === 0);
  assert.equal((await read()).operations.balance, 30);
  assert.equal(await page.evaluate(() => window.placements.length), 0);
  // A real draw can take over immediately without waiting for the preview.
  await page.touchscreen.tap(...trial);
  await wait((s) => s.wheelPreview);
  const pos = await point('trade:draw');
  await page.touchscreen.tap(...pos);
  await wait((s) => s.operations.spinning);
  const a = (await read()).wheelAngle;
  await page.touchscreen.tap(...pos);
  await page.waitForTimeout(180);
  assert.ok((await read()).wheelAngle > a);
  await snap('rotating');
  await page.waitForTimeout(750);
  const turning = await read();
  assert.ok(turning.operations.spinning);
  assert.ok(turning.wheelAngle > Math.PI * 2);
  assert.ok(turning.controls.find((c) => c.id === 'trade:drawPaid').disabled);
  await finish();
  await snap('landed');
  const first = await read();
  assert.equal(first.wheelPreview, false);
  assert.ok(first.controls.find((c) => c.id === 'trade:draw').disabled);
  assert.equal(first.operations.balance, 30 + [5, 30, 10, 100, 15, 50, 20, 0][first.wheelStop]);
  await tap('wheel-preview');
  await wait((s) => s.wheelPreview && s.wheelAngle > first.wheelAngle);
  await wait((s) => !s.wheelPreview && s.wheelAngle === first.wheelAngle);
  assert.equal((await read()).operations.balance, first.operations.balance);
  assert.equal((await read()).wheelStop, first.wheelStop);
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
  await page.waitForFunction(() => typeof window.finishVideo === 'function', null, {
    timeout: 5000,
  });
  await page.touchscreen.tap(...video);
  await page.evaluate(() => window.finishVideo());
  await wait((s) => s.operations.spinning);
  await finish();
  const winner = await read();
  assert.equal(
    winner.operations.balance,
    second.operations.balance + [5, 30, 10, 100, 15, 50, 20, 0][winner.wheelStop],
  );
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
  assert.ok(!(await read()).controls.some((c) => c.id === 'wheel-video'));
  assert.equal((await read()).operations.balance, winner.operations.balance);
  await tap('wheel-preview');
  await tap('back', 'home');
  assert.equal((await read()).wheelPreview, false);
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
  assert.equal(supplied.state.player.shield, intact.state.player.shield + 40);
  assert.equal(supplied.state.missiles, intact.state.missiles + 2);
  assert.equal(supplied.state.tick, intact.state.tick);
  await tap('resume', 'playing');
  await tap('scan');
  await snap('magnet');
  assert.ok((await read()).state.scanTime > 0);
  assert.deepEqual(errors, []);
  console.log(
    'PASS wheel preview before and after a draw, spin takeover, odds, sign, free/paid/video, duplicate taps, shared video grant after reload, direct pause reward, late completion, magnetic pickup',
  );
} finally {
  await browser.close();
  server.close();
}
