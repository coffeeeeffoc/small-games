import { bankRadius, deck, pond } from './Paths';
import { pasture } from './Pasture';
import type { CameraRig } from './Camera';
import { HerdLibrary } from './HerdRig';
import { Grazing } from './Grazing';
import { len, sub, woodUV } from './Geometry';
import { bottom, pool, Shoal } from './Pond';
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
  rad,
  random,
  rgb,
  turn,
  up,
  unit,
  pointAt,
  clamp,
} from './Geometry';

function bank() {
  const g = new Shape('solid'),
    rng = random(63);
  for (let i = 0; i <= 88; i++) {
    const a = (i * turn) / 88,
      p = rad(a, bankRadius, 0.08);
    // Leave a sand margin on the north-east side for the waterfowl
    // and a landing on the east. A few gaps open onto the water.
    if ((a > 1.42 && a < 1.87) || (a > 2.19 && a < 3.1) || rng() < 0.29) continue;
    const r = 0.094 + rng() * 0.16;
    g.globe(
      p,
      [r, 0.12 + rng() * 0.14, r * 0.94],
      rgb(rng() < 0.5 ? 0x888071 : 0x686856, 0.79 + rng() * 0.24),
      7,
      4,
    );
    if (i % 11 < 4) {
      for (let j = 0; j < 10; j++) {
        const foot = rad(a + rng() * 0.075, bankRadius + 0.05 + rng() * 0.38);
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
        const leaf = rad(a, bankRadius - 0.74 + rng() * 0.44, 0.093);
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

function landing() {
  const g = new Shape('terrain');
  for (let i = 0; i < 9; i++) {
    const p = add(deck, [1.417 + 0.139 * i, 0.133, 0]);
    g.block(p, 0.132, 0.075, 1.68, woodUV, rgb(0xd7ac7a, 0.81 + (i % 4) * 0.06), Surface.Bark);
    for (const d of [-1, 1])
      g.globe(add(p, [0, 0.21 - 0.133, 0.648 * d]), [0.014, 0.003, 0.014], rgb(0x544235), 6, 3);
  }
  for (const d of [-1, 1])
    for (const x of [1.46, 2.47]) {
      const p = add(deck, [x, 0, 0.72 * d]);
      g.rod(p, add(p, [0, 0.49, 0]), 0.064, 0.058, rgb(0xc29570), 9, woodUV);
      g.globe(add(p, [0, 0.49, 0]), [0.058, 0.019, 0.058], rgb(0x977850), 10, 4);
    }
  return g.finish();
}
function skiff() {
  const g = new Shape('terrain');
  const cedar = rgb(0xd19f72),
    pine = rgb(0xefcc97),
    tar = rgb(0x6f4d35);
  // Continuous keel and planking between the two curved gunwales.
  for (let j = 0; j <= 20; j++) {
    const t = j / 10 - 1,
      w = 0.514 - 0.47 * Math.abs(t) ** 2.4;
    for (let k = 0; k <= 8; k++) {
      const f = k / 4 - 1;
      const m = g.vertex(
        [w * 0.81 * f, 0.124 + 0.029 * Math.abs(f), t * 1.165],
        up,
        k % 2 ? pine : cedar,
        Surface.Bark,
        woodUV[0] + (woodUV[2] * k) / 8,
        woodUV[1] + (woodUV[3] * j) / 20,
      );
      if (k && j) g.panel(m - 10, m - 9, m - 1, m);
    }
  }
  for (const d of [-1, 1]) {
    const lip: V[] = [];
    for (let j = 0; j <= 20; j++) {
      const t = j / 10 - 1,
        z = t * 1.35,
        width = d * (0.514 - 0.47 * Math.abs(t) ** 2.4);
      const edge: V = [width, 0.379 + 0.107 * t * t, z];
      lip.push(edge);
      for (let y = 0; y < 5; y++) {
        const f = y / 4;
        const p: V = [
          width * (0.68 + 0.32 * f),
          0.05 + f * (edge[1] - 0.05),
          z * (0.78 + 0.22 * f),
        ];
        const k = g.vertex(
          p,
          unit([-d, 0.48, -t * 0.7]),
          y % 2 ? cedar : pine,
          Surface.Bark,
          woodUV[0] + (woodUV[2] * j) / 20,
          woodUV[1] + woodUV[3] * f,
        );
        if (y && j) g.panel(k - 6, k - 5, k - 1, k);
      }
      if (j % 4 === 1) g.rod([width * 0.63, 0.118, z * 0.77], edge, 0.026, 0.026, tar, 6, woodUV);
    }
    g.branch(
      lip,
      lip.map(() => 0.034),
      8,
      tar,
      woodUV,
    );
    g.block([0, 0.298, 0.59 * d], 0.847, 0.051, 0.215, woodUV, pine, Surface.Bark);
    // Close the bow and stern with a pair of fitted triangular deck boards.
    for (let j = 0; j <= 10; j++) {
      const z = 0.834 + j * 0.0513,
        t = z / 1.35;
      const half = 0.514 - 0.47 * Math.abs(t) ** 2.4;
      for (let i = 0; i <= 4; i++) {
        const x = i * 0.5 - 1,
          y = 0.381 + 0.107 * t * t - 0.01 * Math.abs(x);
        const k = g.vertex(
          [x * half, y, z * d],
          unit([0, 1, -d * t * 0.14]),
          i % 2 ? pine : cedar,
          Surface.Bark,
          woodUV[0] + woodUV[2] * (x * half + 0.5),
          woodUV[1] + (woodUV[3] * j) / 24,
        );
        if (i && j) g.panel(k - 6, k - 5, k - 1, k);
      }
    }
    g.rod([0, 0.103, 1.071 * d], [0, 0.49, 1.339 * d], 0.075, 0.066, tar, 7, woodUV);
  }
  return g.finish();
}
function paddle() {
  const g = new Shape('terrain');
  g.rod([-0.438, 0.14, 0], [1.07, -0.38, 0], 0.027, 0.02, rgb(0xe7bb83), 8, woodUV);
  g.globe(
    [1.12, -0.394, 0],
    [0.305, 0.035, 0.083],
    rgb(0xc08d51),
    14,
    6,
    Surface.Bark,
    woodUV,
    (n) => [n[0], n[1] - n[0] * 2.35, n[2]],
  );
  return g.finish();
}
function rings() {
  const g = new Shape('shadow');
  for (const r of [0.63, 0.86]) {
    for (let i = 0; i <= 48; i++) {
      const a = (i * turn) / 48;
      for (let j = 0; j < 2; j++) {
        const k = g.vertex(rad(a, r + 0.012 * j), up, rgb(0xb4d4bb), Surface.Ripple, i / 48, j);
        if (i && j) g.panel(k - 3, k - 2, k - 1, k);
      }
    }
  }
  return g.finish();
}

// Keep the swimming paths continuous when a handful of grain enters the
// water. Angular offsets keep the school from collapsing into a single point.
export class FarmScene {
  private bank = bank();
  private pasture = pasture();
  private landing = landing();
  private hull = skiff();
  private oar = paddle();
  private rings = rings();
  private pool = pool();
  private shoal = new Shoal();
  private seeds: Geometry;
  private fish = new Map<number, Geometry[]>();
  readonly grazing: Grazing;
  constructor(lib: HerdLibrary) {
    this.grazing = new Grazing(lib);
    const g = new Shape('solid'),
      rng = random(17);
    for (let i = 0; i < 26; i++)
      g.globe(
        rad(rng() * turn, rng() * 0.453, 0.104),
        gray(0.015),
        rgb(0xffca6d, 0.7 + rng() * 0.43),
        5,
        3,
      );
    this.seeds = g.finish();
  }
  sprinkle(point: V) {
    this.shoal.sprinkle(point);
  }
  swim(i: number, clock: number) {
    return this.shoal.at(i, clock);
  }
  private boat(c: CameraRig, clock: number) {
    const p = c.boat ? c.feet : deck,
      yaw = c.boat ? c.boatYaw : 1.62;
    const bob = c.boat ? Math.sin(2 * c.boatPhase) * 0.018 : 0.009 * Math.sin(clock * 2.04);
    const models = [instance(this.hull, add(p, [0, bob, 0]), yaw)];
    for (const d of [-1, 1]) {
      const phase = c.boatPhase * 2,
        a = yaw + (d < 0 ? Math.PI : 0) + d * (0.16 + Math.sin(phase) * c.boatSpeed * 0.48);
      const axle = add(
        add(p, rad(yaw, -0.355)),
        rad(yaw + Math.PI / 2, d * 0.486, 0.432 + bob + 0.057 * Math.cos(phase) * c.boatSpeed),
      );
      const lift = c.boatSpeed * Math.cos(phase);
      models.push(instance(this.oar, axle, a, [1, 0.94 - 0.27 * lift, 1]));
      const t = (c.boatPhase / Math.PI) % 1;
      if (c.boatSpeed > 0.12 && t > 0.28 && t < 0.88) {
        const ripple = add([axle[0], 0.086, axle[2]], rad(a + turn * 0.25, 1.15));
        models.push(instance(this.rings, ripple, 0, gray(0.17 + 0.48 * t)));
      }
    }
    return models;
  }

  // The album uses the same swimmers and residents as the world, with
  // optical zoom for the small fish. Keep the selected animal above the card.
  portrait(view: View, focus: number, clock: number): View {
    const fish = focus < pondCount;
    const target = fish ? this.swim(focus, clock).pos : this.grazing.find(focus).target;
    const aim = pointAt(view.eye, target);
    let fov = view.fov;
    if (fish) {
      const desired = focus >= 12 ? 0.89 : 1.98;
      const span = (desired * view.height) / view.width;
      fov = clamp(2 * Math.atan((0.5 * span) / len(sub(target, view.eye))), 0.205, 1.32);
    }
    return {
      ...view,
      fov,
      yaw: aim.yaw,
      pitch: aim.pitch - Math.atan(0.201 * Math.tan(fov * 0.5)),
    };
  }
  draw(s: Save, c: CameraRig, v: View, clock: number, dt: number, focus: number) {
    const models = [
      ...this.pasture,
      instance(this.pool.bed, pond),
      instance(this.bank, pond),
      instance(this.landing),
      ...this.boat(c, clock),
    ];
    const near = len(sub(v.eye, pond)) < 18;
    if (near || this.shoal.grains)
      this.shoal.step(clock, dt, c.boat ? c.feet : deck, c.boat ? c.boatYaw : 1.62);
    if (this.shoal.grains) {
      const { target, time: t } = this.shoal.grains;
      if (t < 4) models.push(instance(this.seeds, add(target, [0, -0.01 * t, 0]), t * 0.06));
      if (t < 1.71)
        models.push(instance(this.rings, add(target, [0, 0.086, 0]), 0, gray(0.21 + t * 0.63)));
    }
    if (near) {
      for (let i = 0; i < pondCount; i++) {
        // A wild shoal is always present. Stocked species and previews join it.
        if (s.livestock[i] < 0 && i !== focus && ![1, 2, 4, 7, 10, 11, 12].includes(i)) continue;
        if (!this.fish.has(i)) this.fish.set(i, aquatic(i));
        const [fish, tail, shade] = this.fish.get(i)!;
        const { pos, yaw, phase } = this.swim(i, clock);
        const size = i >= 12 ? 0.52 : i === focus ? 1.34 : 1;
        const wag = Math.sin(phase);
        models.push(
          instance(shade, [pos[0] - 0.092, bottom + 0.009, pos[2] + 0.086], yaw, gray(size)),
          instance(fish, pos, yaw + 0.043 * wag, gray(size)),
          instance(
            tail,
            add(pos, rad(yaw + 0.043 * wag, -0.279 * size)),
            yaw + 0.47 * wag,
            gray(size),
          ),
        );
      }
    }
    models.push(instance(this.pool.water, pond));
    models.push(...this.grazing.draw(c, v, clock, dt, focus));
    return models;
  }
}
