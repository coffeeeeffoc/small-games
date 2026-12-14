import { LEVELS, LAYER_COUNT } from './levels.mjs';
export const STORAGE_KEY = 'tower-brake-v1';

const MAX_LEVELS = LEVELS.length;
const SKINS = new Set(['mint', 'amber', 'ice']);
const RESERVED_IDS = new Set(['__proto__', 'constructor', 'prototype']);

const isRecord = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const isLevelId = (value) =>
  typeof value === 'string' && value.length > 0 && value.length <= 128 && !RESERVED_IDS.has(value);

function defaults() {
  return {
    version: 1,
    unlocked: 1,
    selected: 0,
    sound: true,
    reducedMotion: false,
    skin: 'mint',
    best: {},
    continuedBest: {},
    endlessBest: 0,
  };
}

function sanitizeResult(result) {
  if (
    !isRecord(result) ||
    !Number.isFinite(result.elapsed) ||
    result.elapsed <= 0 ||
    !Number.isSafeInteger(result.maxStreak) ||
    result.maxStreak < 0 ||
    result.maxStreak >= LAYER_COUNT ||
    !Number.isSafeInteger(result.brakesUsed) ||
    result.brakesUsed < 0
  )
    return null;

  return {
    ...(Number.isInteger(result.stars) && result.stars >= 1 && result.stars <= 3
      ? { stars: result.stars }
      : {}),
    ...(Number.isFinite(result.classicTime) && result.classicTime > 0
      ? { classicTime: result.classicTime }
      : {}),
    elapsed: result.elapsed,
    maxStreak: result.maxStreak,
    brakesUsed: result.brakesUsed,
  };
}

function sanitizeScores(scores, allowedIds) {
  if (!isRecord(scores)) return {};
  return Object.fromEntries(
    Object.entries(scores).flatMap(([id, value]) => {
      if (!isLevelId(id) || (allowedIds && !allowedIds.has(id))) return [];
      const result = sanitizeResult(value);
      return result ? [[id, result]] : [];
    }),
  );
}

function sanitizeProgress(saved, levels) {
  const progress = defaults();
  if (!isRecord(saved) || (saved.version !== undefined && saved.version !== 1)) return progress;

  const catalog = Array.isArray(levels) ? levels : null;
  const count = catalog ? Math.max(1, catalog.length) : MAX_LEVELS;
  const allowedIds = catalog ? new Set(catalog.map((level) => level?.id).filter(isLevelId)) : null;

  if (Number.isInteger(saved.unlocked)) {
    progress.unlocked = Math.max(1, Math.min(count, saved.unlocked));
  }
  if (Number.isInteger(saved.selected)) {
    progress.selected = Math.max(0, Math.min(progress.unlocked - 1, saved.selected));
  }
  if (
    progress.unlocked === 8 &&
    (saved.best?.['last-descent'] || saved.continuedBest?.['last-descent'])
  )
    progress.unlocked = Math.min(count, 9);
  progress.endlessBest =
    Number.isSafeInteger(saved.endlessBest) && saved.endlessBest >= 0 ? saved.endlessBest : 0;
  progress.sound = saved.sound !== false;
  progress.reducedMotion = saved.reducedMotion === true;
  if (Number.isInteger(saved.tips) && saved.tips >= 0 && saved.tips <= 3)
    progress.tips = saved.tips;
  progress.skin = SKINS.has(saved.skin) ? saved.skin : 'mint';
  progress.best = sanitizeScores(saved.best, allowedIds);
  progress.continuedBest = sanitizeScores(saved.continuedBest, allowedIds);
  return progress;
}

/** A blocked or damaged browser store must never prevent starting a game. */
export function readProgress(storage, levels) {
  try {
    return sanitizeProgress(JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null'), levels);
  } catch {
    return defaults();
  }
}

export function saveProgress(storage, progress) {
  try {
    if (!storage || !isRecord(progress)) return false;
    storage.setItem(STORAGE_KEY, JSON.stringify(sanitizeProgress(progress)));
    return true;
  } catch {
    return false;
  }
}

/** Mutates and returns progress. Practice wins are a complete no-op. */
export function recordWin(progress, levelIndex, levelId, result, { practice = false } = {}) {
  if (
    practice ||
    !isRecord(progress) ||
    !Number.isInteger(levelIndex) ||
    levelIndex < 0 ||
    levelIndex >= MAX_LEVELS ||
    !isLevelId(levelId)
  )
    return progress;

  const score = sanitizeResult(result);
  if (!score || (result.continued !== undefined && typeof result.continued !== 'boolean')) {
    return progress;
  }

  const next = sanitizeProgress(progress);
  const scores = result.continued === true ? next.continuedBest : next.best;
  const previous = scores[levelId];
  if (!result.rewardRefillUsed) {
    // A twelve-floor record stays visible to old saves without competing with the longer route.
    const upgrade = previous && score.stars && !previous.stars;
    const best = !previous || upgrade || score.elapsed < previous.elapsed ? score : previous;
    const classicTime = upgrade ? previous.elapsed : previous?.classicTime;
    if (classicTime) best.classicTime = classicTime;
    const stars = Math.max(previous?.stars || 0, score.stars || 0);
    scores[levelId] = stars ? { ...best, stars } : best;
  }
  next.unlocked = Math.min(MAX_LEVELS, Math.max(next.unlocked, levelIndex + 2));
  Object.assign(progress, next);
  return progress;
}
