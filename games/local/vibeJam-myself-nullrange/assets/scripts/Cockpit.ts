import { Label, UITransform } from 'cc';
import { homeRail } from './core/presentation';
import type { UI, Screen } from './UI';
import { CRAFTS, MISSIONS, MISSILE_RANGE, totalEnemies } from './core/content';
import { missionUnlocked, craftUnlocked } from './core/progress';
import type { Progress } from './core/progress';
import type { State } from './core/rules';
import { DT } from './core/rules';
import { missionRating, objectiveText } from './core/presentation';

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
  u.text(
    'title',
    name,
    a.left + h + 14,
    cy,
    23,
    white,
    Math.min(272, a.width * 0.44, (u.headerSplit?.leftEnd ?? Infinity) - a.left - h - 14),
    0,
    true,
  );
  const status = u.ops.current || u.ops.busy ? '' : u.ops.toast;
  if (status || meta) {
    const span = Math.min(296, u.headerRight - (u.headerSplit?.rightStart ?? a.left + h + 163));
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
  ['page:wheel', '转盘', 4],
  ['page:shop', '商店', 2],
  ['page:bag', '背包', 3],
  ['page:friends', '在线玩家', 5],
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
  const { account, coinEnd, coins, presence } = homeRail(a.left, r, size, u.headerSplit);
  u.hot('page:profile', '飞行员档案', a.left, top, account, size);
  if (u.pressed.has('page:profile')) u.plate(a.left, top, account, size, '#366281bb', edge);
  u.badge(0, a.left + 23, cy, 44);
  const call = t.online ? o.me : t.connecting ? '' : t.serviceClosed ? '本机飞行员' : o.me;
  if (t.connecting && !t.online) u.spinner(a.left + 75, cy, o.bridge.reduced());
  else u.text('call-sign', call, a.left + 56, cy, 16, white, account - 61, 0, true);
  u.circle(
    a.left + 45,
    cy + 11,
    4,
    t.online ? '#5fffc6' : t.connecting ? u.accent : '#9eb0ba',
    '#061821',
    1.2,
  );
  const config: [string, string][] = [
    ['help', '飞行手册'],
    ['settings', '设置'],
  ];
  const bar = r - config.length * size;
  if (t.online || t.configured) {
    const id = t.online ? 'presence' : 'connect-players';
    const count = t.mail?.onlineCount;
    const live = t.online && !t.fault && Number.isSafeInteger(count) && count >= 0;
    const value = live ? String(count) : t.connecting ? '连接中' : t.online ? '刷新' : '联机';
    const left = bar - presence;
    const compact = presence < 75;
    u.hot(id, live ? '在线玩家 ' + value + ' 人' : '查看在线玩家', left, top, presence, size);
    u.plate(
      left + 2,
      cy - 15,
      presence - 5,
      30,
      u.pressed.has(id) ? '#205569' : '#092b36bf',
      '#59dcb762',
      5,
    );
    const ink = live ? '#81f2ce' : soft;
    if (!compact) u.icon('people', left + 17, cy, 20, ink);
    u.text(
      'presence',
      live ? '在线 ' + value : value,
      left + (compact ? 4 : 29),
      cy,
      compact ? 12 : 13,
      ink,
      presence - (compact ? 9 : 35),
      mid,
    );
  }
  u.plate(bar, top + 3, r - bar, size - 6, '#05182b56', '#b2e1ff55', 6);
  config.forEach(([id, label], i) => {
    const x = bar + i * size;
    u.hot(id, label, x, top, size, size);
    if (i) u.line(x, cy - 9, x, cy + 9, edge);
    if (u.pressed.has(id)) u.circle(x + size / 2, cy, 17, '#296183', '');
    u.icon(id, x + size / 2, cy, 22);
  });
  u.plate(coinEnd - coins, cy - 15, coins, 30, '#03172a86', '#ffd38661', 4);
  u.badge(17, coinEnd - coins + 19, cy, 26);
  u.text(
    'wallet',
    String(t.wallet.balance),
    coinEnd - coins + 34,
    cy,
    16,
    '#ffcf72',
    coins - 41,
    mid,
    true,
  );

  // Anchor to the top rail, leaving the jet visible even on a tall 4:3 display.
  const dock = Math.max(size + 6, Math.min(70, h * 0.174)),
    dy = a.bottom - dock;
  wash(u, false, dock + 54, 0.94);
  u.rect(0, dy + 7, u.width, u.height - dy - 7, '#04152952');
  u.line(0, dy + 7, u.width, dy + 7, '#9fcef85a');
  const dx = w / entries.length;
  entries.forEach(([id, label, art], i) => {
    const x = a.left + dx * i,
      cx = x + dx / 2;
    const on = u.pressed.has(id);
    const available =
      (id === 'page:orders' &&
        (t.wallet.lastSign !== t.day ||
          t.jobs.some((job: any) => !job.claimed && job.progress >= job.target))) ||
      (id === 'page:wheel' && t.wallet.lastDraw !== t.day) ||
      (id === 'page:mail' && t.unread) ||
      (id === 'station' && o.inRoom);
    const side = Math.min(dx, Math.max(size, dock - 3));
    u.hot(id, i === 0 ? '签到与任务' : label, cx - side / 2, dy + dock - side, side, side);
    const iconSize = Math.min(41, dock - 25);
    const iy = dy + 8 + iconSize / 2;
    if (on) u.circle(cx, iy, iconSize * 0.55, '#5395b84b', cyan);
    u.badge(art, cx, iy + (on ? 2 : 0), iconSize);
    if (available) u.circle(cx + iconSize * 0.46, dy + 13, 4.5, '#ff7843', '#fff2d1');
    u.text(
      'dock' + i,
      i === 0 && t.wallet.lastSign === t.day ? '任务' : label,
      cx - side / 2,
      a.bottom - 7,
      Math.min(13, side / 4.2),
      on ? u.accent : id === 'page:friends' ? '#95ffdb' : white,
      side,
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
  if (o.toast && !o.busy) {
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
    u.pressed.has('prepare') ? '#235879' : '#071a2e90',
    '#c3e3fa88',
    7,
  );
  u.badge(8, hx + 26, hy + size / 2, size * 0.86);
  u.text('hangar', '机库', hx + 48, hy + size / 2, 15, soft, hw - 73, mid);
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
      { recover: '磁吸回收', escort: '护航', intercept: '拦截目标', elite: '精英战' }[
        m.objective.kind as string
      ] || '消灭敌机';
    const record = p.completed[m.id],
      seconds = record?.time ? Math.floor(record.time / 60) : 0;
    const objective = record?.best
      ? '最高 ' +
        record.best +
        (seconds ? '   最快 ' + serial(Math.floor(seconds / 60)) + ':' + serial(seconds % 60) : '')
      : unlocked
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
  if (!expanded)
    u.shortcut(
      'mission-page',
      group ? '上一组' : '下一组',
      group ? 'back' : 'chevron',
      a.left,
      y + (buttonH - u.touch) / 2,
    );
  u.button(
    'prepare',
    '机库',
    a.left + (expanded ? 0 : u.touch + 9),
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
  const top = heading(u, '机库', 'back', s.mission.title) + 9,
    gap = 4,
    left = Math.max(6 * u.touch + 5 * gap, a.width * 0.584),
    w = a.width - left - 10,
    x = a.right - w,
    row = a.bottom - bh,
    h = row - top - 9;
  const gate = MISSIONS.findIndex((m) => m.id === c.unlock);
  const locked = !practice && !craftUnlocked(p, c.id);
  u.plate(x, top, w, h, '#061b2fdc', edge, 9);
  u.line(x + 10, top + 1, x + 71, top + 1, cyan, 2);
  u.text(
    'craft',
    c.name,
    x + 13,
    top + h * 0.11,
    Math.min(28, h * 0.115),
    white,
    w * 0.42,
    0,
    true,
  );
  u.text(
    'craft-id',
    locked ? '通过第 ' + (gate + 1) + ' 关解锁' : c.id.toUpperCase(),
    x + w * 0.42,
    top + h * 0.11,
    14,
    locked ? u.accent : cyan,
    w * 0.58 - 13,
    end,
    true,
  );
  u.text('role', c.role, x + 13, top + h * 0.235, 14, soft, w - 26);
  const stats: [
    string,
    'speed' | 'boost' | 'turn' | 'shield' | 'hull' | 'missiles' | 'heat',
    string,
  ][] = [
    ['巡航', 'speed', ' m/s'],
    ['加力', 'boost', ' m/s'],
    ['转向', 'turn', ' rad/s'],
    ['护盾', 'shield', ''],
    ['机体', 'hull', ''],
    ['导弹', 'missiles', ' 枚'],
    ['单发热量', 'heat', '%'],
  ];
  stats.forEach(([label, key, unit], i) => {
    const y = top + h * (0.355 + 0.096 * i),
      v = c[key],
      max = Math.max(...CRAFTS.map((craft) => craft[key]));
    const span = w - 154;
    u.text('stat-label' + i, label, x + 13, y, 14, soft, 57);
    u.rect(x + 76, y - 2.5, span, 5, '#314b61');
    u.rect(x + 76, y - 2.5, (span * v) / max, 5, i >= 5 ? u.accent : cyan);
    const equipped = CRAFTS.find((craft) => craft.id === p.selectedCraft);
    if (equipped && equipped !== c) {
      const marker = x + 76 + (span * equipped[key]) / max;
      u.line(marker, y - 5, marker, y + 5, white, 1.6);
    }
    u.text(
      'stat' + i,
      (key === 'heat' ? +(v * 100).toFixed(1) : v) + unit,
      x + w - 77,
      y,
      14,
      white,
      68,
      end,
      true,
    );
  });
  const sw = (left - gap * (CRAFTS.length - 1)) / CRAFTS.length;
  wash(u, false, bh + 20, 0.47);
  // The three new airframes occupy the gaps in the existing unlock sequence.
  [...CRAFTS]
    .sort(
      (l, r) =>
        MISSIONS.findIndex((m) => m.id === l.unlock) - MISSIONS.findIndex((m) => m.id === r.unlock),
    )
    .forEach((craft, i) => {
      const xx = a.left + i * (sw + gap),
        id = 'craft:' + craft.id,
        open = practice || craftUnlocked(p, craft.id);
      u.hot(id, craft.name + (open ? '' : ' · 查看未解锁战机'), xx, row, sw, bh);
      u.plate(
        xx,
        row + 2,
        sw,
        bh - 4,
        u.pressed.has(id) ? '#2c6280' : c === craft ? '#154968ed' : '#071a2bb8',
        c === craft ? cyan : edge,
        4,
      );
      if (c === craft) u.line(xx + 2, row + bh - 3, xx + sw - 4, row + bh - 3, cyan, 2.4);
      if (!open) u.icon('lock', xx + sw / 2, row + bh * 0.29, 13, u.accent);
      u.text(
        id,
        craft.name,
        xx + 3,
        row + bh * (open ? 0.5 : 0.67),
        16,
        open || c === craft ? white : soft,
        sw - 6,
        mid,
        true,
      );
    });
  const gated = !practice && !missionUnlocked(p, s.mission.id);
  if (locked) u.button('trial:' + c.id, '免费试飞', x, row, w, bh, true, 'plane');
  else
    u.button(
      'start',
      gated ? '任务未解锁' : u.ops.assist || u.ops.gearTrial ? '开始特训' : '出 击',
      x,
      row,
      w,
      bh,
      true,
      'plane',
      gated,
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
  u.text('pitch', '上推爬升 · 下压俯冲', sx - 68, sy - 67, 13, soft, 136, mid, true);
  const px = x + width * 0.582;
  for (const [i, id, label] of [
    [0, 'scan', '磁吸'],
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
    [
      0,
      'fire',
      '十字点射 · 金框导弹',
      '十字预判弹道，松火散热。导弹射程 ' + MISSILE_RANGE / 1000 + ' 公里',
    ],
    [1, 'boost', '俯冲突袭', '俯冲降高 180 米，6 秒内 6 发机炮增伤 50%'],
    [2, 'missile', '打断齐射', '红圈蓄能时升降避开。两发机炮或一枚导弹可打断'],
    [3, 'scan', '穿门与回收', '高门导弹 +2，低门回盾清热。磁吸收 900 米内蓝点'],
  ] as const) {
    const yy = top + h * (0.065 + i * 0.209);
    u.icon(id, rx + 15, yy, 22, u.accent);
    u.text('help-title' + i, title, rx + 43, yy, 17, white, rw - 48, 0, true);
    u.text('help-detail' + i, body, rx + 43, yy + h * 0.086, 14, soft, rw - 48);
  }
  if (typeof navigator !== 'undefined' && navigator.maxTouchPoints === 0)
    u.text(
      'keys',
      'WASD 驾驶    空格 开火    Shift 加力\nE 导弹    Q 磁吸 / 干扰    Esc 暂停',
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
  u.rect(0, 0, u.width, u.height, '#02101f88');
  const h = Math.max(48, u.touch),
    ad = u.adReady || u.adBusy;
  const { x, w, b, y } = sheet(u, 424, 124 + h + (ad ? 68 : 0), s.mission.title);
  u.shortcut('settings', '设置', 'settings', x, y + 8);
  u.shortcut('help', '飞行手册', 'help', x + w - u.touch, y + 8);
  const seconds = Math.max(0, Math.ceil(s.mission.timeLimit - s.tick * DT));
  u.text(
    'pause-status',
    u.ops.toast ||
      objectiveText(s) + '   ·   ' + serial(Math.floor(seconds / 60)) + ':' + serial(seconds % 60),
    x,
    y + 72,
    15,
    cyan,
    w,
    mid,
    true,
  );
  if (ad) {
    const ay = b - h - 72;
    u.hot('supply', '看完视频补充护盾和导弹，本局转练习', x, ay, w, 60, u.adBusy);
    u.plate(x, ay, w, 60, u.pressed.has('supply') ? '#225477' : '#1a3f566f', edge, 6);
    if (u.adBusy) u.spinner(x + 27, ay + 30, u.ops.bridge.reduced());
    else u.icon('video', x + 27, ay + 30, 25, u.accent);
    u.text('bonus', '看完视频   护盾 +40   导弹 +2', x + 49, ay + 19, 17, white, w - 54, 0, true);
    u.text('cost', '本局转为练习，不解锁任务、不计榜', x + 49, ay + 42, 14, soft, w - 54);
  }
  const small = 96;
  u.button('home', u.trial ? '返回机库' : '退出任务', x, b - h, small, h, false, '', u.adBusy);
  u.button('resume', '继续飞行', x + small + 12, b - h, w - small - 12, h, true, 'play', u.adBusy);
}

function result(u: UI, s: State, p: Progress, practice: boolean) {
  const a = u.safe,
    won = s.status === 'won',
    stars = missionRating(s);
  const w = Math.min(a.width - 24, 440),
    x = a.left + (a.width - w) / 2,
    h = Math.min(338, a.height - 20),
    top = a.top + (a.height - h) / 2,
    bh = u.touch;
  u.rect(0, 0, u.width, u.height, '#020e1daf');
  u.plate(x, top, w, h, '#061b30f5', '#7dacc791', 10);
  u.line(x + w * 0.3, top + 1, x + w * 0.7, top + 1, won ? u.accent : '#ff8967', 2);
  u.text(
    'result-mission',
    serial(MISSIONS.indexOf(s.mission) + 1) + '   ' + s.mission.title,
    x,
    top + 18,
    13,
    soft,
    w,
    mid,
  );
  const cx = x + w / 2;
  const body = h - bh - 32;
  u.text(
    'result-title',
    won ? '任务完成' : '任务失败',
    x + 18,
    top + body * 0.18,
    25,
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
          top + body * 0.335 + Math.sin(theta) * r,
        ]);
      }
      const lit = i < stars && (u.ops.bridge.reduced() || u.resultAge > 0.12 + i * 0.16);
      u.polygon(points, lit ? u.accent : '#294159', lit ? '#fff3b8' : '#59748c');
    }
  } else
    u.text(
      'reason',
      s.reason || '机体受损',
      x + 12,
      top + body * 0.335,
      16,
      '#ffb89d',
      w - 24,
      mid,
    );
  const { passes, dives, breaks } = s.tactics;
  if (passes || dives || breaks)
    u.text(
      'tactics',
      `穿门 ${passes}　·　俯冲突袭 ${dives}　·　打断齐射 ${breaks}`,
      x + 15,
      top + body * 0.427,
      12,
      cyan,
      w - 30,
      mid,
    );
  const duration = Math.floor(s.tick * DT);
  const cells = [
    ['得分', String(s.score)],
    ['击落', String(s.kills)],
    ['回收', String(s.recovered)],
    ['用时', serial(Math.floor(duration / 60)) + ':' + serial(duration % 60)],
  ];
  const col = (w - 32) / cells.length;
  u.plate(x + 16, top + body * 0.48, w - 32, body * 0.31, '#17344aa6', '', 6);
  cells.forEach(([label, value], i) => {
    const px = x + 16 + i * col;
    if (i) u.line(px, top + body * 0.54, px, top + body * 0.73, edge);
    u.text('meta' + i, label, px, top + body * 0.565, 13, soft, col, mid);
    u.text('value' + i, value, px, top + body * 0.693, 21, i ? white : cyan, col, mid, true);
  });
  const note =
    u.ops.toast ||
    (practice
      ? '练习飞行 · 不计成绩'
      : won
        ? u.ops.settlement || '正在记录战绩'
        : '调整航线，再试一次');
  const paid = note.endsWith('金币');
  u.text(
    'result-note',
    paid ? note.slice(0, -2).trim() : note,
    x + 15 + (paid ? 12 : 0),
    top + body * 0.92,
    14,
    paid ? '#ffcf72' : soft,
    w - 30,
    mid,
  );
  if (paid) u.badge(17, cx - 53, top + body * 0.92, 24);
  const team = u.ops.team;
  const pending = won && !practice && !!team.pending;
  const next = won && !practice && MISSIONS[MISSIONS.indexOf(s.mission) + 1];
  const ready = next && missionUnlocked(p, next.id);
  const extra = pending || ready;
  const locked = won && !u.resultReady;
  const y = top + h - bh - 14;
  // Keep all actions away from the right thumb's fire and missile controls.
  const left = x + 22;
  const retry = extra ? 134 : 173;
  if (u.trial) u.button('home', '返回机库', left, y, 153, bh, false, 'plane', locked);
  else u.shortcut('home', '首页', 'home', left, y, locked);
  u.button(
    'restart',
    '再飞一次',
    extra ? left + bh + 16 : x + w - retry - 22,
    y,
    retry,
    bh,
    !extra,
    'refresh',
    locked,
  );
  if (pending) {
    const checking = !!team.verifying || !!u.ops.busy;
    u.button(
      'verify',
      checking ? '核验中' : '重试核验',
      x + w - 180,
      y,
      158,
      bh,
      true,
      'refresh',
      locked || checking,
    );
  } else if (ready) u.button('next', '下一关', x + w - 180, y, 158, bh, true, 'chevron', locked);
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
    case 'result':
      return result(u, s, p, practice);
  }
}
