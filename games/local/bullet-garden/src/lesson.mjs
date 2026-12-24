import { SKILLS } from './config.mjs';
import { createGame, step, castSkill, dash } from './simulation.mjs';
import { createRunLoadout } from './loadout.mjs';

export const LESSONS = ['walk', 'dash', ...Object.keys(SKILLS)];
// This isolated rehearsal has no profile, rewards, ad provider or reference to
// the paused session. Both the example and the player's attempt run real combat.
export class GardenLesson {
  constructor(index = 0, demonstrate = true) {
    this.index = (index + LESSONS.length) % LESSONS.length;
    this.kind = LESSONS[this.index];
    this.restart(demonstrate);
  }
  restart(demonstrate) {
    const s = createGame('wetland', 24, { xp: 2000 });
    this.state = s;
    this.mode = demonstrate ? 'demo' : 'ready';
    this.acted = false;
    this.move = { x: 0, y: 0 };
    s.phase = 'playing';
    s.spawnTimer = Infinity;
    s.pet = null;
    s.progression.nextOfferAt = Infinity;
    const skill = SKILLS[this.kind];
    Object.assign(s, createRunLoadout(skill ? [this.kind] : [], 500));
    if (skill) s.skillSlots[0].energy = skill.energyMax;
    // Keep just three of the level preview sprouts, inside the visible arena.
    s.enemies = s.enemies.filter((e) => e.kind === 'sprout').slice(0, 3);
    for (const [i, e] of s.enemies.entries()) {
      e.x = s.player.x + (i - 1) * 38;
      e.y = s.player.y - (skill ? 184 : 154) - (i === 1 ? 7 : 0);
    }
  }
  summary() {
    const s = this.state;
    return {
      index: this.index,
      kind: this.kind,
      mode: this.mode,
      time: s.time,
      casts: s.stats.skillCasts,
      shots: s.stats.shots,
      kills: s.kills,
      acted: this.acted,
    };
  }
  get target() {
    const s = this.state;
    return s.enemies[1] ?? s.enemies[0] ?? { x: s.player.x, y: s.player.y - 100 };
  }
  get active() {
    return this.mode === 'ready' || this.mode === 'trying';
  }
  act(point) {
    if (!this.active || this.acted) return false;
    const s = this.state;
    this.acted =
      this.kind === 'dash'
        ? dash(s, { x: 1, y: 0 })
        : this.kind === 'walk'
          ? true
          : castSkill(s, point, 0);
    if (this.acted) this.mode = 'trying';
    return this.acted;
  }
  tick(dt, move = { x: 0, y: 0 }) {
    const s = this.state;
    const demo = this.mode === 'demo';
    if (this.kind === 'walk' && this.mode === 'ready' && Math.hypot(move.x, move.y) > 0.25)
      this.act();
    if (!demo && this.mode !== 'trying') return;
    if (demo && s.time >= 1.35 && !this.acted) {
      if (this.kind === 'dash') dash(s, { x: 1, y: 0 });
      else if (this.kind !== 'walk') castSkill(s, this.target, 0);
      this.acted = true;
    }
    this.move = demo ? { x: s.time > 0.6 && s.time < 1.53 ? 1 : 0, y: 0 } : move;
    const walk = this.kind === 'walk';
    step(s, dt, {
      autoFire: walk && s.time > 0.55,
      moveX: walk ? this.move.x : 0,
      moveY: walk ? this.move.y : 0,
    });
    if (s.time >= (demo ? 3.65 : 2.75) || s.phase !== 'playing') {
      if (demo) this.restart(false);
      else this.mode = 'done';
    }
  }
}
