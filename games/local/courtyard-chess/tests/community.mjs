// Two real Creator clients. Management and Runtime use separate roles in a
// fresh, labelled PostgreSQL container. No client-side wallet edits or fake timers.
import assert from 'node:assert/strict';
import { setTimeout as wait } from 'node:timers/promises';
import { startBrowser, phone } from '../../../../platforms/creator-club/tests/phone.mjs';
import { localPreview } from '../../../../platforms/creator-club/tests/serve.mjs';
import { fixture } from '../../../../platforms/creator-club/tests/fixture.mjs';
import { challenge, solution } from '../rules/problems.mjs';

const id = 'courtyard-chess';
const fx = await fixture();
let browser, server;
const parties = [];
const active = (s) => s.roomState === 'playing' && s.game.tutorial === 0;
const has = (s, name) => s.hits.some((h) => h.id === name);
const play = async (p, m) => {
  if (m.from >= 0) {
    await p.point(m.from);
    await p.until((s) => s.game.selected === m.from, 'selection');
  }
  await p.point(m.to);
};
try {
  await fx.manage(id, 5, 500);
  server = await localPreview({ ids: [id], backend: fx.backend });
  browser = await startBrowser();
  for (const key of ['a', 'b']) {
    const p = await phone(browser, id, {
      url: server.base + id + '/',
      apiUrl: server.apiUrl,
      label: 'duel-' + key,
      viewport: key === 'a' ? { width: 360, height: 640 } : { width: 390, height: 844 },
    });
    parties.push(p);
    await p.enter();
  }
  const [a, b] = parties;
  assert(a.id && b.id && a.id !== b.id);
  await a.steps('信箱', '跳过引导', '信件-opening', '领取补偿');
  await a.until((s) => s.balance === 500 && !has(s, '领取补偿'), 'claim only once');
  await a.steps('返回', '返回', '任务', '任务-sign');
  await a.until((s) => s.balance === 530, '签到');
  await a.steps('返回', '商城', '商品-piece-1', '购买', '确认', '装备');
  await a.until((s) => s.balance === 520 && s.equipped['皮肤'] === 'piece-1', 'equip');
  await a.steps('返回', '返回', '残局挑战', '关卡1', '收起教学');
  await a.until((s) => s.game.input, '残局开局');
  await play(a, solution(challenge(1)));
  await a.until(
    (s) => s.screen === 'result' && s.text.some((t) => t.includes('成绩已验证')),
    'published ranking',
  );
  await a.steps('返回', '返回', '排行');
  await a.until((s) => s.hits.some((h) => h.id === '榜单名片-' + a.id), 'progress board');
  for (const [board, hint] of [
    ['level-score', '得分越高越靠前'],
    ['level-time', '用时越短越靠前'],
    ['points', '胜一局得 3 分'],
    ['win-rate', '按获胜比例排名'],
    ['progress', '通关越多越靠前'],
  ]) {
    await a.tap('榜单-' + board);
    await a.until((s) => s.text.some((line) => line.includes(hint)), 'ranking switch ' + board);
  }
  await a.steps('返回', '好友');
  await a.until((s) => has(s, '名片-' + b.id), 'online player');
  await a.steps('名片-' + b.id, '加好友');
  await b.steps('好友', '跳过引导');
  await b.until((s) => s.hits.some((h) => h.id.startsWith('申请 1')), 'friend request');
  await b.steps('申请', '同意-' + a.id, '好友');
  await b.until((s) => has(s, '名片-' + a.id), 'friend accepted');
  await b.tap('返回');
  await a.steps('约战', 'well', '开始下棋');
  await a.until((s) => s.roomState === 'waiting', 'invitation');
  await a.capture('invite');
  await b.steps('信箱', '私信与邀请');
  await b.until((s) => s.hits.some((h) => h.id.startsWith('信件-')), 'message received');
  await b.steps('信件-', '加入房间', '准备');
  await b.capture('ready');
  await a.tap('准备');
  for (const p of parties) {
    const s = await p.until(active, 'friend game');
    assert.equal(s.game.variant, 'well-rows');
  }
  const first = (await a.state()).game.input ? a : b,
    second = first === a ? b : a;
  const code = (await first.state()).room;
  await second.until((s) => s.text.includes('等对方走完这一步'), 'observe other player');
  assert(!(await second.state()).game.input);
  // Disconnect the same player on both sides of a move. The clock must stay
  // visible on both viewports even when the offline notice occupies the HUD.
  const dropAndResume = async (ply) => {
    await first.context.setOffline(true);
    const [away, here] = await Promise.all([
      first.until((s) => s.text.some((t) => t.includes('我方掉线')), 'self disconnected'),
      second.until((s) => s.text.some((t) => t.includes('对方掉线')), 'opponent disconnected'),
    ]);
    for (const snapshot of [away, here]) {
      assert.equal(snapshot.game.ply, ply);
      const seconds = Math.ceil(snapshot.game.remaining / 1000);
      assert(
        seconds > 0 &&
          snapshot.text.some((t) => /^\d+ 秒$/.test(t) && Math.abs(parseInt(t, 10) - seconds) <= 1),
        'turn clock hidden during disconnect',
      );
      assert(
        snapshot.text.includes(snapshot.game.side === snapshot.game.turn ? '轮到你了' : '对方回合'),
      );
    }
    assert(!away.game.input);
    if (ply === 0) await second.capture('opponent-away');
    if (ply === 1) {
      assert(here.game.input);
      assert(here.text.some((t) => t.includes('请走棋')));
    }
    await first.context.setOffline(false);
    const [back, opponent] = await Promise.all(
      [first, second].map((p) =>
        p.until(
          (s) =>
            s.game.visible &&
            !s.game.disconnected.some(Boolean) &&
            !s.text.some((t) => t.includes('掉线')),
          'short disconnect restored',
        ),
      ),
    );
    assert.equal(back.room, code);
    assert.equal(back.game.ply, ply);
    assert.deepEqual(back.game.board, opponent.game.board);
    assert(
      back.game.remaining <= away.game.remaining + 500,
      'reconnection must not refill the clock',
    );
    return back;
  };
  const back = await dropAndResume(0);
  assert(back.game.input);
  await play(first, back.game.legal[0]);
  await second.until((s) => s.game.ply === 1, 'opponent move');
  await dropAndResume(1);
  const owner = second.id;
  await second.enter();
  assert.equal(second.id, owner);
  assert.equal(
    await second.page.evaluate(
      () => Object.keys(localStorage).filter((k) => k.includes('competition-session')).length,
    ),
    0,
  );
  await second.tap('返回房间');
  await second.until((s) => s.room === code && s.game.ply === 1 && s.game.input, 'reload restored');
  await second.context.setOffline(true);
  const settled = await first.until((s) => s.screen === 'result', 'turn time out', 28000);
  assert.equal(settled.game.winner, settled.game.side);
  await second.context.setOffline(false);
  const late = await second.screen('result');
  assert.equal(late.game.winner, settled.game.winner);
  await first.capture('victory');
  await second.capture('timeout');
  assert(!late.game.input && late.game.reason.includes('超时'));
  for (const p of parties) await p.tap('继续匹配');
  for (const p of parties)
    await p.until((s) => s.game.reveal && s.text.includes('匹配成功！'), 'matched');
  await a.capture('matched');
  const firstDraw = await a.state();
  const secondDraw = await b.state();
  assert.notEqual(firstDraw.room, code);
  assert.equal(firstDraw.room, secondDraw.room);
  assert.equal(firstDraw.game.variant, secondDraw.game.variant);
  assert.notEqual(firstDraw.game.side, secondDraw.game.side);
  await a.until((s) => s.game.tutorial > 0 && !s.game.reveal && !s.game.input, 'teaching');
  await a.until(active, 'play');
  await a.steps('暂停', '退出房间', '确认');
  await a.screen('result');
  await b.screen('result');
  await a.tap('继续匹配');
  const queued = await a.until((s) => s.roomState === 'waiting', 'new queue');
  await a.capture('waiting');
  if (process.argv.includes('--wait-for-timeout')) {
    // Intentionally allow the real 90-second server deadline to pass.
    const expired = await a.until(
      (s) => s.roomState === 'expired' && has(s, '继续匹配'),
      'queue expired',
      105000,
    );
    assert(!has(expired, '取消匹配') && !expired.text.includes('正在找棋友'));
    await a.capture('queue-expired');
    await a.tap('继续匹配');
    const retry = await a.until((s) => s.roomState === 'waiting', 'fresh ticket');
    assert.notEqual(retry.room, queued.room);
    console.log('COURTYARD_QUEUE_RETRY_OK');
  }
  await a.steps('取消匹配');
  await a.screen('home');
  await b.tap('返回');
  await b.screen('home');
  for (const p of parties) assert.deepEqual(p.errors, []);
  console.log('COURTYARD_COMMUNITY_OK', firstDraw.game.variant);
} finally {
  for (const p of parties) await p.clean().catch(() => {});
  await browser?.close();
  await server?.close();
  await fx.close();
}
