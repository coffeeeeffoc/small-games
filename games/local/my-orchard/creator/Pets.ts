import { avoidBuildings, physicalPieces, rise, walkOut } from './Walkways';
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
  zero,
} from './Geometry';
import { CameraRig, Watch, freePoint } from './Camera';
import { bowl, waterLevel } from './Meadow';
import { Save, catIds, breeds } from './Orchard';
import { Passing, spawnPoint, separate } from './PetSpace';
import { ball, glove } from './Fetch';
import { DogTurn, lane } from './Canter';

export type Activity =
  | 'walk'
  | 'run'
  | 'follow'
  | 'circle'
  | 'fetch'
  | 'pickup'
  | 'bring'
  | 'offer'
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
  pickup: '低头咬住球',
  bring: '把球叼回来',
  offer: '把球递给你',
  drop: '松口交给你',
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
const face = (delta: V) => Math.atan2(delta[0], delta[2]);
const xzDistance = (a: V, b: V) => Math.hypot(a[0] - b[0], a[2] - b[2]);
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
  private handSide = 1;
  private retrieving = 0;
  private orbitAngle = 0;
  private vel = 0;
  private seed: () => number;
  private manual = false;
  private pose: Pose = still();
  private animTime = 0.1;
  slot = 0;
  waiting = false;
  private distant = false;
  private deferSkin = false;
  private splash: Geometry;
  private tongue?: Geometry;
  private thrownFrom: V = zero;
  private to: V = zero;
  private duration = 0;
  private soaking = 0;
  private lift = 0;
  private passing = new Passing();
  private turn = new DogTurn();
  private bend = 0;
  private lastYaw = 0;
  private swung = 0;
  private gaitSpeed = 0;
  private gazeUntil = 0;
  private gaze = 0;
  private attention = false;
  private pant = 0;
  private previous: V = zero;
  private travel = 0;
  private arrived = false;
  get clearance() {
    return this.rig.length * 0.565 + 0.034;
  }
  get priority() {
    return ['fetch', 'bring', 'thirsty'].includes(this.state) && !this.waiting;
  }
  private direction = 1;
  private targetYaw = 0;
  private approach?: V;
  constructor(
    public rig: Rig,
    position: V,
  ) {
    this.pos = position;
    this.seed = random(491743 + rig.petId * 941);
    this.cooldown = 6 + this.seed() * 8;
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
    return this.rig.petId;
  }
  get cat() {
    return this.rig.id < 4;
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
      retrieving: smooth(this.retrieving),
      mouth: this.mouth,
      face: add(this.pos, rot(this.rig.face, this.yaw)),
    };
  }
  get center(): V {
    return add(this.pos, [0, this.rig.height * (0.52 - 0.26 * this.pose.rest), 0]);
  }
  private start(state: Activity, seconds: number) {
    this.approach = undefined;
    this.state = state;
    this.ageAt = this.age;
    this.remaining = seconds;
    this.arrived = false;
    this.direction = this.seed() < 0.5 ? -1 : 1;
  }
  bedtime(s: Save, place: V) {
    this.manual = true;
    const safe = walkOut(physicalPieces(s.lot), s.plots.length);
    this.goal = freePoint(safe(freePoint(place, s, this.clearance)), s, 0.31);
    this.start('settle', 5.6 + this.passing.tripLength(this, s) / (this.cat ? 0.58 : 0.87));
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
      this.to = freePoint(
        ahead(owner, 4.2 + rng() * 1.76, (rng() - 0.5) * 3.7),
        s,
        0.35 + this.rig.pickupReach,
      );
      this.to = freePoint(
        walkOut(physicalPieces(s.lot), s.plots.length)(this.to),
        s,
        0.35 + this.rig.pickupReach,
      );
      this.duration = 0.89;
      this.targetYaw = face(sub(this.to, this.pos));
      this.goal = add(this.to, rad(this.targetYaw, -this.rig.pickupReach));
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
  receive() {
    if (this.state === 'offer') this.start('drop', 1.86);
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
  private steer(dt: number, s: Save, speed: number, others: Companion[]) {
    const target = this.passing.target(this, s);
    const diff = sub(target, this.pos),
      distance = xzDistance(this.goal, this.pos);
    const besideBowl = this.state === 'thirsty' || xzDistance(this.pos, bowl) < 0.42;
    const yaw = this.passing.heading(this, others, s, face(diff), len(diff), speed, besideBowl);
    const step = angleDiff(this.yaw, yaw);
    const dog = !this.cat;
    const turning = dog ? smooth((Math.abs(step) - 0.21) / 1.58) : 0;
    // Keep the last few paw lengths at a walk. An orbit has a moving
    // waypoint, so its distance isn't the length of the remaining trip.
    const retrieving = dog && (this.state === 'thirsty' || this.state === 'fetch');
    const walk = Math.max(
      this.rig.speed.Walk * 1.25,
      retrieving ? Math.min(this.rig.speed.Trot, 0.34) : 0,
    );
    const approach =
      this.state === 'circle' ? speed : walk + (speed - walk) * smooth((distance - 0.4) / 1.6);
    const cruise = Math.min(speed, approach, this.rig.speed.Run * 2.28, distance * 4.4);
    // A U-turn is a few short steps, not a spin followed by a sprint.
    const desired = dog
      ? Math.min(cruise, 3.98 - 3.31 * turning, 0.24 + distance * 1.85)
      : cruise * clamp(1.28 - Math.abs(step) * 0.47, 0.06, 1);
    this.vel += clamp(desired - this.vel, -dt * 8, dt * 5.9);
    const sweep =
      distance < 0.016
        ? 0
        : dog
          ? this.turn.advance(this.yaw, yaw, dt, this.vel, this.rig.length)
          : clamp(step, -dt * 6.8, dt * 6.8);
    this.yaw += sweep;
    const heading = this.yaw - (dog ? 0.5 * sweep : 0);
    let stride = Math.min(distance, this.vel * dt);
    for (const q of others) {
      if (q === this || !['drink', 'sit', 'pickup', 'sleep', 'offer', 'drop'].includes(q.state))
        continue;
      const limit = this.clearance + q.clearance;
      if (xzDistance(q.pos, this.pos) > limit + stride) continue;
      const local = rot(sub(q.pos, this.pos), -heading);
      if (local[2] > 0 && Math.abs(local[0]) < limit)
        stride = Math.min(
          stride,
          Math.max(0, local[2] - Math.sqrt(limit * limit - local[0] * local[0])),
        );
    }
    const motion = rad(heading, stride);
    const point = freePoint(add(this.pos, motion), s, 0.26, besideBowl);
    const delta = sub(point, this.pos),
      moved = len(delta);
    this.pos = moved > dt * 5.45 ? along(this.pos, delta, (dt * 5.45) / moved) : point;
    return distance;
  }
  private faceOwner(owner: CameraRig, s: Save, dt: number) {
    const target = face(sub(owner.feet, this.pos));
    const error = angleDiff(this.yaw, target);
    if (this.cat) {
      this.yaw += clamp(error, -dt * 4, dt * 4);
      return;
    }
    // Small glances only need the neck. A bigger change of direction is
    // taken around a tight arc, leaving room for the hind legs to follow.
    if (Math.abs(error) < 0.043 || (Math.abs(error) < 0.43 && Math.abs(this.turn.rate) < 0.28)) {
      this.turn.clear();
      return;
    }
    const sweep = this.turn.advance(
      this.yaw,
      target - Math.sign(error) * 0.042,
      dt,
      0.54,
      this.rig.length,
    );
    const length = Math.abs(sweep) * this.rig.length * 0.307;
    const next = freePoint(
      add(this.pos, rad(this.yaw + sweep * 0.5, length)),
      s,
      0.26,
      xzDistance(this.pos, bowl) < 0.42,
    );
    const moved = xzDistance(this.pos, next);
    if (moved <= length + 0.001) this.pos = next;
    this.yaw += sweep;
  }
  // A bowl and a loose ball are both round. Approach from the bearing we
  // actually arrived on instead of parking at one prescribed point and
  // swivelling to reach down. Step clear first if standing over the prop.
  private meet(s: Save, ball: boolean) {
    const target = ball ? this.to : bowl;
    const reach = ball ? this.rig.pickupReach : this.rig.reach;
    const distance = xzDistance(this.pos, target);
    const bearing = face(sub(target, this.pos));
    const wrongWay = distance < reach + 0.075 && Math.abs(angleDiff(this.yaw, bearing)) > 0.66;
    if ((distance < reach - 0.035 || wrongWay) && !this.approach) {
      this.approach = freePoint(add(target, rad(this.yaw + 0.62, reach + 0.47)), s, 0.29, !ball);
    }
    if (this.approach) {
      if (xzDistance(this.approach, this.pos) > 0.14 && distance < reach + 0.3) {
        this.goal = this.approach;
        return false;
      }
      this.approach = undefined;
    }
    const goal = add(target, rad(bearing, -reach));
    if (xzDistance(goal, freePoint(goal, s, 0.259, !ball)) < 0.002) {
      this.targetYaw = bearing;
      this.goal = goal;
    } else {
      this.targetYaw = ball ? this.targetYaw : 0;
      this.goal = add(target, rad(this.targetYaw, -reach));
    }
    return true;
  }
  step(
    s: Save,
    owner: CameraRig,
    dt: number,
    others: Companion[] | undefined,
    sound: (clip: string) => void,
  ) {
    this.move(s, owner, dt, others ?? [], sound);
    this.finishStep(owner, dt);
  }
  move(
    s: Save,
    owner: CameraRig,
    dt: number,
    others: Companion[],
    sound: (clip: string) => void,
    background = false,
  ) {
    this.age += dt;
    if (!this.waiting) this.remaining -= dt;
    this.distant =
      background &&
      owner.watching !== this.id &&
      (owner.mode !== 'walk' || xzDistance(this.pos, owner.feet) > 5);
    this.cooldown -= dt;
    this.previous = this.pos;
    this.lastYaw = this.yaw;
    this.turn.aim = 0;
    const ownerDistance = xzDistance(this.pos, owner.feet);
    const commandedBowl = this.state === 'thirsty' || this.state === 'drink';
    if (
      ownerDistance > 8.2 &&
      !commandedBowl &&
      !['follow', 'fetch', 'pickup', 'bring', 'offer', 'drop'].includes(this.state) &&
      !(this.manual && ['sleep', 'settle'].includes(this.state))
    )
      this.order('follow', s, owner, false);
    else if (this.state === 'pickup' && this.remaining <= 0) this.start('bring', 24);
    else if (this.state === 'offer' && this.remaining <= 0) this.receive();
    else if (this.remaining <= 0)
      this.roam(
        s,
        owner,
        !others.some((q) => q !== this && ['thirsty', 'drink'].includes(q.state)),
      );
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
          add(owner.feet, rad(this.orbitAngle, (this.cat ? 1.03 : 1.77) + this.slot * 0.28)),
          s,
          0.39,
        );
        pace = 2.81;
      } else if (state === 'bring') {
        this.goal = freePoint(ahead(owner, this.cat ? 0.82 : 1.08, 0.13), s, 0.39);
        pace = elapsed > 0.52 ? 3.45 : 0;
      } else if (state === 'greet' || state === 'follow') {
        this.goal = freePoint(
          ahead(
            owner,
            (state === 'greet' ? 3.23 : 3.62) + Math.floor(this.slot / 2) * 1.16,
            (this.cat ? -1 : 1) * (0.47 + (this.slot % 2) * 1.04),
          ),
          s,
          0.38,
        );
        const distance = xzDistance(this.pos, this.goal);
        if (distance < (this.cat ? 0.17 : 0.25)) this.arrived = true;
        else if (distance > (this.cat ? 0.38 : 0.95)) this.arrived = false;
        pace = this.arrived ? 0 : Math.min(4.65, 1.35 * distance + 0.75);
      } else if (state === 'settle')
        pace =
          (this.cat ? 0.63 : 0.94) + 0.72 * smooth((xzDistance(this.pos, this.goal) - 1.4) / 2);
      else if (state === 'walk') pace = this.rig.speed.Walk * 1.41;
      else if (state === 'run' || state === 'fetch') pace = this.cat ? 2.65 : 3.94;
      else if (state === 'thirsty' && !this.waiting)
        pace = xzDistance(this.pos, this.goal) > 4 ? 4.1 : 1.56;
      if (pace) {
        // Resolve the final centimetres independently of steering. The
        // bearing of a zero-length vector cannot be used for alignment.
        const docking =
          !this.cat &&
          (state === 'thirsty' || state === 'fetch') &&
          this.meet(s, state === 'fetch');
        const gap = xzDistance(this.goal, this.pos);
        if (docking && gap < (state === 'fetch' ? 0.043 : 0.066)) {
          this.vel = 0;
          this.yaw += this.turn.advance(this.yaw, this.targetYaw, dt, 0.37, this.rig.length);
          const remain = Math.abs(angleDiff(this.yaw, this.targetYaw));
          this.pos = along(this.pos, sub(this.goal, this.pos), Math.min(1, dt * 7));
          if (
            remain < 0.027 &&
            gap < 0.003 &&
            (state !== 'fetch' || elapsed > this.duration + 0.33)
          ) {
            this.turn.clear();
            this.pos = this.goal;
            this.yaw = this.targetYaw;
            if (state === 'fetch') this.start('pickup', 0.75);
            else {
              this.start('drink', 5.4);
              sound('lap');
            }
          }
          this.travel = xzDistance(this.previous, this.pos);
          return;
        }
        const dist = this.steer(dt, s, pace, others);
        if (this.cat && state === 'thirsty' && dist < 0.066) {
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
        } else if (this.cat && state === 'fetch' && dist < 0.024) {
          // Stop short by the reach of the lowered head. Keep the ball still
          // through the bounce and the closing of the jaws.
          this.pos = this.goal;
          this.vel = 0;
          this.yaw += clamp(angleDiff(this.yaw, this.targetYaw), -dt * 5, dt * 5);
          if (
            elapsed > this.duration + 0.33 &&
            Math.abs(angleDiff(this.yaw, this.targetYaw)) < 0.03
          ) {
            this.yaw = this.targetYaw;
            this.start('pickup', 0.75);
          }
        } else if (state === 'bring' && dist < 0.13) {
          this.start('offer', 2.25);
          this.vel = 0;
        } else if (dist < 0.17 && (state === 'run' || state === 'walk')) {
          this.start('idle', state === 'run' ? 0.63 : 2.2);
        }
      } else {
        if (
          state !== 'pickup' &&
          state !== 'bring' &&
          (state !== 'idle' || ownerDistance < 3.7) &&
          (this.cat || (!this.waiting && state !== 'offer' && state !== 'drop'))
        )
          this.faceOwner(owner, s, dt);
        else this.turn.clear();
        this.vel = 0;
      }
    } else {
      this.vel = 0;
      this.turn.clear();
    }
    this.travel = xzDistance(this.previous, this.pos);
  }
  finishStep(owner: CameraRig, dt: number, intermediate = false) {
    this.deferSkin = intermediate;
    this.swung = angleDiff(this.lastYaw, this.yaw);
    const state = this.state;
    const wag =
      state === 'circle' ||
      state === 'greet' ||
      state === 'fetch' ||
      state === 'bring' ||
      state === 'offer' ||
      state === 'drop'
        ? 1
        : state === 'follow'
          ? 0.46
          : 0.08;
    // Separate the idle attention rhythm from roaming RNG. A pet holds a
    // glance, follows its owner for a moment, then notices something else.
    if (this.age >= this.gazeUntil) {
      const rng = random(this.id * 21417 + Math.floor(this.age * 1063) + 88171);
      this.gazeUntil = this.age + 0.79 + 2.6 * rng();
      this.gaze = (rng() - 0.5) * 0.42;
      this.attention = rng() < (this.cat ? 0.37 : 0.67);
    }
    const calm = state === 'idle' || state === 'sit' || state === 'bark';
    const follow =
      state === 'greet' || (calm && this.attention && xzDistance(owner.feet, this.pos) < 4.8);
    const glance =
      follow || (!this.cat && state === 'follow' && this.arrived)
        ? clamp(angleDiff(this.yaw, face(sub(owner.feet, this.pos))), -0.31, 0.31)
        : calm
          ? this.gaze
          : 0;
    const look = this.cat ? glance : this.turn.aim || glance;
    const time = this.age - this.ageAt,
      opening = this.rig.opening;
    const picking = this.state === 'pickup',
      carrying = this.state === 'bring',
      offering = this.state === 'offer',
      giving = this.state === 'drop';
    this.pose.dip = picking ? smooth(time / 0.54) : carrying ? 1 - smooth(time / 0.48) : 0;
    this.pose.offer = offering
      ? smooth(time / 0.48)
      : giving
        ? 1 - smooth((time - 0.64) / 0.64)
        : 0;
    this.pose.jaw = picking
      ? smooth(time / 0.39) * (opening + 0.27 * (1 - smooth((time - 0.54) / 0.2)))
      : carrying || offering
        ? opening
        : giving
          ? (opening + 0.25 * smooth((time - 0.42) / 0.21)) * (1 - smooth((time - 0.72) / 0.32))
          : undefined;
    if (this.state === 'sit') this.animate('Sit', 1, dt, wag, look);
    else if (this.state === 'bark') this.animate(this.cat ? 'Meow' : 'Bark', 1, dt, wag, look);
    else {
      // Separation can cancel a step or push an idle neighbour sideways.
      // Only count the part of our own movement that survived contact.
      const dx = this.pos[0] - this.previous[0],
        dz = this.pos[2] - this.previous[2];
      const heading = this.yaw - this.swung * 0.5;
      const forward = dx * Math.sin(heading) + dz * Math.cos(heading);
      this.gait(clamp(forward, 0, this.travel), dt, wag, look);
    }
    this.retrieving = clamp(
      this.retrieving +
        dt * (this.state === 'fetch' || picking || carrying || offering || giving ? 2.6 : -2.2),
    );
    if (offering) this.handSide = Math.sin(this.yaw + owner.view.yaw) < 0 ? -1 : 1;
    if (giving && time < 0.62) this.releasePoint = this.mouth;
  }
  private gait(distance: number, dt: number, wag: number, look = 0) {
    if (!dt && this.age > 0) return;
    const turnDistance = this.cat ? 0 : Math.abs(this.swung) * this.rig.length * 0.235;
    const measured = dt ? Math.hypot(distance, turnDistance) / dt : 0;
    // Smooth clip selection, never the distance advanced within that clip.
    this.gaitSpeed = measured - Math.max(0, measured - this.gaitSpeed) * Math.exp(-dt * 14);
    const speed = this.gaitSpeed;
    const pace = this.rig.speed;
    // Separate entry and exit thresholds keep small corrections from restarting the gait.
    const last = this.pose.clip;
    if (speed < (last === 'Idle' ? 0.12 : 0.065)) return this.animate('Idle', 1, dt, wag, look);
    const clip =
      speed > pace.Trot * (last === 'Run' ? 1.45 : 1.72)
        ? 'Run'
        : speed > pace.Walk * (last === 'Trot' ? 1.5 : 1.75)
          ? 'Trot'
          : 'Walk';
    this.animate(clip, Math.min(measured / pace[clip], 2.5), dt, wag, look);
  }
  private animate(clip: string, rate: number, dt: number, wag: number, look = 0) {
    this.animTime += dt;
    this.pose.clock = this.age;
    const walking = clip === 'Walk' || clip === 'Trot' || clip === 'Run';
    if (this.pose.clip !== clip) {
      const phase = (this.pose.time / this.rig.duration(this.pose.clip)) % 1;
      this.pose.time =
        walking && this.pose.clip in this.rig.speed ? phase * this.rig.duration(clip) : 0;
    }
    this.pose.time += dt * rate;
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
    this.pose.look += (look - this.pose.look) * (1 - Math.exp(-dt * (this.cat ? 8 : 6)));
    if (!this.cat) {
      const turn =
        walking && dt
          ? clamp(
              (this.swung * this.rig.length * 0.265) / (Math.max(0.63, this.gaitSpeed) * dt),
              -0.56,
              0.56,
            )
          : 0;
      this.bend += (turn - this.bend) * (1 - Math.exp(-dt * 9.2));
      this.pose.curve = this.bend;
      this.pose.root = { pos: this.pos, yaw: this.yaw };
      const hot = walking ? clamp((this.gaitSpeed - 0.7) * 0.57) : clip === 'Bark' ? 1 : 0.18 * wag;
      this.pant += (hot - this.pant) * (1 - Math.exp(-dt * (hot > this.pant ? 2.4 : 0.59)));
      this.pose.pant = this.pant;
    }
    if (this.deferSkin) return;
    if (
      ((this.pose.jaw != null || (walking && !this.distant)) && dt > 0) ||
      this.animTime >= (this.distant ? 1 / 16 : 1 / 36)
    ) {
      this.rig.update(this.pose, this.animTime);
      this.animTime = 0;
    }
  }
  preview(dt: number, yaw: number, cover: boolean, reduced: boolean) {
    this.age += dt;
    if (cover) {
      // A short approach, pause to sniff, turn and trot back to the lane.
      const point = lane(reduced ? 1 : this.age);
      const previous = lane(reduced ? 1 : this.age - dt);
      this.pos = point.pos;
      this.yaw = point.yaw;
      this.swung = angleDiff(previous.yaw, point.yaw);
      this.gait(xzDistance(previous.pos, point.pos), dt, 0.76, point.look);
    } else {
      this.yaw = yaw;
      const t = this.age + this.id * 1.7;
      this.animate(
        'Idle',
        1,
        dt,
        0.23,
        0.17 * Math.tanh(2.9 * Math.sin(t * 1.07)) + 0.023 * Math.cos(t * 1.74),
      );
    }
  }
  get mouth() {
    return add(this.pos, rot(this.rig.grip, this.yaw));
  }
  draw(owner?: CameraRig): Model[] {
    const models = [
      instance(this.rig.geometry, this.pos, this.yaw),
      instance(this.rig.shadow, this.pos, this.yaw),
    ];
    const watching = !owner || (owner.mode === 'pet' && owner.watching === this.id);
    if (
      watching ||
      (owner.mode === 'walk' && !this.distant && xzDistance(owner.feet, this.pos) < 3.8)
    ) {
      models.push(instance(this.rig.fur(watching), this.pos, this.yaw));
    } else this.rig.releaseDetail();
    const elapsed = this.age - this.ageAt;
    if (['fetch', 'pickup', 'bring', 'offer', 'drop'].includes(this.state)) {
      const radius = this.rig.radius;
      const ground = add(this.to, [0, radius, 0]);
      let target = this.mouth,
        spin = this.yaw;
      if (this.state === 'fetch') {
        const t = clamp(elapsed / this.duration);
        target = mix(this.thrownFrom, ground, t);
        target[1] += 4 * t * (1 - t) * 0.95;
        const bounce = clamp((elapsed - this.duration) / 0.33);
        target[1] += 4 * bounce * (1 - bounce) * 0.21;
        spin = 9 * Math.min(this.duration + 0.33, elapsed);
      } else if (this.state === 'pickup') {
        target = ground;
        spin = 9 * (this.duration + 0.33);
        spin += smooth((elapsed - 0.54) / 0.21) * angleDiff(spin, this.yaw);
      } else if (this.state === 'drop') {
        const reach = 1 - smooth(elapsed / 0.48),
          pull = smooth((elapsed - 0.62) / 0.88);
        const angle =
          owner?.watching === this.id ? -owner.view.yaw + this.handSide * 1.32 : this.yaw + 1.34;
        if (elapsed >= 0.62)
          target = add(
            this.releasePoint,
            rad(angle, pull * 1.42, 0.14 * Math.sin(pi * pull) - 0.21 * pull),
          );
        if (owner?.watching === this.id && elapsed < 1.5) {
          const palm = add(target, rad(angle, reach * 1.42, -radius - 0.14 * reach));
          models.push(instance(glove, palm, angle, gray(this.cat ? 0.84 : 1)));
        }
      }
      if (this.state !== 'drop' || elapsed < 1.5)
        models.push(instance(ball, target, spin, gray(radius / 0.061)));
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
  private team = new Map<number, Companion>();
  private showcase?: Companion;
  private drinking = -1;
  constructor(private data: PetData) {}
  get pets() {
    // Creator lowers spread to concat, which would keep the iterator itself.
    return Array.from(this.team.values());
  }
  get dog() {
    return this.pets.find((p) => !p.cat);
  }
  get cat() {
    return this.pets.find((p) => p.cat);
  }
  byId(id: number) {
    return this.team.get(id);
  }
  private adopt(id: number, pos: V) {
    const base = id < 8 ? id : [0, 2, 7][id - 8];
    const data = this.data[base];
    if (data) return new Companion(new Rig(base, data, id), pos);
  }
  sync(s: Save, owner: CameraRig) {
    for (const id of this.team.keys()) if (!(s.pets & (1 << id))) this.team.delete(id);
    const slots = [0, 0];
    for (let id = 0; id < breeds.length; id++) {
      if (!(s.pets & (1 << id))) continue;
      const cat = catIds.includes(id),
        slot = slots[cat ? 0 : 1]++;
      let pet = this.team.get(id);
      if (!pet) {
        const pos = freePoint(
          ahead(
            owner,
            3.36 + Math.floor(slot / 2) * 1.16,
            (cat ? -1 : 1) * (0.67 + (slot % 2) * 1.04),
          ),
          s,
          0.35,
        );
        pet = this.adopt(id, pos);
        if (!pet) continue;
        pet.pos = spawnPoint(pet, this.pets, s);
        pet.order('greet', s, owner, false);
        pet.remaining += slot * 1.37;
        pet.yaw = face(sub(owner.feet, pet.pos));
        this.team.set(id, pet);
      }
      pet.slot = slot;
    }
  }
  step(s: Save, owner: CameraRig, dt: number, sound: (name: string) => void) {
    this.sync(s, owner);
    const pets = this.pets;
    const slices = Math.max(1, Math.ceil(dt / 0.04));
    const slice = dt / slices;
    for (let k = 0; k < slices; k++) {
      const wants = pets.filter((p) => p.state === 'drink' || p.state === 'thirsty');
      const first =
        wants.find((p) => p.id === this.drinking) ??
        wants.find((p) => p.id === owner.watching) ??
        wants[0];
      this.drinking = first?.id ?? -1;
      for (const p of pets) p.waiting = p.state === 'thirsty' && p !== first;
      for (const p of pets) p.move(s, owner, slice, pets, sound, pets.length > 2);
      separate(pets, s, slice);
      // A large dog's muzzle reaches beyond its paws. Resolve a capsule
      // along its body even when it turns in place or a wall has just been
      // built. A circular nose-length radius would seal narrow doorways.
      const pieces = physicalPieces(s.lot);
      if (pieces.length)
        for (const pet of pets) {
          const length = pet.rig.length;
          for (const offset of [0, -0.155, -0.29, 0.18, 0.34, 0.41]) {
            const point = add(pet.pos, rad(pet.yaw, offset * length));
            const q = avoidBuildings(point, pieces, length * 0.216 + 0.032);
            pet.pos = add(pet.pos, sub(q, point));
          }
        }
      for (const p of pets) p.finishStep(owner, slice, k + 1 < slices);
    }
    return pets.flatMap((p) => {
      const drawn = p.draw(owner);
      const height = rise(physicalPieces(s.lot), p.pos);
      if (height) for (const model of drawn) model.pos = add(model.pos, [0, height, 0]);
      return drawn;
    });
  }
  preview(id: number, dt: number, yaw: number, home: boolean, reduced: boolean) {
    if (this.showcase?.id !== id) this.showcase = this.adopt(id, [2.4, 0, 0.7]);
    if (this.showcase) {
      this.showcase.preview(dt, yaw, home, reduced);
      return this.showcase;
    }
  }
  clear() {
    this.team.clear();
    this.drinking = -1;
    this.showcase = undefined;
  }
}
