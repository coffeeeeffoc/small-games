import assert from 'node:assert/strict';
import { startBrowser, phone } from '../../../../platforms/creator-club/tests/phone.mjs';
import { localPreview } from '../../../../platforms/creator-club/tests/serve.mjs';
import { families } from '../rules/catalog.mjs';
import { challenge, solution } from '../rules/problems.mjs';

const id = 'courtyard-chess';
const server = await localPreview({ ids: [id] });
const browser = await startBrowser();
const p = await phone(browser, id, {
  url: server.base + id + '/',
  offline: true,
  label: 'offline',
});
const has = (s, key) => s.hits.some((h) => h.id === key);
const start = async () => {
  await p.tap('开始下棋');
  await p.screen('play');
  await p.tap('收起教学');
  await p.until((s) => s.game.input, 'turn');
};
const play = async ({ from, to }) => {
  if (from >= 0) {
    await p.point(from, 110);
    await p.until((s) => s.game.selected === from, 'select');
  }
  await p.point(to, 190);
};
const checkView = async () => {
  const s = await p.state();
  for (const h of s.hits) {
    assert(
      h.w >= 40 &&
        h.h >= 40 &&
        h.x >= -2 &&
        h.y >= -2 &&
        h.x + h.w <= s.w + 2 &&
        h.y + h.h <= s.h + 2,
      s.screen + ' ' + JSON.stringify(h),
    );
  }
};
try {
  await p.enter();
  assert.equal((await p.state()).ads, false);
  await checkView();
  await p.steps('人机对战', '跳过引导', 'wolf');
  await start();
  const initial = await p.state();
  await p.tap('规则示例');
  await p.until((s) => s.game.details, 'rule book');
  const remaining = (await p.state()).game.remaining;
  await p.steps('再演一次');
  assert.equal((await p.state()).game.remaining, remaining);
  await p.steps('回到棋局', '提示');
  assert(has(await p.state(), '提示'));
  const hint = (await p.state()).game.advice;
  assert(hint && hint.from >= 0);
  await p.page.setViewportSize({ width: 844, height: 390 });
  await p.until((s) => s.w > s.h, 'landscape');
  const retained = async () => {
    const current = (await p.state()).game;
    assert.deepEqual(current.board, initial.game.board);
    assert.equal(current.selected, hint.from);
    assert.deepEqual(current.advice, hint);
  };
  await retained();
  await p.steps('暂停', '设置', '返回', '继续游戏');
  await retained();
  await p.tap('规则示例');
  await p.page.setViewportSize({ width: 390, height: 844 });
  await p.until((s) => s.w < s.h && s.game.details, 'portrait with rule book open');
  await p.tap('回到棋局');
  await retained();
  const { from, to } = initial.game.legal[0];
  const s = await p.state(),
    node = s.game.nodes;
  const xy = (i) => [
    ((node[i].x + s.left) * 390) / s.screenW,
    ((node[i].y + s.top) * 844) / s.screenH,
  ];
  const other = initial.game.legal.find((m) => m.from !== hint.from);
  await p.page.mouse.move(...xy(other.from));
  await p.page.mouse.down();
  await p.page.mouse.move(...xy(other.to), { steps: 5 });
  await p.until((s) => s.game.selected === other.from, 'second stone follows the drag');
  await p.page.setViewportSize({ width: 844, height: 390 });
  await p.until((s) => s.w > s.h, 'interrupted drag');
  await p.page.mouse.up();
  await retained();
  await p.page.setViewportSize({ width: 390, height: 844 });
  await p.until((s) => s.w < s.h, 'restore portrait');
  await p.point(hint.from);
  assert.equal((await p.state()).game.selected, -1);
  assert.equal((await p.state()).game.advice, null);
  await p.page.mouse.move(...xy(from));
  await p.page.mouse.down();
  await p.page.mouse.move(...xy(to), { steps: 6 });
  await p.page.mouse.up();
  await p.until((s) => s.game.ply >= 2 && s.game.input, 'computer reply');
  await p.tap('悔棋');
  assert.deepEqual((await p.state()).game.board, initial.game.board);
  await play(initial.game.legal[0]);
  const after = await p.until((s) => s.game.ply >= 2 && s.game.input, 'computer reply');
  await p.steps('暂停', '返回首页');
  await p.enter();
  await p.steps('人机对战', '继续上局');
  assert.deepEqual((await p.state()).game.board, after.game.board);
  await p.steps('暂停', '返回首页', '同机轮玩');
  for (const f of families) {
    await p.tap(f.id);
    for (const [i, rule] of f.variants.entries()) {
      if (i) await p.tap('下套规则', 115);
      assert.equal((await p.state()).game.variant, rule.id);
    }
    await start();
    await checkView();
    const current = await p.state();
    if (f.id === 'hill') {
      await p.steps('暗选1', '接过手机', '暗选2', '接过手机', '暗选3');
    } else await play(current.game.legal[0]);
    await p.until((s) => s.game.ply === 1, 'first move ' + f.title);
    console.log('PLAY_OK', f.id);
    await p.steps('暂停', '返回首页', '同机轮玩');
  }
  await p.steps('返回', '残局挑战', '关卡1', '收起教学');
  await p.until((s) => s.game.input, 'puzzle');
  await play(solution(challenge(1)));
  await p.screen('result');
  await p.steps('下一关', '收起教学');
  await p.until((s) => s.game.input, 'next level');
  assert.equal((await p.state()).level, 2);
  await p.steps('暂停', '返回首页', '任务', '任务-sign');
  assert.equal((await p.state()).balance, 40);
  await p.steps(
    '返回',
    '商城',
    '商品-piece-1',
    '上盘试试',
    '下一种棋',
    '收起预览',
    '购买',
    '确认',
    '装备',
  );
  assert.equal((await p.state()).equipped['皮肤'], 'piece-1');
  await p.steps('返回', '返回', '转盘', '转动');
  await p.until((s) => has(s, '转动') && !s.text.includes('免费转一次'), 'daily draw', 18000);
  await p.steps('返回');
  for (const [width, height] of [
    [320, 512],
    [768, 1024],
    [844, 390],
    [1280, 720],
  ]) {
    await p.page.setViewportSize({ width, height });
    await p.page.waitForTimeout(480);
    await checkView();
    await p.steps('人机对战', 'wolf');
    await checkView();
    await start();
    await checkView();
    await p.steps('规则示例', '回到棋局', '暂停', '返回首页');
  }
  assert.deepEqual(p.errors, []);
  console.log('COURTYARD_BROWSER_OK');
} finally {
  await p.clean();
  await browser.close();
  await server.close();
}
