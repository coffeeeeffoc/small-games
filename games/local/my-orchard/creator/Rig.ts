import { Geometry, Shape, V, add, smooth, clamp, len, mix, sub, zero } from './Geometry';

import { waterLevel } from './Meadow';
function pigment(a: number, b: number, t: number) {
  const k = smooth(t);
  const channel = (s: number) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return (channel(16) << 16) | (channel(8) << 8) | channel(0);
}
// +Y up, +Z forward. A clip stores root translation followed by local joint
// rotations. Poses are evaluated in bind space, never as screen-space sprites.
type Meta = {
  bind: V[];
  parents: number[];
  names: string[];
  clips: [string, number, number][];
  count: number;
  indices: number;
  nose: V;
  eye: V;
};
type Clip = { duration: number; frames: number; values: Float32Array };
type Quat = [number, number, number, number];
type Bone = { q: Quat; p: V };
const identity = (): Quat => [0, 0, 0, 1];
function spin(a: Quat, b: Quat): Quat {
  const [x, y, z, w] = a,
    [u, v, s, t] = b;
  return [
    w * u + x * t + y * s - z * v,
    w * v - x * s + y * t + z * u,
    w * s + x * v - y * u + z * t,
    w * t - x * u - y * v - z * s,
  ];
}
const bend = (x: number): Quat => [Math.sin(x * 0.5), 0, 0, Math.cos(x * 0.5)];
const turn = (y: number): Quat => [0, Math.sin(y * 0.5), 0, Math.cos(y * 0.5)];
const roll = (z: number): Quat => [0, 0, Math.sin(z * 0.5), Math.cos(z * 0.5)];
function rotate(q: Quat, p: V): V {
  const [x, y, z, w] = q,
    [a, b, c] = p;
  const u = 2 * (y * c - z * b),
    v = 2 * (z * a - x * c),
    s = 2 * (x * b - y * a);
  return [a + w * u + y * s - z * v, b + w * v + z * u - x * s, c + w * s + x * v - y * u];
}
function blend(a: Quat, b: Quat, t: number): Quat {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -t : t;
  const x = a[0] * (1 - t) + b[0] * s,
    y = a[1] * (1 - t) + b[1] * s,
    z = a[2] * (1 - t) + b[2] * s,
    w = a[3] * (1 - t) + b[3] * s;
  const f = 1 / (Math.hypot(x, y, z, w) || 1);
  return [x * f, y * f, z * f, w * f];
}
function skinMatrix(out: Float32Array, k: number, pose: Bone, bind: V) {
  const [x, y, z, w] = pose.q;
  const [px, py, pz] = sub(pose.p, rotate(pose.q, bind));
  out[k] = 1 - 2 * (y * y + z * z);
  out[k + 1] = 2 * (x * y - z * w);
  out[k + 2] = 2 * (x * z + y * w);
  out[k + 3] = px;
  out[k + 4] = 2 * (x * y + z * w);
  out[k + 5] = 1 - 2 * (x * x + z * z);
  out[k + 6] = 2 * (y * z - x * w);
  out[k + 7] = py;
  out[k + 8] = 2 * (x * z - y * w);
  out[k + 9] = 2 * (y * z + x * w);
  out[k + 10] = 1 - 2 * (x * x + y * y);
  out[k + 11] = pz;
}
export type Pose = {
  clip: string;
  time: number;
  clock: number;
  rest: number;
  drink: number;
  wag: number;
  look: number;
  affection?: number;
  dip?: number;
  jaw?: number;
  offer?: number;
};
export const still = (): Pose => ({
  clip: 'Idle',
  time: 0,
  clock: 0,
  rest: 0,
  drink: 0,
  wag: 0,
  look: 0,
});
export class Rig {
  readonly meta: Meta;
  readonly geometry: Geometry;
  readonly shadow: Geometry;
  private paws: number[];
  readonly reach: number;
  readonly speed: { Walk: number; Trot: number; Run: number };
  readonly height: number;
  readonly length: number;
  readonly shoulder: number;
  private clips = new Map<string, Clip>();
  private vertices: Float32Array;
  private normals: Float32Array;
  private weights: Float32Array;
  private joints: Uint16Array;
  private locals: V[];
  private palette: Float32Array;
  private previous: Bone[] = [];
  private eyelids: [number, number][] = [];
  private lid = 0;
  private byName: Record<string, number> = {};
  private sleeping: Bone[];
  private was = '';
  private transition = 0;
  private blendTime = 0.145;
  private old: Bone[] = [];
  // Local sphere centre between the upper lip and the lower incisors
  // for each of the eight baked head meshes (bind pose in millimetres).
  private readonly bite: V;
  readonly radius: number;
  readonly opening: number;
  readonly pickupReach: number;
  grip: V = zero;
  muzzle: V = zero;
  face: V = zero;
  constructor(
    public id: number,
    raw: ArrayBuffer,
    public petId = id,
  ) {
    const v = new DataView(raw);
    const header = v.getUint32(0, true);
    let h = '';
    for (let i = 0; i < header; i++) h += String.fromCharCode(v.getUint8(4 + i));
    const m = (this.meta = JSON.parse(h) as Meta);
    const { bind, names, count, parents } = m;
    names.forEach((name, i) => (this.byName[name] = i));
    this.locals = bind.map((b, i) => (parents[i] === -1 ? b : sub(b, bind[parents[i]])));
    this.shoulder = bind[1][1];
    this.length = m.nose[2] - bind[8][2];
    const shade = new Shape('shadow'),
      r = this.length;
    this.paws = names.flatMap((n, i) => (n.includes('_Paw_') ? [i] : []));
    for (const i of this.paws) shade.disk(bind[i], 0.09 * r, 0.11 * r, 0);
    shade.disk([0, 0.004, 0], 0.31 * r, 0.82 * r, 0.55);
    shade.disk([0.12 * r, 0.004, -0.06 * r], 0.46 * r, 0.86 * r, 0.36);
    this.shadow = shade.finish();
    this.shadow.revision = 1;
    const positions = (this.vertices = new Float32Array(count * 3));
    const normals = (this.normals = new Float32Array(count * 3));
    const colors = new Float32Array(count * 4),
      uvs = new Float32Array(count * 2),
      indices16 = new Uint16Array(m.indices);
    const weights = (this.weights = new Float32Array(count * 4)),
      joints = (this.joints = new Uint16Array(count * 4));
    this.palette = new Float32Array(bind.length * 12);
    let feather = 0;
    let off = header + 4,
      top = 0;
    for (let i = 0; i < count; i++, off += 25) {
      for (let j = 0; j < 3; j++) {
        positions[i * 3 + j] = v.getInt16(off + j * 2, true) / 25000;
        normals[i * 3 + j] = v.getInt8(off + 6 + j) / 127;
        colors[i * 4 + j] = v.getUint8(off + 9 + j) / 255;
      }
      top = Math.max(top, positions[i * 3 + 1]);
      const surface = v.getUint8(off + 24);
      colors[i * 4 + 3] = surface;
      uvs[i * 2] = v.getInt16(off + 12, true) / 32000;
      uvs[i * 2 + 1] = v.getInt16(off + 14, true) / 32000;
      // The packer emits each longer guide as two root points and a tip.
      // Narrow the ribbon and taper long flyaways before skinning.
      if (
        id >= 4 &&
        surface === 32 &&
        uvs[i * 2] === ((id % 4) + 0.5) * 0.25 &&
        uvs[i * 2 + 1] === 0.375
      ) {
        if (++feather % 3 === 0) {
          const tip = i * 3;
          for (let k = tip; k < tip + 3; k++) {
            const center = (positions[k - 6] + positions[k - 3]) * 0.5;
            positions[k - 6] = center + (positions[k - 6] - center) * 0.62;
            positions[k - 3] = center + (positions[k - 3] - center) * 0.62;
            positions[k] = center + (positions[k] - center) * 0.86;
          }
        }
      } else feather = 0;
      if (surface >= 32) {
        // One dynamic mesh for all body parts. The face UVs stay on the head
        // while the coat uses a second, continuous coordinate field in bind space.
        const x = positions[i * 3],
          y = positions[i * 3 + 1],
          z = positions[i * 3 + 2];
        const h = this.shoulder;
        colors[i * 4] = ((x * 1.28 + z - y * 0.14) * 2.09) / h;
        colors[i * 4 + 1] = ((-y + z * 0.21) * 2.27) / h;
        colors[i * 4 + 2] =
          v.getUint8(off + 9) * 65536 + v.getUint8(off + 10) * 256 + v.getUint8(off + 11);
        // Bind-space markings stay attached to the articulated mesh.
        if (petId >= 8) {
          const u = x / h,
            t = z / h,
            a = y / h,
            light = a < 0.24 || (a < 0.68 && Math.abs(u) < 0.27 && t > 0.1);
          const tabby = Math.cos(23 * t + 8 * a + Math.sin(u * 11) * 1.4);
          const spots =
            Math.sin(u * 7 + t * 6) +
            0.66 * Math.cos(9 * a - t * 7) +
            0.51 * Math.cos(t * 7 + a * 5);
          const pale = 0xefe4d0;
          const coat =
            petId === 8
              ? light
                ? pale
                : tabby > 0.53
                  ? 0x3d3531
                  : tabby < -0.45
                    ? 0xa98967
                    : 0x725e50
              : petId === 9
                ? light || Math.abs(spots) < 0.75
                  ? pale
                  : spots > 0
                    ? 0xc67739
                    : 0x322b26
                : pigment(
                    pigment(0xffebc6, 0xd9984b, (a + 0.05 * spots - 0.08) / 0.55),
                    0xa46838,
                    (a + 0.05 * spots - 1.03) / 0.27,
                  );
          colors[i * 4 + 2] = coat;
        }
        const w = (((surface - 32) * 0.45) / 223) * (petId >= 8 ? 0.46 : 1);
        colors[i * 4 + 3] = 3 + w;
        if (w > 0 && z > m.eye[2] - h * 0.12) this.eyelids.push([i * 4 + 3, 3 + w]);
      } else if (surface === 4) this.eyelids.push([i * 4 + 3, 4]);
      let sum = 0;
      for (let j = 0; j < 4; j++) {
        joints[i * 4 + j] = v.getUint8(off + 16 + j) * 12;
        sum += weights[i * 4 + j] = v.getUint8(off + 20 + j);
      }
      for (let j = 0; j < 4; j++) weights[i * 4 + j] /= sum || 1;
    }
    this.height = top;
    for (let i = 0; i < m.indices; i++, off += 2) indices16[i] = v.getUint16(off, true);
    this.geometry = {
      texture: 'fur',
      positions: positions.slice(),
      normals: normals.slice(),
      colors,
      uvs,
      indices16,
      revision: 1,
    };
    for (const [name, duration, frames] of m.clips) {
      const values = new Float32Array(frames * bind.length * 4);
      for (let j = 0; j < values.length; j++, off += 2) values[j] = v.getInt16(off, true) / 32767;
      this.clips.set(name, { duration, frames, values });
    }
    if (off !== v.byteLength) throw Error('Incomplete pet asset');
    // Linear speed of the left forepaw during stance, in metres per second.
    // Contact windows are shared across breeds, leg lengths and clips vary.
    const pace = (clip: string, a: number, b: number) => {
      const seconds = this.duration(clip);
      const paw = (t: number) =>
        this.sample({ ...still(), clip, time: seconds * t })[this.byName.Front_Paw_L].p[2];
      return (paw(a) - paw(b)) / ((b - a) * seconds);
    };
    this.speed = {
      Walk: pace('Walk', 0.33, 0.67),
      Trot: pace('Trot', 0.55, 0.8),
      Run: pace('Run', 0.55, 0.7),
    };
    const [y, z] = [
      [201, 265],
      [192, 258],
      [215, 289],
      [208, 276],
      [279, 298],
      [548, 456],
      [474, 446],
      [544, 427],
    ][id];
    this.bite = [0, y / 1000, z / 1000];
    this.radius = id < 4 ? 0.026 : id === 4 ? 0.038 : 0.049;
    this.opening = id < 4 ? 0.4 : id === 4 ? 0.54 : 0.45;
    this.pickupReach = this.nose(this.lap(0, true), this.bite)[2];
    this.sleeping = this.relax();
    this.reach = this.nose(this.lap(0))[2];
  }
  private nose(bones: Bone[], point = this.meta.nose) {
    const head = bones[6];
    return add(head.p, rotate(head.q, sub(point, this.meta.bind[6])));
  }
  duration(name: string) {
    return this.clips.get(name)?.duration || 1;
  }
  private sample(state: Pose) {
    const { bind, names, parents } = this.meta;
    const { duration, frames, values } = this.clips.get(state.clip) ?? this.clips.get('Idle')!;
    const pos = ((state.time / duration) % 1) * (frames - 1),
      a = Math.floor(pos),
      alpha = pos - a;
    const poses: Bone[] = [],
      stride = bind.length * 4;
    const k = a * stride;
    const read = (p: number): Quat => [values[p], values[p + 1], values[p + 2], values[p + 3]];
    for (let i = 0; i < bind.length; i++) {
      const j = k + i * 4;
      if (i === 0) {
        const p = mix(
          [values[j], values[j + 1], values[j + 2]],
          [values[j + stride], values[j + stride + 1], values[j + stride + 2]],
          alpha,
        );
        poses.push({ q: identity(), p });
        continue;
      }
      const parent = poses[parents[i]];
      let q = blend(read(j), read(j + stride), alpha);
      const name = names[i],
        pat = state.affection || 0;
      if (name === 'Tail1') {
        const lift = this.id === 4 ? 0.29 : this.id === 7 ? 0.04 : this.id < 4 ? 0.5 : 0.68;
        q = spin(
          turn(Math.sin(state.clock * 12) * state.wag * 0.54),
          spin(bend(state.wag * lift), q),
        );
      } else if (name === 'Head') {
        q = spin(
          spin(roll(-0.245 * pat), turn(state.look + 0.13 * pat)),
          spin(bend(-0.11 * state.wag - 0.125 * pat), q),
        );
      } else if (name === 'Neck2' && pat) {
        q = spin(bend(-0.18 * pat), q);
      } else if (name.startsWith('Ear')) {
        const flick = Math.pow(Math.max(0, Math.cos(state.clock * 1.77 + i * 0.32)), 50);
        q = spin(bend(-0.19 * flick + 0.22 * pat), q);
      }
      poses.push({ q: spin(parent.q, q), p: add(parent.p, rotate(parent.q, this.locals[i])) });
    }
    if (state.clip === 'Sit') this.seat(poses, state.clock);
    return poses;
  }
  // Contact correction for the source sit clips. Keep the hocks planted as
  // the haunches settle, and rotate the torso about the hips to place both
  // front paws at their individual bind clearances (notably the corgi).
  private seat(bones: Bone[], clock: number) {
    const { bind, names } = this.meta;
    const hips = bones[1].p,
      front = this.byName.Front_Paw_L;
    const drop = [0.027, 0.024, 0.027, 0.016, 0, 0, 0, 0.027][this.id];
    const dy = bind[front][1] - bones[front].p[1];
    const shoulder = bones[this.byName.Front_Upper_L].p;
    const pitch = bend(-(dy + drop) / (shoulder[2] - hips[2]));
    const aim = sub(rotate(pitch, sub(shoulder, hips)), sub(shoulder, hips));
    for (let i = 0; i < bones.length; i++) {
      const b = bones[i],
        name = names[i];
      if (i >= 2 && i <= 7) {
        b.p = add(hips, rotate(pitch, sub(b.p, hips)));
        b.p[1] -= drop;
        if (i < 5) b.q = spin(pitch, b.q);
      } else if (name.startsWith('Front_')) {
        b.p = add(b.p, [0, dy, aim[2]]);
      } else if (name.startsWith('Ear') || name.startsWith('Eye')) {
        b.p = add(bones[6].p, rotate(bones[6].q, this.locals[i]));
      } else if (name.startsWith('Hind_')) {
        if (name.startsWith('Hind_Upper')) b.p[1] -= drop;
        if (name.startsWith('Hind_Lower')) b.p[1] -= drop * 0.29;
      } else b.p[1] -= drop;
    }
    if (this.id < 4)
      this.curlTail(
        bones,
        [0.085, 0.066, 0.07, 0.07, 0.075, 0.075],
        [-0.79, -1.59, -2.18, -2.84, -3.32, -3.6 + 0.29 * Math.sin(clock * 2.4)],
      );
  }
  private relaxedBones(
    xAngles: Record<string, number>,
    offset: V,
    yAngles: Record<string, number> = {},
  ) {
    const { bind, parents, names } = this.meta;
    const bones: Bone[] = [];
    for (let i = 0; i < bind.length; i++) {
      const parent = bones[parents[i]],
        label = names[i];
      const p = i ? add(parent.p, rotate(parent.q, this.locals[i])) : add(bind[0], offset);
      let q = label in xAngles ? bend(xAngles[label]) : parent?.q || identity();
      if (label in yAngles) q = spin(turn(yAngles[label]), q);
      bones.push({ p, q });
    }
    return bones;
  }
  private relax() {
    const cat = this.id < 4,
      short = this.id === 4;
    const angles: Record<string, number> = {
      Root: 0,
      Hips: 0,
      Neck1: cat ? 0.93 : 1.52,
      Neck2: cat ? 1.02 : 1.71,
      Head: 0.25,
      Jaw: 0.21,
    };
    for (const side of ['L', 'R']) {
      const arm = side === 'L' ? -0.09 : 0;
      Object.assign(angles, {
        ['Front_Upper_' + side]: 0.45 + arm,
        ['Front_Lower_' + side]: -1.45,
        ['Front_Pastern_' + side]: -1.27,
        ['Front_Paw_' + side]: 0.03,
        ['Hind_Upper_' + side]: -0.49,
        ['Hind_Lower_' + side]: 0.63,
        ['Hind_Pastern_' + side]: -1.23,
        ['Hind_Paw_' + side]: 0.02,
      });
    }
    const pose = this.relaxedBones(
      angles,
      [0, -this.shoulder * (short ? 0.438 : cat ? 0.592 : 0.614), 0],
      {
        Head: 0.27,
      },
    );
    this.curlTail(
      pose,
      [0.27, 0.16, 0.12, 0.115, 0.108, 0.094],
      [0.56, 1.32, 2.25, 2.98, 3.25, 3.65],
    );
    pose[6].q = spin(pose[6].q, roll(-0.23));
    pose[7].q = spin(pose[6].q, bend(-0.16));
    pose[7].p = add(pose[6].p, rotate(pose[6].q, this.locals[7]));
    return pose;
  }
  private curlTail(pose: Bone[], heights: number[], curve: number[]) {
    // When the hips drop, the tail curves beside the folded hind legs.
    // Solve from the actual bind direction (a husky curls upwards, a cat
    // starts with a hanging tail), preserving the length of each segment.
    const tail = this.meta.names
      .map((name, i) => (name.startsWith('Tail') ? i : -1))
      .filter((i) => i >= 0);
    for (const [k, index] of tail.entries()) {
      const b = pose[index],
        next = tail[k + 1];
      const v = this.locals[next ?? index];
      const y = this.shoulder * heights[k] - b.p[1];
      const a = -Math.acos(clamp(y / len(v), -0.96, 0.96)) - Math.atan2(v[2], v[1]);
      const turnAt = curve[k];
      b.q = spin(turn(turnAt), bend(a));
      if (next) pose[next].p = add(b.p, rotate(b.q, v));
    }
  }
  // Fit the neck chain to a shared 8 cm water level. Larger dogs must bend
  // their elbows as well. Solve shoulder–elbow–wrist with the paws planted.
  private lap(clock: number, pickup = false) {
    const { bind } = this.meta;
    const tilt = this.id < 4 ? 0.72 : 0.85;
    const head = rotate(bend(tilt), sub(pickup ? this.bite : this.meta.nose, bind[6]));
    // Spine is the first rotating joint (the hips stay above the hind legs).
    // Measuring from the hips leaves a gap between a tall dog's tongue and water.
    const pivot = bind[2];
    const neck = sub(bind[6], bind[4]),
      shoulder = sub(bind[4], pivot);
    const surface = pickup ? this.radius : waterLevel + 0.016 + Math.sin(clock * 17) * 0.005;
    const reach = len(neck);
    const needed = surface - head[1] + reach * 0.826;
    const slope = clamp(
      Math.acos(clamp((needed - pivot[1]) / len(shoulder), -1, 1)) -
        Math.atan2(shoulder[2], shoulder[1]),
      0,
      0.65,
    );
    const y = pivot[1] + rotate(bend(slope), shoulder)[1];
    const arch =
      Math.acos(clamp((surface - head[1] - y) / reach, -0.984, 0.95)) -
      Math.atan2(neck[2], neck[1]);
    const angles: Record<string, number> = {
      Root: 0,
      Hips: 0,
      Spine: slope,
      Chest: slope,
      Neck1: arch,
      Neck2: arch,
      Head: tilt,
      Jaw: tilt + 0.14 + 0.06 * Math.sin(clock * 17),
      Tail1: 0.17 + Math.sin(clock * 1.7) * 0.055,
    };
    const pose = this.relaxedBones(angles, zero, { Tail1: 0.18 * Math.sin(clock * 2) });
    for (const side of ['L', 'R']) {
      const j = this.byName['Front_Upper_' + side],
        base = pose[j].p;
      const fore = this.locals[j + 1],
        lower = this.locals[j + 2],
        dst = sub(bind[j + 2], base);
      const a = len(fore),
        b = len(lower),
        c = len(dst);
      const offset = Math.acos(clamp((a * a + c * c - b * b) / (2 * a * c), -1, 1));
      const alpha = Math.atan2(dst[2], dst[1]) + offset - Math.atan2(fore[2], fore[1]);
      const elbow = add(base, rotate(bend(alpha), fore));
      const goal = sub(bind[j + 2], elbow);
      const beta = Math.atan2(goal[2], goal[1]) - Math.atan2(lower[2], lower[1]);
      pose[j].q = bend(alpha);
      pose[j + 1] = { p: elbow, q: bend(beta) };
      for (const index of [j + 2, j + 3]) pose[index] = { p: bind[index], q: identity() };
    }
    return pose;
  }
  update(state: Pose, dt: number) {
    const bones = this.sample(state);
    if (this.was !== state.clip && this.previous.length) {
      this.old = this.previous;
      this.blendTime = state.clip === 'Sit' || this.was === 'Sit' ? 0.34 : 0.145;
      this.transition = this.blendTime;
    }
    this.was = state.clip;
    this.transition = Math.max(0, this.transition - dt);
    const lap = state.dip ? this.lap(0, true) : state.drink ? this.lap(state.clock) : null;
    const breathe = Math.sin(state.clock * 2.75) * 0.0023;
    for (let i = 0; i < bones.length; i++) {
      const b = bones[i];
      const adjust = (to: Bone, k: number) => {
        b.q = blend(b.q, to.q, k);
        b.p = mix(b.p, to.p, k);
      };
      if (this.transition) adjust(this.old[i], this.transition / this.blendTime);
      if (lap) adjust(lap[i], state.dip || state.drink);
      if (state.rest) {
        adjust(this.sleeping[i], state.rest);
        if (i === 2 || i === 3 || i === 4) b.p[1] += breathe * state.rest;
      }
      // A lifted head carries the jaw and teeth, including through a clip blend.
      if (i === 6 && state.offer) b.q = spin(b.q, bend(-0.35 * state.offer));
      if (i === 7 && state.jaw != null) {
        const head = bones[6];
        b.p = add(head.p, rotate(head.q, this.locals[7]));
        b.q = spin(head.q, bend(state.jaw));
      }
      skinMatrix(this.palette, i * 12, b, this.meta.bind[i]);
    }
    this.muzzle = this.nose(bones);
    this.grip = this.nose(bones, this.bite);
    this.face = mix(bones[6].p, this.muzzle, 0.39);
    this.previous = bones;
    this.ground(bones);
    const blink = clamp(1 - Math.abs(((state.clock + this.id * 0.49) % 4.37) - 3.82) * 13);
    this.skin(Math.max(state.rest, blink, (state.affection || 0) * (this.id < 4 ? 1 : 0.86)));
  }
  // Project the pads, not fixed offsets from the torso. A lifted paw casts
  // a wider, fainter shadow during the swing phase of a stride.
  private ground(bones: Bone[]) {
    const { positions, colors } = this.shadow;
    for (let i = 0; i < this.paws.length; i++) {
      const joint = this.paws[i],
        bone = bones[joint];
      const clearance = this.meta.bind[joint][1];
      const [x, y, z] = add(bone.p, rotate(bone.q, [0, -clearance, clearance * 0.5]));
      const lift = clamp(y / (0.24 * this.shoulder));
      const r = this.length * (0.079 + 0.044 * lift);
      for (let k = 0; k < 4; k++) {
        const v = i * 4 + k;
        positions[v * 3] = x + (k % 2 ? 1 : -1) * r;
        positions[v * 3 + 1] = 0.004;
        positions[v * 3 + 2] = z + (k >= 2 ? 1 : -1) * r * 1.29;
        colors[v * 4] = 0.72 * (1 - lift) * (1 - lift);
      }
    }
    this.shadow.tintRevision = ++this.shadow.revision;
  }
  private skin(blink: number) {
    const m = this.palette,
      p = this.vertices,
      n = this.normals,
      w = this.weights,
      j = this.joints;
    const { positions, normals, colors } = this.geometry;
    const level = Math.round(blink * 6);
    if (this.lid !== level) {
      // Quantized lid phase in the upper bits of the material tag.
      for (const [i, surface] of this.eyelids) colors[i] = surface + 32 * level;
      this.lid = level;
      this.geometry.tintRevision = this.geometry.revision + 1;
    }
    const y0 = this.meta.eye[1];
    for (let i = 0, k = 0; i < p.length; i += 3, k += 4) {
      const shut = blink && colors[k + 3] % 32 === 4 ? blink : 0;
      const a = p[i],
        b = p[i + 1] + (y0 - p[i + 1]) * 0.96 * shut,
        c = p[i + 2] - shut * this.shoulder * 0.044;
      const u = n[i],
        v = n[i + 1],
        s = n[i + 2];
      let x = 0,
        y = 0,
        z = 0,
        nx = 0,
        ny = 0,
        nz = 0;
      for (let t = k; t < k + 4; t++) {
        const f = w[t];
        if (!f) continue;
        const o = j[t];
        x += (m[o] * a + m[o + 1] * b + m[o + 2] * c + m[o + 3]) * f;
        y += (m[o + 4] * a + m[o + 5] * b + m[o + 6] * c + m[o + 7]) * f;
        z += (m[o + 8] * a + m[o + 9] * b + m[o + 10] * c + m[o + 11]) * f;
        nx += (m[o] * u + m[o + 1] * v + m[o + 2] * s) * f;
        ny += (m[o + 4] * u + m[o + 5] * v + m[o + 6] * s) * f;
        nz += (m[o + 8] * u + m[o + 9] * v + m[o + 10] * s) * f;
      }
      positions[i] = x;
      positions[i + 1] = Math.max(0.001, y);
      positions[i + 2] = z;
      normals[i] = nx;
      normals[i + 1] = ny;
      normals[i + 2] = nz;
    }
    this.geometry.revision++;
  }
}
