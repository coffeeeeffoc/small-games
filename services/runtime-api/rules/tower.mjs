import { rankedRules } from './ranked-games.mjs';

const run = rankedRules.find((rule) => rule.id === 'tower-brake');
const course = 'left-right';
const durationMs = 90000;
const fresh = () => run.create('campaign', 0, course);
function strip(game) {
  const pose = { ...game };
  delete pose.level;
  delete pose.events;
  return pose;
}
const done = (p) => p.status !== 'playing';

// Only replay input. Both devices receive the same validated snapshots, never peer-supplied scores.
export default {
  id: run.id,
  title: '穿云落星 · 风铃竞速',
  version: 'tower-race-v1',
  durationMs,
  duel: true,
  unrated: true,
  pollMs: 200,
  modes: [
    { id: 'friend', title: '双人竞速' },
    { id: 'match', title: '随机竞速' },
  ],
  initial() {
    return { runners: [strip(fresh().game), strip(fresh().game)], timeout: false };
  },
  advance(state, ms) {
    if (ms >= durationMs) state.timeout = true;
    return state;
  },
  action(state, action, ms, seat) {
    const frames = action?.frames,
      player = state.runners[seat];
    if (
      !player ||
      state.timeout ||
      done(player) ||
      Object.keys(action || {}).length !== 1 ||
      !Array.isArray(frames) ||
      !frames.length ||
      frames.length > 80
    )
      throw Error('Invalid batch');
    let ticks = 0;
    for (const frame of frames) {
      if (!Number.isInteger(frame?.ticks) || frame.ticks < 0 || (ticks += frame.ticks) > 240)
        throw Error('Invalid ticks');
    }
    if (player.elapsed + ticks / 120 > ms / 1000 + 0.15) throw Error('Future input');
    const replay = fresh();
    Object.assign(replay.game, player);
    run.apply(replay, frames);
    state.runners[seat] = strip(replay.game);
    return state;
  },
  view(state) {
    const [a, b] = state.runners;
    const diff =
      Number(a.status === 'won') - Number(b.status === 'won') ||
      a.totalFloors - b.totalFloors ||
      (a.status === 'won' ? b.elapsed - a.elapsed : a.bells - b.bells);
    return {
      course,
      runners: state.runners,
      winner:
        !state.timeout && !state.runners.every(done) ? null : diff === 0 ? -1 : diff > 0 ? 0 : 1,
    };
  },
  result(state, seat) {
    const p = state.runners[seat];
    return {
      finished: state.timeout || done(p),
      eligible: false,
      score: p.totalFloors,
      secondary: Math.round(p.elapsed * 1000),
    };
  },
};
