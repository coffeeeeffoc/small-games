import {
  V,
  Geometry,
  Model,
  add,
  mul,
  along,
  clamp,
  cross,
  instance,
  mix,
  rot,
  smooth,
  sub,
  unit,
  dot,
  len,
  pi,
  Shape,
} from './Geometry';
import { torso } from './Rider';
import { lakeLevel } from './Water';
import { Hand, HandTemplate } from './Hands';
import { gripLength, lock, paddle } from './Skiff';
import type { BoatPose } from './Boating';

// Reuse the original mesh and move its rigid parts by orthogonal bases.
// Both renderers update just positions/normals; no per-frame mesh cache.
export class Posed {
  private p: Float32Array;
  private n: Float32Array;
  constructor(readonly mesh: Geometry) {
    this.p = mesh.positions.slice();
    this.n = mesh.normals.slice();
  }
  place(origin: V, x: V, y: V, z: V, first = 0, end = this.p.length / 3, scale = 1) {
    const p = this.p,
      n = this.n,
      t = this.mesh.positions,
      w = this.mesh.normals;
    for (let k = first * 3; k < end * 3; k += 3) {
      for (let j = 0; j < 3; j++) {
        t[k + j] = origin[j] + scale * (x[j] * p[k] + y[j] * p[k + 1] + z[j] * p[k + 2]);
        w[k + j] = x[j] * n[k] + y[j] * n[k + 1] + z[j] * n[k + 2];
      }
    }
    this.mesh.revision++;
  }
}
export function stroke(side: number, pose: BoatPose, cast: number) {
  const power = pose.power * (1 - cast),
    angle = pose.phase;
  const swing = -0.295 + power * (0.295 - Math.cos(angle) * (0.52 + side * pose.turn * 0.12));
  // Immerse the broad face for the drive. Lift the blade clear before
  // feathering it nearly flat to the surface for the recovery.
  const catchPhase = smooth((Math.sin(angle) + 0.44) / 0.85);
  const lift = -0.263 + power * (0.189 - 0.322 * catchPhase);
  const feather = (1 - power * catchPhase) * 1.34;
  const c = Math.cos(swing),
    s = Math.sin(swing),
    v = Math.sin(lift),
    h = Math.cos(lift);
  const shaft: V = [side * c * h, v, s * h],
    top: V = [-side * c * v, h, -s * v],
    back: V = [-side * s, 0, c];
  const pivot = lock(side);
  return {
    pivot,
    shaft,
    top,
    back,
    handle: along(pivot, shaft, -gripLength),
    tip: along(pivot, shaft, 1.34),
    bladeY: along(mul(top, Math.cos(feather)), back, Math.sin(feather)),
    bladeZ: along(mul(back, Math.cos(feather)), top, -Math.sin(feather)),
  };
}

// The forearm keeps its length. As the rower reaches, the shoulder follows
// the oar and the elbow opens in a plane tilted slightly away from the ribs.
export function rowArm(side: number, wrist: V, shoulder: V) {
  const towards = sub(shoulder, wrist);
  const d = len(towards),
    axis = unit(towards);
  const pole: V = [side * 0.68, -0.83, 0.31];
  const bend = unit(along(pole, axis, -dot(pole, axis)));
  const reach = Math.min(0.585, d);
  const alongArm = (reach * reach + 0.287 ** 2 - 0.322 ** 2) / (2 * Math.max(0.02, reach));
  const across = Math.sqrt(Math.max(0, 0.287 ** 2 - alongArm ** 2));
  const elbow = along(along(wrist, axis, alongArm), bend, across);
  return { elbow, shoulder };
}

// A single right hand leaves the handle, scoops by the hip, turns palm up,
// flicks the fingers and settles back on the grip. All coordinates are in
// the skiff frame, including the grain launch, even if the view changes.
export function toss(pose: BoatPose, time: number, to: V) {
  const aim = rot(sub(to, pose.pos), -pose.yaw);
  const yaw = clamp(Math.atan2(aim[0], -aim[2]), -0.91, 1.42);
  const lift = smooth((time - 0.16) / 0.224);
  const reach = smooth((time - 0.344) / 0.295);
  const fall = smooth((time - 0.625) / 0.436);
  const weight = smooth(time / 0.21) * (1 - smooth((time - 0.88) / 0.375));
  const extend = reach * (1 - fall);
  const pitch = 0.26 * lift - 0.55 * reach + 0.17 * Math.sin(pi * reach);
  const right = rot([1, 0, 0], -yaw * extend);
  const back = rot([0, -Math.sin(pitch), Math.cos(pitch)], -yaw * extend);
  const high = cross(back, right);
  const wrist: V = [
    0.357 - 0.229 * lift - 0.046 * extend + 0.382 * Math.sin(yaw) * extend + 0.09 * fall,
    0.54 + 0.183 * lift + 0.174 * extend + 0.115 * Math.sin(pi * reach) - 0.093 * fall,
    0.096 - 0.223 * lift - 0.312 * Math.cos(yaw) * extend + 0.053 * fall,
  ];
  const open = smooth((time - 0.417) / 0.201) * (1 - fall);
  return { wrist, right, high, back, weight, open, extend, yaw };
}
type Toss = ReturnType<typeof toss>;

function posture(pose: BoatPose, cast?: Toss) {
  const weight = cast?.weight ?? 0;
  const drive = pose.power * (1 - weight);
  const reach = Math.cos(pose.phase) * drive;
  const lean = 0.142 + drive * 0.116 - 0.26 * reach + 0.174 * (cast?.extend ?? 0);
  const twist =
    pose.turn * reach * 0.071 +
    weight * (0.18 - 0.41 * (cast?.extend ?? 0) + 0.29 * (cast?.yaw ?? 0));
  const seat: V = [0, 0.35, 0.362];
  const x = rot([-1, 0, 0], -twist);
  const y = rot([0, Math.cos(lean), -Math.sin(lean)], -twist);
  const z = cross(x, y);
  const neck = along(along(seat, y, 0.586), z, 0.05);
  const shoulder = (side: number) =>
    along(along(along(seat, y, 0.495), z, 0.034), x, -side * 0.183);
  return { seat, x, y, z, neck, shoulder, lean, twist };
}

export class Rowing {
  private gear;
  private player?: { outfit: number; body: Posed; head: number };
  constructor(data?: HandTemplate) {
    this.gear = [-1, 1].map((side) => ({
      side,
      shaft: new Posed(paddle()),
      hand: data && new Hand(data, true),
    }));
  }
  private splashes: { at: V; age: number; yaw: number }[] = [];
  private contact: (V | undefined)[] = [];
  draw(
    models: Model[],
    pose: BoatPose,
    cast: Toss | undefined,
    rings: Geometry,
    dt: number,
    body: V,
    outfit?: number,
  ) {
    const { pos, yaw, bob, seated } = pose;
    const origin = add(pos, [0, bob, 0]);
    const player = posture(pose, cast);
    if (seated === 1 && outfit !== undefined) {
      if (this.player?.outfit !== outfit) {
        const shape = new Shape('solid');
        const head = torso(shape, outfit);
        this.player = { outfit, head, body: new Posed(shape.finish()) };
      }
      const { body: mesh, head } = this.player;
      const { seat, x, y, z, neck, lean, twist } = player;
      mesh.place(seat, x, y, z, 0, head);
      const look = twist + (cast ? cast.weight * (0.19 + 0.39 * cast.yaw) : 0);
      const nod = 0.084 + 0.23 * lean + (cast ? (cast.weight - cast.extend) * 0.25 : 0);
      const right = rot([-1, 0, 0], -look);
      const high = rot([0, Math.cos(nod), -Math.sin(nod)], -look);
      const face = cross(right, high);
      mesh.place(along(along(neck, high, -0.586), face, -0.05), right, high, face, head);
      models.push(instance(mesh.mesh, origin, yaw));
    }
    for (const [index, { side, shaft, hand }] of this.gear.entries()) {
      const o = stroke(side, pose, cast?.weight ?? 0);
      shaft.place(o.pivot, o.shaft, o.bladeY, o.bladeZ);
      models.push(instance(shaft.mesh, origin, yaw));
      if (seated > 0.005 && hand) {
        const goal = mix([side * 0.256, 0.419, 0.048], o.handle, seated);
        // The lower fingers curl over the wood. Let the wrist turn with
        // the feather and return to a neutral angle as it takes the load.
        const roll =
          0.55 +
          pose.power * (0.233 * Math.cos(pose.phase) - 0.078 * Math.sin(pose.phase)) +
          (1 - seated) * 0.54;
        let top = along(mul(o.top, Math.cos(roll)), o.back, Math.sin(roll));
        let back = along(mul(o.back, Math.cos(roll)), o.top, -Math.sin(roll));
        let wrist = add(goal, add(mul(back, 0.086), mul(top, 0.039)));
        let across = o.shaft,
          open = -0.31 - 0.69 * smooth((seated - 0.76) / 0.24);
        if (side > 0 && cast) {
          const w = cast.weight,
            roll = -pi * w;
          wrist = mix(wrist, cast.wrist, w);
          back = unit(mix(back, cast.back, w));
          const horizontal = unit(cross(mix(top, cast.high, w), back));
          across = along(mul(horizontal, Math.cos(roll)), cross(back, horizontal), Math.sin(roll));
          top = cross(back, across);
          open += (cast.open - open) * w;
        }
        const { elbow, shoulder } = rowArm(side, wrist, player.shoulder(side));
        models.push(
          instance(hand.pose(wrist, elbow, across, top, back, open, 1, shoulder), body, yaw),
        );
      }
      // Use the submerged edge, not the shaft centre. Interpolating the
      // crossing keeps a splash on the water even at low frame rates.
      const edge = along(along(o.pivot, o.shaft, 1.413), o.bladeY, -0.076);
      const tip = along(o.pivot, o.shaft, 1.464);
      const p = add(origin, rot(edge[1] < tip[1] ? edge : tip, yaw));
      const prev = this.contact[index];
      this.contact[index] = p;
      if (
        prev &&
        p[1] < lakeLevel !== prev[1] < lakeLevel &&
        pose.power > 0.1 &&
        len(sub(p, prev)) < 0.83 &&
        this.splashes.length < 8
      ) {
        const at = mix(prev, p, (lakeLevel - prev[1]) / (p[1] - prev[1]));
        at[1] += 0.006;
        const a = rot(o.shaft, yaw);
        this.splashes.push({ at, age: 0, yaw: Math.atan2(-a[2], a[0]) });
      }
    }
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const splash = this.splashes[i],
        a = (splash.age += dt);
      if (a > 1.02) {
        this.splashes.splice(i, 1);
        continue;
      }
      models.push(instance(rings, splash.at, splash.yaw, [0.056 + 0.673 * a, 1, 0.11 + 0.759 * a]));
    }
  }
}
