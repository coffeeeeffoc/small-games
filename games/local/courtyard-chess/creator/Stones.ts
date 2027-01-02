import { glint } from './Summer';
import type { Paint, Point } from '../../../../platforms/creator-club/src/Paint';
import { boardFor } from '../rules/boards.mjs';
import { hillPoint } from '../rules/special.mjs';
import { TAKE, SOW, STOP, fishExits } from '../rules/game.mjs';
import type { Game } from './Game';

export const teams = ['#CB4324', '#066A83', '#7560B1'];
const light = ['#FFF5D1', '#DCF5FA', '#EADCFE'];
const ink = ['#713414', '#265548', '#FFF7CE', '#6F341B'];
export const wood = (name: string) => (name?.startsWith('board-') ? Number(name.slice(-1)) : 3);
export const castIndex = (skin?: string) => Number(skin?.match(/^cast-([0-2])$/)?.[1] || 0);
export function actor(f: string, side: number, set = 0) {
  const offset = 4 * set;
  const classic = (id: number) => (set ? 'friends' + (id + offset - 4) : 'actors' + (12 + id));
  switch (f) {
    case 'wolf':
      return 'actors' + (offset + side);
    case 'guns':
    case 'siege':
      return 'actors' + (offset + 2 + side);
    case 'cat':
      return classic(side);
    case 'ant':
      return side ? 'mates' + (4 + set) : classic(2);
    case 'horn':
      return side ? classic(3) : 'actors' + (3 + offset);
    case 'dragon':
    case 'square':
      // 三套龙狮里，只有第二套是暖色龙、冷色狮。
      if (set === 2) return 'mates' + (1 - side);
      return 'friends' + (set === 1 ? 12 + side : 9 - side);
    default:
      return side === 2
        ? 'mates' + (8 + set)
        : set === 2
          ? 'mates' + (2 + side)
          : 'friends' + (10 + 4 * set + side);
  }
}
export function stone(
  v: Paint,
  f: string,
  side: number,
  skin: string,
  x: number,
  y: number,
  w: number,
  time = 0,
  angle = 0,
  high = false,
  height = 0,
) {
  const cast = skin?.startsWith('cast-'),
    theme = skin ? Number(skin.slice(-1)) : 0;
  const key = cast ? actor(f, side, theme) : 'pieces' + (skin?.split('-')[1] || 0);
  const natural = !skin;
  const shade = natural ? (side === 1 ? '#484456' : side === 2 ? '#AC8DF9' : '#FFF9E2') : '#FFFFFF';
  const phase = time ? Math.sin(time * 3.4 + side) : 0;
  const bob = cast ? phase * w * 0.026 : 0;
  const r = w * 0.402;
  v.dot(
    x + 1,
    y + w * 0.105 + height,
    r - height * 0.22,
    height > w * 0.18 ? '#45230E3D' : '#40211560',
  );
  v.dot(x, y + w * 0.031, r, teams[side], light[side], Math.max(1.2, w * 0.034));
  v.dot(x, y, r * 0.86, side === 1 ? '#8EDAE5' : side === 2 ? '#D6BBFA' : '#FFC279');
  const size = cast ? w * 1.04 : natural ? w * 0.92 : w * 0.84;
  const lift = cast ? w * 0.09 : 0;
  v.image(key, x, y - lift + bob, size, size, shade, cast ? angle + phase * 2 : angle);
  if (high || (!natural && w > 27)) {
    const a = side === 0 ? 1 : -1;
    const cx = x + a * r * 0.65,
      cy = y + r * 0.66,
      d = w * 0.124;
    v.dot(cx, cy, d, teams[side], '#FFF7DB', 1);
    if (side === 0) v.dot(cx, cy, d * 0.42, '#FFF5BE');
    else v.box(cx - d * 0.4, cy - d * 0.4, d * 0.8, d * 0.8, '#FFF5BE');
  }
}
export function graph(s: any, x: number, y: number, size: number) {
  const b = boardFor(s.mode);
  const step = b.pitch;
  const room =
    size *
    (s.family === 'well'
      ? 0.68
      : s.family === 'mill'
        ? 0.82
        : s.family === 'horn'
          ? 0.81
          : s.family === 'kiln'
            ? 0.72
            : 0.76);
  const w = Math.min(room * step * 0.98, size * 0.184);
  const points = b.points.map(([px, py]) => ({
    x: x + size / 2 + (px - 0.5) * room,
    y: y + size / 2 + (py - 0.5) * room,
  }));
  return { b, points, w };
}
function stroke(v: Paint, p: Point, q: Point, board: number, weight: number, seed: number) {
  if (board !== 3) {
    v.line(p.x, p.y, q.x, q.y, ink[board], weight);
    return;
  }
  const dx = q.x - p.x,
    dy = q.y - p.y;
  const parts = Math.max(2, Math.ceil(Math.hypot(dx, dy) / 17));
  const den = Math.max(1, Math.hypot(dx, dy));
  let x = p.x,
    y = p.y;
  for (let i = 1; i <= parts; i++) {
    const wave = i === parts ? 0 : Math.sin(seed * 13 + i * 21) * weight * 0.39;
    const a = p.x + (dx * i) / parts + (wave * dy) / den,
      b = p.y + (dy * i) / parts - (wave * dx) / den;
    v.line(x, y + weight * 0.75, a, b + weight * 0.75, '#FFE5AC91', weight * 1.35);
    v.line(x, y, a, b, '#743912E3', weight * (0.9 + 0.11 * Math.cos(i + seed)));
    if (i === 2) v.dot(a + weight * 1.8, b + weight * 0.8, weight * 0.49, '#6F38187D');
    x = a;
    y = b;
  }
}
function arrow(v: Paint, p: Point, q: Point, size: number, t: number) {
  const dx = q.x - p.x,
    dy = q.y - p.y,
    r = Math.max(1, Math.hypot(dx, dy));
  const u = dx / r,
    h = dy / r;
  const a = q.x - u * size * 0.55,
    b = q.y - h * size * 0.55;
  const d = size * 0.23;
  for (let i = 0; i < 4; i++) {
    const s = (i + (t % 1)) / 4;
    v.dot(p.x + (a - p.x) * s, p.y + (b - p.y) * s, size * 0.042, '#FFE325', '#71310E', 1);
  }
  v.path(
    [
      a + u * d,
      b + h * d,
      a - h * d - u * d,
      b + u * d - h * d,
      a + h * d - u * d,
      b - u * d - h * d,
    ],
    '#FFE43F',
    '#7C4117',
    1,
  );
}
// Transient marks stay on the board plane. They use presentation time;
// the actual move, input targets and network clock are never delayed.
function trail(v: Paint, family: string, last: any, p: Point, q: Point, w: number, age: number) {
  if (age < 0 || age >= 0.56 || p === q) return;
  const dx = q.x - p.x,
    dy = q.y - p.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  const u = dx / length,
    z = dy / length;
  const t = Math.min(age / 0.275, 1);
  const shot = (family === 'guns' || family === 'siege') && last.side === 0 && last.removed.length;
  if (shot) {
    const life = age / 0.56;
    for (let i = 0; i < 5; i++) {
      const a = 2.4 * i;
      v.dot(
        p.x + Math.cos(a) * w * (0.14 + 0.34 * life),
        p.y + w * (Math.sin(a) * 0.24 - life * 0.42),
        w * (0.13 + i * 0.011) * (1 - life),
        i % 2 ? '#FFF0C7BA' : '#95583290',
      );
    }
    if (t < 0.73) {
      const front = Math.min(1, t / 0.68);
      const tail = Math.max(0, front - 0.43);
      const x = p.x + dx * front,
        y = p.y + dy * front;
      v.line(p.x + dx * tail, p.y + dy * tail, x, y, '#DE621DBF', w * 0.12);
      v.dot(x, y, w * 0.13, '#FFF6A1', '#EA5712', w * 0.045);
    } else {
      const shock = (age - 0.2) / 0.36;
      v.dot(
        q.x,
        q.y,
        w * (0.26 + 0.55 * shock),
        '',
        '#FFF183DC',
        Math.max(0.6, w * 0.084 * (1 - shock)),
      );
    }
  } else if (family === 'cat' && last.side === 1) {
    const water = age / 0.56;
    v.dot(p.x, p.y, w * (0.12 + 0.37 * water), '', '#B8FFFADE', w * 0.048 * (1 - water));
    if (water > 0.22)
      v.dot(p.x, p.y, w * (0.37 * water - 0.075), '', '#056D817A', w * 0.034 * (1 - water));
  } else if (['wolf', 'horn', 'ant', 'cat'].includes(family)) {
    // Two alternating footprints settle into dust behind a leaping piece.
    const phase = Math.sin((Math.PI * age) / 0.56);
    for (let i = 0; i < 4; i++) {
      const step = (i + 1) / 6;
      if (step >= t) break;
      const offset = (i % 2 ? -1 : 1) * w * 0.11;
      const x = p.x + dx * step + z * offset,
        y = p.y + dy * step - u * offset;
      v.dot(x, y, w * phase * 0.062, '#7833139A');
      for (const side of [-1, 1])
        v.dot(
          x + (u + z * side * 0.59) * w * 0.089,
          y + (z - u * side * 0.59) * w * 0.089,
          w * phase * 0.031,
          '#7833139A',
        );
    }
  }
}
function pits(
  v: Paint,
  s: any,
  points: Point[],
  w: number,
  skin: string,
  age: number,
  tiny: boolean,
) {
  const center = (points[4].x + points[0].x) / 2;
  const seed = (side: number) =>
    skin?.startsWith('piece-')
      ? 'pieces' + skin.split('-')[1]
      : skin?.startsWith('cast-')
        ? actor('kiln', side, Number(skin.slice(-1)))
        : 'pieces13';
  for (let i = 0; i < 10; i++) {
    const p = points[i],
      r = w * 0.445;
    v.dot(p.x, p.y + 1, r + 1, '#FFDF9F');
    v.dot(p.x, p.y, r, '#663521', teams[+(i >= 5)], 2);
    v.dot(p.x, p.y + r * 0.1, r * 0.85, '#825331');
    if (s.closed.includes(i)) {
      for (const a of [-1, 1])
        v.line(p.x - r * 0.5, p.y + a * r * 0.5, p.x + r * 0.5, p.y - a * r * 0.5, '#FFCF87', 2);
    } else {
      const n = s.cells[i];
      for (let j = 0; j < Math.min(8, n); j++) {
        const angle = 2.4 * j + 0.46;
        const d = Math.sqrt(j) * r * 0.24;
        const k = seed(+(i >= 5));
        v.image(k, p.x + Math.cos(angle) * d, p.y + Math.sin(angle) * d, w * 0.31);
      }
      if (!tiny && n) {
        v.dot(p.x, p.y + r * 0.56, w * 0.19, '#4B210FE8');
        v.text(String(n), p.x, p.y + r * 0.56, Math.min(18, w * 0.32), '#FFFAE6', w * 0.7, true);
      }
    }
  }
  if (!tiny)
    for (const side of [0, 1]) {
      const by = points[side * 5].y + (side ? -1 : 1) * w * 1.05;
      v.box(center - w * 1.05, by - 16, w * 2.1, 32, teams[side], 14, '#FCECC4', 1.4);
      v.text((side ? '上窑  ' : '下窑  ') + s.bank[side], center, by, 16, '#FFF9E8', w * 2, true);
    }
  const path = s.last?.path;
  if (path?.length && age < 1.15) {
    const n = (age * path.length) / 1.15,
      i = Math.floor(n);
    const from = points[i ? path[i - 1] : s.last.to],
      to = points[path[i]];
    if (from && to)
      v.image(
        seed(s.last.side),
        from.x + (to.x - from.x) * (n - i),
        from.y + (to.y - from.y) * (n - i) - Math.sin((n - i) * Math.PI) * w * 0.4,
        w * 0.46,
      );
  }
}
function hills(
  v: Paint,
  s: any,
  points: Point[],
  w: number,
  b: any,
  age: number,
  skin: string,
  tiny: boolean,
) {
  const top = points[0];
  v.image(2, top.x, top.y, w * 1.45);
  for (let i = 0; i < 3; i++) {
    const n = s.race[i];
    const lane = b.goals[i];
    const p = points[hillPoint(lane, n)];
    const q = points[hillPoint(lane, Math.max(0, n - 1))];
    const d = i === s.last?.side ? Math.min(1, age * 2.8) : 1;
    const offset = (i - 1) * w * 0.45;
    const height = Math.sin(d * Math.PI) * w * 0.46;
    const x = q.x + (p.x - q.x) * d + offset * (n === 5 ? d : n === 6 ? 1 - d : 0),
      y = q.y + (p.y - q.y) * d - height;
    stone(v, 'hill', i, skin, x, y, w * 0.96, 0, (height * 18) / w, false, height);
    if (!tiny) {
      const start = points[lane[0]];
      const name = ['西', '南', '东'][i];
      v.box(start.x - w * 0.57, start.y + w * 0.45, w * 1.14, w * 0.57, teams[i], 10);
      v.text(
        name + ' ' + n,
        start.x,
        start.y + w * 0.73,
        Math.min(15, w * 0.34),
        '#FFFFFF',
        w,
        true,
      );
    }
  }
}
export function position(
  g: Game,
  s: any,
  x: number,
  y: number,
  size: number,
  lesson = false,
  age = g.moveTime,
  gear = g.c.equip,
  demo?: { from: number; to: number },
) {
  const c = g.c,
    v = c.v,
    mini = size < 230,
    skin = gear['皮肤'];
  const board = wood(gear['棋盘']),
    key = 'boards' + board;
  const { b, points, w } = graph(s, x, y, size);
  const time = c.motion ? g.now : 0,
    pulse = Math.sin(time * 5);
  const input = !lesson && g.input;
  const selected = lesson ? -1 : g.selected;
  const t = c.motion ? Math.min(1, age / 0.275) : 1;
  const last = s.last?.reset ? null : s.last,
    f = s.family;
  v.box(x + 1, y + 4, size, size, '#45230D77', size * 0.052);
  v.image(key, x + size / 2, y + size / 2, size);
  b.edges.forEach(([i, j], index) =>
    stroke(v, points[i], points[j], board, Math.max(0.91, size / 170), index),
  );
  if (f === 'ant' || f === 'well') {
    const p = f === 'ant' ? points[12] : { x: points[4].x, y: points[2].y };
    v.dot(p.x, p.y, w * 0.24, '#512911C5', '#FFD8A5', 1);
    if (!mini)
      v.text(
        f === 'well' ? '井' : '禁',
        p.x,
        p.y,
        Math.max(12, w * 0.29),
        '#FFF4BB',
        w * 0.46,
        true,
      );
  }
  if (f === 'kiln') pits(v, s, points, w, skin, c.motion ? age : 2, mini);
  else {
    points.forEach((p, i) => {
      if (f === 'ant' && i === 12) return;
      if (!s.cells[i]) v.dot(p.x, p.y, Math.max(1.6, size * 0.009), ink[board]);
      if ((f === 'ant' || f === 'horn') && b.setup.some((l) => l.includes(i)))
        v.dot(
          p.x,
          p.y,
          w * 0.28,
          '',
          teams[b.setup[0].includes(i) ? 1 : 0],
          Math.max(1.6, size * 0.007),
        );
      if (s.hot.includes(i)) {
        v.dot(p.x, p.y, w * 0.17, '#DB4B17', '#FFE395', 1.5);
        v.dot(p.x, p.y, w * 0.08, '#FDDC51');
      }
    });
    if (f === 'cat' && s.winner === -1) {
      for (const i of fishExits(s, 1 - s.turn)) {
        const p = points[i];
        const r = w * (s.cells[i] ? 0.51 : 0.31) + pulse * 1.8;
        v.dot(p.x, p.y, r + 1.8, '', '#77320E', 3);
        v.dot(p.x, p.y, r, '', '#FFDA54', 3);
        glint(v, p.x + r * 0.7, p.y - r * 0.7, 4 + pulse);
      }
    }
    if (f === 'hill') hills(v, s, points, w, b, c.motion ? age : 2, skin, mini);
    else {
      if (c.motion && last?.from >= 0 && last.to >= 0)
        trail(v, f, last, points[last.from], points[last.to], w, age);
      const draw = (i: number, side: number, moving: boolean) => {
        const target = points[i],
          src = moving && last.from >= 0 ? points[last.from] : target;
        const d = moving ? t : 1;
        const leap = f === 'wolf' || f === 'ant' || (f === 'gourd' && s.key === 'hop');
        const jump = 4 * d * (1 - d) * w * (leap ? 0.47 : f === 'cat' ? 0.32 : 0.18);
        const lift = i === selected ? w * 0.085 : 0,
          angle = skin ? 0 : ((i * 181) % 44) - 22;
        const px = src.x + (target.x - src.x) * d,
          py = src.y + (target.y - src.y) * d - jump - lift;
        if (moving || selected === i)
          v.dot(
            target.x,
            target.y,
            w * 0.495,
            '#FFD71F66',
            selected === i ? '#FFFBD7' : '#FB982C',
            Math.max(1.6, w * 0.06),
          );
        if (input && selected === i) {
          const a = time * 2.4;
          for (const d of [a, a + Math.PI])
            glint(
              v,
              target.x + Math.cos(d) * w * 0.48,
              target.y + Math.sin(d) * w * 0.48,
              w * 0.094,
              '#FFE14D',
            );
        }
        const swell =
          c.motion && moving && age < 0.43 ? Math.sin((age / 0.43) * Math.PI) * 0.14 : 0;
        const idle = side === s.turn ? time + i * 0.83 : 0;
        stone(
          v,
          f,
          side,
          skin,
          px,
          py,
          w * (1 + swell + (selected === i ? 0.11 : 0)),
          idle,
          angle +
            (1 - d) * 17 +
            (skin?.startsWith('cast-') ? (Math.sign(target.x - src.x) * jump * 22) / w : 0),
          c.data.highContrast,
          jump + lift,
        );
      };
      const target = last?.from !== TAKE && last?.from !== STOP ? last?.to : -1;
      if (last?.from >= 0 && points[last.from] && last.from !== target)
        v.dot(points[last.from].x, points[last.from].y, w * 0.12, '#FFE094', '#9A4D22', 1);
      s.cells.forEach((value: number, i: number) => {
        if (value && target !== i) draw(i, value - 1, false);
      });
      if (target >= 0 && s.cells[target]) draw(target, s.cells[target] - 1, true);
    }
  }
  if (last && age < 0.68 && c.motion) {
    const k = Math.max(0, (age - 0.18) / 0.5);
    for (const i of last.removed) {
      const p = points[i];
      if (!p) continue;
      if (f !== 'kiln' && k < 0.4)
        stone(v, f, 1 - last.side, skin, p.x, p.y - k * w * 1.1, w * (1 - 2.5 * k), 0, 80 * k);
      if (k < 0.76) {
        const burst = Math.sin((k / 0.76) * Math.PI);
        v.dot(p.x, p.y, w * (0.3 + k * 0.55), '', '#FFF59FB0', w * 0.045 * burst + 0.45);
        for (let j = 0; j < 4; j++) {
          const a = j * Math.PI * 0.5 + k * 0.75 + 0.36;
          glint(
            v,
            p.x + Math.cos(a) * w * (0.41 + k * 0.53),
            p.y + Math.sin(a) * w * (0.41 + k * 0.53),
            burst * w * 0.149,
          );
        }
      }
      for (let j = 0; j < 9; j++) {
        const a = j * 2.41,
          d = w * (0.24 + Math.sqrt(k) * 0.58);
        v.dot(
          p.x + Math.cos(a) * d,
          p.y + Math.sin(a) * d + w * 0.42 * k * k,
          w * 0.08 * (1 - k),
          j % 2 ? '#FFD743' : '#FFF4C0',
        );
      }
    }
  }
  if (input && f !== 'hill') {
    const shown = g.moves.filter((m) => m.from !== STOP && (m.from < 0 || m.from === selected));
    for (const m of shown) {
      const p = points[m.to],
        pick = m.from === TAKE || m.from === SOW || m.remove === m.to;
      const r = pick ? w * 0.48 : w * (m.from >= 0 ? 0.205 : 0.118);
      v.dot(
        p.x,
        p.y,
        r + pulse * w * 0.016,
        pick ? '' : '#0AA079',
        pick ? '#FFF99F' : '#FFF5B8',
        pick ? 3 : 1.7,
      );
      if (!pick && m.from >= 0) {
        v.dot(p.x, p.y, w * 0.08, '#FDFFEC');
        if (c.motion) v.dot(p.x, p.y, r + w * (pulse + 1) * 0.04, '', '#EFFDA788', 1.45);
      }
    }
    const nearest = (p: Point) => {
      const d = points.map((q) => Math.hypot(p.x - q.x, p.y - q.y));
      const best = Math.min(...d);
      return best <= Math.max(24, w * 0.62) ? d.indexOf(best) : -1;
    };
    const ply = s.ply;
    v.hit(
      '地图落子',
      x,
      y,
      size,
      size,
      (p) => {
        if (g.state?.ply === ply && nearest(p) >= 0) g.tap(nearest(p));
      },
      (p, end, grab) => {
        if (g.state?.ply !== ply) return;
        const src = nearest(grab),
          dest = nearest(p);
        if (src >= 0 && g.moves.some((m) => m.from === src)) {
          g.drag(src, end);
          if (end && dest >= 0 && dest !== src) g.tap(dest);
        }
      },
    );
  }
  // Show the next legal move just before it plays. This cue is visual only.
  const cue = lesson ? demo : input ? g.advice : null;
  if (cue && f !== 'hill' && cue.from !== STOP && points[cue.to]) {
    const next = points[cue.to],
      from = points[cue.from];
    if (from) arrow(v, from, next, w, time);
    const stroke = Math.min(3.8, w * 0.105);
    const radius = w * (0.45 + pulse * 0.048);
    v.dot(next.x, next.y, radius, '', '#8A3A09', stroke * 1.55);
    v.dot(next.x, next.y, radius, '', '#FFF62F', stroke);
    glint(v, next.x + w * 0.32, next.y - w * 0.34, w * (0.09 + pulse * 0.025));
  }
  if (!lesson) g.nodes = points;
}
