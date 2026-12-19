import type { Save } from './Orchard';
import { residents, pondCount } from './Husbandry';
import {
  Shape,
  Surface,
  View,
  Geometry,
  V,
  Model,
  add,
  all,
  gray,
  mix,
  instance,
  pointAt,
  rad,
  random,
  rgb,
  turn,
  up,
  unit,
} from './Geometry';

const pond: V = [-32, 0, 4];
function bank() {
  const g = new Shape('solid'),
    rng = random(63);
  const center = g.vertex([0, 0.08, 0], up, rgb(0x225f59), Surface.Water, 0.5, 0.5);
  let last = center;
  for (let i = 0; i <= 88; i++) {
    const a = (i * turn) / 88,
      p = rad(a, 3.46, 0.08);
    const k = g.vertex(p, up, rgb(0x468980), Surface.Water, 0.5 + p[0] / 6.92, 0.5 + p[2] / 6.92);
    if (i) g.tri(center, last, k);
    last = k;
    const r = 0.17 + rng() * 0.16;
    g.globe(
      p,
      [r, 0.12 + rng() * 0.14, r * 0.94],
      rgb(rng() < 0.5 ? 0x888071 : 0x686856, 0.79 + rng() * 0.24),
      7,
      4,
    );
    if (i % 11 < 4) {
      for (let j = 0; j < 10; j++) {
        const foot = rad(a + rng() * 0.075, 3.65 + rng() * 0.34);
        const tip = add(foot, rad(rng() * turn, 0.18, 0.21 + 0.6 * rng()));
        g.branch(
          [foot, tip],
          [0.027, 0.002],
          3,
          rgb(j % 2 ? 0x68832a : 0x90a141),
          all,
          Surface.Matte,
        );
        if (!j) g.globe(tip, [0.029, 0.113, 0.028], rgb(0x67381e), 6, 4);
      }
      if (i % 2 === 1) {
        const leaf = rad(a, 2.92 + rng() * 0.2, 0.093);
        g.globe(leaf, [0.23, 0.014, 0.18], rgb(0x628d40), 12, 4);
        if (i % 3 === 0)
          for (let j = 0; j < 9; j++)
            g.globe(
              add(leaf, rad((j * turn) / 9, 0.05, 0.05)),
              [0.039, 0.066, 0.036],
              rgb(j % 2 ? 0xffe5ef : 0xde98af),
              6,
              4,
            );
      }
    }
  }
  return g.finish();
}

function aquatic(id: number) {
  const g = new Shape('solid'),
    tail = new Shape('solid'),
    spec = residents[id];
  const body = rgb(spec.color),
    marks = rgb(spec.marks),
    ink = rgb(0x241f18);
  const shrimp = id >= 12,
    fancy = [3, 4, 11].includes(id);
  const size = shrimp ? 0.055 : fancy ? 0.113 : id === 5 || id === 6 ? 0.073 : 0.094;
  // Cross sections narrow to the caudal peduncle. Body markings follow the
  // skin so that the fish can turn without sliding through the pattern.
  const rings = shrimp ? 17 : 32;
  for (let j = 0; j <= rings; j++) {
    const t = j / rings;
    const r =
      size *
      Math.pow(Math.sin(Math.PI * t), 0.54) *
      (1.26 - 0.69 * t) *
      (shrimp ? (j % 2 ? 0.85 : 1) : 1);
    for (let k = 0; k <= 14; k++) {
      const angle = (k * turn) / 14,
        x = Math.sin(angle),
        y = Math.cos(angle);
      const m =
        Math.sin(17 * t + 1.78 * x) +
        0.41 * Math.sin(38 * t - x * 5) +
        0.38 * Math.cos(17 * x + t * 6 + id);
      const back = 1 - 0.17 * Math.pow(y, 4);
      const c = shrimp
        ? j % 4 === 1
          ? marks
          : body
        : id === 4
          ? t < 0.27
            ? marks
            : body
          : id === 2 && m < -0.83
            ? ink
            : m > 0.47
              ? marks
              : body;
      const v = g.vertex(
        [r * x, r * y * 0.78 + (shrimp ? 0.022 * Math.sin(Math.PI * t) : 0), 0.31 - 0.62 * t],
        unit([x, y, 0.35 - t]),
        mix(c, rgb(0x305247), 1 - back),
        shrimp ? Surface.Carapace : Surface.Scales,
        k / 14,
        t,
      );
      if (k && j) g.panel(v - 16, v - 15, v - 1, v);
    }
  }
  // Fin rays spread out in a fan. The two tail lobes share the pivot
  // at the end of the body and the fins keep their scalloped edges.
  function fan(mesh: Shape, base: V, outer: V, tip: V) {
    const root = mesh.vertex(base, up, body, Surface.Fin, 0, 0);
    for (let ray = 0; ray <= 20; ray++) {
      const f = ray / 20;
      const edge = mix(outer, tip, f);
      edge[2] -= (shrimp ? 0.028 : 0.041) * Math.sin(f * Math.PI) + (ray % 2) * 0.005;
      const rayColor = mix(marks, body, 0.51 + (ray % 2) * 0.28);
      const k = mesh.vertex(edge, up, rayColor, Surface.Fin, f, 1);
      if (ray) mesh.tri(root, k - 1, k);
    }
  }
  for (const d of [-1, 1]) {
    const eye: V = [d * size * 0.73, 0.025, 0.206];
    g.globe(eye, gray(id === 3 ? 0.037 : 0.017), ink, 8, 6);
    g.globe(add(eye, [0, 0.013, 0.006]), gray(0.005), gray(1), 5, 4);
    const spread = shrimp ? 0.068 : fancy ? 0.135 : 0.093;
    fan(
      tail,
      [0, 0.014, 0.05],
      [d * spread, 0.024, shrimp ? -0.058 : fancy ? -0.335 : -0.157],
      [0, 0.015, shrimp ? -0.037 : -0.08],
    );
    if (shrimp) {
      fan(tail, [0, 0.016, 0.032], [d * 0.024, 0.02, -0.081], [0, 0.014, -0.069]);
      for (let n = 0; n < 6; n++)
        g.branch(
          [
            [0, 0.002, 0.15 - n * 0.055],
            [d * 0.085, 0.01, 0.12 - n * 0.055],
            [d * 0.109, -0.01, 0.07 - n * 0.055],
          ],
          [0.009, 0.006, 0.002],
          4,
          marks,
          all,
          Surface.Matte,
        );
      g.branch(
        [eye, [d * 0.083, 0.04, 0.39], [d * 0.18, 0.018, id === 13 ? 0.65 : 0.54]],
        [0.006, 0.004, 0.001],
        4,
        marks,
        all,
        Surface.Matte,
      );
    } else {
      fan(g, [d * 0.054, 0.012, 0.123], [d * 0.17, 0.018, 0.052], [d * 0.104, 0.009, -0.012]);
      fan(g, [d * 0.04, 0.01, -0.085], [d * 0.112, 0.018, -0.111], [d * 0.043, 0.004, -0.151]);
      if (id < 3)
        g.branch(
          [
            [d * 0.022, 0.001, 0.283],
            [d * 0.052, 0.01, 0.29],
            [d * 0.067, 0.002, 0.237],
          ],
          [0.003, 0.002, 0.0007],
          4,
          body,
          all,
          Surface.Matte,
        );
    }
  }
  const shade = new Shape('shadow');
  shade.disk([0, 0, 0], size * 1.58, 0.435, 0.57);
  return [g.finish(), tail.finish(), shade.finish()];
}

// Two poses per animal. Use the same physical scale and place the feet
// on the ground for both poses, even when the head is lowered to graze.
const frames = [
  [190, 5, 448, 247, 777, 17, 1050, 247, 0.49],
  [170, 257, 456, 481, 756, 320, 1068, 479, 0.51],
  [145, 485, 495, 729, 710, 503, 1075, 729, 1.14],
  [90, 726, 545, 971, 699, 740, 1118, 972, 1.53],
  [123, 972, 507, 1253, 707, 1022, 1109, 1254, 1.9],
];
function pasture() {
  const g = new Shape('solid'),
    rng = random(57);
  for (let i = 0; i <= 10; i++) {
    const z = -1.5 - i * 1.52;
    const wood = rgb(i % 2 ? 0x795237 : 0x876446);
    g.block([-35, 0, z], 0.14, 1.16, 0.15, all, wood);
    if (i)
      for (const y of [0.36, 0.84]) g.block([-34.93, y, z + 0.76], 0.087, 0.132, 1.53, all, wood);
    for (let j = 0; j < 38; j++) {
      const foot: V = [-35.2 + rng() * 2.2, 0, z + rng() * 1.5];
      g.branch(
        [foot, add(foot, rad(rng() * turn, 0.095, 0.09 + rng() * 0.18))],
        [0.029, 0],
        3,
        rgb(j % 2 ? 0x728f35 : 0x889732),
        all,
        Surface.Matte,
      );
    }
  }
  return g.finish();
}
function animal(index: number) {
  const frame = frames[index],
    scale = frame[8] / (frame[3] - frame[1]);
  const shade = new Shape('shadow');
  shade.disk([0, 0.009, 0], 0.33 * frame[8], frame[8] * 0.67, 0.76);
  return [
    shade.finish(),
    ...[0, 4].map((k) => {
      const g = new Shape('livestock'),
        [x, y, x2, y2] = frame.slice(k);
      const width = (x2 - x) * scale;
      g.quad(
        [0, 0.008, width / 2],
        [0, 0, -width],
        [0, (y2 - y) * scale, 0],
        [x / 1247, y / 1261, (x2 - x) / 1247, (y2 - y) / 1261],
        gray(1.5),
        Surface.Livestock,
        [1, 0, 0],
      );
      return g.finish();
    }),
  ];
}
const centerZ = (index: number) => -3 - index * 2.58;
export class FarmScene {
  private bank = bank();
  private pasture = pasture();
  private animals = frames.map((_, i) => animal(i));
  private fish = new Map<number, Geometry[]>();
  private swim(i: number, clock: number) {
    const lane = i % 4,
      r = 0.65 + lane * 0.616;
    const a = (Math.floor(i / 4) * turn) / 4 + lane * 1.98 + (clock * 0.33) / r;
    return { pos: add(pond, rad(a, r, 0.109)), yaw: a + turn / 4 };
  }
  view(idx: number, width: number, height: number, clock: number): View {
    const index = idx - pondCount;
    const d = Math.max(0.96, height / width / 2);
    const z = centerZ(index),
      size = frames[index]?.[8] ?? 0;
    const subject = index < 0 ? this.swim(idx, clock).pos : pond;
    const eye: V =
      index < 0 ? add(subject, [0.98 * d, 1.65 * d, 0]) : [-32 + size * 3.17 * d, size * 1.02, z];
    const target: V = index < 0 ? add(subject, [0.39 * d, -0.12, 0]) : [-32, -0.09 * size, z];
    return { eye, ...pointAt(eye, target), width, height, fov: 1.17 };
  }
  draw(s: Save, clock: number, focus: number, mounted?: number): Model[] {
    const models = [instance(this.bank, pond), instance(this.pasture)];
    s.livestock.forEach((since, i) => {
      if (i === mounted || (since < 0 && i !== focus)) return;
      if (i < pondCount) {
        if (!this.fish.has(i)) this.fish.set(i, aquatic(i));
        const [fish, tail, shade] = this.fish.get(i)!;
        const { pos, yaw } = this.swim(i, clock);
        models.push(
          instance(shade, [pos[0] - 0.077, 0.083, pos[2] + 0.042], yaw),
          instance(fish, pos, yaw),
          instance(tail, add(pos, rad(yaw, -0.279)), yaw + 0.48 * Math.sin(9 * clock + i)),
        );
      } else {
        const index = i - pondCount;
        const pos: V = [-32, 0, centerZ(index)];
        const [shadow, head, grazing] = this.animals[index];
        const grazingNow = (clock + i * 1.63) % 10 < (since > 0 ? 5 : 1.7);
        models.push(instance(shadow, pos), instance(grazingNow ? grazing : head, pos));
      }
    });
    return models;
  }
}
