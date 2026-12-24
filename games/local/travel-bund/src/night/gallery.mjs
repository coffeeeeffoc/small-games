import { walkingRoute } from './wayfinding.mjs';
import { paper, quiet, ink, rust, mint } from './paint.mjs';
import {
  places,
  missions,
  modes,
  viewpoints,
  HZ,
  compare,
  area,
  distance,
  nodes,
  pathLength,
  heading,
} from './trail.mjs';
import { statusText } from './club.mjs';

const time = (tick) => (tick / HZ).toFixed(1) + ' 秒';
export function home(a, u) {
  const { c, w, h, x, gold } = u;
  const cx = Math.max(w * 0.213, 166),
    y = h * 0.285;
  u.fade(
    -100,
    -100,
    w * 0.48 + 100,
    h + 200,
    ['#040e10', 'rgba(5,16,17,.89)', 'rgba(6,18,18,.64)', 'rgba(4,14,17,0)'],
    true,
  );
  u.fade(-150, h - 138, w + 300, 196, ['rgba(5,14,19,0)', 'rgba(4,14,17,.52)', '#040f15']);
  c.save();
  c.shadowColor = '#040d10';
  c.shadowBlur = 14;
  const metal = c.createLinearGradient(0, y - 30, 0, y + 30);
  metal.addColorStop(0, '#ffe9b7');
  metal.addColorStop(0.42, '#ffedc6');
  metal.addColorStop(1, '#da9752');
  u.spaced('外滩漫游', cx, y, Math.min(w * 0.072, 62), 5, metal, 'bs');
  c.restore();
  u.ornament(cx, y - 56, 170);
  u.spaced('上海·黄浦江畔', cx, y + 52, 14, 1.5, paper, 's');
  for (const d of [-1, 1]) {
    u.line([cx + d * 68, y + 52, cx + d * 113, y + 52], gold, 0.85);
    u.diamond(cx + d * 69, y + 52, 2.5);
  }
  u.button('start', '选择玩法', cx - 116, y + 86, 232, 48, () => a.choose(), 'gold');
  u.button('enter-world', a.bookmark ? '继续漫游' : '自由漫游', cx - 116, y + 143, 232, 46, () =>
    a.free(),
  );
  if (a.rooms.pending)
    u.button(
      'return',
      '返回约战房间',
      cx - 92,
      Math.min(h - 55, y + 193),
      184,
      38,
      () => a.offerReturn(),
      'bare',
      'people',
    );
  u.button(
    'settings',
    '设置',
    w - 111 - a.size.capsule,
    19,
    96,
    41,
    () => a.open('settings'),
    '',
    'gear',
  );
  const bar = [
    ['album', '足迹', 'book'],
    ['duel', '双人', 'cup'],
    ['club', '漫游社', 'people'],
    ['rewards', '收藏', 'shop'],
  ];
  for (const [i, [id, label, icon]] of bar.entries()) {
    const px = w - 274 + i * 72,
      py = h - 52;
    if (u.hot(id, label, px - 32, py - 34, 64, 67, () => a.open(id))) {
      u.circle(px, py - 11, 22, '#635038');
    }
    if (i > 0) u.line([px - 36, py - 19, px - 36, py + 15], 'rgba(255,234,183,.3)', 0.7);
    c.save();
    c.shadowBlur = 7;
    c.shadowColor = '#000';
    u.icon(icon, px, py - 13, 25, '#ffdea6');
    u.text(label, px, py + 16, 15, paper, 'center', 64, 's');
    c.restore();
    u.badge(px + 15, py - 25, id === 'club' ? a.club.unread : id === 'rewards' && a.rewardsReady);
  }
  if (a.journal.temporary || a.dev)
    u.text(a.dev ? '开发试玩 · 不保存' : '临时游玩 · 进度无法保存', x, h - 22, 13, rust);
}
function picture(u, id, cx, cy, w, h, label, sub, angle) {
  const { c } = u;
  c.save();
  c.translate(cx, cy);
  c.rotate(angle);
  const x = -w / 2,
    y = -h / 2;
  c.shadowColor = 'rgba(0,0,0,.7)';
  c.shadowBlur = 17;
  c.shadowOffsetY = 9;
  u.fill('#f5e5c8', x, y, w, h);
  c.shadowColor = 'transparent';
  c.shadowOffsetY = 0;
  const hh = h - (sub ? 68 : 47);
  u.image(id, x + 9, y + 9, w - 18, hh);
  u.text(label, 0, h / 2 - (sub ? 37 : 19), 17, ink, 'center', w - 18, 'bs');
  if (sub) u.text(sub, 0, h / 2 - 15, 13, '#564736', 'center', w - 18);
  c.restore();
}
const art = [
  'statueN',
  'clock',
  'suzhou',
  'mast',
  'view',
  'dome',
  'bridgeS',
  'nanjing',
  'clock',
  'nanjing',
  'bullView',
  'peace',
].map((id) => 'place/' + id);
const categories = ['detect', 'tail', 'odd'];
export function levels(a, u, v) {
  const progress = a.club.verified,
    kind = v.mode;
  u.header(
    kind ? modes[kind][0] : '选择玩法',
    () => a.back(),
    progress === undefined
      ? '本机完成  ' + Object.keys(a.data.best).length + ' / 12'
      : '已核验  ' + progress + ' / 12',
  );
  if (!kind) {
    const card = Math.min(275, (u.w - 104) / 3),
      top = 84,
      bottom = u.h - 76;
    for (const [i, mode] of categories.entries()) {
      const x = u.x + (i - 1) * (card + 14) - card / 2,
        h = bottom - top;
      const hot = u.hot('mode-' + mode, modes[mode][0], x, top, card, h, () =>
        a.open('levels', { mode }),
      );
      u.panel(x, top, card, h, hot ? '#854b24' : '#d8bd8c', u.gold);
      u.panel(x + 3, top + 3, card - 6, h - 6, '#142c31', '#443128');
      u.image(
        ['place/clock', 'place/nanjing', 'place/suzhou'][i],
        x + 6,
        top + 6,
        card - 12,
        h - 12,
        1.04,
      );
      u.fade(x + 6, top + 6, card - 12, h - 12, [
        'rgba(5,14,19,.08)',
        'rgba(2,14,18,.16)',
        'rgba(3,18,22,.87)',
        '#04191e',
      ]);
      const num = missions.filter((m) => m.mode === mode && a.data.best[m.id]).length;
      u.panel(x + 13, top + 13, 66, 26, 'rgba(4,14,18,.8)', u.gold, 4);
      u.text(num + ' / 4', x + 46, top + 26, 14, paper);
      u.ornament(x + card / 2, bottom - 105, 85);
      u.spaced(modes[mode][0], x + card / 2, bottom - 79, 24, 3, paper, 'bs');
      u.wrap(modes[mode][1], x + card / 2, bottom - 43, card - 31, 14, u.gold, 'center', 2);
    }
    u.button(
      'free-mode',
      '自由漫游',
      u.x - 206,
      u.h - 66,
      187,
      43,
      () => (a.session ? a.back() : a.free()),
      '',
      'map',
    );
    u.button(
      'duel',
      '瞬间记忆 · 双人',
      u.x + 12,
      u.h - 66,
      199,
      43,
      () => a.open('duel'),
      '',
      'cup',
    );
    return;
  }
  const list = missions.filter((d) => d.mode === kind);
  const walk = a.session?.mode === 'free' ? a.camera : null;
  const lengths = walk ? list.map((d) => pathLength(walkingRoute(walk, d.start))) : [];
  const closest = lengths.indexOf(Math.min(...lengths));
  const cw = Math.min(245, (u.w - 92) / 4),
    ch = Math.min(u.h - 159, 314),
    cy = 125 + ch / 2;
  u.tabs(
    categories.map((k) => modes[k][0]),
    u.x - 214,
    69,
    428,
    categories.indexOf(kind),
    (i) => {
      v.mode = categories[i];
      a.dirty();
    },
    'category',
  );
  list.forEach((d, i) => {
    const x = u.x + (i - 1.5) * (cw + 7),
      best = a.data.best[d.id];
    const hot = u.hot('mission-' + d.id, d.title, x - cw / 2, cy - ch / 2, cw, ch, () =>
      a.brief(d),
    );
    picture(
      u,
      art[d.id - 1],
      x,
      cy - (hot ? 3 : 0),
      cw - 3,
      ch,
      d.title,
      d.zone,
      (i % 2 ? 1 : -1) * 0.014,
    );
    u.panel(x - cw / 2 + 13, cy - ch / 2 + 14, 54, 28, ink, u.gold);
    u.text(i + 1 + ' 级', x - cw / 2 + 40, cy - ch / 2 + 28, 14, paper);
    if (walk && i === closest) {
      u.panel(x - cw / 2 + 11, cy + ch / 2 - 97, cw - 22, 29, ink, null);
      u.text('最近  ' + Math.round(lengths[i]) + ' 米', x, cy + ch / 2 - 82, 14, u.gold);
    } else if (best) {
      u.panel(x - cw / 2 + 11, cy + ch / 2 - 97, cw - 22, 29, ink, null);
      u.text(best.score ? time(best.tick) : '练习完成', x, cy + ch / 2 - 82, 14, mint);
    }
  });
}
export function brief(a, u, v) {
  const d = v.def,
    sw = Math.min(295, u.w * 0.337),
    cx = u.w * 0.676;
  u.header(d.title, () => a.back(), modes[d.mode][0]);
  picture(
    u,
    art[d.id - 1],
    u.w * 0.243,
    u.y + 12,
    sw,
    Math.min(u.h - 133, 308),
    d.zone,
    '行动 ' + d.id.toString().padStart(2, '0'),
    -0.043,
  );
  u.spaced(d.zone, cx, u.y - 93, 20, 3, u.gold, 'bs');
  u.wrap(d.lead, cx, u.y - 52, u.w * 0.44, 17, paper, 'center', 3);
  u.ornament(cx, u.y + 11, 134);
  u.text(
    d.seconds +
      ' 秒   ·   ' +
      (d.mode === 'odd'
        ? '排除 ' + d.need + ' 处异常'
        : d.mode === 'tail'
          ? '隐蔽跟随，最后截停'
          : '勘验、回放、推理'),
    cx,
    u.y + 42,
    16,
    mint,
  );
  u.text('可直接开始。使用额外提示后为练习局。', cx, u.y + 72, 13.5, quiet);
  u.button('begin', '进入现场', cx - 114, u.y + 97, 228, 47, () => a.begin(d), 'gold');
}
const failures = {
  mistakes: ['三次误判', '再检查一下物证或现场的运动规律。'],
  seen: ['身份暴露', '留出四米以上。目标回头时按住隐蔽。'],
  lost: ['跟丢了', '别落后二十四米以上，最后二十米可以冲刺。'],
  time: ['时间已到', '打开地图看路线，保持移动。'],
};
export function result(a, u) {
  const s = a.session,
    g = s.run,
    d = g.def,
    win = g.state === 'won';
  const [title, reason] = failures[g.state] || [
    '完成行动',
    d.wrap ||
      (d.mode === 'tail'
        ? '没有惊动目标，你在终点前拦下了他。'
        : '异常已经全部排除，街面恢复了平常的样子。'),
  ];
  u.header(title, () => a.home(), statusText[a.club.scoreStatus] || '仅本机记录');
  const y = u.y - 14,
    c = u.x;
  u.panel(c - 293, y - 99, 586, 191, '#e6d1a9', '#fff3d6', 12);
  u.panel(c - 286, y - 92, 572, 177, null, '#76552e', 8);
  u.spaced(d.title, c, y - 63, 24, 3, '#473224', 'bs');
  u.wrap(reason, c, y - 25, 510, 15, '#432e1d', 'center', 2);
  u.ornament(c, y + 19, 162, '#a47344');
  u.text(
    '用时  ' + time(g.tick) + '      得分  ' + g.score + '      失误  ' + g.misses + ' 次',
    c,
    y + 46,
    16,
    '#402c23',
    'center',
    492,
    'bs',
  );
  u.text(
    s.credit ? '首次完成  +' + s.credit + ' 金币' : s.assist ? '练习完成，不计排行' : d.zone,
    c,
    y + 70,
    13,
    '#704527',
  );
  const options = [
    ['roam', '原地漫游', () => a.roam()],
    [
      'choose',
      '选择玩法',
      () => {
        a.home();
        a.choose();
      },
    ],
    ['retry', '再来一次', () => a.begin(d)],
  ];
  if (win) options.push(['next', '下一挑战', () => a.nextBrief()]);
  else if (a.adAvailable) options.push(['extra', '视频续玩', () => a.extra()]);
  const span = Math.min(178, (u.w - 108) / options.length);
  options.forEach(([id, name, fn], i) =>
    u.button(
      id,
      name,
      c + (i - options.length / 2) * span + 3,
      u.h - 82,
      span - 6,
      48,
      fn,
      i === options.length - 1 ? 'gold' : '',
    ),
  );
}
export function album(a, u, v) {
  u.header(
    '足迹手册',
    () => a.back(),
    '到访 ' +
      a.data.stamps.length +
      '/' +
      viewpoints.length +
      '    辨位 ' +
      a.data.echoes.length +
      '/3',
  );
  const width = Math.min(238, (u.w - 126) / 3),
    cy = u.y - 8,
    h = Math.min(241, u.h - 169);
  for (const [i, id] of viewpoints.slice(v.page * 3, v.page * 3 + 3).entries()) {
    const cx = u.x + (i - 1) * (width + 11);
    const hot = u.hot('landmark-' + id, places[id][0], cx - width / 2, cy - h / 2, width, h, () =>
      a.open('detail', { id }),
    );
    picture(
      u,
      'place/' + id,
      cx,
      cy - (hot ? 4 : 0),
      width,
      h,
      places[id][0],
      a.data.stamps.includes(id) ? '已到访' : '等待发现',
      i === 1 ? 0.02 : -0.02,
    );
  }
  u.pager(Math.ceil(viewpoints.length / 3), v.page, (n) => a.tabPage(n), u.h - 62, u.x - 175);
  u.button(
    'show',
    a.festival ? '看江上烟花' : '集四处足迹看烟花',
    u.x - 15,
    u.h - 85,
    216,
    46,
    () => a.celebrate(),
    a.festival ? 'gold' : '',
  );
}
export function detail(a, u, { id }) {
  const [name, fact] = places[id],
    cx = u.w * 0.69;
  u.header(name, () => a.back(), a.data.stamps.includes(id) ? '已到访' : '等待发现');
  picture(
    u,
    'place/' + id,
    u.w * 0.264,
    u.y + 6,
    u.w * 0.35,
    Math.min(272, u.h - 124),
    name,
    '上海 · 外滩',
    -0.04,
  );
  u.spaced('街区手记', cx, u.y - 93, 22, 3, u.gold, 'bs');
  u.wrap(fact, cx, u.y - 51, u.w * 0.396, 17, paper, 'center', 3);
  u.ornament(cx, u.y + 24, 167);
  u.button('visit', '到这里', cx - 85, u.y + 54, 170, 47, () => a.teleport(id), 'gold');
  u.button('walk-here', '步行导航', cx - 85, u.y + 110, 170, 42, () => a.navigate(id));
}
export function duel(a, u, v) {
  u.header('瞬间记忆', () => a.back(), '六轮观察  ·  75 秒');
  const x = u.w * 0.68;
  picture(
    u,
    'place/view',
    u.w * 0.236,
    u.y + 18,
    u.w * 0.316,
    Math.min(u.h - 125, 281),
    '外滩观景台',
    '记住现场 · 找出变化',
    -0.054,
  );
  u.tabs(['人机', '同机', '联网'], x - u.w * 0.23, 85, u.w * 0.46, v.tab, (i) => a.tab(i));
  const desc = [
    '三秒记住四件物品，点出变动的那件。',
    '第一位完成后换手，两人看到同样的变化。',
    '创建房间约上好友，或随机寻找对手。',
  ][v.tab];
  u.wrap(desc, x, u.y - 39, u.w * 0.45, 16, paper, 'center');
  if (v.tab === 0)
    u.tabs(
      ['新手', '行家', '大师'],
      x - 153,
      u.y + 4,
      306,
      v.difficulty ?? 1,
      (i) => {
        v.difficulty = i;
        a.dirty();
      },
      'difficulty',
    );
  else u.text(v.tab === 1 ? '交接时计时暂停' : '联机对局无法暂停', x, u.y + 28, 15, mint);
  u.text('先比答对数，再比得分和失误次数', x, u.y + 70, 14, quiet);
  u.button(
    'duel-go',
    ['开始切磋', '第一位上场', '约战大厅'][v.tab],
    x - 111,
    u.y + 98,
    222,
    47,
    () => (v.tab === 2 ? a.open('rooms') : a.localRace(v.tab === 1, v.difficulty ?? 1)),
    'gold',
  );
}
export function finish(a, u) {
  const s = a.session,
    second = s.mode === 'pass',
    g = second ? s.rival : s.run,
    r = second ? s.run : s.rival;
  const verdict = compare(g, r);
  const names = second ? ['第一位', '第二位'] : [a.club.name, s.label];
  u.header('对决结果', () => a.home(), s.online ? '联网对决' : '本机对决');
  for (const [i, row] of [g, r].entries()) {
    const y = 80 + i * 94,
      win = (i ? -1 : 1) * verdict > 0;
    u.panel(58, y, u.w - 116, 82, '#11292b', win ? u.gold : '#375052');
    u.icon(win ? 'cup' : 'flag', 96, y + 41, 28, win ? u.gold : quiet);
    u.text(names[i], 130, y + 27, 19, win ? u.gold : paper, 'left', u.w * 0.27);
    u.text(
      row.withdrawn ? '已退出' : '答对 ' + row.count + ' 轮   ·   失误 ' + row.misses + ' 次',
      130,
      y + 57,
      15,
      quiet,
      'left',
    );
    u.image(i ? 'bridge' : 'peace', u.x - 10, y + 9, 130, 64);
    u.text(row.score + ' 分', u.w - 89, y + 41, 27, paper, 'right', 160, 's');
  }
  u.text(!verdict ? '平分秋色' : names[verdict > 0 ? 0 : 1] + ' 胜出', u.x, u.h - 107, 19, u.gold);
  u.button('leave', '返回首页', u.x - 212, u.h - 83, 198, 48, () => a.home());
  u.button(
    'rematch',
    s.online && a.rooms.room?.quickMatch ? '重新匹配' : '再来一局',
    u.x + 14,
    u.h - 83,
    198,
    48,
    () => (s.online ? a.rooms.rematch() : a.localRace(second, s.difficulty)),
    'gold',
  );
}
