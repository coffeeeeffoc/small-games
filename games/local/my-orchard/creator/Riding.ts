import {
  add,
  angleDiff,
  clamp,
  len,
  Model,
  mul,
  pi,
  rad,
  rot,
  smooth,
  V,
  View,
  zero,
} from './Geometry';
import { animalScale, HerdRig } from './HerdRig';
import { pondCount, residents } from './Husbandry';
import { grazingRadii } from './Paths';
import { Rider } from './Rider';
import type { HandTemplate } from './Hands';

// Width at knee, seat above spine, bridle width, walk, trot.
const mounts = [
  [0.248, 0.183, 0.074, 1.12, 2.12],
  [0.355, 0.258, 0.164, 1.42, 2.85],
  [0.337, 0.278, 0.157, 1.81, 4.31],
];
export const mountIndex = (animal: number) => animal - pondCount - 2;

export class Riding {
  readonly index: number;
  readonly name: string;
  readonly radius: number;
  private progress = 0;
  private phase = 0;
  private motion = 0;
  private feet: V = zero;
  private seat: V = zero;
  private rider?: Rider;
  private angle: number;
  private lift = 0;
  private roll = 0;
  private lean = 0;
  fast = false;
  third = false;
  constructor(
    readonly animal: number,
    yaw: number,
    readonly rig?: HerdRig,
    private outfit = 0,
    private hands?: HandTemplate,
  ) {
    this.index = mountIndex(animal);
    this.name = residents[animal].name;
    this.radius = grazingRadii[this.index];
    this.angle = pi - yaw;
  }
  get povPitch() {
    return [-0.43, -0.249, -0.172][this.index];
  }
  switchView() {
    this.third = !this.third;
    this.rider = undefined;
  }
  pace(fast: boolean) {
    return mounts[this.index][this.fast || fast ? 4 : 3] * smooth(this.progress);
  }
  get stride() {
    return this.rig?.stride ?? Math.floor(this.phase / pi);
  }
  get facing() {
    return this.angle;
  }
  step(feet: V, yaw: number, delta: V, dt: number, reduced: boolean) {
    const distance = len(delta),
      moving = distance > 0.0001;
    this.progress = reduced ? 1 : Math.min(1, this.progress + dt / 0.74);
    const climb = smooth(this.progress),
      kind = this.index + 2;
    this.feet = feet;
    const trot = this.fast || distance > dt * mounts[this.index][3] * 1.1;
    this.motion += ((moving ? 1 : 0) - this.motion) * clamp(dt * 9);
    this.phase += distance * (trot ? 3.09 : 4.24);
    // Orbiting a stationary animal in chase view does not rotate its hooves.
    const goal = moving ? Math.atan2(delta[0], delta[2]) : this.third ? this.angle : pi - yaw;
    const change = clamp(angleDiff(this.angle, goal), -dt * 4.3, dt * 4.3);
    this.angle += change;
    const travel = distance + Math.abs(change) * this.radius * 0.42;
    this.rig?.animate(
      travel > 0.0001 ? (trot ? 'trot' : 'walk') : 'rest',
      dt,
      travel,
      clamp(angleDiff(this.angle, pi - yaw), -0.36, 0.36),
    );
    const [width, height] = mounts[this.index];
    const scale = animalScale[kind];
    this.seat = this.rig
      ? mul(this.rig.socket('Spine', [0, height, -this.rig.body.meta.bind[2][2] - 0.023]), scale)
      : [0, [0.936, 1.405, 1.68][this.index], 0];
    this.roll = reduced ? 0 : Math.sin(this.phase) * this.motion * 0.044;
    this.lift = reduced ? 0 : this.motion * (1 - Math.cos(this.phase * 2)) * (trot ? 0.034 : 0.011);
    this.lean = 0.076 + 0.16 * this.motion * (trot ? 1 : 0.36);
    const eye = add(
      feet,
      rot(
        add(this.seat, [
          this.roll * 0.51,
          0.744 + this.lift * 0.41,
          [-0.062, 0.043, 0.102][this.index] + this.lean * 0.46,
        ]),
        this.angle,
      ),
    );
    // During mounting, come up from the near stirrup and settle into the seat.
    const swing = rot([-(width + 0.31) * (1 - climb), 0, 0], this.angle);
    eye[0] += swing[0];
    eye[2] += swing[2];
    eye[1] = 1.55 + (eye[1] - 1.55) * climb + 0.21 * Math.sin(pi * climb);
    // As the animal turns beneath the rider, turn the head around the
    // neck. The eye stays clear of the rider's own shoulder and sleeve.
    const look = smooth(Math.abs(angleDiff(this.angle, pi - yaw)) / 1.43);
    return add(eye, rad(-yaw, -0.293 * look * climb));
  }
  chase(view: View, zoom: number) {
    if (!this.third) return;
    const tilt = clamp(view.pitch, -1.05, 0.043),
      distance =
        ((this.index === 0 ? 3.08 : 3.98) * clamp(view.height / view.width / 1.94, 1, 1.52)) /
        clamp(zoom, 0.65, 1.48);
    const target = add(this.feet, [0, this.seat[1] + 0.28, 0]);
    view.eye = add(target, rad(-view.yaw, distance * Math.cos(tilt), -distance * Math.sin(tilt)));
    view.pitch = tilt;
  }
  draw(): Model[] {
    const [width, , cheek] = mounts[this.index],
      scale = animalScale[this.index + 2];
    if (!this.rig) return [];
    this.rider ??= new Rider(this.outfit, width, this.third, this.hands);
    const reach = this.rig.body.meta.nose;
    const head = this.rig.body.meta.bind[this.rig.body.head];
    const bridle = mul(
      this.rig.socket('Head', [0, (reach[1] - head[1]) * 0.64, (reach[2] - head[2]) * 0.79]),
      scale,
    );
    return [
      ...this.rig.draw(this.feet, this.angle),
      ...this.rider.draw(
        this.feet,
        this.angle,
        this.seat,
        bridle,
        cheek,
        this.lean,
        this.roll,
        this.lift,
      ),
    ];
  }
}
