import {
  all,
  Shape,
  Surface,
  V,
  add,
  along,
  cross,
  gray,
  len,
  mix,
  mul,
  rad,
  random,
  rgb,
  sub,
  turn,
  unit,
  up,
} from './Geometry';
import { blade } from './FlowerBeds';
import type { Style } from './Collection';

function topper(g: Shape, h: number) {
  const center: V = [0, h * 0.978, 0];
  g.rod([0, h * 0.871, 0], center, 0.019 * h, 0.009 * h, rgb(0xa4691a), 8, all, Surface.Glaze);
  const point = (i: number) => {
    const t = (i * Math.PI) / 5,
      radius = h * (i % 2 ? 0.037 : 0.081);
    return add(center, [Math.sin(t) * radius, Math.cos(t) * radius, 0]);
  };
  for (const side of [-1, 1]) {
    const peak = along(center, [0, 0, side], 0.025 * h);
    for (let i = 0; i < 10; i++) {
      const a = point(i),
        b = point(i + 1);
      const n = mul(unit(cross(sub(b, peak), sub(a, peak))), side);
      const tint = rgb(i % 2 ? 0xffb931 : 0xffe18b);
      const k = g.vertex(peak, n, mul(tint, 1.32), Surface.Glaze);
      g.vertex(a, n, tint, Surface.Glaze);
      g.vertex(b, n, tint, Surface.Glaze);
      g.tri(k, k + 1, k + 2);
    }
  }
}

// Whorled, drooping primary limbs carry shorter upturned branchlets.
// Each tapered spray has a spine and two staggered ranks of individual needles.
export function evergreen(g: Shape, item: Style, detail: boolean) {
  const { id, height: h } = item;
  const snow = id === 82,
    lights = id === 81 || id === 84;
  const color = snow ? 0x56877a : id === 81 ? 0x1c683e : item.color;
  const wood = rgb(0x79492b),
    rng = random(318 + id),
    tiers = detail ? 9 : 6;
  const peak = lights ? 0.92 : 0.995;
  const at = (t: number): V => [0, t * h, 0];
  g.branch(
    [at(-0.024), at(0.099), at(0.44), at(peak)],
    [0.043 * h, 0.03 * h, 0.018 * h, 0.001],
    12,
    wood,
    all,
    Surface.Matte,
  );
  const garland: V[] = [];
  for (let j = 0; j < tiers; j++) {
    const f = j / tiers,
      count = detail ? Math.round(12 - 7 * f) : 7;
    const y = 0.222 + f * (peak - 0.21);
    const spread = h * (0.294 * (1 - f) ** 0.87 + 0.006);
    for (let k = 0; k < count; k++) {
      const a = ((k + rng() * 0.28) * turn) / count + j * golden;
      const u = rad(a),
        v = rad(a + Math.PI * 0.5);
      const start = at(y + 0.041 * (rng() - 0.5));
      const extent = spread * (0.84 + 0.25 * rng());
      const drop = (f * 0.124 - 0.066 + rng() * 0.031) * h;
      const point = (t: number) =>
        along(along(start, u, t * extent), up, drop * t - 0.027 * h * Math.sin(t * Math.PI));
      const tint = rgb(color, 0.71 + 0.39 * rng() + 0.24 * f);
      const density = detail ? 5 : 2;
      if (detail)
        g.branch(
          [point(0), point(0.38), point(0.72), point(1)],
          [0.012, 0.008, 0.005, 0.002],
          4,
          wood,
          all,
          Surface.Matte,
        );
      const tapered = along(sub(point(1), start), up, 0.024 * h);
      blade(
        g,
        start,
        tapered,
        mul(v, 0.068 * h * (1 - 0.65 * f)),
        mul(tint, 0.78),
        mul(up, -0.046 * h),
        detail ? 5 : 3,
        Surface.Needles,
        0.55,
        0.27,
      );
      for (let l = 0; l < density; l++) {
        const t = 0.105 + (0.83 * l) / density;
        const from = point(t);
        for (const d of [-1, 1]) {
          const length = h * (0.058 + 0.119 * (1 - f)) * (1 - 0.36 * t) * (0.81 + 0.32 * rng());
          const axis = unit(along(u, v, d * (1.3 - 0.74 * t)));
          const sprig = mul(along(axis, up, 0.075 + 0.41 * rng() + 0.24 * f), length);
          const side = mul(unit(cross(up, axis)), length * 0.344);
          const arc = mul(up, -length * 0.18);
          const snowed = snow && rng() > 0.32;
          const c = snowed ? rgb(0xe3f3ee, 0.84 + 0.15 * rng()) : mul(tint, 0.82 + 0.37 * rng());
          blade(g, from, sprig, side, c, arc, detail ? 4 : 2, Surface.Needles, 0.61, 0.32);
          if (detail) {
            // Vertical fans break the silhouette even in a level view.
            blade(
              g,
              from,
              mul(sprig, 0.94),
              along(mul(side, 0.23), up, len(side) * 0.83),
              mul(c, 0.86),
              arc,
              3,
              Surface.Needles,
              0.59,
              0.09,
            );
          }
        }
      }
      if (lights && j < tiers - 1 && k % 2 === j % 2) {
        const hook = point(0.82 + 0.17 * rng());
        const radius = h * (0.012 + 0.007 * rng());
        const base = along(hook, up, -radius * 1.54);
        const c = [0xb51920, 0xffba31, 0xffefd3, 0xcd2323, 0xcee6d5][Math.floor(rng() * 5)];
        g.rod(hook, base, radius * 0.067, radius * 0.067, rgb(0xca9b42), 4, all, Surface.Matte);
        g.globe(base, gray(radius), rgb(c), detail ? 12 : 6, detail ? 8 : 4, Surface.Glaze);
        if (detail)
          g.rod(
            along(base, up, radius * 0.85),
            along(base, up, radius * 1.25),
            radius * 0.33,
            radius * 0.25,
            rgb(0xdbc17d),
            7,
            all,
            Surface.Glaze,
          );
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = i * golden,
      from = at(peak - 0.14 + rng() * 0.071);
    blade(
      g,
      from,
      rad(a, 0.028 * h, (0.056 + rng() * 0.071) * h),
      rad(a + 1.57, h * 0.022),
      rgb(snow ? 0xddf4f2 : color, 1.15),
      rad(a, 0.006 * h),
      4,
      Surface.Needles,
      0.71,
    );
  }
  if (lights) {
    if (detail) {
      for (let i = 0; i <= 156; i++) {
        const f = i / 156,
          a = turn * 4.25 * f;
        const p = rad(
          a,
          h * (0.306 * (1 - f) ** 0.94 + 0.032),
          h * (0.155 + 0.685 * f - 0.019 * Math.sin(5 * a)),
        );
        garland.push(p);
        if (i % 3 === 0) {
          g.globe(p, gray(h * 0.0079), rgb(0xffd876, 1.46), 6, 4, Surface.Glaze);
          g.globe(
            along(p, unit([p[0], 0, p[2]]), h * 0.004),
            gray(h * 0.0063),
            rgb(0xffdfac, 1.69),
            6,
            4,
            Surface.Lamp,
          );
        }
      }
      g.branch(
        garland,
        garland.map(() => 0.0025 * h),
        4,
        rgb(0xd9a949),
        all,
        Surface.Matte,
      );
    }
    topper(g, h);
  }
}
const golden = 2.39996323;
