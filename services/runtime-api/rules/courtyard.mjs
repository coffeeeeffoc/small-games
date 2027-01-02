import { randomInt } from 'node:crypto';
import * as oldCatalog from './frozen/courtyard-v1/catalog.mjs';
import * as oldGame from './frozen/courtyard-v1/game.mjs';
import * as oldSpecial from './frozen/courtyard-v1/special.mjs';
import * as catalog from '../../../games/local/courtyard-chess/rules/catalog.mjs';
import * as game from '../../../games/local/courtyard-chess/rules/game.mjs';
import * as special from '../../../games/local/courtyard-chess/rules/special.mjs';

const durationMs = 8 * 60 * 60 * 1000;
function duel({ variants, version, drawMode, secondsFor }, { create, play, DRAW }, { submitHand }) {
  return {
    id: 'courtyard-chess',
    title: '童年石子棋',
    version,
    durationMs,
    duel: true,
    pollMs: 750,
    description:
      '随机选一种棋，再随机选玩法。赢一盘得 3 分，平局得 1 分。每天和同一人只算第一盘有效对局。上刀山由电脑当东家。',
    modes: variants.map((r) => ({ id: r.id, title: r.title + ' · ' + r.label })),
    pickMatchMode: () => drawMode(randomInt),
    turnClock: {
      revealMs: 2500,
      tutorialMs: 3800,
      warnMs: 5000,
      graceMs: 32000,
      expires(state) {
        return state.until;
      },
      expire(state, offline) {
        if (state.winner !== -1) return;
        const lost =
          offline ??
          (state.family === 'hill' ? [0, 1].filter((i) => !state.hands[i]) : [state.turn]);
        state.winner = lost.length === 1 ? 1 - lost[0] : DRAW;
        state.reason = offline ? '掉线超时' : lost.length === 2 ? '双方未亮手' : '思考超时';
        state.forfeit = true;
      },
    },
    initial(_seed, mode) {
      return { ...create(mode), until: secondsFor(mode) * 1000 };
    },
    view(state, seat) {
      const { hands, ...publicState } = state;
      delete publicState.positions;
      return {
        ...structuredClone(publicState),
        hands: hands.map((n, i) => (i === seat ? n : n ? -1 : 0)),
      };
    },
    action(state, input, elapsed, seat) {
      if (
        ![0, 1].includes(seat) ||
        elapsed < 0 ||
        elapsed >= state.until ||
        state.winner !== -1 ||
        !input ||
        input.ply !== state.ply
      )
        throw new Error('Turn closed');
      const next = structuredClone(state);
      const move = { ...input };
      delete move.ply;
      if (state.family === 'hill') {
        if (Object.keys(move).length !== 1) throw new Error('Invalid choice');
        submitHand(next, seat, move.hand);
        if (next.hands[0] && next.hands[1]) submitHand(next, 2, randomInt(1, 4));
      } else {
        if (seat !== state.turn) throw new Error('Wrong seat');
        play(next, move, randomInt);
      }
      if (state.serial !== next.serial) next.until = elapsed + secondsFor(state.mode) * 1000;
      return next;
    },
    withdraw(state, _elapsed, seat) {
      if (state.winner !== -1) return false;
      state.winner = 1 - seat;
      state.forfeit = true;
      state.reason = '认输离场';
      return true;
    },
    result(state, seat) {
      const finished = state.winner !== -1;
      const tie = state.winner === DRAW || state.winner === 2;
      return {
        finished,
        eligible: finished && (!state.forfeit || state.serial >= 6),
        score: tie ? 1 : state.winner === seat ? 3 : 0,
        secondary: 0,
      };
    },
  };
}
export default { ...duel(catalog, game, special), previous: duel(oldCatalog, oldGame, oldSpecial) };
