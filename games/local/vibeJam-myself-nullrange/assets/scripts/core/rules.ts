import { CRAFTS, MISSIONS, PULSE_RANGE, MISSILE_RANGE, validateMission } from './content.ts';
import type { Craft, EnemyKind, Mission } from './content.ts';
import { FLIGHT_CEILING, CRUISE_ALTITUDE, LEVEL_OFF_HEIGHT } from './terrain.ts';
import {
  airframeContact,
  surfaceHeight,
  supplyGates,
  gateDistance,
  crossesGate,
} from './flight-geometry.ts';
import type { SupplyGate } from './flight-geometry.ts';
export { terrainHeight } from './terrain.ts';
export const DT = 1 / 60;
export const PULSE_SPEED = 1100;
export const DIVE_DROP = 180;
export const CHARGE_SECONDS = 1.65;
const ENEMY_CEILING = FLIGHT_CEILING - 15;
export type Point = { x: number; y: number; z: number };
export type Controls = {
  x: number;
  y: number;
  fire: boolean;
  boost: boolean;
  missile: boolean;
  scan: boolean;
};
export const neutral = (): Controls => ({
  x: 0,
  y: 0,
  fire: false,
  boost: false,
  missile: false,
  scan: false,
});
export const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
export const angleDelta = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const direction = (yaw: number, pitch = 0): Point => ({
  x: Math.sin(yaw) * Math.cos(pitch),
  y: Math.sin(pitch),
  z: -Math.cos(yaw) * Math.cos(pitch),
});
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
// Sample the next three seconds along the velocity to catch intervening ridges.
export function terrainAlert(p: Aircraft) {
  if (p.speed <= 0) return false;
  const d = direction(p.yaw, p.pitch);
  for (let i = 0; i <= 12; i++) {
    const r = (p.speed * i) / 4;
    if (p.y + d.y * r < surfaceHeight(p.x + d.x * r, p.z + d.z * r) + (i === 0 ? 100 : 65))
      return true;
  }
  return false;
}
export function interceptPoint(from: Point, target: Point, velocity: Point, speed: number): Point {
  const x = target.x - from.x,
    y = target.y - from.y,
    z = target.z - from.z;
  const a = velocity.x ** 2 + velocity.y ** 2 + velocity.z ** 2 - speed ** 2;
  const b = 2 * (x * velocity.x + y * velocity.y + z * velocity.z);
  const c = x * x + y * y + z * z;
  const discriminant = b * b - 4 * a * c;
  const roots =
    Math.abs(a) < 1e-6
      ? [-c / b]
      : discriminant < 0
        ? []
        : [(-b - Math.sqrt(discriminant)) / (2 * a), (-b + Math.sqrt(discriminant)) / (2 * a)];
  const t = Math.min(4, ...roots.filter((n) => Number.isFinite(n) && n >= 0));
  return {
    x: target.x + velocity.x * t,
    y: target.y + velocity.y * t,
    z: target.z + velocity.z * t,
  };
}
export type Aircraft = Point & {
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  hull: number;
  shield: number;
  energy: number;
};
export type Weapon = {
  heat: number;
  overheated: boolean;
  shotCooldown: number;
  missiles: number;
  missileCooldown: number;
};
export type Enemy = Point & {
  id: number;
  kind: EnemyKind;
  hp: number;
  maxHp: number;
  shield: number;
  yaw: number;
  pitch: number;
  cooldown: number;
  phase: number;
  stage: number;
  telegraph: number;
  chargeHits?: number;
  salvo?: Point;
  priority: boolean;
  travel: number;
  speed: number;
  disengageUntil: number;
};
export type Shot = Point & {
  id: number;
  velocity: Point;
  owner: 'player' | 'enemy';
  target: number;
  missile: boolean;
  life: number;
  source?: number;
  charged?: boolean;
};
export type Impact = Point & {
  kind: 'hit' | 'shield' | 'kill' | 'pickup' | 'damage' | 'crash';
  id: number;
  tick: number;
};
export type State = ReturnType<typeof createRun>;
// These single-aircraft calculations are shared primitives, with no AI/mission/engine authority.
export function advanceFlight(
  p: Aircraft,
  craft: Craft,
  input: Partial<Controls>,
  boosting: boolean,
) {
  const x = Number.isFinite(input.x) ? clamp(input.x!, -1, 1) : 0,
    y = Number.isFinite(input.y) ? clamp(input.y!, -1, 1) : 0;
  p.yaw = angleDelta(p.yaw + x * craft.turn * DT, 0);
  // The available climb rate tapers to zero over the last 1.8 km.
  // Negative input always works, including on the ceiling itself.
  const climb = Math.sqrt(clamp((FLIGHT_CEILING - p.y) / LEVEL_OFF_HEIGHT, 0, 1));
  const limit = p.pitch < 0 ? 1.02 : 0.94;
  const response = p.pitch * y > 0 ? 1 - 0.74 * (p.pitch / limit) ** 2 : 1.15;
  p.pitch = clamp(
    p.pitch + y * craft.pitch * response * DT - p.pitch * DT * (Math.abs(y) < 0.05 ? 1.5 : 0.1),
    -1.02,
    0.94 * climb,
  );
  p.roll += (-x * 0.65 - p.roll) * DT * 7;
  boosting = input.boost === true && p.energy > (boosting ? 0 : 12);
  p.energy = clamp(p.energy + DT * (boosting ? -29 : 20), 0, 100);
  const d = direction(p.yaw, p.pitch);
  const cruise = boosting ? craft.boost : craft.speed;
  // Gravity builds speed on the way down. Carry some of it through the pull-out.
  const target = cruise - craft.speed * d.y * (d.y < 0 ? 0.34 : 0.22);
  p.speed += (target - p.speed) * DT * (boosting ? 3 : 1.4);
  for (const k of ['x', 'y', 'z'] as const) p[k] += d[k] * p.speed * DT;
  if (p.y >= FLIGHT_CEILING) {
    p.y = FLIGHT_CEILING;
    p.pitch = Math.min(0, p.pitch);
  }
  return boosting;
}
export function advanceWeapons(w: Weapon, craft: Craft, fire: boolean) {
  w.shotCooldown = Math.max(0, w.shotCooldown - DT);
  w.missileCooldown = Math.max(0, w.missileCooldown - DT);
  w.heat = Math.max(0, w.heat - DT * (fire ? 0.22 : 0.55));
  if (w.overheated && w.heat < 0.3) w.overheated = false;
  if (!fire || w.overheated || w.shotCooldown > 0) return false;
  w.shotCooldown = 0.13;
  w.heat = Math.min(1, w.heat + craft.heat);
  if (w.heat >= 0.99) w.overheated = true;
  return true;
}
export function consumeMissile(w: Weapon, locked: boolean) {
  if (!locked || w.missiles <= 0 || w.missileCooldown > 0) return false;
  w.missiles--;
  w.missileCooldown = 3;
  return true;
}
export function createRun(mission: Mission = MISSIONS[0], craft: Craft = CRAFTS[0]) {
  validateMission(mission);
  const o = mission.objective,
    route = o.kind === 'escort' ? o.route : null;
  const s = {
    mission,
    craft,
    status: 'running' as 'running' | 'won' | 'lost',
    reason: '',
    tick: 0,
    seed: mission.seed >>> 0,
    player: {
      x: 0,
      y: CRUISE_ALTITUDE,
      z: 0,
      yaw: 0,
      pitch: 0,
      roll: 0,
      speed: craft.speed,
      hull: craft.hull,
      shield: craft.shield,
      energy: 100,
    },
    enemies: [] as Enemy[],
    shots: [] as Shot[],
    burst: null as (PulseAim & { tick: number }) | null,
    pickups: [] as (Point & { id: number; life: number })[],
    gates: [] as SupplyGate[],
    gateExpiry: 0,
    dive: { drop: 0, rounds: 0, until: 0, armed: true },
    tactics: { passes: 0, dives: 0, breaks: 0 },
    events: [] as string[],
    impacts: [] as Impact[],
    nextId: 100,
    wave: -1,
    kills: 0,
    recovered: 0,
    score: 0,
    heat: 0,
    overheated: false,
    shotCooldown: 0,
    missiles: craft.missiles,
    missileCooldown: 0,
    scanCooldown: 0,
    scanTime: 0,
    invulnerable: 0,
    damageAgo: 10,
    notice: '',
    noticeTime: 0,
    boosting: false,
    eliteStage: 1,
    eliteKilled: false,
    transport: route
      ? {
          x: route[0][0],
          y: route[0][1],
          z: route[0][2],
          hull: o.kind === 'escort' ? o.hull : 0,
          yaw: 0,
          leg: 1,
          travel: 0,
          total: route
            .slice(1)
            .reduce(
              (n, p, i) =>
                n +
                distance(
                  { x: p[0], y: p[1], z: p[2] },
                  { x: route[i][0], y: route[i][1], z: route[i][2] },
                ),
              0,
            ),
        }
      : null,
  };
  spawnWave(s);
  return s;
}
function random(s: State) {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0;
  return s.seed / 4294967296;
}
// Use the same terrain samples for line of sight, projectiles and the free
// gunsight. Refine the first contact only when it will be drawn on screen.
function firstObstruction(a: Point, b: Point, n: number) {
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = a.x + (b.x - a.x) * t,
      z = a.z + (b.z - a.z) * t;
    if (a.y + (b.y - a.y) * t < surfaceHeight(x, z)) return i;
  }
  return -1;
}
export function lineClear(a: Point, b: Point) {
  return firstObstruction(a, b, Math.max(1, Math.ceil(distance(a, b) / 12))) === -1;
}
function freeAim(from: Point, d: Point) {
  const at = (r: number) => ({ x: from.x + d.x * r, y: from.y + d.y * r, z: from.z + d.z * r });
  const far = at(PULSE_RANGE);
  const steps = Math.ceil(PULSE_RANGE / 12);
  const index = firstObstruction(from, far, steps);
  if (index <= 0) return far;
  let hi = (index * PULSE_RANGE) / steps,
    lo = hi - PULSE_RANGE / steps;
  for (let i = 0; i < 10; i++) {
    const m = (lo + hi) / 2,
      p = at(m);
    if (p.y < surfaceHeight(p.x, p.z)) hi = m;
    else lo = m;
  }
  return at(hi);
}
export function targetInCone(s: State, degrees = 12, range = PULSE_RANGE) {
  const p = s.player,
    d = direction(p.yaw, p.pitch),
    cone = Math.cos((degrees * Math.PI) / 180);
  let result: Enemy | undefined,
    rank = -Infinity;
  for (const e of s.enemies) {
    const length = distance(e, p);
    if (e.hp <= 0 || length < 1 || length > range) continue;
    const dot = ((e.x - p.x) * d.x + (e.y - p.y) * d.y + (e.z - p.z) * d.z) / length;
    // Prefer the aircraft actually under the nose, using range to break close ties.
    const weight = dot - (0.003 * length) / range;
    if (dot >= cone && weight > rank && lineClear(p, e)) {
      rank = weight;
      result = e;
    }
  }
  return result;
}
export type PulseAim = { from: Point; point: Point; tracked: number };
type MovingTarget = Point & { yaw: number; pitch: number; speed: number };
export function muzzlePosition(p: Aircraft, craft: Craft): Point {
  // Probe 3 is the authored nose tip for all six meshes.
  const n = -craft.samples[3][2],
    d = direction(p.yaw, p.pitch);
  return { x: p.x + d.x * n, y: p.y + d.y * n, z: p.z + d.z * n };
}
export function pulseAim(p: Aircraft, craft: Craft, target?: MovingTarget, id = 0): PulseAim {
  const from = muzzlePosition(p, craft);
  const d = direction(p.yaw, p.pitch);
  if (target && distance(p, target) > -craft.samples[3][2] + 1) {
    const v = direction(target.yaw, target.pitch);
    const point = interceptPoint(
      from,
      target,
      {
        x: v.x * target.speed,
        y: v.y * target.speed,
        z: v.z * target.speed,
      },
      PULSE_SPEED,
    );
    point.y = Math.min(FLIGHT_CEILING, point.y);
    if (lineClear(from, point)) return { from, point, tracked: id };
  }
  return { from, point: freeAim(from, d), tracked: 0 };
}
export function sightSolution(s: State) {
  if (s.burst?.tick === s.tick) return s.burst;
  const tracked = targetInCone(s);
  return pulseAim(s.player, s.craft, tracked, tracked?.id);
}
/** Relative swept segment handles projectile and target movement in one tick. */
export function sweptDistance(a: Point, b: Point, oldTarget: Point, target: Point) {
  const x = a.x - oldTarget.x,
    y = a.y - oldTarget.y,
    z = a.z - oldTarget.z,
    dx = b.x - target.x - x,
    dy = b.y - target.y - y,
    dz = b.z - target.z - z;
  const length2 = dx * dx + dy * dy + dz * dz,
    t = length2 ? clamp(-(x * dx + y * dy + z * dz) / length2, 0, 1) : 0;
  return Math.hypot(x + dx * t, y + dy * t, z + dz * t);
}
function tell(s: State, text: string) {
  s.notice = text;
  s.noticeTime = 2.5;
}
function impact(s: State, kind: Impact['kind'], p: Point) {
  s.impacts.push({ x: p.x, y: p.y, z: p.z, kind, id: s.nextId++, tick: s.tick });
}
function finish(s: State, won: boolean, reason: string) {
  if (s.status !== 'running') return;
  s.status = won ? 'won' : 'lost';
  s.reason = reason;
  if (won) s.score += Math.round((s.player.hull / s.craft.hull) * 500);
  s.events.push(s.status);
}
function spawnWave(s: State) {
  const w = s.mission.waves[++s.wave],
    anchor = s.transport || s.player,
    yaw = anchor.yaw;
  for (const spec of w.enemies) {
    const [side, alt, forward] = spec.offset,
      x = anchor.x + Math.cos(yaw) * side + Math.sin(yaw) * forward,
      z = anchor.z + Math.sin(yaw) * side - Math.cos(yaw) * forward;
    s.enemies.push({
      x,
      y: Math.min(
        FLIGHT_CEILING - 30,
        Math.max(anchor.y + alt - CRUISE_ALTITUDE, surfaceHeight(x, z) + 260),
      ),
      z,
      id: s.nextId++,
      kind: spec.kind,
      hp: spec.hp,
      maxHp: spec.hp,
      shield: spec.shield || 0,
      yaw: spec.priority ? yaw : angleDelta(yaw + Math.PI, 0),
      pitch: 0,
      cooldown: (spec.kind === 'heavy' || spec.kind === 'elite' ? 2.3 : 0.65) + random(s) * 0.6,
      phase: random(s) * 6.28,
      stage: 1,
      telegraph: 0,
      priority: !!spec.priority,
      travel: 0,
      speed: 225,
      disengageUntil: 0,
    });
  }
  s.gates = w.supply ? supplyGates(s.player, w.supply === 'high-left') : [];
  s.gateExpiry = s.tick + 12 * 60;
  tell(
    s,
    s.gates.length
      ? '穿门二选一 · 高门补弹，低门回盾清热'
      : `${s.wave + 1}/${s.mission.waves.length} · ${w.label}`,
  );
  s.events.push('wave');
}
function passGates(s: State, before: Point) {
  if (!s.gates.length) return;
  const p = s.player;
  if (s.tick >= s.gateExpiry) {
    s.gates = [];
    return;
  }
  if (gateDistance(s.gates[0], p) > 0) return;
  const gate = s.gates.find((g) => crossesGate(g, before, p));
  s.gates = [];
  if (!gate) return;
  if (gate.kind === 'arm') {
    s.missiles += 2;
    s.missileCooldown = 0;
    tell(s, '高门穿越 · 导弹 +2，立即可发射');
  } else {
    const added = Math.max(0, Math.min(30, s.craft.shield + 30 - p.shield));
    p.shield += added;
    s.heat = 0;
    s.overheated = false;
    tell(s, `低门穿越 · 护盾 +${Math.round(added)}，机炮冷却`);
  }
  s.tactics.passes++;
  s.events.push('gate');
  impact(s, 'pickup', p);
}
function chargeDive(s: State, oldY: number) {
  const d = s.dive;
  if (s.tick >= d.until) d.rounds = 0;
  if (s.player.pitch > -0.08) d.armed = true;
  // A steady approach to the low ring counts. Small corrections during
  // the approach don't cancel the dive until the pilot levels out.
  if (!d.armed || d.rounds || s.player.pitch > (d.drop ? -0.08 : -0.14)) {
    d.drop = 0;
    return;
  }
  d.drop += Math.max(0, oldY - s.player.y);
  if (d.drop < DIVE_DROP) return;
  d.armed = false;
  d.drop = 0;
  d.rounds = 6;
  d.until = s.tick + 360;
  s.tactics.dives++;
  s.events.push('dive');
  tell(s, '俯冲突袭 · 拉起，6 秒内 6 发强化弹');
}
function canSpawn(s: State) {
  const w = s.mission.waves[s.wave + 1];
  if (!w || s.enemies.filter((e) => e.hp > 0).length + w.enemies.length > 8) return false;
  const g = w.gate;
  return g.kind === 'clear'
    ? !s.enemies.some((e) => e.hp > 0)
    : g.kind === 'recovered'
      ? s.recovered >= g.value
      : g.kind === 'route'
        ? !!s.transport && s.transport.travel / s.transport.total >= g.value
        : s.eliteStage >= g.value;
}
export function damagePlayer(s: State, amount: number, reason: string) {
  if (s.status !== 'running' || s.invulnerable > 0 || !Number.isFinite(amount) || amount <= 0)
    return;
  const blocked = Math.min(s.player.shield, amount);
  s.player.shield -= blocked;
  s.player.hull = Math.max(0, s.player.hull - (amount - blocked));
  if (blocked > 0 && s.player.shield === 0) {
    s.events.push('shield');
    impact(s, 'shield', s.player);
  }
  s.damageAgo = 0;
  s.invulnerable = 0.6;
  s.events.push('damage');
  impact(s, 'damage', s.player);
  tell(s, reason);
  if (!s.player.hull) finish(s, false, reason);
}
function hit(s: State, e: Enemy, amount: number, missile: boolean) {
  if (e.hp <= 0) return;
  if (e.kind === 'elite' && s.enemies.some((a) => a.hp > 0 && a.kind !== 'elite')) {
    tell(s, '精英护盾链接 · 先击落护航机');
    return;
  }
  const blocked = Math.min(e.shield, amount);
  e.shield -= blocked;
  amount -= blocked;
  if (blocked > 0 && e.shield === 0) {
    s.events.push('shield');
    impact(s, 'shield', e);
  }
  // Phase thresholds stop a single volley skipping reinforcements and their readable transition.
  const floor = e.kind === 'elite' && e.stage < 3 ? e.maxHp * (1 - e.stage / 3) : 0;
  e.hp = Math.max(floor, e.hp - amount);
  s.events.push('hit');
  impact(s, 'hit', e);
  if (e.hp > 0 && e.telegraph > 0) {
    e.chargeHits = (e.chargeHits || 0) + (missile ? 2 : 1);
    if (e.chargeHits >= 2) {
      e.telegraph = 0;
      e.cooldown = 5;
      e.chargeHits = 0;
      delete e.salvo;
      s.tactics.breaks++;
      s.events.push('interrupt');
      impact(s, 'shield', e);
      tell(s, '齐射已打断 · 追击反攻');
    }
  }
  if (e.kind === 'elite' && e.stage < 3 && e.hp <= floor) {
    e.stage++;
    s.eliteStage = e.stage;
    e.shield = 80;
    e.cooldown = 2.2;
    e.telegraph = 0;
    e.chargeHits = 0;
    delete e.salvo;
    while (canSpawn(s)) spawnWave(s);
    tell(s, `精英阶段 ${e.stage}/3 · 先清护航` + (s.gates.length ? '，可穿门补给' : ''));
    s.events.push('phase');
  }
  if (!e.hp) {
    s.kills++;
    s.score += e.kind === 'elite' ? 600 : 100;
    s.events.push('kill');
    impact(s, 'kill', e);
    if (e.kind === 'elite') s.eliteKilled = true;
    s.pickups.push({
      x: e.x,
      y: e.y,
      z: e.z,
      id: s.nextId++,
      life: s.mission.objective.kind === 'recover' ? s.mission.timeLimit + 1 : 80,
    });
  }
}
function spawnShot(
  s: State,
  owner: Shot['owner'],
  from: Point,
  to: Point,
  speed: number,
  target = 0,
  source = 0,
  charged = false,
) {
  if (s.shots.length >= 96) return;
  const n = distance(from, to) || 1;
  s.shots.push({
    ...from,
    id: s.nextId++,
    owner,
    target,
    source,
    charged,
    missile: !!target,
    life: target ? 8 : 4,
    velocity: {
      x: ((to.x - from.x) / n) * speed,
      y: ((to.y - from.y) / n) * speed,
      z: ((to.z - from.z) / n) * speed,
    },
  });
}
export function enemyCanFire(e: Enemy, target: Point, aim: Point = target) {
  const d = direction(e.yaw, e.pitch),
    n = distance(e, aim) || 1;
  return (
    distance(e, target) < 1700 &&
    distance(e, target) > 120 &&
    ((aim.x - e.x) * d.x + (aim.y - e.y) * d.y + (aim.z - e.z) * d.z) / n >=
      Math.cos((18 * Math.PI) / 180) &&
    lineClear(e, target)
  );
}
function moveTransport(s: State) {
  const t = s.transport,
    o = s.mission.objective;
  if (!t || o.kind !== 'escort' || t.leg >= o.route.length) return;
  const a = o.route[t.leg],
    to = { x: a[0], y: a[1], z: a[2] },
    n = distance(t, to),
    move = Math.min(n, o.speed * DT);
  t.yaw = Math.atan2(to.x - t.x, -(to.z - t.z));
  for (const k of ['x', 'y', 'z'] as const) t[k] += ((to[k] - t[k]) / Math.max(n, 0.001)) * move;
  t.travel = Math.min(t.total, t.travel + move);
  t.y = Math.max(t.y, surfaceHeight(t.x, t.z) + 30);
  if (n <= o.speed * DT) t.leg++;
}
function advanceEnemy(s: State, e: Enemy) {
  if (e.hp <= 0) return;
  const p = s.player,
    target = s.transport && e.kind !== 'skirmisher' ? s.transport : p,
    dist = distance(e, target),
    heavy = e.kind === 'heavy' || e.kind === 'elite';
  let yaw = Math.atan2(target.x - e.x, -(target.z - e.z));
  if (!e.priority) {
    if (dist < 620 && s.tick >= e.disengageUntil + 210) e.disengageUntil = s.tick + 330;
    if (e.kind === 'skirmisher' && dist < 1100)
      yaw += Math.sin(s.tick * DT * 0.35 + e.phase) > 0 ? 0.85 : -0.85;
    else if (dist < 500) yaw += 1.7;
    let avoidX = 0,
      avoidZ = 0;
    for (const other of s.enemies) {
      if (other === e || other.hp <= 0) continue;
      const gap = Math.hypot(e.x - other.x, e.z - other.z);
      if (gap > 0 && gap < 500) {
        const weight = (1 - gap / 500) * 2;
        avoidX += ((e.x - other.x) / gap) * weight;
        avoidZ += ((e.z - other.z) / gap) * weight;
      }
    }
    yaw = Math.atan2(Math.sin(yaw) + avoidX, Math.cos(yaw) - avoidZ);
    // Extend straight after the merge. Following every change of player
    // altitude here makes the two aircraft spiral around an unreachable offset.
    const extending = s.tick < e.disengageUntil;
    if (extending) yaw = e.yaw;
    const rate = heavy ? 0.3 : e.kind === 'skirmisher' ? 0.57 : 0.66;
    e.yaw = angleDelta(e.yaw + clamp(angleDelta(yaw, e.yaw), -rate * DT, rate * DT), 0);
    const look = direction(e.yaw),
      safeY = Math.min(
        ENEMY_CEILING,
        Math.max(
          CRUISE_ALTITUDE * 0.7,
          extending ? e.y : target.y + Math.sin(e.phase) * Math.min(200, dist * 0.12),
          surfaceHeight(e.x + look.x * 700, e.z + look.z * 700) + 240,
        ),
      );
    const pitch = Math.atan2(
      safeY - e.y,
      Math.max(650, Math.hypot(target.x - e.x, target.z - e.z)),
    );
    e.pitch += clamp(pitch - e.pitch, -0.45 * DT, 0.45 * DT);
  }
  const speed = e.priority
    ? 155
    : s.tick < e.disengageUntil
      ? heavy
        ? 270
        : 340
      : heavy
        ? dist > 1100
          ? 240
          : 185
        : e.kind === 'skirmisher'
          ? dist > 1400
            ? 290
            : 230
          : dist > 900
            ? 310
            : 225;
  const d = direction(e.yaw, e.priority ? 0 : e.pitch);
  e.speed = speed;
  for (const k of ['x', 'y', 'z'] as const) e[k] += d[k] * speed * DT;
  e.travel += speed * DT;
  e.y = clamp(Math.max(e.y, surfaceHeight(e.x, e.z) + 30), 40, ENEMY_CEILING);
  if (e.y === ENEMY_CEILING && e.pitch > 0) e.pitch = 0;
  e.cooldown -= DT;
  if (e.priority) return;
  if (heavy && e.cooldown > 0 && e.cooldown <= CHARGE_SECONDS) {
    const forward = (target.x - e.x) * d.x + (target.y - e.y) * d.y + (target.z - e.z) * d.z;
    if (dist > 2450 || dist < 120 || forward < 0.65 * dist || !lineClear(e, target)) {
      e.cooldown = CHARGE_SECONDS;
      e.telegraph = 0;
      e.chargeHits = 0;
      delete e.salvo;
      return;
    }
    e.telegraph = 1 - e.cooldown / CHARGE_SECONDS;
  }
  if (e.cooldown <= 0 || (heavy && e.telegraph > 0 && !e.salvo)) {
    const heading = direction(target.yaw, target === p ? p.pitch : 0);
    const targetSpeed =
      target === p
        ? p.speed
        : s.mission.objective.kind === 'escort'
          ? s.mission.objective.speed
          : 0;
    // Commit to a point before the volley so changing altitude can evade it.
    const lead = Math.max(0, e.cooldown);
    const aim =
      e.salvo ||
      interceptPoint(
        { x: e.x + d.x * speed * lead, y: e.y + d.y * speed * lead, z: e.z + d.z * speed * lead },
        {
          x: target.x + heading.x * targetSpeed * lead,
          y: target.y + heading.y * targetSpeed * lead,
          z: target.z + heading.z * targetSpeed * lead,
        },
        { x: heading.x * targetSpeed, y: heading.y * targetSpeed, z: heading.z * targetSpeed },
        heavy ? 560 : 510,
      );
    if (e.cooldown > 0) {
      e.salvo = aim;
      return;
    }
    delete e.salvo;
    e.telegraph = 0;
    e.chargeHits = 0;
    if (enemyCanFire(e, target, aim)) {
      const count = e.kind === 'elite' ? e.stage * 2 + 1 : heavy ? 3 : 1;
      for (let i = 0; i < count; i++) {
        const angle = (i - (count - 1) / 2) * 0.035,
          dx = aim.x - e.x,
          dz = aim.z - e.z;
        const to = {
          x: e.x + dx * Math.cos(angle) - dz * Math.sin(angle),
          y: aim.y + (random(s) - 0.5) * 9,
          z: e.z + dx * Math.sin(angle) + dz * Math.cos(angle),
        };
        if (enemyCanFire(e, target, to)) spawnShot(s, 'enemy', e, to, heavy ? 560 : 510, 0, e.id);
      }
      e.cooldown = heavy ? 4.8 - e.stage * 0.5 : 2.8 + random(s);
      s.events.push('enemy-fire');
    } else if (heavy) e.cooldown = CHARGE_SECONDS;
  }
}
export function step(s: State, input: Partial<Controls> = {}) {
  s.events = [];
  if (s.status !== 'running') return;
  s.tick++;
  s.impacts = s.impacts.filter((e) => s.tick - e.tick < 50).slice(-40);
  const oldTransport = s.transport ? { ...s.transport } : null;
  moveTransport(s);
  while (canSpawn(s)) spawnWave(s);
  const p = s.player,
    before = new Map<number, Point>([
      [0, { ...p }],
      ...s.enemies.map((e) => [e.id, { ...e }] as [number, Point]),
    ]);
  for (const key of ['scanCooldown', 'scanTime', 'invulnerable', 'noticeTime'] as const)
    s[key] = Math.max(0, s[key] - DT);
  s.damageAgo += DT;
  const previousPose = { ...p };
  s.boosting = advanceFlight(p, s.craft, input, s.boosting);
  const contact = airframeContact(previousPose, p, s.craft.samples);
  if (contact) {
    Object.assign(p, contact);
    p.speed = 0;
    p.hull = 0;
    p.shield = 0;
    s.boosting = false;
    impact(s, 'crash', p);
    s.events.push('crash');
    finish(s, false, '撞击地形 · 机体损毁');
    return;
  }
  if (s.tick % 90 === 0 && terrainAlert(p)) s.events.push('danger');
  if (s.status !== 'running') return;
  passGates(s, previousPose);
  chargeDive(s, previousPose.y);
  // Training and supply confer a one-off overshield, not a higher recharge cap.
  if (s.damageAgo > 5 && p.shield < s.craft.shield)
    p.shield = Math.min(s.craft.shield, p.shield + 7 * DT);
  if (advanceWeapons(s, s.craft, input.fire === true)) {
    const aim = sightSolution(s);
    s.burst = { ...aim, tick: s.tick };
    const charged = s.dive.rounds > 0;
    spawnShot(s, 'player', aim.from, aim.point, PULSE_SPEED, 0, 0, charged);
    if (charged) s.dive.rounds--;
    s.events.push('shoot');
    if (s.overheated) tell(s, '武器过热 · 松开开火冷却');
  }
  if (input.missile === true) {
    const target = targetInCone(s, 25, MISSILE_RANGE);
    if (consumeMissile(s, !!target)) {
      spawnShot(s, 'player', muzzlePosition(p, s.craft), target!, 740, target!.id);
      s.events.push('missile');
    } else if (!target) tell(s, '未锁定 · 将目标带入前方锁定框');
    else if (!s.missiles) tell(s, '导弹耗尽 · 使用脉冲炮');
  }
  if (input.scan === true && s.scanCooldown === 0) {
    s.scanTime = 6;
    s.scanCooldown = 10;
    s.events.push('scan');
    tell(s, '磁吸 6 秒 · 接近 900 米内的蓝色残骸');
  }
  for (const e of s.enemies) {
    advanceEnemy(s, e);
    if (e.hp > 0 && sweptDistance(before.get(0)!, p, before.get(e.id) || e, e) < 14)
      damagePlayer(s, 14, '与敌机相撞 · 拉开距离');
  }
  for (const shot of s.shots) {
    if (s.status !== 'running') break;
    const a = { x: shot.x, y: shot.y, z: shot.z };
    if (shot.missile) {
      const target = s.enemies.find((e) => e.id === shot.target && e.hp > 0);
      if (target) {
        const n = distance(shot, target) || 1;
        for (const k of ['x', 'y', 'z'] as const)
          shot.velocity[k] += (((target[k] - shot[k]) / n) * 800 - shot.velocity[k]) * DT * 5;
      }
    }
    for (const k of ['x', 'y', 'z'] as const) shot[k] += shot.velocity[k] * DT;
    shot.life -= DT;
    if (!lineClear(a, shot)) {
      shot.life = 0;
      continue;
    }
    if (shot.owner === 'player') {
      for (const e of s.enemies)
        if (e.hp > 0 && sweptDistance(a, shot, before.get(e.id) || e, e) < 12 && lineClear(a, e)) {
          hit(s, e, shot.missile ? 90 : shot.charged ? 27 : 18, shot.missile);
          shot.life = 0;
          break;
        }
    } else if (sweptDistance(a, shot, before.get(0)!, p) < 7 && lineClear(a, p)) {
      damagePlayer(s, 14, '敌方炮火击穿机体');
      shot.life = 0;
    } else if (
      s.transport &&
      oldTransport &&
      sweptDistance(a, shot, oldTransport, s.transport) < 14
    ) {
      s.transport.hull = Math.max(0, s.transport.hull - 9);
      shot.life = 0;
      s.events.push('escort-hit');
      if (!s.transport.hull) finish(s, false, '运输机被击落 · 优先拦截攻击它的重机');
    }
  }
  s.shots = s.shots.filter((b) => b.life > 0);
  s.enemies = s.enemies.filter((e) => e.hp > 0);
  for (const item of s.pickups) {
    item.life -= DT;
    const n = distance(item, p);
    if (n < (s.scanTime > 0 ? 900 : 140)) {
      const move = Math.min(1, DT * ((s.scanTime > 0 ? 700 : 360) / Math.max(1, n) + 2.6));
      for (const k of ['x', 'y', 'z'] as const) item[k] += (p[k] - item[k]) * move;
    }
    if (distance(item, p) < 20) {
      item.life = 0;
      s.recovered++;
      s.score += 50;
      const shieldBefore = p.shield,
        energyBefore = p.energy;
      if (p.shield < s.craft.shield) p.shield = Math.min(s.craft.shield, p.shield + 20);
      p.energy = Math.min(100, p.energy + 25);
      const shield = Math.floor(p.shield - shieldBefore),
        energy = Math.floor(p.energy - energyBefore);
      tell(
        s,
        '回收 +50 分' + (shield ? '  护盾 +' + shield : '') + (energy ? '  能量 +' + energy : ''),
      );
      s.events.push('pickup');
      impact(s, 'pickup', item);
    }
  }
  s.pickups = s.pickups.filter((i) => i.life > 0);
  const o = s.mission.objective,
    allSpawned = s.wave === s.mission.waves.length - 1;
  if (o.kind === 'intercept' && s.enemies.some((e) => e.priority && e.travel >= o.escapeDistance))
    finish(s, false, '信标机逃出边界 · 使用加速优先截击');
  if (s.tick * DT >= s.mission.timeLimit) finish(s, false, '任务超时 · 完成当前目标');
  const won =
    o.kind === 'recover'
      ? s.recovered >= o.count
      : o.kind === 'escort'
        ? !!s.transport && s.transport.leg >= o.route.length && s.transport.hull > 0
        : o.kind === 'elite'
          ? s.eliteKilled
          : allSpawned && !s.enemies.length;
  if (won)
    finish(
      s,
      true,
      o.kind === 'recover'
        ? '黑匣回声全部回收'
        : o.kind === 'escort'
          ? '运输机安全抵达终点'
          : o.kind === 'elite'
            ? '精英核心已摧毁'
            : o.kind === 'intercept'
              ? '全部逃逸信标已拦截'
              : '空域已肃清',
    );
}
