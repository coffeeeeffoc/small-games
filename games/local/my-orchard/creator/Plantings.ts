import { spotPosition } from './Construction';
import {
  Surface,
  Shape,
  V,
  add,
  along,
  all,
  gray,
  rad,
  rgb,
  turn,
  up,
  unit,
  random,
  instance,
  Geometry,
  Model,
  sub,
  len,
  mul,
} from './Geometry';
import { byId, Style } from './Collection';
import { flowers, blade } from './FlowerBeds';
import { evergreen } from './Evergreen';

// Four small borders between rows. No tree plot, path or pet bowl is consumed.
export function spotAt(i: number): V {
  const { x, z } = spotPosition(i);
  return [x, 0, z];
}

function ornaments(g: Shape, item: Style, detail: boolean) {
  const { height: h, shape, color, id } = item,
    c = rgb(color);
  const at = (y: number): V => [0, y * h, 0];
  const ball = (p: V, r: number, hex: number) =>
    g.globe(p, gray(r * h), rgb(hex), detail ? 10 : 6, detail ? 6 : 4);
  const rng = random(id * 313);
  if (shape === 10) evergreen(g, item, detail);
  else if (shape === 11) {
    const wool = rgb([0x247266, 0x294f91, 0xb92734, 0x924591][id % 4]);
    const snow = (p: V, r: number) =>
      g.globe(p, gray(r * h), c, 22, 13, Surface.Snow, all, ([x, y, z], a) => {
        const bump = 1 + 0.018 * Math.sin(a * 7) * Math.cos(y * 10);
        return [x * bump, y * 0.97, z * bump];
      });
    snow(at(0.305), 0.322);
    snow(at(0.735), 0.229);
    for (const sign of [-1, 1]) {
      ball([sign * 0.084 * h, 0.774 * h, 0.21 * h], 0.024, 0x302323);
      ball([sign * 0.084 * h - 0.006 * h, 0.781 * h, 0.229 * h], 0.006, 0xffffff);
      const wrist: V = [sign * 0.435 * h, 0.58 * h, 0.03 * h];
      g.branch(
        [at(0.37), [sign * 0.303 * h, 0.438 * h, 0], wrist, [sign * 0.508 * h, 0.63 * h, 0]],
        [0.023 * h, 0.019 * h, 0.012 * h, 0.004 * h],
        6,
        rgb(0x694127),
        all,
        Surface.Matte,
      );
      g.rod(
        wrist,
        add(wrist, [sign * 0.016 * h, 0.101 * h, 0.007]),
        0.012 * h,
        0.004 * h,
        rgb(0x754731),
        6,
        all,
        Surface.Matte,
      );
    }
    for (let k = -2; k <= 2; k++)
      ball(
        [k * 0.043 * h, h * (0.646 + 0.009 * k * k), h * (0.212 - 0.002 * k * k)],
        0.009,
        0x38291c,
      );
    for (let k = 0; k < 3; k++)
      ball([0, h * (0.225 + k * 0.091), h * (k === 1 ? 0.321 : 0.308)], 0.024, 0x442e21);
    g.rod(
      [0, 0.715 * h, 0.177 * h],
      [0.038 * h, 0.697 * h, 0.394 * h],
      0.048 * h,
      0.003 * h,
      rgb(0xff8523),
      12,
      all,
      Surface.Matte,
    );
    g.globe(at(0.558), [0.254 * h, 0.063 * h, 0.247 * h], wool, 23, 8, Surface.Denim);
    const tail: V[] = [
      [0.083 * h, 0.56 * h, 0.192 * h],
      [0.127 * h, 0.468 * h, 0.267 * h],
      [0.141 * h, 0.342 * h, 0.306 * h],
    ];
    g.branch(tail, [0.048 * h, 0.055 * h, 0.046 * h], 9, wool, all, Surface.Denim);
    for (let k = -2; k <= 2; k++)
      g.rod(
        add(tail[2], [k * 0.015 * h, 0, 0]),
        add(tail[2], [k * 0.017 * h, -0.045 * h, 0.002]),
        0.006 * h,
        0.004 * h,
        wool,
        5,
        all,
        Surface.Matte,
      );
    g.globe(at(0.897), [0.208 * h, 0.154 * h, 0.205 * h], wool, 20, 10, Surface.Denim);
    g.globe(at(0.865), [0.222 * h, 0.049 * h, 0.222 * h], rgb(0xffe6ca), 18, 7, Surface.Denim);
    ball(at(1.056), 0.067, 0xf9f5ed);
  } else if (shape === 12) {
    for (let j = 0; j < (id === 92 ? 3 : 1); j++) {
      const r = h * (j ? 0.59 : 1),
        p = rad(j * 2.4, j ? h * 0.63 : 0, r * 0.39);
      g.globe(
        p,
        [0.51 * r, 0.414 * r, 0.51 * r],
        c,
        detail ? 70 : 30,
        detail ? 24 : 10,
        Surface.Gourd,
        all,
        ([x, y, z], a) => {
          const rib = 0.965 + 0.052 * Math.cos(10 * a) + 0.016 * Math.sin(3 * a);
          return [x * rib, y * (1 - 0.182 * Math.abs(y) ** 9), z * rib];
        },
      );
      const vine = add(p, [0.075 * r, 0.58 * r, 0]);
      g.branch(
        [along(p, up, 0.22 * r), along(p, up, 0.408 * r), vine],
        [0.085 * r, 0.052 * r, 0.04 * r],
        9,
        rgb(0x576226),
        all,
        Surface.Matte,
      );
      blade(
        g,
        along(p, up, 0.402 * r),
        [-0.35 * r, 0.124 * r, 0],
        [0, 0, 0.154 * r],
        rgb(0x458037),
        [0, 0.106 * r, 0],
        6,
      );
      const curl = Array.from({ length: 30 }, (_, k) =>
        add(vine, rad(k * 0.44, r * (0.032 + k * 0.002), 0.06 * r - k * 0.005 * r)),
      );
      g.branch(
        [vine, ...curl],
        Array.from({ length: 31 }, (_, i) => r * (0.011 - i * 0.0003)),
        4,
        rgb(0x65752b),
        all,
        Surface.Matte,
      );
      if (id === 89) {
        for (const d of [-1, 1]) {
          const eye = add(p, [d * 0.158 * r, 0.083 * r, 0.477 * r]);
          g.globe(eye, [0.082 * r, 0.073 * r, 0.035 * r], rgb(0x8b390f), 12, 6);
          g.globe(
            along(eye, [0, 0, 1], 0.012 * r),
            [0.067 * r, 0.056 * r, 0.032 * r],
            rgb(0xffbf31),
            12,
            6,
            Surface.Shade,
          );
        }
        const smile = Array.from({ length: 15 }, (_, k) =>
          add(p, rad((k - 7) * 0.077, 0.514 * r, r * (-0.104 + 0.00145 * (k - 7) ** 2))),
        );
        g.branch(
          smile,
          smile.map(() => 0.024 * r),
          6,
          rgb(0x712a09),
          all,
          Surface.Matte,
        );
      }
    }
  } else if (shape === 13) {
    for (let j = 0; j < 4; j++) {
      const p = rad(j * 2.4, j ? 0.287 : 0),
        r = h * (j ? 0.47 + rng() * 0.22 : 1);
      const top = along(p, rad(j * 2.4, 0.108, 0.65), r);
      const stem = rgb(0xffebcb);
      g.branch(
        [p, along(p, up, r * 0.127), along(top, up, -0.18 * r), top],
        [0.089 * r, 0.144 * r, 0.078 * r, 0.106 * r],
        12,
        stem,
        all,
        Surface.Matte,
      );
      g.globe(top, [r * 0.455, r * 0.097, r * 0.455], stem, 20, 7);
      g.globe(
        top,
        [r * 0.486, r * 0.334, r * 0.486],
        mul(c, 0.83 + 0.22 * rng()),
        30,
        15,
        Surface.Cap,
        all,
        ([x, y, z], t) => [x, y < 0 ? y * 0.146 : y + 0.027 * Math.cos(5 * t) * (1 - y), z],
      );
      for (let i = 0; i < 21; i++) {
        const d = Math.sqrt((i + 0.25) / 21),
          y = Math.sqrt(1 - d * d),
          axis = rad(i * 2.4, 0.484 * r * d, 0.332 * y * r);
        const spot = add(top, axis),
          width = r * (0.023 + 0.028 * rng());
        g.globe(spot, [width, width * 0.6, width], rgb(0xffefca), 7, 5);
      }
      if (detail)
        for (let i = 0; i < 25; i++) {
          const angle = (i * turn) / 25;
          g.rod(
            add(top, rad(angle, r * 0.096, -r * 0.098)),
            add(top, rad(angle, r * 0.439, -r * 0.029)),
            0.008 * r,
            0.004 * r,
            rgb(0xd8b89b),
            4,
            all,
            Surface.Matte,
          );
        }
    }
  } else {
    // Stepped plinth, fluted column, window bars, flared eaves and finial.
    const stone = id === 98,
      palace = id === 100;
    const metal = stone ? Surface.Matte : Surface.Bronze;
    const ring = (low: number, high: number, w: number, d: number, shade = 1, mat = metal) =>
      g.rod(at(low), at(high), w * h, d * h, mul(c, shade), stone ? 6 : palace ? 8 : 16, all, mat);
    ring(0, 0.058, 0.123, 0.123, 0.64);
    ring(0.058, 0.09, 0.122, 0.093, 0.88);
    ring(0.09, 0.142, 0.084, 0.051, 0.73);
    ring(0.14, 0.625, stone ? 0.105 : 0.045, stone ? 0.071 : 0.026, 0.72);
    ring(0.602, 0.648, 0.054, 0.046, 0.98);
    ring(0.645, 0.703, 0.05, 0.126, 0.8);
    ring(0.698, 0.72, 0.135, 0.135);
    const shade = rgb(palace ? 0xffc17e : 0xffe6b6);
    if (palace) g.globe(at(0.819), [0.116 * h, 0.122 * h, 0.116 * h], shade, 24, 17, Surface.Shade);
    else g.rod(at(0.711), at(0.933), 0.102 * h, 0.108 * h, shade, 6, all, Surface.Shade);
    if (detail) {
      for (let k = 0; k < 3; k++) ring(0.262 + 0.071 * k, 0.284 + 0.071 * k, 0.048, 0.047, 0.95);
      for (let k = 0; k < 12; k++) {
        const a = (turn * k) / 12;
        const foot = add(at(0.922), rad(a, 0.164 * h));
        g.rod(
          foot,
          add(at(0.979), rad(a, 0.054 * h)),
          0.008 * h,
          0.004 * h,
          mul(c, 0.65),
          5,
          all,
          metal,
        );
        g.rod(
          foot,
          add(at(0.916), rad(a, 0.169 * h)),
          0.009 * h,
          0.006 * h,
          rgb(0xd69947),
          6,
          all,
          Surface.Glaze,
        );
      }
    }
    const sides = palace ? 8 : 6;
    for (let i = 0; i < sides; i++) {
      const a = (i * turn) / sides;
      g.rod(
        add(at(0.717), rad(a, 0.114 * h)),
        add(at(0.935), rad(a, 0.122 * h)),
        0.008 * h,
        0.008 * h,
        mul(c, 0.73),
        6,
        all,
        metal,
      );
      if (palace)
        g.rod(
          add(at(0.691), rad(a, 0.119 * h)),
          add(at(0.545), rad(a, 0.126 * h)),
          0.011 * h,
          0.004 * h,
          rgb(0xe34122),
          6,
          all,
          Surface.Matte,
        );
    }
    ring(0.915, 0.943, 0.162, 0.169, 0.78);
    ring(0.943, 0.974, 0.167, 0.069, 0.94);
    ring(0.974, 1, 0.069, 0.016);
    ball(at(1.005), 0.024, 0xd9a955);
  }
}
export function planting(item: Style, detail = true) {
  const g = new Shape('solid');
  if (item.group === 2) ornaments(g, item, detail);
  else flowers(g, item, detail);
  const mesh = g.finish();
  if (item.group !== 2 || item.shape === 10) {
    for (let i = 3; i < mesh.colors.length; i += 4) mesh.colors[i] += 256;
  }
  return mesh;
}
function footShadow(item: Style) {
  const shade = new Shape('shadow'),
    h = item.height,
    tree = item.shape === 10;
  const radius = tree ? 0.321 * h : Math.min(0.49, 0.18 + 0.23 * h);
  shade.disk([0, 0.012, 0], radius, radius * 0.87, 0.71);
  shade.disk([0.105 * h, 0.009, -0.18 * h], radius * 1.1, radius * 0.98, 0.45);
  return shade.finish();
}
export class Plantings {
  private cache = new Map<number, Geometry>();
  draw(layout: number[], eye: V, visible: (p: V, half: V) => boolean) {
    const models: Model[] = [];
    const active = new Set<number>();
    for (let i = 0; i < 16; i++) {
      const id = layout[i];
      if (!id) continue;
      const p = spotAt(i),
        item = byId(id);
      if (!visible(along(p, up, item.height * 0.5), [0.94, item.height * 0.6, 0.94])) continue;
      const distance = len(sub(eye, p));
      const key = id + (distance > 7 ? 200 : 0);
      const get = (n: number, build: () => Geometry) => {
        active.add(n);
        if (!this.cache.has(n)) this.cache.set(n, build());
        return this.cache.get(n)!;
      };
      models.push(
        instance(
          get(key, () => planting(item, key === id)),
          p,
        ),
      );
      models.push(
        instance(
          get(-id, () => footShadow(item)),
          p,
        ),
      );
    }
    if (this.cache.size > 32)
      for (const key of Array.from(this.cache.keys())) if (!active.has(key)) this.cache.delete(key);
    return models;
  }
}
