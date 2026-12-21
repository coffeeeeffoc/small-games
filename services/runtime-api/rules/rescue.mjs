import {
  RUSH_VERSION,
  RUSH_TICKS,
  RUSH_COUNTDOWN,
  newRush,
  rushClock,
  rushStep,
  rushCompare,
} from '../../../games/local/cage-rescue/src/core.mjs';

const grace = 240;
const durationMs = RUSH_COUNTDOWN + ((RUSH_TICKS + grace) * 1000) / 120;
function initial(seed, mode = 'sprint') {
  return {
    seed,
    mode,
    ms: 0,
    lanes: [newRush(seed, mode), newRush(seed, mode)],
    played: [false, false],
  };
}
function advance(state, elapsed) {
  state.ms = Math.min(durationMs, Math.max(state.ms, elapsed));
  // Two seconds of jitter allowance. Older controls can never rewrite the past.
  const through = rushClock(state.ms - (grace * 1000) / 120);
  for (const lane of state.lanes) {
    if (lane.withdrawn) continue;
    while (lane.raceTick < through) rushStep(lane);
    lane.events = [];
  }
  return state;
}
function action(state, cmd, elapsed, seat) {
  const lane = state.lanes[seat];
  if (
    !lane ||
    lane.withdrawn ||
    !cmd ||
    !Number.isSafeInteger(cmd.start) ||
    cmd.start < 0 ||
    cmd.start > lane.raceTick ||
    Object.keys(cmd).some((k) => !['start', 'frames'].includes(k)) ||
    !Array.isArray(cmd.frames) ||
    !cmd.frames.length ||
    cmd.frames.length > 120
  )
    throw new Error('Invalid control packet');
  let end = cmd.start;
  for (const f of cmd.frames) {
    if (
      !f ||
      !Number.isInteger(f.ticks) ||
      f.ticks < 1 ||
      f.ticks > 240 ||
      !Number.isInteger(f.x) ||
      f.x < 0 ||
      f.x > 390 ||
      (f.bolt !== undefined && typeof f.bolt !== 'boolean') ||
      Object.keys(f).some((k) => !['ticks', 'x', 'bolt'].includes(k))
    )
      throw new Error('Invalid controls');
    end += f.ticks;
  }
  if (
    end <= lane.raceTick ||
    end - cmd.start > grace ||
    end > rushClock(elapsed) ||
    elapsed < RUSH_COUNTDOWN
  )
    throw new Error('Invalid clock');
  let tick = cmd.start;
  for (const f of cmd.frames) {
    for (let i = 0; i < f.ticks; i++, tick++) {
      if (tick < lane.raceTick) continue;
      if (Math.abs(lane.paddle.x - f.x) > 3 || (i === 0 && f.bolt && lane.energy >= 100))
        state.played[seat] = true;
      rushStep(lane, { targetX: f.x, bolt: i === 0 && f.bolt });
    }
  }
  lane.events = [];
  return advance(state, elapsed);
}
function pose(s) {
  return {
    raceTick: s.raceTick,
    paddle: s.paddle,
    ball: s.ball,
    score: s.score,
    totalRescued: s.totalRescued,
    perfect: s.perfect,
    withdrawn: !!s.withdrawn,
  };
}
export default {
  id: 'cage-rescue',
  title: '云海竞速',
  description: '相同航线限时 60 秒，救援、精准接应和连击得分。',
  version: RUSH_VERSION,
  duel: true,
  pollMs: 220,
  durationMs,
  modes: [
    { id: 'sprint', title: '晴空冲刺' },
    { id: 'split', title: '机关竞速' },
  ],
  initial,
  advance,
  action,
  withdraw(state, elapsed, seat) {
    if (elapsed < RUSH_COUNTDOWN) return false;
    advance(state, elapsed);
    if (state.lanes[seat].raceTick < RUSH_TICKS) state.lanes[seat].withdrawn = true;
    return true;
  },
  view({ ms, mode, seed, lanes }, seat = 0) {
    return { ms, mode, seed, lanes: lanes.map((lane, i) => (i === seat ? lane : pose(lane))) };
  },
  result({ lanes, played }, seat = 0) {
    const finished =
      lanes.some((s) => s.withdrawn) || lanes.every((s) => s.raceTick === RUSH_TICKS);
    const verdict = rushCompare(lanes[seat], lanes[1 - seat]);
    return {
      finished,
      eligible: finished && played.every(Boolean) && lanes.some((s) => s.totalRescued > 0),
      score: verdict > 0 ? 3 : verdict === 0 ? 1 : 0,
      secondary: 0,
    };
  },
};
