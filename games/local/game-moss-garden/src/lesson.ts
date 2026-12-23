import { LEVELS } from './content.ts';
import { createPuzzle, placeSeed, blockedBy } from './rules.ts';

// The lesson is a separate puzzle. Its moves never enter the campaign, wallet or clock.
export const trainingLevel = LEVELS[0];
export const lesson = [
  { index: 14, title: '先找只有一格的草场', reason: '这片黄色草场只有一个位置，点亮框放兔。' },
  { index: 7, title: '右边的草场只剩一格', reason: '下面两格都紧挨着第一只兔，斜角也不能放。' },
  { index: 8, title: '这一行，只剩最左边', reason: '带叉的格子都不能放兔。试试最左边的紫格。' },
  { index: 1, title: '最后看看空着的列', reason: '只有第二列没有兔子。把最后一只送回家吧。' },
];
export function lessonPuzzle(step: number) {
  let state = createPuzzle(trainingLevel);
  for (const move of lesson.slice(0, step)) state = placeSeed(trainingLevel, state, move.index);
  const { regions } = trainingLevel;
  const excluded = regions.flatMap((_, i) =>
    !state.placed.includes(i) && state.placed.some((j) => blockedBy(trainingLevel, i, j))
      ? [i]
      : [],
  );
  return { ...state, excluded };
}
