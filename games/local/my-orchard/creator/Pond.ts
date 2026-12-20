import {
  Shape,
  Surface,
  V,
  add,
  along,
  sub,
  unit,
  len,
  clamp,
  mix,
  rad,
  rot,
  angleDiff,
  turn,
  up,
  rgb,
  random,
  smooth,
} from './Geometry';
import { pond, bankRadius, dockAngle } from './Paths';
import { pondCount } from './Husbandry';

// The terrain shader opens the matching circle in the turf. A shallow
// gravel shelf slopes down from the bank to a level bed under the shoal.
export const bottom = -1.22;
const shelf = (r: number) => {
  const d = bankRadius - r;
  return d > 0.69
    ? bottom + (-0.49 - bottom) * smooth((5.4 - d) / 4.71)
    : d > 0.22
      ? -0.16 - (d - 0.22) * (0.33 / 0.47)
      : 0.006 - (d + 0.06) * (0.166 / 0.28);
};
export function pool() {
  const bed = new Shape('solid'),
    water = new Shape('shadow'),
    rng = random(8989);
  const ring = (g: Shape, radii: number[][], material: Surface) => {
    for (let i = 0; i <= 168; i++) {
      const a = (turn * i) / 168;
      radii.forEach(([radius, y], j) => {
        const p = rad(a, radius, y);
        const k = g.vertex(
          p,
          up,
          rgb(0xffffff),
          material,
          p[0] / (2 * bankRadius) + 0.5,
          p[2] / (2 * bankRadius) + 0.5,
        );
        if (i && j) g.panel(k - radii.length - 1, k - radii.length, k - 1, k);
      });
    }
  };
  ring(
    bed,
    [
      ...Array.from({ length: 32 }, (_, i) => {
        const r = (i * (bankRadius - 0.69)) / 31;
        return [r, shelf(r)];
      }),
      [bankRadius - 0.22, -0.16],
      [bankRadius + 0.06, 0.006],
    ],
    Surface.PondBed,
  );
  ring(
    water,
    [
      [0, 0.08],
      [bankRadius, 0.08],
    ],
    Surface.Pond,
  );
  for (let i = 0; i < 256; i++) {
    const a = rng() * turn,
      d = bankRadius - 0.91 + rng() * 0.66;
    const stem = rad(a, d, shelf(d));
    const radius = 0.025 + rng() * 0.069;
    bed.globe(
      stem,
      [radius, 0.035 + radius * 0.37, radius * 0.8],
      rgb(i % 3 ? 0x756b53 : 0x5d6053, 0.68 + rng() * 0.36),
      6,
      3,
    );
    if (i % 6) continue;
    for (let k = 0; k < 8; k++) {
      const b = rng() * turn,
        r = 0.07 + rng() * 0.13,
        h = rng() * 0.25 + 0.092,
        base = add(stem, rad(b, rng() * 0.082));
      const green = rgb(k % 2 ? 0x5a872e : 0x739541);
      for (let j = 0; j <= 5; j++) {
        const t = j / 5,
          theta = b + 0.81 * t;
        const p = add(base, rad(theta, r * t * t, h * t * (1.47 - 0.47 * t)));
        for (const side of [-1, 1]) {
          const edge = add(p, rad(theta + turn / 4, side * 0.014 * (1 - 0.98 * t * t)));
          const n = unit(rad(theta + 0.347 * side, -0.76, 0.39 + 0.88 * t));
          const idx = bed.vertex(
            edge,
            n,
            mix(rgb(0x133732), green, t),
            Surface.Sedge,
            side,
            0.36 * t,
          );
          if (j && side === 1) bed.panel(idx - 3, idx - 2, idx - 1, idx);
        }
      }
    }
  }
  return { bed: bed.finish(), water: water.finish() };
}

export type Swimmer = {
  pos: V;
  yaw: number;
  phase: number;
  speed: number;
  rate: number;
  vertical: number;
  appetite: number;
};
export const fishCount = pondCount + 66;
export const species = (i: number) =>
  i < pondCount ? i : [7, 10, 1, 2, 7, 4, 11, 10, 7, 1, 2][(i - pondCount) % 11];
const wild = [1, 2, 4, 7, 10, 11, 12];
export const inhabitant = (i: number, stock: number[], focus: number) =>
  i >= pondCount || i === focus || wild.includes(i) || stock[i] >= 0;
const base = add(pond, rad(dockAngle, bankRadius - 3.84));

// The angular velocity never depends on a pulsating radius. Long sessions
// and a return from the orchard cannot make a circuit run faster and faster.
function path(i: number, t: number) {
  const small = species(i) >= 12;
  const depth = small ? -0.317 : -0.096 - 0.042 * (i % 4) + 0.036 * Math.sin(t * 0.61 + i * 1.73);
  if (i < pondCount) {
    const central = [0, 5, 6, 9, 13, 15].includes(i);
    const radius = (central ? 1.85 : 1.12) + 0.286 * (i % 4);
    const a = i * 2.39996 + (t * (small ? 0.133 : 0.374)) / radius + 0.156 * Math.sin(0.43 * t + i);
    const center = central ? pond : base;
    const offset: V = [
      radius * Math.sin(a) + 0.21 * Math.sin(t * 0.27 + i),
      depth,
      Math.cos(a) * radius * 0.864 + 0.275 * Math.sin(0.32 * t + i),
    ];
    return add(center, offset);
  }
  // Wide patrols can form loose groups without leaving entire sectors
  // of the 40 m pond empty. Each band advances at the same linear pace.
  const id = i - pondCount;
  const [start, count, radius, pace] =
    id < 30
      ? [0, 30, bankRadius - 2.72, 0.379]
      : id < 48
        ? [30, 18, 12.37, -0.393]
        : id < 60
          ? [48, 12, 7.48, 0.419]
          : [60, 6, 2.65, -0.331];
  const lane = id - start;
  const a =
    (turn * (lane + 0.13 * Math.sin(lane * 2.4 + t * 0.11))) / count +
    (pace * t) / radius +
    0.37 * start;
  const r = radius + 0.616 * Math.sin(id * 1.2 + 0.176 * t) + 0.46 * Math.sin(0.21 * t + i * 0.758);
  return add(pond, rad(a, r, depth));
}
const horizontal = (v: V): V => [v[0], 0, v[2]];
const distance = (a: V, b: V) => Math.hypot(a[0] - b[0], a[2] - b[2]);
export class Shoal {
  private swimmers: Swimmer[] = [];
  private feed?: { target: V; time: number };
  private active: number[] = [];
  private speed = new Float32Array(fishCount);
  private steer = new Float32Array(fishCount);
  private depth = new Float32Array(fishCount);
  private clock?: number;
  get grains() {
    return this.feed;
  }
  sprinkle(p: V) {
    const offset = horizontal(sub(p, pond));
    const target = along(pond, unit(offset), Math.min(len(offset), bankRadius - 1.08));
    this.feed = { target, time: 0 };
    for (let i = 0; i < this.swimmers.length; i++) {
      const fish = this.swimmers[i];
      if (fish) fish.appetite = smooth((9.04 - distance(target, fish.pos)) / 3.24);
    }
  }
  at(i: number, t: number) {
    if (!this.swimmers[i]) {
      const pos = path(i, t),
        delta = sub(path(i, t + 0.051), pos);
      this.swimmers[i] = {
        pos,
        yaw: Math.atan2(delta[0], delta[2]),
        phase: i * 1.37,
        speed: 0.27,
        rate: 0,
        vertical: 0,
        appetite: this.feed ? smooth((9.04 - distance(this.feed.target, pos)) / 3.24) : 0,
      };
    }
    return this.swimmers[i];
  }
  step(t: number, dt: number, hull: V, yaw: number, stock?: number[], focus = -1) {
    if (dt <= 0) return;
    const n = stock ? fishCount : pondCount;
    const elapsed = Math.min(0.24, dt),
      steps = Math.max(1, Math.ceil(elapsed * 45)),
      h = elapsed / steps;
    this.clock ??= t - elapsed;
    this.active.length = 0;
    for (let i = 0; i < n; i++) {
      if (stock && !inhabitant(i, stock, focus)) continue;
      this.at(i, this.clock);
      this.active.push(i);
    }
    for (let s = 0; s < steps; s++) {
      this.clock += h;
      if (this.feed && (this.feed.time += h) > 9.8) this.feed = undefined;
      this.advance(this.clock, h, hull, yaw);
    }
  }
  private advance(t: number, dt: number, hull: V, yaw: number) {
    // Everyone steers from the same snapshot. No member sees a neighbour
    // from the next frame and a coincident nose never causes a 180° flip.
    for (const i of this.active) {
      const fish = this.swimmers[i],
        p = fish.pos,
        small = species(i) >= 12;
      let target = path(i, t + 0.84);
      if (this.feed && fish.appetite > 0) {
        const { time, target: food } = this.feed;
        const interest =
          fish.appetite * smooth((time - 0.043 * (i % 5)) / 0.46) * smooth((9.8 - time) / 2.68);
        const angle = i * 2.4 + time * (0.412 + 0.033 * (i % 4));
        const r = 0.281 + 0.174 * (i % 6) + 0.132 * Math.sin(time * 1.51 + i);
        const feeding = add(
          food,
          rad(angle, r, small ? -0.214 : -0.041 - 0.034 * (i % 3) + 0.023 * Math.sin(angle * 3)),
        );
        target = mix(target, feeding, interest);
      }
      const local = rot(sub(p, hull), -yaw),
        keel = smooth((1.52 - Math.hypot(local[0], local[2] * 0.5)) / 0.74);
      this.depth[i] = target[1] * (1 - keel) + (-0.316 - 0.024 * (i % 3)) * keel;
      const d = distance(target, p),
        force = 1 / Math.max(0.331, d);
      let x = (target[0] - p[0]) * force,
        z = (target[2] - p[2]) * force,
        crowd = 0;
      for (const k of this.active) {
        if (k === i) continue;
        const b = this.swimmers[k],
          dx = p[0] - b.pos[0],
          dz = p[2] - b.pos[2],
          dy = p[1] - b.pos[1];
        if (Math.abs(dx) > 1.24 || Math.abs(dz) > 1.24) continue;
        const predictedX =
            dx + 0.37 * (fish.speed * Math.sin(fish.yaw) - b.speed * Math.sin(b.yaw)),
          predictedZ = dz + 0.37 * (fish.speed * Math.cos(fish.yaw) - b.speed * Math.cos(b.yaw));
        const gap = Math.sqrt(predictedX * predictedX + predictedZ * predictedZ + dy * dy * 2.36);
        const clear = small || species(k) >= 12 ? 0.386 : 0.725;
        if (gap >= clear) continue;
        const weight = smooth(1 - gap / clear);
        const pressure = (weight * 1.78) / Math.max(0.146, gap);
        x += predictedX * pressure + 0.096 * weight * Math.sin(b.yaw);
        z += predictedZ * pressure + 0.096 * weight * Math.cos(b.yaw);
        crowd = Math.max(crowd, weight);
      }
      const radial = distance(p, pond);
      const edge = smooth((radial - bankRadius + 1.94) / 1.15);
      x += (pond[0] - p[0]) * 0.134 * edge;
      z += (pond[2] - p[2]) * 0.134 * edge;
      const heading = Math.abs(x) + Math.abs(z) < 0.097 ? fish.yaw : Math.atan2(x, z);
      const delta = angleDiff(fish.yaw, heading);
      const limit = small ? 1.64 : 2.28;
      this.steer[i] = clamp(delta * 3.43, -limit, limit);
      this.speed[i] =
        (small ? 0.381 : 1.03) *
        clamp(d * (small ? 3.2 : 1.19), 0.128, 1) *
        clamp(1 - 0.449 * Math.abs(delta), 0.181, 1) *
        (1 - 0.444 * crowd);
    }
    for (const i of this.active) {
      const fish = this.swimmers[i],
        p = fish.pos;
      fish.speed += (this.speed[i] - fish.speed) * (1 - Math.exp(-dt * 4.14));
      fish.rate += (this.steer[i] - fish.rate) * (1 - Math.exp(-dt * 6.17));
      fish.yaw += fish.rate * dt;
      const dive = clamp((this.depth[i] - p[1]) * 3.95, -0.376, 0.159);
      fish.vertical += (dive - fish.vertical) * (1 - Math.exp(-dt * 8.61));
      const next = add(p, rad(fish.yaw, fish.speed * dt, fish.vertical * dt));
      const d = distance(next, pond);
      if (d > bankRadius - 0.79) {
        const point = along(pond, unit(horizontal(sub(next, pond))), bankRadius - 0.79);
        next[0] = point[0];
        next[2] = point[2];
      }
      fish.pos = next;
      fish.phase += dt * ((species(i) >= 12 ? 2.85 : 3.38) + fish.speed * 5.76);
    }
  }
}
