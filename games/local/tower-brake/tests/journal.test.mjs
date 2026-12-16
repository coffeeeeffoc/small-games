import test from 'node:test';
import assert from 'node:assert/strict';
import { FRIENDS } from '../assets/scripts/Companions.ts';
import {
  JOURNAL_KEY,
  ITEMS,
  MAIL,
  PRIZES,
  readJournal,
  level,
  benefits,
  milestones,
  today,
  weekOf,
  advance,
  transact,
  journey,
  settle,
  SPIN_COST,
  VIDEO_COINS,
  taskBook,
  TASKS,
  claimable,
} from '../assets/scripts/Journal.ts';
import { Keepsakes, nativeStore } from '../assets/scripts/Keepsakes.ts';

const day = today(Date.parse('2026-12-20T15:59:59Z'));
const next = today(Date.parse('2026-12-20T16:00:00Z'));
const win = { status: 'won', passes: 23, bells: 16, elapsed: 14.8, continued: false };
test('CST midnight and Monday reset only their own buckets, stale clocks cannot reopen rewards', () => {
  assert.equal(next, day + 1);
  assert.equal(weekOf(next), weekOf(day) + 1);
  const j = readJournal(null, day - 1);
  transact(j, { type: 'checkin' });
  assert.equal(j.coins, 160);
  assert.throws(() => transact(j, { type: 'checkin' }));
  settle(j, journey('first'), win);
  transact(j, { type: 'task', id: 'day1' });
  advance(j, day);
  assert.equal(j.dayStats.stats.floors, 0);
  assert.deepEqual(j.dayStats.claimed, []);
  assert.equal(j.weekStats.stats.floors, 23);
  assert.equal(transact(j, { type: 'checkin' }), '190 金币');
  advance(j, day - 1);
  assert.throws(() => transact(j, { type: 'checkin' }));
  advance(j, next);
  assert.equal(j.weekStats.stats.floors, 0);
  assert.equal(j.allStats.stats.floors, 23);
  advance(j, next + 3);
  assert.equal(j.streak, 0);
  assert.equal(claimable(j), true);
});
test('all tasks use earned progress, including each claimed marker after a save and reload', () => {
  let j = readJournal(null);
  for (const [period, tasks] of Object.entries(TASKS)) {
    for (const t of tasks) {
      const claim = { type: 'task', id: t.id };
      assert.throws(() => transact(j, claim));
      taskBook(j, period).stats[t.stat] = t.target;
      const before = j.coins;
      transact(j, claim);
      assert.equal(j.coins, before + t.prize.coins);
      j = readJournal(JSON.stringify(j));
      assert.throws(() => transact(j, claim));
    }
  }
});
test('6 equal prize slots, exactly 1 free and at most 1 confirmed paid draw, receipt history survives', () => {
  for (const [i, prize] of PRIZES.entries()) {
    const j = readJournal(null);
    const free = { type: 'spin', day: j.day, paid: false },
      paid = { ...free, paid: true };
    assert.throws(() => transact(j, paid));
    transact(j, free, () => i / 6 + 0.01);
    if (prize.item) assert.equal(j.items[prize.item], prize.count || 1);
    assert.equal(j.coins, prize.coins || 0);
    assert.throws(() => transact(j, free));
    if (j.coins < SPIN_COST) assert.throws(() => transact(j, paid));
    j.coins += SPIN_COST;
    const before = j.coins;
    transact(j, paid, () => 0.01);
    assert.equal(j.coins, before - SPIN_COST + PRIZES[0].coins);
    assert.throws(() => transact(j, paid));
    assert.equal(readJournal(JSON.stringify(j)).draws.length, 2);
    advance(j, j.day + 1);
    assert.equal(j.spins, 0);
    assert.throws(() => transact(j, free));
  }
});
test('mail and video credits are independently idempotent, video resets the next day', () => {
  const j = readJournal(null);
  for (const m of MAIL) {
    const op = { type: 'mail', id: m.id };
    transact(j, op);
    assert.throws(() => transact(j, op));
    assert.throws(() => transact(readJournal(JSON.stringify(j)), op));
  }
  assert.equal(j.coins, 860);
  const op = { type: 'video', day: j.day };
  transact(j, op);
  assert.throws(() => transact(j, op));
  advance(j, j.day + 1);
  assert.throws(() => transact(j, op));
  transact(j, { ...op, day: j.day });
  assert.equal(j.coins, 860 + VIDEO_COINS * 2);
});
test('expensive ownership, separate equip and item consumption are durable and checked at mutation', () => {
  let j = readJournal(null);
  assert.equal(j.actor, FRIENDS[0].id);
  for (const f of FRIENDS.slice(1)) {
    const wear = { type: 'wear', id: f.id },
      buy = { ...wear, type: 'buy' };
    assert.throws(() => transact(j, wear));
    assert.throws(() => transact(j, buy));
    j.coins = f.price;
    transact(j, buy);
    assert.equal(j.coins, 0);
    assert.notEqual(j.actor, f.id);
    assert.throws(() => transact(j, buy));
    transact(j, wear);
    j = readJournal(JSON.stringify(j));
    assert.equal(j.actor, f.id);
  }
  for (const it of ITEMS) {
    const use = { type: 'use', id: it.id };
    assert.throws(() => transact(j, use));
    j.coins = it.price;
    transact(j, { type: 'buy', id: it.id });
    assert.equal(j.coins, 0);
    assert.equal(j.items[it.id], 1);
    transact(j, use);
    assert.equal(j.items[it.id], 0);
  }
});
test('one claim per leg of a run, no repeated payment on continue and no idle farming', () => {
  const j = readJournal(null),
    trip = journey('run1', 'magnet');
  const partial = settle(j, trip, { ...win, passes: 6, bells: 2, elapsed: 1555, status: 'lost' });
  assert.equal(partial.coins, 6 * 8 + 2 * 3);
  assert.ok(j.allStats.stats.seconds < 60);
  assert.throws(() => settle(j, trip, win));
  const continued = { ...win, elapsed: 1568, continued: true };
  const reward = settle(j, partial.trip, continued);
  assert.equal(j.allStats.stats.floors, 23);
  assert.equal(j.allStats.stats.bells, 16);
  assert.equal(j.allStats.stats.rounds, 1);
  assert.equal(j.allStats.stats.wins, 1);
  assert.equal(reward.coins, (23 - 6) * 8 + (16 - 2) * 3 + 74);
  assert.throws(() => settle(readJournal(JSON.stringify(j)), partial.trip, continued));
  assert.ok(benefits(j).lv >= 2);
  assert.ok(j.ledger.some((r) => r.label === '等级礼物'));
});
test('growth caps, character experience follows its own id; damaged and future stores are never replaced silently', () => {
  const j = readJournal(null, today(), 'ice');
  assert.equal(j.dye, 'ice');
  for (let i = 0; i < 200; i++) settle(j, journey('win' + i), win);
  const { lv, bonus, bond, time, feather } = benefits(j);
  assert.ok(lv > 1 && lv <= 50 && bond >= 5 && time > 0.35 && feather > 5);
  assert.ok(bonus > 0 && bonus <= 30);
  assert.equal(benefits(j, 'nuonuo').bond, 1);
  assert.equal(level(999999).value, 50);
  assert.throws(() => readJournal('not-json'));
  assert.throws(() => readJournal('{"version":12}'));
  const cleaned = readJournal(
    JSON.stringify({
      ...j,
      coins: -20,
      actor: 'nuonuo',
      friends: ['ghost'],
      items: { shield: -1 },
    }),
  );
  assert.equal(cleaned.coins, 0);
  assert.equal(cleaned.actor, 'lili');
  assert.equal(cleaned.items.shield, 0);
});
test('acknowledgement precedes balance changes, concurrent clicks and stale snapshots cannot spend twice', async () => {
  let stored = null,
    done;
  const store = {
    readJournal: async () => stored,
    writeJournal: (v, expected) =>
      new Promise((r) => {
        done = () => {
          const ok = stored === expected;
          if (ok) stored = v;
          r(ok);
        };
      }),
  };
  const a = new Keepsakes(),
    b = new Keepsakes();
  await a.open(store, 'mint');
  await b.open(store, 'mint');
  const offer = { type: 'mail', id: 'cloud-v4' };
  const pending = a.do(offer);
  await assert.rejects(a.do(offer));
  assert.equal(a.value.coins, 0);
  done();
  await pending;
  assert.equal(a.value.coins, 500);
  const other = b.do(offer);
  done();
  await assert.rejects(other);
  assert.equal(b.value.coins, 500);
  await assert.rejects(b.do(offer));
  store.writeJournal = async () => {
    throw Error('quota');
  };
  await assert.rejects(a.do({ type: 'buy', id: 'time' }));
  assert.equal(a.value.coins, 500);
  assert.equal(a.value.items.time, 0);
});
test('native storage namespaces, temporary mode, preview and read failures', async () => {
  const map = new Map([['tower-brake-v1', 'legacy']]);
  const port = nativeStore({ getItem: (k) => map.get(k), setItem: (k, v) => map.set(k, v) });
  const a = new Keepsakes();
  await a.open(port, 'mint', true);
  await a.do({ type: 'checkin' });
  assert.equal(map.size, 1);
  const b = new Keepsakes();
  await b.open(port, 'mint');
  await b.do({ type: 'checkin' });
  assert.equal(map.get('tower-brake-v1'), 'legacy');
  assert.equal(JSON.parse(map.get(JOURNAL_KEY)).coins, 160);
  map.set(JOURNAL_KEY, 'broken');
  const c = new Keepsakes();
  await c.open(port, 'mint');
  assert.ok(c.temporary);
  await c.do({ type: 'checkin' });
  assert.equal(map.get(JOURNAL_KEY), 'broken');
});

test('next milestone hints use the actual applied boost and stop at the cap', () => {
  const j = readJournal(null);
  assert.deepEqual(
    milestones(j).map((m) => [m.current, m.next]),
    [
      ['5 秒', 'Lv.3  6 秒'],
      ['+0.35 秒', 'Lv.4  +0.40 秒'],
      ['每层 +4', 'Lv.5  每层 +5'],
    ],
  );
  j.bond[j.actor] = 1e6;
  assert.deepEqual(
    milestones(j).map((m) => [m.current, m.next]),
    [
      ['10 秒', '已到上限'],
      ['+0.80 秒', '已到上限'],
      ['每层 +7', '已到上限'],
    ],
  );
});
