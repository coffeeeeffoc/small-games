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
import { pond, bankRadius } from './Paths';
import { pondCount } from './Husbandry';

// The terrain shader opens the matching circle in the turf. A shallow
// gravel shelf slopes down from the bank to a level bed under the shoal.
export const bottom = -0.49;
export function pool() {
  const bed = new Shape('solid'),
    water = new Shape('shadow'),
    rng = random(8989);
  const ring = (g: Shape, radii: number[][], material: Surface) => {
    for (let i = 0; i <= 96; i++) {
      const a = (turn * i) / 96;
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
      [0, bottom],
      [3.87, bottom],
      [4.26, -0.16],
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
  for (let i = 0; i < 102; i++) {
    const a = rng() * turn,
      d = 3.67 + rng() * 0.59;
    const stem = rad(a, d, bottom + Math.max(0, (d - 3.87) * 0.83));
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
      bed.branch(
        [base, add(base, rad(b, r * 0.23, h * 0.6)), add(base, rad(b, r, h))],
        [0.012, 0.017, 0.001],
        3,
        rgb(k % 2 ? 0x365e32 : 0x536f3c),
      );
    }
  }
  return { bed: bed.finish(), water: water.finish() };
}

export type Swimmer = { pos: V; yaw: number; phase: number };
function path(i: number, t: number) {
  const lane = i % 4,
    r = 0.81 + 0.76 * lane + 0.105 * Math.sin(i * 1.96 + t * 0.53);
  const a = (Math.floor(i / 4) * turn) / 4 + lane * 1.98 + (t * (i >= 12 ? 0.139 : 0.34)) / r;
  return add(
    pond,
    rad(a, r, i >= 12 ? -0.304 : -0.093 - 0.043 * (i % 3) + 0.025 * Math.sin(a * 7 + i)),
  );
}
const horizontal = (v: V): V => [v[0], 0, v[2]];
export class Shoal {
  private swimmers: Swimmer[] = [];
  private feed?: { target: V; time: number };
  get grains() {
    return this.feed;
  }
  sprinkle(p: V) {
    const offset = horizontal(sub(p, pond));
    this.feed = {
      target: along(pond, unit(offset), Math.min(len(offset), bankRadius - 1.27)),
      time: 0,
    };
  }
  at(i: number, t: number) {
    if (!this.swimmers[i]) {
      const pos = path(i, t),
        delta = sub(path(i, t + 0.06), pos);
      this.swimmers[i] = { pos, yaw: Math.atan2(delta[0], delta[2]), phase: i };
    }
    return this.swimmers[i];
  }
  step(t: number, dt: number, hull: V, yaw: number) {
    if (this.feed && (this.feed.time += dt) > 8) this.feed = undefined;
    if (dt <= 0) return;
    for (let i = 0; i < pondCount; i++) {
      const fish = this.at(i, t),
        p = fish.pos;
      const small = i >= 12;
      const target = path(i, t + 0.54);
      if (this.feed) {
        const { time, target: food } = this.feed;
        const interest = smooth((time - 0.086 * (i % 4)) / 0.84) * smooth((8 - time) / 2.75);
        const angle = i * 2.4 + t * 0.48;
        const near = add(
          food,
          rad(angle, 0.34 + 0.19 * (i % 6), small ? -0.18 : -0.011 + 0.018 * Math.sin(angle * 4)),
        );
        const q = mix(target, near, interest);
        target[0] = q[0];
        target[1] = q[1];
        target[2] = q[2];
      }
      // Dive below a moving keel instead of switching from port to
      // starboard when the centre line crosses the fish.
      const local = rot(sub(p, hull), -yaw);
      const keel = smooth((1.52 - Math.hypot(local[0], local[2] * 0.5)) / 0.74);
      const depth = target[1] * (1 - keel) + (-0.295 - 0.033 * (i % 3)) * keel;
      const wanted = horizontal(sub(target, p)),
        distance = len(wanted);
      let heading = unit(wanted);
      for (let k = 0; k < this.swimmers.length; k++) {
        const other = this.swimmers[k];
        if (!other || k === i) continue;
        const gap = sub(p, other.pos),
          clearance = small || k >= 12 ? 0.319 : 0.49;
        const d = len(gap);
        if (d < clearance)
          heading = along(heading, unit(horizontal(gap)), (1 - d / clearance) * 3.45);
      }
      const direction = Math.atan2(heading[0], heading[2]);
      const steer = angleDiff(fish.yaw, direction);
      const limit = (small ? 2.2 : 3.58) * dt;
      fish.yaw += clamp(steer, -limit, limit);
      const speed =
        (small ? 0.36 : 0.93) *
        clamp(distance * (small ? 4.65 : 2.1), 0.098, 1) *
        clamp(1 - 0.49 * Math.abs(steer), 0.16, 1);
      const next = add(p, rad(fish.yaw, speed * dt, clamp(depth - p[1], -dt * 0.49, dt * 0.183)));
      const offset = horizontal(sub(next, pond)),
        d = len(offset);
      if (d > 3.58) {
        const q = along(pond, unit(offset), 3.58);
        next[0] = q[0];
        next[2] = q[2];
      }
      fish.pos = next;
      fish.phase += dt * ((small ? 3.3 : 5) + speed * 7.8);
    }
  }
}
