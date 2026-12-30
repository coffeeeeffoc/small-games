import { terrainHeight, obstacleHeight, WATER_LEVEL, FLIGHT_CEILING } from './terrain.ts';
type Point = { x: number; y: number; z: number };
type Pose = Point & { yaw: number; pitch: number; roll: number };
// Metres, matching art/falcon-manifest.json: centre, wings, nose, tailplanes and engine underside.
export const AIRFRAME_SAMPLES = [
  [0, -1.1, 0],
  [-10.625, 0.05, 4.9],
  [10.625, 0.05, 4.9],
  [0, 0, -14.15],
  [-5.3, -0.06, 7.8],
  [5.3, -0.06, 7.8],
  [-1.18, -1.1, 9.15],
  [1.18, -1.1, 9.15],
] as const;
export const surfaceHeight = (x: number, z: number) =>
  Math.max(WATER_LEVEL, terrainHeight(x, z), obstacleHeight(x, z));

export const GATE_RADIUS = 138;
export type SupplyGate = Point & { kind: 'arm' | 'repair'; yaw: number };
// Both rings lie in the same vertical plane. Never place a choice in a ridge,
// or beyond the climb envelope. Try a shorter route if a mountain cuts it off.
export function supplyGates(p: Pose, highLeft: boolean): SupplyGate[] {
  const sn = Math.sin(p.yaw),
    c = Math.cos(p.yaw);
  for (const forward of [1540, 1240, 980]) {
    const gates: SupplyGate[] = [];
    for (const sign of [1, -1]) {
      const side = sign * (highLeft ? -1 : 1) * forward * 0.25;
      const dx = sn * forward + c * side,
        dz = -c * forward + sn * side;
      const y = p.y + sign * Math.min(260, forward * 0.18);
      if (y + GATE_RADIUS >= FLIGHT_CEILING) break;
      let clear = true;
      for (let i = 1; i <= 24 && clear; i++) {
        const t = i / 24;
        const x = p.x + dx * t,
          z = p.z + dz * t;
        for (const offset of [-GATE_RADIUS, 0, GATE_RADIUS]) {
          if (
            surfaceHeight(x + c * offset * t, z + sn * offset * t) + 45 + GATE_RADIUS * t >
            p.y + (y - p.y) * t
          ) {
            clear = false;
            break;
          }
        }
      }
      if (!clear) break;
      gates.push({ x: p.x + dx, y, z: p.z + dz, kind: sign > 0 ? 'arm' : 'repair', yaw: p.yaw });
    }
    if (gates.length === 2) return gates;
  }
  return [];
}
export function gateDistance(g: SupplyGate, p: Point) {
  return (g.x - p.x) * Math.sin(g.yaw) - (g.z - p.z) * Math.cos(g.yaw);
}
export function crossesGate(g: SupplyGate, before: Point, after: Point) {
  const a = gateDistance(g, before),
    b = gateDistance(g, after);
  if (a <= 0 || b > 0) return false;
  const t = a / (a - b);
  return (
    Math.hypot(
      before.x + (after.x - before.x) * t - g.x,
      before.y + (after.y - before.y) * t - g.y,
      before.z + (after.z - before.z) * t - g.z,
    ) <= GATE_RADIUS
  );
}
// Bank about the aircraft's own longitudinal axis. Cocos' default Euler order
// rolls an already pitched nose sideways, away from the flight path.
export function airframeRotation(p: Pose) {
  const sx = Math.sin(p.pitch / 2),
    cx = Math.cos(p.pitch / 2);
  const sy = Math.sin(-p.yaw / 2),
    cy = Math.cos(p.yaw / 2);
  const sz = Math.sin(p.roll / 2),
    cz = Math.cos(p.roll / 2);
  return {
    x: sx * cy * cz + cx * sy * sz,
    y: cx * sy * cz - sx * cy * sz,
    z: cx * cy * sz - sx * sy * cz,
    w: cx * cy * cz + sx * sy * sz,
  };
}
export function airframeSamples(
  p: Pose,
  samples: readonly (readonly number[])[] = AIRFRAME_SAMPLES,
): Point[] {
  const cp = Math.cos(p.pitch),
    sp = Math.sin(p.pitch),
    cr = Math.cos(p.roll),
    sr = Math.sin(p.roll);
  const cy = Math.cos(p.yaw),
    sy = Math.sin(p.yaw);
  return samples.map(([x, y, z]) => {
    const rx = x * cr - y * sr,
      ry = x * sr + y * cr,
      pz = ry * sp + z * cp;
    return { x: p.x + rx * cy - pz * sy, y: p.y + ry * cp - z * sp, z: p.z + rx * sy + pz * cy };
  });
}
export function airframeFloor(p: Pose, samples: readonly (readonly number[])[] = AIRFRAME_SAMPLES) {
  let floor = surfaceHeight(p.x, p.z) + 1.1;
  for (const point of airframeSamples(p, samples))
    floor = Math.max(floor, surfaceHeight(point.x, point.z) + 0.35 - (point.y - p.y));
  return floor;
}
export function airframeContact(
  before: Pose,
  after: Pose,
  samples: readonly (readonly number[])[] = AIRFRAME_SAMPLES,
) {
  const travel = Math.hypot(after.x - before.x, after.y - before.y, after.z - before.z);
  const yaw = Math.atan2(Math.sin(after.yaw - before.yaw), Math.cos(after.yaw - before.yaw));
  const steps = Math.max(
    1,
    Math.ceil(
      (travel +
        15 *
          (Math.abs(yaw) +
            Math.abs(after.roll - before.roll) +
            Math.abs(after.pitch - before.pitch))) /
        4,
    ),
  );
  const at = (t: number): Pose => ({
    x: before.x + (after.x - before.x) * t,
    y: before.y + (after.y - before.y) * t,
    z: before.z + (after.z - before.z) * t,
    yaw: before.yaw + yaw * t,
    pitch: before.pitch + (after.pitch - before.pitch) * t,
    roll: before.roll + (after.roll - before.roll) * t,
  });
  for (let i = 0; i <= steps; i++) {
    const pose = at(i / steps);
    if (pose.y > airframeFloor(pose, samples)) continue;
    let lo = Math.max(0, (i - 1) / steps),
      hi = i / steps;
    for (let j = 0; j < 8; j++) {
      const mid = (lo + hi) / 2,
        p = at(mid);
      if (p.y <= airframeFloor(p, samples)) hi = mid;
      else lo = mid;
    }
    return at(lo);
  }
  return null;
}
export function cameraView(p: Pose, menu: boolean, tick: number) {
  const d = {
    x: Math.sin(p.yaw) * Math.cos(p.pitch),
    y: Math.sin(p.pitch),
    z: -Math.cos(p.yaw) * Math.cos(p.pitch),
  };
  // A local offset keeps the fuselage and the horizon readable through a dive
  // or a pull-up. The camera can still shorten the boom near ridges.
  const up = {
    x: -Math.sin(p.yaw) * d.y,
    y: Math.cos(p.pitch),
    z: Math.cos(p.yaw) * d.y,
  };
  // Ease the chase camera up after clearing the summits, so the valley
  // remains visible beyond the nose when cruising over the clouds.
  const t = Math.max(0, Math.min(1, (p.y - 2050) / 6050));
  const overlook = t * t * (3 - 2 * t) * (1 - d.y * d.y);
  const lift = 18 + Math.sin(tick * 0.13) * 0.09 + Math.max(0, d.y) * 5 + 12 * overlook;
  const boom = 58 + 16 * overlook;
  const trim = 7 + d.y * 10 + 10 * overlook;
  const desired = menu
    ? { x: p.x - 28, y: p.y + 18, z: p.z + 34 }
    : {
        x: p.x - d.x * boom + up.x * lift,
        y: p.y - d.y * boom + up.y * lift,
        z: p.z - d.z * boom + up.z * lift,
      };
  const target = menu
    ? { x: p.x - 8, y: p.y + 14, z: p.z - 10 }
    : {
        x: p.x + d.x * 150 - up.x * trim,
        y: p.y + d.y * 150 - up.y * trim,
        z: p.z + d.z * 150 - up.z * trim,
      };
  const focus = { x: p.x, y: p.y + (menu ? 12 : 4), z: p.z };
  let position = desired;
  for (const fraction of [1, 0.75, 0.5, 0.3]) {
    position = {
      x: focus.x + (desired.x - focus.x) * fraction,
      y: focus.y + (desired.y - focus.y) * fraction,
      z: focus.z + (desired.z - focus.z) * fraction,
    };
    position.y = Math.max(position.y, surfaceHeight(position.x, position.z) + 6);
    let clear = true;
    for (let i = 1; i < 10; i++) {
      const t = i / 10,
        x = focus.x + (position.x - focus.x) * t,
        z = focus.z + (position.z - focus.z) * t;
      if (focus.y + (position.y - focus.y) * t < surfaceHeight(x, z) + 2) {
        clear = false;
        break;
      }
    }
    if (clear) break;
  }
  return { position, target };
}
