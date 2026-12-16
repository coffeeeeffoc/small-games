import { newRun, advanceTicks } from '../../../games/local/skybound-odyssey/src/flight.mjs';
import { routeById } from '../../../games/local/skybound-odyssey/src/content.mjs';
import { COURSES, compare, standing } from '../../../games/local/skybound-odyssey/src/race.mjs';
import {
  VERSION,
  LATE_TICKS,
  INTRO_MS,
  raceTick,
  validateFrames,
  replay,
  checkpoint,
} from '../../../games/local/skybound-odyssey/src/protocol.mjs';
const durationMs = 135000;
function initial(seed, mode = COURSES[0]) {
  if (!COURSES.includes(mode)) throw Error('Invalid route');
  return {
    mode,
    seed,
    ms: 0,
    lanes: [newRun(mode, seed), newRun(mode, seed)],
    played: [false, false],
  };
}
function advance(state, elapsed) {
  if (elapsed <= state.ms) return state;
  state.ms = Math.min(elapsed, durationMs);
  const neutralUntil = raceTick(state.ms) - LATE_TICKS;
  for (const r of state.lanes) {
    if (r.status === 'playing' && r.tick < neutralUntil) {
      advanceTicks(r, {}, neutralUntil - r.tick);
      r.events.length = 0;
    }
    if (r.status === 'playing' && elapsed >= durationMs) {
      r.status = 'failed';
      r.reason = '竞逐超时';
    }
  }
  return state;
}
function action(state, cmd, elapsed, seat) {
  if (
    !cmd ||
    typeof cmd !== 'object' ||
    Object.keys(cmd).some((k) => k !== 'start' && k !== 'frames')
  )
    throw Error('Invalid command');
  const r = state.lanes[seat],
    sum = validateFrames(cmd.frames, 150, 72);
  const end = cmd.start + sum;
  if (
    !r ||
    r.status !== 'playing' ||
    !Number.isSafeInteger(cmd.start) ||
    cmd.start < 0 ||
    cmd.start > r.tick ||
    end <= r.tick ||
    end > raceTick(elapsed) + 15 ||
    elapsed < 3000
  )
    throw Error('Invalid race clock');
  const skipped = r.tick - cmd.start;
  const before = r.tick;
  replay(r, cmd.frames, skipped);
  let first = cmd.start;
  for (const { input, ticks } of cmd.frames) {
    // A glider drifts with no input. Only count applied controls, never
    // movements caused by wind or discarded late frames.
    if (
      first < r.tick &&
      first + ticks > before &&
      (Math.abs(input.steer || 0) > 0.08 || Math.abs(input.throttle || 0) > 0.08)
    )
      state.played[seat] = true;
    first += ticks;
  }
  if (r.jumps || r.skills) state.played[seat] = true;
  state.ms = Math.max(state.ms, elapsed);
  return state;
}
export default {
  id: 'skybound-odyssey',
  title: '无界滑行 · 云间竞逐',
  version: VERSION,
  description: '同一条航线，先抵达者胜。未抵达比里程，再比得分。',
  durationMs,
  duel: true,
  pollMs: 200,
  modes: COURSES.map((id) => ({ id, title: routeById(id).name })),
  initial,
  advance,
  withdraw(state, elapsed, seat) {
    // A pre-start cancellation affects neither rider. After launch, preserve
    // a recorded finish/fall even if its rider leaves while waiting.
    if (elapsed < INTRO_MS) return false;
    advance(state, elapsed);
    const rider = state.lanes[seat];
    if (rider.status === 'playing') {
      rider.withdrawn = true;
      rider.status = 'failed';
      rider.reason = '中途退出';
    }
    return true;
  },
  action,
  view({ seed, mode, ms, lanes }) {
    return { seed, mode, ms, lanes: lanes.map(checkpoint) };
  },
  result({ lanes, played }, seat = 0) {
    const finished = lanes.every((r) => r.status !== 'playing');
    const verdict = compare(standing(lanes[seat]), standing(lanes[1 - seat]));
    return {
      finished,
      eligible: finished && played.every(Boolean) && lanes.some((r) => r.clearedGaps > 0),
      score: verdict > 0 ? 3 : verdict === 0 ? 1 : 0,
      secondary: Math.round(lanes[seat].tick / 0.12),
    };
  },
};
