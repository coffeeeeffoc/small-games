import {
  area,
  row,
  screen,
  header,
  badge,
  avatar,
  type Action,
} from '../../../../platforms/creator-club/src/Layout';
import { clamp, cut } from '../../../../platforms/creator-club/src/Paint';
import { host } from '../../../../platforms/creator-club/src/Host';
import { families, variant } from '../rules/catalog.mjs';
import { create } from '../rules/game.mjs';
import type { Game } from './Game';
import { actor, position, stone } from './Stones';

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
  const items: (string | number)[][] =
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
  v.panel(x, y, w, h, v.t.panel, 22);
  items.forEach(([name, icon, page], i) => {
    const xx = x + 3 + cell * i,
      cx = xx + cell * 0.5;
    const ready =
      (page === 'wheel' && n.wallet.lastDraw !== n.day) ||
      (page === 'friends' && n.lobby.incoming.length);
    const size = Math.min(cell * 0.81, h * 0.69),
      bounce = c.motion && ready ? Math.sin(g.now * 3) * 2 : 0;
    if (i) v.line(xx, y + 11, xx, y + h - 11, v.t.line, 1.1);
    v.image(icon, cx, y + h * 0.368 + bounce, size, size, '#FFFFFF', bounce * 2);
    v.text(name, cx, y + h * 0.8, 15, v.t.ink, cell - 5, true);
    if (ready) v.dot(cx + size * 0.34, y + 10, 5.4, '#E44225', '#FFF4CB', 1.5);
    v.hit(String(name), xx, y, cell, h, () => c.open(String(page)));
  });
}
function bar(g: Game, x: number, y: number, w: number) {
  const c = g.c,
    n = c.net,
    v = c.v,
    { t } = v;
  const cloud = n.enabled && !c.trial;
  const gap = 4,
    space = w - 3 * gap - 94;
  const card = Math.min(150, space * 0.59),
    coins = Math.min(98, space - card);
  const cy = y + 24;
  v.panel(x, y + 2, card, 43, t.card, 21);
  avatar(c, x + 20, cy, 42);
  v.text(cut(n.name, 6), x + 44, cy - 8, 14, t.ink, card - 48, true, 'left');
  const status = n.connected ? n.lobby.onlineCount + ' 人在线' : cloud ? '点我重连' : '同机游玩';
  v.dot(x + 48, cy + 9, 3, n.connected ? '#159B63' : '#C5782F');
  v.text(status, x + 55, cy + 9, 12, t.sub, card - 56, false, 'left');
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
    badge(v, cx, cy, 40, i ? (cloud ? 9 : 26) : 10);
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
  label: string,
  icon: number,
  isGold: boolean,
  click: () => void,
) {
  const c = g.c,
    v = c.v,
    held = v.pressed === label;
  const color = isGold ? '#FFB728' : '#13887D',
    low = isGold ? '#B94E13' : '#105647';
  const shine = isGold ? '#FFDA57' : '#28A18C';
  const yy = y + (held ? 4 : 0),
    r = Math.min(h * 0.36, 25);
  v.box(x, y + 5, w, h - 4, low, r, '#602D16', 2.5);
  v.box(x, yy, w, h - 5, color, r, '#612B13', 2.4);
  v.box(x + 2, yy + 2, w - 4, (h - 6) * 0.63, shine, r - 2);
  v.line(x + r * 0.7, yy + 4, x + w - r * 0.76, yy + 4, '#FFFBD5BE', 2);
  const size = Math.min(w * 0.3, h * 0.95);
  const wobble = c.motion ? Math.sin(g.now * 3.3 + (isGold ? 0 : 3.14)) : 0;
  const cy = yy + (h - 5) / 2;
  v.image(icon, x + w * 0.19, cy + wobble * 1.8, size, size, '#FFFFFF', wobble * 5);
  v.text(
    label,
    x + w * 0.63,
    cy + 1,
    Math.min(23, h * 0.39),
    isGold ? '#5D290C' : '#FFFCE1',
    w * 0.62,
    true,
  );
  v.hit(label, x, y, w, h, click);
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
  const region = desktop ? Math.min(432, Math.max(264, w * 0.465)) : Math.min(w - 26, 448);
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
  const bw = (region - 10) * 0.5;
  startButton(g, x, primaryY, bw, mainH, '人机对战', 3, true, () => g.primary());
  const match = () => {
    if (n.active) c.go(c.online ? 'play' : 'room');
    else if (n.recover) n.resume();
    else if (online) n.match();
    else c.open('setup', 'pass');
  };
  startButton(g, x + bw + 10, primaryY, bw, mainH, label, online ? 23 : 5, false, match);
  const actions: Action[] = [['残局挑战', () => c.open('levels', 'tactics'), 'light', 2]];
  actions.push(
    online
      ? ['对局大厅', () => c.open('rooms'), 'light', 4]
      : ['棋谱图解', () => c.open('setup', 'learn'), 'light', 26],
  );
  if (online && !desktop && region > 331 && secondH >= 44) {
    const a = area(x, 0, region - 56, 0);
    row(v, a, sy - between - secondH, actions, secondH, 7, 16);
    const cx = x + region - 23,
      cy = sy - between - secondH * 0.5;
    badge(v, cx, cy, 42, 24);
    v.hit('任务', cx - 23, cy - 22, 46, 44, () => c.open('tasks'));
  } else row(v, area(x, 0, region, 0), sy - between - secondH, actions, secondH, 8, 16);
  links(g, x, sy, region, dockH);
  if (c.dev && !host.SmallGamesDev)
    v.button('开发工具', '调试', x, 58, 64, 46, () => c.open('dev'), 'quiet');
}

function iconFor(id: string, i: number) {
  if (id === 'hill') return 2;
  if (id === 'kiln') return 'pieces13';
  if (id === 'well') return 'pieces0';
  if (id === 'mill') return 'pieces5';
  if (id === 'nail') return 'pieces3';
  if (id === 'gourd') return 'pieces1';
  return actor(id, i === 10 ? 1 : 0);
}
export function pickFamily(g: Game) {
  const c = g.c,
    v = c.v,
    { t } = v;
  const room = c.page === 'create',
    pass = c.tab === 'pass',
    read = c.tab === 'learn';
  const b = header(
    c,
    room ? '约战选棋' : pass ? '同机轮玩' : read ? '棋谱图解' : '人机对战',
    3,
    room
      ? ['房间列表', () => c.open('rooms'), 'quiet']
      : pass
        ? ['人机对战', () => c.open('setup', 'ai'), 'accent']
        : ['同机轮玩', () => c.open('setup', 'pass'), 'accent'],
  );
  const saved = !room && !c.trial && !read && g.saved;
  const head = saved ? 54 : 0;
  if (saved) {
    const name = variant(saved.state.mode).title;
    v.button('继续上局', '接着下 · ' + name, b.x, b.y, b.w, 48, () => g.resume(), 'hot', 16);
  }
  const cols = v.wide ? 4 : 2;
  const rows = Math.max(2, Math.floor((b.h - head - 49) / 61));
  const per = Math.min(14, rows * cols);
  const pages = Math.ceil(families.length / per);
  c.index = clamp(c.index, 0, pages - 1);
  const list = families.slice(c.index * per, (c.index + 1) * per);
  const h = (b.h - head - 53) / Math.min(rows, Math.ceil(per / cols));
  const width = (b.w + 8) / cols;
  list.forEach((f, i) => {
    const x = b.x + (i % cols) * width,
      y = b.y + head + Math.floor(i / cols) * h;
    const w = width - 8,
      ch = h - 8,
      cy = y + ch / 2;
    const selected = f.variants.some((r) => r.id === g.mode);
    v.box(x, y + 2, w, ch, t.line, 15);
    v.box(x, y, w, ch, selected ? t.hot : t.card, 15, selected ? t.edge : t.line, 1.5);
    const iw = Math.min(ch - 4, w * 0.31, 61);
    v.image(iconFor(f.id, i + c.index * per), x + iw * 0.5 + 3, cy, iw);
    const tx = x + iw + 7;
    const fg = selected ? t.action : t.ink;
    v.text(f.title, tx, cy - 9, 17, fg, w - iw - 9, true, 'left');
    v.text(
      f.variants.length + ' 种家规',
      tx,
      cy + 12,
      13,
      selected ? t.action : t.sub,
      w - iw - 9,
      false,
      'left',
    );
    v.hit(f.id, x, y, w, ch, () => {
      g.mode = f.variants.find((r) => r.id === g.mode)?.id || f.variants[0].id;
      c.open('variant', room ? 'friend' : pass ? 'pass' : read ? 'learn' : 'ai');
    });
  });
  const bottom = b.bottom - 47;
  if (pages > 1) {
    row(v, b, bottom, [
      [
        '上一页',
        c.index
          ? () => {
              c.index--;
              c.refresh();
            }
          : null,
      ],
      [c.index + 1 + ' / ' + pages, null, 'quiet'],
      [
        '下一页',
        c.index < pages - 1
          ? () => {
              c.index++;
              c.refresh();
            }
          : null,
      ],
    ]);
  } else v.text('按你的家规，挑一种开局', b.cx, b.bottom - 22, 15, t.sub, b.w);
}

export function pickVariant(g: Game) {
  const c = g.c,
    v = c.v,
    { t } = v,
    rule = variant(g.mode),
    family = families.find((f) => f.id === rule.family)!;
  const friend = c.tab === 'friend',
    ai = !friend && c.tab !== 'pass',
    read = c.tab === 'learn';
  const b = header(c, rule.title, 3, ['换一种', () => c.back(), 'quiet']);
  const wide = v.wide;
  const controls = wide ? area(b.x + b.w * 0.41, b.y, b.w * 0.59, b.h) : b;
  const preview = wide ? area(b.x, b.y, b.w * 0.39, b.h) : area(b.x, b.y, b.w, b.h - 166);
  const side = wide
    ? Math.min(preview.w, preview.h)
    : Math.min(preview.w - 10, 362, Math.max(68, Math.min(preview.h * 0.63, preview.h - 125)));
  const lineY = wide ? controls.y : preview.bottom;
  const nav = family.variants;
  const id = nav.findIndex((r) => r.id === rule.id);
  const change = (step: number) => {
    g.mode = nav[(id + step + nav.length) % nav.length].id;
    c.sound('wood');
    c.refresh();
  };
  if (!wide) {
    position(g, create(rule.id), preview.cx - side / 2, b.y, side, true, 1);
  } else position(g, create(rule.id), preview.cx - side / 2, b.y + (b.h - side) / 2, side, true, 1);
  const ty = wide ? b.y : preview.y + side + 13;
  const textX = controls.x,
    textW = controls.w;
  const hh = wide ? controls.h - 153 : lineY - ty;
  const compact = hh < 130;
  if (compact) {
    const font = hh < 94 ? 13 : 15;
    v.paragraph(
      rule.aim + ' ' + rule.how,
      textX,
      ty + 10,
      textW,
      font,
      Math.max(1, Math.floor(hh / (font + 6))),
      t.ink,
    );
  } else {
    v.box(textX, ty, textW, hh - 9, t.card, 16, t.line, 1.5);
    const font = hh >= 168 ? 16 : 14;
    v.image(6, textX + 23, ty + 23, 33);
    v.text(rule.aim, textX + 44, ty + 23, 16, t.bad, textW - 53, true, 'left');
    v.line(textX + 14, ty + 44, textX + textW - 14, ty + 44, t.line, 1.2);
    const bodyH = v.paragraph(
      rule.how,
      textX + 13,
      ty + 62,
      textW - 26,
      font,
      Math.min(5, Math.floor((hh - 59) / (font + 6))),
      t.ink,
    );
    if (hh - 72 - bodyH > 40)
      v.paragraph('举例 · ' + rule.example, textX + 13, ty + 70 + bodyH, textW - 26, 14, 2, t.sub);
  }
  const rb = controls;
  const ry = wide ? controls.bottom - 154 : lineY;
  const half = rb.w * 0.5;
  v.button('上套规则', '‹', rb.x, ry, 47, 48, () => change(-1), 'light', -1, 26);
  v.button('下套规则', '›', rb.x + rb.w - 47, ry, 47, 48, () => change(1), 'light', -1, 26);
  v.text(rule.label, rb.cx, ry + 14, 17, t.ink, rb.w - 100, true);
  v.text(
    id + 1 + ' / ' + nav.length + '  ·  每手 ' + rule.seconds + ' 秒',
    rb.cx,
    ry + 35,
    13,
    t.sub,
    rb.w - 101,
  );
  const start = () => {
    g.remember();
    if (friend)
      return c.net.openRoom({ mode: rule.id, visibility: 'public' }, g.recipient || undefined);
    g.open(ai ? 'practice' : 'pass', rule.id, ai ? g.first : 0);
  };
  const secondY = ry + 51;
  if (ai) {
    row(
      v,
      rb,
      secondY,
      [
        [
          '执' + rule.roles[g.first],
          () => {
            g.first = 1 - g.first;
            c.refresh();
          },
          'accent',
        ],
        [
          ['入门', '标准', '高手'][g.skill] + ' · 换难度',
          () => {
            g.skill = (g.skill + 1) % 3;
            c.refresh();
          },
          'quiet',
        ],
      ],
      47,
      7,
      15,
    );
  } else
    v.text(
      friend
        ? g.recipient
          ? '选好规则后发出邀请'
          : '公开房可加入，密码房仅凭口令加入'
        : rule.family === 'hill'
          ? '三人轮流暗选，交接时自动遮挡'
          : '同一台设备，轮流下棋',
      rb.cx,
      secondY + 21,
      14,
      t.sub,
      rb.w,
    );
  const bottom = ry + 101;
  if (friend && !g.recipient) {
    row(
      v,
      rb,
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
                if (password.trim().length < 4) return c.toast('口令至少要 4 位');
                g.remember();
                c.net.openRoom({ mode: rule.id, visibility: 'private', password });
              },
              true,
            ),
          'accent',
          14,
        ],
      ],
      52,
    );
  } else
    v.button(
      '开始下棋',
      friend ? '建房并约战' : read ? '练习这一局' : '开始下棋',
      rb.x,
      bottom,
      rb.w,
      52,
      start,
      'hot',
      23,
      19,
    );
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
  v.text(item.name + ' · 试穿', pane.cx, titleY, 20, t.ink, pane.w - 26, true);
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
