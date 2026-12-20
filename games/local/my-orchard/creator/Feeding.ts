import {
  add,
  along,
  axes,
  clamp,
  east,
  gray,
  instance,
  len,
  mix,
  Model,
  mul,
  pi,
  rad,
  random,
  rgb,
  rot,
  Shape,
  smooth,
  sub,
  turn,
  unit,
  up,
  V,
  View,
  zero,
} from './Geometry';
import { Posed, toss } from './Crew';
import type { BoatPose } from './Boating';
import { Hand, HandTemplate } from './Hands';
import { bankRadius, pond } from './Paths';
import type { Shoal } from './Pond';

const releaseAt = 0.516;
const forwardAxis: V = [0, 0, -1];

function grains() {
  const g = new Shape('solid'),
    rng = random(112),
    bits = [];
  for (let i = 0; i < 42; i++) {
    const a = g.size;
    g.globe(
      zero,
      gray(0.00285 + rng() * 0.00227),
      rgb(i % 3 === 0 ? 0xdcad68 : 0xb5763e, 0.82 + 0.32 * rng()),
      6,
      4,
    );
    const angle = rng() * turn,
      r = Math.sqrt(rng());
    bits.push({
      a,
      b: g.size,
      dx: 0.031 * r * Math.cos(angle),
      dy: 0.024 + 0.01 * rng(),
      dz: 0.057 + 0.035 * r * Math.sin(angle),
      land: rad(angle, 0.58 * r, 0.085),
      delay: rng() * 0.103,
      air: 0.94 + 0.13 * rng(),
      sink: 3.2 + rng() * 2.94,
    });
  }
  return { bits, part: new Posed(g.finish()) };
}

export class Feeding {
  private hand?: Hand;
  constructor(data?: HandTemplate) {
    if (data) this.hand = new Hand(data);
  }
  private grain = grains();
  private pending?: V;
  private cast?: { to: V; time: number; origins: V[]; flight: number; hit: boolean };
  get active() {
    return !!this.pending || (!!this.cast && this.cast.time < 1.27);
  }
  request(point: V) {
    if (this.active || this.pending) return false;
    this.pending = [...point];
    return true;
  }
  reset() {
    this.pending = this.cast = undefined;
    this.splash = false;
  }
  draw(models: Model[], v: View, dt: number, wait: boolean, fish: Shoal, boat?: BoatPose) {
    if (this.pending && !wait) {
      const from = boat?.pos ?? v.eye;
      const delta = sub(this.pending, from);
      delta[1] = 0;
      const aim =
        boat && len(delta) < 1.65
          ? add(from, rad(boat.yaw, -2.82))
          : along(from, unit(delta), Math.min(len(delta), 6.55));
      const off = sub(aim, pond);
      off[1] = 0;
      const to = along(pond, unit(off), Math.min(len(off), bankRadius - 1.17));
      this.cast = { to, time: 0, origins: [], flight: 0, hit: false };
      this.pending = undefined;
    }
    const cast = this.cast;
    if (!cast) return;
    const time = (cast.time += dt);
    if (time > 8.28) {
      this.cast = undefined;
      return;
    }
    const gesture = boat && time < 1.27 ? toss(boat, time, cast.to) : undefined;
    if (time < (boat ? 0.21 : 0.164)) return gesture;
    const { bits, part } = this.grain;
    const palm =
      gesture && boat
        ? {
            centre: add(add(boat.pos, [0, boat.bob, 0]), rot(gesture.wrist, boat.yaw)),
            across: rot(gesture.right, boat.yaw),
            normal: rot(gesture.high, boat.yaw),
            forward: rot(mul(gesture.back, -1), boat.yaw),
            scale: 1,
          }
        : !boat && time < 1.018
          ? this.shoreHand(models, v, time)
          : undefined;
    if (time >= releaseAt && !cast.flight && palm)
      cast.flight = clamp(0.375 + len(sub(cast.to, palm.centre)) * 0.076, 0.505, 1.06);
    for (let i = 0; i < bits.length; i++) {
      const bit = bits[i],
        u = time - releaseAt - bit.delay,
        T = cast.flight * bit.air;
      let at = cast.origins[i];
      if (!at) {
        if (!palm) continue;
        const { centre, across, normal, forward, scale } = palm;
        at = along(
          along(along(centre, across, bit.dx * scale), normal, bit.dy * scale),
          forward,
          bit.dz * scale,
        );
      }
      if (u > 0) {
        // Each grain leaves the moving palm once. Orbiting or changing
        // perspective later must never drag an airborne grain with it.
        cast.origins[i] = at;
        const f = clamp(u / T);
        at = mix(at, add(cast.to, bit.land), f);
        at[1] += 4.905 * T * T * f * (1 - f);
        if (u > T) {
          at[0] += 0.023 * Math.sin((u - T) * 2);
          at[1] -= smooth((u - T - bit.sink + 0.46) / 0.64) * 0.69;
        }
      }
      // Keep the grain visible from across the boat without altering its arc.
      const size = cast.flight ? clamp(len(sub(at, v.eye)) * 0.38, 1, 2.75) : (palm?.scale ?? 1);
      part.place(at, east, up, forwardAxis, bit.a, bit.b, size);
    }
    models.push(instance(part.mesh));
    if (!cast.hit && time >= releaseAt + cast.flight) {
      fish.sprinkle(cast.to);
      cast.hit = true;
      this.splash = true;
    }
    return gesture;
  }
  private shoreHand(models: Model[], v: View, time: number) {
    const { dir, right, top } = axes(v);
    const appear = smooth((time - 0.094) / 0.28),
      release = smooth((time - 0.348) / 0.282),
      drop = smooth((time - 0.637) / 0.482);
    const curl = 1 - smooth((time - 0.389) / 0.225);
    const scale = clamp(Math.tan(v.fov * 0.5) * 1.5, 0.19, 1);
    const screen = (x: number, y: number, z: number) =>
      along(along(along(v.eye, dir, z), right, x * scale), top, y * scale);
    const centre = screen(
      0.234 - 0.158 * appear - 0.061 * release + 0.225 * drop,
      -0.51 + 0.326 * appear + 0.112 * release - 0.55 * drop,
      0.33 + 0.126 * appear + 0.153 * release - 0.21 * drop,
    );
    const pitch = 0.156 + 0.19 * Math.sin(release * pi) - 0.526 * release,
      roll = 0.22 - 0.38 * release - 0.54 * drop;
    const across = along(mul(right, Math.cos(roll)), top, Math.sin(roll));
    const high = along(mul(top, Math.cos(roll)), right, -Math.sin(roll));
    const forward = along(mul(dir, Math.cos(pitch)), high, Math.sin(pitch));
    const normal = along(mul(high, Math.cos(pitch)), dir, -Math.sin(pitch));
    if (this.hand) {
      const elbow = screen(0.26, -0.459 - 0.21 * drop, 0.183);
      models.push(
        instance(
          this.hand.pose(
            centre,
            elbow,
            mul(across, -1),
            mul(normal, -1),
            mul(forward, -1),
            1 - curl,
            scale,
          ),
        ),
      );
    }
    return { centre, across, normal, forward, scale };
  }
  splash = false;
}
