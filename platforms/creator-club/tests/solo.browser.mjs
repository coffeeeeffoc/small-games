// Exercise the new Creator scenes through real touch hit areas. No game-state
// mutation or rank/credit requests are injected by this test.
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { clubGames } from '../stage.mjs';
import { phone, startBrowser, profile } from './phone.mjs';
import { localPreview } from './serve.mjs';

const has = (key) => (s) => s.hits.some((hit) => hit.id === key);
const said = (text) => (s) => s.text.some((line) => line.includes(text));

async function win(p, i, offline) {
  await p.tap('关卡挑战');
  if (i !== 2) await p.tap('试炼');
  await p.capture('levels');
  await p.tap('关卡1');
  await p.screen('play');
  await p.capture('challenge');
  if (i === 0) await p.steps('地图-1', '地图-4', '地图-3');
  if (i === 1) {
    await p.tap('出发');
    await p.point(1);
    await p.tap('选人-1');
    await p.point(1);
    await p.capture('pursuit');
  }
  if (i === 2) await p.steps('棋位-14', '棋位-41');
  await p.screen('result');
  await p.until(
    (s) => s.balance === 10 && said(offline ? '首次通关' : '成绩已验证')(s),
    'first clear',
  );
  await delay(870);
  await p.capture('result');
  await p.tap('返回首页');
  await p.screen('home');
}
async function collect(p, i) {
  await p.tap('每日任务');
  await p.screen('tasks');
  await p.tap('任务-sign');
  await p.until((s) => s.balance === 40, 'sign-in balance');
  if (!has('任务-first')(await p.state())) await p.tap('下一页');
  await p.tap('任务-first');
  await p.until((s) => s.balance === 60, 'first task');
  await delay(2600);
  await p.capture('tasks');
  await p.tap('幸运转盘');
  await p.capture('wheel');
  await p.tap('转动');
  await p.until((s) => s.text.some((t) => t.startsWith('获得')), 'wheel prize', 9000);
  await p.capture('prize');
  await p.steps('奖池明细', '转盘记录');
  await p.until(said('免费'), 'draw history');
  await p.capture('draw-history');
  await p.steps('返回', '返回');
  await p.screen('home');
  await delay(1800);
  await p.tap('商城');
  await p.capture('store');
  await p.tap('商品-dusk');
  await p.capture('theme');
  await p.tap('预览场景');
  await p.capture('night');
  await p.tap('收起预览');
  const before = await p.state();
  if (has('购买')(before)) {
    await p.steps('购买', '确认');
    await p.until((s) => s.balance === before.balance - 45, 'cosmetic debit');
  }
  await p.tap('装备');
  await p.until((s) => s.equipped['主题'] === 'dusk', 'equipped');
  await delay(2700);
  await p.capture('equipped');
  await p.steps('返回', '返回');
  await p.screen('home');
  await p.enter();
  const home = await p.state();
  assert.equal(home.equipped['主题'], 'dusk');
  await p.capture('evening');
  await p.tap('背包');
  await p.capture('bag');
  await p.steps('商品-dusk', '卸下');
  await p.until((s) => !s.equipped['主题'], 'unequipped');
  await p.steps('返回', '返回');
  await p.screen('home');
}
async function boards(p) {
  await p.tap('排行');
  for (const [i, text] of ['闯关进度', '关卡高分', '关卡速通', '对战积分', '对战胜率'].entries()) {
    if (i !== 0) await p.tap('下一榜');
    const s = await p.until((s) => said(text)(s) && !said('正在读取')(s), text);
    assert(!said('读取失败')(s));
    if (i < 3) assert(said('我的排名')(s), text);
    if (i === 0) await p.capture('ranking');
  }
  await p.tap('返回');
}
async function tools(p, i) {
  await p.tap('设置');
  await p.capture('settings');
  await p.steps('开发工具', '开启试用');
  await p.capture('developer');
  const state = await p.state();
  assert.equal(state.trial, true);
  await p.steps('装扮试穿', '商品-dusk', '试穿');
  assert.equal((await p.state()).equipped['主题'], 'dusk');
  await p.steps('返回', '返回', '查看关卡');
  if (i === 1) await p.tap('挑战');
  await p.tap(i === 2 ? '关卡4' : '关卡7');
  await p.screen('play');
  await p.steps('暂停', '返回首页');
  await p.screen('home');
  await p.steps('设置', '开发工具', '退出试用', '返回首页');
  const normal = await p.state();
  assert.equal(normal.trial, false);
  assert.equal(normal.balance, state.balance);
  assert(!normal.equipped['主题']);
}
async function practice(p, i, offline) {
  const menu = offline ? ['本地对战'] : ['对局大厅', '人机对战'];
  await p.steps(...menu);
  await p.screen('setup');
  await p.capture('modes');
  await p.tap('人机对战');
  await p.screen('play');
  if (i === 1) await p.tap('出发');
  if (i === 2) {
    await p.tap('棋位-40');
    await p.until((s) => s.game.ply === 2, 'computer response');
  }
  await p.capture('bot');
  await p.tap('暂停');
  await p.capture('pause');
  await p.steps('返回首页', ...menu);
  if (i === 2) await p.tap('十五路');
  await p.tap(['同机对战', '同屏对战', '同机双人'][i]);
  if (has('确认')(await p.state())) await p.tap('确认');
  await p.screen('play');
  if (i === 1) await p.tap('出发');
  if (i === 2) {
    await p.tap('棋位-112');
    if ((await p.state()).game.ply === 0) await p.tap('棋位-112');
    await p.until((s) => s.game.ply === 1, '15x15 touch to confirm');
  }
  await p.capture('local');
  await p.steps('暂停', '返回首页');
}
async function run(browser, id, server) {
  const offline = !!server;
  const i = clubGames.indexOf(id),
    label = offline ? 'offline' : 'solo';
  const url = offline ? new URL(id + '/', server.base).href : undefined;
  const p = await phone(browser, id, { label, offline, url });
  try {
    await p.enter();
    await p.capture('home');
    const s = await p.state();
    assert.equal(s.dev, !offline);
    assert.equal(s.ads, false);
    assert.equal(s.online, !offline);
    await win(p, i, offline);
    if (!offline) await boards(p);
    await collect(p, i);
    await p.steps('个人资料');
    await delay(2460);
    await p.capture('profile');
    await p.tap('返回');
    if (!offline) await tools(p, i);
    await practice(p, i, offline);
    const other = profile(i === 1 ? clubGames[0] : clubGames[1]);
    await p.page.setViewportSize(other);
    await p.until((s) => s.w > s.h === other.width > other.height, 'rotated interface');
    await delay(420);
    await p.capture('rotated');
    if (offline) {
      for (const label of ['对局大厅', '消息大厅', '好友', '排行', '信箱'])
        assert(!has(label)(await p.state()));
      await p.tap('本地对战');
      await p.screen('setup');
    } else {
      await p.tap('对局大厅');
      await p.screen('rooms');
      await p.capture('rooms');
      await p.tap('创建房间');
      await p.capture('create');
      await p.tap('公开房');
      await p.screen('room');
      await p.capture('waiting');
      await p.steps('退出房间', '确认');
      await p.screen('rooms');
    }
    assert.deepEqual(p.errors, []);
    assert(!p.actions.some((a) => a.status >= 400));
    if (offline) assert.equal(p.actions.length, 0);
    console.log('CLUB_SOLO_OK', id, label, p.actions.length);
  } catch (error) {
    await p.capture('error').catch(() => {});
    console.error('CLUB_SOLO_FAILED', id, label, p.errors, (await p.state())?.text?.slice(-15));
    throw error;
  } finally {
    await p.clean();
  }
}
const args = process.argv.slice(2);
const selected = args.filter((arg) => arg !== '--offline');
const ids = selected.length ? selected : clubGames;
const browser = await startBrowser();
const server = args.includes('--offline') ? await localPreview({ ids }) : null;
try {
  for (const id of ids) await run(browser, id, server);
} finally {
  await browser.close();
  await server?.close();
}
