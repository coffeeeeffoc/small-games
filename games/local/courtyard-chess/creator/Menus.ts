import {
  area,
  row,
  screen,
  header,
  drawer,
  avatar,
  type Action,
} from '../../../../platforms/creator-club/src/Layout';
import { clamp, cut } from '../../../../platforms/creator-club/src/Paint';
import { host } from '../../../../platforms/creator-club/src/Host';
import { families, variant } from '../rules/catalog.mjs';
import { create } from '../rules/game.mjs';
import type { Game } from './Game';
import { actor, position, stone } from './Stones';
import { glint, reading } from './Summer';
import { lesson } from './Play';

function autumn(g: Game, x: number, y: number, w: number, h: number) {
  const c = g.c,
    v = c.v;
  if (!c.motion) return;
  for (let i = 0; i < 7; i++) {
    const p = (g.now * 0.072 + i * 0.371) % 1;
    const a = i * 7 + g.now * 0.9;
    const cx = x + w * (i % 2 ? 0.94 : 0.06) + Math.sin(a) * w * 0.043;
    const cy = y + h * p;
    const theme = c.equip['主题'];
    if (theme === 'dusk') v.dot(cx, cy, 2.6 + Math.sin(a), '#FFFF9BCC', '#F1DF6D44', 5);
    else if (theme === 'snow') v.dot(cx, cy, 2.7 + Math.cos(a), '#FFFFFFBF');
    else if (theme === 'peach') v.dot(cx, cy, 3, '#FF9FC8D9', '#FFF4E4', 1);
    else if (i % 3 === 2)
      v.image('pieces14', cx, cy, 17 + Math.sin(a) * 4, 18, '#FFBA66C9', i * 91 + g.now * 55);
    else v.dot(cx, cy, 2 + Math.sin(a) * 1.5, '#FFF79A93');
  }
}
function links(g: Game, x: number, y: number, w: number, h: number) {
  const c = g.c,
    v = c.v,
    n = c.net;
  const items: [string, number, string][] =
    n.enabled && !c.trial
      ? [
          ['好友', 5, 'friends'],
          ['排行', 6, 'rank'],
          ['商城', 7, 'shop'],
          ['背包', 13, 'bag'],
          ['转盘', 11, 'wheel'],
        ]
      : [
          ['任务', 24, 'tasks'],
          ['玩法', 26, 'help'],
          ['商城', 7, 'shop'],
          ['背包', 13, 'bag'],
          ['转盘', 11, 'wheel'],
        ];
  const cell = (w - 6) / items.length;
  const rise = clamp(h * 0.185, 6, 16);
  v.panel(x, y + rise, w, h - rise, v.t.panel, Math.min(22, h * 0.3));
  v.box(x + 4, y + rise + 4, w - 8, h - rise - 8, '', Math.min(17, h * 0.27), '#FFF9C68B', 2);
  items.forEach(([name, icon, page], i) => {
    const xx = x + 3 + cell * i,
      cx = xx + cell / 2;
    const ready =
      (page === 'wheel' && n.wallet.lastDraw !== n.day) ||
      (page === 'friends' && n.lobby.incoming.length);
    const held = g.ui.squash(name);
    const size = Math.min(cell * 0.82, h * 0.715) * (1 - 0.075 * held);
    const sway = c.motion && ready ? Math.sin(g.now * 3.3) * 2 : 0;
    const cy = y + h * 0.368 + held * 3 + sway + 8 * g.ui.pop(0.032 * i);
    v.image(icon, cx, cy, size, size, '#FFFFFF', sway * 2 - held * 7);
    v.text(name, cx, y + h * 0.806, 15, v.t.ink, cell - 4, true);
    if (ready) v.dot(cx + size * 0.34, y + 9, 5.5, '#F94726', '#FFFBD1', 1.6);
    v.hit(name, xx, y, cell, h, () => c.open(page));
  });
}
function bar(g: Game, x: number, y: number, w: number) {
  const c = g.c,
    n = c.net,
    v = c.v,
    { t } = v;
  const cloud = n.enabled && !c.trial;
  const header = v.fitHeader(x, y, w, 48, 203);
  w = header.width;
  y = header.y;
  const gap = 4,
    space = w - 3 * gap - 94;
  const card = space < 133 ? 45 : Math.min(150, space * 0.59),
    coins = Math.min(98, space - card);
  const cy = y + 24;
  v.panel(x, y + 2, card, 43, t.card, 21);
  avatar(c, x + 20, cy, 42);
  if (card > 65) {
    v.text(cut(n.name, 6), x + 44, cy - 8, 14, t.ink, card - 48, true, 'left');
    const status = n.connected ? n.lobby.onlineCount + ' 人在线' : cloud ? '点我重连' : '本地对局';
    v.dot(x + 48, cy + 9, 3, n.connected ? '#159B63' : '#C5782F');
    v.text(status, x + 55, cy + 9, 12, t.sub, card - 56, false, 'left');
  }
  v.hit('个人资料', x, y, card, 47, () =>
    cloud && !n.connected ? n.require() : c.open('profile'),
  );
  const cash = x + card + gap;
  v.panel(cash, y + 7, coins, 34, t.card, 18);
  v.image(8, cash + 15, cy, 32);
  v.text(n.balance, cash + coins * 0.56 + 8, cy, 16, t.ink, coins - 29, true);
  v.hit('每日任务', cash, y, coins, 48, () => c.open('tasks'));
  if (n.wallet.lastSign !== n.day) v.dot(cash + coins - 4, y + 8, 5, '#EB4931', '#FFF9D8', 1);
  const unread =
    n.lobby.announcements.some((a) => !c.data.read[n.owner + '/' + a.id]) ||
    n.lobby.inbox.some((m) => m.recipientId === n.owner && !c.data.read[n.owner + '/m/' + m.id]);
  for (const i of [0, 1]) {
    const cx = x + w - 23 - i * 48;
    g.ui.badge(
      cx,
      cy,
      41,
      i ? (cloud ? 9 : 26) : 10,
      g.ui.squash(i ? (cloud ? '信箱' : '玩法说明') : '设置'),
    );
    v.hit(i ? (cloud ? '信箱' : '玩法说明') : '设置', cx - 23, y, 46, 48, () =>
      c.open(i ? (cloud ? 'mail' : 'help') : 'settings'),
    );
    if (i && unread) v.dot(cx + 14, y + 8, 5.7, '#ED4431', '#FFF4CB', 1.3);
  }
}
function startButton(
  g: Game,
  x: number,
  y: number,
  w: number,
  h: number,
  id: string,
  label: string,
  subtitle: string,
  first: boolean,
  click: () => void,
) {
  const { c, ui } = g,
    v = c.v;
  const held = ui.squash(id),
    pop = ui.pop(first ? 0 : 0.045);
  const compact = h < 59 || w < 148;
  const cy = y + h * 0.49 + held * 3 + pop * 10;
  const bw = w * (1 - 0.041 * held),
    bh = (h - 4) * (1 - 0.054 * held);
  const cx = x + w / 2;
  const sway = c.motion ? Math.sin(g.now * 3.1 + (first ? 0 : Math.PI)) : 0;
  const direction = first ? -1 : 1;
  ui.sign(
    first ? 'hot' : 'accent',
    cx - bw / 2,
    cy - bh * 0.5,
    bw,
    bh,
    true,
    direction * (1 + pop * 3),
  );
  const size = Math.min(bw * 0.45, bh * 1.15) * (1 - 0.1 * held);
  const tx = cx + size * 0.432;
  const image = first ? 'robot' : id === '返回房间' ? 'clash' : 'rivals';
  const lx = cx - bw * 0.5 + size * 0.427;
  v.image(
    image,
    lx,
    cy - bh * 0.075 + sway * 2 + pop * 6,
    size,
    size,
    '#FFFFFF',
    direction * (4 + 3.2 * sway - 6 * held),
  );
  const textW = Math.min(bw - size * 0.84 - 13, bh * (compact ? 1.93 : 1.47));
  ui.lettering(label, tx, cy - (compact ? 2 : bh * 0.13), textW, direction * 1.9);
  if (!compact)
    v.text(
      subtitle,
      tx,
      cy + bh * 0.19,
      13,
      '#FFFBDC',
      textW,
      true,
      'center',
      first ? '#973415' : '#004F46',
    );
  if (c.motion) {
    const flash = Math.sin(g.now * 2.6 + (first ? 1.1 : 4.2));
    glint(v, lx + size * 0.38, cy - bh * 0.48, 5 + flash * 4, '#FFFFFF');
    glint(v, cx + bw * 0.411, cy + bh * 0.224, Math.max(0, flash) * 5);
  }
  v.hit(id, x, y, w, h, click);
}
export function home(g: Game) {
  const c = g.c,
    v = c.v,
    n = c.net,
    { wide, w, h, left, top, screenW, screenH, mid } = v;
  const desktop = wide || w / h > 0.815;
  const online = n.enabled && !c.trial;
  const busy = n.active || n.recover;
  const label = busy ? '返回房间' : online ? '随机匹配' : '同机轮玩';
  const region = desktop ? Math.min(432, Math.max(277, w * 0.47)) : Math.min(w - 20, 448);
  const x = desktop ? w - region - 12 : mid - region / 2;
  const space = desktop ? Math.min(h - 75, 319) : clamp(h * 0.286, 169, 269);
  const y = desktop ? h * 0.54 - space * 0.42 : h - space;
  const menuY = desktop ? Math.max(68, Math.min(h - space - 8, y)) : y;
  const tint =
    (
      {
        dusk: '#C5D6FF',
        dawn: '#FFE4BE',
        willow: '#E5FFE4',
        snow: '#DCEAFF',
        peach: '#FFE3DD',
      } as Record<string, string>
    )[c.equip['主题']] || '#FFFFFF';
  if (desktop) {
    screen(c);
    const pictureW = x - 24,
      pictureH = (pictureW * 9) / 16,
      cy = h * 0.52;
    v.panel(8, cy - pictureH / 2 - 6, pictureW + 12, pictureH + 12, v.t.panel, 8);
    v.image('alternate', 14 + pictureW / 2, cy, pictureW, pictureH, tint);
    autumn(g, 0, 0, pictureW, h);
  } else {
    // Stretch only the sky and empty foreground around the children.
    const start = clamp(h * 0.074, 54, 84),
      end = menuY - 5;
    const viewW = Math.min(
      screenW,
      Math.max(w * 0.91, Math.min(screenW, w * 1.09, (end - start) / 1.115)),
    );
    if (screenW > viewW) screen(c);
    v.image('sky', mid, (start - top) * 0.5, viewW, start + top + 0.65, tint);
    v.image('story', mid, (end + start) * 0.5, viewW, end - start + 0.8, tint);
    v.image('ground', mid, (end + screenH - top) * 0.5, viewW, screenH - top - end + 1, tint);
    autumn(g, 0, h * 0.08, w, h * 0.62);
  }
  const bx = desktop ? Math.min(x, w - 365) : 9;
  const safe = c.dev && host.SmallGamesDev ? Math.max(0, 65 - 9 - left) : 0;
  bar(g, bx, desktop ? 6 : 4, (desktop ? w - bx - 10 : w - 18) - safe);
  const dockH = clamp(space * 0.323, 52, 82),
    bottom = Math.min(h - 9, menuY + space - 8);
  const sy = bottom - dockH;
  const secondH = clamp(space * 0.206, 44, 53);
  const between = clamp(space * 0.048, 5, 13);
  const mainH = clamp(sy - menuY - secondH - between * 2, 46, 78);
  const primaryY = sy - between * 2 - secondH - mainH;
  const bw = (region - 7) * 0.5;
  startButton(g, x, primaryY, bw, mainH, '人机对战', '和电脑下', '自选玩法', true, () =>
    g.primary(),
  );
  const match = () => {
    if (n.active) c.go(c.online ? 'play' : 'room');
    else if (n.recover) n.resume();
    else if (online) n.match();
    else c.open('setup', 'pass');
  };
  startButton(
    g,
    x + bw + 7,
    primaryY,
    bw,
    mainH,
    label,
    busy ? '回到棋局' : online ? '找人对战' : '两人轮流',
    busy ? '接着下' : online ? '随机匹配' : '传着手机下',
    false,
    match,
  );
  const actions: Action[] = [['残局挑战', () => c.open('levels', 'tactics'), 'light', 2]];
  actions.push(
    online
      ? ['对局大厅', () => c.open('rooms'), 'light', 4]
      : ['学下棋', () => c.open('setup', 'learn'), 'light', 3, '棋谱图解'],
  );
  if (online && !desktop && region > 331 && secondH >= 44) {
    const a = area(x, 0, region - 56, 0);
    row(v, a, sy - between - secondH, actions, secondH, 7, 16);
    const cx = x + region - 23,
      cy = sy - between - secondH * 0.5;
    g.ui.badge(cx, cy, 43, 24, g.ui.squash('任务'));
    v.hit('任务', cx - 23, cy - 22, 46, 44, () => c.open('tasks'));
  } else row(v, area(x, 0, region, 0), sy - between - secondH, actions, secondH, 8, 16);
  links(g, x, sy, region, dockH);
  if (c.dev && !host.SmallGamesDev)
    v.button('开发工具', '调试', x, 58, 64, 46, () => c.open('dev'), 'quiet');
}

const hooks: Record<string, string> = {
  wolf: '狼跳吃，羊合围',
  guns: '大炮隔着打',
  siege: '小兵围住双炮',
  well: '堵住唯一的路',
  gourd: '守住葫芦口',
  hill: '猜数抢登顶',
  square: '围成方就能吃',
  cat: '一字走一步',
  dragon: '四颗连成线',
  ant: '抢占对面的窝',
  horn: '把牛赶进尖角',
  mill: '三颗成排就能吃',
  nail: '两颗吃一颗',
  kiln: '撒籽比谁收得多',
};
const swatches = ['#FFD685', '#A5E8CA', '#FFB885', '#B0DEF1', '#FFD488', '#C8E99E'];

export function pickFamily(g: Game) {
  const c = g.c,
    v = c.v,
    { t } = v;
  const room = c.page === 'create',
    pass = c.tab === 'pass',
    read = c.tab === 'learn';
  const b = header(
    c,
    '想玩哪种棋？',
    3,
    room
      ? ['房间列表', () => c.open('rooms'), 'quiet']
      : pass
        ? ['和电脑下', () => c.open('setup', 'ai'), 'accent', -1, '人机对战']
        : ['轮流下棋', () => c.open('setup', 'pass'), 'accent', -1, '同机轮玩'],
  );
  const lead = room
    ? g.recipient
      ? '邀请好友'
      : '创建房间'
    : pass
      ? '轮流下棋'
      : read
        ? '学下棋'
        : '和电脑下';
  const saved = !room && !c.trial && !read && g.saved;
  const head = saved ? 56 : 0;
  if (saved) {
    const name = variant(saved.state.mode).title;
    const who = saved.kind === 'pass' ? '轮流下' : '和电脑下';
    v.button(
      '继续上局',
      '接着下 · ' + name + '（' + who + '）',
      b.x,
      b.y,
      b.w,
      49,
      () => g.resume(),
      'hot',
      3,
    );
  }
  const cols = v.wide ? 4 : 2;
  const rows = clamp(Math.floor((b.h - head - 55) / 60), 2, Math.ceil(families.length / cols));
  const per = rows * cols;
  const pages = Math.ceil(families.length / per);
  c.index = clamp(c.index, 0, pages - 1);
  const list = families.slice(c.index * per, (c.index + 1) * per);
  const pitch = (b.h - head - 55) / rows;
  const width = (b.w + 8) / cols;
  const choose = (f: (typeof families)[number]) => {
    g.mode = f.variants.find((r) => r.id === g.mode)?.id || f.variants[0].id;
    c.open('variant', room ? 'friend' : pass ? 'pass' : read ? 'learn' : 'ai');
  };
  list.forEach((f, i) => {
    const order = i + c.index * per,
      selected = f.variants.some((r) => r.id === g.mode);
    const inRow = Math.min(cols, list.length - Math.floor(i / cols) * cols);
    const ox = b.x + ((i % cols) + (cols - inRow) * 0.5) * width,
      oy = b.y + head + Math.floor(i / cols) * pitch;
    const held = g.ui.squash(f.id);
    const pop = g.ui.pop(i * 0.014);
    const top = oy + held * 3 + pop * 8;
    const ch = pitch - 9 - held * 3,
      cw = width - 8;
    const cy = top + ch / 2;
    const r = Math.min(19, ch * 0.28);
    const iw = Math.min(ch * 0.89, cw * 0.39, 84);
    const tx = ox + iw + 6;
    const accent = selected || held > 0.5;
    const night = c.equip['主题'] === 'dusk';
    v.box(ox, top + 3, cw, ch, accent ? '#9F4115' : t.edge, r);
    v.box(ox, top, cw, ch, accent ? '#FFE28C' : t.card, r, accent ? '#AC5515' : t.edge, 2);
    v.box(ox + 2, top + 2, cw - 4, ch - 5, '', r - 1, accent ? '#FFF8C5' : '#FFF9DC8A', 2);
    v.box(ox + 8, top + ch - 5, cw - 16, 3, '#CC70192C', 2);
    v.dot(
      ox + iw * 0.52 + 3,
      cy,
      iw * 0.45,
      (accent ? '#FFB335' : swatches[order % 6]) + (night && !accent ? '42' : 'A6'),
    );
    const bounce = c.motion && selected ? Math.sin(g.now * 3.4) * 1.65 : 0;
    v.image(
      'mark' + order,
      ox + iw * 0.494 + 3,
      cy + bounce - 1,
      iw,
      iw,
      '#FFFFFF',
      ((order % 3) - 1) * 3 + bounce * 2 + held * 6 + pop * 9,
    );
    const roomW = ox + cw - tx - 4;
    v.text(
      f.title,
      tx,
      cy - Math.min(11, ch * 0.176),
      18,
      accent ? '#572507' : t.ink,
      roomW,
      true,
      'left',
    );
    v.text(
      hooks[f.id],
      tx,
      cy + Math.min(14, ch * 0.22),
      13,
      accent ? '#813E11' : t.sub,
      roomW,
      true,
      'left',
    );
    if (accent) glint(v, ox + iw * 0.88, top + ch * 0.2, 5 + bounce);
    v.hit(f.id, ox, oy, cw, pitch - 9, () => choose(f));
  });
  const by = b.bottom - 50;
  if (pages > 1) {
    v.button(
      '上一页',
      '‹',
      b.x,
      by,
      52,
      48,
      c.index
        ? () => {
            c.index--;
            c.refresh();
          }
        : null,
      'light',
      -1,
      26,
    );
    v.button(
      '下一页',
      '›',
      b.x + b.w - 52,
      by,
      52,
      48,
      c.index < pages - 1
        ? () => {
            c.index++;
            c.refresh();
          }
        : null,
      'light',
      -1,
      26,
    );
    v.text(
      c.index + 1 + ' / ' + pages,
      b.cx - 60,
      by + 23,
      16,
      '#FFF4CF',
      56,
      true,
      'center',
      '#713517',
    );
  }
  const span = pages > 1 ? Math.min(187, b.w - 115) : Math.min(b.w, 420),
    rw = pages > 1 ? span - 58 : Math.min(span * 0.46, 168);
  if (pages === 1)
    v.text(
      lead + ' · ' + families.length + ' 种棋',
      b.cx - rw / 2,
      by + 24,
      17,
      '#FFF6D7',
      span - rw - 8,
      true,
      'center',
      '#67341C',
    );
  const left = b.cx + span / 2 - rw;
  g.ui.sign('accent', left, by + g.ui.squash('帮我挑一个') * 3, rw, 49);
  v.image(
    'mark14',
    left + 24,
    by + 21,
    45,
    45,
    '#FFFFFF',
    c.motion ? Math.sin(g.now * 2.3) * 9 : 0,
  );
  v.text(
    '帮我挑一个',
    left + rw / 2 + 17,
    by + 22,
    16,
    '#FFFFFF',
    rw - 52,
    true,
    'center',
    '#06554C',
  );
  v.hit('帮我挑一个', left, by, rw, 49, () => {
    const other = families.filter((f) => !f.variants.some((r) => r.id === g.mode));
    choose(other[Math.floor(Math.random() * other.length)]);
  });
}
// Put the difference between variants where the player can compare it without
// paging. The published mode ID and the board always come from the same rule.
const choices: Record<string, [string, string]> = {
  'wolf-plain': ['一次吃一只', '3 狼 · 15 羊'],
  'wolf-chain': ['连续跳吃', '3 狼 · 15 羊'],
  'wolf-pack': ['双狼连跳', '2 狼 · 24 羊'],
  'guns-air': ['隔空打', '3 对 15'],
  'guns-screen': ['隔子打', '3 对 15'],
  'guns-close': ['贴身吃', '2 对 12'],
  'guns-cross': ['斜着打', '2 对 12'],
  'siege-grid': ['只走横竖', '2 炮 · 10 兵'],
  'siege-cross': ['也走斜线', '2 炮 · 10 兵'],
  'well-rows': ['上下对阵', '先走离井远的'],
  'well-sides': ['左右对阵', '左红右蓝'],
  'gourd-air': ['隔空打', '中间空一格'],
  'gourd-hop': ['跳过去吃', '落在对方身后'],
  'hill-return': ['上山再下山', '先回起点赢'],
  'hill-peak': ['只上山', '先到山顶赢'],
  'square-long': ['每人 18 颗', '连五随机吃两颗'],
  'square-short': ['每人 12 颗', '连五自选吃两颗'],
  'cat-chant': ['八字歌', '一轮走八步'],
  'cat-short': ['四字歌', '一轮走四步'],
  'dragon-cross': ['斜着连也算', '八个方向'],
  'dragon-grid': ['只算横竖', '四个方向'],
  'ant-single': ['一次跳一下', '落地就换人'],
  'ant-relay': ['接力连跳', '想停就能停'],
  'horn-three': ['堵住三次', '累计三次赢'],
  'horn-one': ['堵住一次', '一次就能赢'],
  'mill-hot': ['不能补空位', '刚拿走的地方'],
  'mill-fly': ['剩三颗能飞', '能飞到任意空位'],
  'nail-pair': ['并排吃', '我 · 我 · 你'],
  'nail-clamp': ['两边夹', '我 · 你 · 我'],
  'kiln-series': ['多盘接着玩', '五颗一洞重开'],
  'kiln-single': ['一盘定输赢', '谁的籽多谁赢'],
};
const levels = ['入门', '标准', '高手'];
const sides = ['选一边', '选电脑难度'];

function options(g: Game, rule: ReturnType<typeof variant>) {
  const { c, ui } = g,
    v = c.v;
  const step = c.menu?.yardPick;
  if (step === undefined) return;
  const close = () => {
    c.menu = null;
    c.refresh();
  };
  if (step === 2) {
    lesson(g, v.mid, v.h / 2, true);
    return;
  }
  const side = step === 0;
  const list = side ? rule.roles.slice(0, 2) : levels;
  const b = drawer(c, sides[step], 362, side ? 275 : 327);
  const pitch = (b.h - 50) / list.length;
  list.forEach((label, i) => {
    const active = (side ? g.first : g.skill) === i;
    const top = b.y + i * pitch,
      cy = top + pitch * 0.43;
    const id = (side ? '我选' : '电脑难度-') + label;
    const h = Math.min(60, pitch - 5);
    ui.sign(active ? 'accent' : 'light', b.x, cy - h * 0.5 + ui.squash(id) * 3, b.w, h);
    v.image(side ? actor(rule.family, i) : 'robot', b.x + h * 0.61, cy - 3, h * 0.98);
    const explanation = side
      ? rule.family === 'hill'
        ? '一起选石子'
        : i === 0
          ? '先走'
          : '后走'
      : ['轻松学走法', '攻守兼备', '多想几步'][i];
    const ink = active ? '#FFFDE5' : '#642F0E';
    v.text(
      label,
      b.x + h * 1.25,
      cy - 2,
      18,
      ink,
      b.w * 0.31,
      true,
      'left',
      active ? '#0B594E' : '',
    );
    v.text(
      explanation,
      b.x + b.w - 20,
      cy - 2,
      15,
      ink,
      b.w * 0.41,
      true,
      'right',
      active ? '#0B594E' : '',
    );
    v.hit(id, b.x, top, b.w, pitch - 2, () => {
      if (side) g.first = i;
      else g.skill = i;
      g.remember();
      close();
    });
  });
  v.button('取消', '取消', b.x, b.bottom - 46, b.w, 46, close, 'quiet');
}
export function pickVariant(g: Game) {
  const c = g.c,
    v = c.v,
    { t } = v,
    ui = g.ui;
  const rule = variant(g.mode);
  const index = families.findIndex((f) => f.id === rule.family);
  const family = families[index];
  const friend = c.tab === 'friend',
    ai = !friend && c.tab !== 'pass',
    read = c.tab === 'learn';
  const b = header(c, rule.title, 3, ['换种棋', () => c.back(), 'accent']);
  const wide = v.wide;
  const col = wide ? Math.min(b.w * 0.435, b.h) : 0;
  const controls = wide ? area(b.x + col + 15, b.y, b.w - col - 15, b.h) : b;
  const compact = b.h < 556;

  const tabH = compact ? 49 : 61;
  const tabW = (controls.w + 5) / family.variants.length - 5;
  const top = controls.y + 3;
  const sideH = compact ? 46 : 55;
  const bottomH = compact ? 48 : 58;
  const bottom = controls.bottom - bottomH;
  const rowY = bottom - sideH - (compact ? 5 : 9);
  const middle = top + tabH + (compact ? 6 : 12);
  const space = rowY - middle - (compact ? 6 : 11);
  const side = wide
    ? col
    : clamp(space * 0.593, Math.max(80, space - 242), Math.min(b.w - 18, 362, space - 133));
  const previewX = wide ? b.x : b.cx - side / 2;
  const previewY = wide ? b.y + (b.h - side) / 2 : middle;
  const select = (id: string) => {
    if (g.mode === id) return;
    g.mode = id;
    c.sound('wood');
    c.refresh();
  };
  family.variants.forEach((r, i) => {
    const label = choices[r.id],
      selected = r.id === g.mode;
    const id = '玩法-' + r.id;
    const x = controls.x + i * (tabW + 5),
      cy = top + tabH * 0.46 + ui.squash(id) * 3;
    ui.sign(selected ? 'accent' : 'light', x, top + 2 + ui.squash(id) * 3, tabW, tabH - 2);
    const stroke = selected ? '#05574B' : '';
    v.text(
      label[0],
      x + tabW / 2,
      cy - 9,
      tabW < 99 ? 14 : 16,
      selected ? '#FFFFF4' : '#572C13',
      tabW - 8,
      true,
      'center',
      stroke,
    );
    v.text(
      label[1],
      x + tabW / 2,
      cy + 10,
      13,
      selected ? '#FFFFCD' : '#783D1B',
      tabW - 9,
      true,
      'center',
      stroke,
    );
    if (selected) glint(v, x + 7, top + 8, 5.2);
    v.hit(id, x, top, tabW, tabH, () => select(r.id));
  });
  position(g, create(rule.id), previewX, previewY, side, true, 1);
  const boxY = wide ? middle : middle + side + (compact ? 8 : 13);
  const info = area(controls.x, boxY, controls.w, middle + space - boxY);
  const more = () => {
    g.lessonAt = g.now;
    c.menu = { yardPick: 2 };
    c.refresh();
  };
  const heading = info.h < 124 ? 36 : 49;
  v.panel(info.x, info.y, info.w, info.h, t.panel, 18);
  const icon = Math.min(44, heading - 2, info.h * 0.7);
  const cy = info.y + Math.min(heading / 2 + 4, info.h / 2);
  v.image('mark' + index, info.x + icon * 0.6 + 6, cy, icon, icon, '#FFFFFF', -5 * ui.pop());
  const tx = info.x + icon * 1.2 + 12;
  const width = info.w - 26;
  const right = info.x + info.w,
    chip = info.w >= 342 ? 82 : 72;
  const timeW = info.w >= 342 ? 76 : 68;
  v.text(
    hooks[family.id],
    tx,
    cy,
    info.w >= 342 ? 17 : 15,
    t.bad,
    right - chip - timeW - 14 - tx,
    true,
    'left',
  );
  v.text('每步 ' + rule.seconds + ' 秒', right - chip - 15, cy, 14, t.sub, timeW, true, 'right');
  const pressed = ui.squash('玩法说明');
  const chipY = cy + pressed * 2;
  v.box(right - chip - 10, chipY - 14, chip, 29, '#0C7760', 14, '#FFFEDD', 1.6);
  v.path(
    [right - chip - 1, chipY - 6, right - chip - 1, chipY + 6, right - chip + 8, chipY],
    '#FFEF82',
  );
  v.text('看演示', right - chip * 0.5 - 3, chipY, 14, '#FFFFFF', chip - 20, true);
  if (info.h >= 76) {
    const cap = info.h - heading - 14;
    const blocks = [rule.how, rule.aim];
    let font = 16;
    const rows = () => blocks.map((message) => reading(message, width, font));
    const countRows = () => rows().reduce((count, l) => count + l.length, 0);
    while (font > 13 && countRows() * (font + 5) + 5 > cap) font--;
    const all = countRows() * (font + 5) + 5 <= cap;
    const start = info.y + heading + 8;
    v.line(info.x + 14, start - 4, info.x + info.w - 14, start - 4, t.line, 1.1);
    if (all) {
      const groups = rows();
      const slack = cap - countRows() * (font + 5);
      let y = start + (font + 5) * 0.5 + Math.max(0, slack - 6) * 0.24;
      groups.forEach((group, i) => {
        if (i) y += Math.max(4, slack * 0.35);
        group.forEach((line) => {
          v.text(line, info.x + 13, y, font, i ? t.bad : t.ink, width, i === 1, 'left');
          y += font + 5;
        });
      });
    } else {
      const limit = Math.floor(cap / 19);
      const goal = reading(rule.aim, width, 13);
      if (goal.length <= limit)
        goal.forEach((line, i) =>
          v.text(line, info.x + 13, start + 10 + i * 19, 13, t.ink, width, true, 'left'),
        );
      else v.text('点「看演示」，先学一手', info.cx, info.bottom - 18, 14, t.accent, width, true);
    }
  }
  v.hit('玩法说明', info.x, info.y, info.w, info.h, more);
  const start = () => {
    g.remember();
    if (friend)
      return c.net.openRoom({ mode: rule.id, visibility: 'public' }, g.recipient || undefined);
    g.open(ai ? 'practice' : 'pass', rule.id, ai ? g.first : 0);
  };
  if (ai) {
    const span = (controls.w - 7) * 0.5;
    ['我选' + rule.roles[g.first], '电脑 · ' + levels[g.skill]].forEach((label, i) => {
      const id = i ? '换难度' : '换角色';
      const x = controls.x + (span + 7) * i;
      const center = rowY + sideH * 0.45 + ui.squash(id) * 3;
      ui.sign('light', x, rowY + ui.squash(id) * 3, span, sideH);
      const iw = Math.min(sideH * 0.92, span * 0.303);
      v.image(
        i ? 'robot' : actor(rule.family, g.first),
        x + iw * 0.58 + 3,
        center,
        iw,
        iw,
        '#FFFFFF',
        ui.squash(id) * 6,
      );
      v.text(label, x + span / 2 + iw * 0.41 - 3, center, 16, '#552A0E', span - iw - 27, true);
      v.text('›', x + span - 16, center - 1, 23, '#955022', 17, true);
      v.hit(id, x, rowY, span, sideH, () => {
        c.menu = { yardPick: i };
        c.refresh();
      });
    });
  } else {
    const message = friend
      ? g.recipient
        ? '选好玩法，就可以邀请好友了'
        : '公开房谁都能进，密码房要先输入密码'
      : rule.family === 'hill'
        ? '三个人轮流选，交手机时会遮住答案'
        : '两个人用一部手机，走完交给对方';
    v.text(
      message,
      controls.cx,
      rowY + sideH * 0.48,
      15,
      '#FFFFDF',
      controls.w,
      true,
      'center',
      '#67341B',
    );
  }
  if (friend && !g.recipient) {
    row(
      v,
      controls,
      bottom,
      [
        ['公开房', start, 'hot', 4],
        [
          '密码房',
          () =>
            c.ask(
              '设置密码，至少 4 位',
              '',
              64,
              (password) => {
                if (password.trim().length < 4) return c.toast('密码至少要 4 位');
                g.remember();
                c.net.openRoom({ mode: rule.id, visibility: 'private', password });
              },
              true,
            ),
          'accent',
          14,
        ],
      ],
      bottomH,
    );
  } else
    v.button(
      '开始下棋',
      friend ? '邀请好友' : read ? '试着下一盘' : '开始下棋',
      controls.x,
      bottom,
      controls.w,
      bottomH,
      start,
      'hot',
      -1,
      19,
    );
  options(g, rule);
}
export function tryBoard(g: Game) {
  const c = g.c,
    v = c.v,
    { w, h, wide, t, mid } = v;
  const item = c.selected,
    r = variant(c.menu.mode);
  const view = create(r.id);
  const gear = { ...c.equip, [item.slot]: item.id };
  const size = Math.min(w - 24, wide ? Math.min(w * 0.51, h - 32) : h - 225);
  const x = wide ? 12 : mid - size / 2;
  const y = wide ? (h - size) / 2 : (h - size - 100) / 2;
  position(g, view, x, y, size, true, 1, gear);
  const pane = wide
    ? area(size + 26, (h - 254) / 2, w - size - 39, 254)
    : area(14, y + size + 13, w - 28, 163);
  const index = families.findIndex((f) => f.id === r.family);
  const change = (amount: number) => {
    const next = families[(index + amount + families.length) % families.length];
    c.menu.mode = next.variants[0].id;
    c.sound('wood');
    c.refresh();
  };
  const titleY = wide ? pane.y + 26 : y - 39;
  v.box(
    pane.cx - Math.min(pane.w, 320) * 0.5,
    titleY - 24,
    Math.min(pane.w, 320),
    48,
    t.panel,
    23,
    t.edge,
    1.8,
  );
  v.text(item.name + ' · 棋盘预览', pane.cx, titleY, 20, t.ink, pane.w - 26, true);
  const top = wide ? pane.y + 66 : pane.y;
  const bottom = top + 100;
  v.panel(pane.x, top, pane.w, 92, t.card, 18);
  v.button('上一种棋', '‹', pane.x + 6, top + 22, 48, 49, () => change(-1), 'light', -1, 27);
  v.button(
    '下一种棋',
    '›',
    pane.x + pane.w - 54,
    top + 22,
    48,
    49,
    () => change(1),
    'light',
    -1,
    27,
  );
  v.text(r.title, pane.cx, top + 28, 19, t.ink, pane.w - 116, true);
  for (const i of [0, 1]) {
    const cx = pane.cx + (2 * i - 1) * Math.min(55, (pane.w - 110) * 0.26);
    stone(v, r.family, i, gear['皮肤'], cx - 23, top + 62, 36, c.motion ? g.now : 0);
    v.text(r.roles[i], cx + 13, top + 61, 14, t.ink, 54, true);
  }
  v.button(
    '收起预览',
    '收起预览',
    pane.x,
    bottom,
    pane.w,
    53,
    () => {
      c.menu = null;
      c.refresh();
    },
    'hot',
  );
}
