// Browser support for scenario tests and media capture. This file is never
// imported by the game. Exercise the built files, with normal DOM input only.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { saveEvidence } from './evidence.mjs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { advance, newRun, pilot } from '../src/flight.mjs';
import { gravity, lean } from '../src/controls.mjs';
import { clamp } from '../src/content.mjs';

const cwd = fileURLToPath(new URL('../', import.meta.url));
export const seed = 1049;
export const gpuArgs = [
  '--enable-gpu',
  '--ignore-gpu-blocklist',
  '--enable-unsafe-swiftshader',
  '--disable-background-timer-throttling',
];
export async function runBrowser(fn) {
  const server = spawn(
    process.execPath,
    ['server.mjs', '--dist', '--host', '127.0.0.1', '--port', '0'],
    { cwd, windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'] },
  );
  let browser;
  const started = once(server.stdout, 'data');
  const ended = once(server, 'exit');
  try {
    const line = await Promise.race([
      started,
      ended.then(() => {
        throw Error('preview exited');
      }),
    ]);
    const origin = String(line[0]).match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
    if (!origin) throw Error('Missing preview URL');
    browser = await chromium.launch({ channel: 'chromium', headless: true, args: gpuArgs });
    await fn(browser, origin);
  } finally {
    await browser?.close();
    if (server.exitCode === null) server.kill();
    await ended;
  }
}

export async function snapshot(page, filename, options = {}) {
  return saveEvidence(filename, await page.screenshot(options));
}
export function checkBrowser(page, errors) {
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 500));
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url());
  });
  page.setDefaultTimeout(15000);
}

export async function screen(page, key) {
  // A held capture clock must not block real resource loading or its checks.
  const deadline = Date.now() + 16000;
  do {
    if ((await page.getAttribute('#game', 'data-screen')) === key) return;
    await page.waitForTimeout(24);
  } while (Date.now() < deadline);
  throw Error('Expected screen ' + key);
}

// Return a calibrated orientation sample for a phone held in landscape.
// 0, -31 is the neutral grip. The screen angle is 90 degrees.
function orient(value, range) {
  return value ? Math.sign(value) * (2.2 + Math.abs(value) * (range - 2.2)) : 0;
}
export function driver(id = 'dream', randomSeed = seed) {
  let run = newRun(id, randomSeed),
    steer = 0,
    throttle = 0;
  const zero = gravity(0, -31, 90);
  return {
    run,
    next(delta) {
      const command = pilot(run);
      // The user rolling the phone for the next arc sees further down the line
      // than the hands-off pilot. Let the board coast on the straightaways.
      const aim =
        run.items.find((e) => e.d > run.d + 9 && ['star', 'ring', 'gate'].includes(e.type))?.x ?? 0;
      const target = clamp((aim - run.x - run.vx * 0.108) * 0.91, -1, 1);
      const beta = orient(target, 17);
      const gamma = -31 + orient(command.throttle, 19);
      const goal = lean(zero, gravity(beta, gamma, 90));
      const amount = 1 - Math.exp(-14 * delta);
      steer += (goal.steer - steer) * amount;
      throttle += (goal.throttle - throttle) * amount;
      advance(run, { steer, throttle, jump: command.jump }, delta);
      return [beta, gamma, command.jump];
    },
  };
}

// Keep the browser's real renderer and the game's fixed-step simulation.
// Only the frame timestamps, sensor and random source are supplied by the
// test harness. A capture can take longer than its playback duration.
export async function installClock(
  page,
  { permissions = 'granted', audioSeconds = 0, randomSeed = seed } = {},
) {
  await page.addInitScript(
    ({ permissions, audioSeconds, randomSeed }) => {
      const random = crypto.getRandomValues.bind(crypto);
      crypto.getRandomValues = (buffer) => {
        if (buffer instanceof Uint32Array && buffer.length === 1) {
          buffer[0] = randomSeed;
          return buffer;
        }
        return random(buffer);
      };
      const orientation = screen.orientation;
      Object.defineProperty(orientation, 'angle', { configurable: true, value: 90 });
      DeviceOrientationEvent.requestPermission = async () => permissions;
      const sensor = (beta = 0, gamma = -31) =>
        window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta, gamma }));
      const realNow = performance.now.bind(performance);
      const raf = requestAnimationFrame,
        cancel = cancelAnimationFrame;
      const startTimer = setTimeout,
        stopTimer = clearTimeout;
      let t = 0,
        manual = false,
        serial = -1;
      const frameQueue = new Map(),
        timerQueue = new Map(),
        began = new WeakMap();
      Object.defineProperty(performance, 'now', { value: () => (manual ? t : realNow()) });
      window.requestAnimationFrame = (fn) => {
        if (!manual) return raf(fn);
        frameQueue.set(--serial, fn);
        return serial;
      };
      window.cancelAnimationFrame = (id) => (id < 0 ? frameQueue.delete(id) : cancel(id));
      window.setTimeout = (fn, ms = 0, ...args) => {
        if (!manual || !audioSeconds || typeof fn !== 'function')
          return startTimer(fn, ms, ...args);
        timerQueue.set(--serial, { fn, at: t + ms, args });
        return serial;
      };
      window.clearTimeout = (id) => (id < 0 ? timerQueue.delete(id) : stopTimer(id));
      // Audio nodes are still created by the running game's Web Audio graph.
      // Render scheduled samples without recording a desktop or microphone.
      let audio;
      if (audioSeconds) {
        window.AudioContext = class {
          constructor() {
            audio = new OfflineAudioContext(2, 44100 * audioSeconds, 44100);
            return new Proxy(audio, {
              get(ctx, key) {
                if (key === 'currentTime') return t / 1000;
                if (key === 'state') return 'running';
                if (['resume', 'suspend', 'close'].includes(key)) return async () => {};
                const value = ctx[key];
                return typeof value === 'function' ? value.bind(ctx) : value;
              },
            });
          }
        };
      }
      window.sessionDriver = {
        sensor,
        arm() {
          t = 0;
          manual = true;
        },
        step(dt, pose) {
          if (!manual) throw Error('Clock was not started');
          t += dt * 1000;
          if (pose) {
            sensor(...pose);
            if (pose[2]) {
              window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Space' }));
              window.dispatchEvent(new KeyboardEvent('keyup', { code: 'Space' }));
            }
          }
          for (const [key, item] of timerQueue)
            if (item.at <= t) {
              timerQueue.delete(key);
              item.fn(...item.args);
            }
          const fired = Array.from(frameQueue.values());
          frameQueue.clear();
          for (const fn of fired) fn(t);
          const game = document.getElementById('game');
          if (audioSeconds) {
            for (const animation of document.getAnimations()) {
              if (!began.has(animation)) {
                began.set(animation, t);
                animation.pause();
              }
              animation.currentTime = t - began.get(animation);
            }
          }
          return [
            game.dataset.screen,
            Number(game.dataset.distance),
            Number(game.dataset.x),
            Number(document.getElementById('stars').textContent),
          ];
        },
        async renderAudio(seconds) {
          if (!audio) throw Error('Missing game soundtrack');
          const samples = await audio.startRendering();
          const n = Math.ceil(seconds * 44100);
          if (n > samples.length) throw Error('Soundtrack too short');
          const a = samples.getChannelData(0),
            b = samples.getChannelData(1);
          for (let i = 0; i < n; i += 65536) {
            const length = Math.min(65536, n - i);
            const bytes = new Int16Array(length * 2);
            for (let j = 0; j < length; j++) {
              bytes[j * 2] = Math.round(Math.max(-1, Math.min(1, a[i + j])) * 32767);
              bytes[j * 2 + 1] = Math.round(Math.max(-1, Math.min(1, b[i + j])) * 32767);
            }
            let raw = '';
            const data = new Uint8Array(bytes.buffer);
            for (let j = 0; j < data.byteLength; j += 8192)
              raw += String.fromCharCode(...data.subarray(j, j + 8192));
            await window.appendSamples(btoa(raw));
          }
        },
      };
    },
    { permissions, audioSeconds, randomSeed },
  );
}

export async function click(page, selector) {
  const box = await page.locator(selector).boundingBox();
  if (!box) throw Error('Hidden control: ' + selector);
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}
export async function calibrate(page) {
  await click(page, '#tilt-home');
  await page.evaluate(() => window.sessionDriver.sensor());
  if ((await page.getAttribute('#tilt-home', 'aria-pressed')) !== 'true')
    throw Error('Sensor setup failed');
}

export const frame = (page, dt, pose = null) =>
  page.evaluate(([dt, pose]) => window.sessionDriver.step(dt, pose), [dt, pose]);
