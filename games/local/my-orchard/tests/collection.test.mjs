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
import { arrange, styles, byId } from '../creator/Collection.ts';
import { planting } from '../creator/Plantings.ts';
import { precipitation } from '../creator/Weather.ts';
import { Meadow } from '../creator/Meadow.ts';
import { Gallery } from '../creator/Gallery.ts';
import { postcard, readCard, shareFields } from '../creator/Invite.ts';
import { claimWeek, drawPrize, prizes } from '../creator/Rewards.ts';
import { centers } from '../creator/Wheel.ts';
import { Game } from '../creator/Game.ts';
import { mature, origin } from '../creator/Crops.ts';
import { scaffolds, detached } from '../creator/Botany.ts';
import { Surface, len, sub } from '../creator/Geometry.ts';
const now = new Date(2026, 11, 20, 12).valueOf();
test('every catalogue item previews in isolation, has bounded geometry and permanent ownership', () => {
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
    assert(arrange(s, id, 0));
    assert.equal(s.coins, 0);
    assert(!arrange(s, id, 0));
    assert(arrange(s, id, 0, true));
    assert(arrange(s, id, 0));
    assert(valid(s));
  }
  assert.equal(s.collection.owned.length, 142);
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
  assert(drawPrize(s, () => 0.8));
  assert.equal(s.feed[0], 3);
  assert(!drawPrize(s));
  assert(drawPrize(s, () => 0.99, true));
  assert(!drawPrize(s, () => 0.5, true));
  renew(s, now + 86400000);
  assert.equal(s.rewards.sold, 0);
  assert.equal(s.rewards.claimed, 0);
  assert(!s.rewards.drawn);
  assert(drawPrize(s, () => 0.49));
  assert.deepEqual(s.rewards.history, [1, 3, 2]);
  renew(s, now);
  assert(!drawPrize(s));
  assert(!claimWeek(s, 1));
});
test('all apples hang on short side spurs, with no reflective surface in a carried fruit', () => {
  const tree = mature(0, now, origin),
    { arms, sites } = scaffolds(tree);
  sites.forEach((site, i) => {
    assert(len(sub(site.attach, arms[i].tip)) > 0.06);
    assert(len(sub(site.spur, site.attach)) < 0.065);
    assert(site.center[1] < site.attach[1]);
    const mesh = detached(tree, i, now);
    const materials = mesh.colors.filter((_, k) => k % 4 === 3);
    assert(materials.includes(Surface.Velvet));
    assert(!materials.includes(Surface.Fruit));
  });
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
  for (let i = 0; i < 4; i++) {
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
  assert.equal(clips.filter((v) => v === 'magic').length, 4);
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
