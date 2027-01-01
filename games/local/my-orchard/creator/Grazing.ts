import {
  add,
  along,
  angleDiff,
  clamp,
  dot,
  frustum,
  len,
  Model,
  pi,
  project,
  rad,
  random,
  smooth,
  sub,
  unit,
  V,
  View,
} from './Geometry';
import { Behaviour, HerdLibrary, HerdRig } from './HerdRig';
import { bankRadius, clearCircle, drinking, grazingRadii, onPasture, pond } from './Paths';
import { pondCount } from './Husbandry';
import type { CameraRig } from './Camera';

// Body centre, facing, collision radius, wandering speed and eye target height.
// Young birds have their own rigs and take shorter steps behind an adult.
const residents = [
  [-32.04, -1.41, 1.22, 0.269, 0.221, 0.32],
  [-33.58, 2.28, -0.61, 0.312, 0.226, 0.32],
  [-34.93, -3.75, 1.07, grazingRadii[0], 0.698, 0.67],
  [-34.16, -8.31, -0.72, grazingRadii[1], 0.865, 0.956],
  [-38.51, -5.44, 0.88, grazingRadii[2], 1.18, 1.36],
  [-32.54, -1.36, 1.59, 0.11, 0.147, 0.104],
  [-34.06, 2.35, -0.25, 0.135, 0.167, 0.122],
  [-32.53, -1.08, 1.88, 0.11, 0.146, 0.104],
  [-33.67, 2.76, -0.72, 0.138, 0.162, 0.12],
];
const kindOf = (id: number) => (id < 7 ? id : id - 2);
const family = (id: number) => (id < 5 ? id : kindOf(id) - 5);
const arrival = 0.046;
function wateringSpot(kind: number) {
  // Low, clear section of the pond margin. Larger grazing animals each
  // approach a separate section of the stone trough from the east.
  if (kind < 2) {
    const angle = kind ? 0.63 : 0.48;
    return add(pond, rad(Math.PI - angle, bankRadius + 0.135));
  }
  return add(
    drinking,
    [
      [0.91, 0, 2.37],
      [1.28, 0, 0],
      [1.512, 0, -2.44],
    ][kind - 2] as V,
  );
}
type Next = 'rest' | 'graze' | 'drink' | 'call';

class Animal {
  pos: V;
  yaw: number;
  readonly kind: number;
  readonly radius: number;
  readonly speed: number;
  readonly height: number;
  readonly owner: number;
  private goal?: V;
  private next: Next = 'rest';
  private wait: number;
  private rng: () => number;
  private cycle = 0;
  private blocked = 0;
  private elapsed = 0;
  private distance = 0;
  private stopped = 0;
  private look = 0;
  action: Behaviour;
  rig?: HerdRig;
  constructor(readonly id: number) {
    const [x, z, yaw, r, speed, height] = residents[id];
    this.pos = [x, 0, z];
    this.yaw = yaw;
    this.radius = r;
    this.height = height;
    this.kind = kindOf(id);
    this.owner = family(id) + pondCount;
    this.speed = speed;
    this.rng = random(3981 + id * 3197);
    this.action = id === 0 || id === 3 || id === 5 ? 'graze' : 'rest';
    this.wait = 1.23 + id * 0.43;
  }
  get target(): V {
    return add(this.pos, [0, this.height * 0.84, 0]);
  }
  private go(p: V, next: Next) {
    this.blocked = 0;
    this.goal = p;
    this.next = next;
  }
  release(p: V, yaw: number) {
    this.pos = p;
    this.yaw = yaw;
    this.goal = undefined;
    this.wait = 2.7;
    this.action = 'rest';
    this.distance = 0;
  }
  approach(feet: V) {
    const dir = unit(sub(this.pos, feet));
    const target = onPasture(along(feet, dir, this.radius + 0.94), this.radius);
    this.go(target, 'call');
  }
  eat() {
    this.wait = 4.5;
    this.action = 'graze';
    this.goal = undefined;
  }
  private plan(parent?: Animal) {
    const n = this.cycle++;
    if (!parent && (n + this.id + 1) % 4 === 0) {
      this.go(wateringSpot(this.kind), 'drink');
      return;
    }
    const a = this.rng() * 2 * pi,
      r = this.rng() * 0.8 + 0.21;
    if (parent) {
      this.go(
        onPasture(
          add(parent.pos, rad(parent.yaw + pi + (this.id >= 7 ? 0.57 : -0.57), 0.36 + 0.3 * r)),
          this.radius,
        ),
        'graze',
      );
    } else {
      const [x, z] = residents[this.id];
      const dest = add([x, 0, z], rad(a, (this.kind <= 1 ? 1.88 : 3.48) * r));
      this.go(onPasture(dest, this.radius), this.rng() > 0.33 ? 'graze' : 'rest');
    }
  }
  update(dt: number, time: number, others: Animal[], player: CameraRig, watch: boolean) {
    const parent = this.id >= 5 ? others.find((o) => o.id === family(this.id)) : undefined;
    const before = this.pos;
    this.wait -= dt;
    if (watch && !parent) {
      if (this.goal) {
        this.goal = undefined;
        this.action = 'rest';
      }
      this.wait = Math.max(this.wait, 1.4);
    }
    if (!this.goal && (this.wait <= 0 || (parent && len(sub(parent.pos, this.pos)) > 0.98)))
      this.plan(parent);
    const near = len(sub(player.feet, this.pos)),
      dir = sub(player.feet, this.pos);
    let desired = this.yaw;
    if (this.goal) {
      const diff = sub(this.goal, this.pos),
        range = len(diff);
      if (range < arrival) {
        this.goal = undefined;
        this.wait =
          this.next === 'drink' ? 4.8 : this.next === 'call' ? 3.55 : 1.68 + this.rng() * 4.25;
        this.action = this.next;
      } else {
        const left = others.filter((o) => o !== this);
        let v = unit(diff);
        // Steer around another animal before they meet, retaining a fixed
        // passing side until clear. A blocked animal chooses another patch.
        for (const o of left) {
          const gap = sub(o.pos, this.pos),
            front = dot(gap, v),
            side = gap[0] * v[2] - gap[2] * v[0];
          const space = this.radius + o.radius + 0.09;
          if (front > 0 && front < Math.min(range, space + 0.62) && Math.abs(side) < space) {
            const turn = side < 0 ? 1 : -1;
            v = unit(add(v, [turn * v[2] * 1.46, 0, -turn * v[0] * 1.46]));
          }
        }
        desired = Math.atan2(v[0], v[2]);
        const turn = angleDiff(this.yaw, desired);
        // A short trip never reaches cruising speed. Young birds only hurry
        // when they have a real gap to close behind their parent.
        const approach =
          0.36 + 0.64 * smooth((range - arrival) / Math.max(0.62, this.speed * 1.65));
        const catchUp = parent ? 1 + 0.65 * smooth((range - 0.62) / 0.62) : 1;
        const speed = this.speed * approach * catchUp * clamp(1 - Math.abs(turn) * 0.83);
        if (Math.abs(turn) < 1.25) {
          const candidate = add(this.pos, rad(this.yaw, Math.min(range, dt * speed)));
          const bounded = this.next === 'drink' ? candidate : onPasture(candidate, this.radius);
          // A head may reach over the trough and the edge of the pond.
          // On departure regain the normal clearance one step at a time.
          const push = sub(bounded, this.pos);
          const q = len(push) > speed * dt ? along(this.pos, unit(push), speed * dt) : bounded;
          if (
            !left.some((o) => len(sub(o.pos, q)) < this.radius + o.radius + 0.025) &&
            len(sub(player.feet, q)) > this.radius + (player.mount?.radius ?? 0.27)
          )
            this.pos = q;
        }
        if (len(sub(this.goal, this.pos)) >= range - dt * this.speed * 0.06) this.blocked += dt;
        else this.blocked = Math.max(0, this.blocked - dt * 0.3);
        if (this.blocked > 2.1) {
          this.goal = undefined;
          this.wait = 0.72;
        }
        const travel = len(sub(this.pos, before));
        // Contact can alternate between a tiny step and no movement. Hold
        // the pose briefly across gaps without advancing the feet in place.
        this.stopped = travel > dt * this.speed * 0.06 ? 0 : this.stopped + dt;
        const walking =
          this.action === 'walk' ? this.stopped < 0.12 : travel > dt * this.speed * 0.15;
        this.action = this.goal && walking ? 'walk' : 'rest';
        if (this.action === 'walk') this.distance += travel;
      }
    }
    if (this.action === 'drink') desired = this.kind < 2 ? -(this.kind ? 0.83 : 0.17) : -pi * 0.5;
    else if (this.action === 'call' || (watch && this.action === 'rest')) {
      desired = Math.atan2(dir[0], dir[2]);
      // A bird inspects a visitor with the nearer eye, keeping its body in
      // profile. Let it glance back without rotating both feet in unison.
      if (watch && this.kind < 5 && this.action === 'rest')
        desired -=
          (angleDiff(this.yaw, desired) < 0 ? -1 : 1) * [0.87, 0.92, 0.61, 0.68, 0.74][this.kind];
    }
    const limit = dt * (this.radius > 0.42 ? 1.57 : 3.24);
    const da = clamp(angleDiff(this.yaw, desired), -limit, limit);
    this.yaw += da;
    const curious = near < 4.2 && this.action !== 'drink' && this.action !== 'graze';
    const lookLimit =
      this.kind < 2
        ? 0.137 + 0.071 * smooth(Math.sin(time * 3.16 + this.id) * 2)
        : this.kind === 2
          ? 0.206
          : 0.386;
    const glance = curious
      ? clamp(angleDiff(this.yaw, Math.atan2(dir[0], dir[2])), -lookLimit, lookLimit)
      : 0.083 * Math.sin(time * 1.11 + this.id);
    this.look += (glance - this.look) * clamp(dt * 3.4);
    this.elapsed += dt;
    // Discard pending off-screen travel when the animal plants its feet.
    if (this.action !== 'walk') this.distance = 0;
  }
  draw(library: HerdLibrary, view: View) {
    const range = len(sub(this.pos, view.eye));
    this.rig ??= library.create(this.kind, this.id);
    const rig = this.rig;
    if (!rig) return [];
    const interval = range < this.height * 5 + 0.82 ? 0 : range < 8 ? 0.06 : 0.125;
    if (this.elapsed >= interval || rig.geometry.revision === 1) {
      rig.animate(
        this.action,
        this.elapsed,
        this.distance,
        this.look,
        this.kind < 2 ? 0.078 : 0.217,
      );
      this.elapsed = this.distance = 0;
    }
    return rig.draw(this.pos, this.yaw);
  }
}

export class Grazing {
  readonly herd = residents.map((_, id) => new Animal(id));
  constructor(private library: HerdLibrary) {}
  private active(mounted?: number) {
    return this.herd.filter((o) => o.owner !== mounted);
  }
  avoid(p: V, r: number, mounted?: number) {
    for (const o of this.active(mounted)) p = clearCircle(p, o.pos, o.radius + r);
    return p;
  }
  // At a trough or rail look towards a clear route as we swing into the
  // saddle. Prefer the animal's own bearing when the path is open.
  departure(index: number) {
    const a = this.find(index);
    const free = (p: V) => onPasture(this.avoid(onPasture(p, a.radius), a.radius, index), a.radius);
    const pos = free(a.pos);
    let best = -Infinity,
      facing = a.yaw;
    for (let k = -12; k < 12; k++) {
      const angle = a.yaw + (k * pi) / 12;
      let score = -Math.abs(k) * 0.22;
      for (let t = 0.32; t < 7.3; t += 0.32) {
        const p = add(pos, rad(angle, t));
        if (len(sub(free(p), p)) > 0.003) break;
        score += 0.32;
      }
      if (score > best) {
        best = score;
        facing = angle;
      }
    }
    return { pos, facing };
  }
  dismount(index: number, pos: V, facing: number) {
    const a = this.find(index);
    a.release(onPasture(pos, a.radius), facing);
    // Choose an unoccupied side even next to a rail or another animal.
    let best = -Infinity,
      at = a.pos;
    for (const turn of [0.5, -0.5, 0.3, -0.3, 0.7, -0.7, 0, 1]) {
      const p = add(a.pos, rad(facing + turn * pi, a.radius + 0.69));
      const q = onPasture(this.avoid(onPasture(p, 0.29), 0.29), 0.29);
      const space = Math.min(...this.herd.map((o) => len(sub(q, o.pos)) - o.radius));
      const score = Math.min(space, 0.39) - len(sub(p, q)) * 0.085;
      if (score > best) {
        best = score;
        at = q;
      }
      if (score >= 0.39) break;
    }
    return at;
  }
  pick(v: View, x: number, y: number) {
    let nearest = Infinity,
      owner = -1;
    for (const o of this.herd) {
      const p = project(v, o.target);
      if (p.z <= 0 || p.z > 16 || p.z >= nearest) continue;
      const size = Math.max(24, (v.height * (o.radius + 0.08) * 0.66) / p.z);
      if (Math.hypot(p.x - x, p.y - y) < size) {
        nearest = p.z;
        owner = o.owner;
      }
    }
    return owner;
  }
  find(index: number) {
    return this.herd[index - pondCount];
  }
  draw(
    camera: CameraRig,
    view: View,
    time: number,
    dt: number,
    focus: number,
    visible = frustum(view),
  ): Model[] {
    const entries = this.active(camera.mount?.animal);
    const models: Model[] = [];
    for (const o of entries) {
      if (dt) o.update(dt, time, entries, camera, o.owner === focus);
      const reach = o.radius * 1.9;
      if (visible(o.target, [reach, o.height * 1.5, reach]))
        models.push(...o.draw(this.library, view));
    }
    return models;
  }
}
