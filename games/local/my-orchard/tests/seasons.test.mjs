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
  enterGarden,
  openingPrice,
  previewGarden,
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
  assert(!relocate(s, 4));
  assert(enterGarden(s, 4, 'coins'));
  assert.equal(s.coins, 2000 - openingPrice);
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
  const policy = { ...defaults, version: 3, seed: 50, regions: defaults.regions.slice(1) };
  g.host = { ...host, network: async () => ({ policy, version: 3, time: Date.now() }) };
  await g.syncClimate();
  assert.equal(s.climate.policy.version, 3);
  for (const network of [
    async () => {
      throw Error('offline');
    },
    async () => ({ version: 4, policy: { ...policy, version: 4, regions: [] }, time: Date.now() }),
  ]) {
    g.lastSync = -Infinity;
    g.host.network = network;
    await g.syncClimate();
    assert.deepEqual(restore(JSON.parse(JSON.stringify(s))).climate.policy, policy);
  }
});
test('legacy cached and server climate names use fictional regions without losing gardens', async () => {
  const s = fresh(now);
  s.coins = 2000;
  const legacy = {
    ...defaults,
    version: 1,
    regions: defaults.regions.map((r, i) => ({ ...r, name: ['杭州', '札幌', '普罗旺斯', '开罗', '温哥华', '悉尼', '新加坡', '京都'][i] })),
  };
  s.climate.policy = legacy;
  assert(enterGarden(s, 0, 'visit'));
  assert(enterGarden(s, 1, 'coins'));
  const loaded = restore(JSON.parse(JSON.stringify(s)));
  const expected = { ...defaults, version: 1 };
  assert.deepEqual(loaded.climate.policy, expected);
  assert.deepEqual(loaded.estates[0].climate.policy, expected);
  assert.equal(loaded.climate.city, 1);
  assert.equal(loaded.estates[0].climate.city, 0);
  assert.equal(loaded.coins, s.coins);
  assert(enterGarden(loaded, 0, 'visit'));
  const g = new Game(loaded, { write: async () => true }, host);
  g.host = { ...host, network: async () => ({ policy: legacy, version: 1, time: Date.now() }) };
  await g.syncClimate();
  assert.deepEqual(loaded.climate.policy, expected);
  assert.equal(conditions(loaded).city.name, '青竹湖畔');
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

import { care, careStatus, pondCount, residents } from '../creator/Husbandry.ts';
import { solarHour, displayTime } from '../creator/Climate.ts';
import { drawPrize, prizes, spinCost } from '../creator/Rewards.ts';

test('old gardens are previewed without losing plots, new gardens have separate inventory, weather and animals', () => {
  const s = fresh(now);
  delete s.livestock;
  delete s.wildSeeds;
  delete s.estates;
  delete s.videos;
  const a = restore(JSON.parse(JSON.stringify(s)), now);
  a.coins = openingPrice + 792;
  a.plots[0] = mature(3, now, 0);
  const snapshot = previewGarden(a, 4);
  assert.equal(snapshot.plots[0].kind, 3);
  snapshot.plots[0].picked = 32;
  assert.equal(a.plots[0].picked, 0);
  assert(enterGarden(a, 4, 'visit'));
  assert(purchase(a, 24));
  a.wildSeeds = 2;
  assert(care(a, 0, 'feed'));
  assert(!care(a, 0, 'feed'));
  a.climate.frequency = 2;
  const balance = a.coins;
  assert(!enterGarden(a, 2, 'visit'));
  assert(enterGarden(a, 2, 'coins'));
  assert.equal(a.coins, balance - openingPrice);
  assert.equal(a.wildSeeds, 0);
  assert.equal(a.climate.frequency, 0);
  assert.equal(a.pets, 0);
  assert.equal(a.plots[0], null);
  assert.equal(careStatus(a, 0).action, 'feed');
  a.basket[2] = 12;
  const loaded = restore(JSON.parse(JSON.stringify(a)), now);
  renew(loaded, now + 7 * hour);
  assert(enterGarden(loaded, 4, 'visit'));
  assert.equal(loaded.basket[2], 0);
  assert.equal(loaded.pets, 1024);
  assert.equal(loaded.plots[0].kind, 3);
  assert.equal(loaded.wildSeeds, 2);
  assert.equal(loaded.climate.frequency, 2);
  assert(care(loaded, 0, 'collect'));
  assert(!care(loaded, 0, 'collect'));
  assert(enterGarden(loaded, 2, 'visit'));
  assert.equal(loaded.basket[2], 12);
  assert(valid(loaded));
  loaded.estates.push(loaded.estates[0]);
  assert(!valid(loaded));
});
test('estate requires three completed videos for the same location, survives reload and ignores late, cancelled and double taps', async () => {
  const s = fresh();
  s.coins = 8000;
  assert(relocate(s, 0));
  let close,
    count = 0;
  const g = new Game(
    s,
    { write: async (v) => valid(v) },
    {
      ...host,
      ads: {
        available: true,
        offer: () =>
          new Promise((r) => {
            count++;
            close = r;
          }),
      },
    },
  );
  const offer = async (id, status, leave = false) => {
    g.go('city');
    g.planner.previewCity = id;
    const attempt = g.enterRegion(id);
    await g.enterRegion(id);
    if (leave) g.go('world');
    close({ status });
    await attempt;
  };
  await offer(1, 'completed', true);
  await offer(1, 'cancelled');
  assert.equal(s.videos[1], 0);
  await offer(1, 'completed');
  await offer(2, 'completed');
  await offer(1, 'completed');
  assert.equal(s.climate.city, 0);
  assert.equal(restore(JSON.parse(JSON.stringify(s))).videos[1], 2);
  await offer(1, 'completed');
  assert.equal(count, 6);
  assert.equal(s.videos[1], 0);
  assert.equal(s.videos[2], 1);
  assert.equal(s.climate.city, 1);
  assert.equal(s.coins, 8000);
  g.go('city');
  g.planner.previewCity = 0;
  await g.enterRegion(0);
  assert.equal(s.climate.city, 0);
  assert.equal(count, 6);
});
test('real hour follows the selected region, returning from a long break resets travel and local light', () => {
  const s = fresh(now);
  relocate(s, 0);
  assert.equal(displayTime(s), '11:00');
  s.climate.shift = 1;
  assert.equal(solarHour(s), 23);
  renew(s, now + hour);
  assert.equal(displayTime(s), '00:00');
  s.light = 1;
  renew(s, now + 4 * hour);
  assert.equal(displayTime(s), '15:00');
  assert.equal(s.climate.shift, 0);
  assert.equal(readCard(postcard(s), s.now).light, 0);
});
test('free draw and repeated paid spins use universal seeds only when a crop is chosen', () => {
  const s = fresh(now);
  const roll = () => (prizes.slice(0, 5).reduce((sum, p) => sum + p.odds, 0) + 0.1) / 100;
  assert(drawPrize(s, roll));
  assert(!drawPrize(s, roll, 'coins'));
  s.coins = spinCost * 2;
  for (let i = 0; i < 2; i++) assert(drawPrize(s, roll, 'coins'));
  assert.equal(s.coins, 0);
  assert.equal(s.wildSeeds, 6);
  assert.equal(
    s.seeds.reduce((a, b) => a + b, 0),
    0,
  );
  assert(!plant(s, 7, 0));
  assert(plant(s, 2, 0));
  assert(plant(s, 5, 1));
  assert.equal(s.wildSeeds, 4);
  assert(valid(s));
});
test('each aquatic and farm variety can be fed, collected once, and fed again', () => {
  const s = fresh(now);
  assert.equal(pondCount, 16);
  assert.equal(residents.length, 21);
  assert(!care(s, 1, 'buy'));
  s.coins = 10000;
  residents.forEach((animal, i) => {
    if (s.livestock[i] === -1) assert(care(s, i, 'buy'));
    assert(!care(s, i, 'buy'));
    const before = s.coins;
    assert(care(s, i, 'feed'));
    renew(s, s.now + animal.hours * hour - 1);
    assert(!care(s, i, 'collect'));
    renew(s, s.now + 1);
    assert(care(s, i, 'collect'));
    assert.equal(s.coins, before + animal.revenue - animal.feed);
    assert(!care(s, i, 'collect'));
    assert(care(s, i, 'feed'));
    assert(valid(s));
  });
});
test('all eleven breeds and active companions fit into one full public garden', () => {
  const s = fresh(now);
  s.coins = 12000;
  for (const i of [8, 9, 10, 11, 12, 13, 14, 15, 22, 23, 24]) assert(purchase(s, i));
  assert.equal(s.pets, 2047);
  s.plots = Array.from({ length: 168 }, (_, i) => mature(i % 8, s.now, i));
  s.climate.city = 3;
  const code = postcard(s);
  assert(code.length <= 486);
  const visitor = readCard(code, now);
  assert.equal(visitor.pets, 2047);
  assert.equal(visitor.cat, 9);
  assert.equal(visitor.dog, 10);
  assert.equal(visitor.plots.length, 168);
});

import { readFileSync } from 'node:fs';
import { HerdLibrary, animalFiles } from '../creator/HerdRig.ts';
import { CameraRig } from '../creator/Camera.ts';
import { bounds } from '../creator/Meadow.ts';

test('each owned mount raises the rider view, moves inside the fence, turns, and returns on foot', () => {
  const s = fresh(now);
  const library = new HerdLibrary(
    animalFiles.map((name) =>
      name.startsWith('herd')
        ? new Uint8Array(readFileSync(new URL('../creator/art/' + name + '.bin', import.meta.url)))
            .buffer
        : undefined,
    ),
  );
  const rig = new CameraRig(undefined, library);
  for (let i = 18; i <= 20; i++) {
    rig.reset();
    rig.ride(i, s);
    rig.update(s, 0.05, true);
    assert(rig.view.eye[1] > 1.55);
    const pov = rig.mount.draw();
    assert(pov.some((m) => m.mesh.texture === 'solid' && m.mesh.positions.length > 24000));
    rig.switchRide();
    rig.update(s, 0.02, true);
    const chase = rig.mount.draw();
    assert(chase[2].mesh.positions.length > pov[2].mesh.positions.length);
    assert(Math.hypot(rig.view.eye[0] - rig.feet[0], rig.view.eye[2] - rig.feet[2]) > 2.5);
    rig.switchRide();
    const initial = rig.feet[2];
    rig.keys.add('KeyW');
    for (let n = 0; n < 25; n++) rig.update(s, 0.04, false);
    const slow = initial - rig.feet[2];
    assert(slow > 1);
    const z = rig.feet[2];
    rig.mount.fast = true;
    for (let n = 0; n < 25; n++) rig.update(s, 0.04, false);
    assert(z - rig.feet[2] > slow);
    rig.yaw = Math.PI * 0.5;
    for (let n = 0; n < 400; n++) rig.update(s, 0.04, false);
    assert(rig.feet[0] < bounds(s.plots.length).right);
    assert.equal(rig.view.yaw, Math.PI * 0.5);
    rig.dismount(true);
    assert.equal(rig.mount, undefined);
    assert.equal(rig.keys.size, 0);
  }
});
test('every fruit tree shows buds and flowers before the initial small crop', () => {
  for (let i = 0; i < varieties.length; i++) {
    const s = fresh(now),
      v = varieties[i];
    s.seeds[i] = 1;
    assert(plant(s, i, 2));
    const t = s.plots[2];
    assert(water(t, now));
    for (const [fraction, stage] of [
      [0.47, 3],
      [0.7, 4],
      [0.92, 5],
      [1, 6],
    ]) {
      const at = now + Math.round((v.sapling + fraction * (v.bearing - v.sapling)) * day);
      assert.equal(phase(t, at), stage);
      if (stage < 6) assert.equal(available(t, at), 0);
    }
  }
});
