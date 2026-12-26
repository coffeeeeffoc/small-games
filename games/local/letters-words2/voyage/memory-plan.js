// Days use the same UTC+8 boundary as the rest of the game, including in a
// different device time zone. No timers, networking, or writes during projection.
export const dayMs = 86400000;
const offset = 8 * 3600000;
export const studyDay = (time) => Math.floor((time + offset) / dayMs);
export const dayStart = (day) => day * dayMs - offset;
export const dayKey = (day) => new Date(day * dayMs).toISOString().slice(0, 10);
export const dateLabel = (day) => {
  const d = new Date(day * dayMs);
  return d.getUTCMonth() + 1 + ' 月 ' + d.getUTCDate() + ' 日';
};
export const defaults = { learnHits: 3, reviewHits: 2, reviewLimit: 40 };
export function validTargets(p) {
  return (
    [2, 3, 4, 5].includes(p.learnHits) &&
    [2, 3, 4, 5].includes(p.reviewHits) &&
    [0, 20, 40, 80].includes(p.reviewLimit)
  );
}
export function memoryOf(r) {
  if (r?.memory) return r.memory;
  // Old saves keep their original due date and all statistics. A previously
  // successful review is not evidence for extra stages on the new curve.
  return { stage: r?.attempts && r.interval > 0 ? 1 : 0, hits: 0, history: [] };
}
export function checkMemory(m) {
  if (
    !m ||
    !Number.isInteger(m.stage) ||
    m.stage < 0 ||
    m.stage > 10000000 ||
    !Number.isInteger(m.hits) ||
    m.hits < 0 ||
    m.hits > 4 ||
    !Array.isArray(m.history) ||
    m.history.length > 24
  )
    return false;
  return m.history.every(
    (v, i) =>
      Array.isArray(v) &&
      v.length === 5 &&
      v.every((n) => Number.isSafeInteger(n) && n >= 0 && n <= 10000000) &&
      v[0] <= 100000 &&
      (!i || v[0] > m.history[i - 1][0]) &&
      v[2] > 0 &&
      v[3] <= 5 &&
      v[4] <= 1,
  );
}
export function targetHits(p, stage, hits = 0) {
  const goal = stage ? (p.reviewHits ?? defaults.reviewHits) : (p.learnHits ?? defaults.learnHits);
  // A smaller goal must not promote a word or show 4/2 before the next recall.
  return Math.max(goal, hits + 1);
}
// Stage numbers count completed sessions. These gaps give days 1, 2, 4,
// 7, 15, 30, 60, 120 relative to initial mastery when no day is missed.
export function gap(p, stage, previous = 0, ease = 2.3) {
  const i = Math.max(0, stage - 1);
  if (p.plan === 'boxes') return 2 ** Math.min(4, i);
  if (p.plan === 'fixed') return [1, 2, 4, 7, 15, 30][Math.min(5, i)];
  if (p.plan === 'adaptive')
    return i === 0 ? 1 : Math.min(180, Math.max(2, Math.round(previous * ease)));
  return [1, 1, 2, 3, 8, 15, 30, 60, 90][Math.min(8, i)];
}

// One row per visit day: date, starting stage, attempts, current independent
// successes, stage finished. Repeated practice before the due day cannot
// promote a word. Forgetting can bring it back immediately.
export function advanceMemory(p, r, rating, now) {
  const day = studyDay(now);
  const m = (r.memory ??= {
    stage: r.attempts > 1 && r.interval > 0 ? 1 : 0,
    hits: 0,
    history: [],
  });
  const latest = m.history.at(-1);
  const today = latest?.[0] === day ? latest : null;
  const independent = rating >= 2;
  if (independent && r.due > now && !m.hits && m.stage && !r.mistake) {
    if (today) today[2]++;
    return;
  }
  // Clock rollback must not overwrite a later day's history.
  if (latest && latest[0] > day) return;
  if (!independent) {
    if (today?.[4]) m.stage = today[1];
    if (!rating && m.stage > 1) m.stage = 1;
    m.hits = 0;
    r.interval = 0;
    r.mistake = true;
  }
  const row = today || [day, m.stage, 0, 0, 0];
  if (!today) {
    m.history.push(row);
    if (m.history.length > 24) m.history.shift();
  }
  row[2]++;
  const need = targetHits(p, m.stage, m.hits);
  if (independent) m.hits = Math.min(m.hits + 1, need);
  row[3] = m.hits;
  row[4] = m.hits === need ? 1 : 0;
  if (m.hits >= 2) r.mistake = false;
  if (row[4]) {
    m.stage++;
    m.hits = 0;
    r.interval = gap(p, m.stage, r.interval, r.ease);
    r.box = Math.min(5, m.stage);
    r.due = dayStart(day + r.interval);
    r.mistake = false;
  } else {
    // A miss in a round is interleaved with the other cards in that round.
    // Keep the previous successful gap through intermediate recalls. The
    // adaptive schedule needs it when this review reaches its target.
    if (!m.stage) r.interval = 0;
    r.box = Math.min(5, m.stage);
    r.due = !independent && p.plan !== 'curve' ? now + 600000 : now;
  }
}
export const dueTime = (at) => new Date(at + offset).toISOString().slice(11, 16);
export function wordStatus(p, r, now) {
  const { stage, hits, history } = memoryOf(r);
  const row = history.at(-1);
  const done = row?.[0] === studyDay(now) && !!row[4];
  const need = targetHits(p, stage, hits);
  if (done) return '本轮完成 · ' + dateLabel(studyDay(r.due)) + ' 复习';
  if (r?.due > now && !hits)
    return studyDay(r.due) === studyDay(now)
      ? '今天 ' + dueTime(r.due) + ' 再练'
      : dateLabel(studyDay(r.due)) + ' 复习';
  if (r?.mistake && !hits) return (stage ? '复习' : '新学') + ' · 还需独立答对 ' + need + ' 次';
  return (stage ? '复习' : '新学') + ' · 已独立答对 ' + hits + '/' + need + ' 次';
}
const rowItem = (r, row) => ({
  entry: r.entry,
  stage: row[1],
  hits: row[3],
  attempts: row[2],
  done: !!row[4],
  date: row[0],
});
function bucket(day) {
  return { day, done: [], tasks: [], later: [], started: [], learn: 0, review: 0, waiting: 0 };
}
export function forecast(p, records, deck, now, first = studyDay(now), last = first) {
  const today = studyDay(now),
    days = new Map();
  const get = (d) => {
    let b = days.get(d);
    if (!b) {
      b = bucket(d);
      days.set(d, b);
    }
    return b;
  };
  const pending = [],
    future = new Map(),
    learning = [];
  const queue = (key, item) => {
    if (key > last) return;
    let list = future.get(key);
    if (!list) future.set(key, (list = []));
    list.push(item);
  };
  const course = p.purpose === 'course' ? new Map(deck.map((e) => [e.word, e])) : null;
  for (const r of Object.values(records)) {
    if (!r.attempts || (course && !course.has(r.entry.word))) continue;
    const { history, stage, hits } = memoryOf(r);
    for (let i = history.length - 1; i >= 0; i--) {
      const row = history[i],
        d = row[0];
      if (d < Math.min(first, today)) break;
      if (d > last) continue;
      if (row[4]) get(d).done.push(rowItem(r, row));
      else if (d < today) get(d).started.push(rowItem(r, row));
    }
    if (today > last) continue;
    const due = studyDay(r.due);
    if (due > last) continue;
    const item = {
      entry: course?.get(r.entry.word) || r.entry,
      stage,
      hits,
      due,
      interval: r.interval,
      ease: r.ease,
      at: r.due,
    };
    if (!stage) learning.push(item);
    else if (due <= today) pending.push(item);
    else queue(due, item);
  }
  if (today > last) return days;
  pending.sort((a, b) => a.at - b.at);
  learning.sort((a, b) => a.at - b.at);
  let cursor = 0,
    head = 0,
    learnHead = 0;
  const fresh = deck.filter((e) => !records[e.word]?.attempts);
  const cap = p.reviewLimit || Infinity;
  for (let d = today; d <= last; d++) {
    const b = get(d);
    const next = future.get(d);
    if (next) {
      for (const item of next) pending.push(item);
      future.delete(d);
    }
    const doneReview = b.done.reduce((n, x) => n + (x.stage > 0), 0);
    const doneNew = b.done.length - doneReview;
    const take = (item) => {
      if (d === today && item.at > now) {
        b.waiting++;
        b.later.push(item);
      } else {
        b.tasks.push(item);
        if (item.stage) b.review++;
        else b.learn++;
      }
      const stage = item.stage + 1;
      const interval = gap(p, stage, item.interval, item.ease);
      queue(d + interval, {
        entry: item.entry,
        due: d + interval,
        stage,
        hits: 0,
        interval,
        ease: item.ease,
      });
    };
    let capacity = Math.max(0, cap - doneReview);
    while (head < pending.length && capacity-- > 0) take(pending[head++]);
    b.backlog = pending.length - head;
    let room = Math.max(0, p.goal - doneNew);
    // Finish incomplete words first. New words wait while overdue reviews
    // exceed the daily cap. Changing books only affects unseen vocabulary.
    while (learnHead < learning.length && room > 0 && learning[learnHead].due <= d) {
      take(learning[learnHead++]);
      room--;
    }
    if (!b.backlog)
      while (room-- > 0 && cursor < fresh.length)
        take({ entry: fresh[cursor++], stage: 0, hits: 0, due: d });
    if (b.waiting) b.later.sort((a, b) => a.at - b.at);
    if (d < first) days.delete(d);
    if (head > 4096) {
      pending.splice(0, head);
      head = 0;
    }
  }
  return days;
}
export function windowFor(app, first, last = first) {
  const now = app.clock(),
    today = studyDay(now);
  const cache = app.calendarCache;
  if (
    !cache ||
    cache.day !== today ||
    cache.first > first ||
    cache.last < last ||
    cache.expires <= now
  ) {
    const a = Math.min(first, today),
      b = Math.max(last, today);
    const days = forecast(app.p, app.records, app.deck, now, a, b);
    app.calendarCache = {
      day: today,
      first: a,
      last: b,
      days,
      expires: days.get(today)?.later[0]?.at ?? Infinity,
    };
  }
  return app.calendarCache.days;
}
export function todayPlan(app) {
  const day = studyDay(app.clock());
  return windowFor(app, day).get(day);
}
export function forWord(app, entry, count = 7) {
  const today = studyDay(app.clock());
  const r = app.records[entry.word];
  const past = memoryOf(r).history.map((row) => rowItem(r, row));
  if ((!r?.attempts || app.p.purpose === 'course') && !app.deck.some((e) => e.word === entry.word))
    return { past, dates: [] };
  // Keep the single-word view consistent with all twelve navigable months.
  // Avoid allocating a year of tasks on home or rescanning it on every frame.
  const last = today + 396;
  const days = windowFor(app, today, last);
  const cache = app.calendarCache;
  if (cache.timeline?.word === entry.word && cache.timeline.count === count)
    return cache.timeline.value;
  const dates = [];
  for (let d = today; d <= last && dates.length < count; d++) {
    const b = days.get(d);
    const same = (t) => t.entry.word === entry.word;
    const task = b?.tasks.find(same) || b?.later.find(same);
    if (task) dates.push({ ...task, date: d });
  }
  // A quota can defer a word beyond the forecast. Do not invent an exact date.
  const value = { past, dates, deferred: !dates.length };
  cache.timeline = { word: entry.word, count, value };
  return value;
}

export function pendingLabel(plan, now) {
  const info = [];
  if (plan.waiting)
    info.push(
      plan.waiting +
        ' 词等待复习，约 ' +
        Math.max(1, Math.ceil((plan.later[0].at - now) / 60000)) +
        ' 分钟后可练',
    );
  if (plan.backlog) info.push(plan.backlog + ' 词顺延');
  return info.join(' · ');
}
