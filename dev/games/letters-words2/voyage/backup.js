// Local learning archive. Keep account, wallet and pending network operations out of portable data.
import { entriesOf } from './lexicon.js';
import { defaults, validTargets, checkMemory } from './memory-plan.js';
import { plans, purposes } from './progress.js';
import { validPlan } from './school.js';

export const archiveLimit = 32 * 1024 * 1024;
export function makeArchive(app) {
  const { goal, plan, sequence, amount, learnHits, reviewHits, reviewLimit } = app.p;
  return {
    format: 'ciyu-learning',
    version: 2,
    preferences: {
      purpose: app.p.purpose,
      goal,
      plan,
      sequence,
      amount,
      learnHits,
      reviewHits,
      reviewLimit,
      timetable: app.p.timetable,
    },
    records: Object.values(app.records),
    deck: app.deck,
    custom: app.custom,
  };
}
function check(value) {
  if (!value) throw new Error('文件格式或内容无效，原档未变动');
}
const count = (n, max = 10000000) => Number.isSafeInteger(n) && n >= 0 && n <= max;
export function readArchive(text, local) {
  check(typeof text === 'string' && text.length <= archiveLimit);
  const bundle = JSON.parse(text);
  check(bundle?.format === 'ciyu-learning' && bundle.version === 2);
  const { goal, plan, sequence, amount } = bundle.preferences || {};
  const purpose = bundle.preferences?.purpose;
  check(purpose === undefined || Object.hasOwn(purposes, purpose));
  const timetable = bundle.preferences?.timetable;
  const { learnHits, reviewHits, reviewLimit } = { ...defaults, ...bundle.preferences };
  check(validTargets({ learnHits, reviewHits, reviewLimit }));
  check(timetable === undefined || validPlan(timetable));
  check([5, 10, 20, 30, 50, 100].includes(goal) && Object.hasOwn(plans, plan));
  check(
    ['serial', 'random', 'smart'].includes(sequence) &&
      (amount === 'all' || (count(amount, 10000) && amount)),
  );
  check(Array.isArray(bundle.records) && bundle.records.length <= 100000);
  check(Array.isArray(bundle.deck) && bundle.deck.length > 0 && bundle.deck.length <= 40000);
  check(Array.isArray(bundle.custom) && bundle.custom.length <= 1000);
  const deck = entriesOf(bundle.deck),
    custom = entriesOf(bundle.custom);
  const records = Object.create(null);
  for (const data of bundle.records) {
    const [entry] = entriesOf([data?.entry]);
    const { word } = entry;
    check(!records[word]);
    const { attempts, lapses, streak, box, due, ease, interval, last } = data;
    check(count(attempts) && count(lapses, attempts) && count(streak, attempts) && count(box, 5));
    check(
      count(due, 8640000000000) && Number.isFinite(interval) && interval >= 0 && interval <= 180,
    );
    check(
      Number.isFinite(ease) &&
        ease >= 1.3 &&
        ease <= 3 &&
        (!attempts || count(last, 8640000000000)),
    );
    const incoming = {
      entry,
      attempts,
      lapses,
      streak,
      box,
      due,
      ease,
      interval,
      last: attempts ? last : 0,
      mistake: data.mistake === true,
      confusion: typeof data.confusion === 'string' ? data.confusion.slice(0, 100) : '',
    };
    if (data.memory !== undefined) {
      check(checkMemory(data.memory));
      const { stage, hits, history } = data.memory;
      incoming.memory = { stage, hits, history };
    }
    const old = local[word];
    // Protect a newer local review and locally written notes in conflicts.
    records[word] = {
      ...(old && (old.last || 0) >= incoming.last ? old : incoming),
      star: !!old?.star || data.star === true,
      note: old?.note || (typeof data.note === 'string' ? data.note.slice(0, 240) : ''),
    };
  }
  return {
    records,
    deck,
    custom,
    preferences: {
      goal,
      plan,
      amount,
      sequence,
      learnHits,
      reviewHits,
      reviewLimit,
      ...(purpose ? { purpose } : {}),
      ...(timetable ? { timetable } : {}),
    },
  };
}
