import test from 'node:test';
import assert from 'node:assert/strict';
import {
  HEROES,
  GEAR,
  NODES,
  RUNES,
  PRIZES,
  GOODS,
  TASKS,
  attributes,
  availablePoints,
  dayKey,
  freshWallet,
  grantBonus,
  levelOf,
  owns,
  restoreWallet,
  rewardRun,
  runeKey,
  transact,
  wearing,
  weekKey,
  xpFor,
} from '../src/progression.mjs';
import { advance, advanceTicks, cue, newRun, pilot } from '../src/flight.mjs';
import { ROUTES } from '../src/content.mjs';
import { finish, readProgress } from '../src/archive.mjs';
const sunday = Date.parse('2026-12-20T23:59:59+08:00'),
  monday = sunday + 1000;
function gear(...ids) {
  const w = freshWallet();
  w.balance = 5000;
  for (const id of ids) {
    transact(w, 'purchase', id, sunday);
    transact(w, 'equip', id, sunday);
  }
  return w;
}
test('midnight and Monday use UTC+8, replay/clock rollback cannot double claim', () => {
  const w = freshWallet(),
    tx = (action, id, at = sunday) => transact(w, action, id, at);
  assert.equal(dayKey(sunday), '2026-12-20');
  assert.equal(weekKey(sunday), '2026-12-14');
  assert.equal(weekKey(monday), '2026-12-21');
  tx('sign');
  tx('sign');
  assert.equal(w.balance, 90);
  for (const task of TASKS) {
    tx('task', task.id);
    assert.ok(!w[task.period].claims.includes(task.id));
    w[task.period][task.stat] = task.target;
    const before = w.balance;
    tx('task', task.id);
    tx('task', task.id);
    assert.equal(w.balance, before + task.coins);
  }
  const before = w.balance;
  tx('sign', null, monday);
  tx('sign');
  assert.equal(w.balance, before + 30);
  assert.deepEqual(w.weekly.claims, []);
  assert.deepEqual(w.daily.claims, []);
  assert.equal(w.career.claims.length, 4);
  for (let i = 0; i < 4; ++i) grantBonus(w, monday);
  assert.equal(w.balance, before + 90);
  assert.equal(w.bonusCount, 3);
});
test('wheel covers 100%, one free, three paid, history kept and odds unambiguous', () => {
  const w = freshWallet();
  w.balance = 500;
  let n = 0;
  for (const [index, p] of PRIZES.entries()) {
    const ticket = (n + p.percent / 2) / 100;
    n += p.percent;
    const spin = (kind) => transact(w, kind, null, sunday + index * 86400000, () => ticket);
    const before = w.balance;
    spin('drawPaid');
    spin('draw');
    spin('draw');
    for (let i = 0; i < 5; i++) spin('drawPaid');
    assert.equal(w.recentDraws[0].index, index);
    assert.equal(w.balance, before - 90 + (typeof p.reward === 'number' ? 4 * p.reward : 0));
    assert.equal(w.paidSpins, 3);
  }
  assert.equal(n, 100);
  assert.equal(w.recentDraws.length, 12);
});
test('inventory verifies ownership, slot, level unlock, costs, expiry and save migration', () => {
  const w = freshWallet();
  for (const item of GOODS) transact(w, 'equip', item.id, sunday);
  assert.deepEqual(w.equipped, {});
  transact(w, 'purchase', 'angel', sunday);
  assert.equal(w.balance, 60);
  transact(w, 'purchase', 'tea-stickers', sunday);
  transact(w, 'purchase', 'tea-stickers', sunday);
  transact(w, 'equip', 'tea-stickers', sunday);
  assert.equal(w.balance, 40);
  assert.equal(wearing(w, monday).表情, 'tea-stickers');
  assert.ok(!wearing(w, sunday + 7 * 86400000).表情);
  w.xp = xpFor(12);
  assert.equal(levelOf(w), 12);
  for (const hero of HEROES) assert.ok(owns(w, hero.id, monday));
  assert.deepEqual(restoreWallet(w), w);
  assert.deepEqual(
    restoreWallet({ ...w, talents: { t02: 3 }, sockets: ['foo'], equipped: { 头盔: 'helmet' } })
      .equipped,
    {},
  );
  assert.deepEqual(readProgress({ version: 1, completed: ['snowline'] }).wallet, freshWallet());
});
test('three rune types can be equipped, forge swaps in, talent prerequisites and free respec survive reload', () => {
  const w = freshWallet(),
    tx = (a, id) => transact(w, a, id, sunday);
  tx('socket', 'heart-0');
  tx('forge', 'heart-0');
  assert.deepEqual(w.sockets, ['heart-1']);
  assert.equal(attributes(w).health, 112);
  for (const r of RUNES.slice(1)) {
    const k = runeKey(r, 1);
    w.fragments[k] = 1;
    tx('socket', k);
  }
  assert.equal(w.sockets.length, 3);
  tx('learn', 't03');
  assert.equal(availablePoints(w), 2);
  for (const t of ['t00', 't10', 't20']) tx('learn', t);
  assert.equal(attributes(w).jumpCost, 16);
  assert.equal(attributes(w).health, 120);
  assert.equal(availablePoints(w), 0);
  w.xp = xpFor(40);
  for (const t of NODES) for (let i = 0; i < 2; i++) tx('learn', t.id);
  assert.equal(availablePoints(w), 0);
  assert.deepEqual(attributes(restoreWallet(w)), attributes(w));
  tx('reset');
  assert.equal(availablePoints(w), 24);
});
test('guardian restores only once, damage is mitigated by its source and heals after a delay', () => {
  const w = gear(...GEAR.map((x) => x.id)),
    stats = attributes(w);
  const run = newRun('dream', 1, { stats });
  advanceTicks(run, {}, 450);
  assert.equal(run.angel, false);
  assert.equal(run.revived, true);
  assert.equal(run.health, 50);
  advanceTicks(run, {}, 600);
  assert.equal(run.status, 'failed');
  assert.equal(rewardRun(w, run, sunday), null);
  for (const [type, amount] of [
    ['meteor', 24],
    ['shard', 25],
  ]) {
    const r = newRun('dream', 1, { stats });
    r.items = [{ type, d: 0.05, x: 0, r: 1 }];
    advanceTicks(r, {}, 1);
    assert.equal(r.health, 100 - amount);
    advanceTicks(r, {}, 470);
    assert.equal(r.health, 100 - amount);
    advanceTicks(r, {}, 100);
    assert.ok(r.health > 100 - amount);
  }
});
test('each hero actually casts, cannot bypass cooldown, sprint consumes and idle restores energy', () => {
  for (const h of HEROES) {
    const stats = attributes(gear(h.id)),
      r = newRun('dream', 1, { stats });
    r.health = 20;
    advanceTicks(r, { skill: true }, 1);
    advanceTicks(r, { skill: true }, 1);
    assert.equal(r.skills, 1);
    assert.equal(r.energy, stats.energy - h.cost);
    if (h.id === 'fox') assert.ok(r.phase && r.boost);
    if (h.id === 'deer') assert.ok(r.health >= 52 && r.ward);
    if (h.id === 'cat') assert.ok(r.phase > 2);
    if (h.id === 'hare') assert.ok(r.air > 1.3);
  }
  const r = newRun('dream', 1);
  r.items = [];
  advanceTicks(r, { throttle: 1 }, 120);
  const energy = r.energy;
  assert.ok(energy < 80);
  advanceTicks(r, {}, 160);
  assert.ok(r.energy > energy);
  r.energy = 0;
  advanceTicks(r, { jump: true, skill: true }, 1);
  assert.equal(r.jumps + r.skills, 0);
});

// Drive with the visible star line. Only the icon or the sound can trigger a
// jump. Quantize the player's delay to the following input frame.
function followSignal({ route, seed, stats, signal, fps, delay, coast = false }) {
  const r = newRun(route, seed, { stats });
  let due = null;
  while (r.status === 'playing' && r.d < Math.min(3360, r.length)) {
    assert.ok(r.time < 300);
    const { steer, throttle } = pilot(r);
    const tip = cue(r);
    const ready =
      signal === 'screen' ? tip?.jump && tip.urgent : r.events.some((e) => e.type === 'lift');
    if (ready && due === null) due = r.tick + delay(r);
    const jump = due !== null && r.tick >= due;
    if (jump) due = null;
    advance(r, { steer, throttle: coast ? Math.min(0, throttle) : throttle, jump }, 1 / fps);
  }
  const label = [stats.hero, route, seed, fps, signal, coast, stats.airTime, r.d, r.reason].join(
    ' ',
  );
  assert.equal(r.revived, false, label);
  assert.equal(r.status, route === 'endless' ? 'playing' : 'complete', label);
  assert.equal(r.clearedGaps, r.jumps, label);
  if (route === 'dream') assert.equal(r.jumps, 20, label);
}

test('each hero can use just the bell or just the screen at 30 Hz, immediately or after 300 ms', () => {
  for (const { id } of HEROES) {
    const geared = gear(id, ...GEAR.map((piece) => piece.id));
    geared.xp = xpFor(40);
    for (const node of NODES.slice(0, 8))
      for (let n = 0; n < node.max; n++) transact(geared, 'learn', node.id, sunday);
    for (const key of ['wind-4', 'sun-4', 'moon-4']) {
      geared.fragments[key] = 1;
      transact(geared, 'socket', key, sunday);
    }
    const trained = attributes(geared);
    assert.equal(trained.hero, id);
    assert.equal(trained.angel, true);
    assert.equal(availablePoints(geared), 0);
    for (const route of ROUTES) {
      const idle = newRun(route.id, 1049, { stats: trained });
      advanceTicks(idle, {}, 120 * 20);
      assert.equal(idle.status, 'failed');
      assert.equal(idle.revived, true);
      assert.equal(rewardRun(geared, idle, sunday), null);
      for (const stats of [attributes(gear(id)), trained]) {
        for (const signal of ['screen', 'bell'])
          for (const ticks of [0, 36])
            followSignal({
              route: route.id,
              seed: 1049,
              stats,
              signal,
              fps: 30,
              delay: () => ticks,
            });
      }
    }
  }
});

test('varied reaction times work across 20–120 Hz with or without acceleration', () => {
  for (const { id } of HEROES) {
    const stats = attributes(gear(id));
    for (const route of ROUTES) {
      let sample = 0;
      for (const fps of [20, 24, 30, 40, 60, 120]) {
        // A separate, deterministic route seed per input combination.
        for (const [signal, coast] of [
          ['bell', false],
          ['screen', false],
          ['bell', true],
          ['screen', true],
        ]) {
          const seed = (++sample * 1103515245 + 12345) >>> 0;
          followSignal({
            route: route.id,
            seed,
            stats,
            signal,
            coast,
            fps,
            delay: (run) => Math.ceil(((150 + (Math.floor(run.d + seed) % 140)) * 120) / 1000),
          });
        }
      }
    }
  }
});

test('first clear pays once, subsequent runs advance tasks, zero input and practice cannot farm coins', () => {
  const p = readProgress({});
  for (const options of [{ watch: true }, {}, { practice: true }, {}, {}]) {
    const r = newRun('snowline', 123, options);
    if (p.runs === 0 && !r.practice) advanceTicks(r, {}, 600);
    else while (r.status === 'playing') advanceTicks(r, pilot(r), 4);
    const before = p.wallet.balance;
    finish(p, r, sunday);
    finish(p, r, sunday);
    if (r.practice || r.status === 'failed') assert.equal(p.wallet.balance, before);
    else {
      assert.equal(p.wallet.balance, before + r.gain.coins);
      assert.equal(r.gain.first, p.wallet.games === 1);
    }
  }
  assert.equal(p.wallet.games, 2);
  assert.equal(p.wallet.daily.clears, 2);
  assert.ok(levelOf(p.wallet) > 1);
});
