import { ink, brown, clamp } from './paint.mjs';
import { drawPlay, ambient, landscape, airman, sparkle, ship, mini } from './render.mjs';
import { LEVELS, boltTarget, getPersonLandingX } from './core.mjs';
import { shopPage } from './shop.mjs';
import { socialPage } from './social-pages.mjs';
const { sin, cos, PI } = Math;
const chapters = ['初飞海岸', '风铃群岛', '浮空工坊', '极光航道', '云端之巅'];
const ribbon = (u, id, label, symbol, x, y, fn, badge = false) => {
  u.hit(id, label, x - 25, y - 25, 50, 50, fn);
  const pressed = u.app.pressed === id;
  u.icon(symbol, x, y + (pressed ? 2 : 0), pressed ? 36 : 43);
  if (badge) u.badge(x + 16, y - 12);
};
function captain(u, a, x, y, side) {
  const c = u.c,
    t = u.t;
  u.transform(x, y + sin(t * 1.9) * 4, 0.013 * sin(t * 1.45), side / 850, side / 850, () => {
    for (const [l, d] of [
      [177, 740],
      [651, 815],
    ]) {
      const glow = c.createLinearGradient(l, d, l, d + 98);
      glow.addColorStop(0, 'rgba(95,245,255,.92)');
      glow.addColorStop(1, 'rgba(255,255,255,0)');
      u.line(
        [
          [l - 53, d],
          [l + 53, d],
          [l + 39, d + 101],
          [l - 74, d + 101],
        ],
        null,
        1,
        glow,
      );
    }
    u.image('pilot', 0, 0, 850, 850);
    const blink = t % 4.85;
    if (blink > 4.65 && blink < 4.83) {
      const k = sin(((blink - 4.65) / 0.18) * PI);
      for (const [px, py, angle] of [
        [569, 241, -0.1],
        [649, 256, 0.28],
      ]) {
        u.transform(px, py, angle, 1, 1, () => {
          const lid = -16 + k * 29;
          c.beginPath();
          c.moveTo(-23, -12);
          c.quadraticCurveTo(0, -29, 22, -11);
          c.lineTo(21, lid - 6);
          c.quadraticCurveTo(0, lid + 6, -23, lid - 6);
          c.closePath();
          u.paint('#ffb88d');
          c.beginPath();
          c.moveTo(-24, lid - 7);
          c.quadraticCurveTo(0, lid + 7, 22, lid - 7);
          u.paint(null, '#4d2119', 4);
        });
      }
    }
    sparkle(u, 545, 96, 14 + 8 * cos(t * 2.5));
    sparkle(u, 595, 600, 8 + 7 * sin(t * 2.7));
  });
}
function home(u, a) {
  const h = u.h,
    t = u.t,
    low = h < 735;
  const dock = h - (low ? 82 : 99);
  const modeY = dock - (low ? 61 : 70);
  const startY = modeY - (low ? 82 : 100),
    height = low ? 62 : 76;
  const side = Math.min(430, 357 + (h - 660) * 0.35);
  const heroY = startY + height * 0.61 - side;
  landscape(u, a.scene, -4 + sin(t * 0.32) * 3, 0, 398, h, true);
  ambient(u, a.scene);
  const p = a.club,
    money = p.walletKnown ? p.wallet.balance : '…';
  airman(u, 339 + sin(t * 1.3) * 17, h * 0.32 + 11 * cos(t * 0.91), 1, t, 0.84);
  captain(u, a, -side * 0.047 - 6 + 5 * sin(t * 1.08), heroY, side);
  const w = low ? 226 : Math.min(290, 255 + (h - 735) * 0.26);
  const top = u.tap?.top || 0;
  u.image('title', 195 - w / 2, top + 55 + 2 * sin(t * 1.61), w, w * 0.667);
  sparkle(u, 195 + w * 0.32, top + 64 + w * 0.27, 6 + 4 * sin(t * 3));
  const saved = Object.keys(a.progress.completed).length;
  const free = u.tap?.rightAt(383, top + 4, 54) ?? 383;
  const split = free < 224 && u.tap?.below(270, top + 4, 110, 54) === top + 4;
  const end = split ? 354 : Math.min(free - 25, 354);
  const compact = split || end < 345;
  const profileRight = compact ? 65 : 132;
  if (!compact) {
    u.panel(24, top + 12, 106, 35, 18, 'paper', 3);
    u.text('Lv. ' + (saved + 1), 89, top + 25, 16, ink);
    u.bar(59, top + 35, 59, 7, saved === 30 ? 1 : ((saved % 6) + 1) / 6, 'teal');
  }
  u.avatar(35, top + 31, 52, a.face, a.outfit['装饰']);
  u.hit('profile', '我的档案', 7, top + 4, profileRight - 7, 54, () => a.open('profile'));
  const start = profileRight + 12,
    width = Math.min(120, (split ? free - 6 : end - 90) - start);
  u.rect(start, top + 15, width, 31, 16, '#143d60', '#eac785', 1.7);
  if (width < 82) {
    u.icon(7, start + 10, top + 30, 24);
    u.text(money, start + width / 2 + 9, top + 31, 15, '#fffbe6', 'center', width - 22);
  } else {
    u.icon(7, start + 13, top + 30, 33);
    u.text(money, start + width / 2, top + 31, 17, '#fffbe6', 'center', Math.min(61, width - 42));
    u.dot(
      start + width - 16,
      top + 30,
      14,
      u.grad(top + 16, 28, '#fff087', '#ffa412'),
      '#724022',
      1.4,
    );
    u.icon('plus', start + width - 16, top + 30, 20, '#146b5a');
  }
  u.hit('balance', '金币与签到', start - 5, top + 7, width + 10, 48, () =>
    a.open('tasks', { tab: 0 }),
  );
  ribbon(u, 'mail', '信箱与公告', 5, end - 56, top + 31, () => a.open('mail'), p.unread);
  ribbon(u, 'settings', '设置', 6, end, top + 31, () => a.open('settings'));
  const badgeY = startY - (low ? 55 : 83);
  const quick = (id, label, symbol, x, y, fn, badge, caption = label) => {
    u.dot(x, y, 25, '#fff0c4', '#834122', 1.7);
    ribbon(u, id, label, symbol, x, y, fn, badge);
    u.text(caption, x, y + 27, 13, 'white', 'center', 68, ink, 3.5);
  };
  quick(
    'wheel',
    '转盘',
    10,
    39,
    badgeY + sin(t * 2.7) * 3,
    () => a.open('wheel'),
    p.walletKnown && p.wallet.lastDraw < p.day,
    '转盘',
  );
  const pending = a.rooms.blocked || a.invite;
  if (p.online)
    quick(
      'online',
      '在线玩家',
      pending ? 8 : 11,
      351,
      badgeY,
      () => {
        if (a.rooms.blocked) return a.rooms.restore();
        if (a.invite) return a.open('invite', { code: a.invite });
        a.open('friends', { tab: 1, page: 0 });
      },
      !!pending,
      pending ? '约战' : p.ready ? p.lobby.onlineCount + ' 在线' : '联络',
    );
  if (a.challenge) {
    u.btn(
      'challenge-rescue',
      '好友挑战 · 自报救回 ' + a.challenge.rescued + ' 人，' + a.challenge.combo + ' 连救',
      [238, badgeY - 90, 139, 41],
      () => a.challengeRun(),
      { symbol: 8, text: '好友挑战', tone: 'teal', sz: 16 },
    );
  }
  // A single clear primary action, flanked by two mode buttons and the icon dock.
  const mainY = startY + sin(t * 2.3) * 1.8;
  const pushed = a.pressed === 'start';
  u.hit('start', '出发 · 第 ' + (a.current + 1) + ' 关', 69, startY - 1, 252, height + 3, () =>
    a.start(),
  );
  u.transform(195, mainY + height / 2 + (pushed ? 4 : 0), 0, 1, 1, () => {
    u.panel(-126, -height / 2, 252, height, height * 0.49, a.color, pushed ? 1 : 6);
    for (const x of [-113, 113]) {
      u.dot(x, 1, 4, '#c4d8de', '#6a4129', 1.3);
      u.dot(x - 1, -0.6, 1.45, '#fff9df');
    }
    const sz = low ? 40 : 47;
    u.text('出 发', -19, 5, sz, '#863411', 'center', 143, '#783611', 7);
    u.text('出 发', -19, 1, sz, '#fff8e8', 'center', 143, '#62321e', 5);
    u.line(
      [
        [57, -18],
        [84, 0],
        [57, 18],
      ],
      '#6c3517',
      7,
      '#fff4ce',
    );
    u.line(
      [
        [57, -18],
        [84, 0],
        [57, 18],
      ],
      '#fff8e4',
      2.4,
      '#fff8e4',
    );
    sparkle(u, -81, -height * 0.46, 7 + sin(t * 4) * 4);
  });
  u.btn('versus', '对战模式', [23, modeY, 166, low ? 43 : 49], () => a.open('versus'), {
    symbol: 8,
    text: '对战模式',
    tone: 'teal',
    icon: 33,
    sz: 20,
  });
  u.btn(
    'endless',
    '无尽模式',
    [201, modeY, 166, low ? 43 : 49],
    () => a.start(-1, { endless: true }),
    { symbol: 'endless', text: '无尽模式', tone: 'mint', icon: 32, sz: 20 },
  );
  u.panel(4, dock, 382, h - dock - 8, 24, 'paper', 3);
  const tabs = [
    ['levels', '地图', 0],
    ['leaderboard', '排行', 1],
    p.online ? ['friends', '好友', 2] : ['bag', '背包', 9],
    ['store', '商店', 3],
    ['tasks', '任务', 4],
  ];
  tabs.forEach(([id, label, n], i) => {
    const x = 46 + 74.5 * i,
      down = a.pressed === id;
    u.icon(n, x, dock + (low ? 26 : 34) + (down ? 3 : 0), low ? 44 : 53);
    u.text(label, x, h - (low ? 24 : 26), 16, ink, 'center', 60, '#fff8e3', 3);
    u.hit(id, label, x - 36, dock + 3, 72, h - dock - 12, () => a.open(id));
    if ((id === 'tasks' && p.pending) || (id === 'friends' && p.lobby.incoming.length))
      u.badge(x + 20, dock + 16);
  });
}

function levels(u, a, v) {
  const h = u.h;
  const trial = a.platform.session?.get('routes');
  v.selected ??= a.current;
  v.chapter ??= Math.floor(v.selected / 6);
  const change = (d) => {
    v.chapter += d;
    v.selected = clamp(a.current, v.chapter * 6, v.chapter * 6 + 5);
  };
  u.backdrop('islands', 0, -21, 390, h + 28);
  ambient(u, 'rescue');
  u.header('航线图', true, () => a.open('help'));
  u.btn('chapter-prev', '前一片海域', [14, 68, 47, 40], () => change(-1), {
    disabled: v.chapter === 0,
    symbol: 'prev',
  });
  u.btn('chapter-next', '后一片海域', [329, 68, 47, 40], () => change(1), {
    disabled: v.chapter === 4,
    symbol: 'next',
  });
  u.rect(76, 69, 238, 39, 19, '#0a354dcf', '#fff6e6', 1.6);
  u.text('第 ' + (v.chapter + 1) + ' 章   ' + chapters[v.chapter], 195, 89, 18, 'white');
  const bottom = h - 194,
    gap = (bottom - 149) / 5;
  const centers = [88, 225, 304, 173, 89, 225].map((x, i) => [x, bottom - i * gap]);
  for (let i = 1; i < centers.length; i++) {
    const [x, y] = centers[i - 1],
      [dx, dy] = centers[i];
    const path = (t) => [x + (dx - x) * (0.5 - 0.5 * cos(t * PI)), y + (dy - y) * t];
    const steps = Math.round(Math.hypot(dx - x, dy - y) / 13);
    for (let j = 0; j < steps; j++) {
      const line = [path(j / steps), path((j + 0.52) / steps)];
      u.line(line, '#305773ae', 7);
      u.line(line, '#fffce0', 4.3);
    }
  }
  const sel = v.selected,
    level = LEVELS[sel],
    locked = !trial && sel > a.current;
  centers.forEach(([x, y], i) => {
    const index = v.chapter * 6 + i;
    const item = LEVELS[index],
      ban = !trial && index > a.current;
    const r = h < 733 ? 20 : 25,
      selected = sel === index;
    if (selected) {
      u.dot(x, y, r + 5 + sin(u.t * 4) * 2, '#fff39e88', '#fff8d0', 2);
      ship(u, a.outfit['皮肤'], x - 44, y - 14 + 3 * sin(u.t * 3), 51);
    }
    u.panel(x - r, y - r, r * 2, r * 2, r, ban ? 'metal' : selected ? 'lemon' : 'paper', 4);
    if (ban) u.icon('lock', x, y, 25, '#3e5871');
    else u.text(index + 1, x, y + 2, 25, brown, 'center', r * 1.7, '#fff9de', 3);
    const stars = a.data.stars[item.id] || (a.progress.completed[item.id] ? 1 : 0);
    if (stars)
      for (let j = -1; j <= 1; j++)
        u.alpha(j + 1 < stars ? 1 : 0.46, () =>
          u.icon(14, x + j * 17, y + r + 3 - Math.abs(j) * 3, 21),
        );
    u.hit(
      'level-' + (index + 1),
      '第 ' + (index + 1) + ' 关 ' + item.name + (ban ? ' 未解锁' : ''),
      x - 29,
      y - 26,
      58,
      54,
      () => {
        v.selected = index;
        if (ban) a.pageTip('完成第 ' + index + ' 关后解锁');
      },
    );
  });
  const y = h - 142;
  u.panel(9, y, 372, 84, 21, 'paper', 4);
  mini(u, level, 20, y + 11, 77, 62);
  u.text('第 ' + (sel + 1) + ' 关', 108, y + 27, 20, ink, 'left', 110);
  u.text(level.name, 108, y + 55, 15, brown, 'left', 116);
  u.btn(
    'level-start',
    locked ? '未解锁' : '开始',
    [234, y + 15, 134, 53],
    () => a.start(sel, { practice: trial }),
    {
      disabled: locked,
      tone: 'lemon',
      symbol: locked ? 'lock' : 'go',
      text: locked ? '未解锁' : '开始',
      sz: 22,
    },
  );
  if (a.data.steps.levels || !a.settings.guide)
    u.text(level.subtitle, 195, h - 26, 15, 'white', 'center', 350, ink, 3.5);
  a.teach('levels', /^level-/, '点航点查看阵型，再按开始出发');
}

// Match the on-court arrow, even when wind moves the parachute sideways.
export function catchHint(s) {
  let next;
  for (const p of s.people) {
    if (p.status === 'falling' && (!next || p.y + p.r > next.y + next.r)) next = p;
  }
  if (!next) return '';
  const dx = getPersonLandingX(s, next) - s.paddle.x;
  if (Math.abs(dx) <= s.paddle.w * 0.19) return '对准了！保持位置，正中接人 +200 分';
  return dx < 0 ? '向左拖滑杆，对准落点箭头接人' : '向右拖滑杆，对准落点箭头接人';
}

function play(u, a) {
  drawPlay(u, a);
  const s = a.game,
    y = u.h * 0.63;
  if (a.ending) return;
  if (a.duel) {
    if (a.countdown > 0)
      a.teach(
        'race-' + (a.duel.online ? 'web' : a.duel.handoff ? 'pass' : 'cpu'),
        /^paddle|^bolt/,
        '自动发球，横拖接应，60 秒比总分',
        u.h * 0.7,
      );
    return;
  }
  const landing = a.settings.guide && !a.data.steps.catch && catchHint(s);
  if (landing) {
    a.teach('catch', /^never$/, landing, 76);
  } else if (s.phase === 'ready') {
    if (s.revivePrep && !a.paintedNotice) {
      u.rect(91, 54, 139, 30, 15, '#0d344bef', '#fff3cd', 1.5);
      u.icon('pause', 109, 69, 22, '#ffdd63');
      u.text('先移艇，再发球', 173, 70, 14, '#fffdf3', 'center', 104);
    } else if (!a.data.steps.launch && a.settings.guide)
      a.teach('launch', /^launch$/, '点球场瞄准，按右下角三角发球', 76);
    else if (!s.people.some((p) => p.status === 'falling' || p.status === 'waiting')) {
      const title = a.starting ? '正在准备…' : s.level.name;
      u.text(title, 195, y - 20, 24, '#fffdf3', 'center', 340, '#1b597c', 4);
      u.text(s.level.subtitle, 195, y + 11, 15, '#fffdf3', 'center', 318, '#1b597c', 3);
    }
  } else if (s.energy === 100 && boltTarget(s)) {
    a.teach('bolt', /^bolt$/, '点闪电召回球，击穿高亮吊笼', 76);
  } else if (!a.data.steps.steer) {
    a.teach('steer', /^paddle/, '横拖底部滑杆，接住球和队员', 76);

  }
}

function pause(u, a) {
  drawPlay(u, a);
  u.buttons = [];
  u.rect(0, 0, 390, u.h, 0, '#0a28478f');
  const online = a.duel?.online;
  u.header(online ? '对战菜单' : '暂停');
  const y = u.h * 0.5 - 23;
  u.face(0, 179, y + 25, 274);
  u.panel(22, y, 346, 247, 42, 'paper', 6);
  u.part('wing', 195, y + 4, 157, 38);
  u.text(
    online
      ? '竞速继续 · 剩余 ' + Math.ceil(a.remaining) + ' 秒'
      : a.game.level.name + '   ·   已救 ' + a.game.totalRescued + ' 人',
    195,
    y + 41,
    16,
    brown,
  );
  u.btn('resume', '继续游戏', [51, y + 65, 288, 57], () => a.resume(), {
    tone: 'accent',
    symbol: 'go',
    text: '继续游戏',
    sz: 25,
    icon: 32,
  });
  const actions = [
    online
      ? [
          'reconnect',
          '重连',
          'retry',
          () => {
            a.rooms.issue = true;
            a.rooms.next = 0;
            a.resume();
          },
        ]
      : ['restart', '重试', 'retry', () => a.retry()],
    ['pause-settings', '设置', 6, () => a.open('settings')],
    a.preview
      ? ['return-preview', '结束试玩', 'back', () => a.exitGame()]
      : ['home', online ? '退出' : '主页', 'home', () => a.home()],
  ];
  actions.forEach(([id, label, symbol, act], i) => {
    const x = 54 + i * 99;
    u.btn(id, label, [x, y + 143, 83, 77], act, { r: 21, text: '' });
    u.rect(x + 5, y + 149, 73, 63, 17, '#ffedce');
    u.icon(symbol, x + 41, y + 167, 32);
    u.text(label, x + 41, y + 198, 16);
  });
  a.teach(
    online ? 'menu' : 'pause',
    /^(resume|pause-settings|home)$/,
    online ? '对战不会暂停，点继续返回赛场' : '点齿轮调整声音、动态和操作灵敏度',
  );
}
function result(u, a) {
  const s = a.game,
    d = a.duel,
    endless = s.mode === 'endless',
    won = d ? a.raceVerdict > 0 : s.phase === 'won';
  const last = s.levelIndex === 29,
    advance = won && !d && (!a.practice || a.platform.dev) && !a.shared && !endless;
  const tie = d && a.raceVerdict === 0,
    photo = won || tie || (endless && s.totalRescued);
  const title = d
    ? tie
      ? '势均力敌'
      : won
        ? '竞速获胜'
        : '再追一步'
    : endless
      ? '无尽归航'
      : won
        ? '全员归队'
        : '救援未完成';
  const caption = d
    ? d.handoff
      ? '二号机  /  一号机'
      : '我方得分  /  对手得分'
    : endless
      ? '第 ' + s.endlessWave + ' 波 · 最高 ' + a.progress.endlessBest + ' 人'
      : won
        ? a.shared
          ? '挑战完成！'
          : '接回全部 6 位队员'
        : s.lossReason === 'no-lives'
          ? '球用完了，接住回弹的光球'
          : '队员落入安全网，先去伞下接人';
  a.description =
    title +
    '，' +
    caption +
    '。救回 ' +
    s.totalRescued +
    ' 人，' +
    s.score +
    ' 分。' +
    a.rankingNote;
  const h = u.h,
    ad = a.canAdvertise;
  landscape(u, a.scene, 0, 0, 390, h, true);
  ambient(u, a.scene);
  const bottom = h - 135,
    y = bottom - (ad ? 307 : 252);
  if (won || tie)
    for (let i = 0; i < 33; i++) {
      const x = (i * 121 + 15 + sin(i + u.t * 2) * 18) % 390;
      u.transform(x, (i * 83 + u.t * 87) % h, u.t * 4 + i, 1, 1, () =>
        u.rect(-3, -5, 6, 10, 2, ['#f95643', '#ffcc2b', '#24d4ab', '#fffbda'][i % 4]),
      );
    }
  u.header(title, false);
  const artWidth = Math.min(photo ? 344 : 255, (y - 63) * (photo ? 1.9 : 1.38));
  u.face(photo ? 1 : 2, 195, y + 12 + sin(u.t * 2) * 3, artWidth);
  if (advance && !a.practice) {
    const stars = a.data.stars[s.levelId] || 1;
    for (let i = -1; i <= 1; i++) {
      const k = clamp((a.time - a.since - i * 0.09) * 6, 0, 1);
      u.alpha(i + 1 < stars ? 1 : 0.4, () =>
        u.icon(14, 195 + 69 * i, 105 + 13 * Math.abs(i), k * (i ? 54 : 68)),
      );
    }
  }
  u.panel(21, y, 348, bottom - y, 32, 'paper', 6);
  u.part('wing', 195, y + 1, 145, 34);
  u.text(caption, 195, y + 39, 17, ink, 'center', 306);
  u.icon(d ? 8 : 1, 96, y + 79, 40);
  u.text(
    d ? s.score + ' / ' + a.opponent.score : s.score + ' 分',
    211,
    y + 80,
    30,
    '#9d4419',
    'center',
    201,
    '#fff8cd',
    3,
  );
  u.text(
    '救回 ' +
      s.totalRescued +
      ' 人   ·   正中 ' +
      s.perfect +
      ' 次   ·   ' +
      s.bestRescueCombo +
      ' 连救',
    195,
    y + 117,
    16,
    brown,
  );
  u.text(
    a.rankingNote + (a.earned ? '   +' + a.earned + ' 金币' : ''),
    195,
    y + 150,
    14,
    '#376478',
    'center',
    303,
  );
  if (a.newBest) {
    u.transform(318, y + 75, -0.17, 1, 1, () =>
      u.text('新纪录', 0, 0, 17, '#ee4224', 'center', 64, 'white', 3.2),
    );
  }
  const primary = advance ? (last ? '航线图' : '下一关') : d ? '再战一局' : '重新挑战';
  u.btn(
    advance ? 'next' : 'retry',
    primary,
    [61, y + 178, 268, 52],
    () => {
      if (advance) {
        if (last) {
          a.exitGame();
          if (a.screen !== 'levels') a.open('levels', { selected: 29, chapter: 4 });
        } else a.start(s.levelIndex + 1, { practice: a.practice });
      } else a.retry();
    },
    { symbol: advance ? 'go' : 'retry', text: primary, sz: 22, tone: 'accent' },
  );
  if (ad)
    u.btn('revive', '看视频补一球', [81, y + 245, 228, 42], () => a.revive(), {
      tone: 'mint',
      disabled: a.rewardBusy,
      symbol: 'video',
      text: a.rewardBusy ? '等待播放结果…' : '看视频补一球',
      sz: 17,
    });
  const buttons = [
    ['home', '主页', 'home', () => a.home()],
    advance
      ? ['retry', '重试', 'retry', () => a.retry()]
      : ['back-result', '返回', 'back', () => a.exitGame()],
    d?.online
      ? ['duel-rank', '排行', 1, () => a.open('leaderboard', { tab: 3 })]
      : ['share-rescue', '分享', 'share', () => a.shareLevel()],
  ];
  buttons.forEach(([id, label, symbol, action], i) =>
    u.btn(id, label, [15 + 122 * i, bottom + 21, 115, 46], action, {
      symbol,
      text: label,
      icon: 27,
      sz: 17,
    }),
  );
  if (ad) a.teach('ad', /^revive$/, '完整观看可补一球，每局一次，不入榜');
  else if (d) a.teach('duel-result', /^(retry|home|back-result)$/, '同一对手每天最多一场计分');
  else
    a.teach(
      won ? 'pass' : 'loss',
      /^(next|retry|home)$/,
      won ? '保留两球、正中三次可得三星' : '免费重试，居中接应攒电更快',
    );
}

function settings(u, a) {
  const y = Math.max(104, u.h * 0.5 - 239);
  u.header('设置', true, () => a.open('help'));
  u.panel(15, y, 360, 433, 28, 'paper', 5);
  const fields = [
    ['music', '背景音乐', '♪'],
    ['sound', '碰撞与救援音效', 'volume'],
    ['vibration', '振动反馈', '〽'],
    ['reduce', '减弱动态', '≈'],
    ['guide', '新手提示', 'help'],
  ];
  fields.forEach(([key, label, icon], i) => {
    const cy = y + 39 + i * 55,
      enabled = a.settings[key];
    if (icon.length > 1) u.icon(icon, 49, cy, 26);
    else u.text(icon, 49, cy + 1, 24, brown);
    u.text(label, 75, cy, 17, ink, 'left', 188);
    u.panel(289, cy - 14, 61, 28, 15, enabled ? 'mint' : 'metal', 2);
    u.dot(enabled ? 334 : 305, cy, 12, 'white', brown, 1.4);
    if (enabled) u.icon('check', 305, cy, 14, '#fff7ca');
    u.hit(key, label, 28, cy - 24, 334, 48, () => a.set(key, !enabled), false, 'switch');
    u.line(
      [
        [36, cy + 27],
        [352, cy + 27],
      ],
      '#deb888',
      1,
    );
  });
  const at = [0.75, 1, 1.3].indexOf(a.settings.sensitivity);
  u.text('滑动灵敏度', 45, y + 320, 17, ink, 'left');
  u.btn(
    'speed-less',
    '减小灵敏度',
    [194, y + 298, 44, 41],
    () => a.set('sensitivity', [0.75, 0.75, 1][at]),
    { symbol: 'minus', disabled: at === 0 },
  );
  u.text(['平稳', '标准', '灵敏'][at], 272, y + 321, 16);
  u.btn(
    'speed-more',
    '提高灵敏度',
    [307, y + 298, 44, 41],
    () => a.set('sensitivity', [1, 1.3, 1.3][at]),
    { symbol: 'plus', disabled: at === 2 },
  );
  u.btn(
    'guide-reset',
    '重看引导',
    [34, y + 365, 152, 44],
    () => {
      a.data.steps = {};
      a.set('guide', true);
      a.toast('引导已重置，进度保留');
    },
    { symbol: 'retry', text: '重看引导', sz: 16 },
  );
  u.btn('help-book', '救援手册', [201, y + 365, 151, 44], () => a.open('help'), {
    symbol: 0,
    text: '救援手册',
    tone: 'lemon',
    sz: 16,
  });
  if (a.platform.diagnostics)
    u.btn('dev-tools', '开发工具', [110, y + 446, 170, 42], () => a.open('dev'), {
      tone: 'teal',
      sz: 16,
    });
  else if (y + 492 < u.h - 54)
    u.text('云港救援队   2.0.0', 195, y + 473, 14, '#fff9ea', 'center', 330, ink, 3);
  a.teach(
    'settings',
    /^(music|sound|reduce|vibration|guide|speed-|help-)/,
    '可单独关闭音乐、音效或减弱动态',
  );
}

function help(u, a, v) {
  const pages = [
    [
      '驾驶救生艇',
      [
        '点球场调整发球角度，再按三角发射。',
        '在底部滑杆或场中左右拖动救生艇。',
        '用艇的边缘接球，改变反弹方向。',
        '键盘 ← → 或 A / D 横移，Q / E 瞄准。',
        '空格发射或放雷翼，Esc 暂停、返回。',
      ],
    ],
    [
      '全员归队',
      [
        '同一关的六人都接住才过关。',
        '留意伞下箭头，优先救人。漏接会失败。',
        '接应正中加 200 分，两次连救展开双翼。',
        '救回工程师展翼 8 秒，医疗员可补球。',
        '保留两球、正中三次，各多得一颗星。',
      ],
    ],
    [
      '雷翼和机关',
      [
        '击碎砖块、接球和救人都能充电。',
        '满电点闪电或上划，召回球向高亮笼冲刺。',
        '能击穿普通砖和笼，钢板会弹开光球。',
        '钥匙打开同色门，三球标志最多分成三球。',
        '红色脉冲清除附近的砖，侧风会改变落点。',
      ],
    ],
    [
      '云海竞速',
      [
        '双方同一条航线，倒计时后自动发球。',
        '限时 60 秒，比总分、救回人数、正中次数。',
        '漏接断连击，掉球自动补发，不扣生命。',
        '联机离开菜单仍计时，底部彩线是对手。',
        '双方均有操作、至少救回一人可参加计分。',
      ],
    ],
    [
      '飞行档案',
      [
        '金币可通过签到、任务、首通和计分对战获得。',
        '外观不会改变接应范围，试玩不消耗金币。',
        '无尽按救回总人数排行，单关速通按用时。',
        '只有服务端核对通过的正式成绩进入榜单。',
        '同一对手每天仅首次有效竞速可获得积分。',
      ],
    ],
  ];
  u.header('救援手册');
  const [title, rows] = pages[v.page];
  const top = (u.h - 405) / 2;
  u.face(v.page === 3 ? 3 : 0, 195, top + 12, Math.min(229, (top - 53) * 1.6));
  u.panel(12, top, 366, 308, 26, 'paper', 4);
  u.text(title, 195, top + 38, 24);
  rows.forEach((line, i) => {
    u.icon([0, 13, 14, 1, 4][i], 39, top + 89 + 45 * i, 24);
    u.text(line, 61, top + 89 + 45 * i, 15, ink, 'left', 297, '', 0, false);
  });
  u.pages(v, pages.length, 1, top + 331);
}
export function dialog(u, v) {
  const a = u.app;
  u.rect(0, 0, 390, u.h, 0, '#08274580');
  const lines = u.lines(v.message, 289, 16);
  const height = 163 + lines.length * 25,
    top = (u.h - height) * 0.5;
  u.panel(24, top, 342, height, 26, 'paper', 5);
  u.text(v.title, 195, top + 41, 22);
  lines.forEach((line, i) =>
    u.text(line, 195, top + 81 + i * 25, 16, brown, 'center', 293, '', 0, false),
  );
  u.btn('cancel', '取消', [45, top + height - 70, 121, 45], () => a.back(), { sz: 17 });
  u.btn(
    'confirm',
    v.label,
    [182, top + height - 70, 161, 45],
    () => {
      if (v.id !== 'handoff') a.back();
      v.yes();
    },
    { tone: 'accent', sz: 18 },
  );
}
export function drawPage(u, a) {
  const v = a.view;
  if (v.id === 'home') return home(u, a);
  if (v.id === 'levels') return levels(u, a, v);
  if (v.id === 'play') return play(u, a);
  if (v.id === 'pause') return pause(u, a);
  if (v.id === 'result') return result(u, a);
  landscape(u, a.scene, 0, 0, 390, u.h, true);
  ambient(u, a.scene);
  if (a.platform.diagnostics && ['dev', 'requests', 'console'].includes(v.id))
    return a.platform.diagnostics(u, a, v);
  if (v.id === 'confirm') return dialog(u, v);
  if (v.id === 'handoff') {
    u.header('换手出发', false);
    u.face(3, 195, u.h * 0.47, 376);
    return dialog(u, {
      title: '轮到二号机',
      message: '一号机获得 ' + a.game.score + ' 分。将设备交给第二位玩家，再开始同一条航线。',
      id: 'handoff',
      label: '准备好了',
      yes: () =>
        a.startRace({ handoff: true, first: a.game, seed: a.duel.seed, mode: a.duel.mode }),
    });
  }
  if (v.id === 'settings') return settings(u, a);
  if (v.id === 'help') return help(u, a, v);
  if (['store', 'bag', 'item', 'preview', 'tasks', 'wheel', 'prizes', 'history'].includes(v.id))
    return shopPage(u, a, v);
  socialPage(u, a, v);
}
