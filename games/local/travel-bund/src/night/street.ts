// @ts-ignore Pure module shared with the competition service.
import { lights, benches, people, ferry, gull, riverEnd } from './trail.mjs';
import { pedestrians } from './pedestrians.ts';
export type P = [number, number, number];
export type Lens = { x: number; z: number; yaw: number; pitch: number; zoom: number };
const white: P = [1, 1, 1],
  iron: P = [0.087, 0.091, 0.117],
  granite: P = [0.39, 0.33, 0.31],
  brass: P = [0.87, 0.54, 0.24],
  ebony: P = [0.26, 0.128, 0.08];
const scale = (c: P, f: number): P => [c[0] * f, c[1] * f, c[2] * f];
const glow: P = [1, 0.58, 0.19];
const tau = Math.PI * 2;
export class Geometry {
  values: number[] = [];
  quad(a: P, b: P, c: P, d: P, col: P, kind = 0, left = 0, right = 1, top = 0, bot = 1) {
    const add = (p: P, u: number, v: number) =>
      this.values.push(p[0], p[1], p[2], col[0], col[1], col[2], u, v, kind);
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
  lamp(x: number, z: number) {
    this.shade(x, z, 0.63, 0.59);
    const metal: P = [0.126, 0.114, 0.106];
    this.box(x, 0.11, z, 0.43, 0.22, 0.43, metal);
    for (const [y, hi, r, r2, c] of [
      [0.22, 0.28, 0.245, 0.217, brass],
      [0.28, 0.4, 0.212, 0.142, metal],
      [0.4, 0.91, 0.14, 0.102, metal],
      [0.91, 0.955, 0.122, 0.122, brass],
      [0.955, 1.04, 0.115, 0.074, iron],
      [1.04, 3.26, 0.077, 0.051, metal],
      [3.23, 3.28, 0.084, 0.084, brass],
      [3.28, 3.4, 0.085, 0.16, metal],
      [3.4, 3.44, 0.19, 0.19, brass],
      [3.44, 3.94, 0.156, 0.253, [1.85, 1.5, 0.98]],
      [3.94, 3.99, 0.3, 0.3, metal],
      [3.99, 4.16, 0.276, 0.06, iron],
      [4.16, 4.3, 0.065, 0.006, brass],
    ] as [number, number, number, number, P][])
      this.ring(x, z, y, hi, r, r2, c);
    for (let i = 0; i < 8; i++) {
      const a = ((i + 0.5) * tau) / 8,
        dx = Math.cos(a),
        dz = Math.sin(a);
      const stem = (r: number, w: number, y: number): P => [
        x + dx * r - w * dz,
        y,
        z + dz * r + dx * w,
      ];
      this.quad(
        stem(0.16, 0.012, 3.44),
        stem(0.16, -0.012, 3.44),
        stem(0.257, -0.012, 3.94),
        stem(0.257, 0.012, 3.94),
        iron,
      );
    }
  }
}

export function street() {
  const g = new Geometry();
  // Dark granite piers, inset railing and a polished bronze grab rail.
  function rail(x: number, z: number, len: number, across = false) {
    const b = (v: number, y: number, depth: number, h: number, l: number, c: P) =>
      across ? g.box(x + v, y, z, l, h, depth, c) : g.box(x, y, z + v, depth, h, l, c);
    b(len / 2, 0.115, 0.43, 0.23, len, granite);
    b(len / 2, 0.282, 0.47, 0.105, len, scale(granite, 1.15));
    b(len / 2, 0.38, 0.062, 0.052, len, iron);
    b(len / 2, 0.91, 0.065, 0.062, len, iron);
    b(len / 2, 1.044, 0.126, 0.082, len, scale(brass, 0.66));
    b(len / 2, 1.088, 0.073, 0.008, len, brass);
    for (let i = 0; i < len; i += 3) {
      b(i, 0.68, 0.335, 0.893, 0.33, granite);
      b(i, 1.11, 0.406, 0.085, 0.41, scale(granite, 1.11));
      b(i, 0.946, 0.34, 0.024, 0.35, scale(brass, 0.58));
      for (let j = 1; j <= 9; j++) b(i + j * 0.3, 0.69, 0.036, 0.66, 0.033, iron);
    }
  }
  rail(0, riverEnd, 369);
  rail(-105, riverEnd, 105, true);
  rail(-15, riverEnd, 369);
  for (const z of lights) {
    g.lamp(-0.57, z);
    g.lamp(-14, z + 7);
  }
  for (let i = 0; i < 16; i++) g.lamp(-54, 150 - i * 24);
  for (const z of benches) {
    g.shade(-12.9, z, 1.05, 1.9);
    for (const k of [-0.91, 0.91]) {
      for (const x of [-13.14, -12.65]) g.box(x, 0.225, z + k, 0.07, 0.45, 0.095, iron);
      g.box(-13.19, 0.49, z + k, 0.065, 0.93, 0.07, iron);
      g.box(-12.91, 0.432, z + k, 0.72, 0.052, 0.09, iron);
    }
    for (let k = 0; k < 5; k++) g.box(-13.14 + k * 0.118, 0.48, z, 0.107, 0.044, 2.39, ebony);
    for (let k = 0; k < 3; k++) g.box(-13.13, 0.61 + k * 0.124, z, 0.045, 0.11, 2.39, ebony);
  }
  for (const [x, z] of people) g.shade(x, z, 0.73, 0.52);
  return g;
}
// The width and height of each vehicle are measured from its own area of
// the sheet. The two directions stay in different lanes. Only the sparkles
// face the viewer, the vehicle sides stay parallel to Zhongshan Road.
const vehicles = [
  [0, 0.428, 0, 1, 12.4, 3.52],
  [0.432, 0.714, 0.24, 0.75, 4.81, 1.78],
  [0.73, 1, 0.21, 0.774, 5.18, 1.63],
];
function traffic(g: Geometry, cam: Lens, t: number) {
  for (let lane = 0; lane < 3; lane++) {
    const dir = lane === 2 ? 1 : -1,
      speed = lane === 0 ? 7.7 : lane === 1 ? 9.3 : 8.9;
    for (let i = 0; i < 9; i++) {
      const z = ((((i * 61 + lane * 169 - 53 + t * speed * dir) % 549) + 549) % 549) - 182;
      // Beyond the northern corner the avenue bends away behind the trees.
      const x = -32 - lane * 6 - Math.max(0, -z - 138) ** 2 * 0.04;
      if (x < -104) continue;
      const type = lane === 0 && i % 3 === 0 ? 0 : 1 + ((i + lane) % 2);
      const [top, bottom, left, right, len, h] = vehicles[type];
      const a = z - (dir * len) / 2,
        b = z + (dir * len) / 2;
      g.shade(x, z, 2, len * 0.65);
      g.quad(
        [x, h, a],
        [x, h, b],
        [x, 0.02, b],
        [x, 0.02, a],
        [0.87, 0.87, 0.93],
        8,
        left,
        right,
        top,
        bottom,
      );
      const warm: P = [1, 0.87, 0.56],
        red: P = [1, 0.088, 0.023];
      g.billboard(x + 0.17, 0.53 - 1.18, b - dir * 0.29, 2.35, 2.35, cam, warm, 5);
      g.billboard(x + 0.13, 0.61 - 0.71, a + dir * 0.14, 1.42, 1.42, cam, red, 5);
      const glow = (p: number, c: P, width: number) => {
        g.quad(
          [x - 1.4, 0.024, p - width],
          [x + 2, 0.024, p - width],
          [x + 2, 0.024, p + width],
          [x - 1.4, 0.024, p + width],
          c,
          4,
        );
      };
      glow(b + dir * 1.95, scale(warm, 0.83), 4.36);
      glow(a, scale(red, 0.87), 1.25);
    }
  }
}
export function moving(g: Geometry, cam: Lens, t: number, span: number[]) {
  g.values.length = 0;
  traffic(g, cam, t);
  pedestrians(g, cam, t, span);
  const [fx, , fz] = ferry(t);
  const flip = Math.cos(t * 0.056 - 0.72) < 0;
  // The hull follows the river, not the camera. Below it a narrow strip of foam breaks the reflection.
  g.quad(
    [fx, 9.12, fz - 17],
    [fx, 9.12, fz + 17],
    [fx, -2.98, fz + 17],
    [fx, -2.98, fz - 17],
    white,
    2,
    flip ? 1 : 0,
    flip ? 0 : 1,
  );
  for (let i = 0; i < 15; i++) {
    const z = fz + (flip ? 1 : -1) * (14 + ((i + t * 4) % 15));
    g.quad(
      [fx - 1, -2.95, z - 3],
      [fx + 1, -2.95, z - 3],
      [fx + 1, -2.95, z + 3],
      [fx - 1, -2.95, z + 3],
      [0.37, 0.5, 0.56],
      4,
    );
  }
  // Wings articulate at the shoulder and wrist. The other two gulls trail the leader.
  const [gx, gy, gz] = gull(t);
  for (let i = 0; i < 3; i++) {
    const x = gx + i * 4.1,
      y = gy + i * 1.4,
      z = gz + i * 2.2,
      a = Math.sin(t * 5.4 + i * 0.67) * 0.55;
    g.quad(
      [x - 0.14, y + 0.038, z - 0.128],
      [x + 0.42, y + 0.09, z - 0.107],
      [x + 0.42, y + 0.09, z + 0.107],
      [x - 0.14, y + 0.038, z + 0.128],
      white,
      6,
    );
    g.quad(
      [x - 0.36, y + 0.052, z],
      [x - 0.18, y + 0.027, z - 0.089],
      [x - 0.18, y + 0.01, z + 0.089],
      [x - 0.36, y + 0.052, z + 0.01],
      [1, 0.71, 0.24],
      6,
    );
    g.ring(x - 0.142, z, y + 0.015, y + 0.131, 0.107, 0.048, white, 6);
    g.ring(x, z, y - 0.092, y, 0.04, 0.179, white, 6);
    g.ring(x, z, y, y + 0.087, 0.179, 0.04, white, 6);
    for (const dir of [-1, 1]) {
      const d = dir * 0.69,
        h = Math.cos(a) * d,
        k = Math.sin(a) * 0.61;
      g.quad(
        [x - 0.13, y, z],
        [x - 0.03, y + k, z + h],
        [x + 0.18, y + k, z + h],
        [x + 0.18, y, z],
        white,
        6,
      );
      const tip = y + k * 1.47 - 0.12;
      g.quad(
        [x - 0.03, y + k, z + h],
        [x + 0.064, tip, z + h + d * 0.68],
        [x + 0.23, tip, z + h + d * 0.68],
        [x + 0.18, y + k, z + h],
        white,
        6,
      );
      g.quad(
        [x + 0.064, tip, z + h + d * 0.68],
        [x + 0.245, tip - 0.084, z + h + d],
        [x + 0.27, tip - 0.085, z + h + d],
        [x + 0.23, tip, z + h + d * 0.68],
        [0.18, 0.22, 0.31],
        6,
      );
    }
  }
  const cuts = [0, 0.185, 0.348, 0.501, 0.671, 0.83, 1];
  for (const [x, z, i] of people) {
    const h = i === 5 ? 2.13 : 1.81;
    g.billboard(
      x,
      0,
      z,
      (cuts[i + 1] - cuts[i]) * h * 2.97,
      h,
      cam,
      [0.87, 0.86, 0.92],
      1,
      cuts[i],
      cuts[i + 1],
    );
  }
  for (let i = 0; i < 42; i++) {
    const z = 151 - i * 8.5,
      size = 5 + Math.sin(i * 76) * 1.4;
    const far = i % 3 === 0;
    g.billboard(far ? -75 : -24, 0, z, size, size, cam, [0.33, 0.39, 0.51], 3, i % 2, 1 - (i % 2));
    if (z < -133)
      g.billboard(-24, 0, z + 4, 6.17, 6.17, cam, [0.31, 0.43, 0.54], 3, 1 - (i % 2), i % 2);
  }
  for (const z of lights)
    for (const [x, p] of [
      [-0.57, z],
      [-14, z + 7],
    ]) {
      const d = Math.hypot(cam.x - x, cam.z - p),
        size = 2.35 + Math.min(2, d * 0.047);
      if (d > 0.36)
        g.billboard(
          x + ((cam.x - x) * 0.32) / d,
          3.67 - size / 2,
          p + ((cam.z - p) * 0.32) / d,
          size,
          size,
          cam,
          glow,
          5,
        );
    }
}
