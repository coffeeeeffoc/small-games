import {
  VERSION,
  DUEL,
  HZ,
  LIMIT,
  start,
  rolls,
  run,
  race,
  compare,
  inputOK,
} from '../../../games/local/travel-bund/src/night/trail.mjs';

const id = 'travel-bund';
export const bundRanked = {
  id,
  title: '外滩漫游',
  version: VERSION,
  boards: [
    {
      id: 'campaign',
      title: '遗落的底片',
      scoreUnit: '卷',
      secondaryUnit: 'milliseconds',
      guestAllowed: true,
      description: '按最高完成卷数和该卷用时排名。提示、补片和试玩不计。',
    },
  ],
  create(board, _seed, levelId) {
    const def = rolls.find((row) => row.id === levelId);
    if (board !== 'campaign' || !def) throw Error('Unknown roll');
    return { run: { ...start(def), level: Number(def.id) } };
  },
  apply(state, frames) {
    for (const { input, ticks } of frames) {
      if (input?.shot && ticks !== 0) throw Error('Separate shutter input required');
      run(state.run, input, ticks);
    }
    return state;
  },
  result({ run: s }) {
    const cleared = s.state === 'won';
    return {
      complete: s.state !== 'playing',
      cleared,
      eligible: cleared && s.tick >= HZ / 4,
      score: cleared ? s.level : 0,
      secondary: Math.round((s.tick * 1000) / HZ),
    };
  },
};

function advance(state, elapsed) {
  state.ms = Math.min(LIMIT * 1000, Math.max(state.ms, elapsed));
  for (const s of state.lanes) {
    if (s.state !== 'playing') continue;
    s.tick = Math.floor((state.ms * HZ) / 1000);
    if (s.tick >= LIMIT * HZ) s.state = 'time';
  }
  return state;
}
// Both photographers stand at the same fixed viewpoint. Only orientation,
// lens and shutter intent cross the wire. Time, target, points and hits stay here.
export default {
  id,
  title: '同卷竞拍',
  description: '同机位寻找六个地标，先比拍中数量，再比构图与速度。',
  version: DUEL,
  duel: true,
  pollMs: 320,
  durationMs: LIMIT * 1000,
  modes: [{ id: 'sprint', title: '六景竞拍' }],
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
      cmd.input.x !== 0 ||
      cmd.input.z !== 0
    )
      throw Error('Invalid camera input');
    s.seq = cmd.seq;
    if (cmd.input.shot) run(s, cmd.input, 0);
    else Object.assign(s.cam, { yaw: cmd.input.yaw, pitch: cmd.input.pitch, zoom: cmd.input.zoom });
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
  view({ ms, mode, seed, lanes }) {
    return { ms, mode, seed, lanes };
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
