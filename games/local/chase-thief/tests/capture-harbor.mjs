// Capture the shipped Web canvas and its Web Audio mix. The planner runs
// outside the browser. Only real key presses and touches go into the game.
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { createStaticServer } from '../server.mjs';
import { createRun, act, advanceSteps } from '../assets/scripts/core/simulation.ts';
import { pilot } from '../assets/scripts/core/race.ts';

const output = new URL('../outputs/harbor-capture/', import.meta.url);
const path = (name) => fileURLToPath(new URL(name, output));
await mkdir(output, { recursive: true });
const release = process.env.CHASE_FILM_H5_DIST;
const srv = release ? null : createStaticServer();
if (srv) {
  srv.listen(0, '127.0.0.1');
  await once(srv, 'listening');
}

// Opt-in only. Match the extracted game.zip to the fixed package manifest.
// The routing handler supplies the local files, never uploads them to TapTap.
async function openRelease(page) {
  const dir = new URL('../outputs/platform-packages/taptap-h5/', import.meta.url);
  const meta = JSON.parse(await readFile(new URL('build.json', dir), 'utf8'));
  const sha = async (file) =>
    createHash('sha256')
      .update(await readFile(file))
      .digest('hex');
  assert.equal(meta.game, 'chase-thief');
  assert.equal(meta.buildType, 'production');
  assert.equal(meta.devMode, false);
  assert.equal(await sha(new URL('game.zip', dir)), meta.sha256);
  const files = new Map();
  for (const entry of meta.files) {
    const file = resolve(release, entry.path);
    assert.equal(await sha(file), entry.sha256, entry.path);
    files.set(entry.path, file);
  }
  const prefix = 'https://ma-h5-al.tapimg.com/small-games-qa/chase-thief/';
  await page.route(prefix + '**', (route) => {
    const file = files.get(
      decodeURIComponent(route.request().url().slice(prefix.length).split('?')[0]),
    );
    return file ? route.fulfill({ path: file }) : route.fulfill({ status: 404 });
  });
  await page.goto(prefix + 'index.html');
  // Never send scripted clears to an active production leaderboard.
  if (meta.serviceEnabled)
    await page.waitForFunction(() => globalThis.__chase?.snapshot()?.serviceClosed);
  assert.equal(await page.evaluate(() => typeof globalThis.__chaseDev), 'undefined');
  const game = JSON.parse(await readFile(files.get('build-info.json'), 'utf8'));
  return {
    game: meta.game,
    zipSha256: meta.sha256,
    artifactSha256: game.artifactSha256,
    buildType: meta.buildType,
    devMode: meta.devMode,
    origin: 'simulated TapTap H5 origin',
    service: meta.serviceEnabled ? 'closed' : 'offline',
  };
}
const browser = await chromium.launch({
  channel: 'chromium',
  headless: true,
  args: [
    '--enable-gpu',
    '--ignore-gpu-blocklist',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
});
const page = await browser.newPage({
  viewport: { width: 360, height: 640 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const errors = [];
page.on('pageerror', (e) => {
  console.log(e.message);
  errors.push(e.message);
});
const state = () => page.evaluate(() => globalThis.__chase.snapshot());
const screenshot = async (name) => {
  await page.waitForTimeout(430);
  await page.screenshot({ type: 'jpeg', quality: 96, path: path(name + '.jpg') });
};
const tap = async (id) => {
  await page.waitForFunction(
    (id) => globalThis.__chase.snapshot().controls.some((c) => c.id === id && !c.disabled),
    id,
    { timeout: 12000 },
  );
  const s = await state(),
    b = s.controls.find((c) => c.id === id),
    box = await page.locator('#GameCanvas').boundingBox();
  assert(b && box);
  await page.touchscreen.tap(
    box.x + ((b.x + b.w / 2) * box.width) / s.width,
    box.y + ((b.y + b.h / 2) * box.height) / s.height,
  );
  await page.waitForTimeout(130);
};
const keys = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  slide: 'ArrowDown',
  dash: 'x',
};
const touch =
  process.env.CHASE_FILM_TOUCH === '1' ? await page.context().newCDPSession(page) : null;
const directions = { left: [-84, 0], right: [84, 0], jump: [0, -100], slide: [0, 100] };
async function input(s, key) {
  if (!touch) return page.keyboard.press(keys[key]);
  if (key === 'dash') {
    const b = s.controls.find((control) => control.id === 'dash');
    assert(b);
    return page.touchscreen.tap(
      (360 * (b.x + b.w / 2)) / s.width,
      (640 * (b.y + b.h / 2)) / s.height,
    );
  }
  const [dx, dy] = directions[key];
  for (const [type, touchPoints] of [
    ['touchStart', [{ x: 180, y: 400, id: 1 }]],
    ['touchMove', [{ x: 180 + dx, y: 400 + dy, id: 1 }]],
    ['touchEnd', []],
  ])
    await touch.send('Input.dispatchTouchEvent', { type, touchPoints });
}
function plan(s) {
  const r = createRun({ mode: s.mode, level: s.level, departure: s.departure, seed: s.seed }),
    moves = [];
  while (r.phase === 'running' && r.ticks < 2600) {
    for (const k of pilot(r)) {
      if (act(r, k) && k !== 'dash') moves.push([r.s, k]);
    }
    advanceSteps(r, 1);
  }
  return moves;
}
const movie = async () => {
  const report = await page.evaluate(() => {
    const canvas = document.getElementById('GameCanvas'),
      stream = canvas.captureStream(40);
    for (const tee of globalThis.mixdowns.values()) stream.addTrack(tee.stream.getAudioTracks()[0]);
    const mimeType = stream.getAudioTracks().length
      ? 'video/webm;codecs=vp8,opus'
      : 'video/webm;codecs=vp8';
    const recorder = new MediaRecorder(stream, {
      mimeType,
      videoBitsPerSecond: 9500000,
      audioBitsPerSecond: 144000,
    });
    const chunks = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    globalThis.finishCapture = () =>
      new Promise((resolve) => {
        recorder.onstop = async () => {
          for (const track of stream.getVideoTracks()) track.stop();
          const blob = new Blob(chunks, { type: 'video/webm' });
          const rd = new FileReader();
          rd.onload = () => resolve(rd.result);
          rd.readAsDataURL(blob);
        };
        recorder.stop();
      });
    recorder.start(500);
    return [canvas.width, canvas.height, stream.getAudioTracks().length];
  });
  console.log('Media', report);
};
const stop = async (name) => {
  const url = await page.evaluate(() => globalThis.finishCapture());
  await writeFile(path(name + '.webm'), Buffer.from(url.split(',')[1], 'base64'));
};
async function steer(max = 70000) {
  const s = await state(),
    moves = plan(s);
  const end = Date.now() + max;
  let charging = false;
  while (Date.now() < end) {
    const current = await state();
    if (current.screen !== 'running') return current;
    if (current.countdown <= 0) {
      if (current.energy < 100) charging = false;
      else if (!charging && current.dash <= 0) {
        charging = true;
        await input(current, 'dash');
      }
      while (moves.length && moves[0][0] <= current.distance + (touch ? 0.82 : 0.16))
        await input(current, moves.shift()[1]);
    }
    await page.waitForTimeout(12);
  }
  throw Error('run did not finish');
}
const log = [];
const record = async (name, entry) => {
  await movie();
  await tap(entry);
  await page.waitForFunction(() => globalThis.__chase.snapshot().screen === 'running');
  const {
    phase,
    level,
    distance,
    score,
    health,
    reason,
    bursts,
    practice,
    mode,
    verdict,
    coins,
    seed,
  } = await steer();
  const row = {
    name,
    level,
    seed,
    mode,
    phase,
    distance,
    score,
    health,
    reason,
    bursts,
    verdict,
    practice,
    coins,
  };
  console.log(row);
  log.push(row);
  await page.waitForTimeout(1900);
  await stop(name);
  await writeFile(path('records.json'), JSON.stringify(log, null, 2));
  return row;
};

try {
  await page.addInitScript(() => {
    const mixdowns = (globalThis.mixdowns = new Map());
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest, ...args) {
      if (dest === this.context.destination && this.context.createMediaStreamDestination) {
        if (!mixdowns.has(this.context))
          mixdowns.set(this.context, this.context.createMediaStreamDestination());
        connect.call(this, mixdowns.get(this.context), ...args);
      }
      return connect.call(this, dest, ...args);
    };
  });
  const source = release ? await openRelease(page) : { buildType: 'local' };
  if (!release) await page.goto('http://127.0.0.1:' + srv.address().port + '/?dev=0');
  await page.waitForFunction(() => globalThis.__chase?.snapshot().ready);
  console.log(
    'H5',
    touch ? 'touch' : 'keyboard',
    browser.version(),
    await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      return [
        gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
        typeof globalThis.__chaseDev,
      ];
    }),
  );
  assert(!(await state()).online);
  await writeFile(path('source.json'), JSON.stringify(source));
  await screenshot('home');
  await tap('cases');
  await screenshot('map');
  await tap('back');
  await tap('shop');
  await screenshot('shop');
  await tap('tab:1');
  await screenshot('outfits');
  await tap('back');
  await tap('wheel');
  await screenshot('wheel');
  await tap('back');
  await tap('race');
  await screenshot('race');
  await tap('back');
  const levels = Number(process.argv[2] || 6);
  let next = 'start';
  for (let i = 1; i <= levels; i++) {
    const name = 'pursuit-' + i;
    const result = await record(name, next);
    assert.equal(result.level, i);
    assert.equal(result.phase, 'won');
    assert(!result.practice);
    next = 'next-case';
  }
  if (process.env.CHASE_FILM_RACE === '1') {
    await tap('home');
    await tap('race');
    await tap('skill:1');
    await record('duo', 'local:coach');
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  srv?.closeAllConnections();
  srv?.close();
}
