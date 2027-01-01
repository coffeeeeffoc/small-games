import {
  Shape,
  Surface,
  V,
  add,
  along,
  cross,
  fruitUV,
  gray,
  mix,
  mul,
  rad,
  random,
  rgb,
  turn,
  unit,
  up,
} from './Geometry';

// Nursery additions in save order. Habit, metres to the last fork, spread, leaf length,
// fruit diameter, stalk, leaf texture, number of blossoms, peel grain, base, blush, aspect.
const profiles = [
  [2, 2.31, 1.16, 0.109, 0.073, 0.026, 2, 4, 2, 0xffd62b, 0xffee73, 1.29], // lemon
  [2, 1.94, 0.91, 0.08, 0.045, 0.023, 2, 3, 2, 0xff9514, 0xffcf32, 1.28], // kumquat
  [2, 3.02, 1.35, 0.154, 0.096, 0.045, 3, 3, 3, 0xcad43f, 0xffd665, 1.08], // pomelo
  [2, 2.09, 1.04, 0.091, 0.063, 0.02, 2, 5, 2, 0x498b0d, 0xa4c32d, 1.06],
  [1, 2.52, 1.22, 0.101, 0.059, 0.017, 0, 3, 1, 0xffaf46, 0xf45b3c, 1.11], // apricot
  [1, 2.46, 1.32, 0.16, 0.089, 0.018, 1, 2, 1, 0xffcc32, 0xfb7046, 0.98],
  [0, 2.88, 1.2, 0.15, 0.084, 0.031, 3, 2, 0, 0xef5214, 0xff9822, 0.75], // persimmon
  [7, 2.38, 1.15, 0.097, 0.09, 0.025, 1, 3, 0, 0xb91934, 0xff7448, 1.03],
  [0, 2.97, 1.41, 0.134, 0.048, 0.046, 2, 5, 2, 0xcc1f30, 0xff9d70, 1.09], // lychee
  [5, 3.09, 1.27, 0.119, 0.043, 0.045, 1, 6, 3, 0xba772e, 0xe9bd7a, 1.01],
  [2, 2.78, 1.28, 0.104, 0.042, 0.025, 5, 3, 4, 0x780d2a, 0xba1635, 1],
  [7, 2.69, 1.15, 0.193, 0.052, 0.03, 4, 4, 1, 0xff9826, 0xffd353, 1.28], // loquat
  [0, 3.04, 1.34, 0.205, 0.095, 0.065, 1, 5, 3, 0xffbb26, 0xe44930, 1.46],
  [5, 2.43, 1.12, 0.136, 0.081, 0.028, 4, 2, 3, 0x94bd40, 0xdfe268, 1.25],
  [7, 2.72, 1.15, 0.101, 0.079, 0.051, 5, 5, 3, 0xffcf27, 0xffed60, 1.51], // starfruit
  [0, 2.8, 1.26, 0.158, 0.074, 0.035, 2, 4, 0, 0xcb102d, 0xff6755, 1.26],
  [3, 3.1, 1.25, 0.18, 0.086, 0.06, 3, 4, 2, 0x1e4119, 0x78953f, 1.55],
  [1, 2.29, 1.33, 0.181, 0.064, 0.031, 0, 1, 5, 0x602453, 0xc28086, 1.27],
  [0, 2.74, 1.3, 0.149, 0.043, 0.038, 0, 3, 4, 0x330e31, 0x811638, 1.72], // mulberry
  [5, 2.48, 1.12, 0.077, 0.047, 0.02, 2, 4, 0, 0x872b17, 0xce612a, 1.34],
  [7, 2.91, 1.24, 0.168, 0.061, 0.043, 2, 5, 2, 0xd52224, 0xff7140, 1.18],
  [3, 2.76, 1.2, 0.163, 0.079, 0.034, 3, 2, 5, 0x422039, 0x893951, 0.91],
].map(
  ([
    habit,
    height,
    radius,
    leaf,
    diameter,
    stem,
    texture,
    cluster,
    grain,
    peel,
    blush,
    aspect,
  ]) => ({
    habit,
    height,
    radius,
    leaf,
    diameter,
    stem,
    texture,
    cluster,
    grain,
    peel,
    blush,
    aspect,
  }),
);
export const peelColour = (kind: number) =>
  kind < 8
    ? [0xd73326, 0xec946f, 0xef8e1e, 0x9cbd43, 0x9d1826, 0x642546, 0x8ad5ef, 0xffbf34][kind]
    : profiles[kind - 8].peel;
export const extraTrees = profiles.map((p) => [
  p.height,
  p.radius,
  p.leaf,
  p.diameter,
  p.cluster >= 4 ? 0.023 : 0.036,
  p.cluster,
  p.stem,
  p.texture,
  [0, 1, 2, 0, 3, 3][p.texture],
]);
export const habit = (kind: number) => (kind < 8 ? kind : profiles[kind - 8].habit);

// Surface of revolution with an asymmetric cheek, seams or pronounced ridges where appropriate.
function skin(kind: number, a: number, v: number): V {
  const y = Math.cos(v),
    x = Math.sin(a) * Math.sin(v);
  let w = 1,
    rise = y,
    offset = 0;
  if (kind === 8 || kind === 11) rise += 0.12 * y ** 13;
  if (kind === 10 || kind === 21 || kind === 24 || kind === 25)
    w -= y * (kind === 10 ? 0.17 : kind === 21 ? 0.21 : 0.33);
  if (kind === 12 || kind === 13) {
    w -= 0.09 * Math.exp(-x * x * 86);
    rise -= 0.16 * Math.max(0, y) ** 8;
  }
  if (kind === 14) {
    w = 1 - 0.05 * Math.cos(4 * a);
    rise -= 0.18 * Math.max(0, y) ** 8;
  }
  if (kind === 15) w += 0.037 * Math.sin(6 * a);
  if (kind === 16 || kind === 18 || kind === 24)
    w += 0.022 * Math.cos(20 * a + v * 5) * Math.sin(18 * v);
  if (kind === 20) {
    w -= 0.11 * y;
    offset = 0.23 * y - 0.29 * y * y;
  }
  if (kind === 22) w = 0.66 + 0.34 * Math.pow(0.5 + 0.5 * Math.cos(5 * a), 2.8);
  if (kind === 23) {
    w = 1 - 0.45 * y - 0.09 * Math.sin(5 * v);
    rise -= 0.18 * Math.min(0, y) ** 9;
  }
  if (kind === 25) rise += 0.21 * Math.max(y, 0) ** 7;
  if (kind === 26) w = 0.78 + 0.1 * Math.cos(a * 9) * Math.sin(v * 16);
  return [w * x + offset, rise, w * Math.cos(a) * Math.sin(v)];
}
export function nurseryFruit(
  f: Shape,
  kind: number,
  center: V,
  r: number,
  ready: boolean,
  lod: number,
  seed: number,
) {
  const { grain, aspect, peel, blush } = profiles[kind - 8];
  const rng = random(seed),
    twist = rng() * turn,
    high = lod === 0;
  const [u, v, du, dv] = fruitUV(grain);
  const col = high ? (kind === 22 ? 40 : 28) : lod === 1 ? 12 : 7,
    rows = high ? 19 : lod === 1 ? 8 : 5;
  const base = rgb(ready ? peel : 0x61902d),
    sun = rgb(ready ? blush : 0xbdd761);
  const at = (a: number, t: number): V => {
    const [x, y, z] = skin(kind, a, t);
    return add(center, [r * x, r * y * aspect, r * z]);
  };
  for (let j = 0; j <= rows; j++) {
    const t = (Math.PI * j) / rows;
    for (let i = 0; i <= col; i++) {
      const a = (turn * i) / col;
      const n = !j
        ? up
        : j === rows
          ? mul(up, -1)
          : unit(
              cross(
                add(at(a, t + 0.012), mul(at(a, t - 0.012), -1)),
                add(at(a + 0.012, t), mul(at(a - 0.012, t), -1)),
              ),
            );
      const light = 0.5 + 0.34 * Math.cos(a + twist) * Math.sin(t) + 0.28 * Math.cos(t);
      const tint = mix(base, sun, Math.min(1, Math.max(0, light)));
      const k = f.vertex(
        at(a, t),
        n,
        tint,
        Surface.Peel,
        u + du * (0.5 + 0.5 * Math.sin(a)),
        v + (dv * j) / rows,
      );
      if (i && j) f.panel(k - col - 2, k - col - 1, k - 1, k);
    }
  }
  if (lod > 1) return;
  const top = along(center, up, r * aspect * 0.92),
    bottom = along(center, up, -r * aspect * 0.96);
  if (kind === 14 || kind === 29) {
    // Broad green sepals cupped around the stem.
    for (let i = 0; i < 4; i++) {
      const a = (i * turn) / 4 + twist;
      f.globe(
        add(top, rad(a, r * 0.3, -0.018 * r)),
        [r * (i % 2 ? 0.31 : 0.24), r * 0.154, r * 0.32],
        rgb(0x728131, 0.86 + 0.25 * rng()),
        9,
        5,
      );
    }
  } else if (kind === 15 || kind === 19 || kind === 21 || kind === 23) {
    const length = kind === 15 ? 0.31 : 0.115;
    for (let i = 0; i < 6; i++) {
      const a = (i * turn) / 6 + twist;
      f.rod(
        add(bottom, rad(a, 0.085 * r, 0.046 * r)),
        add(bottom, rad(a, 0.21 * r, -length * r)),
        r * 0.105,
        0.00014,
        kind === 15 || kind === 23 ? mul(base, 0.76) : rgb(0x71341a),
        5,
        undefined,
        Surface.Matte,
      );
    }
  } else f.globe(bottom, gray(0.061 * r), rgb(0x785126), 6, 3);
  if (!high) return;
  const count = kind === 28 ? 154 : kind === 26 ? 112 : kind === 18 ? 176 : kind === 16 ? 144 : 0;
  for (let i = 0; i < count; i++) {
    const a = i * 2.399963,
      t = Math.acos(1 - (2 * (i + 0.5)) / count);
    const p = at(a, t),
      normal = unit(add(p, mul(center, -1)));
    if (kind === 28) {
      const elbow = along(p, normal, r * (0.13 + 0.1 * rng()));
      f.rod(p, elbow, r * 0.041, r * 0.021, base, 4, undefined, Surface.Matte);
      f.rod(
        elbow,
        add(elbow, rad(a + 0.6, 0.11 * r, -0.09 * r)),
        r * 0.022,
        0.00012,
        ready ? rgb(0xefbc50) : sun,
        4,
        undefined,
        Surface.Matte,
      );
    } else {
      const radius = r * (kind === 26 ? 0.209 : kind === 18 ? 0.112 : 0.145);
      f.globe(
        p,
        gray(radius),
        mul(mix(base, sun, 0.45 * rng()), 0.73 + 0.38 * rng()),
        5,
        3,
        Surface.Magic,
      );
    }
  }
}
