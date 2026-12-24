import { walkingAim } from './wayfinding.mjs';
import { pad } from './controls.mjs';
import { listen } from './listening.mjs';
import { paper, quiet, ink, mint, rust } from './paint.mjs';
import { project } from './renderer.ts';
import {
  area,
  places,
  clamp,
  distance,
  heading,
  height,
  wrap,
  HZ,
  hues,
  outfits,
  colors,
  modes,
  tokenColor,
  reconstruction,
  replayFrame,
  inspectable,
  chaseInfo,
  memoryTime,
  itemNames,
  along,
} from './trail.mjs';
const dark = 'rgba(4,18,24,.91)',
  line = 'rgba(249,220,160,.46)';
function pin(a, p, y = 0.9) {
  const { hud, size } = a;
  const q = project(a.camera, hud.width, hud.height, [p.x, height(p) + y, p.z]);
  return { x: (q.x - size.left) / size.k, y: (q.y - size.top) / size.k, d: q.d };
}
const timeOf = (sec) => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
function tag(u, text, x, y, col = paper, w = 116) {
  u.panel(x - w / 2, y - 14, w, 28, dark, line, 5);
  u.text(text, x, y, 14, col, 'center', w - 12, 'b');
}
function stick(a, u) {
  const joy = a.controls.joy || (a.clock < a.controls.tap?.until ? a.controls.tap : null);
  const base = pad(u.h);
  const x = joy?.cx ?? base.x,
    y = joy?.cy ?? base.y;
  u.circle(x, y, base.radius, joy ? 'rgba(4,28,33,.48)' : 'rgba(2,13,19,.4)');
  u.circle(x, y, 51, 'rgba(255,238,196,.61)', 1.16);
  for (const d of [0, 1, 2, 3]) {
    const t = (d * Math.PI) / 2;
    const p = (j, k) => [
      x + j * Math.cos(t) - k * Math.sin(t),
      y + j * Math.sin(t) + k * Math.cos(t),
    ];
    u.line([...p(38, 5), ...p(44, 0), ...p(38, -5)], paper, 1.57);
  }
  if (joy) u.circle(x, y, 53, u.gold, 2);
  u.circle(
    x + (joy?.dx || 0) * base.travel,
    y + (joy?.dy || 0) * base.travel,
    19,
    joy ? u.gold : 'rgba(255,239,201,.58)',
  );
}
function compass(a, u) {
  const mid = u.x,
    theta = (a.camera.yaw * 180) / Math.PI + 90;
  if (a.outfit.皮肤 === 'range') {
    u.circle(mid, 34, 28, dark);
    u.circle(mid, 34, 26, u.gold, 1.2);
    u.circle(mid, 34, 21, line, 1);
    u.c.save();
    u.c.translate(mid, 34);
    u.c.rotate((-theta * Math.PI) / 180);
    u.line([0, -23, -6, 0, 6, 0], rust, 1, true);
    u.line([-6, 0, 0, 23, 6, 0], paper, 1, true);
    u.c.restore();
    u.text(
      ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][(Math.round(theta / 45) + 8) % 8],
      mid + 46,
      34,
      14,
      u.gold,
    );
    return;
  }
  for (let i = -19; i <= 44; i++) {
    const d = i * 7.5 - theta;
    if (Math.abs(d) > 54) continue;
    const x = mid + d * 2;
    if (i % 6 === 0)
      u.text(
        ['北', '东北', '东', '东南', '南', '西南', '西', '西北'][(i / 6 + 8) % 8],
        x,
        25,
        13,
        paper,
      );
    else u.line([x, 27, x, i % 3 === 0 ? 20 : 24], quiet, 0.84);
  }
  u.diamond(mid, 40, 4, u.gold);
}
function objective(u, title, desc, small = '') {
  const w = small ? 278 : 255,
    h = small ? 82 : 60;
  u.fade(
    -12,
    60,
    w + 63,
    h,
    [dark, 'rgba(3,17,22,.86)', 'rgba(3,17,22,.65)', 'rgba(3,17,22,0)'],
    true,
  );
  u.line([20, 67, 20, 60 + h - 7], u.gold, 2.4);
  u.text(title, 32, 79, 17, paper, 'left', w, 'bs');
  u.text(desc, 32, 103, 14.5, u.gold, 'left', w - 7);
  if (small) u.text(small, 32, 126, 14, quiet, 'left', w);
}
// Reserve the text, compass and right-hand controls. A short leader
// follows the subject when the label needs to move away from its face.
function pointer(u, text, point, color, alert, player) {
  const left = player ? 308 : 302;
  const low = player ? 153 : 146;
  const px = point.x,
    py = point.y;
  const atTop = alert && Math.abs(px - u.x) < 141 ? 117 : 82;
  let x = clamp(px, 67, u.w - 125);
  let y = clamp(py - 29, atTop, u.h - 161);
  if (x < left + 34 && y < low) {
    if (py > low + 26) y = low;
    else if (px > left - 73) x = left + 38;
    else {
      x = clamp(px + 101, 80, left - 48);
      y = low + 13;
    }
  }
  // Keep the pointer itself clear of the controls even when the target
  // has turned up close and the top of their head has left the screen.
  const end = clamp(py - 6, 56, u.h - 137);
  const tip = clamp(px, 19, u.w - 78);
  const hidden = tip < left - 31 && end < low - 10;
  if (hidden) {
    tag(u, text, x, y, color, 99);
    u.line([x - 6, y - 17, x, y - 22, x + 6, y - 17], color, 2);
    return;
  }
  if (Math.abs(x - tip) > 2 || Math.abs(y + 14 - end) > 5) {
    const a = clamp(tip, x - 33, x + 33);
    const b = y + Math.sign(end - y) * 14;
    u.line([a, b, tip, end - 4], dark, 3.8);
    u.line([a, b, tip, end - 4], color, 1.2);
  }
  u.line([tip - 5, end - 4, tip, end + 1, tip + 5, end - 4], dark, 4.2);
  u.line([tip - 5, end - 4, tip, end + 1, tip + 5, end - 4], color, 2);
  tag(u, text, x, y, color, 89);
}
function arrow(a, u, p, txt, col = u.gold, alert = false, player = false) {
  const d = wrap(heading(a.camera, p) - a.camera.yaw);
  const screen = pin(a, p, player ? 1.922 : 1.55);
  if (
    screen.d > 1 &&
    screen.x > 36 &&
    screen.x < u.w - 75 &&
    screen.y > 53 &&
    screen.y < u.h - 74
  ) {
    pointer(u, txt, screen, col, alert, player);
    return;
  }
  const x = d > 0 ? u.w - 136 : 76;
  tag(u, (d < 0 ? '‹  ' : '') + txt + (d >= 0 ? '  ›' : ''), x, Math.max(191, u.y), col, 121);
}
function action(a, u, name, fn, active = true) {
  u.button('action', name, u.w - 200, u.h - 82, 170, 53, fn, active ? 'gold' : '');
}
function messageArea(a, u, width) {
  const joy = a.controls.joy || (a.clock < a.controls.tap?.until ? a.controls.tap : null);
  const overlaps = (x, y, w) =>
    joy && Math.abs(joy.cx - x) < w * 0.5 + 58 && Math.abs(joy.cy - y) < 86;
  if (a.session.echo) {
    // Preserve the listening gauge and the replay button below it.
    const w = 236;
    return overlaps(140, 194, w) ? { x: u.x + 56, y: 92, w } : { x: 140, y: 194, w };
  }
  const x = u.x + 18,
    w = Math.min(u.w - 476, width),
    y = u.h - 54;
  return { x, w, y: overlaps(x, y, w) ? joy.cy - 91 : y };
}
function obstruction(a, u) {
  const hint = a.session.barrier;
  const { x, y, w } = messageArea(a, u, 342);
  const h = hint.sub ? 52 : 40;
  u.panel(x - w * 0.5, y - h * 0.5, w, h, 'rgba(5,24,29,.95)', u.gold, 8);
  if (hint.sub) {
    const ox = x - w * 0.5 + 29;
    u.circle(ox, y, 17, line, 1);
    u.c.save();
    u.c.translate(ox, y);
    u.c.rotate(hint.angle);
    u.line([0, -12, 8, 9, 0, 5, -8, 9], u.gold, 1, true);
    u.c.restore();
    u.text(hint.text, x + 15, y - 10, 15, paper, 'center', w - 62, 'b');
    u.text(hint.sub, x + 15, y + 10, 14, u.gold, 'center', w - 62);
  } else {
    u.diamond(x - w * 0.5 + 17, y, 5, u.gold);
    u.text(hint.text, x + 7, y, 14, paper, 'center', w - 43, 'b');
  }
}
function note(a, u) {
  const n = a.session.note;
  if (!n || a.clock >= n.until) return;
  const { x, y, w } = messageArea(a, u, 444);
  u.panel(x - w / 2, y - 27, w, n.sub ? 54 : 38, 'rgba(7,20,21,.85)', 'rgba(236,193,130,.43)');
  u.text(n.main, x, n.sub ? y - 10 : y - 7, 14, n.color || paper, 'center', w - 14);
  if (n.sub) u.text(n.sub, x, y + 11, 13.5, quiet, 'center', w - 12);
}
function positionHint(a, u) {
  const s = a.session;
  if (!s.path || s.metres < 4.2) return;
  const next = s.mode === 'free' ? walkingAim(s.path) : along(s.path, Math.min(s.metres, 11));
  arrow(a, u, next, Math.ceil(s.metres) + ' 米');
}
function investigation(a, u, g) {
  const s = a.session;
  if (g.phase === 1) {
    playback(a, u, g);
    if (a.clock - (s.errorAt ?? -3) < 1.4) tag(u, '看错了，再看一遍', u.x, u.h - 138, rust, 173);
    return;
  }
  const p = s.layer.focus,
    near = inspectable(g, p);
  objective(
    u,
    g.phase ? '找回失物' : '查看地上的物证箱',
    g.phase ? g.def.direction : '走近后打开箱子，翻看里面的物证',
  );
  positionHint(a, u);
  const q = pin(a, p, 0.86);
  if (q.d > 0.28 && q.d < 7 && q.x > 15 && q.x < u.w - 15 && q.y > 63 && q.y < u.h + 12) {
    u.diamond(q.x, q.y, 7, u.gold, false);
    u.hot(
      'case-item',
      '检查物证箱',
      clamp(q.x - 34, 0, u.w - 68),
      clamp(q.y - 6, 0, u.h - 73),
      68,
      73,
      () => a.command('inspect'),
    );
  }
  action(
    a,
    u,
    near ? (g.phase ? '拨动密码锁' : '检查物证') : '靠近物证箱',
    () => a.command('inspect'),
    near,
  );
}
function playback(a, u, g) {
  const f = replayFrame(g),
    color = tokenColor(g),
    e = reconstruction(g);
  const w = Math.min(u.w - 228, 554),
    x = u.x - w / 2;
  const y = u.h - 99,
    ready = g.tick - g.began >= 1.45 * HZ && e.ready;
  u.fade(-120, 48, u.w + 240, 56, ['rgba(0,8,17,.62)', 'rgba(0,9,12,0)']);
  const watch = g.def.method === 'watch';
  u.text(
    e.title,
    u.x,
    56,
    16,
    watch || g.def.method === 'flags' ? u.gold : hues[color],
    'center',
    340,
    'b',
  );
  if (watch) tag(u, '怀表　' + g.def.face.slice(-4), u.x - 197, 56, paper, 141);
  u.panel(u.x - 248, 72, 496, 31, dark, null);
  u.text(g.def.reasoning, u.x, 87, 15, paper, 'center', 470);
  for (let i = 0; i < 2; i++) {
    const p = a.session.layer.people[i],
      q = pin(a, p, 2.11);
    const flags = g.def.method === 'flags';
    const label = q.x + (flags ? (i ? 107 : -107) : 0);
    const cx = i ? clamp(label, u.x + 69, u.w - 124) : clamp(label, 65, u.x - 69),
      cy = clamp(q.y - (flags ? 5 : 0), 126, y - 33);
    const shade = e.labels ? (e.labels[i] === '经过展柜' ? u.gold : paper) : hues[p.bag];
    tag(
      u,
      e.labels?.[i] || (p.passing ? '交接中' : (i ? '右  ' : '左  ') + colors[p.bag] + '包'),
      cx,
      cy,
      shade,
      103,
    );
    if (flags) {
      const s = i ? 1 : -1;
      u.line([cx - 38 * s, cy + 14, q.x + 13 * s, q.y + 29], dark, 3.8);
      u.line([cx - 38 * s, cy + 14, q.x + 13 * s, q.y + 29], shade, 1.45);
    } else u.line([cx, cy + 15, q.x, q.y + 26], shade, 1.65);
    const left = (flags ? Math.min(cx, q.x) : cx) - 39;
    u.hot(
      'actor-' + i,
      (i ? '右' : '左') + '侧身影',
      left,
      cy - 15,
      flags ? Math.abs(q.x - cx) + 78 : 78,
      114,
      () => a.command('pick', i),
    );
  }
  u.fade(-120, y - 25, u.w + 240, 185, ['rgba(4,15,21,0)', 'rgba(4,15,21,.84)', '#061015']);
  u.line([x, y, x + w, y], quiet, 2.4);
  u.line([x, y, x + f * w, y], u.gold, 3.1);
  for (let i = 0; i <= 24; i++)
    u.line([x + (i * w) / 24, y - 5, x + (i * w) / 24, y + 5], line, 0.8);
  u.circle(x + f * w, y, 8, u.gold);
  u.text((f * 5.4).toFixed(1) + ' 秒', x + w + 41, y, 14, paper);
  u.hot('timeline', '拖动回放进度', x - 5, y - 20, w + 10, 40, () => {});
  const first = g.answer === 0 && a.session.assist,
    second = g.answer === 1 && a.session.assist;
  u.button(
    'left-shadow',
    '追左边' + (first ? ' ✓' : ''),
    u.x - 242,
    u.h - 72,
    151,
    46,
    () => a.command('pick', 0),
    ready ? 'gold' : 'off',
  );
  u.button('replay', '再看一遍', u.x - 80, u.h - 72, 160, 46, () => a.command('replay'));
  u.button(
    'right-shadow',
    '追右边' + (second ? ' ✓' : ''),
    u.x + 91,
    u.h - 72,
    151,
    46,
    () => a.command('pick', 1),
    ready ? 'gold' : 'off',
  );
}
function objectFace(a, u, g) {
  const { method, minute, face, back } = g.def;
  const c = u.c;
  const metal = c.createLinearGradient(-91, -105, 102, 119);
  ['#80532e', '#ecd099', '#997044', '#fee1a0', '#835428'].forEach((v, i) =>
    metal.addColorStop(i / 4, v),
  );
  const ink = '#402811';
  if (method === 'seal') {
    u.panel(-103, -102, 206, 204, '#792321', '#ea885c', 18);
    u.panel(-93, -92, 186, 184, '#c6482f', '#ffdaa3', 6);
    u.panel(-86, -85, 172, 170, '#81261c', '#e1754b', 4);
    u.text(g.flipped ? '背款' : '印面', 0, -46, 17, paper);
    u.text(
      g.flipped ? back : face.slice(-3),
      0,
      0,
      g.flipped ? 22 : 43,
      '#ffe0b2',
      'center',
      150,
      'bs',
    );
    u.circle(0, 46, 14, hues[tokenColor(g)]);
    u.circle(0, 46, 16, paper, 1.5);
    return;
  }
  if (method === 'watch') {
    u.circle(0, -111, 16, metal, 6);
    u.panel(-11, -107, 22, 16, metal, ink);
  }
  const r = method === 'watch' ? 101 : 114;
  u.circle(0, 0, r, metal);
  u.circle(0, 0, r - 6, ink, 2);
  const dial = method === 'watch' && !g.flipped;
  if (dial) u.circle(0, 0, r - 9, '#ffefca');
  for (let j = 0; j < 60; j++) {
    c.rotate(Math.PI / 30);
    u.line([0, 13 - r, 0, (j % 5 ? 18 : 24) - r], ink, j % 5 ? 1.2 : 2);
  }
  if (dial) {
    for (let j = 0; j < 12; j++) {
      const a = (j * Math.PI) / 6;
      u.text(j || 12, Math.sin(a) * 66, -Math.cos(a) * 66, 15, ink, 'center', 24, 'bs');
    }
    for (const [t, l, w] of [
      [(8 + (minute + 5) / 60) / 12, 41, 5],
      [(minute + 5) / 60, 63, 3],
    ]) {
      u.line([0, 0, Math.sin(2 * Math.PI * t) * l, -Math.cos(2 * Math.PI * t) * l], ink, w);
    }
    u.circle(0, 0, 5, '#ae432f');
    u.text(face.slice(-4), 0, 34, 17, ink, 'center', 111, 'b');
  } else if (method === 'flags') {
    u.circle(0, 0, 83, ink, 1);
    for (let j = 0; j < 8; j++) {
      c.rotate(Math.PI / 4);
      u.line([0, -76, -8, -35, 8, -35], j % 2 ? ink : '#862118', 1, true);
    }
    u.panel(-86, -23, 172, 46, '#f2dba8', ink, 4);
    u.text(g.flipped ? back : face, 0, 0, 18, ink, 'center', 162, 'bs');
  } else {
    u.ornament(0, -46, 106, ink);
    u.text(g.flipped ? '背面' : '正面', 0, -22, 15, ink);
    u.text(g.flipped ? back : face, 0, 6, 18, ink, 'center', 173, 'bs');
    if (method === 'swap') {
      u.circle(0, 45, 12, hues[tokenColor(g)]);
      u.circle(0, 45, 14, ink, 2);
    }
  }
}
function evidence(a, u, g) {
  const { x, y } = u,
    lock = g.phase === 2,
    c = u.c;
  u.fill('rgba(2,11,16,.84)');
  u.panel(x - 326, y - 165, 652, 330, '#0a1c20', u.gold, 14);
  u.panel(x - 320, y - 159, 640, 318, null, line, 11);
  u.tool('close-case', '返回街面', 'close', x + 290, y - 131, () => a.command('close'), 46);
  if (!lock) {
    const cx = x - 139;
    c.save();
    c.translate(cx, y - 4);
    const spin = clamp((a.clock - (a.session.spinAt ?? -1)) / 0.32, 0, 1);
    if (!a.settings.steady) c.scale(Math.max(0.08, Math.abs(Math.cos(spin * Math.PI))), 1);
    objectFace(a, u, g);
    c.restore();
    u.hot('turn-token', '翻看物证', cx - 120, y - 124, 240, 248, () => a.command('flip'));
    u.spaced(g.def.item, x + 137, y - 103, 23, 3, u.gold, 'bs');
    const colored = ['swap', 'seal'].includes(g.def.method);
    u.text(
      colored
        ? '印记 · ' + colors[tokenColor(g)]
        : g.def.method === 'watch'
          ? '时间有偏差'
          : '记下旗语次序',
      x + 137,
      y - 61,
      18,
      colored ? hues[tokenColor(g)] : mint,
    );
    u.text(
      g.seen === 3 ? '两面都看过了，回放检验你的推断' : '点物证或左右滑动，把它翻过来',
      x + 137,
      y - 21,
      14,
      paper,
      'center',
      264,
    );
    u.button('flip', '翻到' + (g.flipped ? '正面' : '背面'), x + 42, y + 9, 193, 44, () =>
      a.command('flip'),
    );
    u.button(
      'replay',
      '回放现场',
      x + 42,
      y + 68,
      193,
      50,
      () => a.command('replay'),
      g.seen === 3 ? 'gold' : 'off',
    );
  } else {
    u.spaced('寄存箱', x - 133, y - 112, 23, 3, u.gold, 'bs');
    for (let i = 0; i < 3; i++) {
      const cx = x - 212 + i * 80;
      u.panel(cx - 33, y - 39, 66, 78, '#e4c489', '#ffdba2', 5);
      u.line([cx - 32, y, cx + 32, y], 'rgba(75,43,18,.33)');
      u.text(g.digits[i], cx, y, 44, '#3f2514', 'center', 60, 'bs');
      for (const dir of [0, 1]) {
        const v = i + dir * 3;
        u.button('wheel-' + v, dir ? '−' : '+', cx - 32, y + (dir ? 44 : -86), 64, 42, () =>
          a.command('wheel', v),
        );
      }
    }
    u.line([x + 8, y - 106, x + 8, y + 88], line);
    u.text('物证笔记', x + 149, y - 100, 19, u.gold);
    u.text(g.def.face, x + 149, y - 54, 16, paper);
    u.text(g.def.back, x + 149, y - 26, 16, paper);
    u.wrap(g.def.hint, x + 149, y + 10, 219, 15, mint, 'center', 2);
    if (a.session.assist && a.clock - (a.session.errorAt ?? -2) >= 1.5)
      u.text('密码  ' + g.def.code, x + 149, y + 60, 18, u.gold);
    u.button('unlock', '转动锁扣', x + 43, y + 84, 215, 48, () => a.command('unlock'), 'gold');
    u.text('还可判断 ' + (3 - g.misses) + ' 次', x - 131, y + 122, 14, g.misses ? rust : quiet);
  }
  if (a.clock - (a.session.errorAt ?? -2) < 1.5) u.text('锁扣没有打开', x + 149, y + 62, 15, rust);
}
function tail(a, u, g) {
  const s = a.session,
    { range, p, remaining, alert, far, close } = chaseInfo(g);
  if (!g.phase) {
    objective(
      u,
      '在人群里找出目标',
      outfits[g.coats[g.answer]] + ' · ' + colors[g.bags[g.answer]] + '色背包',
      '核对两个特征，再点对应的人',
    );
    let min = Infinity;
    s.layer.people.forEach((actor, i) => {
      const q = pin(a, actor, 2.02);
      if (q.d < 0.5 || q.x < 0 || q.x > u.w) return;
      const x = clamp(q.x, 48, u.w - 76);
      const y = clamp(q.y - 6, x < 301 ? 158 : 89, u.h - 150);
      if (Math.abs(q.x - u.x) < min) {
        s.candidate = i;
        min = Math.abs(q.x - u.x);
      }
      tag(u, '0' + (i + 1), x, y, s.assist && g.answer === i ? mint : paper, 43);
      u.hot('suspect-' + i, '跟随第 ' + (i + 1) + ' 人', x - 23, y - 17, 46, 104, () =>
        a.command('pick', i),
      );
    });
    for (let i = 0; i < 3; i++) {
      const x = u.x + (i - 1) * 144;
      u.button(
        'pick-' + i,
        '跟踪 0' + (i + 1),
        x - 67,
        u.h - 87,
        134,
        48,
        () => a.command('pick', i),
        s.assist && g.answer === i ? 'gold' : '',
      );
    }
    return;
  }
  const danger = Math.max(g.exposure, g.lost / 4);
  const running = g.phase === 2;
  const help = running
    ? '冲刺靠近，按下截停'
    : far
      ? '快跟上，别超过 24 米'
      : g.hiding
        ? '隐蔽中 · 暂停脚步'
        : g.glance
          ? '他在回头！按住隐蔽'
          : g.warning
            ? '即将回头，准备隐蔽'
            : close
              ? '太近了，停一下'
              : '保持 4 至 24 米的距离';
  objective(
    u,
    running ? '拦住目标' : '跟住' + colors[g.bags[g.answer]] + '色背包',
    help,
    '路线还剩 ' + Math.ceil(remaining) + ' 米',
  );
  if (danger > 0.01 || alert) {
    u.fade(-80, -30, u.w + 160, 116, [
      'rgba(211,46,25,' + (0.135 + danger * 0.52) + ')',
      'rgba(124,0,0,0)',
    ]);
    tag(u, far ? '即将跟丢' : g.hiding ? '已隐蔽' : '警觉', u.x, 66, g.hiding ? mint : rust);
    u.fill('#322e31', u.x - 88, 88, 176, 6);
    u.fill(rust, u.x - 88, 88, 176 * danger, 6);
  }
  if (g.hiding) u.fade(-100, u.h - 104, u.w + 200, 134, ['rgba(4,35,49,0)', 'rgba(2,26,41,.87)']);
  arrow(
    a,
    u,
    p,
    range.toFixed(1) + ' 米',
    running ? mint : alert ? rust : u.gold,
    danger > 0.01 || alert,
    true,
  );
  if (running) action(a, u, '截停', () => a.command('catch'), range < 3.7);
  else
    u.button(
      'hide',
      a.host.touch ? '按住隐蔽' : '按住隐蔽  Q',
      u.w - 203,
      u.h - 84,
      172,
      55,
      () => {},
      alert ? 'gold' : '',
    );
}
function odd(a, u, g) {
  const s = a.session;
  const props = s.layer.props;
  objective(
    u,
    '异常搜寻   ' + g.count + ' / ' + g.def.need,
    '沿路检查伞、路锥、座钟和皮箱',
    '留意悬浮、跳动和逆时针的指针',
  );
  let n = 0;
  const points = g.items
    .flatMap((p, i) => (p.found ? [] : [{ p: props[n++], i, d: distance(g.cam, p) }]))
    .sort((a, b) => b.d - a.d);
  let min = Infinity;
  for (const { p, i, d } of points) {
    const q = pin(
      a,
      p,
      (p.altitude || 0) + (p.kind === 'umbrella' ? 1.62 : p.kind === 'clock' ? 1.74 : 0.44),
    );
    if (q.d < 0.14 || q.x < 10 || q.x > u.w - 10 || q.y < 0 || q.y > u.h) continue;
    const size = clamp(326 / d, 44, 94);
    const score = Math.abs(q.x - u.x) + d * 7;
    if (score < min && d < 9) {
      s.candidate = i;
      min = score;
    }
    if (d > 10) continue;
    const y = clamp(q.y - size * 0.55, 80, u.h - size - 22);
    if (s.assist && p.turned) tag(u, '异常', q.x, y - 19, mint, 64);
    u.hot(
      'item-' + i,
      '检查' + itemNames[p.kind] + ' ' + (i + 1),
      clamp(q.x - size * 0.5, 0, u.w - size),
      y - 17,
      size,
      size + 33,
      () => a.command('pick', i),
    );
  }
  const candidate = g.items[s.candidate];
  if (!candidate) {
    const near = points.filter(({ p }) => p.turned).at(-1);
    if (near && Math.abs(wrap(heading(g.cam, near.p) - g.cam.yaw)) > 1.64)
      arrow(a, u, near.p, '回头看看');
  }
  if (s.assist) positionHint(a, u);
  action(
    a,
    u,
    candidate ? '标记' + itemNames[candidate.kind] : '走近后标记',
    () => a.act(),
    !!candidate,
  );
}
function memory(a, u, g) {
  const s = a.session,
    wait = memoryTime(g),
    r = s.rival;
  const loading = s.online && a.rooms.elapsed < 0;
  const syncing = s.online && !g.revealed && !wait;
  const blocked =
    wait > 0 ||
    loading ||
    syncing ||
    (s.online && (a.rooms.lag || a.rooms.choice)) ||
    g.state !== 'playing';
  const t = loading
    ? '准备开始'
    : g.state !== 'playing'
      ? '等待对手'
      : s.online && a.rooms.lag
        ? '正在重连'
        : syncing
          ? '留意变化…'
          : wait > 0
            ? '记住四件物品   ' + wait.toFixed(1)
            : '哪一件变了？';
  tag(u, t, u.x, 72, wait ? paper : u.gold, 209);
  objective(
    u,
    '第 ' + Math.min(6, g.round + 1) + ' / 6 轮',
    '答对 ' + g.count + ' 轮  ·  ' + g.score + ' 分',
    r ? '对手   ' + r.count + ' 轮' : '',
  );
  const xs = s.layer.props.map((p) => pin(a, p).x);
  for (const [i, p] of s.layer.props.entries()) {
    const x = clamp(xs[i], 58, u.w - 58);
    const y = u.h - 86;
    const color = wait ? quiet : u.gold;
    u.line([x, y - 17, x, y - 5], color);
    u.button(
      'pick-' + i,
      '0' + (i + 1),
      x - 41,
      y,
      82,
      45,
      () => a.command('pick', i),
      blocked ? 'off' : 'gold',
    );
    u.items[u.items.length - 1].label = '第 ' + (i + 1) + ' 件 · ' + itemNames[p.kind];
    if (!blocked)
      u.hot('memory-' + i, '选择物品 ' + (i + 1), x - 38, 111, 76, Math.max(48, y - 121), () =>
        a.command('pick', i),
      );
  }
  if (a.clock - (s.errorAt ?? -2) < 0.86) tag(u, '判断失误', u.x, u.h - 118, rust);
}
function listening(a, u, s) {
  const e = s.echo,
    call = e.rounds[e.index],
    cue = listen(a.camera, call),
    done = e.solved;
  const y = u.y,
    x = u.x,
    mark = done || cue.aligned ? mint : u.gold;
  const meter = 1 - clamp(Math.abs(cue.angle) / Math.PI, 0, 1);
  const radius = 29 + (a.settings.steady ? 0 : Math.sin(a.time * 3) * 2.5);
  u.circle(x, y, 32, 'rgba(6,24,29,.67)');
  u.circle(x, y, radius, mark, 1.4);
  u.icon('sound', x, y, 24, mark);
  if (!done)
    for (const i of [-1, 1]) {
      const hot = (cue.angle > 0 ? 1 : -1) === i;
      for (let j = 1; j <= 6; j++) {
        const h = 7 + 15 * (1 - j / 6);
        u.line(
          [x + i * (35 + j * 6), y - h / 2, x + i * (35 + j * 6), y + h / 2],
          hot || cue.aligned ? mark : 'rgba(224,245,245,.38)',
          3,
        );
      }
    }
  objective(
    u,
    '听声辨位  ' + (e.index + 1) + ' / ' + e.rounds.length,
    done ? places[call.id][0] + '  ·  找到了' : call.name + '  ·  ' + cue.caption,
    done ? '转动视角，继续听下一处' : call.clue,
  );
  tag(
    u,
    done ? '方向正确' : cue.aligned ? '确认这个方向' : '左右转身，听音找方向',
    x,
    y + 62,
    mark,
    204,
  );
  u.line([x - 79, y + 83, x + 79, y + 83], dark, 4);
  u.line([x - 79, y + 83, x - 79 + 158 * (done ? 1 : meter), y + 83], mark, 3);
  action(
    a,
    u,
    done ? (e.index === e.rounds.length - 1 ? '完成辨位' : '找下一个') : '确认方向',
    () => a.pointAtSound(),
  );
  u.button('stop-listening', '停止辨位', u.w - 183, u.h - 140, 147, 44, () => {
    s.echo = null;
    a.focusNow();
  });
  if (!done)
    u.button(
      'listen-again',
      '再听一次',
      x - 74,
      u.h - 73,
      148,
      45,
      () => a.soundCue(),
      '',
      'sound',
    );
}
export function play(a, u) {
  const s = a.session,
    g = s.run,
    d = g.def.mode,
    w = u.w,
    h = u.h;
  s.candidate = undefined;
  if (g.paper) return evidence(a, u, g);
  u.fade(-180, -70, w + 360, 174, ['#061323', 'rgba(2,10,18,.76)', 'rgba(2,10,18,0)']);
  const free = d === 'free',
    duel = d === 'duel';
  u.text(area(g.cam), 25, 31, 18, paper, 'left', 168, 'bs');
  if (!duel) compass(a, u);
  const right = w - 37 - a.size.capsule;
  if (!free) {
    u.text(
      timeOf(Math.max(0, g.def.seconds - g.tick / HZ)),
      right - 34,
      31,
      20,
      paper,
      'right',
      79,
      'b',
    );
    if (!duel)
      for (let i = 0; i < 3; i++)
        u.diamond(right - 122 + i * 12, 31, 4, i < 3 - g.misses ? u.gold : '#7f6460');
  }
  if (!s.fixed)
    u.fade(-148, h - 135, w + 296, 153, [
      'rgba(2,12,21,0)',
      'rgba(2,12,21,.16)',
      'rgba(2,12,21,.57)',
    ]);
  if (s.calibrating) {
    tag(u, '正在同步现场…', u.x, u.y, paper, 206);
  } else if (free && s.echo) {
    listening(a, u, s);
  } else if (free) {
    if (!s.target && !s.show)
      u.button('listen', '听声辨位', 18, 60, 148, 43, () => a.startListening(), '', 'sound');
    if (s.target) {
      objective(u, places[s.target][0], '步行约 ' + Math.ceil(s.metres) + ' 米');
      positionHint(a, u);
      u.button('stop-guidance', '停止导航', 19, 126, 120, 42, () => a.navigate(null));
    }
    if (s.near) action(a, u, '阅读街区手记', () => a.act());
    u.button('modes', '选择玩法', w - 194, h - 140, 158, 45, () => a.choose(), '', 'flag');
  } else if (d === 'detect') investigation(a, u, g);
  else if (d === 'tail') tail(a, u, g);
  else if (d === 'odd') odd(a, u, g);
  else memory(a, u, g);
  if (!duel && !s.calibrating) {
    if (!s.fixed) {
      stick(a, u);
      u.button(
        'sprint',
        s.sprint ? '奔跑中' : '冲刺',
        148,
        h - 75,
        92,
        46,
        () => {
          s.sprint = !s.sprint;
        },
        s.sprint ? 'gold' : '',
      );
    }
    u.tool('map', '街区图', 'map', w - 38, 92, () => a.open('map'));
    if (!free) u.tool('hint', '额外提示', 'book', w - 38, 144, () => a.assist());
    if (a.host.touch && !s.fixed) {
      const y = free ? 144 : 196;
      u.button(
        'pan',
        '环顾',
        w - 103,
        y - 22,
        88,
        44,
        () => a.toast('按住「环顾」拖动转身，双指捏合缩放'),
        '',
        'target',
      );
    }
    if (!a.host.touch && !s.fixed)
      u.tool(
        'look',
        a.host.locked?.() ? 'Esc 释放鼠标' : '鼠标环顾',
        'target',
        w - 38,
        free ? 144 : 196,
        () => a.host.lock(),
      );
    if (s.barrier && !s.fixed) obstruction(a, u);
    else if (!s.echo && (!s.fixed || free)) note(a, u);
  }
  u.tool('pause', '暂停', 'pause', right, 31, () => a.pause());
}
