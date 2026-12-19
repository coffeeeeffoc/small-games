import { Rig, Pose, still } from './Rig';
import {
  Geometry,
  Model,
  Shape,
  Surface,
  V,
  add,
  along,
  angleDiff,
  clamp,
  gray,
  instance,
  len,
  mix,
  pi,
  rad,
  random,
  rgb,
  rot,
  smooth,
  sub,
  turn,
  unit,
  zero,
} from './Geometry';
import { CameraRig, Watch, freePoint } from './Camera';
import { bowl, waterLevel } from './Meadow';
import { Save } from './Orchard';

export type Activity =
  | 'walk'
  | 'run'
  | 'follow'
  | 'circle'
  | 'fetch'
  | 'bring'
  | 'drop'
  | 'sit'
  | 'settle'
  | 'sleep'
  | 'thirsty'
  | 'drink'
  | 'idle'
  | 'greet'
  | 'bark';
export const petMood: Record<Activity, string> = {
  walk: '在草地散步',
  run: '撒欢跑',
  follow: '跟在身边',
  circle: '绕着你转',
  fetch: '追着球跑',
  bring: '把球叼回来',
  drop: '等你再抛一次',
  sit: '坐下了',
  settle: '找块空地躺下',
  sleep: '在打盹',
  thirsty: '正去水碗边',
  drink: '在喝水',
  idle: '在看风景',
  greet: '想和你玩',
  bark: '在跟你打招呼',
};
export type PetData = (ArrayBuffer | undefined)[];
export const pawFile = (i: number) => 'paw' + i;
const face = (delta: V) => Math.atan2(delta[0], delta[2]);
const xzDistance = (a: V, b: V) => Math.hypot(a[0] - b[0], a[2] - b[2]);
const flat = (p: V): V => [p[0], 0, p[2]];
const ahead = (owner: CameraRig, d: number, side: number) =>
  add(add(owner.feet, rad(-owner.yaw, d * -1)), rad(-owner.yaw + pi / 2, side));
const sounds = ['meow', 'bark', 'bark2'];
export class Companion {
  pos: V;
  yaw = 0;
  state: Activity = 'idle';
  goal: V = zero;
  remaining = 0;
  age = 0;
  private ageAt = 0;
  private cooldown = 0;
  private pattedAt = -4;
  private roamStep = 0;
  private releasePoint: V = zero;
  private orbitAngle = 0;
  private vel = 0;
  private seed: () => number;
  private manual = false;
  private pose: Pose = still();
  private animTime = 0.04;
  private ball: Geometry;
  private splash: Geometry;
  private tongue?: Geometry;
  private thrownFrom: V = zero;
  private to: V = zero;
  private duration = 0;
  private soaking = 0;
  private lift = 0;
  private stuck = 0;
  private direction = 1;
  private targetYaw = 0;
  constructor(
    public rig: Rig,
    position: V,
  ) {
    this.pos = position;
    this.seed = random(491743 + rig.id * 941);
    this.cooldown = 6 + this.seed() * 8;
    const ball = new Shape('solid');
    ball.globe(zero, gray(0.061), rgb(0xff864a), 16, 12);
    for (let j = 0; j < 28; j++)
      ball.rod(
        rad((j * turn) / 28, 0.061),
        rad(((j + 1) * turn) / 28, 0.061),
        0.005,
        0.005,
        rgb(0xffebae),
        4,
        undefined,
        0,
      );
    this.ball = ball.finish();
    const splash = new Shape('solid');
    for (let j = 0; j < 32; j++)
      splash.rod(
        rad((j * turn) / 32, 0.1),
        rad(((j + 1) * turn) / 32, 0.1),
        0.002,
        0.002,
        rgb(0xb6e1e8),
        4,
        undefined,
        0,
      );
    this.splash = splash.finish();
    if (this.cat) {
      const tip = new Shape('solid');
      tip.globe([0, -0.009, -0.005], [0.0046, 0.009, 0.0034], rgb(0xd36878), 11, 7, Surface.Tongue);
      this.tongue = tip.finish();
    }
  }
  get id() {
    return this.rig.id;
  }
  get cat() {
    return this.id < 4;
  }
  pet() {
    this.pattedAt = this.age;
  }
  get rest() {
    return this.pose.rest;
  }
  get watch(): Watch {
    return {
      pos: this.pos,
      size: Math.max(this.rig.height, this.rig.length * 1.14),
      head: this.rig.height,
      yaw: this.yaw,
      sleeping: this.pose.rest,
      drinking: this.pose.drink,
      face: add(this.pos, rot(this.rig.face, this.yaw)),
    };
  }
  get center(): V {
    return add(this.pos, [0, this.rig.height * (0.52 - 0.26 * this.pose.rest), 0]);
  }
  private start(state: Activity, seconds: number) {
    this.state = state;
    this.ageAt = this.age;
    this.remaining = seconds;
    this.stuck = 0;
    this.direction = this.seed() < 0.5 ? -1 : 1;
  }
  order(state: Activity, s: Save, owner: CameraRig, manual = true) {
    this.manual = manual;
    const near = owner.feet;
    const cat = this.cat;
    const rng = this.seed;
    if (state === 'thirsty') {
      this.start('thirsty', 55);
      this.targetYaw = cat ? pi : 0;
      this.goal = add(bowl, rad(this.targetYaw, -this.rig.reach));
    } else if (state === 'circle') {
      this.start('circle', 6.7);
      this.orbitAngle = face(sub(this.pos, near));
    } else if (state === 'follow') {
      this.start('follow', manual ? 40 : 8);
    } else if (state === 'fetch') {
      this.start('fetch', 18);
      this.thrownFrom = add(near, [0, 1.21, 0]);
      this.to = freePoint(ahead(owner, 4.2 + rng() * 1.76, (rng() - 0.5) * 3.7), s, 0.4);
      this.duration = 0.89;
      this.goal = this.to;
    } else if (state === 'run' || state === 'walk') {
      this.start(state, state === 'run' ? 4.5 : 6.2);
      this.goal = freePoint(
        ahead(owner, 1.2 + rng() * 3.9, (rng() - 0.5) * (state === 'run' ? 7.5 : 5.3)),
        s,
        0.52,
      );
    } else if (state === 'greet') {
      this.start(state, 7);
    } else if (state === 'sleep') {
      // Leave enough space for the muzzle and forelegs before lying down.
      this.goal = freePoint(this.pos, s, this.cat ? 0.48 : 0.73);
      if (xzDistance(this.pos, this.goal) > 0.045) this.start('settle', 5.6);
      else this.start('sleep', manual ? 35 : 11 + rng() * 8);
    } else if (state === 'sit') {
      this.start(state, manual ? 10 : 3.6);
    } else if (state === 'bark') {
      this.start(state, 1.5);
    } else this.start('idle', 2.1 + rng() * 1.5);
  }
  private roam(s: Save, owner: CameraRig, bowlFree: boolean) {
    if (this.state === 'thirsty') {
      if (xzDistance(this.goal, this.pos) < 0.2) this.start('drink', 5);
      else this.order('follow', s, owner, false);
      return;
    }
    if (this.state === 'settle') return this.order('sleep', s, owner, this.manual);
    if (this.state === 'drink' || this.state === 'sleep')
      return this.order('greet', s, owner, false);
    const cycle: Activity[] = this.cat
      ? ['walk', 'idle', 'greet', 'sit', 'run', 'sleep', 'follow', 'walk', 'thirsty']
      : ['run', 'greet', 'circle', 'sit', 'walk', 'fetch', 'thirsty', 'run', 'sit', 'sleep'];
    let activity = cycle[this.roamStep++ % cycle.length];
    if (activity === 'thirsty' && !bowlFree) activity = 'walk';
    this.order(activity, s, owner, false);
  }
  private steer(dt: number, s: Save, speed: number, other?: Companion) {
    const diff = sub(this.goal, this.pos);
    const distance = len(diff);
    const yaw = face(diff);
    const step = angleDiff(this.yaw, yaw);
    if (distance > 0.02) this.yaw += clamp(step, -dt * 6.8, dt * 6.8);
    const close = this.state === 'thirsty';
    const desired = Math.min(speed, distance * 4.4) * clamp(1.28 - Math.abs(step) * 0.47, 0.12, 1);
    this.vel += clamp(desired - this.vel, -dt * 8, dt * 5.9);
    const motion = rad(this.yaw, Math.min(distance, this.vel * dt));
    const besideBowl = close || xzDistance(this.pos, bowl) < 0.42;
    let p = freePoint(add(this.pos, motion), s, 0.26, besideBowl);
    if (!close && other && xzDistance(other.pos, p) < 0.49) {
      const line = unit(sub(p, other.pos));
      p = freePoint(along(other.pos, line, 0.49), s, 0.26, besideBowl);
    }
    if (len(sub(p, this.pos)) < dt * 0.28 && distance > 0.36) this.stuck += dt;
    else this.stuck = Math.max(0, this.stuck - dt * 0.41);
    if (this.stuck > 0.13) {
      const side = rad(yaw + pi / 2, this.direction * dt * Math.max(1.8, speed));
      p = freePoint(add(p, side), s, 0.26, close);
    }
    // Constrain separation even when just leaving the bowl or a tight gap.
    const delta = sub(p, this.pos),
      moved = len(delta);
    this.pos = moved > dt * 5.45 ? along(this.pos, delta, (dt * 5.45) / moved) : p;
    return distance;
  }
  step(
    s: Save,
    owner: CameraRig,
    dt: number,
    other: Companion | undefined,
    sound: (clip: string) => void,
  ) {
    this.age += dt;
    this.remaining -= dt;
    this.cooldown -= dt;
    const previous = this.pos;
    const ownerDistance = xzDistance(this.pos, owner.feet);
    const commandedBowl = this.state === 'thirsty' || this.state === 'drink';
    if (
      ownerDistance > 8.2 &&
      !commandedBowl &&
      !['follow', 'bring'].includes(this.state) &&
      !(this.manual && ['sleep', 'settle'].includes(this.state))
    )
      this.order('follow', s, owner, false);
    else if (this.remaining <= 0)
      this.roam(s, owner, !other || !['thirsty', 'drink'].includes(other.state));
    let state = this.state;
    const elapsed = this.age - this.ageAt;
    const nap = state === 'sleep';
    this.lift = clamp(this.lift + dt * (nap ? 1.08 : -1.97));
    this.soaking = clamp(this.soaking + dt * (state === 'drink' ? 1.34 : -2.4));
    const answer =
      this.cooldown <= 0 &&
      ownerDistance < 4 &&
      ['greet', 'idle', 'follow', 'sit', 'circle'].includes(state);
    if (answer) {
      this.cooldown = (this.cat ? 68 : 32) + this.seed() * 27;
      if (!this.manual && ['greet', 'idle', 'sit'].includes(state)) {
        this.start('bark', this.rig.duration(this.cat ? 'Meow' : 'Bark'));
        state = this.state;
      }
      sound(sounds[this.cat ? 0 : this.id === 4 || this.seed() < 0.3 ? 1 : 2]);
    }
    if (
      this.lift < 0.19 &&
      this.soaking < 0.09 &&
      !nap &&
      state !== 'drink' &&
      state !== 'sit' &&
      state !== 'bark'
    ) {
      let pace = 0;
      if (state === 'circle') {
        this.orbitAngle += dt * this.direction * 1.4;
        this.goal = freePoint(
          add(owner.feet, rad(this.orbitAngle, this.cat ? 1.02 : 1.54)),
          s,
          0.39,
        );
        pace = 2.81;
      } else if (state === 'bring') {
        this.goal = freePoint(ahead(owner, 1.32, 0.32), s, 0.39);
        pace = elapsed > 0.26 ? 3.45 : 0;
      } else if (state === 'greet' || state === 'follow') {
        this.goal = freePoint(
          ahead(owner, state === 'greet' ? 3.23 : 3.62, this.cat ? -0.45 : 0.47),
          s,
          0.38,
        );
        const distance = xzDistance(this.pos, this.goal);
        pace = distance > 0.27 ? Math.min(5.31, 1.05 * distance + 1) : 0;
      } else if (state === 'settle') pace = this.cat ? 0.63 : 0.94;
      else if (state === 'walk') pace = this.cat ? 0.56 : 0.87;
      else if (state === 'run' || state === 'fetch') pace = this.cat ? 2.65 : 3.94;
      else if (state === 'thirsty') pace = xzDistance(this.pos, this.goal) > 4 ? 4.1 : 1.56;
      if (pace) {
        const dist = this.steer(dt, s, pace, other);
        if (state === 'thirsty' && dist < 0.066) {
          this.pos = this.goal;
          this.yaw += clamp(angleDiff(this.yaw, this.targetYaw), -dt * 6, dt * 6);
          if (Math.abs(angleDiff(this.yaw, this.targetYaw)) < 0.12) {
            this.yaw = this.targetYaw;
            this.start('drink', 5.4);
            this.vel = 0;
            sound('lap');
          }
        } else if (state === 'settle' && dist < 0.089) {
          this.vel = 0;
          this.start('sleep', this.manual ? 35 : 11 + this.seed() * 8);
        } else if (state === 'fetch' && dist < 0.18 && elapsed > this.duration + 0.28) {
          if (this.cat) this.order('greet', s, owner, false);
          else this.start('bring', 16);
          this.vel = 0;
        } else if (state === 'bring' && dist < 0.19) {
          this.releasePoint = add(this.pos, rot(this.rig.muzzle, this.yaw));
          this.to = flat(mix(this.releasePoint, owner.feet, 0.24));
          this.start('drop', 4.4);
          this.vel = 0;
        } else if (dist < 0.17 && (state === 'run' || state === 'walk')) {
          this.start('idle', state === 'run' ? 0.63 : 2.2);
        }
      } else {
        if (state !== 'idle' || ownerDistance < 3.7)
          this.yaw += clamp(angleDiff(this.yaw, face(sub(owner.feet, this.pos))), -dt * 4, dt * 4);
        this.vel = 0;
      }
    } else this.vel = 0;
    const speed = xzDistance(previous, this.pos) / Math.max(dt, 0.0001);
    let clip = 'Idle',
      rate = 1;
    const unit = this.rig.length;
    if (this.state === 'sit') clip = 'Sit';
    else if (this.state === 'bark') clip = this.cat ? 'Meow' : 'Bark';
    else if (speed > 0.15) {
      const ratio = speed / unit;
      clip = ratio > 3.6 ? 'Run' : ratio > 1.48 ? 'Trot' : 'Walk';
      rate = clamp(ratio / (clip === 'Run' ? 4.45 : clip === 'Trot' ? 2.33 : 1.06), 0.52, 2.26);
    }
    const wag =
      state === 'circle' ||
      state === 'greet' ||
      state === 'fetch' ||
      state === 'bring' ||
      state === 'drop'
        ? 1
        : state === 'follow'
          ? 0.46
          : 0.08;
    const look =
      this.state === 'idle'
        ? 0.25 * Math.sin(this.age * 1.55)
        : this.state === 'greet'
          ? clamp(angleDiff(this.yaw, face(sub(owner.feet, this.pos))), -0.24, 0.24)
          : 0;
    this.animate(clip, rate, dt, wag, look);
  }
  private animate(clip: string, rate: number, dt: number, wag: number, look = 0) {
    this.animTime += dt;
    this.pose.clock = this.age;
    this.pose.time = this.pose.clip === clip ? this.pose.time + dt * rate : 0;
    this.pose.clip = clip;
    this.pose.rest = smooth(this.lift);
    this.pose.drink = smooth(this.soaking);
    const since = this.age - this.pattedAt;
    // Lean into a scratch. Keep paws in place and never pull a drinking
    // muzzle off the water or wake the animal to play a reaction.
    const pat =
      smooth(since / 0.25) *
      smooth((1.52 - since) / 0.86) *
      (1 - this.pose.rest) *
      (1 - this.pose.drink);
    this.pose.affection = pat;
    this.pose.wag += clamp(Math.max(wag, pat) - this.pose.wag, -dt * 5, dt * 5);
    this.pose.look = look;
    if (this.animTime >= 1 / 36) {
      this.rig.update(this.pose, this.animTime);
      this.animTime = 0;
    }
  }
  preview(dt: number, yaw: number, cover: boolean, reduced: boolean) {
    this.age += dt;
    if (cover) {
      // A short approach, pause to sniff, turn and trot back to the lane.
      const t = reduced ? 1.6 : (this.age + 1.4) % 12;
      const walk = t < 2 || t > 7;
      const u = t < 2 ? t / 2 : t < 7 ? 1 : 1 - smooth((t - 7) / 5);
      this.pos = [2.27 + 0.24 * Math.sin(t * 1.12), 0, -2.85 + u * 3.12];
      this.yaw =
        t < 6.3
          ? 0.07 * Math.sin(2 * t)
          : pi * smooth((t - 6.3) / 0.96) - pi * smooth((t - 11) / 1);
      this.animate(walk ? 'Trot' : 'Idle', walk ? 1.28 : 1, dt, 0.76);
    } else {
      this.yaw = yaw;
      this.animate('Idle', 1, dt, 0.37, 0.15 * Math.sin(this.age * 2.16));
    }
  }
  draw(): Model[] {
    const models = [
      instance(this.rig.geometry, this.pos, this.yaw),
      instance(this.rig.shadow, this.pos, this.yaw),
    ];
    const elapsed = this.age - this.ageAt;
    if (['fetch', 'bring', 'drop'].includes(this.state)) {
      const radius = this.cat ? 0.026 : this.id === 4 ? 0.038 : 0.049;
      const at = add(
        this.pos,
        rot(add(this.rig.muzzle, [0, -radius * 0.72, radius * 0.67]), this.yaw),
      );
      const ball = add(this.to, [0, radius, 0]);
      let target: V;
      if (this.state === 'fetch') {
        const t = clamp(elapsed / this.duration);
        target = mix(this.thrownFrom, ball, t);
        target[1] += 4 * t * (1 - t) * 0.95;
        const bounce = clamp((elapsed - this.duration) / 0.33);
        target[1] += 4 * bounce * (1 - bounce) * 0.21;
      } else if (this.state === 'bring') {
        target = mix(ball, at, smooth(elapsed / 0.27));
      } else {
        const t = clamp(elapsed / 0.31);
        target = mix(this.releasePoint, ball, t * t);
        const bounce = clamp((elapsed - 0.31) / 0.24);
        target[1] += 4 * bounce * (1 - bounce) * 0.084;
      }
      models.push(instance(this.ball, target, 8 * this.age, gray(radius / 0.061)));
    }
    if (this.pose.drink > 0.78) {
      const wave = (this.age * 2.55) % 1;
      if (this.tongue)
        models.push(instance(this.tongue, add(this.pos, rot(this.rig.muzzle, this.yaw)), this.yaw));
      models.push(
        instance(this.splash, add(bowl, [0, waterLevel + 0.001, 0]), 0, gray(0.19 + 0.92 * wave)),
      );
    }
    return models;
  }
}

export class Kennel {
  cat?: Companion;
  dog?: Companion;
  private showcase?: Companion;
  private cache = new Map<number, Rig>();
  constructor(private data: PetData) {}
  get pets() {
    return [this.dog, this.cat].filter((q): q is Companion => !!q);
  }
  byId(id: number) {
    return this.pets.find((q) => q.id === id);
  }
  private adopt(id: number, pos: V, preview = false) {
    if (!this.data[id]) return;
    // Shop and title previews must not change a resting pet's pose in the garden.
    if (preview) return new Companion(new Rig(id, this.data[id]!), pos);
    let rig = this.cache.get(id);
    if (!rig) {
      rig = new Rig(id, this.data[id]!);
      this.cache.set(id, rig);
    }
    return new Companion(rig, pos);
  }
  sync(s: Save, owner: CameraRig) {
    for (const type of ['cat', 'dog'] as const) {
      const id = s[type];
      if (id === this[type]?.id || (!this[type] && id < 0)) continue;
      const pos = freePoint(ahead(owner, 3.36, type === 'cat' ? -0.72 : 0.85), s, 0.35);
      this[type] = this.adopt(id, pos);
      this[type]?.order('greet', s, owner, false);
      if (this[type]) this[type]!.yaw = face(sub(owner.feet, pos));
    }
    for (const id of this.cache.keys()) if (id !== s.cat && id !== s.dog) this.cache.delete(id);
  }
  step(s: Save, owner: CameraRig, dt: number, sound: (name: string) => void) {
    this.sync(s, owner);
    this.dog?.step(s, owner, dt, this.cat, sound);
    this.cat?.step(s, owner, dt, this.dog, sound);
    return this.pets.flatMap((p) => p.draw());
  }
  preview(id: number, dt: number, yaw: number, home: boolean, reduced: boolean) {
    if (this.showcase?.id !== id) this.showcase = this.adopt(id, [2.4, 0, 0.7], true);
    if (this.showcase) {
      this.showcase.preview(dt, yaw, home, reduced);
      return this.showcase;
    }
  }
  clear() {
    this.cat = undefined;
    this.dog = undefined;
    this.showcase = undefined;
    this.cache.clear();
  }
}
