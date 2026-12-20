import {
  add,
  all,
  gray,
  instance,
  lifeUV,
  Model,
  rad,
  random,
  rgb,
  Shape,
  Surface,
  tiles,
  turn,
  up,
  V,
  woodUV,
} from './Geometry';
import { bankRadius, drinking, paddock, pond, shelter } from './Paths';

// An open timber shelter, a watering trough, meadow flowers and a low split
// rail on the far side. The path from the fruit trees stays open.
export function pasture(): Model[] {
  const g = new Shape('terrain'),
    plants = new Shape('plants'),
    shadows = new Shape('shadow'),
    rng = random(8943);
  const timber = rgb(0xcbaa86),
    dark = rgb(0x82563a),
    hay = rgb(0xd8b15e),
    stone = tiles(24, 8, 4);
  const b = paddock;
  function fence(x: number, z: number, dx: number, dz: number) {
    const n = Math.ceil(Math.hypot(dx, dz) / 2.43),
      step: V = [dx / n, 0, dz / n];
    for (let j = 0; j < n; j++) {
      const o: V = [x + step[0] * j, 0, z + step[2] * j];
      const top = add(o, [rng() * 0.04, 1.05 + 0.18 * rng(), rng() * 0.063]);
      g.rod(o, top, 0.101, 0.087, timber, 7);
      g.globe(top, [0.088, 0.022, 0.088], dark, 7, 3);
      for (const y of [0.406, 0.828]) {
        const p = add(o, [0, y, 0]);
        g.rod(p, add(p, step), 0.064, 0.06, timber, 7, woodUV);
      }
      shadows.disk(add(o, [0.36, 0.006, -0.12]), 0.9, 0.193, 0.63, 1.87);
      for (let a = 0; a < 5; a++) {
        const foot = add(o, rad(rng() * turn, rng() * 0.87)),
          w = 0.67 + rng() * 0.78;
        for (let k = 0; k < 3; k++)
          plants.quad(
            add(foot, rad(k, -w / 2)),
            rad(k, w),
            [0, w * 0.65, 0],
            lifeUV(10 + ((j + a) % 4)),
            gray(0.65 + rng() * 0.31),
            Surface.Grass,
            up,
          );
      }
    }
  }
  fence(b.left, b.back, b.right - b.left, 0);
  fence(b.left, b.front, 0, b.back - b.front);
  fence(b.right, b.front, b.left - b.right, 0);
  const shed = shelter;
  for (const x of [-3.44, -1.18, 1.18, 3.44])
    for (const side of [-1, 1]) {
      const p = add(shed, [x, 0, side * 1.87]);
      g.block(p, 0.193, 2.81, 0.193, woodUV, dark, Surface.Bark);
      g.rod(add(p, [0, 2.42, 0]), add(shed, [x, 3.57, 0]), 0.107, 0.082, timber, 6);
      g.rod(add(p, [0, 1.81, 0]), add(p, [x < 0 ? 0.64 : -0.64, 0.87, 0]), 0.081, 0.071, dark, 6);
      for (let i = 0; i < (side > 0 ? 2 : 5); i++) {
        if (side === 1 && x > 0) continue;
        if (x < 3)
          g.block(
            add(p, [1.112, 0.143 + i * 0.372, 0]),
            2.24,
            0.259,
            0.11,
            woodUV,
            timber,
            Surface.Bark,
          );
      }
    }
  for (const sign of [-1, 1]) {
    const a = add(shed, [-4, 3.68, 0]);
    g.block(add(shed, [0, 2.59, sign * 1.87]), 7.89, 0.216, 0.184, woodUV, dark, Surface.Bark);
    g.quad(a, [8, 0, 0], [0, -1.11, 2.48 * sign], all, hay, Surface.Thatch, [0, 0.88, 0.44 * sign]);
    for (let i = 0; i < 115; i++) {
      const p = add(a, [i * 0.07, -0.985, 2.166 * sign]);
      g.rod(
        p,
        add(p, [0.026 * rng(), -0.16 - 0.14 * rng(), sign * (0.23 + 0.19 * rng())]),
        0.058,
        0.018,
        rgb(0xb58545, 0.8 + rng() * 0.28),
        5,
        all,
        Surface.Matte,
      );
    }
  }
  g.rod(add(shed, [-4.13, 3.68, 0]), add(shed, [4.13, 3.68, 0]), 0.111, 0.111, dark, 8);
  for (let i = 0; i < 5; i++) {
    const p = add(shed, [1.4 + 1.12 * (i % 2), 0.441 * Math.floor(i / 2), 1.32]);
    g.block(p, 1.08, 0.43, 0.835, all, hay, Surface.Thatch);
    for (const x of [-0.26, 0.26]) g.block(add(p, [x, -0.004, 0]), 0.027, 0.445, 0.843, all, dark);
  }
  shadows.disk(add(shed, [0.07, 0.004, -0.041]), 5.4, 3.67, 0.94);
  // Water level and available length match the three drink targets.
  g.block(drinking, 0.78, 0.182, 7.18, stone, gray(0.71), Surface.Rock);
  for (const d of [-1, 1]) {
    g.block(
      add(drinking, [0.346 * d, 0.143, 0]),
      0.093,
      0.119,
      7.22,
      stone,
      gray(0.83),
      Surface.Rock,
    );
    g.block(
      add(drinking, [0, 0.142, 3.53 * d]),
      0.786,
      0.117,
      0.116,
      stone,
      gray(0.81),
      Surface.Rock,
    );
  }
  g.quad(
    add(drinking, [-0.319, 0.217, -3.5]),
    [0.638, 0, 0],
    [0, 0, 7],
    all,
    rgb(0x415c4d),
    Surface.Water,
    up,
  );
  shadows.disk(add(drinking, [0.11, 0.006, 0.09]), 0.959, 5.23, 0.87);
  // A hand pump discharges into the trough.
  const spout = add(drinking, [-0.387, 0, 0.92]);
  g.branch(
    [
      spout,
      add(spout, [0, 0.93, 0]),
      add(spout, [0.05, 1, 0]),
      add(spout, [0.315, 0.943, 0]),
      add(spout, [0.315, 0.82, 0]),
    ],
    [0.111, 0.081, 0.073, 0.048, 0.052],
    10,
    rgb(0x375746),
    all,
    Surface.Matte,
  );
  g.rod(add(spout, [0, 0.93, 0]), add(spout, [-0.52, 1.29, 0]), 0.029, 0.041, rgb(0x503d26), 8);
  g.rod(
    add(spout, [0.31, 0.86, 0]),
    add(spout, [0.31, 0.21, 0]),
    0.018,
    0.013,
    rgb(0xafd7d8),
    7,
    all,
    Surface.Glaze,
  );
  // Taller wildflowers along the margins, keeping the grazing area low.
  for (let i = 0; i < 123; i++) {
    const a = rng() * turn;
    const p: V = [-38.8 + 9.6 * Math.sin(a), 0, -0.37 + 16.25 * Math.cos(a)];
    if (p[2] < -11.8 && p[0] < -40) continue;
    if (Math.hypot(p[0] - pond[0], p[2] - pond[2]) < bankRadius + 1.09) continue;
    const color = rgb([0xffe779, 0xffebde, 0xee9c65, 0xbab2fc][i % 4]);
    for (let j = 0; j < 4; j++) {
      const o = add(p, rad(rng() * turn, 0.93 * rng())),
        tip = add(o, rad(a, 0.059, 0.29 + 0.33 * rng()));
      g.rod(o, tip, 0.006, 0.003, rgb(0x60732b), 3, all, Surface.Matte);
      for (let k = 0; k < 5; k++)
        g.globe(add(tip, rad((k * turn) / 5, 0.029, 0.01)), [0.024, 0.012, 0.025], color, 4, 2);
      g.globe(tip, [0.023, 0.024, 0.022], rgb(0xe29c1c), 5, 3);
    }
  }
  return [instance(g.finish()), instance(plants.finish()), instance(shadows.finish())];
}
