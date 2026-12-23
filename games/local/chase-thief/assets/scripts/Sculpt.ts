import { Batch, rgb } from './Geometry.ts';
export type V = [number, number, number];
type Ring = [number, number, number, number?, number?]; // y, half-width, half-depth, z, x
const tau = Math.PI * 2;
const length = (a: V) => Math.hypot(...a) || 1;
function unit(a: V): V {
  const n = length(a);
  return [a[0] / n, a[1] / n, a[2] / n];
}
function diff(a: V, b: V): V {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function cross(a: V, b: V): V {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
export class Sculpt extends Batch {
  surface(rows: number, n: number, hex: string, point: (row: number, rad: number) => V) {
    const mesh = this.data,
      base = mesh.positions.length / 3,
      col = rgb(hex);
    const grid: V[][] = [];
    for (let j = 0; j < rows; j++) {
      const row: V[] = [];
      for (let k = 0; k < n; k++) row.push(point(j, (k * tau) / n));
      grid.push(row);
    }
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < n; i++) {
        const prev = grid[Math.max(0, j - 1)][i],
          next = grid[Math.min(rows - 1, j + 1)][i];
        const tangent = diff(grid[j][(i + 1) % n], grid[j][(i + n - 1) % n]);
        const normal = unit(cross(diff(next, prev), tangent));
        mesh.positions.push(...grid[j][i]);
        mesh.normals.push(...normal);
        mesh.uvs.push(i / n, j / rows);
        mesh.colors.push(...col);
        if (j === 0) continue;
        const a = base + (j - 1) * n + i,
          b = base + (j - 1) * n + ((i + 1) % n);
        mesh.indices.push(a, a + n, b, b, a + n, b + n);
      }
    }
  }
  form(color: string, profile: Ring[], n = 14, roundness = 1) {
    const pow = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), roundness);
    this.surface(profile.length, n, color, (i, a) => {
      const [y, w, d, z = 0, x = 0] = profile[i];
      return [
        x + Math.max(0.0003, w) * pow(Math.cos(a)),
        y,
        z + Math.max(0.0003, d) * pow(Math.sin(a)),
      ];
    });
  }
  bulge(color: string, x: number, y: number, z: number, w: number, h: number, d: number, n = 12) {
    const steps = Math.max(5, Math.floor(n * 0.58));
    this.surface(steps + 1, n, color, (j, a) => {
      const b = (j / steps - 0.5) * 3.138;
      return [
        x + w * Math.cos(a) * Math.cos(b),
        y + h * Math.sin(b),
        z + d * Math.sin(a) * Math.cos(b),
      ];
    });
  }
  cord(color: string, path: V[], sizes: number[], n = 7) {
    const f = diff(path[1], path[0]);
    let sideways = unit(cross(f, Math.abs(f[2]) < length(f) * 0.87 ? [0, 0, 1] : [0, 1, 0]));
    const frame = path.map((v, i) => {
      const along = unit(diff(path[Math.min(i + 1, path.length - 1)], path[Math.max(0, i - 1)]));
      const outward = unit(cross(sideways, along));
      sideways = unit(cross(along, outward));
      return { x: sideways, z: outward };
    });
    this.surface(path.length, n, color, (i, a) => {
      const radius = sizes[i] ?? sizes[0];
      const { x, z } = frame[i];
      return path[i].map((v, k) => v + radius * (x[k] * Math.cos(a) + z[k] * Math.sin(a))) as V;
    });
  }
  // A rounded, chamfered sign or metal casing. Cross-sections run along +Z.
  plate(
    hex: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    depth: number,
    radius: number,
  ) {
    const r = Math.min(w * 0.46, h * 0.46, radius);
    const lip = Math.min(r * 0.55, depth * 0.38, 0.028);
    const mesh = this.data,
      color = rgb(hex);
    const steps = 4,
      count = steps * 4;
    for (const side of [-1, 1]) {
      const start = mesh.positions.length / 3;
      for (const [inset, offset, tilt] of [
        [lip, 0, 1],
        [0, lip, 0.36],
        [0, depth / 2, 0],
      ]) {
        for (let i = 0; i < count; i++) {
          const k = Math.floor(i / steps),
            a = ((k + (i % steps) / (steps - 1)) * Math.PI) / 2;
          const co = Math.cos(a),
            si = Math.sin(a);
          const u = (k === 0 || k === 3 ? 1 : -1) * (w * 0.5 - r) + (r - inset) * co;
          const v = (k < 2 ? 1 : -1) * (h * 0.5 - r) + (r - inset) * si;
          const idx = mesh.positions.length / 3,
            next = i + 1 === count ? idx + 1 - count : idx + 1;
          mesh.positions.push(x + u, y + v, z + side * (depth / 2 - offset));
          mesh.normals.push((1 - tilt) * co, (1 - tilt) * si, side * tilt);
          mesh.colors.push(...color);
          mesh.uvs.push(0.5 + u / w, 0.5 - v / h);
          if (!offset) {
            if (i > 0 && i < count - 1) mesh.indices.push(start, idx, next);
          } else mesh.indices.push(idx - count, next - count, idx, next - count, next, idx);
        }
      }
    }
  }
  stripe(color: string, path: V[], r: number) {
    this.cord(color, path, [r], 6);
  }
}
