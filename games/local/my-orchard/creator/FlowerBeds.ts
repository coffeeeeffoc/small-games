import {
  Surface,
  Shape,
  V,
  add,
  along,
  all,
  rad,
  rgb,
  turn,
  up,
  unit,
  cross,
  mul,
  random,
  mix,
  sub,
  len,
  gray,
} from './Geometry';
import type { Style } from './Collection';

const golden = 2.39996323;
function plane(n: V) {
  const u = unit(cross(Math.abs(n[1]) > 0.995 ? [1, 0, 0] : up, n)),
    v = cross(n, u);
  return (a: number) => along(mul(u, Math.cos(a)), v, Math.sin(a));
}

// A curved midrib with two independently shaded halves. The first and last
// rows can be narrower than the blade, even when the tip bends down.
export function blade(
  g: Shape,
  base: V,
  axis: V,
  side: V,
  c: V,
  arch: V,
  rows: number,
  mat = Surface.Herb,
  round = 0.78,
  fold = 0.19,
) {
  const width = len(side),
    forward = unit(axis),
    across = unit(side);
  const main = unit(cross(forward, across)),
    cols = rows > 6 ? 4 : 2;
  for (let j = 0; j <= rows; j++) {
    const t = j / rows,
      bulge = 4 * t * (1 - t);
    const p = along(along(base, axis, t), arch, bulge);
    const tangent = unit(along(axis, arch, 4 - 8 * t));
    const normal = unit(cross(tangent, side));
    const w =
      0.016 +
      Math.sin(Math.PI * t) ** round * (mat === Surface.Petal ? 0.72 + 0.53 * t : 1.16 - 0.4 * t);
    for (let k = 0; k <= cols; k++) {
      const x = (2 * k) / cols - 1,
        m = Math.abs(x),
        ripple = Math.sin(14 * t + x * 2.7);
      const point = along(
        along(p, side, x * w * (1 + 0.045 * ripple)),
        main,
        width * w * (fold * (1 - m) + 0.068 * ripple * m),
      );
      const n = unit(along(normal, across, x * (fold + 0.12 * ripple)));
      const shade = (mat === Surface.Petal ? 0.82 : 0.68) + 0.31 * t + 0.08 * (1 - m);
      const i = g.vertex(point, n, mul(c, shade), mat, x, t);
      if (j && k) g.panel(i - cols - 2, i - cols - 1, i - 1, i);
    }
  }
}

function leaves(
  g: Shape,
  item: Style,
  origin: V,
  a: number,
  length: number,
  tint: V,
  large: boolean,
  rng: () => number,
) {
  const { shape, id } = item,
    big = id === 1,
    grass = shape === 7;
  const width = big ? 0.465 : grass ? 0.06 : id === 68 ? 0.135 : id === 72 ? 0.47 : 0.316;
  const dir = rad(a),
    side = rad(a + Math.PI / 2);
  const tilt = big ? 0.35 - 0.66 * rng() : grass ? 0.1 + 0.87 * rng() : 0.31 + 0.51 * rng();
  const stalk = along(origin, rad(a, 1, 0.51), length * (big ? 0.38 : 0.145));
  if (large) g.rod(origin, stalk, 0.006, 0.0035, rgb(0x528329), 5, all, Surface.Matte);
  const from = large ? stalk : origin;
  const arc = rad(a, 0.05 * length, (big ? 0.27 : 0.22) * length);
  blade(
    g,
    from,
    rad(a, length, length * tilt),
    mul(side, length * width),
    tint,
    arc,
    large ? (big ? 9 : 5) : 2,
    Surface.Herb,
    big ? 0.54 : 0.83,
    big ? 0.23 : 0.16,
  );
  if (big && large) {
    // Prominent veins branch from the petiole of the heart-shaped leaves.
    for (const sign of [-1, 1])
      blade(
        g,
        from,
        add(
          mul(dir, length * 0.28),
          rad(a + sign * 1.28, length * 0.39, length * (0.18 + tilt * 0.24)),
        ),
        mul(side, length * 0.185),
        mul(tint, 0.93),
        mul(arc, 0.49),
        5,
        Surface.Herb,
        0.7,
        0.21,
      );
  }
}

function daisy(
  g: Shape,
  item: Style,
  head: V,
  n: V,
  r: number,
  detail: boolean,
  rng: () => number,
) {
  const { id, shape, color, petals } = item,
    sunflower = id === 1;
  const circle = plane(n),
    rays = detail ? petals : Math.min(petals, 10);
  const disk = r * (sunflower ? 0.46 : shape === 0 ? 0.34 : shape === 3 ? 0.11 : 0.2);
  if (detail) {
    for (let i = 0; i < 9; i++) {
      const outward = circle(golden * i);
      blade(
        g,
        along(head, n, -r * 0.14),
        along(mul(outward, r * 0.63), n, -r * 0.08),
        mul(cross(n, outward), r * 0.146),
        rgb(0x50802a),
        mul(n, 0.08 * r),
        3,
      );
    }
  }
  const layers = !detail ? 1 : shape === 3 ? 4 : sunflower || id === 9 || id === 41 ? 2 : 1;
  for (let layer = 0; layer < layers; layer++) {
    const q = layer / layers;
    const bloom = shape === 3 || shape === 1;
    for (let k = 0; k < rays; k++) {
      const t = (turn * (k + 0.18 * rng() + layer * 0.47)) / rays;
      const dir = circle(t),
        side = cross(n, dir);
      const curl =
        shape === 1
          ? 0.88
          : shape === 5
            ? 0.53
            : shape === 3
              ? 0.34 + 0.62 * q
              : sunflower
                ? -0.23 + 0.48 * q
                : id === 8
                  ? -0.39
                  : 0.11;
      const length =
        r * (0.91 + 0.19 * rng()) * (sunflower ? 0.72 - 0.12 * q : bloom ? 0.96 - 0.62 * q : 1);
      const reach = length * (1 - 0.35 * Math.max(0, curl));
      const width = sunflower
        ? r * (0.083 + 0.027 * rng())
        : length * Math.min(0.63, (bloom ? 5.3 : 3.24) / rays);
      const base = along(
        along(head, dir, disk * (sunflower ? 0.76 : 0.36)),
        n,
        r * (layer * 0.029 - 0.025),
      );
      const axis = along(
        along(mul(dir, reach), n, r * (curl + rng() * 0.15)),
        side,
        r * (rng() - 0.5) * 0.17,
      );
      const tint = rgb(
        sunflower ? (layer ? 0xffc720 : 0xf5980e) : color,
        0.85 + 0.21 * rng() - 0.08 * q,
      );
      const roll = (bloom ? -0.1 : shape === 5 ? 0.31 : 0.105) * r;
      blade(
        g,
        base,
        axis,
        mul(side, width),
        tint,
        mul(n, roll),
        detail ? (bloom || sunflower ? 7 : 5) : 2,
        Surface.Petal,
        bloom ? 0.39 : sunflower ? 0.68 : 0.53,
        bloom ? -0.29 : 0.23,
      );
    }
  }
  if (sunflower) {
    // A shallow, inclined receptacle carries a real Fermat spiral of seeds.
    const center = along(head, n, 0.025 * r);
    for (let j = 0; j <= 6; j++) {
      const u = j / 6;
      for (let i = 0; i <= 23; i++) {
        const axis = circle((i * turn) / 23);
        const p = along(along(center, axis, disk * u), n, r * (0.13 - 0.063 * u * u));
        const c = rgb(u > 0.89 ? 0x9a5917 : u < 0.42 ? 0x49321a : 0x683719, 0.85 + 0.27 * rng());
        const k = g.vertex(p, unit(along(n, axis, u * 0.4)), c, Surface.Floret, u, i / 23);
        if (j && i) g.panel(k - 25, k - 24, k - 1, k);
      }
    }
    g.rod(
      along(head, n, -0.16 * r),
      along(head, n, 0.095 * r),
      disk * 0.48,
      disk,
      rgb(0x708136),
      14,
      all,
      Surface.Matte,
    );
    if (detail)
      for (let i = 0; i < 167; i++) {
        const u = Math.sqrt(i / 167);
        const p = along(along(center, circle(golden * i), disk * u), n, r * (0.13 - 0.063 * u * u));
        const seed = rgb(u > 0.87 ? 0xe79823 : u < 0.31 ? 0x634829 : 0x986125, 0.78 + 0.42 * rng());
        g.globe(p, gray(r * (0.019 + 0.012 * u)), seed, 4, 3);
      }
  } else if (shape === 3) {
    // Fold the youngest petals into a tight spiral above the open cup.
    for (let j = 0; j < (detail ? 10 : 4); j++) {
      const u = j / 10,
        dir = circle(golden * j),
        crossing = cross(n, dir);
      const base = along(along(head, n, 0.49 * r), dir, r * (0.053 + u * 0.063));
      const lift = along(
        along(mul(n, r * (0.34 - 0.142 * u)), dir, r * u * 0.13),
        crossing,
        0.15 * r,
      );
      blade(
        g,
        base,
        lift,
        mul(crossing, r * (0.19 - 0.079 * u)),
        rgb(color, 0.62 + 0.37 * u),
        mul(dir, 0.108 * r),
        detail ? 5 : 2,
        Surface.Petal,
        0.24,
        -0.45,
      );
    }
  } else {
    const diskCenter = along(head, n, (shape === 0 ? 0.057 : 0.3) * r);
    g.globe(diskCenter, gray(disk), rgb(shape === 0 && id !== 5 ? 0x773717 : 0xf4ae25), 10, 6);
    if (detail)
      for (let i = 0; i < (shape === 0 ? 26 : 7); i++) {
        const u = Math.sqrt(i / (shape === 0 ? 26 : 7)),
          d = circle(i * golden);
        const tip = along(
          along(diskCenter, d, disk * u),
          n,
          disk * Math.sqrt(1 - u * u) + (shape === 0 ? 0 : r * 0.25),
        );
        if (shape !== 0)
          g.rod(diskCenter, tip, 0.0024, 0.0016, rgb(0xf8d977), 4, all, Surface.Matte);
        g.globe(
          tip,
          gray(r * (shape === 0 ? 0.037 : 0.045)),
          rgb(0xffbc39, 0.78 + 0.23 * rng()),
          5,
          3,
        );
      }
  }
}

function floret(g: Shape, base: V, n: V, r: number, c: V, detail: boolean) {
  const circle = plane(n),
    count = detail ? 5 : 3;
  for (let i = 0; i < count; i++) {
    const axis = circle((i * turn) / count),
      side = cross(n, axis);
    const root = g.vertex(base, n, mul(c, 0.63), Surface.Petal, 0, 0);
    for (const sign of [-1, 1]) {
      const point = along(along(along(base, axis, 0.63 * r), side, 0.45 * sign * r), n, 0.24 * r);
      g.vertex(point, unit(along(n, side, 0.56 * sign)), c, Surface.Petal, sign, 0.6);
    }
    g.vertex(
      along(along(base, axis, r), n, 0.36 * r),
      unit(along(n, axis, -0.3)),
      mul(c, 1.13),
      Surface.Petal,
      0,
      1,
    );
    g.panel(root);
  }
  if (detail) g.globe(along(base, n, 0.129 * r), gray(r * 0.16), rgb(0xffedb3), 4, 3);
}

export function flowers(g: Shape, item: Style, detail = true) {
  const { shape, height, petals, color, id } = item,
    rng = random(id * 743);
  const count = !detail ? 3 : id === 1 ? 3 : height > 1.2 ? 4 : height > 0.7 ? 5 : 7;
  for (let j = 0; j < count; j++) {
    const a = j * golden + 0.16 * rng(),
      root = rad(a, j ? 0.136 + 0.15 * rng() : 0);
    const h = height * (j ? (id === 1 ? (j === 1 ? 0.78 : 0.63) : 0.64 + 0.33 * rng()) : 1);
    const green = rgb(id === 1 ? 0x648b37 : 0x568733, 0.78 + 0.23 * rng());
    const radius = id === 1 ? 0.195 * (j ? 0.78 : 1) : Math.min(0.14, 0.039 + 0.075 * h);
    const flowered = shape < 6;
    const foot = along(root, up, -0.022);
    if (shape === 6) {
      const total = detail ? 19 : 8;
      for (let k = 0; k < total; k++) {
        const b = k * golden + j,
          f = k / total;
        const reach = (0.11 + 0.43 * f) * h;
        const thin = id === 54 || id === 53 || id === 56;
        const width = h * (id === 54 ? 0.013 : thin ? 0.032 : 0.089);
        blade(
          g,
          foot,
          rad(b, reach, h * (0.96 - 0.71 * f)),
          rad(b + 1.57, width),
          rgb(color, 0.71 + 0.4 * rng()),
          rad(b, -reach * 0.22, h * 0.174),
          detail ? 6 : 3,
          Surface.Herb,
          id === 51 ? 0.37 : 0.75,
          id === 49 ? 0.46 : 0.19,
        );
      }
      continue;
    }
    if (id === 65 || id === 66) {
      const wood = rgb(id === 65 ? 0x749544 : 0x5c4941, 0.85 + 0.27 * rng());
      const stem = (f: number) => add(foot, rad(a, 0.078 * f + 0.142 * f * f, h * f));
      const count = detail ? 10 : 6;
      for (let k = 0; k < count; k++) {
        const f = k / count,
          axis = stem((k + 1) / count);
        const r = (0.013 + 0.007 * (1 - f)) * (j ? 0.8 : 1);
        g.rod(stem(f), axis, r, r * 0.903, wood, detail ? 8 : 5, all, Surface.Matte);
        if (detail) {
          g.rod(
            along(axis, up, -0.009),
            axis,
            r * 1.087,
            r * 1.044,
            mul(wood, 0.59),
            8,
            all,
            Surface.Matte,
          );
          g.rod(
            axis,
            along(axis, up, 0.0054),
            r * 1.117,
            r * 0.97,
            rgb(0xbbbd77),
            8,
            all,
            Surface.Matte,
          );
        }
        if (f < 0.31) continue;
        const b = a + k * 2.95,
          reach = h * (0.19 - 0.086 * f) * (0.75 + 0.5 * rng());
        const tip = add(axis, rad(b, reach, reach * 0.43));
        const branch = along(mix(axis, tip, 0.68), up, 0.061);
        g.branch([axis, branch, tip], [0.006, 0.0037, 0.001], 5, wood, all, Surface.Matte);
        for (let l = 0; l < (detail ? 9 : 4); l++) {
          const t = l / (detail ? 8 : 3),
            start = t < 0.68 ? mix(axis, branch, t / 0.68) : mix(branch, tip, (t - 0.68) / 0.32);
          const angle = b + (l % 2 ? -1 : 1) * (1.36 - 0.95 * t);
          const L = 0.123 + 0.098 * rng(),
            drop = L * (0.41 - 0.87 * t + 0.2 * rng());
          blade(
            g,
            start,
            rad(angle, L, drop),
            rad(angle + 1.57, L * 0.103),
            rgb(color, 0.57 + 0.54 * rng()),
            rad(angle, 0.014, 0.044),
            detail ? 5 : 2,
            Surface.Herb,
            0.94,
            0.21,
          );
        }
      }
      continue;
    }
    const sway = rad(a, 0.04 + h * (0.055 + 0.065 * rng()));
    const n = unit(
      rad(
        (rng() - 0.5) * 0.72 + Math.sin(a) * 0.62,
        1,
        id === 1 ? 0.04 + 0.29 * rng() : 0.89 + rng() * 0.7,
      ),
    );
    const head = along(
      add(add(root, sway), [0, h - (flowered ? 0.52 * radius : 0), 0]),
      n,
      id === 1 ? radius * 0.43 : 0,
    );
    const arc = rad(a + 1.37, h * (rng() - 0.5) * 0.18);
    const stem = (t: number) => {
      const p = along(mix(foot, head, t), arc, 4 * t * (1 - t));
      return id === 1 ? along(p, n, radius * (t ** 8 - t) * 0.5) : p;
    };
    const segments = detail ? 8 : 3;
    const path = Array.from({ length: segments + 1 }, (_, i) => stem(i / segments));
    const thick = id === 1 ? 0.017 : shape === 9 ? 0.022 : 0.0055 * h + 0.003;
    g.branch(
      path,
      path.map((_, i) => thick * (1.07 - (0.53 * i) / segments)),
      detail ? 8 : 4,
      green,
      all,
      Surface.Matte,
    );
    const nodes = shape === 8 ? 14 : shape === 9 ? 7 : id === 1 ? 10 : 6;
    for (let k = 0; k < (detail ? nodes : 5); k++) {
      const b = a + golden * k,
        f = k / (detail ? nodes : 5);
      const origin = stem(0.1 + f * (shape >= 8 ? 0.89 : 0.64));
      const length =
        (id === 1 ? 0.296 : shape === 7 ? 0.355 : Math.min(0.245, h * 0.31)) * (1 - f * 0.32);
      const leaf = rgb(shape >= 8 ? color : id === 1 ? 0x48812c : 0x579137, 0.75 + 0.43 * rng());
      if (shape === 9) {
        const end = along(origin, rad(b, 1, 0.48 + 0.28 * rng()), 0.14 + h * (0.19 - 0.08 * f));
        g.rod(origin, end, 0.012, 0.0035, green, 5, all, Surface.Matte);
        for (let q = 0; q < (detail ? 11 : 3); q++) {
          const t = q / (detail ? 11 : 3);
          leaves(
            g,
            item,
            mix(origin, end, t),
            b + q * golden,
            length * 0.58,
            rgb(color, 0.68 + 0.5 * rng()),
            false,
            rng,
          );
          if ((id === 76 || id === 78) && q % 4 === 3) {
            const p = along(mix(origin, end, t), up, -0.027);
            g.globe(p, gray(0.023), rgb(id === 76 ? 0x494795 : 0xe63f28), 7, 5, Surface.Glaze);
          }
        }
      } else leaves(g, item, origin, b, length, leaf, detail, rng);
    }
    if (shape >= 8) continue;
    if (shape === 2 || shape === 7) {
      const count = detail ? petals || 16 : 5,
        flower = shape === 2;
      for (let k = 0; k < count; k++) {
        const t = k / count,
          p = stem(1 - 0.34 * t);
        const dir = unit(rad(k * golden, 1, id === 23 ? -0.55 : 0.71)),
          r = (0.66 + 0.34 * t) * (flower ? 0.041 : 0.024);
        const bud = along(p, dir, r * 0.92);
        g.rod(p, bud, 0.004, 0.0026, green, 4, all, Surface.Matte);
        if (flower) floret(g, bud, dir, r, rgb(color, 0.76 + 0.29 * rng()), detail);
        else {
          const bladeDir = rad(k * golden, r * 0.85, r * (id === 64 ? 1.5 : 2.8));
          blade(
            g,
            p,
            bladeDir,
            mul(unit(cross(dir, up)), r * 0.61),
            rgb(color, 0.7 + 0.41 * rng()),
            mul(up, 0.007),
            detail ? 4 : 2,
            Surface.Petal,
            0.6,
          );
          if (detail)
            g.rod(
              add(p, bladeDir),
              along(add(p, bladeDir), dir, 0.053),
              0.0019,
              0.0002,
              rgb(color),
              3,
              all,
              Surface.Matte,
            );
        }
      }
    } else if (shape === 4) {
      const count = detail ? petals * 2 : 7,
        size = radius * 1.04;
      for (let i = 0; i < count; i++) {
        const f = i / count,
          v = 0.98 - f * 1.14;
        const dir = rad(i * golden, Math.sqrt(1 - v * v), v);
        const bud = along(head, dir, size * (0.88 + 0.23 * rng()));
        g.rod(head, bud, 0.0035, 0.002, green, 4, all, Surface.Matte);
        floret(g, bud, dir, size * (0.32 + rng() * 0.1), rgb(color, 0.74 + 0.45 * rng()), detail);
      }
    } else daisy(g, item, head, n, radius, detail, rng);
  }
}
