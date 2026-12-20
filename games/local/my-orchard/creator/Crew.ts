import {
  V,
  Geometry,
  Model,
  add,
  mul,
  along,
  instance,
  mix,
  rot,
  smooth,
  sub,
  unit,
  dot,
  len,
} from './Geometry';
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
export function rowArm(side: number, wrist: V) {
  const shoulder: V = [side * 0.213, 0.856, 0.352 + wrist[2] * 0.34];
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

export class Rowing {
  private gear;
  constructor(data?: HandTemplate) {
    this.gear = [-1, 1].map((side) => ({
      side,
      shaft: new Posed(paddle()),
      hand: data && new Hand(data),
    }));
  }
  private splashes: { at: V; age: number; yaw: number }[] = [];
  private contact: (V | undefined)[] = [];
  draw(models: Model[], pose: BoatPose, cast: number, rings: Geometry, dt: number, body: V) {
    const { pos, yaw, bob, seated } = pose;
    const origin = add(pos, [0, bob, 0]);
    for (const [index, { side, shaft, hand }] of this.gear.entries()) {
      const o = stroke(side, pose, cast);
      shaft.place(o.pivot, o.shaft, o.bladeY, o.bladeZ);
      models.push(instance(shaft.mesh, origin, yaw));
      const weight = seated * (side > 0 ? 1 - cast : 1);
      if (weight > 0.005 && hand) {
        const goal = mix([side * 0.256, 0.419, 0.048], o.handle, weight);
        // The lower fingers curl over the wood. Let the wrist turn with
        // the feather and return to a neutral angle as it takes the load.
        const roll =
          0.55 +
          pose.power * (0.233 * Math.cos(pose.phase) - 0.078 * Math.sin(pose.phase)) +
          (1 - weight) * 0.54;
        const top = along(mul(o.top, Math.cos(roll)), o.back, Math.sin(roll));
        const back = along(mul(o.back, Math.cos(roll)), o.top, -Math.sin(roll));
        const wrist = add(goal, add(mul(back, 0.086), mul(top, 0.039)));
        const { elbow, shoulder } = rowArm(side, wrist);
        models.push(
          instance(
            hand.pose(
              wrist,
              elbow,
              o.shaft,
              top,
              back,
              -0.31 - 0.69 * smooth((weight - 0.76) / 0.24),
              1,
              shoulder,
            ),
            body,
            yaw,
          ),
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
