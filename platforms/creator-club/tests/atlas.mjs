// Render review pages from screenshots and their normalized touch lists.
// The generated HTML and sprite are portable, with no backend dependency.
import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { startBrowser, profile } from './phone.mjs';
import { clubGames, gameRoot, repo, json } from '../stage.mjs';

function groups(i) {
  return [
    [
      '首页',
      'home 首页',
      'profile 个人资料',
      'name 修改昵称',
      'settings 设置',
      'help 玩法说明',
      'evening 主题首页',
    ],
    [
      '挑战',
      'levels 关卡挑战',
      i === 2 ? 'quick 组合战术' : 'quick 短局试炼',
      'challenge 开局',
      ...(i === 0
        ? ['turn 移动', 'selected 切换队员']
        : i === 1
          ? ['street-start 开始追赶', 'street-turn 更换队员']
          : ['selected 选中棋子', 'turn 提示']),
      'result 结算',
      'invite-level 接受关卡',
    ],
    [
      '玩法',
      'primary ' + ['小镇巡逻', '街区挑战', '十字路口'][i],
      'setup 模式选择',
      'bot 人机对战',
      'local 同机对战',
      'pause 暂停',
      'duel 联机对战',
    ],
    [
      '好友',
      'online 在线玩家',
      'member 名片',
      'requests 好友申请',
      'friends 好友列表',
      'dm 私聊',
      'emotes 对局表情',
    ],
    [
      '消息',
      'chat 消息大厅',
      'draft 写消息',
      'stickers 聊天表情',
      'mail 信箱',
      'notice 公告详情',
      'claimed 补偿到账',
      'inbox 私信与邀请',
      'letter 私信详情',
    ],
    [
      '对局',
      'rooms 对局大厅',
      'join 输入房号',
      'create 创建房间',
      'password 设置密码',
      'empty-room 邀请好友',
      'room 好友到场',
      'matching 随机匹配',
      'public-room 公开房',
      'broadcast 发布确认',
      'public-card 加入邀请',
    ],
    [
      '装扮',
      'store 商城',
      'store2 更多装扮',
      ...(i === 1 ? ['store3 在售特效', 'store4 更多转场'] : []),
      'theme 夜色主题',
      'night 场景预览',
      'buy 确认购买',
      'equip 装备',
      'bag 背包',
      'palette 主题色',
      'sea-glass 海盐青',
      'sakura 绯樱红',
      'daylight 暖色主题',
      'dawn 暖色场景',
      'skins 角色皮肤',
      'costume 造型预览',
      'portrait 头像',
      'laurel 装饰',
      'slide 横向滑页',
      'zoom 轻盈缩放',
      'dissolve 柔和淡入',
      'pack 表情包',
      'bloom 金色星芒',
      'particles 冰蓝流光',
    ],
    [
      '奖励',
      'tasks 任务列表',
      'wheel 幸运转盘',
      'pool 奖池明细',
      'prize 转盘奖励',
      'history 转盘记录',
    ],
    [
      '排行',
      'board0 闯关进度',
      'board1 关卡高分',
      'board2 关卡速通',
      'board3 对战积分',
      'board4 对战胜率',
    ],
    ['开发', 'dev-settings 开发版设置', 'dev 开发工具', 'trial 开启试用'],
  ];
}
function route(page, key, i) {
  const global = {
    个人资料: 'profile',
    开始: 'primary',
    开始游戏: 'primary',
    选关: 'levels',
    指定关卡: 'levels',
    战术题: 'levels',
    选择关卡: 'levels',
    设置: 'settings',
    金币: 'tasks',
    改昵称: 'name',
    玩法帮助: 'help',
    玩法: 'setup',
    关卡挑战: 'levels',
    任务列表: 'tasks',
    每日任务: 'tasks',
    转盘: 'wheel',
    幸运转盘: 'wheel',
    去转盘: 'wheel',
    排行: 'board0',
    排行榜: 'board0',
    装扮商城: 'store',
    商城: 'store',
    去商城: 'store',
    背包: 'bag',
    我的背包: 'bag',
    好友列表: 'friends',
    邀请好友: 'friends',
    好友约战: 'friends',
    在线: 'online',
    申请: 'requests',
    已发出: 'requests',
    写消息: 'draft',
    输入房号: 'join',
    私聊: 'dm',
    回复: 'dm',
    约战: 'empty-room',
    大厅消息: 'mail',
    消息大厅: 'chat',
    信箱: 'mail',
    私信与邀请: 'inbox',
    公告与补偿: 'mail',
    对局大厅: 'rooms',
    公开房: 'public-room',
    大厅邀请: 'broadcast',
    入场: 'room',
    未读私信: 'inbox',
    分享关卡: 'invite-level',
    设置密码: 'password',
    创建房间: 'create',
    加入: 'room',
    随机匹配: 'matching',
    退出房间: 'rooms',
    准备: 'duel',
    选人: 'street-turn',
    出发: 'street-start',
    暂停: 'pause',
    返回首页: 'home',
    重新开始: 'challenge',
    继续游戏: '@back',
    加好友: 'friends',
    同意: 'friends',
    婉拒: 'online',
    名片: 'member',
    榜单名片: 'profile',
    收起: 'duel',
    返回: '@back',
    试炼: 'quick',
    关卡1: 'challenge',
    关卡7: 'primary',
    下一关: 'primary',
    重玩: 'challenge',
    再来一局: 'challenge',
    同机双人: 'local',
    同机对战: 'local',
    同屏对战: 'local',
    人机对战: page === 'setup' ? 'bot' : 'setup',
    表情: page === 'duel' ? 'emotes' : 'stickers',
    消息: 'letter',
    你好: 'chat',
    取消: '@back',
    转动: 'prize',
    奖池明细: 'pool',
    转盘记录: 'history',
    查看转盘记录: 'history',
    奖品概率: 'pool',
    装备: 'evening',
    卸下: 'home',
    预览场景: page === 'daylight' ? 'dawn' : 'night',
    收起预览: 'theme',
    购买: page === 'theme' ? 'buy' : null,
    领取补偿: 'claimed',
    主题: 'theme',
    主题色: 'palette',
    去做任务: 'tasks',
    '商品-dusk': page === 'bag' ? 'equip' : 'theme',
    '商品-dawn': 'daylight',
    '商品-costume': 'costume',
    '商品-slide': 'slide',
    '商品-tea-stickers': 'pack',
    '商品-ice-spark': 'particles',
    转场: 'slide',
    皮肤: 'skins',
    特效: 'particles',
    开发工具: 'dev',
    开启试用: 'trial',
    退出试用: 'dev',
    查看关卡: 'levels',
    装扮试穿: 'store',
  };
  for (const item of ['portrait', 'laurel', 'bloom', 'sea-glass', 'sakura', 'zoom', 'dissolve']) {
    if (key === '商品-' + item) return item;
  }
  if (page === 'store' && key === '下一页') return 'store2';
  if (page === 'store2' && key === '上一页') return 'store';
  if (page === 'store2' && key === '下一页') return 'store3';
  if (page === 'store3' && key === '上一页') return 'store2';
  if (page === 'store3' && key === '下一页') return 'store4';
  if (page === 'store4' && key === '上一页') return 'store3';
  if (key === '确认' && page === 'join') return 'room';
  if (key === '确认' && page === 'draft') return '@back';
  if ((key === '巡逻' || key === '挑战') && page === 'quick') return 'levels';
  if (key === '约战' && page === 'public-room') return 'friends';
  if (key === '返回' && page === 'invite-level') return 'home';
  if (key === '准备' && ['empty-room', 'public-room'].includes(page)) return 'room';
  if (key === '消息' && page === 'public-card') return null;
  if (key === '收起预览' && page === 'dawn') return 'daylight';
  if (key.startsWith('申请 ')) return 'requests';
  if (key === '取消匹配' || key === '房间列表') return 'rooms';
  if (key === '确认')
    return page === 'broadcast'
      ? 'public-card'
      : page === 'invite-level'
        ? 'challenge'
        : page === 'name'
          ? 'profile'
          : page === 'password'
            ? 'empty-room'
            : page === 'buy'
              ? 'equip'
              : null;
  if (key === '好友')
    return ['online', 'requests', 'friends'].includes(page) ? 'friends' : 'online';
  if (key === '信件') return page === 'inbox' ? 'letter' : 'notice';
  if (page === 'empty-room' && key === '约战') return 'friends';
  if (page === 'quick' && i !== 2 && key === '关卡1') return 'challenge';
  if (page === 'levels' && key === '关卡1' && i !== 2) return 'primary';
  if (i === 0 && key === '地图-1' && page === 'challenge') return 'turn';
  if (i === 0 && key === '地图-4' && page === 'turn') return 'selected';
  if (i === 0 && key === '地图-3' && page === 'selected') return 'result';
  if (i === 1 && page === 'street-start' && ['选人-1', '路口'].includes(key)) return 'street-turn';
  if (i === 1 && page === 'street-turn' && key === '路口') return 'result';
  if (i === 2 && page === 'challenge' && key === '棋位-14') return 'selected';
  if (i === 2 && page === 'selected' && key === '提示') return 'turn';
  if (i === 2 && ['selected', 'turn'].includes(page) && key === '棋位-41') return 'result';
  if (i === 2 && page === 'turn' && key === '棋位-14') return 'selected';
  if (i === 2 && page === 'levels' && key === '关卡7') return 'quick';
  if (page.startsWith('board') && ['上一榜', '下一榜'].includes(key))
    return 'board' + ((Number(page.at(-1)) + (key === '下一榜' ? 1 : 4)) % 5);
  if (key === '继续游戏' || key === '返回') return '@back';
  return global[key];
}
async function make(browser, id) {
  const i = clubGames.indexOf(id),
    root = gameRoot(id);
  const { title } = await json(path.join(root, 'creator/project.json'));
  const dir = path.join(repo, 'outputs/creator-club', id, 'atlas');
  const source = await json(path.join(dir, 'frames.json'));
  const entries = groups(i).flatMap(([group, ...screens]) =>
    screens.map((spec) => {
      const [name, label] = spec.split(' ');
      const frame = source[name];
      assert(frame, id + ' / ' + name);
      const links = frame.hits.flatMap(([key, x, y, w, h]) => {
        const dest = route(name, key, i);
        if (!dest || dest === name || (dest !== '@back' && !source[dest])) return [];
        return [[dest, x, y, w, h]];
      });
      return { name, label, group, links };
    }),
  );
  assert.equal(entries.length, i === 1 ? 80 : 78);
  assert.equal(Object.keys(source).length, entries.length);
  const wide = i === 1,
    columns = wide ? 8 : 13,
    rows = Math.ceil(entries.length / columns);
  const { width, height } = profile(id);
  const w = Math.round(width * 0.8),
    h = Math.round(height * 0.8);
  const docDir = path.join(root, 'docs/design/creator');
  await mkdir(docDir, { recursive: true });
  const page = await browser.newPage();
  // Stream only the current PNG through the local route. Bundling several hundred
  // MB of encoded images into one evaluation can close a Chromium renderer.
  await page.route('http://atlas.invalid/**', async (route) => {
    const name = new URL(route.request().url()).pathname;
    if (name === '/')
      return route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><meta charset="utf-8">',
      });
    const match = /^\/(\d+)\.png$/.exec(name);
    const frame = match && entries[Number(match[1])];
    if (!frame) return route.fulfill({ status: 404 });
    return route.fulfill({
      path: path.join(dir, frame.name + '.png'),
      contentType: 'image/png',
      headers: { 'cache-control': 'no-store' },
    });
  });
  await page.goto('http://atlas.invalid/');
  const pixels = await page.evaluate(
    async ({ columns, rows, w, h, count }) => {
      const canvas = document.createElement('canvas');
      canvas.width = w * columns;
      canvas.height = h * rows;
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.imageSmoothingQuality = 'high';
      for (let k = 0; k < count; k++) {
        const blob = await fetch('/' + k + '.png').then((r) => r.blob());
        const bmp = await createImageBitmap(blob);
        if (!bmp.width || !bmp.height) throw Error('Broken atlas frame ' + k);
        ctx.drawImage(bmp, (k % columns) * w, Math.floor(k / columns) * h, w, h);
        bmp.close();
      }
      return canvas.toDataURL('image/jpeg', 0.92).split(',')[1];
    },
    { columns, rows, w, h, count: entries.length },
  );
  await writeFile(path.join(docDir, 'screens.jpg'), Buffer.from(pixels, 'base64'));
  const meta = {
    title,
    width,
    height,
    columns,
    rows,
    entries,
    wide,
    accent: ['#ffd771', '#65ebde', '#dce79c'][i],
  };
  const template = await readFile(new URL('./atlas.template.html', import.meta.url), 'utf8');
  const html = template
    .replace('<!--NAME-->', title)
    .replace(/\/\* DATA \*\/\s*null/, JSON.stringify(meta));
  const file = path.join(docDir, 'atlas.html');
  assert(!/https?:|[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}/i.test(html));
  await writeFile(file, html);
  const failures = [];
  page.on('pageerror', (e) => failures.push(e.message));
  await page.setViewportSize({ width: 1360, height: 876 });
  await page.goto(pathToFileURL(file).href);
  const click = (target) =>
    page
      .locator('#demo button[data-target="' + target + '"]')
      .first()
      .click();
  for (const target of ['mail', 'notice', 'claimed']) await click(target);
  await page.locator('#home').click();
  await click('rooms');
  await click('create');
  await click('password');
  await page.locator('#home').click();
  await page.screenshot({ path: path.join(dir, 'desktop.png') });
  await click('store');
  await click('store2');
  if (wide) await click('store3');
  await click('slide');
  await click('@back');
  if (wide) await click('store4');
  await click('zoom');
  await page.locator('#home').click();
  await click('rooms');
  await click('create');
  await click('public-room');
  await click('broadcast');
  await click('public-card');
  await click('room');
  await page.locator('#overview').click();
  assert.equal(await page.locator('#all button').count(), entries.length);
  await page.locator('#all button[data-name="levels"]').click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: path.join(dir, 'mobile.png') });
  await page.locator('#home').click();
  await click('store');
  await click('theme');
  await click('night');
  await page.close();
  assert.deepEqual(failures, []);
  console.log(
    'CLUB_DOCUMENT_OK',
    id,
    entries.length,
    entries.reduce((n, e) => n + e.links.length, 0),
  );
}
const args = process.argv.slice(2),
  browser = await startBrowser();
try {
  for (const id of args.length ? args : clubGames) await make(browser, id);
} finally {
  await browser.close();
}
