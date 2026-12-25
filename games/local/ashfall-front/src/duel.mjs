import { LEVELS, createRun, stepRun, chooseUpgrade } from './core.mjs';

// Ninety-second surface sprint. The campaign still includes tunnel turrets
// and long defence waves. Both peers reconstruct this same immutable layout.
const surface = (e) => e.y <= LEVELS[0].ground + 40;
const sprint = {
  ...LEVELS[0],
  waves: LEVELS[0].waves.map((w) => ({
    ...w,
    captureSeconds: 6,
    reinforcementInterval: 10,
    enemies: w.enemies.filter(surface),
    reinforcements: w.reinforcements.filter(surface),
  })),
};
function value(r) {
  const relays = r.waveIndex + Number(r.checkpointComplete);
  return (
    relays * 10000 +
    Math.min(9999, r.kills * 100 + Math.floor(r.capture * 10) + Math.floor(r.player.hp / 10))
  );
}
export const frontBattle = {
  id: 'ashfall-front',
  title: '双人阻击',
  mode: 'relay',
  rules:
    '90 秒同图争夺，每站守满 6 秒并清敌。接通中继优先，其次比较击杀、占领进度与生命值。自动装配免费改装。',
  initial(seed) {
    return [0, 1].map(() => {
      const r = createRun(0, { seed, singleLevel: true });
      r.level = sprint;
      r.enemies = r.enemies.filter(surface);
      return r;
    });
  },
  step(lanes, orders) {
    for (const [i, r] of lanes.entries()) {
      if (r.phase !== 'playing') continue;
      const o = orders[i];
      stepRun(r, {
        viewWidth: 1280,
        move: o.x,
        climb: o.y,
        fire: o.fire,
        jump: o.special,
        dash: o.boost,
        aimDirection: { x: o.ax, y: o.ay },
      });
      if (r.phase === 'upgrade') chooseUpgrade(r, r.choices[r.player.hp < 46 ? 1 : 0]);
    }
  },
  over: (lanes) =>
    lanes.some((r) => r.phase === 'won') || lanes.every((r) => r.phase !== 'playing'),
  compare: (lanes) =>
    Number(lanes[0].phase === 'won') - Number(lanes[1].phase === 'won') ||
    value(lanes[0]) - value(lanes[1]),
  effort: (lanes) => lanes.some((r) => r.kills > 0 || r.capture > 0),
  seat: (lanes, seat) => lanes[seat],
  score: (lanes, seat) => value(lanes[seat]),
  // Static level data is identical at both ends and need not travel on every poll.
  pack: (lanes) => lanes.map(({ level, ...state }) => state),
  unpack: (lanes) => lanes.map((r) => ({ ...r, level: sprint })),
  bot(lanes, seat, difficulty, tick) {
    const r = lanes[seat],
      p = r.player;
    const wave = r.level.waves[r.waveIndex];
    const target = r.enemies
      .filter((e) => e.y < r.level.ground + 40 && e.hp > 0 && Math.abs(e.x - p.x) < 630)
      .sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
    const destination = r.checkpointComplete
      ? (r.level.waves[r.waveIndex + 1]?.checkpointX ?? r.level.exitX)
      : wave.checkpointX;
    const delta = destination - p.x;
    const dx = target ? target.x - p.x : 1,
      dy = target ? target.y - target.h * 0.56 - p.y + p.h * 0.61 : 0;
    const theta = Math.atan2(dy, dx) + Math.sin(tick * 0.17) * [0.18, 0.055, 0.01][difficulty];
    return {
      x: Math.abs(delta) > 28 ? Math.sign(delta) : 0,
      y: 0,
      fire: !!target && tick % 100 < [45, 76, 98][difficulty],
      special: !!target && Math.abs(dx) < 130 && tick % 72 === 0 && difficulty > 0,
      boost: difficulty === 2 && Math.abs(delta) > 315 && tick % 72 === 0,
      scan: false,
      ax: Math.cos(theta),
      ay: Math.sin(theta),
    };
  },
};
