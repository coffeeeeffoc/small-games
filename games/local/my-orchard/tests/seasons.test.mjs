import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  conditions,
  day,
  hour,
  forecast,
  relocate,
  defaults,
  changeRhythm,
  moveCost,
  validPolicy,
} from '../creator/Climate.ts';
import {
  mature,
  water,
  available,
  count,
  phase,
  smallCrop,
  origin,
  varieties,
  plantPrice,
  seedRoom,
} from '../creator/Crops.ts';
import {
  fresh,
  openOrchard,
  boost,
  boostCost,
  plant,
  purchase,
  restore,
  copySave,
  valid,
  renew,
  pick,
  stock,
} from '../creator/Orchard.ts';
import { buyWeather, arrange } from '../creator/Collection.ts';
import { postcard, readCard } from '../creator/Invite.ts';
import { Game } from '../creator/Game.ts';
import { SaveStore } from '../creator/SaveStore.ts';
import { drawScene } from '../creator/Hud.ts';
const now = Date.UTC(2026, 10, 18, 3);
const host = { sound() {}, music() {} };
test('one-time opening gift and all three nursery grades, with no hidden extras', async () => {
  let text = '';
  const storage = new SaveStore({
    getStorageSync: () => text,
    setStorageSync: (_, s) => {
      text = s;
    },
  });
  const s = await storage.open();
  assert(s.welcome);
  assert(!openOrchard(s, 0, [6, 0, 1, 3]));
  assert(openOrchard(s, 2, [4, 1, 0, 0]));
  assert(!openOrchard(s, 3, [3, 1, 0, 1]));
  assert.equal(s.plots[origin].kind, 4);
  assert.equal(s.seeds[0], 2);
  assert.equal(s.saplings[1], 1);
  assert.equal(seedRoom(s), 116);
  assert(await storage.write(s));
  assert(!(await storage.open()).welcome);
  s.coins = 5000;
  for (let i = 0; i < 3; i++) {
    const before = s.coins;
    assert(purchase(s, 2, i));
    assert.equal(before - s.coins, plantPrice(2, i));
    assert(plant(s, 2, i, i));
    assert.equal(phase(s.plots[i], s.now), [0, 2, 6][i]);
    assert.equal(stock(s, i)[2], 0);
    assert(valid(s));
  }
});
test('old saves made while picking the second wave still open', () => {
  for (const [kind, elapsed] of [
    [4, 3500],
    [6, 6500],
  ]) {
    const s = fresh(now);
    delete s.climate;
    s.discovered = 3;
    const t = (s.plots[origin] = mature(kind, now, origin));
    t.ripeAt = now - elapsed;
    t.picked = 2;
    const loaded = restore(s, now + day);
    assert.equal(loaded.plots[origin].picked, 2);
    assert(!loaded.welcome);
  }
});
test('watering a late harvest only shortens the remaining wait', () => {
  const t = mature(0, now, origin, 0);
  const next = t.ripeAt + day;
  const late = next - 2 * hour;
  assert(water(t, late));
  assert.equal(t.ripeAt, late + 1.5 * hour);
});
test('all fruits grow a small crop, lasting through reload without re-awarding it', () => {
  for (const [i, v] of varieties.entries()) {
    for (const grade of [0, 1]) {
      const s = fresh(now);
      s.discovered = 3;
      stock(s, grade)[i] = 1;
      assert(plant(s, i, 1, grade));
      const t = s.plots[1],
        d = grade ? v.sapling : 0;
      assert(water(t, now));
      assert.equal(t.ripeAt, now + (v.days - d) * day);
      renew(s, now + (v.sapling - d) * day);
      assert.equal(phase(t, s.now), 2);
      renew(s, now + (v.bearing - d) * day);
      assert.equal(available(t, s.now), smallCrop);
      assert(pick(s, 3));
      assert(!pick(s, 3));
      const loaded = restore(JSON.parse(JSON.stringify(s)));
      const card = readCard(postcard(s), s.now);
      assert(card);
      assert.equal(count(available(card.plots[1], card.now)), 2);
      renew(loaded, t.ripeAt + 2 * v.wave);
      assert.equal(count(available(loaded.plots[1], loaded.now)), 11);
      assert(!pick(loaded, 3));
      assert(valid(loaded));
    }
  }
});
test('stable regional days, different on the next date and gradual temperature change', () => {
  assert(validPolicy(defaults));
  for (const r of defaults.regions) {
    let last;
    for (let i = 0; i < 730; i++) {
      const start = now - 3 * hour - r.zone * hour + i * day;
      const f = forecast(r, start, defaults.seed);
      assert.deepEqual(f, forecast(r, start + day - 1, defaults.seed));
      if (last) {
        assert.notEqual(f.weather, last.weather);
        assert(Math.abs(f.temp - last.temp) <= 4);
      }
      last = f;
    }
  }
});
test('weather tickets can be saved and used once, expiry ignores simulated time', () => {
  const s = fresh(now);
  s.coins = 2000;
  assert(relocate(s, 0));
  assert(!relocate(s, 0));
  assert.equal(s.coins, 2000);
  assert(relocate(s, 4));
  assert.equal(s.coins, 2000 - moveCost);
  assert(changeRhythm(s, 1, 1, false));
  assert(!changeRhythm(s, 1, 1, false));
  assert(buyWeather(s, 134));
  assert(!s.collection.layout[18]);
  renew(s, now + day * 4);
  assert(arrange(s, 134, 0));
  assert.equal(conditions(s).weather, 10);
  const active = copySave(s);
  s.claimed = 17;
  s.rewards.drawn = true;
  assert(boost(s, 2));
  assert(!boost(s, 1));
  assert.equal(s.now, active.now);
  assert.equal(s.day, active.day);
  assert.equal(s.claimed, 17);
  assert(s.rewards.drawn);
  assert.equal(active.coins - s.coins, boostCost(s, 2));
  assert.equal(conditions(s).weather, 10);
  const visit = readCard(postcard(s), s.now);
  assert(visit);
  assert.equal(visit.climate.city, 4);
  assert.equal(visit.climate.frequency, 1);
  assert.equal(conditions(visit).weather, 10);
  renew(s, s.now + day - 1);
  assert(s.collection.layout[18]);
  renew(s, s.now + 1);
  assert(!s.collection.layout[18]);
  assert(!arrange(s, 134, 0));
  assert(valid(s));
  assert(!readCard(postcard(active), active.now + day).collection.layout[18]);
});
test('older buyers receive weather credits and keep their active forecast for 24 hours', () => {
  const s = fresh(now);
  delete s.climate;
  delete s.adults;
  delete s.saplings;
  delete s.welcome;
  s.collection.owned = [125, 126, 142];
  s.collection.layout[18] = 126;
  const restored = restore(s, now);
  assert.equal(restored.climate.tickets[0], 1);
  assert(!restored.welcome);
  renew(restored, now + day);
  assert.deepEqual(restored.collection.owned, [142]);
  assert(arrange(restored, 125, 0));
  assert(!restored.climate.tickets[0]);
});
test('ad-only weather changes ignore cancellation, repeats and late completion', async () => {
  const s = fresh();
  s.coins = 999;
  let resolve;
  const g = new Game(
    s,
    { write: async () => true },
    {
      ...host,
      ads: {
        available: true,
        offer: () =>
          new Promise((r) => {
            resolve = r;
          }),
      },
    },
  );
  g.go('rhythm');
  g.planner.frequency = 1;
  const p = g.adjustWeather();
  g.go('world');
  resolve({ status: 'completed' });
  await p;
  assert.equal(s.climate.frequency, 0);
  g.go('rhythm');
  const q = g.adjustWeather();
  resolve({ status: 'cancelled' });
  await q;
  assert.equal(s.climate.frequency, 0);
  const done = g.adjustWeather();
  await g.adjustWeather();
  resolve({ status: 'completed' });
  await done;
  assert.equal(s.climate.frequency, 1);
  assert.equal(s.coins, 999);
});
test('server refresh validates and persists the last compatible weather policy on network failure', async () => {
  const s = fresh();
  const g = new Game(s, { write: async () => true }, host);
  const policy = { ...defaults, version: 2, seed: 50, regions: defaults.regions.slice(1) };
  g.host = { ...host, network: async () => ({ policy, version: 2, time: Date.now() }) };
  await g.syncClimate();
  assert.equal(s.climate.policy.version, 2);
  for (const network of [
    async () => {
      throw Error('offline');
    },
    async () => ({ version: 3, policy: { ...policy, version: 3, regions: [] }, time: Date.now() }),
  ]) {
    g.lastSync = -Infinity;
    g.host.network = network;
    await g.syncClimate();
    assert.deepEqual(restore(JSON.parse(JSON.stringify(s))).climate.policy, policy);
  }
});
test('daytime with HUD and pointer hover never adds a glint on the fruit', () => {
  const s = fresh(now);
  s.light = 1;
  const g = new Game(s, { write: async () => true }, host);
  g.go('play');
  g.camera.mode = 'tree';
  g.yard.trees = () => [];
  g.yard.berries = () => [{ plot: origin, site: 0, x: 195, y: 384, radius: 4, w: 44, h: 44 }];
  g.controls.hover = 'pick-0';
  for (let k = 0; k < 8; k++) {
    s.plots[origin].kind = k;
    for (let w = 125; w <= 138; w++) {
      s.collection.layout[18] = w;
      const effects = [];
      g.layout({ text() {}, box() {}, image: (id) => effects.push(id) }, 770, 390);
      drawScene(g);
      assert(!effects.includes('spark') && !effects.includes('halo'));
      assert(g.hits.some((h) => h.id === 'pick-0'));
    }
  }
});
