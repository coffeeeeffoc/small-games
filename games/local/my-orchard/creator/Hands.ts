import {
  V,
  Geometry,
  Shape,
  add,
  sub,
  mix,
  mul,
  along,
  cross,
  unit,
  dot,
  len,
  rgb,
  Surface,
  smooth,
  clamp,
} from './Geometry';

// The same wrist ring belongs to the hand and to the arm. The three poses
// are skinned offline with the 25 joints of the MIT WebXR generic hand.
// See tools/pack-hand.py and tools/hand-LICENSE.md.
function normals(points: Float32Array, indices: Uint16Array) {
  const out = new Float32Array(points.length);
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i] * 3,
      b = indices[i + 1] * 3,
      c = indices[i + 2] * 3;
    const u = points[b] - points[a],
      v = points[b + 1] - points[a + 1],
      w = points[b + 2] - points[a + 2];
    const d = points[c] - points[a],
      e = points[c + 1] - points[a + 1],
      f = points[c + 2] - points[a + 2];
    const x = v * f - w * e,
      y = w * d - u * f,
      z = u * e - v * d;
    for (let k = 0; k < 3; k++) {
      const j = indices[i + k] * 3;
      out[j] += x;
      out[j + 1] += y;
      out[j + 2] += z;
    }
  }
  for (let j = 0; j < out.length; j += 3) {
    const scale = 1 / (Math.hypot(out[j], out[j + 1], out[j + 2]) || 1);
    out[j] *= scale;
    out[j + 1] *= scale;
    out[j + 2] *= scale;
  }
  return out;
}

export function handTemplate(raw: ArrayBuffer) {
  const [, , count, size, ring] = new Uint16Array(raw, 0, 6);
  const rim = new Uint16Array(raw, 12, ring);
  const triangles = new Uint16Array(raw, 12 + ring * 2, size);
  const start = 12 + (ring + size) * 2;
  const poses = [0, 1, 2].map((i) => {
    const p = Float32Array.from(
      new Int16Array(raw, start + i * count * 6, count * 3),
      (x) => x * 0.00001,
    );
    return { p, n: normals(p, triangles) };
  });
  const tint = new Uint8Array(raw, start + count * 18, count * 3);
  const occlusion = new Uint8Array(raw, start + count * 21, count * 3);
  const g = new Shape('solid');
  for (let i = 0; i < count; i++) {
    const k = i * 3;
    g.vertex(
      [0, 0, 0],
      [0, 1, 0],
      [tint[k] / 255, tint[k + 1] / 255, tint[k + 2] / 255],
      Surface.Skin + clamp(poses[2].p[k + 1] * 3.5, -0.088, 0.082),
      poses[2].p[k] * 10,
      poses[2].p[k + 2] * 10,
    );
  }
  for (let i = 0; i < size; i += 3) g.tri(triangles[i], triangles[i + 1], triangles[i + 2]);
  // The flared rolled linen cuff follows the tapered forearm rather
  // than attaching a cylinder to the base of the palm.
  const bands = [
    [0.055, 0.026, 0.019, 0xd59a77],
    [0.09, 0.027, 0.02, 0xe6a881],
    [0.132, 0.028, 0.021, 0xd99a76],
    [0.192, 0.031, 0.024, 0xd59b77],
    [0.32, 0.035, 0.028, 0xd39a78],
    [0.366, 0.037, 0.029, 0xc68a69],
    [0.373, 0.038, 0.031, 0x864b31],
    [0.376, 0.045, 0.039, 0xb9a688],
    [0.398, 0.05, 0.043, 0xf8ecd1],
    [0.451, 0.051, 0.045, 0xe0cca9],
    [0.462, 0.049, 0.044, 0xbea886],
    [0.469, 0.052, 0.047, 0xfff1cb],
    [0.528, 0.053, 0.048, 0xe7d8bc],
    [0.553, 0.051, 0.046, 0x9c866d],
    [0.558, 0.049, 0.045, 0x3d5260],
    [0.58, 0.053, 0.05, 0x577986],
    [0.663, 0.057, 0.053, 0x648da0],
    [0.72, 0.054, 0.052, 0x486d7c],
    [0.873, 0.065, 0.06, 0x587e90],
    [0.967, 0.063, 0.062, 0x486c7c],
    [1.04, 0.067, 0.066, 0x4d758a],
    [1.17, 0.069, 0.067, 0x517789],
    [1.37, 0.073, 0.071, 0x426572],
    [1.83, 0.078, 0.073, 0x567e90],
    [1.97, 0.073, 0.067, 0x517789],
    [2.07, 0.045, 0.043, 0x4a7286],
    [2.12, 0.001, 0.001, 0x456780],
  ];
  const angles = Array.from(rim, (i) => Math.atan2(poses[0].p[i * 3 + 1], poses[0].p[i * 3]));
  let last = Array.from(rim);
  for (const [t, , , color] of bands) {
    const next = angles.map((a) =>
      g.vertex(
        [0, 0, 0],
        [0, 1, 0],
        rgb(color, 1 + 0.034 * Math.cos(5 * a - t * 3)),
        t < 0.375 ? Surface.Skin + 0.062 * Math.sin(a) : Surface.Sleeve,
        t < 0.375 ? 0.29 * Math.cos(a) : Math.cos(a) * 0.48,
        t < 0.375 ? t * 2.96 + 0.16 : t,
      ),
    );
    for (let j = 0; j < ring; j++) {
      const k = (j + 1) % ring;
      g.panel(last[j], last[k], next[j], next[k]);
    }
    last = next;
  }
  return { base: g.finish(), count, poses, angles, bands, occlusion };
}
export type HandTemplate = ReturnType<typeof handTemplate>;

export class Hand {
  readonly mesh: Geometry;
  constructor(
    private data: HandTemplate,
    linen = false,
  ) {
    const { base } = data;
    this.mesh = {
      ...base,
      colors: base.colors.slice(),
      positions: base.positions.slice(),
      normals: base.normals.slice(),
    };
    if (linen) {
      const c = this.mesh.colors;
      for (let i = data.count * 4; i < c.length; i += 4) {
        if (c[i + 2] <= c[i]) continue;
        const shade = 0.58 + c[i + 2] * 0.72;
        c[i] = shade;
        c[i + 1] = shade * 0.884;
        c[i + 2] = shade * 0.695;
      }
    }
  }
  private tint = -2;
  pose(wrist: V, elbow: V, x: V, y: V, z: V, open = -1, scale = 1, shoulder?: V) {
    const { poses, count, bands, angles, occlusion, base } = this.data;
    // Negative values blend from a firm grip to a relaxed, cupped hand.
    // Positive values continue from the same cup to fully open fingers.
    const startPose = open < 0 ? 0 : 1;
    const f = open < 0 ? 1 + open : open;
    if (this.tint !== open) {
      const a = startPose * count;
      for (let i = 0; i < count; i++) {
        const ao = ((1 - f) * occlusion[a + i] + f * occlusion[a + count + i]) / 255;
        for (let j = 0; j < 3; j++) this.mesh.colors[i * 4 + j] = base.colors[i * 4 + j] * ao;
      }
      this.mesh.tintRevision = this.mesh.revision + 1;
      this.tint = open;
    }
    const { positions: p, normals: n } = this.mesh;
    const a = poses[startPose],
      b = poses[startPose + 1];
    const arm = sub(elbow, wrist),
      axis = unit(arm),
      length = len(arm);
    const bend = mul(sub(axis, z), 0.04 * scale);
    const side = dot(cross(x, y), z) < 0 ? -1 : 1;
    for (let i = 0; i < count * 3; i += 3) {
      const X = a.p[i] + (b.p[i] - a.p[i]) * f,
        Y = a.p[i + 1] + (b.p[i + 1] - a.p[i + 1]) * f,
        Z = a.p[i + 2] + (b.p[i + 2] - a.p[i + 2]) * f;
      const nx = a.n[i] + (b.n[i] - a.n[i]) * f,
        ny = a.n[i + 1] + (b.n[i + 1] - a.n[i + 1]) * f,
        nz = a.n[i + 2] + (b.n[i + 2] - a.n[i + 2]) * f;
      const flex = smooth((Z + 0.064) / 0.085);
      for (let j = 0; j < 3; j++) {
        p[i + j] = wrist[j] + (x[j] * X + y[j] * Y + z[j] * Z) * scale + bend[j] * flex;
        n[i + j] = x[j] * nx + y[j] * ny + z[j] * nz;
      }
    }
    const start = add(along(wrist, z, 0.016 * scale), bend);
    const direction = unit(sub(elbow, start));
    const upper = shoulder ? unit(sub(shoulder, elbow)) : direction;
    const end = shoulder ?? along(elbow, direction, 0.064 * scale);
    let k = count * 3;
    for (const [t, w, h] of bands) {
      const shift = smooth((t + 0.19) * 2.95);
      const crook = smooth((t - 0.72) * 1.8);
      const alongArm = unit(mix(mix(z, direction, shift), upper, crook));
      const across = mul(unit(cross(y, alongArm)), side),
        high = mul(cross(alongArm, across), side);
      const centre =
        t <= 1
          ? along(mix(start, elbow, t), y, Math.sin(Math.PI * t) * Math.min(0.007, length * 0.022))
          : mix(elbow, end, t - 1);
      for (const angle of angles) {
        const cx = Math.cos(angle),
          cy = Math.sin(angle);
        const fold = Math.cos(5 * angle - 4 * t) + 0.42 * Math.sin(7 * angle + 9 * t);
        const size = scale * (1 + (t > 0.375 ? 0.045 : 0.013) * fold);
        for (let j = 0; j < 3; j++) {
          p[k] = centre[j] + size * (w * cx * across[j] + h * cy * high[j]);
          n[k++] =
            cx * across[j] +
            cy * high[j] +
            alongArm[j] * (t > 0.375 ? 0.121 * fold + 0.19 * Math.sin(38 * t + angle) : 0);
        }
      }
    }
    this.mesh.revision++;
    return this.mesh;
  }
}
