import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
async function load(entry) {
  const result = await build({
    entryPoints: ['creator/' + entry + '.ts'],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
  });
  return import(
    'data:text/javascript;base64,' + Buffer.from(result.outputFiles[0].contents).toString('base64')
  );
}
const {
  fresh,
  valid,
  renew,
  pick,
  full,
  purchase,
  claim,
  sell,
  readCard,
  postcard,
  night,
  prices,
  names,
  values,
  spots,
} = await load('Orchard');
const { Game } = await load('Game');
const { SaveStore } = await load('SaveStore');
test('catalog, once per position, no double sale, hidden seeds and permanent ownership', () => {
  assert.equal(prices.length, names.length);
  assert.equal(values.length, 8);
  assert.equal(spots.length, 12);
  const s = fresh();
  assert.equal(purchase(s, 6), false);
  assert.equal(purchase(s, 1), false);
  for (let t = 0; t < 6; t++) {
    if (t > 0) assert(purchase(s, t));
    assert(!purchase(s, t));
    assert.equal(s.tree, t);
    for (let i = 0; i < 12; i++) {
      assert(pick(s, i, () => 1));
      assert(!pick(s, i));
    }
    assert.equal(sell(s), 12 * values[t]);
    assert.equal(sell(s), 0);
    if (t === 2) assert.equal(s.fruit[6], full);
  }
  assert.equal(s.fruit[7], full);
  for (const i of [8, 9, 11, 12, 13]) assert(purchase(s, i));
  assert.equal(s.pets, 3);
  assert.equal(s.clothes, 15);
  assert.equal(s.outfit, 0);
  assert(valid(s));
});
test('new day preserves basket and lifetime claim, blocked clock rollback, 18:00 and 06:00', () => {
  const s = fresh(20261217);
  assert(night(s, 18) && !night(s, 6));
  pick(s, 0, () => 0);
  assert.equal(s.fruit[6], full);
  assert(claim(s, 0));
  assert(!claim(s, 0));
  assert(!claim(s, 1));
  s.claimed |= 8;
  assert(!renew(s, 20261216));
  assert(renew(s, 20261218));
  assert.equal(s.claimed, 8);
  assert.equal(s.basket[0], 1);
  assert.equal(s.fruit[0], full);
  assert.equal(s.fruit[1], -1);
  assert(!renew(s, 20261218));
  assert(!valid({ ...s, tree: 1 }));
  assert(!valid({ ...s, coins: -1 }));
});
test('postcards validate bounds, expose no balance and cannot mutate sender', () => {
  const s = fresh();
  s.coins = 500;
  purchase(s, 3);
  purchase(s, 9);
  pick(s, 2);
  const code = postcard(s),
    g = readCard(code);
  assert.equal(g.coins, 0);
  assert.deepEqual(g.fruit, s.fruit);
  assert.equal(g.pets, 2);
  pick(g, 1);
  assert.notDeepEqual(g.fruit, s.fruit);
  for (const x of [
    code + 'a',
    'v2' + code.slice(2),
    code.slice(0, 6) + 'zzz' + code.slice(9),
    'v1' + '0'.repeat(28),
    null,
    {},
  ])
    assert.equal(readCard(x), null);
});
test('unreadable native save is never overwritten', async () => {
  let wrote = false;
  const store = new SaveStore({
    getStorageSync: () => 'broken',
    setStorageSync: () => {
      wrote = true;
    },
  });
  assert(valid(await store.open()));
  assert.equal(await store.write(fresh()), false);
  assert(!wrote);
});
const tick = () => new Promise((resolve) => setImmediate(resolve));
function create(ads) {
  const host = { music() {}, sound() {}, ads };
  const g = new Game(fresh(), { write: async () => true, close() {} }, host);
  const paint = { text() {}, image() {}, box() {} };
  const draw = () => g.draw(paint, 740, 0, true);
  function tap(id) {
    draw();
    assert(
      g.hits.some((a) => a.id === id),
      id,
    );
    g.activate(id);
  }
  return { g, tap, draw };
}
test('invalid hot invitations preserve arrival, drag-out cancels, visitor can try harvest', () => {
  const { g, tap, draw } = create();
  g.receive(postcard(fresh()));
  g.receive('bad');
  tap('visit');
  draw();
  let h = g.hits.find((x) => x.id === 'pick-0');
  g.down(0, h.x, h.y);
  g.move(0, 0, 0);
  g.up(0, h.x, h.y);
  assert.equal(g.garden.fruit[0], full);
  tap('pick-0');
  tap('return');
  assert.equal(g.save.basket[0], 0);
});
for (const status of ['completed', 'dismissed', 'unavailable', 'failed', 'late']) {
  test('optional gift ' + status, async () => {
    let done,
      offers = 0;
    const { g, tap } = create({
      available: true,
      offer: () => {
        offers++;
        return new Promise((resolve) => {
          done = resolve;
        });
      },
    });
    tap('start');
    tap('tasks');
    tap('bonus');
    tap('watch');
    g.activate('watch');
    if (status === 'late') tap('close');
    g.visibility(true);
    done({ status: status === 'late' ? 'completed' : status });
    await tick();
    assert.equal(g.save.coins, 0);
    g.visibility(false);
    await tick();
    assert.equal(g.save.coins, status === 'completed' ? 30 : 0);
    assert.equal(offers, 1);
  });
}
