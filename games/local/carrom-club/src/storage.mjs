import { endlessRules, LEVELS, LAB_MODES } from './content.mjs';
import { createGame, createDisk, positionField, placeStriker, remaining } from './core.mjs';
export const SAVE_KEY = 'carrom-club:v1';
export const freshSave = () => ({
  version: 1,
  stars: {},
  wins: 0,
  sound: true,
  haptics: true,
  match: null,
});
export function validMatch(value) {
  if (
    !value ||
    value.version !== 1 ||
    value.phase !== 'ready' ||
    (value.levelId !== null && !LEVELS.some((l) => l.id === value.levelId))
  )
    return null;
  const level = LEVELS.find((entry) => entry.id === value.levelId);
  const variant = value.variant ?? (level ? 'practice' : 'legacy');
  if (
    level
      ? variant !== 'practice'
      : !['classic', 'legacy', ...Object.keys(LAB_MODES)].includes(variant)
  )
    return null;
  const lab = !level && LAB_MODES[variant];
  const template = createGame(value.levelId, level ? 'legacy' : variant);
  if (level && value.lessonEdition === 2) {
    template.lessonEdition = 2;
    template.shotLimit = level.editionTwoShots ?? level.shots;
  }
  if (level && value.lessonEdition !== 2 && value.lessonEdition !== 3) {
    template.obstacles = [];
    template.lessonEdition = 1;
  }
  if (level?.legacyShots && (!value.variant || value.shotLimit === level.legacyShots))
    template.shotLimit = level.legacyShots;
  if (
    value.playerShots > value.shots ||
    value.fouls > value.playerShots ||
    ((level || lab) &&
      (value.playerShots !== value.shots ||
        (template.shotLimit && value.playerShots >= template.shotLimit)))
  )
    return null;
  if (
    ![0, 1].includes(value.turn) ||
    ((level || lab) && value.turn !== 0) ||
    !['board', 'none', 'covered', 'pending-0', 'pending-1'].includes(value.queen) ||
    ![null, 0, 1].includes(value.queenOwner)
  )
    return null;
  if (
    !['shots', 'playerShots', 'fouls'].every(
      (k) => Number.isSafeInteger(value[k]) && value[k] >= 0 && value[k] < 1e6,
    )
  )
    return null;
  if (
    !Array.isArray(value.debt) ||
    value.debt.length !== 2 ||
    value.debt.some((n) => !Number.isInteger(n) || n < 0 || n > 1e6)
  )
    return null;
  if (variant === 'orbit') {
    if (
      !Number.isFinite(value.fieldTime) ||
      value.fieldTime < 0 ||
      value.fieldTime > value.shots * 30
    )
      return null;
    template.fieldTime = value.fieldTime;
    positionField(template);
  }
  if (variant === 'endless') {
    const legacy = value.endlessRules === undefined;
    if (!Number.isSafeInteger(value.endlessScore) || value.endlessScore < 0) return null;
    if (legacy) {
      if (
        value.endlessScore > value.shots * 12 ||
        !Number.isInteger(value.lives) ||
        value.lives < 1 ||
        value.lives > 3
      )
        return null;
    } else {
      try {
        template.endlessRules = endlessRules(value.endlessRules);
      } catch {
        return null;
      }
      if (
        !Number.isSafeInteger(value.combo) ||
        value.combo < 0 ||
        value.combo > value.shots ||
        !Number.isInteger(value.misses) ||
        value.misses < 0 ||
        value.misses >= template.endlessRules.missLimit ||
        (value.combo && value.misses)
      )
        return null;
      template.misses = value.misses;
      template.combo = value.combo;
    }
    template.endlessScore = value.endlessScore;
    const count = legacy
      ? Math.min(12, 4 + Math.floor(value.endlessScore / 5))
      : value.coins?.length;
    if (!Number.isInteger(count) || count < 4 || count > 12) return null;
    while (template.coins.length < count)
      template.coins.push(createDisk(`lab-${template.coins.length}`, 'white', 0, 0));
  }
  if (!Array.isArray(value.coins) || value.coins.length !== template.coins.length) return null;
  for (let i = 0; i < value.coins.length; i++) {
    const c = value.coins[i],
      base = template.coins[i];
    if (
      !c ||
      c.id !== base.id ||
      c.kind !== base.kind ||
      typeof c.pocketed !== 'boolean' ||
      ![c.x, c.y].every((n) => Number.isFinite(n) && n >= 65 && n <= 935)
    )
      return null;
    if (lab?.ice) {
      if (!Number.isInteger(c.ice) || c.ice < 0 || c.ice > base.ice) return null;
      base.ice = c.ice;
    }
    Object.assign(base, { x: c.x, px: c.x, y: c.y, py: c.y, pocketed: c.pocketed });
  }
  for (const k of ['turn', 'queen', 'queenOwner', 'shots', 'playerShots', 'fouls', 'debt'])
    template[k] = value[k];
  const queen = template.coins.find((coin) => coin.kind === 'queen');
  if (
    (queen ? value.queen === 'none' : value.queen !== 'none') ||
    (queen && queen.pocketed !== (value.queen !== 'board')) ||
    (value.queen === 'covered' ? value.queenOwner === null : value.queenOwner !== null) ||
    (value.queen.startsWith('pending') && value.queen !== `pending-${value.turn}`) ||
    ((value.queen === 'none' || value.queen === 'covered') &&
      (remaining(template, 0) === 0 || (!level && !lab && remaining(template, 1) === 0)))
  )
    return null;
  template.message = '对局已恢复 · 从这一杆继续';
  if (!placeStriker(template, Number.isFinite(value.striker?.x) ? value.striker.x : 500))
    return null;
  return template;
}
export function readSave(storage) {
  const save = freshSave();
  try {
    const data = JSON.parse(storage.getItem(SAVE_KEY));
    if (data?.version !== 1) return save;
    for (const l of LEVELS)
      if (Number.isInteger(data.stars?.[l.id]) && data.stars[l.id] >= 1 && data.stars[l.id] <= 3)
        save.stars[l.id] = data.stars[l.id];
    save.wins = Number.isSafeInteger(data.wins) && data.wins >= 0 ? data.wins : 0;
    save.sound = data.sound !== false;
    save.haptics = data.haptics !== false;
    save.match = validMatch(data.match);
  } catch {
    /* A disabled or damaged save must not block a local game. */
  }
  return save;
}
export function writeSave(storage, save) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(save));
    return true;
  } catch {
    return false;
  }
}
export const unlocked = (save, index) =>
  Number.isInteger(index) &&
  index >= 0 &&
  index < LEVELS.length &&
  (index === 0 || LEVELS.slice(0, index).every((l) => save.stars[l.id] > 0));
