import {
  along,
  clamp,
  cross,
  dot,
  Geometry,
  Surface,
  len,
  mix,
  mul,
  random,
  smooth,
  sub,
  unit,
  V,
} from './Geometry';
import { deform } from './Skin';

const xyz = (a: Float32Array, i: number): V => [a[i], a[i + 1], a[i + 2]];
const channel = (n: number, shift: number) => ((n >> shift) & 255) / 255;
const unpack = (n: number): V => [channel(n, 16), channel(n, 8), channel(n, 0)];
const pack = (c: V, k: number) =>
  c.reduce((value, v) => value * 256 + Math.round(clamp(v * k) * 255), 0);

type Body = {
  positions: Float32Array;
  normals: Float32Array;
  colors: Float32Array;
  uvs: Float32Array;
  indices16: Uint16Array;
  weights: Float32Array;
  joints: Uint16Array;
};

// Only close animals need additional fibres. Sample by triangle area in
// bind space so dense topology on an eyelid never becomes a tuft of hair.
export class PetCoat {
  readonly mesh: Geometry;
  private positions: Float32Array;
  private normals: Float32Array;
  private joints: Uint16Array;
  private weights: Float32Array;
  private frame = -1;
  constructor(
    id: number,
    petId: number,
    h: number,
    eye: V,
    nose: V,
    body: Body,
    detailed: boolean,
  ) {
    const dog = id >= 4,
      long = id === 5 || id === 6;
    const rng = random(249557 + petId * 71);
    const { positions: p, normals: n, colors: c, uvs: uv, indices16: ix } = body;
    const goal = detailed ? (long ? 8650 : dog ? 6520 : 5300) : 1050;
    const capacity = 3 * goal + 1000;
    const positions = new Float32Array(capacity * 3),
      normals = new Float32Array(capacity * 3);
    const colors = new Float32Array(capacity * 4),
      uvs = new Float32Array(capacity * 2);
    const joints = new Uint16Array(capacity * 4),
      weights = new Float32Array(capacity * 4);
    const cumulative = new Float32Array(ix.length / 3);
    let area = 0;
    for (let i = 0; i < ix.length; i += 3) {
      const a = ix[i],
        b = ix[i + 1],
        d = ix[i + 2];
      const mat = c[a * 4 + 3] % 32;
      if (
        mat >= 3 &&
        mat < 3.5 &&
        p[a * 3 + 1] > 0.044 * h &&
        p[a * 3 + 2] < eye[2] + h * 0.036 &&
        !(
          uv[2 * a] === uv[2 * b] &&
          uv[2 * b] === uv[2 * d] &&
          uv[2 * a + 1] === uv[2 * b + 1] &&
          uv[2 * b + 1] === uv[2 * d + 1] &&
          dog
        )
      ) {
        const v = xyz(p, 3 * a);
        const patch = len(cross(sub(xyz(p, 3 * b), v), sub(xyz(p, 3 * d), v)));
        const head = smooth((v[2] - eye[2] + h * 0.39) / (h * 0.21));
        const lower = smooth((v[1] - 0.12 * h) / (0.4 * h));
        area += Math.min(patch, 0.014 * h * h) * (0.25 + 0.75 * lower + 1.31 * head);
      }
      cumulative[i / 3] = area;
    }
    // Each root sits inside a skin triangle. Mix influences at its actual
    // position so hairs do not slide across bending elbows and shoulders.
    // Do this once at construction, keeping the four strongest influences.
    const ids = new Uint16Array(12),
      blend = new Float32Array(12);
    let used = 0;
    const contribute = (vertex: number, factor: number) => {
      for (let i = 4 * vertex; i < 4 * vertex + 4; ++i) {
        const weight = body.weights[i] * factor;
        if (!weight) continue;
        const id = body.joints[i];
        let slot = 0;
        while (slot < used && ids[slot] !== id) slot++;
        if (slot === used) {
          ids[slot] = id;
          blend[slot] = 0;
          used++;
        }
        blend[slot] += weight;
      }
    };
    const normalize = () => {
      while (used > 4) {
        let weak = 0;
        for (let i = 1; i < used; ++i) if (blend[i] < blend[weak]) weak = i;
        ids[weak] = ids[--used];
        blend[weak] = blend[used];
      }
      let total = 0;
      for (let i = 0; i < used; ++i) total += blend[i];
      for (let i = 0; i < used; ++i) blend[i] /= total;
    };
    let count = 0;
    const point = (
      pos: V,
      normal: V,
      tint: number,
      mask: number,
      u: number,
      v: number,
      tip: number,
      width: number,
    ) => {
      positions.set(pos, 3 * count);
      normals.set(normal, 3 * count);
      const k = count * 4;
      colors[k] = mask;
      colors[k + 1] = width;
      colors[k + 2] = tint;
      // The body and fibres use the same face UVs and colour field.
      colors[k + 3] = Surface.Guard + 0.38 * tip;
      uvs[count * 2] = u;
      uvs[count * 2 + 1] = v;
      for (let j = 0; j < used; j++) {
        joints[k + j] = ids[j];
        weights[k + j] = blend[j];
      }
      count++;
    };
    for (let k = 0, idx = 0; k < goal && area > 0; k++) {
      const target = ((k + 0.08 + 0.84 * rng()) * area) / goal;
      while (idx + 1 < cumulative.length && cumulative[idx] < target) idx++;
      const a = ix[3 * idx],
        b = ix[3 * idx + 1],
        d = ix[3 * idx + 2];
      const t = Math.sqrt(rng()),
        s = rng(),
        A = 1 - t,
        B = t * (1 - s),
        D = t * s;
      used = 0;
      contribute(a, A);
      contribute(b, B);
      contribute(d, D);
      normalize();
      const at = (v: Float32Array, size: number, k: number) =>
        A * v[size * a + k] + B * v[size * b + k] + D * v[size * d + k];
      const pos: V = [at(p, 3, 0), at(p, 3, 1), at(p, 3, 2)];
      const normal = unit([at(n, 3, 0), at(n, 3, 1), at(n, 3, 2)]);
      const x = pos[0] / h,
        y = pos[1] / h,
        z = pos[2] / h;
      const head =
        smooth((pos[2] - eye[2] + 0.41 * h) / (0.32 * h)) *
        smooth((pos[1] - nose[1] + 0.34 * h) / (0.22 * h));
      const ears = smooth((pos[1] - eye[1] - 0.03 * h) / (0.112 * h));
      const throat = smooth((pos[2] - eye[2] + 0.55 * h) / (0.27 * h)) * (1 - head);
      const chest = (1 - smooth((y - 1.006) / 0.45)) * throat;
      const sleeve = smooth((0.615 - y) / 0.42);
      const tail = smooth((-z - 0.55) / 0.42);
      const face =
        1 -
        smooth(
          (Math.hypot(Math.abs(pos[0]) - eye[0], pos[1] - eye[1], pos[2] - eye[2]) - 0.084 * h) /
            (0.121 * h),
        );
      // Hair grows away from the eyes, down the ruff and along the spine.
      const dir: V = [
        (head * 0.52 + throat * 0.41) * Math.tanh(4.2 * x) + 0.83 * (rng() - 0.5),
        -0.67 - 1.15 * sleeve - 1.09 * chest + 0.49 * (rng() - 0.5) + ears * (long ? -1.22 : 1.11),
        -0.92 + 0.65 * sleeve + 1.16 * chest - 0.28 * head + 0.29 * Math.sin(31 * x + 13 * z),
      ];
      const tangent = unit(along(dir, normal, -dot(dir, normal)));
      const across = unit(cross(normal, tangent));
      const drape = long ? 0.052 : dog ? 0.036 : petId === 2 ? 0.033 : 0.025;
      const rough =
        (0.57 + 0.64 * rng()) *
        (1 - 0.67 * face) *
        (1 - 0.47 * sleeve) *
        (1 - 0.34 * head + (long ? 0.43 : 0.14) * chest + 0.47 * tail);
      const length = h * drape * rough;
      const width = length * (0.036 + 0.045 * rng()) * (detailed ? 1 : 1.23);
      const lean = 0.126 + rng() * 0.163;
      const from = along(pos, normal, -0.099 * length);
      const tip = along(
        along(along(pos, tangent, length), normal, lean * length),
        across,
        length * (rng() - 0.5) * 0.34,
      );
      const tint = mix(unpack(c[4 * a + 2]), mix(unpack(c[4 * b + 2]), unpack(c[4 * d + 2]), s), t);
      const packed = pack(tint, 0.93 + 0.118 * rng());
      const mask = clamp(
        (A * (c[4 * a + 3] % 32) + B * (c[4 * b + 3] % 32) + D * (c[4 * d + 3] % 32) - 3) / 0.45,
      );
      const u = at(uv, 2, 0),
        v = at(uv, 2, 1);
      for (const d of [-1, 1]) {
        point(
          along(from, across, d * width),
          unit(along(normal, across, -d * 0.055)),
          packed,
          petId >= 8 ? 0.11 * mask : mask,
          u,
          v,
          0,
          d,
        );
      }
      point(
        tip,
        unit(along(normal, tangent, -0.08)),
        packed,
        petId >= 8 ? 0.11 * mask : mask,
        u,
        v,
        1,
        0,
      );
    }
    if (detailed) {
      used = 1;
      ids[0] = 6 * 12;
      blend[0] = 1;
      // Fine tapered eyebrow vibrissae. Dogs also have short dark muzzle
      // whiskers. Use the head joint directly so they follow sniffing.
      for (const side of [-1, 1])
        for (let i = 0; i < (dog ? 6 : 3); i++) {
          const brow = !dog;
          const origin: V = brow
            ? [side * eye[0] * 1.08, eye[1] + h * (0.068 + rng() * 0.012), eye[2] - 0.042 * h]
            : [
                side * h * (0.07 + 0.007 * rng()),
                nose[1] - h * (0.036 + rng() * 0.037),
                nose[2] - h * (0.061 + rng() * 0.068),
              ];
          const axis: V = [
            side * (0.039 + rng() * 0.051),
            brow ? 0.062 + rng() * 0.046 : rng() * 0.06 - 0.027,
            brow ? 0.082 : 0.039 + rng() * 0.08,
          ];
          const path = (t: number) =>
            along(along(origin, axis, t * h), [0, 1, 0], -t * t * h * (brow ? 0.039 : 0.068));
          const ink = dog && id !== 6 ? 0x77624c : 0xbaaa95;
          for (let j = 0; j < 5; j++) {
            const t = j / 5,
              r = h * (0.00072 - 0.00067 * t);
            const stroke = (t: number, d: number) =>
              point(along(path(t), [0, 1, 0.46], r * d), [0, 0.4, 0.917], ink, 0, 0.1, 0.1, t, d);
            stroke(t, -1);
            stroke(t, 1);
            stroke(t + 0.2, -1);
            stroke(t + 0.2, -1);
            stroke(t, 1);
            stroke(t + 0.2, 1);
          }
        }
    }
    this.positions = positions.subarray(0, count * 3);
    this.normals = normals.subarray(0, count * 3);
    this.weights = weights.subarray(0, count * 4);
    this.joints = joints.subarray(0, count * 4);
    this.mesh = {
      texture: 'fur',
      positions: this.positions.slice(),
      normals: this.normals.slice(),
      colors: colors.subarray(0, count * 4),
      uvs: uvs.subarray(0, count * 2),
      indices16: Uint16Array.from({ length: count }, (_, i) => i),
      revision: 1,
    };
  }
  pose(matrix: Float32Array, frame: number) {
    if (this.frame !== frame) {
      deform(this.mesh, matrix, this.positions, this.normals, this.weights, this.joints, 0, 0, 0);
      this.frame = frame;
    }
    return this.mesh;
  }
}
