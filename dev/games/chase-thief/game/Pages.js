import { Paint, ink, light, muted } from './Paint.js';
                                                
import { active } from './Harbor.js';
import { CASES, caseAt } from './core/cases.js';
import { DISTRICTS, DISTRICT_NAMES } from './core/route.js';
import { heading, coins, accent, stars, plain, clock, tabs, cover, pager } from './Widgets.js';
import { market } from './Market.js';
import { club } from './Clubhouse.js';

function home(p       , g           ) {
  const h = p.h,
    c = p.c,
    net = g.harbor,
    gear = g.gear;
  const bob = Math.sin(p.t * 2.6);
  const connected = net.online && !net.fault;
  const local = net.serviceClosed || (net.connecting && !net.online);
  const end = g.hud.headerRight;
  const compact = end < 380;
  if (!compact) p.bevel(16, 15, 143, 47, 'navy', 23);
  p.avatar(40, 39, 53, gear['头像'] === 'portrait' ? 5 : 4, !!gear['装饰'], connected);
  if (!compact) {
    p.text(
      net.mail?.me.name ||
        (net.connecting ? '正在连接' : net.configured ? '本机档案' : '晴港追风手'),
      110,
      29,
      15,
      light,
      79,
    );
    const count = CASES.reduce((n, level) => n + (net.book[level.order]?.stars || 0), 0);
    p.icon(11, 82, 48, 16);
    p.text(count + ' / ' + CASES.length * 3, 119, 48, 13, '#ffefb3', 54);
  }
  p.hit('profile', '个人名片', 12, 10, compact ? 56 : 146, 57);
  const split = end < 220 && g.hud.menuRight <= 280;
  const right = split ? 380 : end;
  const mail = right - 77;
  coins(p, g, compact ? 74 : 166, 20, split ? end - 74 : compact ? Math.min(132, mail - 102) : 108);
  if (local) {
    p.hit('help', '玩法说明', mail - 22, 16, 44, 44);
    p.disc(mail, 38, 44, true);
    p.glyph('help', mail, 38, 23, ink);
  } else p.roundButton('mail', '信箱与公告', 6, mail, 38, 44, 'blue', net.unread);
  p.roundButton('settings', '设置', 7, right - 24, 38, 45);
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
  // Leave both faces and the hand-off between them unobstructed.
  const side = (
    id        ,
    label        ,
    sprite                 ,
    x        ,
    y        ,
    dot = false,
  ) => {
    p.hit(id, label, x - 31, y - 29, 62, 66);
    y += p.pressed === id ? 3 : 0;
    p.disc(x, y - 4, 53);
    if (typeof sprite === 'number') p.icon(sprite, x, y - 7 + (sprite === 5 ? bob : 0), 49);
    else p.glyph(sprite, x, y - 7, 31, light);
    p.box(x - 26, y + 11, 52, 22, 9, '#102f4b', '#ebbe79', 1.14);
    p.outlined(label, x, y + 21, 14, 46);
    if (dot) p.dot(x + 18, y - 23);
  };
  const row = h - (local ? 230 : 239);
  const high = row - (h < 665 ? 68 : 77);
  const earned =
    net.wallet.lastSign < net.day || net.jobs.some((t) => !t.claimed && t.progress >= t.target);
  side('tasks', '任务', 4, 41, high, earned);
  side('wheel', '转盘', 5, 41, row, net.wallet.lastDraw !== net.day);
  const returning = active(net.room) || !!net.returning;
  if (local) {
    side('cases', '选关', 13, 349, high);
    side('districts', '无尽', 'infinite', 349, row);
  } else {
    p.hit('help', '玩法说明', 324, high - 29, 50, 50);
    p.disc(349, high - 4, 52, true);
    p.glyph('help', 349, high - 4, 28, ink);
    side('race', returning ? '回房间' : '竞速', 12, 349, row, returning);
    side('cases', '选关', 13, 41, h - 158);
    side('districts', '无尽', 'infinite', 349, h - 158);
  }
  const y = h - 188;
  const level = caseAt(g.selected);
  p.bevel(90, y - 44, 210, 35, 'navy', 17);
  p.text(
    returning ? '你的竞速房' : '第 ' + level.order + ' 关  ·  ' + level.name,
    195,
    y - 26,
    16,
    light,
    182,
  );
  const dy = p.pressed === 'start' ? 3 : 0;
  const w = local ? 257 : 235;
  p.hit('start', returning ? '返回竞速房' : '开始追捕', 195 - w / 2, y, w, 65);
  c.save();
  c.translate(0, dy);
  p.bevel(195 - w / 2, y, w, 65, 'gold', 18, !!dy);
  c.save();
  c.translate(195, y + 31);
  c.transform(1, 0, -0.099, 1, 0, 0);
  accent(p, returning ? '返回房间' : '开始追捕', 0, 0, 32, 175);
  c.restore();
  p.sparkle(195 - w * 0.395, y + 5, 6 + bob * 2);
  p.sparkle(195 + w * 0.39, y + 60, 4 - bob * 2);
  c.restore();
  const base = h - 85;
  p.bevel(6, base, 378, 74, 'navy', 19);
  const items                                                   = [
    ['shop', '商店', 0],
    ['bag', '背包', 1],
    ['board', local ? '纪录' : '排行', 2],
    local ? ['race', '竞速', 12] : ['friends', '好友', 3],
  ];
  items.forEach(([id, name, i], j) => {
    const x = 58.5 + j * 91,
      d = p.pressed === id ? 3 : 0;
    if (j) p.path([x - 45.5, base + 17, x - 45.5, base + 60], '#efc98880', 1);
    p.disc(x, base + 15 + d, 61);
    p.icon(i, x, base + 15 + d, 58);
    p.outlined(name, x, base + 55 + d, 17, 77);
    p.hit(id, name, x - 42, base - 15, 84, 88);
    if (id === 'friends' && net.mail?.incoming?.length) p.dot(x + 23, base - 3);
  });
}
function cases(p       , g           ) {
  const h = p.h,
    n = g.page.tab;
  const chapter = ['滨海骑楼街', '薄荷居民巷', '橘子大集市'];
  const selected = caseAt(g.selected);
  const first = 6 * n;
  const chosen = selected.order > first && selected.order <= first + 6;
  const c = p.c;
  const card = Math.min(235, Math.max(108, h - 511));
  const split = 126 + card;
  p.panel(10, 125, 370, h - 146, 26);
  c.save();
  c.translate(195, 123 + card * 0.5);
  c.rotate(0.046);
  p.box(-177, -card / 2 + 6, 356, card + 3, 4, 'rgba(53,30,17,.35)');
  p.box(-178, -card / 2, 356, card, 4, '#fff9e8', '#a97742', 0.88);
  p.image('streets', n, -171, -card / 2 + 6, 342, card - 13, 2, true, 0.5, 0.463);
  c.save();
  c.translate(136, -card / 2 + 31);
  c.rotate(-0.29);
  p.box(-22, -22, 44, 44, 2, '#ffefd1', '#ab7c47', 0.9);
  p.circle(0, 0, 17, 'transparent', ink, 1.22);
  p.glyph('anchor', 0, 0, 23, ink);
  for (let j = -1; j <= 1; j++) {
    c.beginPath();
    c.moveTo(-56, j * 5);
    c.bezierCurveTo(-41, j * 5 - 8, -30, j * 5 + 8, -15, j * 5);
    c.strokeStyle = '#203e50b8';
    c.lineWidth = 1.2;
    c.stroke();
  }
  c.restore();
  c.restore();
  heading(p, g, '追捕委托', 13, '全城共 18 关 · 挑选你的追捕路线');
  p.bevel(99, split - 20, 192, 42, 'navy', 18);
  p.outlined(chapter[n], 195, split, 19, 164);
  p.roundButton('tab:' + ((n + 2) % 3), '上个街区', 'left', 41, split - card * 0.5, 46);
  p.roundButton('tab:' + ((n + 1) % 3), '下个街区', 'right', 349, split - card * 0.5, 46);
  const zone = h - split - 168;
  const step = Math.min(135, zone * 0.5);
  const cy = split + 26 + zone * 0.5 - step * 0.5 - 5;
  const dia = Math.min(80, step * 0.723);
  const location = (i        ) => [81 + (i < 3 ? i : 5 - i) * 114, cy + Math.floor(i / 3) * step];
  const route = (x        , y        ) => p.circle(x, y, 2.01, '#966132');
  for (const row of [0, 1])
    for (let i = 0; i < 29; i++) route(82 + i * 8, cy + step * row + Math.sin(i * 0.56) * 6);
  for (let i = 0; i < 22; i++)
    route(309 + 47 * Math.sin(i * 0.15), cy + step * (0.5 - 0.5 * Math.cos(i * 0.15)));
  for (let i = 0; i < 6; i++) {
    const entry = CASES[first + i],
      level = entry.order;
    const locked = level > g.harbor.unlocked,
      medal = g.harbor.book[level];
    const [x, y] = location(i);
    const id = 'case:' + level;
    const current = level === g.selected;
    const d = dia * (current ? 1 : 0.898);
    const v = y + (p.pressed === id ? 3 : 0);
    p.hit(
      id,
      level + ' · ' + entry.name + (locked ? ' · 未解锁' : ''),
      x - 45,
      y - step * 0.39,
      90,
      step * 0.88,
    );
    if (current) {
      p.circle(x, v, d / 2 + 3, '#fffdcc', '#b57021', 1.68);
      p.circle(x, v + 2, d / 2, '#7b360d');
      p.circle(
        x,
        v,
        d / 2 - 1,
        p.grad(v - d * 0.5, d, ['#ffdf5d', '#f39c1c', '#bc5008']),
        '#fcbd3d',
        2,
      );
      p.circle(x, v, d / 2 - 5, 'transparent', '#8c410b', 1.4);
      p.circle(x, v - 1, d / 2 - 5, 'transparent', '#fff0a9', 1.15);
      p.sparkle(x - d * 0.34, v - d * 0.35, 5.6);
    } else {
      p.disc(x, v, d);
      if (locked) p.circle(x, v, d * 0.375, 'rgba(227,227,211,.16)');
    }
    p.outlined(level, x, v - 2, d * 0.482, d * 0.679, light, current ? '#8f370a' : '#172c3c');
    const caption = v + d * 0.387;
    p.box(
      x - (locked ? 19 : 32),
      caption - 9,
      locked ? 38 : 64,
      22,
      10,
      current ? '#7b390d' : '#102e4a',
      '#ffdea3',
      1.44,
    );
    if (locked) p.glyph('lock', x, caption + 1, 15, light);
    else stars(p, medal?.stars || 0, x, caption + 2, 18);
  }
  const msg = chosen
    ? selected.name +
      '  ·  ' +
      selected.limit +
      ' 米内追上' +
      (selected.target ? '  ·  收集 ' + selected.target : '')
    : '完成上一街区的委托后解锁';
  p.text(msg, 195, h - 123, 16, ink, 315);
  p.button('districts', '无尽', 32, h - 94, 114, 51, 'blue', 'infinite', 18);
  p.button('start', '开始追捕', 157, h - 94, 201, 51, 'gold', 'fast', 21, !chosen);
}
function endless(p       , g           ) {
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
function settings(p       , g           ) {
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
  ]         ;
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
      [6, '在线约战', '点好友或在线玩家约战。双方准备后开始，切到后台仍计时。'],
      [2, '胜 3 平 1 负 0', '双方操作且有人越障才有效。同一对手每天只计首场有效对局。'],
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
]         ;
function help(p       , g           ) {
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
  const info                                           = {
    在线约战: [3, '同机接力', '选同机双人。第一位跑完后，交给第二位在同一路线挑战。'],
    '胜 3 平 1 负 0': [2, '挑战纪录', '打破自己的纪录。不同出发街区的无尽成绩分别保存。'],
    信箱与档案: [15, '本机档案', '委托星数、金币和购买的装扮保存在这台设备上。'],
    签到与任务: [4, '签到与任务', '每天签到领 30 金币，通关委托还能领取任务奖励。'],
  };
  entry[2].forEach((entry, i) => {
    const [icon, title, note] = (g.harbor.serviceClosed && info[entry[1]]) || entry;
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
function profile(p       , g           ) {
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
    me
      ? '编号 ' + me.publicId + ' · 在线档案'
      : (!h.serviceClosed && h.fault) || '本机档案 · 仅在此设备保存',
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
  else if (h.serviceClosed) p.button('help', '玩法说明', 39, low, 144, 49, 'blue', 'help');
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
export function drawPage(p       , g           , theme        ) {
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
