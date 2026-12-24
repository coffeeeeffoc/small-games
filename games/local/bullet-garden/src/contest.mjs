import { createGame, startGame, step, chooseUpgrade, castSkill, dash } from './simulation.mjs';
import { dayIndex, refresh } from './journal.mjs';

export const ROUND_FRAMES = 30 * 60;
export const COURSES = ['meadow', 'wetland', 'windpass'];
export const TRAINERS = ['见习园丁', '巡园队长', '花枪大师'];
export function courseForDay(day) {
  return { level: COURSES[day % COURSES.length], seed: Math.imul(day, 2654435761) >>> 0, day };
}
// A flower ticket carries a course, a short seed and a self-reported target.
// The last digit catches typing mistakes. Tickets never enter a ranked board or economy.
function checkDigit(body) {
  return body.split('').reduce((sum, digit, i) => sum + Number(digit) * (i % 2 ? 3 : 1), 0) % 10;
}
export function ticketFor(level, seed, kills) {
  if (
    !COURSES.includes(level) ||
    !Number.isInteger(seed) ||
    seed < 0 ||
    seed > 999 ||
    !Number.isInteger(kills) ||
    kills < 0 ||
    kills > 99
  )
    return '';
  const body =
    '1' +
    (COURSES.indexOf(level) + 1) +
    String(seed).padStart(3, '0') +
    String(kills).padStart(2, '0');
  return body + checkDigit(body);
}
export function readTicket(raw) {
  if (
    typeof raw !== 'string' ||
    !/^1[123][0-9]{6}$/.test(raw) ||
    checkDigit(raw.slice(0, 7)) !== Number(raw[7])
  )
    return null;
  return {
    level: COURSES[Number(raw[1]) - 1],
    seed: Number(raw.slice(2, 5)),
    kills: Number(raw.slice(5, 7)),
  };
}
export function makeRound(level, seed) {
  if (!COURSES.includes(level)) throw Error('Invalid garden course');
  const s = startGame(
    createGame(level, seed, { xp: 450, upgrades: { health: 2, attack: 2, fireRate: 2 } }),
  );
  s.contest = true;
  s.frame = 0;
  s.spawnTimer = 0.35;
  s.encounter.kind = null;
  s.duration = 30;
  s.progression.nextOfferAt = Infinity;
  s.skillSlots.forEach((slot) => (slot.energy = 100));
  return s;
}
export function score(s) {
  return {
    kills: s.kills,
    time: Math.round((1000 * s.frame) / 60),
    hp: Math.ceil((s.player.hp / s.player.maxHp) * 100),
  };
}
export function compare(a, b) {
  return Math.sign(a.kills - b.kills || a.time - b.time || a.hp - b.hp);
}
export function advanceRound(s, input) {
  if (s.phase !== 'playing') return;
  if (input.dash) dash(s, { x: input.moveX, y: input.moveY });
  if (input.skill) castSkill(s, input.skill, input.skill.index);
  step(s, 1 / 60, { moveX: input.moveX, moveY: input.moveY, autoFire: true });
  s.frame++;
  if (s.phase === 'upgrade') chooseUpgrade(s, s.upgradeChoices[0]);
  if (s.frame === ROUND_FRAMES && s.phase === 'playing') s.phase = 'won';
}

// The trainer uses only the enemies it can see, the normal skill charge and dash cooldowns.
function trainer(s, tier) {
  const p = s.player,
    phase = s.frame / 85;
  let dx = 720 + 150 * Math.cos(phase) - p.x,
    dy = 470 + 200 * Math.sin(phase) - p.y;
  let near,
    range = Infinity;
  for (const e of s.enemies) {
    if (e.hp <= 0 || e.layer === 'underground') continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    if (d < range) {
      near = e;
      range = d;
    }
    if (tier > 0 && d < 105) {
      const w = ((110 - d) * (tier + 1)) / Math.max(d, 1);
      dx += (p.x - e.x) * w;
      dy += (p.y - e.y) * w;
    }
  }
  const speed = Math.min(1, Math.hypot(dx, dy) / 65) * (0.48 + 0.26 * tier);
  const dist = Math.max(1, Math.hypot(dx, dy));
  const input = {
    moveX: (dx * speed) / dist,
    moveY: (dy * speed) / dist,
    dash: tier === 2 && range < 63,
  };
  if (tier > 0 && near && s.frame % (tier === 1 ? 240 : 15) === 0) {
    const index = s.skillSlots.findIndex(
      (slot, i) => (tier === 2 || i === 0) && slot.energy >= 100,
    );
    if (index !== -1) input.skill = { x: near.x, y: near.y, index };
  }
  return input;
}

export class Contest {
  constructor(mode, level, tier = 1, now = Date.now(), ticket = '') {
    this.mode = mode;
    this.tier = tier;
    this.ticket = mode === 'letter' ? readTicket(ticket) : null;
    if (ticket && !this.ticket) throw Error('Invalid ticket');
    const daily = courseForDay(dayIndex(now));
    this.level = this.ticket?.level ?? (mode === 'daily' ? daily.level : level);
    this.seed =
      this.ticket?.seed ??
      (mode === 'letter' ? (now >>> 0) % 1000 : mode === 'daily' ? daily.seed : now >>> 0);
    this.day = daily.day;
    this.player = makeRound(this.level, this.seed);
    this.rival = mode === 'ai' ? makeRound(this.level, this.seed) : null;
    this.first = null;
    this.elapsed = 0;
    this.result = null;
  }
  tick(dt, input) {
    if (this.result || this.player.phase !== 'playing') return;
    this.elapsed += Math.min(0.1, dt);
    while (this.elapsed >= 1 / 60 - 1e-9 && this.player.phase === 'playing') {
      this.elapsed -= 1 / 60;
      advanceRound(this.player, input);
      if (this.rival?.phase === 'playing') advanceRound(this.rival, trainer(this.rival, this.tier));
    }
    if (this.player.phase === 'playing') return;
    // Finish the opponent's remaining time on exactly the same clock after an early loss.
    if (this.rival)
      while (this.rival.phase === 'playing')
        advanceRound(this.rival, trainer(this.rival, this.tier));
    const mine = score(this.player);
    if (this.mode === 'pass' && !this.first) {
      this.first = mine;
      return 'handoff';
    }
    const a = this.first ?? mine,
      b = this.first ? mine : this.rival ? score(this.rival) : null;
    this.result = { a, b, verdict: b ? compare(a, b) : null };
    if (this.mode === 'letter') this.result.ticket = ticketFor(this.level, this.seed, mine.kills);
    return 'verdict';
  }
  next() {
    if (!this.first || this.result || this.player.phase === 'playing') return false;
    this.player = makeRound(this.level, this.seed);
    this.elapsed = 0;
    return true;
  }
  save(p, now = Date.now()) {
    if (this.saved || !this.result) return false;
    this.saved = true;
    const j = p.journal;
    refresh(j, now);
    if (
      this.mode === 'daily' &&
      this.day === j.day.index &&
      (!j.daily || compare(this.result.a, j.daily) > 0)
    ) {
      j.daily = this.result.a;
      this.result.best = true;
    }
    if (this.mode === 'ai') {
      j.duels++;
      if (this.result.verdict > 0) j.wins++;
    }
    return !['pass', 'letter'].includes(this.mode);
  }
}
