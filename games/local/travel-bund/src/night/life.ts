import {
  Geometry,
  type Lens,
  type Point,
  type P,
  type Walker,
  type Way,
  type EventLayer,
  white,
  steel,
  copper,
  scale,
  xyz,
  shift,
} from './street.ts';

import { groveTrees } from './groves.ts';
import { pedestrians, bags } from './pedestrians.ts';
import {
  lamps,
  trees,
  streetLights,
  parkLights,
  seats,
  junctions,
  height,
  route,
  pathLength,
  along,
  zhongshan,
  distance,
  ferry,
  streetGrade,
  paths,
  nodes,
  clamp,
  projection,
} from './trail.mjs';
const planting = [...trees, ...groveTrees];
const vehicles = [
  [0, 0.428, 0, 1, 12.4, 3.52],
  [0.432, 0.714, 0.24, 0.75, 4.81, 1.78],
  [0.73, 1, 0.21, 0.774, 5.18, 1.63],
];
const circuits: [string, string, number][] = [
  ['landing', 'parkLook', 123],
  ['no1', 'beijingN', 46],
  ['parkGate', 'bull', 35],
  ['sichuan', 'nanjing', 56],
  ['henan', 'sichuan', 61],
  ['bridgeS', 'inn', 11],
  ['northRail', 'steps', 14],
  ['jiuN', 'gateS', 22],
  ['pierW', 'ferryRoad', 8],
  ['parkLook', 'stone', 13],
  ['suzhou', 'stone', 8],
  ['bank', 'bullView', 6],
  ['chen', 'view', 16],
  ['peace', 'chenN', 8],
  ['bridgeWest', 'gardenBridge', 5],
  ['view', 'northRail', 10],
  ['sichuan', 'peace', 17],
];
const loops = circuits.map(([start, end, count]) => {
  const line = route(start, end);
  return {
    line,
    count,
    length: pathLength(line),
    width:
      start === 'landing'
        ? 4.18
        : start === 'henan' || start === 'sichuan'
          ? 4.75
          : start.includes('bridge')
            ? 0.91
            : 2.25,
  };
});
// A little time at each end is spent slowing down and turning. The same
// smooth arc length drives feet and translation. Re-entering the frustum
// never restarts a gait or resets somebody's facing direction.
export function promenade(phase: number, length: number) {
  const brake = Math.min(0.86, length * 0.19);
  const span = length + brake;
  const back = phase > span;
  const d = back ? 2 * span - phase : phase;
  const pace = Math.min(1, Math.max(0, Math.min(d, span - d) / brake));
  const e = brake * pace * pace * 0.5;
  const at = d < brake ? e : span - d < brake ? length - e : d - brake * 0.5;
  const easing = (1 - pace) ** 2 * (1 + 2 * pace);
  const angle =
    (back ? Math.PI : 0) + (d < span * 0.5 ? -1 : 1) * (back ? -1 : 1) * Math.PI * 0.5 * easing;
  return { at, angle, pace, advance: back ? length * 2 - at : at };
}
function crowd(t: number, camera: Lens, span: number[], layer: EventLayer, flow: Traffic) {
  const walkers: Walker[] = [...(layer.people || [])],
    dx = Math.cos(camera.yaw),
    dz = Math.sin(camera.yaw);
  let id = 0;
  for (const { line, count, length, width } of loops) {
    const lap = 2 * (length + Math.min(0.86, length * 0.19));
    for (let j = 0; j < count; j++) {
      id++;
      // Some visitors are walking together. They keep a shared pace, but
      // their heads, arm swings, footfalls and personal space are independent.
      const pair = width > 1.6 && j % 9 < 2 && (j % 9 === 1 || j + 1 < count);
      const second = pair && j % 9 === 1 ? 1 : 0,
        leader = id - second;
      const v = 1.267 + 0.247 * Math.sin(leader * 31) - 0.109 * (pair ? 1 : 0);
      const seed = (j - second + 0.29 * Math.sin(leader * 8)) / count + 0.2005;
      const m = lap * seed + v * t + second * 0.164;
      const u = promenade(m % lap, length);
      const spread = width - (pair ? 0.582 : 0.132);
      const offset =
        Math.sin(leader * 3.73) * spread +
        (pair ? (second - 0.5) * 0.91 : 0) +
        0.109 * Math.sin(leader * 4.45 + t * 0.35);
      const p = along(line, u.at, offset, true);
      let x = p.x - camera.x,
        z = p.z - camera.z;
      const distance2 = x * x + z * z;
      if (distance2 < 16) {
        // Pick a passing side once on approach. Recomputing the sign
        // every frame causes visitors to slide through a moving player.
        const sx = -Math.sin(p.yaw),
          sz = Math.cos(p.yaw);
        const lateral = x * sx + z * sz,
          alongPath = x * sz - z * sx;
        const sign = flow.passing[id] || Math.sign(lateral || offset || 1);
        flow.passing[id] = sign;
        const ease = clamp((3.54 - Math.abs(alongPath)) / 2.8, 0, 1);
        const shift = sign * clamp(0.91 - sign * lateral, 0, 1.1) * ease * ease * (3 - 2 * ease);
        p.x += sx * shift;
        p.z += sz * shift;
        p.yaw -= alongPath * shift * 0.227;
        x = p.x - camera.x;
        z = p.z - camera.z;
      } else flow.passing[id] = 0;
      const depth = x * dx + z * dz;
      if (depth < -2 || Math.abs(z * dx - x * dz) > span[0] * (depth + 7) + 4) continue;
      if (layer.clearStage && depth < 14 && depth > -0.5 && Math.abs(z * dx - x * dz) < 5.4)
        continue;
      p.yaw += u.angle;
      walkers.push({
        ...p,
        id,
        metres: Math.floor(m / lap) * length * 2 + u.advance - lap * seed,
        pace: u.pace,
        companion: pair ? (second ? -1 : 1) * Math.cos(u.angle) : 0,
      });
    }
  }
  return walkers;
}
const streetDistance = pathLength(zhongshan);
const crossingLines = paths.filter((e: Way) => e.type === 'crossing');
const carsPerLane = 21;
const direction = (lane: number) => (lane === 0 ? 1 : -1);
const roadSegments = zhongshan.slice(1).map((b: Point, i: number) => {
  const a = zhongshan[i],
    dx = b.x - a.x,
    dz = b.z - a.z,
    length = Math.hypot(dx, dz);
  return { a, b, dx, dz, length, at: pathLength(zhongshan.slice(0, i + 1)) };
});
// Vehicles brake for a pedestrian approaching the zebra crossing, then
// queue behind the leading bus/car. Only their travel is affected.
export class Traffic {
  last = -1;
  passing = new Int8Array(loops.reduce((n, l) => n + l.count, 1));
  lanes: number[][] = [];
  advance(t: number, cam: Lens, targets: Walker[]) {
    const fresh = t < this.last || this.last < 0;
    if (fresh) this.passing.fill(0);
    if (fresh)
      this.lanes = [0, 1, 2].map((l) =>
        Array.from(
          { length: carsPerLane },
          (_, i) => ((i * streetDistance) / carsPerLane + l * 121 + 12) % streetDistance,
        ),
      );
    const dt = fresh ? 0 : t - this.last;
    this.last = t;
    const stops: number[] = [];
    for (const target of [cam, ...targets]) {
      if (
        !crossingLines.some(
          (e: Way) =>
            Math.abs(target.z - e.a.z) < Math.abs(e.dz) + 5 && projection(target, e).d < 4.6,
        )
      )
        continue;
      const segment = roadSegments.find((e) => target.z <= e.b.z);
      if (!segment) continue;
      const hit = projection(target, segment);
      if (hit.d < 24) stops.push(segment.at + hit.t * segment.length);
    }
    for (let lane = 0; lane < 3; lane++) {
      const dir = direction(lane),
        speed = [8.6, 10.7, 8.13][lane];
      const track = this.lanes[lane];
      for (let i = 0; i < carsPerLane; i++) {
        const m = track[i],
          next = track[(i + 1) % carsPerLane];
        let space =
          ((next - m + streetDistance) % streetDistance) -
          (lane === 1 && (i % 4 === 0 || (i + 1) % 4 === 0) ? 10.3 : 6.37);
        for (const d of stops) {
          const gap = (dir === 1 ? d : streetDistance - d) - m;
          if (gap > 0) space = Math.min(space, gap - (lane === 1 && i % 4 === 0 ? 12.4 : 8.16));
        }
        const velocity = Math.min(speed, Math.sqrt(6 * Math.max(0, space)));
        track[i] = (m + Math.max(0, Math.min(dt * velocity, space))) % streetDistance;
      }
    }
  }
}
function traffic(g: Geometry, cam: Lens, flow: Traffic) {
  for (let lane = 0; lane < 3; lane++) {
    const dir = direction(lane);
    for (let i = 0; i < carsPerLane; i++) {
      const m = flow.lanes[lane][i];
      const a = dir === 1 ? m : streetDistance - m;
      const p = along(zhongshan, a, lane === 0 ? 3.78 : lane === 1 ? -2.6 : -5.67);
      const dx = p.x - cam.x,
        dz = p.z - cam.z;
      if (Math.cos(cam.yaw) * dx + Math.sin(cam.yaw) * dz < -9) continue;
      const type = lane === 1 && i % 4 === 0 ? 0 : 1 + ((i + lane) % 2);
      const [top, bot, left, right, l, h] = vehicles[type];
      const c = Math.cos(p.yaw) * dir,
        s = Math.sin(p.yaw) * dir,
        w = type === 0 ? 1.22 : 0.89;
      const at = (u: number, d: number, y: number): P => [
        p.x + u * c - s * d,
        y,
        p.z + u * s + c * d,
      ];
      g.offset = p.z <= -648 && p.z >= -752 ? height(p) : streetGrade(p.z);
      // Project the side photo onto both sides and give cars a windshield,
      // headlights and a roof, so they remain solid when seen from a crosswalk.
      for (const k of [-1, 1]) {
        g.quad(
          at(-l / 2, k * w, h),
          at(l / 2, k * w, h),
          at(l / 2, k * w, 0.038),
          at(-l / 2, k * w, 0.038),
          white,
          8,
          left,
          right,
          top,
          bot,
        );
      }
      const paint: P =
        type === 0 ? [0.48, 0.11, 0.077] : type === 1 ? [0.065, 0.32, 0.41] : [0.095, 0.102, 0.129];
      const width = type === 0 ? 0.464 : 0.21;
      for (const k of [-1, 1]) {
        const v = l * 0.484 * k,
          j = l * width * k;
        g.quad(at(v, -w, 0.21), at(v, w, 0.21), at(v, w, 0.74), at(v, -w, 0.74), paint);
        g.quad(
          at(v, -w, 0.74),
          at(v, w, 0.74),
          at(j, w * 0.89, h * 0.94),
          at(j, -w * 0.89, h * 0.94),
          [0.09, 0.15, 0.235],
        );
        for (const f of [-1, 1]) {
          const col: P = k > 0 ? [1, 0.887, 0.56] : [0.97, 0.082, 0.038],
            q = at(v * 1.01, w * 0.75 * f, 0.56);
          g.box(q[0], q[1], q[2], 0.176, 0.116, 0.18, col);
          g.billboard(q[0], q[1] - 0.86, q[2], 1.72, 1.72, cam, col, 5);
        }
      }
      g.quad(
        at(l * width, -w * 0.89, h * 0.94),
        at(l * width, w * 0.89, h * 0.94),
        at(-l * width, w * 0.89, h * 0.94),
        at(-l * width, -w * 0.89, h * 0.94),
        paint,
      );
      const q = at(l * 0.5, 0, 0);
      g.disc(q[0], 0.038, q[2], 1.96, 3.5, [1, 0.71, 0.46], 12);
    }
  }
  g.offset = 0;
}
function prop(g: Geometry, cam: Lens, p: NonNullable<EventLayer['props']>[number]) {
  const { x, z, kind } = p;
  g.offset = height(p) + (p.altitude || 0);
  const gold: P = [1, 0.662, 0.228],
    ink: P = [0.102, 0.076, 0.046],
    teal: P = [0.04, 0.76, 0.83];
  const lit = p.paint !== undefined ? bags[p.paint] : gold;
  if (kind === 'print') {
    const yaw = p.yaw || 0;
    for (const d of [-0.093, 0.076]) {
      const px = x + Math.cos(yaw) * d,
        pz = z + Math.sin(yaw) * d;
      g.ring(px, pz, 0.076, 0.082, 0.112, 0.005, lit, 8);
      g.disc(px, 0.083, pz, 0.64, 0.84, lit, 12);
    }
  } else if (kind === 'satchel') {
    g.box(x, 0.174, z, 0.35, 0.39, 0.24, lit);
    g.box(x, 0.173, z, 0.36, 0.029, 0.25, white);
  } else if (kind === 'display') {
    g.box(x, 0.6, z, 0.92, 1.2, 0.9, ink);
    g.box(x, 1.24, z, 1, 0.069, 1, gold);
    g.box(x, 1.31, z, 0.44, 0.17, 0.33, lit);
  } else if (kind === 'flag') {
    const a = ((p.angle || 0) * Math.PI) / 2,
      dx = Math.cos(a),
      dz = Math.sin(a);
    g.ring(x, z, 1.23, 2.59, 0.018, 0.019, gold);
    g.quad([x, 2.58, z], [x + dx * 0.58, 2.42, z + dz * 0.58], [x, 2.19, z], [x, 2.19, z], lit, 6);
  }
  if (['print', 'satchel', 'display', 'flag'].includes(kind)) {
    g.offset = 0;
    return;
  }
  if (p.altitude) g.offset -= p.altitude;
  g.shade(x, z, 0.77, 0.58);
  if (p.altitude) g.offset += p.altitude;
  if (kind === 'case' || kind === 'lock') {
    g.box(x, 0.31, z, 0.84, 0.57, 0.35, ink);
    g.box(x, 0.31, z, 0.86, 0.038, 0.365, gold);
    for (const k of [-1, 1]) {
      g.box(x + 0.282 * k, 0.327, z, 0.048, 0.594, 0.37, copper);
      g.box(x + 0.282 * k, 0.04, z, 0.084, 0.08, 0.278, steel);
    }
    g.box(x, 0.64, z, 0.26, 0.108, 0.077, ink);
    g.box(x, 0.349, z, 0.107, 0.14, 0.41, lit);
  } else if (kind === 'umbrella') {
    g.ring(x, z, 0.067, 1.79, 0.018, 0.019, copper);
    g.ring(x, z, 1.72, 1.96, 0.69, 0.33, [0.86, 0.144, 0.065], 12);
    g.ring(x, z, 1.96, 2.028, 0.33, 0.012, [1, 0.266, 0.102], 12);
  } else if (kind === 'clock') {
    const yaw = p.angle ?? 0,
      turn = p.yaw ?? 0,
      c = Math.cos(turn),
      s = Math.sin(turn);
    g.ring(x, z, 0.028, 1.43, 0.122, 0.069, steel);
    const pt = (j: number, k: number, d: number): P => [
      x - j * s + d * c,
      1.79 + k,
      z + j * c + d * s,
    ];
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16,
        b = ((i + 1) * Math.PI) / 16;
      const edge = (k: number, r: number, d: number) => pt(Math.sin(k) * r, Math.cos(k) * r, d);
      g.quad(
        edge(a, 0.38, 0.08),
        edge(b, 0.38, 0.08),
        edge(b, 0.38, -0.08),
        edge(a, 0.38, -0.08),
        copper,
      );
      for (const dir of [-1, 1]) {
        g.quad(
          edge(a, 0.38, 0.08 * dir),
          edge(b, 0.38, 0.08 * dir),
          pt(0, 0, 0.08 * dir),
          pt(0, 0, 0.08 * dir),
          [0.99, 0.819, 0.537],
          6,
        );
      }
    }
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const j = (r: number) => pt(Math.sin(a) * r, Math.cos(a) * r, 0.09 * dir);
        g.beam(j(0.295), j(0.37), 0.023, ink);
      }
      g.beam(
        pt(0, 0, 0.117 * dir),
        pt(-dir * Math.sin(yaw) * 0.32, Math.cos(yaw) * 0.32, 0.117 * dir),
        0.035,
        [0.571, 0.042, 0.027],
      );
      g.beam(pt(0, 0, 0.105 * dir), pt(-0.13, 0.087, 0.105 * dir), 0.036, ink);
    }
  } else if (kind === 'lamp') {
    g.lamp(x, z);
    g.billboard(x, 2.85, z, 2, 2, cam, lit, 5);
  } else if (kind === 'barrier') {
    g.ring(x, z, 0.03, 0.79, 0.318, 0.065, [0.95, 0.21, 0.051]);
    g.ring(x, z, 0.28, 0.44, 0.242, 0.186, white);
    g.ring(x, z, 0.54, 0.65, 0.148, 0.114, white);
  } else {
    g.box(x, 0.1, z, 0.39, 0.143, 0.3, ink);
    g.ring(x, z, 0.18, 0.28, 0.15, 0.125, lit);
  }
  if (kind === 'lock' || kind === 'tag') g.billboard(x, 0.08, z, 1.1, 1.1, cam, lit, 5);
  g.offset = 0;
}
function riverTraffic(g: Geometry, t: number) {
  for (let i = 0; i < 3; i++) {
    const [x, y, z] = ferry(t, i),
      [tx, , tz] = ferry(t + 0.53, i);
    const yaw = Math.atan2(tz - z, tx - x),
      c = Math.cos(yaw),
      s = Math.sin(yaw);
    const p = (u: number, k: number, h: number): P => [x + u * c - k * s, y + h, z + u * s + k * c];
    for (const k of [-1, 1]) {
      g.quad(
        p(-24, k * 3.65, 15.85),
        p(24, k * 3.65, 15.85),
        p(24, k * 3.65, -0.77),
        p(-24, k * 3.65, -0.77),
        white,
        2,
      );
      g.quad(
        p(-21, 3.52 * k, 0.05),
        p(21, 3.52 * k, 0.05),
        p(22.6, 0, 2.35),
        p(-21, 3.52 * k, 2.35),
        [0.32, 0.34, 0.358],
      );
      g.quad(
        p(-19, 3.31 * k, 11.42),
        p(16, 3.31 * k, 11.42),
        p(16, 0, 11.42),
        p(-19, 0, 11.42),
        [0.52, 0.459, 0.43],
      );
      g.beam(p(-21 * k, -3.1, 2.4), p(-21 * k, 3.1, 2.4), 1.4, white, 2.86);
      for (const h of [4.1, 7.1, 10.1]) {
        g.beam(p(17 * k, -3.25, h), p(17 * k, 3.25, h), 0.61, [0.26, 0.151, 0.075], 2.7);
        g.beam(
          p(17.41 * k, -3.25, h + 0.54),
          p(17.41 * k, 3.25, h + 0.54),
          0.18,
          [1.29, 0.753, 0.362],
          0.57,
        );
      }
      for (let j = 0; j < 18; j++) {
        const age = (j + t * 3.68) % 18;
        const u = 21 - 4.6 * age,
          a = (3.68 + age * 0.48) * k;
        g.quad(
          p(u, a, 0.033),
          p(u + 5.1, a - k, 0.033),
          p(u + 3, a + 0.8 * k, 0.04),
          p(u - 1, a + 1.25 * k, 0.04),
          [0.56, 0.694, 0.82],
          15,
        );
      }
    }
  }
}
export function moving(
  g: Geometry,
  cam: Lens,
  t: number,
  span: number[],
  layer: EventLayer,
  flow: Traffic,
  decals: Geometry = g,
) {
  decals.values.length = 0;
  g.values.length = 0;
  const front = (p: Point) =>
    Math.cos(cam.yaw) * (p.x - cam.x) + Math.sin(cam.yaw) * (p.z - cam.z) > -7;
  for (const [i, p] of planting.entries()) {
    if (!front(p)) continue;
    const h = 7.3 + Math.sin(i * 13.4) * 1.55;
    g.billboard(p.x, height(p), p.z, h * 0.83, h, cam, [0.61, 0.65, 0.67], 3, i % 2, 1 - (i % 2));
  }
  for (const p of lamps.concat(streetLights, parkLights)) {
    if (!front(p)) continue;
    g.offset = decals.offset = height(p);
    decals.disc(p.x, 0.083, p.z, 5.5, 5.5, [0.864, 0.55, 0.29], 12);
    decals.shade(p.x, p.z, 0.65, 0.73);
    g.billboard(p.x, 2.355, p.z, 3.1, 3.1, cam, [1, 0.581, 0.156], 5);
  }
  g.offset = decals.offset = 0;
  for (const p of seats)
    decals.disc(p.x, height(p) + 0.044, p.z, 1.07, 1.71, [0.035, 0.035, 0.052], 4);
  flow.advance(t, cam, layer.people || []);
  traffic(g, cam, flow);
  pedestrians(g, cam, crowd(t, cam, span, layer, flow), span, t, decals);
  riverTraffic(g, t);
  for (const p of layer.props || []) prop(g, cam, p);
  const line = layer.route;
  if (line?.length) {
    const d = pathLength(line);
    for (let i = 0; i < 12; i++) {
      const l = i * 2.35 + 2.12 + ((t * 0.89) % 2.35);
      if (l > d) break;
      const p = along(line, l),
        c = Math.cos(p.yaw),
        s = Math.sin(p.yaw);
      const v = (u: number, k: number) => {
        const a = shift(p, c * u - k * s, s * u + c * k);
        return xyz(a, height(a) + 0.122);
      };
      const gold: P = [1.45, 0.914, 0.343];
      for (const k of [-1, 1])
        g.quad(v(0.1, 0), v(-0.19, k * 0.32), v(-0.286, 0.32 * k), v(-0.024, 0), gold, 6);
    }
  }
}
