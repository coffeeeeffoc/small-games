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

import { Crowd } from './crowd.ts';
export { promenade } from './crowd.ts';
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
  pathLength,
  along,
  zhongshan,
  distance,
  ferry,
  streetGrade,
  paths,
  nodes,
  projection,
} from './trail.mjs';
// Fixed positions: the camera only changes the facing of the quads.
// Cache their elevations and sizes and cull whole light/shadow groups.
const planting = [...trees, ...groveTrees].map((p, i) => ({
  ...p,
  y: height(p),
  h: 7.3 + Math.sin(i * 13.4) * 1.55,
  side: i % 2,
}));
const lights = [...lamps, ...streetLights, ...parkLights].map((p) => ({ ...p, y: height(p) }));
const seatShadows = seats.map((p: Point) => ({ ...p, y: height(p) + 0.044 }));
const vehicles = [
  [0, 0.428, 0, 1, 12.4, 3.52],
  [0.432, 0.714, 0.24, 0.75, 4.81, 1.78],
  [0.73, 1, 0.21, 0.774, 5.18, 1.63],
];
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
  crowd = new Crowd();
  lanes: number[][] = [];
  advance(t: number, cam: Lens, targets: Walker[]) {
    const fresh = t < this.last || this.last < 0;
    if (fresh)
      this.lanes = [0, 1, 2].map((l) =>
        Array.from(
          { length: carsPerLane },
          (_, i) => ((i * streetDistance) / carsPerLane + l * 121 + 12) % streetDistance,
        ),
      );
    const dt = fresh ? 0 : t - this.last;
    this.last = t;
    const stops: { at: number; signal: boolean }[] = [];
    for (const target of [cam, ...targets, ...this.crowd.stops]) {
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
      if (hit.d < 24)
        stops.push({
          at: segment.at + hit.t * segment.length,
          signal: this.crowd.stops.includes(target),
        });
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
        for (const { at: d, signal } of stops) {
          const gap = (dir === 1 ? d : streetDistance - d) - m;
          const clearance = lane === 1 && i % 4 === 0 ? 12.4 : 8.16;
          // Cars that were already beyond a new stop line clear the junction.
          if (gap > 0 && (!signal || gap >= clearance - 0.001))
            space = Math.min(space, gap - clearance);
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
  decals.reset();
  g.reset();
  const c = Math.cos(cam.yaw),
    s = Math.sin(cam.yaw);
  // Leave room for the tallest crown, vertical camera motion and the
  // widest pool of light even when looking obliquely along the street.
  const margin = 7 + (7 + (14 + Math.abs(cam.lift || 0)) * Math.abs(Math.sin(cam.pitch))) * span[0];
  const front = (p: Point) => {
    const x = p.x - cam.x,
      z = p.z - cam.z,
      depth = c * x + s * z;
    return depth > -7 && Math.abs(c * z - s * x) <= Math.max(0, depth) * span[0] + margin;
  };
  for (const p of planting) {
    if (!front(p)) continue;
    g.billboard(p.x, p.y, p.z, p.h * 0.83, p.h, cam, [0.61, 0.65, 0.67], 3, p.side, 1 - p.side);
  }
  for (const p of lights) {
    if (!front(p)) continue;
    g.offset = decals.offset = p.y;
    decals.disc(p.x, 0.083, p.z, 5.5, 5.5, [0.864, 0.55, 0.29], 12);
    decals.shade(p.x, p.z, 0.65, 0.73);
    g.billboard(p.x, 2.355, p.z, 3.1, 3.1, cam, [1, 0.581, 0.156], 5);
  }
  g.offset = decals.offset = 0;
  for (const p of seatShadows)
    if (front(p)) decals.disc(p.x, p.y, p.z, 1.07, 1.71, [0.035, 0.035, 0.052], 4);
  const people = flow.crowd.at(t, cam, span, layer);
  flow.advance(t, cam, layer.people || []);
  traffic(g, cam, flow);
  pedestrians(g, cam, people, span, t, decals);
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
