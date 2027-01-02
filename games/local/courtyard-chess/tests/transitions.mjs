import assert from 'node:assert/strict';
import { startBrowser, phone } from '../../../../platforms/creator-club/tests/phone.mjs';
import { localPreview } from '../../../../platforms/creator-club/tests/serve.mjs';
const id = 'courtyard-chess',
  server = await localPreview({ ids: [id] }),
  browser = await startBrowser();
const p = await phone(browser, id, {
  url: server.base + id + '/',
  offline: true,
  label: 'transitions',
});
async function start(mode) {
  await p.tap(mode.split('-')[0]);
  const s = await p.state();
  if (s.hits.some((h) => h.id === '跳过引导')) await p.tap('跳过引导');
  await p.steps('玩法-' + mode, '开始下棋', '收起教学');
  await p.until((s) => s.game.variant === mode && s.game.input, mode);
}
async function play(from, to) {
  const s = await p.state();
  assert(
    s.game.legal.some((m) => m.from === from && m.to === to),
    s.game.variant + ' ' + from + '→' + to,
  );
  if (from >= 0) await p.point(from, 130);
  await p.point(to, 165);
  await p.until((t) => t.game.ply === s.game.ply + 1, 'move ' + to, 2500);
}
const back = () => p.steps('暂停', '返回首页', '同机轮玩');
async function card(type, name) {
  const s = await p.until(
    (s) => s.game.notice === type && s.hits.some((h) => h.id === '继续对局'),
    name,
  );
  assert(!s.game.input);
  await p.page.waitForTimeout(540);
  assert.equal((await p.state()).game.remaining, s.game.remaining);
  await p.capture(name);
  await p.tap('继续对局');
  await p.until((s) => s.game.input && !s.game.notice, 'resume');
}
try {
  await p.enter();
  await p.steps('同机轮玩', '跳过引导');
  await start('cat-chant');
  await p.capture('chant');
  for (const [from, to] of [
    [0, 1],
    [1, 2],
    [2, 9],
    [3, 2],
    [2, 5],
    [5, 4],
    [9, 2],
    [2, 3],
  ])
    await play(from, to);
  const cat = await p.state();
  assert.equal(cat.game.turn, 1);
  assert(cat.text.some((line) => line.includes('圈出的出口')));
  await p.capture('exits');
  await back();
  await start('mill-hot');
  for (const i of [11, 8, 13, 9, 23, 22, 21, 1, 16, 4, 2, 5, 15, 14, 3, 12, 10, 17])
    await play(-1, i);
  const before = await p.state();
  assert.equal(before.game.take, 1);
  assert.equal(before.game.notice, '');
  await p.capture('last-take');
  await play(-2, 2);
  await card('walk', 'walk');
  await p.capture('moving');
  await back();
  await start('horn-three');
  const line = [
    [9, 7],
    [0, 1],
    [7, 5],
    [1, 2],
    [5, 3],
    [2, 1],
    [10, 8],
    [1, 2],
    [3, 1],
    [2, 0],
    [8, 6],
    [0, 2],
    [6, 4],
    [2, 0],
    [4, 2],
  ];
  for (let i = 1; i <= 3; i++) {
    for (const [from, to] of line) await play(from, to);
    assert.equal((await p.state()).game.roundWins, i);
    if (i < 3) await card('round', 'horn-' + i);
  }
  await p.screen('result');
  assert.equal((await p.state()).game.winner, 0);
  await p.capture('win');
  await p.tap('返回');
  await start('well-rows');
  await p.until((s) => s.game.remaining > 0 && s.game.remaining < 4900, 'final seconds', 32000);
  await p.capture('warning');
  await p.page.waitForTimeout(510);
  await p.capture('warning-dark');
  await p.screen('result');
  assert.match((await p.state()).game.reason, /超时/);
  await p.capture('time-out');
  assert.deepEqual(p.errors, []);
  console.log('TRANSITIONS_OK');
} finally {
  await p.clean();
  await browser.close();
  await server.close();
}
