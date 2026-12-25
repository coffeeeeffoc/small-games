import {
  gameGoods,
  newWallet,
  transact,
  clubPeriods,
  countClubPlay,
  claimClubTask,
  equippedGoods,
} from './wallet.js';
import { validPlan } from './school.js';

export const goods = gameGoods('letters-words2');
export const dress = (wallet, now = Date.now()) => equippedGoods(wallet, now, goods);
export const dayOf = (at) => clubPeriods(at).day;
export function blankProfile() {
  return {
    version: 2,
    goal: 10,
    plan: 'adaptive',
    amount: 10,
    sequence: 'smart',
    offset: 0,
    savedSets: [],
    reverse: false,
    formChoice: null,
    source: { type: 'starter', name: '海风来信' },
    selection: {},
    timetable: {},
    favorite: ['cards', 'pair', 'errors', 'duel'],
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
  if (
    !Array.isArray(next.fold) ||
    !Array.isArray(next.guides) ||
    !Array.isArray(next.savedSets) ||
    !next.selection ||
    !validPlan(next.timetable) ||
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
  adaptive: ['间隔复习', '按回忆难度调整间隔，忘记的词 10 分钟后再练。'],
  boxes: ['五盒记忆', '答对升一盒，答错回第一盒。间隔为 1、2、4、8、16 天。'],
  fixed: ['固定周期', '按 1、2、4、7、15、30 天循环复习。答错回到起点。'],
};
export const ratingText = ['忘了', '模糊', '记得', '很熟'];
export const dayMs = 86400000;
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
    r.streak = 0;
    r.box = 0;
    r.mistake = true;
    r.interval = 0;
    if (mistaken && mistaken !== entry.word) r.confusion = mistaken;
  } else {
    if (rating === 1) r.streak = 0;
    else r.streak++;
    r.box = Math.min(5, Math.max(1, r.box + (rating === 1 ? 0 : 1)));
    if (r.streak >= 2) r.mistake = false;
    if (profile.plan === 'boxes') r.interval = 2 ** (r.box - 1);
    else if (profile.plan === 'fixed')
      r.interval = [1, 2, 4, 7, 15, 30][Math.min(5, Math.max(0, r.streak - 1))];
    else
      r.interval =
        rating === 1
          ? 0.5
          : r.streak === 1
            ? rating === 3
              ? 3
              : 1
            : Math.min(
                180,
                Math.max(2, Math.round(r.interval * r.ease * (rating === 3 ? 1.45 : 1))),
              );
  }
  r.ease = Math.max(1.3, Math.min(3, r.ease + [-0.25, -0.12, 0, 0.12][rating]));
  r.due = now + (rating ? r.interval * dayMs : 600000);
  return r;
}
export function shelves(records, kind, now = Date.now()) {
  const filters = {
    due: (r) => r.attempts && r.due <= now,
    errors: (r) => r.mistake,
    stars: (r) => r.star,
    notes: (r) => r.note,
    mastered: (r) => r.streak >= 3,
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
