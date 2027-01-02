import { initialState, step } from '../../../games/local/cops-robbers/src/engine.js';
import { levels } from '../../../games/local/cops-robbers/src/levels.js';
import {
  relayLevels,
  relayError,
  movedOfficer,
} from '../../../games/local/cops-robbers/src/relay.js';
import { quickTrials, quickOutcome } from '../../../games/local/cops-robbers/src/quick-trials.js';
import {
  CHALLENGES,
  challengeOutcome,
  challengeReply,
  createChallengeState,
} from '../../../games/submodules/xiangqi-five/challenges.js';
import { move } from '../../../games/submodules/xiangqi-five/game.js';

import * as oldYard from './frozen/courtyard-v1/problems.mjs';
import * as yard from '../../../games/local/courtyard-chess/rules/problems.mjs';
const maps = { campaign: levels, quick: quickTrials, relay: relayLevels };
const board = (id, title) => ({
  id,
  title,
  guestAllowed: true,
  scoreUnit: '关',
  secondaryUnit: 'steps',
  description: '按已验算的最高关次排序，同关用步较少者优先。',
});
function index(levelId, catalog) {
  const number = Number(levelId);
  if (
    !Number.isSafeInteger(number) ||
    number < 1 ||
    number > catalog.length ||
    String(number) !== levelId
  )
    throw new Error('Unknown level');
  return number;
}
function check(frame, a, b) {
  const input = frame.input;
  if (
    frame.ticks !== 0 ||
    !input ||
    Object.keys(input).length !== 2 ||
    !Number.isSafeInteger(input[a]) ||
    !Number.isSafeInteger(input[b]) ||
    input[a] < 0 ||
    input[b] < 0
  )
    throw new Error('Invalid turn');
}
const result = (state) => ({
  complete: state.done,
  eligible: state.solved,
  score: state.number,
  secondary: state.turns,
});
export const patrolChallenges = {
  id: 'cops-robbers',
  title: '围捕小队',
  version: 'patrol-puzzles-v1',
  boards: [board('campaign', '围堵挑战'), board('quick', '战术试炼'), board('relay', '换防接力')],
  create(mode, _seed, id) {
    if (!Object.hasOwn(maps, mode)) throw new Error('Unknown mode');
    const number = index(id, maps[mode]);
    return {
      mode,
      number,
      position: initialState(maps[mode][number - 1]),
      last: -1,
      done: false,
      solved: false,
      turns: 0,
    };
  },
  apply(state, frames) {
    const level = maps[state.mode][state.number - 1];
    for (const frame of frames) {
      check(frame, 'actor', 'target');
      const { actor, target } = frame.input,
        plan = [...state.position.cops];
      if (state.done || actor >= plan.length || state.turns >= 240) throw new Error('Invalid turn');
      plan[actor] = target;
      if (state.mode === 'relay' && relayError(state.position, plan, state.last))
        throw new Error('Relay order');
      const moved = movedOfficer(state.position, plan);
      if (moved >= 0) state.last = moved;
      state.position = step(level, state.position, plan).state;
      state.turns++;
      const status =
        state.mode === 'quick'
          ? quickOutcome(level, state.position)
          : state.position.robbers.includes(-2)
            ? 'lost'
            : state.position.robbers.every((n) => n === -1)
              ? 'won'
              : 'planning';
      state.done = status !== 'planning';
      state.solved = status === 'won';
    }
    return state;
  },
  result,
};
export const chessChallenges = {
  id: 'xiangqi-five',
  title: '象五子棋',
  version: 'five-puzzles-v1',
  boards: [board('tactics', '战术闯关')],
  create(mode, _seed, levelId) {
    if (mode !== 'tactics') throw new Error('Unknown mode');
    const number = index(levelId, CHALLENGES),
      id = CHALLENGES[number - 1].id;
    return { number, id, position: createChallengeState(id), turns: 0, done: false, solved: false };
  },
  apply(state, frames) {
    const pos = state.position;
    for (const frame of frames) {
      check(frame, 'from', 'to');
      const { from, to } = frame.input;
      if (state.done || pos.turn !== 'red' || from >= pos.board.length || to >= pos.board.length)
        throw new Error('Invalid turn');
      move(pos, from, to);
      state.turns++;
      if (challengeOutcome(state.id, pos) === 'playing') {
        const reply = challengeReply(state.id, pos);
        if (!reply) throw new Error('No response');
        move(pos, reply.from, reply.to);
      }
      const status = challengeOutcome(state.id, pos);
      state.done = status !== 'playing';
      state.solved = status === 'solved';
    }
    return state;
  },
  result,
};

function tactics({ puzzles, puzzleVersion, challenge, challengeMove }) {
  return {
    id: 'courtyard-chess',
    title: '童年石子棋',
    version: puzzleVersion,
    boards: [board('tactics', '一步破局')],
    create(mode, _seed, levelId) {
      if (mode !== 'tactics') throw new Error('Unknown mode');
      const number = index(levelId, puzzles);
      return { number, position: challenge(number), done: false, solved: false, turns: 0 };
    },
    apply(state, frames) {
      for (const { ticks, input } of frames) {
        if (ticks !== 0 || state.done) throw new Error('Invalid turn');
        const actor = state.position.turn;
        challengeMove(state.position, input);
        state.turns++;
        state.done = state.position.winner !== -1;
        state.solved = state.position.winner === actor;
      }
      return state;
    },
    result,
  };
}
export const courtyardChallenges = { ...tactics(yard), previous: tactics(oldYard) };
