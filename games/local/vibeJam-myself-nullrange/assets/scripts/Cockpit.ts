import { Label, UITransform } from 'cc';
import type { UI, Screen } from './UI';
import { CRAFTS, MISSIONS, MISSILE_RANGE, totalEnemies } from './core/content';
import { missionUnlocked, craftUnlocked } from './core/progress';
import type { Progress } from './core/progress';
import type { State } from './core/rules';
import { DT } from './core/rules';
import { missionRating } from './core/presentation';

const white = '#f5faff',
  cyan = '#80e5ff',
  soft = '#b4cee0',
  dark = '#101f32',
  edge = '#759eb755',
  mid = Label.HorizontalAlign.CENTER,
  end = Label.HorizontalAlign.RIGHT;
const serial = (i: number) => String(i).padStart(2, '0');

function wash(u: UI, fromTop: boolean, length: number, density = 0.85) {
  const steps = 48;
  for (let i = 0; i < steps; i++) {
    const distance = (i * length) / steps;
    const alpha = Math.round(density * 255 * (1 - i / steps) ** 1.7)
      .toString(16)
      .padStart(2, '0');
    u.rect(
      0,
      fromTop ? distance : u.height - distance - length / steps,
      u.width,
      length / steps,
      '#031322' + alpha,
    );
  }
}

export function heading(u: UI, name: string, id = 'back', meta = '') {
  const a = u.safe,
    h = u.touch,
    cy = a.top + h / 2;
  u.rect(0, 0, u.width, a.top + h + 3, '#071727ba');
  u.line(0, a.top + h + 3, u.width, a.top + h + 3, edge);
  u.line(a.left, a.top + h + 3, a.left + h + 16, a.top + h + 3, u.accent, 2);
  u.hot(id, '返回', a.left, a.top, h, h);
  if (u.pressed.has(id)) u.plate(a.left, a.top + 1, h, h - 2, '#366281', '#bcdeef77');
  u.icon('back', a.left + h / 2 - 3, cy, 24, u.accent);
  u.line(a.left + h, cy - 10, a.left + h, cy + 10, edge);
  u.text('title', name, a.left + h + 14, cy, 23, white, Math.min(272, a.width * 0.44), 0, true);
  const status = u.ops.current ? '' : u.ops.toast;
  if (status || meta) {
    const span = Math.min(296, u.headerRight - a.left - h - 163);
    u.text(
      'header-meta',
      status || meta,
      u.headerRight - span,
      cy,
      15,
      status ? cyan : soft,
      span - 3,
      end,
      true,
    );
  }
  return a.top + h + 4;
}

function ribbon(
  u: UI,
  x: number,
  y: number,
  w: number,
  h: number,
  primary: string,
  secondary: string,
) {
  u.keycap('start', '', x, y, w, h, true);
  const offset = u.pressed.has('start') ? 2 : 0,
    cy = y + h * 0.5 + offset;
  u.hot('start', primary + ' ' + secondary, x, y, w, h);
  u.text(
    'launch',
    primary,
    x + 16,
    cy,
    Math.min(24, h * 0.43),
    dark,
    Math.min(w * 0.36, 95),
    0,
    true,
  );
  u.text('launch-mission', secondary, x + w * 0.41, cy, 14, dark, w * 0.59 - 42, end, true);
  for (let j = 0; j < 2; j++) {
    const px = x + w - 24 + j * 7;
    u.line(px, cy - 6, px + 5, cy, dark, 2);
    u.line(px, cy + 6, px + 5, cy, dark, 2);
  }
}
const entries: [string, string, number][] = [
  ['page:orders', '签到', 1],
  ['page:wheel', '补给', 4],
  ['page:shop', '商店', 2],
  ['page:bag', '背包', 3],
  ['page:friends', '战友', 5],
  ['page:mail', '信箱', 6],
  ['page:ranks', '排行', 7],
  ['station', '中队', 0],
];
function home(u: UI, s: State) {
  const a = u.safe,
    o = u.ops,
    t = o.team,
    w = a.width,
    h = a.height;
  const size = u.touch,
    top = a.top,
    cy = top + size / 2,
    r = u.headerRight;
  u.shade('left', 0.56);
  wash(u, true, Math.max(68, cy * 2.8), 0.7);
  const account = Math.min(195, r - a.left - 3 * size - 87);
  u.hot('page:profile', '飞行员档案', a.left, top, account, size);
  if (u.pressed.has('page:profile')) u.plate(a.left, top, account, size, '#366281bb', edge);
  u.badge(0, a.left + 23, cy, 44);
  const call = t.online ? o.me : t.connecting ? '正在连接' : t.serviceClosed ? '本机飞行员' : o.me;
  u.text('call-sign', call, a.left + 56, cy, 16, white, account - 61, 0, true);
  u.circle(
    a.left + 45,
    cy + 11,
    4,
    t.online ? '#5fffc6' : t.connecting ? u.accent : '#9eb0ba',
    '#061821',
    1.2,
  );
  const config: [string, string][] = [
    ['privacy', '隐私政策'],
    ['help', '飞行手册'],
    ['settings', '设置'],
  ];
  const bar = r - config.length * size;
  u.plate(bar, top + 3, r - bar, size - 6, '#05182bbf', '#b2e1ff55', 6);
  config.forEach(([id, label], i) => {
    const x = bar + i * size;
    u.hot(id, label, x, top, size, size);
    if (i) u.line(x, cy - 9, x, cy + 9, edge);
    if (u.pressed.has(id)) u.circle(x + size / 2, cy, 17, '#296183', '');
    u.icon(id === 'privacy' ? 'shield' : id, x + size / 2, cy, 22);
  });
  const coins = Math.max(73, Math.min(108, bar - a.left - account - 6));
  u.plate(bar - coins - 6, cy - 15, coins, 30, '#03172ac2', '#ffd38661', 4);
  u.badge(17, bar - coins + 13, cy, 26);
  u.text(
    'wallet',
    String(t.wallet.balance),
    bar - coins + 28,
    cy,
    16,
    '#ffcf72',
    coins - 41,
    mid,
    true,
  );

  // Anchor to the top rail, leaving the jet visible even on a tall 4:3 display.
  const dock = Math.max(size + 8, Math.min(79, h * 0.19)),
    dy = a.bottom - dock;
  wash(u, false, dock + 54, 0.94);
  u.rect(0, dy + 7, u.width, u.height - dy - 7, '#04152991');
  u.line(0, dy + 7, u.width, dy + 7, '#9fcef85a');
  const dx = w / entries.length;
  entries.forEach(([id, label, art], i) => {
    const x = a.left + dx * i,
      cx = x + dx / 2;
    const on = u.pressed.has(id);
    const available =
      (id === 'page:orders' && t.wallet.lastSign !== t.day) ||
      (id === 'page:wheel' && t.wallet.lastDraw !== t.day) ||
      (id === 'page:mail' && t.unread) ||
      (id === 'station' && o.inRoom);
    u.hot(id, label, x, dy, dx, dock);
    if (on) {
      u.rect(x, dy + 7, dx, dock - 7, '#5395b855');
      u.line(x + 3, dy + 7, x + dx - 3, dy + 7, cyan, 2);
    }
    if (i) u.line(x, dy + dock * 0.34, x, dy + dock * 0.85, '#839cad38');
    const iconSize = Math.min(43, dock * 0.6);
    u.badge(art, cx, dy + dock * 0.36 + (on ? 2 : 0), iconSize);
    if (available) u.circle(cx + iconSize * 0.52, dy + 10, 4.5, '#ff7843', '#fff2d1');
    u.text(
      'dock' + i,
      i === 0 && t.wallet.lastSign === t.day ? '任务' : label,
      x,
      dy + dock * 0.82,
      15,
      on ? cyan : white,
      dx,
      mid,
      true,
    );
  });
  const x = a.left + Math.max(5, Math.min(20, w * 0.02)),
    col = Math.min(296, Math.max(222, w * 0.35));
  const ceiling = top + size,
    room = dy - ceiling;
  const main = Math.min(61, Math.max(size, room * 0.22));
  const secondary = Math.max(size, Math.min(51, room * 0.2));
  const gap = Math.max(5, Math.min(10, h * 0.022));
  const brandH = Math.min(131, room - main - secondary - 2 * gap);
  const base =
    ceiling + brandH + Math.min(Math.max(0, room - 2 * gap - main - secondary - brandH) * 0.25, 22);
  const headline = base - brandH;
  u.text(
    'latin',
    'N U L L    R A N G E',
    x + 4,
    headline + brandH * 0.16,
    Math.min(15, brandH * 0.15),
    cyan,
    207,
    0,
    true,
  );
  const fs = Math.min(70, brandH * 0.61);
  for (const layer of ['depth', 'brand']) {
    u.text(
      layer,
      '零 域',
      x,
      headline + brandH * 0.57 + (layer === 'depth' ? 3 : 0),
      fs,
      layer === 'depth' ? '#385f82' : white,
      232,
      0,
      true,
    );
    u.labels.get(layer)!.isItalic = true;
  }
  if (o.inRoom) {
    u.button('online', '返回对战', x, base, col, main, true, 'online');
  } else
    ribbon(
      u,
      x,
      base,
      col,
      main,
      o.assist || o.gearTrial ? '特训' : '出 击',
      serial(MISSIONS.indexOf(s.mission) + 1) + '   ' + s.mission.title,
    );
  const half = (col - gap) * 0.5,
    row = base + main + gap;
  u.button('missions', '选择任务', x, row, half, secondary, false, half >= 134 ? 'missions' : '');
  if (!o.inRoom)
    u.button(
      'online',
      '空中对决',
      x + half + gap,
      row,
      half,
      secondary,
      false,
      half >= 134 ? 'online' : '',
    );
  else u.button('page:records', '交锋记录', x + half + gap, row, half, secondary);
  // Keep transient feedback clear of both the launch controls and the account rail.
  if (o.toast) {
    const span = Math.min(w - col - 46, Math.max(150, o.toast.length * 16 + 34));
    const tx = a.right - span,
      ty = ceiling + 8;
    u.plate(tx, ty, span, 36, '#061a2ff2', '#94c9dc88', 6);
    u.text('home-message', o.toast, tx + 10, ty + 18, 15, cyan, span - 20, mid, true);
  }
  const hw = Math.min(170, Math.max(126, w * 0.19)),
    hx = a.right - hw,
    hy = dy - size - 12;
  u.hot('prepare', '机库', hx, hy, hw, size);
  u.plate(
    hx,
    hy + 1,
    hw,
    size - 2,
    u.pressed.has('prepare') ? '#235879' : '#071a2edb',
    '#c3e3fa88',
    7,
  );
  u.badge(8, hx + 26, hy + size / 2, size * 0.86);
  u.text('hangar', '机库', hx + 48, hy + size / 2, 18, white, hw - 73, mid, true);
  u.icon('chevron', hx + hw - 16, hy + size / 2, 17, u.accent);
}

function levels(u: UI, s: State, p: Progress, practice: boolean) {
  const a = u.safe,
    w = a.width,
    b = a.bottom,
    buttonH = Math.max(51, u.touch);
  const expanded = a.height >= 445;
  const group = expanded ? 0 : Math.floor(MISSIONS.indexOf(s.mission) / 3);
  u.rect(0, 0, u.width, u.height, '#041727ce');
  const first =
    heading(u, '选择任务', 'home', '战役进度    ' + Object.keys(p.completed).length + '  /  6') +
    12;
  const ch = expanded ? (b - buttonH - first - 25) / 2 : b - buttonH - first - 15,
    cw = (w - 22) / 3;
  for (let i = 0; i < (expanded ? 6 : 3); i++) {
    const top = first + Math.floor(i / 3) * (ch + 10);
    const index = i + group * 3,
      m = MISSIONS[index],
      x = a.left + (i % 3) * (cw + 11);
    const unlocked = practice || missionUnlocked(p, m.id),
      active = m === s.mission;
    const press = u.pressed.has('mission:' + m.id);
    const ih = Math.min(ch - 68, (cw - 4) * 0.68);
    const base = top + ih,
      rest = ch - ih,
      medal = p.completed[m.id]?.medal || 0;
    u.plate(
      x,
      top,
      cw,
      ch,
      press ? '#376686' : active ? '#1a3d57' : '#0b2439f2',
      active ? u.accent : edge,
      3,
    );
    const img = u.cards[index];
    img.node.active = u.atlasReady;
    img.node.getComponent(UITransform)!.setContentSize(cw - 4, ih - 2);
    img.node.setPosition(x + cw / 2 - u.width / 2, u.height / 2 - top - ih / 2 - 1);
    u.text(
      'serial' + i,
      serial(index + 1),
      x + 11,
      base + rest * 0.32,
      16,
      active ? u.accent : soft,
      28,
      0,
      true,
    );
    u.text(
      'mission-title' + i,
      m.title,
      x + 41,
      base + rest * 0.32,
      20,
      unlocked ? white : soft,
      cw - 52,
      0,
      true,
    );
    const task =
      { recover: '扫描残骸', escort: '护航', intercept: '拦截目标', elite: '精英战' }[
        m.objective.kind as string
      ] || '消灭敌机';
    const objective = unlocked
      ? task + '   ·   ' + totalEnemies(m) + ' 架'
      : '通过第 ' + index + ' 关解锁';
    u.text(
      'mission-meta' + i,
      objective,
      x + 11,
      base + rest * 0.72,
      14,
      soft,
      cw - (medal ? 67 : 24),
    );
    if (medal)
      u.text(
        'medal' + i,
        '★'.repeat(medal),
        x + cw - 59,
        base + rest * 0.72,
        13,
        u.accent,
        50,
        end,
      );
    if (active) u.line(x + 1, top + ch - 1, x + cw - 3, top + ch - 1, u.accent, 3);
    u.hot('mission:' + m.id, m.title, x, top, cw, ch);
  }
  const y = b - buttonH,
    small = Math.min(125, w * 0.23),
    large = Math.min(225, w * 0.36);
  if (!expanded) u.button('mission-page', group ? '上一组' : '下一组', a.left, y, small, buttonH);
  u.button(
    'prepare',
    '机库',
    a.left + (expanded ? 0 : small + 9),
    y,
    small,
    buttonH,
    false,
    'plane',
  );
  const locked = !practice && !missionUnlocked(p, s.mission.id);
  u.button(
    'start',
    locked ? '尚未解锁' : u.ops.assist || u.ops.gearTrial ? '开始特训' : '出 击',
    a.right - large,
    y,
    large,
    buttonH,
    true,
    'plane',
    locked,
  );
}

function hangar(u: UI, s: State, p: Progress, practice: boolean) {
  const a = u.safe,
    c = s.craft,
    bh = Math.max(50, u.touch);
  u.shade('right', 0.98);
  const top = heading(u, '机库', 'back', s.mission.title) + 10;
  const w = a.width * 0.395,
    x = a.right - w,
    h = a.bottom - top - bh - 11,
    left = x - a.left - 16;
  u.plate(x, top, w, h, '#071d32e6', edge, 9);
  u.line(x + 12, top + 1, x + 69, top + 1, cyan, 2);
  u.text('craft', c.name, x + 16, top + h * 0.15, 29, white, w * 0.49, 0, true);
  u.text(
    'craft-id',
    c.id.toUpperCase(),
    x + w * 0.48,
    top + h * 0.15,
    14,
    cyan,
    w * 0.52 - 15,
    end,
    true,
  );
  u.text('role', c.role, x + 16, top + h * 0.31, 14, soft, w - 32);
  const stats: [string, number, number, string][] = [
    ['巡航', c.speed, 280, ' m/s'],
    ['加力', c.boost, 440, ' m/s'],
    ['护盾', c.shield, 100, ''],
    ['机体', c.hull, 145, ''],
    ['导弹', c.missiles, 8, ' 枚'],
  ];
  stats.forEach(([label, num, max, unit], i) => {
    const y = top + h * (0.46 + 0.115 * i);
    u.text('stat-label' + i, label, x + 15, y, 14, soft, 40);
    for (let j = 0; j < 10; j++) {
      const pitch = (w - 146) / 10;
      u.rect(
        x + 59 + j * pitch,
        y - 3,
        pitch - 2,
        6,
        j < Math.round((num * 10) / max) ? (i === 4 ? u.accent : cyan) : '#264057',
      );
    }
    u.text('stat' + i, num + unit, x + w - 84, y, 14, white, 69, end, true);
  });
  const row = a.bottom - bh,
    sw = (left - 14) / 3;
  wash(u, false, 100, 0.55);
  CRAFTS.forEach((craft, i) => {
    const xx = a.left + i * (sw + 7),
      unlocked = practice || craftUnlocked(p, craft.id);
    u.button('craft:' + craft.id, craft.name, xx, row, sw, bh, c === craft, '', !unlocked);
    if (!unlocked) {
      const yy = row - bh - 5;
      u.button('trial:' + craft.id, '试飞', xx, yy, sw, bh);
      u.rect(xx, yy - 22, sw, 22, '#08192be3');
      u.text('gate' + i, '通过第 ' + (i === 1 ? 2 : 4) + ' 关', xx, yy - 11, 12, white, sw, mid);
    }
  });
  const locked = !practice && !missionUnlocked(p, s.mission.id);
  u.button(
    'start',
    locked ? '任务未解锁' : u.ops.assist || u.ops.gearTrial ? '开始特训' : '出 击',
    x,
    row,
    w,
    bh,
    true,
    'plane',
    locked,
  );
}

function settings(u: UI, p: Progress) {
  u.rect(0, 0, u.width, u.height, '#051828a8');
  const a = u.safe,
    top = heading(u, '飞行设置', 'back');
  const width = Math.min(556, a.width - 29),
    x = a.left + (a.width - width) / 2;
  const h = Math.min(378, a.bottom - top - 24),
    y = top + Math.min(24, (a.bottom - top - h) * 0.45);
  const l = x + 26,
    right = x + width - 26;
  u.plate(x, y, width, h, '#081d30f3', '#8fcced60', 9);
  u.line(x + 9, y + 1, x + width - 2, y + 1, cyan, 1.6);
  for (const [i, id, name, on] of [
    [0, 'sound', '战斗音效', !p.muted],
    [1, 'reduced', '减弱动态', p.reduced],
  ] as const) {
    const rh = h * 0.268,
      cy = y + 5 + rh * (i + 0.5);
    u.hot(id, name + ' · ' + (on ? '开启' : '关闭'), x + 8, cy - rh / 2, width - 16, rh);
    if (u.pressed.has(id)) u.rect(x + 9, cy - rh / 2, width - 18, rh, '#87c2ec1a');
    u.icon(id, l + 12, cy, 22, on ? cyan : soft);
    u.text(id + '-name', name, l + 42, cy, 18, white, width - 195, 0, true);
    const tx = right - 30,
      fill = on ? '#147993' : '#2c4352';
    u.circle(tx - 14, cy, 14, fill, '');
    u.circle(tx + 14, cy, 14, fill, '');
    u.rect(tx - 14, cy - 14, 28, 28, fill);
    u.circle(tx + (on ? 14 : -14), cy, 10, on ? '#e8ffff' : '#a0b0bc', '');
    u.text(id + '-on', on ? '开' : '关', tx - (on ? 22 : -4), cy, 12, white, 18, mid, true);
    u.line(l, cy + rh / 2, right, cy + rh / 2, edge);
  }
  const value = u.previewSensitivity ?? p.sensitivity;
  const ry = y + h * 0.67,
    sy = Math.min(y + h - u.touch / 2 - 1, Math.max(ry + u.touch + 1, y + h * 0.865));
  u.text('sensitivity-label', '操作灵敏度', l, ry, 17, white, 130, 0, true);
  u.text('sensitivity-value', value.toFixed(2) + '×', l + 135, ry, 21, u.accent, 85, 0, true);
  const resetW = 84;
  u.hot(
    'reset-sensitivity',
    '恢复默认',
    right - resetW,
    ry - u.touch / 2,
    resetW,
    u.touch,
    value === 1,
  );
  u.text(
    'reset',
    '恢复默认',
    right - resetW,
    ry,
    14,
    value === 1 ? '#8aa4b8' : u.pressed.has('reset-sensitivity') ? white : cyan,
    resetW,
    end,
    true,
  );
  const sx = l,
    ex = right,
    thumb = sx + (ex - sx) * (value - 0.5);
  u.hot('sensitivity', '操作灵敏度', sx - 12, sy - u.touch / 2, ex - sx + 24, u.touch);
  u.rect(sx, sy - 3, ex - sx, 6, '#385268');
  u.rect(sx, sy - 3, thumb - sx, 6, u.accent);
  for (let i = 0; i <= 10; i++) {
    const px = sx + ((ex - sx) * i) / 10;
    u.line(px, sy + 7, px, sy + (i % 5 === 0 ? 14 : 10), i === 5 ? white : '#98bac8', 1.5);
  }
  u.circle(thumb, sy, u.previewSensitivity === undefined ? 14 : 19, '#ffa3433f', '');
  u.circle(thumb, sy, 11, '#feffff', u.accent, 2.5);
  u.circle(thumb, sy, 4, '#1b3852', '');
}

function manual(u: UI) {
  const a = u.safe;
  u.rect(0, 0, u.width, u.height, '#061a2bd6');
  const top = heading(u, '飞行手册') + 12,
    h = a.bottom - top - 5;
  const width = Math.min(a.width * 0.46, 395),
    x = a.left,
    cy = top + h * 0.5;
  u.plate(x, top, width, h, '#081c2de2', edge);
  u.text('thumb-title', '飞行操纵', x + 18, top + 0.125 * h, 19, white, width - 36, 0, true);
  // Callouts live on the diagram. No explanatory paragraph beneath the controls.
  const sx = x + width * 0.22,
    sy = top + 0.62 * h;
  for (const r of [47, 31, 16])
    u.circle(sx, sy, r, r === 16 ? '#44738b' : '#0e2c46', r === 16 ? white : '#7dc8ed80');
  for (const sign of [-1, 1]) {
    u.line(sx + sign * 27, sy, sx + sign * 41, sy, cyan, 2);
    u.line(sx, sy + sign * 27, sx, sy + sign * 41, cyan, 2);
  }
  u.text('pitch', '转向 / 升降', sx - 58, sy - 67, 14, soft, 116, mid, true);
  const px = x + width * 0.582;
  for (const [i, id, label] of [
    [0, 'scan', '扫描'],
    [1, 'boost', '加力'],
    [2, 'missile', '导弹'],
    [3, 'fire', '机炮'],
  ] as const) {
    const xx = px + width * 0.255 * (i % 2),
      yy = cy + (i < 2 ? -0.14 : 0.19) * h;
    u.circle(xx, yy, 23, '#102e49', i === 3 ? u.accent : '#8ab6d2', 1.6);
    u.icon(id, xx, yy, 22);
    u.text('diagram' + id, label, xx - 32, yy + 36, 13, soft, 64, mid, true);
  }
  const rx = x + width + 17,
    rw = a.right - rx;
  for (const [i, id, title, body] of [
    [0, 'missile', '锁定导弹', '进入前方 25°、' + MISSILE_RANGE / 1000 + ' 公里内发射'],
    [1, 'fire', '机炮点射', '短点射能避免炮管过热'],
    [2, 'scan', '扫描残骸', '回收残骸补充护盾和能量'],
  ] as const) {
    const yy = top + h * (0.115 + i * 0.266);
    u.icon(id, rx + 15, yy, 22, u.accent);
    u.text('help-title' + i, title, rx + 43, yy, 17, white, rw - 48, 0, true);
    u.text('help-detail' + i, body, rx + 43, yy + h * 0.105, 14, soft, rw - 48);
  }
  if (typeof navigator !== 'undefined' && navigator.maxTouchPoints === 0)
    u.text(
      'keys',
      'WASD 驾驶    空格 开火    Shift 加力\nE 导弹    Q 扫描    Esc 暂停',
      rx + 6,
      a.bottom - 32,
      13,
      cyan,
      rw - 12,
      0,
      false,
      2,
    );
}

export function sheet(u: UI, width: number, height: number, title: string, detail = '') {
  const a = u.safe,
    w = Math.min(width, a.width - 12),
    h = Math.min(height, a.height - 8);
  const x = a.left + (a.width - w) / 2,
    y = a.top + (a.height - h) / 2;
  u.plate(x + 1, y + 5, w, h, '#020b145e', '', 11);
  u.plate(x, y, w, h, '#091e31fc', '#86bcda88', 11);
  u.polygon(
    [
      [x + 11, y + 1],
      [x + w - 1, y + 1],
      [x + w - 1, y + h * 0.29],
      [x + 1, y + h * 0.43],
      [x + 1, y + 11],
    ],
    '#90d2ff0d',
  );
  u.line(x + 11, y + 1, x + w * 0.31, y + 1, u.accent, 2);
  u.text('modal-title', title, x + 18, y + 33, 24, white, w - 36, mid, true);
  if (detail) u.text('modal-subtitle', detail, x + 18, y + 65, 15, soft, w - 36, mid);
  return { x: x + 20, y, w: w - 40, h, b: y + h - 16 };
}

function pause(u: UI, s: State) {
  u.rect(0, 0, u.width, u.height, '#020f20b8');
  const h = Math.max(48, u.touch);
  const { x, w, b } = sheet(
    u,
    388,
    117 + 2 * h,
    '暂停飞行',
    u.ops.toast || s.mission.title + '    /    ' + s.craft.name,
  );
  const sw = (w - 9) / 2,
    y = b - h;
  u.button('resume', '继续飞行', x, y - h - 10, w, h, true, 'plane');
  if (u.adReady) {
    const t = (w - 18) / 3;
    u.button('settings', '设置', x, y, t, h);
    u.button('supply', '广告补给', x + t + 9, y, t, h);
    u.button('home', '退出任务', x + 2 * t + 18, y, t, h);
  } else {
    u.button('settings', '设置', x, y, sw, h, false, 'settings');
    u.button('home', '退出任务', x + sw + 9, y, sw, h);
  }
}

function supply(u: UI) {
  u.rect(0, 0, u.width, u.height, '#020f20c0');
  const h = Math.max(49, u.touch);
  const { x, y, w, b } = sheet(u, 427, 171 + h, u.ops.toast || '空中补给');
  u.badge(2, x + w / 2 - 111, y + 86, 55);
  u.text('reward', '护盾 +40     导弹 +2', x + w / 2 - 74, y + 86, 20, u.accent, 211, mid, true);
  u.text('limit', '完整观看可领取一次，本局不解锁任务、不计排名', x, y + 128, 14, soft, w, mid);
  const sw = (w - 10) / 2;
  u.button('cancel', '取消', x, b - h, sw, h);
  u.button(
    'claim',
    u.adBusy ? '播放中' : '观看广告',
    x + sw + 10,
    b - h,
    sw,
    h,
    true,
    '',
    u.adBusy,
  );
}

function result(u: UI, s: State, practice: boolean) {
  const a = u.safe,
    won = s.status === 'won',
    stars = missionRating(s);
  const w = Math.min(a.width * 0.53, 412),
    x = a.right - w,
    h = a.height,
    top = a.top,
    bh = Math.max(50, u.touch);
  u.shade('right', 0.97);
  u.plate(x, top, w, h, '#061b30e9', edge, 9);
  u.line(x + 9, top + 1, x + w * 0.38, top + 1, won ? u.accent : '#ff8967', 2);
  const cx = x + w / 2;
  const body = h - bh - 32;
  u.text(
    'result-title',
    won ? '任务完成' : '任务失败',
    x + 18,
    top + body * 0.125,
    29,
    won ? white : '#ff946e',
    w - 36,
    mid,
    true,
  );
  if (won) {
    for (let i = 0; i < 3; i++) {
      const points = [];
      for (let j = 0; j < 10; j++) {
        const theta = (j * Math.PI) / 5 - Math.PI / 2,
          r = j % 2 ? 7 : 16;
        points.push([
          cx + (i - 1) * 44 + Math.cos(theta) * r,
          top + body * 0.274 + Math.sin(theta) * r,
        ]);
      }
      u.polygon(points, i < stars ? u.accent : '#304659', i < stars ? '#fff3b8' : '#8ea5bc');
    }
  } else
    u.text(
      'reason',
      s.reason || '机体受损',
      x + 12,
      top + body * 0.275,
      16,
      '#ffb89d',
      w - 24,
      mid,
    );
  const duration = Math.floor(s.tick * DT);
  const cells = [
    ['任务得分', String(s.score)],
    ['击落敌机', String(s.kills)],
    ['回收残骸', String(s.recovered)],
    ['飞行时间', serial(Math.floor(duration / 60)) + ':' + serial(duration % 60)],
  ];
  cells.forEach(([label, value], i) => {
    const px = x + 12 + ((i % 2) * (w - 24)) / 2,
      py = top + body * (0.43 + 0.235 * Math.floor(i / 2)),
      bw = (w - 24) / 2;
    u.text('meta' + i, label, px, py, 14, soft, bw, mid);
    u.text('value' + i, value, px, py + body * 0.103, 21, white, bw, mid, true);
  });
  u.line(cx, top + body * 0.405, cx, top + body * 0.816, edge);
  const note =
    u.ops.toast || (practice ? '练习飞行 · 不计成绩' : u.ops.settlement || s.mission.title);
  u.text('result-note', note, x + 15, top + body * 0.94, 14, soft, w - 30, mid);
  const width = (w - 48) / 3;
  const next = won && !practice && s.mission !== MISSIONS[MISSIONS.length - 1];
  u.button('home', '首页', x + 16, a.bottom - bh - 15, next ? width : (w - 40) / 2, bh);
  u.button(
    'restart',
    '再飞一次',
    next ? x + width + 24 : cx + 4,
    a.bottom - bh - 15,
    next ? width : (w - 40) / 2,
    bh,
    !next,
  );
  if (next) u.button('next', '下一关', x + 2 * width + 32, a.bottom - bh - 15, width, bh, true);
}

export function cockpit(u: UI, screen: Screen, s: State, p: Progress, practice: boolean) {
  switch (screen) {
    case 'home':
      return home(u, s);
    case 'missions':
      return levels(u, s, p, practice);
    case 'prepare':
      return hangar(u, s, p, practice);
    case 'settings':
      return settings(u, p);
    case 'help':
      return manual(u);
    case 'paused':
      return pause(u, s);
    case 'supply':
      return supply(u);
    case 'result':
      return result(u, s, practice);
  }
}
