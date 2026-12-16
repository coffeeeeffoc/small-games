// Optional Android smoke test. Only run on the dedicated, offline AVD.
// The WebView is observed over the test bridge. All input comes from Android.
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { saveEvidence } from '../scripts/evidence.mjs';
import { _android, expect as baseExpect } from '@playwright/test';
import assert from 'node:assert/strict';
import { buildId, sha256 } from '../scripts/identity.mjs';
const target = 'emulator-5584';
const apk = 'outputs/skybound-android-preview.apk';
const config = JSON.parse(await readFile('outputs/android-preview.json', 'utf8'));
const app = 'com.coffeeeeffoc.skybound.preview';
assert.equal(config.package, app);
const save = process.argv.includes('--evidence');
const dest = save ? 'docs/qa' : 'outputs';
const journey = process.argv.includes('--journey') || save;
const pictures = new Map();
const adb = (...args) =>
  execFileSync('adb', ['-s', target, ...args], {
    encoding: 'utf8',
    timeout: 45000,
    windowsHide: true,
  }).trim();
assert.equal(adb('emu', 'avd', 'name').split(/\r?\n/)[0].trim(), 'Skybound_Pixel_34');
assert.equal(await sha256(apk), config.sha256);
assert.equal(await buildId(), config.runtime);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const start = () => adb('shell', 'am', 'start', '-W', '-n', app + '/.FlightActivity');
if (process.argv.includes('--install')) console.log(adb('install', '-r', apk));
const installed = adb('shell', 'pm', 'path', app).replace(/^package:/, '');
assert.ok(installed.startsWith('/data/app/') && installed.endsWith('/base.apk'));
assert.equal(adb('shell', 'sha256sum', installed).split(/\s/)[0], config.sha256);
const sensor = (x, y, z) => adb('emu', 'sensor', 'set', 'acceleration', [x, y, z].join(':'));
const screen = async (name) => {
  const buffer = execFileSync('adb', ['-s', target, 'exec-out', 'screencap', '-p'], {
    timeout: 20000,
    windowsHide: true,
    maxBuffer: 18 * 1024 * 1024,
  });
  await saveEvidence('outputs/android-' + name + '.png', buffer);
  if (save && name !== 'error') {
    const jpg = execFileSync(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-i',
        'pipe:0',
        '-frames:v',
        '1',
        '-q:v',
        '2',
        '-c:v',
        'mjpeg',
        '-f',
        'image2pipe',
        'pipe:1',
      ],
      { input: buffer, timeout: 20000, windowsHide: true, maxBuffer: 12 * 1024 * 1024 },
    );
    pictures.set(name, jpg);
  }
};
const neutral = () => sensor(5, 0, 8.44);
neutral();
adb('shell', 'am', 'force-stop', app);
start();
await sleep(2900);
const devices = await _android.devices();
const dev = devices.find((d) => d.serial() === target);
assert(dev);
const report = {
  ...config,
  airplaneMode: adb('shell', 'settings', 'get', 'global', 'airplane_mode_on') === '1',
  device: 'Pixel 3a profile, isolated local Android Emulator x86_64',
  api: adb('shell', 'getprop', 'ro.build.version.sdk'),
  errors: [],
  steps: [],
};
const expect = baseExpect.configure({ timeout: 25000 });
try {
  const view = await dev.webView({ pkg: app }, { timeout: 22000 }),
    p = await view.page();
  p.setDefaultTimeout(20000);
  p.on('console', (m) => {
    if (m.type() === 'error') report.errors.push(m.text().slice(0, 420));
  });
  p.on('pageerror', (e) => report.errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400) report.errors.push(r.status() + ' ' + r.url());
  });
  p.on('request', (r) => {
    if (/^https?:/.test(r.url()) && !r.url().startsWith('https://appassets.androidplatform.net/'))
      report.errors.push(r.url().slice(0, 200));
  });
  await p.waitForSelector('#game[data-screen=home]', { state: 'visible' });
  const state = (s) => expect(p.locator('#game')).toHaveAttribute('data-screen', s);
  const get = () =>
    p.evaluate(() => ({
      state: document.querySelector('#game')?.dataset.screen,
      d: Number(document.querySelector('#game')?.dataset.distance),
      x: Number(document.querySelector('#game')?.dataset.x),
      tilt: document.querySelector('#tilt-home')?.getAttribute('aria-pressed'),
      speed: Number(document.querySelector('#speed b')?.textContent),
      orientation: window.latestGround,
      stage: document.querySelector('#stage')?.textContent,
      warning: document.getElementById('notice')?.innerText ?? '',
    }));
  const tap = async (selector, delay = 455) => {
    await p.waitForFunction(() => !document.hidden && document.hasFocus());
    if (delay) await sleep(delay);
    adb('shell', 'input', 'tap', ...(await tapPoint(selector)));
  };
  const tapPoint = (selector) =>
    p.locator(selector).evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [r.x + r.width / 2, r.y + r.height / 2].map((v) =>
        String(Math.round(v * devicePixelRatio)),
      );
    });
  await sleep(700);
  report.webview = await p.evaluate(() => {
    const game = document.getElementById('game');
    const gl = document.getElementById('world')?.getContext('webgl2');
    const debug = gl?.getExtension('WEBGL_debug_renderer_info');
    return {
      url: location.href,
      secure: isSecureContext,
      webgl2: !!gl,
      gpu: debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL),
      ua: navigator.userAgent,
      viewport: [innerWidth, innerHeight],
      pixelRatio: devicePixelRatio,
      angle: screen.orientation?.angle ?? window.orientation,
      api: typeof DeviceOrientationEvent,
      screen: game?.dataset.screen,
      dialMask: !!(
        getComputedStyle(document.querySelector('.dial')).webkitMaskImage ??
        getComputedStyle(document.querySelector('.dial')).maskImage
      )?.includes('radial-gradient'),
    };
  });
  console.log(report.webview, report.errors);
  assert.ok(
    report.airplaneMode &&
      report.webview.secure &&
      report.webview.webgl2 &&
      report.webview.dialMask,
  );
  await state('home');
  await screen('home');
  await tap('#help-button');
  await state('help');
  adb('shell', 'input', 'keyevent', '4');
  await state('home');
  report.steps.push('Home, guide, native back');
  if ((await get()).tilt === 'true') {
    await tap('#tilt-home');
    await expect(p.locator('#tilt-home')).toHaveAttribute('aria-pressed', 'false');
  }
  await tap('#tilt-home');
  await p.evaluate(() => {
    window.latestGround = null;
    window.addEventListener('deviceorientation', (e) => {
      window.latestGround = [e.beta, e.gamma];
    });
  });
  await sleep(230);
  sensor(5.04, 0.06, 8.42);
  await sleep(210);
  neutral();
  await expect(p.locator('#tilt-home')).toHaveAttribute('aria-pressed', 'true');
  await sleep(450);
  const calibrated = await get();
  console.log('calibrated', calibrated);
  report.calibrated = calibrated;
  await tap('#start-game');
  await state('play');
  await p.waitForFunction(() => Number(document.querySelector('#game').dataset.distance) > 2);
  const before = await get();
  console.log('before', before);
  sensor(2.1, 3.05, 9.04);
  await p.waitForFunction(
    () =>
      window.latestGround?.[0] > 6 &&
      +document.querySelector('#speed b').textContent > 116 &&
      +document.querySelector('#game').dataset.x > 0.6,
    undefined,
    { timeout: 3700 },
  );
  const clockwise = await get();
  console.log('right', clockwise);
  sensor(7.4, -4.25, 4.8);
  await p.waitForFunction(
    () =>
      window.latestGround?.[0] < -6 &&
      +document.querySelector('#speed b').textContent < 95 &&
      +document.querySelector('#game').dataset.x < -0.2,
    undefined,
    { timeout: 3950 },
  );
  const counter = await get();
  console.log('left', counter);
  neutral();
  await sleep(335);
  report.sensorTrace = [before, clockwise, counter];
  report.measuredSteering = clockwise.x > before.x + 0.13 && counter.x < clockwise.x - 0.13;
  report.measuredSpeed = clockwise.speed > counter.speed + 4;
  assert.ok(report.measuredSteering && report.measuredSpeed);
  report.steps.push(
    'Emulated XYZ accelerometer to WebView orientation, steer both ways, speed up, brake',
  );
  // Start the timing test from a known state. Direction and braking alone
  // cannot carry this run across the first broken bridge.
  await p.waitForSelector('#game[data-screen=result]', { timeout: 14000 });
  assert.match(await p.locator('#result-screen').innerText(), /坠入云隙|滑出了航线/);
  report.steps.push('Gravity steering alone cannot complete a run');
  await tap('#retry');
  await state('play');
  // Separately measure a hands-off run after the emulated gravity has settled.
  // PNG capture and JPEG encoding can outlast the next reaction window.
  await p.waitForFunction(() => Number(document.querySelector('#game').dataset.distance) >= 53);
  await screen('play');
  await p.waitForSelector('#game[data-screen=result]', { timeout: 14000 });
  const fall = await get();
  assert.ok(fall.d >= 91 && fall.d <= 98);
  assert.match(await p.locator('#result-screen').innerText(), /坠入云隙/);
  report.steps.push('A hands-off run ends at the first cliff');
  await screen('fall');
  await tap('#retry');
  await state('play');
  const jumpPoint = await tapPoint('#jump'),
    pausePoint = await tapPoint('#pause-button');
  await p.evaluate(() => {
    window.jumpTrace = [];
    document.addEventListener(
      'pointerdown',
      (event) => {
        window.jumpTrace.push({
          target: event.target.closest('button')?.id,
          d: Number(document.querySelector('#game').dataset.distance),
        });
      },
      { capture: true, once: true },
    );
  });
  await p.waitForFunction(
    () => document.querySelector('#game').dataset.urgent === 'true',
    undefined,
    { timeout: 10000 },
  );
  adb('shell', 'input', 'tap', ...jumpPoint);
  const approach = await p.evaluate(() => window.jumpTrace[0]);
  console.log('Takeoff', jumpPoint, approach);
  assert.equal(approach?.target, 'jump');
  await p.waitForFunction(
    () => Number(document.querySelector('#game').dataset.distance) > 104,
    undefined,
    { timeout: 8000 },
  );
  await state('play');
  const landing = await get();
  report.jump = { fall: fall.d, approach: approach.d, landing: landing.d };
  report.steps.push('Retry, native touch jump and clear the first gap');
  const touchBefore = await get();
  const [x, y] = await p.evaluate(() =>
    [innerWidth * 0.81, innerHeight * 0.6].map((v) => String(Math.round(v * devicePixelRatio))),
  );
  adb('shell', 'input', 'swipe', x, y, x, y, '475');
  const touchAfter = await get();
  console.log('touch', touchBefore, touchAfter);
  report.touchTrace = [touchBefore, touchAfter];
  assert.ok(touchAfter.x > touchBefore.x + 0.1);
  adb('shell', 'input', 'tap', ...pausePoint);
  await state('pause');
  const d = (await get()).d;
  await sleep(600);
  assert.equal((await get()).d, d);
  adb('shell', 'input', 'keyevent', '4');
  await state('play');
  await p.waitForFunction(
    (d) => Number(document.querySelector('#game').dataset.distance) > d + 1,
    d,
  );
  report.steps.push('Tap, steering, pause, native back resumes');
  adb('shell', 'input', 'keyevent', '3');
  await sleep(1400);
  start();
  await sleep(1100);
  await state('pause');
  await tap('#pause-screen [data-go=home]');
  await state('home');
  report.steps.push('Android Home, resume paused, return to title');
  await tap('#settings-button');
  await state('settings');
  const music = p.locator('[data-choice=music]');
  const saved = (await music.getAttribute('aria-checked')) === 'true' ? 'false' : 'true';
  await tap('[data-choice=music]');
  await expect(music).toHaveAttribute('aria-checked', saved);
  await sleep(280);
  await p.reload();
  await state('home');
  await tap('#settings-button');
  await state('settings');
  await expect(music).toHaveAttribute('aria-checked', saved);
  await tap('#settings-screen .back');
  await state('home');
  report.steps.push('Settings persist through WebView reload');
  if (journey) {
    await tap('#watch');
    await state('play');
    let last = '';
    await p.evaluate(() => {
      window.cadence = [];
      let previous;
      const sample = (now) => {
        if (previous !== undefined) window.cadence.push(now - previous);
        previous = now;
        if (document.getElementById('game').dataset.screen === 'play')
          requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    });
    const start = Date.now();
    const points = [];
    for (let i = 0; i < 600; i++) {
      const s = await get();
      if (s.stage !== last) {
        console.log(s.stage, s.d);
        points.push([s.stage, s.d]);
        last = s.stage;
      }
      if (s.state === 'result') break;
      if (s.state !== 'play') throw Error('Unexpected ' + s.state);
      await sleep(510);
    }
    await state('result');
    report.journey = {
      stages: points,
      finish: await get(),
      elapsed: Math.round((Date.now() - start) / 10) / 100,
    };
    await sleep(540);
    await screen('complete');
    report.journey.cadence = await p.evaluate(() => {
      const periods = window.cadence.sort((a, b) => a - b);
      return {
        samples: periods.length,
        meanRAF: Math.round((100000 * periods.length) / periods.reduce((a, b) => a + b, 0)) / 100,
        p95ms: Math.round(periods[Math.floor(periods.length * 0.95)]),
        over100ms: periods.filter((dt) => dt > 100).length,
      };
    });
    console.log(report.journey.cadence);
    assert.equal(report.journey.finish.d, 3360);
    assert.equal(report.journey.stages.length, 10);
    report.steps.push('Watch all ten stages from snow to orbit');
  }
  assert.deepEqual(report.errors, []);
  for (const [name, buffer] of pictures)
    await saveEvidence(dest + '/android-' + name + '.jpg', buffer);
  await saveEvidence(dest + '/android.json', JSON.stringify(report, null, 2) + '\n');
  console.log('Android checks passed', report.steps);
} catch (e) {
  await screen('error').catch(() => {});
  console.log('errors:', report.errors);
  throw e;
} finally {
  neutral();
  await dev.close();
}
