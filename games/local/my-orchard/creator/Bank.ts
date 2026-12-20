import {
  Shape,
  Surface,
  V,
  add,
  along,
  all,
  mix,
  mul,
  pi,
  rad,
  random,
  rgb,
  rot,
  turn,
  unit,
  up,
} from './Geometry';
import { bankRadius, dockAngle } from './Paths';
import { lakeLevel } from './Water';

function pebble(g: Shape, p: V, r: number, rng: () => number) {
  const small = r < 0.078,
    cols = small ? 5 : 9,
    rows = small ? 3 : 5;
  const a = rng() * turn,
    w = 0.62 + 0.62 * rng(),
    h = 0.35 + 0.54 * rng(),
    bias = rng() - 0.5;
  const mineral = rgb(
    [0x998d76, 0x6f7466, 0x7d766c, 0x908574, 0xb4a281][Math.floor(rng() * 5)],
    0.84 + 0.22 * rng(),
  );
  // Flatten the upper faces and shear the strata on a local axis. Reuse
  // the first meridian on the last facet so the stones have no daylight gaps.
  for (let j = 0; j <= rows; j++) {
    const y = -Math.cos((pi * j) / rows),
      span = Math.sin((pi * j) / rows) ** 0.71;
    for (let k = 0; k < cols; k++) {
      const angle = (k * turn) / cols;
      const radius = span * (0.86 + 0.19 * rng() + 0.065 * Math.sin(3 * angle + bias));
      const x = radius * Math.sin(angle),
        z = radius * Math.cos(angle);
      const pos = rot(
        [r * w * (x + bias * 0.46 * y), r * h * (y + 0.16 * x - 0.081 * z), r * z],
        a,
      );
      const normal = rot(unit([x / w + bias * 0.16, y / h - 0.14 * x, z + 0.094 * y]), a);
      const index = g.vertex(
        add(p, pos),
        normal,
        mul(mineral, 0.81 + 0.14 * y + rng() * 0.13),
        Surface.Gravel,
      );
      if (j) {
        const next = index + (k === cols - 1 ? 1 - cols : 1);
        g.panel(index - cols, next - cols, index, next);
      }
    }
  }
}

function reedBed(g: Shape, a: number, rng: () => number) {
  const base = rad(a, bankRadius + 0.118, 0.028);
  // Narrow arching leaves grow in fans and turn edge-on at their tips.
  for (let i = 0; i < 23; i++) {
    const theta = turn * rng(),
      origin = add(base, rad(theta, 0.23 * rng()));
    const height = 0.19 + 0.73 * rng(),
      reach = (1.24 - height) * (0.16 + 0.39 * rng());
    const tint = rgb([0x668b2c, 0x95ad46, 0x426b27, 0x879435][i % 4]);
    const width = 0.009 + 0.017 * rng();
    const sag = 0.14 + 0.46 * reach;
    for (let j = 0; j <= 5; j++) {
      const t = j / 5,
        tangent = theta + t * t * 0.79;
      const p = add(origin, rad(theta, reach * t * t, height * (t + sag * Math.sin(t * pi))));
      const edge = rad(tangent + pi / 2, width * (1 - 0.99 * t * t));
      for (const side of [-1, 1]) {
        const n = unit(rad(tangent + side * 0.45, -1, 0.22 + 1.27 * reach * t));
        const k = g.vertex(
          along(p, edge, side),
          n,
          mul(tint, (0.49 + t * 0.66) * (1 + side * 0.083)),
          Surface.Sedge,
          side,
          t,
        );
        if (j && side === 1) g.panel(k - 3, k - 2, k - 1, k);
      }
    }
  }
  for (let i = 0; i < 3; i++) {
    const theta = turn * rng(),
      root = add(base, rad(theta, rng() * 0.16));
    const tip = add(root, rad(theta, 0.058 + rng() * 0.115, 0.58 + 0.48 * rng()));
    const at = (k: number) => mix(root, tip, k);
    g.rod(root, at(1.06), 0.006, 0.003, rgb(0x70742e), 5, all, Surface.Matte);
    g.branch(
      [at(0.818), at(0.838), at(0.979), tip],
      [0.008, 0.019, 0.017, 0.005],
      7,
      rgb(i === 1 ? 0x703f25 : 0x884523),
      all,
      Surface.Matte,
    );
  }
}

function lily(g: Shape, p: V, r: number, flower: boolean, rng: () => number) {
  const start = rng() * turn,
    tint = rgb(rng() < 0.68 ? 0x63822d : 0x486f39);
  const foot = g.vertex(p, up, mul(tint, 0.59), Surface.Lily);
  for (let i = 0; i <= 24; i++) {
    const a = start + 0.11 + ((turn - 0.22) * i) / 24;
    const l = r * (1 + 0.04 * Math.sin(5 * a) + 0.023 * Math.sin(9 * a));
    const k = g.vertex(
      add(p, rad(a, l, 0.006 + 0.005 * Math.sin(4 * a))),
      unit(rad(a, -0.15, 1)),
      mul(tint, i % 2 ? 0.93 : 1.14),
      Surface.Lily,
      Math.cos(a - start),
      Math.sin(a - start),
    );
    if (i) g.tri(foot, k - 1, k);
  }
  if (!flower) return;
  const bud = add(p, rad(start + pi, 0.036, 0.016));
  const blush = rgb(rng() > 0.33 ? 0xe979a5 : 0xffdfdc);
  // Offset the inner whorl. Each petal cups towards the pollen.
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4;
    const r = 0.117 - i * 0.0039,
      h = 0.045 + i * 0.0024;
    for (let j = 0; j < 4; j++) {
      const t = j / 3,
        axis = rad(a, r * t, h * t * t + 0.013 * Math.sin(pi * t));
      const half = (1 - i * 0.014) * (0.011 + 0.022 * Math.sin(pi * t) - 0.01 * t);
      for (let col = -1; col <= 1; col++) {
        const n = unit(rad(a - col * 0.67, -0.52 - t, 0.95));
        const offset = add(
          axis,
          rad(a + pi / 2, col * half, Math.abs(col) * 0.012 * Math.sin(pi * t)),
        );
        const c = mix(rgb(0xfff3cd), blush, Math.min(1, t * t + 0.22 * Math.abs(col)));
        const idx = g.vertex(add(bud, offset), n, mul(c, 0.8 + 0.175 * t));
        if (j && col > -1) g.panel(idx - 4, idx - 3, idx - 1, idx);
      }
    }
  }
  g.globe(add(bud, [0, 0.048, 0]), [0.029, 0.024, 0.029], rgb(0xfbb32b), 8, 5);
}

export function bank() {
  const g = new Shape('terrain'),
    rng = random(63);
  const gravel = rgb(0xc7ad80),
    moss = rgb(0x767c38);
  for (let i = 0; i <= 420; i++) {
    const a = (i * turn) / 420;
    const drift = 0.048 * Math.sin(a * 37) + 0.037 * Math.sin(a * 24) + 0.025 * Math.sin(a * 89);
    const beach = [
      [-0.251, -0.141],
      [-0.132 + drift, lakeLevel],
      [0.016, 0.103],
      [0.177 + drift, 0.073],
      [0.376 + drift, -0.018],
    ];
    for (let j = 0; j < beach.length; j++) {
      const [d, y] = beach[j];
      const color = mix(gravel, moss, (j / 4) ** 2 * (0.68 + 0.25 * Math.sin(a * 13)));
      const k = g.vertex(
        rad(a, bankRadius + d, y),
        unit(rad(a, j < 2 ? -0.76 : 0.23, 1)),
        color,
        Surface.Gravel,
        0,
        j < 3 ? 0 : j === 3 ? 0.52 : 1.25,
      );
      if (i && j) g.panel(k - 6, k - 5, k - 1, k);
    }
  }
  for (let i = 0; i < 420; i++) {
    const a = (i * turn) / 420;
    // Clear landings and a gently sloping beach for waterfowl.
    if (Math.abs(a - dockAngle) < 0.094 || (a > 2.48 && a < 2.98)) continue;
    if (rng() < 0.67) {
      const r = 0.055 + rng() ** 2 * 0.214;
      pebble(g, rad(a, bankRadius - 0.129 + 0.207 * rng(), 0.084), r, rng);
      if (r > 0.11) pebble(g, rad(a + 0.006, bankRadius + 0.168, 0.094), r * 0.33, rng);
    }
    if (i % 15 === 3 || i % 32 === 0) reedBed(g, a, rng);
    if (i % 29 === 5) {
      const count = 3 + Math.floor(3 * rng());
      for (let j = 0; j < count; j++) {
        const leaf = rad(
          a + j * 0.015,
          bankRadius - 0.45 - rng() * 0.46,
          lakeLevel + 0.013 + rng() * 0.006,
        );
        lily(g, leaf, 0.108 + 0.098 * rng(), j === 1, rng);
      }
    }
  }
  return g.finish();
}
