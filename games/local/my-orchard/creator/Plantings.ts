import {
  Surface,
  Shape,
  V,
  add,
  along,
  gray,
  rad,
  rgb,
  turn,
  up,
  unit,
  cross,
  mul,
  random,
  instance,
  Geometry,
  Model,
} from './Geometry';
import { byId, Style } from './Collection';

// Four small borders between rows. No tree plot, path or pet bowl is consumed.
export function spotAt(i: number): V {
  return [[-1.65, 1.45, 3.45, 6.45][i % 4], 0, [1.17, -1.35, -3.62, -6.12][i >> 2]];
}

function flowers(g: Shape, item: Style) {
  const { shape, height, petals, color, id } = item;
  const rng = random(id * 743),
    green = rgb(0x50853c),
    tint = rgb(color);
  const count = height > 1.2 ? 3 : height > 0.7 ? 5 : 7;
  // Bent leaf or petal, with a raised central rib and a pointed tip.
  function blade(base: V, axis: V, side: V, c: V, lift: V) {
    const n = unit(cross(side, axis));
    const p = add(along(base, axis, 0.57), lift);
    const k = g.vertex(base, n, mul(c, 0.69));
    g.vertex(along(p, side, -1), n, c);
    g.vertex(along(p, lift, 0.52), unit(add(n, up)), mul(c, 1.08));
    g.vertex(add(p, side), n, c);
    g.vertex(add(base, axis), n, mul(c, 1.14));
    g.tri(k, k + 1, k + 2);
    g.tri(k + 1, k + 4, k + 2);
    g.tri(k, k + 2, k + 3);
    g.tri(k + 2, k + 4, k + 3);
  }
  for (let j = 0; j < count; j++) {
    const a = j * 2.4,
      root = rad(a, j ? 0.15 + 0.18 * rng() : 0),
      h = height * (j ? 0.63 + 0.35 * rng() : 1);
    const head = add(root, rad(a, 0.03 + h * 0.055, h));
    const size = Math.min(0.13, 0.043 + 0.056 * h);
    if (shape === 6) {
      for (let k = 0; k < 17; k++) {
        const b = k * 2.4,
          s = k / 17;
        blade(
          root,
          rad(b, (0.13 + 0.32 * s) * h, h * (1 - 0.7 * s)),
          rad(b + 1.57, h * (id === 54 ? 0.013 : 0.085)),
          rgb(color, 0.65 + 0.43 * rng()),
          [0, 0.09 * h, 0],
        );
      }
      continue;
    }
    g.rod(root, head, 0.009 * h + 0.003, 0.004 * h, green, 5, undefined, Surface.Matte);
    const nodes = shape === 8 ? 11 : 6;
    for (let k = 0; k < nodes; k++) {
      const b = a + 2.4 * k;
      const origin = add(
        root,
        mul(add(head, mul(root, -1)), 0.1 + (k / nodes) * (shape === 8 ? 0.88 : 0.64)),
      );
      const len = shape === 7 ? 0.35 : Math.min(0.23, h * 0.29);
      const width = shape === 7 ? 0.045 : shape === 8 && height > 1.4 ? 0.13 : 0.34;
      blade(
        origin,
        rad(b, len, len * (0.24 + rng() * 0.62)),
        rad(b + 1.57, len * width),
        shape === 8 || shape === 9
          ? rgb(color, 0.74 + 0.48 * rng())
          : rgb(0x609739, 0.7 + 0.43 * rng()),
        [0, len * 0.31, 0],
      );
    }
    if (shape === 8) continue;
    if (shape === 9) {
      for (let k = 0; k < 9; k++) {
        const p = add(head, rad(k * 2.4, 0.13, -k * 0.028));
        g.globe(p, [0.139, 0.16, 0.139], rgb(color, 0.68 + 0.4 * rng()), 7, 5);
        if (id === 76 || id === 78)
          g.globe(add(p, [0, 0.04, 0.13]), gray(0.021), rgb(id === 76 ? 0x5554a3 : 0xd74029), 6, 4);
      }
      continue;
    }
    if (shape === 2 || shape === 7) {
      const steps = petals || 13,
        r = shape === 2 ? 0.026 : 0.017;
      for (let k = 0; k < steps; k++) {
        const p = add(head, rad(k * 2.4, r * 0.76, -k * h * 0.026));
        g.globe(p, [r, r * 1.46, r], rgb(color, 1 - 0.023 * k), 6, 4);
      }
      continue;
    }
    const normal = unit(
      rad(Math.sin(a) * 0.83, 0.75 + rng() * 0.35, shape === 0 && id === 1 ? 0.36 : 1.12),
    );
    const side = unit(cross(up, normal)),
      vertical = cross(normal, side);
    if (shape === 4) {
      for (let k = 0; k < petals; k++)
        g.globe(
          add(head, rad(k * 2.4, size * Math.sqrt(k / petals), size * (1 - k / petals))),
          gray(size * 0.41),
          rgb(color, 0.78 + 0.36 * rng()),
          6,
          4,
        );
      continue;
    }
    const layers = shape === 3 ? 3 : 1;
    for (let layer = 0; layer < layers; layer++) {
      const reach = size * (1.16 - layer * 0.28);
      for (let k = 0; k < petals; k++) {
        const t = (turn * k) / petals + layer * 0.32;
        const dir = add(mul(side, Math.cos(t)), mul(vertical, Math.sin(t)));
        const curl =
          shape === 1 ? 0.83 : shape === 5 ? 0.53 : shape === 3 ? 0.35 + 0.27 * layer : 0.07;
        blade(
          head,
          add(mul(dir, reach * (1 - curl * 0.45)), mul(normal, size * curl)),
          mul(cross(normal, dir), reach * Math.min(0.49, 3.35 / petals)),
          mul(tint, 0.86 + 0.19 * rng()),
          mul(normal, size * (shape === 1 ? -0.02 : 0.12)),
        );
      }
    }
    const disk = along(head, normal, size * (shape === 3 ? 0.63 : 0.1));
    const radius = size * (shape === 0 ? 0.38 : 0.22);
    g.globe(disk, gray(radius), rgb(shape === 0 ? 0x753e1b : 0xffbe31), 10, 6);
    if (id === 1)
      for (let k = 0; k < 27; k++) {
        const t = k * 2.4,
          u = Math.sqrt(k / 27);
        g.globe(
          add(
            disk,
            add(
              mul(normal, radius * Math.sqrt(1 - u * u)),
              add(mul(side, radius * u * Math.cos(t)), mul(vertical, radius * u * Math.sin(t))),
            ),
          ),
          gray(0.005),
          rgb(0xbe7624),
          5,
          3,
        );
      }
  }
}
function ornaments(g: Shape, item: Style) {
  const { height: h, shape, color, id } = item,
    c = rgb(color);
  const at = (y: number): V => [0, y * h, 0];
  const ball = (p: V, r: number, hex: number) => g.globe(p, gray(r * h), rgb(hex), 9, 6);
  if (shape === 10) {
    g.rod(at(0), at(0.91), 0.076, 0.042, rgb(0x764428), 9);
    for (let j = 0; j < 5; j++) {
      const radius = h * (0.31 - 0.043 * j),
        y = 0.13 + j * 0.146;
      for (let k = 0; k < 14; k++) {
        const p = rad((k * turn) / 14 + j, radius, h * y);
        g.rod(
          at(y + 0.23),
          p,
          0.098 * h,
          0.002,
          rgb(color, 0.93 + 0.052 * j + 0.12 * (k % 2)),
          7,
          undefined,
          Surface.Matte,
        );
        if (id !== 83 && k % 2 === 0)
          ball(along(p, up, h * 0.03), 0.018, [0xffc251, 0xff3937, 0xfff6cf][(k + j) % 3]);
      }
    }
    if (id === 81 || id === 84)
      for (let k = 0; k < 5; k++) {
        const t = (k * turn) / 5;
        g.rod(
          at(1),
          [0.086 * h * Math.sin(t), h * (1 + 0.086 * Math.cos(t)), 0],
          h * 0.041,
          0,
          rgb(0xffcf49),
          6,
        );
      }
  } else if (shape === 11) {
    ball(at(0.31), 0.32, color);
    ball(at(0.74), 0.227, color);
    for (const sign of [-1, 1]) {
      ball([sign * 0.09 * h, 0.78 * h, 0.2 * h], 0.025, 0x332622);
      g.rod(at(0.4), [sign * 0.48 * h, 0.63 * h, 0], 0.018, 0.012, rgb(0x855328));
    }
    g.rod(at(0.71), [0, 0.7 * h, 0.4 * h], 0.067 * h, 0, rgb(0xff9329));
    g.globe(
      at(0.56),
      [0.25 * h, 0.06 * h, 0.25 * h],
      rgb([0x528671, 0x447dd2, 0xea3341, 0xb569cf][id % 4]),
    );
    g.rod(at(0.9), at(1.1), 0.202 * h, 0.084 * h, c.map((v) => v * 0.31) as V, 10);
  } else if (shape === 12) {
    for (let j = 0; j < (id === 92 ? 3 : 1); j++) {
      const p = rad(j * 2.4, j ? 0.5 : 0, h * (j ? 0.23 : 0.4)),
        r = h * (j ? 0.62 : 1);
      for (let k = 0; k < 10; k++)
        g.globe(
          add(p, rad((turn * k) / 10, 0.28 * r)),
          [0.25 * r, 0.4 * r, 0.25 * r],
          rgb(color, 0.89 + 0.1 * (k % 2)),
          9,
          6,
        );
      g.rod(p, add(p, [0.055, r * 0.54, 0]), 0.047, 0.02, rgb(0x637b34));
      if (id === 89)
        for (const side of [-1, 1])
          ball(add(p, [side * 0.2 * r, 0.086 * r, 0.455 * r]), 0.082, 0xffed90);
    }
  } else if (shape === 13) {
    for (let j = 0; j < 4; j++) {
      const p = rad(j * 2.4, j ? 0.29 : 0),
        r = h * (j ? 0.61 : 1),
        top = along(p, up, r * 0.66);
      g.rod(p, top, 0.12 * r, 0.07 * r, rgb(0xffebcb), 8);
      g.globe(top, [r * 0.48, r * 0.32, r * 0.48], c, 16, 9);
      for (let k = 0; k < 8; k++)
        ball(add(top, rad((turn * k) / 8, r * 0.32, 0.232 * r)), 0.046, 0xfff7e7);
    }
  } else {
    g.rod(at(0), at(0.8), 0.075, 0.033, c, 8);
    g.rod(at(0), at(0.12), 0.14, 0.09, c, 8);
    g.globe(at(0.83), [0.14, 0.18, 0.14], rgb(0xffdb7c, 1.4), 10, 8, Surface.Lamp);
    for (const side of [-1, 1])
      g.rod([side * 0.14, h * 0.69, 0], [side * 0.14, h * 0.96, 0], 0.016, 0.016, c);
    g.rod(at(0.94), at(1.07), 0.245, 0.02, c, 8);
  }
}
export function planting(item: Style) {
  const g = new Shape('solid');
  if (item.group === 2) ornaments(g, item);
  else flowers(g, item);
  return g.finish();
}
export class Plantings {
  private cache = new Map<number, Geometry>();
  draw(layout: number[]) {
    const models: Model[] = [];
    const active = new Set(layout.slice(0, 16));
    for (const key of Array.from(this.cache.keys())) if (!active.has(key)) this.cache.delete(key);
    for (let i = 0; i < 16; i++) {
      const id = layout[i];
      if (!id) continue;
      if (!this.cache.has(id)) this.cache.set(id, planting(byId(id)));
      models.push(instance(this.cache.get(id)!, spotAt(i)));
    }
    return models;
  }
}
