import assert from 'node:assert/strict';
import test from 'node:test';
import { createMossGame } from '../src/controller.ts';
import { LEVELS } from '../src/content.ts';
import { createSave, parseSave, type Save } from '../src/progress.ts';
import { blockedBy, createPuzzle, markPath, placeSeed, solve, undo } from '../src/rules.ts';
import { lesson, lessonPuzzle, trainingLevel } from '../src/lesson.ts';
import {
  badges,
  compare,
  dailyLevel,
  exchange,
  finishDaily,
  finishLocal,
  GOODS,
  goodsArt,
  newMeadow,
  periods,
  prizes,
  raceResult,
  readMeadow,
  spinCost,
  spinLimit,
  tasks,
} from '../src/meadow.ts';
import type { HitArea, View } from '../src/view.ts';

const now = Date.parse('2026-12-27T15:59:59Z');
const tomorrow = now + 1000;
const first = LEVELS[0];
const score = { hints: 0, mistakes: 0, timeMs: 5100 };
test('the four teaching steps describe a forced solution and annotate only blocked cells', () => {
  const answer = solve(trainingLevel, 2);
  assert.equal(answer.length, 1);
  for (const [step, { index }] of lesson.entries()) {
    const { placed, excluded } = lessonPuzzle(step);
    const available = trainingLevel.regions.flatMap((_, i) =>
      placed.includes(i) || excluded.includes(i) ? [] : [i],
    );
    assert.ok(available.includes(index));
    for (const cell of excluded)
      assert.ok(placed.some((other) => blockedBy(trainingLevel, cell, other)));
    const matches = available.filter((cell) =>
      step < 2
        ? trainingLevel.regions[cell] === trainingLevel.regions[index]
        : step === 2
          ? Math.floor(cell / 4) === 2
          : cell % 4 === 1,
    );
    assert.deepEqual(matches, [index]);
  }
  assert.deepEqual(lessonPuzzle(4).placed, answer[0]);
  assert.ok(lessonPuzzle(4).completed);
});
test('one drag adds all valid exclusions, ignores rabbits and is undone in a single action', () => {
  const a = placeSeed(first, createPuzzle(first), 14);
  const b = markPath(first, a, new Set([13]));
  const c = markPath(first, b, new Set([-1, 9, 11, 13, 14, 15, 16]));
  assert.deepEqual(c.excluded, [9, 11, 13, 15]);
  assert.deepEqual(undo(first, c).excluded, b.excluded);
  assert.deepEqual(markPath(first, c, new Set([13])).excluded, [9, 11, 15]);
});
test('legacy progression, first completion and best performance are separate from repeat rewards', () => {
  const m = newMeadow();
  const assisted = { ...score, hints: 1, timeMs: 5 };
  assert.ok(compare(score, assisted) < 0);
  assert.equal(finishLocal(m, first, assisted, assisted, now, true), 12);
  assert.equal(finishLocal(m, first, assisted, score, now, false), 0);
  assert.equal(
    finishLocal(m, first, assisted, { ...score, mistakes: 1, timeMs: 1 }, now, false),
    0,
  );
  const raw = { version: 1, sound: false, completed: { [first.id]: assisted }, meadow: m };
  const saved = parseSave(structuredClone(raw));
  assert.deepEqual(saved.completed[first.id], assisted);
  assert.deepEqual(saved.meadow.best[first.id], score);
  assert.equal(saved.meadow.wallet.balance, 12);
  assert.equal(badges(saved.meadow, saved.completed)[1].value, 1);
  assert.equal(parseSave({ ...raw, meadow: undefined }).meadow.wallet.balance, 0);
});
test('sign-in, day, weekly and growth tasks use Shanghai time and cannot be claimed twice', () => {
  const m = newMeadow(),
    w = m.wallet;
  assert.deepEqual(periods(now), { day: '2026-12-27', week: '2026-12-21' });
  assert.deepEqual(periods(tomorrow), { day: '2026-12-28', week: '2026-12-28' });
  for (let i = 0; i < 2; i++) exchange(w, 'sign', '', now);
  assert.equal(w.balance, 30);
  exchange(w, 'claim', 'day', now);
  assert.equal(w.balance, 30);
  for (let i = 0; i < 10; i++) finishLocal(m, first, score, score, now, false);
  for (const t of tasks(w, now)) {
    const before = w.balance;
    exchange(w, 'claim', t.id, now);
    exchange(w, 'claim', t.id, now);
    assert.equal(w.balance, before + t.coins);
  }
  assert.equal(w.balance, 30 + 15 + 60 + 20 + 40 + 80);
  const restored = readMeadow(JSON.parse(JSON.stringify(m)), {});
  assert.deepEqual(tasks(restored.wallet, now), tasks(w, now));
  assert.ok(
    tasks(w, tomorrow)
      .slice(0, 2)
      .every((t) => !t.claimed && t.progress === 0),
  );
  assert.ok(
    tasks(w, tomorrow)
      .slice(2)
      .every((t) => t.claimed),
  );
});
test('daily puzzle rotates, improves best time without double credit and expires at UTC+8 midnight', () => {
  const m = newMeadow(),
    today = periods(now).day;
  assert.equal(dailyLevel(today), dailyLevel(today));
  assert.notEqual(dailyLevel(today), dailyLevel(periods(tomorrow).day));
  assert.equal(finishDaily(m, today, 12000, now), 25);
  assert.equal(finishDaily(m, today, 7000, now), 0);
  assert.equal(m.dailyTime, 7000);
  assert.equal(finishDaily(m, today, 6000, tomorrow), 0);
  assert.equal(m.dailyTime, 7000);
  assert.equal(finishDaily(m, periods(tomorrow).day, 8000, tomorrow), 25);
  assert.equal(finishDaily(m, today, 1000, now), 0);
  assert.equal(m.wallet.balance, 50);
  assert.equal(m.dailyCount, 2);
  assert.equal(m.wallet.games, 2);
});
test('eight displayed wheel probabilities match actual draws, including the all-owned fallback', () => {
  const options = prizes(newMeadow().wallet, now);
  let total = 0;
  for (const [i, opt] of options.entries()) {
    const w = newMeadow().wallet;
    exchange(w, 'draw', '', now, () => (total + 0.25) / 100);
    assert.equal(w.lastPrize?.index, i);
    assert.equal(w.balance, opt.coins);
    if (!opt.coins) assert.ok(GOODS.some((g) => w.owned.includes(g.id)));
    total += opt.percent;
  }
  assert.equal(total, 100);
  const w = newMeadow().wallet;
  w.owned = GOODS.map((g) => g.id);
  exchange(w, 'draw', '', now, () => 0.999);
  assert.equal(w.balance, 60);
  assert.equal(w.owned.length, GOODS.length);
});
test('daily draw is free once, paid spins are capped, failed debits leave no receipt', () => {
  const w = newMeadow().wallet;
  exchange(w, 'drawPaid', '', now);
  assert.equal(w.recentDraws.length, 0);
  exchange(w, 'draw', '', now, () => 0);
  exchange(w, 'draw', '', now, () => 0);
  exchange(w, 'drawPaid', '', now, () => 0);
  assert.equal(w.balance, 5);
  assert.equal(w.recentDraws.length, 1);
  w.balance = 200;
  for (let i = 0; i < 8; i++) exchange(w, 'drawPaid', '', now, () => 0);
  assert.equal(w.balance, 200 - (spinCost - 5) * spinLimit);
  assert.equal(w.recentDraws.length, spinLimit + 1);
  exchange(w, 'draw', '', tomorrow, () => 0);
  assert.equal(w.paidSpins, 0);
  for (let i = 1; i < 10; i++) exchange(w, 'draw', '', tomorrow + i * 86400000, () => 0);
  assert.equal(w.recentDraws.length, 8);
});
test('only purchased items can be equipped in the corresponding slot, equipment survives reload', () => {
  const m = newMeadow(),
    w = m.wallet;
  exchange(w, 'equip', 'tea', now);
  exchange(w, 'purchase', 'tea', now);
  assert.equal(goodsArt(w, '兔子'), 0);
  assert.equal(w.owned.length, 0);
  w.balance = 200;
  exchange(w, 'purchase', 'tea', now);
  exchange(w, 'purchase', 'tea', now);
  assert.equal(w.balance, 140);
  assert.equal(goodsArt(w, '兔子'), 0);
  exchange(w, 'equip', 'tea', now);
  w.equipped['夜色'] = 'tea';
  w.equipped['草场'] = 'ink';
  const restored = readMeadow(m, {}).wallet;
  assert.equal(goodsArt(restored, '兔子'), 1);
  assert.equal(goodsArt(restored, '夜色'), 0);
  assert.equal(goodsArt(restored, '草场'), 0);
  exchange(restored, 'unequip', 'tea', now);
  assert.equal(restored.balance, 140);
  assert.equal(goodsArt(restored, '兔子'), 0);
});

async function openGame(initial: Save, fail: 'read' | 'write' | '' = '') {
  let saved = structuredClone(initial),
    writes = 0,
    hits: HitArea[] = [],
    view: View;
  const ctx = new Proxy(
    { createLinearGradient: () => ({ addColorStop() {} }) },
    { get: (o, k) => Reflect.get(o, k) ?? (() => {}) },
  );
  const game = await createMossGame(
    {
      canvas: { width: 390, height: 844, getContext: () => ctx },
      onTap: () => () => {},
      onView: (v: View, h: HitArea[]) => {
        view = v;
        hits = h;
      },
      reduceMotion: () => true,
    } as never,
    {
      storage: {
        read: async () => {
          if (fail === 'read') throw Error('blocked');
          return { value: saved };
        },
        write: async (_key: string, value: Save) => {
          writes++;
          if (fail === 'write') throw Error('quota');
          saved = structuredClone(value);
          return {};
        },
      },
    } as never,
  );
  const act = (id: string) => {
    assert.ok(
      hits.some((hit) => hit.id === id),
      game.snapshot().page + ' missing ' + id,
    );
    game.act(id);
  };
  const complete = () => {
    const current = LEVELS.find((l) => l.id === game.snapshot().levelId)!;
    for (const i of solve(current, 1)[0]) act('cell:' + i);
  };
  return { game, act, complete, view: () => view, saved: () => saved, writes: () => writes };
}
function withUnfinished() {
  const save = createSave();
  save.active = {
    levelId: first.id,
    puzzle: placeSeed(first, createPuzzle(first), 14),
    elapsedMs: 1337,
  };
  return save;
}
test('daily challenge, repeat and same-device race never erase a paused campaign', async () => {
  const original = withUnfinished();
  const { game, act, complete, saved, view } = await openGame(original);
  try {
    act('home:daily');
    act('daily:play');
    game.act('play:hint');
    assert.equal(game.snapshot().puzzle.hints, 0);
    complete();
    assert.equal(view().gain, 25);
    act('result:next');
    complete();
    assert.equal(view().gain, 0);
    act('result:home');
    act('home:race');
    act('race:duo');
    act('pace:0');
    act('handoff:play');
    const id = game.snapshot().levelId;
    complete();
    assert.equal(game.snapshot().page, 'handoff');
    assert.deepEqual(game.snapshot().puzzle.placed, []);
    assert.equal(game.snapshot().elapsedMs, 0);
    act('handoff:play');
    assert.equal(game.snapshot().levelId, id);
    assert.equal(game.snapshot().race?.player, 2);
    complete();
    assert.equal(game.snapshot().page, 'result');
  } finally {
    await game.dispose();
  }
  assert.deepEqual(saved().active, original.active);
  assert.deepEqual(saved().completed, {});
  assert.equal(saved().meadow.wallet.balance, 25);
});
test('timeouts and late inputs close a race, lifecycle pauses never consume the clock', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now });
  const { game, act, saved } = await openGame(withUnfinished());
  try {
    act('home:race');
    act('race:bot');
    act('pace:2');
    game.pause();
    t.mock.timers.tick(80000);
    game.resume();
    assert.equal(game.snapshot().elapsedMs, 0);
    t.mock.timers.tick(60001);
    act('cell:0');
    assert.equal(game.snapshot().page, 'result');
    assert.deepEqual(game.snapshot().puzzle.placed, []);
    assert.equal(game.snapshot().elapsedMs, 60000);
    assert.equal(raceResult(game.snapshot().race!, 60000), '陪练先到家了');
    act('result:next');
    act('play:pause');
    t.mock.timers.tick(62000);
    act('pause:resume');
    assert.equal(game.snapshot().elapsedMs, 0);
  } finally {
    await game.dispose();
  }
  assert.equal(saved().meadow.races, 1);
  assert.equal(saved().meadow.wins, 0);
  assert.equal(
    raceResult({ kind: 'duo', pace: 1, player: 2, first: 180000 }, 180000),
    '双方超时 · 平局',
  );
});
test('unreadable storage is never overwritten, and failed exchange cannot spend the balance', async () => {
  for (const fail of ['read', 'write'] as const) {
    const original = withUnfinished();
    original.meadow.wallet.balance = 100;
    original.meadow.guides = ['shop', 'preview'];
    const { game, act, saved, writes, view } = await openGame(original, fail);
    try {
      act('home:shop');
      act('item:tea');
      act('preview:apply');
      act('buy:yes');
      await new Promise((resolve) => setImmediate(resolve));
      assert.ok(game.snapshot().readOnly);
      assert.deepEqual(view().meadow.wallet.owned, []);
      if (fail === 'write') assert.equal(view().meadow.wallet.balance, 100);
    } finally {
      await game.dispose();
    }
    assert.equal(writes(), fail === 'read' ? 0 : 1);
    assert.deepEqual(saved(), original);
  }
});
