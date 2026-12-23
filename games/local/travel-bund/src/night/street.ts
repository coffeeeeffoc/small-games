import type { Footwork } from './gait.ts';

export type P = [number, number, number];
export type Lens = {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
  zoom: number;
  lift?: number;
};
// Top face of the wooden slats on the promenade benches.
export const benchTop = 0.49 + 0.067 * 0.5;
export const white: P = [1, 1, 1],
  iron: P = [0.087, 0.091, 0.117],
  granite: P = [0.39, 0.33, 0.31],
  brass: P = [0.87, 0.54, 0.24],
  ebony: P = [0.26, 0.128, 0.08];
export const scale = (c: P, f: number): P => [c[0] * f, c[1] * f, c[2] * f];
const glow: P = [1, 0.58, 0.19];
const tau = Math.PI * 2;
export class Geometry {
  // One reusable WebGL vertex stream per pass. Resetting the cursor keeps
  // the high-water allocation, including when an entire crowd turns into view.
  private storage = new Float32Array(9 * 1024);
  private used = 0;
  offset = 0;
  get values() {
    return this.storage.subarray(0, this.used);
  }
  reset() {
    this.used = 0;
    this.offset = 0;
  }
  private reserve() {
    const next = new Float32Array(this.storage.length * 2);
    next.set(this.storage);
    this.storage = next;
  }
  vertex(
    x: number,
    y: number,
    z: number,
    r: number,
    g: number,
    b: number,
    u: number,
    v: number,
    kind: number,
  ) {
    const i = this.used;
    if (i === this.storage.length) this.reserve();
    const out = this.storage;
    out[i] = x;
    out[i + 1] = y;
    out[i + 2] = z;
    out[i + 3] = r;
    out[i + 4] = g;
    out[i + 5] = b;
    out[i + 6] = u;
    out[i + 7] = v;
    out[i + 8] = kind;
    this.used += 9;
  }
  vertices(...rows: number[][]) {
    for (const row of rows) {
      if (this.used === this.storage.length) this.reserve();
      this.storage.set(row, this.used);
      this.used += 9;
    }
  }
  quad(a: P, b: P, c: P, d: P, col: P, kind = 0, left = 0, right = 1, top = 0, bot = 1) {
    const add = (p: P, u: number, v: number) =>
      this.vertex(p[0], p[1] + this.offset, p[2], col[0], col[1], col[2], u, v, kind);
    add(a, left, top);
    add(b, right, top);
    add(c, right, bot);
    add(c, right, bot);
    add(d, left, bot);
    add(a, left, top);
  }
  box(x: number, y: number, z: number, w: number, h: number, l: number, c: P) {
    const a = x - w * 0.5,
      b = x + w * 0.5,
      q = y + h * 0.5,
      k = y - h * 0.5,
      r = z - l * 0.5,
      s = z + l * 0.5;
    this.quad([a, q, r], [b, q, r], [b, q, s], [a, q, s], scale(c, 1.46), 0, 0, w, 0, l);
    this.quad([a, q, r], [b, q, r], [b, k, r], [a, k, r], scale(c, 0.66), 0, 0, w, 0, h);
    this.quad([a, q, s], [b, q, s], [b, k, s], [a, k, s], scale(c, 0.92), 0, 0, w, 0, h);
    this.quad([a, q, r], [a, q, s], [a, k, s], [a, k, r], c, 0, 0, l, 0, h);
    this.quad([b, q, r], [b, q, s], [b, k, s], [b, k, r], scale(c, 0.71), 0, 0, l, 0, h);
    this.quad([a, k, r], [b, k, r], [b, k, s], [a, k, s], scale(c, 0.32));
  }
  ring(x: number, z: number, y: number, hi: number, r: number, r2: number, c: P, n = 8) {
    const pt = (a: number, h: number, radius: number): P => [
      x + Math.cos(a) * radius,
      h,
      z + Math.sin(a) * radius,
    ];
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * tau) / n,
        b = ((i + 1.5) * tau) / n;
      const shine = 0.75 + 0.27 * Math.cos(a * 2) + 0.33 * Math.pow(Math.max(0, Math.sin(a)), 8);
      this.quad(pt(a, y, r), pt(b, y, r), pt(b, hi, r2), pt(a, hi, r2), scale(c, shine), 6);
    }
  }
  shade(x: number, z: number, w: number, l: number) {
    this.quad(
      [x - w, 0.013, z - l],
      [x + w, 0.013, z - l],
      [x + w, 0.013, z + l],
      [x - w, 0.013, z + l],
      [0.01, 0.01, 0.03],
      4,
    );
  }
  billboard(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    cam: Lens,
    c: P,
    kind: number,
    u = 0,
    v = 1,
  ) {
    const yaw = Math.atan2(z - cam.z, x - cam.x);
    const dx = -Math.sin(yaw) * w * 0.5,
      dz = Math.cos(yaw) * w * 0.5;
    this.quad(
      [x - dx, y + h, z - dz],
      [x + dx, y + h, z + dz],
      [x + dx, y, z + dz],
      [x - dx, y, z - dz],
      c,
      kind,
      u,
      v,
    );
  }
  // A beam has a full section even when viewed end-on or from the bridge deck.
  beam(a: P, b: P, w: number, col: P, depth = w, material = 0) {
    const [dx, dy, dz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const h = Math.hypot(dx, dz),
      l = Math.hypot(h, dy);
    if (l < 0.0001) return;
    const c = h ? dx / h : 1,
      s = h ? dz / h : 0;
    const pt = (p: P, i: number, j: number): P => [
      p[0] - (i * s * w) / 2 - (j * c * dy * depth) / (2 * l),
      p[1] + (h * j * depth) / (2 * l),
      p[2] + (i * c * w) / 2 - (j * s * dy * depth) / (2 * l),
    ];
    for (const t of [-1, 1]) {
      this.quad(
        pt(a, t, 1),
        pt(b, t, 1),
        pt(b, t, -1),
        pt(a, t, -1),
        scale(col, t > 0 ? 0.73 : 0.94),
        material,
        0,
        l,
        0,
        material === 20 ? 1 : depth,
      );
      this.quad(
        pt(a, 1, t),
        pt(b, 1, t),
        pt(b, -1, t),
        pt(a, -1, t),
        scale(col, t > 0 ? 1.27 : 0.42),
        material,
        0,
        l,
        0,
        material === 20 ? 1 : w,
      );
    }
  }
  disc(x: number, y: number, z: number, rx: number, rz: number, color: P, kind: number) {
    this.quad(
      [x - rx, y, z - rz],
      [x + rx, y, z - rz],
      [x + rx, y, z + rz],
      [x - rx, y, z + rz],
      color,
      kind,
    );
  }
  lamp(x: number, z: number, detailed = true) {
    const iron: P = [0.12, 0.11, 0.126],
      gold: P = [0.69, 0.41, 0.16];
    const sides = detailed ? 6 : 4;
    this.ring(x, z, 0, 0.24, 0.247, 0.21, iron, sides);
    this.ring(x, z, 0.24, 1.06, 0.16, 0.106, iron, sides);
    this.ring(x, z, 1.06, 3.48, 0.09, 0.055, iron, sides);
    this.ring(x, z, 3.48, 3.67, 0.06, 0.209, gold, sides);
    this.ring(x, z, 3.67, 4.14, 0.189, 0.249, [1.75, 1.4, 0.88], sides);
    this.ring(x, z, 4.14, 4.35, 0.32, 0.054, iron, sides);
    if (detailed) {
      this.ring(x, z, 4.35, 4.51, 0.077, 0.007, gold, 6);
      this.ring(x, z, 0.24, 0.36, 0.215, 0.167, gold, 6);
      this.ring(x, z, 1.02, 1.11, 0.15, 0.12, gold, 6);
      for (let i = 0; i < 6; i++) {
        const u = ((i + 0.5) * tau) / 6,
          c = Math.cos(u),
          s = Math.sin(u);
        const v = (j: number, r: number, y: number): P => [x + c * r - s * j, y, z + s * r + c * j];
        this.quad(
          v(0.014, 0.192, 3.67),
          v(-0.014, 0.192, 3.67),
          v(-0.014, 0.253, 4.14),
          v(0.014, 0.253, 4.14),
          iron,
        );
      }
    }
  }
}
export type Point = { x: number; z: number };
export type Way = {
  a: Point;
  b: Point;
  type: string;
  radius: number;
  length: number;
  dx: number;
  dz: number;
};
export const xyz = (p: Point, y: number): P => [p.x, y, p.z];
export const shift = (p: Point, x: number, z: number): Point => ({ x: p.x + x, z: p.z + z });
export type Walker = Point & {
  yaw: number;
  id: number;
  metres: number;
  bag?: number;
  coat?: number;
  reverse?: boolean;
  ghost?: boolean;
  passing?: boolean;
  idle?: boolean;
  companion?: number;
  overlook?: boolean;
  seated?: boolean;
  pace?: number;
  feet?: Footwork;
  lookBack?: number;
  sprint?: boolean;
};
export type Prop = Point & {
  kind: string;
  paint?: number;
  yaw?: number;
  turned?: boolean;
  angle?: number;
  variation?: number;
  altitude?: number;
};
export type EventLayer = {
  clearStage?: boolean;
  glance?: number;
  sprint?: boolean;
  people?: Walker[];
  props?: Prop[];
  route?: Point[];
  anomaly?: string;
  time?: number;
  focus?: Point;
  loading?: boolean;
};
export const copper = brass,
  timber = ebony,
  stone = granite,
  steel = iron,
  amber = glow;
