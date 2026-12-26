import { guidePath, getPersonLandingX, boltTarget, RULES } from './core.mjs';
import { rowOf } from './effects.mjs';
import { brown, ink, clamp, skins } from './paint.mjs';

const scenes = ['mint', 'rose', 'harbour', 'sand', 'lagoon', 'festival', 'frost', 'harvest'];
const crafts = ['jet', 'sparrow', 'glider'];
const { sin, cos, PI } = Math;
export function landscape(u, id, x = 0, y = 0, w = 390, h = u.h, home = false) {
  const i = scenes.indexOf(id);
  const draw = w >= 390 && h === u.h ? 'backdrop' : 'image';
  if (i < 0) u[draw](home ? 'port' : 'sky', x, y, w, h);
  else
    u[draw](i < 4 ? 'vistas' : 'vistas2', x, y, w, h, [
      Math.floor((i % 4) * 443.5) + 2,
      1,
      439,
      885,
    ]);
}
export function ship(u, id, x, y, w, wing = false, h = wing ? w * 0.22 : w * 0.8) {
  const i = crafts.indexOf(id);
  if (i === -1) u.part(wing ? 'wing' : 'plane', x, y, w, h);
  else
    u.image(
      'fleet',
      x - w / 2,
      y - h / 2,
      w,
      h,
      wing ? [i * 256 + 6, 355, 245, 64] : [i * 256 + 5, 42, 244, 193],
    );
}
export function sparkle(u, x, y, r, col = '#fffde0') {
  const c = u.c;
  c.beginPath();
  c.moveTo(x, y - r * 1.25);
  for (const [dx, dy] of [
    [r, 0],
    [0, r * 1.25],
    [-r, 0],
    [0, -r * 1.25],
  ])
    c.quadraticCurveTo(x, y, x + dx, y + dy);
  u.paint(col);
}
export function ambient(u, id) {
  const t = u.t;
  const n = id === 'festival' ? 14 : 9;
  for (let i = 0; i < n; i++) {
    const x = (i * 127 + 16 + 6 * sin(t * 0.8 + i)) % 390;
    const y = (i * 59 + u.h * 3 - ((t * 12) % u.h)) % u.h;
    const size = 4 + (i % 4) * 1.2;
    u.alpha(0.45 + 0.34 * cos(i + t * 1.8), () => {
      if (id === 'festival') {
        u.rect(x, y, size, size * 1.3, 2, u.grad(y, size, '#ff6235', '#ffee76'));
        u.line(
          [
            [x, y + size * 1.3],
            [x + size, y + size * 1.3],
          ],
          brown,
          1.3,
        );
      } else if (id === 'rose' || id === 'harvest') {
        u.transform(x, u.h - y, t + i, 1, 0.5, () =>
          u.dot(0, 0, size * 0.8, id === 'rose' ? '#fff1f5' : '#ffde6b'),
        );
      } else sparkle(u, x, y, size);
    });
  }
}
export function airman(u, x, y, row, t, scale = 1, opening = 1) {
  const swing = 0.14 * sin(t * 3 + row),
    k = 1 - 0.08 * cos(t * 4 + row);
  u.transform(x, y, swing, scale, scale, () => {
    if (opening > 0) {
      const canvasY = -42 * opening;
      for (const side of [-1, 1]) {
        for (const spread of [8, 26]) {
          const line = [
            [side * spread * opening, canvasY + 12 * opening],
            [side * 8, -8],
          ];
          u.line(line, '#fffcefd6', 2.4);
          u.line(line, '#693717', 1.1);
        }
      }
      u.part('chute', 0, canvasY, 61 * opening, 32 * opening * (1 + 0.08 * sin(t * 4)));
    }
    u.transform(0, 0, -swing * 0.55, 1, k, () => u.crew(row, opening < 0.25 ? 0 : 2, 0, -2, 38));
  });
}
function chain(u, x, top, bottom) {
  if (bottom <= top) return;
  u.line(
    [
      [x, top],
      [x, bottom],
    ],
    '#39526577',
    2,
  );
  for (let j = top + 3; j < bottom - 1; j += 10) {
    u.rect(x - 2, j - 3, 4, 7, 2, null, '#53341fa8', 1.8);
    u.line(
      [
        [x - 1, j - 3],
        [x - 1, j],
      ],
      '#ffd482',
      1.2,
    );
  }
}
function cage(u, s, cage, target, fx) {
  const { x, y, w, h, hp, maxHp, id } = cage;
  const mid = x + w / 2,
    cy = y + h / 2,
    row = rowOf(s, id);
  const n = mid * 2.3 + y,
    clock = u.app.settings.reduce ? 0 : fx.clock;
  const beat = sin(clock * 2.7 + n);
  const wave = (clock + n) % 3.9;
  const shook = u.app.settings.reduce ? 0 : (fx.flash[id] || 0) * sin(clock * 69);
  if (target === cage) {
    u.rect(x - 5, y - 5, w + 10, h + 10, 19, null, '#fffef3', 3.5);
    u.rect(x - 5, y - 5, w + 10, h + 10, 19, null, '#f6870a', 1.8);
    u.icon(13, x + w, y + 4, 21);
  }
  u.transform(mid, cy, shook * 0.42, 1 + shook * 0.42, 1 - shook * 0.5, () => {
    // The hoop and hook extend above the actual lock. The brass base aligns with its hitbox.
    u.dot(0, 2, w * 0.46, '#20567477');
    u.crew(row, wave < 1.15 ? 1 : 0, 0, 2 + beat * 1.4, 48 + beat * 1.5);
    u.part('cage', 0, -8, w + 8, h + 24);
    if (maxHp > 1) {
      u.panel(-13, h / 2 - 7, 26, 14, 6, hp > 1 ? 'metal' : 'orange', 1);
      for (let i = 0; i < maxHp; i++)
        u.dot((i - (maxHp - 1) / 2) * 9, h / 2, 3.1, i < hp ? '#fff4b3' : '#765330', '#4a3732');
    }
    if (row > 1) u.icon(row === 2 ? 6 : 12, -w / 2 + 3, 15, 17);
    if (wave > 3.3 && !u.app.settings.reduce) {
      const pulse = sin(((wave - 3.3) / 0.6) * Math.PI);
      u.line(
        [
          [23, -18],
          [28 + 3 * pulse, -25],
        ],
        '#fff9ba',
        3,
      );
      u.line(
        [
          [26, -12],
          [34, -15],
        ],
        '#fff9ba',
        2.8,
      );
    }
  });
}
function layoutBlocks(u, s, fx) {
  for (const o of s.cages)
    if (o.hp) {
      const mid = o.x + o.w / 2;
      let top = 67;
      for (const b of s.cages)
        if (b.y < o.y && b.hp && Math.abs(b.x + b.w / 2 - mid) < b.w / 2)
          top = Math.max(top, b.y + b.h / 2 + b.h / 2);
      chain(u, mid, top, o.y - 10);
    }
  let i = 0;
  for (const b of s.bricks)
    if (b.hp) {
      const { x, y, w, h } = b;
      u.part(
        (b.maxHp > 1 ? b.hp > 1 : i++ % 3 !== 1) ? 'teal' : 'brick',
        x + w / 2,
        y + h / 2,
        w + 2,
        h + 3,
      );
      if (b.hp > 1) u.text(b.hp, x + w / 2, y + h / 2, 13, '#fff6cc', 'center', 30, ink, 2.4);
      if (fx.flash[b.id]) u.rect(x, y, w, h, 5, '#fffad16b');
    }
  for (const b of s.barriers)
    if (!b.open) {
      const { x, y, w, h } = b;
      u.panel(x, y, w, h, 5, b.group ? 'lilac' : 'metal', 1.5);
      u.dot(x + 5, y + 5, 1.8, '#2b4e68');
      u.dot(x + w - 5, y + h - 5, 1.8, '#2b4e68');
      if (b.group) u.icon('lock', x + w / 2, y + h / 2, 18, '#4d2774');
    }
  for (const b of s.devices)
    if (b.charges > 0) {
      const { x, y, w, h, kind } = b;
      const cx = x + w / 2,
        cy = y + h / 2;
      u.panel(x, y, w, h, 8, { switch: 'lilac', pulse: 'rose', splitter: 'blue' }[kind], 2);
      if (kind === 'switch') {
        u.dot(cx - 4, cy, 4, null, 'white', 2);
        u.line(
          [
            [cx, cy],
            [cx + 7, cy],
            [cx + 7, cy + 3],
          ],
          'white',
          2.5,
        );
      } else if (kind === 'splitter') {
        for (const dx of [-7, 0, 7]) u.dot(cx + dx, cy + (dx ? 3 : -3), 4, '#fffdda', ink, 1.2);
      } else {
        u.dot(cx, cy, 6 + sin(u.t * 5), null, 'white', 2);
        sparkle(u, cx, cy, 5);
      }
    }
  const target = s.energy >= 100 && s.phase === 'playing' ? boltTarget(s) : null;
  for (const o of s.cages) if (o.hp) cage(u, s, o, target, fx);
}
function people(u, s, clock) {
  let next = Infinity,
    first;
  for (const p of s.people) {
    if (p.status === 'waiting' || p.status === 'falling') {
      const time =
        p.releaseAt +
        (s.paddle.y - p.r - p.y) / s.level.personSpeed -
        Math.min(0, p.releaseAt - s.time);
      if (time < next) {
        next = time;
        first = p;
      }
    }
  }
  for (const p of s.people) {
    if (p.status === 'waiting') {
      u.crew(rowOf(s, p.id), 1, p.x, p.y + sin(clock * 4) * 2, 42);
      const a = Math.ceil(p.releaseAt - s.time);
      if (a > 1) u.text(a, p.x, p.y - 26, 16, '#fffce6', 'center', 32, ink, 3);
    }
    if (p.status !== 'falling') continue;
    const x = getPersonLandingX(s, p),
      near = Math.abs(s.paddle.x - x) <= s.paddle.w / 2 + 4;
    const color = near ? '#00d49d' : '#ff9923';
    if (first === p) {
      for (let y = p.y + 25; y < 600; y += 17) {
        const phase = (y - p.y) / (s.paddle.y - p.y);
        u.dot(p.x + (x - p.x) * phase, y, 1.8, color, '#fff9d8');
      }
      const py = 602 + sin(clock * 8) * 3;
      u.line(
        [
          [x - 9, py - 6],
          [x, py],
          [x + 9, py - 6],
        ],
        ink,
        6,
      );
      u.line(
        [
          [x - 9, py - 6],
          [x, py],
          [x + 9, py - 6],
        ],
        color,
        3.8,
      );
    }
    u.rect(x - 15, 616, 30, 5, 3, color, 'white', 1);
    airman(u, p.x, p.y - 4, rowOf(s, p.id), clock, 1, clamp((s.time - p.releaseAt) * 4, 0, 1));
  }
}
function ball(u, x, y, r, blue = false) {
  const c = u.c;
  const light = c.createRadialGradient(x, y, 2, x, y, r * 3.4);
  light.addColorStop(0, blue ? '#64feff' : '#fff19a');
  light.addColorStop(1, blue ? 'rgba(103,255,255,0)' : 'rgba(255,182,0,0)');
  u.dot(x, y, r * 3.4, light);
  u.dot(x, y, r + 1, blue ? '#61faff' : '#ffbd21', blue ? '#0578af' : '#ad5927', 1.5);
  u.dot(x, y - 1, r - 0.5, '#fffeeb');
}
function aim(u, s, a) {
  const sig = [s.paddle.x, s.timeScale, a.aim, s.score].join('|');
  if (a.guideKey !== sig) {
    a.guide = guidePath(s, a.aim);
    a.guideKey = sig;
  }
  let prev;
  for (const p of a.guide) {
    if (prev) {
      const range = Math.hypot(prev.x - p.x, prev.y - p.y);
      for (let d = (u.t * 50) % 15; d < range; d += 15) {
        const k = d / range;
        u.dot(
          prev.x * (1 - k) + p.x * k,
          prev.y * (1 - k) + p.y * k,
          2.45,
          '#fff9cf',
          '#0f577c99',
          1.2,
        );
      }
    }
    prev = p;
  }
  const point = a.guide[1];
  if (point) u.dot(point.x, point.y, 6 + sin(u.t * 5), null, '#fff4b0', 2.7);
}
function paddle(u, s, fx, skin) {
  const p = s.paddle;
  const wide = s.realTime < s.wideUntil;
  if (wide) u.bar(p.x - p.w * 0.4, p.y + 26, p.w * 0.8, 5, (s.wideUntil - s.realTime) / 5, 'mint');
  const k = u.app.settings.reduce ? 0 : fx.squash;
  if (skin)
    for (const d of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const cycle = (i / 4 + u.t * 1.6) % 1;
        const x = p.x + d * p.w * 0.4 + sin(i + u.t * 4) * 3,
          y = p.y + 11 + cycle * 24;
        u.alpha(1 - cycle, () =>
          skin === 'jet'
            ? u.dot(x, y, 4 * (1 - cycle), null, '#dcfdff', 2)
            : sparkle(u, x, y, 6 * (1 - cycle), skin === 'glider' ? '#b3ffb8' : '#ffcf2f'),
        );
      }
  u.line(
    [
      [p.x - p.w / 2, p.y],
      [p.x + p.w / 2, p.y],
    ],
    wide ? '#8afbcc' : '#ffeb75',
    4.5,
  );
  ship(u, skin, p.x, p.y + 10 + k * 4, p.w * (1.05 + k * 0.05), true, 26 - k * 6);
  u.line(
    [
      [p.x - p.w * 0.19, p.y],
      [p.x + p.w * 0.19, p.y],
    ],
    '#fffde0',
    3.4,
  );
}
function particles(u, fx) {
  for (const e of fx.echoes) {
    const { x, y, age } = e;
    if (e.type === 'rescue') {
      const k = age / 0.74;
      u.alpha((1 - k) * 3, () =>
        u.transform(x, y - 9 - 68 * sin(k * PI), -0.1 * sin(PI * k), 1, 1, () => {
          u.crew(e.row, k < 0.14 ? 0 : 3, 0, 0, (1 - k * 0.25) * 51);
        }),
      );
    } else if (e.type === 'break') {
      u.alpha(1 - age * 1.95, () => {
        for (const side of [-1, 1])
          u.transform(
            x + side * (10 + age * 70),
            y - age * 103 + age * age * 265,
            age * 6 * side,
            1,
            1,
            () => {
              u.image('parts', -13, -27, 26, 57, [side < 0 ? 49 : 129, 81, 79, 181]);
            },
          );
        u.dot(x, y, age * 90, null, '#fff1a6', 4);
      });
    } else if (e.type === 'bolt') {
      u.alpha(1 - age * 4, () => {
        const path = [];
        for (let i = 0; i <= 9; i++)
          path.push([x + ((e.to - x) * i) / 9 + sin(i * 2.8) * 13, y + ((615 - y) * i) / 9]);
        u.line(path, '#36d3ff', 7);
        u.line(path, '#fffef4', 3);
      });
    } else u.alpha(1 - age * 2, () => u.dot(x, y, age * 2 * e.r, null, '#fffce4', 4));
  }
  for (const p of fx.particles) {
    const k = p.ttl / p.duration;
    u.alpha((1 - k) * 2, () => {
      if (p.kind === 'bubble') u.dot(p.x, p.y, p.size, null, p.hue, 2);
      else if (p.kind === 'star') sparkle(u, p.x, p.y, 1.85 * p.size, p.hue);
      else
        u.transform(p.x, p.y, p.spin, 1, 1, () => u.rect(-p.size, -1.6, p.size * 2, 3.2, 1, p.hue));
    });
  }
  for (const p of fx.captions) {
    const col = {
      yellow: ['#fff488', '#98441b'],
      red: ['#fff9ee', '#b9392f'],
      green: ['#ffffec', '#007667'],
      blue: ['#fffdf4', '#155bae'],
    }[p.kind];
    u.alpha((1 - p.life) * 4, () =>
      u.text(
        p.msg,
        p.x,
        p.y - p.life * 38,
        20 + Math.max(0, 1 - p.life * 5) * 5,
        col[0],
        'center',
        162,
        col[1],
        4,
      ),
    );
  }
}

export function fieldScale(h) {
  return (h - 150) / 602;
}
export function controlBox(h) {
  return [9, h - 82, 298, 74];
}
export function aimAt(x, y, s, h) {
  return clamp(
    Math.atan2(x - s.paddle.x, s.paddle.y - (70 + (y - 65) / fieldScale(h))),
    -1.02,
    1.02,
  );
}
function heads(u, s, a) {
  const rush = s.mode === 'rush';
  const pauseX = u.headerRight - 54;
  const split = u.splitHeader;
  const col = split ? (u.tap.rightAt(383, 4, 54) - 14) / 2 : (pauseX - 24) / 3;
  const compact = split || pauseX < 329;
  const score = (x, w = 112) => {
    u.panel(x, 10, w, 37, 17, 'paper', 3);
    u.icon(1, x + 19, 28, 27);
    u.text(s.score, x + w / 2 + 13, 30, 20, ink, 'center', w - 42);
  };
  if (rush) {
    const opponent = a.opponent;
    const remaining = a.remaining;
    score(9, Math.min(108, col));
    const center = 9 + col * 1.5 + 5;
    u.panel(
      compact ? center - 31 : 125,
      10,
      compact ? 62 : 76,
      37,
      17,
      remaining <= 10 ? 'rose' : 'night',
      3,
    );
    u.text(Math.max(0, Math.ceil(remaining)) + ' s', compact ? center : 163, 29, 19, '#fffbe2');
    const x = split
        ? Math.max(u.tap.menu.right + 8, pauseX - col - 5)
        : compact
          ? pauseX - col - 5
          : 210,
      w = pauseX - x - 6;
    u.panel(x, 10, w, 37, 17, 'paper', 3);
    u.icon(8, x + 19, 29, 28);
    u.text(
      opponent?.score ?? '—',
      compact ? x + w / 2 + 14 : 281,
      30,
      19,
      '#aa391c',
      'center',
      w - 39,
    );
    if (opponent?.paddle) {
      // Keep the shadow lane small and physically separate from the live collision field.
      const base = u.h - 97;
      u.rect(27, base - 7, 336, 13, 7, '#0c345398');
      u.rect(28 + (opponent.paddle.x / 390) * 274, base - 5, 60, 9, 5, '#ff6e36', '#fff9eb', 1.5);
      if (opponent.ball?.active)
        u.dot(
          27 + (opponent.ball.x / 390) * 336,
          base - 6 - (616 - opponent.ball.y) * 0.023,
          4,
          '#ff6748',
          'white',
          1.5,
        );
    }
    if (a.countdown > 0) {
      const k = Math.ceil(a.countdown);
      u.dot(195, u.h * 0.51, 50, '#12384ecc', '#fff2cf', 3);
      u.text(k, 195, u.h * 0.51 + 2, 55, '#ffdf60', 'center', 100, '#a1350d', 4);
      u.text(a.duel.caption, 195, u.h * 0.51 - 76, 20, 'white', 'center', 330, ink, 4);
    } else if (a.syncIssue || remaining <= 0) {
      u.rect(83, 59, 224, 30, 15, '#0a314cde');
      u.text(remaining <= 0 ? '核对双方成绩…' : a.syncIssue, 195, 75, 14, 'white');
    }
  } else {
    const w = compact ? col : 93;
    u.panel(9, 10, w, 37, 17, 'paper', 3);
    for (let i = 0; i < 3; i++)
      u.alpha(i < s.lives ? 1 : 0.16, () =>
        u.icon(12, compact ? 9 + ((i + 0.5) * w) / 3 : 30 + i * 26, 28, Math.min(26, w / 3)),
      );
    const x = compact ? 14 + col : 110;
    u.panel(x, 10, compact ? col : 102, 37, 17, 'paper', 3);
    u.avatar(compact ? x + 18 : 131, 28, 29, a.face);
    u.text(
      s.mode === 'endless' ? s.totalRescued : s.rescued + '/' + s.target,
      compact ? x + col / 2 + 15 : 176,
      30,
      20 + 2 * a.fx.pop,
      ink,
      'center',
      Math.min(55, col - 33),
    );
    if (split) score(u.tap.menu.right + 8, pauseX - u.tap.menu.right - 14);
    else if (pauseX < 329) score(19 + col * 2, col);
    else score(220, 103);
    const name = a.practice
      ? '试玩'
      : a.shared
        ? '挑战'
        : s.mode === 'endless'
          ? '第 ' + s.endlessWave + ' 波'
          : '第 ' + (s.levelIndex + 1) + ' 关';
    u.text(name, 54, 64, 13, 'white', 'center', 90, '#1c5d84', 3);
    if (s.level.wind)
      u.text(
        '风向 ' +
          (cos((s.time * 2 * PI) / s.level.wind.period + s.level.wind.phase) > 0 ? '→' : '←'),
        272,
        64,
        14,
        'white',
        'center',
        96,
        '#1c5d84',
        3,
      );
  }
  u.btn('pause', a.duel?.online ? '对战菜单' : '暂停', [pauseX, 6, 54, 48], () => a.pause(), {
    symbol: 'pause',
    tone: 'orange',
    icon: 32,
  });
  if (s.slowMotion) u.text('专注', 195, 64, 16, '#fff8be', 'center', 100, '#37648f', 3);
  else if (s.rescueCombo >= 2)
    u.text(s.rescueCombo + ' 连救', 195, 64, 16, '#fff8be', 'center', 100, '#a04d1b', 3);
}
function controls(u, s, a) {
  const h = u.h,
    p = s.paddle,
    y = h - 46;
  u.panel(5, h - 83, 380, 76, 30, 'paper', 3);
  u.rect(
    19,
    y - 12,
    272,
    27,
    14,
    u.grad(y - 12, 27, '#6b503b', '#b49472', '#dfceb1'),
    '#fffffa',
    2,
  );
  for (let i = 0; i < 11; i++)
    u.line(
      [
        [35 + i * 24, y - 3],
        [35 + i * 24, y + 5],
      ],
      '#6e513f99',
      2.3,
    );
  const thumb = 9 + (p.x / 390) * 298;
  u.panel(thumb - 31, y - 16, 62, 33, 16, 'lemon', 3);
  for (let i = -1; i <= 1; i++)
    u.line(
      [
        [thumb + i * 6, y - 5],
        [thumb + i * 6, y + 5],
      ],
      '#b95a18',
      2.3,
    );
  u.hit('paddle-control', '拖动救生艇', ...controlBox(h), () => {}, false, 'slider');
  if (s.phase === 'ready' && s.mode !== 'rush') {
    u.btn('launch', '发球', [309, y - 29, 61, 60], () => a.launch(), {
      symbol: 'go',
      tone: 'orange',
      icon: 38,
    });
    if (!a.settings.reduce) u.dot(339.5, y + 1, 33 + 2 * sin(u.t * 5), null, '#ffc746', 2.2);
  } else {
    const ready = s.energy >= 100 && !!boltTarget(s);
    u.btn('bolt', '雷翼 ' + s.energy + '%', [309, y - 29, 61, 60], () => a.bolt(), {
      tone: ready ? 'orange' : 'night',
      disabled: !ready,
      symbol: 13,
      icon: 38,
    });
    u.c.beginPath();
    u.c.arc(339.5, y + 1, 29, -PI / 2, PI * (-0.5 + s.energy * 0.02));
    u.paint(null, '#ffdf38', 4);
    if (ready) sparkle(u, 361, y - 20, 8 + sin(u.t * 7) * 3);
    else u.text(s.energy + '%', 340, y + 18, 12, '#fffedf', 'center', 36, ink, 2.6);
  }
}

export function drawPlay(u, a) {
  const s = a.game,
    fx = a.fx,
    scale = fieldScale(u.h),
    t = a.settings.reduce ? 0 : fx.clock;
  if (!s) return;
  landscape(u, a.scene);
  if (s.slowMotion) {
    const c = u.c;
    const g = c.createRadialGradient(195, u.h / 2, 98, 195, u.h / 2, u.h * 0.5);
    g.addColorStop(0, 'rgba(60,103,186,0)');
    g.addColorStop(1, 'rgba(33,77,155,.48)');
    u.rect(0, 0, 390, u.h, 0, g);
  }
  const shake = a.settings.reduce ? 0 : fx.shake;
  u.transform(shake * sin(t * 77), 65 - 70 * scale + shake * cos(t * 83), 0, 1, scale, () => {
    layoutBlocks(u, s, fx);
    if (!a.duel && s.phase === 'ready') aim(u, s, a);
    people(u, s, t);
    paddle(u, s, fx, a.outfit['皮肤']);
    for (const e of fx.trail)
      u.alpha(0.74 - e.t * 3.6, () =>
        u.dot(e.x, e.y, (1 - e.t * 3) * 7.6, e.blue ? '#40ebff' : '#ff9f25'),
      );
    for (const b of [s.ball, ...s.extraBalls])
      if (b.active || s.phase === 'ready' || s.phase === 'paused')
        ball(u, b.x, b.y, b.r, b.boltUntil > s.time);
    particles(u, fx);
  });
  if (a.screen === 'play') {
    heads(u, s, a);
    controls(u, s, a);
  }
}

export function mini(u, level, x, y, w, h) {
  u.c.save();
  u.round(x, y, w, h, 10);
  u.c.clip();
  u.image('port', x, y, w, h * 1.8);
  u.c.restore();
  const draw = (b, k) =>
    u.rect(
      x + (b.x * w) / 390,
      y + ((b.y - 60) * h) / 390,
      (b.w * w) / 390,
      (b.h * h) / 390,
      2,
      k,
      '#603c32',
      0.7,
    );
  for (const b of level.cages) draw(b, b.hp > 1 ? '#dc9e61' : '#ffcb49');
  for (const b of level.bricks) draw(b, '#24c1a9');
  for (const b of level.barriers || []) draw(b, '#b3c5d2');
  for (const b of level.devices || []) draw(b, '#ff9277');
  u.rect(x, y, w, h, 10, null, '#a5643a', 1.5);
}
