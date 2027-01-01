import { type V, clamp } from './Geometry';
import { designs, dirs, tile, erected, type Lot, type Piece } from './Joinery';
import { limits, square } from './Construction';

export const floorHeight = 0.045;
// A partially erected wall is already solid. Keep the same array between
// steps so rendering, grass, footsteps, pet navigation and sightlines agree.
const workSites = new WeakMap<
  Lot,
  { pieces: Piece[]; job: Lot['job']; step: number; built: number; all: Piece[] }
>();
export function physicalPieces(lot: Lot) {
  const { pieces, job } = lot;
  if (!job || (!job.step && !job.built.length)) return pieces;
  const before = workSites.get(lot);
  if (
    before?.pieces === pieces &&
    before.job === job &&
    before.step === job.step &&
    before.built === job.built.length
  )
    return before.all;
  const all = pieces.concat(erected(job));
  workSites.set(lot, { pieces, job, step: job.step, built: job.built.length, all });
  return all;
}
type Barrier = { x: number; z: number; w: number; d: number };
export function furnitureSize(p: Piece) {
  const w = p.k === 19 ? 0.106 : p.k === 26 ? 0.22 : 0.466,
    d = p.k === 19 ? 0.106 : p.k === 26 ? 0.22 : [17, 20, 22, 24].includes(p.k) ? 0.265 : 0.394;
  return p.r % 2 ? { w: d, d: w } : { w, d };
}
function index(pieces: Piece[]) {
  const obstacles: Barrier[] = [];
  const screens: { x: number; z: number; height: number; acrossX: boolean }[] = [];
  const paving = new Set<number>();
  const clearance = new Map<number, Barrier[]>();
  const patches = new Map<string, string>();
  for (const p of pieces) {
    const layer = designs[p.k].layer;
    const [dx, dz] = dirs[p.r];
    const x = p.x * tile,
      z = p.z * tile;
    if (layer === 'ground') paving.add(square(p));
    if (layer === 'edge' && p.k !== 10)
      screens.push({
        x: x + dx * 0.6,
        z: z + dz * 0.6,
        height: designs[p.k].height,
        acrossX: !dx,
      });
    if (layer === 'roof') continue;
    if (layer === 'frame' || p.k === 10) {
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          if (p.k === 10 && sx * dx + sz * dz !== 1) continue;
          obstacles.push({ x: x + sx * 0.535, z: z + sz * 0.535, w: 0.056, d: 0.056 });
        }
    } else if (layer === 'edge') {
      obstacles.push({
        x: x + dx * 0.6,
        z: z + dz * 0.6,
        w: dx ? 0.066 : 0.6,
        d: dz ? 0.066 : 0.6,
      });
    } else if (layer === 'furniture') {
      obstacles.push({ x, z, ...furnitureSize(p) });
    }
    const box =
      layer === 'edge'
        ? { x: x + dx * 0.6, z: z + dz * 0.6, w: dx ? 0.11 : 0.63, d: dz ? 0.11 : 0.63 }
        : { x, z, w: layer === 'ground' ? 0.65 : 0.42, d: layer === 'ground' ? 0.65 : 0.42 };
    if (layer === 'frame') continue;
    for (let i = Math.floor((x - 1) / 12); i <= Math.floor((x + 1) / 12); i++)
      for (let j = Math.floor((z - 1) / 12); j <= Math.floor((z + 1) / 12); j++) {
        const key = i + ':' + j;
        patches.set(key, (patches.get(key) ?? '') + ';' + [p.k, p.x, p.z, p.r].join(','));
      }
    const key = square(p);
    const entries = clearance.get(key) ?? [];
    entries.push(box);
    clearance.set(key, entries);
  }
  return {
    obstacles,
    paving,
    patches,
    screens,
    trimmed(x: number, z: number) {
      const key = Math.round(x / tile) + 64 * Math.round(z / tile);
      for (let i = -1; i <= 1; i++)
        for (let j = -1; j <= 1; j++) {
          const boxes = clearance.get(key + i + j * 64);
          if (boxes?.some((b) => Math.abs(b.x - x) < b.w + 0.1 && Math.abs(b.z - z) < b.d + 0.1))
            return true;
        }
      return false;
    },
  };
}
// Transactions use a fresh piece list. Movement, pets and grass generation all
// read the same index for the lifetime of that list.
const cache = new WeakMap<Piece[], ReturnType<typeof index>>();
export function ways(pieces: Piece[]) {
  let w = cache.get(pieces);
  if (!w) cache.set(pieces, (w = index(pieces)));
  return w;
}
export function rise(pieces: Piece[], p: V) {
  return pieces.length &&
    ways(pieces).paving.has(Math.round(p[0] / tile) + 64 * Math.round(p[2] / tile))
    ? floorHeight
    : 0;
}

// Archways have solid posts but are open across their centre. The same
// graph is used to find a safe return point and a path for a pet on an errand.
function routes(pieces: Piece[], size: number, from: V, to?: V) {
  const walls = new Set<number>(),
    filled = new Set<number>();
  for (const p of pieces) {
    const layer = designs[p.k].layer;
    if (layer === 'edge' && p.k !== 10) {
      const [dx, dz] = dirs[p.r];
      walls.add(2 * square(p) + dx + 64 * dz);
    } else if (layer === 'furniture') filled.add(square(p));
  }
  const bounds = limits(size);
  const x0 = Math.round(from[0] / tile),
    z0 = Math.round(from[2] / tile);
  const cells = [[x0, z0, -1]],
    reachable = new Map([[x0 + z0 * 64, 0]]);
  const end = to && cellId(to);
  for (let i = 0; i < cells.length; i++) {
    if (end !== undefined && reachable.has(end)) break;
    const [x, z] = cells[i];
    for (const [dx, dz] of dirs) {
      const a = x + dx,
        b = z + dz,
        id = a + 64 * b;
      if (
        a < bounds.left ||
        a > bounds.right ||
        b < bounds.back ||
        b > bounds.front ||
        reachable.has(id) ||
        filled.has(id) ||
        walls.has(x + z * 64 + id)
      )
        continue;
      reachable.set(id, cells.length);
      cells.push([a, b, i]);
    }
  }
  const nearest = (p: V) => {
    const found = reachable.get(cellId(p));
    if (found !== undefined) return found;
    let result = 0,
      dist = Infinity;
    for (let i = 0; i < cells.length; i++) {
      const [x, z] = cells[i];
      const d = (p[0] - x * tile) ** 2 + (p[2] - z * tile) ** 2;
      if (d < dist) {
        dist = d;
        result = i;
      }
    }
    return result;
  };
  const point = (i: number, y = 0): V => [cells[i][0] * tile, y, cells[i][1] * tile];
  return { cells, reachable, nearest, point };
}
export const cellId = (p: V) => Math.round(p[0] / tile) + 64 * Math.round(p[2] / tile);
const exits = new WeakMap<Piece[], { size: number; safe: (p: V) => V }>();
export function walkOut(pieces: Piece[], size: number) {
  const cached = exits.get(pieces);
  if (cached?.size === size) return cached.safe;
  let safe = (p: V) => p;
  if (
    pieces.some(
      (p) => designs[p.k].layer === 'furniture' || (designs[p.k].layer === 'edge' && p.k !== 10),
    )
  ) {
    const { reachable, nearest, point } = routes(pieces, size, [0, 0, 6 * tile]);
    safe = (p: V) => (reachable.has(cellId(p)) ? p : point(nearest(p), p[1]));
  }
  exits.set(pieces, { size, safe });
  return safe;
}

// Trace a swept footprint, not just a ray through the centre of a gate.
// A companion already against a post can always take a step away from it.
export function clearRun(pieces: Piece[], a: V, b: V) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2];
  const hx = Math.abs(dx) * 0.5,
    hz = Math.abs(dz) * 0.5;
  for (const box of ways(pieces).obstacles) {
    const x = box.x - a[0],
      z = box.z - a[2],
      w = box.w + 0.295,
      d = box.d + 0.295;
    if (Math.abs(x - dx * 0.5) > w + hx || Math.abs(z - dz * 0.5) > d + hz) continue;
    if (
      Math.abs(x) < w &&
      Math.abs(z) < d &&
      (w - Math.abs(x) < d - Math.abs(z) ? x * dx <= 0 : z * dz <= 0)
    )
      continue;
    if (Math.abs(x * dz - z * dx) <= 2 * (w * hz + d * hx)) return false;
  }
  return true;
}
export function waypoints(pieces: Piece[], size: number, from: V, to: V) {
  const { cells, nearest, point } = routes(pieces, size, from, to);
  const path: V[] = [];
  for (let i = nearest(to); i > 0; i = cells[i][2]) path.push(point(i));
  return path;
}

// A grille admits light but the player cannot reach through it. Test finite
// wall planes so a low fence does not hide the tree crown behind it.
export function screened(pieces: Piece[], eye: V, target: V) {
  if (!pieces.length) return false;
  for (const wall of ways(pieces).screens) {
    const axis = wall.acrossX ? 2 : 0;
    const delta = target[axis] - eye[axis];
    if (Math.abs(delta) < 0.0001) continue;
    const u = ((wall.acrossX ? wall.z : wall.x) - eye[axis]) / delta;
    if (u <= 0.001 || u >= 0.999 || eye[1] + (target[1] - eye[1]) * u > wall.height + floorHeight)
      continue;
    const lateral = 2 - axis;
    if (
      Math.abs(
        eye[lateral] + (target[lateral] - eye[lateral]) * u - (wall.acrossX ? wall.x : wall.z),
      ) <= 0.599
    )
      return true;
  }
  return false;
}

export function avoidBuildings(point: V, pieces: Piece[], radius: number): V {
  if (!pieces.length) return point;
  const obstacles = ways(pieces).obstacles;
  let x = point[0],
    z = point[2];
  for (let j = 0; j < 4; j++) {
    let moved = false;
    for (const b of obstacles) {
      const dx = x - b.x,
        dz = z - b.z;
      if (Math.abs(dx) >= b.w + radius || Math.abs(dz) >= b.d + radius) continue;
      const u = dx - clamp(dx, -b.w, b.w),
        v = dz - clamp(dz, -b.d, b.d),
        d = Math.hypot(u, v);
      if (d >= radius - 0.00001) continue;
      if (d > 0) {
        x += u * (radius / d - 1);
        z += v * (radius / d - 1);
      } else if (b.w - Math.abs(dx) < b.d - Math.abs(dz))
        x = b.x + (dx < 0 ? -1 : 1) * (b.w + radius);
      else z = b.z + (dz < 0 ? -1 : 1) * (b.d + radius);
      moved = true;
    }
    if (!moved) break;
  }
  return [x, point[1], z];
}
