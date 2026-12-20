import {
  add,
  along,
  axes,
  clamp,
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
  Shape,
  smooth,
  sub,
  turn,
  unit,
  V,
  View,
  zero,
} from './Geometry';
import { Posed } from './Crew';
import { Hand, HandTemplate } from './Hands';
import { bankRadius, pond } from './Paths';
import type { Shoal } from './Pond';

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
  private cast?: { to: V; time: number; origin?: V; flight: number; hit: boolean };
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
  draw(models: Model[], v: View, dt: number, wait: boolean, fish: Shoal) {
    if (this.pending && !wait) {
      const delta = sub(this.pending, v.eye);
      delta[1] = 0;
      const aim = along(v.eye, unit(delta), Math.min(len(delta), 6.55));
      const off = sub(aim, pond);
      off[1] = 0;
      const to = along(pond, unit(off), Math.min(len(off), bankRadius - 1.17));
      this.cast = { to, time: 0, flight: 0, hit: false };
      this.pending = undefined;
    }
    const cast = this.cast;
    if (!cast) return 0;
    const time = (cast.time += dt);
    if (time > 8.28) {
      this.cast = undefined;
      return 0;
    }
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
    const point = (x: number, y: number, z: number) =>
      along(along(along(centre, across, x * scale), normal, y * scale), forward, z * scale);
    if (time < 1.018 && time >= 0.164 && this.hand) {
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
    if (time >= 0.516 && !cast.origin) {
      cast.origin = point(0, 0.031, 0.089);
      cast.flight = clamp(0.375 + len(sub(cast.to, cast.origin)) * 0.076, 0.505, 1.06);
    }
    const { bits, part } = this.grain;
    for (const bit of bits) {
      const u = time - 0.516 - bit.delay,
        T = cast.flight * bit.air;
      let at = point(bit.dx, bit.dy, bit.dz);
      if (cast.origin && u > 0) {
        const f = clamp(u / T);
        const start = along(cast.origin, right, bit.dx);
        at = mix(start, add(cast.to, bit.land), f);
        at[1] += 4.905 * T * T * f * (1 - f);
        if (u > T) {
          at[0] += 0.023 * Math.sin((u - T) * 2);
          at[1] -= smooth((u - T - bit.sink + 0.46) / 0.64) * 0.69;
        }
      }
      part.place(at, right, top, dir, bit.a, bit.b, cast.origin ? 1 : scale);
    }
    if (time >= 0.164) models.push(instance(part.mesh));
    if (!cast.hit && cast.origin && time >= 0.516 + cast.flight) {
      fish.sprinkle(cast.to);
      cast.hit = true;
      this.splash = true;
    }
    return smooth(time / 0.164) * (1 - smooth((time - 1.018) / 0.246));
  }
  splash = false;
}
