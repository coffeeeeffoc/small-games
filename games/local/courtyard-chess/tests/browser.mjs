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
  const fresh = await phone(browser, id, {
    url: server.base + id + '/',
    offline: true,
    label: 'first-wolf',
    viewport: { width: 320, height: 568 },
  });
  try {
    await fresh.enter();
    await fresh.tap('人机对战');
    const intro = await fresh.state();
    for (const name of ['跳过引导', '自己选棋', '试下狼羊棋']) {
      const hit = intro.hits.find((h) => h.id === name);
      assert(hit && hit.w >= 44 && hit.h >= 44 && hit.x >= 0 && hit.x + hit.w <= intro.w);
    }
    await fresh.tap('试下狼羊棋');
    await fresh.screen('play');
    const wolf = (await fresh.state()).game;
    assert.equal(wolf.variant, 'wolf-plain');
    assert.equal(wolf.side, 0);
    assert.equal(wolf.kind, 'practice');
    assert(wolf.saved && wolf.tutorial > 0);
    await fresh.steps('收起教学', '暂停', '返回首页', '人机对战');
    const setup = await fresh.state();
    assert(has(setup, '继续上局') && !has(setup, '试下狼羊棋'));
    assert.deepEqual(fresh.errors, []);
  } finally {
    await fresh.clean();
  }
  await p.steps('人机对战', '跳过引导');
  const pick = await p.state();
  assert(pick.text.includes('想玩哪种棋？'));
  await p.tap('帮我挑一个');
  await p.screen('variant');
  const suggested = await p.state();
  assert.notEqual(suggested.game.variant.split('-')[0], pick.game.variant.split('-')[0]);
  assert(has(suggested, '开始下棋'));
  await p.steps('返回', 'wolf', '换角色', '我选羊群');
  assert((await p.state()).text.includes('我选羊群'));
  await p.steps('换角色', '我选狼群', '换难度', '电脑难度-高手');
  assert.equal((await p.state()).game.skill, 2);
  await p.steps('换难度', '电脑难度-标准', '玩法-wolf-chain', '玩法说明');
  await checkView();
  const preview = await p.state();
  assert(preview.text.includes('狼羊棋 · 三狼连跳'));
  assert(!has(preview, '开始下棋'));
  await p.steps('再演一次', '收起说明');
  await p.screen('variant');
  assert.equal((await p.state()).game.variant, 'wolf-chain');
  await p.tap('玩法-wolf-plain');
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
  // A wolf lands on the empty spot behind a sheep. Tapping the sheep
  // should explain the miss without losing the selected stone or paid hint.
  await p.point(initial.game.board.indexOf(2), 140);
  const missed = await p.until(
    (s) => s.text.includes('走不到这里，试试亮起的位置'),
    'wrong target',
  );
  assert.equal(missed.game.selected, hint.from);
  assert.deepEqual(missed.game.advice, hint);
  assert.deepEqual(missed.game.board, initial.game.board);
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
  const thinking = await p.until(
    (s) => s.game.ply === 1 && s.text.includes('等电脑走完这一步'),
    'watch computer',
  );
  assert(!thinking.game.input);
  assert(!thinking.text.some((t) => t.includes('点亮起的位置')));
  const reply = await p.until((s) => s.game.ply >= 2 && s.game.input, 'computer reply');
  assert(!reply.text.includes('等电脑走完这一步'));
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
    await checkView();
    const options = (await p.state()).hits.filter((h) => h.id.startsWith('玩法-')).map((h) => h.id);
    assert.deepEqual(
      options,
      f.variants.map((r) => '玩法-' + r.id),
    );
    for (const [i, rule] of f.variants.entries()) {
      if (i) await p.tap('玩法-' + rule.id, 150);
      assert.equal((await p.state()).game.variant, rule.id);
      await p.tap('玩法说明', 130);
      const demo = await p.state();
      assert(demo.text.includes(rule.title + ' · ' + rule.label));
      assert(has(demo, '再演一次'));
      await p.tap('收起说明', 130);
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
  await p.steps('返回', '商城');
  for (const category of ['主题', '棋盘', '音效', '皮肤']) {
    await p.tap('分类-' + category, 160);
    const store = await p.state();
    assert.equal(store.tab, category);
    assert(store.hits.some((h) => h.id.startsWith('商品-')));
    await checkView();
    if (category === '棋盘') {
      await p.tap('商品-board-0');
      assert.match((await p.state()).text.join(''), /摆法.*走法.*不变/);
      await p.tap('返回');
      assert.equal((await p.state()).tab, category);
    }
    if (category === '皮肤') {
      await p.tap('下一页');
      await p.tap('商品-cast-0');
      assert.match((await p.state()).text.join(''), /狼羊棋.*小猫钓鱼/);
      await p.tap('返回');
      assert(has(await p.state(), '商品-cast-0'));
      await p.tap('上一页');
    }
  }
  await p.steps('商品-piece-1', '上盘试试', '下一种棋', '收起预览', '购买', '确认', '装备');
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
