import {
  Clip,
  Quat,
  Bone,
  identity,
  spin,
  bend,
  turn,
  roll,
  rotate,
  blend,
  skinMatrix,
  deform,
} from './Skin';
import { Geometry, Shape, V, add, smooth, clamp, len, mix, sub, zero } from './Geometry';

import { PetCoat } from './PetCoat';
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
  private plume?: PetCoat;
  private detailed = false;
  private tongue: [number, number, number][] = [];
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
          const plume = positions[tip - 4] < bind[8][2] + 0.08 * this.shoulder;
          for (let k = tip; k < tip + 3; k++) {
            const center = (positions[k - 6] + positions[k - 3]) * 0.5;
            positions[k - 6] = center + (positions[k - 6] - center) * 0.46;
            positions[k - 3] = center + (positions[k - 3] - center) * 0.46;
            positions[k] =
              center + (positions[k] - center) * (plume ? 0.71 : id === 5 ? 0.41 : 0.46);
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
        // Alternate coats reuse the original facial detail as luminance.
        // Mark them on the bind-space UV, well outside the +/-6 body range.
        colors[i * 4] = (petId >= 8 ? 32 : 0) + ((x * 1.28 + z - y * 0.14) * 2.09) / h;
        colors[i * 4 + 1] = ((-y + z * 0.21) * 2.27) / h;
        colors[i * 4 + 2] =
          v.getUint8(off + 9) * 65536 + v.getUint8(off + 10) * 256 + v.getUint8(off + 11);
        // Bind-space markings stay attached to the articulated mesh.
        if (petId >= 8) {
          const u = x / h,
            t = z / h,
            a = y / h;
          const bib =
            smooth((t - 0.09) / 0.24) *
            smooth((0.78 - a) / 0.14) *
            smooth((0.29 - Math.abs(u)) / 0.15);
          const socks = smooth((0.24 - a + 0.054 * Math.sin(21 * u + t * 14)) / 0.14);
          const wiggle =
            0.8 * Math.sin(15 * u - 2 * a) +
            0.67 * Math.sin(a * 9 + t * 3) +
            0.39 * Math.cos(u * 23 - 8 * t + 3 * a);
          const patch =
            Math.sin(u * 7 + t * 6) +
            0.56 * Math.cos(9 * a - t * 7) +
            0.47 * Math.cos(t * 7 + a * 5) +
            0.11 * wiggle;
          const muzzle =
            smooth((z - m.eye[2] + h * 0.02) / (h * 0.13)) *
            smooth((m.eye[1] - y + h * 0.028) / (h * 0.09));
          const face =
            smooth((z - bind[6][2] + 0.06 * h) / (0.21 * h)) *
            smooth((y - m.eye[1] + 0.31 * h) / (0.17 * h));
          const chest = smooth((t + 0.03) / 0.39) * smooth((0.7 - a) / 0.31);
          let coat = 0;
          if (petId === 8) {
            const wave = 33 * t + 5 * a + wiggle + 2.7 * Math.sin(4 * a + u * 9);
            const stripes = smooth((Math.cos(wave) - 0.16) / 0.76);
            const back = pigment(0xc99a6e, 0x645544, a * 0.85);
            coat = pigment(back, 0x302827, stripes * (1 - 0.64 * face));
            coat = pigment(coat, 0xa8794e, face);
            coat = pigment(coat, 0xf0ddc1, Math.max(socks, bib * 0.93, muzzle));
          } else if (petId === 9) {
            const color = pigment(0x302624, 0xc77536, (patch + 0.33) / 0.58);
            coat = pigment(0xf1e1ce, color, (Math.abs(patch) - 0.32) / 0.54);
            const blaze =
              Math.abs(u + 0.028 + 0.033 * Math.sin(a * 11)) -
              (0.024 + 0.094 * smooth((m.eye[1] - y + 0.012) / 0.049));
            const mask = pigment(
              0xf5e8d5,
              pigment(0x342e31, 0xc57236, (u + 0.014) / 0.071),
              (blaze + 0.024) / 0.059,
            );
            coat = pigment(coat, mask, face);
            coat = pigment(coat, 0xffefd8, Math.max(socks, bib, muzzle * 0.9));
          } else {
            coat = pigment(0xffebc6, 0xcc823e, (a + 0.05 * patch - 0.05) / 0.52);
            coat = pigment(coat, 0xa45e2f, (a + 0.04 * patch - 0.9) / 0.41);
            coat = pigment(coat, 0xf8d998, Math.max(0.82 * muzzle, chest, 0.65 * bib));
          }
          colors[i * 4 + 2] = coat;
        }
        const w = ((surface - 32) * 0.45) / 223;
        colors[i * 4 + 3] = 3 + w;
        if (w > 0 && z > m.eye[2] - h * 0.12) this.eyelids.push([i * 4 + 3, 3 + w]);
      } else if (surface === 4) {
        this.eyelids.push([i * 4 + 3, 4]);
        const r = m.eye[0] * (id < 4 ? 0.384 : 0.347);
        colors[i * 4] = (positions[i * 3] - Math.sign(positions[i * 3]) * m.eye[0]) / r;
        colors[i * 4 + 1] = (positions[i * 3 + 1] - m.eye[1]) / r;
        colors[i * 4 + 2] = petId;
      } else if (surface === 17) {
        this.tongue.push([3 * i, positions[i * 3 + 1], positions[i * 3 + 2]]);
        uvs[i * 2] = positions[i * 3] / this.shoulder;
        uvs[i * 2 + 1] = (m.nose[1] - positions[i * 3 + 1]) / this.shoulder;
      }
      let sum = 0;
      for (let j = 0; j < 4; j++) {
        joints[i * 4 + j] = v.getUint8(off + 16 + j) * 12;
        sum += weights[i * 4 + j] = v.getUint8(off + 20 + j);
      }
      for (let j = 0; j < 4; j++) weights[i * 4 + j] /= sum || 1;
    }
    // Keep the mouth centre, leg lengths and paws from the locomotion rig.
    // Shape the cheeks, ear bases and chest with continuous weights across
    // material boundaries, including the actual 3-D eyes and whiskers.
    const dog = id >= 4,
      h0 = this.shoulder,
      head = m.bind[6],
      e = m.eye;
    for (let i = 0; i < count; i++) {
      const j = 3 * i,
        k = 4 * i,
        x = positions[j],
        y = positions[j + 1],
        z = positions[j + 2];
      const skull =
        smooth((z - head[2] + 0.18 * h0) / (0.29 * h0)) *
        smooth((y - e[1] + 0.29 * h0) / (0.24 * h0));
      const muzzle = smooth((z - e[2]) / (m.nose[2] - e[2]));
      const ear = smooth((y - e[1] - 0.037 * h0) / (0.144 * h0));
      const chest = smooth((z / h0 + 0.27) / 0.68) * smooth((y / h0 - 0.42) / 0.24) * (1 - skull);
      const gain = dog ? [0.099, 0.269, 0.217, 0.182][id - 4] : [0.034, -0.025, 0.012, 0.025][id];
      const belly = smooth((y / h0 - 0.44) / 0.25) * smooth((1.18 - y / h0) / 0.22) * (1 - skull);
      const core = smooth((y / h0 - 0.25) / 0.24) * smooth((1.21 - y / h0) / 0.32) * (1 - skull);
      const toes = (1 - smooth((y / h0 - 0.056) / 0.08)) * smooth((Math.abs(x) / h0 - 0.05) / 0.1);
      positions[j] *=
        1 +
        gain * skull * (1 - muzzle * 0.66 + 0.086 * ear) +
        (dog ? -0.105 * chest - 0.045 * belly : 0.073 * belly - 0.03 * chest);
      // Ease the shelf across the brisket and blend the shoulders into the ribcage.
      positions[j + 2] -=
        core * smooth((z - bind[4][2] + 0.17 * h0) / (0.29 * h0)) * h0 * (dog ? 0.045 : 0.027);
      if (dog && toes > 0 && colors[k + 3] < 3) {
        const facing = clamp(normals[j + 2]);
        for (let axis = 0; axis < 3; axis++)
          colors[k + axis] = Math.min(0.7, colors[k + axis] + toes * (0.07 + 0.075 * facing));
      }
      positions[j + 1] += (y - e[1]) * skull * (dog ? 0.105 : 0.028) * (1 - muzzle);
      if (dog) positions[j + 1] -= 0.018 * h0 * chest;
      if (colors[k + 3] >= 3 && colors[k + 3] < 3.5) {
        // Occlusion under the jaw, in the crook of a leg and beneath the belly.
        const underside = clamp(-normals[j + 1]) * (1 - 0.53 * skull);
        const socket = Math.hypot(Math.abs(x) - e[0], (y - e[1]) * 1.14, z - e[2]) / e[0];
        const underChin =
          chest *
          smooth((y - m.nose[1] + 0.36 * h0) / (0.18 * h0)) *
          smooth((m.nose[1] - y) / (0.22 * h0));
        const fold =
          core * smooth((z / h0 + 0.17) / 0.43) * smooth((0.165 - Math.abs(x) / h0) / 0.15);
        const dark =
          0.244 * underside +
          0.33 * underChin +
          0.21 * (1 - smooth((socket - 0.44) / 0.65)) +
          0.087 * fold;
        const rgb = colors[k + 2];
        const light =
          (1 - dark) * (0.96 + 0.068 * clamp(normals[j + 1]) + 0.026 * Math.cos((x + y - z) * 81));
        const tint = (shift: number) => Math.min(255, Math.round(((rgb >> shift) & 255) * light));
        colors[k + 2] = tint(16) * 65536 + tint(8) * 256 + tint(0);
      }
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
  releaseDetail() {
    if (this.detailed) this.plume = undefined;
  }
  fur(full: boolean) {
    if (!this.plume || full !== this.detailed) {
      this.detailed = full;
      this.plume = new PetCoat(
        this.id,
        this.petId,
        this.shoulder,
        this.meta.eye,
        this.meta.nose,
        {
          positions: this.vertices,
          normals: this.normals,
          colors: this.geometry.colors,
          uvs: this.geometry.uvs,
          indices16: this.geometry.indices16,
          weights: this.weights,
          joints: this.joints,
        },
        full,
      );
    }
    return this.plume.pose(this.palette, this.geometry.revision);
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
      const idle =
        (state.clip === 'Idle' || state.clip === 'Sit') && state.jaw == null ? 1 - state.drink : 0;
      const time = state.clock + this.petId * 1.461;
      const listen = Math.sin(time * 0.86) + 0.44 * Math.sin(time * 2.17);
      const sniff = idle * Math.max(0, Math.cos(time * 1.173)) ** 7;
      if (name === 'Tail1') {
        const lift = this.id === 4 ? 0.29 : this.id === 7 ? 0.04 : this.id < 4 ? 0.5 : 0.68;
        q = spin(
          turn(Math.sin(state.clock * 12) * state.wag * 0.54),
          spin(bend(state.wag * lift), q),
        );
      } else if (name === 'Head') {
        q = spin(
          spin(
            roll(-0.245 * pat + idle * 0.066 * listen),
            turn(state.look + 0.13 * pat + idle * 0.046 * Math.sin(time * 1.24)),
          ),
          spin(
            bend(
              -0.11 * state.wag -
                0.125 * pat +
                sniff * (0.056 + 0.025 * Math.sin(time * 13)) -
                (this.id >= 4 ? 0.107 : 0.04) * idle,
            ),
            q,
          ),
        );
      } else if (name === 'Neck1') {
        q = spin(bend(idle * (this.id >= 4 ? 0.155 : 0.055)), q);
      } else if (name === 'Neck2') {
        q = spin(bend(-0.18 * pat - idle * 0.053), q);
      } else if (name === 'Jaw' && this.id >= 4 && idle) {
        q = spin(bend(0.036 * Math.sin(time * 9.8) - 0.036), q);
      } else if (name.startsWith('Ear')) {
        const side = name.endsWith('_L') ? 1 : -1;
        const flick = Math.pow(Math.max(0, Math.cos(time * (1.42 + side * 0.134) + i * 0.41)), 36);
        q = spin(
          roll(side * (0.061 * idle * listen - 0.14 * flick)),
          spin(bend(-0.265 * flick + 0.22 * pat + 0.085 * sniff), q),
        );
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
    const drop = [0.027, 0.024, 0.027, 0.016, 0.004, 0.018, 0, 0.036][this.id];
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
      if ((state.clip === 'Idle' || state.clip === 'Sit') && i >= 2 && i <= 4) {
        b.p[1] += breathe * (1 - state.drink) * (1 - state.rest) * (this.id >= 4 ? 1.48 : 0.68);
      }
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
    const pulse = Math.sin(state.clock * 9.8 + this.petId * 1.461);
    const tuck =
      state.rest ||
      (state.jaw != null
        ? 1
        : state.clip === 'Idle' || state.clip === 'Sit'
          ? 0.153 + 0.077 * pulse
          : 0) *
        (1 - state.drink);
    for (const [j, y, z] of this.tongue) {
      const tip = smooth((this.meta.nose[1] - y) / (0.136 * this.shoulder));
      this.vertices[j + 1] = y + this.shoulder * tip * 0.066 * tuck;
      this.vertices[j + 2] = z - this.shoulder * tip * 0.048 * tuck;
    }
    const beat = 4.18 + 0.39 * Math.sin(this.petId * 3.13);
    const blink = clamp(
      1 - Math.abs(((state.clock + this.petId * 0.49) % beat) - beat * 0.88) * 10,
    );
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
    const { colors } = this.geometry;
    const level = Math.round(blink * 6);
    if (this.lid !== level) {
      // Quantized lid phase in the upper bits of the material tag.
      for (const [i, surface] of this.eyelids) colors[i] = surface + 32 * level;
      this.lid = level;
      this.geometry.tintRevision = this.geometry.revision + 1;
    }
    deform(
      this.geometry,
      this.palette,
      this.vertices,
      this.normals,
      this.weights,
      this.joints,
      blink,
      this.meta.eye[1],
      this.shoulder,
    );
  }
}
