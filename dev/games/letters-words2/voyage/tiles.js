// Four classic rule combinations from letters-words @ 4224be0a1. See docs/design/voyage.
import { letters, validateEntries } from '../engine.js';

export function shuffled(items, random = Math.random) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createGame(
  entries,
  { overlap = false, ordered = true } = {},
  random = Math.random,
) {
  const normalized = validateEntries(entries);
  const remaining = new Map();
  for (const { word } of normalized) {
    for (const char of letters(word)) remaining.set(char, (remaining.get(char) || 0) + 1);
  }
  const game = {
    entries: normalized,
    remaining,
    completed: new Set(),
    target: 0,
    draft: [],
    moves: 0,
    hints: 0,
    overlap,
    ordered,
    selected: [],
    tiles: [],
  };
  if (overlap) {
    if ([...remaining.values()].reduce((sum, n) => sum + n, 0) > 80)
      throw new Error('重叠棋盘每批最多 80 块字母，请拆成更小的批次。');
    game.tiles = normalized
      .flatMap(({ word }) => letters(word))
      .map((char, id) => ({ id, char, removed: false, x: 0, y: 0, z: 0, size: 60 }));
    reshuffle(game, random);
  }
  return game;
}

export function available(game, char) {
  if (game.overlap)
    return game.tiles.filter(
      (tile) =>
        tile.char === char &&
        !tile.removed &&
        !game.selected.includes(tile.id) &&
        !isBlocked(tile, game.tiles),
    ).length;
  return (game.remaining.get(char) || 0) - game.draft.filter((letter) => letter === char).length;
}

// Slot positions are kept separately from the dense draft submitted for scoring.
export function draftSlots(game) {
  const order = game.draft.map((_, i) => i);
  for (const gap of game.gaps || []) order.splice(gap, 0, null);
  return order;
}

export function pick(game, char, tileId) {
  if (
    game.completed.has(game.target) ||
    game.draft.length >= (game.ordered ? letters(game.entries[game.target].word).length : 80) ||
    available(game, char) <= 0
  )
    return false;
  const at = game.gaps?.[0] ?? game.draft.length;
  if (game.overlap) {
    const tile = game.tiles.find(
      (tile) =>
        tile.char === char &&
        (tileId === undefined || tile.id === tileId) &&
        !tile.removed &&
        !game.selected.includes(tile.id) &&
        !isBlocked(tile, game.tiles),
    );
    if (!tile) return false;
    game.selected.splice(at, 0, tile.id);
  }
  game.gaps?.shift();
  game.draft.splice(at, 0, char);
  game.moves += 1;
  return true;
}

export function undo(game) {
  return removeDraft(game, game.draft.length - 1);
}

export function removeDraft(game, index) {
  if (!Number.isInteger(index) || index < 0 || index >= game.draft.length) return false;
  const slots = draftSlots(game);
  slots[slots.indexOf(index)] = null;
  while (slots.length && slots.at(-1) === null) slots.pop();
  game.gaps = slots.flatMap((id, at) => (id === null ? [at] : []));
  game.draft.splice(index, 1);
  game.selected.splice(index, 1);
  return true;
}

export function clearDraft(game) {
  game.gaps = [];
  game.draft.length = 0;
  game.selected.length = 0;
}

export function checkAnswer(game, index = game.target) {
  if (game.completed.size === game.entries.length) return 'finished';
  if (
    !Number.isInteger(index) ||
    !game.entries[index] ||
    game.completed.has(index) ||
    (game.ordered && index !== game.target)
  )
    return 'incorrect';
  const answer = letters(game.entries[index].word).join('');
  if (
    game.gaps?.length ||
    !game.draft.length ||
    (game.ordered && game.draft.length < answer.length)
  )
    return 'incomplete';
  if (game.draft.join('') !== answer) return 'incorrect';
  if (game.overlap) {
    if (
      game.selected.length !== game.draft.length ||
      new Set(game.selected).size !== game.selected.length ||
      game.selected.some(
        (id, i) =>
          !game.tiles[id] ||
          game.tiles[id].removed ||
          game.tiles[id].char !== game.draft[i] ||
          isBlocked(game.tiles[id], game.tiles),
      )
    )
      return 'incorrect';
    game.selected.forEach((id) => {
      game.tiles[id].removed = true;
    });
  }
  return finishEntry(game, index);
}

export function revealTarget(game) {
  const index = game.target;
  if (!game.entries[index] || game.completed.has(index)) return;
  if (game.overlap) {
    const pool = game.tiles.filter((t) => !t.removed).sort((a, b) => b.z - a.z);
    const found = [];
    for (const char of letters(game.entries[index].word)) {
      const i = pool.findIndex((t) => t.char === char);
      if (i < 0) return;
      found.push(pool.splice(i, 1)[0]);
    }
    found.forEach((t) => {
      t.removed = true;
    });
  }
  return finishEntry(game, index);
}

function finishEntry(game, index) {
  for (const char of letters(game.entries[index].word))
    game.remaining.set(char, game.remaining.get(char) - 1);
  game.completed.add(index);
  clearDraft(game);
  if (game.completed.size === game.entries.length) return 'finished';
  game.target = game.entries.findIndex((_, index) => !game.completed.has(index));
  if (game.overlap) {
    const playable = game.ordered
      ? canSpell(game, game.target)
      : game.entries.some((_, i) => !game.completed.has(i) && canSpell(game, i));
    // Free-order selection can consume exposed tiles from several word layers.
    if (!playable) reshuffle(game);
  }
  return 'correct';
}

export function hint(game) {
  if (!game.ordered) return undefined;
  if (game.completed.has(game.target)) return undefined;
  const answer = letters(game.entries[game.target].word);
  if (!draftSlots(game).every((i, pos) => i === null || answer[pos] === game.draft[i]))
    clearDraft(game);
  if (game.draft.length === answer.length) return undefined;
  game.hints += 1;
  return answer[game.gaps?.[0] ?? game.draft.length];
}

export function isBlocked(tile, tiles) {
  // ponytail: at most 80 tiles per batch; use spatial indexing only for larger boards.
  return (
    !tile.removed &&
    tiles.some(
      (other) =>
        !other.removed &&
        other.z > tile.z &&
        other.x < tile.x + tile.size &&
        other.x + other.size > tile.x &&
        other.y < tile.y + tile.size &&
        other.y + other.size > tile.y,
    )
  );
}

export function canSpell(game, index) {
  const stock = new Map();
  for (const tile of game.tiles.filter((tile) => !tile.removed && !isBlocked(tile, game.tiles)))
    stock.set(tile.char, (stock.get(tile.char) || 0) + 1);
  return letters(game.entries[index].word).every((char) => {
    const count = stock.get(char) || 0;
    stock.set(char, count - 1);
    return count > 0;
  });
}

export function reshuffle(game, random = Math.random) {
  clearDraft(game);
  const pool = game.tiles.filter((tile) => !tile.removed);
  const indices = game.entries.map((_, i) => i).filter((i) => !game.completed.has(i));
  const order = game.ordered ? indices.reverse() : shuffled(indices, random);
  const slotsCount = Math.max(15, ...indices.map((i) => letters(game.entries[i].word).length));
  game.boardHeight = Math.ceil(slotsCount / 5) * 68 + 22;
  let z = 0;
  for (const index of order) {
    const slots = shuffled(
      Array.from({ length: slotsCount }, (_, i) => i),
      random,
    );
    const offsetX = random() * 12;
    const offsetY = random() * 12;
    letters(game.entries[index].word).forEach((char, i) => {
      const tileIndex = pool.findIndex((tile) => tile.char === char);
      if (tileIndex < 0) throw new Error('棋盘字母不完整，请重新开始。');
      const [tile] = pool.splice(tileIndex, 1);
      Object.assign(tile, {
        x: 4 + (slots[i] % 5) * 68 + offsetX,
        y: 4 + Math.floor(slots[i] / 5) * 68 + offsetY,
        z: z++,
      });
    });
  }
}
