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
    const entry = process.env.CARROM_TEST_URL || 'http://127.0.0.1:49373';
    await page.goto(entry);
    const ui = carromInput(page, mobile);
    await assertCarromGameplay(page, mobile);
    await ui.tap('返回主页');
    await ui.tap('继续棋局');
    assert.ok((await ui.state()).shots >= 1);
    await ui.tap('返回主页');
    await ui.tap('自由练习');
    await expect.poll(async () => (await ui.state()).score).toContain('自由练习');
    await ui.tap('设置与规则');
    await ui.tap('声音  ·  开启');
    await ui.tap('声音  ·  关闭');
    await ui.tap('触感  ·  开启');
    await ui.tap('触感  ·  关闭');
    await ui.tap('‹');
    await ui.tap('返回主页');
    await ui.tap('继续棋局');
    assert.ok((await ui.state()).shots >= 1);
    await ui.tap('返回主页');
    await ui.tap('我的会所');
    await ui.tap('每日签到');
    await expect.poll(async () => (await ui.state()).wallet).toBe(30);
    await ui.tap('每日签到');
    await ui.tap('今日抽奖');
    await ui.tap('装扮商城');
    assert.equal((await ui.state()).screen, 'shop');
    await ui.tap('‹');
    assert.equal((await ui.state()).screen, 'club');
    await ui.tap('‹');
    const home = await ui.state();
    assert.equal(home.screen, 'home');
    assert.equal(home.targets.filter((target) => target.name === '全局大厅').length, 1);
    assert.equal(home.targets.filter((target) => target.name === '我的会所').length, 1);
    assert.ok(home.targets.every((target) => !target.name.startsWith('导航 · ')));
    await ui.tap('全局大厅');
    assert.equal((await ui.state()).screen, 'lobby');
    await ui.tap('‹');
    assert.equal((await ui.state()).screen, 'home');
    await ui.tap('选桌对战');
    await ui.tap('家庭抢子');
    await ui.tap('3 人');
    await ui.tap('同机轮流');
    await expect.poll(async () => (await ui.state()).score).toContain('玩家3');
    await ui.tap('返回主页');
    await ui.tap('选桌对战');
    await ui.tap('机关挑战');
    await ui.tap('冰封棋阵');
    await expect.poll(async () => (await ui.state()).score).toContain('/ 8 杆');
    await ui.tap('返回主页');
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
    // Mouse input lands on whole screen pixels. Use the actual baseline position
    // and pick a representable pull direction through the planned contact point.
    const placed=(await ui.state()).knobPosition;
    const from={x:b.x+b.size*placed/1000,y:b.y+b.size*0.79};
    const dx=shot.x+shot.dx-placed,dy=shot.dy;
    const origin=await ui.point(0,0), unit=await ui.point(100,0);
    const px=(unit.x-origin.x)/100;
    const normalLength=b.size*px*(12+195*Math.pow(shot.power,1/1.35))/1000;
    const yMin=Math.ceil(normalLength*Math.abs(dy)/Math.hypot(dx,dy));
    let best={x:0,y:0,error:Infinity};
    for(let y=yMin;y<=yMin+14;y++){
      const x=Math.round(y*dx/dy);
      const error=Math.abs(x/y-dx/dy);
      if(error<best.error)best={x,y,error};
    }
    await ui.stroke(from,{x:from.x+best.x/px,y:from.y+best.y/px});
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
    await ui.tap('无尽模式');
    assert.equal((await ui.state()).guideVisible, true);
    await page.evaluate(() => {
      const outcomes = ['dismissed', 'failed', 'completed'];
      globalThis.SmallGamesRewardAds = {
        available: true,
        cancel() {},
        async offer({ id }) {
          if (id !== 'carrom-guide') throw Error('Unexpected guide placement');
          return { status: outcomes.shift() };
        },
      };
    });
    await ui.tap('设置与规则');
    for (const visible of [false, false, true]) {
      await ui.tap('球路提示  ·  关闭');
      await expect.poll(async () => (await ui.state()).guideVisible).toBe(visible);
    }
    await ui.tap('球路提示  ·  开启');
    await ui.tap('球路提示  ·  关闭');
    assert.equal((await ui.state()).guideVisible, true);
    await ui.tap('操作与规则');
    await ui.tap('‹');
    await ui.tap('‹');
    const endless = await ui.state(),
      board = endless.board;
    const base = { x: board.x + board.size * 0.5, y: board.y + board.size * 0.79 };
    const track = endless.cancelZone;
    await ui.stroke(base, { x: track.x + track.w / 2, y: track.y + track.h / 2 });
    assert.equal((await ui.state()).shots, 0);
    for (let miss = 1; miss <= 2; miss++) {
      await ui.stroke(base, { x: base.x - board.size * 0.1, y: base.y });
      await expect.poll(async () => (await ui.state()).shots).toBe(miss);
      await expect.poll(async () => (await ui.state()).phase).toBe(miss === 2 ? 'over' : 'ready');
    }
    await expect.poll(async () => (await ui.state()).screen).toBe('result');
    await ui.tap('回到会所');
    await page.goto(entry + '?dev=1');
    await ui.tap('设置与规则');
    const setSlider = async (name, fraction) => {
      const track = (await ui.state()).targets.find((t) => t.name === name);
      const y = track.y + track.h / 2;
      await ui.stroke({ x: track.x + track.w / 2, y }, { x: track.x + track.w * fraction, y });
    };
    await ui.tap('击球手感');
    await setSlider('力度灵敏度', 0.75);
    await setSlider('旋转灵敏度', 0.85);
    const tuned = (await ui.state()).controls;
    assert.ok(
      tuned.power >= 161 && tuned.power <= 164 && tuned.rotation >= 176 && tuned.rotation <= 179,
    );
    await page.reload();
    await ui.tap('设置与规则');
    assert.deepEqual((await ui.state()).controls, tuned);
    await ui.tap('开发调试');
    await ui.tap('引导线长度');
    await setSlider('母球引导线', 0);
    await setSlider('子球引导线', 1);
    assert.equal((await ui.state()).controls.cue, 0);
    assert.equal((await ui.state()).controls.object, 100);
    await ui.tap('‹');
    await ui.tap('解锁全部关卡  ·  关');
    await ui.tap('模拟广告球路权益  ·  关');
    await page.evaluate(async () => {
      console.info('棋桌测试');
      await fetch('./favicon.svg?probe=1');
    });
    await ui.tap('控制台');
    await ui.tap('刷新');
    await ui.tap('‹');
    await ui.tap('接口请求');
    await ui.tap('刷新');
    await ui.tap('‹');
    await ui.tap('‹');
    await ui.tap('‹');
    await ui.tap('关卡挑战');
    await ui.tap('3   左右开弓');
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
