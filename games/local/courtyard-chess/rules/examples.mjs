import { create, legal, command, play, copyPosition, PLACE } from './game.mjs';
import { submitHand } from './special.mjs';

// A lesson is a small, legal position. The animation replays the same moves as the board.
export function example(mode) {
  const s = create(mode),
    { family: f, key: k } = s;
  let steps = [];
  function arrange(a, b, ...pairs) {
    s.cells.fill(0);
    s.reserve = [0, 0];
    a.forEach((i) => (s.cells[i] = 1));
    b.forEach((i) => (s.cells[i] = 2));
    steps = pairs;
  }
  switch (f) {
    case 'wolf':
      arrange([0, 20], [1, 3, 6, 8, 14], [0, 2]);
      if (k !== 'plain') steps.push([2, 4]);
      break;
    case 'guns':
      if (k === 'screen') arrange([0, 1], [3, 14, 18, 20], [0, 3]);
      else if (k === 'cross') arrange([20, 23], [12, 8, 4, 10], [20, 12]);
      else if (k === 'close') {
        arrange([0, 4], [1, 3, 5, 8], [8, 9]);
        s.turn = 1;
      } else arrange([0, 24], [2, 7, 10, 14], [0, 2]);
      break;
    case 'siege':
      arrange([0, 24], [2, 12, 19, 23], [0, k === 'grid' ? 2 : 12]);
      break;
    case 'gourd':
      arrange([12, 9, 7], [k === 'hop' ? 13 : 14, 8, 3], [12, 14]);
      break;
    case 'hill':
      break;
    case 'square':
      if (k === 'short') arrange([0, 1, 2, 3, 9, 11], [14, 18, 20, 21, 22, 23], [9, 4]);
      else {
        arrange([0, 1, 5, 19], [3, 9, 10, 22, 24], [PLACE, 6]);
        s.reserve = [3, 3];
      }
      break;
    case 'cat':
      arrange([2, 4], [0, 7], [2, 1], [4, 5], [5, 6]);
      break;
    case 'dragon':
      if (k === 'grid') arrange([0, 1, 2, 8], [10, 14, 19, 20], [8, 3]);
      else arrange([0, 6, 12, 19], [2, 8, 13, 15], [19, 18]);
      break;
    case 'ant':
      arrange([0, 1, 3, 20], [21, 23, 24, 15], [0, 2]);
      if (k === 'relay') steps.push([2, 4]);
      break;
    case 'horn':
      arrange([5, 7], [8], [8, 10]);
      s.turn = 1;
      break;
    case 'mill':
      if (k === 'fly') arrange([0, 2, 16], [4, 6, 9, 11], [16, 1]);
      else {
        arrange([0, 2, 15], [4, 6, 9, 11], [PLACE, 1]);
        s.reserve = [3, 3];
      }
      break;
    case 'nail':
      if (k === 'pair') arrange([0, 5, 10], [2, 15], [5, 1]);
      else arrange([0, 6, 10], [1, 15], [6, 2]);
      break;
  }
  if (!steps.length && f !== 'hill') {
    const { from, to } = command(legal(s)[0]);
    steps = [[from, to]];
  }
  const frames = [s];
  if (f === 'hill') {
    const next = copyPosition(s);
    (k === 'peak' ? [2, 2, 3] : [1, 2, 3]).forEach((n, i) => submitHand(next, i, n));
    frames.push(next);
  } else {
    const apply = (move) => {
      const next = copyPosition(frames[frames.length - 1]);
      play(next, move, () => 0);
      frames.push(next);
    };
    for (const [from, to] of steps) apply({ from, to });
    while (frames[frames.length - 1].take && frames[frames.length - 1].winner === -1)
      apply(command(legal(frames[frames.length - 1])[0]));
  }
  return frames;
}
