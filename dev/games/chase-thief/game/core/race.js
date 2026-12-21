import { act, advanceSteps, createRun } from './simulation.js';
import {
  GAP,
  KEEP_BEHIND,
  LOOK_AHEAD,
  WAVE_SPACING,
  coinsAt,
  waveAt,
  sampleRoute,
  segmentInfo,
} from './route.js';
                                                   

export const INTRO_MS = 3000;
// Two seconds of delayed inputs are allowed. A batch can span this window
// plus one in-flight reply. Advancing beyond server time is still rejected.
export const LATE_STEPS = 120;
export const BATCH_STEPS = 180;
export const raceStep = (elapsed        ) => Math.max(0, Math.floor((elapsed - INTRO_MS) * 0.06));
export const actions           = ['left', 'right', 'jump', 'slide', 'dash'];
// The shared run clock is 120 Hz. Each pair of ticks is one physics step.
// Only the first step consumes the ordered, discrete input edges.
                                                                    
export function validateFrames(frames         , max = 1200, count = 1200) {
  if (!Array.isArray(frames) || !frames.length || frames.length > count)
    throw Error('Invalid frames');
  let steps = 0;
  for (const f of frames) {
    if (
      !f ||
      Object.keys(f).length !== 2 ||
      !Number.isSafeInteger(f.ticks) ||
      f.ticks < 2 ||
      f.ticks % 2 !== 0 ||
      (steps += f.ticks / 2) > max ||
      !f.input ||
      Object.keys(f.input).length !== 1 ||
      !Array.isArray(f.input.actions) ||
      f.input.actions.length > 5 ||
      !f.input.actions.every((a) => actions.includes(a))
    )
      throw Error('Invalid controls');
  }
  return steps;
}
export function replay(r     , frames         , skipped = 0) {
  for (const { input, ticks } of frames) {
    const steps = ticks / 2;
    if (skipped < steps) {
      if (!skipped) for (const a of input.actions) act(r, a);
      advanceSteps(r, steps - skipped);
      r.events.length = 0;
    }
    skipped = Math.max(0, skipped - steps);
  }
  return r;
}
export function appendFrame(frames         , pressed          , steps        ) {
  if (!steps) return;
  const prev = frames[frames.length - 1];
  if (!pressed.length && prev && prev.ticks + steps * 2 <= 120) prev.ticks += steps * 2;
  else frames.push({ input: { actions: pressed.slice() }, ticks: steps * 2 });
}
// Keep only the controllable state in network snapshots. At a checkpoint the
// future scenery and collision lanes are reproducible from the seed.
export function checkpoint(r     ) {
  const { obstacles, pickups, events, ...state } = r;
  return state;
}
export function recover(c                               )      {
  const run = Object.assign(createRun({ seed: c.seed, mode: 'race' }), c);
  run.obstacles = [];
  run.pickups = [];
  const visibleWaves = Math.ceil((LOOK_AHEAD + KEEP_BEHIND) / WAVE_SPACING) + 2;
  for (let i = Math.max(0, c.nextWave - visibleWaves); i < c.nextWave; i++) {
    for (const o of waveAt(i, c.seed, c.departure)) {
      o.resolved = o.at + (o.type === 'gap' ? GAP.length / 2 : 0) <= c.s;
      if (o.at > c.s - KEEP_BEHIND) run.obstacles.push(o);
    }
    for (const coin of coinsAt(i, c.seed, c.departure)) if (coin.at > c.s) run.pickups.push(coin);
  }
  return run;
}
export function compare(a     , b     ) {
  const rank = (r     ) => (r.phase === 'won' ? 2 : r.reason === '中途退出' ? 0 : 1);
  return (
    rank(a) - rank(b) ||
    (a.phase === 'won' ? b.ticks - a.ticks : Math.floor(a.s * 100) - Math.floor(b.s * 100)) ||
    a.score - b.score
  );
}
export function stars(run     ) {
  return run.phase !== 'won'
    ? 0
    : 1 + Number(run.health >= 2) + Number(run.health === 3 && run.s < 0.9 * run.limit);
}

// A rival reads the same nearby obstacles as the player. It never changes
// the rules or teleports. A slower reaction makes the easy opponent beatable.
export function pilot(run     , skill = 2)           {
  const moves           = [];
  if (run.energy >= 100 && run.dash <= 0 && skill > 0) moves.push('dash');
  const road = sampleRoute(run.s, run.seed, run.departure);
  if (road.fork && run.forkChoice === -1) {
    const info = segmentInfo(road.index, run.seed, run.departure);
    const side = skill === 2 ? info.riskSide : 2 - info.riskSide;
    if (run.lane !== side) moves.push(side ? 'right' : 'left');
    return moves;
  }
  const next = run.obstacles.find((o) => !o.resolved && o.at >= run.s - 2);
  if (!next) return moves;
  const t = (next.at - run.s) / run.speed;
  const skip = (skill === 0 && next.wave % 5 === 3) || (skill === 1 && next.wave % 10 === 8);
  if (skip || t < 0 || t > 0.97) return moves;
  const obstacles = run.obstacles.filter((o) => o.wave === next.wave);
  const wanted = run.pickups.find((c) => c.at > next.at && c.at < next.at + 16)?.lane ?? 1;
  const blocked = (lane        ) =>
    obstacles.some((o) => o.lane === lane && (o.type === 'crate' || o.type === 'cart'));
  let lane = blocked(wanted) ? ([1, 0, 2].find((l) => !blocked(l)) ?? run.lane) : wanted;
  if (road.fork && run.forkChoice >= 0) lane = run.forkChoice;
  if (lane !== run.lane && t > 0.34) moves.push(lane > run.lane ? 'right' : 'left');
  const o = obstacles.find((x) => x.lane === lane);
  if (o && t < 0.39 && run.action === 'run') moves.push(o.type === 'beam' ? 'slide' : 'jump');
  return moves;
}
