// Real touch sequences against an isolated copy of the compiled Creator H5 game.
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { phone, startBrowser } from '../../../../platforms/creator-club/tests/phone.mjs';
import { localPreview } from '../../../../platforms/creator-club/tests/serve.mjs';

const id = 'cops-robbers';
const browser = await startBrowser();
const server = await localPreview({ ids: [id] });
const p = await phone(browser, id, { url: server.base + id + '/', offline: true, label: 'motion' });
const cdp = await p.context.newCDPSession(p.page);
async function touch(type, x, y) {
  const s = await p.state();
  const viewport = p.page.viewportSize();
  const touchPoints =
    x == null
      ? []
      : [
          {
            id: 1,
            x: ((x + s.left) * viewport.width) / s.screenW,
            y: ((y + s.top) * viewport.height) / s.screenH,
          },
        ];
  await cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  await wait(55);
}
const settled = (turn) => p.until((s) => s.game.turn === turn && !s.game.moving, 'settled ' + turn);
async function ending(side, label) {
  const s = await p.until((s) => s.screen === 'celebrate' && s.game.reaction > 0.09, label);
  assert.equal(s.game.winner, side);
  assert.deepEqual(s.hits, []);
  await p.capture(label);
  const popup = await p.screen('result');
  assert.equal(popup.game.winner, side);
  await wait(610);
  await p.capture(label + '-popup');
}
try {
  await p.enter();
  await p.tap('开始');
  const first = await p.screen('play');
  assert(first.game.teaching);
  await p.capture('intro');
  const points = first.game.points,
    a = points[2],
    b = points[1];
  await touch('touchStart', a.x, a.y);
  await touch('touchMove', points[0].x, points[0].y);
  await touch('touchEnd');
  assert.deepEqual((await settled(0)).game.cops, first.game.cops);
  for (const cancel of [true, false]) {
    await touch('touchStart', a.x, a.y - 36);
    await touch('touchMove', (a.x + b.x) / 2, (a.y + b.y) / 2);
    assert.equal((await p.state()).game.dragging, -1);
    if (cancel) await p.capture('drag');
    await touch('touchMove', b.x - 13, b.y + 10);
    assert.equal((await p.state()).game.dragging, 1);
    if (cancel) await p.capture('drop');
    await touch(cancel ? 'touchCancel' : 'touchEnd');
    if (cancel) {
      const s = await p.state();
      assert.equal(s.game.dragging, undefined);
      assert.equal(s.game.turn, 0);
    }
  }
  const next = await settled(1);
  assert.equal(next.game.cops[0], 1);
  assert(!next.game.teaching);
  await p.tap('撤销');
  // Only officer 3 can reach junction 4. No preliminary selection tap.
  await p.tap('地图-4', 35);
  await p.tap('暂停');
  const paused = await p.screen('pause');
  assert.equal(paused.game.moving, 'cops');
  await wait(650);
  assert.equal((await p.state()).game.moving, 'cops');
  await p.tap('继续游戏');
  const direct = await settled(1);
  assert.deepEqual(direct.game.cops, [2, 8, 4]);
  assert.equal(direct.game.selected, 2);
  await p.tap('撤销');
  await p.tap('地图-1', 20);
  await p.until((s) => s.game.moving === 'cops', 'officer movement');
  await p.capture('officer');
  await p.until((s) => s.game.moving === 'robbers', 'thief movement');
  await p.capture('runner');
  await settled(1);
  await p.steps('暂停', '继续游戏', '撤销');
  await p.tap('留守');
  await settled(1);
  await p.tap('留守', 10);
  await p.until((s) => s.game.moving === 'robbers', 'escape to exit');
  await ending('runner', 'escape');
  await p.tap('退回上一步');
  assert.equal((await p.screen('play')).game.turn, 1);
  await p.steps('暂停', '返回首页');
  await p.steps('关卡挑战', '接力', '关卡1', '地图-1');
  const relay = await settled(1);
  assert.notEqual(relay.game.selected, 0);
  await touch('touchStart', b.x, b.y);
  await touch('touchMove', a.x, a.y);
  await touch('touchEnd');
  assert.deepEqual((await p.state()).game.cops, relay.game.cops);
  assert.equal((await p.state()).game.turn, 1);
  await p.steps('暂停', '返回首页');
  await p.enter();
  await p.steps('关卡挑战', '试炼', '关卡1');
  assert(!(await p.screen('play')).game.teaching);
  await p.steps('地图-1', '地图-4', '地图-3');
  await ending('pursuer', 'win');
  assert.equal((await p.state()).balance, 10);
  await p.steps('重玩', '留守', '留守');
  await ending('runner', 'timeout');
  await p.steps('返回首页', '本地对战', '同机对战');
  const duel = await p.screen('play');
  assert.equal(duel.game.side, 'pursuer');
  await p.tap('地图-9');
  const { game } = await settled(1);
  assert.equal(game.side, 'runner');
  const start = game.points[0],
    end = game.points[4];
  await touch('touchStart', start.x, start.y - 28);
  await touch('touchMove', end.x, end.y);
  await touch('touchEnd');
  assert.deepEqual((await settled(2)).game.robbers, [4]);
  await p.steps('地图-5', '留守', '地图-4');
  await ending('pursuer', 'contact');
  await p.steps('返回首页', '设置', 'reduced', '返回', '关卡挑战', '试炼', '关卡1');
  await p.steps('地图-1', '地图-4');
  await p.tap('地图-3', 90);
  assert.equal((await p.state()).screen, 'result');
  assert.equal((await p.state()).balance, 10);
  assert.deepEqual(p.errors, []);
  console.log('PATROL_MOTION_OK');
} catch (error) {
  const s = await p.state();
  console.error(
    s?.screen,
    s?.game,
    s?.hits.map((h) => h.id),
    p.errors,
  );
  await p.capture('error');
  throw error;
} finally {
  await p.clean();
  await browser.close();
  await server.close();
}
