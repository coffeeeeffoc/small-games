import neighbourhood from './surroundings.json' with { type: 'json' };
import { eastBank } from './quays.ts';
import { Geometry, type P, type Point, white, copper, scale, xyz, shift } from './street.ts';
import { towers, mix } from './trail.mjs';

// Orthogonal UV coordinates measured on the source photography plates. Each
// wall has an independent footprint, depth and return; no panorama follows the eye.
const bund: [number, number, number, number, number][] = [
  [22, 1, 69, 197, 304],
  [22, 83, 422, 162, 304],
  [22, 441, 621, 146, 304],
  [22, 633, 704, 199, 304],
  [22, 714, 778, 199, 304],
  [21, 3, 79, 177, 298],
  [21, 90, 160, 188, 298],
  [21, 169, 234, 186, 298],
  [21, 343, 479, 140, 298],
  [21, 510, 621, 166, 298],
  [21, 637, 733, 168, 298],
  [21, 307, 338, 192, 298],
  [21, 372, 453, 114, 298],
  [23, 23, 119, 110, 197],
  [21, 510, 621, 150, 298],
  [22, 202, 321, 188, 304],
];
const sideTone: P = [0.76, 0.78, 0.87],
  edge: P = [0.8, 0.582, 0.37];
function wall(
  g: Geometry,
  a: Point,
  b: Point,
  lo: number,
  h: number,
  slot: number,
  tint: P = white,
  flip = false,
) {
  const [tex, l, r, t, f] = bund[slot];
  g.quad(
    xyz(a, h),
    xyz(b, h),
    xyz(b, lo),
    xyz(a, lo),
    tint,
    tex,
    (flip ? r : l) / 780,
    (flip ? l : r) / 780,
    t / 312,
    f / 312,
  );
}
function frontage(
  g: Geometry,
  x: number,
  z: number,
  bx: number,
  bz: number,
  d: number,
  h: number,
  slot: number,
  returns = 0,
  tint = white,
) {
  const a = { x, z },
    b = { x: bx, z: bz },
    w = Math.hypot(bx - x, bz - z),
    c = (bx - x) / w,
    s = (bz - z) / w;
  const at = (u: number, v: number) => shift(a, u * c + s * v, u * s - c * v);
  const p = (u: number, y: number, v = 0): P => xyz(at(u, v), y);
  const fluted = slot === 1 || slot === 2 || slot === 9;
  wall(g, a, b, -0.2, h, slot, tint);
  for (const k of [0, w]) {
    const parts = Math.ceil(d / (slot === 8 ? 24 : 34));
    for (let i = 0; i < parts; i++) {
      const beg = at(k, (i * d) / parts),
        end = at(k, ((i + 1) * d) / parts);
      wall(g, beg, end, -0.2, h, returns || [3, 10, 11, 6][i % 4], sideTone, k > 0);
    }
    g.beam(p(k, h - 0.58), p(k, h - 0.58, d), 0.5, scale(edge, 0.62), 0.52);
  }
  wall(g, at(0, d), at(w, d), -0.2, h, returns || 0, sideTone);
  g.quad(p(0, h), p(w, h), p(w, h, d), p(0, h, d), [0.22, 0.19, 0.2]);

  const shops = z < -145 && z > -254 && w > 48;
  const row = slot === 8 ? 1 : 0;
  const facade = (u: number, v: number, lo: number, hi: number, m: number, left = 0, right = 1) => {
    const [top, bottom] = [
      [0.003, 0.337],
      [0.346, 0.662],
      [0.671, 0.998],
    ][m];
    g.quad(
      p(u, hi, -0.09),
      p(v, hi, -0.09),
      p(v, lo, -0.09),
      p(u, lo, -0.09),
      white,
      25,
      left,
      right,
      top,
      bottom,
    );
  };
  if (z === -788) {
    facade(0, w, 0.04, h, 0);
    for (const k of [0.25, 0.5, 0.75]) {
      const m = w * k;
      for (const j of [6.8, 11.7, 16.34]) {
        g.beam(p(m - 1.61, j, -0.57), p(m + 1.61, j, -0.57), 1.16, [0.301, 0.242, 0.183], 0.22);
        g.beam(p(m - 1.61, j + 0.91, -1.02), p(m + 1.61, j + 0.91, -1.02), 0.078, edge);
      }
    }
  } else if (fluted) {
    facade(0, w, 0.04, h * 0.76, 1, slot === 2 ? 0.24 : 0, slot === 2 ? 0.76 : 1);
  } else if (!shops && slot !== 8 && (slot === 0 || slot === 5 || slot === 10)) {
    facade(0, w, 0.03, h * 0.55, 2, 0.03, 0.97);
  }
  const trimShop = (u: number, v: number, t: number, m: number) => {
    const y = m === 0 ? 6.45 : 5.55;
    g.quad(
      p(u, y, -0.105),
      p(v, y, -0.105),
      p(v, 0.04, -0.105),
      p(u, 0.04, -0.105),
      [0.89, 0.86, 0.87],
      24,
      0,
      1,
      (1 + 341 * m) / 1024,
      (338 + 341 * m) / 1024,
    );
    if (m === 2) {
      g.quad(
        p(u, 5.37, -0.145),
        p(v, 5.37, -0.145),
        p(v, 4.61, -0.84),
        p(u, 4.61, -0.84),
        [0.35, 0.067, 0.066],
      );
      g.beam(p(u, 4.57, -0.84), p(v, 4.57, -0.84), 0.06, copper, 0.077);
    } else if (m === 1) {
      g.beam(
        p(mix(u, v, 0.4), 4.56, -0.77),
        p(mix(u, v, 0.6), 4.56, -0.77),
        1.48,
        [0.25, 0.174, 0.12],
        0.39,
      );
      g.beam(
        p(mix(u, v, 0.4), 4.34, -1.44),
        p(mix(u, v, 0.6), 4.34, -1.44),
        0.12,
        [1.32, 0.87, 0.39],
        0.065,
      );
    }
  };
  const sections = Math.max(1, Math.round(w / 23));
  if (z !== -788 && (shops || slot === 8 || slot === 7))
    for (let j = 0; j < sections; j++) {
      const n = shops ? [1, 2, 0, 2, 1, 2, 0][(j + (x === -449 ? 2 : 0)) % 7] : row;
      if (shops && (j + (x === -449 ? 1 : 0)) % 3 === 1)
        facade((w * j) / sections, (w * (j + 1)) / sections, 0.03, 11.9, 2, 0.17, 0.832);
      else trimShop((w * j) / sections, (w * (j + 1)) / sections, h, n);
    }
  // Cornices, illuminated sills and piers cast distinct silhouettes when walking past.
  for (const y of [0.23, h * 0.274, h - 0.22]) {
    g.beam(
      p(-0.18, y),
      p(w + 0.18, y),
      0.72,
      scale(edge, y < 1 ? 0.49 : 0.91),
      y < 1 ? 0.52 : 0.36,
    );
    if (y > 1) g.beam(p(0, y - 0.3, -0.19), p(w, y - 0.3, -0.19), 0.091, [1.39, 0.86, 0.36], 0.07);
  }
  if (fluted) {
    const cols =
      slot === 1
        ? [0.309, 0.38, 0.455, 0.556, 0.625, 0.696]
        : slot === 2
          ? [0.135, 0.255, 0.372, 0.49, 0.605, 0.72, 0.837]
          : [0.29, 0.415, 0.58, 0.71];
    for (const frac of cols) {
      const u = w * frac,
        v = at(u, -0.04),
        lo = h * 0.295,
        hi = h * (slot === 1 ? 0.74 : 0.8),
        r = slot === 1 ? 0.77 : 0.47;
      g.ring(v.x, v.z, lo, hi, r, r * 0.81, [0.69, 0.495, 0.346], 9);
      g.ring(v.x, v.z, lo - 0.32, lo + 0.4, r * 1.15, r * 1.07, edge, 8);
      g.ring(v.x, v.z, hi - 0.5, hi + 0.23, r * 0.84, r * 1.36, edge, 8);
    }
  }
  for (const u of [0, w]) {
    g.beam(p(u, 0.45), p(u, h - 0.38), 0.51, scale(edge, 0.72));
  }
  if (slot === 1 || slot === 2 || slot === 8) {
    for (let i = 0; i < 4; i++)
      g.beam(
        p(0.29 * w, 0.055 + i * 0.08, -1.6 + i * 0.35),
        p(0.71 * w, 0.055 + i * 0.08, -1.6 + i * 0.35),
        0.53,
        scale(edge, 0.48),
        0.175,
      );
  }
  return { p, at, w };
}
// x/z coordinates of the southeast and northeast corners, depth, height in
// metres, front and side. South to north, keeping each cross-street open.
export const blocks: number[][] = [
  [-284, 407, -296, 368, 40, 30, 10, 10],
  [-297, 367, -308, 331, 50, 26, 7, 3],
  [-312, 328, -324, 303, 67, 26, 5, 3],
  [-339, 292, -349, 270, 62, 29, 6, 6],
  [-351, 268, -369, 235, 46, 22, 0, 0],
  [-369, 223, -381, 197, 25, 24, 7, 5],
  [-391, 194, -397, 166, 19, 16, 6, 3],
  [-407, 154, -417, 72, 65, 30, 1, 10],
  [-421, 59, -425, 23, 28, 35, 2, 10],
  [-422, 2, -426, -21, 54, 35, 10, 3],
  [-426, -23, -431, -50, 45, 22, 0, 4],
  [-431, -51, -437, -85, 45, 23, 6, 7],
  [-436, -97, -439, -115, 47, 28, 4, 10],
  [-439, -120, -443, -137, 49, 35, 11, 11],
  [-445, -142, -447, -172, 48, 26, 5, 7],
  [-448, -181, -449, -198, 88, 30, 7, 10],
  [-448, -222, -446, -246, 127, 46, 8, 11],
  [-443, -262, -439, -290, 47, 53, 9, 11],
  [-437, -294, -433, -321, 68, 31, 5, 10],
  [-430, -322, -427, -341, 33, 26, 6, 7],
  [-425, -345, -419, -397, 51, 27, 10, 3],
  [-421, -414, -419, -433, 54, 28, 4, 4],
  [-419, -436, -418, -458, 60, 21, 7, 7],
  [-423, -466, -437, -539, 70, 46, 10, 11],
  [-523, -574, -530, -605, 44, 14, 3, 3],
  // Zhongshan No. 2 Road and the block behind the Jinling Road landing.
  [-237, 469, -253, 456, 19, 34, 6, 7],
  [-222, 486, -231, 477, 37, 29, 4, 6],
  [-185, 565, -178, 533, 45, 39, 9, 5],
  [-129, 586, -138, 575, 36, 28, 0, 11],
  [-66, 661, -123, 595, 37, 43, 5, 3],
  [-26, 707, -46, 684, 24, 19, 4, 3],
];
function historic(g: Geometry) {
  for (const [x, z, bx, bz, d, h, t, r] of blocks) {
    if (t === 8 || z === -181 || z === 154) continue;
    frontage(g, x, z, bx, bz, d, h, t, r);
  }
  // The long side of the Sassoon House runs diagonally along Nanjing Road.
  frontage(g, -448, -222, -446, -246, 12, 46, 8, 11);
  frontage(g, -579, -195, -448, -222, 33, 36, 10, 11);
  frontage(g, -448, -181, -449, -198, 6, 30, 7, 10);
  frontage(g, -449, -198, -538, -178, 18, 30, 10, 7);
  frontage(g, -541, -178, -590, -165, 23, 24, 0, 11);
  // The east extension continues via Sichuan Middle Road and Jiangxi
  // Middle Road. Keep both side streets open and trim shop lengths to fit.
  frontage(g, -593, -164, -630, -153, 31, 26, 10, 3);
  frontage(g, -641, -178, -582, -195, 28, 33, 7, 3);
  frontage(g, -711, -158, -657, -174, 22, 17, 7, 10);
  frontage(g, -751, -144, -712, -158, 26, 18, 10, 5);
  frontage(g, -650, -144, -687, -134, 37, 32, 7, 3);
  frontage(g, -699, -131, -745, -115, 30, 27, 10, 11);
  frontage(g, -766, -105, -804, -92, 24, 27, 10, 7);
  frontage(g, -849, -76, -895, -59, 29, 48, 7, 3);
  // The contemporary glazed mall beside Henan Middle Road.
  const nw = { x: -890, z: -87 },
    se = { x: -783, z: -126 };
  for (let i = 0; i < 13; i++) {
    const left = shift(nw, ((se.x - nw.x) * i) / 13, ((se.z - nw.z) * i) / 13);
    const right = shift(nw, ((se.x - nw.x) * (i + 1)) / 13, ((se.z - nw.z) * (i + 1)) / 13);
    const lo = 9.7;
    g.quad(
      xyz(left, 45),
      xyz(right, 45),
      xyz(right, lo),
      xyz(left, lo),
      [0.54, 0.58, 0.7],
      20,
      398 / 960,
      414 / 960,
      171 / 370,
      235 / 370,
    );
    g.quad(
      xyz(left, lo),
      xyz(right, lo),
      xyz(right, 0),
      xyz(left, 0),
      white,
      24,
      0.08 + (i % 6) * 0.132,
      0.21 + (i % 6) * 0.132,
      0.713,
      0.994,
    );
    g.beam(xyz(left, 0), xyz(left, 45), 0.45, [0.355, 0.356, 0.39]);
    for (const y of [lo, 17, 24, 31, 38, 45])
      g.beam(xyz(left, y), xyz(right, y), 0.28, [0.51, 0.5, 0.47], 0.24);
  }
  for (const [a, b] of [
    [nw, { x: -901, z: -119 }],
    [se, { x: -794, z: -158 }],
  ])
    wall(g, a, b, 0, 45, 5, sideTone);

  // Recessed roof lantern over the Art Deco setback.
  const x = -460,
    z = -234;
  for (const [lo, hi, r, r2, l, v, t, f] of [
    [35, 47, 16.4, 16.4, 342, 477, 136, 188],
    [47, 53, 13.1, 13.1, 368, 454, 112, 136],
    [53, 60, 10.7, 10.7, 377, 444, 80, 112],
    [60, 72, 9.6, 2, 381, 441, 32, 79],
    [72, 74, 2.3, 2.1, 405, 417, 23, 40],
  ]) {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.026,
        point = (k: number, y: number, radius: number): P => [
          x + radius * (Math.cos(a) - k * Math.sin(a)),
          y,
          z + radius * (Math.sin(a) + k * Math.cos(a)),
        ];
      g.quad(
        point(1, hi, r2),
        point(-1, hi, r2),
        point(-1, lo, r),
        point(1, lo, r),
        white,
        21,
        (l + (lo === 60 ? 16 : 0)) / 780,
        (v - (lo === 60 ? 16 : 0)) / 780,
        t / 312,
        f / 312,
      );
    }
  }
  g.beam([x, 73, z], [x, 77, z], 0.22, edge);
  // HSBC: peristyle and a separate bronze dome, set back from the street.
  frontage(g, -407, 154, -417, 72, 63, 30, 1, 10);
  const dome = [-440, 111];
  for (const [y, hi, r, r2, t, b] of [
    [30, 34, 16, 15, 140, 159],
    [34, 40, 13.5, 13, 121, 140],
    [40, 43, 13.9, 12, 108, 121],
    [43, 46, 12, 9, 100, 108],
    [46, 49, 9, 2.9, 94, 100],
    [49, 53, 3, 1.9, 74, 94],
    [53, 56, 2, 0.16, 60, 74],
  ]) {
    drum(
      g,
      dome[0],
      dome[1],
      y,
      hi,
      r,
      r2,
      22,
      [256 - r * 2.43, 256 + r * 2.43, t, b],
      16,
      [0.98, 0.97, 1.04],
    );
  }
  // Three stepped stages, a separate four-sided clock, and the lantern.
  for (const [y, h, w, l, r, t, b] of [
    [35, 41, 16, 493, 569, 124, 146],
    [41, 54, 11, 505, 556, 72, 124],
    [54, 59, 8, 510, 551, 52, 72],
    [59, 65, 5, 519, 542, 33, 52],
    [65, 68, 3, 522, 540, 18, 33],
  ]) {
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 - 0.12,
        point = (k: number, y: number): P => [
          -431 + w * 0.5 * (Math.cos(a) - k * Math.sin(a)),
          y,
          41 + w * 0.5 * (Math.sin(a) + k * Math.cos(a)),
        ];
      g.quad(
        point(1, h),
        point(-1, h),
        point(-1, y),
        point(1, y),
        white,
        22,
        l / 780,
        r / 780,
        t / 312,
        b / 312,
      );
      g.beam(point(1, h), point(-1, h), 0.47, edge, 0.42);
    }
  }
  g.beam([-431, 68, 41], [-431, 78, 41], 0.14, white);
  g.quad(
    [-431, 77, 41],
    [-430, 76, 37],
    [-430, 73.8, 37],
    [-431, 75, 41],
    white,
    22,
    530 / 780,
    543 / 780,
    6 / 312,
    14 / 312,
  );
  // Bank of China roof.
  for (let j = 0; j < 3; j++)
    g.ring(-457, -277, 52 + j * 3, 55.2 + j * 3, 20 - j * 3, 17 - j * 3, [0.216, 0.193, 0.165], 8);
}

// Works for elliptical rounds as well as a series of narrowing drum courses.
// UVs are azimuthal; the west-facing half receives the full texture.
function drum(
  g: Geometry,
  x: number,
  z: number,
  y: number,
  hi: number,
  r: number,
  r2: number,
  slot: number,
  uv: number[],
  n = 12,
  col = white,
  turn = 0,
) {
  const [l, u, t, b] = uv,
    w = slot === 20 ? 960 : 780,
    h = slot === 20 ? 370 : 312;
  const v = (a: number, k: number, rad: number): P => [
    x + rad * Math.cos(a),
    k,
    z + rad * Math.sin(a),
  ];
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * 2 * i) / n + turn,
      c = a + (Math.PI * 2) / n;
    const f = (s: number) => mix(l, u, 0.5 + 0.5 * Math.sin(s)) / w;
    g.quad(
      v(a, hi, r2),
      v(c, hi, r2),
      v(c, y, r),
      v(a, y, r),
      scale(col, 0.77 - 0.24 * Math.cos(a + 0.12)),
      slot,
      f(a),
      f(c),
      t / h,
      b / h,
    );
  }
}
const cold: P = [0.52, 0.62, 0.77];
function globe(
  g: Geometry,
  x: number,
  y: number,
  z: number,
  r: number,
  uv: number[],
  tone: P = white,
) {
  const n = 12;
  for (let i = 0; i < n; i++) {
    const a = (Math.PI * i) / n,
      b = (Math.PI * (i + 1)) / n;
    const v = (u: number) => mix(uv[2], uv[3], 0.5 + 0.5 * Math.cos(u));
    drum(
      g,
      x,
      z,
      y - r * Math.cos(a),
      y - r * Math.cos(b),
      r * Math.sin(a),
      r * Math.sin(b),
      20,
      [uv[0], uv[1], v(b), v(a)],
      24,
      tone,
    );
  }
}
function oriental(g: Geometry) {
  const [x, z] = towers.pearl;
  const pink: P = [1, 0.47, 0.58];
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3 + 0.1,
      c = Math.cos(a),
      s = Math.sin(a);
    const px = x + 11 * c,
      pz = z + 11 * s;
    drum(g, px, pz, 0, 261, 4.8, 4.8, 20, [307, 321, 122, 202], 8);
    const v = (d: number, y: number): P => [x + c * d, y, z + s * d];
    g.beam(v(50, 0), v(15, 87), 5.8, pink);
    g.beam(v(49, 0), v(14, 85), 1.3, [2, 0.62, 0.4], 7.2);
    for (let k = 0; k < 4; k++) {
      const q = v(26 + k * 6, 59 - k * 12);
      g.ring(q[0], q[2], q[1] - 2, q[1] + 2.3, 5, 4.8, pink);
    }
  }
  for (const y of [146, 184, 222]) drum(g, x, z, y, y + 6, 13.6, 13.6, 20, [306, 323, 166, 174]);
  globe(g, x, 93, z, 25, [296, 333, 196, 232], [1.2, 1.1, 1.16]);
  globe(g, x, 263, z, 22.5, [300, 330, 98, 124], [1.13, 1.09, 1.1]);
  drum(g, x, z, 280, 350, 7.8, 4.9, 20, [311, 319, 74, 99]);
  globe(g, x, 350, z, 8, [310, 320, 65, 76], white);
  for (const [y, h, r, r2, t, b] of [
    [357, 383, 4.4, 3.4, 48, 65],
    [383, 413, 2.5, 1.5, 31, 48],
    [413, 468, 1.34, 0.42, 9, 31],
  ]) {
    drum(g, x, z, y, h, r, r2, 20, [313, 317, t, b], 8);
    g.ring(x, z, y, y + 3, r + 2.1, r + 1.9, pink);
  }
  g.ring(x, z, 466, 469, 1.1, 1.1, [2.4, 0.41, 0.29]);
}
function skyscrapers(g: Geometry) {
  oriental(g);
  const [x, z] = towers.shanghai;
  for (let i = 0; i < 30; i++) {
    const t = i / 30,
      f = (i + 1) / 30;
    const v = (a: number, s: number): P => {
      const r = (51 - 24 * s) * (1 + 0.081 * Math.sin(3 * a));
      return [x + r * Math.cos(a + 2.055 * s), 632 * s, z + r * Math.sin(a + 2.055 * s)];
    };
    for (let j = 0; j < 18; j++) {
      const a = (2 * Math.PI * j) / 18,
        b = (2 * Math.PI * (j + 1)) / 18;
      const u = (v: number) => (621 + 10 * Math.sin(v + f * 2.055)) / 960;
      g.quad(
        v(a, f),
        v(b, f),
        v(b, t),
        v(a, t),
        scale(white, 0.9 - 0.14 * Math.cos(a + f * 2.055)),
        20,
        u(a),
        u(b),
        (253 - f * 220) / 370,
        (253 - t * 220) / 370,
      );
    }
  }
  const [jx, jz] = towers.maojin;
  for (const [lo, hi, r, r2] of [
    [0, 192, 39, 38],
    [192, 246, 36, 35],
    [246, 297, 32, 31],
    [297, 330, 28, 26],
    [330, 354, 24, 21],
    [354, 369, 18, 13],
    [369, 391, 8, 5],
    [391, 421, 2, 0.25],
  ]) {
    drum(
      g,
      jx,
      jz,
      lo,
      hi,
      r,
      r2,
      20,
      [507 - r * 0.44, 507 + r * 0.44, 272 - hi * 0.407, 272 - lo * 0.407],
      12,
    );
    g.ring(jx, jz, hi - 2, hi, r, r, edge, 12);
  }
  // SWFC has a physical trapezoid opening. Sight lines through the opening
  // change as the viewer rounds the river, exactly like the three main shafts.
  const [fx, fz] = towers.finance;
  for (const k of [-1, 1]) {
    const wall = (
      y: number,
      h: number,
      a: number,
      b: number,
      c: number,
      d: number,
      l: number,
      r: number,
      t: number,
      f: number,
    ) => {
      const p = (u: number, v: number): P => [fx + k * (29 - (12 * v) / 492), v, fz + u];
      g.quad(p(c, h), p(d, h), p(b, y), p(a, y), white, 20, l / 960, r / 960, t / 370, f / 370);
    };
    wall(0, 427, -36, 36, -31, 31, 542, 572, 108, 263);
    wall(427, 476, -31, -16, -31, -22, 542, 548, 89, 108);
    wall(427, 476, 16, 31, 22, 31, 567, 572, 89, 108);
    wall(476, 492, -31, 31, -31, 31, 542, 572, 85, 90);
    g.quad(
      [fx - 17, 492, fz + 31 * k],
      [fx + 17, 492, fz + 31 * k],
      [fx + 29, 0, fz + 36 * k],
      [fx - 29, 0, fz + 36 * k],
      cold,
      20,
      556 / 960,
      570 / 960,
      105 / 370,
      258 / 370,
    );
    g.beam([fx - 17, 492, fz + 31 * k], [fx - 29, 0, fz + 36 * k], 1.8, [0.5, 0.69, 1.4]);
  }
}
// Building centroids and heights are independent of the detail strips.
const glass = [
  [116, 144, 205, 260],
  [153, 182, 189, 256],
  [200, 224, 191, 264],
  [228, 242, 201, 270],
  [258, 278, 194, 267],
  [337, 373, 192, 270],
  [398, 414, 168, 242],
  [454, 481, 161, 240],
  [576, 601, 166, 244],
  [653, 678, 175, 244],
  [683, 704, 214, 268],
  [726, 754, 193, 265],
  [759, 773, 224, 271],
  [792, 812, 222, 274],
  [851, 865, 228, 272],
];
const district = [
  [938, -614, 188, 80, 68, 2],
  [1139, -586, 230, 62, 52, 8],
  [1362, -578, 216, 58, 44, 6],
  [853, -570, 90, 79, 57, 6],
  [668, -538, 62, 57, 62, 3],
  [793, -522, 76, 55, 56, 12],
  [361, -422, 50, 84, 41, 3],
  [698, -400, 25, 104, 76, 0],
  [1323, -398, 200, 59, 61, 11],
  [1056, -382, 162, 62, 54, 8],
  [365, -373, 60, 100, 42, 0],
  [1238, -346, 204, 60, 62, 1],
  [754, -289, 190, 52, 56, 1],
  [868, -257, 230, 57, 50, 4],
  [1312, -247, 171, 76, 71, 13],
  [1431, -216, 172, 61, 60, 5],
  [849, -171, 258, 68, 63, 9],
  [479, -138, 12, 50, 42, 10],
  [412, -99, 112, 72, 59, 4],
  [1390, -62, 168, 66, 61, 14],
  [326, -62, 105, 52, 34, 6],
  [240, -11, 45, 43, 38, 6],
  [739, -11, 260, 71, 56, 7],
  [401, 35, 53, 164, 94, 0],
  [651, 46, 250, 72, 65, 9],
  [765, 55, 31, 90, 108, 6],
  [549, 102, 155, 71, 46, 7],
  [412, 150, 162, 63, 69, 8],
  [810, 185, 69, 63, 61, 4],
  [547, 208, 182, 54, 51, 3],
  [503, 274, 185, 70, 52, 10],
  [1334, 303, 140, 60, 61, 0],
  [850, 322, 238, 53, 53, 7],
  [745, 325, 198, 76, 60, 2],
  [572, 334, 151, 63, 47, 11],
  [863, 428, 200, 84, 58, 8],
  [861, 545, 89, 112, 53, 12],
  [1357, 680, 87, 62, 45, 2],
  [1222, 705, 70, 72, 52, 0],
  [1159, 712, 70, 65, 64, 0],
  [-658, 495, 198, 74, 66, 5],
  [-717, 517, 119, 61, 66, 0],
  [-666, 196, 48, 61, 60, 13],
  [-895, -831, 46, 125, 72, 0],
  [-653, -466, 22, 53, 37, 4],
];
function glassBox(g: Geometry, x: number, z: number, h: number, w: number, d: number, k: number) {
  const [u, v, t, b] = glass[k];
  const a = x - w / 2,
    r = x + w / 2,
    n = z - d / 2,
    m = z + d / 2;
  const plate = (i: number, j: number, k: number, l: number, c: P) => {
    g.quad([i, h, j], [k, h, l], [k, 0, l], [i, 0, j], c, 20, u / 960, v / 960, t / 370, b / 370);
  };
  plate(a, n, a, m, white);
  plate(a, m, r, m, sideTone);
  plate(r, n, r, m, white);
  plate(a, n, r, n, scale(sideTone, 0.8));
  const glow: P = k % 3 ? [1, 0.77, 0.53] : [0.53, 0.68, 1];
  if (h > 68) g.beam([a, h, n], [a, h, m], 0.68, glow, 1.1);
  if (k === 10 || k === 5 || k === 4)
    g.box(x, h + 3.2, z, w * 0.84, 6.4, d * 0.84, scale(glow, 0.43));
}
function pudong(g: Geometry) {
  for (let i = 1; i < eastBank.length; i++) {
    const a = eastBank[i - 1],
      b = eastBank[i];
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 130);
    const p = (k: number, y: number): P => [mix(a.x, b.x, k / n), y, mix(a.z, b.z, k / n)];
    for (let k = 0; k < n; k++)
      g.quad(
        p(k, 8),
        p(k + 1, 8),
        p(k + 1, 0),
        p(k, 0),
        white,
        20,
        32 / 960,
        259 / 960,
        273 / 370,
        285 / 370,
      );
  }
  for (let i = 0; i < 38; i++) {
    const a = (i * 2 * Math.PI) / 38,
      b = ((i + 1) * 2 * Math.PI) / 38;
    const p = (u: number, y: number): P => [3100 * Math.cos(u), y, 3100 * Math.sin(u)];
    g.quad(
      p(a, 102 + 48 * Math.sin(i * 16)),
      p(b, 102 + 48 * Math.sin((i + 1) * 16)),
      p(b, -5),
      p(a, -5),
      [0.86, 0.88, 1.06],
      20,
      811 / 960,
      944 / 960,
      236 / 370,
      285 / 370,
    );
  }

  for (const b of district) glassBox(g, b[0], b[1], b[2], b[3], b[4], b[5]);
  // The convention centre, art museum, stepped waterfront and secondary skyline.
  const h = (
    x: number,
    z: number,
    bx: number,
    bz: number,
    y: number,
    l: number,
    r: number,
    t: number,
    b: number,
  ) => {
    g.quad(
      [x, y, z],
      [bx, y, bz],
      [bx, -0.8, bz],
      [x, -0.8, z],
      white,
      20,
      l / 960,
      r / 960,
      t / 370,
      b / 370,
    );
  };
  h(180, -345, 254, -222, 28, 364, 454, 245, 274);
  h(180, -345, 259, -386, 28, 364, 434, 245, 274);
  h(254, -222, 320, -237, 28, 364, 434, 245, 274);
  globe(g, 204, 22, -339, 22, [335, 376, 236, 273]);
  globe(g, 276, 22, -226, 24, [452, 488, 236, 273]);
  h(140, -176, 138, -69, 30, 610, 634, 240, 271);
  h(138, -69, 209, -76, 30, 610, 634, 240, 271);
  g.beam([140, 30, -176], [138, 30, -69], 4, [0.71, 0.62, 0.53], 3);
  // Distant blocks stay behind the surveyed buildings.
  for (let i = 0; i < 64; i++) {
    const x = 1590 + 301 * Math.sin(i * 12),
      z = -1423 + i * 47;
    glassBox(g, x, z, 82 + 85 * (1 + Math.sin(i * 56)), 87, 54, (i * 7) % glass.length);
  }
  for (let i = 0; i < 14; i++) {
    const z = 565 + i * 43;
    glassBox(g, -445 + 41 * i, z + 42, 56 + ((i * 67) % 90), 58, 49, (i * 4) % glass.length);
  }
  for (let i = 0; i < 30; i++) {
    const z = i * 56 - 858,
      x = -1210 + Math.cos(i * 7.16) * 82;
    glassBox(g, x, z, 50 + 46 * (1 + Math.cos(i * 12.3)), 66, 44, (i * 8) % glass.length);
  }
  skyscrapers(g);
}
// Stepped Art Deco tower. All sides use the same nine corners at each
// setback, otherwise a moving view can see sky through the corner seams.
export const broadwayFootprint = [
  [-458, -801],
  [-405, -792],
  [-396, -798],
  [-393, -812],
  [-399, -822],
  [-434, -828],
  [-453, -832],
  [-463, -825],
  [-466, -812],
];
function hongkou(g: Geometry) {
  const centre = { x: -429, z: -812 };
  for (const [lo, hi, width, depth, top, bottom] of [
    [0.4, 11, 1, 1, 0, 0],
    [11, 38, 1, 1, 112, 165],
    [38, 51, 0.716, 0.936, 89, 109],
    [51, 63, 0.502, 0.826, 63, 87],
    [63, 76, 0.296, 0.655, 43, 62],
  ]) {
    const corners = broadwayFootprint.map(([x, z]) => ({
      x: centre.x + (x - centre.x) * width,
      z: centre.z + (z - centre.z) * depth,
    }));
    for (const [i, a] of corners.entries()) {
      const b = corners[(i + 1) % corners.length];
      const length = Math.hypot(b.x - a.x, b.z - a.z);
      const base = lo < 1,
        span = base ? Math.min(0.49, length * 0.011) : Math.min(48 * width, length * 0.96) / 780;
      const centreU = base ? 0.5 : 78 / 780;
      const color = scale(white, i === 0 ? 1 : i < 4 ? 0.89 : 0.744);
      g.quad(
        xyz(a, hi),
        xyz(b, hi),
        xyz(b, lo),
        xyz(a, lo),
        color,
        base ? 25 : 23,
        centreU - span,
        centreU + span,
        base ? 0.673 : top / 312,
        base ? 0.997 : bottom / 312,
      );
      g.quad(xyz(a, hi), xyz(b, hi), xyz(centre, hi), xyz(centre, hi), sideTone, 18);
      g.beam(xyz(a, hi), xyz(b, hi), 0.65, edge, 0.47);
      g.beam(xyz(a, hi - 0.29), xyz(b, hi - 0.29), 0.43, [1.36, 0.815, 0.27], 0.13);
      g.beam(xyz(a, lo), xyz(a, hi), 0.41, scale(edge, 0.74), 0.43);
      if (i === 0 || i === 2) {
        const count = Math.round(length / 5.15);
        for (let n = 1; n < count; n++) {
          const p = { x: a.x + ((b.x - a.x) * n) / count, z: a.z + ((b.z - a.z) * n) / count };
          g.beam(xyz(p, lo), xyz(p, hi), 0.24, scale(edge, 0.76), 0.32);
        }
      }
    }
  }
  // Entrances, canopy and corner returns at pedestrian height.
  g.beam([-434, 4.65, -794.4], [-425, 4.65, -792.9], 4.42, [0.205, 0.155, 0.102], 0.38);
  for (const [x, z] of [
    [-433, -792.65],
    [-426, -791.47],
  ])
    g.ring(x, z, 0.65, 4.71, 0.131, 0.131, edge);
  frontage(g, -374, -788, -318, -778, 17, 24, 10, 7);
  frontage(g, -335, -796, -314, -792, 42, 22, 10, 7);
  frontage(g, -363, -745, -321, -735, 19, 19, 6, 4);
  frontage(g, -600, -682, -585, -706, 34, 22, 3, 5);
  g.ring(-585, -694, 21, 41, 6, 0.26, [0.23, 0.22, 0.24], 6);
  for (let i = 0; i < 20; i++) {
    glassBox(
      g,
      -833 + i * 53,
      -1160 - 73 * Math.sin(2 * i),
      46 + 29 * Math.sin(3.7 * i),
      42,
      58,
      i % 12,
    );
  }
}
// Neighbouring blocks use the same preloaded materials. Save the measured
// corners instead of consuming a separate texture for every street wall.
function surroundings(g: Geometry) {
  for (const [id, h, ...xy] of neighbourhood.buildings) {
    const slot = [3, 4, 5, 6, 7, 10, 11, 14][id % 8];
    for (let j = 0; j < xy.length; j += 2) {
      const a = { x: xy[j], z: xy[j + 1] },
        b = { x: xy[(j + 2) % xy.length], z: xy[(j + 3) % xy.length] };
      const len = Math.hypot(a.x - b.x, a.z - b.z);
      const shade = 0.67 + 0.081 * (id % 4) + (0.062 * (a.z - b.z)) / len;
      const tint: P = [shade * 0.96, shade * 0.926, shade];
      const near =
        (a.z < -691 && a.z > -868 && a.x < -195 && a.x > -535) ||
        (a.x < -641 && a.z > -183 && a.z < -5);
      if (h <= 38) {
        const bottom = near && len > 6 ? Math.min(h, 7.8) : 0;
        if (h > bottom) wall(g, a, b, bottom, h, slot, tint);
        if (bottom) {
          const u = 0.103 + (id % 5) * 0.09;
          g.quad(
            xyz(a, Math.min(7.8, h)),
            xyz(b, Math.min(7.8, h)),
            xyz(b, 0),
            xyz(a, 0),
            tint,
            25,
            u,
            Math.min(0.997, u + len * 0.017),
            0.864,
            0.996,
          );
          g.beam(xyz(a, h - 0.17), xyz(b, h - 0.17), 0.34, edge, 0.24);
        }
      } else {
        const [x1, x2, y1, y2] = glass[id % glass.length];
        g.quad(
          xyz(a, h),
          xyz(b, h),
          xyz(b, 0),
          xyz(a, 0),
          scale(tint, 0.88),
          20,
          x1 / 960,
          x2 / 960,
          y1 / 370,
          y2 / 370,
        );
      }
    }
  }
}

export function architecture() {
  const g = new Geometry();
  historic(g);
  surroundings(g);
  hongkou(g);
  pudong(g);
  return g;
}
