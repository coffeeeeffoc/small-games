import {
  VERSION,
  DUEL,
  HZ,
  LIMIT,
  start,
  missions,
  run,
  race,
  compare,
  inputOK,
  memoryTime,
  scene,
} from '../../../games/local/travel-bund/src/night/trail.mjs';

const id = 'travel-bund';
export const bundRanked = {
  id,
  title: '外滩漫游',
  version: VERSION,
  boards: [
    {
      id: 'campaign',
      title: '外滩行动',
      scoreUnit: '分',
      secondaryUnit: 'milliseconds',
      guestAllowed: true,
      description: '任选现场挑战，按单局得分、用时排名。提示和续玩不计。',
    },
  ],
  create(board, seed, levelId) {
    const def = missions.find((m) => m.id === levelId);
    if (board !== 'campaign' || !def) throw Error('Unknown mission');
    return { run: { ...start(def, seed), level: Number(def.id) } };
  },
  apply(state, frames) {
    for (const { input, ticks } of frames) run(state.run, input, ticks);
    return state;
  },
  result({ run: s }) {
    const cleared = s.state === 'won';
    return {
      complete: s.state !== 'playing',
      cleared,
      eligible: cleared && s.tick >= HZ / 4,
      score: cleared ? s.score : 0,
      secondary: Math.round((s.tick * 1000) / HZ),
    };
  },
};
function advance(state, elapsed) {
  state.ms = Math.min(LIMIT * 1000, Math.max(state.ms, elapsed));
  for (const lane of state.lanes)
    if (lane.state === 'playing') {
      lane.tick = Math.floor((state.ms * HZ) / 1000);
      if (lane.tick >= LIMIT * HZ) lane.state = 'time';
    }
  return state;
}
export default {
  id,
  title: '瞬间记忆',
  description: '六次现场变动。三秒记住四件物品，找出被换掉的那一件。',
  version: DUEL,
  duel: true,
  pollMs: 320,
  durationMs: LIMIT * 1000,
  modes: [{ id: 'sprint', title: '瞬间记忆' }],
  initial(seed, mode = 'sprint') {
    if (mode !== 'sprint') throw Error('Unknown mode');
    return { seed, mode, ms: 0, lanes: [0, 1].map(() => ({ ...start(race(seed)), seq: 0 })) };
  },
  advance,
  action(state, cmd, elapsed, seat) {
    advance(state, elapsed);
    const s = state.lanes[seat];
    if (
      !s ||
      s.state !== 'playing' ||
      !cmd ||
      Object.keys(cmd).length !== 2 ||
      !Number.isSafeInteger(cmd.seq) ||
      cmd.seq <= s.seq ||
      !inputOK(cmd.input) ||
      cmd.input.op !== 'pick' ||
      memoryTime(s) > 0
    )
      throw Error('Invalid choice');
    run(s, cmd.input, 0);
    s.seq = cmd.seq;
    return state;
  },
  withdraw(state, elapsed, seat) {
    advance(state, elapsed);
    const s = state.lanes[seat];
    if (s.state === 'playing') {
      s.withdrawn = true;
      s.state = 'left';
    }
    return true;
  },
  view({ ms, mode, lanes }, seat = 0) {
    // A client receives just the objects it currently sees. Sending the seed,
    // alternate item or the other seat's layout would reveal later rounds.
    return {
      ms,
      mode,
      lanes: lanes.map((s, i) => {
        const { round, state, score, count, misses, tick, last, began, withdrawn } = s;
        const progress = {
          round,
          state,
          score,
          count,
          misses,
          tick,
          last,
          began,
          withdrawn: !!withdrawn,
        };
        if (i !== seat) return progress;
        const { id, title, seconds, mode } = s.def;
        return {
          ...progress,
          def: { id, title, seconds, mode },
          cam: { ...s.cam },
          display: scene(s).props,
          revealed: !memoryTime(s),
        };
      }),
    };
  },
  result({ lanes }, seat = 0) {
    const finished = lanes.some((s) => s.withdrawn) || lanes.every((s) => s.state !== 'playing');
    const diff = compare(lanes[seat], lanes[1 - seat]);
    return {
      finished,
      eligible: finished && lanes.every((s) => s.last >= 0) && lanes.some((s) => s.count > 0),
      score: diff > 0 ? 3 : diff < 0 ? 0 : 1,
      secondary: 0,
    };
  },
};
