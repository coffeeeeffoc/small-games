import {
  gameGoods,
  newWallet,
  transact,
  clubPeriods,
  countClubPlay,
  claimClubTask,
  equippedGoods,
} from './wallet.js';
import { defaults, validTargets, advanceMemory, memoryOf, dayMs } from './memory-plan.js';
import { validPlan } from './school.js';

export const goods = gameGoods('letters-words2');
export const dress = (wallet, now = Date.now()) => equippedGoods(wallet, now, goods);
export const dayOf = (at) => clubPeriods(at).day;
export const purposes = {
  course: ['日常跟课', '只安排当前词库，按所选教材和单元学习'],
  quick: ['快速复习', '先练本词库的错词和到期词，每组最多 5 词'],
  preview: ['课前预习', '先浏览未学词、听读，再挑词练习'],
  daily: ['每日计划', '新学当前词库，复习所有学过的词库'],
};
export const defaultTools = ['cards', 'radio', 'errors', 'records'];
export function blankProfile() {
  return {
    version: 2,
    goal: 10,
    plan: 'curve',
    ...defaults,
    amount: 10,
    sequence: 'smart',
    offset: 0,
    savedSets: [],
    reverse: false,
    formChoice: null,
    source: { type: 'starter', name: '海风来信' },
    selection: {},
    timetable: {},
    purpose: 'daily',
    favorite: [...defaultTools],
    quiet: false,
    reduce: false,
    fx: true,
    haptic: false,
    autoRead: false,
    slow: false,
    guides: [],
    fold: [],
    days: {},
    levels: {},
    history: [],
    wallet: newWallet(),
    lastMode: 'en',
    sort: 'all',
  };
}
export function restoreProfile(raw) {
  const p = blankProfile();
  if (!raw) return p;
  if (
    raw.version !== 2 ||
    !Array.isArray(raw.history) ||
    !Array.isArray(raw.favorite) ||
    !raw.wallet ||
    !Array.isArray(raw.wallet.receipts) ||
    !raw.days ||
    !raw.source
  )
    throw new Error('学习档案读取异常');
  const next = { ...p, ...raw };
  if (!Object.hasOwn(purposes, next.purpose)) next.purpose = 'daily';
  if (!Object.hasOwn(raw, 'learnHits') && raw.plan === 'adaptive') next.plan = 'curve';
  if (
    !Array.isArray(next.fold) ||
    !Array.isArray(next.guides) ||
    !Array.isArray(next.savedSets) ||
    !next.selection ||
    !validPlan(next.timetable) ||
    !validTargets(next) ||
    !next.levels ||
    typeof next.source.name !== 'string' ||
    !Object.hasOwn(plans, next.plan) ||
    !Number.isInteger(next.goal) ||
    next.goal <= 0 ||
    !Number.isInteger(next.offset) ||
    next.offset < 0 ||
    (next.amount !== 'all' &&
      (!Number.isInteger(next.amount) || next.amount < 1 || next.amount > 10000)) ||
    !(
      next.formChoice === null ||
      (Number.isInteger(next.formChoice) && next.formChoice >= 0 && next.formChoice < 4)
    ) ||
    !['serial', 'smart', 'random'].includes(next.sequence)
  )
    throw new Error('学习设置读取异常');
  return next;
}

export const plans = {
  curve: ['艾宾浩斯间隔复习', '学完后第 1、2、4、7、15、30 天复习。漏学会顺延。'],
  adaptive: ['按难度调整', '每轮达标后根据回忆难度调整间隔，较难的词更早复习。'],
  boxes: ['五盒记忆', '每轮达标升一盒，间隔为 1、2、4、8、16 天。'],
  fixed: ['固定间隔', '每轮达标后依次间隔 1、2、4、7、15、30 天。'],
};
export const ratingText = ['忘了', '模糊', '记得', '很熟'];
export { dayMs };
export function recordFor(records, entry) {
  if (Object.hasOwn(records, entry.word)) return records[entry.word];
  return (records[entry.word] = {
    entry,
    attempts: 0,
    lapses: 0,
    streak: 0,
    box: 0,
    due: 0,
    ease: 2.3,
    interval: 0,
  });
}
export function grade(profile, records, entry, rating, now, mistaken) {
  if (!Number.isInteger(rating) || rating < 0 || rating > 3) throw new Error('评分无效');
  const r = recordFor(records, entry),
    key = dayOf(now);
  const day = (profile.days[key] ??= { words: 0, answers: 0, correct: 0, sessions: 0 });
  if (!r.attempts || dayOf(r.last) !== key) day.words++;
  day.answers++;
  if (rating >= 2) day.correct++;
  r.entry = entry;
  r.last = now;
  r.attempts++;
  if (!rating) {
    r.lapses++;
    if (mistaken && mistaken !== entry.word) r.confusion = mistaken;
  }
  r.streak = rating >= 2 ? r.streak + 1 : 0;
  r.ease = Math.max(1.3, Math.min(3, r.ease + [-0.25, -0.12, 0, 0.12][rating]));
  advanceMemory(profile, r, rating, now);
  return r;
}
export function shelves(records, kind, now = Date.now()) {
  const filters = {
    due: (r) => r.attempts && r.due <= now,
    errors: (r) => r.mistake,
    stars: (r) => r.star,
    notes: (r) => r.note,
    mastered: (r) => (r.memory ? memoryOf(r).stage > 0 && !r.mistake : r.streak >= 3),
    confused: (r) => r.confusion && r.mistake,
    all: (r) => r.attempts,
  };
  return Object.values(records)
    .filter(filters[kind] || filters.all)
    .sort((a, b) => (kind === 'due' ? a.due - b.due : (b.last || 0) - (a.last || 0)))
    .map((r) => r.entry);
}
export function localTrade(wallet, action, id = '', at = Date.now(), random = Math.random) {
  if (action === 'task') return claimClubTask(wallet, id, at);
  return transact(wallet, action, id, dayOf(at), random, at, goods);
}
export function complete(profile, session, now = Date.now()) {
  if (session.settled || !session.total || session.done !== session.total) return false;
  session.settled = true;
  const { id, mode, total, correct, level, ms, assisted, duel } = session;
  if (profile.history.some((h) => h.id === id)) return false;
  const day = (profile.days[dayOf(now)] ??= { words: 0, answers: 0, correct: 0, sessions: 0 });
  day.sessions++;
  const passed = correct >= Math.ceil(total * 0.8) && !assisted;
  profile.history.unshift({
    id,
    mode,
    total,
    correct,
    at: now,
    ms,
    level,
    assisted,
    passed,
    duel: duel?.kind,
  });
  profile.history.length = Math.min(profile.history.length, 100);
  if (level && passed) {
    const old = profile.levels[level] || {};
    profile.levels[level] = {
      best: Math.max(old.best || 0, correct),
      fast: Math.min(old.fast ?? Infinity, ms),
    };
  }
  localTrade(profile.wallet, 'finish', id, now);
  countClubPlay(profile.wallet, now);
  // Old settlements are not actionable once the session is replaced.
  const archive = profile.wallet.receipts.filter((r) => r.startsWith('task:'));
  profile.wallet.receipts = [
    ...archive,
    ...profile.wallet.receipts.filter((r) => !r.startsWith('task:')).slice(-200),
  ];
  return true;
}
export function activity(p, at = Date.now()) {
  let streak = 0;
  for (let i = p.days[dayOf(at)]?.words ? 0 : 1; p.days[dayOf(at - i * dayMs)]?.words; i++)
    streak++;
  return { streak, today: p.days[dayOf(at)] || { words: 0, answers: 0, correct: 0, sessions: 0 } };
}
