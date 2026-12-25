import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, valid, currentTree, purchase, restore } from '../creator/Orchard.ts';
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
test('pinch, drag and twist can share a gesture without walking or picking', () => {
  const { g, tap, draw } = create();
  tap('start');
  draw();
  const c = g.camera,
    start = [...c.feet],
    pitch = c.pitch;
  g.down(1, 140, 175);
  g.down(2, 240, 175);
  g.move(1, 155, 190);
  g.move(2, 255, 190);
  draw();
  assert.equal(c.zoom, 1);
  assert(c.yaw < 0 && c.pitch > pitch);
  const yaw = c.yaw;
  g.move(1, 125, 130);
  g.move(2, 285, 250);
  draw();
  assert.equal(c.mode, 'walk');
  assert.equal(c.zoom, 2);
  assert(c.yaw > yaw + 0.3);
  g.move(1, 165, 160);
  g.move(2, 245, 220);
  g.up(2, 245, 220);
  g.up(1, 165, 160);
  assert.equal(c.zoom, 1);
  assert.equal(c.waypoint, null);
  assert.equal(g.save.picked, 0);
  assert.deepEqual(c.feet, start);
});
test('sensitivity migrates, persists and scales rotation', () => {
  const { g, tap, draw } = create();
  const old = { ...g.save };
  delete old.sensitivity;
  assert.equal(restore(old).sensitivity, 3);
  assert(!valid({ ...old, sensitivity: '1' }));
  tap('start');
  tap('settings');
  tap('slower');
  tap('slower');
  draw();
  const c = g.camera;
  c.rotate(40, 0);
  const slow = c.yaw;
  c.yaw = 0;
  for (let i = 0; i < 3; i++) tap('faster');
  draw();
  const { x, y } = g.hits.find((hit) => hit.id === 'faster');
  for (const id of [1, 2]) g.down(id, x, y);
  for (const id of [1, 2]) g.up(id, x, y);
  draw();
  c.rotate(40, 0);
  assert(Math.abs(c.yaw) > 2 * Math.abs(slow));
  assert.equal(restore(JSON.parse(JSON.stringify(g.save))).sensitivity, 5);
});
test('developer coins and purchases never reach the regular save', async () => {
  const { g, tap } = create();
  tap('start');
  const original = g.save,
    coins = original.coins;
  g.addCoins();
  assert.equal(g.save.coins, coins);
  g.host.debug = true;
  tap('shop');
  let writes = 0;
  g.store.write = async () => {
    writes++;
    return true;
  };
  tap('dev-coins');
  tap('dev-coins');
  assert.equal(g.save.coins, coins + 2000);
  await g.trade(
    (s) => purchase(s, 8),
    () => {},
  );
  assert.equal(g.save.pets, 1);
  await g.persist();
  assert.equal(writes, 0);
  g.trialMode();
  assert.equal(g.save, original);
  assert.equal(g.save.coins, coins);
  assert.equal(g.save.pets, 0);
});
test('two independent thumbs steer the feet and the view, including cancel and pause', () => {
  const { g, tap, draw } = create();
  tap('start');
  draw();
  const c = g.camera;
  const hit = (id) => g.hits.find((a) => a.id === id);
  const move = hit('move'),
    look = { x: 304, y: 544 },
    start = c.feet;
  const tick = () => g.draw(g.p, 740, 0.05, true);
  assert(move.x < 80 && !hit('look'));
  for (const pad of [move])
    for (const btn of g.hits.filter((h) => h.role === 'ui'))
      assert(
        Math.abs(pad.x - btn.x) >= (pad.w + btn.w) / 2 ||
          Math.abs(pad.y - btn.y) >= (pad.h + btn.h) / 2,
        btn.id,
      );
  g.down(21, look.x, look.y);
  g.move(21, look.x - 144, look.y);
  for (let k = 0; k < 92; k++) tick();
  assert(c.yaw > 0.5);
  assert.deepEqual(c.feet, start);
  assert.equal(c.stride, 0);
  g.move(21, look.x - 144, look.y - 372);
  for (let k = 0; k < 32; k++) tick();
  assert(c.pitch < -1.45);
  assert.deepEqual(c.feet, start);
  g.down(25, move.x, move.y - 40);
  const yaw = c.yaw;
  g.move(21, look.x - 35, look.y - 25);
  tick();
  assert(c.walking && c.yaw < yaw && c.pitch > -1.49);
  assert.equal(c.mode, 'walk');
  g.cancel(21);
  const stoppedYaw = c.yaw;
  tick();
  assert(c.walking && c.yaw === stoppedYaw);
  g.up(25, move.x, move.y);
  tick();
  assert(!c.walking);
  g.down(26, move.x + 37, move.y);
  g.down(27, look.x + 42, look.y);
  g.move(27, look.x - 50, look.y);
  g.cancel(26);
  const end = c.feet;
  tick();
  assert.deepEqual(c.feet, end);
  assert(c.yaw > stoppedYaw);
  g.down(28, move.x - 35, move.y);
  g.visibility(true);
  g.visibility(false);
  assert.deepEqual(c.stick, [0, 0]);
  assert(!g.controls.active);
  assert.equal(g.save.picked, 0);
});
test('strafing, turning from the tree label and shift-drag never activate a tree', () => {
  const { g, tap, draw } = create();
  tap('start');
  draw();
  const c = g.camera,
    pad = g.hits.find((a) => a.id === 'move');
  const label = g.hits.find((a) => a.id === 'inspect');
  g.down(1, pad.x + 35, pad.y);
  c.update(g.save, 0.08, false);
  assert(c.feet[0] > 0.05 && c.yaw === 0);
  g.cancel(1);
  for (const pan of [false, true]) {
    const before = c.yaw;
    g.down(2, label.x, label.y, pan);
    g.move(2, label.x - 84, label.y);
    g.up(2, label.x - 84, label.y);
    assert(c.yaw > before && c.mode === 'walk');
  }
  assert.equal(g.save.picked, 0);
});
test('invalid hot invitations preserve arrival, drag-out cancels, visitor cannot harvest', () => {
  const { g, tap, draw } = create();
  g.receive(postcard(fresh()));
  g.receive('bad');
  tap('visit');
  draw();
  assert(!g.hits.some((x) => x.role === 'fruit'));
  const h = { x: 193, y: 364 };
  g.down(0, h.x, h.y);
  g.move(0, 0, 0);
  g.up(0, h.x, h.y);
  assert.equal(available(currentTree(g.garden), g.garden.now), full);
  assert.notEqual(g.camera.yaw, 0);
  g.camera.reset();
  g.pluck({ plot: g.garden.tree, site: 0 });
  assert.equal(available(currentTree(g.garden), g.garden.now), full);
  tap('return');
  assert.equal(g.save.basket[0], 0);
});
test('a visitor can see the last ripe fruit without a running countdown or changing the host', () => {
  const { g, tap } = create();
  const orchard = fresh();
  const tree = currentTree(orchard);
  tree.ripeAt = orchard.now;
  tree.picked = 0x248;
  g.receive(postcard(orchard));
  tap('visit');
  assert.equal(available(currentTree(g.garden), g.garden.now), 1);
  g.activate('pick-0');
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
  assert(labels.some((label) => label.includes('成熟 1 颗')));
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
test('picking leaves the camera still until the next explicit search', () => {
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
  assert(!g.hits.some((a) => a.id === 'auto-seek'));
  const first = g.camera.view.eye;
  tap('pick-0');
  hold();
  assert.equal(g.save.picked, 1);
  assert.equal(g.camera.anchor.site, 0);
  assert.deepEqual(g.camera.view.eye, first);
  tap('seek');
  hold();
  assert.equal(g.camera.anchor.site, 1);
  tap('pick-1');
  hold();
  assert.equal(g.camera.anchor.site, 1);
  assert.equal(g.save.picked, 2);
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

test('picking a cultivar after using the title bag preserves a distant map plot', async () => {
  const { g, tap } = create();
  g.save.seeds[29] = 1;
  tap('backpack');
  tap('close');
  assert.equal(g.page, 'home');
  tap('start');
  tap('map');
  tap('plot-119');
  tap('choose');
  tap('close');
  assert.equal(g.page, 'map');
  assert.equal(g.plot, 119);
  tap('choose');
  tap('seed-29');
  assert.equal(g.page, 'map');
  assert.equal(g.plot, 119);
  tap('sow');
  await tick();
  assert.equal(g.save.tree, 119);
  assert.equal(g.save.plots[119].kind, 29);
  assert.equal(g.save.seeds[29], 0);
  assert(valid(g.save));
});
