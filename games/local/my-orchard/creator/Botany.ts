import { earlyFruit, smallCrop } from './Crops';
import { extraTrees, habit, nurseryFruit } from './Cultivars';
import { Ladybird } from './Ladybird';
import { Tree, phase, progress, ripeMask, position } from './Crops';
import {
  Geometry,
  Model,
  Shape,
  Surface,
  V,
  View,
  add,
  along,
  barkUV,
  clamp,
  cross,
  east,
  flowerUV,
  frustum,
  fruitUV,
  gray,
  instance,
  len,
  lifeUV,
  mix,
  mul,
  pi,
  rad,
  random,
  rgb,
  sub,
  turn,
  unit,
  up,
  white,
} from './Geometry';

// Heights to the last scaffold, lateral spread, leaf length, ripe fruit diameter,
// flower diameter, flowers per spur, stem length, leaf and distant spray texture.
export const trees = [
  [2.57, 1.22, 0.121, 0.088, 0.035, 5, 0.026, 0, 0], // apple
  [2.35, 1.3, 0.164, 0.083, 0.036, 1, 0.009, 1, 1], // peach
  [2.35, 1.105, 0.115, 0.091, 0.033, 4, 0.017, 2, 2], // orange
  [3.14, 1.06, 0.118, 0.087, 0.033, 5, 0.035, 3, 0], // Asian pear
  [2.92, 1.32, 0.133, 0.03, 0.031, 3, 0.054, 4, 3], // cherry
  [2.8, 1.165, 0.098, 0.057, 0.031, 2, 0.021, 5, 3], // plum
  [2.99, 1.17, 0.147, 0.076, 0.048, 3, 0.058, 1, 1],
  [2.72, 1.28, 0.125, 0.081, 0.041, 4, 0.029, 3, 0],
  ...extraTrees,
].map(([height, radius, leaf, diameter, flower, cluster, stem, texture, spray]) => ({
  height,
  radius,
  leaf,
  diameter,
  flower,
  cluster,
  stem,
  texture,
  spray,
}));
export type Site = { center: V; attach: V; spur?: V; radius: number; angle: number };
export type Scaffold = { base: V; elbow: V; bend: V; tip: V; angle: number };
export type Branches = { arms: Scaffold[]; sites: Site[]; trunk: V[] };
export const atPlot = (i: number): V => {
  const p = position(i);
  return [p.x, 0, p.z];
};
export function treeSize(t: Tree, now: number) {
  const p = progress(t, now);
  if (t.nursery && !t.cycle && phase(t, now) >= 2) return 0.19 + 0.81 * p;
  if (!t.start) return 1;
  if (t.cycle) return 1;
  if (p < 0.13) return 0.76 + 1.84 * p;
  if (p < 0.36) return 0.11 + (p - 0.13) * 1.68;
  return 0.497 + (p - 0.36) * 0.786;
}
export function trunkHeight(t: Tree, now: number) {
  const stage = phase(t, now);
  return stage === 0 ? 0.14 : (stage === 1 ? 0.21 : trees[t.kind].height + 0.36) * treeSize(t, now);
}
export function scaffolds(t: Tree): Branches {
  const rng = random(t.seed * 41 + 512),
    type = habit(t.kind),
    { height, radius, stem, diameter } = trees[t.kind];
  const arms: Scaffold[] = [],
    sites: Site[] = [];
  const azimuth = (rng() - 0.5) * 0.48;
  // The scaffold habit of each crop stays recognizable at every detail level.
  // Fork and crown heights, leader height, first side-shoot angle and top shoots.
  const [firstFork, skirt, leader, rise, shoots] = [
    [0.65, 1.11, 0.96, 0.16, 4], // spreading apple
    [0.53, 1.1, 0.3, 0.02, 0], // open vase, cut back the central leader
    [0.35, 0.69, 0.88, 0.06, 5], // low evergreen dome
    [0.86, 1.19, 0.98, 0.36, 3], // pyramidal pear
    [1.03, 1.37, 0.84, 0.32, 4], // tall spreading cherry, short fruiting spurs
    [0.73, 1.08, 0.93, 0.28, 3],
    [1.05, 1.32, 0.86, 0.41, 4],
    [0.57, 0.91, 0.92, 0.17, 4],
  ][type];
  const lean = rad(azimuth - 1.1, 0.078 + rng() * 0.145);
  const axis = (h: number): V => add(rad(azimuth + h * 3.5, 0.039, h), mul(lean, h / height));
  const trunk: V[] = [
    [0, -0.014, 0],
    rad(0.82, 0.019, 0.16),
    axis(firstFork * 0.66),
    axis(firstFork),
  ];
  const peak = height * leader;
  for (let h = firstFork + 0.31; h < peak - 0.06; h += 0.31) trunk.push(axis(h));
  trunk.push(axis(peak));
  const onTrunk = (t: number) => {
    const k = clamp(t, 0, 0.999) * (trunk.length - 4),
      j = Math.floor(k) + 3;
    return mix(trunk[j], trunk[j + 1], k % 1);
  };
  const variation = 0.928 + 0.108 * rng();
  for (let i = 0; i < 12 + shoots; i++) {
    const central = i >= 12;
    const f = central ? (i - 12) / Math.max(1, shoots - 1) : i / 11;
    const a = azimuth + i * 2.399963 + (rng() - 0.5) * 0.32;
    const dome = Math.sqrt(1 - ((f - 0.38) * 1.33) ** 2);
    const spread = [
      0.85 + 0.16 * dome - 0.29 * f * f,
      0.73 + 0.26 * f,
      0.95 * dome,
      0.92 - 0.58 * f,
      0.94 - 0.2 * f * f,
      0.96 - 0.35 * f,
      0.99 - 0.33 * f,
      0.85 + 0.19 * Math.cos(f * pi),
    ][type];
    const r =
      radius * (central ? 0.32 * (1 - f * 0.67) : spread) * variation * (0.94 + rng() * 0.13);
    const y = central
      ? height * (0.89 + f * 0.152)
      : skirt + f * (height - skirt) + (rng() - 0.5) * 0.122;
    const base = onTrunk(central ? 0.61 + f * 0.25 : type === 1 ? f * 0.16 : f * 0.76);
    const arch = central ? 0.29 : rise + (rng() - 0.5) * 0.31;
    const tip = add(axis(y), rad(a, r));
    const elbow = add(
      mix(base, tip, type === 1 ? 0.23 : 0.34),
      rad(a + pi / 2, (rng() - 0.5) * 0.24, arch * 0.54),
    );
    const bend = add(
      mix(base, tip, type === 1 ? 0.67 : 0.76),
      rad(a + pi / 2, (rng() - 0.5) * 0.16, arch),
    );
    arms.push({ base, elbow, bend, tip, angle: a });
  }
  // Positions do not depend on detail level or on how many fruit have been picked.
  for (let i = 0; i < 12; i++) {
    const arm = arms[type === 4 ? [0, 2, 3, 5, 8, 9][i >> 1] : i];
    const angle = arm.angle;
    const r = diameter * (0.4 + 0.14 * rng());
    const lateral = type === 4 ? (i % 2 ? 1 : -1) * (0.016 + rng() * 0.005) : 0.002 * (rng() - 0.5);
    // A fruiting spur on older wood, with the shoot continuing beyond it.
    const spur =
      t.kind === 0
        ? i % 3 === 0
          ? mix(arm.elbow, arm.bend, 0.68 + 0.22 * rng())
          : mix(arm.bend, arm.tip, 0.06 + 0.39 * rng())
        : undefined;
    const attach = spur ? add(spur, rad(angle + (i % 2 ? 1 : -1) * 1.32, 0.053, -0.009)) : arm.tip;
    const center = add(
      add(attach, rad(angle, r * 0.34, -stem - r * 0.8 - rng() * 0.007)),
      rad(angle + pi / 2, lateral),
    );
    sites.push({ attach, spur, center, radius: r, angle });
  }
  return { arms, sites, trunk };
}
const leafShade = (kind: number, f: number): V => {
  if (kind >= 8) {
    const evergreen = [8, 9, 10, 11, 16, 17, 19, 20, 23, 24, 28, 29].includes(kind);
    return evergreen ? [f * 0.74, f * 0.88, f * 0.94] : [f * 1.02, f * 0.98, f * 0.86];
  }
  if (kind === 6) return rgb(0x8fceff, f * 1.18);
  if (kind === 7) return [1.53 * f, 1.02 * f, 0.83 * f];
  if (kind === 1) return [1.05 * f, 1.03 * f, 1.0 * f];
  if (kind === 2) return [0.86 * f, 0.95 * f, 1.04 * f];
  if (kind === 5) return [0.91 * f, 0.96 * f, 1.03 * f];
  return [1.09 * f, f, 1.04 * f];
};
function blade(
  leaves: Shape,
  kind: number,
  p: V,
  axis: V,
  plane: V,
  r: number,
  c: V,
  detail: boolean,
) {
  const { texture } = trees[kind],
    uv = lifeUV(texture);
  const n = unit(cross(axis, plane));
  // Scale the alpha-cut silhouettes, not just the surrounding quad.
  const halfWidth = [0.46, 0.4, 0.46, 0.45, 0.46, 0.4][texture];
  const side = mul(plane, r * halfWidth),
    direction = mul(axis, r);
  const origin = along(p, side, -1);
  if (!detail) {
    leaves.quad(origin, mul(side, 2), direction, uv, c, Surface.Leaf, n);
    return;
  }
  // Curvature along the midrib and on each side, so a leaf has a silhouette
  // when the observer looks under it. Texture alpha supplies the toothed margin.
  // The alpha silhouettes leave a transparent margin below the petioles.
  // Anchor the first opaque texel to the twig, including the blade camber.
  const shifts = [-0.055, 0, 0.044, -0.037, 0, 0.043];
  const start = along(
    along(along(p, plane, (shifts[texture] * r * halfWidth) / 0.53), axis, -0.028 * r),
    n,
    -0.006 * r,
  );
  for (let j = 0; j < 4; j++) {
    const t = j / 3;
    for (let k = -1; k <= 1; k++) {
      const q = along(along(start, direction, t), side, kind === 5 ? k * (0.77 + 0.4 * t) : k);
      const curve = r * (0.1 * Math.sin(pi * t) - Math.abs(k) * 0.068);
      const normal = unit(along(along(n, axis, 0.45 * (t - 0.5)), plane, k * 0.24));
      const v = leaves.vertex(
        along(q, n, curve),
        normal,
        c,
        Surface.Leaf,
        uv[0] + uv[2] * (k + 1) * 0.5,
        uv[1] + uv[3] * (1 - t),
      );
      if (j && k > -1) leaves.panel(v - 4, v - 3, v - 1, v);
    }
  }
}
function blossom(
  leaves: Shape,
  detail: Shape,
  kind: number,
  p: V,
  facing: V,
  r: number,
  high: boolean,
) {
  const uv = flowerUV(trees[kind].texture),
    w = unit(cross(up, facing)),
    h = unit(cross(facing, w));
  const color = kind === 6 ? rgb(0xade7ff) : kind === 7 ? rgb(0xffe591) : white;
  if (!high) {
    leaves.quad(
      along(along(p, w, -r), h, -r),
      mul(w, r * 2),
      mul(h, r * 2),
      uv,
      color,
      Surface.Bloom,
      facing,
    );
    return;
  }
  for (let j = -1; j <= 1; j++)
    for (let i = -1; i <= 1; i++) {
      const b = along(along(p, w, i * r), h, j * r),
        k = Math.abs(i) + Math.abs(j);
      const v = leaves.vertex(
        along(b, facing, r * 0.29 * k),
        facing,
        color,
        Surface.Bloom,
        uv[0] + uv[2] * (i + 1) * 0.5,
        uv[1] + uv[3] * (1 - j) * 0.5,
      );
      if (i > -1 && j > -1) leaves.panel(v - 4, v - 3, v - 1, v);
    }
  const stamen = kind === 3 ? 0x8c4439 : 0xffc847;
  for (let i = 0; i < 8; i++) {
    const d = along(mul(w, Math.cos(i * 2.4)), h, Math.sin(i * 2.4));
    const tip = along(along(p, d, 0.26 * r), facing, r * (kind === 5 ? 0.46 : 0.33));
    detail.rod(p, tip, 0.00034, 0.00025, rgb(0xffeebc), 3, undefined, Surface.Matte);
    detail.globe(tip, gray(0.00087), rgb(stamen), 4, 3);
  }
}
function flowerBud(g: Shape, p: V, stem: V, kind: number) {
  const dir = unit(sub(p, stem));
  const tone = [0xe6919c, 0xe87391, 0xffffdd, 0xe4e9cf, 0xffc9cc, 0xf6e9f0, 0x98dcff, 0xfbbe52][
    kind < 8 ? kind : trees[kind].texture
  ];
  g.globe(p, [0.0056, 0.0078, 0.0056], rgb(tone), 6, 5);
  const calyx = along(p, dir, -0.004);
  g.globe(calyx, gray(0.00495), rgb(0x9cba5f), 5, 3);
}
function bouquet(
  leaves: Shape,
  wood: Shape,
  kind: number,
  tip: V,
  a: number,
  buds: boolean,
  near: boolean,
  rng: () => number,
) {
  const info = trees[kind],
    n = info.cluster;
  for (let j = 0; j < n; j++) {
    const h = j * 2.4;
    const direction = unit(
      rad(a + (j ? Math.sin(h) * 0.74 : 0), 1, j ? rng() * 0.72 - 0.23 : 0.08),
    );
    const p = along(
      j ? add(tip, rad(a + pi / 2, Math.cos(h) * 0.033, Math.sin(h) * 0.028)) : tip,
      direction,
      j ? 0.016 : 0.026,
    );
    wood.rod(tip, p, 0.00124, 0.00088, rgb(0x77983a), 4, undefined, Surface.Matte);
    if (buds || (n > 2 && j === 1)) flowerBud(wood, p, tip, kind);
    else
      blossom(
        leaves,
        wood,
        kind,
        p,
        direction,
        info.flower * (0.79 + 0.13 * rng()),
        near && j === 0,
      );
  }
}
// In bloom, the short lateral spurs carry repeated groups of flowers. Reserve
// stamens and individual twigs for close shots to keep full orchards responsive.
function floweringSpur(leaves: Shape, kind: number, p: V, tip: V, a: number, rng: () => number) {
  const info = trees[kind];
  const n = [6, 9, 4, 8, 12, 8, 5, 6][habit(kind)];
  for (let j = 0; j < n; j++) {
    const d = a + j * 2.4,
      h = j / n;
    const center = along(mix(p, tip, h), rad(d), 0.014);
    const nrm = unit(rad(d, 1, rng() * 0.95 - 0.3));
    const u = rad(d + pi / 2, 0.85 * info.flower * (1.03 + rng() * 0.33));
    const v = cross(nrm, u);
    leaves.quad(
      along(along(center, u, -1), v, -1),
      mul(u, 2),
      mul(v, 2),
      flowerUV(info.texture),
      gray(1.12 + rng() * 0.21),
      Surface.Bloom,
      nrm,
    );
  }
}

function ladybird(wood: Shape, leaves: Shape, kind: number, tip: V, a: number, index: number) {
  const outward = rad(a),
    side = rad(a + pi / 2);
  const dir = unit(add(outward, [0, -[0.16, 0.45, 0.25, 0.62, 0.32, 0.53][index], 0])),
    n = unit(cross(dir, side));
  const start = add(tip, rad(a, 0.038, 0.014)),
    size = trees[kind].leaf * (1.06 + index * 0.027);
  wood.rod(tip, start, 0.0018, 0.0012, rgb(0x94ab38), 5, undefined, Surface.Matte);
  blade(leaves, kind, start, dir, side, size, leafShade(kind, 1.19), true);
  const ctr = along(along(start, dir, (0.39 + 0.043 * index) * size), n, size * 0.078 + 0.0033);
  const eye = along(
    along(along(ctr, n, 0.052 + index * 0.004), outward, 0.042),
    side,
    [-0.051, 0.028, -0.013, 0.052, 0.009, -0.038][index],
  );
  return () => new Ladybird(eye, ctr, side, n, dir, index * 2.26);
}
// The planting bed lies almost flush with the turf. A few clods and bits of straw
// break its edge. Give it a separate seed so changing LOD cannot move branches.
function plantingBed(g: Shape, shade: Shape, seed: number, stage: number, lod: number) {
  const rng = random(seed + 3181),
    r = stage === 0 ? 0.315 : stage === 1 ? 0.424 : stage === 2 ? 0.791 : 0.61;
  const spokes = lod === 0 ? 49 : lod === 1 ? 23 : 11,
    rings = lod === 0 ? 7 : 3;
  const phase = rng() * turn;
  const extent = (a: number) =>
    1 +
    0.092 * Math.sin(a * 3 + phase) +
    0.056 * Math.sin(7 * a) +
    0.035 * Math.cos(a * 13 + phase);
  const point = (a: number, t: number): V => {
    const d = r * extent(a) * t;
    const x = Math.sin(a) * d,
      z = Math.cos(a) * d * 0.84;
    const lift =
      0.014 +
      0.004 * Math.sin(x * 59 + z * 8) * Math.cos(z * 44) +
      0.003 * Math.sin(z * 89 + x * 35);
    return [x, lift * (1 - t ** 5) - 0.004 * t ** 9, z];
  };
  const center = g.vertex(point(0, 0), up, rgb(0xae9580), Surface.Loam, 0.5, 0.5);
  for (let j = 1; j <= rings; j++) {
    const start = g.size;
    for (let k = 0; k < spokes; k++) {
      const a = (k * turn) / spokes,
        t = j / rings;
      const p = point(a, t),
        grain = 0.81 + 0.28 * rng();
      const k1 = g.vertex(
        p,
        unit([0.22 * (rng() - 0.5), 1, 0.22 * (rng() - 0.5)]),
        rgb(0xdabb9a, grain),
        Surface.Loam,
        0.5 + 0.48 * Math.sin(a) * t,
        0.5 + 0.48 * Math.cos(a) * t,
      );
      const k2 = start + ((k + 1) % spokes);
      if (j === 1) g.tri(center, k1, k2);
      else g.panel(k1 - spokes, k2 - spokes, k1, k2);
    }
  }
  shade.disk([0, 0.001, 0], r * 1.19, r, 0.32);
  if (lod > 1) return;
  for (let j = 0; j < (lod ? 21 : 107); j++) {
    const a = rng() * turn,
      t = Math.sqrt(rng()) * 0.95,
      p = point(a, t);
    if (j % 6 === 0) {
      const q = add(p, rad(2 * a, 0.013 + 0.042 * rng(), 0.003));
      g.rod(p, q, 0.0018, 0.0007, rgb(0xb18753, 0.7 + 0.67 * rng()), 3, undefined, Surface.Matte);
    } else {
      const w = (0.002 + 0.009 * rng() ** 2) * (1.25 - t * 0.34);
      g.globe(
        p,
        [w, 0.44 * w + 0.0012, w * (0.57 + 0.76 * rng())],
        rgb([0x9c8770, 0x8d6140, 0x6b4b37, 0xb78758, 0x7a5839][j % 5], 0.73 + 0.45 * rng()),
        5,
        3,
        Surface.Matte,
        undefined,
        ([x, y, z]) => [x + 0.32 * z, y * (0.86 + 0.27 * x), z - 0.19 * y],
      );
    }
    if (t > 0.81) {
      const w = rad(a + 1.57, 0.003);
      const i = g.vertex(p, up, rgb(0x59622b));
      g.vertex(add(p, w), up, rgb(0x868836));
      g.vertex(add(p, rad(a + 0.64, 0.024, 0.012 + 0.041 * rng())), up, rgb(0x9ea945));
      g.tri(i, i + 1, i + 2);
    }
  }
  // Bent sprouts at the uneven edge blend with the distant meadow.
  if (!lod)
    for (let j = 0; j < 76; j++) {
      const a = rng() * turn;
      const p = point(a, 0.83 + rng() * 0.43);
      p[1] = Math.max(-0.001, p[1] - 0.003);
      for (let i = 0; i < 4; i++) {
        const b = a + rng() * 4 - 2,
          L = 0.009 + rng() * 0.045,
          w = rad(b + 1.57, 0.00085 + 0.0019 * rng());
        const end = add(p, rad(b, L * 0.84, L * (0.18 + 0.77 * rng())));
        const start = g.size;
        const c = rgb([0x767725, 0x547330, 0x838333, 0x5a6b2a][i]);
        for (let k = 0; k <= 2; k++) {
          const q = along(mix(p, end, k / 2), up, k === 1 ? L * 0.24 : 0);
          for (const side of [-1, 1])
            g.vertex(
              along(q, w, side * (1 - k * 0.492)),
              unit(along(up, w, side * 140)),
              mul(c, 0.56 + 0.49 * k),
              Surface.Matte,
            );
          if (k) g.panel(start + 2 * k - 2, start + 2 * k - 1, start + 2 * k, start + 2 * k + 1);
        }
      }
    }
}
type Crown = { mesh: Geometry[]; perches: (() => Ladybird)[]; insect?: Ladybird };
function crown(t: Tree, stage: number, lod: number, layout: Branches): Crown {
  const wood = new Shape('terrain'),
    leaves = new Shape('plants'),
    shade = new Shape('shadow');
  const high = lod === 0,
    mid = lod <= 1,
    kind = t.kind,
    info = trees[kind],
    rng = random(t.seed + 666);
  const bark = rgb(
    [0xf5edda, 0xe5c4ac, 0xe3dac0, 0xe0d7c3, 0xc4968a, 0xd5bca9, 0xc8ddea, 0xffe5b0][
      kind < 8 ? kind : info.texture
    ],
    1.05,
  );
  const perches: (() => Ladybird)[] = [];
  const done = () => ({
    mesh: [wood, leaves, shade].filter((g) => g.size > 0).map((g) => g.finish()),
    perches,
  });
  plantingBed(wood, shade, t.seed, stage, lod);
  if (stage === 0) {
    // A split husk sits in the shallow furrow until the first watering.
    for (const sign of [-1, 1])
      wood.globe([sign * 0.006, 0.014, 0], [0.006, 0.004, 0.014], rgb(0x966034), 8, 4);
    return done();
  }
  if (stage === 1) {
    wood.branch(
      [
        [0, 0, 0],
        [0, 0.13, 0.016],
        [0.012, 0.184, 0],
      ],
      [0.006, 0.004, 0.002],
      7,
      rgb(0x879844),
      barkUV,
      Surface.Matte,
    );
    for (let i = 0; i < 5; i++)
      blade(
        leaves,
        kind,
        [0, 0.117 + i * 0.016, 0.008],
        unit(rad(i * 2.4, 1, 0.57 + i * 0.26)),
        rad(i * 2.4 + pi / 2),
        0.091 - i * 0.009,
        leafShade(kind, 1.32),
        true,
      );
    return done();
  }
  const { arms, trunk } = layout;
  wood.branch(
    trunk,
    trunk.map((_, j) =>
      j === 0 ? 0.175 : j === 1 ? 0.142 : 0.109 * (1 - (j - 1) / (trunk.length - 1)) + 0.009,
    ),
    mid ? 11 : 6,
    bark,
  );
  shade.disk([0.16, 0.001, 0], 0.97, 0.71, 0.68);
  shade.disk([0.98, 0.001, -0.54], 2.18, 1.87, 0.24, 1.1);
  for (let i = 0; i < 7; i++) {
    const a = (i * turn) / 7,
      d = 0.26 + rng() * 0.31;
    if (mid)
      wood.branch(
        [[0, 0.22, 0], rad(a, 0.13, 0.063), rad(a, d, -0.014), rad(a + 0.21, d + 0.07, -0.033)],
        [0.066, 0.044, 0.018, 0.005],
        6,
        bark,
      );
  }
  for (const [i, arm] of arms.entries()) {
    const { base, elbow, bend, tip, angle } = arm;
    const thick = habit(kind) === 1 && i < 4 ? 1.32 : i < 12 ? 1 : 0.62;
    const out = mix(bend, tip, 0.78);
    wood.branch(
      [base, elbow, bend, out, tip],
      [0.049 * thick, 0.032 * thick, 0.015 * thick, 0.007, 0.0028],
      high ? 8 : mid ? 6 : 4,
      bark,
    );
    const site = kind === 0 ? layout.sites[i] : undefined;
    if (site?.spur) wood.rod(site.spur, site.attach, 0.006, 0.0034, bark, 5);
    const node = site?.attach ?? tip;
    // Dappled canopy shadows, offset away from the morning sun.
    const ground: V = [tip[0] + 0.62 * tip[1], 0.001, tip[2] - 0.39 * tip[1]];
    shade.disk(ground, 0.83, 0.62, 0.21, angle);
    if (mid)
      for (let j = 0; j < 7; j++)
        shade.disk(add(ground, rad(j * 2.4, 0.46)), 0.306, 0.237, 0.12 + 0.075 * rng(), angle + j);
    if (high && i < 12 && i % 2 === 0)
      perches.push(ladybird(wood, leaves, kind, tip, angle + (i % 4 ? -0.83 : 0.92), i / 2));
    const beforeLeaves =
      (stage === 4 || stage === 3) && [1, 3, 4, 5, 12, 13, 14, 27].includes(kind);
    const flowering = stage === 3 || stage === 4;
    const leafCount = beforeLeaves ? 3 : flowering ? 6 : stage === 2 ? 5 : 9;
    if (mid && !beforeLeaves) {
      // A spur and curled foliar pair emerge just behind the fruit stalk.
      const shoot = along(mix(node, bend, 0.033), up, 0.024);
      wood.rod(node, shoot, 0.0027, 0.0017, rgb(0x677735), 4, undefined, Surface.Matte);
      for (const sign of [-1, 1]) {
        const a = angle + sign * (1.36 + 0.18 * rng());
        const dir = unit(rad(a, 1, 0.29 + rng() * 0.39));
        const side = unit(cross(add(rad(angle), up), dir));
        const start = along(shoot, dir, 0.013);
        wood.rod(shoot, start, 0.00158, 0.00118, rgb(0x82a439), 4, undefined, Surface.Matte);
        blade(
          leaves,
          kind,
          start,
          dir,
          side,
          info.leaf * (0.72 + 0.19 * rng()),
          leafShade(kind, 1.16),
          high,
        );
      }
    }
    if (stage !== 2 && mid && (flowering || (i % 3 === 0 && i < 12))) {
      const stem = site?.attach ?? mix(bend, tip, 0.91),
        bud = along(stem, up, 0.041);
      wood.rod(stem, bud, 0.0022, 0.0015, rgb(0x9c9f4a), 4, undefined, Surface.Matte);
      if (flowering) bouquet(leaves, wood, kind, bud, angle, stage !== 4, high, rng);
      else flowerBud(wood, bud, stem, kind);
    }
    const secondary = i >= 12 ? (mid ? 6 : 3) : high ? 9 : mid ? 8 : 4;
    for (let j = 0; j < secondary; j++) {
      const alongArm = j / (secondary - 1);
      const start =
        alongArm < 0.46
          ? mix(elbow, bend, 0.26 + alongArm * 1.52)
          : mix(bend, tip, (alongArm - 0.46) * 1.47);
      const side = angle + (j % 2 === 0 ? 1 : -1) * (0.7 + rng() * 0.87);
      const height =
        (kind === 6 ? -0.15 : kind === 5 ? -0.04 : 0.12) + rng() * (kind === 6 ? 0.48 : 0.32);
      const leader = rad(side, 0.16 + rng() * 0.22, height);
      const twig = add(start, leader);
      if (mid) wood.rod(start, twig, 0.008, 0.0026, bark, high ? 5 : 3);
      const tone = (0.77 + rng() * 0.21 + 0.16 * alongArm) * (kind === 2 ? 1.16 : 1.0);
      if (!beforeLeaves) {
        // The innermost shaded sprays stay in the crown at near range too.
        const width =
          (high ? 0.404 : mid ? 0.54 : 0.64) * (kind === 3 ? 0.85 : kind === 2 ? 1.19 : 1);
        for (let k = 0; k < (high && j % 2 ? 1 : 2); k++) {
          const face = rad(side + k * 1.57, width),
            h = rad(side + pi / 2, 0.06, width * 0.86);
          const p = along(along(mix(start, twig, k ? 0.87 : 0.69), face, -0.5), h, -0.41);
          leaves.quad(
            p,
            face,
            h,
            lifeUV(6 + info.spray),
            leafShade(kind, tone * 0.87),
            Surface.Leaf,
            unit(add(leader, up)),
          );
        }
      }
      if (stage === 4) floweringSpur(leaves, kind, start, twig, side, rng);
      if (flowering && (!mid || j % 2 === 0)) {
        if (mid) bouquet(leaves, wood, kind, twig, side, stage === 3, high && j === 2, rng);
        else if (stage === 3) flowerBud(wood, twig, start, kind);
        else
          leaves.quad(
            along(twig, east, -0.078),
            mul(east, 0.156),
            mul(up, 0.157),
            flowerUV(info.texture),
            gray(1.1),
            Surface.Bloom,
            up,
          );
      }
      if (!mid) continue;
      for (let k = 0; k < (high ? 3 : 1); k++) {
        const p = along(mix(start, twig, 0.5 + k * 0.22), leader, 0.03);
        const a = side + (k - 1) * 1.49;
        const end = add(
          p,
          rad(a, 0.155 + rng() * 0.15, (kind === 6 ? -0.25 : -0.03) + rng() * 0.22),
        );
        wood.rod(p, end, 0.0029, 0.001, rgb(0x93844a), 3);
        if (stage === 4 && (beforeLeaves || k !== 0)) floweringSpur(leaves, kind, p, end, a, rng);
        for (let u = 0; u < leafCount; u++) {
          const az = a + (u % 2 ? 1 : -1) * (0.36 + rng() * 1.18);
          const q = mix(p, end, 0.14 + (0.85 * (u + 1)) / leafCount);
          const axis = unit(rad(az, 1, (kind === 6 ? -0.85 : -0.53) + rng() * 0.91));
          const plane = unit(rad(az + pi / 2, 1, rng() * 0.84 - 0.42));
          const size =
            info.leaf * (0.77 + rng() * 0.51) * (beforeLeaves ? 0.52 : flowering ? 0.81 : 1);
          blade(
            leaves,
            kind,
            q,
            axis,
            plane,
            size,
            leafShade(kind, tone * (0.91 + rng() * 0.48)),
            high,
          );
        }
      }
    }
  }
  return done();
}
function fruit(t: Tree, layout: Branches, stage: number, lod: number, now: number) {
  const f = new Shape('terrain'),
    color = rgb(0x886137);
  const ripe = ripeMask(t, now),
    growth = progress(t, now);
  if (stage === 5 || stage === 6)
    layout.sites.forEach((site, i) => {
      if (t.picked & (1 << i) || (earlyFruit(t, now) && !(smallCrop & (1 << i)))) return;
      const { center, attach } = site,
        kind = t.kind;
      const ready = !!(ripe & (1 << i));
      const size = ready
        ? 1
        : clamp(0.25 + ((growth - 0.73) / 0.27) * 0.57 + (i % 4) * 0.03, 0.21, 0.95);
      const r = site.radius * size;
      const ratio =
        kind === 5 ? 1.27 : kind === 0 ? 0.97 : kind === 3 ? 0.9 : kind === 4 ? 0.97 : 1;
      const high = lod === 0;
      const neck = mix(center, attach, 0.45);
      f.branch(
        [attach, neck, along(center, up, r * 0.56)],
        kind === 4 ? [0.00089, 0.00091, 0.00113] : [0.0019, 0.0015, 0.0013],
        high ? 6 : 3,
        kind === 4 ? rgb(0x8caa43) : color,
        undefined,
        Surface.Matte,
      );
      if (kind >= 8) {
        nurseryFruit(f, kind, center, r, ready, lod, t.seed + i * 163);
        return;
      }
      const s = !ready || kind >= 6 ? Surface.Magic : Surface.Fruit;
      const tint = !ready
        ? rgb(0x92b642, 0.86 + size * 0.21)
        : kind === 6
          ? rgb(0x77d7ff)
          : kind === 7
            ? rgb(0xffbe31)
            : kind === 4
              ? rgb(0xffedde, 1.08)
              : gray(1);
      f.globe(
        center,
        [r, r * ratio, r],
        tint,
        high ? 24 : lod === 1 ? 9 : 5,
        high ? 18 : lod === 1 ? 7 : 4,
        s,
        fruitUV(kind),
        (n, a) => {
          const [x, y, z] = n;
          let w = 1;
          if (kind === 0) w = 1 + 0.125 * y + 0.031 * Math.cos(5 * a);
          if (kind === 3) w = 1 - y * 0.16;
          if (kind === 1 || kind === 5) w -= 0.055 * Math.exp(-x * x * 82);
          if (kind === 4) w = 1 + 0.139 * y;
          if (kind === 7) w *= 0.83 + 0.215 * Math.cos(a * 5);
          const dimple = kind === 0 ? 0.225 : kind === 4 ? 0.16 : kind === 2 ? 0.02 : 0.11;
          return [
            w * x,
            y - dimple * Math.pow(Math.max(y, 0), 12) - 0.092 * Math.min(y, 0) ** 9,
            w * z,
          ];
        },
      );
      if (high && kind !== 4)
        f.globe(
          along(center, up, -r * (ratio - 0.08)),
          [r * 0.092, 0.0019, r * 0.09],
          rgb(0x593325),
          7,
          4,
        );
    });
  return f.size ? f.finish() : null;
}
// Normalized copy of just the item lifted off a limb, including its own
// randomly placed stalk and the cultivar's actual surface and proportions.
export function detached(t: Tree, site: number, now: number) {
  const layout = scaffolds(t),
    { center, radius } = layout.sites[site];
  const mesh = fruit({ ...t, picked: ~(1 << site) }, layout, 6, 0, now)!;
  const p = mesh.positions;
  for (let i = 0; i < p.length; i++) p[i] = (p[i] - center[i % 3]) / radius;
  return mesh;
}
export function siteAt(t: Tree, i: number, index: number, now: number, layout = scaffolds(t)) {
  const s = layout.sites[index],
    k = treeSize(t, now);
  return { center: along(atPlot(i), s.center, k), radius: s.radius * k, angle: s.angle };
}
// First pinch / wheel gesture only. Intersect the selected tree in model space,
// including two-sided curved leaves. Avoid allocating per triangle on mobile.
export function touchCrown(meshes: Geometry[], origin: V, dir: V) {
  const [x, y, z] = dir;
  let distance = Infinity;
  for (const { texture, positions: p, indices16: indices, uvs, colors } of meshes) {
    if (texture === 'shadow') continue;
    for (let i = 0; i < indices.length; i += 3) {
      const a = indices[i] * 3,
        b = indices[i + 1] * 3,
        c = indices[i + 2] * 3;
      const ux = p[b] - p[a],
        uy = p[b + 1] - p[a + 1],
        uz = p[b + 2] - p[a + 2];
      const vx = p[c] - p[a],
        vy = p[c + 1] - p[a + 1],
        vz = p[c + 2] - p[a + 2];
      const nx = y * vz - z * vy,
        ny = z * vx - x * vz,
        nz = x * vy - y * vx;
      const det = ux * nx + uy * ny + uz * nz;
      if (Math.abs(det) < 1e-10) continue;
      const kx = origin[0] - p[a],
        ky = origin[1] - p[a + 1],
        kz = origin[2] - p[a + 2];
      const u = (kx * nx + ky * ny + kz * nz) / det;
      if (u < 0 || u > 1) continue;
      const qx = ky * uz - kz * uy,
        qy = kz * ux - kx * uz,
        qz = kx * uy - ky * ux;
      const v = (x * qx + y * qy + z * qz) / det;
      if (v < 0 || u + v > 1) continue;
      const t = (vx * qx + vy * qy + vz * qz) / det;
      if (t <= 0 || t >= distance) continue;
      if (colors[4 * indices[i] + 3] % 32 === Surface.Leaf) {
        // Target a blade near its midrib. Ignore transparent edges and the
        // crossed sprays that fill the interior of the crown at a distance.
        const m = indices[i] * 2,
          n = indices[i + 1] * 2,
          l = indices[i + 2] * 2;
        const s = (uvs[m] * (1 - u - v) + uvs[n] * u + uvs[l] * v) * 4;
        const h = (uvs[m + 1] * (1 - u - v) + uvs[n + 1] * u + uvs[l + 1] * v) * 4;
        const tile = Math.floor(h) * 4 + Math.floor(s);
        if (tile >= 6) continue;
        const w = ((s % 1) - 0.5) / (tile === 1 ? 0.138 : 0.255);
        const d = ((h % 1) - 0.5) / 0.48;
        if (w * w + d * d > 1) continue;
      }
      distance = t;
    }
  }
  return isFinite(distance) ? along(origin, dir, distance) : null;
}
type Cached = {
  tree: number;
  stage: number;
  lod: number;
  branches: Branches;
  crown: Crown;
  crop: Geometry | null;
  mask: string;
};
// Match the shader's high bit. Only living trees bend, never the cottage,
// a fence made from the same timber, or fruit already on its way to the basket.
function wind(mesh: Geometry) {
  if (mesh.texture !== 'shadow')
    for (let i = 3; i < mesh.colors.length; i += 4) mesh.colors[i] += 256;
}
// A miniature sapling in the occupied square is legible from above.
// The live orchard stays cached at full size while the player works.
function surveyTree() {
  const g = new Shape('solid');
  g.rod([0, 0, 0], [0, 0.36, 0], 0.087, 0.048, rgb(0x946335), 8);
  for (let i = 0; i < 5; i++) {
    const a = (i * turn) / 5;
    g.rod(rad(a, 0.075, 0.06), rad(a, 0.23, 0.017), 0.045, 0.02, rgb(0x8b5c31), 6);
    const top = rad(a, 0.208, 0.358 + i * 0.033);
    g.rod([0, 0.18, 0], top, 0.031, 0.017, rgb(0x774b24), 5);
    g.globe(
      top,
      [0.227, 0.165, 0.209],
      rgb([0x699c2f, 0x598421, 0x7fa536, 0x80ad38, 0x638c1c][i]),
      9,
      6,
    );
  }
  g.globe([0, 0.58, 0], [0.28, 0.165, 0.24], rgb(0x92b93a), 9, 6);
  return g.finish();
}
export class Grove {
  private marker?: Geometry;
  survey(plots: (Tree | null)[], inFrame: ReturnType<typeof frustum>) {
    const models: Model[] = [];
    plots.forEach((t, i) => {
      if (!t) return;
      const pos = atPlot(i);
      if (inFrame(pos, [0.51, 0.78, 0.51]))
        models.push(instance((this.marker ??= surveyTree()), pos, i * 2.4));
    });
    return models;
  }
  // Close inspection always uses the detailed crown. Distant leaves on
  // a small software framebuffer can share the existing mid-range sprays.
  detailedNeighbours = 2;
  private cache = new Map<number, Cached>();
  private perch = new Map<number, number>();
  private movesAt = new Map<number, number>();
  private settle(crown: Crown, plot: number, change = false) {
    const n = crown.perches.length;
    if (!n) return;
    let i = this.perch.get(plot);
    if (i === undefined || i >= n) i = Math.floor(Math.random() * n);
    else if (change) i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
    this.perch.set(plot, i);
    crown.insect = crown.perches[i]();
    wind(crown.insect.mesh);
    return crown.insect;
  }
  nextLadybird(t: Tree, plot: number, now: number) {
    return this.settle(this.tree(t, plot, 0, now).crown, plot, true);
  }
  tree(t: Tree, i: number, lod: number, now: number) {
    const p = phase(t, now);
    const stage = p === 7 ? 6 : p;
    let data = this.cache.get(i);
    if (!data || data.tree !== t.seed || data.stage !== stage || data.lod !== lod) {
      const branches = scaffolds(t);
      data = {
        tree: t.seed,
        stage,
        lod,
        branches,
        crown: crown(t, stage, lod, branches),
        crop: null,
        mask: '',
      };
      data.crown.mesh.forEach(wind);
      this.settle(data.crown, i);
      this.cache.set(i, data);
    }
    const key = [
      t.picked,
      ripeMask(t, now),
      stage === 5 ? Math.floor(progress(t, now) * 40) : 0,
    ].join(',');
    if (data.mask !== key) {
      data.mask = key;
      data.crop = fruit(t, data.branches, stage, lod, now);
      if (data.crop) wind(data.crop);
    }
    return data;
  }
  draw(
    plots: (Tree | null)[],
    now: number,
    v: View,
    focus: number,
    time = 0,
    inFrame = frustum(v),
  ) {
    const models: Model[] = [],
      keep = new Set<number>();
    const visible: { i: number; t: Tree; d: number }[] = [];
    plots.forEach((t, i) => {
      if (!t) return;
      const center = add(atPlot(i), [0, 1.62, 0]);
      if (i !== focus && !inFrame(center, [2.48, 2.48, 2.48])) return;
      visible.push({ i, t, d: len(sub(center, v.eye)) });
    });
    visible.sort((a, b) => a.d - b.d);
    for (const [j, { i, t, d }] of visible.entries()) {
      const before = this.cache.get(i);
      const lod =
        i === focus || (j < this.detailedNeighbours && d < (before?.lod === 0 ? 5.2 : 4.7))
          ? 0
          : d < (before?.lod === 1 ? 12.8 : 12.1)
            ? 1
            : 2;
      const data = this.tree(t, i, lod, now);
      const pos = atPlot(i),
        scale = gray(treeSize(t, now));
      for (const g of data.crown.mesh) models.push(instance(g, pos, 0, scale));
      if (data.crop) models.push(instance(data.crop, pos, 0, scale));
      if (data.crown.insect && i !== focus) {
        const next = this.movesAt.get(i);
        if (next === undefined || time >= next) {
          if (next !== undefined) this.settle(data.crown, i, true);
          this.movesAt.set(i, time + 14 + Math.random() * 14);
        }
      }
      const insect = data.crown.insect;
      if (insect && lod === 0) {
        insect.walk(time);
        models.push(instance(insect.mesh, pos, 0, scale));
      }
      keep.add(i);
    }
    for (const key of this.cache.keys()) if (!keep.has(key)) this.cache.delete(key);
    return models;
  }
}
