import { V, clamp, add, mul, rad, sub, unit } from './Geometry';
import { position, spacing } from './Crops';

// The west gate and house are fixed to the first row, even after expansion.
export const gateX = position(0).x - spacing * 0.73,
  gateZ = 2.4,
  gateHalf = 2.5;
export const hut: V = [7.45, 0, position(0).z - spacing * 0.73 - 6.2];
export const pond: V = [-50.8, 0, 20.6],
  bankRadius = 20,
  dockAngle = 2.23;
export const grazingRadii = [0.55, 1.04, 1.22];
export const shelter: V = [-44.1, 0, -15.31];
export const drinking: V = [-45.23, 0, -7.6];
export const shore: V = add(pond, rad(dockAngle, bankRadius + 0.61));
export const deck: V = add(pond, rad(dockAngle, bankRadius - 1.52));
export const fieldEntry: V = [-30.13, 0, 0.66];
export const paddock = {
  left: pond[0] - bankRadius - 4.6,
  back: -18,
  right: gateX,
  front: pond[2] + bankRadius + 4.4,
};
export const bed: V = add(hut, [2.35, 0, -0.46]);
export type Area = 'orchard' | 'pasture' | 'pond' | 'cabin';

function clearBox(p: V, c: V, w: number, d: number, r: number) {
  const dx = p[0] - c[0],
    dz = p[2] - c[2];
  const x = w + r - Math.abs(dx),
    z = d + r - Math.abs(dz);
  if (x > 0 && z > 0) {
    if (x < z) p[0] += (dx >= 0 ? 1 : -1) * x;
    else p[2] += (dz >= 0 ? 1 : -1) * z;
  }
}
export function clearCircle(p: V, c: V, r: number): V {
  const x = p[0] - c[0],
    z = p[2] - c[2],
    d = Math.hypot(x, z);
  return d >= r ? p : [c[0] + (d ? x / d : 1) * r, p[1], c[2] + (d ? z / d : 0) * r];
}
export function inCabin(point: V, r: number): V {
  const p: V = [
    clamp(point[0], hut[0] - 3.92 + r, hut[0] + 3.92 - r),
    0,
    clamp(point[2], hut[2] - 2.75 + r, hut[2] + 2.75 - r),
  ];
  clearBox(p, bed, 0.84, 1.27, r);
  clearBox(p, add(hut, [-2.34, 0, 1.88]), 1.12, 0.53, r);
  clearBox(p, add(hut, [-2.44, 0, -2.26]), 1.27, 0.39, r);
  return p;
}
export function afloat(point: V): V {
  const offset = sub(point, pond);
  offset[1] = 0;
  const radius = bankRadius - 1.48;
  return Math.hypot(offset[0], offset[2]) > radius
    ? add(pond, mul(unit(offset), radius))
    : add(pond, offset);
}
export function onPasture(point: V, r: number): V {
  const b = paddock;
  const p: V = [
    clamp(point[0], b.left + 0.14 + r, b.right - 0.14 - r),
    point[1],
    clamp(point[2], b.back + 0.14 + r, b.front - 0.14 - r),
  ];
  // Project to the nearest open side. The back lane and the gap between
  // the trough and the shed become impassable for a wide mount.
  const bumper = (c: V, w: number, d: number, minZ: number) => {
    const left = c[0] - w - r,
      right = c[0] + w + r,
      back = c[2] - d - r,
      front = c[2] + d + r;
    if (p[0] <= left || p[0] >= right || p[2] <= back || p[2] >= front) return;
    const dx = left >= b.left + 0.14 + r && p[0] - left < right - p[0] ? left - p[0] : right - p[0];
    const dz = back >= minZ && p[2] - back < front - p[2] ? back - p[2] : front - p[2];
    if (Math.abs(dx) < Math.abs(dz)) p[0] += dx;
    else p[2] += dz;
  };
  bumper(shelter, 3.62, 2, b.back + 0.14 + r);
  bumper(drinking, 0.37, 3.58, shelter[2] + 2 + r);
  return clearCircle(p, pond, bankRadius + 0.12 + r);
}
export function gatePass(p: V, r: number) {
  return Math.abs(p[0] - gateX) < r + 0.16 && Math.abs(p[2] - gateZ) < gateHalf - r - 0.09;
}
export function west(p: V) {
  return p[0] < gateX;
}
