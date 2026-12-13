import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { carromInput } from '../../../../apps/shell-web/scripts/game-checks/carrom-club.mjs';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const entry = process.env.CARROM_TEST_URL ?? 'http://127.0.0.1:43003/carrom-test/play/';
const evidence = process.env.CARROM_SCREENSHOTS ?? path.join(root, 'games/local/carrom-club/reports/social-ui');
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  args: ['--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
});
await mkdir(evidence, { recursive: true });
const errors = [];
const logs = [];
const png = (p, name) => p.screenshot({ path: path.join(evidence, name + '.png') });

async function player(disconnected = false) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
  });
  const page = await ctx.newPage();
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', rsp => {
    if (/\/carrom\/club|\/carrom\/rooms/.test(rsp.url()) && rsp.status() >= 400)
      logs.push(rsp.status() + ' ' + new URL(rsp.url()).pathname);
  });
  const api = '**/api/competition/v1/**';
  const disconnect = () => page.route(api, r => r.abort('internetdisconnected'));
  const connect = () => page.unroute(api);
  if (disconnected) await disconnect();
  await page.goto(entry);
  const ui = carromInput(page, true);
  const screens = async (screen) => expect.poll(async () => (await ui.state())?.screen, { timeout: 80000 }).toBe(screen);
  const names = async () => (await ui.state())?.targets.map(t => t.name) ?? [];
  const tap = async (name) => {
    await expect.poll(async () => (await names()).includes(name), { timeout: 25000, message: name }).toBe(true);
    await ui.tap(name);
  };
  const read = () => page.evaluate(async () => {
    const cc = await System.import('cc');
    const t = cc.director.getScene().getComponentInChildren('CarromTable');
    return {
      me: t.lobbyData?.me, room: t.community.rooms.room?.code, seats: t.community.rooms.room?.players?.length,
      sticker: t.networkWallet?.expires?.['tea-stickers'], balance: t.networkWallet?.balance,
      recentDraws: t.networkWallet?.recentDraws,
      paidSpins: t.networkWallet?.paidSpins, prizeCoins: t.networkWallet?.lastPrize?.coins,
      shop: t.shopSelection, service: t.serviceStatus, coinsKnown: t.coinsKnown, tab: t.page, status: t.notice, privateMessages: t.lobbyData?.inbox,
      roomMode:t.community.rooms.room?.settings.mode, panel: t.overlay.route?.kind ?? null, unread: t.overlay.unreadCount,
      onlineCount: t.lobbyData?.onlineCount, socialStatus: t.overlay.status,
      outgoing: t.lobbyData?.outgoing, friends: t.lobbyData?.friends,
      online: t.lobbyData?.online, live: t.reactionText, publicMessages: t.lobbyData?.publicMessages,
    };
  });
  const back = async screen => { await tap('‹'); await screens(screen); };
  await screens('home');
  const panel = (route) => expect.poll(async () => (await ui.state())?.socialPanel, {timeout:25000}).toBe(route);
  const close = async screen => { await tap('关闭'); await panel(null); await screens(screen); };
  const write = async text => {
    await panel('compose');
    const pos = await page.evaluate(async () => {
      const cc = await System.import('cc');
      const input = cc.director.getScene().getComponentInChildren('CarromTable').overlay.input.node.position;
      return { x: input.x, y: -input.y };
    });
    const canvas = page.locator('#GameCanvas');
    await canvas.tap({ position: await ui.point(pos.x, pos.y) });
    const field = page.locator('textarea:visible, input:visible').last();
    await field.fill(text);
    await field.evaluate(el => el.blur());
    await tap('发送私信');
  };
  // Count actually rendered Cocos labels, including the sibling overlay above the page.
  const labels = () => page.evaluate(async () => {
    const cc = await System.import('cc');
    return cc.director.getScene().getComponentsInChildren(cc.Label)
      .filter(l => l.node.activeInHierarchy).map(l => l.string);
  });
  return { page, ui, read, tap, names, screens, back, close, panel, write, labels, connect };
}
async function rename(p, name) {
  await p.tap('我的会所');
  await wait(async () => !!(await p.read()).me?.name).toBe(true);
  const previous = (await p.read()).me.name;
  await p.tap('修改昵称');
  await p.screens('edit');
  const value = () => p.page.evaluate(async () => {
    const cc = await System.import('cc');
    return cc.director.getScene().getComponentInChildren('CarromTable').editor.string;
  });
  assert.equal(await value(), previous);
  assert.ok(!(await p.labels()).includes('label'));
  const canvas = p.page.locator('#GameCanvas');
  await canvas.tap({ position: await p.ui.point(195,217) });
  const field = p.page.locator('textarea:visible, input:visible').last();
  await expect(field).toHaveValue(previous);
  await field.fill(name);
  await field.evaluate(el => el.blur());
  await p.tap('确认');
  await expect.poll(async () => (await p.read()).me?.name, { timeout: 25000 }).toBe(name);
  await p.tap('修改昵称');
  await p.screens('edit');
  assert.equal(await value(), name);
  await p.back('club');
  return (await p.read()).me;
}

const wait = (probe, message) => expect.poll(probe, { timeout: 30000, message });
const hasMessage = async (p, predicate) => wait(async () =>
  ((await p.read()).privateMessages ?? []).some(predicate), '私信送达正确的账号').toBe(true);
async function checkRoomAccess(a,b) {
  async function fill(p, button, value, screen) {
    await p.tap(button);
    await p.screens('edit');
    assert.ok(!(await p.labels()).includes('label'));
    const canvas = p.page.locator('#GameCanvas');
    await canvas.tap({ position: await p.ui.point(195,217) });
    const field = p.page.locator('textarea:visible, input:visible').last();
    await expect(field).toHaveValue('');
    if (button.includes('密码')) await expect(field).toHaveAttribute('type','password');
    await field.fill(value);
    await field.evaluate(el => el.blur());
    await p.tap('确认');
    await p.screens(screen);
  }
  await Promise.all([a.tap('对局大厅'), b.tap('对局大厅')]);
  await png(a.page,'13-公开约桌');
  await a.tap('创建房间');
  await fill(a,'设置密码','246810','roomSetup');
  await png(a.page,'14-设置密码');
  await a.tap('创建房间'); await a.screens('room');
  const code = (await a.read()).room;
  await b.tap('加入房间');
  await fill(b,'填写房号',code,'joinRoom');
  await b.tap('加入房间');
  await wait(async () => (await b.read()).status).toContain('填写房间密码');
  await fill(b,'填写密码','123456','joinRoom');
  await b.tap('加入房间');
  await wait(async () => (await b.read()).status).toContain('密码不正确');
  await png(b.page,'15-密码重试');
  await fill(b,'修改密码','246810','joinRoom');
  await b.tap('加入房间'); await b.screens('room');
  assert.equal((await b.read()).room,code);
  await wait(async () => (await a.read()).seats).toBe(2);
  await png(a.page,'16-密码房');
  await b.tap('离开棋桌'); await b.screens('joinRoom'); await b.back('rooms');
  await a.tap('离开棋桌'); await a.screens('rooms');
  await a.tap('随机匹配'); await a.screens('room');
  await wait(async () => (await a.names()).includes('取消匹配')).toBe(true);
  assert.equal((await a.read()).seats,1);
  assert.ok(!(await a.names()).includes('准备好了'));
  await a.tap('取消匹配'); await a.screens('rooms');
  await a.tap('随机匹配'); await a.screens('room');
  await wait(async () => (await a.names()).includes('取消匹配')).toBe(true);
  await png(a.page,'17-自动开桌');
  await b.tap('随机匹配');
  await Promise.all([a.screens('play'),b.screens('play')]);
  assert.equal((await b.read()).room,(await a.read()).room);
  await wait(async () => (await a.read()).seats).toBe(2);
  await wait(async () => (await b.names()).includes('底 线 摆 位')).toBe(true);
  await png(b.page,'17-自动开局');
  for(const p of [a,b]) {
    await p.page.evaluate(async () => {
      const cc = await System.import('cc');
      await cc.director.getScene().getComponentInChildren('CarromTable').community.rooms.leave();
    });
    await p.screens('home');
  }
}
async function outageCheck() {
  const p = await player(true);
  try {
    await wait(async () => (await p.read()).service, '首页显示棋社断线').toBe('棋社暂未连接');
    await wait(async () => (await p.labels()).filter(s => s === '棋社暂未连接').length).toBe(1);
    await p.page.waitForFunction(async () => {
      const cc = await System.import('cc');
      const view = cc.director.getScene().getComponentInChildren('CarromTable').v;
      return ['crown-court','timber','coin','peach','avatar'].every(name => view.frames.has(name));
    });
    await png(p.page, '00-首页连接提示');
    await p.tap('对局大厅');
    await p.screens('rooms');
    const labels = await p.labels();
    assert.ok(labels.every(s => !/全站服务暂不可用|棋社暂未连接|重新连接/.test(s)));
    assert.ok(!(await p.names()).includes('重试棋社服务'));
    await p.back('home');
    await p.connect();
    await p.tap('重试棋社服务');
    await wait(async () => (await p.read()).service, '首页连接恢复').toBe('');
    await wait(async () => !!(await p.read()).me?.id && (await p.read()).coinsKnown).toBe(true);
    assert.ok(!(await p.names()).includes('重试棋社服务'));
  } finally {
    await p.page.context().close();
  }
}
let a, b;
try {
  await outageCheck();
  [a, b] = await Promise.all([player(), player()]);
  const nickname = '同桌棋手' + String(Date.now()).slice(-5);
  const [alice, bob] = await Promise.all([rename(a, nickname), rename(b, nickname)]);
  assert.notEqual(alice.publicId, bob.publicId);
  const aTag = nickname + '#' + alice.publicId, bTag = nickname + '#' + bob.publicId;
  console.log('同名账号', aTag, bTag);
  await Promise.all([a.back('home'), b.back('home')]);
  await checkRoomAccess(a,b);
  await a.tap('任务');
  await a.tap('每日签到');
  await wait(async () => (await a.read()).balance).toBe(30);
  await a.back('home');
  await b.tap('任务');
  await b.tap('每日签到');
  await wait(async () => (await b.read()).balance).toBe(30);
  await b.back('home');
  await b.tap('转盘');
  await b.tap('中心抽奖');
  await b.tap('收下奖励');
  await wait(async () => (await b.names()).includes('金币转盘')).toBe(true);
  const afterFree = (await b.read()).balance;
  await b.tap('金币转盘');
  await b.tap('收下奖励');
  await wait(async () => (await b.read()).paidSpins).toBe(1);
  const paid = await b.read();
  assert.equal(paid.balance, afterFree - 30 + paid.prizeCoins);
  assert.deepEqual(paid.recentDraws.map(r => r.paid), [true, false]);
  await b.tap('中奖记录');
  const history = await b.labels();
  assert.ok(history.includes('最近 8 次抽奖 · 奖励已自动到账'));
  for (const r of paid.recentDraws) assert.ok(history.includes(r.day.slice(5).replace('-', '/')));
  await b.tap('返回转盘');
  await b.back('home');
  await Promise.all([a.tap('商城'), b.tap('商城')]);
  await a.tap('特效'); await a.tap('金箔星芒');
  await wait(async () => (await a.read()).shop).toBe('bloom');
  assert.equal((await a.read()).balance, 30);
  await png(a.page, '02-碰撞特效预览');
  await a.back('shop');
  await a.tap('冰晶碎光');
  assert.equal((await a.read()).shop, 'ice-spark');
  assert.equal((await a.read()).balance, 30);
  await a.back('shop'); await a.tap('表情');
  await a.tap('茶会表情包');
  assert.equal((await a.read()).sticker, undefined);
  assert.equal((await a.read()).balance, 30);
  await a.tap('购买 · 25 金币');
  await wait(async () => (await a.read()).balance).toBe(5);
  const expiry = (await a.read()).sticker;
  assert.ok(expiry - Date.now() > 6 * 86400000);
  await png(a.page, '02-七天表情包');
  await a.back('shop'); await a.back('home');
  await a.tap('我的会所');
  await wait(async () => (await a.labels()).includes('茶会表情包')).toBe(true);
  assert.ok(!(await a.names()).some(n => ['每日签到','幸运转盘','装扮商城','我的信箱'].includes(n)));
  await png(a.page,'10-个人收藏');
  await a.back('home');
  await png(a.page, '01-首页棋社服务');
  await a.tap('棋友');
  assert.ok(!(await a.names()).some(n => ['在线棋手','在线玩家','我的信箱'].includes(n)));
  await a.back('home');
  await a.tap('在线玩家'); await a.panel('online'); await a.screens('home');
  await wait(async () => (await a.read()).onlineCount).toBeGreaterThanOrEqual(2);
  await a.tap(bTag); await a.panel('peer');
  await png(a.page,'07-棋友名片');
  for (const name of ['写私信','加为棋友','邀请对战','发表情'])
    assert.ok((await a.names()).includes(name), name);
  await a.tap('加为棋友');
  await wait(async () => (await a.read()).outgoing.some(p => p.id === bob.id)).toBe(true);
  await a.tap('发表情'); await a.tap('鼓掌 · 好球');
  await a.panel('peer'); await a.close('home');
  const praise = m => m.sticker === 'praise' && m.playerId === alice.id && m.recipientId === bob.id;
  await hasMessage(b, praise); await b.screens('shop');
  await png(b.page, '03-商城收到私信');
  await b.tap('快捷回复');
  await b.write('收到好球，等会儿上桌。'); await b.panel('message');
  await png(b.page, '03-贴纸私信详情');
  await b.close('shop');
  await hasMessage(a, m => m.playerId === bob.id && m.recipientId === alice.id && m.text === '收到好球，等会儿上桌。');
  await b.back('home');
  await b.tap('棋友');
  await png(b.page,'08-棋友申请');
  await b.tap(aTag); await b.panel('peer'); await b.tap('接受申请');
  await wait(async () => (await b.read()).friends.some(p => p.id === alice.id)).toBe(true);
  await b.close('contacts');
  await wait(async () => (await b.labels()).includes('棋友 1　申请 0')).toBe(true);
  await b.back('home');
  const cleanTable = async p => {
    await p.screens('play');
    await wait(async () => (await p.names()).includes('底 线 摆 位')).toBe(true);
    assert.ok(!(await p.names()).some(n => ['在线玩家','我的信箱','消息','棋友','棋社公告'].includes(n)));
  };
  await b.tap('开始对局'); await b.tap('经典对战');
  await cleanTable(b);
  await png(b.page, '11-单打棋桌');
  const shots = (await b.ui.state()).shots;
  await a.tap('在线玩家'); await a.tap(bTag); await a.tap('写私信');
  await a.write('棋桌上的私信'); await a.panel('peer'); await a.close('home');
  await hasMessage(b, m => m.text === '棋桌上的私信' && m.playerId === alice.id && m.recipientId === bob.id);
  await png(b.page,'12-单打收到私信');
  await b.tap('快捷回复'); await b.write('收到，继续打。'); await b.panel('message');
  await png(b.page, '05-棋桌上回复私信');
  assert.ok(!(await b.names()).some(n => ['返回','查看名片','加入这张棋桌'].includes(n)));
  await b.tap('继续棋局'); await b.panel(null);
  await cleanTable(b);
  assert.equal((await b.ui.state()).shots, shots);
  await hasMessage(a, m => m.text === '收到，继续打。' && m.playerId === bob.id && m.recipientId === alice.id);
  // The new message banner must leave both lobby tabs accessible before dismissal.
  await a.tap('对局大厅'); await a.screens('rooms');
  await a.tap('消息大厅'); await a.screens('lobby');
  await a.tap('稍后查看'); await a.back('home');
  await b.tap('返回主页'); await b.screens('home');
  const sent = (await b.read()).privateMessages.find(m => m.text === '棋桌上的私信');
  await new Promise(resolve => setTimeout(resolve,Math.max(0,sent.createdAt+3200-Date.now())));
  await a.tap('在线玩家'); await a.tap(bTag); await a.tap('邀请对战');
  await wait(async () => (await a.read()).socialStatus).toBe('约桌邀请已发送');
  const code = (await a.read()).room;
  assert.match(code, /^[0-9A-F]{12}$/);
  await a.close('home');
  const privateInvite = m => m.roomCode === code && m.playerId === alice.id && m.recipientId === bob.id;
  await hasMessage(b, privateInvite);
  await b.tap('消息'); await b.tap(aTag); await b.panel('message');
  assert.ok((await b.names()).includes('加入这张棋桌'));
  await b.close('home');
  await b.tap('对局大厅'); await b.tap('加入房间'); await b.screens('joinRoom');
  await b.tap('填写房号'); await b.screens('edit');
  await b.page.evaluate(async code => {
    const cc = await System.import('cc');
    cc.director.getScene().getComponentInChildren('CarromTable').editor.string=code;
  },code);
  await b.tap('确认'); await b.screens('joinRoom');
  await b.tap('加入房间'); await b.screens('room');
  assert.equal((await b.read()).room,code);
  await b.tap('离开棋桌'); await b.screens('joinRoom');
  await b.back('rooms'); await b.back('home');
  await a.tap('对局大厅');
  const privateSentAt = (await b.read()).privateMessages.find(privateInvite).createdAt;
  await new Promise(resolve => setTimeout(resolve, Math.max(0, privateSentAt + 3200 - Date.now())));
  await a.tap('消息大厅'); await a.tap('发布约桌邀请');
  await wait(async () => (await a.read()).publicMessages?.some(m => m.roomCode === code && m.playerId === alice.id)).toBe(true);
  await b.tap('对局大厅'); await b.tap(aTag); await b.tap('加入这张棋桌'); await b.screens('room');
  await a.tap('对局大厅'); await a.tap('我的棋桌'); await a.screens('room');
  await wait(async () => (await a.read()).seats).toBe(2);
  await a.tap('房间设置'); await a.tap('下一桌规'); await a.tap('下一桌规');
  await a.tap('保存设置'); await a.screens('room');
  await wait(async () => (await b.read()).roomMode).toBe('count');
  await png(a.page, '06-双人房间');
  await Promise.all([a.tap('准备好了'), b.tap('准备好了')]); await a.tap('房主开局');
  await Promise.all([cleanTable(a), cleanTable(b)]);
  await a.tap('对局表情'); await png(a.page,'09-本桌表情'); await a.tap('接招 · 看我的');
  await wait(async () => (await b.read()).live).toContain('接招');
  await png(b.page, '04-对局收到限时表情');
  await b.tap('对局表情'); await b.tap('挥手 · 你好');
  await wait(async () => (await a.read()).live).toContain('挥手');
  assert.deepEqual(errors, []);
  console.log(JSON.stringify({accounts:[aTag,bTag], room:code, balance:5, expiry, evidence, errors}, null, 2));
} catch (error) {
  for (const [i,p] of [a,b].entries()) if (p) {
    await png(p.page, '排查-' + i).catch(() => {});
    const { me,status,room,tab,panel,socialStatus,balance } = await p.read().catch(() => ({}));
    console.error({ i, me, status, room, tab, panel, socialStatus, balance, targets: await p.names().catch(() => []) });
  }
  console.error({logs, errors}); throw error;
} finally {
  for (const p of [a,b]) if (p) await p.page.evaluate(async () => {
    const cc = await System.import('cc');
    const rooms = cc.director.getScene().getComponentInChildren('CarromTable').community.rooms;
    if (rooms.room) await rooms.leave();
  }).catch(() => {});
  await browser.close();
}
