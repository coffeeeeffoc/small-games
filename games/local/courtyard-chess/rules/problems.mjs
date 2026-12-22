import { create, play, command, legal, copyPosition } from './game.mjs';

export const puzzleVersion = 'yard-puzzles-v1';
export const puzzles = [
  ['双钉靠边', 'nail-pair', [0, 5, 10], [2, 15]],
  ['贴身反击', 'guns-close', [7], [1, 6, 12, 16], 1],
  ['合围井口', 'well-rows', [0, 1], [3, 4]],
  ['横排成龙', 'dragon-grid', [0, 1, 2, 8], [10, 14, 19, 20]],
  ['小牛回家', 'horn-one', [5, 7], [8], 1],
  ['隔空取子', 'siege-grid', [14, 21], [4, 6, 17]],
  ['斜线飞跃', 'wolf-plain', [4, 12, 24], [6, 19, 21]],
  ['合拢双钳', 'nail-clamp', [4, 11, 2], [5, 13]],
  ['借力搬家', 'ant-single', [0, 1, 3, 14], [9, 15, 20, 23]],
  ['堵住两角', 'cat-short', [1, 5], [0, 7]],
  ['斜架开炮', 'guns-cross', [20, 24], [16, 12, 9]],
  ['葫芦关门', 'gourd-hop', [14, 17, 23], [16]],
  ['方阵取子', 'square-short', [0, 1, 5, 7], [3, 9, 10, 22]],
  ['三子连珠', 'mill-hot', [0, 2, 3, 5, 7, 9], [4, 6, 20]],
  ['长斜龙', 'dragon-cross', [1, 7, 13, 24], [2, 8, 12, 16]],
  ['虎口夺羊', 'wolf-chain', [0, 3, 24], [1, 7, 10, 11]],
];
export function challenge(level) {
  if (!Number.isInteger(level) || level < 1 || level > puzzles.length)
    throw new Error('Invalid puzzle');
  const [, mode, a, b, turn = 0] = puzzles[level - 1];
  const s = create(mode);
  s.puzzle = true;
  s.cells.fill(0);
  s.reserve = [0, 0];
  s.turn = turn;
  for (const p of a) s.cells[p] = 1;
  for (const p of b) s.cells[p] = 2;
  return s;
}
// Each puzzle permits exactly one full turn, including required continuations.
export function challengeMove(s, input) {
  const actor = s.turn;
  play(s, input);
  if (s.winner === -1 && s.turn !== actor) {
    s.winner = 1 - actor;
    s.reason = '这一步没能取胜';
  }
}
export function solution(s) {
  if (s.ply > 9) return null;
  for (const m of legal(s)) {
    const next = copyPosition(s);
    challengeMove(next, command(m));
    if (next.winner === s.turn || (next.winner === -1 && solution(next))) return command(m);
  }
  return null;
}
