import { CASES, VERSION } from '../../../games/local/chase-thief/assets/scripts/core/cases.ts';
import {
  createRun,
  advanceSteps,
} from '../../../games/local/chase-thief/assets/scripts/core/simulation.ts';
import {
  INTRO_MS,
  LATE_STEPS,
  BATCH_STEPS,
  validateFrames,
  raceStep,
  replay,
  compare,
  checkpoint,
} from '../../../games/local/chase-thief/assets/scripts/core/race.ts';

const durationMs = 80000;
function advance(state, elapsed) {
  if (elapsed <= state.ms) return state;
  state.ms = Math.min(elapsed, durationMs);
  const neutralUntil = raceStep(state.ms) - LATE_STEPS;
  for (const run of state.lanes) {
    if (run.phase !== 'running') continue;
    if (run.ticks < neutralUntil) advanceSteps(run, neutralUntil - run.ticks);
    run.events.length = 0;
    if (run.phase === 'running' && elapsed >= durationMs) {
      run.phase = 'lost';
      run.reason = '竞速超时';
    }
  }
  return state;
}
const id = 'chase-thief';
export default {
  id,
  title: '小贼哪里跑 · 晴港竞速',
  version: VERSION,
  durationMs,
  duel: true,
  pollMs: 200,
  description: '同路竞速，先到终点获胜。都未到达时比距离，再比得分。',
  modes: [{ id: 'sprint', title: '晴港 620 米' }],
  initial(seed, mode = 'sprint') {
    if (mode !== 'sprint') throw Error('Invalid course');
    return { mode, seed, ms: 0, lanes: [0, 1].map(() => createRun({ mode: 'race', seed })) };
  },
  advance,
  action(state, cmd, elapsed, seat) {
    if (
      !cmd ||
      typeof cmd !== 'object' ||
      Object.keys(cmd).length !== 2 ||
      !Number.isSafeInteger(cmd.start) ||
      cmd.start < 0 ||
      elapsed < INTRO_MS
    )
      throw Error('Bad start');
    const r = state.lanes[seat];
    const end = cmd.start + validateFrames(cmd.frames, BATCH_STEPS, 52);
    if (
      !r ||
      r.phase !== 'running' ||
      cmd.start > r.ticks ||
      end <= r.ticks ||
      end > raceStep(elapsed) + 7
    )
      throw Error('Bad race clock');
    replay(r, cmd.frames, r.ticks - cmd.start);
    return advance(state, elapsed);
  },
  withdraw(state, elapsed, seat) {
    if (elapsed < INTRO_MS) return false;
    advance(state, elapsed);
    const r = state.lanes[seat];
    if (r.phase === 'running') {
      r.phase = 'lost';
      r.reason = '中途退出';
    }
    return true;
  },
  view({ mode, seed, ms, lanes }) {
    return { mode, seed, ms, lanes: lanes.map(checkpoint) };
  },
  result({ lanes }, seat = 0) {
    const finished = lanes.every((r) => r.phase !== 'running');
    const verdict = compare(lanes[seat], lanes[1 - seat]);
    return {
      finished,
      eligible: finished && lanes.every((r) => r.inputs > 0) && lanes.some((r) => r.successes > 0),
      score: verdict > 0 ? 3 : verdict === 0 ? 1 : 0,
      secondary: Math.round((lanes[seat].ticks * 1000) / 60),
    };
  },
};

export const chaseRanked = {
  id,
  title: '小贼哪里跑',
  version: VERSION,
  boards: [
    {
      id: 'campaign',
      title: '晴港追捕',
      scoreUnit: '关',
      secondaryUnit: 'milliseconds',
      guestAllowed: true,
      description: '仅核验无辅助追捕，最高委托相同则用时较短者优先。',
    },
  ],
  create(board, seed, levelId) {
    const brief = CASES.find((c) => c.id === levelId);
    if (board !== 'campaign' || !brief) throw Error('Invalid pursuit');
    return { run: createRun({ mode: 'campaign', level: brief.order }) };
  },
  apply(state, frames) {
    validateFrames(frames);
    if (state.run.phase !== 'running') throw Error('Already finished');
    replay(state.run, frames);
    return state;
  },
  result({ run: r }) {
    const complete = r.phase !== 'running',
      cleared = r.phase === 'won';
    return {
      complete,
      cleared,
      eligible: cleared && r.inputs > 0 && !r.rewardProtectionUsed && !r.practice,
      score: cleared ? r.level : 0,
      secondary: Math.round((r.ticks * 1000) / 60),
    };
  },
};
