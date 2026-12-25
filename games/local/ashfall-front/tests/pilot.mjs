// Deterministic controls calculated from the same visible state as a player.
const intentions = new WeakMap();
export function naturalInput(run, frame) {
  const p = run.player,
    w = run.level.waves[run.waveIndex];
  const local = run.enemies.filter((e) => e.waveIndex === run.waveIndex);
  const below = p.y > run.level.ground + 20;
  const same = local.filter((e) => e.y > run.level.ground + 30 === below);
  const nearest = same.reduce(
    (a, e) => (!a || Math.hypot(e.x - p.x, e.y - p.y) < Math.hypot(a.x - p.x, a.y - p.y) ? e : a),
    null,
  );
  let dest = run.checkpointComplete
    ? (run.level.waves[run.waveIndex + 1]?.checkpointX ?? run.level.exitX)
    : w.checkpointX;
  let climb = 0,
    jump = frame % 43 === 0,
    dash = false;
  if (!nearest && (below || local.some((e) => e.y > run.level.ground + 30))) {
    const target = local.find((e) => e.y > run.level.ground + 30);
    const ladders = run.level.ladders.filter(
      (l) => l.bottom > run.level.ground && (!below || Math.abs(l.x - p.x) < 650),
    );
    const ladder = ladders.reduce(
      (a, l) =>
        !a || Math.abs(l.x - (target?.x ?? p.x)) < Math.abs(a.x - (target?.x ?? p.x)) ? l : a,
      null,
    );
    dest = ladder.x;
    jump = false;
    if (Math.abs(p.x - dest) < 12) {
      climb = below ? -1 : 1;
      intentions.set(run, climb);
    }
  }
  let move = Math.abs(dest - p.x) > 10 ? Math.sign(dest - p.x) : 0;
  if (p.climbing) {
    move = 0;
    climb = intentions.get(run) || -1;
    jump = false;
  }
  if (nearest) {
    if (below || run.weapon === 'flame') {
      move =
        Math.abs(nearest.x - p.x) > (run.weapon === 'flame' ? 130 : 260)
          ? Math.sign(nearest.x - p.x)
          : 0;
    } else if (Math.abs(nearest.x - p.x) < 160 && Math.abs(p.x - w.checkpointX) < 250)
      move = -Math.sign(nearest.x - p.x);
  }
  const boss = local.find((e) => e.type === 'boss');
  if (boss?.state === 'telegraph' && boss.attack.kind === 'charge' && boss.timer < 0.3) jump = true;
  if (boss?.state === 'charge' && Math.abs(boss.x - p.x) < 250) {
    jump = true;
    dash = true;
    move = -Math.sign(boss.vx);
  }
  return {
    move,
    climb,
    jump,
    dash,
    fire: true,
    aim: nearest ? { x: nearest.x, y: nearest.y - nearest.h * 0.55 } : null,
  };
}
