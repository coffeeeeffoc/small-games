import { bridgeLength, bridgeCos, bridgeSin, bridgeGrade } from './bridge.ts';
import { landscapedGround } from './groves.ts';
import { financialBull } from './sculpture.ts';
import { furniture } from './furniture.ts';
import {
  Geometry,
  type P,
  type Point,
  type Way,
  scale,
  shift,
  xyz,
  white,
  copper,
  steel,
  timber,
  stone,
} from './street.ts';
import {
  bank,
  southQuay,
  northQuay,
  zhongshan,
  streets,
  paths,
  lamps,
  streetLights,
  seats,
  nodes,
  fixtures,
  between,
  clamp,
  mix,
  height,
  lip,
  streetGrade,
  top,
  distance,
  along,
  pathLength,
  shore,
} from './trail.mjs';
const slate: P = [0.26, 0.28, 0.33],
  grass: P = [0.14, 0.22, 0.19],
  ink: P = [0.092, 0.105, 0.14],
  trim: P = [0.68, 0.65, 0.6];
const bridgePaint: P = [0.556, 0.405, 0.285];
export const riverbank: Point[] = [...southQuay, ...bank.slice(1)];
export const eastBank: Point[] = [
  [1321, -939],
  [884, -763],
  [702, -693],
  [613, -655],
  [627, -626],
  [543, -594],
  [464, -563],
  [386, -522],
  [316, -486],
  [258, -446],
  [195, -399],
  [153, -359],
  [137, -330],
  [105, -258],
  [80, -214],
  [67, -171],
  [67, -113],
  [70, -71],
  [82, 3],
  [95, 31],
  [130, 58],
  [150, 118],
  [148, 146],
  [248, 271],
  [271, 251],
  [413, 394],
  [436, 409],
  [451, 399],
  [562, 506],
  [631, 565],
  [825, 727],
  [1300, 922],
  [2048, 1221],
].map(([x, z]) => ({ x, z }));

function seawall(g: Geometry, a: Point, b: Point, y: number, h: number) {
  g.quad(xyz(a, y), xyz(b, h), xyz(b, -3.5), xyz(a, -3.5), [0.134, 0.146, 0.184]);
  g.beam(xyz(a, y - 0.25), xyz(b, h - 0.25), 0.65, stone, 0.42);
  g.beam(xyz(a, y - 0.52), xyz(b, h - 0.52), 0.69, [1.2, 0.595, 0.21], 0.07);
}
function quayRail(g: Geometry, a: Point, b: Point, y: number, h: number) {
  const len = distance(a, b),
    n = Math.max(1, Math.round(len / 3));
  const rail = (t: number, k: number): P => xyz(between(a, b, t), mix(y, h, t) + k);
  g.beam(rail(0, 0.14), rail(1, 0.14), 0.46, stone, 0.28);
  g.beam(rail(0, 0.318), rail(1, 0.318), 0.51, scale(stone, 1.31), 0.085);
  g.beam(rail(0, 1.076), rail(1, 1.076), 0.123, scale(copper, 0.63), 0.083);
  g.beam(rail(0, 1.128), rail(1, 1.128), 0.07, [1, 0.68, 0.36], 0.012);
  g.quad(rail(0, 1.04), rail(1, 1.04), rail(1, 0.332), rail(0, 0.332), steel, 13, 0, len, 0, 0.708);
  for (let i = 0; i < n; i++) {
    const [x, v, z] = rail(i / n, 0.665);
    // The coping and plinth already close the square shaft at either end.
    g.ring(x, z, v - 0.45, v + 0.45, 0.177, 0.177, stone, 4);
    g.box(x, v + 0.442, z, 0.33, 0.096, 0.33, scale(stone, 1.3));
  }
}
// Span-fill along z, splitting each strip again at the curb and terrace break
// lines. Even the concave park at the confluence remains solid from every angle.
function shoreMesh(g: Geometry, points: Point[], side: number) {
  const polygon = points.concat(
    side === 0
      ? [
          { x: -1490, z: 1050 },
          { x: -1490, z: -431 },
        ]
      : side === 1
        ? [
            { x: 2190, z: -1800 },
            { x: -1460, z: -1750 },
          ]
        : [
            { x: 2250, z: 1000 },
            { x: 2201, z: -1230 },
          ],
  );
  const xs = (a: Point, b: Point, z: number) => mix(a.x, b.x, (z - a.z) / (b.z - a.z));
  const levels = [...new Set([...polygon.map((p) => p.z), -646, -580, -480, -400, 130])].sort(
    (a, b) => a - b,
  );
  for (let i = 1; i < levels.length; i++) {
    const z = levels[i - 1],
      k = levels[i],
      m = (k + z) / 2;
    const edges = polygon
      .map((a, i) => ({ a, b: polygon[(i + 1) % polygon.length] }))
      .filter(({ a, b }) => (a.z <= m && b.z > m) || (b.z <= m && a.z > m));
    edges.sort((u, v) => xs(u.a, u.b, m) - xs(v.a, v.b, m));
    const patch = (
      a: number,
      b: number,
      c: number,
      d: number,
      y: number,
      h: number,
      j: number,
      l: number,
      t: P,
      kind: number,
    ) => {
      if (c - a < 0.001 && d - b < 0.001) return;
      if (kind === 56) {
        // Distance to each edge measured in metres, continuous across the
        // irregular trapezoids where the width of the promenade changes.
        const vertex = (x: number, height: number, along: number, left: number, right: number) =>
          g.vertex(x, height, along, t[0], t[1], t[2], right - x, x - left, kind);
        vertex(a, y, z, a, c);
        vertex(c, j, z, a, c);
        vertex(d, l, k, b, d);
        vertex(d, l, k, b, d);
        vertex(b, h, k, b, d);
        vertex(a, y, z, a, c);
      } else g.quad([a, y, z], [c, j, z], [d, l, k], [b, h, k], t, kind);
    };
    for (let j = 0; j < edges.length; j += 2) {
      const u = edges[j],
        v = edges[j + 1],
        a = xs(u.a, u.b, z),
        b = xs(u.a, u.b, k),
        c = xs(v.a, v.b, z),
        d = xs(v.a, v.b, k);
      if (side !== 0 || m < -646) {
        const y = side === 2 ? 0 : 0.65;
        patch(a, b, c, d, y, y, y, y, slate, 9);
        continue;
      }
      const lo = lip(z),
        hi = lip(k),
        f = clamp(lo - 8, a, c),
        l = clamp(hi - 8, b, d),
        r = clamp(lo, a, c),
        s = clamp(hi, b, d);
      const y = streetGrade(z),
        h = streetGrade(k),
        park = m < -400;
      patch(a, b, f, l, y, h, y, h, slate, 9);
      // Local heights prevent triangles from overhanging the river.
      const at = (x: number, z: number) => height({ x, z });
      patch(f, l, r, s, at(f, z), at(l, k), at(r, z), at(s, k), stone, park ? 11 : 17);
      patch(r, s, c, d, top, top, top, top, park ? grass : slate, park ? 11 : 56);
    }
  }
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    const level = (p: Point) => (side === 2 ? 0 : side === 1 ? 0.65 : height(p));
    const y = level(a),
      h = level(b);
    seawall(g, a, b, y, h);
    if (side === 0 && a.x > -603 && a.z < 530 && !(a.x < -404 && b.x > -434 && a.z < -625))
      quayRail(g, a, b, y, h);
  }
}
function ribbon(
  g: Geometry,
  a: Point,
  b: Point,
  w: number,
  kind: number,
  color: P,
  base: (p: Point) => number,
  delta: number,
) {
  const d = distance(a, b),
    x = ((a.z - b.z) * w) / d,
    z = ((b.x - a.x) * w) / d;
  const pt = (p: Point, k: number): P => {
    const q = shift(p, x * k, z * k);
    return xyz(q, base(q) + delta);
  };
  g.quad(pt(a, -1), pt(a, 1), pt(b, 1), pt(b, -1), color, kind, -w, w, 0, d);
}
function road(g: Geometry, a: Point, b: Point, r: number, mark = false) {
  const deck = (p: Point) => streetGrade(p.z),
    length = distance(a, b);
  ribbon(g, a, b, r, 10, ink, deck, 0.016);
  if (!mark) return;
  const x = (a.z - b.z) / length,
    z = (b.x - a.x) / length;
  for (const j of [-1, 1]) {
    for (const [l, c] of [
      [0.12, copper],
      [r - 0.24, trim],
    ] as [number, P][]) {
      const offset = (p: Point, t: number): P =>
        xyz(shift(p, x * j * (l + t), z * j * (l + t)), deck(p) + 0.028);
      g.quad(offset(a, 0), offset(b, 0), offset(b, 0.133), offset(a, 0.133), c);
    }
    for (let t = 0; t < length - 1; t += 8) {
      const point = (f: number, u: number): P => {
        const p = between(a, b, Math.min((t + f) / length, 1));
        return xyz(shift(p, x * j * u, z * j * u), deck(p) + 0.024);
      };
      g.quad(point(0, 4), point(4, 4), point(4, 4.145), point(0, 4.145), slate);
    }
  }
}
// Split at the bends in the bank before locating the foot and top of the ramp.
// A path may climb across its width as well as along its direction of travel.
const gradeCuts = [
  (p: Point) => p.z + 400,
  (p: Point) => p.z + 480,
  (p: Point) => p.z + 580,
  (p: Point) => p.x - lip(p.z) + 8,
  (p: Point) => p.x - lip(p.z),
];
function parkPath(g: Geometry, corners: Point[], band = 0) {
  if (corners.length < 3) return;
  if (band < gradeCuts.length) {
    const cut = gradeCuts[band];
    const low: Point[] = [],
      high: Point[] = [];
    for (const [i, a] of corners.entries()) {
      const b = corners[(i + 1) % corners.length],
        x = cut(a),
        y = cut(b);
      if (x <= 0) low.push(a);
      if (x >= 0) high.push(a);
      if (x * y < 0) {
        const at = between(a, b, x / (x - y));
        low.push(at);
        high.push(at);
      }
    }
    parkPath(g, low, band + 1);
    parkPath(g, high, band + 1);
    return;
  }
  const v = corners.map((p) => xyz(p, height(p) + 0.045));
  for (let i = 1; i < v.length - 1; i += 2)
    g.quad(v[0], v[i], v[i + 1], v[i + 2] ?? v[0], slate, 9);
}
function walkways(g: Geometry) {
  landscapedGround(g);
  for (let i = 1; i < zhongshan.length; i++) {
    const a = zhongshan[i - 1],
      b = zhongshan[i];
    if (a.z === -752) continue;
    road(g, a, b, a.z < -620 ? 7 : 10.8, true);
  }
  for (const [name, x, z, bx, bz, w] of streets)
    if (name !== '南京东路') road(g, { x, z }, { x: bx, z: bz }, w / 2);
  const grade = (p: Point) => streetGrade(p.z);
  for (const { type, a, b, length, radius, dx, dz } of paths as Way[]) {
    if (type === 'bridge' || type === 'terrace') continue;
    if (type === 'crossing') {
      for (let j = 0; j < length - 0.45; j += 1.11) {
        ribbon(
          g,
          between(a, b, j / length),
          between(a, b, (j + 0.5) / length),
          radius,
          58,
          trim,
          grade,
          0.048,
        );
      }
    } else if (type === 'pedestrian') {
      ribbon(g, a, b, radius + 0.98, 9, [0.38, 0.32, 0.31], grade, 0.055);
      for (const k of [-1, 1]) {
        const d = (k * 5.8) / length;
        g.beam(
          xyz(shift(a, dz * d, -dx * d), 0.056),
          xyz(shift(b, dz * d, -dx * d), 0.056),
          0.08,
          copper,
          0.06,
        );
      }
    } else if (type === 'park') {
      // The plaza and staircase already have paving in shoreMesh. A second
      // wide strip across the incline would float over the people below it.
      const n = Math.max(1, Math.ceil(length / 3.4));
      const point = (i: number, side: number) =>
        shift(between(a, b, i / n), (-dz * side * radius) / length, (dx * side * radius) / length);
      for (let i = 0; i < n; i++)
        parkPath(g, [point(i, -1), point(i, 1), point(i + 1, 1), point(i + 1, -1)]);
    }
  }
  for (const p of streetLights) {
    g.offset = height(p);
    g.lamp(p.x, p.z, false);
  }
  for (const p of lamps) {
    g.offset = height(p);
    g.lamp(p.x, p.z);
  }
  for (const p of seats) {
    const { x, z } = p;
    g.offset = height(p);
    for (const k of [-0.9, 0.9]) {
      g.box(x, 0.24, z + k, 0.46, 0.49, 0.082, steel);
      g.box(x - 0.31, 0.55, z + k, 0.077, 1.05, 0.068, steel);
    }
    for (let i = 0; i < 4; i++) g.box(x - 0.21 + i * 0.145, 0.49, z, 0.132, 0.067, 2.35, timber);
    for (let i = 0; i < 3; i++) g.box(x - 0.304, 0.69 + 0.135 * i, z, 0.067, 0.12, 2.37, timber);
  }
  g.offset = 0;
}
function waibaidu(g: Geometry) {
  const d = bridgeLength,
    c = bridgeCos,
    s = bridgeSin,
    y = bridgeGrade;
  const pt = (t: number, k: number, h = 0): P => [
    -420.5 + c * t - s * k,
    y(t) + h,
    -648 + s * t + c * k,
  ];
  for (const start of [0, d / 2]) {
    const end = start + d / 2;
    g.quad(pt(start, -7), pt(end, -7), pt(end, 7), pt(start, 7), ink, 10, -7, 7, 0, d / 2);
    g.beam(pt(start, 0, -0.64), pt(end, 0, -0.64), 21.2, [0.145, 0.143, 0.16], 1.13);
    for (const sign of [-1, 1]) {
      const col = scale(bridgePaint, 0.84);
      const p = (t: number, h: number, k = 7.03) => pt(t, k * sign, h);
      g.quad(
        p(start, 0.083, 7),
        p(end, 0.083, 7),
        p(end, 0.083, 10.6),
        p(start, 0.083, 10.6),
        [0.37, 0.283, 0.22],
        57,
        start,
        end,
        0,
        3.6,
      );
      g.beam(p(start, 0.22), p(end, 0.22), 0.51, col, 0.49);
      g.beam(p(start, 0.33, 10.48), p(end, 0.33, 10.48), 0.25, steel, 0.5);
      g.beam(p(start, 1.26, 10.48), p(end, 1.26, 10.48), 0.13, copper, 0.11);
      g.quad(
        p(start, 1.23, 10.48),
        p(end, 1.23, 10.48),
        p(end, 0.49, 10.48),
        p(start, 0.49, 10.48),
        steel,
        13,
        0,
        d / 2,
        0,
        0.74,
      );
      g.beam(p(start, -0.54, 10.58), p(end, -0.54, 10.58), 0.07, [1.91, 1.08, 0.39], 0.16);
      const crest = (f: number) => 0.5 + 8.45 * (1 - (f * 2 - 1) ** 2);
      for (let j = 0; j < 12; j++) {
        const t = mix(start, end, j / 12),
          u = mix(start, end, (j + 1) / 12),
          a = crest(j / 12),
          b = crest((j + 1) / 12);
        g.beam(p(t, a), p(u, b), 0.55, bridgePaint, 0.48, 20);
        g.beam(p(t, a + 0.27), p(u, b + 0.27), 0.123, [1.63, 0.98, 0.45], 0.052);
        g.beam(p(t, a - 0.23), p(u, b - 0.23), 0.623, scale(bridgePaint, 0.64), 0.079);
        g.beam(p(t, 0.24), p(t, a), 0.33, col, 0.33, 20);
        g.beam(p(t, 0.23), p(u, b), 0.219, col, 0.219, 20);
        g.beam(p(t, a), p(u, 0.23), 0.193, col, 0.193, 20);
        g.beam(p(t - 0.39, 0.719, 7.268), p(t + 0.39, 0.719, 7.268), 0.086, bridgePaint, 0.53, 20);
        g.beam(p(t, 0.495, 7.27), p(u, 0.495, 7.27), 0.057, [1.74, 0.89, 0.278], 0.047);
        g.beam(
          p(t - 0.32, a, 7.307),
          p(t + 0.32, a, 7.307),
          0.064,
          scale(bridgePaint, 0.84),
          0.62,
          20,
        );
        g.beam(p(t, 0.16, 10.48), p(t, 1.3, 10.48), 0.151, steel);
        if (j >= 3 && j <= 9 && sign === 1) {
          g.beam(p(t, a, -7), p(t, a), 0.337, col);
          if (j < 9) {
            g.beam(p(t, a, -7), p(u, b), 0.192, col);
            g.beam(p(t, a), p(u, b, -7), 0.192, col);
          }
        }
      }
    }
  }
  for (const t of [0, d / 2, d]) {
    const [x, , z] = pt(t, 0);
    g.beam(pt(t, -10.6, -2.55), pt(t, 10.6, -2.55), 3.9, stone, 3.3);
    for (const j of [-1, 1])
      g.ring(x - s * j * 10, z + c * j * 10, -3.1, y(t) - 0.58, 2.1, 2, stone, 10);
  }
}
// The pier follows the shore rather than looking at the player.
function wharf(g: Geometry) {
  const p = (across: number, along: number, y: number): P => [
    -118 + 0.74 * across + 0.673 * along,
    y,
    491 - 0.673 * across + 0.74 * along,
  ];
  for (let i = 0; i < 6; i++) {
    const a = -19 + i * 7;
    g.beam(p(3, a, -2.08), p(15, a, -2.08), 4.6, steel, 1.25);
    g.beam(p(2, a, -1.39), p(18, a, -1.39), 5.6, stone, 0.27);
  }
  for (const k of [-1, 1]) {
    g.beam(p(-4, 12 * k, 3.21), p(14, 12 * k, -0.97), 3.31, stone, 0.45);
    for (const r of [10.5, 13.5])
      g.beam(p(-4, r * k, 4.13), p(14, r * k, -0.09), 0.076, steel, 0.07);
  }
  for (const u of [14.4, 20.6]) {
    g.quad(p(u, -21, -1.48), p(u, 22, -1.48), p(u, 22, 3), p(u, -21, 3), [0.074, 0.12, 0.161]);
    for (let i = -21; i < 22; i += 3.3) {
      g.beam(p(u, i, -1.48), p(u, i, 3.21), 0.14, white);
      g.beam(p(u + 0.22, i, 2.76), p(u + 0.22, i + 3, 2.76), 0.53, [1.56, 0.92, 0.37], 0.14);
    }
  }
  g.beam(p(17.3, -22, -1.86), p(17.3, 23, -1.86), 8.4, steel, 1.23);
  g.beam(p(17.3, -22, 3.18), p(17.3, 23, 3.18), 8.62, [0.37, 0.381, 0.42], 0.44);
  for (let i = -1; i <= 1; i++)
    g.beam(p(17.3, 22 * i, -1.38), p(17.3, 22 * i, 3.18), 6.3, [0.47, 0.433, 0.32], 4.52);
  // Entrance canopy on the landward side.
  for (const k of [-1, 1]) {
    const a = p(-3, 4 * k, 3.1);
    g.beam(a, p(-3, 4 * k, 6.68), 0.14, steel);
  }
  g.beam(p(-1, -5, 6.86), p(-1, 5, 6.86), 5.43, steel, 0.42);
  g.beam(p(-3.71, -4.9, 6.75), p(-3.71, 4.9, 6.75), 0.08, [1.52, 0.88, 0.35], 0.093);
}
// The signal station has a two-storey arcade below a banded mast tower.
function signalStation(g: Geometry, x: number, z: number) {
  const red: P = [0.577, 0.24, 0.149],
    cream: P = [0.805, 0.717, 0.565],
    warm: P = [1.085, 0.805, 0.434];
  const trim: P = [0.296, 0.153, 0.097],
    glass: P = [0.267, 0.224, 0.192];
  const w = 5.65,
    l = 9.5;
  g.box(x, 4, z, w * 2, 8, l * 2, cream);
  for (let j = 0; j < 9; j++)
    g.box(x, 0.68 + 0.852 * j, z, w * 2 + 0.065, 0.326, l * 2 + 0.065, red);
  for (const y of [0.18, 3.73, 4.12, 7.86])
    g.box(x, y, z, w * 2 + 0.51, 0.22, l * 2 + 0.4, y === 3.73 ? trim : stone);
  for (const k of [-1, 1]) {
    for (const side of [true, false]) {
      const m = side ? 5 : 3,
        edge = side ? l : w,
        step = (edge * 2) / m;
      const p = (u: number, y: number, r = 0.065): P =>
        side ? [x + (w + r) * k, y, z + u] : [x + u, y, z + (l + r) * k];
      for (let i = 0; i <= m; i++) {
        const a = i * step - edge;
        g.beam(p(a, 0, 0.19), p(a, 4.45), 0.38, cream);
        g.beam(p(a, 4.45), p(a, 8.35), 0.286, cream);
        if (i === m) continue;
        const mid = a + step * 0.5;
        for (const level of [0, 1]) {
          const lo = level ? 4.81 : 0.72,
            hi = level ? 7.35 : 3.04,
            fill = i % 2 === 0 ? warm : glass;
          g.quad(
            p(mid - 0.98, lo),
            p(mid + 0.98, lo),
            p(mid + 0.98, hi),
            p(mid - 0.98, hi),
            fill,
            6,
          );
          g.beam(p(mid - 1.18, lo - 0.06, 0.19), p(mid + 1.18, lo - 0.06, 0.19), 0.19, stone);
          for (const t of [-1, 0, 1])
            g.beam(p(mid + t, lo, 0.13), p(mid + t, hi, 0.13), t === 0 ? 0.068 : 0.135, trim);
          for (const y of [hi - 0.56, hi])
            g.beam(p(mid - 1, y, 0.14), p(mid + 1, y, 0.14), 0.083, trim);
        }
        const arch = (i: number, r: number, d: number) =>
          p(mid + Math.cos((i * Math.PI) / 8) * r, 7.35 + Math.sin((i * Math.PI) / 8) * r, d);
        for (let j = 0; j < 8; j++) {
          g.quad(
            p(mid, 7.35, 0.082),
            arch(j, 0.983, 0.082),
            arch(j + 1, 0.983, 0.082),
            p(mid, 7.35, 0.082),
            warm,
            6,
          );
          g.quad(
            arch(j, 1.268, 0.134),
            arch(j + 1, 1.268, 0.134),
            arch(j + 1, 0.944, 0.134),
            arch(j, 0.944, 0.134),
            j % 2 ? cream : red,
          );
          if (!(j % 2)) g.beam(p(mid, 7.35, 0.1), arch(j, 0.98, 0.132), 0.052, trim);
        }
      }
    }
  }
  // Each radius follows the same taper so the decorative courses remain
  // on the wall, without intersecting or floating away from the masonry.
  const r = (y: number) => 3.976 - (y - 8) * 0.058;
  g.ring(x, z, 7.9, 27.6, r(7.9), r(27.6), cream, 24);
  for (let y = 8.13; y < 27.4; y += 0.859)
    g.ring(x, z, y, y + 0.298, r(y) + 0.018, r(y + 0.298) + 0.018, red, 24);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const q = (d: number, y: number, s = 0): P => [
      x + Math.cos(a) * d - Math.sin(a) * s,
      y,
      z + Math.sin(a) * d + Math.cos(a) * s,
    ];
    g.beam(q(4.513, 8), q(3.967, 13.341), 0.405, cream);
    g.beam(q(3.967, 13.341), q(2.913, 27.6), 0.276, cream);
    for (let j = 0; j < 4; j++) {
      const y = 10.6 + 4.22 * j,
        d = r(y) + 0.2;
      g.quad(
        q(d, y, -0.391),
        q(d, y, 0.391),
        q(d - 0.035, y + 1.58, 0.391),
        q(d - 0.035, y + 1.58, -0.391),
        trim,
        6,
      );
      g.quad(
        q(d + 0.014, y + 0.12, -0.289),
        q(d + 0.014, y + 0.12, 0.289),
        q(d - 0.021, y + 1.443, 0.289),
        q(d - 0.021, y + 1.443, -0.289),
        j % 3 === 1 ? glass : warm,
        6,
      );
      g.beam(q(d + 0.05, y + 0.036, -0.49), q(d + 0.05, y + 0.036, 0.49), 0.117, cream);
    }
  }
  const ledge = (lo: number, hi: number, r1: number, r2: number, c: P) => {
    g.ring(x, z, lo, hi, r1, r2, c, 24);
    g.ring(x, z, lo, lo - 0.008, r1, 0.002, scale(c, 0.67), 24);
    g.ring(x, z, hi, hi + 0.008, r2, 0.002, c, 24);
  };
  ledge(27.33, 28.46, 2.95, 3.94, cream);
  ledge(28.42, 28.76, 4, 4, red);
  ledge(28.73, 31.69, 2.88, 2.88, trim);
  ledge(31.59, 31.94, 3.47, 3.47, cream);
  ledge(31.93, 32.22, 3.71, 3.71, red);
  ledge(32.2, 35.61, 2.416, 2.416, warm);
  ledge(35.55, 35.94, 3.049, 3.06, trim);
  ledge(35.93, 36.8, 3.05, 0.77, stone);
  for (let i = 0; i < 16; i++) {
    const q = (n: number, y: number, r: number): P => [
      x + r * Math.cos((n * Math.PI) / 8),
      y,
      z + r * Math.sin((n * Math.PI) / 8),
    ];
    g.beam(q(i, 28.73, 3.81), q(i, 29.76, 3.81), 0.074, steel);
    for (const y of [29.21, 29.76]) g.beam(q(i, y, 3.81), q(i + 1, y, 3.81), 0.069, steel);
    g.beam(q(i, 28.74, 2.86), q(i, 31.59, 2.86), 0.364, cream);
    g.beam(q(i, 32.22, 2.417), q(i, 35.61, 2.418), 0.194, trim);
  }
  g.beam([x, 36.66, z], [x, 48, z], 0.162, steel);
  for (const [y, d] of [
    [42, 3.67],
    [45, 2.203],
  ]) {
    g.beam([x - d, y, z], [x + d, y, z], 0.129, steel);
    for (const k of [-1, 1]) g.beam([x + k * d, y, z], [x, 47.35, z], 0.045, steel);
  }
  g.ring(x, z, 47.73, 48.019, 0.124, 0.11, [1.35, 0.079, 0.032]);
}
function statues(g: Geometry) {
  const light: P = [0.78, 0.74, 0.66],
    base: P = [0.25, 0.215, 0.22];
  for (const { x, z, kind } of fixtures) {
    g.offset = height({ x, z });
    if (kind === 'obelisk') {
      for (let j = 0; j < 5; j++) {
        const r = 13.24 - j * 0.54;
        g.ring(x, z, 0.21 * j, 0.21 * j + 0.214, r, r, stone, 30);
        g.ring(x, z, 0.21 * j + 0.214, 0.21 * j + 0.214, r, 0.001, scale(stone, 1.16), 30);
      }
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        const p = (u: number, v: number, y: number): P => [
          x + Math.cos(a) * u + Math.sin(a) * v,
          y,
          z + Math.sin(a) * u - Math.cos(a) * v,
        ];
        for (const k of [-1, 1]) {
          g.quad(
            p(10.1, 2.96 * k, 1),
            p(3.34, 2.06 * k, 15),
            p(1.49, 0.41 * k, 15),
            p(7.2, 0.91 * k, 1),
            scale(light, 0.84 + 0.12 * k),
          );
          g.quad(
            p(3.34, 2.06 * k, 15),
            p(2.53, 1.93 * k, 60),
            p(0.7, 0.39 * k, 57),
            p(1.49, 0.41 * k, 15),
            scale(light, 0.73 + 0.19 * k),
          );
        }
        g.quad(p(10.1, 2.96, 1), p(3.34, 2.06, 15), p(3.34, -2.06, 15), p(10.1, -2.96, 1), light);
        g.quad(p(3.34, 2.06, 15), p(2.53, 1.93, 60), p(2.53, -1.93, 60), p(3.34, -2.06, 15), light);
        g.quad(
          p(7.2, 0.91, 1),
          p(1.49, 0.41, 15),
          p(1.49, -0.41, 15),
          p(7.2, -0.91, 1),
          scale(light, 0.58),
        );
        g.beam(p(3.35, 0, 15), p(2.54, 0, 60), 0.085, [1.25, 1.02, 0.69], 0.063);
      }
    } else if (kind === 'tower') {
      signalStation(g, x, z);
    } else if (kind === 'bull') {
      financialBull(g, x, z);
    } else {
      g.box(x, 0.42, z, 3.9, 0.85, 4.1, base);
      g.box(x, 2.1, z, 2.68, 2.8, 2.9, base);
      g.box(x, 3.64, z, 2.9, 0.29, 3.17, stone);
      const patina: P = [0.37, 0.297, 0.189];
      for (const k of [-1, 1]) {
        g.beam([x + k * 0.24, 3.78, z + k * 0.28], [x, 5.66, z + k * 0.19], 0.38, patina);
        g.beam([x, 6.88, z + k * 0.51], [x + k * 0.24, 5.54, z + k * 0.61], 0.325, patina);
      }
      g.ring(x, z, 4.72, 5.04, 0.72, 0.69, patina, 16);
      g.ring(x, z, 5.04, 6.28, 0.69, 0.528, patina, 16);
      g.ring(x, z, 6.28, 6.81, 0.528, 0.625, patina, 16);
      for (let j = 0; j < 5; j++)
        g.ring(
          x + 0.61,
          0.02 + z,
          5.93 + j * 0.177,
          6.006 + j * 0.177,
          0.038,
          0.048,
          [0.61, 0.443, 0.219],
          6,
        );
      g.ring(x, z, 6.81, 7.06, 0.617, 0.2, patina);
      g.ring(x + 0.07, z, 6.97, 7.48, 0.245, 0.328, patina, 12);
      g.ring(x + 0.07, z, 7.48, 7.69, 0.33, 0.171, patina);
      g.ring(x + 0.07, z, 7.681, 7.774, 0.188, 0.008, patina, 10);
    }
  }
  g.offset = 0;
}
export function quays() {
  const g = new Geometry();
  shoreMesh(g, riverbank, 0);
  shoreMesh(g, northQuay, 1);
  shoreMesh(g, eastBank, 2);
  walkways(g);
  waibaidu(g);
  wharf(g);
  statues(g);
  furniture(g);
  return g;
}
