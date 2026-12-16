// Run against an already built Creator game. Only test contexts can seed progress or deliver ad callbacks.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { FRIENDS, actionIds } from '../assets/scripts/Companions.ts';
import {
  ITEMS,
  VIDEO_COINS,
  SPIN_COST,
  JOURNAL_KEY,
  readJournal,
} from '../assets/scripts/Journal.ts';
import { BALL_ANGLE, normalizeAngle, layerRotationAt } from '../engine.mjs';
import { LEVELS } from '../levels.mjs';

const port = Number(process.env.DREAM_TEST_PORT || 4469);
const server = spawn(process.execPath, ['scripts/serve.mjs', '--port', String(port)], {
  windowsHide: true,
});
await once(server.stdout, 'data');
const browser = await chromium.launch({
  headless: true,
  ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
    : {}),
});
const errors = [],
  screens = [],
  checks = [];
const dir = 'reports/dream/';
await mkdir(dir, { recursive: true });
const check = (msg) => {
  checks.push(msg);
  console.log('PASS ' + msg);
};
const origin = 'http://127.0.0.1:' + port;
const build = JSON.parse(await readFile('dist/build-info.json', 'utf8'));
const tested = new Set();
const gallery = process.env.DREAM_GALLERY === '1';

function layout(s, width, height) {
  const scale = Math.min(width / s.width, height / s.height);
  assert.ok(s.assetReady);
  assert.equal(new Set(s.controls.map((c) => c.id)).size, s.controls.length);
  for (const c of s.controls) {
    const label = s.screen + ' / ' + c.id + ' at ' + width + 'x' + height;
    assert.ok(
      c.label &&
        c.x >= -0.01 &&
        c.y >= -0.01 &&
        c.x + c.w <= s.width + 0.1 &&
        c.y + c.h <= s.height + 0.1,
      label + ' outside viewport',
    );
    assert.ok(Math.min(c.w, c.h) * scale >= 43.89, label + ' small target ' + [c.w, c.h, scale]);
    for (const d of s.controls) {
      if (c === d) continue;
      const dx = Math.min(c.x + c.w, d.x + d.w) - Math.max(c.x, d.x);
      const dy = Math.min(c.y + c.h, d.y + d.h) - Math.max(c.y, d.y);
      assert.ok(dx <= 0.1 || dy <= 0.1, label + ' overlaps ' + d.id + ' by ' + dx + 'x' + dy);
    }
    if (c.visual === 'actor') assert.ok(s.pose && s.actor, label + ' missing actor');
    if (!c.visual && !['pause', 'brake'].includes(c.id))
      assert.equal(
        s.labels.find((l) => l.id === 'b:' + c.id)?.text,
        c.label,
        label + ' missing label',
      );
  }
  for (const l of s.labels) {
    assert.ok(
      l.x >= -1 && l.x <= s.width + 1 && l.y >= -1 && l.y <= s.height + 1,
      s.screen + ' ' + l.id + ' text outside screen',
    );
    assert.ok(!/undefined|null|NaN/.test(l.text), l.id + ' invalid text');
  }
  tested.add(s.screen + ' ' + width + 'x' + height);
}

async function open(width = 390, height = 844, ads = false, cutout = false) {
  const p = await browser.newPage({
    viewport: { width, height },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
  });
  const cdp = await p.context().newCDPSession(p);
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => {
    if (m.type() === 'error' && !/Failed to load resource/.test(m.text()))
      errors.push(m.text().slice(0, 180));
  });
  await p.addInitScript(
    ({ ads, cutout }) => {
      globalThis.__COMPETITION_CONFIG__ = { enabled: false };
      if (cutout) {
        let host;
        Object.defineProperty(globalThis, '__towerHost', {
          get: () => host,
          set(v) {
            host = v;
            v.insets = () => ({ top: 82, bottom: 36 });
          },
        });
      }
      if (ads) {
        let done;
        globalThis.SmallGamesRewardAds = {
          available: true,
          ids: [],
          cancelled: 0,
          offer({ id }) {
            this.ids.push(id);
            return new Promise((r) => (done = r));
          },
          cancel() {
            this.cancelled++;
          },
          finish(status) {
            done({ status });
          },
        };
      }
    },
    { ads, cutout },
  );
  await p.clock.install();
  await p.clock.pauseAt(new Date());
  const snap = () => p.evaluate(() => globalThis.__tower?.snapshot());
  async function advance(ms = 66) {
    for (let i = 0; i < ms; i += 80) await p.clock.fastForward(Math.min(80, ms - i));
  }
  async function until(fn, description) {
    for (let i = 0; i < 120; i++) {
      const s = await snap();
      if (s && fn(s)) return s;
      await advance();
      await p.waitForTimeout(15);
    }
    throw Error(
      'Timed out ' + description + ' on ' + (await snap())?.screen + ' ' + errors.slice(0, 2),
    );
  }
  async function ready() {
    await p.goto(origin);
    await until((s) => s.assetReady, 'assetReady');
    await advance(110);
    return inspect();
  }
  async function inspect() {
    const s = await snap();
    layout(s, width, height);
    return s;
  }
  async function tap(id, wait = true) {
    const before = await inspect();
    const c = before.controls.find((c) => c.id === id && !c.disabled);
    assert.ok(
      c,
      'enabled ' +
        id +
        ' on ' +
        before.screen +
        ' (' +
        before.controls.map((c) => c.id + (c.disabled ? '*' : '')).join(',') +
        ')',
    );
    const scale = Math.min(width / before.width, height / before.height);
    await p.touchscreen.tap(
      width / 2 + (c.x + c.w / 2 - 180) * scale,
      height / 2 + (c.y + c.h / 2 - before.height / 2) * scale,
    );
    await advance(46);
    if (wait) await until((s) => !s.busy && s.screen !== 'connecting', 'saved ' + id);
    await advance(32);
    return inspect();
  }
  async function slideAway(id) {
    const before = await inspect(),
      c = before.controls.find((c) => c.id === id && !c.disabled);
    assert.ok(c);
    const scale = Math.min(width / before.width, height / before.height);
    const x = width / 2 + (c.x + c.w / 2 - 180) * scale,
      y = height / 2 + (c.y + c.h / 2 - before.height / 2) * scale;
    for (const [type, dy] of [
      ['touchStart', 0],
      ['touchMove', -c.h * scale],
      ['touchMove', 0],
      ['touchEnd', 0],
    ]) {
      await cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x, y: y + dy }],
      });
      await advance(50);
    }
    const after = await inspect();
    assert.equal(after.screen, before.screen);
    assert.deepEqual(after.journal, before.journal);
  }
  async function shot(name) {
    await inspect();
    await p.screenshot({ path: dir + name + '.png' });
    screens.push(name);
  }
  async function write(j) {
    await p.evaluate(
      async ([key, j]) => {
        await new Promise((resolve, reject) => {
          const request = indexedDB.open('tower-brake', 1);
          request.onsuccess = () => {
            const db = request.result;
            const tx = db.transaction('progress', 'readwrite');
            tx.objectStore('progress').put(JSON.stringify(j), key);
            tx.oncomplete = () => {
              db.close();
              resolve();
            };
            tx.onabort = () => reject(tx.error);
          };
          request.onerror = () => reject(request.error);
        });
      },
      [JOURNAL_KEY, j],
    );
  }
  async function seed(changes) {
    await write({ ...readJournal(null), ...changes });
    return ready();
  }
  async function crash(end = 'result') {
    for (let i = 0; i < 90; i++) {
      const s = await snap();
      if (s.screen === end) break;
      const l = LEVELS[s.selected].layers[s.state.nextLayer],
        d = l.danger[0];
      const angle =
        normalizeAngle(
          BALL_ANGLE -
            d.start -
            normalizeAngle(d.end - d.start) / 2 -
            s.state.rotation -
            layerRotationAt(l, s.state.elapsed) +
            Math.PI,
        ) - Math.PI;
      if (Math.abs(angle) > 0.003) {
        const dx = (-angle / (Math.PI * 1.7)) * width,
          x = dx < 0 ? width * 0.88 : width * 0.12;
        for (const [type, at] of [
          ['touchStart', x],
          ['touchMove', x + dx],
          ['touchEnd', x + dx],
        ])
          await cdp.send('Input.dispatchTouchEvent', {
            type,
            touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x: at, y: height * 0.48 }],
          });
      }
      await advance(64);
    }
    const s = await until((s) => s.screen === end && !s.busy, 'collision settled');
    assert.equal(s.state.status, 'lost');
    await advance(66);
  }
  await ready();
  return {
    p,
    snap,
    tap,
    slideAway,
    until,
    ready,
    advance,
    inspect,
    shot,
    write,
    seed,
    crash,
    close: () => p.close(),
  };
}

try {
  const { p, snap, tap, slideAway, ready, advance, inspect, shot, seed, crash, close } =
    await open();
  assert.equal((await snap()).pose, 'hello');
  assert.equal((await snap()).ads, false);
  await p.evaluate(() => {
    const j = globalThis.__tower.snapshot().journal;
    j.coins = 99999;
    j.items.shield = 77;
  });
  assert.equal((await snap()).journal.coins, 0);
  assert.equal((await snap()).journal.items.shield, 0);
  await advance(240);
  await shot('01-home');
  await tap('pet');
  assert.equal((await snap()).pose, 'clap');
  await advance(235);
  await shot('02-pet');
  await advance(6890);
  assert.equal((await snap()).pose, 'waddle');
  await shot('03-walk');
  await tap('friends');
  await advance(200);
  await shot('04-friends');
  await tap('pick-1');
  await advance(250);
  await shot('05-bunny');
  await tap('adopt');
  assert.ok((await snap()).controls.find((c) => c.id === 'accept').disabled);
  await shot('06-short');
  await tap('discard');
  for (const [i, f] of FRIENDS.entries()) {
    await tap('pick-' + i);
    await advance(174);
    await shot('cast-' + f.id);
    const before = (await snap()).journal;
    if (gallery) {
      const actions = new Set();
      for (let n = 0; n < actionIds.length; n++) {
        const a = await tap('pose');
        await advance(a.pose === 'crouch' ? 155 : 350);
        actions.add(a.pose);
        await shot('gesture-' + f.id + '-' + a.pose);
      }
      assert.deepEqual([...actions].sort(), [...actionIds].sort());
    }
    const run = await tap('trial');
    assert.equal(run.actor, f.id);
    assert.equal(run.practice, true);
    await advance(270);
    await shot('charge-' + f.id);
    await advance(346);
    await shot('flight-' + f.id);
    const paused = await tap('pause');
    assert.equal(paused.actor, f.id);
    assert.equal(paused.state.paused, true);
    assert.equal(paused.trial, f.id);
    if (i === 1) {
      await advance(352);
      await shot('07-trial');
      await tap('resume');
      await crash();
      await advance(1260);
      await shot('08-cry');
      assert.equal((await snap()).pose, 'cry');
      await tap('comfort');
      await advance(245);
      await shot('09-comfort');
      assert.equal((await snap()).pose, 'comfort');
    }
    const returned = await tap('trial-back');
    assert.equal(returned.screen, 'friends');
    assert.equal(returned.actor, f.id);
    assert.deepEqual(returned.journal, before);
  }
  await tap('console-back');
  check(
    'All four companions preview, animate, try and return without changing purchases, progress or balance.',
  );

  await tap('mail');
  await advance(200);
  await shot('10-mail');
  assert.ok(!(await snap()).controls.some((c) => c.id === 'ad-gift'));
  assert.equal((await tap('read-arrival')).journal.coins, 360);
  assert.equal((await tap('read-cloud-v4')).journal.coins, 860);
  await tap('console-back');
  await tap('tasks');
  await shot('11-tasks');
  assert.equal((await tap('checkin')).journal.coins, 1020);
  assert.ok((await snap()).controls.find((c) => c.id === 'checkin').disabled);
  await tap('tab-week');
  await advance(2860);
  await shot('12-week');
  await tap('tab-all');
  await shot('13-milestones');
  await tap('tab-day');
  await tap('console-back');
  await tap('wheel');
  await advance(256);
  await shot('14-wheel');
  const free = await tap('spin');
  assert.equal(free.journal.spins, 1);
  assert.ok(free.controls.find((c) => c.id === 'spin').disabled);
  await advance(2300);
  await shot('15-gift');
  const paid = await tap('spin');
  assert.equal(paid.screen, 'confirm');
  await slideAway('accept');
  await tap('discard');
  assert.equal((await snap()).journal.coins, free.journal.coins);
  await tap('spin');
  await tap('accept');
  await advance(2240);
  const twice = await tap('draws');
  assert.equal(twice.journal.draws.length, 2);
  assert.equal(twice.journal.spins, 2);
  assert.equal(twice.journal.coins, free.journal.coins + twice.journal.draws[0].delta);
  assert.ok(twice.journal.draws[0].delta >= -SPIN_COST);
  await shot('16-prizes');
  await tap('history-back');
  await tap('console-back');
  await tap('profile');
  await shot('17-profile');
  await tap('growth');
  await advance(300);
  await shot('17-growth');
  await tap('history-back');
  await tap('ledger');
  await shot('18-ledger');
  await tap('history-back');
  await tap('bag');
  await tap('tab-shop');
  await tap('console-back');
  assert.equal((await tap('console-back')).screen, 'home', 'profile child returns to home');
  check(
    'Welcome mail, compensation, daily check-in, weekly and lifetime tasks, paid confirmation, free spin, ledger and nested return.',
  );
  await tap('shop');
  await advance(250);
  await shot('19-shop');
  for (const it of ITEMS) {
    const j = (await snap()).journal;
    await tap('item-' + it.id);
    if (it.id === 'shield') {
      await shot('20-buy');
      await tap('discard');
      await tap('item-shield');
    }
    const bought = (await tap('accept')).journal;
    assert.equal(bought.coins, j.coins - it.price);
    assert.equal(bought.items[it.id], j.items[it.id] + 1);
  }
  await tap('tab-bag');
  await advance(2780);
  await shot('21-bag');
  await tap('item-shield');
  await shot('22-equip');
  await tap('accept');
  assert.equal((await snap()).equipped, 'shield');
  await tap('item-shield');
  assert.equal((await tap('accept')).equipped, '');
  await tap('item-shield');
  await tap('accept');
  await tap('console-back');
  const holding = await snap();
  await tap('friends');
  await tap('pick-3');
  const trial = await tap('trial');
  assert.equal(trial.aid, undefined);
  assert.equal(trial.equipped, 'shield');
  await tap('pause');
  await tap('trial-back');
  await tap('console-back');
  const regular = await tap('start');
  assert.equal(regular.aid, 'shield');
  assert.ok(regular.controls.some((c) => c.id === 'tips-off'));
  assert.ok(regular.labels.some((l) => l.id === 'gesture' && l.text.includes('左右滑动')));
  await shot('22-first-tip');
  assert.ok(!(await tap('tips-off')).controls.some((c) => c.id === 'tips-off'));
  assert.ok(regular.state.shield);
  assert.equal(regular.journal.items.shield, holding.journal.items.shield - 1);
  await tap('brake');
  const pause = await tap('pause');
  assert.ok(!pause.controls.some((c) => c.id === 'reward-refill'));
  await advance(226);
  await shot('23-pause');
  const settings = await tap('settings');
  assert.ok(settings.state.paused);
  await tap('settings-next');
  await tap('music');
  await tap('vibrate');
  await tap('reverse');
  await tap('transition');
  assert.equal((await tap('close-settings')).screen, 'paused');
  assert.deepEqual((await snap()).state, pause.state);
  const again = await tap('retry');
  assert.ok(!again.controls.some((c) => c.id === 'tips-off'));
  assert.equal(again.aid, '');
  assert.ok(!again.state.shield);
  await tap('pause');
  await tap('home');
  await ready();
  const loaded = await inspect();
  assert.equal(loaded.journal.items.shield, regular.journal.items.shield);
  assert.equal(loaded.journal.coins, regular.journal.coins);
  assert.ok(
    !loaded.journal.music &&
      !loaded.journal.vibrate &&
      loaded.journal.reverse &&
      !loaded.journal.transition,
  );
  check(
    'Six shop items, undo equip, assisted launch, free retry, no ad surfaces, and saved preferences across reload.',
  );
  const fresh = readJournal(null);
  fresh.dayStats.stats.floors = 16;
  fresh.weekStats.stats.bells = 50;
  fresh.allStats.stats.wins = 1;
  await seed({ ...fresh, coins: 42000 });
  for (const [i, f] of FRIENDS.entries()) {
    if (!i) continue;
    const money = (await snap()).journal.coins;
    await tap('friends');
    await tap('pick-' + i);
    await tap('adopt');
    await advance(255);
    await shot('adopt-' + f.id);
    const bought = await tap('accept');
    assert.ok(bought.journal.friends.includes(f.id));
    assert.equal(bought.journal.coins, money - f.price);
    assert.notEqual(bought.journal.actor, f.id);
    const worn = await tap('wear');
    assert.equal(worn.journal.actor, f.id);
    await tap('console-back');
    await advance(360);
    await shot('home-' + f.id);
    const after = await ready();
    assert.equal(after.actor, f.id);
    assert.equal(after.journal.coins, bought.journal.coins);
  }
  await tap('tasks');
  for (const [bucket, id] of [
    ['day', 'day1'],
    ['week', 'week2'],
    ['all', 'mile1'],
  ]) {
    await tap('tab-' + bucket);
    const result = await tap('claim-' + id);
    assert.ok(result.journal[bucket + 'Stats'].claimed.includes(id));
    assert.ok(result.controls.find((c) => c.id === 'claim-' + id).disabled);
  }
  await tap('console-back');
  await tap('settings');
  await advance(220);
  await shot('24-settings');
  await tap('theme');
  await tap('skin-ice');
  await tap('tips-on');
  await tap('settings-next');
  await advance(2980);
  await shot('25-settings2');
  await tap('home');
  await tap('help');
  await advance(210);
  await shot('26-help');
  await tap('help-next');
  await shot('27-help2');
  await tap('home');
  await tap('levels');
  await advance(210);
  await shot('28-map');
  await tap('chapter-3');
  await tap('home');
  const race = await tap('race');
  assert.ok(!race.controls.some((c) => c.id === 'race-create'));
  await advance(220);
  await shot('29-race');
  await tap('race-bot1');
  await advance(790);
  await shot('30-duo');
  await tap('home');
  await tap('race');
  const staged = await tap('relay');
  assert.equal(staged.screen, 'handoff');
  await shot('33-handoff');
  const first = await tap('relay-start');
  assert.equal(first.selected, 2);
  await tap('pause');
  assert.ok(!(await snap()).controls.some((c) => c.id === 'retry'));
  await tap('resume');
  await crash('handoff');
  assert.equal((await snap()).relay.rounds.length, 1);
  const hand = (await snap()).state;
  await advance(950);
  assert.deepEqual((await snap()).state, hand);
  await shot('34-turn');
  await tap('relay-change');
  await tap('relay-start');
  await crash('relayResult');
  const podium = await inspect();
  assert.equal(podium.relay.rounds.length, 2);
  assert.equal(podium.relay.winner, 0);
  assert.deepEqual(podium.journal, staged.journal);
  await shot('35-relay');
  await tap('relay');
  assert.equal((await snap()).relay.rounds.length, 0);
  await tap('home');
  check(
    'Hand off a device between two players, no running timer or settlement during handoff and a fresh rematch.',
  );
  assert.ok((await tap('start')).controls.some((c) => c.id === 'tips-off'));
  await crash();
  await advance(1280);
  await shot('31-cry');
  assert.ok((await snap()).earned);
  assert.equal((await snap()).journal.allStats.stats.rounds, 1);
  await advance(2600);
  assert.equal((await snap()).pose, 'sigh');
  await shot('32-sigh');
  await tap('continue');
  await crash();
  assert.equal((await snap()).journal.allStats.stats.rounds, 1);
  await tap('home');
  await close();
  check(
    'Paid characters persist after reload, independent claims, appearance settings, practice partner, crying, sighing and single-journey continue.',
  );

  const ad = await open(390, 844, true);
  await ad.tap('mail');
  const finish = async (status) => {
    await ad.p.evaluate((v) => globalThis.SmallGamesRewardAds.finish(v), status);
    await ad.until((s) => !s.busy, 'reward');
    await ad.advance();
  };
  await ad.tap('ad-gift', false);
  await ad.tap('reward-cancel');
  await finish('completed');
  assert.equal((await ad.snap()).journal.coins, 0);
  await ad.tap('ad-gift', false);
  await finish('dismissed');
  assert.equal((await ad.snap()).journal.coins, 0);
  await ad.tap('ad-gift', false);
  const other = (await ad.snap()).journal;
  other.revision++;
  other.coins = 17;
  await ad.write(other);
  await finish('completed');
  const stale = await ad.inspect();
  assert.equal(stale.journal.coins, 17);
  assert.match(stale.controls.find((c) => c.id === 'ad-gift').label, /不用再看/);
  assert.equal((await ad.tap('ad-gift')).journal.coins, VIDEO_COINS + 17);
  assert.ok((await ad.snap()).controls.find((c) => c.id === 'ad-gift').disabled);
  await ad.tap('console-back');
  await ad.tap('start');
  await ad.tap('brake');
  await ad.tap('pause');
  await ad.tap('reward-refill', false);
  await finish('completed');
  assert.ok((await ad.snap()).state.rewardRefillUsed);
  assert.equal((await ad.snap()).state.charge, 1);
  assert.ok((await ad.snap()).state.paused);
  assert.deepEqual(await ad.p.evaluate(() => globalThis.SmallGamesRewardAds.ids), [
    'tower-brake:gift',
    'tower-brake:gift',
    'tower-brake:gift',
    'tower-brake:refill',
  ]);
  await ad.close();
  check(
    'Injected provider: late and dismissed callbacks do not grant, completed daily gift is unique and refill stays paused.',
  );

  for (const [width, height, cutout] of [
    [320, 568, false],
    [844, 390, false],
    [375, 812, true],
    [768, 1024, false],
  ]) {
    const m = await open(width, height, false, cutout);
    await m.shot('home-' + width);
    for (const section of [
      'friends',
      'shop',
      'tasks',
      'wheel',
      'profile',
      'mail',
      'levels',
      'help',
      'settings',
      'race',
    ]) {
      await m.tap(section);
      await m.advance(120);
      if (['friends', 'tasks', 'settings', 'wheel'].includes(section))
        await m.shot(section + '-' + width);
      if (section === 'friends') {
        await m.tap('pick-2');
        await m.tap('adopt');
        await m.tap('back-confirm');
      }
      if (section === 'profile') {
        await m.tap('growth');
        await m.shot('growth-' + width);
        await m.tap('history-back');
      }
      if (section === 'shop') {
        await m.tap('tab-bag');
        await m.tap('item-magnet');
        await m.tap('discard');
      }
      const current = await m.snap();
      await m.tap(current.controls.some((c) => c.id === 'console-back') ? 'console-back' : 'home');
    }
    await m.tap('start');
    await m.advance(600);
    await m.shot('hud-' + width);
    await m.tap('pause');
    await m.shot('pause-' + width);
    await m.close();
  }
  check(
    'Portrait, landscape, cutout and tablet controls are labelled, within bounds, distinct and at least 44 CSS pixels.',
  );
  assert.deepEqual(errors, []);
} finally {
  await writeFile(
    dir + 'report.json',
    JSON.stringify(
      { build: build.sourceHash, checks, errors, views: [...tested], screens },
      null,
      2,
    ) + '\n',
  );
  await browser.close();
  server.kill();
}
