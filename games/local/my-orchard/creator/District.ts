import {
  Shape,
  Surface,
  V,
  gray,
  instance,
  random,
  rgb,
  rad,
  add,
  turn,
  along,
  mul,
  unit,
  up,
} from './Geometry';
import { byId } from './Collection';
import { planting } from './Plantings';

// Feather palms. Older fronds droop below the crown, the new spear leaves
// stand upright. Each pair of leaflets folds away from its own rachis.
function palm(seed: number, date: boolean) {
  const g = new Shape('solid'),
    rng = random(seed),
    h = 5.6 + rng() * 2.6;
  const center = (f: number): V => [0.48 * f * f, f * h, 0.2 * f];
  for (let i = 0; i < 28; i++) {
    const w = 0.16 + 0.092 * Math.pow(1 - i / 28, 4) + 0.053 * (i / 28) ** 5;
    g.rod(
      center(i / 28),
      center((i + 1) / 28),
      w,
      w + 0.024,
      rgb(0x876041, 0.75 + 0.4 * rng()),
      8,
      undefined,
      Surface.Matte,
    );
  }
  for (let j = 0; j < 19; j++) {
    const a = 2.4 * j + seed,
      age = j / 18;
    const size = 2.25 + 1.08 * Math.sin(age * 2.8);
    const o = center(1 - 0.039 * age);
    const at = (t: number) =>
      add(
        o,
        rad(
          a,
          t * (0.24 + 1.02 * Math.sin(age * 1.93)) * size,
          size * t * (1.13 - 0.81 * age - (0.18 + 0.76 * age) * t),
        ),
      );
    const side = rad(a + Math.PI / 2),
      color = rgb(date ? 0x638446 : 0x508635, 1.35 - 0.64 * age + rng() * 0.2);
    const path = Array.from({ length: 7 }, (_, i) => at(i / 6));
    g.branch(
      path,
      path.map((_, i) => 0.049 - 0.007 * i),
      4,
      rgb(0x87934c),
      undefined,
      Surface.Matte,
    );
    for (let k = 0; k < 17; k++)
      for (const sign of [-1, 1]) {
        const t = 0.104 + (k + (sign + 1) * 0.16) * 0.05,
          p = at(t),
          q = at(t + 0.045);
        const width = (0.17 + 0.36 * Math.sin(Math.PI * t)) * (0.87 + 0.22 * rng());
        const tip = add(along(at(t + 0.155), side, sign * width), [
          0,
          -width * (0.28 + 0.55 * age),
          0,
        ]);
        const n = unit(add(up, mul(side, sign * 0.52)));
        const b = g.vertex(p, n, mul(color, 0.8));
        g.vertex(q, n, color);
        g.vertex(tip, n, mul(color, 1.19));
        g.tri(b, b + 1, b + 2);
      }
  }
  if (date)
    for (let j = 0; j < 7; j++)
      g.globe(add(center(0.94), rad(j * 2.4, 0.39)), [0.12, 0.28, 0.14], rgb(0xb66a27), 7, 4);
  return g.finish();
}

export function district(land: number, back: number) {
  const rng = random(713 + land),
    models = [];
  if (land === 3 || land === 6) {
    const trees = [palm(35, land === 3), palm(81, land === 3)];
    for (const side of [-1, 1])
      for (let j = 0; j < 6; j++) {
        models.push(
          instance(
            trees[j % 2],
            [side * (11 + 3.55 * j + rng() * 1.1), 0, back - 4 + rng() * 11],
            rng() * turn,
            gray(0.72 + rng() * 0.39),
          ),
        );
      }
  }
  // Reuse detailed foliage in irregular clumps at the edge, leaving the
  // viewing corridor through to the regional skyline unobstructed.
  const border = [
    [65, 19],
    [78, 17],
    [27, 13],
    [50, 51],
    [81, 34],
    [72, 42],
    [49, 36],
    [80, 45],
  ][land];
  for (let i = 0; i < 2; i++) {
    const id = border[i],
      m = planting(byId(id), false);
    for (const side of [-1, 1])
      for (let j = 0; j < 7; j++) {
        models.push(
          instance(
            m,
            [
              side * ((side > 0 ? 12.4 : 5.5) + rng() * (side > 0 ? 7 : 12)),
              0,
              back + rng() * 4 - 2,
            ],
            rng() * turn,
            gray((i ? 0.95 : 1.22) * (0.8 + rng() * 0.69)),
          ),
        );
      }
  }
  const flowers = planting(byId([19, 17, 27, 50, 34, 42, 36, 45][land]), false);
  for (const side of [-1, 1])
    for (let j = 0; j < 6; j++) {
      const x = 2.34 + side * (0.23 + rng() * 0.14);
      models.push(
        instance(flowers, [x, 0, -0.42 - j * 1.15], rng() * turn, gray(0.52 + 0.16 * rng())),
      );
    }
  return models;
}
