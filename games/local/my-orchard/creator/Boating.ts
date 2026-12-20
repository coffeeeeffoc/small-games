import { add, angleDiff, clamp, dot, len, mix, pi, rad, smooth, sub, V, View } from './Geometry';
import { bankRadius, dockAngle, pond } from './Paths';

export const moored = dockAngle;
export function nearestLanding(p: V) {
  const offset = sub(p, pond),
    a = Math.atan2(offset[0], offset[2]);
  return len(offset) < 1.55 || Math.abs(angleDiff(a, moored)) < 0.17 ? moored : a;
}
export function mooring(a: number) {
  return {
    deck: add(pond, rad(a, bankRadius - 1.52)),
    shore: add(pond, rad(a, bankRadius + 0.61)),
  };
}
export function seated(pos: V, yaw: number, bob: number) {
  return add(pos, rad(yaw, 0.334, 1.17 + bob));
}
export type BoatPose = {
  pos: V;
  yaw: number;
  seated: number;
  power: number;
  phase: number;
  turn: number;
  bob: number;
};
function blend(view: View, from: View, a: number) {
  view.eye = mix(from.eye, view.eye, a);
  view.yaw = from.yaw + angleDiff(from.yaw, view.yaw) * a;
  view.pitch = from.pitch + (view.pitch - from.pitch) * a;
  view.fov = from.fov + (view.fov - from.fov) * a;
}

// For a distant landing, row the boat back to the jetty first. On foot
// follow the bank to the steps, never interpolate across open water.
export class Crossing {
  elapsed = 0;
  private lead: number;
  private step: number;
  private arc: number;
  readonly pose: BoatPose;
  constructor(
    private aboard: boolean,
    private from: View,
    private initial: BoatPose,
    private heading: number,
  ) {
    const { deck, shore } = mooring(heading);
    this.pose = { ...initial };
    const offset = sub(from.eye, pond),
      to = sub(shore, pond);
    this.arc = angleDiff(Math.atan2(offset[0], offset[2]), Math.atan2(to[0], to[2]));
    const distance = aboard
      ? Math.max(
          Math.abs(this.arc) * len(to),
          Math.hypot(shore[0] - from.eye[0], shore[2] - from.eye[2]),
        )
      : len(sub(initial.pos, deck));
    this.lead = distance > 0.32 ? Math.min(5.8, 0.37 + distance / (aboard ? 3.15 : 2.18)) : 0;
    if (aboard && len(sub(initial.pos, deck)) > 0.5)
      this.lead = Math.max(this.lead, Math.min(8.5, 0.46 + len(sub(initial.pos, deck)) * 0.251));
    if (!aboard && distance <= 0.32 && Math.abs(angleDiff(initial.yaw, heading)) > 0.18)
      this.lead = 0.74;
    this.step = aboard ? 1.24 : 1.12;
  }
  update(v: View, dt: number, bob: number) {
    const { deck, shore } = mooring(this.heading);
    const t = (this.elapsed += dt);
    const travel = this.lead ? smooth(t / this.lead) : 1,
      leg = clamp((t - this.lead) / this.step);
    const pose = this.pose;
    pose.bob = bob;
    pose.pos = mix(this.initial.pos, deck, travel);
    pose.yaw = this.initial.yaw + angleDiff(this.initial.yaw, this.heading) * travel;
    pose.seated = this.aboard ? smooth((leg - 0.52) / 0.48) : 1 - smooth(leg / 0.38);
    const moving = Math.sin(pi * travel);
    pose.power = this.aboard
      ? 0
      : this.initial.power * (1 - travel) + moving * (1 - this.initial.power);
    // The skiff normally backs in stern first. Reverse the drive while
    // backing, including when we turn along the approach.
    const heading = dot(sub(deck, this.initial.pos), rad(pose.yaw));
    pose.phase -= 4.21 * dt * clamp(heading * 2, -1, 1);
    pose.turn = 0;
    const dock: View = {
      ...v,
      eye: this.aboard ? add(shore, [0, 1.55, 0]) : seated(pose.pos, pose.yaw, bob),
      pitch: -0.594,
      yaw: -this.heading,
    };
    if (t < this.lead) {
      Object.assign(v, dock);
      blend(v, this.from, travel);
      if (this.aboard) {
        const p = sub(this.from.eye, pond),
          end = sub(shore, pond);
        // Use the circular path only while walking on the waterside.
        const a = Math.atan2(p[0], p[2]) + this.arc * travel;
        const r = (1 - travel) * Math.hypot(p[0], p[2]) + travel * Math.hypot(end[0], end[2]);
        const eye = add(pond, rad(a, r, v.eye[1]));
        v.eye[0] = eye[0];
        v.eye[2] = eye[2];
        v.eye[1] += 0.023 * Math.sin(11 * t) * moving;
      } else {
        const offset = sub(
          this.from.eye,
          seated(this.initial.pos, this.initial.yaw, this.initial.bob),
        );
        v.eye = add(dock.eye, mix(offset, [0, 0, 0], travel));
      }
    } else {
      const a = smooth(leg);
      blend(v, this.lead ? dock : this.from, a);
      // Step up onto the plank, glance at the gunwale, and settle.
      const lift = Math.sin(pi * leg);
      v.eye[1] += lift * (0.245 + 0.045 * Math.sin(leg * 3 * pi));
      v.eye = add(v.eye, rad(this.heading + pi / 2, 0.081 * lift));
      v.pitch -= 0.172 * lift;
    }
    return leg >= 1;
  }
}
