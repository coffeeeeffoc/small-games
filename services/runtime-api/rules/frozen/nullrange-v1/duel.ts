import { CRAFTS, MISSIONS, MISSILE_RANGE, PULSE_RANGE } from './content.ts';
import { airframeContact, surfaceHeight } from './flight-geometry.ts';
import { FLIGHT_CEILING } from './terrain.ts';
import {
  createRun,
  advanceFlight,
  advanceWeapons,
  consumeMissile,
  angleDelta,
  direction,
  distance,
  clamp,
  DT,
  lineClear,
  interceptPoint,
  sweptDistance,
  damagePlayer,
} from './rules.ts';
import type { State, Point, Shot, Enemy } from './rules.ts';

type Input = {
  x: number;
  y: number;
  fire: boolean;
  boost: boolean;
  scan: boolean;
  special: boolean;
};
type Projectile = Shot & { source: number };
type Dogfight = { pilots: State[]; rounds: Projectile[]; next: number };
const axes = ['x', 'y', 'z'] as const;
const mission = {
  ...MISSIONS[0],
  title: '山谷决斗',
  timeLimit: 90,
  waves: MISSIONS[0].waves.slice(0, 1),
};
const craft = CRAFTS[0];
function flight(seed: number): Dogfight {
  const pilots = [1, -1].map((side) => {
    const s = createRun();
    s.mission = mission;
    s.enemies = [];
    s.player.z = side * 1140;
    s.player.x = side * (68 + ((seed >>> 0) % 50));
    s.player.y = 1780;
    s.player.yaw = side === 1 ? 0 : Math.PI;
    s.notice = '正面迎击 · 干扰可解除导弹追踪';
    s.noticeTime = 3;
    return s;
  });
  return { pilots, rounds: [], next: 300 };
}
function notice(s: State, text: string) {
  s.noticeTime = 1.3;
  s.notice = text;
}
function striking(g: Dogfight, seat: number, o: Input) {
  const s = g.pilots[seat],
    p = s.player,
    other = g.pilots[1 - seat].player;
  const shoot = advanceWeapons(s, craft, o.fire);
  if (!shoot && !o.special) return;
  const d = direction(p.yaw, p.pitch),
    n = distance(p, other) || 1;
  const cosine = ((other.x - p.x) * d.x + (other.y - p.y) * d.y + (other.z - p.z) * d.z) / n;
  const visible =
    n <= MISSILE_RANGE && cosine >= Math.cos((25 * Math.PI) / 180) && lineClear(p, other);
  const from = { x: p.x + 15 * d.x, y: p.y + 15 * d.y, z: p.z + 15 * d.z };
  function launch(target: Point, missile: boolean) {
    const factor = (missile ? 750 : 1100) / (distance(from, target) || 1);
    const v = {
      x: (target.x - from.x) * factor,
      y: (target.y - from.y) * factor,
      z: (target.z - from.z) * factor,
    };
    g.rounds.push({
      ...from,
      id: ++g.next,
      source: seat,
      target: 1 - seat,
      velocity: v,
      missile,
      life: missile ? 5.3 : 1.7,
      owner: 'player',
    });
    s.events.push(missile ? 'missile' : 'shoot');
  }
  if (shoot) {
    const v = direction(other.yaw, other.pitch);
    for (const k of axes) v[k] *= other.speed;
    const tracked = visible && n <= PULSE_RANGE && cosine > Math.cos((12 * Math.PI) / 180);
    launch(
      tracked
        ? interceptPoint(from, other, v, 1100)
        : { x: p.x + d.x * 300, y: p.y + d.y * 300, z: p.z + d.z * 300 },
      false,
    );
  }
  if (o.special) {
    if (consumeMissile(s, visible)) launch(other, true);
    else if (!visible) notice(s, '将敌机带入锁定框');
  }
}
// Advance both aircraft before any projectile or damage. A last volley can draw even
// when the first seat scores a lethal hit during this simulation step.
function step(g: Dogfight, inputs: Input[], tick: number) {
  const before = g.pilots.map((s) => ({ ...s.player }));
  for (const [i, s] of g.pilots.entries()) {
    s.tick = tick;
    s.events = [];
    s.impacts = s.impacts.filter((e) => tick - e.tick <= 45).slice(-18);
    for (const key of ['scanCooldown', 'scanTime', 'noticeTime', 'invulnerable'] as const)
      s[key] = Math.max(0, s[key] - DT);
    const p = s.player,
      order = inputs[i];
    s.boosting = advanceFlight(p, craft, order, s.boosting);
    if (p.y > FLIGHT_CEILING) {
      p.y = FLIGHT_CEILING;
      p.pitch = -0.25;
    }
    const contact = airframeContact(before[i], p, craft.samples);
    if (contact) {
      Object.assign(p, contact, { hull: 0, shield: 0, speed: 0 });
      s.impacts.push({ x: p.x, y: p.y, z: p.z, kind: 'crash', tick, id: ++g.next });
      s.status = 'lost';
      s.reason = '撞击地形';
      s.events.push('crash');
      continue;
    }
    const range = Math.hypot(p.x, p.z);
    if (range > 4300 && tick % 60 === 1) notice(s, '接近空域边界 · 调头返回');
    if (range > 5100 && tick % 30 === 0) damagePlayer(s, 12, '飞出交战空域');
    if (p.y - surfaceHeight(p.x, p.z) < 140 && tick % 40 === 0) notice(s, '地形迫近 · 立即拉升');
    if (order.scan && !s.scanCooldown) {
      s.scanTime = 1.7;
      s.scanCooldown = 9;
      s.events.push('scan');
      notice(s, '干扰已释放 · 来袭导弹失去追踪');
    }
  }
  for (let seat = 0; seat < 2; seat++)
    if (g.pilots[seat].player.hull > 0) striking(g, seat, inputs[seat]);
  if (sweptDistance(before[0], g.pilots[0].player, before[1], g.pilots[1].player) < 13)
    for (const s of g.pilots) damagePlayer(s, 21, '与对手机体相撞');
  g.rounds = g.rounds.filter((b) => {
    const seat = 1 - b.source,
      attacker = g.pilots[b.source],
      s = g.pilots[seat],
      p = s.player;
    const old = { x: b.x, y: b.y, z: b.z };
    if (b.missile && s.scanTime) b.target = -1;
    if (b.missile && b.target === seat) {
      const norm = distance(b, p) || 1;
      for (const k of axes)
        b.velocity[k] += (((p[k] - b[k]) * 815) / norm - b.velocity[k]) * DT * 5;
      if (norm < 1100 && tick % 28 === 0) notice(s, '导弹接近 · 点按干扰');
    }
    for (const k of axes) b[k] += b.velocity[k] * DT;
    if ((b.life -= DT) <= 0 || !lineClear(old, b)) return false;
    if (sweptDistance(old, b, before[seat], p) > (b.missile ? 24 : 14)) return true;
    if (p.hull <= 0 || s.invulnerable > 0) return false;
    const was = p.shield + p.hull;
    damagePlayer(s, b.missile ? 27 : 4, b.missile ? '遭到导弹命中' : '遭到机炮命中');
    s.invulnerable = 0.075;
    attacker.score += Math.round(was - p.shield - p.hull);
    const kind = p.hull > 0 ? 'hit' : 'kill';
    attacker.impacts.push({ x: p.x, y: p.y, z: p.z, tick, id: ++g.next, kind });
    attacker.events.push(kind);
    if (!p.hull) attacker.kills++;
    return false;
  });
}
function seat(g: Dogfight, i: number): State {
  const p = g.pilots[1 - i].player;
  const e: Enemy = {
    id: 2,
    x: p.x,
    y: p.y,
    z: p.z,
    hp: p.hull,
    maxHp: craft.hull,
    shield: p.shield,
    kind: 'interceptor',
    yaw: p.yaw,
    pitch: p.pitch,
    speed: p.speed,
    cooldown: 0,
    phase: 0,
    stage: 1,
    travel: 0,
    disengageUntil: 0,
    telegraph: 0,
    priority: true,
  };
  return {
    ...g.pilots[i],
    enemies: p.hull ? [e] : [],
    shots: g.rounds.map((b) => ({ ...b, owner: b.source === i ? 'player' : 'enemy' })),
  };
}
function bot(g: Dogfight, seat: number, difficulty: number, tick: number) {
  const s = g.pilots[seat],
    p = s.player,
    target = g.pilots[1 - seat].player;
  const dx = target.x - p.x,
    dz = target.z - p.z,
    n = Math.hypot(dx, dz);
  const yaw = angleDelta(Math.atan2(dx, -dz), p.yaw),
    wobble = [0.24, 0.085, 0.02][difficulty] * Math.sin(tick / 37);
  const d = direction(p.yaw, p.pitch);
  const climbing = surfaceHeight(p.x + d.x * 520, p.z + d.z * 520) > p.y - 160;
  const home = Math.hypot(p.x, p.z) > 4050;
  const pitch = climbing ? 0.62 : Math.atan2(target.y - p.y, n);
  const turn = home ? angleDelta(Math.atan2(-p.x, p.z), p.yaw) : yaw;
  // Break across a close head-on pass. Occasionally fly straight to separate
  // fighters that are chasing each other around the same turning circle.
  const facing = Math.abs(angleDelta(Math.atan2(-dx, dz), target.yaw));
  const merge = !home && n < [0, 680, 900][difficulty] && facing < 0.62 && Math.abs(yaw) < 1.35;
  const extend =
    !home && n < 1160 && Math.abs(yaw) > 0.7 && tick > 420 && (tick + 127 * seat) % 620 < 121;
  return {
    x: merge ? (yaw > 0 ? -1 : 1) : extend ? 0 : clamp(turn * 2.2 + wobble, -1, 1),
    y:
      merge && p.y < 2400 && !climbing ? 0.63 : clamp((pitch - p.pitch + wobble * 0.26) * 3, -1, 1),
    fire: Math.abs(yaw) < 0.32 && n < 1750 && tick % 85 < [31, 54, 76][difficulty],
    special: Math.abs(yaw) < 0.32 && n < 2850 && tick % [460, 271, 108][difficulty] === 0,
    boost: extend || (n > 1800 && Math.abs(yaw) < 0.45),
    scan:
      difficulty > 0 &&
      g.rounds.some(
        (b) => b.missile && b.target === seat && distance(b, p) < [0, 420, 880][difficulty],
      ),
    ax: 0,
    ay: 0,
  };
}
const health = (s: State) => s.player.hull + s.player.shield;
export const dogfight = {
  id: 'vibeJam-myself-nullrange',
  title: '山谷决斗',
  mode: 'dogfight',
  rules:
    '战隼同型机，90 秒内击落对手或在终场保有更多机体与护盾。干扰使导弹脱锁 1.7 秒，冷却 9 秒。',
  initial: flight,
  step,
  seat,
  bot,
  score: (g: Dogfight, i: number) => g.pilots[i].score,
  over: (g: Dogfight) => g.pilots.some((s) => s.player.hull === 0),
  compare: (g: Dogfight) => health(g.pilots[0]) - health(g.pilots[1]),
  effort: (g: Dogfight) => g.pilots.some((s) => s.score > 0),
  pack: (g: Dogfight) => ({ ...g, pilots: g.pilots.map(({ mission, craft, ...s }) => s) }),
  unpack: (g: Dogfight) => ({ ...g, pilots: g.pilots.map((s) => ({ ...s, mission, craft })) }),
};
