import { footLevel } from './furniture.ts';
import { bridgeSide, bridgeCos, bridgeSin, onDeck } from './bridge.ts';
import { lamps, parkLights, streetLights, paths } from './trail.mjs';
import type { Geometry, P, Point, Way } from './street.ts';

type Source = Point & { reach: number; power: number };
const cells = new Map<number, Source[]>();
const key = (x: number, z: number) => Math.floor(x / 10) * 4096 + Math.floor(z / 10);
function source(p: Point, reach: number, power: number) {
  const light = { x: p.x, z: p.z, reach: 1 / (reach * reach), power };
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const k = key(p.x + 10 * i, p.z + 10 * j);
      if (!cells.has(k)) cells.set(k, []);
      cells.get(k)!.push(light);
    }
}
for (const p of [...lamps, ...parkLights, ...streetLights]) source(p, 8.6, 1.22);
// Shop windows reach across the pavement between street lamps. The bridge
// has a continuous strip on the truss side. Use the same light for the
// portrait, clothing, and projected silhouette, independent of the camera.
for (const w of paths as Way[])
  if (w.type === 'pedestrian') {
    const n = Math.ceil(w.length / 5.6);
    for (let i = 0; i < n; i++)
      for (const sign of [-1, 1]) {
        const t = (i + 0.5) / n,
          b = (sign * 5.7) / w.length;
        source({ x: w.a.x + t * w.dx - w.dz * b, z: w.a.z + t * w.dz + w.dx * b }, 10, 0.72);
      }
  }
export function illumination(p: Point) {
  if (onDeck(p)) {
    const across = bridgeSide(p.x, p.z);
    const side = across < 0 ? 0 : Math.PI;
    return {
      strength: 0.92 - 0.098 * Math.max(0, Math.abs(across) - 7),
      yaw: Math.atan2(bridgeCos, -bridgeSin) + side,
      reach: 1.38,
    };
  }
  let x = -0.47,
    z = -0.28,
    power = 0,
    distance = 0;
  for (const q of cells.get(key(p.x, p.z)) ?? []) {
    const dx = q.x - p.x,
      dz = q.z - p.z,
      dd = dx * dx + dz * dz;
    const f = 1 - dd * q.reach;
    if (f <= 0) continue;
    const intensity = f * f * q.power;
    x += dx * intensity;
    z += dz * intensity;
    power += intensity;
    distance += dd * intensity;
  }
  const strength = Math.min(1, 0.24 + 0.91 * power);
  // Directly underneath a lamp the silhouette shortens. With two opposing
  // lights it collapses into the contact patch instead of snapping 180°.
  const reach =
    (0.71 + 0.142 * Math.sqrt(distance / (0.36 + power))) * Math.min(1.45, Math.hypot(x, z) * 1.9);
  return { strength, yaw: Math.atan2(z, x), reach };
}
export type Lighting = ReturnType<typeof illumination>;
const dark: P = [0.022, 0.023, 0.045];
// A few tapered penumbras in the existing decal pass, no shadow render
// target. Follow the actual grade on both halves of the pedestrian deck.
export function silhouette(
  g: Geometry,
  p: Point,
  light: Lighting,
  y: number,
  size: number,
  build: number,
  seated: boolean,
  detail: number,
) {
  const h = light.reach * size * (seated ? 0.56 : 1);
  const x = -Math.cos(light.yaw),
    z = -Math.sin(light.yaw);
  const density = 0.18 + 0.21 * light.strength;
  // Long shadows can cross the last paving slab or the crown of a
  // bridge. Sample the receiver at its corners, not along a flat billboard.
  const base = footLevel(p);
  const pt = (dx: number, dz: number): P => {
    const x = p.x + dx,
      z = p.z + dz;
    const offset = footLevel({ x, z }) - base;
    return [x, y + (Math.abs(offset) < 0.24 ? offset : 0), z];
  };
  const line = (
    ax: number,
    az: number,
    bx: number,
    bz: number,
    width: number,
    spread: number,
    opacity: number,
  ) => {
    const dx = bx - ax,
      dz = bz - az,
      f = 1 / Math.sqrt(dx * dx + dz * dz + 0.000001);
    const u = -dz * f,
      v = dx * f;
    g.quad(
      pt(ax - u * width, az - v * width),
      pt(ax + u * width, az + v * width),
      pt(bx + u * spread, bz + v * spread),
      pt(bx - u * spread, bz - v * spread),
      dark,
      55 + opacity,
    );
  };
  const width = size * build;
  const q = 0.39 * width;
  g.quad(pt(-q, -q), pt(q, -q), pt(q, q), pt(-q, q), dark, 25.36);
  if (h < 0.045) return;
  line(
    x * h * 0.13,
    z * h * 0.13,
    x * h * 1.14,
    z * h * 1.14,
    0.325 * width,
    0.53 * width,
    density,
  );
  if (detail >= 2) return;
  line(
    x * h * 0.79,
    z * h * 0.79,
    x * h * 1.26,
    z * h * 1.26,
    0.225 * size,
    0.26 * size,
    density * 0.7,
  );
  return (fx: number, fz: number, weight: number) => {
    const a = fx - p.x,
      b = fz - p.z;
    line(
      a - x * 0.135,
      b - z * 0.135,
      a * 0.21 + x * h * 0.63,
      b * 0.21 + z * h * 0.63,
      0.132 * size,
      0.277 * size,
      density * weight,
    );
  };
}
