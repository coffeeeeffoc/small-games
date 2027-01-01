import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game, clips } from '../creator/Game.ts';
import { Neighbors } from '../creator/Neighbors.ts';
import {
  fresh,
  copySave,
  restore,
  valid,
  asVisitor,
  enterGarden,
  openingPrice,
  previewGarden,
  plant,
  pick,
  sell,
  renew,
} from '../creator/Orchard.ts';
import { relocate, defaults } from '../creator/Climate.ts';
import {
  origin,
  columns,
  maxRows,
  mature,
  seedRoom,
  species,
  fruitValues,
} from '../creator/Crops.ts';
import { arrange } from '../creator/Collection.ts';
import {
  inventory,
  capacity,
  designs,
  draft,
  sets,
  stages,
  listPrice,
  quote,
  erected,
  stockItems,
  productBase,
  partBase,
} from '../creator/Joinery.ts';
import { plans } from '../creator/Builder.ts';
import {
  placementError,
  purchaseSupply,
  startWork,
  workStep,
  cancelWork,
  packPiece,
  relocatePiece,
  layerKey,
  layoutError,
  dryTime,
  dryFruit,
  collectDried,
  drawWell,
  wellRow,
} from '../creator/Construction.ts';
import { Workbench } from '../creator/Workbench.ts';
import { BenchScene, benchLens, onBench } from '../creator/BenchScene.ts';
import { SaveStore, storageBytes } from '../creator/SaveStore.ts';
import {
  avoidBuildings,
  floorHeight,
  physicalPieces,
  rise,
  screened,
} from '../creator/Walkways.ts';
import { estateStatus } from '../creator/Planner.ts';
import { drawBox, stamp, storeSketch, validBlueprint } from '../creator/Blueprint.ts';
import { relocateGroup, yardMarkers } from '../creator/Construction.ts';
import { walkOut } from '../creator/Walkways.ts';
import { BuildView, BuiltScene, baseOf } from '../creator/BuildView.ts';
import { project, ray, viewMatrix } from '../creator/Geometry.ts';
import {
  postcard,
  readCard,
  shareFields,
  publicCard,
  joinFields,
  pasted,
  yardKeys,
  clipboardCard,
} from '../creator/Invite.ts';

const now = Date.UTC(2026, 11, 15, 4);
const farm = (coins = 10000) => {
  const s = fresh(now);
  assert(relocate(s, 0));
  s.coins = coins;
  return s;
};
const piece = (k, x = 9, z = 9, r = 0, c = 0) => ({ k, x, z, r, c });
const cost = (s, items, m = 0) =>
  quote(
    items.map((p) => p.k),
    s.lot.stock,
    m,
  ).cost;
const start = (s, items, m = 0) => assert(startWork(s, items, m, cost(s, items, m)));
const reload = (s) => restore(JSON.parse(JSON.stringify(s)), s.now);
const unchanged = (s, fn) => {
  const before = JSON.stringify(s);
  assert.equal(fn(), false);
  assert.equal(JSON.stringify(s), before);
};

test('every design and preset has a cheaper raw recipe, a true intermediate price and an exact shelf price', () => {
  for (const { cells, name } of plans) {
    const price = [0, 1, 2].map((m) => listPrice(cells, m));
    assert(price[0] < price[1] && price[1] < price[2], name);
    assert.equal(
      price[2],
      cells.reduce((n, [, , k]) => n + stockItems[productBase + k].price, 0),
      name,
    );
    for (const m of [0, 1, 2]) {
      const bill = quote(
        cells.map((cell) => cell[2]),
        inventory(),
        m,
      );
      assert(
        bill.buy.every(
          (n, i) =>
            !n ||
            (m === 0
              ? i < partBase
              : m === 1
                ? i >= partBase && i < productBase
                : i >= productBase),
        ),
        name,
      );
    }
  }
  const s = farm(0);
  const deck = [piece(0)];
  assert.equal(cost(s, deck), 0);
  start(s, deck);
  assert.equal(s.lot.job.step, 0);
  assert(workStep(s, 0));
  assert(workStep(s, 1));
  for (let i = 0; i < 12; i++) assert(pick(s, i, () => 1));
  assert.equal(sell(s), 72);
  assert(cost(s, draft(sets[0].cells, 5, 5)) <= s.coins);
  assert(cost(s, draft(sets[1].cells, 5, 5)) <= s.coins);
});

test('all four rotations, three purchase routes, 28 individual components and eight independent preset layouts', () => {
  for (const { cells, name } of plans)
    for (let r = 0; r < 4; r++)
      for (const method of [0, 1, 2]) {
        const s = farm(),
          items = draft(cells, 11, 10, r, (r + 1) % 4);
        if (cells.length === 1 && designs[items[0].k].layer === 'roof')
          start(s, [piece(12, 11, 10)], 2);
        const count = s.lot.pieces.length,
          before = s.coins;
        const price = cost(s, items, method);
        assert.equal(placementError(s, items), '', name);
        start(s, items, method);
        assert.equal(s.coins, before - price, name);
        assert.equal(!s.lot.job, method === 2, name);
        while (s.lot.job) {
          const step = s.lot.job.step;
          assert(workStep(s, step));
          unchanged(s, () => workStep(s, step));
        }
        assert(valid(s), name);
        assert.equal(s.lot.pieces.length, count + cells.length, name);
        assert.equal(s.coins, before - price, name);
      }
});

test('stock, crafting, mixed ingredients and cancellation have a single debit and no duplication', () => {
  const s = farm(100);
  assert(purchaseSupply(s, 10, 1, true));
  assert.equal(s.coins, 100);
  assert.equal(s.lot.stock[0] + s.lot.stock[7], 0);
  unchanged(s, () => purchaseSupply(s, 10, 1, true));
  unchanged(s, () => purchaseSupply(s, 20, 1, true));
  for (const wrong of [-1, 0, 100, 1.5]) unchanged(s, () => purchaseSupply(s, 0, wrong));
  assert(purchaseSupply(s, 20, 1));
  const items = [piece(0, 3), piece(0, 4), piece(0, 5)];
  const bill = quote([0, 0, 0], s.lot.stock, 0);
  assert.equal(bill.take[20], 1);
  assert.equal(bill.take[10], 1);
  assert.equal(bill.cost, 7);
  const before = s.coins;
  unchanged(s, () => startWork(s, items, 0, 6));
  start(s, items);
  assert.equal(s.coins, before - 7);
  unchanged(s, () => startWork(s, items, 0, 7));
  assert(workStep(s, 0));
  assert(workStep(s, 1, 1));
  unchanged(s, () => workStep(s, 1, 1));
  unchanged(s, () => workStep(s, 1, 9));
  const resumed = reload(s);
  assert.deepEqual(erected(resumed.lot.job), [items[1]]);
  assert(cancelWork(resumed));
  unchanged(resumed, () => cancelWork(resumed));
  assert.equal(resumed.coins, s.coins);
  assert.equal(cost(resumed, items), 0);
  assert.deepEqual(resumed.lot.pieces, []);
  start(resumed, items);
  while (resumed.lot.job) assert(workStep(resumed, resumed.lot.job.step));
  assert(packPiece(resumed, 1));
  assert.equal(resumed.lot.stock[20], 1);
  start(resumed, [piece(0, 6)], 2);
  assert.equal(resumed.coins, s.coins);
  assert.equal(resumed.lot.stock[20], 0);
});

test('trees, reserved seed plots, flowers, protected entrances and shared edges work in both directions', () => {
  const s = farm();
  for (const [x, z] of [
    [-23, 2],
    [27, 9],
    [8, -19],
    [8, 23],
    [1, 3],
    [0, 0],
    [2, -1],
    [-20, 2],
    [6, -16],
    [2, 6],
  ]) {
    assert(placementError(s, [piece(17, x, z)]));
  }
  const a = piece(7, 3, 5, 0),
    b = piece(7, 3, 6, 2);
  assert.equal(layerKey(a), layerKey(b));
  assert.match(placementError(s, [a]), /入园/);
  assert.match(placementError(s, [b]), /入园/);
  assert.match(placementError(s, [piece(6, 0, 1, 2)]), /果树/);
  assert.match(placementError(s, [piece(8, 9, 7), piece(9, 9, 8, 2)]), /占用/);
  const same = [piece(0), piece(12), piece(14), piece(8), piece(9, 9, 9, 1), piece(17)];
  start(s, same, 2);
  unchanged(s, () => packPiece(s, 1));
  unchanged(s, () => relocatePiece(s, 1, piece(12, 7)));
  assert(packPiece(s, 2));
  assert(relocatePiece(s, 1, piece(12, 7)));
  assert.match(placementError(s, [piece(13)]), /屋架/);
  assert.match(placementError(s, [piece(12, 11), piece(27, 11)]), /露天/);
  assert(arrange(s, 1, 0));
  const flower = [piece(0, -1, 1)];
  assert.match(placementError(s, flower), /图鉴/);
  assert(arrange(s, 1, 0, true));
  start(s, flower);
  unchanged(s, () => arrange(s, 1, 0));
  assert(cancelWork(s));
  const reserved = [piece(0, 4, 0)];
  s.seeds[0] = seedRoom(s);
  assert.match(placementError(s, reserved), /树种/);
  s.seeds[0]--;
  start(s, reserved);
  unchanged(s, () => plant(s, 0, origin + 1));
  assert(cancelWork(s));
  assert(plant(s, 0, origin + 1));
  assert.match(placementError(s, reserved), /果树/);
});

test('old v2 destinations acquire separate stock. A real project upgrades the save and corrupted estates cannot import active assets', () => {
  const legacy = farm();
  assert(enterGarden(legacy, 2, 'coins'));
  delete legacy.buildGuide;
  delete legacy.lot;
  delete legacy.blueprints;
  delete legacy.estates[0].lot;
  const s = reload(legacy);
  assert.equal(s.version, 2);
  assert.notEqual(s.lot.stock, s.estates[0].lot.stock);
  const pieces = draft(sets[0].cells, 6, 10);
  start(s, pieces);
  assert.equal(s.version, 3);
  assert(workStep(s, 0));
  assert.equal(stages(s.lot.job)[1].label, '扎束编草');
  assert(workStep(s, 1));
  assert(workStep(s, 2, 0));
  const cloned = copySave(s);
  cloned.lot.job.built.push(1);
  cloned.lot.job.held[3] = 2;
  assert.deepEqual(s.lot.job.built, [0]);
  assert.equal(s.lot.job.held[3], 0);
  for (const corrupt of [
    (n) => delete n.lot,
    (n) => delete n.blueprints,
    (n) => delete n.climate,
    (n) => delete n.videos,
    (n) => delete n.estates[0].lot,
    (n) => delete n.estates[0].basket,
    (n) => delete n.estates[0].plots,
    (n) => (n.estates[0].coins = 4),
    (n) => (n.lot.stock[0] = -1),
    (n) => n.lot.job.held[7]++,
    (n) => (n.lot.job.built = [0, 0]),
    (n) => (n.lot.job.built = [2]),
    (n) => (n.lot.job.method = 2),
    (n) => (n.lot.job.step = 8),
    (n) => (n.lot.job.pieces[0].r = -1),
    (n) => (n.lot.job.pieces[0].k = 99),
    (n) => (n.lot.job.pieces[0].off = true),
  ]) {
    const broken = structuredClone(s);
    corrupt(broken);
    assert.throws(() => reload(broken));
  }
});

test('two parallel jobs, real-time drying, a sale and a visit share only the account wallet', () => {
  const a = farm();
  start(a, [piece(24)], 2);
  a.basket[0] = 3;
  assert(dryFruit(a, 0));
  unchanged(a, () => dryFruit(a, 0));
  unchanged(a, () => collectDried(a));
  unchanged(a, () => packPiece(a, 0));
  start(a, draft(sets[3].cells, -5, 10));
  assert(workStep(a, 0));
  assert.equal(stages(a.lot.job)[1].label, '制坯烧瓦');
  assert(workStep(a, 1));
  assert(workStep(a, 2, 2));
  const snapshot = structuredClone(a.lot);
  let coins = a.coins;
  const view = previewGarden(a, 1);
  view.lot.stock[0] = 77;
  view.coins++;
  assert.equal(a.coins, coins);
  assert(enterGarden(a, 1, 'coins'));
  coins -= openingPrice;
  assert.equal(a.coins, coins);
  assert.equal(a.lot.stock[0], 2);
  assert(!a.lot.drying.length && !a.lot.job);
  assert(pick(a, 1, () => 1));
  coins += sell(a);
  assert(purchaseSupply(a, 3, 2));
  coins -= 6;
  start(a, [piece(0)]);
  assert.equal(a.coins, coins);
  const b = reload(a);
  renew(b, now + dryTime);
  assert(enterGarden(b, 0, 'visit'));
  assert.deepEqual(b.lot, snapshot);
  assert.equal(coins, b.coins);
  assert(collectDried(b));
  coins += 5 * fruitValues[0];
  unchanged(b, () => collectDried(b));
  assert(enterGarden(b, 1, 'visit'));
  assert.equal(b.lot.stock[3], 2);
  assert.equal(b.lot.job.step, 0);
  assert.equal(b.coins, coins);
  assert.equal(reload(b).coins, coins);
});

test('well irrigates just the nearest row that needs watering; a guest cannot take any action', () => {
  const s = farm();
  start(s, [piece(21, 5, 1)], 2);
  s.seeds[0] = 3;
  for (const i of [origin + 1, origin + 3, origin + columns]) assert(plant(s, 0, i));
  assert.deepEqual(wellRow(s, s.lot.pieces[0]), [origin + 1, origin + 3]);
  assert(drawWell(s, 0));
  assert.equal(s.rewards.watered, 2);
  assert.equal(s.plots[origin + columns].wateredAt, 0);
  const visitor = asVisitor(copySave(s));
  for (const action of [
    () => drawWell(visitor, 0),
    () => purchaseSupply(visitor, 0, 1),
    () => packPiece(visitor, 0),
    () => startWork(visitor, [piece(0)], 0, 0),
    () => enterGarden(visitor, 1, 'coins'),
  ]) {
    unchanged(visitor, action);
  }
  assert(drawWell(s, 0));
  unchanged(s, () => drawWell(s, 0));
  assert.equal(reload(s).rewards.watered, 3);
});

test('staged flooring clears the meadow, and moving or removing it restores ground and collision', () => {
  const s = farm();
  const yard = new BuiltScene(),
    v = new BuildView();
  const floor = piece(1, 8, 6);
  const pos = baseOf(floor);
  start(s, [floor, piece(12, 8, 6)]);
  assert.equal(rise(yard.footprint(s.lot), pos), 0);
  assert(workStep(s, 0));
  assert(workStep(s, 1));
  assert(workStep(s, 2));
  const built = yard.footprint(s.lot);
  assert.equal(yard.footprint(s.lot), built);
  assert(rise(built, pos) > 0);
  assert(workStep(s, 3));
  assert(relocatePiece(s, 0, piece(1, 9, 6)));
  assert.equal(rise(yard.footprint(s.lot), pos), 0);
  assert(rise(s.lot.pieces, [10.8, 0, 7.2]) > 0);
  assert(packPiece(s, 0));
  assert.equal(rise(s.lot.pieces, [10.8, 0, 7.2]), 0);
  for (const overhead of [true, false])
    for (const yaw of [-0.27, 0.5, 1.55, 3.5]) {
      v.yaw = yaw;
      v.overhead = overhead;
      v.aim([floor]);
      const pt = project(v.lens(390, 844), pos);
      assert.deepEqual(v.ground(pt.x, pt.y), { x: 8, z: 6 });
    }
  const a = [0, 1.6, 4],
    b = [0, 0.5, 1.8];
  const wall = [piece(7, 0, 2)],
    arch = [piece(10, 0, 2)];
  assert(screened(wall, a, b) && screened(wall, b, a));
  assert(!screened(arch, a, b));
  assert(!screened([piece(6, 0, 2)], a, [0, 1.7, 1.8]));
  assert.notDeepEqual(avoidBuildings([0, 0, 3.1], wall, 0.34), [0, 0, 3.1]);
  assert.deepEqual(avoidBuildings([0, 0, 3.1], arch, 0.34), [0, 0, 3.1]);
});

test('eight fully planted orchards with a full set of built fixtures each are within the native storage ceiling', () => {
  const s = farm(1000000);
  for (const region of defaults.regions) {
    if (region.id) assert(enterGarden(s, region.id, 'coins'));
    s.plots = Array.from({ length: maxRows * columns }, (_, i) =>
      mature(i % species.length, s.now, i),
    );
    const items = [];
    for (let x = -19; x <= 25 && items.length < capacity; x++)
      for (let z = -15; z < 33 && items.length < capacity; z++) {
        const p = { ...piece(19, x, z, 3, 3), off: true };
        if (!layoutError(s, [p])) items.push(p);
      }
    assert.equal(items.length, capacity);
    start(s, items, 2);
    assert.match(placementError(s, [piece(0)]), /最多/);
    s.lot.stock.fill(9999);
  }
  assert.equal(s.estates.length, 7);
  const sample = Array.from({ length: 64 }, (_, i) => piece(2, i >> 3, i % 8, 3, 2));
  for (let j = 0; j < 6; j++) assert(storeSketch(s, j, sample));
  const bytes = storageBytes(JSON.stringify(s));
  console.log('FULL_ORCHARDS_WITH_BUILDINGS_BYTES', bytes);
  assert(bytes < 768 * 1024);
  assert(JSON.stringify(s).length < 496 * 1024);
  assert.equal(reload(s).estates[6].lot.pieces.length, capacity);
  const code = postcard(s);
  const fields = shareFields(code);
  const link = 'https://example.test/?' + new URLSearchParams(fields);
  assert(link.length < 2048);
  assert.deepEqual(
    yardKeys.map((k) => fields[k].length),
    [244, 244, 244, 232],
  );
  assert.equal(pasted(link), code);
  const nativeCopy = clipboardCard(code);
  assert.equal(pasted(nativeCopy), code);
  const oldReader = new URLSearchParams(nativeCopy);
  assert.equal(
    joinFields(oldReader.get('visit'), oldReader.get('grove'), oldReader.get('cultivars')),
    postcard(s, false),
  );
  assert.equal(clipboardCard(postcard(s, false)), postcard(s, false));
  assert.equal(
    joinFields(
      fields.visit,
      fields.grove,
      fields.cultivars,
      yardKeys.map((k) => fields[k]),
    ),
    code,
  );
  const guest = readCard(code, now);
  assert.deepEqual(guest.lot.pieces, s.lot.pieces);
  assert.equal(guest.estates.length, 0);
  assert(guest.blueprints.every((plan) => plan === null));
  assert(guest.lot.stock.every((n) => !n));
  assert.equal(postcard(guest), code);
  assert(!packPiece(guest, 0));
  assert.equal(readCard(postcard(s, false), now).lot.pieces.length, 0);
  for (const bad of [
    link + '&yard=AAAAAAAA',
    link.slice(0, -4),
    link.replace('&yard2=', '&broken='),
    link.replace('&yard=', '&yard=.'),
    link + '&yard4=AAAA',
    link + '&visit=anything',
  ]) {
    assert.equal(readCard(pasted(bad), now), null);
  }
  assert.equal(readCard(joinFields(code), now), null);
  // A live batch is larger than a switch. Keep the most demanding case in
  // budget too, including the six full drawings.
  for (const plot of [s, ...s.estates]) {
    plot.lot.pieces = plot.lot.pieces.map(({ x, z, r, c }) => ({ x, z, r, c, k: 24 }));
    plot.lot.drying = plot.lot.pieces.map((_, rack) => ({
      rack,
      kind: 29,
      until: s.now + dryTime,
    }));
  }
  assert(valid(s));
  const packed = JSON.stringify(s);
  console.log('FULL_ORCHARDS_WITH_BATCHES_BYTES', storageBytes(packed));
  assert(storageBytes(packed) < 768 * 1024 && packed.length < 496 * 1024);
  assert.equal(reload(s).estates[4].lot.drying.length, capacity);
});

test('only the finished appearance is shared, never the wallet, reserved sites or the drying timer', () => {
  const s = farm();
  start(s, [piece(12), piece(13), piece(24), piece(0)], 2);
  const code = postcard(s);
  start(s, [piece(1, 10)]);
  s.basket[0] = 3;
  assert(dryFruit(s, 0));
  s.coins = 13;
  assert.equal(postcard(s), code);
  const visit = readCard(code, now);
  assert.deepEqual(visit.lot.pieces, s.lot.pieces);
  assert.deepEqual(visit.lot.drying, []);
  assert.equal(visit.lot.job, null);
  const { yard } = publicCard(code);
  s.outfit = 1;
  assert(!readCard(postcard(s, false) + '.' + yard, now));
});

test('an explicit coin purchase cannot become a video, an unavailable video cannot debit, and a failed durable write leaves everything intact', async () => {
  const s = farm();
  renew(s);
  let offers = 0,
    writes = 0,
    accept = false;
  const ads = {
    available: false,
    async offer() {
      offers++;
      return { status: 'completed' };
    },
  };
  const store = {
    async write(next) {
      writes++;
      assert(valid(next));
      return accept;
    },
  };
  const g = new Game(s, store, { sound() {}, music() {}, ads });
  g.go('city');
  g.planner.previewCity = 1;
  await g.enterRegion(1, 'video');
  assert.equal(writes, 0);
  assert.equal(s.coins, 10000);
  ads.available = true;
  await g.enterRegion(1, 'coins');
  assert.equal(offers, 0);
  assert.equal(s.climate.city, 0);
  assert.equal(writes, 1);
  await g.trade(
    (n) => purchaseSupply(n, 0, 1),
    () => assert.fail('no receipt on quota error'),
    true,
  );
  assert.equal(s.lot.stock[0], 2);
  assert.equal(s.coins, 10000);
  accept = true;
  await g.enterRegion(1, 'coins');
  assert.equal(s.climate.city, 1);
  assert.equal(offers, 0);
  assert.equal(s.coins, 10000 - openingPrice);
});

test('a delayed save serializes two taps on the same job; trial purchases never touch the regular save', async () => {
  const s = farm();
  renew(s);
  let done,
    writes = 0;
  const g = new Game(
    s,
    {
      write: async () => {
        writes++;
        return new Promise((r) => {
          done = r;
        });
      },
    },
    { sound() {}, music() {} },
  );
  const items = [piece(8, 4, 9)];
  const payment = cost(s, items);
  const begin = () =>
    g.trade(
      (n) => startWork(n, items, 0, payment),
      () => {},
      true,
    );
  const first = begin();
  await begin();
  assert.equal(writes, 1);
  assert.equal(s.coins, 10000);
  done(true);
  await first;
  assert.equal(s.coins, 10000 - payment);
  assert(s.lot.job);
  const before = structuredClone(s);
  g.trial = true;
  g.save = copySave(s);
  await g.trade(
    (n) => cancelWork(n),
    () => {},
    true,
  );
  assert.equal(g.save.lot.job, null);
  assert.deepEqual(s, before);
  assert.equal(writes, 1);
});

test('partially fitted walls block footsteps and sight until dismantled, leaving the arch passable', () => {
  const s = farm();
  const pieces = [piece(0, 0, 2), piece(7, 0, 2), piece(10, -1, 2), piece(17, -1, 1)];
  start(s, pieces, 1);
  assert(workStep(s, 0));
  const floor = physicalPieces(s.lot);
  assert(rise(floor, [0, 0, 2.4]) > 0);
  const eye = [0, 1.55, 4],
    apple = [0, 0.5, 1.8];
  assert(!screened(floor, eye, apple));
  assert(workStep(s, 1, 0));
  const wall = physicalPieces(s.lot);
  assert(screened(wall, eye, apple));
  assert.notDeepEqual(avoidBuildings([0, 0, 3.1], wall, 0.3), [0, 0, 3.1]);
  assert(!publicCard(postcard(s)).yard);
  assert(workStep(s, 1, 1));
  const resumed = reload(s);
  const arch = physicalPieces(resumed.lot);
  assert.equal(arch.length, 3);
  assert.equal(new BuiltScene().footprint(resumed.lot), arch);
  assert.deepEqual(avoidBuildings([-1.2, 0, 3], arch, 0.3), [-1.2, 0, 3]);
  assert(cancelWork(resumed));
  assert(!screened(physicalPieces(resumed.lot), eye, apple));
  assert.equal(rise(physicalPieces(resumed.lot), [0, 0, 2.4]), 0);
});

test('mixed raw bills omit ready components and keep separate wood, cloth, tile and mortar activities across reload', () => {
  const s = farm();
  const items = [piece(1), piece(12), piece(14), piece(19)];
  start(s, items);
  assert.deepEqual(
    stages(s.lot.job)
      .filter((t) => !!t.batch)
      .map((t) => t.label),
    ['锯木下料', '缝制篷布', '制坯烧瓦', '拌砂浆'],
  );
  assert(workStep(s, 0));
  const a = reload(s);
  assert.equal(stages(a.lot.job)[a.lot.job.step].label, '缝制篷布');
  assert(purchaseSupply(a, 18, 1));
  assert(purchaseSupply(a, 17, 1));
  assert.equal(stages(a.lot.job).length, 8);
  assert(cancelWork(a));
  start(a, items);
  assert.deepEqual(
    stages(a.lot.job)
      .filter((t) => !!t.batch)
      .map((t) => t.label),
    ['锯木下料', '拌砂浆'],
  );
});

test('world cards surface ready produce and building steps without changing the parked orchard', () => {
  const s = farm();
  start(s, [piece(24)], 2);
  s.basket[0] = 3;
  assert(dryFruit(s, 0));
  start(s, [piece(0, 5, 4)]);
  assert(enterGarden(s, 1, 'coins'));
  const plot = s.estates[0],
    before = JSON.stringify(plot);
  assert.match(estateStatus(plot, now), /晾晒/);
  assert.match(estateStatus(plot, now + dryTime), /果干可收/);
  assert.match(estateStatus(plot, now + dryTime * 8640), /果干可收/);
  assert.equal(JSON.stringify(plot), before);
  plot.lot.drying = [];
  assert.match(estateStatus(plot, now), /1 棵可摘 · 施工 1\/2/);
});

test('a multi-colour house can be redrawn in another orchard, with its own stock, paint, wallet and private drawing', () => {
  const a = farm();
  const items = draft(sets[3].cells, 6, 10).map((p, i) => ({ ...p, c: i % 4 }));
  start(a, items, 2);
  const selected = drawBox(a.lot.pieces, { x: 7, z: 11 }, { x: 6, z: 10 });
  assert(!selected.error);
  assert.equal(selected.ids.length, 22);
  const code = postcard(a);
  assert(storeSketch(a, 0, selected.sketch));
  assert.equal(postcard(a), code);
  assert.deepEqual(stamp(a.blueprints[0], 6, 10, 0), items);
  const s = reload(a);
  assert.deepEqual(s.blueprints[0], a.blueprints[0]);
  assert(enterGarden(s, 2, 'coins'));
  const price = s.coins,
    blueprint = s.blueprints[0];
  const next = stamp(blueprint, 9, 11, 1);
  assert.equal(cost(s, next, 0), listPrice(sets[3].cells, 0) - 7);
  const total = cost(s, next, 0);
  start(s, next, 0);
  while (s.lot.job) assert(workStep(s, s.lot.job.step));
  assert.equal(s.coins, price - total);
  assert.equal(s.lot.pieces.length, 22);
  const colour = s.lot.pieces[1].c;
  s.lot.pieces[1].c = (colour + 1) % 4;
  assert.equal(s.blueprints[0][1].c, colour);
  assert(enterGarden(s, 0, 'visit'));
  assert.deepEqual(s.lot.pieces, items);
  assert.equal(s.coins, price - total);
  const clone = copySave(s);
  assert(storeSketch(clone, 0, null));
  assert.equal(s.blueprints[0].length, 22);
  assert(!storeSketch(asVisitor(clone), 0, selected.sketch));
  assert(!storeSketch(s, 6, selected.sketch));
  assert(!storeSketch(s, 2, []));
  assert(!storeSketch(s, 1, [piece(3, 0, 8)]));
  assert(!storeSketch(s, 1, [piece(13, 0, 0)]));
  assert(!storeSketch(s, 1, [{ ...piece(19, 0, 0), off: true }]));
  assert(!validBlueprint([piece(0, 0, 0), piece(1, 0, 0)]));
  assert(!validBlueprint(Array.from({ length: 65 }, (_, i) => piece(0, i % 8, i >> 3))));
  for (const value of [[[]], false, [null], Array(6).fill([null])]) {
    assert.throws(() => restore({ ...s, blueprints: value }, now));
  }
});

test('a boundary selected from either face moves along with the house, and a blocked group move is atomic', () => {
  const s = farm();
  const floor = piece(2, 8, 7),
    wall = piece(7, 8, 8, 2),
    light = { ...piece(19, 8, 7), off: true };
  start(s, [floor, wall, light, piece(24, 6, 7)], 2);
  s.basket[0] = 3;
  assert(dryFruit(s, 0));
  const box = drawBox(s.lot.pieces, floor, floor);
  assert.equal(box.error, '');
  assert.deepEqual(box.ids, [0, 1, 2]);
  assert.equal(layerKey(box.items[1]), layerKey(wall));
  assert.deepEqual(stamp(box.sketch, floor.x, floor.z, 0)[1], wall);
  assert(storeSketch(s, 0, box.sketch));
  assert.deepEqual(stamp(reload(s).blueprints[0], floor.x, floor.z, 0)[1], wall);
  assert(!validBlueprint([{ ...piece(0, 0, 0), outside: true }]));
  const g = new Game(s, { write: async () => true }, { sound() {}, music() {} });
  g.builder.frame(g);
  const lens = g.builder.view.lens(390, 844);
  const pt = project(lens, baseOf(floor));
  g.builder.touch(g, pt.x, pt.y);
  assert.deepEqual(g.builder.selection.ids, [0, 1, 2]);
  g.builder.moveBox(g);
  assert.deepEqual(g.builder.view.preview, [floor, wall, light]);
  g.builder.r = 1;
  g.builder.update(g);
  assert.equal(g.builder.view.preview[1].r, 3);
  assert(g.builder.view.preview[2].off);
  g.builder.edit(g, 2);
  g.builder.move(g);
  assert.deepEqual(g.builder.view.preview, [light]);
  assert(box.sketch.every((p) => !('off' in p)));
  assert(drawBox(s.lot.pieces, floor, { x: 16, z: 7 }).error);
  unchanged(s, () => relocateGroup(s, box.ids, stamp(box.sketch, 0, 0, 0)));
  unchanged(s, () => relocateGroup(s, [0, 1, 1], stamp(box.sketch, 10, 8, 0)));
  const purse = s.coins;
  const moved = stamp(box.sketch, 10, 8, 1, 0);
  assert(relocateGroup(s, box.ids, moved));
  assert.equal(s.lot.pieces[2].off, true);
  assert.equal(s.lot.pieces[1].r, 3);
  assert.equal(s.lot.pieces[0].c, 0);
  assert.equal(s.coins, purse);
  assert.equal(s.lot.drying[0].until, now + dryTime);
  assert.deepEqual(reload(s).lot, s.lot);
});

test('a real store reopens separate worksites, shares one purse and rejects an older window writing its copy', async () => {
  const records = new Map();
  const sdk = {
    getStorageSync: (key) => records.get(key) ?? '',
    setStorageSync: (key, value) => records.set(key, value),
  };
  const first = new SaveStore(sdk);
  await first.open();
  const s = farm(3000);
  renew(s);
  start(s, [piece(0), piece(24)]);
  const bill = s.coins;
  assert(workStep(s, 0));
  assert(await first.write(s));
  const second = new SaveStore(sdk);
  const other = await second.open();
  assert.deepEqual(other.lot, s.lot);
  assert(enterGarden(other, 1, 'coins'));
  assert.equal(other.coins, bill - openingPrice);
  assert(purchaseSupply(other, 3, 2));
  const price = stockItems[3].price * 2;
  assert.equal(other.lot.stock[3], 2);
  assert(await second.write(other));
  assert(!(await first.write(s)));
  assert(first.conflict);
  const third = new SaveStore(sdk),
    loaded = await third.open();
  assert.equal(loaded.climate.city, 1);
  assert(enterGarden(loaded, 0, 'visit'));
  assert.deepEqual(loaded.lot, s.lot);
  assert.equal(loaded.coins, bill - openingPrice - price);
  while (loaded.lot.job) assert(workStep(loaded, loaded.lot.job.step));
  assert.equal(loaded.lot.pieces.length, 2);
  assert(enterGarden(loaded, 1, 'visit'));
  assert.equal(loaded.lot.pieces.length, 0);
  assert.equal(loaded.lot.stock[3], 2);
  assert.equal(loaded.coins, bill - openingPrice - price);
  assert(await third.write(loaded));
  assert.equal((await new SaveStore(sdk).open()).coins, loaded.coins);
});

test('a wall blocks the cabin tap as well as its HUD label and a seated visitor cannot change scenes', () => {
  const s = farm(),
    g = new Game(s, { write: async () => true }, { sound() {}, music() {} });
  g.camera.view = { eye: [7.45, 1.45, -12], yaw: 0, pitch: 0, width: 390, height: 844, fov: 1.08 };
  assert(g.cabinDoor());
  start(s, [piece(7, 6, -12)], 2);
  assert(!g.cabinDoor());
  assert(!g.countryTap(195, 422));
  assert(packPiece(s, 0));
  assert(g.cabinDoor());
  g.camera.sitting = true;
  assert(!g.countryTap(195, 422));
  assert.equal(g.camera.area, 'orchard');
});

test('pressing the same tile twice never fills a row; stitching, mixing and full saw strokes have distinct gestures', () => {
  const saw = new Workbench();
  saw.begin('锯木下料', 87, 0);
  for (let i = 0; i < 80; i++) saw.drag(87 + (i % 2) * 7, 0);
  assert.equal(saw.effort, 0);
  saw.drag(307, 0);
  assert(saw.effort > 0 && saw.effort < 1);
  saw.drag(80, 0);
  assert.equal(saw.effort, 1);
  for (const [label, n] of [
    ['制坯烧瓦', 9],
    ['缝制篷布', 19],
    ['扎束编草', 6],
  ]) {
    const bench = new Workbench();
    bench.begin(label, bench.hand, 0);
    bench.begin(label, bench.hand, 0);
    assert.equal(bench.effort, 1 / n);
    bench.drag(315, 0);
    assert.equal(bench.pressed.size, n);
    assert.equal(bench.effort, 1);
  }
  const cement = new Workbench();
  cement.begin('拌砂浆', 214, 0);
  for (let i = 0; i < 21; i++) cement.drag(195 + 90 * Math.cos(i * 0.4), 20 * Math.sin(i * 0.4));
  assert.equal(cement.effort, 1);
  const s = farm();
  start(s, [piece(4), piece(19)]);
  const steps = stages(s.lot.job);
  assert.deepEqual(
    steps.filter((x) => x.batch).map((x) => x.label),
    ['锯木下料', '扎束编草', '缝制篷布'],
  );
});

test('hand tools and every completed stitch, knot, tile or mix stay on the projected worktop', () => {
  const scene = new BenchScene();
  for (const [action, results] of [
    ['锯木下料', 0],
    ['拌砂浆', 1],
    ['扎束编草', 6],
    ['缝制篷布', 19],
    ['制坯烧瓦', 9],
  ]) {
    const bench = new Workbench();
    bench.begin(action, 70, 0);
    bench.drag(315, 12);
    bench.drag(70, -14);
    assert.equal(bench.effort, 1);
    const models = scene.draw(bench);
    assert.equal(models.length, 3 + results, action);
    for (const { mesh, pos, scale, yaw } of models.slice(2)) {
      assert([...pos, ...scale, yaw].every(Number.isFinite));
      assert(mesh.positions.length > 0 && mesh.positions.every(Number.isFinite));
      const low = Math.min(...mesh.positions.filter((_, i) => i % 3 === 1));
      assert(pos[1] + low * scale[1] > 0.8, action);
    }
  }
  for (const [w, h] of [
    [320, 568],
    [390, 600],
    [390, 844],
    [390, 952],
  ]) {
    const { x, y, span } = onBench(benchLens(w, h));
    assert(Math.abs(x) < 1 && y > h * 0.37 && y < h * 0.46);
    assert(span > w * 0.22 && span < w * 0.31);
  }
});

test('material sounds depend on work done, rate-limit long strokes, and respect mute', () => {
  const s = farm(),
    heard = [];
  renew(s);
  const g = new Game(
    s,
    { write: async () => true },
    { sound: (clip) => heard.push(clip), music() {} },
  );
  const b = g.builder;
  const sounds = new Set(['knock']);
  for (const label of ['锯木下料', '扎束编草', '缝制篷布', '制坯烧瓦', '拌砂浆']) {
    b.bench.begin(label, 75, 0);
    sounds.add(b.bench.sound);
  }
  assert.equal(sounds.size, 6);
  for (const id of sounds) assert(clips.includes(id));
  start(s, [piece(0)]);
  s.sound = true;
  b.resume(g);
  const y = g.h - 130;
  assert(b.grab(g, 1, 76, y));
  b.stroke(g, 1, 78, y);
  assert.deepEqual(heard, []);
  for (let x = 79; x <= 310; x++) b.stroke(g, 1, x, y);
  assert.deepEqual(heard, ['saw']);
  g.clock += 0.3;
  s.sound = false;
  b.stroke(g, 1, 145, y);
  assert.deepEqual(heard, ['saw']);
  b.cancel(1);
  assert.equal(s.lot.job.step, 0);
});

test('light selects only three nearby active fixtures and a preview moves the light with the model', () => {
  const s = farm();
  const lamps = [piece(19), piece(19, 10), piece(27, 11), piece(19, 12), piece(19, 13)];
  start(s, lamps, 2);
  const view = new BuildView();
  const scene = new BuiltScene();
  view.focusPoint = baseOf(lamps[0]);
  const lens = view.lens(390, 844);
  const lights = (t) => scene.lights(s.lot, lens, t, view);
  assert.equal(lights(0).length, 3);
  assert.equal(lights(0)[0][0], view.focusPoint[0]);
  assert.notEqual(lights(1)[2][3], lights(0)[2][3]);
  s.lot.pieces[0].off = true;
  assert.equal(lights(0)[0][0], baseOf(lamps[1])[0]);
  view.omit = [1];
  view.preview = [piece(19, 8)];
  assert.equal(lights(0)[0][0], baseOf(view.preview[0])[0]);
  view.focusPoint = [-20, 0, -18];
  assert.equal(lights(0).length, 0);
});

test('two racks can dry different harvests independently and carry them through editing, refunds and park/reload', () => {
  const s = farm();
  start(s, [piece(24, 5), piece(24, 7), piece(24, 8), piece(24, 9)], 2);
  s.basket[0] = 9;
  s.basket[2] = 3;
  assert(dryFruit(s, 0, 1));
  const startTime = s.now;
  s.now += 40000;
  assert(dryFruit(s, 2, 2));
  unchanged(s, () => dryFruit(s, 0, 1));
  unchanged(s, () => dryFruit(s, 0, 8));
  unchanged(s, () => packPiece(s, 1));
  assert(relocatePiece(s, 2, piece(24, 11, 9, 1, 2)));
  assert(packPiece(s, 0));
  assert.deepEqual(
    s.lot.drying.map((b) => b.rack),
    [0, 1],
  );
  const bad = copySave(s);
  bad.lot.drying[1].rack = 0;
  assert(!valid(bad));
  assert(enterGarden(s, 1, 'coins'));
  assert.equal(s.lot.drying.length, 0);
  const back = reload(s);
  assert(enterGarden(back, 0, 'visit'));
  assert.equal(back.lot.pieces[1].x, 11);
  const previous = back.coins;
  back.now = startTime + dryTime;
  unchanged(back, () => collectDried(back, 1));
  assert(collectDried(back, 0));
  assert.equal(back.coins, previous + fruitValues[0] * 5);
  unchanged(back, () => collectDried(back, 0));
  assert(dryFruit(back, 0, 0));
  back.now += 40000;
  assert(collectDried(back, 1));
  assert.equal(back.coins, previous + (fruitValues[0] + fruitValues[2]) * 5);
  assert(packPiece(back, 1));
  assert.deepEqual(reload(back).lot.drying, [{ rack: 0, kind: 0, until: startTime + dryTime * 2 }]);
});

test('a move previews only the right tray, with a different mesh for each opening and collection state', () => {
  const s = farm();
  start(s, [piece(24, 5), piece(24, 7)], 2);
  s.basket[0] = 3;
  assert(dryFruit(s, 0, 1));
  const scene = new BuiltScene(),
    view = new BuildView();
  view.aim(s.lot.pieces);
  const lens = view.lens(390, 844);
  view.grid = false;
  const tray = () => {
    const models = scene
      .draw(s.lot, lens, () => true, view, s.now)
      .filter((m) => m.mesh.texture === 'solid');
    assert.equal(models.length, 1);
    return models[0];
  };
  const raw = tray();
  assert.equal(raw.pos[0], baseOf(s.lot.pieces[1])[0]);
  s.now += dryTime;
  assert.notEqual(tray().mesh, raw.mesh);
  const to = piece(24, 8);
  view.preview = [to];
  view.omit = [1];
  const moved = scene.draw(s.lot, lens, () => true, view, s.now);
  assert(
    moved.some(
      (m) =>
        m.pos[0] === baseOf(to)[0] && m.mesh.texture === 'solid' && m.mesh.positions.length > 500,
    ),
  );
});

test('a pet or harvest close-up cuts through only the foreground wall, leaving collision and walking intact', () => {
  const s = farm();
  const front = piece(7),
    back = piece(7, 9, 9, 2);
  start(s, [piece(0), front, back], 2);
  const scene = new BuiltScene(),
    view = new BuildView();
  view.aim(s.lot.pieces);
  const lens = view.lens(390, 844);
  const [x, , z] = baseOf(front);
  lens.eye = [x, 1.4, z + 2.6];
  const target = [x, 0.57, z];
  const draw = (subject) => scene.draw(s.lot, lens, () => true, undefined, s.now, subject);
  const full = draw();
  const cut = draw(target);
  assert(cut.length > 0 && cut.length < full.length);
  assert.equal(draw([x, 0.57, z + 1.2]).length, full.length);
  assert.equal(draw([x, 0.57, z - 1.2]).length, 2 * cut.length - full.length);
  assert(screened(s.lot.pieces, lens.eye, target));
  assert.equal(draw().length, full.length);
});

test('walls may enclose the perimeter but a player walks out through an arch or returns outside a sealed pen', () => {
  const s = farm();
  const border = [
    piece(7, 26, 9, 1),
    piece(8, -22, 9, 3),
    piece(6, 10, 22, 0),
    piece(7, 11, -18, 2),
  ];
  start(s, border, 2);
  assert.equal(readCard(postcard(s)).lot.pieces.length, 4);
  const walls = [0, 1, 2, 3].map((r) => piece(7, 9, 9, r));
  const center = baseOf(walls[0]);
  const gate = walls.map((p, i) => (i ? { ...p } : { ...p, k: 10 }));
  assert.equal(walkOut(gate, s.plots.length)(center), center);
  const safe = walkOut(walls, s.plots.length)(center);
  assert.notDeepEqual(safe, center);
  assert(Math.abs(Math.hypot(safe[0] - center[0], safe[2] - center[2]) - 1.2) < 0.001);
  const g = new Game(s, { write: async () => true }, { music() {}, sound() {} });
  start(s, walls, 2);
  g.camera.feet = center;
  g.builder.close(g);
  assert.notDeepEqual(g.camera.feet, center);
});

test('off-grid buildings have map addresses separate from planting, the active project and the visitor view', () => {
  const s = farm();
  const n = seedRoom(s);
  start(s, [piece(10, 9, 9), piece(19, 26, 21)], 2);
  assert.equal(seedRoom(s), n);
  const here = origin + 2 + 2 * columns;
  const map = yardMarkers(s);
  assert.equal(map.get(here).piece, 0);
  assert.equal(map.size, 2);
  start(s, [piece(0, 8, 8)], 2);
  assert.equal(yardMarkers(s).get(here).piece, 2);
  start(s, [piece(7, 7, 7)]);
  assert.deepEqual(yardMarkers(s).get(here), { piece: 2, work: true });
  const g = new Game(s, { write: async () => true }, { sound() {}, music() {} });
  g.builder.locate(g, here, false);
  assert.equal(g.page, 'play');
  g.builder.locate(g, here, true);
  assert.equal(g.page, 'build');
  assert.equal(g.builder.mode, 'work');
  assert.equal(yardMarkers(readCard(postcard(s))).get(here).work, false);
});

test('a saved unpaid plan is a per-save, per-garden snapshot with a fresh quote, including after visiting the stock counter', () => {
  const s = farm();
  const g = new Game(s, { write: async () => true }, { music() {}, sound() {} });
  const b = g.builder;
  b.choose(g, 7);
  Object.assign(b, { x: 9, z: 8, c: 3, r: 1, count: 3, width: 2, method: 1 });
  b.update(g, true);
  const batch = structuredClone(b.view.preview);
  assert.equal(b.view.error, '');
  const original = b.bill(s).cost;
  b.show(g, 'bill');
  b.earn(g);
  assert(b.canResume(s));
  assert(!b.canResume(copySave(s)));
  assert(enterGarden(s, 1, 'coins'));
  g.home();
  assert(!b.canResume(s));
  b.choose(g, 24);
  b.show(g, 'bill');
  b.earn(g);
  assert(b.canResume(s));
  assert(enterGarden(s, 0, 'visit'));
  g.home();
  g.go('shop');
  b.market(g);
  assert(purchaseSupply(s, 10, 2));
  b.close(g);
  g.play();
  b.enter(g);
  assert.equal(b.screen, 'bill');
  assert.equal(b.method, 1);
  assert.deepEqual(b.view.preview, batch);
  assert(b.bill(s).cost < original);
  assert(!b.canResume(s));
  assert(enterGarden(s, 1, 'visit'));
  g.home();
  b.enter(g);
  assert.equal(b.recipe, 24);
});

test('a retired destination and a legacy single tray are retained without minting a rack or a sale', async () => {
  const s = farm();
  renew(s, Date.now());
  start(s, [piece(1), piece(24)], 2);
  const until = s.now + dryTime;
  assert(enterGarden(s, 1, 'coins'));
  const old = structuredClone(s);
  old.lot.drying = null;
  old.estates[0].lot.drying = { kind: 0, until };
  const reduced = { ...defaults, version: 8, regions: defaults.regions.slice(1) };
  old.climate.policy = reduced;
  const restored = reload(old);
  assert.deepEqual(restored.estates[0].lot.drying, [{ kind: 0, rack: 1, until }]);
  assert(restored.climate.policy.regions.some((r) => r.id === 0));
  old.estates[0].lot.pieces.pop();
  assert.throws(() => reload(old));
  const g = new Game(restored, { write: async () => true }, { sound() {}, music() {} });
  const policy = { ...reduced, version: 9, regions: reduced.regions.slice(1) };
  g.host.network = async () => ({ time: Date.now(), policy, version: 9 });
  await g.syncClimate();
  assert.equal(restored.climate.policy.version, 9);
  assert(enterGarden(restored, 0, 'visit'));
  assert(!collectDried(restored, 1));
  assert(enterGarden(restored, 1, 'visit'));
  assert.equal(restored.coins, s.coins);
});

test('all editor entry points reveal a covered table or visible roof, including after paging and moving', () => {
  const s = farm(),
    g = new Game(s, { write: async () => true }, { sound() {}, music() {} });
  start(s, [piece(12), piece(14), piece(20)], 2);
  const b = g.builder;
  const find = (k) => s.lot.pieces.findIndex((p) => p.k === k);
  b.edit(g, find(20));
  assert(b.view.layersHidden);
  b.edit(g, find(14));
  assert(!b.view.layersHidden);
  b.view.layersHidden = true;
  b.move(g);
  assert(!b.view.layersHidden);
  assert.equal(b.view.preview[0].k, 14);
  b.view.layersHidden = true;
  const scene = new BuiltScene();
  const drawn = () => scene.draw(s.lot, b.view.lens(390, 844), () => true, b.view).length;
  const count = drawn();
  b.view.preview = [];
  assert(drawn() < count);
});

test('a completed third opening video survives a failed save within this visit, without a fourth offer', async () => {
  const s = farm();
  renew(s);
  s.videos[1] = 2;
  let offers = 0,
    accept = false;
  const ads = {
    available: true,
    async offer() {
      offers++;
      return { status: 'completed' };
    },
  };
  const store = {
    failed: false,
    async write(next) {
      this.failed = !accept;
      assert(valid(next));
      return accept;
    },
  };
  const g = new Game(s, store, { sound() {}, music() {}, ads });
  g.go('city');
  g.planner.previewCity = 1;
  await g.enterRegion(1, 'video');
  assert.equal(offers, 1);
  assert(g.retryVideo(1) && !g.retryVideo(2));
  assert.equal(s.videos[1], 2);
  assert.equal(s.climate.city, 0);
  store.conflict = true;
  assert(!g.retryVideo(1));
  store.conflict = false;
  ads.available = false;
  accept = true;
  await g.enterRegion(1);
  assert.equal(offers, 1);
  assert.equal(s.coins, 10000);
  assert.equal(s.climate.city, 1);
  assert(!g.retryVideo(1));
});

test('a classic board can offer a simpler card only on a definite rejection, never auto-replay a publication', async () => {
  const s = farm();
  s.plots[53] = mature(29, now, 53);
  start(s, [piece(0)], 2);
  const full = postcard(s);
  const legacy = publicCard(postcard(s, false));
  assert(legacy.cultivars);
  assert(publicCard(full).yard);
  for (const [code, supportsYard, fields, offer] of [
    ['INVALID_INPUT', false, legacy, true],
    ['INVALID_INPUT', false, { card: legacy.card }, false],
    ['INVALID_INPUT', true, legacy, false],
    ['INVALID_INPUT', false, publicCard(full), false],
    ['INVALID_INPUT', false, { ...legacy, card: 'bad' }, false],
    ['SERVICE_UNAVAILABLE', false, legacy, false],
    ['SESSION_CHANGED', false, legacy, false],
  ]) {
    const n = new Neighbors();
    const calls = [];
    const buttons = new Map();
    const g = {
      page: 'rank',
      token: 1,
      save: s,
      store: {},
      panel: () => 0,
      text() {},
      message() {},
      go() {
        this.token++;
      },
      button(id, label, x, y, w, fn) {
        buttons.set(id, fn);
      },
      host: {
        network: async (input) => {
          if (input.action === 'list')
            return {
              me: 'me',
              entries: [],
              mine: null,
              more: false,
              yardVersion: supportsYard ? 1 : undefined,
            };
          calls.push(input);
          throw Object.assign(new Error(code), { code });
        },
      },
    };
    await n.request(g, { action: 'list', sort: 'likes', page: 0 });
    await n.request(g, { action: 'publish', ...fields });
    assert.equal(calls.length, 1);
    n.show(g);
    assert.equal(buttons.has('publish-basic'), offer);
    if (offer) {
      buttons.get('publish-basic')();
      assert.deepEqual(calls[1], { action: 'publish', card: legacy.card });
      await new Promise((resolve) => setImmediate(resolve));
      buttons.clear();
      n.open(g);
      await new Promise((resolve) => setImmediate(resolve));
      n.show(g);
      assert(buttons.has('publish'));
      assert(!buttons.has('publish-basic'));
    }
    assert.equal(postcard(s), full);
  }
});

function extend(s, k, settings = {}) {
  const g = new Game(s, { write: async () => true }, { music() {}, sound() {} });
  g.trial = true;
  const b = g.builder;
  b.choose(g, k);
  Object.assign(b, { x: 9, z: 9, c: 3, method: 2, ...settings });
  b.update(g);
  assert.equal(b.view.error, '');
  b.show(g, 'bill');
  b.confirm(g, b.bill(s).cost);
  assert.equal(b.mode, 'finish');
  const before = JSON.stringify(s);
  b.again(g);
  assert.equal(b.mode, 'place');
  assert.equal(JSON.stringify(s), before);
  assert.equal(b.method, 2);
  return b;
}

test('a repeat next to the water bowl or garden boundary stays in the row without spending', () => {
  const s = farm(listPrice(plans[0].cells, 2));
  const b = extend(s, 0, { x: 0, z: 3 });
  assert.equal(s.coins, 0);
  assert.equal(b.view.error, '');
  assert.deepEqual(b.view.preview, [piece(0, -1, 3, 0, 3)]);
  assert.deepEqual(extend(farm(), 0).view.preview, [piece(0, 10, 9, 0, 3)]);
  assert.deepEqual(extend(farm(), 0, { x: 26 }).view.preview, [piece(0, 25, 9, 0, 3)]);
});

test('repeat checks the whole rotated footprint and reveals floorboards under an existing roof', () => {
  const s = farm();
  start(s, [piece(0, 10, 4), piece(0, 10, 10), piece(12, 12, 7), piece(14, 12, 7)], 2);
  const b = extend(s, 0, { r: 1, count: 3, width: 2 });
  assert.equal(b.view.error, '');
  assert.equal(b.view.layersHidden, true);
  assert.deepEqual(
    b.view.preview,
    b.last.map((p) => ({ ...p, x: p.x + 2 })),
  );
  assert.equal(b.view.preview.length, 6);
});

test('repeat respects shared fence edges and support, leaving an impossible roof editable', () => {
  const fence = farm();
  start(fence, [piece(6, 10, 10, 2)], 2);
  assert.deepEqual(extend(fence, 6).view.preview, [piece(6, 8, 9, 0, 3)]);
  const supported = farm();
  start(supported, [piece(12), piece(12, 9, 10)], 2);
  assert.deepEqual(extend(supported, 13).view.preview, [piece(13, 9, 10, 0, 3)]);
  const lone = farm();
  start(lone, [piece(12)], 2);
  const b = extend(lone, 13);
  assert.match(b.view.error, /先立木屋架/);
  assert.deepEqual(b.view.preview, [piece(13, 10, 9, 0, 3)]);
  assert.equal(b.view.invalid.size, 1);
});

test('site zoom keeps even the far edge of a deck distinct from its backing at 16-bit depth', () => {
  const camera = new BuildView();
  const highest = Math.max(...designs.map((d) => d.height)) + floorHeight + 0.23;
  for (const overhead of [true, false])
    for (const range of [4.8, 9, 27])
      for (const [w, h] of [
        [390, 844],
        [844, 390],
        [320, 1200],
      ]) {
        camera.overhead = overhead;
        camera.range = range;
        const view = camera.lens(w, h);
        const m = viewMatrix(view);
        for (const y of [0, h / 2, h]) {
          const dir = ray(view, w / 2, y);
          const depth = (level) => {
            const t = (level - view.eye[1]) / dir[1];
            const p = view.eye.map((x, i) => x + t * dir[i]);
            const coord = (i) => m[i] * p[0] + m[i + 4] * p[1] + m[i + 8] * p[2] + m[i + 12];
            return Math.round((65535 * (1 + coord(2) / coord(3))) / 2);
          };
          assert(depth(highest) > 0);
          assert(depth(floorHeight) < depth(floorHeight - 0.012));
          assert(depth(floorHeight - 0.012) < 65535);
        }
      }
  camera.bench = new Workbench();
  assert.equal(camera.lens(390, 844).near, undefined);
});
