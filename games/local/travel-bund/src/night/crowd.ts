import type { EventLayer, Lens, Point, Walker } from './street.ts';
import {
  along,
  pathLength,
  route,
  shore,
  clamp,
  lamps,
  fixtures,
  seats,
  constrain,
} from './trail.mjs';
import { advanceFeet, castBuild, wrap, stepLimit } from './gait.ts';
import { onFlight } from './furniture.ts';
import { visitor, randomFor } from './wardrobe.ts';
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

// Number of visitors on the complete two-way segment, lateral room on
// either side of its centre, and whether it is safe to pause to look around.
const walks: [string, string, number, number, boolean?][] = [
  ['landing', 'parkLook', 680, 4.12, true],
  ['no1', 'beijingN', 112, 1.99],
  ['flower', 'bank', 103, 2.32],
  ['henan', 'nanjing', 502, 4.73],
  ['bridgeS', 'inn', 30, 0.84],
  ['northRail', 'steps', 20, 2.38],
  ['jiuN', 'gateS', 66, 2.2],
  ['pierE', 'ferryRoad', 27, 1.7],
  ['parkLook', 'stone', 44, 2.07, true],
  ['suzhou', 'stone', 27, 1.87, true],
  ['bank', 'bullView', 18, 2.28],
  ['chen', 'view', 24, 3.9, true],

  ['bridgeWest', 'gardenBridge', 13, 0.81],
  ['chenN', 'plazaN', 23, 3.83],
  ['chenS', 'plazaS', 20, 3.82],
  ['sichuan', 'peace', 41, 2.41],
  ['parkGate', 'parkLook', 12, 2.17],
];
// Sample the route graph once per street instead of traversing every
// junction for each passer-by in every frame. Interpolate the short arc
// between tangents, including on corners that cross +/- pi.
function path(start: string, end: string) {
  const line = route(start, end);
  // A metre of steps takes longer than a metre on the pavement. Bake
  // that difference into the route samples, so tempo, groups and position
  // stay consistent even when the player turns away or jumps in time.
  const flat = pathLength(line),
    count = Math.ceil(flat);
  const times = [0];
  let extra = 0;
  for (let i = 0; i < count; i++) {
    const p = along(line, ((i + 0.5) * flat) / count, 0, true);
    const at = onFlight(p.x, p.z);
    const grade = clamp(Math.min(at + 1.35, 9.35 - at), 0, 1) * Math.abs(Math.cos(p.yaw));
    extra += (grade * 0.66 * flat) / count;
    times.push(((i + 1) * flat) / count + extra);
  }
  const length = times[count],
    n = Math.ceil(length);
  let j = 0;
  const points = Array.from({ length: n + 1 }, (_, i) => {
    const time = (i * length) / n;
    while (j < count - 1 && times[j + 1] < time) j++;
    const at =
      length === flat ? time : ((j + (time - times[j]) / (times[j + 1] - times[j])) * flat) / count;
    const p = along(line, at, 0, true);
    return { x: p.x, z: p.z, c: Math.cos(p.yaw), s: Math.sin(p.yaw), yaw: p.yaw, turn: 0 };
  });
  for (let i = 0; i < n; i++) points[i].turn = wrap(points[i + 1].yaw - points[i].yaw);
  return { points, length, scale: n / length, lap: 2 * (length + Math.min(0.86, length * 0.19)) };
}

type Member = { id: number; across: number; ahead: number; companion: number };
type Party = {
  lane: ReturnType<typeof path>;
  members: Member[];
  offset: number;
  turnAt: number;
  speed: number;
  initial: number;
  delay: number;
  stop: number;
  period: number;
};
type Spectator = {
  x: number;
  z: number;
  yaw: number;
  id: number;
  companion: number;
  overlook: boolean;
  seated?: boolean;
};
const parties: Party[] = [];
const watchers: Spectator[] = [];
const rand = randomFor(41256);
// Ambient ids never alias a suspect or either person in a reconstruction.
const firstId = 1000;
let total = 0;
for (const [a, b, count, width, stops] of walks) {
  const lane = path(a, b);
  let group = 0;
  while (group < count) {
    const n = Math.min(
      count - group,
      width < 1.6 ? 1 : rand() < 0.065 && width > 3 ? 3 : rand() < 0.29 ? 2 : 1,
    );
    const members = Array.from({ length: n }, (_, i) => ({
      id: firstId + total++,
      across: (i - (n - 1) * 0.5) * (0.79 + rand() * 0.19),
      ahead: i ? (rand() - 0.5) * 0.86 : 0,
      companion: n === 1 ? 0 : i === 0 ? 1 : -1,
    }));
    const id = members[0].id;
    const offset = 0.43 * (n - 1) + 0.28;
    const room = Math.max(0, width - offset);
    parties.push({
      lane,
      members,
      offset: (rand() * 0.98 + 0.02) * room,
      turnAt: (rand() - 0.5) * room * 1.81,
      speed: visitor(id).pace * (n > 1 ? 0.91 : 1),
      initial: ((group + rand() * 0.96) / count + 0.181) * lane.lap,
      delay: rand() * 27,
      stop: stops && rand() < 0.46 ? 1.8 + rand() * 4.1 : 0,
      period: 20 + rand() * 23,
    });
    group += n;
  }
}
// The two walks across the moving traffic on Zhongshan Road travel
// in waves. Cars have a clearance interval before anyone steps off a kerb.
function crossing(start: string, end: string, eachSide: number, period: number) {
  const lane = path(start, end);
  const centre = lane.points[Math.floor(lane.length * 0.5)];
  const walkers = Array.from({ length: 2 * eachSide }, (_, i) => ({
    slot: total++,
    lane: (i < eachSide ? 1 : -1) * (0.49 + ((i % eachSide) % 2) * 0.91),
    from: 0.58 + Math.floor((i % eachSide) / 2) * 0.93,
    delay: 3.3 + rand() * 1.43 + Math.floor((i % eachSide) / 2) * 0.65,
    speed: 1.31 + rand() * 0.226,
  }));
  return { lane, centre, walkers, period };
}
const crossings = [crossing('peace', 'chenN', 5, 56), crossing('pierW', 'pierE', 3, 46)];

// River watchers stand in loosely spaced groups beside the actual railing.
// Keep clear of lamps. The centres of groups are irregular, even at rest.
for (let z = -389; z < 442; z += 3.2 + rand() * 11.2) {
  const n = rand() < 0.28 ? 1 : rand() < 0.68 ? 2 : 3;
  if (lamps.some((p: Point) => Math.abs(p.z - z) < 2.1)) continue;
  for (let i = 0; i < n; i++) {
    const at = z + i * (0.84 + rand() * 0.158);
    const towards = i === 0 ? 1 : -1;
    watchers.push({
      x: shore(at) - 0.856 - rand() * 0.612,
      z: at,
      yaw: Math.atan2(-at - 100, 840) + towards * rand() * 0.32,
      id: firstId + total++,
      companion: n > 1 ? towards : 0,
      overlook: true,
    });
  }
}
for (const [a, b] of [
  ['sichuanWest', 'henan'],
  ['nanjing', 'sichuanEast'],
]) {
  const line = route(a, b);
  for (let m = 11; m < pathLength(line) - 3; m += 8 + rand() * 14) {
    const side = rand() < 0.5 ? 1 : -1;
    const n = rand() < 0.35 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const p = along(line, m + i * 0.902, side * (5.18 + rand() * 0.431), true);
      if (Math.abs(p.x + 761) < 13) continue;
      watchers.push({
        x: p.x,
        z: p.z,
        yaw: p.yaw + side * (1.21 + rand() * 0.67),
        id: firstId + total++,
        companion: n === 1 ? 0 : i ? side : -side,
        overlook: false,
      });
    }
  }
}

// Leave some benches empty. Choose people who can sit against the back
// without trapping their packs between their body and the wooden slats.
let guest = 5000;
for (const seat of seats) {
  if (rand() < 0.34) continue;
  const two = rand() < 0.59;
  for (const side of two ? [-1, 1] : [0]) {
    do guest++;
    while (
      visitor(guest).carry !== 'none' ||
      visitor(guest).skirt ||
      visitor(guest).outer === 'overcoat'
    );
    watchers.push({
      x: seat.x - 0.024,
      z: seat.z + side * 0.48 + (rand() - 0.5) * 0.17,
      yaw: 0,
      id: guest,
      companion: -side,
      overlook: true,
      seated: true,
    });
    total++;
  }
}

// Integral of a trapezoidal speed curve. The distance used to plant soles
// and the world position stop and resume together, including after a seek.
export function strolling(time: number, period: number, hold: number) {
  const t = time % period;
  const brake = 0.92;
  const slow = period - hold - 2 * brake;
  const travelled = Math.floor(time / period) * (slow + brake);
  if (t < slow) return { elapsed: travelled + t, pace: 1 };
  const after = t - slow;
  if (after < brake)
    return {
      elapsed: travelled + slow + after * (1 - after / (2 * brake)),
      pace: 1 - after / brake,
    };
  const rise = Math.max(0, t - period + brake);
  return {
    elapsed: travelled + slow + brake * 0.5 + (rise * rise) / (2 * brake),
    pace: rise / brake,
  };
}
function follow(p: Walker, member: Member, group: Party, elapsed: number, pace: number) {
  const { length, lap, scale, points } = group.lane;
  const m = group.initial + group.speed * elapsed + member.ahead;
  const u = promenade(m % lap, length);
  const at = u.at * scale,
    i = Math.min(points.length - 2, Math.floor(at)),
    f = at - i;
  const a = points[i],
    b = points[i + 1];
  const s = a.s + (b.s - a.s) * f,
    c = a.c + (b.c - a.c) * f;
  // Keep mostly to the right, changing lanes gradually near the ends.
  const through = clamp(Math.min(length - u.at, u.at) * 0.116, 0, 1);
  const direction = Math.cos(u.angle);
  const lateral =
    group.offset * through * direction +
    group.turnAt * (1 - through) +
    member.across +
    0.133 * Math.sin(elapsed * 0.53 + p.id * 4.39) +
    0.116 * Math.sin(m * 0.23);
  p.x = a.x + (b.x - a.x) * f - s * lateral;
  p.z = a.z + (b.z - a.z) * f + c * lateral;
  p.yaw = a.yaw + f * a.turn + u.angle;
  p.pace = u.pace * pace;
  p.metres = Math.floor(m / lap) * length * 2 + u.advance - group.initial;
  p.companion = member.companion * direction;
  if (pace < 1)
    p.yaw += (1 - pace) * (member.companion ? member.companion * 0.62 : Math.sin(p.id) * 0.93);
}

// Include the object's entire footprint and a margin for a previous
// avoidance correction. Within each bucket keep the original order.
const furniture = new Map<number, { x: number; z: number; r: number }[]>();
for (const obj of [...fixtures, ...lamps, ...seats]) {
  const halo = obj.r + 2;
  for (let k = Math.floor((obj.z - halo) / 8); k <= Math.floor((obj.z + halo) / 8); k++) {
    let list = furniture.get(k);
    if (!list) furniture.set(k, (list = []));
    list.push(obj);
  }
}
type Person = Walker & {
  passingSide: number;
  distance: number;
  vx: number;
  vz: number;
  px: number;
  pz: number;
  heading: number;
  facing: number;
  seen: number;
  walked: number;
};
const byX = (a: Person, b: Person) => a.x - b.x;
function stepAround(p: Walker, other: Point, r: number) {
  const x = p.x - other.x,
    z = p.z - other.z;
  if (Math.abs(x) >= r || Math.abs(z) >= r) return;
  const d = Math.sqrt(x * x + z * z);
  if (d < r && d > 1e-6) {
    p.x += x * (r / d - 1);
    p.z += z * (r / d - 1);
  }
}
// While the player runs, a transverse walker may reach the same place
// before ordinary shoulder avoidance starts. Estimate time to pass in the
// player's frame, hold the nearer side and ease back after the crossing.
function letPass(
  p: Person,
  cam: Lens,
  ux: number,
  uz: number,
  speed: number,
  phase: 'steer' | 'clearance',
) {
  const x = p.x - cam.x,
    z = p.z - cam.z;
  const ahead = x * ux + z * uz;
  const across = z * ux - x * uz;
  if (ahead < -2.4 || Math.abs(across) > 3.6) return;
  const closing = speed - (p.vx * ux + p.vz * uz);
  const time = ahead / Math.max(2, closing);
  const radius = phase === 'steer' ? 1.26 : 0.89;
  const approach = phase === 'steer' ? (1.42 - time) / 1.06 : (0.82 - time) / 0.64;
  const t = clamp(approach, 0, 1) * clamp((ahead + 2.4) / 2.08, 0, 1);
  const side = Math.sign((p.pz - cam.z) * ux - (p.px - cam.x) * uz || across || 1);
  const shift = side * clamp(radius - side * across, 0, 2.04) * t * t * (3 - 2 * t);
  p.x -= uz * shift;
  p.z += ux * shift;
}
function makeRoom(p: Person, cam: Lens, ux: number, uz: number) {
  const x = p.x - cam.x,
    z = p.z - cam.z;
  // When someone is resting or pivoting, step aside across the player's
  // path. A camera pan alone cannot push anybody down the pavement.
  const yielding = (p.pace ?? 1) < 0.68 && (ux !== 0 || uz !== 0);
  const sx = yielding ? -uz : -Math.sin(p.yaw);
  const sz = yielding ? ux : Math.cos(p.yaw);
  const lateral = x * sx + z * sz,
    ahead = x * sz - z * sx;
  if (yielding && ahead < -1.3) return;
  const side = (p.passingSide ||= Math.sign(lateral || 1));
  const t = yielding
    ? clamp((4 - ahead) / 2.6, 0, 1) * clamp(ahead + 1.3, 0, 1)
    : clamp((3.67 - Math.abs(ahead)) / 2.68, 0, 1) * (p.pace ?? 1);
  const shift = side * clamp(1.24 - side * lateral, 0, 1.34) * t * t * (3 - 2 * t);
  p.x += sx * shift;
  p.z += sz * shift;
  if (!yielding) p.yaw -= ahead * shift * 0.246;
}
// Clear a narrow corridor to an active clue. The endpoints are world
// positions, so simply panning the camera cannot drive the crowd. Keep
// the previous side during a pass and leave acceleration to steer().
function aroundClue(p: Person, cam: Lens, target: Point, width: number, range: number) {
  const dx = target.x - cam.x,
    dz = target.z - cam.z;
  const d2 = dx * dx + dz * dz;
  if (d2 < 0.04 || d2 >= range * range) return;
  const x = p.x - cam.x,
    z = p.z - cam.z;
  const along = (x * dx + z * dz) / d2;
  if (along < -0.07 || along > 1.19) return;
  const d = Math.sqrt(d2);
  const sx = -dz / d,
    sz = dx / d;
  const across = sx * x + sz * z;
  if (Math.abs(across) > 1.45) return;
  const strength =
    clamp((range - d) / 3, 0, 1) *
    clamp((1.19 - along) * 5.8, 0, 1) *
    clamp((along + 0.07) * 10, 0, 1);
  const side = Math.sign((p.px - cam.x) * sx + (p.pz - cam.z) * sz || across || 1);
  const margin = 0.593 + width * Math.min(1, along) + 0.28 * Math.max(0, 1 - (d * along) / 3.6);
  const shift = side * Math.min(1.4, Math.max(0, margin - side * across)) * strength;
  p.x += sx * shift;
  p.z += sz * shift;
}
function avoidScene(p: Person, cam: Lens, layer: EventLayer) {
  if (layer.clearStage) return;
  if (layer.people?.length) {
    for (const other of layer.people) stepAround(p, other, 1.02);
    if (p.distance < 17 && layer.glance !== undefined)
      aroundClue(p, cam, layer.people[0], 0.263, 15);
  }
  if (layer.props)
    for (const clue of layer.props) {
      if (clue.kind === 'print' || clue.kind === 'flag' || clue.kind === 'satchel') continue;
      const r = clue.kind === 'umbrella' ? 0.86 : clue.kind === 'barrier' ? 0.648 : 0.74;
      stepAround(p, clue, r);
      if (p.distance < 13) aroundClue(p, cam, clue, r * 0.54, 11.5);
    }
}
// A local sweep considers each close pair only once. Neighbours begin to
// split before shoulders meet, with a soft fall-off towards the edge.
function separate(list: Person[]) {
  list.sort(byX);
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j],
        dx = b.x - a.x;
      if (dx > 1.72) break;
      const dz = b.z - a.z;
      if (Math.abs(dz) > 1.72 || (a.idle && b.idle)) continue;
      const d2 = dx * dx + dz * dz;
      if (d2 > 2.89) continue;
      // Retain the same reference frame when the two swap sort order.
      const ref = a.id < b.id ? a : b;
      const c = Math.cos(ref.yaw),
        s = Math.sin(ref.yaw);
      const along = dx * c + dz * s,
        across = dz * c - dx * s;
      const split = (b.pz - a.pz) * c - (b.px - a.px) * s;
      const close = clamp((1.66 - Math.abs(along)) / 1.35, 0, 1);
      const weight = clamp((46 - Math.max(a.distance, b.distance)) / 12, 0, 1);
      const amount =
        Math.max(0, 0.73 - Math.abs(across)) * close * close * (3 - 2 * close) * weight;
      const push = amount * Math.sign(Math.abs(across) < 0.186 ? split || across || 1 : across);
      const k = a.idle ? 0 : b.idle ? 1 : a.pace === 0 ? 0 : b.pace === 0 ? 1 : 0.5;
      a.x += s * push * k;
      a.z -= c * push * k;
      b.x -= s * push * (1 - k);
      b.z += c * push * (1 - k);
    }
  }
}

// Steering may change abruptly at a crossroads. Follow the desired path
// with bounded speed and turning, and advance the feet by the distance
// actually walked. A large seek or a new visit starts at the analytical pose.
function steer(p: Person, dt: number, passing: boolean) {
  const dx = p.x - p.px,
    dz = p.z - p.pz;
  const len = Math.hypot(dx, dz);
  const pace = p.pace ?? 1;
  // Near a bend, give the feet time to catch up with the turn instead
  // of dragging the pelvis sideways at the speed used on a straight.
  const c = Math.cos(p.heading),
    s = Math.sin(p.heading);
  const ahead = (dx * c + dz * s) / Math.max(0.001, len);
  const turn = wrap(p.yaw - p.heading);
  const straight = Math.max(0, 1 - Math.abs(turn) * 1.15);
  const detour = passing || (p.distance < 4.25 && pace < 0.68) ? Math.min(1.23, len * 4.1) : 0.14;
  const desired = Math.max(
    detour,
    0.14 + 1.76 * pace * Math.max(0, ahead) * (0.41 + 0.59 * straight),
  );
  // A detour may leave the shoulders facing across the route. Take a
  // short side step until the body catches up, then lengthen the stride.
  const alignment = (dx * Math.cos(p.facing) + dz * Math.sin(p.facing)) / Math.max(0.001, len);
  const lateral = passing ? 1.13 : 0.41;
  const cruise = Math.min(desired, lateral + 1.62 * Math.max(0, alignment));
  const speed = Math.min(1 - Math.exp(-dt * 11), (cruise * dt) / Math.max(0.001, len));
  const fx = dx * speed,
    fz = dz * speed;
  const offsetX = fx - p.vx * dt,
    offsetZ = fz - p.vz * dt;
  const accel = Math.min(1, (5.7 * dt * dt) / Math.max(0.00001, Math.hypot(offsetX, offsetZ)));
  p.x = p.px + p.vx * dt + offsetX * accel;
  p.z = p.pz + p.vz * dt + offsetZ * accel;
  const crossing = (p.z - p.pz) * c - (p.x - p.px) * s;
  const aim = clamp(crossing / Math.max(0.001, dt), -0.9, 0.9) * pace;
  p.yaw = p.heading + clamp((turn + 1.04 * aim) * (1 - Math.exp(-dt * 6.7)), -2.96 * dt, 2.96 * dt);
}
// The last few centimetres of personal space are shared between movers.
// A visitor standing against the railing shouldn't be pushed into the river.
function space(list: Person[]) {
  list.sort(byX);
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j],
        dx = b.x - a.x;
      if (dx > 0.77) break;
      const dz = b.z - a.z;
      if (Math.abs(dz) > 0.61 || (a.idle && b.idle)) continue;
      const d2 = dx * dx + dz * dz;
      if (d2 > 0.61 * 0.61) continue;
      const d = Math.sqrt(Math.max(0.000001, d2)),
        k = a.idle ? 0 : b.idle ? 1 : 0.5;
      const push = (0.61 / d - 1) * clamp((45 - Math.max(a.distance, b.distance)) / 12, 0, 1);
      a.x -= dx * push * k;
      a.z -= dz * push * k;
      b.x += dx * push * (1 - k);
      b.z += dz * push * (1 - k);
    }
  }
}

function cross(people: Person[], road: ReturnType<typeof crossing>, time: number) {
  const stage = Math.floor(time / road.period),
    elapsed = time - stage * road.period;
  const { length, points, scale } = road.lane;
  for (const { slot, lane, from, delay, speed } of road.walkers) {
    const w = people[slot];
    const travel = length - 2 * from;
    const leg = travel + 0.86;
    const reverse = (stage % 2 === 1) !== lane < 0;
    const phase = clamp((elapsed - delay) * speed, 0, leg);
    const u = promenade(phase, travel);
    const metres = reverse ? length - from - u.at : from + u.at;
    const at = metres * scale,
      i = Math.floor(at),
      f = at - i;
    const a = points[i],
      b = points[i + 1];
    w.x = a.x + (b.x - a.x) * f - a.s * lane;
    w.z = a.z + (b.z - a.z) * f + a.c * lane;
    const remaining = (leg - phase) / speed;
    w.yaw =
      a.yaw +
      (reverse ? Math.PI : 0) +
      Math.PI * clamp((elapsed - delay - leg / speed - 1.4) / 2.2, 0, 1);
    w.pace = u.pace;
    w.metres = stage * travel + u.at;
    w.companion = remaining === 0 ? Math.sign(lane) * (reverse ? 1 : -1) : 0;
  }
}

export class Crowd {
  stops: Point[] = [];
  private last = -1;
  private lastX = 0;
  private lastZ = 0;
  private people: Person[] = Array.from({ length: total }, (_, i) => ({
    id: i + firstId,
    x: 0,
    z: 0,
    yaw: 0,
    metres: 0,
    vx: 0,
    vz: 0,
    px: 0,
    pz: 0,
    seen: -1,
    heading: 0,
    facing: 0,
    walked: 0,
    passingSide: 0,
    distance: 0,
    overlook: false,
    idle: false,
    pace: 1,
    companion: 0,
  }));
  private near: Person[] = [];
  private visible: Walker[] = [];
  private cast = new Map<number, Walker>();
  constructor() {
    let slot = total - watchers.length;
    for (const spot of watchers) {
      const p = this.people[slot++];
      p.id = spot.id;
      p.seated = !!spot.seated;
      p.x = spot.x;
      p.z = spot.z;
      p.idle = true;
      p.overlook = spot.overlook && (!spot.seated || p.id % 3 === 1);
      p.companion = spot.companion;
      p.yaw = spot.seated ? 0 : spot.yaw;
    }
  }

  // The alert uses an instant change of facing in the shared rules.
  // Render that as a look over the shoulder. Never move a gameplay target,
  // write animation history to the replay, or point its shoes backwards.
  private followCast(layer: EventLayer, dt: number) {
    if (layer.glance === undefined || !layer.people) {
      if (this.cast.size) this.cast.clear();
      if (layer.people) this.visible.push(...layer.people);
      return;
    }
    for (const person of layer.people) {
      if (person.coat === undefined) {
        this.visible.push(person);
        continue;
      }
      const target = person === layer.people[0];
      const before = this.cast.get(person.id);
      const glance = target ? layer.glance : 0;
      const lookBack = (person.id % 2 ? 1 : -1) * glance;
      const yaw = person.yaw - Math.PI * glance + 0.73 * lookBack * glance * (3 - 2 * glance);
      const body = castBuild(person.id, person.coat);
      const w: Walker = {
        ...person,
        yaw,
        lookBack,
        feet: before?.feet,
        pace: person.idle ? 0 : 1,
        idle: false,
        sprint: target && !!layer.sprint,
      };
      const dx = w.x - (before?.x ?? w.x),
        dz = w.z - (before?.z ?? w.z);
      const cut = !before || before.coat !== w.coat || Math.hypot(dx, dz) > 0.16 + dt * 3.3;
      advanceFeet(w, body, cut ? -1 : dt, dx, dz, yaw - (before?.yaw ?? yaw));
      this.cast.set(w.id, w);
      this.visible.push(w);
    }
  }
  // The result is a borrowed frame, consumed immediately by the renderer.
  at(t: number, cam: Lens, span: number[], layer: EventLayer) {
    const dt = t - this.last;
    const prior = this.last;
    const restart = prior < 0 || dt < 0 || dt > 0.46;
    const dx = cam.x - this.lastX,
      dz = cam.z - this.lastZ;
    const travel = Math.hypot(dx, dz);
    const ahead = !restart && dt > 0 && travel > dt && travel <= 6.3 * dt + 0.055 ? 1 / travel : 0;
    const running = ahead && travel > 4.6 * dt ? Math.min(6.2, travel / dt) : 0;
    const ux = dx * ahead,
      uz = dz * ahead;
    this.lastX = cam.x;
    this.lastZ = cam.z;
    this.last = t;
    const near = this.near,
      visible = this.visible;
    near.length = visible.length = 0;
    this.followCast(layer, restart ? -1 : dt);
    const cos = Math.cos(cam.yaw),
      sin = Math.sin(cam.yaw);
    for (const party of parties) {
      const step = party.stop ? strolling(t + party.delay, party.period, party.stop) : undefined;
      const elapsed = step?.elapsed ?? t;
      // Modulate distance rather than resetting a walk timer. A group
      // eases together and remains in place during a scheduled stop.
      const rhythm =
        elapsed + 0.097 * Math.sin(party.initial + elapsed * (0.48 + 0.32 * party.speed));
      for (const member of party.members)
        follow(this.people[member.id - firstId], member, party, rhythm, step?.pace ?? 1);
    }
    this.stops.length = 0;
    for (const road of crossings) {
      if (t % road.period < road.period - 15) this.stops.push(road.centre);
      cross(this.people, road, t);
    }
    for (const p of this.people) {
      const dx = p.x - cam.x,
        dz = p.z - cam.z,
        dist2 = dx * dx + dz * dz;
      if (restart || dist2 > 18) p.passingSide = 0;
      if (p.feet && (restart || p.seen !== prior || dist2 >= 34 * 34)) p.feet = undefined;
      if (dist2 < 46 * 46) {
        p.distance = Math.sqrt(dist2);
        if (restart || p.seen !== prior) {
          p.vx = p.vz = 0;
          p.px = p.x;
          p.pz = p.z;
        }
        if (!p.idle && !running && dist2 < 16) makeRoom(p, cam, ux, uz);
        near.push(p);
      }
    }
    separate(near);
    for (const p of near) {
      if (p.idle) continue;
      if (running && p.distance < 11) letPass(p, cam, ux, uz, running, 'steer');
      if (p.distance < 5) stepAround(p, cam, restart ? 1.74 : 1.18);
      avoidScene(p, cam, layer);
      const nearby = furniture.get(Math.floor(p.z / 8));
      if (nearby)
        for (const obj of nearby)
          if (Math.abs(obj.z - p.z) < obj.r + 0.18) stepAround(p, obj, obj.r + 0.18);
      if (!restart && p.seen === prior)
        steer(p, dt, ahead > 0 && p.distance < (running ? 8.4 : 3.14));
    }
    space(near);
    for (const p of near) {
      if (p.idle) continue;
      // Neighbour separation can put a walker back in the runner’s path.
      if (running && p.distance < 5.6) letPass(p, cam, ux, uz, running, 'clearance');
      if (p.distance < 3) stepAround(p, cam, 0.92);
      if (!restart && p.seen === prior) {
        const d = Math.hypot(p.x - p.px, p.z - p.pz);
        const forward =
          ((p.x - p.px) * Math.cos(p.facing) + (p.z - p.pz) * Math.sin(p.facing)) /
          Math.max(0.001, d);
        // Neighbours may also move us sideways after steering. Leave a
        // little more room to yield to a fast player walking straight at us.
        const lateral = ahead > 0 && p.distance < (running ? 6.4 : 2.5) ? 1.22 : 0.67;
        const speed = Math.min(2.03, lateral + 1.92 * Math.max(0, forward));
        const limit =
          dt *
          (p.feet && d > dt * 0.77
            ? stepLimit(p, p.feet, visitor(p.id).size, p.x - p.px, p.z - p.pz, speed)
            : speed);
        if (d > limit) {
          const f = limit / d;
          p.x = p.px + (p.x - p.px) * f;
          p.z = p.pz + (p.z - p.pz) * f;
        }
      }
      const onPath = constrain(p);
      p.x = onPath.x;
      p.z = onPath.z;
      const advance = p.metres;
      if (restart || p.seen !== prior) p.walked = advance;
      else {
        const actual = Math.hypot(p.x - p.px, p.z - p.pz);
        p.walked += actual;
        if (dt > 0) {
          p.vx = (p.x - p.px) / dt;
          p.vz = (p.z - p.pz) / dt;
        }
      }
      p.metres = p.walked;
      p.heading = p.yaw;
      // Separation and kerbs can redirect a step after steering. Let the
      // torso face the final path rather than walking sideways to catch up.
      if (!restart && p.seen === prior) {
        const speed = Math.hypot(p.vx, p.vz);
        const travel = Math.atan2(p.vz, p.vx) - p.heading;
        const angle = wrap(travel);
        const align =
          clamp((speed - 0.42) / 0.87, 0, 1) * clamp((2.13 - Math.abs(angle)) * 1.24, 0, 1);
        const delta = p.heading + angle * align - p.facing;
        p.yaw = p.facing + clamp(wrap(delta) * (1 - Math.exp(-dt * 10.4)), -2.96 * dt, 2.96 * dt);
      }
      // Keep steps continuous across the near detail levels and while the
      // player looks away. Distant walkers only need the analytical cycle.
      if (p.distance < 23 || p.feet)
        advanceFeet(
          p,
          visitor(p.id),
          restart || p.seen !== prior ? -1 : dt,
          p.x - p.px,
          p.z - p.pz,
          p.yaw - p.facing,
        );
      p.px = p.x;
      p.pz = p.z;
      p.seen = t;
      p.facing = p.yaw;
    }
    for (const p of this.people) {
      const dx = p.x - cam.x,
        dz = p.z - cam.z;
      const forward = dx * cos + dz * sin;
      if (forward < -2) continue;
      const side = Math.abs(dz * cos - dx * sin);
      if (side > (forward + 7) * span[0] + 4) continue;
      if (layer.clearStage && forward < 14 && forward > -0.5 && side < 5.4) continue;
      visible.push(p);
    }
    return visible;
  }
}
