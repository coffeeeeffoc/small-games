import { type V, add, sub, along, len, rot, angleDiff, clamp, smooth } from './Geometry';
import { type Bone, rotate } from './Skin';

// A closed path through the flowers. The turns have zero curvature at the
// joins, so speed and tangent agree with the two straights in both directions.
export const lapSeconds = 13.4;
export function lane(seconds: number) {
  const t = (seconds + 2.19) % lapSeconds;
  const x = 2.3,
    width = 0.59,
    near = -0.115,
    far = -2.87;
  const duration = 3.06,
    linger = 6.56,
    leaving = 8.52,
    returning = 11.82;
  const depth = 1.42;
  const at = (x: number, z: number, yaw: number, look = 0) => ({ pos: [x, 0, z] as V, yaw, look });
  const bend = (u: number, back: boolean) => {
    const d = back ? -1 : 1;
    const offset = width * u ** 3 * (10 - 15 * u + 6 * u * u);
    const rise = depth * u * (1 - u) * (1 + u - u * u);
    const yaw = Math.atan2(d * width * 30 * (u * (1 - u)) ** 2, d * depth * (1 - 2 * smooth(u)));
    return at(
      x + (back ? width - offset : offset),
      (back ? far : near) + d * rise,
      yaw,
      0.23 * (1 - smooth((u - 0.66) / 0.34)),
    );
  };
  if (t < duration) {
    const u = t / duration;
    return at(
      x,
      far +
        (near - far) * smooth(u) +
        ((depth * duration) / (lapSeconds - returning)) * u * (1 - u) ** 2,
      0,
    );
  }
  if (t < linger) return at(x, near, 0, 0.22 * smooth((t - linger + 0.51) / 0.51));
  if (t < leaving) {
    const u = (t - linger) / (leaving - linger);
    return bend(u * u * (2 - u), false);
  }
  if (t < returning) {
    const u = (t - leaving) / (returning - leaving);
    const z =
      near +
      (far - near) * smooth(u) -
      depth *
        (returning - leaving) *
        u *
        (1 - u) *
        ((1 - u) / (leaving - linger) - u / (lapSeconds - returning));
    return at(x + width, z, Math.PI, 0.18 * smooth((u - 0.87) / 0.13));
  }
  return bend((t - returning) / (lapSeconds - returning), true);
}

// Steer with a bounded yaw rate and a finite turn radius. Keep the chosen
// side near 180 degrees, even when an obstacle briefly crosses the sightline.
export class DogTurn {
  rate = 0;
  aim = 0;
  clear() {
    this.rate = 0;
    this.aim = 0;
  }
  advance(yaw: number, target: number, dt: number, speed: number, length: number) {
    let error = angleDiff(yaw, target);
    if (Math.abs(error) > 2.73 && Math.abs(this.rate) > 0.42 && error * this.rate < 0)
      error = Math.sign(this.rate) * (2 * Math.PI - Math.abs(error));
    const max = Math.min(3.17, 1.62 + (speed * 2.65) / length, 2.1 + 2.7 / (1 + speed * speed));
    const demand = clamp(error * 6.6, -max, max);
    const next =
      this.rate + clamp((demand - this.rate) * (1 - Math.exp(-14 * dt)), -dt * 13, dt * 13);
    this.rate = next;
    this.aim = clamp(error * 0.41, -0.37, 0.37);
    const change = next * dt;
    return error * change > 0 && Math.abs(change) > Math.abs(error) ? error : change;
  }
}

type Placement = { pos: V; yaw: number };

// During a turn the front paws land further into the bend while the heels
// still follow the previous bearing. Keep the pad in world space until the
// foot lifts. Release early at a clip change or if a collision would pull
// the foot out of reach. The correction is distributed up the pastern.
export class PawContact {
  private pads: (V | undefined)[] = [];
  reset() {
    this.pads.length = 0;
  }
  plant(
    bones: Bone[],
    paws: number[],
    bind: V[],
    root: Placement,
    curve: number,
    shoulder: number,
  ) {
    for (const j of paws) {
      const anchor = bind[j],
        paw = bones[j];
      const lift = (paw.p[1] - anchor[1]) / shoulder;
      const stride = paw.p[2] - anchor[2];
      const axle = anchor[2] > 0 ? 1 : -1;
      const steer = curve * axle;
      const delta = rot([0, 0, stride], steer);
      // The outside foot follows a longer arc on the same beat.
      delta[2] -= stride * (1 + clamp(((curve * anchor[0]) / shoulder) * 2.2, -0.28, 0.28));
      const pad = add(add(paw.p, delta), rotate(paw.q, [0, -anchor[1], anchor[1] * 0.5]));
      if (lift > 0.032) this.pads[j] = undefined;
      else if (lift <= 0.01 && !this.pads[j]) this.pads[j] = add(rot(pad, root.yaw), root.pos);
      const fixed = this.pads[j];
      if (fixed) {
        const drift = sub(rot(sub(fixed, root.pos), -root.yaw), pad);
        drift[1] = 0;
        const gain =
          (1 - smooth((lift - 0.006) / 0.026)) *
          Math.min(1, ((0.19 + 0.145 * Math.abs(curve)) * shoulder) / (len(drift) || 1));
        delta[0] += drift[0] * gain;
        delta[2] += drift[2] * gain;
      }
      // Bound the sideways reach, especially for the short-legged corgi.
      const limit = Math.min(1, (shoulder * 0.365) / (len(delta) || 1));
      paw.p = along(paw.p, delta, limit);
      bones[j - 1].p = along(bones[j - 1].p, delta, limit * 0.78);
      bones[j - 2].p = along(bones[j - 2].p, delta, limit * 0.34);
    }
  }
}
