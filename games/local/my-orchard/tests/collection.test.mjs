import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  fresh,
  renew,
  pick,
  sell,
  restore,
  copySave,
  valid,
  night,
  trialGarden,
} from '../creator/Orchard.ts';
import { buyWeather, arrange, styles, byId } from '../creator/Collection.ts';
import { planting } from '../creator/Plantings.ts';
import { precipitation } from '../creator/Weather.ts';
import { Meadow } from '../creator/Meadow.ts';
import { Gallery } from '../creator/Gallery.ts';
import { postcard, readCard, shareFields } from '../creator/Invite.ts';
import { claimWeek, drawPrize, prizes, receipts } from '../creator/Rewards.ts';
import { centers } from '../creator/Wheel.ts';
import { Game } from '../creator/Game.ts';
import { mature, origin } from '../creator/Crops.ts';
import { scaffolds, detached } from '../creator/Botany.ts';
import { Surface, len, sub } from '../creator/Geometry.ts';
const now = new Date(2026, 11, 20, 12).valueOf();
test('every catalogue item previews in isolation, has bounded geometry and appropriate licence', () => {
  const s = fresh(now),
    gallery = new Gallery();
  assert.equal(new Set(styles.map((i) => i.name)).size, 142);
  assert.deepEqual(
    Array.from({ length: 7 }, (_, i) => styles.filter((item) => item.group === i).length),
    [48, 32, 20, 12, 12, 14, 4],
  );
  const meadow = new Meadow();
  for (const item of styles) {
    const { id, price, group } = item;
    gallery.id = id;
    const preview = gallery.sample({ save: s });
    assert.equal(preview.collection.layout[gallery.slot], id);
    assert(!s.collection.layout.includes(id));
    if (group < 3) {
      const mesh = planting(item);
      assert(mesh.positions.length > 0 && mesh.positions.every(Number.isFinite));
      assert(mesh.normals.every(Number.isFinite));
    } else if (group < 5) {
      const models = meadow.draw(
        { eye: [0, 1, 4], pitch: 0, yaw: 0, width: 390, height: 844, fov: 1 },
        false,
        Array(168).fill(null),
        preview.collection.layout,
      );
      assert(models.every((m) => m.mesh.positions.length <= 65535 * 3));
    } else if (group === 5) {
      const mesh = precipitation(id - 124);
      if (mesh) assert(mesh.indices16.length > 0 && mesh.positions.every(Number.isFinite));
    }
    assert(!arrange(s, id, 0));
    s.coins = price;
    if (group === 5) {
      assert(buyWeather(s, id));
      assert(arrange(s, id, 0));
      assert(!arrange(s, id, 0, true));
      assert(valid(s));
      renew(s, s.now + 86400000);
      assert(!s.collection.layout[18]);
      continue;
    }
    assert(arrange(s, id, 0));
    assert.equal(s.coins, 0);
    assert(!arrange(s, id, 0));
    assert(arrange(s, id, 0, true));
    assert(arrange(s, id, 0));
    assert(valid(s));
  }
  assert.equal(s.collection.owned.length, 128);
  assert(night(s, 12));
  assert.equal(byId(142).name, '晚上');
  const next = copySave(s);
  next.collection.owned.pop();
  next.rewards.history.push(2);
  assert(!valid(next));
  assert(valid(s));
  assert(!s.rewards.history.length);
});
test('old v2 saves migrate and decorated full postcards stay public-only and read-only', () => {
  const s = trialGarden(now);
  delete s.collection;
  delete s.rewards;
  const t = restore(s);
  assert.equal(t.coins, s.coins);
  assert.equal(t.pets, s.pets);
  t.plots = Array.from({ length: 168 }, (_, i) => mature(i % 8, now, i));
  for (let k = 0; k < 16; k++) assert(arrange(t, 1 + k, k));
  assert(buyWeather(t, 133));
  for (const id of [101, 117, 133, 141]) assert(arrange(t, id, 0));
  t.collection.owned.push(81);
  const code = postcard(t),
    card = readCard(code, now);
  assert(shareFields(code).grove.length <= 236);
  assert.deepEqual(card.collection.layout, t.collection.layout);
  assert(!card.collection.owned.includes(81));
  assert.equal(card.coins, 0);
  assert.equal(postcard(card), code);
  assert(!pick(card, 2));
  assert.throws(() =>
    restore({ ...t, collection: { owned: [124], layout: [124, ...Array(19).fill(0)] } }),
  );
});
test('weekly and daily resets, prize intervals and repeat claims', () => {
  const s = fresh(now);
  assert(pick(s, 0));
  sell(s);
  assert.equal(s.rewards.picked, 1);
  assert.equal(s.rewards.sold, 1);
  assert(!claimWeek(s, 1));
  s.rewards.sold = 5;
  assert(claimWeek(s, 1));
  assert(!claimWeek(s, 1));
  assert.equal(
    prizes.reduce((n, p) => n + p.odds, 0),
    100,
  );
  assert(drawPrize(s, () => 0.4));
  assert.equal(s.feed[0], 3);
  assert(!drawPrize(s));
  assert(drawPrize(s, () => 0.49, true));
  assert(!drawPrize(s, () => 0.5, true));
  renew(s, now + 86400000);
  assert.equal(s.rewards.sold, 0);
  assert.equal(s.rewards.claimed, 0);
  assert(!s.rewards.drawn);
  assert(drawPrize(s, () => 0.23));
  assert.deepEqual(s.rewards.history, [1, 3, 2]);
  renew(s, now);
  assert(!drawPrize(s));
  assert(!claimWeek(s, 1));
});
test('all apples hang on short side spurs', () => {
  const tree = mature(0, now, origin),
    { arms, sites } = scaffolds(tree);
  sites.forEach((site, i) => {
    assert(len(sub(site.attach, arms[i].tip)) > 0.06);
    assert(len(sub(site.spur, site.attach)) < 0.065);
    assert(site.center[1] < site.attach[1]);
  });
});
test('all eight fruit use diffuse peel or plain pigment on the same mesh used for picking', () => {
  for (let k = 0; k < 8; k++) {
    const tree = mature(k, now, origin);
    const mesh = detached(tree, 0, now);
    const materials = new Set(mesh.colors.filter((_, i) => i % 4 === 3));
    assert.deepEqual(materials, new Set([Surface.Matte, k < 6 ? Surface.Fruit : Surface.Magic]));
  }
});
test('each prize grants the advertised item, substitutions and actual receipts survive a reload', () => {
  let offset = 0;
  prizes.forEach((prize, i) => {
    const s = fresh(now);
    const roll = (offset + prize.odds / 2) / 100;
    offset += prize.odds;
    assert(drawPrize(s, () => roll));
    assert.equal(receipts[s.rewards.history[0]].sector, i);
    assert.equal(s.coins, [15, 35, 0, 100, 0, 0, 0, 0][i]);
    assert.deepEqual(s.feed, [i === 2 ? 3 : 0, i === 4 ? 2 : 0]);
    assert.equal(s.wildSeeds, i === 5 ? 2 : i === 6 ? 1 : 0);
    assert.equal(
      s.seeds.reduce((a, b) => a + b, 0),
      0,
    );
    assert.equal(s.collection.owned.length, i === 7 ? 1 : 0);
    assert(!drawPrize(s, () => roll));
    assert.deepEqual(restore(copySave(s), now).rewards, s.rewards);
  });
  const s = trialGarden(now);
  const before = s.coins;
  for (const [roll, coins, sector] of [
    [0.7, 48, 5],
    [0.8, 48, 6],
    [0.99, 60, 7],
  ]) {
    s.rewards.drawn = false;
    if (sector === 7)
      s.collection.owned = styles.filter((item) => item.group === 0).map((item) => item.id);
    const balance = s.coins;
    assert(drawPrize(s, () => roll));
    assert.equal(s.coins, balance + coins);
    const receipt = receipts[s.rewards.history[0]];
    assert.equal(receipt.sector, sector);
    assert.equal(receipt.amount, String(coins));
  }
  assert.equal(s.coins, before + 156);
  assert.deepEqual(restore(copySave(s), now).rewards, s.rewards);
  const garden = fresh(now);
  const flowers = styles.filter((item) => item.group === 0);
  for (const f of flowers) {
    const rolls = [0.99, 0];
    garden.rewards.drawn = false;
    assert(drawPrize(garden, () => rolls.shift()));
    assert(garden.collection.owned.includes(f.id));
    assert(receipts[garden.rewards.history[0]].label.includes(f.name));
  }
  assert(valid(garden));
});
test('only the info dialog shows probabilities and repeated demo taps never grant or spend anything', () => {
  let writes = 0,
    offers = 0;
  const labels = [];
  const paint = {
    box() {},
    image() {},
    text(label) {
      labels.push(label);
    },
  };
  const g = new Game(
    fresh(),
    {
      write: async () => {
        writes++;
        return true;
      },
    },
    {
      music() {},
      sound() {},
      ads: {
        available: true,
        offer: async () => {
          offers++;
        },
      },
    },
  );
  g.go('draw');
  g.save.rewards.drawn = true;
  g.save.rewards.history = [1];
  g.refresh = () => {};
  const before = copySave(g.save);
  const frame = () => {
    labels.length = 0;
    g.draw(paint, 650, 0.05, true);
  };
  const hit = (id) => g.hits.some((h) => h.id === id);
  frame();
  assert(!labels.some((v) => v.endsWith('%')));
  assert(hit('prize-info') && hit('demo-spin') && hit('demo-disc'));
  g.activate('prize-info');
  frame();
  assert(!hit('demo-disc'));
  assert.deepEqual(
    labels.filter((v) => v.endsWith('%')),
    prizes.map((p) => p.odds + '%'),
  );
  g.activate('dismiss-prizes');
  for (const id of ['demo-spin', 'demo-disc']) {
    frame();
    g.activate(id);
    g.activate(id);
    frame();
    assert(g.lottery.active);
    assert(labels.includes('本次空转不发放奖励'));
    assert(!hit('extra') && !hit('demo-spin'));
    for (let j = 0; j < 100; j++) frame();
    assert(!g.lottery.active);
    assert(labels.includes('空转结束 · 未发放奖励'));
    assert(hit('extra'));
    assert.deepEqual(g.save, before);
  }
  assert.equal(writes + offers, 0);
  g.go('journal');
  g.go('draw');
  frame();
  assert(labels.includes('获得 35 金币'));
});
test('video extra draw requires free draw, shares quota and ignores late or empty completion', async () => {
  const g = new Game(
    fresh(),
    { write: async () => true },
    {
      music() {},
      sound() {},
      ads: { available: true, offer: async () => ({ status: 'completed' }) },
    },
  );
  g.gift(true);
  await g.bonus();
  assert(!g.save.rewards.history.length);
  drawPrize(g.save);
  await g.bonus();
  assert.equal(g.save.rewards.history.length, 2);
  const balance = g.save.coins;
  g.gift(false);
  await g.bonus();
  assert.equal(g.save.coins, balance);
  g.save.claimed = 0;
  g.host.ads.offer = async () => undefined;
  await g.bonus();
  assert(!g.save.claimed);
  g.gift(false);
  g.host.ads.offer = async () => {
    renew(g.save, g.save.now + 86400000);
    return { status: 'completed' };
  };
  await g.bonus();
  assert.equal(g.save.coins, balance);
});
test('every sector stops at the top and closing or tapping twice never rerolls a prize', async () => {
  const clips = [],
    paint = { box() {}, image() {}, text() {} };
  const g = new Game(
    fresh(),
    { write: async () => true },
    { music() {}, sound: (id) => clips.push(id) },
  );
  g.go('draw');
  g.save.reduced = false;
  for (let i = 0; i < prizes.length; i++) {
    g.save.rewards.drawn = true;
    g.save.rewards.history = [i];
    g.lottery.start(g, i === 0 ? -1 : i - 1);
    const first = g.lottery.angle(0),
      last = g.lottery.angle(3.42);
    assert(last - first >= 1080);
    assert(Math.abs((last + centers[i]) / 360 - Math.round((last + centers[i]) / 360)) < 1e-6);
    for (let j = 0; j < 110; j++) g.draw(paint, 650, 0.05);
    assert(!g.lottery.active);
  }
  assert.equal(clips.filter((v) => v === 'magic').length, prizes.length);
  g.save.rewards.drawn = false;
  g.save.rewards.history = [];
  await Promise.all([g.spin(), g.spin()]);
  assert(g.lottery.active);
  assert.equal(g.save.rewards.history.length, 1);
  g.go('journal');
  g.go('draw');
  await g.spin();
  assert(!g.lottery.active);
  assert.equal(g.save.rewards.history.length, 1);
  g.save.reduced = true;
  g.lottery.start(g, -1);
  assert.equal(g.lottery.angle(0), g.lottery.angle(3));
});
test('a visitor may greet or circle, never give the pet a travel or feeding order', () => {
  const g = new Game(fresh(), { write: async () => true }, { music() {}, sound() {} });
  g.visitor = fresh();
  const commands = [];
  g.yard.kennel.byId = () => ({ order: (action) => commands.push(action) });
  for (const action of ['greet', 'circle', 'fetch', 'follow', 'thirsty', 'sleep', 'sit'])
    g.command(action);
  assert.deepEqual(commands, ['greet', 'circle']);
  g.togglePicking();
  assert(!g.followFruit);
  assert(!g.canOffer);
});
