import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import {
  runBrowser,
  checkBrowser,
  screen,
  click,
  installClock,
  frame,
} from '../scripts/browser-tools.mjs';
const dir = 'outputs/qa-journal';
const errors = [];
const read = (p) => p.evaluate(() => window.SmallGamesDev.inspect().game);
const act = (id) => '[data-act="' + id + '"]';
async function check(p, name) {
  const targets = await p.evaluate(() =>
    Array.from(document.querySelectorAll('#lodge-buttons button')).map((b) => {
      const { left, top, width, height } = b.getBoundingClientRect();
      const center = document.elementFromPoint(left + width / 2, top + height / 2);
      return [
        b.dataset.act,
        width,
        height,
        b === center &&
          left >= -0.5 &&
          top >= -0.5 &&
          left + width <= innerWidth + 0.5 &&
          top + height <= innerHeight + 0.5,
      ];
    }),
  );
  assert.ok(targets.length > 0);
  assert.equal(new Set(targets.map((t) => t[0])).size, targets.length);
  assert.deepEqual(
    targets.filter((t) => !t[3] || t[1] < 43.95 || t[2] < 43.95),
    [],
    name,
  );
  if (process.env.CAPTURE) {
    const { width, height } = p.viewportSize();
    await p.waitForTimeout(430);
    await p.screenshot({ path: dir + '/' + name + '-' + width + 'x' + height + '.png' });
  }
}
async function journey(b, url, width, height) {
  const p = await b.newPage({ hasTouch: true, isMobile: true, viewport: { width, height } });
  checkBrowser(p, errors);
  const press = async (id) => {
    const selector = id.startsWith('#') ? id : act(id);
    await p.waitForSelector(selector, { state: 'visible' });
    await click(p, selector);
    await p.waitForFunction(
      () =>
        !document.querySelector('#letter-form[hidden]') ||
        !document.querySelector('#lodge-screen[aria-busy="true"]'),
    );
    await p.waitForTimeout(82);
  };
  const open = async (id) => {
    await press(id);
    await screen(p, 'lodge');
  };
  const wallet = async () => (await read(p)).progress.wallet;
  try {
    await installClock(p);
    await p.goto(url + '?dev=1');
    await screen(p, 'home');
    // Park the draggable shared developer launcher over the heading, clear of controls.
    const toggle = await p.locator('[data-toggle]').boundingBox();
    await p.mouse.move(toggle.x + 24, toggle.y + 22);
    await p.mouse.down();
    const unit = Math.min(Math.max(width, height) / 844, Math.min(width, height) / 396);
    await p.mouse.move(
      width > height ? width / 2 - 122 * unit : width / 2 + 165 * unit,
      height > width ? height / 2 - 122 * unit : height / 2 - 165 * unit,
      { steps: 8 },
    );
    await p.mouse.up();
    await open('#port');
    await check(p, 'hub');
    await press('heroes');
    await check(p, 'heroes');
    for (const name of ['hare', 'deer', 'cat']) {
      await press(name);
      await check(p, name);
    }
    await press('pose');
    await check(p, 'pose');
    await press('pose');
    await press('pose');
    await press('pose');
    await press('attributes');
    await check(p, 'attributes');
    await press('compare');
    await check(p, 'compared');
    await press('more');
    await check(p, 'advanced');
    await press('back');
    await press('back');
    await press('gear');
    await check(p, 'gear');
    await press('bracer');
    await check(p, 'confirm');
    await press('cancel');
    assert.equal((await wallet()).balance, 60);
    await press('bracer');
    await press('confirm');
    await press('bracer');
    assert.equal((await wallet()).equipped.护臂, 'bracer');
    await press('back');
    await press('runes');
    await check(p, 'runes');
    await press('socket');
    await press('forge');
    await press('confirm');
    assert.deepEqual((await wallet()).sockets, ['heart-1']);
    await press('back');
    await press('talents');
    await check(p, 'talents');
    await press('learn');
    await press('t10');
    await press('learn');
    assert.deepEqual((await wallet()).talents, { t00: 1, t10: 1 });
    await press('reset');
    await press('confirm');
    assert.deepEqual((await wallet()).talents, {});
    await press('back');
    await press('tasks');
    await check(p, 'tasks');
    await press('sign');
    assert.equal((await wallet()).balance, 30);
    await press('weekly');
    await check(p, 'week');
    await press('career');
    await check(p, 'career');
    await press('back');
    await press('wheel');
    await check(p, 'wheel');
    await press('spin');
    assert.equal((await wallet()).recentDraws.length, 1);
    await press('odds');
    await check(p, 'odds');
    await press('history');
    await check(p, 'history');
    await press('back');
    await press('back');
    await press('back');
    await press('inventory');
    await check(p, 'inventory');
    await press('cat1');
    await press('equip');
    assert.equal((await wallet()).equipped.护臂, undefined);
    await press('back');
    await press('shop');
    await check(p, 'shop');
    for (let i = 0; i < 6; i++) {
      await press('cat' + i);
      await check(p, 'shop' + i);
    }
    await press('cat3');
    await press('portrait');
    await press('preview');
    await check(p, 'preview');
    await press('preview');
    await press('equip');
    await press('confirm');
    await press('equip');
    assert.equal((await wallet()).equipped.头像, 'portrait');
    await press('back');
    await press('records');
    await check(p, 'records');
    await press('route2');
    assert.equal(await p.locator(act('fly')).count(), 0);
    await press('back');
    await press('profile');
    await check(p, 'profile');
    await press('rename');
    await p.locator('#letter').fill('远方来信');
    await press('#letter-form [type=submit]');
    assert.equal((await read(p)).progress.nickname, '远方来信');
    await press('back');
    await press('back');
    await screen(p, 'home');
    await press('#settings-button');
    await open('#tune');
    await check(p, 'tune');
    await press('tint');
    await press('leftHand');
    await press('back');
    await screen(p, 'settings');
    await press('#settings-screen .back');
    await open('#race');
    await check(p, 'race');
    await press('rules');
    await check(p, 'rules');
    await press('back');
    await press('rival');
    await check(p, 'rival');
    await press('start');
    await screen(p, 'play');
    await p.evaluate(() => window.sessionDriver.arm());
    await press('#pause-button');
    await screen(p, 'pause');
    await press('#pause-screen [data-go=home]');
    await p.reload();
    await screen(p, 'home');
    const after = await read(p);
    assert.equal(after.progress.nickname, '远方来信');
    assert.equal(after.progress.wallet.recentDraws.length, 1);
    assert.ok(after.progress.leftHand);
    await open('#race');
    await press('relay');
    await check(p, 'relay');
    await p.evaluate(() => window.sessionDriver.arm());
    await press('start');
    await screen(p, 'play');
    for (let i = 0; i < 2; i++) {
      const r = await read(p);
      for (let f = 0; f < 38; ++f) await frame(p, 0.1);
      await screen(p, 'result');
      assert.equal((await read(p)).progress.wallet.games, 0);
      if (!i) {
        assert.match(await p.textContent('#ending'), /交给/);
        await press('#retry');
        await screen(p, 'play');
        assert.equal((await read(p)).seed, r.seed);
      } else assert.match(await p.textContent('#ending'), /并肩/);
    }
    await p.goto(url);
    await screen(p, 'home');
    assert.equal(await p.locator('#profile .face').count(), 1, 'lab did not affect normal save');
    await p.goto(url + '?game=skybound-odyssey&route=wavecrest');
    await screen(p, 'lodge');
    assert.equal(await p.locator(act('fly')).count(), 0);
    console.log(
      'Journal controls, transactions, rotation, relay and invitations OK',
      width,
      height,
    );
  } finally {
    await p.close();
    assert.deepEqual(errors, []);
  }
}
await mkdir(dir, { recursive: true });
await runBrowser(async (b, url) => {
  for (const [w, h] of [
    [844, 390],
    [568, 320],
    [390, 844],
    [1024, 768],
  ]) {
    if (!process.env.WIDTH || Number(process.env.WIDTH) === w) await journey(b, url, w, h);
  }
});
