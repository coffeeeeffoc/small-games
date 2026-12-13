import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chromium, expect } from '@playwright/test';
import {
  carromInput,
  assertCarromGameplay,
} from '../../../../apps/shell-web/scripts/game-checks/carrom-club.mjs';
import { createGame, chooseShot } from '../src/core.mjs';
import { FULL_POWER_PULL, WIDE_FULL_POWER_PULL } from '../src/aim.mjs';

async function checkAppearance(browser, entry) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
  try {
    await ctx.addInitScript(() => {
      globalThis.__COMPETITION_CONFIG__ = { game: 'carrom-club', platform: 'h5', enabled: false };
    });
    const page = await ctx.newPage();
    const { tap, state } = carromInput(page, true);
    const wallet = () => page.evaluate(async () => {
      const cc = await System.import('cc');
      const t = cc.director.getScene().getComponentInChildren('CarromTable');
      return { data: t.save.data.wallet, active: t.clubWallet.equipped, trial: t.trial };
    });
    await page.goto(entry);
    await tap('任务');
    await tap('每日签到');
    await expect.poll(async () => (await state()).wallet).toBe(30);
    await tap('‹');
    await tap('设置与规则');
    await tap('主题与转场');
    await tap('转场');
    await tap('预览横向滑页');
    assert.deepEqual((await state()).targets.map(t => t.name), ['返回设置']);
    await tap('返回设置');
    await tap('去商城横向滑页');
    assert.equal((await state()).screen, 'goodsDetail');
    assert.equal((await state()).wallet, 30);
    await tap('‹');
    await tap('预览默认翻页');
    await tap('返回设置');
    await tap('主题色');
    await tap('预览海盐青');
    await tap('返回设置');
    await tap('去商城海盐青');
    await tap('购买 · 30 金币');
    await expect.poll(async () => (await state()).wallet).toBe(0);
    assert.deepEqual((await wallet()).active, {});
    await tap('‹');
    await tap('使用海盐青');
    await tap('恢复跟随风格');
    await tap('使用海盐青');
    await expect.poll(async () => (await wallet()).active['主题色']).toBe('sea-glass');
    const original = await wallet();

    await page.goto(entry + '?dev=1');
    await tap('设置与规则');
    await tap('主题与转场');
    await tap('使用绯樱红');
    await tap('主题风格');
    await tap('使用青竹棋馆');
    await tap('转场');
    await tap('使用轻盈缩放');
    await expect.poll(async () => (await wallet()).active).toEqual({
      主题色: 'sakura', 主题风格: 'bamboo', 转场: 'zoom',
    });
    assert.deepEqual((await wallet()).data, original.data);
    await tap('恢复默认翻页');
    await tap('‹');
    await tap('开发调试');
    await tap('全部功能试玩  ·  开');
    await expect.poll(wallet).toEqual(original);
    await tap('‹');
    await tap('主题与转场');
    await tap('去商城绯樱红');
    assert.equal((await state()).wallet, 0);
  } finally {
    await ctx.close();
  }
}

async function checkRanks(page,ui) {
  const labels = () => page.evaluate(async () => {
    const cc = await System.import('cc');
    const table = cc.director.getScene().getComponentInChildren('CarromTable');
    return table.v.layer.getComponentsInChildren(cc.Label).map(l => l.string);
  });
  const tabs = async () => (await ui.state()).targets.filter(t => t.name.endsWith('榜'));
  const initial = await tabs();
  await ui.tap('关卡积分榜');
  assert.deepEqual(await tabs(), initial);
  assert.ok(!(await ui.state()).targets.some(t => /刷新|上一页|下一页/.test(t.name)));
  assert.ok((await labels()).includes('我的排名'));
  assert.equal((await ui.state()).screen, 'ranks');
  assert.ok((await labels()).includes('第 1 关 · 轻轻一击'));
  await ui.tap('上一关');
  assert.ok((await labels()).some(l => l.startsWith('第 120 关 · ')));
  await ui.tap('下一关');
  await ui.tap('下一章');
  assert.ok((await labels()).some(l => l.startsWith('第 13 关 · ')));
  await ui.tap('上一章');
  await ui.tap('下一关');
  await ui.tap('关卡用时榜');
  assert.ok((await labels()).includes('第 2 关 · 斜线入袋'));
  assert.ok((await labels()).includes('开局破阵 · 限 3 杆'));
  await expect.poll(() => page.evaluate(async () => {
    const cc = await System.import('cc');
    const data = cc.director.getScene().getComponentInChildren('CarromTable').social.rankData;
    return [data?.board,data?.levelId];
  }), {timeout:15000}).toEqual(['level-time','diagonal']);
  await ui.tap('对战积分榜');
  assert.ok(!(await ui.state()).targets.some(t => t.name === '下一关'));
}

// Controlled data, actual Cocos clipping, scrolling and touch routing.
async function checkLists(page, ui) {
  const labels = () => page.evaluate(async () => {
    const cc = await System.import('cc');
    return cc.director.getScene().getComponentsInChildren(cc.Label).map(l => l.string);
  });
  const probe = async name => (await ui.state()).targets.some(t => t.name === name);
  await page.evaluate(async () => {
    const cc = await System.import('cc');
    const t = cc.director.getScene().getComponentInChildren('CarromTable');
    const me = {id:'reader',name:'小禾',publicId:'1001'};
    const entries = Array.from({length:200}, (_,i) => ({
      id:'p'+i, name:'棋手'+(i+1), publicId:String(1100+i), value:120, rank:i+1,
    }));
    t.community.lobby = async () => ({
      me, announcements:[], online:[me], onlineCount:1,
      friends:entries.slice(0,25),
      publicMessages:entries.slice(0,25).map(p => ({
        ...p, playerId:p.id, text:'来我的棋桌 ABCDEF123456', roomCode:'ABCDEF123456',
      })),
      inbox:entries.slice(0,50).map(p => ({
        ...p, playerId:p.id, recipientId:me.id, text:'来一局吗？', createdAt:1,
      })),
    });
    t.originalRanks = t.community.rankings;
    t.community.rankings = async () => ({board:'progress', entries, me:{...me,value:2,rank:206}});
    await t.reloadLobby(true);
  });
  await ui.tap('在线玩家');
  assert.equal((await labels()).filter(l => l === '我').length, 1);
  assert.equal(await probe('小禾#1001'), false);
  await ui.tap('关闭');
  for (const screen of ['棋友','对局大厅','消息大厅']) {
    await ui.tap(screen);
    assert.ok(await probe('棋手1#1100'));
    assert.ok(!(await ui.state()).targets.some(t => /上一页|下一页/.test(t.name)));
    await ui.stroke({x:180,y:590},{x:180,y:365});
    assert.equal(await probe('棋手1#1100'),false);
    assert.equal((await ui.state()).socialPanel,null);
    if (screen === '对局大厅') continue;
    if (screen === '消息大厅') {
      await ui.tap('对局大厅');
      assert.equal(await probe('棋手1#1100'),false);
      await ui.tap('刷新留言');
      await expect.poll(() => probe('棋手1#1100')).toBe(true);
    }
    await ui.tap('‹');
  }
  const transitions = await page.evaluate(async () => {
    const cc = await System.import('cc');
    const t = cc.director.getScene().getComponentInChildren('CarromTable');
    const initial = t.save.data.reduced;
    t.go('rooms');
    const normal = t.v.flight?.duration;
    t.v.finishTransition();
    t.go('lobby', true);
    const tab = t.v.transitioning;
    t.save.data.reduced = true;
    t.go('rooms', true);
    const reverse = t.v.transitioning;
    t.back();
    const reduced = t.v.flight?.duration;
    t.v.advanceTransition(.04);
    const fading = t.v.transitioning && !t.v.host.getChildByName('球房视角');
    t.v.finishTransition();
    t.save.data.reduced = initial;
    return { initial, normal, tab, reverse, reduced, fading };
  });
  assert.equal(transitions.initial, false);
  assert.ok(transitions.normal > .38 && transitions.reduced > 0 && transitions.fading);
  assert.ok(!transitions.tab && !transitions.reverse);
  await ui.tap('消息');
  assert.equal(await probe('棋手1#1100'), true);
  await ui.stroke({x:199,y:552},{x:199,y:218});
  assert.equal((await ui.state()).socialPanel,'mail');
  assert.equal(await probe('棋手1#1100'), false);
  await ui.tap('关闭');
  await ui.tap('排行榜');
  assert.ok((await labels()).includes('第 206 名'));
  assert.ok((await ui.state()).targets.length < 22);
  await ui.stroke({x:179,y:220},{x:290,y:220});
  assert.equal((await ui.state()).socialPanel,null);
  await ui.stroke({x:225,y:643},{x:225,y:175});
  assert.equal(await probe('棋手1#1100'), false);
  assert.equal((await ui.state()).socialPanel,null);
  await page.evaluate(async () => {
    const cc = await System.import('cc');
    const t = cc.director.getScene().getComponentInChildren('CarromTable');
    t.social.list.move(20000);
    t.community.rankings = t.originalRanks;
    delete t.originalRanks;
  });
  assert.ok(await probe('棋手200#1299'));
  assert.ok((await labels()).includes('第 206 名'));
  await ui.tap('棋手200#1299');
  await ui.tap('关闭');
  assert.ok(await probe('棋手200#1299'));
  await ui.tap('‹');
}

// Exercise publish, replacement and withdrawal without changing the live operations database.
async function checkAnnouncements(page,ui) {
  const publish = announcements => page.evaluate(async notices => {
    const cc = await System.import('cc');
    const table = cc.director.getScene().getComponentInChildren('CarromTable');
    if (!table.community.enabled) table.originalLobby = table.community.lobby;
    table.community.enabled = true;
    table.community.lobby = async () => ({me:{id:'reader',name:'棋手'},announcements:notices});
    await table.reloadLobby(true);
  },announcements);
  const hasNotice = async () => (await ui.state()).targets.some(t => t.name === '棋社公告');
  assert.equal(await hasNotice(), false);
  const item = {id:'club',title:'棋社赛程',body:'周末开赛',startsAt:1};
  const blank = [{...item,title:'  '},{...item,body:'  '}];
  await publish(blank);
  assert.equal(await hasNotice(), false);
  await publish([...blank,item]);
  assert.equal(await hasNotice(), true);
  await ui.tap('棋社公告');
  assert.deepEqual((await ui.state()).targets.map(t => t.name), ['刷新','关闭','棋社赛程']);
  await ui.tap('棋社赛程');
  assert.equal((await ui.state()).socialPanel, 'bulletin');
  // Simulate the published message and the wallet port, leaving the test service untouched.
  await page.evaluate(async () => {
    const cc=await System.import('cc');
    const t=cc.director.getScene().getComponentInChildren('CarromTable');
    t.originalWallet=t.community.wallet;
    t.networkWallet={...t.save.data.wallet,receipts:[],balance:0};
    t.community.wallet=async (action,id)=>{
      if (action!=='claim' || id!=='club') throw Error('Unexpected claim');
      return {wallet:{...t.networkWallet,receipts:['bulletin:club'],balance:30},serverNow:Date.now(),message:'补偿到账 · +30 金币'};
    };
  });
  const canClaim = async () => (await ui.state()).targets.some(t=>t.name==='领取补偿');
  await publish([{...item,title:'维护结束',coins:0,compensation:{coins:30,claimUntil:Date.now()-1}}]);
  assert.equal(await canClaim(),false);
  await publish([{...item,title:'维护结束',coins:30,compensation:{coins:30,claimUntil:Date.now()+86400000}}]);
  await ui.tap('领取补偿');
  await expect.poll(async()=>(await ui.state()).wallet).toBe(30);
  await expect.poll(canClaim).toBe(false);
  await page.evaluate(async()=>{
    const cc=await System.import('cc');
    const t=cc.director.getScene().getComponentInChildren('CarromTable');
    t.community.wallet=t.originalWallet;
    delete t.originalWallet;
    t.networkWallet=null;
  });
  await publish([{...item,title:'活动变更',body:'本周日开赛'}]);
  await ui.tap('返回');
  assert.ok((await ui.state()).targets.some(t => t.name === '活动变更'));
  await ui.tap('活动变更');
  await publish([]);
  assert.equal((await ui.state()).socialPanel, null);
  assert.equal(await hasNotice(), false);
  await checkLists(page, ui);
  await page.evaluate(async () => {
    const cc = await System.import('cc');
    const table = cc.director.getScene().getComponentInChildren('CarromTable');
    table.community.enabled = false;
    table.community.lobby = table.originalLobby;
    delete table.originalLobby;
    table.lobbyData = null;
    table.render();
  });
}

async function checkTableSounds(page) {
  const samples = await page.evaluate(async () => {
    const cc = await globalThis.System.import('cc');
    const table = cc.director.getScene().getComponentInChildren('CarromTable');
    const played = [];
    const original = table.audio.playOneShot;
    const savedEffects = table.effects;
    const settings = table.save.data;
    const saved = [settings.legacy.sound, settings.reduced, table.prevSound];
    table.audio.playOneShot = (clip) => played.push(clip.name);
    function sample(events) {
      table.prevSound = 0;
      table.effects = [];
      table.game.events.push(...events.map(e => ({ x: 100, y: 100, ...e })));
      table.feedback();
      return [played.splice(0), table.effects.map(effect => effect.type)];
    }
    try {
      settings.legacy.sound = true;
      settings.reduced = false;
      const bank = sample([{ type: 'wall' }]);
      const scratch = sample([{ type: 'collision' }, { type: 'pocket', kind: 'striker' }]);
      const ice = sample([{ type: 'ice' }, { type: 'collision' }]);
      settings.legacy.sound = false;
      settings.reduced = true;
      return [bank, scratch, ice, sample([{ type: 'pocket', kind: 'white' }])];
    } finally {
      [settings.legacy.sound, settings.reduced, table.prevSound] = saved;
      table.effects = savedEffects;
      table.audio.playOneShot = original;
    }
  });
  assert.deepEqual(samples, [
    [['cushion'], []],
    [['scratch'], ['collision', 'scratch']],
    [['ice'], ['ice', 'collision']],
    [[], []],
  ]);
}

// Some touch hosts deliver a new finger position in touchend without a final touchmove.
async function checkReleaseDirection(page, ui) {
  const { board } = await ui.state();
  const center = await ui.point(board.x + board.size * 0.5, board.y + board.size * 0.79);
  const bottom = await ui.point(board.x + board.size * 0.5, board.y + board.size);
  const boardPixels = (bottom.y - center.y) / 0.21;
  assert.ok(center.y + boardPixels * 0.373 < (await page.locator('#GameCanvas').boundingBox()).height);
  const result = await page.evaluate(async ({ center, boardPixels }) => {
    const cc = await globalThis.System.import('cc');
    const table = cc.director.getScene().getComponentInChildren('CarromTable');
    const canvas = document.getElementById('GameCanvas');
    const nextFrame = () => new Promise((resolve) => cc.director.once(cc.Director.EVENT_AFTER_DRAW, resolve));
    function send(type, dx, dy) {
      const touch = new Touch({
        identifier: 48, target: canvas, clientX: center.x + dx, clientY: center.y + dy,
        pageX: center.x + dx, pageY: center.y + dy,
      });
      const active = type === 'touchend' ? [] : [touch];
      canvas.dispatchEvent(new TouchEvent(type, {
        bubbles: true, cancelable: true, changedTouches: [touch], touches: active, targetTouches: active,
      }));
    }
    send('touchstart', 16, 0);
    await nextFrame();
    send('touchmove', 0, 44);
    await nextFrame();
    await nextFrame();
    const guide = table.v.rays.cue.root.angle, pull = table.v.rays.pull.root.angle;
    const powers = [], meters = [];
    for (const fraction of [0.207, 0.3, 0.373]) {
      send('touchmove', 0, fraction * boardPixels);
      await nextFrame();
      powers.push(table.hold.gesture.shot.power);
      const { root, cap, bands, length } = table.v.rays.pull;
      if (length < 300 || table.v.rail.active) throw Error('Power guide blocked by the rail');
      const lit = bands.filter(b => b.fill.activeInHierarchy);
      meters.push([root.activeInHierarchy,lit.length,lit[0]?.fill.scale.x,cap.position.x/length,bands.indexOf(lit[0])]);
    }
    send('touchend', 32, 48);
    await nextFrame();
    const { vx, vy } = table.game.striker;
    return { guide, pull, powers, meters, visible:table.v.rays.pull.root.activeInHierarchy, shots: table.game.shots, vx, vy };
  }, { center, boardPixels });
  expect(result.guide).toBeCloseTo(90, 1);
  expect(result.pull).toBeCloseTo(-90, 1);
  assert.ok(result.powers[0] > 0.4 && result.powers[0] < 0.5);
  assert.ok(result.powers[1] > 0.7 && result.powers[1] < 0.8);
  assert.equal(result.powers[2], 1);
  result.meters.forEach(([visible,count,fill,cap,band],i) => {
    assert.equal(visible,true);
    assert.equal(count,1);
    assert.equal(band,i);
    expect(fill).toBeCloseTo(result.powers[i],4);
    expect(cap).toBeCloseTo(result.powers[i],4);
  });
  assert.equal(result.visible,false);
  assert.equal(result.shots, 1);
  assert.ok(result.vx < 0 && result.vy < 0);
  expect(result.vx / result.vy).toBeCloseTo(32 / 48, 2);
}

const server = spawn(
  process.execPath,
  ['server.mjs', '--dist', '--port', '49373', '--host', '127.0.0.1'],
  { cwd: new URL('../', import.meta.url), stdio: ['ignore', 'pipe', 'inherit'] },
);
await Promise.race([
  once(server.stdout, 'data'),
  once(server, 'exit').then(() => {
    throw Error('Preview server unavailable');
  }),
]);
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  args: ['--enable-unsafe-swiftshader'],
});
try {
  for (const [width, height, mobile] of [
    [320, 640, true],
    [390, 844, true],
    [844, 390, false],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width, height },
      reducedMotion: 'reduce',
      hasTouch: mobile,
      isMobile: mobile,
      deviceScaleFactor: 1,
    });
    const offlineEconomy = width === 390;
    if (offlineEconomy) await checkAppearance(browser, process.env.CARROM_TEST_URL || 'http://127.0.0.1:49373');
    if (offlineEconomy) await ctx.addInitScript(() => {
      globalThis.__COMPETITION_CONFIG__ = {game:'carrom-club', platform:'h5', enabled:false};
    });
    const page = await ctx.newPage(),
      errors = [];
    page.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    const entry = process.env.CARROM_TEST_URL || 'http://127.0.0.1:49373';
    await page.goto(entry);
    const ui = carromInput(page, mobile);
    const checkCleanTable = async () => {
      const state = await ui.state();
      assert.equal(state.screen,'play');
      assert.ok(!state.targets.some(t => ['在线玩家','我的信箱','棋友','消息','棋社公告'].includes(t.name)));
    };
    await assertCarromGameplay(page, mobile);
    await checkCleanTable();
    assert.equal((await ui.state()).turnCue.target, '我方 · 白子');
    await ui.tap('返回主页');
    await ui.tap('继续棋局');
    await checkCleanTable();
    assert.ok((await ui.state()).shots >= 1);
    await ui.tap('返回主页');
    await ui.tap('选择玩法');
    await ui.tap('自由练习');
    await checkCleanTable();
    await expect.poll(async () => (await ui.state()).score).toContain('自由练习');
    if (!mobile) await checkTableSounds(page);
    if (mobile) await checkReleaseDirection(page, ui);
    await ui.tap('设置与规则');
    await ui.tap('声音  ·  开启');
    await ui.tap('声音  ·  关闭');
    await ui.tap('‹');
    await ui.tap('返回主页');
    await ui.tap('继续棋局');
    await checkCleanTable();
    assert.ok((await ui.state()).shots >= 1);
    await ui.tap('返回主页');
    await ui.tap('我的会所');
    assert.deepEqual((await ui.state()).targets.map(t => t.name).filter(n => n !== '修改昵称'), ['‹']);
    await ui.tap('‹');
    await ui.tap('任务');
    await ui.tap('每日签到');
    await expect.poll(async () => (await ui.state()).wallet).toBe(30);
    await ui.tap('每日签到');
    await ui.tap('‹');
    await ui.tap('转盘');
    await ui.tap('奖品概率');
    await ui.tap('返回转盘');
    const waitForReward = async () => {
      await expect.poll(async () =>
        (await ui.state()).targets.some(t => t.name === '收下奖励'), { timeout: 20000 }).toBe(true);
      const landing = await page.evaluate(async () => {
        const cc = await System.import('cc');
        const table = cc.director.getScene().getComponentInChildren('CarromTable');
        const rotor = table.v.layer.getChildByName('幸运转盘').getChildByName('奖盘');
        return { angle: rotor.angle, index: table.clubWallet.lastPrize.index };
      });
      assert.equal(Math.round((landing.angle + 360) % 360), landing.index * 45);
      assert.ok(!(await ui.state()).targets.some(t => ['中心抽奖', '金币转盘', '今日抽奖'].includes(t.name)));
    };
    await ui.tap('今日抽奖');
    await waitForReward();
    await expect.poll(async () => (await ui.state()).status).toContain('获得');
    const afterFree=(await ui.state()).wallet;
    assert.ok(afterFree>=30);
    await ui.tap('收下奖励');
    if (offlineEconomy) {
      await ui.tap('金币转盘');
      await waitForReward();
      const spin = () => page.evaluate(async () => {
        const cc = await System.import('cc');
        const wallet = cc.director.getScene().getComponentInChildren('CarromTable').clubWallet;
        return { paid: wallet.paidSpins, coins: wallet.lastPrize?.coins };
      });
      await expect.poll(async () => (await spin()).paid).toBe(1);
      assert.equal((await ui.state()).wallet, afterFree - 30 + (await spin()).coins);
      await ui.tap('收下奖励');
    }
    await ui.tap('中奖记录');
    await ui.tap('返回转盘');
    const afterSpin=(await ui.state()).wallet;
    await ui.tap('‹');
    await ui.tap('商城');
    assert.equal((await ui.state()).screen, 'shop');
    if (offlineEconomy) {
      await ui.tap('转场');
      for (const title of ['无转场', '柔和淡出', '横向滑页', '轻盈缩放']) {
        await ui.tap(title);
        await ui.tap('预览转场');
        assert.deepEqual((await ui.state()).targets.map(t => t.name), ['返回详情']);
        await ui.tap('返回详情');
        await ui.tap('‹');
        assert.equal((await ui.state()).wallet, afterSpin);
      }
      await ui.tap('主题');
      for (const title of ['海盐青', '星辉剧场', '青竹棋馆']) {
        await ui.tap(title);
        await ui.tap('全屏查看');
        assert.deepEqual((await ui.state()).targets.map(t => t.name), ['返回详情']);
        await ui.tap('返回详情');
        await ui.tap('查看当前');
        await ui.tap('查看试穿');
        await ui.tap('‹');
        assert.equal((await ui.state()).wallet, afterSpin);
      }
    }
    await ui.tap('‹');
    const home = await ui.state();
    assert.equal(home.screen, 'home');
    assert.equal(home.targets.filter((target) => target.name === '对局大厅').length, 1);
    assert.equal(home.targets.filter((target) => target.name === '我的会所').length, 1);
    const destinations = {
      '对局大厅': 'rooms', '棋友': 'contacts', '排行榜': 'ranks',
      '商城': 'shop', '背包': 'bag', '转盘': 'wheel', '任务': 'tasks', '我的会所': 'club',
    };
    for (const [name, panel] of [['在线玩家','online'], ['消息','mail']]) {
      await ui.tap(name);
      assert.equal((await ui.state()).screen, 'home');
      assert.equal((await ui.state()).socialPanel, panel);
      assert.ok(!(await ui.state()).targets.some(t => /^查看(在线玩家|我的信箱|棋社公告)$/.test(t.name)));
      await ui.tap('关闭');
      assert.equal((await ui.state()).socialPanel, null);
    }
    for (const [name, destination] of Object.entries(destinations)) {
      await ui.tap(name);
      assert.equal((await ui.state()).screen, destination);
      if (destination === 'shop') {
        await ui.tap('向右翻');
        await ui.tap('向左翻');
      }
      if (['contacts','rooms','club'].includes(destination)) {
        assert.ok(!(await ui.state()).targets.some(t => ['在线棋手','在线玩家','我的信箱','棋友与申请'].includes(t.name)));
      }
      if (destination === 'ranks' && !offlineEconomy) await checkRanks(page,ui);
      await ui.tap('‹');
      assert.equal((await ui.state()).screen, 'home');
      assert.ok((await ui.state()).targets.some((t) => t.name === '消息'));
    }
    if (offlineEconomy) await checkAnnouncements(page,ui);
    await ui.tap('选择玩法');
    await ui.tap('同机对战');
    await ui.tap('家庭抢子');
    await ui.tap('3 人');
    await ui.tap('同机轮流');
    await checkCleanTable();
    await expect.poll(async () => (await ui.state()).score).toContain('玩家3');
    assert.deepEqual((await ui.state()).turnCue, {
      actor: '玩家1出杆',
      seat: 0,
      target: '黑白均可打',
      color: '',
    });
    await ui.tap('返回主页');
    await ui.tap('选择玩法');
    await ui.tap('机关挑战');
    await ui.tap('冰封棋阵');
    await checkCleanTable();
    await expect.poll(async () => (await ui.state()).score).toContain('/ 8 杆');
    await ui.tap('返回主页');
    await ui.tap('关卡挑战');
    // Exercise the real result UI against a controlled reward port.
    if (offlineEconomy)
      await page.evaluate(() => {
        const outcomes = ['dismissed', 'failed', 'completed'];
        globalThis.SmallGamesRewardAds = {
          available: true,
          cancel() {},
          async offer({ id }) {
            if (id !== 'carrom-bonus') throw Error('Unexpected reward placement');
            return { status: outcomes.shift() };
          },
        };
      });
    await ui.tap('1   轻轻一击');
    await checkCleanTable();
    const shot = chooseShot(createGame('first-touch')),
      s = await ui.state(),
      b = s.board;
    assert.equal(shot.x, s.knobPosition, 'first lesson should be playable without positioning');
    // Mouse input lands on whole screen pixels. Use the actual baseline position
    // and pick a representable pull direction through the planned contact point.
    const placed=s.knobPosition;
    const from={x:b.x+b.size*placed/1000,y:b.y+b.size*0.79};
    const dx=shot.x+shot.dx-placed,dy=shot.dy;
    const origin=await ui.point(0,0), unit=await ui.point(100,0);
    const px=(unit.x-origin.x)/100;
    const fullPowerPull = mobile ? FULL_POWER_PULL : WIDE_FULL_POWER_PULL;
    const pull = 12 + (fullPowerPull - 12) * Math.pow(shot.power, 1 / 1.35);
    const normalLength = (b.size * px * pull) / 1000;
    const yMin=Math.ceil(normalLength*Math.abs(dy)/Math.hypot(dx,dy));
    let best={x:0,y:0,error:Infinity};
    for(let y=yMin;y<=yMin+14;y++){
      const x=Math.round(y*dx/dy);
      const error=Math.abs(x/y-dx/dy);
      if(error<best.error)best={x,y,error};
    }
    await ui.stroke(from,{x:from.x+best.x/px,y:from.y+best.y/px});
    await expect.poll(async () => (await ui.state()).screen, { timeout: 15000 }).toBe('result');
    await expect.poll(async () => (await ui.state()).wallet).toBe(afterSpin+10);
    const clear = await ui.state();
    if (width === 390 && process.env.CARROM_RESULT_SCREENSHOT)
      await page.screenshot({path:process.env.CARROM_RESULT_SCREENSHOT});
    assert.equal(clear.result.title, '清台成功');
    assert.equal(clear.result.stars, 3);
    assert.match(clear.result.reward, /10 金币/);
    assert.match(clear.result.detail, /三星达成/);
    assert.equal(clear.layoutWidth, mobile ? 390 : 740);
    if (offlineEconomy) {
      for (const expected of [afterSpin+10, afterSpin+10, afterSpin+20]) {
        await ui.tap('额外 10 金币');
        await expect.poll(async () => (await ui.state()).wallet).toBe(expected);
      }
      assert.ok(!(await ui.state()).targets.some((t) => t.name === '额外 10 金币'));
      assert.match((await ui.state()).result.reward, /20 金币/);
    }
    await ui.tap('挑战下一关');
    await expect.poll(async () => (await ui.state()).score).toContain('剩 2 白子');
    assert.equal((await ui.state()).shots, 0);
    await ui.tap('返回主页');
    await page.reload();
    await expect
      .poll(async () => (await ui.state())?.wallet, { timeout: 60000 })
      .toBe(afterSpin+(offlineEconomy ? 20 : 10));
    await ui.tap((await ui.state()).targets.some(t => t.name === '选择玩法') ? '选择玩法' : '开始对局');
    await ui.tap('无尽模式');
    await checkCleanTable();
    assert.equal((await ui.state()).guideVisible, true);
    await page.evaluate(() => {
      const outcomes = ['dismissed', 'failed', 'completed'];
      globalThis.SmallGamesRewardAds = {
        available: true,
        cancel() {},
        async offer({ id }) {
          if (id !== 'carrom-guide') throw Error('Unexpected guide placement');
          return { status: outcomes.shift() };
        },
      };
    });
    await ui.tap('设置与规则');
    for (const visible of [false, false, true]) {
      await ui.tap('球路提示  ·  关闭');
      await expect.poll(async () => (await ui.state()).guideVisible).toBe(visible);
    }
    await ui.tap('球路提示  ·  开启');
    await ui.tap('球路提示  ·  关闭');
    assert.equal((await ui.state()).guideVisible, true);
    await ui.tap('操作与规则');
    await ui.tap('‹');
    await ui.tap('‹');
    const endless = await ui.state(),
      board = endless.board;
    const base = { x: board.x + board.size * 0.5, y: board.y + board.size * 0.79 };
    const track = endless.cancelZone;
    await page.evaluate(() => {
      globalThis.cueVibrations = 0;
      Object.defineProperty(navigator, 'vibrate', {
        configurable: true,
        value: () => {
          globalThis.cueVibrations++;
          return true;
        },
      });
    });
    const meterVisible = () => page.evaluate(async () => {
      const cc = await System.import('cc');
      return cc.director.getScene().getComponentInChildren('CarromTable').v.rays.pull.root.activeInHierarchy;
    });
    if (!mobile) {
      const start = await ui.point(base.x,base.y), end = await ui.point(base.x,base.y+board.size*.18);
      const cancel = await ui.point(track.x+track.w/2,track.y+track.h/2);
      await page.mouse.move(start.x,start.y);
      await page.mouse.down();
      await page.mouse.move(end.x,end.y);
      await expect.poll(meterVisible).toBe(true);
      await page.mouse.move(cancel.x,cancel.y);
      await expect.poll(meterVisible).toBe(false);
      await page.mouse.move(end.x,end.y);
      await expect.poll(meterVisible).toBe(true);
      await page.mouse.move(cancel.x,cancel.y);
      await page.mouse.up();
    } else {
      await ui.stroke(base,{x:base.x,y:base.y+board.size*.18},true);
    }
    await ui.stroke(base, { x: track.x + track.w / 2, y: track.y + track.h / 2 });
    await expect.poll(meterVisible).toBe(false);
    assert.equal((await ui.state()).shots, 0);
    assert.equal(await page.evaluate(() => globalThis.cueVibrations), 0);
    for (let miss = 1; miss <= 2; miss++) {
      await ui.stroke(base, { x: base.x - board.size * 0.1, y: base.y });
      await expect.poll(async () => (await ui.state()).shots).toBe(miss);
      await expect.poll(async () => (await ui.state()).phase).toBe(miss === 2 ? 'over' : 'ready');
      if (miss === 1) assert.match((await ui.state()).status, /再空一杆/);
    }
    await expect.poll(async () => (await ui.state()).screen).toBe('result');
    assert.equal((await ui.state()).result.title, '0 分');
    assert.equal(await page.evaluate(() => globalThis.cueVibrations), 0);
    await ui.tap('再来一局');
    await expect.poll(async () => (await ui.state()).screen).toBe('play');
    assert.equal((await ui.state()).shots, 0);
    await ui.tap('返回主页');
    await page.goto(entry + '?dev=1');
    await ui.tap('设置与规则');
    const setSlider = async (name, fraction) => {
      const track = (await ui.state()).targets.find((t) => t.name === name);
      const y = track.y + track.h / 2;
      await ui.stroke({ x: track.x + track.w / 2, y }, { x: track.x + track.w * fraction, y });
    };
    await ui.tap('击球手感');
    await setSlider('力度灵敏度', 0.75);
    await setSlider('旋转灵敏度', 0.85);
    const tuned = (await ui.state()).controls;
    assert.ok(
      tuned.power >= 161 && tuned.power <= 164 && tuned.rotation >= 176 && tuned.rotation <= 179,
    );
    await page.reload();
    await ui.tap('设置与规则');
    assert.deepEqual((await ui.state()).controls, tuned);
    await ui.tap('开发调试');
    await ui.tap('引导线长度');
    await setSlider('母球引导线', 0);
    await setSlider('子球引导线', 1);
    assert.equal((await ui.state()).controls.cue, 0);
    assert.equal((await ui.state()).controls.object, 100);
    await ui.tap('‹');
    await ui.tap('全部功能试玩  ·  开');
    await ui.tap('解锁全部关卡  ·  关');
    await ui.tap('模拟广告球路权益  ·  关');
    await page.evaluate(async () => {
      console.info('棋桌测试');
      await fetch('./favicon.svg?probe=1');
    });
    await ui.tap('控制台');
    await ui.tap('刷新');
    await ui.tap('‹');
    await ui.tap('接口请求');
    await ui.tap('刷新');
    await ui.tap('‹');
    await ui.tap('‹');
    await ui.tap('‹');
    await ui.tap('关卡挑战');
    await ui.tap('3   左右开弓');
    if (!offlineEconomy) {
      await ui.tap('返回主页'); await ui.tap('商城');
      await ui.tap('装饰'); await ui.tap('向右翻'); await ui.tap('珊瑚珠边');
      const beforePurchase = (await ui.state()).wallet;
      if ((await ui.state()).targets.some(t => t.name === '购买 · 35 金币')) {
        await ui.tap('购买 · 35 金币');
        await expect.poll(async () => (await ui.state()).wallet).toBe(beforePurchase - 35);
      }
      const frameVisible = () => page.evaluate(async () => {
        const cc=await System.import('cc');
        const t=cc.director.getScene().getComponentInChildren('CarromTable');
        return t.v.layer.getComponentsInChildren(cc.Sprite).some(sp=>sp.spriteFrame===t.v.frames.get('item-coral-frame'));
      });
      assert.equal(await frameVisible(),true);
      await ui.tap('装备');
      await expect.poll(async () => (await ui.state()).targets.some(t => t.name === '卸下')).toBe(true);
      await ui.tap('‹');
      const worn = () => page.evaluate(async () => {
        const cc = await System.import('cc');
        return cc.director.getScene().getComponentInChildren('CarromTable').clubWallet.equipped['装饰'] || '';
      });
      assert.equal(await worn(), 'coral-frame');
      await ui.tap('‹');
      assert.equal(await frameVisible(),true);
      await ui.tap('背包');
      await ui.tap('珊瑚珠边'); await ui.tap('卸下');
      await expect.poll(worn).toBe('');
      assert.equal(await frameVisible(),false);
    }
    assert.deepEqual(errors, []);
    console.log(
      width +
        'x' +
        height +
        ' passed: input, cancel, pause, economy, three seats, ice, solved level, save.',
    );
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
