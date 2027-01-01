import {
  add,
  all,
  gray,
  instance,
  Model,
  rad,
  random,
  rgb,
  Shape,
  Surface,
  tiles,
  turn,
  unit,
  V,
  woodUV,
} from './Geometry';
import { wardrobe, embroidery, cord } from './Wardrobe';
import { hut } from './Paths';

// Room coordinates share the exterior cottage's foundation. Gaps in the
// plaster are real windows, so trees, fog, showers and the sun stay in sync.
const wood = rgb(0xd2a772),
  walnut = rgb(0x906039),
  edge = rgb(0x754523);
const linen = rgb(0xffecd0),
  flax = rgb(0xe3c591),
  jade = rgb(0x387c71);
function interior() {
  const g = new Shape('terrain'),
    shade = new Shape('shadow'),
    rng = random(614);
  const timber = (p: V, w: number, h: number, d: number, c: V = wood) =>
    g.block(p, w, h, d, woodUV, c, Surface.Bark);
  const wall = (p: V, w: number, h: number, d: number) =>
    g.block(p, w, h, d, tiles(27, 8, 4), rgb(0xffe3b8), Surface.Rock);
  const dowel = (a: V, b: V, r: number, c: V = walnut) => g.rod(a, b, r, r, c, 9, woodUV);
  const line = (p: V[], c: V, r = 0.015) =>
    g.branch(
      p,
      p.map(() => r),
      7,
      c,
      all,
      Surface.Matte,
    );
  const legs = (x: number, z: number, y: number, w: number, d: number, h: number) => {
    timber([x, y + h, z], w + 0.13, 0.085, d + 0.13);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const p: V = [x + a * w * 0.47, y, z + b * d * 0.47];
        timber(p, 0.096, h, 0.092, walnut);
        shade.disk(add(p, [0, 0.008, 0]), 0.136, 0.128, 0.67);
      }
    shade.disk([x, y + 0.004, z], w * 0.85, d * 0.99, 0.71);
  };
  for (let j = 0; j < 26; j++) {
    const z = -2.886 + j * 0.231;
    const offset = ((j % 3) - 1) * 0.81;
    for (let k = -1; k <= 1; k++)
      timber([k * 3.58 + offset, -0.057, z], 3.573, 0.064, 0.229, gray(0.73 + 0.26 * rng()));
  }
  wall([0, 0, -2.94], 8.28, 3.47, 0.19);
  // French casements either side of the open door.
  for (const d of [-1, 1]) {
    for (const x of [1, 3.8]) wall([x * d, 0, 2.94], x === 1 ? 0.47 : 0.62, 3.39, 0.19);
    wall([2.35 * d, 0, 2.94], 2.28, 0.818, 0.19);
    wall([2.35 * d, 2.53, 2.94], 2.28, 0.86, 0.19);
    for (const x of [1.221, 3.49, 0.791]) timber([d * x, 0, 2.828], 0.114, 3.23, 0.189, walnut);
    for (const y of [0.76, 2.5]) timber([d * 2.35, y, 2.859], 2.37, 0.114, 0.35);
    timber([d * 2.35, 2.168, 2.938], 2.34, 0.048, 0.062, walnut);
    for (const x of [1.793, 2.936]) timber([x * d, 2.18, 2.93], 0.057, 0.32, 0.063, walnut);
    for (const s of [-1, 1]) {
      const x = 4.038 * d;
      wall([x, 0, s * 1.989], 0.19, 3.48, 1.92);
      timber([x, 0, s * 1.03], 0.226, 3.33, 0.14, walnut);
    }
    wall([d * 4.038, 0, 0], 0.19, 1, 2.1);
    wall([d * 4.038, 2.52, 0], 0.19, 0.87, 2.1);
    for (const y of [0.96, 2.48]) timber([d * 4.02, y, 0], 0.373, 0.121, 2.36);
    timber([d * 4.082, 0.997, 0], 0.078, 1.602, 0.075);
    timber([d * 4.082, 1.969, 0], 0.086, 0.068, 2.139);
    timber([d * 3.868, 0, 0], 0.084, 0.193, 5.82, walnut);
    for (let j = 0; j < 6; j++) timber([d * 3.74, 3.03, -2.53 + j], 0.24, 0.19, 0.98, walnut);
    for (const x of [-3.82, -1.97, 0, 1.97, 3.82]) {
      const a: V = [x, 3.123, d * 2.919];
      dowel(a, [x, 4.28, 0], 0.116);
      dowel([x, 3.097, 0], a, 0.092);
      dowel([x, 3.1, 0], [x, 4.31, 0], 0.072);
    }
    // The sloped thatch and the triangular gable are closed even at full upward tilt.
    g.quad([-4.2, 4.37, 0], [8.4, 0, 0], [0, -1.18, 3.25 * d], all, rgb(0xca9959), Surface.Thatch, [
      0,
      -0.924,
      -0.38 * d,
    ]);
    const k = g.vertex([4.06 * d, 4.41, 0], [-d, 0, 0], flax);
    for (const s of [-1, 1]) g.vertex([4.06 * d, 3.1, s * 3.46], [-d, 0, 0], flax);
    g.tri(k, k + 1, k + 2);
    for (let k = 0; k < 8; k++)
      dowel(
        [-4.04, 4.262 - 0.147 * k, 0.4 * k * d],
        [4.04, 4.262 - 0.147 * k, 0.4 * k * d],
        0.04,
        wood,
      );
  }
  wall([0, 2.472, 2.94], 1.62, 0.92, 0.19);
  timber([0, 2.39, 2.82], 1.75, 0.169, 0.16, walnut);
  // Soft curtain folds hang beside the bed, free of the viewing aperture.
  for (const x of [1.16, 3.57])
    for (let j = 0; j < 9; j++) {
      const a = x + 0.038 * (j - 4);
      g.branch(
        [
          [a, 2.647, 2.67],
          [a - 0.04, 2.15, 2.642],
          [x + (a - x) * 0.49, 1.35, 2.63],
          [a + 0.036, 0.61 + rng() * 0.05, 2.67],
        ],
        [0.042, 0.044, 0.038, 0.049],
        7,
        rgb(0xfff3d8, 0.89 + 0.102 * (j % 2)),
        all,
        Surface.Matte,
      );
    }
  dowel([0.87, 2.66, 2.665], [3.76, 2.66, 2.665], 0.037);
  // A braided oval rug and its stitched borders.
  for (let i = 0; i < 8; i++) {
    g.globe(
      [-0.18, 0.017 + i * 0.002, 0.188],
      [1.43 - 0.047 * i, 0.009, 1.03 - 0.039 * i],
      [walnut, flax, jade, flax, edge, flax, jade, rgb(0xc7945d)][i],
      45,
      5,
      Surface.Thatch,
    );
  }
  // Bedstead, slatted headboard, mattress, pillow and a turned-back quilt.
  legs(2.35, -0.46, 0, 1.515, 2.246, 0.334);
  for (const d of [-1, 1]) {
    const x = 2.35 + 0.781 * d;
    timber([x, 0.279, -0.459], 0.11, 0.238, 2.43, walnut);
    timber([x, 0, -1.63], 0.134, 1.17, 0.144);
    g.globe([x, 1.17, -1.63], gray(0.091), walnut, 12, 7);
  }
  for (let i = 0; i < 11; i++) timber([1.656 + i * 0.138, 0.395, -1.63], 0.126, 0.678, 0.081);
  timber([2.35, 1.032, -1.63], 1.67, 0.122, 0.141, walnut);
  g.block([2.35, 0.409, -0.45], 1.489, 0.179, 2.29, all, linen);
  g.globe([2.35, 0.581, -0.46], [0.757, 0.073, 1.151], linen, 27, 11);
  g.globe(
    [2.35, 0.669, -1.177],
    [0.553, 0.116, 0.283],
    rgb(0xfff3e3),
    27,
    12,
    Surface.Matte,
    all,
    (n) => [
      Math.sign(n[0]) * Math.abs(n[0]) ** 0.67,
      n[1],
      Math.sign(n[2]) * Math.abs(n[2]) ** 0.61,
    ],
  );
  // Mattress seams and bedside table.
  legs(0.94, -1.18, 0, 0.76, 0.637, 0.64);
  timber([0.94, 0.41, -1.18], 0.754, 0.194, 0.64);
  g.globe([0.94, 0.519, -0.854], gray(0.04), rgb(0xd29f4d), 10, 7);
  const lamp: V = [0.964, 0.729, -1.16];
  for (const y of [0.049, 0.47]) g.globe(add(lamp, [0, y, 0]), [0.131, 0.051, 0.131], edge, 16, 6);
  g.globe(
    add(lamp, [0, 0.259, 0]),
    [0.118, 0.221, 0.118],
    rgb(0xffd681, 1.32),
    18,
    9,
    Surface.Lamp,
  );
  for (let j = 0; j < 4; j++)
    dowel(
      add(lamp, rad((j * turn) / 4, 0.127)),
      add(lamp, rad((j * turn) / 4, 0.127, 0.496)),
      0.012,
      edge,
    );
  line(
    [add(lamp, [-0.091, 0.468, 0]), add(lamp, [0, 0.609, 0]), add(lamp, [0.091, 0.468, 0])],
    edge,
  );
  // Writing desk. Pages are separated by a fold, with pencil and ink cup.
  legs(-2.34, 1.88, 0, 2.141, 1.01, 0.762);
  for (const d of [-1, 1]) {
    g.block([-2.28 + d * 0.169, 0.848, 1.783], 0.342, 0.04, 0.46, all, jade);
    g.block([-2.28 + d * 0.167, 0.89, 1.778], 0.322, 0.023, 0.424, all, linen);
    for (let i = 0; i < 8; i++)
      g.block([-2.28 + d * 0.163, 0.913, 1.679 + i * 0.024], 0.234, 0.002, 0.003, all, edge);
  }
  dowel([-1.84, 0.857, 1.587], [-1.71, 0.868, 1.925], 0.016, flax);
  g.globe([-2.916, 0.958, 1.859], [0.078, 0.117, 0.078], jade, 14, 8, Surface.Glaze);
  for (let k = 0; k < 4; k++)
    dowel([-2.916, 0.958, 1.859], [-3.02 + k * 0.066, 1.23 + rng() * 0.077, 1.859], 0.012);
  // Small bookcase against the rear wall.
  for (let i = 0; i < 4; i++) {
    timber([-2.44, 0.1 + i * 0.472, -2.43], 2.53, 0.072, 0.696);
    if (i === 3) break;
    for (let j = 0; j < 15 - i * 3; j++) {
      g.block(
        [-3.519 + j * 0.114, 0.171 + i * 0.472, -2.382],
        0.101,
        0.24 + 0.146 * rng(),
        0.359,
        all,
        [jade, walnut, edge, rgb(0x93452b), flax][Math.floor(rng() * 5)],
      );
    }
  }
  for (const d of [-1, 1]) timber([-2.44 + 1.217 * d, 0, -2.43], 0.112, 1.61, 0.696);
  function vase(p: V) {
    g.globe(add(p, [0, 0.127, 0]), [0.119, 0.148, 0.119], jade, 15, 9, Surface.Glaze);
    g.rod(add(p, [0, 0.178, 0]), add(p, [0, 0.334, 0]), 0.084, 0.056, jade, 14, all, Surface.Glaze);
    for (let i = 0; i < 9; i++) {
      const a = rng() * turn,
        tip = add(p, rad(a, rng() * 0.271, 0.43 + 0.29 * rng()));
      const stem = add(p, [0, 0.289, 0]);
      line([stem, tip], rgb(0x4a6e23), 0.007);
      g.globe(add(stem, rad(a, 0.101, 0.09)), [0.084, 0.025, 0.037], rgb(0x62752b), 7, 4);
      for (let j = 0; j < 6; j++) {
        g.globe(
          add(tip, rad((turn * j) / 6, 0.036, 0.011)),
          [0.033, 0.029, 0.031],
          i % 3 ? linen : rgb(0xe78d4a),
          7,
          4,
        );
      }
      g.globe(add(tip, [0, 0.033, 0]), gray(0.028), rgb(0xffbd21), 8, 4);
    }
  }
  vase([-3.142, 0.847, 2.178]);
  vase([3.208, 0.874, 2.855]);
  vase([-2.38, 1.591, -2.369]);
  return [instance(g.finish(), hut), instance(shade.finish(), hut)];
}

function quilt(occupied: boolean) {
  const g = new Shape('solid');
  const cols = 44,
    rows = 41;
  const start = occupied ? -14 : 0;
  for (let j = start; j <= rows; j++)
    for (let k = 0; k <= cols; k++) {
      const u = (k / cols) * 2 - 1,
        v = j / rows;
      const edge = Math.max(0, Math.abs(u) - 0.82) * 5;
      const hem = (v >= 0 && v < 0.124) || v > 0.908 || k < 2 || k > cols - 2;
      const line = j === 6 || j === 8 || j === 35 || j === 36 || k === 4 || k === 40;
      // Two shallow compression tracks under the lower legs. The duvet
      // bunches up behind the thighs but leaves both knees and heels clear.
      const track = Math.abs(u) - (0.145 + 0.058 * v);
      const contact = Math.exp(-((track * 7.6) ** 2) - Math.max(0, v - 0.58) ** 2 * 100);
      const knees = occupied
        ? -0.021 * contact + 0.015 * Math.sin(u * 37 + v * 8) * Math.exp(-v * v * 12)
        : 0;
      const fabric =
        0.646 -
        0.29 * edge ** 1.4 +
        0.013 * Math.sin(28 * u + 6 * v) +
        0.011 * Math.cos(17 * v + 4 * u) +
        0.025 * Math.exp(-((v - 0.115) ** 2) * 342) +
        knees;
      const fold =
        0.881 +
        0.006 * Math.sin(15 * u + v * 5) +
        0.008 * Math.cos(18 * v + u * 4) -
        2.02 * Math.max(0, v + 0.057) -
        0.39 * u * u;
      const y = occupied
        ? Math.max(fabric, 0.646 - 0.35 * edge, fold)
        : Math.max(fabric, 0.655 - 0.35 * edge);
      const p: V = [2.35 + 0.857 * u, y, -0.718 + 1.515 * v + 0.013 * Math.sin(9 * u)];
      const color = line || hem ? flax : k % 6 < 3 === j % 6 < 3 ? jade : rgb(0x478572);
      const shade = occupied ? 1 - 0.44 * contact : 1;
      const c: V = [color[0] * shade, color[1] * shade, color[2] * shade];
      const n = unit([
        Math.sign(u) * edge * 3 - 0.32 * Math.cos(28 * u + 6 * v),
        1,
        0.18 * Math.sin(v * 17 + u * 4),
      ]);
      const i = g.vertex(p, n, c, Surface.Denim, k / cols, v);
      if (j > start && k) g.panel(i - cols - 2, i - cols - 1, i - 1, i);
    }
  return g.finish();
}
function restingLegs(outfit: number) {
  const g = new Shape('solid');
  const { cloth, cuff, trim } = wardrobe[outfit];
  const sock = rgb(0xffebc9);
  for (const side of [-1, 1]) {
    // The knee and ankle stay in line with each hip. A small stagger and
    // outward rotation at the toes let both heels rest against the quilt.
    const p = (x: number, y: number, z: number): V => [2.35 + side * x, y, z + 0.012 * side];
    const pants = [
      p(0.112, 0.723, -0.817),
      p(0.115, 0.742, -0.68),
      p(0.119, 0.753, -0.58),
      p(0.121, 0.753, -0.513),
      p(0.124, 0.751, -0.469),
      p(0.126, 0.751, -0.448),
      p(0.128, 0.749, -0.42),
      p(0.132, 0.748, -0.355),
      p(0.135, 0.744, -0.305),
      p(0.139, 0.739, -0.233),
      p(0.143, 0.733, -0.155),
      p(0.146, 0.726, -0.071),
      p(0.148, 0.722, -0.018),
      p(0.15, 0.717, 0.021),
      p(0.151, 0.714, 0.058),
    ];
    const widths = [
      0.107, 0.113, 0.109, 0.104, 0.101, 0.105, 0.099, 0.096, 0.093, 0.088, 0.084, 0.076, 0.078,
      0.071, 0.068,
    ];
    g.branch(pants, widths, 24, rgb(cloth), all, Surface.Denim);
    cord(
      g,
      pants.map((c, i) => add(c, [side * 0.74 * widths[i], 0.677 * widths[i], 0])),
      0.0021,
      cuff,
    );
    g.branch(
      [
        p(0.149, 0.72, 0.002),
        p(0.15, 0.719, 0.014),
        p(0.151, 0.715, 0.058),
        p(0.151, 0.713, 0.067),
      ],
      [0.071, 0.081, 0.078, 0.059],
      24,
      rgb(cuff),
      all,
      Surface.Denim,
    );
    g.rod(
      p(0.15, 0.716, 0.041),
      p(0.151, 0.716, 0.048),
      0.08,
      0.08,
      rgb(trim),
      24,
      all,
      Surface.Matte,
    );
    if (side < 0) embroidery(g, outfit, p(0.125, 0.855, -0.47), [0, 0.999, 0.013], 0.036);
    const stripes = (z: number, r: number, tint: V) =>
      g.rod(p(0.153, 0.709, z), p(0.154, 0.709, z + 0.008), r, r, tint, 22, all, Surface.Denim);
    g.branch(
      [p(0.15, 0.716, 0.04), p(0.153, 0.709, 0.087), p(0.154, 0.71, 0.142), p(0.158, 0.707, 0.194)],
      [0.06, 0.06, 0.053, 0.05],
      22,
      sock,
      all,
      Surface.Denim,
    );
    stripes(0.087, 0.06, rgb(cuff));
    stripes(0.105, 0.059, rgb(trim));
    g.globe(p(0.158, 0.708, 0.194), [0.057, 0.055, 0.066], sock, 18, 10, Surface.Denim);
    g.branch(
      [
        p(0.154, 0.705, 0.172),
        p(0.165, 0.747, 0.181),
        p(0.184, 0.803, 0.203),
        p(0.202, 0.849, 0.217),
      ],
      [0.052, 0.054, 0.049, 0.055],
      22,
      sock,
      all,
      Surface.Denim,
    );
    g.rod(
      p(0.186, 0.808, 0.205),
      p(0.189, 0.816, 0.208),
      0.052,
      0.053,
      rgb(trim),
      22,
      all,
      Surface.Matte,
    );
    g.globe(p(0.204, 0.857, 0.219), [0.058, 0.046, 0.053], rgb(cuff), 20, 10, Surface.Denim);
  }
  return g.finish();
}
export class Cabin {
  private models = interior();
  private quilt = [quilt(false), quilt(true)];
  private legs = new Map<number, ReturnType<typeof restingLegs>>();
  draw(lying: boolean, outfit: number): Model[] {
    const room = [...this.models, instance(this.quilt[lying ? 1 : 0], hut)];
    if (lying) {
      if (!this.legs.has(outfit)) this.legs.set(outfit, restingLegs(outfit));
      room.push(instance(this.legs.get(outfit)!, hut));
    }
    return room;
  }
}
