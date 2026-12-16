import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { saveEvidence } from '../scripts/evidence.mjs';
import {
  runBrowser,
  installClock,
  driver,
  click,
  calibrate,
  frame,
  screen,
  checkBrowser,
  snapshot,
} from '../scripts/browser-tools.mjs';
import { JOURNEY, LENGTH, routeById } from '../src/content.mjs';
import { buildId } from '../scripts/identity.mjs';

const save = process.argv.includes('--evidence');
const dir = save ? 'docs/qa' : 'outputs/qa';
const report = {
  platform: 'Chromium desktop, emulated touch and synthetic deviceorientation',
  runtime: await buildId(),
  sizes: [],
  routes: [],
  checks: [],
  errors: [],
};
const errors = report.errors;
await mkdir(dir, { recursive: true });
const check = (label) => {
  console.log('OK', label);
  report.checks.push(label);
};
async function snap(p, name, wait = 409) {
  if (wait) await p.waitForTimeout(wait);
  const wrong = await p.evaluate(() => {
    const buttons = Array.from(document.querySelectorAll('#game button')).filter(
      (b) => b.offsetWidth && getComputedStyle(b).visibility === 'visible',
    );
    const notice = document.getElementById('notice');
    const toast = notice.hidden ? null : notice.getBoundingClientRect();
    return buttons.flatMap((b) => {
      const r = b.getBoundingClientRect(),
        x = r.x + r.width / 2,
        y = r.y + r.height / 2;
      if (
        r.left < -0.5 ||
        r.top < -0.5 ||
        r.bottom > innerHeight + 0.5 ||
        r.right > innerWidth + 0.5 ||
        Math.min(r.width, r.height) < 43.9 ||
        (toast &&
          r.left < toast.right &&
          r.right > toast.left &&
          r.top < toast.bottom &&
          r.bottom > toast.top) ||
        !b.contains(document.elementFromPoint(x, y))
      )
        return [b.id || b.innerText || b.ariaLabel, r.toJSON()];
      return [];
    });
  });
  assert.deepEqual(
    wrong,
    [],
    name + ' has obscured or undersized buttons ' + JSON.stringify(wrong),
  );
  const { width, height } = p.viewportSize();
  if (name) await snapshot(p, dir + '/' + name + '-' + width + 'x' + height + '.png');
}
const read = (p) => p.evaluate(() => window.SmallGamesDev.inspect().game);
const distance = (p) => p.evaluate(() => Number(document.querySelector('#game').dataset.distance));
const state = (p) => p.locator('#game').getAttribute('data-screen');
async function press(p, sel, key) {
  await click(p, sel);
  try {
    await screen(p, key);
  } catch (e) {
    console.log(
      'Stalled transition',
      sel,
      key,
      await state(p),
      errors.slice(-3),
      await p.textContent('#loading-label'),
    );
    await p.screenshot({ path: 'outputs/qa/last-error.png' });
    throw e;
  }
}

async function layouts(b, url) {
  for (const [width, height] of [
    [844, 390],
    [390, 844],
    [568, 320],
    [667, 320],
    [844, 360],
    [896, 414],
    [1024, 768],
    [1366, 768],
  ]) {
    const p = await b.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true });
    checkBrowser(p, errors);
    await p.goto(url);
    await screen(p, 'home');
    const main = width === 844 && height === 390,
      portrait = width === 390;
    assert.equal(await p.locator('#game').getAttribute('data-rotated'), String(portrait));
    assert.equal(await p.locator('[data-toggle]').count(), 0);
    let label = (id) => (main ? id : '');
    await snap(p, main || portrait || width === 1024 ? 'home' : '');
    await press(p, '#routes-button', 'routes');
    await snap(p, label('routes'));
    await click(p, '[data-route=cloudpass]');
    assert.equal(await state(p), 'routes');
    assert.match(await p.textContent('#notice'), /完成/);
    await snap(p, '', 100);
    await press(p, '#routes-screen .back', 'home');
    await press(p, '#help-button', 'help');
    await snap(p, label('help'));
    for (let i = 1; i <= 2; i++) {
      await click(p, '[data-page="' + i + '"]');
      assert.equal(await p.locator('[data-page="' + i + '"]').getAttribute('aria-pressed'), 'true');
      await snap(p, label('guide-' + i), 132);
    }
    await press(p, '#help-screen .back', 'home');
    await press(p, '#settings-button', 'settings');
    await snap(p, label('settings'));
    await click(p, '[data-choice=music]');
    assert.equal(await p.locator('[data-choice=music]').getAttribute('aria-checked'), 'false');
    await press(p, '#settings-screen .back', 'home');
    await press(p, '#start-game', 'play');
    await snap(p, main || portrait ? 'play' : '');
    const touch = await p.context().newCDPSession(p);
    const box = await p.locator('#steer-right').boundingBox();
    const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [at] });
    await p.waitForFunction(() => Number(document.getElementById('game').dataset.x) > 0.51);
    await touch.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
    await p.waitForTimeout(410);
    assert.ok(Number(await p.locator('#game').getAttribute('data-x')) < 4.2);
    await press(p, '#pause-button', 'pause');
    const stopped = await distance(p);
    await snap(p, label('pause'));
    assert.equal(await distance(p), stopped);
    if (main) {
      await press(p, '#pause-screen [data-go=settings]', 'settings');
      await press(p, '#settings-screen .back', 'pause');
      await press(p, '#pause-screen [data-go=help]', 'help');
      await press(p, '#help-screen .back', 'pause');
      assert.equal(await distance(p), stopped);
    }
    await press(p, '#resume-game', 'play');
    await p.waitForFunction(
      (d) => Number(document.querySelector('#game').dataset.distance) > d,
      stopped,
    );
    await p.evaluate(() => dispatchEvent(new Event('blur')));
    await screen(p, 'pause');
    await press(p, '#pause-screen [data-go=home]', 'home');
    if (main) {
      await p.reload();
      await screen(p, 'home');
      await press(p, '#settings-button', 'settings');
      assert.equal(await p.locator('[data-choice=music]').getAttribute('aria-checked'), 'false');
    }
    report.sizes.push([width, height]);
    await p.close();
    console.log(width + 'x' + height, 'touch, hit targets, pause, blur');
  }
  check(
    'Touch targets, rotated coordinates, background pause, nested navigation, settings persistence',
  );
}

async function guide(b, url) {
  const page = await b.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 844, height: 390 },
  });
  checkBrowser(page, errors);
  await installClock(page);
  await page.goto(url + '?dev=1');
  await screen(page, 'home');
  await page.evaluate(() => window.sessionDriver.arm());
  await press(page, '#start-game', 'play');
  assert.match(await page.textContent('#tutorial'), /双铃/);
  await click(page, '#tutorial');
  assert.equal((await read(page)).progress.seen, 63);
  await press(page, '#pause-button', 'pause');
  await press(page, '#pause-retry', 'play');
  assert.equal(await page.locator('#tutorial').isVisible(), false);
  await page.waitForTimeout(110);
  await page.reload();
  await screen(page, 'home');
  assert.equal((await read(page)).progress.seen, 63);
  await press(page, '#help-button', 'help');
  await click(page, '#relearn');
  assert.equal((await read(page)).progress.seen, 0);
  await snap(page, '', 160);
  await press(page, '#help-screen .back', 'home');
  await page.evaluate(() => window.sessionDriver.arm());
  await press(page, '#start-game', 'play');
  assert.match(await page.textContent('#tutorial'), /双铃/);
  const tick = async (n) => {
    for (let i = 0; i < n; i++) await frame(page, 0.1);
  };
  await tick(27);
  assert.match(await page.textContent('#alert'), /现在起跳/);
  await click(page, '#jump');
  await tick(5);
  assert.match(await page.textContent('#tutorial'), /左右拖动/);
  assert.equal((await read(page)).jumps, 1);
  assert.ok((await read(page)).energy < 100);
  await tick(28);
  await click(page, '#skill');
  await tick(1);
  assert.equal((await read(page)).skills, 1);
  assert.ok((await read(page)).progress.seen & 32);
  await press(page, '#pause-button', 'pause');
  await press(page, '#pause-screen [data-go=home]', 'home');
  await calibrate(page);
  await press(page, '#routes-button', 'routes');
  await press(page, '[data-route=snowline]', 'play');
  const drive = driver('snowline', (await read(page)).seed);
  let gate = false,
    boost = false,
    combo = false;
  for (let i = 0; i < 180; ++i) {
    const tip = await page.textContent('#tutorial');
    gate ||= tip.includes('金门');
    boost ||= tip.includes('加速');
    combo ||= tip.includes('六星');
    if (gate && boost && combo) break;
    await frame(page, 0.1, drive.next(0.1));
  }
  assert.ok(gate && boost && combo);
  await page.close();
  check(
    'Skip, retry, durable hints, manual replay of steering/speed/combo and challenge gate hint',
  );
}

async function sensors(b, url) {
  const opts = { isMobile: true, hasTouch: true, viewport: { width: 844, height: 390 } };
  const p = await b.newPage(opts);
  checkBrowser(p, errors);
  await installClock(p);
  await p.goto(url + '?dev=1');
  await screen(p, 'home');
  await calibrate(p);
  await p.evaluate(() => window.sessionDriver.arm());
  await press(p, '#start-game', 'play');
  const touch = await p.context().newCDPSession(p);
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ id: 1, x: 425, y: 157 }],
  });
  await touch.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ id: 1, x: 426, y: 254 }],
  });
  for (let i = 0; i < 8; i++) await frame(p, 0.05, [12, -31]);
  const combined = await read(p);
  assert.ok(combined.vx > 4 && combined.speed < 19, 'tilt can steer during vertical braking');
  await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  // Let Chromium retire the CDP drag gesture before Playwright starts a tap.
  // Verify that the live throttle has actually returned to cruise on release.
  for (let i = 0; i < 4; i++) await frame(p, 0.05, [0, -31]);
  assert.ok((await read(p)).speed > combined.speed + 3);
  await touch.detach();
  await press(p, '#pause-button', 'pause');
  await press(p, '#pause-retry', 'play');
  for (let i = 0; i < 8; i++) await frame(p, 0.05, [15, -12]);
  let s = await read(p);
  assert.ok(s.x > 1.67 && s.speed > 33, JSON.stringify(s));
  for (let i = 0; i < 11; i++) await frame(p, 0.05, [-17, -50]);
  s = await read(p);
  assert.ok(s.x < 1 && s.speed < 19);
  await press(p, '#pause-button', 'pause');
  await press(p, '#pause-screen [data-go=settings]', 'settings');
  await click(p, '#calibrate');
  await p.evaluate(() => window.sessionDriver.sensor(-8, -24));
  await press(p, '#settings-screen .back', 'pause');
  await press(p, '#resume-game', 'play');
  for (let i = 0; i < 14; i++) await frame(p, 0.05, [-8, -24]);
  assert.ok(Math.abs((await read(p)).vx) < 0.07);
  await press(p, '#pause-button', 'pause');
  await press(p, '#pause-retry', 'play');
  for (let i = 0; i < 7; i++) await frame(p, 0.05, [1, -14]);
  const last = await read(p);
  assert.ok(last.x > 0.52 && last.vx > 2);
  for (let i = 0; i < 23; i++) await frame(p, 0.05);
  assert.ok(Math.abs((await read(p)).vx) < 0.2, 'old samples clear after signal loss');
  const gestures = await p.context().newCDPSession(p);
  const dispatch = (type, touchPoints) =>
    gestures.send('Input.dispatchTouchEvent', { type, touchPoints });
  const r = await p.locator('#pause-button').boundingBox();
  const button = { id: 2, x: r.x + r.width / 2, y: r.y + r.height / 2 };
  await dispatch('touchStart', [button]);
  await dispatch('touchMove', [{ ...button, y: 190 }]);
  await dispatch('touchEnd', []);
  assert.equal(await state(p), 'play', 'sliding off the pause button cancels the tap');
  const steering = { id: 1, x: 90, y: 193 };
  await dispatch('touchStart', [steering]);
  await frame(p, 0.04);
  await dispatch('touchStart', [steering, button]);
  await dispatch('touchEnd', []);
  await screen(p, 'pause');
  await gestures.detach();
  await press(p, '#resume-game', 'play');
  for (let i = 0; i < 13; i++) await frame(p, 0.05);
  assert.ok(Math.abs((await read(p)).vx) < 0.2, 'steering released while paused');
  check('Touch release off pause cancels; another finger can pause during steering');
  await p.close();
  check(
    'Opt-in, neutral calibration, steering, pitch, touch braking during tilt, stale device data',
  );

  const denied = await b.newPage(opts);
  checkBrowser(denied, errors);
  await installClock(denied, { permissions: 'denied' });
  await denied.goto(url);
  await screen(denied, 'home');
  await click(denied, '#tilt-home');
  assert.match(await denied.textContent('#notice'), /权限/);
  assert.equal(await denied.locator('#tilt-home').getAttribute('aria-pressed'), 'false');
  await press(denied, '#start-game', 'play');
  const session = await denied.context().newCDPSession(denied);
  const multi = (type, touchPoints) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints });
  const finger = { id: 1, x: 729, y: 224 };
  await multi('touchStart', [finger, { id: 2, x: 421, y: 142 }]);
  await multi('touchMove', [finger, { id: 2, x: 421, y: 260 }]);
  await denied.waitForFunction(
    () =>
      Number(document.querySelector('#game').dataset.x) > 1 &&
      Number(document.querySelector('#speed b').textContent) < 66,
  );
  await multi('touchEnd', []);
  await denied.setViewportSize({ width: 390, height: 844 });
  await denied.waitForFunction(() => document.querySelector('#game').dataset.rotated === 'true');
  await press(denied, '#pause-button', 'pause');
  await denied.close();
  check('Denied permission, two-finger turn with independent braking, rotation during play');

  const quiet = await b.newPage(opts);
  checkBrowser(quiet, errors);
  await installClock(quiet);
  await quiet.goto(url);
  await screen(quiet, 'home');
  await click(quiet, '#tilt-home');
  await quiet.waitForFunction(() =>
    document.querySelector('#notice').textContent.includes('未收到体感数据'),
  );
  assert.equal(await quiet.locator('#tilt-home').getAttribute('aria-pressed'), 'false');
  await quiet.close();
  check('No samples after permission, automatic touch fallback');
}

async function journeys(b, url) {
  const p = await b.newPage({
    isMobile: true,
    hasTouch: true,
    viewport: { width: 844, height: 390 },
  });
  checkBrowser(p, errors);
  await installClock(p);
  await p.goto(url + '?dev=1');
  await screen(p, 'home');
  const gl = await p.evaluate(() => {
    const context = document.querySelector('canvas').getContext('webgl2');
    const ext = context.getExtension('WEBGL_debug_renderer_info');
    return ext ? context.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL 2';
  });
  report.gpu = gl;
  await calibrate(p);
  await p.evaluate(() => window.sessionDriver.arm());
  await press(p, '#watch', 'play');
  for (let i = 0; i < 20 && (await distance(p)) < 28; i++) await frame(p, 0.08);
  assert.equal((await read(p)).render.preparing, true);
  await press(p, '#pause-button', 'pause');
  await press(p, '#pause-retry', 'play');
  const fresh = await read(p);
  assert.equal(fresh.render.preparing, false);
  assert.equal(fresh.render.landscapes, 1);
  assert.equal(fresh.d, 0);
  check('Discard a partially built landscape on immediate retry');
  for (let i = 0; i < 58; i++) await frame(p, 0.08);
  assert.equal(await p.locator('#game').getAttribute('data-cinema'), 'true');
  assert.equal(await p.locator('#effect').evaluate((el) => el.classList.contains('show')), false);
  const distanceBefore = await distance(p);
  await p.touchscreen.tap(440, 224);
  const stateAfter = await read(p);
  assert.ok(!stateAfter.watch && stateAfter.practice);
  assert.equal(await distance(p), distanceBefore);
  assert.equal(await p.locator('#game').getAttribute('data-cinema'), 'false');
  assert.match(await p.textContent('#mode'), /不记成绩/);
  for (let i = 0; i < 2600 && (await frame(p, 0.1, [0, -31]))[0] === 'play'; i++);
  assert.equal((await read(p)).progress.runs, 0);
  await screen(p, 'result');
  assert.equal((await read(p)).status, 'failed');
  await press(p, '#result-screen [data-go=home]', 'home');
  check('Hands-off tour, continuous handoff, practice reward isolation, failure without steering');
  await press(p, '#routes-button', 'routes');
  await press(p, '[data-route=snowline]', 'play');
  let failure;
  for (let i = 0; i < 800; i++) {
    const a = await frame(p, 0.05, [0, -31]);
    if (a[0] === 'result') {
      failure = await read(p);
      break;
    }
  }
  await screen(p, 'result');
  failure ??= await read(p);
  assert.equal(failure?.status, 'failed');
  assert.ok(await p.textContent('#reason'));
  assert.deepEqual(failure.progress.completed, []);
  await press(p, '#retry', 'play');
  assert.equal((await read(p)).seed, failure.seed);
  check('Challenge failure, explanation, same-seed retry without unlock');
  let attempt = 1;
  for (const id of ['snowline', 'cloudpass', 'wavecrest', 'endless', 'dream']) {
    if (id === 'dream') {
      await press(p, '#pause-button', 'pause');
      await press(p, '#pause-screen [data-go=home]', 'home');
      await press(p, '#start-game', 'play');
    }
    const start = await read(p);
    assert.equal(start.route, id);
    const { run, next } = driver(id, start.seed);
    const set = new Set();
    let peakTextures = 0,
      peakGeometry = 0,
      peakCalls = 0,
      final;
    for (let i = 0; i < 7000; i++) {
      const [screen, d] = await frame(p, 0.05, next(0.05));
      if (i % 39 === 0 || screen === 'result') {
        const s = await read(p);
        set.add(s.stage);
        assert.ok(s.render.landscapes <= 2);
        if (s.d % LENGTH >= 100) {
          assert.equal(s.render.preparing, false, 'Next landscape unfinished at ' + s.d);
          const next = Math.floor(s.d / LENGTH) + 1;
          assert.equal(s.render.landscapes, next * LENGTH < run.length ? 2 : 1);
        }
        peakTextures = Math.max(peakTextures, s.render.textures);
        peakGeometry = Math.max(peakGeometry, s.render.geometries);
        peakCalls = Math.max(peakCalls, s.render.calls);
        final = s;
      }
      if (screen === 'result' || (id === 'endless' && d > LENGTH * (JOURNEY.length + 1))) break;
    }
    assert.equal(set.size, routeById(id).scenes.length);
    const row = {
      id,
      peakTextures,
      peakGeometry,
      peakCalls,
      status: final.status,
      stages: Array.from(set),
      d: Math.floor(final.d),
      stars: final.stars,
    };
    report.routes.push(row);
    console.log(JSON.stringify(row));
    assert.ok(peakTextures <= 11);
    assert.equal(
      final.status,
      id === 'endless' ? 'playing' : 'complete',
      id + ' ' + (await p.textContent('#reason')),
    );
    assert.ok(final.health >= 100 && final.gaps >= 2 * run.route.scenes.length);
    if (id !== 'endless') {
      assert.equal(final.progress.runs, ++attempt);
      assert.ok(final.progress.completed.includes(id));
      if (id !== 'dream') await press(p, '#next', 'play');
    }
  }
  await p.reload();
  await screen(p, 'home');
  const stored = await read(p);
  assert.equal(stored.progress.runs, 5);
  assert.deepEqual(stored.progress.completed.sort(), [
    'cloudpass',
    'dream',
    'snowline',
    'wavecrest',
  ]);
  await p.close();
  check(
    'Four completions, sequential unlocks and clean gates; endless orbit, bounded residency and reload',
  );

  // Capture winning and losing states from an ordinary build without debug UI.
  for (const [width, height] of [
    [844, 390],
    [568, 320],
  ]) {
    const q = await b.newPage({ isMobile: true, hasTouch: true, viewport: { width, height } });
    checkBrowser(q, errors);
    await installClock(q);
    await q.goto(url + '?dev=0');
    await screen(q, 'home');
    await calibrate(q);
    await q.evaluate(() => window.sessionDriver.arm());
    await press(q, '#routes-button', 'routes');
    await press(q, '[data-route=snowline]', 'play');
    for (let i = 0; i < 680 && (await frame(q, 0.05, [0, -31]))[0] === 'play'; i++);
    await screen(q, 'result');
    await snap(q, width === 844 ? 'failure' : '');
    await press(q, '#retry', 'play');
    const drive = driver('snowline');
    for (let i = 0; i < 1310; i++) {
      const [state, d] = await frame(q, 0.05, drive.next(0.05));
      if (d >= 216 && d < 218 && width === 844) await snap(q, 'gate', 55);
      if (state === 'result') break;
    }
    await screen(q, 'result');
    assert.equal(await q.textContent('#ending'), '航线完成');
    if (width === 844) await snap(q, 'challenge');
    await press(q, '#result-screen [data-go=home]', 'home');
    await press(q, '#start-game', 'play');
    const dream = driver();
    for (let i = 0; i < 2600 && (await frame(q, 0.05, dream.next(0.05)))[0] === 'play'; i++);
    assert.equal(await q.textContent('#ending'), '飞越星海');
    await snap(q, width === 844 ? 'complete' : '');
    await q.close();
  }
  check('Locked-off developer controls and usable end states at 844×390 and 568×320');
}
async function persistence(b, url) {
  const page = await b.newPage({
    viewport: { width: 667, height: 320 },
    hasTouch: true,
    isMobile: true,
  });
  checkBrowser(page, errors);
  await page.addInitScript(() =>
    Object.defineProperty(window, 'indexedDB', {
      get() {
        throw Error('unavailable');
      },
    }),
  );
  await page.goto(url);
  await screen(page, 'home');
  assert.match(await page.textContent('#notice'), /本机存档不可用/);
  await snap(page, 'small-storage-blocked');
  await press(page, '#start-game', 'play');
  await page.waitForFunction(() => Number(document.querySelector('#game').dataset.distance) > 10);
  await page.close();
  const old = await b.newPage({
    viewport: { width: 844, height: 390 },
    isMobile: true,
    hasTouch: true,
  });
  checkBrowser(old, errors);
  await old.addInitScript(() => {
    localStorage.setItem(
      'skybound-odyssey:host:progress',
      JSON.stringify({
        version: '8',
        value: { version: 1, completed: ['snowline'], runs: 11, records: { snowline: 9876 } },
      }),
    );
  });
  await old.goto(url);
  await screen(old, 'home');
  await press(old, '#routes-button', 'routes');
  assert.equal(await old.locator('[data-route=cloudpass]').getAttribute('data-locked'), 'false');
  assert.match(await old.textContent('[data-route=snowline]'), /9876/);
  await press(old, '#routes-screen .back', 'home');
  await press(old, '#settings-button', 'settings');
  await click(old, '[data-choice=music]');
  await old.waitForTimeout(100);
  await old.reload();
  await screen(old, 'home');
  await press(old, '#settings-button', 'settings');
  assert.equal(await old.locator('[data-choice=music]').getAttribute('aria-checked'), 'false');
  await old.close();
  check('Blocked save fallback and v1 storage migration into IndexedDB');
}
async function developer(b, url) {
  const p = await b.newPage({ viewport: { width: 1096, height: 616 } });
  checkBrowser(p, errors);
  await p.goto(url + '?dev=1');
  await screen(p, 'home');
  await p.getByRole('button', { name: '开发者调试', exact: true }).click();
  assert.equal(await p.locator('[data-actions] button').count(), 15);
  await p.getByRole('button', { name: /开关 · 生命 350/ }).click();
  await p.getByRole('button', { name: /试玩 · 星海彼岸/ }).click();
  await screen(p, 'play');
  const s = await read(p);
  assert.equal(s.stage, 'orbit');
  assert.equal(s.stats.health, 350);
  assert.ok(s.history.length >= 2);
  assert.ok(s.practice);
  await p.waitForFunction(() => document.activeElement?.id === 'surface', null, { timeout: 2600 });
  await p.keyboard.down('ArrowRight');
  await p.waitForFunction(() => Number(document.querySelector('#game').dataset.x) > 0.35);
  await p.keyboard.up('ArrowRight');
  await p.keyboard.press('Escape');
  await screen(p, 'pause');
  await p.locator('#pause-retry').click();
  await screen(p, 'play');
  assert.equal((await read(p)).stage, 'orbit');
  await p.close();
  check('Developer scene picker and practice retry; keyboard input, Escape');
}

await runBrowser(async (b, url) => {
  report.browser = b.version();
  for (const suite of [layouts, guide, sensors, persistence, developer, journeys]) {
    if (!process.env.SUITE || process.env.SUITE === suite.name) await suite(b, url);
  }
});
assert.deepEqual(errors, []);
assert.equal(report.runtime, await buildId(), 'Runtime changed during browser tests');
if (!process.env.SUITE)
  await saveEvidence(dir + '/report.json', JSON.stringify(report, null, 2) + '\n');
console.log('Browser scenarios passed');
