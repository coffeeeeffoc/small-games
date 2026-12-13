// Run only against the local Docker test deployment. Both participants are new
// isolated browser profiles and private messages go exclusively to their IDs.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { clubGames } from '../stage.mjs';
import { base, phone, startBrowser, eventually } from './phone.mjs';
import { createLivePreview } from '../../../games/local/cops-robbers-realtime/src/engine.js';
import { getLevels } from '../../../games/local/cops-robbers-realtime/src/levels.js';

const selected = process.argv.slice(2);
const browser = await startBrowser();
const has = (key) => (s) => s.hits.some((h) => h.id === key);
async function identify(user, name) {
  await user.enter();
  await user.steps('个人资料', '改昵称');
  await user.fill(name);
  await user.until((s) => s.text.includes(name), 'saved nickname');
  await user.tap('返回');
  await user.screen('home');
}
async function friends(a, b, aName, bName) {
  await a.tap('好友');
  await a.until(has('名片-' + b.id), 'second player presence');
  await a.steps('名片-' + b.id, '加好友');
  await a.until((s) => s.text.includes('已申请'), 'pending friendship');
  await b.steps('好友', '申请');
  await b.until(has('同意-' + a.id), 'friend recipient');
  await b.tap('同意-' + a.id);
  await b.tap('好友');
  await b.until((s) => s.text.includes(aName), 'friend listed');
  await a.steps('私聊', '写消息');
  const greeting = '一起试试' + bName;
  await a.fill(greeting);
  await a.until((s) => s.text.join('').includes(greeting), 'message sent');
  await b.steps('名片-' + a.id, '私聊');
  await b.until((s) => s.text.join('').includes(greeting), 'private message received');
  await b.capture('private-message');
  for (const user of [a, b]) await user.enter();
}
async function privateRoom(a, b, index) {
  await a.steps('对局大厅', '创建房间');
  if (index === 1) await a.tap('玩法');
  if (index !== 2) await a.tap('先手');
  await a.tap('设置密码');
  const password = 'Q' + randomBytes(4).toString('hex');
  await a.fill(password, true);
  const r = await a.screen('room');
  assert.match(r.room, /^[A-F0-9]{12}$/);
  await a.tap('分享');
  const share = await a.page.evaluate(() => window.__capturedShare);
  assert(share && !JSON.stringify(share).includes(password));
  const url = new URL(share.url);
  assert.equal(url.pathname, new URL(b.url).pathname);
  assert.deepEqual(
    [...url.searchParams],
    [
      ['game', clubGames[index]],
      ['room', r.room],
    ],
  );
  await b.enter(url.href);
  await b.until(has('确认'), 'incoming invitation');
  await b.tap('确认');
  await b.fill('wrong123', true);
  await b.fill(password, true);
  assert.equal((await b.screen('room')).room, r.room);
  await a.until((s) => s.text.some((t) => t.includes('蓝二')), 'both players joined');
  await a.capture('private-room');
  await b.tap('准备');
  await a.tap('准备');
  await a.screen('play');
  await b.screen('play');
  return { old: r.room, password };
}
async function play(a, b, index) {
  const s = await a.state();
  await a.capture('duel-start');
  if (index === 0) {
    assert.equal(s.game.side, s.game.role);
    const targets = s.game.targets.filter((n) => n !== s.game.cops[s.game.selected]);
    assert(targets.length > 0);
    await a.tap('地图-' + targets[0]);
    await b.until((x) => x.game.side === 'runner', 'patrol move received');
  } else if (index === 1) {
    assert.equal(s.game.control, 'cop');
    const q = s.game.points.findIndex(
      (p) =>
        !s.hits.some(
          (h) =>
            h.id.startsWith('队员-') &&
            p.x >= h.x &&
            p.x <= h.x + h.w &&
            p.y >= h.y &&
            p.y <= h.y + h.h,
        ),
    );
    assert(q >= 0);
    await a.point(q);
    await a.until(
      (x) =>
        x.game.cops.some((p, i) => Math.hypot(p.x - s.game.cops[i].x, p.y - s.game.cops[i].y) > 1),
      'street movement',
    );
    await a.tap('原地守候');
    await a.until((s) => !s.game.cops[0].moving, 'pursuer waiting');
  } else {
    assert.equal(s.game.mySide, 'red');
    await a.tap('棋位-40');
    await b.until((x) => x.game.ply === 1, 'red move received');
    await b.tap('棋位-41');
    await a.until((x) => x.game.ply === 2, 'black move received');
  }
  await eventually(
    () => a.actions.some((r) => r.endpoint.endsWith('/actions') && r.status < 300),
    'room action accepted',
  );
  await b.capture('duel-response');
  await a.steps('表情', '你好');
  await b.until((x) => x.text.some((t) => t.includes('你好')), 'room emote');
  await b.capture('emote');
}
async function chessResult(a, b) {
  // Chess requires at least ten plies before a resignation is rated.
  const squares = [29, 50, 60, 12, 44, 71, 27, 34];
  for (const [index, to] of squares.entries()) {
    const [mover, other] = index % 2 === 0 ? [a, b] : [b, a];
    await mover.until((s) => s.game.ply === 2 + index, 'turn ' + index);
    await mover.tap('棋位-' + to);
    await other.until((s) => s.game.ply === 3 + index, 'peer move ' + index);
  }
  await b.steps('认输', '确认');
}
async function patrolResult(a, b) {
  // After the opening pursuit, exercise every turn through the actual limit.
  // A guard standing still is a legal action and still advances the round.
  for (let turn = 1; turn < 100; turn++) {
    const mover = turn % 2 ? b : a;
    const state = await mover.until(
      (s) => s.screen === 'result' || (s.game.turn === turn && has('留守')(s)),
      'patrol turn ' + turn,
    );
    if (state.screen === 'result') return;
    await mover.tap('留守', 120);
  }
  throw Error('Round limit did not end this duel');
}
async function streetResult(b) {
  // The safest-looking exit can be isolated by the pursuers. Pick a
  // reachable route for a free runner, without altering the match clock.
  await delay(2050);
  const { game } = await b.screen('play');
  assert.equal(game.control, 'robber');
  assert.equal(game.mode, 'escape');
  const map = getLevels(game.mode).find((level) => level.id === game.level);
  const route = createLivePreview(map);
  const options = [];
  for (const [i, runner] of game.robbers.entries()) {
    if (runner.caught) continue;
    for (const exit of map.exits) {
      const path = route(game, i, map.nodes[exit], 'robber');
      if (path?.length > 1) options.push({ i, exit, steps: path.length });
    }
  }
  const best = options.sort((a, b) => a.steps - b.steps)[0];
  if (best) {
    await b.tap('选人-' + best.i);
    await b.point(best.exit);
  } else await b.tap('原地守候');
  await eventually(
    () => b.actions.some((r) => r.endpoint.endsWith('/actions') && r.status < 300),
    'escape command',
  );
  await b.until((s) => s.screen === 'result', 'street settlement', 135000);
}
async function ratedRematch(a, b, old, password, index) {
  if (index === 0) await patrolResult(a, b);
  else if (index === 1) await streetResult(b);
  else await chessResult(a, b);
  const winner = index === 2 ? a : b;
  for (const p of [a, b]) {
    const s = await p.until((s) => s.screen === 'result' && s.balance === 10, 'rated duel credit');
    assert(s.text.includes('本局积分 ' + (p === winner ? 3 : 0)));
    await p.capture('rated');
    for (const board of ['points', 'win-rate']) {
      const data = await p.page.evaluate(async (name) => {
        const api = window.__competition;
        return api.request('/games/' + api.config.game + '/club/rankings?board=' + name);
      }, board);
      assert.equal(data.me.id, p.id);
      assert.equal(data.me.value, p === winner ? (board === 'points' ? 3 : 100) : 0);
      if (board === 'win-rate') assert.equal(data.me.played, 1);
    }
  }
  await a.tap('再来一局');
  const next = await a.screen('room');
  assert.notEqual(next.room, old);
  await b.tap('再来一局');
  await b.until(has('输入'), 'rematch password required');
  await b.tap('取消');
  await b.screen('result');
  await b.tap('再来一局');
  await b.fill(password, true);
  assert.equal((await b.screen('room')).room, next.room);
  await a.until((s) => s.text.some((t) => t.includes('蓝二')), 'rematch pair visible');
  await b.tap('准备');
  await a.tap('准备');
  for (const player of [a, b]) {
    const board = await player.screen('play');
    if (index === 2) assert.equal(board.game.ply, 0);
    else if (index === 0) assert.equal(board.game.turn, 0);
    else assert.equal(board.game.mode, 'escape');
    assert.equal(board.room, next.room);
    assert.equal(board.balance, 10);
  }
  console.log('rated result, inherited password and cancel/rejoin verified', clubGames[index]);
}
async function leave(a, b) {
  await a.steps('暂停', '退出房间', '确认');
  await a.screen('rooms');
  await b.until((x) => x.roomState !== 'playing', 'left room');
  const s = await b.state();
  if (s.screen === 'room') await b.tap('返回大厅');
  else if (s.screen === 'result') await b.tap('退出房间');
  await b.screen('rooms');
}
async function run(id) {
  const i = clubGames.indexOf(id);
  const a = await phone(browser, id, { label: 'p1' }),
    b = await phone(browser, id, { label: 'p2' });
  const code = randomBytes(3).toString('hex'),
    one = '蓝一' + code,
    two = '蓝二' + code;
  try {
    await identify(a, one);
    await identify(b, two);
    assert(a.id && b.id && a.id !== b.id);
    console.log('players ready', id);
    await friends(a, b, one, two);
    console.log('friendship and private inbox verified', id);
    const { old, password } = await privateRoom(a, b, i);
    console.log('linked password room and readiness verified', id);
    await play(a, b, i);
    console.log('duel action and emote verified', id);
    await ratedRematch(a, b, old, password, i);
    await leave(a, b);
    await a.tap('随机匹配');
    const waiting = await a.screen('room');
    assert.notEqual(old, waiting.room);
    await b.tap('随机匹配');
    const matched = await b.screen('play');
    assert.equal(matched.room, waiting.room);
    await a.screen('play');
    await b.capture('matched');
    await leave(a, b);
    assert.deepEqual(a.errors, []);
    assert.deepEqual(b.errors, []);
    console.log('CREATOR_CLUB_DUEL_OK', id, base);
  } catch (error) {
    for (const p of [a, b]) {
      const s = await p.state().catch(() => null);
      if (!s) continue;
      await p.capture('failure').catch(() => {});
      console.log(
        'failure',
        s.screen,
        s.roomState,
        s.text.slice(-7).map((v) => String(v).slice(0, 24)),
        p.errors.slice(-5),
        p.actions.map((a) => [a.endpoint.split('/').at(-1), a.status]).slice(-6),
      );
    }
    throw error;
  } finally {
    await a.clean();
    await delay(160);
    await b.clean();
  }
}
try {
  for (const id of selected.length ? selected : clubGames) await run(id);
} finally {
  await browser.close();
}
