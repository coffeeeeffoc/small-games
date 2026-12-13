// Exercise non-happy paths on actual WebGL controls. Only the disposable
// fixture is allowed to receive public invitations and test credit.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { clubGames } from '../stage.mjs';
import { gameGoods } from '../../../games/local/carrom-club/src/club-wallet.mjs';
import { phone, startBrowser, eventually } from './phone.mjs';
import { localPreview } from './serve.mjs';
import { fixture, companion } from './fixture.mjs';

const has = (key) => (s) => s.hits.some((h) => h.id === key);
const said = (key) => (s) => s.text.some((t) => t.includes(key));
const api = async (user, suffix) =>
  user.page.evaluate(
    (s) => window.__competition.request('/games/' + window.__competition.config.game + '/club' + s),
    suffix,
  );
async function identify(p) {
  await p.enter();
  await p.steps('个人资料', '改昵称');
  await p.fill('松风');
  await p.until(said('已保存'), 'saved name');
  await p.tap('返回');
  return (await api(p, '')).me.publicId;
}
async function messages(id, a, b, third) {
  const aNumber = await identify(a),
    bNumber = await identify(b);
  assert.notEqual(aNumber, bNumber);
  assert(aNumber && bNumber);
  await a.tap('好友');
  await a.until(has('名片-' + b.id), 'peer online');
  await a.tap('名片-' + b.id);
  assert(said('松风')(await a.state()) && said('#' + bNumber)(await a.state()));
  await a.tap('加好友');
  await a.until(has('撤回申请'), 'withdrawable request');
  await a.tap('撤回申请');
  await a.until(has('加好友'), 'withdrawn');
  assert.equal((await api(b, '')).incoming.length, 0);
  await a.tap('加好友');
  await a.until(has('撤回申请'), 'renewed request');
  await b.steps('好友', '申请');
  await b.until(has('同意-' + a.id), 'inbox request');
  await b.tap('同意-' + a.id);
  await b.until(said('已成为好友'), 'friend acceptance');
  await a.until(has('解除好友'), 'accepted player');
  await a.capture('same-name');
  await a.steps('私聊', '写消息');
  const text = '海边集合',
    attempts = [];
  await a.page.route('**/games/' + id + '/club/messages', async (route) => {
    const req = route.request();
    if (req.method() !== 'POST' || req.postDataJSON()?.text !== text) return route.continue();
    const response = await route.fetch();
    assert.equal(response.status(), 200);
    attempts.push(req.postDataJSON().requestId);
    if (attempts.length === 1) return route.abort('failed');
    await route.fulfill({ response });
  });
  await a.fill(text);
  await eventually(() => attempts.length, 'committed message');
  await a.tap('写消息');
  // A dropped HTTP response must preserve the original text in the EditBox.
  await a.tap('确认');
  await eventually(() => attempts.length === 2, 'unchanged retry');
  assert.equal(attempts[0], attempts[1]);
  await a.until(said('发送成功'), 'retry acknowledged');
  const inbox = (await api(b, '')).inbox;
  assert.equal(inbox.length, 1);
  assert.equal(inbox[0].text, text);
  assert.equal(inbox[0].publicId, aNumber);
  assert.equal(inbox[0].recipientPublicId, bNumber);
  assert.deepEqual((await third.call('/club')).inbox, []);
  await b.enter();
  await b.until(has('未读私信'), 'mail badge');
  assert(said('松风#' + aNumber)(await b.state()));
  await b.capture('sender');
  await b.steps('未读私信', '信件-', '回复');
  await b.screen('chat');
  await b.until(said(text), 'correct thread');
  await b.steps('返回', '返回', '返回');
  await b.screen('home');
  assert(!has('未读私信')(await b.state()));
  await a.steps('返回', '解除好友', '取消');
  await a.until(has('解除好友'), 'cancel removal');
  await a.steps('解除好友', '确认');
  await a.until(has('加好友'), 'removed');
  assert.equal((await api(b, '')).friends.length, 0);
  console.log('CLUB_MESSAGE_RETRY_OK', id);
}
async function invite(id, a, b, third) {
  await a.enter();
  await a.steps('对局大厅', '创建房间', '公开房');
  const room = await a.screen('room');
  await a.until(has('大厅邀请'), 'public invite');
  await a.steps('大厅邀请', '取消');
  assert.equal((await third.call('/club')).publicMessages.length, 0);
  await a.steps('大厅邀请', '确认');
  await a.until(said('已发送约战邀请'), 'public invite sent');
  const post = (await third.call('/club')).publicMessages[0];
  assert.equal(post.roomCode, room.room);
  await b.steps('好友', '消息大厅');
  await b.until(has('入场-' + post.id), 'join button');
  await b.capture('invitation');
  await b.tap('入场-' + post.id);
  const joined = await b.screen('room');
  assert.equal(joined.room, room.room);
  await a.until((s) => !has('大厅邀请')(s) && said('松风')(s), 'full room');
  await a.capture('names');
  await a.steps('退出房间', '确认');
  await a.screen('rooms');
  await a.steps('创建房间', '设置密码');
  await a.fill('9357', true);
  await a.screen('room');
  assert(!has('大厅邀请')(await a.state()));
  await a.steps('退出房间', '确认');
  await a.screen('rooms');
  console.log('CLUB_PUBLIC_INVITE_OK', id);
}
async function shop(db, id, a) {
  const amount = 700;
  await db.manage(id, clubGames.indexOf(id), amount);
  await a.enter();
  await a.steps('信箱', '信件-', '领取补偿');
  await a.until((s) => s.balance === amount, 'test allowance');
  await a.steps('返回', '返回', '商城');
  let balance = amount;
  const equipment = {};
  for (const good of gameGoods(id)) {
    const key = '商品-' + good.id;
    if (!has(key)(await a.state())) await a.tap('下一页');
    await a.tap(key);
    const screen = await a.screen('item');
    if (good.days) assert(said(good.days + ' 天')(screen));
    if (good.slot === '特效') {
      await a.tap('预览特效', 98);
      assert((await a.state()).effects > 0);
      await a.capture('preview-' + good.id);
    }
    if (good.slot === '转场') await a.tap('预览');
    await a.steps('购买', '确认');
    balance -= good.price;
    const owned = await a.until(
      (s) => s.balance === balance && has('装备')(s),
      'purchased ' + good.id,
    );
    assert.notEqual(owned.equipped[good.slot], good.id);
    if (good.days) assert(said('有效至')(owned));
    await a.tap('装备');
    equipment[good.slot] = good.id;
    await a.until((s) => s.equipped[good.slot] === good.id, 'equipped ' + good.id);
    await a.tap('返回');
    await a.until(has(key), 'restore shop page');
  }
  await a.enter();
  const home = await a.until((s) => s.balance === balance, 'inventory after reload');
  assert.deepEqual(home.equipped, equipment);
  await a.capture('custom');
  await a.steps('好友', '消息大厅', '表情', '漂亮');
  await a.until(said('发送成功'), 'owned sticker');
  await db.expire(id, a.id);
  // The client has not refreshed yet. A stale entitlement still fails on the server.
  const result = await a.page.evaluate(async (requestId) => {
    const api = window.__competition;
    try {
      await api.request('/games/' + api.config.game + '/club/messages', {
        body: JSON.stringify({ requestId, text: '接招', sticker: 'taunt' }),
      });
      return 'allowed';
    } catch (e) {
      return e.code;
    }
  }, randomUUID());
  assert.equal(result, 'STICKER_EXPIRED');
  assert.equal(a.errors.pop(), 'games/' + id + '/club/messages 403');
  await a.enter();
  const state = await a.until((s) => s.balance === balance, 'expiry synced');
  assert(!state.equipped['表情']);
  await a.tap('背包');
  const items = [];
  while (true) {
    const s = await a.state();
    items.push(...s.hits.filter((h) => h.id.startsWith('商品-')).map((h) => h.id));
    if (!has('下一页')(s)) break;
    await a.tap('下一页');
  }
  assert.equal(items.length, gameGoods(id).length - 1);
  assert(!items.includes('商品-tea-stickers'));
  await a.steps('返回', '好友', '消息大厅', '表情', '漂亮');
  await a.until(said('可在商城解锁'), 'expired sticker blocked');
  console.log('CLUB_COSMETICS_OK', id, items.length + 1);
}
async function run(browser, db, server, id) {
  const options = { label: 'social', url: server.base + id + '/', apiUrl: server.apiUrl };
  const a = await phone(browser, id, options),
    b = await phone(browser, id, options);
  try {
    const third = await companion(server.apiUrl, id, '观众');
    await messages(id, a, b, third);
    await invite(id, a, b, third);
    await shop(db, id, a);
    assert.deepEqual(a.errors, []);
    assert.deepEqual(b.errors, []);
  } catch (error) {
    for (const [user, name] of [
      [a, 'a'],
      [b, 'b'],
    ]) {
      await user.capture('error-' + name).catch(() => {});
      const s = await user.state().catch(() => null);
      console.error(id, name, s?.screen, s?.text.slice(-12), user.errors);
    }
    throw error;
  } finally {
    await a.clean();
    await b.clean();
  }
}
const args = process.argv.slice(2),
  ids = args.length ? args : clubGames;
const db = await fixture();
let browser, server;
try {
  server = await localPreview({ ids, backend: db.backend });
  browser = await startBrowser();
  for (const id of ids) await run(browser, db, server, id);
} finally {
  await browser?.close();
  await server?.close();
  await db.close();
}
