import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chromium, expect } from '@playwright/test';
import {
  carromInput,
  assertCarromGameplay,
} from '../../../../apps/shell-web/scripts/game-checks/carrom-club.mjs';
import { createGame, chooseShot } from '../src/core.mjs';

const server = spawn(
  process.execPath,
  ['server.mjs', '--dist', '--port', '49373', '--host', '127.0.0.1'],
  { cwd: new URL('../', import.meta.url), stdio: ['ignore', 'pipe', 'inherit'] },
);
await Promise.race([
  once(server.stdout, 'data'),
  once(server, 'exit').then(() => {
    throw Error('Preview server unavailable');
  }),
]);
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  for (const [width, height, mobile] of [
    [390, 844, true],
    [844, 390, false],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      hasTouch: mobile,
      isMobile: mobile,
      deviceScaleFactor: 1,
    });
    const page = await ctx.newPage(),
      errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    await page.goto('http://127.0.0.1:49373');
    const ui = carromInput(page, mobile);
    await assertCarromGameplay(page, mobile);
    await ui.tap('暂停');
    await ui.tap('回到会所');
    await ui.tap('我的会所');
    await ui.tap('每日签到');
    await expect.poll(async () => (await ui.state()).wallet).toBe(30);
    await ui.tap('每日签到');
    await ui.tap('今日抽奖');
    await ui.tap('装扮商城');
    await ui.tap('‹');
    await ui.tap('‹');
    await ui.tap('选桌对战');
    await ui.tap('家庭抢子');
    await ui.tap('3 人');
    await ui.tap('同机轮流');
    await expect.poll(async () => (await ui.state()).score).toContain('棋友 3');
    await ui.tap('暂停');
    await ui.tap('回到会所');
    await ui.tap('选桌对战');
    await ui.tap('机关挑战');
    await ui.tap('冰封棋阵');
    await expect.poll(async () => (await ui.state()).score).toContain('/ 8 杆');
    await ui.tap('暂停');
    await ui.tap('回到会所');
    await ui.tap('关卡挑战');
    // Exercise the real result UI against a controlled reward port.
    if (mobile)
      await page.evaluate(() => {
        const outcomes = ['dismissed', 'failed', 'completed'];
        globalThis.SmallGamesRewardAds = {
          available: true,
          cancel() {},
          async offer({ id }) {
            if (id !== 'carrom-bonus') throw Error('Unexpected reward placement');
            return { status: outcomes.shift() };
          },
        };
      });
    await ui.tap('1   轻轻一击');
    const shot = chooseShot(createGame('first-touch')),
      s = await ui.state(),
      b = s.board;
    const canvas = page.locator('#GameCanvas'),
      rail = s.targets.find((t) => t.name.includes('底 线'));
    const p = await ui.point(rail.x + ((shot.x - 235) / 530) * rail.w, rail.y + rail.h / 2);
    if (mobile) await canvas.tap({ position: p });
    else await canvas.click({ position: p });
    const from = { x: b.x + (b.size * shot.x) / 1000, y: b.y + b.size * 0.79 },
      L = Math.hypot(shot.dx, shot.dy);
    const pull = (b.size / 1000) * (12 + 195 * Math.pow(shot.power, 1 / 1.35));
    await ui.stroke(from, { x: from.x - (pull * shot.dx) / L, y: from.y - (pull * shot.dy) / L });
    await expect.poll(async () => (await ui.state()).screen, { timeout: 15000 }).toBe('result');
    await expect.poll(async () => (await ui.state()).wallet).toBe(40);
    if (mobile) {
      for (const expected of [40, 40, 50]) {
        await ui.tap('额外 10 棋票');
        await expect.poll(async () => (await ui.state()).wallet).toBe(expected);
      }
      assert.ok(!(await ui.state()).targets.some((t) => t.name === '额外 10 棋票'));
    }
    await ui.tap('回到会所');
    await page.reload();
    await expect
      .poll(async () => (await ui.state())?.wallet, { timeout: 60000 })
      .toBe(mobile ? 50 : 40);
    assert.deepEqual(errors, []);
    console.log(
      width +
        'x' +
        height +
        ' passed: input, cancel, pause, economy, three seats, ice, solved level, save.',
    );
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
