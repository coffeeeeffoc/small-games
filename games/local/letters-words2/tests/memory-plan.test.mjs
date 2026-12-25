import test from 'node:test';
import assert from 'node:assert/strict';
import { blankProfile, restoreProfile, grade, shelves } from '../voyage/progress.js';
import {
  forecast,
  dayMs,
  dayStart,
  studyDay,
  forWord,
  windowFor,
  todayPlan,
  dayKey,
  wordStatus,
  targetHits,
} from '../voyage/memory-plan.js';
import { starter } from '../voyage/lexicon.js';
import {
  answer,
  lesson,
  proceed,
  keyFor,
  packRun,
  reviveRun,
  target,
  spelling,
  finishIntro,
} from '../voyage/lesson.js';
import { readArchive, makeArchive } from '../voyage/backup.js';
import { Voyage } from '../voyage/controller.js';
const start = Date.parse('2026-12-23T16:00:00Z'),
  day = studyDay(start);
function fixture() {
  return {
    p: blankProfile(),
    clock: () => start + 2000,
    records: Object.create(null),
    deck: starter,
    custom: [],
  };
}
function practice(f, e, n, at = start, rating = 2) {
  f.calendarCache = null;
  for (let i = 0; i < n; i++) grade(f.p, f.records, e, rating, at + i);
  return f.records[e.word];
}
test('first contact is not mastery; missed days shift the entire curve and do not consume future stages', () => {
  const f = fixture(),
    word = starter[0];
  assert.equal(dayKey(day), '2026-12-24');
  assert.equal(studyDay(start - 1), day - 1);
  assert.equal(dayStart(day), start);
  assert.equal(f.p.plan, 'curve');
  assert.deepEqual(
    forWord(f, word).dates.map((t) => t.date - day),
    [0, 1, 2, 4, 7, 15, 30],
  );
  const r = practice(f, word, 2);
  assert.equal(r.memory.hits, 2);
  assert.equal(shelves(f.records, 'mastered').length, 0);
  assert.equal(todayPlan(f).tasks[0].hits, 2);
  assert.equal(todayPlan(f).learn, 10);
  practice(f, word, 1, start + 500);
  assert.equal(shelves(f.records, 'mastered').length, 1);
  assert.equal(todayPlan(f).done.length, 1);
  assert.equal(todayPlan(f).learn, 9);
  assert.equal(r.due, start + dayMs);
  practice(f, word, 4, start + 800);
  assert.equal(r.memory.stage, 1);
  assert.equal(r.due, start + dayMs);
  f.clock = () => start + 4 * dayMs;
  const late = todayPlan(f);
  assert.equal(late.tasks[0].due, day + 1);
  assert.equal(late.review, 1);
  assert.deepEqual(
    forWord(f, word).dates.map((t) => t.date - day),
    [4, 5, 7, 10, 18, 33, 63],
  );
  practice(f, word, 1, f.clock());
  assert.equal(r.memory.stage, 1);
  assert.equal(r.memory.hits, 1);
  practice(f, word, 1, f.clock() + 500);
  assert.equal(r.memory.stage, 2);
  assert.equal(r.due, start + 5 * dayMs);
  assert.equal(forWord(f, word).past.at(-1).done, true);
  assert.equal(windowFor(f, day, day + 4).get(day).done[0].entry.word, word.word);
});
test('forgot, tentative and assisted answers reset independent successes without advancing the interval', () => {
  const f = fixture(),
    e = starter[0];
  const r = practice(f, e, 2);
  practice(f, e, 1, start + 50, 1);
  assert.equal(r.memory.hits, 0);
  assert(r.mistake);
  practice(f, e, 3, start + 500);
  assert.equal(r.memory.stage, 1);
  practice(f, e, 1, start + 1000, 0);
  assert.equal(r.memory.stage, 0);
  assert.equal(r.memory.hits, 0);
  assert.equal(todayPlan(f).done.length, 0);
  assert(r.mistake);
  f.clock = () => start + dayMs;
  assert.equal(todayPlan(f).tasks[0].entry.word, e.word);
  assert.equal(windowFor(f, day, day + 1).get(day).started.length, 1);
  practice(f, e, 3, f.clock());
  assert.equal(r.due, start + 2 * dayMs);
  assert.equal(r.mistake, false);
});
test('a daily round interleaves directions, requeues errors, supports saved questions and refuses untrusted duplicate orders', () => {
  const f = fixture(),
    d = starter.slice(0, 3);
  let s = lesson(d, 'mix', f.p, f.records, { daily: true, now: start });
  assert.deepEqual(s.order, [0, 1, 2, 0, 1, 2, 0, 1, 2]);
  assert.equal(answer(s, f.p, f.records, d, 0, start), false);
  assert.deepEqual(s.daily.intro, [0, 1, 2]);
  assert(finishIntro(s));
  s = reviveRun(structuredClone(packRun(s)), d);
  assert.deepEqual(s.daily.intro, [1, 2]);
  assert.throws(() => reviveRun({ ...s, daily: { ...s.daily, intro: [1, 1] } }, d));
  assert(finishIntro(s, true));
  assert.equal(Object.keys(f.records).length, 0);
  const kinds = [];
  while (!s.settled) {
    const e = target(s, d);
    kinds.push(s.type);
    const value = !s.done
      ? 'skip'
      : spelling.includes(s.type)
        ? keyFor(s, e)
        : s.choices.findIndex((t) => t.word === e.word);
    assert.equal(answer(s, f.p, f.records, d, value, start + 10 + s.done), true);
    assert(!answer(s, f.p, f.records, d, value, start + 10 + s.done));
    s = reviveRun(structuredClone(packRun(s)), d);
    if (!s.settled) proceed(s, d);
    assert(s.done <= 10);
  }
  assert.equal(s.total, 10);
  assert.equal(s.correct, 9);
  assert.deepEqual(new Set(kinds), new Set(['en', 'zh', 'spell']));
  assert.equal(f.p.history.length, 1);
  for (const e of d) assert.equal(f.records[e.word].memory.stage, 1);
  assert.throws(() => reviveRun({ ...s, daily: null }, d));
  assert.throws(() => reviveRun({ ...s, online: { answers: Array(s.total) } }, d));
  const g = fixture(),
    lone = d.slice(0, 1);
  const failed = lesson(lone, 'mix', g.p, g.records, { daily: true, now: start });
  assert(finishIntro(failed));
  while (!failed.settled) {
    assert(
      answer(
        failed,
        g.p,
        g.records,
        lone,
        spelling.includes(failed.type) ? '' : 'skip',
        start + failed.done,
      ),
    );
    assert(failed.done <= 6);
    if (!failed.settled) proceed(failed, lone);
  }
  assert.equal(failed.correct, 0);
  assert.equal(failed.total, 6);
  assert.equal(todayPlan(g).tasks[0].hits, 0);
  assert.equal(todayPlan(g).done.length, 0);
});
test('review cap, new word quota and forecast remain consistent after actual completions and book changes', () => {
  const f = fixture();
  Object.assign(f.p, { goal: 5, learnHits: 2, reviewLimit: 20 });
  const extra = { word: 'peach', meaning: '桃子' };
  for (const e of [...starter, extra]) practice(f, e, 2, start - 3 * dayMs);
  f.deck = [...starter, { word: 'snow', meaning: '雪' }];
  let now = todayPlan(f);
  assert.equal(now.review, 20);
  assert.equal(now.backlog, 1);
  assert.equal(now.learn, 0);
  const tomorrow = windowFor(f, day, day + 1).get(day + 1);
  assert.equal(tomorrow.tasks[0].entry.word, 'peach');
  const r = practice(f, starter[0], 2, start);
  assert.equal(r.due, start + dayMs);
  now = todayPlan(f);
  assert.equal(now.review, 19);
  assert.equal(now.backlog, 1);
  assert.equal(now.done.length, 1);
  assert(!now.tasks.some((t) => t.entry.word === 'peach'));
  const snapshot = JSON.stringify(f.records);
  f.p.reviewLimit = 0;
  const wide = forecast(f.p, f.records, f.deck, f.clock()).get(day);
  assert.equal(wide.review, 20);
  assert.equal(wide.learn, 1);
  assert.equal(wide.tasks.at(-1).entry.word, 'snow');
  assert.equal(JSON.stringify(f.records), snapshot);
});
test('local backup carries phase counts and dates, validates bounds and keeps older saves readable', () => {
  const f = fixture();
  f.p.learnHits = 4;
  f.p.reviewHits = 3;
  f.p.reviewLimit = 20;
  const r = practice(f, starter[0], 3);
  const data = structuredClone(makeArchive(f));
  const restore = () => readArchive(JSON.stringify(data), Object.create(null));
  assert.deepEqual(restore().records.wave.memory, r.memory);
  assert.equal(restore().preferences.learnHits, 4);
  data.records[0].memory.hits = 66;
  assert.throws(restore);
  delete data.records[0].memory;
  delete data.preferences.learnHits;
  assert.equal(restore().preferences.learnHits, 3);
  data.preferences.reviewLimit = -1;
  assert.throws(restore);
  const old = { ...f.p, plan: 'adaptive' };
  delete old.learnHits;
  assert.equal(restoreProfile(old).plan, 'curve');
  assert.equal(restoreProfile({ ...old, plan: 'boxes' }).plan, 'boxes');
  assert.throws(() => restoreProfile({ ...old, reviewHits: 0 }));
});
test('the default daily flow writes only local study records, with no ranking, guest or wallet service', async () => {
  const f = fixture(),
    saved = {};
  const store = {
    ...f,
    saved,
    commit: async (data, items) => {
      Object.assign(saved, structuredClone(data));
      for (const row of items) f.records[row.entry.word] = row;
      return true;
    },
  };
  const host = {
    store,
    clock: f.clock,
    online: () => undefined,
    ads: () => null,
    sound: { stop() {}, dispose() {}, fx: { play() {}, stop() {} } },
    invalidate() {},
    reduced: () => true,
  };
  const app = new Voyage(host);
  await app.startDay();
  assert.equal(app.page, 'practice');
  assert(app.run.daily);
  assert(app.introducing);
  app.nextIntro(true);
  assert.equal(app.introducing, false);
  app.submit(app.run.choices.findIndex((e) => e.word === app.current.word));
  await app.pending;
  assert.equal(f.records.wave.memory.hits, 1);
  app.dispose();
  const resume = new Voyage(host);
  assert.equal(resume.run.done, 1);
  assert.equal(resume.run.result.entry.word, 'wave');
  assert.equal(todayPlan(resume).tasks[0].hits, 1);
  resume.dispose();
});

test('a delayed retry stays on today’s calendar and becomes available at the right minute', () => {
  const f = fixture();
  f.p.plan = 'fixed';
  const word = starter[0];
  const r = practice(f, word, 1, start, 0);
  const before = todayPlan(f);
  assert.equal(before.waiting, 1);
  assert.equal(before.later[0].entry.word, 'wave');
  assert(!before.tasks.some((task) => task.entry.word === word.word));
  assert.equal(forWord(f, word).dates[0].date, day);
  f.clock = () => r.due;
  assert.equal(todayPlan(f).waiting, 0);
  assert.equal(todayPlan(f).tasks[0].entry.word, 'wave');
});
test('adaptive review preserves the last interval through the second, third and later recalls', () => {
  const f = fixture(),
    e = starter[0];
  Object.assign(f.p, { plan: 'adaptive', reviewHits: 3 });
  let r = practice(f, e, 3, start);
  assert.equal(r.interval, 1);
  for (const expected of [2, 5, 12, 28]) {
    const due = r.due;
    const prev = r.interval;
    practice(f, e, 2, due);
    assert.equal(r.interval, prev);
    assert.equal(r.memory.hits, 2);
    practice(f, e, 1, due + 500);
    assert.equal(r.interval, expected);
    assert.equal(r.due, due + dayMs * expected);
  }
});
test('the monthly grid and the single-word view agree for forecasts beyond 90 days under a backlog', () => {
  const f = fixture();
  Object.assign(f.p, { goal: 5, reviewLimit: 20 });
  const many = Array.from({ length: 2050 }, (_, i) => ({ word: 'word' + i, meaning: '测试' }));
  for (const e of many) practice(f, e, 3, start - 2 * dayMs);
  const late = many.at(-1);
  const date = forWord(f, late).dates[0].date;
  assert.equal(date, day + 102);
  assert(
    windowFor(f, day, date)
      .get(date)
      .tasks.some((t) => t.entry.word === late.word),
  );
  const last = forWord(f, starter[0]);
  assert.equal(last.dates.length, 0);
  assert(last.deferred);
  assert.equal(forWord(f, { word: 'outside', meaning: '外面' }).deferred, undefined);
});
test('an unfinished round follows the actual date after midnight; a completed review never advances twice', () => {
  const f = fixture(),
    e = starter[1];
  const r = practice(f, e, 2, start + dayMs - 2000);
  f.clock = () => start + 3 * dayMs + 100;
  assert.equal(todayPlan(f).tasks[0].hits, 2);
  practice(f, e, 1, f.clock());
  assert.equal(r.due, start + 4 * dayMs);
  practice(f, e, 3, f.clock() + 5);
  assert.equal(r.memory.stage, 1);
  const s = lesson([e], 'mix', f.p, f.records, { daily: true, now: r.due });
  assert.equal(s.daily.intro.length, 0);
  assert.equal(s.total, 2);
  assert.equal(s.type, 'zh');
});

test('changing a goal mid-round preserves successes and recomputes the next due date from the next recall', () => {
  const f = fixture(),
    e = starter[1];
  f.p.learnHits = 5;
  const r = practice(f, e, 4);
  f.p.learnHits = 2;
  assert.equal(targetHits(f.p, 0, 4), 5);
  assert.match(wordStatus(f.p, r, f.clock()), /4\/5/);
  assert.equal(r.memory.stage, 0);
  assert.equal(lesson([e], 'mix', f.p, f.records, { daily: true, now: f.clock() }).total, 1);
  practice(f, e, 1, start + dayMs);
  assert.equal(r.memory.stage, 1);
  assert.equal(r.due, start + 2 * dayMs);
  assert.equal(r.memory.history.at(-1)[3], 5);
});

test('changing books or the plan rebuilds only the daily queue, never the saved answers', async () => {
  const f = fixture(),
    saved = {};
  const store = {
    ...f,
    saved,
    commit: async (data, items) => {
      Object.assign(saved, structuredClone(data));
      for (const row of items) f.records[row.entry.word] = row;
      return true;
    },
  };
  const host = {
    store,
    clock: f.clock,
    online: () => undefined,
    ads: () => null,
    sound: { stop() {}, dispose() {}, fx: { play() {}, stop() {} } },
    invalidate() {},
    reduced: () => true,
  };
  const app = new Voyage(host);
  await app.startDay();
  app.nextIntro(true);
  app.submit(app.run.choices.findIndex((e) => e.word === app.current.word));
  await app.pending;
  app.tab('home');
  app.change('slow', true);
  assert(app.canResume);
  app.change('goal', 5);
  await app.pending;
  assert(!app.canResume);
  assert.equal(saved.run, null);
  assert.equal(f.records.wave.memory.hits, 1);
  await app.startDay();
  assert.equal(app.bag.length, 5);
  assert.equal(app.run.total, 14);
  app.tab('home');
  await app.useDeck([{ word: 'tomato', meaning: '番茄' }], { type: 'custom', name: '我的词单' });
  assert(!app.canResume);
  assert.deepEqual(
    todayPlan(app).tasks.map((t) => t.entry.word),
    ['wave', 'tomato'],
  );
  await app.startDay();
  assert.equal(app.run.total, 5);
  app.tab('home');
  app.classic(starter[0], [], null);
  await app.pending;
  assert(!app.canResume);
  assert.equal(f.records.wave.memory.hits, 2);
  await app.startDay();
  assert.equal(app.run.total, 4);
  app.dispose();
});

test('word details return to the same calendar entry without growing the navigation stack', () => {
  const f = fixture();
  const app = new Voyage({
    store: { ...f, saved: {}, commit: async () => true },
    clock: f.clock,
    online: () => undefined,
    ads: () => null,
    sound: { stop() {}, dispose() {}, fx: { play() {}, stop() {} } },
    invalidate() {},
    reduced: () => true,
  });
  app.calendar();
  app.scheduleWord(starter[0]);
  const depth = app.stack.length;
  for (let i = 0; i < 3; i++) {
    app.detail(starter[0]);
    app.scheduleWord(starter[0]);
    assert.equal(app.page, 'timeline');
    assert.equal(app.stack.length, depth);
  }
  app.back();
  assert.equal(app.page, 'calendar');
  app.dispose();
});
