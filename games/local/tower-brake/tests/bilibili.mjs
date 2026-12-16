// Isolated SDK double for the official adapter's WebView branch. No Bilibili client or account.
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from '@playwright/test';
import { sourceHash } from '../scripts/artifact.mjs';

const root = resolve('build/bilibili');
const manifest = JSON.parse(await readFile(root + '/bilibili-manifest.json', 'utf8'));
assert.equal(manifest.sourceHash, await sourceHash());
assert.equal(manifest.adsEnabled, false);
assert.equal(manifest.serviceEnabled, false);
await mkdir('reports', { recursive: true });
const origin = 'https://game.example/';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const errors = [];
  let fail;
  const startupFailure = new Promise((resolve) => (fail = resolve));
  page.on('pageerror', (e) => {
    errors.push(e.message);
    fail(false);
    console.log('ERROR', e.stack?.slice(0, 540));
  });
  page.on('console', async (m) => {
    if (m.type() === 'error') {
      errors.push(m.text());
      fail(false);
      console.log('ERROR', m.text().slice(0, 330));
      for (const a of m.args()) {
        const stack = await a.evaluate((e) => e?.stack?.slice(0, 435)).catch(() => null);
        if (stack) console.log(stack);
      }
    } else if (process.env.TOWER_VERBOSE && m.type() === 'warning')
      console.log(m.text().slice(0, 130));
  });
  await page.route('**/*', async (route) => {
    const url = route.request().url();
    if (!url.startsWith(origin)) {
      errors.push('external request');
      return route.abort();
    }
    if (url === origin)
      return route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;overflow:hidden}canvas{display:block;touch-action:none}</style></head><body><canvas id="GameCanvas" width="390" height="844"></canvas></body></html>',
      });
    const path = resolve(root, decodeURIComponent(new URL(url).pathname.slice(1)));
    if (!path.startsWith(root + sep)) return route.abort();
    try {
      const body = await readFile(path);
      const type = {
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.js': 'text/javascript',
        '.json': 'application/json',
        '.wav': 'audio/wav',
      }[extname(path)];
      return route.fulfill({ body, contentType: type || 'application/octet-stream' });
    } catch {
      console.log('MISS', url.slice(0, 159));
      return route.fulfill({ status: 404, body: 'missing' });
    }
  });
  await page.goto(origin);
  await page.evaluate(() => {
    const store = new Map(),
      modules = new Map(),
      cache = new Map();
    function readFileSync(url, encoding) {
      if (url.startsWith('blfile:')) {
        if (!cache.has(url)) throw Error('cold cache');
        return cache.get(url);
      }
      const request = new XMLHttpRequest();
      request.open('GET', url, false);
      request.overrideMimeType(
        encoding ? 'text/plain; charset=utf-8' : 'text/plain; charset=x-user-defined',
      );
      request.send();
      if (request.status !== 200) throw Error('file not found ' + url);
      if (encoding) return request.responseText;
      return Uint8Array.from(request.responseText, (c) => c.charCodeAt(0) & 255).buffer;
    }
    const files = {
      readFileSync,
      readFile({ filePath, encoding, success, fail }) {
        if (filePath.startsWith('blfile:')) {
          if (cache.has(filePath)) success({ data: cache.get(filePath) });
          else fail({ errMsg: 'cold cache' });
          return;
        }
        fetch(filePath)
          .then((r) => {
            if (!r.ok) throw Error(filePath);
            return encoding ? r.text() : r.arrayBuffer();
          })
          .then((data) => success({ data }))
          .catch((e) => fail({ errMsg: String(e) }));
      },
      access({ path, success, fail }) {
        if (path.startsWith('blfile:'))
          return cache.has(path) ? success() : fail({ errMsg: 'missing' });
        fetch(path).then((r) => (r.ok ? success() : fail({ errMsg: 'missing' })));
      },
      writeFileSync(url, data) {
        cache.set(url, data);
      },
      mkdirSync() {},
      rmdirSync() {
        cache.clear();
      },
      writeFile({ filePath, data, success }) {
        cache.set(filePath, data);
        success?.();
      },
    };
    // CommonJS, screen, storage and file primitives only. Load the unmodified generated entry and engine.
    window.require = (key) => {
      const path = key.endsWith('.js') || key.endsWith('.json') ? key : key + '.js';
      const url = new URL(path.replace(/^\/+/, ''), location.href).href;
      if (modules.has(url)) return modules.get(url).exports;
      const mod = { exports: {} };
      modules.set(url, mod);
      const body = readFileSync(url, 'utf8');
      if (path.endsWith('.json')) mod.exports = JSON.parse(body);
      else
        new Function('module', 'exports', 'require', body + '\n//# sourceURL=' + url)(
          mod,
          mod.exports,
          window.require,
        );
      return mod.exports;
    };
    window.__isWebviewMain = true;
    window.GameGlobal = window;
    Object.defineProperty(window, 'devicePixelRatio', {
      value: 1,
      writable: true,
      configurable: true,
    });
    window.wx = undefined;
    const info = () => ({
      screenWidth: 390,
      screenHeight: 844,
      windowWidth: 390,
      windowHeight: 844,
      pixelRatio: 1,
      devicePixelRatio: 1,
      platform: 'android',
      system: 'Android 14',
      brand: 'WebView',
      language: 'zh_CN',
      SDKVersion: '3.10.0',
      safeArea: { top: 45, bottom: 818, left: 0, right: 390 },
    });
    const events = (window.bridgeEvents = []);
    const listeners = {};
    window.bl = {
      getSystemInfoSync: info,
      getWindowInfo: info,
      getDeviceInfo: info,
      getAppBaseInfo: info,
      getMenuButtonBoundingClientRect: () => ({ top: 45, bottom: 89, right: 380, left: 277 }),
      getLaunchOptionsSync: () => ({ query: {} }),
      getFileSystemManager: () => files,
      getStorageSync: (k) => store.get(k) || '',
      setStorageSync(k, v) {
        events.push('save');
        store.set(k, v);
      },
      removeStorageSync: (k) => store.delete(k),
      clearStorageSync: () => store.clear(),
      getStorageInfoSync: () => ({ keys: [...store.keys()] }),
      createInnerAudioContext() {
        const audio = new Audio();
        audio.preload = 'auto';
        for (const [kind, type] of Object.entries({
          Canplay: 'canplay',
          Ended: 'ended',
          TimeUpdate: 'timeupdate',
          Waiting: 'waiting',
          Play: 'play',
          Pause: 'pause',
          Error: 'error',
          Stop: 'stop',
          Seeking: 'seeking',
          Seeked: 'seeked',
        })) {
          audio['on' + kind] = (handler) => audio.addEventListener(type, handler);
          audio['off' + kind] = (handler) => audio.removeEventListener(type, handler);
        }
        audio.stop = () => {
          audio.pause();
          audio.currentTime = 0;
          audio.dispatchEvent(new Event('stop'));
        };
        audio.destroy = () => audio.pause();
        audio.seek = (time) => (audio.currentTime = time);
        const play = audio.play.bind(audio);
        audio.play = () =>
          play().catch((e) => {
            if (e.name !== 'AbortError') throw e;
          });
        return audio;
      },
      createImage: () => new Image(),
      createCanvas: () => document.createElement('canvas'),
      loadSubpackage({ name, success }) {
        events.push(name);
        require('subpackages/' + name + '/game.js');
        queueMicrotask(success);
        return { onProgressUpdate() {} };
      },
      env: { USER_DATA_PATH: 'blfile://usr' },
      getNetworkType({ success }) {
        success?.({ networkType: 'wifi' });
      },
      loadFont() {
        return 'sans-serif';
      },
      request({ url, responseType, success, fail }) {
        files.readFile({
          filePath: url,
          encoding: responseType === 'arraybuffer' ? '' : 'utf8',
          success,
          fail,
        });
        return { abort() {} };
      },
      launchSuccess() {
        events.push('launch');
      },
      vibrateShort() {
        events.push('vibrate');
      },
      setKeepScreenOn() {},
      showShareMenu() {},
      getPerformance: () => performance,
    };
    for (const key of [
      'TouchStart',
      'TouchEnd',
      'TouchMove',
      'TouchCancel',
      'Show',
      'Hide',
      'NetworkStatusChange',
      'AudioInterruptionBegin',
      'AudioInterruptionEnd',
      'WindowResize',
      'DeviceOrientationChange',
      'AccelerometerChange',
      'Error',
      'KeyboardInput',
      'KeyboardConfirm',
      'KeyboardComplete',
    ]) {
      listeners[key] = new Set();
      bl['on' + key] = (fn) => listeners[key].add(fn);
      bl['off' + key] = (fn) => listeners[key].delete(fn);
    }
    for (const name of ['TouchStart', 'TouchMove', 'TouchEnd', 'TouchCancel']) {
      addEventListener(
        name.toLowerCase(),
        (e) => {
          const points = (list) =>
            Array.from(list, (t) => ({
              identifier: t.identifier,
              clientX: t.clientX,
              clientY: t.clientY,
              pageX: t.pageX,
              pageY: t.pageY,
              x: t.clientX,
              y: t.clientY,
            }));
          for (const handler of listeners[name]) {
            handler({
              type: e.type,
              touches: points(e.touches),
              changedTouches: points(e.changedTouches),
              timeStamp: e.timeStamp,
            });
          }
        },
        { capture: true },
      );
    }
    require('./game.js');
  });
  if (
    !(await Promise.race([
      startupFailure,
      page.waitForFunction(() => window.__tower?.snapshot()?.assetReady, null, { timeout: 12000 }),
    ]))
  )
    throw Error('startup failed');
  const snap = () => page.evaluate(() => globalThis.__tower.snapshot());
  console.log('READY', await page.evaluate(() => globalThis.bridgeEvents));
  await page.waitForTimeout(360);
  await page.screenshot({ path: 'reports/bili-home.png' });
  const s = await snap();
  assert.equal(s.screen, 'home');
  assert.equal(s.ads, false);
  assert.equal(s.temporary, false);
  assert.ok(
    s.controls.every((c) => c.y >= (89 / 390) * s.width - 1),
    'capsule clearance',
  );
  const tap = async (id) => {
    const before = await snap(),
      c = before.controls.find((c) => c.id === id && !c.disabled);
    assert.ok(c, before.screen + ' missing ' + id);
    const k = 390 / before.width;
    await page.touchscreen.tap((c.x + c.w / 2) * k, (c.y + c.h / 2) * k);
    await page.waitForTimeout(180);
    return snap();
  };
  assert.equal((await tap('mail')).screen, 'mail');
  assert.equal((await tap('read-arrival')).journal.coins, 360);
  await tap('console-back');
  await tap('friends');
  await tap('pick-1');
  assert.equal((await tap('trial')).actor, 'nuonuo');
  await tap('pause');
  assert.equal((await tap('trial-back')).screen, 'friends');
  await tap('console-back');
  assert.equal((await tap('start')).screen, 'playing');
  await page.screenshot({ path: 'reports/bili-play.png' });
  const paused = await tap('pause');
  assert.ok(paused.state.paused);
  await tap('resume');
  await tap('brake');
  const events = await page.evaluate(() => globalThis.bridgeEvents);
  for (const k of ['launch', 'resources', 'save']) assert.ok(events.includes(k));
  assert.deepEqual(errors, []);
  console.log(
    'PASS official Bilibili WebView adapter on Chromium with simulated bl SDK',
    manifest.sourceHash,
  );
} finally {
  await browser.close();
}
