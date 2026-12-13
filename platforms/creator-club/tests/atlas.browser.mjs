// Recreate an interactive contact sheet using actual Cocos frames with a
// dedicated short-lived PostgreSQL instance. All players below are local test
// identities. No genuine players, production announcements or payments.
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import path from 'node:path';
import { clubGames, repo, save } from '../stage.mjs';
import { phone, startBrowser, eventually } from './phone.mjs';
import { localPreview } from './serve.mjs';
import { fixture, companion } from './fixture.mjs';

const has = (key) => (s) => s.hits.some((h) => h.id === key);
const said = (key) => (s) => s.text.some((t) => t.includes(key));
const names = [
  ['晴川', '阿海', '橙子'],
  ['南星', '阿澈', '飞鱼'],
  ['闻竹', '青石', '松风'],
];
const privateText = ['我守海边，你走山路。', '走右边，路口见。', '来解一盘十字路口？'];
async function run(browser, db, server, id) {
  const i = clubGames.indexOf(id),
    [mine, friend, peer] = names[i];
  const { apiUrl } = server;
  const item = await db.manage(id, i),
    amount = item.compensation.coins;
  const p = await phone(browser, id, {
    label: 'atlas',
    scale: 2,
    url: server.base + id + '/',
    apiUrl,
  });
  const dir = path.join(repo, 'outputs/creator-club', id, 'atlas');
  const frames = {};
  const round = (n) => Math.round(n * 10000) / 100;
  const shot = async (key, delayMs = 210, device = p) => {
    await delay(delayMs);
    const s = await device.state();
    assert(s.ready);
    assert.equal(s.dev, device !== p);
    assert(!s.saveFailed);
    const hits = s.hits.map((h) => [
      // Never include variable account IDs or room codes in the navigation data.
      h.id
        .replace(/^(榜单名片|名片|同意|婉拒|消息|信件|加入|入场)-.*$/, '$1')
        .replace(/ [0-9A-F]{12}$/, ''),
      round((h.x + s.left) / s.screenW),
      round((h.y + s.top) / s.screenH),
      round(h.w / s.screenW),
      round(h.h / s.screenH),
    ]);
    assert(hits.length > 0, 'No touch regions on ' + key);
    if (key === 'street-start' || key === 'street-turn') {
      const pos = s.game.points[1];
      hits.push([
        '路口',
        round((pos.x + s.left - 31) / s.screenW),
        round((pos.y + s.top - 31) / s.screenH),
        round(62 / s.screenW),
        round(62 / s.screenH),
      ]);
    }
    frames[key] = { screen: s.screen, hits };
    await device.capture(key);
  };
  try {
    await p.enter();
    assert(p.id);
    await p.steps('个人资料', '改昵称');
    await p.fill(mine);
    await p.until(said(mine), 'local test nickname');
    const friendPlayer = await companion(apiUrl, id, friend);
    const peerPlayer = await companion(apiUrl, id, peer);
    await friendPlayer.send(
      ['北边的出口交给我！', '桥口集合，谁去左边？', '好棋，能再来一局吗？'][i],
    );
    await peerPlayer.send(['从小广场绕过去试试。', '我来守左边。', '先让车过河，再看右边。'][i]);
    await peerPlayer.call('/club/friends', { action: 'request', playerId: p.id });
    await delay(3100);
    await friendPlayer.send(privateText[i], p.id);
    await p.enter();
    await p.until((s) => said(item.title)(s) || i === 1, 'announcement received');
    await shot('home');
    await p.tap('个人资料');
    await shot('profile');
    await p.tap('改昵称');
    await shot('name');
    await p.steps('取消', '返回', '信箱');
    await shot('mail');
    await p.tap('信件-');
    await shot('notice');
    await p.tap('领取补偿');
    await p.until((s) => s.balance === amount, 'one grant credited');
    await shot('claimed');
    await p.until((s) => !has('领取补偿')(s), 'cannot claim twice');
    await p.steps('返回', '私信与邀请');
    await shot('inbox');
    await p.tap('信件-');
    await shot('letter');
    await p.steps('回复', '写消息');
    await p.fill(['我从灯塔那边过来。', '收到，一起出发！', '好，我来执红。'][i]);
    await p.until(said(privateText[i]), 'private reply');
    await shot('dm', 2520);
    await p.enter();
    assert.equal((await p.state()).balance, amount);
    await p.tap('好友');
    await p.until(has('名片-' + friendPlayer.id), 'online peer');
    await shot('online');
    await p.tap('名片-' + friendPlayer.id);
    await shot('member');
    await p.tap('加好友');
    await p.until(said('已申请'), 'friend request');
    await friendPlayer.call('/club/friends', { action: 'accept', playerId: p.id });
    await p.steps('返回', '申请');
    await shot('requests', 2290);
    await p.tap('同意-' + peerPlayer.id);
    await p.tap('好友');
    await p.until((s) => said(friend)(s) && said(peer)(s), 'completed friends');
    await shot('friends', 2180);
    await p.tap('消息大厅');
    await shot('chat');
    await p.tap('写消息');
    await shot('draft');
    await p.steps('取消', '表情');
    await shot('stickers');
    await p.tap('你好');
    await p.until(said('你好'), 'public sticker');
    await p.tap('对局大厅');
    await p.screen('rooms');
    await shot('rooms', 2380);
    await p.tap('输入房号');
    await shot('join');
    await p.steps('取消', '创建房间');
    await shot('create');
    await p.tap('设置密码');
    await shot('password');
    await p.steps('取消', '公开房');
    await p.screen('room');
    await shot('public-room');
    await p.tap('大厅邀请');
    await shot('broadcast');
    await p.steps('取消', '退出房间', '确认');
    await p.screen('rooms');
    const host = await peerPlayer.call('/rooms', { visibility: 'public' });
    const card = await peerPlayer.call('/club/messages', {
      text: '来和我对局吧',
      roomCode: host.code,
      requestId: randomUUID(),
    });
    await p.tap('消息大厅');
    await p.until(has('入场-' + card.id), 'public invitation');
    await shot('public-card');
    await peerPlayer.call('/rooms/' + host.code + '/leave', {});
    await p.steps('返回', '随机匹配');
    await p.screen('room');
    await shot('matching');
    await p.steps('退出房间', '确认');
    await p.screen('rooms');
    await p.tap('好友约战');
    await p.until(has('名片-' + friendPlayer.id), 'invite player');
    await p.steps('名片-' + friendPlayer.id, '约战');
    const room = await p.screen('room');
    await shot('empty-room', 2480);
    assert(said('房号')(await p.state()));
    await eventually(
      async () =>
        (await friendPlayer.call('/club')).inbox.find(
          (m) => m.roomCode === room.room && m.recipientId === friendPlayer.id,
        ),
      'inbox invitation',
    );
    await friendPlayer.call('/rooms/join', { code: room.room });
    await friendPlayer.call('/rooms/' + room.room + '/ready', { ready: true });
    await p.until((s) => said(friend)(s) && said('已准备')(s), 'opponent ready');
    await shot('room', 1650);
    await p.tap('准备');
    await p.screen('play');
    await shot('duel', 370);
    await p.tap('表情');
    await shot('emotes');
    await p.steps('收起', '暂停', '退出房间', '确认');
    await p.screen('rooms');
    console.log('CLUB_ANNOUNCEMENT_AND_INVITE_OK', id, amount);
    await p.enter();
    await p.tap('关卡挑战');
    await shot('levels');
    if (i !== 2) await p.tap('试炼');
    else if (has('下一页')(await p.state())) await p.tap('下一页');
    else await p.tap('关卡7');
    await shot('quick');
    if (i === 2 && !has('关卡1')(await p.state())) {
      if ((await p.state()).screen === 'play') await p.steps('暂停', '返回首页', '关卡挑战');
      else await p.tap('上一页');
    }
    await p.tap('关卡1');
    await shot('challenge');
    if (i === 0) {
      await p.tap('地图-1');
      await shot('turn');
      await p.tap('地图-4');
      await shot('selected');
      await p.tap('地图-3');
    } else if (i === 1) {
      await p.tap('出发');
      await shot('street-start');
      await p.point(1);
      await p.tap('选人-1');
      await shot('street-turn');
      await p.point(1);
    } else {
      await p.tap('棋位-14');
      await shot('selected');
      await p.tap('提示');
      await shot('turn');
      await p.tap('棋位-41');
    }
    await p.screen('result');
    if (i === 2) {
      // The assisted puzzle does not qualify. Replay it without assistance.
      assert.equal((await p.state()).balance, amount);
      await p.steps('重玩', '棋位-14', '棋位-41');
    }
    await p.until((s) => s.screen === 'result' && s.balance === amount + 10, 'verified win');
    await shot('result', 920);
    await p.tap('分享关卡');
    const challenge = await p.page.evaluate(() => window.__capturedShare.url);
    assert(challenge.startsWith(p.url + '?'));
    await p.steps('返回首页', '排行');
    for (const [board, title] of [
      '闯关进度',
      '关卡高分',
      '关卡速通',
      '对战积分',
      '对战胜率',
    ].entries()) {
      if (board) await p.tap('下一榜');
      await p.until((s) => said(title)(s) && !said('正在读取')(s), title);
      await shot('board' + board);
    }
    await p.steps('返回', '每日任务');
    await shot('tasks');
    await p.tap('任务-sign');
    await p.until((s) => s.balance === amount + 40, 'signed');
    if (!has('任务-first')(await p.state())) await p.tap('下一页');
    await p.tap('任务-first');
    await p.until((s) => s.balance === amount + 60, 'task claimed');
    await p.tap('幸运转盘');
    await shot('wheel', 2600);
    await p.tap('奖池明细');
    await shot('pool');
    await p.tap('去转盘');
    await p.steps('返回', '返回', '商城');
    await shot('store');
    await p.tap('下一页');
    await shot('store2');
    // The street layout retains full-height shop tiles and pages horizontally.
    if (i === 1) {
      await p.tap('下一页');
      await shot('store3');
      await p.tap('下一页');
      await shot('store4');
      await p.steps('上一页', '上一页');
    }
    for (const item of ['portrait', 'laurel', 'sea-glass', 'sakura']) {
      if (item === (i === 1 ? 'sea-glass' : 'portrait')) await p.tap('上一页');
      await p.tap('商品-' + item);
      await shot(item);
      await p.tap('返回');
    }
    await p.tap('商品-dawn');
    await shot('daylight');
    await p.tap('预览场景');
    await shot('dawn');
    await p.steps('收起预览', '返回', '下个分类', '下个分类', '下个分类');
    await shot('skins');
    await p.tap('商品-costume');
    await shot('costume');
    await p.steps('返回', '下个分类', '下个分类', '下个分类', '商品-slide');
    await shot('slide');
    for (const item of ['zoom', 'dissolve']) {
      await p.steps('返回', '商品-' + item);
      await shot(item);
    }
    await p.steps('返回', '下个分类', '商品-tea-stickers');
    await shot('pack');
    await p.steps('返回', '下个分类', '商品-bloom');
    await shot('bloom');
    await p.steps('返回', '商品-ice-spark');
    await p.until(has('预览特效'), 'effect details');
    await p.tap('预览特效', 88);
    await shot('particles', 36);
    await p.steps('返回', '下个分类');
    await p.tap('商品-dusk');
    await shot('theme');
    await p.tap('预览场景');
    await shot('night');
    await p.steps('收起预览', '购买');
    await shot('buy');
    await p.tap('确认');
    await p.until(has('装备'), 'purchased');
    await shot('equip', 2600);
    await p.tap('装备');
    await p.until((s) => s.equipped['主题'] === 'dusk', 'outfit applied');
    await p.steps('返回', '背包');
    await shot('bag', 2040);
    await p.enter();
    await shot('evening');
    await p.tap('转盘');
    await p.tap('转动');
    await p.until((s) => s.text.some((t) => t.startsWith('获得')) && has('转动')(s), 'award');
    await shot('prize');
    await p.steps('奖池明细', '转盘记录');
    await shot('history', 2180);
    await p.steps('返回', '背包', '商品-dusk', '卸下');
    await p.until((s) => !s.equipped['主题'], 'default appearance');
    await p.enter();
    await p.tap('设置');
    await shot('settings');
    await p.tap('玩法帮助');
    await shot('help');
    await p.steps('返回', '主题色');
    await shot('palette');
    await p.steps('返回', '返回', '对局大厅', '人机对战');
    await shot('setup');
    await p.tap('人机对战');
    await p.screen('play');
    if (i === 1) await p.tap('出发');
    if (i === 2) {
      await p.tap('棋位-40');
      await p.until((s) => s.game.ply === 2, 'bot move');
    }
    await shot('bot', 650);
    await p.tap('暂停');
    await shot('pause');
    await p.steps('返回首页', '对局大厅', '人机对战');
    if (i === 0) await p.tap('限步周旋');
    if (i === 1) await p.tap('自由追逐');
    if (i === 2) await p.tap('十五路');
    await p.tap(['同机对战', '同屏对战', '同机双人'][i]);
    if (has('确认')(await p.state())) await p.tap('确认');
    if (i === 1) await p.tap('出发');
    if (i === 2)
      for (const pos of [112, 111, 98, 113, 126, 127, 140, 141])
        await p.steps('棋位-' + pos, '棋位-' + pos);
    await shot('local');
    await p.steps('暂停', '返回首页');
    await p.tap('关卡挑战');
    if (i === 0) await p.tap('巡逻');
    if (i === 1) await p.tap('挑战');
    await p.tap(i === 2 ? '关卡7' : '关卡1');
    if (i === 1) {
      await p.tap('出发');
      await p.point(17);
      await p.tap('选人-1');
      await p.point(13);
    }
    if (i === 2) await p.tap('棋位-43');
    await shot('primary', 500);
    await p.enter(challenge);
    await p.until(has('确认'), 'accept challenge');
    await shot('invite-level');
    const devServer = await localPreview({ ids: [id], development: true });
    const dev = await phone(browser, id, {
      label: 'atlas',
      scale: 2,
      url: devServer.base + id + '/',
      offline: true,
    });
    try {
      await dev.enter();
      await dev.tap('设置');
      await shot('dev-settings', 260, dev);
      await dev.tap('开发工具');
      await shot('dev', 290, dev);
      await dev.tap('开启试用');
      await shot('trial', 280, dev);
      assert.deepEqual(dev.errors, []);
    } finally {
      await dev.clean();
      await devServer.close();
    }
    assert.deepEqual(p.errors, []);
    await save(path.join(dir, 'frames.json'), frames);
    console.log('CLUB_ATLAS_OK', id, Object.keys(frames).length);
  } catch (error) {
    await p.capture('error').catch(() => {});
    const s = await p.state().catch(() => null);
    console.error(
      'CLUB_ATLAS_FAILED',
      id,
      Object.keys(frames).at(-1),
      s?.screen,
      s?.text.slice(-9),
      p.errors,
    );
    throw error;
  } finally {
    await p.clean();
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
