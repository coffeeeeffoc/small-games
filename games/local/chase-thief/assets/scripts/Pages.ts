import { Paint, ink, light, muted } from './Paint.ts';
import type { ChaseGame } from './ChaseGame.ts';
import { active } from './Harbor.ts';
import { CASES, caseAt } from './core/cases.ts';
import { DISTRICTS, DISTRICT_NAMES } from './core/route.ts';
import { heading, coins, accent, stars, plain, clock, tabs, cover, pager } from './Widgets.ts';
import { market } from './Market.ts';
import { club } from './Clubhouse.ts';

function home(p: Paint, g: ChaseGame) {
  const h = p.h,
    c = p.c,
    net = g.harbor,
    gear = g.gear;
  const bob = Math.sin(p.t * 2.6);
  const connected = net.online && !net.fault;
  p.bevel(15, 15, 142, 48, 'navy', 23);
  p.avatar(40, 39, 53, gear['头像'] === 'portrait' ? 5 : 4, !!gear['装饰'], connected);
  p.text(
    net.mail?.me.name || (net.connecting ? '正在连接' : net.configured ? '本机档案' : '晴港追风手'),
    110,
    29,
    15,
    light,
    79,
  );
  const count = CASES.reduce((n, level) => n + (net.book[level.order]?.stars || 0), 0);
  p.icon(11, 82, 48, 16);
  p.text(count + ' / ' + CASES.length * 3, 119, 48, 13, '#ffefb3', 54);
  p.hit('profile', '个人名片', 12, 10, 146, 57);
  coins(p, g, 166, 20, 108);
  p.roundButton('mail', '信箱与公告', 6, 303, 38, 44, 'blue', net.unread);
  p.roundButton('settings', '设置', 7, 356, 38, 45);
  const safeTop = g.hud.top / g.hud.k;
  const logoW = Math.max(141, Math.min(253, (h * 0.318 - 71 - safeTop * 0.37) * 1.53));
  p.image('title', 0, 195 - logoW / 2, 69 + bob * 2, logoW, (logoW * 2) / 3, 0, false);
  for (let i = 0; i < 4; i++) {
    const glow = Math.max(0, Math.sin(p.t * 3 + i * 2));
    p.sparkle(
      195 + [-0.49, 0.34, -0.22, 0.5][i] * logoW,
      72 + [0.34, 0.05, 0.6, 0.48][i] * logoW,
      glow * 7 + 0.5,
    );
  }
  const top = h - 249;
  const short = h < 622;
  const side = (id: string, title: string, icon: number, x: number, y: number, dot = false) => {
    const down = p.pressed === id;
    p.hit(id, title, x - 32, y - 30, 64, 67);
    y += down ? 3 : 0;
    p.bevel(x - 24, y - 22, 48, 45, 'blue', 16, down);
    p.icon(icon, x, y - 6 + (icon === 5 ? bob : 0), 54);
    p.outlined(title, x, y + 22, 15, 64);
    if (dot) p.dot(x + 20, y - 24);
  };
  side(
    'tasks',
    '任务',
    4,
    43,
    top - (short ? 69 : 76),
    net.wallet.lastSign < net.day || net.jobs.some((t) => !t.claimed && t.progress >= t.target),
  );
  side('wheel', '转盘', 5, 43, top, net.wallet.lastDraw !== net.day);
  side(
    'race',
    active(net.room) || net.returning ? '回房间' : '竞速',
    12,
    347,
    top,
    !!net.returning || active(net.room),
  );
  p.roundButton('help', '玩法说明', 'help', 347, short ? 121 : top - 76, 44, 'navy');
  const y = h - 193;
  const level = caseAt(g.selected);
  const returning = active(net.room) || net.returning;
  p.box(88, y - 41, 214, 38, 19, 'rgba(12,48,104,.92)', '#fff8ce', 1.8);
  p.text(
    returning ? '你的竞速房' : '第 ' + level.order + ' 关  ·  ' + level.name,
    195,
    y - 24,
    15,
    '#fffce6',
    193,
  );
  const dy = p.pressed === 'start' ? 4 : 0;
  c.save();
  c.translate(0, dy);
  if (p.motion) {
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      c.save();
      c.translate(195 + Math.cos(a) * 119, y + 27 + Math.sin(a) * 38);
      c.rotate(a);
      p.path([0, -2, 8 + 5 * Math.sin(p.t * 4 + i), 0, 0, 2], '#ffe469', 1, true);
      c.restore();
    }
  }
  p.bevel(82, y - 4, 226, 68, 'gold', 31, !!dy);
  p.hit('start', returning ? '返回竞速房' : '开始追捕', 82, y - 4, 226, 68);
  c.save();
  c.translate(195, y + 26);
  c.transform(1, 0, -0.105, 1, 0, 0);
  accent(p, returning ? '返回房间' : '开始追捕', 0, 0, 35, 190);
  c.restore();
  p.sparkle(109, y + 1, 9 + bob * 3);
  p.sparkle(284, y + 52, 5 - bob * 2);
  c.restore();
  side('cases', '选关', 13, 42, y + 24);
  p.roundButton('districts', '无尽模式', 'infinite', 348, y + 22, 50, 'blue');
  p.outlined('无尽', 348, y + 46, 15, 57);
  const base = h - 95;
  p.bevel(12, base, 366, 78, 'navy', 25);
  const items = [
    ['shop', '商店', 0],
    ['bag', '背包', 1],
    ['board', '排行', 2],
    ['friends', '好友', 3],
  ] as const;
  items.forEach(([id, name, i], j) => {
    const x = 60 + j * 90,
      d = p.pressed === id ? 4 : 0;
    if (j) p.path([x - 45, base + 10, x - 45, base + 67], '#8bc5fe88', 1.7);
    p.icon(i, x, base + 17 + d, 65);
    p.outlined(name, x, base + 58 + d, 17, 76);
    p.hit(id, name, x - 42, base - 12, 84, 89);
    if (id === 'friends' && net.mail?.incoming?.length) p.dot(x + 26, base + 1);
  });
}
function cases(p: Paint, g: ChaseGame) {
  const h = p.h,
    n = g.page.tab;
  const chapter = ['滨海骑楼街', '薄荷居民巷', '橘子大集市'];
  const selected = caseAt(g.selected);
  heading(p, g, '追捕委托', 13, '全城共 18 关 · 挑选你的追捕路线');
  const first = 6 * n,
    chosen = selected.order > first && selected.order <= first + 6;
  const card = Math.min(245, Math.max(115, h - 503)),
    y = 122 + card;
  p.box(20, 126, 350, card, 21, '#eee0b5', '#fffdf5', 4);
  p.image('streets', n, 21, 127, 348, card - 2, 20);
  p.panel(14, y + 5, 362, h - y - 29);
  p.bevel(82, y - 25, 226, 48, 'navy', 24);
  p.outlined(chapter[n], 195, y - 2, 21, 200);
  p.roundButton('tab:' + ((n + 2) % 3), '上个街区', 'left', 41, y - card / 2, 46, 'gold');
  p.roundButton('tab:' + ((n + 1) % 3), '下个街区', 'right', 349, y - card / 2, 46, 'gold');
  const hh = Math.min(103, (h - y - 216) / 2);
  for (let i = 0; i < 6; i++) {
    const entry = CASES[first + i],
      level = entry.order,
      locked = level > g.harbor.unlocked;
    const b = g.harbor.book[level],
      x = 38 + (i % 3) * 110,
      top = y + 43 + Math.floor(i / 3) * (hh + 13);
    p.bevel(
      x,
      top,
      94,
      hh,
      locked ? 'off' : level === g.selected ? 'gold' : b ? 'mint' : 'blue',
      17,
      p.pressed === 'case:' + level,
    );
    p.hit(
      'case:' + level,
      level + ' · ' + entry.name + (locked ? ' · 未解锁' : ''),
      x,
      top,
      94,
      hh,
    );
    p.outlined(level, x + 47, top + hh * 0.34, 29, 68);
    if (locked) p.glyph('lock', x + 47, top + hh * 0.74, 21, '#fffadc');
    else stars(p, b?.stars || 0, x + 47, top + hh * 0.78, 21);
  }
  const line = h - 130;
  const msg = chosen
    ? selected.name +
      '  ·  ' +
      selected.limit +
      ' 米内追上' +
      (selected.target ? '  ·  收集 ' + selected.target : '')
    : '完成上一街区的委托后解锁';
  p.text(msg, 195, line, 16, ink, 315);
  p.button('districts', '无尽', 33, h - 96, 116, 50, 'blue', 'infinite', 18);
  p.button('start', '开始追捕', 162, h - 96, 194, 50, 'gold', 'fast', 21, !chosen);
}
function endless(p: Paint, g: ChaseGame) {
  heading(p, g, '无尽模式', 10, '没有终点，挑战自己的最远纪录');
  p.panel(15, 128, 360, p.h - 151);
  const height = (p.h - 277) / 3;
  DISTRICTS.forEach((id, i) => {
    const y = 153 + i * height,
      chosen = g.progress.selected === id;
    p.row(30, y, 330, height - 13, chosen);
    p.image('streets', i, 36, y + 5, 115, height - 23, 11);
    p.text(DISTRICT_NAMES[id], 168, y + height * 0.28, 20, ink, 117, 'left');
    p.text(
      (g.progress.best[id]?.distance || 0) + ' 米',
      168,
      y + height * 0.59,
      18,
      muted,
      125,
      'left',
    );
    if (chosen) {
      p.circle(329, y + height * 0.4, 17, '#299a60', '#fff', 2);
      p.glyph('check', 329, y + height * 0.4, 19);
    }
    p.hit('choose:' + id, DISTRICT_NAMES[id], 30, y, 330, height - 13);
  });
  p.button('start', '出发', 80, p.h - 101, 230, 54, 'gold', 'fast', 23);
}
function settings(p: Paint, g: ChaseGame) {
  const h = p.h;
  heading(p, g, '设置', 7, '滑动与按键可同时使用');
  const top = Math.max(126, (h - 485) / 2);
  p.panel(18, top, 354, 455);
  const options = [
    ['music', '背景音乐', 'lilac'],
    ['sound', '动作音效', 'blue'],
    ['haptics', '振动反馈', 'teal'],
    ['touchButtons', '操作按键', 'navy'],
    ['reducedMotion', '减少动效', 'red'],
  ] as const;
  options.forEach(([key, label, icon], i) => {
    const y = top + 21 + i * 62,
      on = g.progress[key];
    p.row(33, y, 324, 53);
    p.bevel(46, y + 6, 36, 36, icon, 12);
    p.glyph(key, 64, y + 24, 25);
    p.text(label, 98, y + 26, 18, ink, 134, 'left');
    p.box(264, y + 9, 76, 35, 18, on ? '#45af69' : '#728ca5', on ? '#1b8f53' : '#546e87', 2);
    p.text(on ? '开' : '关', on ? 285 : 318, y + 26, 15, light);
    p.circle(on ? 322 : 282, y + 26, 14, '#fffdf7');
    p.hit('toggle:' + key, label + ' ' + (on ? '开' : '关'), 33, y, 324, 53);
  });
  p.button('reset-guide', '恢复提示', 36, top + 345, 150, 46, 'blue', 'refresh', 17);
  p.button('help', '玩法说明', 202, top + 345, 150, 46, 'gold', 'help', 17);
  plain(
    p,
    g.assets.archive.volatile
      ? '本机存储不可用 · 本次进度仅暂存'
      : g.progress.writable
        ? '小贼哪里跑  ·  设置自动保存'
        : '发现其他版本存档 · 保留原档',
    top + 423,
    13,
  );
}
const helpPages = [
  [
    '追捕',
    '抢回失物',
    [
      ['left', '左右滑动', '切换跑道，绕过箱堆和推车。'],
      ['jump', '向上滑动', '提前起跳，越过矮栏、桶和沟壑。'],
      ['slide', '向下滑动', '滑铲穿过高横杆，岔路提前选边。'],
      [10, '点按闪电', '收金币、越障蓄力。冲刺破障、吸金币、缩短追距，沟壑仍要跳。'],
    ],
  ],
  [
    '委托',
    '追上才算赢',
    [
      [13, '看清目标', '在路程耗尽前追上小贼。标有金币目标时，还需收够失物。'],
      [9, '体力与星级', '两点体力通关拿两星。满血且用不到九成路程可得三星。'],
      [8, '金币与奖励', '街道金币是本局失物。委托首通奖 10 金币，试玩和保护局不计成绩。'],
      ['infinite', '无尽追逐', '体力耗尽或坠入沟壑即结束。可选三条起跑街区。'],
    ],
  ],
  [
    '对战',
    '一较高下',
    [
      [12, '竞速 620 米', '先到者获胜。均未到达时比距离，再比得分。'],
      [3, '电脑与同机', '电脑有三档难度。同机依次上场，第二位可追第一位的回放。'],
      [6, '在线约战', '点好友或在线玩家发出约战。加入后双方准备，倒计时期间不能操作。'],
      [2, '胜 3 平 1 负 0', '双方都操作且至少一人成功越障才计分。联网切后台也在计时。'],
    ],
  ],
  [
    '成长',
    '你的晴港',
    [
      [4, '签到与任务', '每日领 30 金币。委托通关和有效对战可累计任务，东八区零点刷新。'],
      [5, '幸运转盘', '每日首次免费，之后每次 30 金币。奖池显示概率，抽取后自动发放。'],
      [0, '装扮与试玩', '购物可先试跑，背包里穿戴。装扮只改变外观和音效。'],
      [15, '信箱与档案', '公告补偿有期限，别忘了领取。在线档案和本机档案相互独立。'],
    ],
  ],
] as const;
function help(p: Paint, g: ChaseGame) {
  const entry = helpPages[g.page.tab];
  heading(p, g, '玩法说明', 13, '键盘方向键或 WASD 移动 · X 冲刺 · Esc 暂停');
  const h = p.h;
  p.panel(13, 128, 364, h - 150);
  tabs(
    p,
    g,
    helpPages.map((x) => x[0]),
    149,
  );
  const gap = (h - 241) / 4;
  entry[2].forEach(([icon, title, note], i) => {
    const y = 215 + gap * i;
    p.row(29, y, 332, gap - 8, false);
    if (typeof icon === 'number') p.icon(icon, 63, y + gap * 0.42, 47);
    else {
      p.circle(63, y + gap * 0.42, 20, '#2073d4');
      p.glyph(icon, 63, y + gap * 0.42, 24);
    }
    p.text(title, 99, y + gap * 0.21, 17, ink, 230, 'left');
    p.paragraph(note, 99, y + gap * 0.21 + 24, 247, 14, 19, 3, muted, false);
  });
}
function profile(p: Paint, g: ChaseGame) {
  const h = g.harbor,
    y = 135,
    me = h.mail?.me;
  heading(p, g, '追捕手', 11, '可从设置随时重看玩法说明', true);
  p.panel(18, y, 354, p.h - y - 22);
  const delta = Math.min(116, (p.h - 587) * 0.42);
  cover(p, h.gear['头像'] === 'portrait' ? 5 : 4, 39, y + 20, 312, 122 + delta);
  const mid = y + 174 + delta;
  p.text(me?.name || '晴港追风手', 195, mid, 24, ink, 292);
  plain(
    p,
    me ? '编号 ' + me.publicId + ' · 在线档案' : h.fault || '本机档案 · 仅在此设备保存',
    mid + 32,
  );
  const stats = [
    ['委托', Object.keys(h.book).length + '/18'],
    ['累计', h.wallet.games + ' 局'],
    ['金币', h.wallet.balance],
  ];
  stats.forEach(([label, value], i) => {
    const x = 44 + i * 104;
    p.row(x, mid + 66, 94, 72);
    p.text(label, x + 47, mid + 85, 14, muted);
    p.text(value, x + 47, mid + 111, 19, ink, 81);
  });
  const low = p.h - 102;
  if (h.online) p.button('rename', '改昵称', 39, low, 144, 49, 'blue', 3);
  else
    p.button(
      h.configured ? 'connect' : 'help',
      h.configured ? '联网' : '玩法说明',
      39,
      low,
      144,
      49,
      'blue',
      h.configured ? 'bars' : 'help',
    );
  p.button('bag', '装扮', 205, low, 144, 49, 'gold', 1);
  if (low - mid > 211) plain(p, '街道金币计入得分，首通与任务奖励记入钱包', mid + 185, 14);
}
export function drawPage(p: Paint, g: ChaseGame, theme: number) {
  switch (g.screen) {
    case 'home':
      home(p, g);
      break;
    case 'cases':
      cases(p, g);
      break;
    case 'districts':
      endless(p, g);
      break;
    case 'settings':
      settings(p, g);
      break;
    case 'help':
      help(p, g);
      break;
    case 'profile':
      profile(p, g);
      break;
    case 'confirm': {
      const y = p.h * 0.5;
      p.box(-30, -140, 460, p.h + 260, 0, 'rgba(12,41,82,.4)');
      p.panel(22, y - 136, 346, 272);
      p.text(g.page.title, 195, y - 84, 23, ink, 302);
      p.paragraph(g.page.body, 195, y - 27, 282, 16, 24, 3);
      p.button('back', '返回', 46, y + 57, 122, 48);
      p.button('confirm', g.page.label, 181, y + 57, 162, 48, 'gold');
      break;
    }
    case 'shop':
    case 'bag':
    case 'item':
    case 'wheel':
    case 'history':
    case 'odds':
    case 'tasks':
      market(p, g, theme);
      break;
    default:
      club(p, g, theme);
  }
}
