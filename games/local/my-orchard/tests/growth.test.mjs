import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fresh,
  valid,
  renew,
  pick,
  plant,
  sell,
  expand,
  prices,
  names,
  claim,
  values,
  night,
  purchase,
  returnSeed,
  seedRoom,
  sowingRow,
  dryRow,
  restore,
  currentTree,
  trialGarden,
  catalog,
  treeItem,
  treeKind,
  openOrchard,
  enterGarden,
  equip,
} from '../creator/Orchard.ts';
import {
  columns,
  maxRows,
  origin,
  full,
  phase,
  count,
  available,
  water,
  fertilize,
  progress,
  varieties,
  species,
  plantPrice,
  advanceTree,
  mature,
} from '../creator/Crops.ts';
import { postcard, readCard, shareFields, joinFields, pasted } from '../creator/Invite.ts';
import { SaveStore } from '../creator/SaveStore.ts';
const now = new Date(2026, 9, 10, 12).getTime();
const old = () => ({
  ...fresh(now),
  version: 1,
  tree: 4,
  fruit: [0, 777, -1, -1, full, -1, 5, -1],
  coins: 95,
  pets: 3,
  clothes: 7,
  outfit: 2,
  basket: [1, 5, 0, 0, 7, 0, 0, 0],
});
test('old save retains masks, wallet, clothing, tree, pets and hidden plant. No destructive upgrade of invalid data', async () => {
  const v1 = old();
  let text = JSON.stringify(v1);
  const sdk = {
    getStorageSync: () => text,
    setStorageSync: (_, s) => {
      text = s;
    },
  };
  const s = restore(v1, now);
  assert(valid(s));
  assert.equal(s.cat, 0);
  assert.equal(s.dog, 4);
  assert.equal(s.coins, 95);
  assert.equal(s.outfit, 2);
  assert.deepEqual(s.basket, [...v1.basket, ...Array(22).fill(0)]);
  assert.equal(currentTree(s).kind, 4);
  assert.equal(s.discovered, 1);
  for (const t of s.plots.filter(Boolean)) assert.equal(available(t, now), v1.fruit[t.kind]);
  assert.equal(available(restore(v1, now + 86400000).plots[origin], now + 86400000), full);
  const store = new SaveStore(sdk);
  const opened = await store.open();
  assert.equal(opened.version, 2);
  assert.deepEqual(JSON.parse(text), opened);
  const reloaded = await new SaveStore(sdk).open();
  assert.equal(currentTree(reloaded).ripeAt, currentTree(opened).ripeAt);
  assert(await store.write(opened));
  assert.equal(JSON.parse(text).version, 2);
  for (const bad of [
    { ...v1, tree: 3 },
    { ...s, tree: -1 },
    { ...s, cat: 3 },
    { ...s, plots: [mature(1, now, 0)] },
    { ...s, plots: s.plots.map((t) => t && { ...t, ripeAt: 0 }) },
    { ...s, version: 77 },
  ]) {
    text = JSON.stringify(bad);
    const store = new SaveStore(sdk);
    await store.open();
    assert(store.failed);
    assert(!(await store.write(fresh(now))));
    assert.equal(text, JSON.stringify(bad));
  }
});
test('eight growth stages, require water, nutrient timing, different fruit windows and offline progress', () => {
  const s = fresh(now);
  s.coins = 1000;
  assert(purchase(s, 1));
  assert(plant(s, 1, 12));
  const t = currentTree(s);
  assert(!plant(s, 1, 12));
  assert(!pick(s, 0));
  assert(purchase(s, 21));
  assert(!fertilize(t, now, s.feed, 1));
  assert.equal(s.feed[1], 1);
  renew(s, now + 86400000);
  assert.equal(phase(t, s.now), 0);
  const start = s.now;
  assert(water(t, s.now));
  assert(!water(t, s.now));
  assert.equal(phase(t, s.now), 1);
  for (const [ratio, stage] of [
    [0.32, 2],
    [0.45, 3],
    [0.5, 4],
  ]) {
    renew(s, start + varieties[1].grow * ratio);
    assert.equal(phase(t, s.now), stage);
    assert(valid(s));
  }
  const next = t.ripeAt,
    p = progress(t, s.now);
  assert(fertilize(t, s.now, s.feed, 1));
  assert(!fertilize(t, s.now, s.feed, 1));
  assert.equal(t.ripeAt - s.now, Math.ceil((next - s.now) * 0.7));
  assert.equal(progress(t, s.now), p);
  assert.equal(phase(t, s.now), 4);
  renew(s, t.start + (t.ripeAt - t.start) * 0.6);
  assert.equal(phase(t, s.now), 5);
  assert(!pick(s, 0));
  renew(s, t.ripeAt);
  assert.equal(phase(t, s.now), 6);
  assert.equal(count(available(t, s.now)), 4);
  assert(pick(s, 0));
  assert(!pick(s, 1));
  assert(!pick(s, 0));
  const loaded = restore(JSON.parse(JSON.stringify(s)));
  renew(loaded, s.now + varieties[1].wave);
  assert.equal(count(available(currentTree(loaded), loaded.now)), 7);
  assert(valid(loaded));
  renew(s, t.ripeAt + 2 * varieties[1].wave);
  for (let n = 1; n < 12; n++) assert(pick(s, n));
  assert.equal(phase(t, s.now), 7);
  assert.equal(s.basket[1], 12);
  const other = restore(JSON.parse(JSON.stringify(s)));
  assert(water(currentTree(other), other.now));
  assert.equal(phase(currentTree(other), other.now), 3);
  const period = varieties[1].period;
  renew(s, t.ripeAt + period * 1000 + 50000);
  assert.equal(t.cycle, 1000);
  assert.equal(available(t, s.now), full);
  assert.equal(s.basket[1], 12);
  assert(valid(s));
  assert.notEqual(t.cycle, s.plots[origin].cycle);
  assert(pick(s, 0));
  assert(!renew(s, now));
  assert(!pick(s, 0));
  assert(valid(s));
});
test('independent repeat crops match stepwise simulation across rest, blooms, waves and years', () => {
  for (let i = 0; i < 8; i++) {
    const { period, rest } = varieties[i],
      base = mature(i, now, i, 0),
      step = { ...base };
    for (let n = 0; n < 16; n++)
      for (let delta of [-rest - 1, -rest, -rest * 0.5, 0, 4000, 9000, 15000]) {
        const at = base.ripeAt + (n + 1) * period + delta;
        advanceTree(step, at);
        const fast = { ...base };
        advanceTree(fast, at);
        assert.deepEqual(fast, step);
        assert.equal(phase(fast, at), phase(step, at));
      }
  }
});
test('catalog, once per position, no double sale, hidden seeds, ownership and switching', () => {
  assert.equal(prices.length, names.length);
  assert.equal(values.length, 30);
  assert.deepEqual(
    catalog.flat().sort((a, b) => a - b),
    names.map((_, i) => i),
  );
  const s = fresh(now);
  assert(!purchase(s, 6));
  assert(!purchase(s, 1));
  assert(!equip(s, 14));
  for (let t = 0; t < 6; t++) {
    if (t) {
      assert(purchase(s, t));
      assert(plant(s, t, t));
      assert(water(currentTree(s), s.now));
      renew(s, currentTree(s).ripeAt + 2 * varieties[t].wave);
    }
    for (let i = 0; i < 12; i++) {
      assert(pick(s, i, () => 1));
      assert(!pick(s, i));
    }
    assert.equal(sell(s), 12 * values[t]);
    assert.equal(sell(s), 0);
    if (t === 2) assert.equal(s.seeds[6], 1);
  }
  assert.equal(s.seeds[7], 1);
  s.coins += 1700;
  for (const n of [8, 12, 17, 18, 19, 9, 10, 11, 13, 14, 15]) {
    assert(purchase(s, n));
    assert(!purchase(s, n));
  }
  assert.equal(s.pets, 255);
  assert.equal(s.clothes, 15);
  assert.equal(s.outfit, 0);
  assert(equip(s, 17));
  assert.equal(s.outfit, 1);
  assert(equip(s, 12));
  assert.equal(s.dog, 4);
  assert(valid(s));
});
test('new day resets daily claims, not branches or lifetime rewards, 18:00 and 06:00', () => {
  const s = fresh(now);
  assert(night(s, 18) && !night(s, 6));
  pick(s, 0, () => 0);
  assert.equal(s.seeds[6], 1);
  assert(claim(s, 0));
  assert(!claim(s, 0));
  assert(!claim(s, 1));
  s.claimed |= 8;
  assert(!renew(s, now - 1));
  assert(renew(s, now + 13 * 3600000));
  assert.equal(s.claimed, 8);
  assert.equal(s.basket[0], 1);
  assert.equal(available(currentTree(s), s.now), full - 1);
  assert(!valid({ ...s, coins: -1 }));
});
test('fill 120 plots and expand to 168, reject occupied, preserve repeat seed counts', () => {
  const s = fresh(now);
  s.coins = 50000;
  assert.equal(s.plots.length, 120);
  while (expand(s)) {}
  assert.equal(s.plots.length, columns * maxRows);
  for (let i = 0; i < s.plots.length; i++) {
    if (!s.seeds[4]) assert(purchase(s, 4));
    assert.equal(plant(s, 4, i), i !== origin);
    if (i === origin) assert.equal(s.seeds[4], 1);
    assert(!plant(s, 4, i));
    assert(!plant(s, 4, -1));
  }
  assert.equal(s.seeds[4], 0);
  const balance = s.coins;
  assert(!purchase(s, 4));
  assert.equal(s.coins, balance);
  assert(valid(s));
});
test('row preview skips existing trees, never overruns a row or an inventory; only dry sites need water', () => {
  const s = fresh(now);
  s.seeds[3] = 4;
  const start = origin - 2;
  const plots = sowingRow(s, 3, start);
  assert.deepEqual(plots, [start, origin - 1, origin + 1, origin + 2]);
  assert.deepEqual(sowingRow(s, 3, columns - 1), [columns - 1]);
  assert.deepEqual(sowingRow(s, 3, origin), []);
  assert.deepEqual(sowingRow(s, 3, s.plots.length), []);
  assert.equal(s.seeds[3], 4);
  for (const i of plots) assert(plant(s, 3, i));
  assert.deepEqual(dryRow(s, origin), []);
  assert.deepEqual(dryRow(s, start), plots);
  assert(water(s.plots[start], s.now));
  assert.deepEqual(dryRow(s, start), []);
  assert.deepEqual(dryRow(s, start + 1), plots.slice(1));
  assert.deepEqual(sowingRow(s, 3, 0), []);
  assert.equal(available(s.plots[origin], s.now), full);
  assert(valid(s));
});
test('seed inventory reserves land and can be returned at cost, with no refund after sowing', () => {
  const s = trialGarden(now);
  const balance = s.coins;
  assert(!purchase(s, 1));
  assert.equal(s.coins, balance);
  assert(expand(s));
  assert.equal(seedRoom(s), 4);
  const before = s.coins;
  for (let i = 0; i < 4; i++) assert(purchase(s, 0));
  assert(!purchase(s, 0));
  for (let i = 0; i < 4; i++) assert(returnSeed(s, 0));
  assert.equal(s.coins, before);
  assert(plant(s, 0, 120));
  assert(!returnSeed(s, 0));
  assert(!returnSeed(s, 20));
  assert(!returnSeed(s, -1));
  assert.equal(s.coins, before);
  assert.equal(seedRoom(s), 4);
});
test('an old garden without an active pet shares all owned breeds', () => {
  const s = fresh(now);
  s.pets = 0b01100011;
  const g = readCard(postcard(s), now);
  assert(valid(g));
  assert.equal(g.pets, s.pets);
  assert.equal(g.cat, 0);
  assert.equal(g.dog, 5);
});
test('public snapshot of 168 trees fits two fields, preserves all masks, old codes and isolated guests', () => {
  const s = trialGarden(now);
  while (expand(s)) {}
  s.plots = s.plots.map((_, i) => mature(i % 8, now, i, (i * 2017) & full));
  s.plots[0].ripeAt = now;
  s.plots[0].picked = 0x249;
  s.plots[1].ripeAt = now - varieties[1].wave;
  s.plots[1].picked = 0x6db;
  const code = postcard(s),
    fields = shareFields(code);
  assert(fields.grove);
  assert(Object.values(fields).every((v) => v.length <= 256));
  assert.equal(joinFields(fields.visit, fields.grove), code);
  assert.equal(pasted('https://example.test/#/game?' + new URLSearchParams(fields)), code);
  const g = readCard(code, now);
  assert(valid(g));
  assert.equal(g.coins, 0);
  assert.equal(g.pets, s.pets);
  assert.equal(g.cat, s.cat);
  assert.equal(g.dog, s.dog);
  assert.equal(postcard(g), code);
  assert.deepEqual(
    g.plots.map((t) => t.picked),
    s.plots.map((t) => t.picked),
  );
  assert.equal(postcard(readCard(postcard(trialGarden(now)), now)), postcard(trialGarden(now)));
  const v = old();
  const v1 = 'v14231' + v.fruit.map((n) => (n + 1).toString(36).padStart(3, '0')).join('');
  assert.equal(currentTree(readCard(v1, now)).kind, 4);
  const sender = fresh(now);
  assert(!pick(readCard(postcard(sender), now), 1));
  assert.equal(currentTree(sender).picked, 0);
  for (const bad of [
    code + 'a',
    'v9' + code.slice(2),
    code.slice(0, -3) + 'xxx',
    fields.visit,
    'v1' + '0'.repeat(28),
    null,
    {},
    'v2' + 'Z'.repeat(10000),
  ])
    assert.equal(readCard(bad), null);
});

test('30 cultivars keep their own inventories, prices, item IDs, sales and climates', () => {
  const s = fresh(now);
  s.coins = 100000;
  s.discovered = 3;
  assert.equal(new Set(species).size, 30);
  for (const [kind, name] of species.entries()) {
    const id = treeItem(kind);
    assert.equal(treeKind(id), kind);
    assert.equal(names[id], name);
    const before = s.coins;
    assert(purchase(s, id));
    assert(returnSeed(s, kind));
    assert.equal(s.coins, before);
    for (const grade of [0, 1, 2]) {
      const balance = s.coins;
      assert(purchase(s, id, grade));
      assert.equal(s.coins, balance - plantPrice(kind, grade));
      const i = grade * 30 + kind;
      assert(plant(s, kind, i >= origin ? i + 1 : i, grade));
      assert.equal(currentTree(s).kind, kind);
    }
    assert(pick(s, 1));
  }
  assert(s.basket.every((n) => n === 1));
  assert.equal(
    sell(s),
    values.reduce((a, b) => a + b),
  );
  assert(valid(restore(s)));
  assert(!plant(s, 30, 119));
  assert(!purchase(s, 47));
  const gift = { ...fresh(now), welcome: true };
  assert(openOrchard(gift, 2, [29, 22, 14, 28]));
  assert.equal(currentTree(gift).kind, 29);
  assert.equal(gift.saplings[22], 1);
  gift.coins = 5500;
  assert(enterGarden(gift, 1, 'coins'));
  const old = fresh(now);
  old.coins = 5000;
  assert(enterGarden(old, 1, 'visit'));
  old.seeds[7] = 3;
  assert(enterGarden(old, 2, 'coins'));
  old.basket[1] = 6;
  for (const garden of [old, ...old.estates])
    for (const k of ['seeds', 'adults', 'saplings', 'basket']) garden[k].length = 8;
  const upgraded = restore(old, now);
  assert.equal(upgraded.basket[1], 6);
  assert.equal(upgraded.estates[0].seeds[7], 3);
  assert.equal(upgraded.estates[0].seeds[29], 0);
  assert.equal(old.seeds.length, 8);
  old.seeds.length = 7;
  assert.throws(() => restore(old, now));
});
test('new full and sparse postcards extend a readable v2 base without sharing inventory', () => {
  for (const size of [120, 132, 144, 156, 168])
    for (const sparse of [true, false]) {
      const s = fresh(now);
      s.climate.city = 2;
      s.plots = Array.from({ length: size }, (_, i) =>
        sparse && i % 7 === 0 ? null : mature(i % 30, now, i, (i * 7919) & full),
      );
      s.tree = 29;
      const code = postcard(s),
        parts = shareFields(code);
      assert(parts.cultivars);
      assert(Object.values(parts).every((v) => v.length <= 256));
      assert.equal(joinFields(parts.visit, parts.grove, parts.cultivars), code);
      const link = 'https://example.org/?' + new URLSearchParams(parts);
      assert.equal(pasted(link), code);
      assert(!readCard(pasted(link + '&cultivars=bad')));
      const decoded = readCard(code, now);
      assert(valid(decoded));
      assert.equal(postcard(decoded), code);
      assert.deepEqual(
        decoded.plots.map((t) => t && [t.kind, t.picked]),
        s.plots.map((t) => t && [t.kind, t.picked]),
      );
      assert(readCard(joinFields(parts.visit, parts.grove), now));
      assert(!readCard(code + 'x', now));
      assert(!readCard(code.slice(0, -2), now));
      assert(!readCard(code.replace(/~./, '~!'), now));
    }
});
