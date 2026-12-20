import { Geometry, V, sub } from './Geometry';

// Both pet and pasture skeletons use glTF +Y up, +Z forward. Joint offsets
// below are indices into a flat palette of three rows per affine matrix.
export type Clip = { duration: number; frames: number; values: Float32Array };
export type Quat = [number, number, number, number];
export type Bone = { q: Quat; p: V };
export const identity = (): Quat => [0, 0, 0, 1];
export function spin(a: Quat, b: Quat): Quat {
  const [x, y, z, w] = a,
    [u, v, s, t] = b;
  return [
    w * u + x * t + y * s - z * v,
    w * v - x * s + y * t + z * u,
    w * s + x * v - y * u + z * t,
    w * t - x * u - y * v - z * s,
  ];
}
export const bend = (x: number): Quat => [Math.sin(x * 0.5), 0, 0, Math.cos(x * 0.5)];
export const turn = (y: number): Quat => [0, Math.sin(y * 0.5), 0, Math.cos(y * 0.5)];
export const roll = (z: number): Quat => [0, 0, Math.sin(z * 0.5), Math.cos(z * 0.5)];
export function rotate(q: Quat, p: V): V {
  const [x, y, z, w] = q,
    [a, b, c] = p;
  const u = 2 * (y * c - z * b),
    v = 2 * (z * a - x * c),
    s = 2 * (x * b - y * a);
  return [a + w * u + y * s - z * v, b + w * v + z * u - x * s, c + w * s + x * v - y * u];
}
export function blend(a: Quat, b: Quat, t: number): Quat {
  const s = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -t : t;
  const x = a[0] * (1 - t) + b[0] * s,
    y = a[1] * (1 - t) + b[1] * s,
    z = a[2] * (1 - t) + b[2] * s,
    w = a[3] * (1 - t) + b[3] * s;
  const f = 1 / (Math.hypot(x, y, z, w) || 1);
  return [x * f, y * f, z * f, w * f];
}
export function skinMatrix(out: Float32Array, k: number, pose: Bone, bind: V) {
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

export function deform(
  geometry: Geometry,
  m: Float32Array,
  p: Float32Array,
  n: Float32Array,
  w: Float32Array,
  j: Uint16Array,
  blink: number,
  y0: number,
  shoulder: number,
  eye = 4,
) {
  const { positions, normals, colors } = geometry;
  for (let i = 0, k = 0; i < p.length; i += 3, k += 4) {
    const shut = blink && colors[k + 3] % 32 === eye ? blink : 0;
    const a = p[i],
      b = p[i + 1] + (y0 - p[i + 1]) * 0.96 * shut,
      c = p[i + 2] - shut * shoulder * 0.044;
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

  geometry.revision++;
}
