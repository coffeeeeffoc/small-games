// Two fresh guest profiles, no development tools and no injected game state.
// A disposable database exercises the actual Management and Runtime roles.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { startDuelPreview } from '../scripts/duel-preview.mjs';
import { act, advanceSteps, createRun } from '../assets/scripts/core/simulation.ts';
import { pilot } from '../assets/scripts/core/race.ts';

const out = new URL('../outputs/harbor-ui/', import.meta.url);
await mkdir(out, { recursive: true });
const fullDuel = process.env.CHASE_FULL_DUEL === '1';
const browser = await chromium.launch({
  headless: true,
  ...(fullDuel ? { channel: 'chromium' } : {}),
  args: [
    '--no-sandbox',
    ...(fullDuel ? ['--enable-gpu', '--ignore-gpu-blocklist'] : ['--enable-unsafe-swiftshader']),
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
});
const faults = [],
  pages = [];
let backend, api;
async function player(width, height) {
  const p = await browser.newPage({ viewport: { width, height }, isMobile: true, hasTouch: true });
  pages.push(p);
  p.on('request', (r) => {
    if (!process.env.CHASE_TRACE || !r.url().endsWith('/actions') || !r.url().includes('/rooms/'))
      return;
    const cmd = r.postDataJSON(),
      f = cmd.action.frames;
    console.log(
      'TX',
      width,
      Date.now() % 100000,
      cmd.seq,
      cmd.action.start,
      f.reduce((n, c) => n + c.ticks / 2, 0),
      f.map((k) => k.input.actions.join()).filter(Boolean),
    );
  });
  p.on('pageerror', (e) => faults.push(e.message));
  p.on('response', async (r) => {
    const path = new URL(r.url()).pathname;
    if (!r.url().startsWith(api.href) || r.request().method() === 'OPTIONS') return;
    if (process.env.CHASE_TRACE && r.ok() && path.includes('/rooms/')) {
      const j = await r.json().catch(() => ({}));
      if (j.startedAt)
        console.log(
          'RX',
          width,
          Date.now() % 100000,
          Math.round(r.request().timing().responseStart),
          j.serverNow - j.startedAt,
          j.seq,
          j.state?.lanes?.map((x) => [x.ticks, x.inputs, x.successes]),
        );
    }
    if (r.status() >= 400) {
      const error = await r.json().catch(() => ({}));
      console.log('service response', path.split('/').pop(), r.status(), error.error);
    }
    if (path.endsWith('/sessions/guest')) p.guest = (await r.json()).playerId;
  });
  await p.goto(backend.urls[pages.length - 1]);
  await wait(p, (s) => s.online && s.connected);
  assert.ok(p.guest);
  assert.equal(await p.evaluate(() => typeof globalThis.__chaseDev), 'undefined');
  return p;
}
const state = (p) => p.evaluate(() => globalThis.__chase?.snapshot());
async function wait(p, fn, timeout = 18000) {
  await expect
    .poll(
      async () => {
        const s = await state(p);
        return !!s && !!fn(s);
      },
      { timeout, intervals: [50, 85, 130, 260] },
    )
    .toBe(true);
}
async function capture(p, name) {
  // The finish pose and result panel animate in sequence for just over a second.
  await p.waitForTimeout(name === 'clear' || name === 'winner' ? 1150 : 480);
  const s = await state(p);
  console.log(name, s.screen, s.online, s.balance, s.unlocked, s.room, s.syncMessage, s.toast);
  const buttons = s.controls;
  assert.equal(
    new Set(buttons.map((c) => c.id)).size,
    buttons.length,
    name + ' duplicate controls',
  );
  for (const [index, c] of buttons.entries()) {
    assert.ok(
      c.x >= -0.01 && c.y >= -0.01 && c.x + c.w <= s.width + 0.01 && c.y + c.h <= s.height + 0.01,
      name + ' ' + c.id + ' outside screen',
    );
    for (const k of buttons.slice(index + 1)) {
      const overlap = (a, b, w, h) => Math.min(a + w, b + h) - Math.max(a, b);
      assert.ok(
        overlap(c.x, k.x, c.w, k.w) <= 1 || overlap(c.y, k.y, c.h, k.h) <= 1,
        name + ' ' + c.id + ' / ' + k.id + ' overlap',
      );
    }
  }
  await p.screenshot({ path: fileURLToPath(new URL(name + '.png', out)) });
}
async function tap(p, id) {
  const target = (s) =>
    s.controls.find((c) => (id instanceof RegExp ? id.test(c.id) : c.id === id) && !c.disabled);
  await wait(p, (s) => !s.lock && target(s));
  const s = await state(p),
    b = target(s),
    box = await p.locator('#GameCanvas').boundingBox();
  assert.ok(b, 'button ' + id);
  await p.touchscreen.tap(
    box.x + ((b.x + b.w / 2) * box.width) / s.width,
    box.y + ((b.y + b.h / 2) * box.height) / s.height,
  );
  await p.waitForTimeout(115);
  await wait(p, (s) => !s.lock);
}
async function play(p) {
  await wait(p, (s) => s.screen === 'running' && s.countdown <= 0);
  const edge = async (at, key) => {
    await p.waitForFunction((m) => {
      const s = globalThis.__chase.snapshot();
      return s.distance >= m || s.phase !== 'running';
    }, at);
    await p.keyboard.press(key);
  };
  await edge(33, 'ArrowUp');
  await edge(57.7, 'ArrowDown');
  await edge(72, 'x');
  await edge(103, 'ArrowUp');
  await wait(p, (s) => s.screen === 'result', 30000);
  await wait(p, (s) => s.verified);
  const s = await state(p);
  assert.equal(s.phase, 'won', s.reason);
  assert.ok(s.bursts >= 1 && !s.practice && !s.rewardProtectionUsed);
}
// Extended desktop pass: two real players finish the same live rematch.
async function finishRace(page, skill) {
  const { seed } = await state(page);
  const sim = createRun({ seed, mode: 'race' });
  const inputs = [];
  const keys = {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    slide: 'ArrowDown',
    dash: 'x',
  };
  while (sim.phase === 'running' && sim.ticks < 3600) {
    for (const k of pilot(sim, skill))
      if (act(sim, k) && k !== 'dash') inputs.push([sim.s, keys[k]]);
    advanceSteps(sim, 1);
  }
  const deadline = Date.now() + 58000;
  let charging = false;
  while (Date.now() < deadline) {
    const s = await state(page);
    if (s.screen === 'result') return s;
    if (s.phase === 'running' && s.countdown === 0) {
      if (s.energy < 100) charging = false;
      if (!charging && s.energy >= 100 && s.dash <= 0) {
        await page.keyboard.press('x');
        charging = true;
      }
      while (inputs.length && inputs[0][0] <= s.distance + 0.3)
        await page.keyboard.press(inputs.shift()[1]);
    }
    await page.waitForTimeout(12);
  }
  throw Error('Live rematch did not settle');
}
async function checkCareer(a) {
  await capture(a, 'home');
  await tap(a, 'tasks');
  await tap(a, 'trade:sign');
  await tap(a, 'back');
  assert.equal((await state(a)).balance, 30);
  await tap(a, 'shop');
  await capture(a, 'shop');
  await tap(a, 'page:1');
  await capture(a, 'shop-more');
  await tap(a, 'bag');
  await tap(a, 'shop');
  await wait(a, (s) => s.screen === 'shop' && s.controls.some((c) => c.id === 'page:0'));
  await tap(a, 'page:0');
  await tap(a, 'item:lagoon');
  await tap(a, 'try');
  await wait(a, (s) => s.distance > 12 && s.practice && s.gear['主题'] === 'lagoon');
  await tap(a, 'pause');
  await tap(a, 'return');
  await wait(a, (s) => s.screen === 'item' && !s.practice);
  await tap(a, 'trade:purchase:lagoon');
  await tap(a, 'confirm');
  await tap(a, 'trade:equip:lagoon');
  await tap(a, 'back');
  await tap(a, 'back');
  assert.equal((await state(a)).balance, 0);
  {
    await tap(a, 'mail');
    await capture(a, 'notices');
    await tap(a, 'message:opening:announcements');
    await capture(a, 'grant');
    await tap(a, 'trade:claim:opening');
    await wait(a, (s) => s.balance === 76);
    await tap(a, 'back');
    await tap(a, 'message:opening:announcements');
    await wait(a, (s) => s.screen === 'letter');
    assert.ok(
      !(await state(a)).controls.some((c) => c.id === 'trade:claim:opening' && !c.disabled),
    );
    await tap(a, 'back');
    await tap(a, 'back');
  }
  await tap(a, 'wheel');
  await tap(a, 'trade:draw');
  await a.waitForTimeout(2560);
  if ((await state(a)).balance >= 30) {
    await tap(a, 'trade:drawPaid');
    await tap(a, 'back');
    await tap(a, 'trade:drawPaid');
    await tap(a, 'confirm');
    await a.waitForTimeout(2580);
  }
  await tap(a, 'history');
  await capture(a, 'history');
  await tap(a, 'back');
  await tap(a, 'back');
  const balance = (await state(a)).balance;
  await a.reload();
  await wait(a, (s) => s.online && s.balance === balance);
  assert.equal((await state(a)).gear['主题'], 'lagoon');
  await tap(a, 'cases');
  await tap(a, 'tab:1');
  const previewing = (s) =>
    s.screen === 'cases' &&
    s.tab === 1 &&
    s.selected === 1 &&
    s.controls.some((c) => c.id === 'start' && c.disabled);
  await wait(a, previewing);
  await tap(a, 'show-help');
  await tap(a, 'back');
  await wait(a, previewing);
  await capture(a, 'next-chapter');
  await tap(a, 'tab:0');
  await tap(a, 'start');
  await play(a);
  await wait(a, (s) => s.unlocked === 2 && s.balance === balance + 10);
  await capture(a, 'clear');
  await tap(a, 'board');
  await tap(a, 'tab:1');
  await tap(a, 'rank-level:1');
  await wait(a, (s) => s.controls.some((c) => c.id === 'peer:' + a.guest));
  await capture(a, 'ranking');
  await tap(a, 'back');
  await tap(a, 'home');
  await tap(a, 'tasks');
  await tap(a, 'trade:task:day');
  await wait(a, (s) => s.balance === balance + 25);
  await capture(a, 'tasks');
  await tap(a, 'back');
}
async function checkRace(a, b) {
  await tap(a, 'friends');
  await tap(a, 'peer:' + b.guest);
  await tap(a, 'friend:request');
  await tap(b, 'friends');
  await tap(b, 'tab:2');
  await capture(b, 'incoming');
  await tap(b, 'peer:' + a.guest);
  await tap(b, 'friend:accept');
  await tap(b, 'back');
  await tap(b, 'back');
  await tap(a, 'back');
  await tap(a, 'tab:1');
  await tap(a, 'peer:' + b.guest);
  await tap(a, 'invite');
  await tap(a, 'confirm');
  await wait(a, (s) => s.room === 'waiting');
  await a.reload();
  await wait(
    a,
    (s) => s.online && s.controls.some((c) => c.id === 'start' && c.label === '返回竞速房'),
  );
  await tap(a, 'start');
  await wait(a, (s) => s.room === 'waiting');
  await capture(a, 'recovered');
  await tap(b, 'mail');
  await tap(b, 'tab:1');
  await tap(b, /^message:.+:inbox$/);
  await tap(b, /^join:/);
  await tap(b, 'confirm');
  await wait(b, (s) => s.room === 'waiting');
  await tap(a, 'ready');
  await tap(b, 'ready');
  await Promise.all(
    [a, b].map((p) => wait(p, (s) => s.room === 'playing' && s.mode === 'race' && s.distance > 0)),
  );
  // The two players deliberately take different lines. Keep B in the middle
  // for the first obstacle so a successful jump cleanly wins the sprint for A.
  await Promise.all([
    (async () => {
      await a.waitForFunction(() => globalThis.__chase.snapshot().distance > 31);
      await a.keyboard.press('ArrowUp');
    })(),
    (async () => {
      await b.keyboard.press('ArrowDown');
      await b.waitForFunction(() => globalThis.__chase.snapshot().distance > 20);
      await b.keyboard.press('ArrowDown');
    })(),
  ]);
  await capture(a, 'duel');
  await Promise.all([a, b].map((p) => wait(p, (s) => s.screen === 'result', 60000)));
  const x = await state(a),
    y = await state(b);
  assert.equal(x.rated, true);
  assert.equal(y.rated, true);
  assert.equal(x.verdict, 1);
  assert.equal(y.verdict, -1);
  await capture(a, 'winner');
  await tap(a, 'rematch');
  await tap(b, 'rematch');
  await wait(a, (s) => s.room === 'waiting');
  await wait(b, (s) => s.room === 'waiting');
  if (fullDuel) {
    await tap(a, 'ready');
    await tap(b, 'ready');
    await Promise.all(
      [a, b].map((p) =>
        wait(p, (s) => s.room === 'playing' && s.mode === 'race' && s.distance > 0),
      ),
    );
    const [left, right] = await Promise.all([finishRace(a, 2), finishRace(b, 1)]);
    console.log(
      'Live rematch',
      [left, right].map(({ seed, distance, health, reason, verdict, rated, bursts, rival }) => ({
        seed,
        distance,
        health,
        reason,
        verdict,
        rated,
        bursts,
        rival,
      })),
    );
    assert.equal(left.seed, right.seed);
    // The same pair can race again, but can only score once per Shanghai day.
    for (const player of [left, right]) {
      assert.equal(player.rated, false);
      assert.match(player.ratingNote, /同一对玩家今天已计分/);
    }
    assert.equal(left.verdict + right.verdict, 0);
    assert(Math.max(left.distance, right.distance) >= 620);
    assert(Math.abs(left.distance - right.rival) < 1 && Math.abs(right.distance - left.rival) < 1);
    await a.waitForTimeout(1000);
    await capture(a, 'full-race');
    await capture(b, 'full-race-peer');
    await tap(a, 'rematch');
    await tap(b, 'rematch');
    await wait(a, (s) => s.room === 'waiting');
    await wait(b, (s) => s.room === 'waiting');
  }
  await tap(a, 'leave');
  await tap(a, 'confirm');
  await wait(a, (s) => !s.room);
  await tap(a, 'back');
  await tap(a, 'board');
  await tap(a, 'tab:3');
  await wait(a, (s) => s.controls.some((c) => c.id === 'peer:' + a.guest));
  await capture(a, 'points');
}
try {
  backend = await startDuelPreview();
  api = backend.api;
  assert.equal(api.hostname, '127.0.0.1');
  assert.notEqual(backend.urls[0], backend.urls[1]);
  const a = await player(390, 844);
  await checkCareer(a);
  const b = await player(360, 640);
  await checkRace(a, b);
  assert.deepEqual(faults, []);
  console.log(
    'Verified two independent guests, career, wallet, social, room recovery, fair duel and rematch.',
  );
} catch (e) {
  console.log(faults);
  for (const [i, p] of pages.entries()) {
    const s = await state(p);
    console.log(
      'stopped',
      i,
      s?.screen,
      s?.lock,
      s?.toast,
      s?.room,
      s?.phase,
      s?.distance,
      s?.unlocked,
      s?.syncMessage,
      s?.controls.map((c) => c.id.split(':')[0]),
    );
    await p.screenshot({ path: fileURLToPath(new URL('failure' + i + '.png', out)) });
  }
  throw e;
} finally {
  await browser.close();
  await backend?.close();
}
