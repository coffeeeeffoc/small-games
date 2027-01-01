import { cellId, clearRun, physicalPieces, waypoints, ways } from './Walkways';
import type { Piece } from './Joinery';
import type { Companion } from './Pets';
import type { Save } from './Orchard';
import { freePoint, nearestPlot } from './Camera';
import { atPlot } from './Botany';
import { bowl } from './Meadow';
import { V, add, rad, angleDiff, clamp } from './Geometry';

const gap = (a: V, b: V) => Math.hypot(a[0] - b[0], a[2] - b[2]);

// The nose and haunches sweep out a larger disk than the paw prints during a turn.
export function spawnPoint(pet: Companion, others: Companion[], s: Save) {
  const from = pet.pos;
  for (let ring = 0; ring <= 6; ring++) {
    for (let i = 0; i <= ring * 8; i++) {
      const p = freePoint(add(from, rad(i * 2.4, ring * 0.42)), s, pet.clearance);
      if (others.every((q) => gap(p, q.pos) > pet.clearance + q.clearance + 0.045)) return p;
    }
  }
  return from;
}

export class Passing {
  private obstacle = -1;
  private side = 1;
  private route?: { pieces: Piece[]; key: number; path: V[]; size: number };
  tripLength(p: Companion, s: Save) {
    this.target(p, s);
    let last = p.pos,
      distance = 0;
    const path = this.route?.path ?? [];
    for (let i = path.length - 1; i >= 0; i--) {
      distance += gap(last, path[i]);
      last = path[i];
    }
    return distance + gap(last, p.goal);
  }
  target(p: Companion, s: Save) {
    const pieces = physicalPieces(s.lot);
    if (!pieces.length || !ways(pieces).obstacles.length || clearRun(pieces, p.pos, p.goal)) {
      this.route = undefined;
      return p.goal;
    }
    // Re-plan only on a new destination or rebuild. Skip all corners in
    // direct sight so that a dog can round a fence in one flowing arc.
    const key = cellId(p.goal),
      size = s.plots.length;
    if (this.route?.pieces !== pieces || key !== this.route.key || size !== this.route.size) {
      this.route = { pieces, key, size, path: waypoints(pieces, size, p.pos, p.goal) };
    }
    const path = this.route.path;
    while (
      path.length > 1 &&
      (gap(path[path.length - 1], p.pos) < 0.24 || clearRun(pieces, p.pos, path[path.length - 2]))
    )
      path.pop();
    if (path.length && gap(path[path.length - 1], p.pos) > 0.14) return path[path.length - 1];
    return p.goal;
  }
  heading(
    p: Companion,
    others: Companion[],
    s: Save,
    yaw: number,
    distance: number,
    speed: number,
    ignoreBowl: boolean,
  ) {
    // Choose the first obstruction along the path. Keep the passing side until clear.
    let best = Infinity,
      next = -1,
      steer = 0,
      sign = 1;
    const reach = clamp(0.4 + speed * 0.32, 0.52, 1.42);
    const consider = (pos: V, r: number, id: number) => {
      const dx = pos[0] - p.pos[0],
        dz = pos[2] - p.pos[2];
      const d = Math.hypot(dx, dz);
      if (d > r + reach || d < 0.0001) return;
      const offset = angleDiff(yaw, Math.atan2(dx, dz));
      const forward = d * Math.cos(offset);
      if (forward <= 0.015 || forward >= distance || Math.abs(d * Math.sin(offset)) >= r) return;
      const near = d - r - (this.obstacle === id ? 0.14 : 0);
      if (near >= best) return;
      const tangent = Math.asin(Math.min(1, r / d));
      best = near;
      next = id;
      sign = id === this.obstacle ? this.side : Math.abs(offset) < 0.09 ? 1 : offset > 0 ? -1 : 1;
      steer = clamp(offset + sign * (tangent + 0.09), -1.53, 1.53);
    };
    for (const q of others) {
      if (q === p) continue;
      // Give way to a pet returning a ball or heading to the bowl.
      if (p.priority && !q.priority && gap(q.pos, p.goal) < p.clearance + q.clearance + 0.02)
        continue;
      consider(q.pos, p.clearance + q.clearance + 0.06, q.id);
    }
    const i = nearestPlot(add(p.pos, rad(yaw, Math.min(reach, distance))), s.plots.length);
    if (s.plots[i]) consider(atPlot(i), p.clearance + 0.18, 20 + i);
    if (!ignoreBowl) consider(bowl, p.clearance + 0.2, 12);
    if (this.route && !this.route.path.length)
      ways(this.route.pieces).obstacles.forEach((box, index) => {
        if (Math.abs(p.pos[0] - box.x) > 3 || Math.abs(p.pos[2] - box.z) > 3) return;
        const width = 0.26 + (p.clearance - 0.26) * Math.abs(Math.sin(yaw - p.yaw));
        consider([box.x, 0, box.z], width + Math.max(box.w, box.d), 200 + index);
      });
    this.obstacle = next;
    this.side = sign;
    return yaw + steer;
  }
}

function mobility(p: Companion) {
  if (['drink', 'pickup', 'offer', 'drop', 'sleep', 'sit'].includes(p.state)) return 0.005;
  if (p.priority) return 0.055;
  return p.waiting ? 0.8 : 1;
}

// Resolve contacts as a group after everyone has moved, including pets on errands.
// Limit corrections to a continuous step. The deterministic fallback handles coincident spawns.
export function separate(pets: Companion[], s: Save, dt: number) {
  if (dt <= 0 || pets.length < 2) return;
  const budget = pets.map(() => dt * 4.1);
  const move = (index: number, nx: number, nz: number, amount: number) => {
    const p = pets[index],
      d = Math.min(budget[index], amount);
    if (d <= 0) return;
    const [x, , z] = p.pos;
    const q = freePoint(
      [x + nx * d, 0, z + nz * d],
      s,
      0.26,
      p.priority || gap(p.pos, bowl) < 0.42,
    );
    const step = gap(q, p.pos);
    if (!step) return;
    const u = Math.min(1, budget[index] / step);
    p.pos = [x + u * (q[0] - x), 0, z + u * (q[2] - z)];
    budget[index] -= step * u;
  };
  for (let it = 0; it < 6; it++) {
    let touched = false;
    for (let i = 0; i < pets.length; i++)
      for (let j = i + 1; j < pets.length; j++) {
        const a = pets[i],
          b = pets[j];
        const dx = a.pos[0] - b.pos[0],
          dz = a.pos[2] - b.pos[2];
        const limit = a.clearance + b.clearance;
        if (dx * dx + dz * dz >= limit * limit) continue;
        const d = Math.hypot(dx, dz),
          overlap = limit - d;
        if (overlap < 0.0001) continue;
        const nx = d ? dx / d : 1,
          nz = d ? dz / d : 0;
        const wa = mobility(a),
          wb = mobility(b);
        const step = (overlap * wa) / (wa + wb);
        move(i, nx, nz, step);
        move(j, -nx, -nz, overlap - step);
        touched = true;
      }
    if (!touched) break;
  }
}
