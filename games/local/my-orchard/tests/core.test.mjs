import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, valid, currentTree } from '../creator/Orchard.ts';
import { available, full } from '../creator/Crops.ts';
import { postcard } from '../creator/Invite.ts';
import { Game } from '../creator/Game.ts';
import { SaveStore } from '../creator/SaveStore.ts';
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
  assert.equal(available(currentTree(g.garden), g.garden.now), full);
  assert.notEqual(g.camera.yaw, 0);
  g.camera.reset();
  tap('pick-0');
  assert.equal(available(currentTree(g.garden), g.garden.now), full & ~1);
  tap('return');
  assert.equal(g.save.basket[0], 0);
});
test('a visitor can finish a single ripe wave without a running countdown or changing the host', () => {
  const { g, tap } = create();
  const orchard = fresh();
  const tree = currentTree(orchard);
  tree.ripeAt = orchard.now;
  tree.picked = 0x248;
  g.receive(postcard(orchard));
  tap('visit');
  assert.equal(available(currentTree(g.garden), g.garden.now), 1);
  tap('pick-0');
  g.inspect(g.garden.tree);
  const labels = [];
  g.draw(
    {
      text(msg) {
        labels.push(msg);
      },
      image() {},
      box() {},
    },
    740,
    0,
    true,
  );
  assert(labels.some((label) => label.includes('本批已试摘完')));
  assert(!labels.some((label) => label.includes('后成熟')));
  tap('return');
  assert.equal(tree.picked, 0x248);
  assert.equal(currentTree(g.save).picked, 0);
});
test('row sowing is opt-in, does not change the current camera, and water starts the whole row once', async () => {
  const { g, tap } = create();
  const before = g.save.tree;
  g.save.seeds[3] = 12;
  tap('start');
  g.map(3);
  tap('plot-0');
  tap('row');
  assert.equal(g.save.seeds[3], 12);
  tap('row');
  assert(!g.rowPreview);
  tap('row');
  tap('sow');
  await tick();
  assert.equal(g.save.tree, before);
  assert.equal(g.save.seeds[3], 0);
  assert(g.save.plots.slice(0, 12).every((t) => t.kind === 3 && !t.ripeAt));
  assert(!g.rowPreview);
  tap('water-row');
  await tick();
  assert.equal(g.save.tree, 0);
  assert(g.save.plots.slice(0, 12).every((t) => t.ripeAt > g.save.now));
  assert.equal(g.save.plots[12], null);
  assert(valid(g.save));
});
test('the guide never harvests on its own and releases the lens on manual input', () => {
  const { g, tap } = create();
  const p = { box() {}, image() {}, text() {} };
  const hold = () => {
    for (let i = 0; i < 25; i++) g.draw(p, 740, 0.08, true);
  };
  tap('start');
  g.inspect(g.save.tree);
  tap('seek');
  hold();
  assert.equal(g.camera.anchor.site, 0);
  tap('auto-seek');
  hold();
  assert.equal(g.camera.anchor.site, 0);
  assert(g.followFruit);
  assert.equal(g.save.picked, 0);
  tap('pick-0');
  hold();
  assert.equal(g.camera.anchor.site, 1);
  assert.equal(g.save.picked, 1);
  tap('pick-1');
  g.down(1, 194, 364);
  g.move(1, 243, 370);
  g.up(1, 243, 370);
  hold();
  assert(!g.followFruit);
  assert.equal(g.camera.anchor.site, 1);
  assert.equal(g.save.picked, 2);
  tap('auto-seek');
  g.wheel(194, 364, -30);
  assert(!g.followFruit);
  tap('auto-seek');
  tap('settings');
  assert(!g.followFruit);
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
