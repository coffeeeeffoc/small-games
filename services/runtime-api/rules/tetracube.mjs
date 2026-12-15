import {
  ROOMS,
  ARENA_VERSION,
  LIMIT_MS,
  arenaStart,
  seats,
  laneOf,
  advanceArena,
  applyBatch,
} from '../../../games/local/tetracube/assets/scripts/core/arena.js';

export default {
  id: 'tetracube',
  title: '空间俄罗斯方块 · 星环对战',
  version: ARENA_VERSION,
  description: '同题竞速先消五层。双人合拍与四人接力不计排位。',
  durationMs: LIMIT_MS,
  duel: true,
  roomSize: seats,
  pollMs: 260,
  modes: ROOMS,
  initial: arenaStart,
  advance: advanceArena,
  action: applyBatch,
  view: (state) => state,
  result(state, seat) {
    const team = laneOf(state.mode, seat);
    const finished = state.winner !== null;
    return {
      finished,
      eligible:
        finished &&
        state.mode === 'race' &&
        state.inputs.every((n) => n > 0) &&
        state.lanes.some((l) => l.stars > 0),
      score: state.winner === team ? 3 : state.winner === -1 ? 1 : 0,
      secondary: state.ms,
    };
  },
};
