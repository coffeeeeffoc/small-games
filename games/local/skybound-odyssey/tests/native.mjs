// Exercise each built SDK entry against real WebGL2 and Canvas2D. This is
// contract testing; developer tools and devices are recorded separately.
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { gpuArgs } from '../scripts/browser-tools.mjs';

import { checkNativeEntry, installRewardSDK, trackNativeText } from './channel-rewards.mjs';
const rewards = process.argv.includes('--rewards');
const phone = process.argv.includes('--wechat-preview');
const batch = path.resolve(process.argv[2] || 'outputs/channels');
const manifest = JSON.parse(await readFile(path.join(batch, 'builds.json'), 'utf8'));
const browser = await chromium.launch({ channel: 'chromium', args: gpuArgs, headless: true });
const platforms = { wechat: 'wx', taptap: 'tap', bilibili: 'bl' };
function install({ name, dpr, area }) {
  const calls = {},
    audio = [],
    shares = [],
    events = [],
    loads = [];
  let canvas;
  const sdk = (window[name] = {
    ...window[name],
    getSystemInfoSync: () => ({
      windowWidth: innerWidth,
      windowHeight: innerHeight,
      pixelRatio: dpr,
      safeArea: area,
    }),
    getMenuButtonBoundingClientRect: () =>
      name === 'wx' ? { left: innerWidth - 94, bottom: 41, width: 86 } : null,
    getStorageSync: (k) => sessionStorage.getItem(k),
    setStorageSync: (k, v) => sessionStorage.setItem(k, v),
    loadSubpackage({ name, success }) {
      loads.push(name);
      success({});
    },
    createCanvas() {
      const c = document.createElement('canvas');
      if (!canvas) {
        canvas = c;
        document.body.style.margin = 0;
        document.body.append(c);
        c.style.cssText = 'width:100vw;height:100vh;display:block';
      }
      return c;
    },
    createImage() {
      return new Image();
    },
    createInnerAudioContext() {
      const track = new Audio();
      return {
        set src(s) {
          track.src = s;
        },
        set loop(v) {
          track.loop = v;
        },
        set volume(v) {
          track.volume = v;
        },
        play() {
          audio.push(track.src.split('/').at(-1));
          track.play().catch(() => {});
        },
        pause() {
          track.pause();
        },
        stop() {
          track.pause();
          track.currentTime = 0;
        },
        destroy() {
          track.pause();
        },
      };
    },
    showKeyboard() {},
    hideKeyboard() {},
    shareAppMessage(msg) {
      shares.push(msg.query);
    },
    showModal({ content }) {
      console.error(content);
    },
  });
  for (const key of [
    'TouchStart',
    'TouchEnd',
    'TouchMove',
    'TouchCancel',
    'Show',
    'Hide',
    'BackPress',
    'KeyboardComplete',
    'KeyboardConfirm',
    'KeyboardInput',
    'ShareAppMessage',
    'WindowResize',
  ]) {
    sdk['on' + key] = (fn) => {
      calls[key] = fn;
    };
    sdk['off' + key] = () => {
      delete calls[key];
    };
  }
  const state = async () => (await globalThis.__skyboundDebug)?.snapshot();
  window.nativeCheck = {
    state,
    audio,
    events,
    calls,
    loads,
    shares,
    async tap(id) {
      const target = (await state()).active.find((b) => b.id === id);
      if (!target) throw Error('Missing ' + id);
      const x = target.x + target.w / 2,
        y = target.y + target.h / 2,
        rotate = innerHeight > innerWidth;
      const q = {
        changedTouches: [
          { identifier: 9, clientX: rotate ? innerWidth - y : x, clientY: rotate ? x : y },
        ],
      };
      calls.TouchStart(q);
      calls.TouchEnd(q);
    },
  };
}
// Test the shipped bytes and directory layout, not a browser's willingness
// to display formats that a mini-game host might omit from preview.
async function checkWeChatArt(directory) {
  const { default: sharp } = await import('sharp');
  const files = (await readdir(directory, { recursive: true })).map((f) => f.replaceAll('\\', '/'));
  const pictures = files.filter((f) => /\.(png|jpg|webp)$/i.test(f));
  const game = await readFile(path.join(directory, 'game.js'), 'utf8');
  const manifest = JSON.parse(await readFile(path.join(directory, 'game.json'), 'utf8'));
  const packs = manifest.subpackages.map((s) => s.root);
  assert.deepEqual([...packs].sort(), ['atelier/', 'horizon/', 'music/', 'resources/']);
  const sizes = new Map([...packs, 'main'].map((s) => [s, 0]));
  for (const f of files) {
    const meta = await stat(path.join(directory, f));
    if (!meta.isFile()) continue;
    const folder = packs.find((prefix) => f.startsWith(prefix)) ?? 'main';
    sizes.set(folder, sizes.get(folder) + meta.size);
  }
  assert(sizes.get('main') < 2 * 1024 * 1024, 'No room for preview compilation');
  assert([...sizes.values()].every((n) => n > 0 && n < 4 * 1024 * 1024));
  assert(pictures.includes('art/cover.jpg') && pictures.includes('art/title.png'));
  assert(pictures.includes('atelier/art/relics.png') && files.includes('music/theme.wav'));
  assert.equal(pictures.length, 21);
  for (const name of pictures) {
    const file = path.join(directory, name);
    const key = './' + name.slice(name.indexOf('art/')).replace(/\.\w+$/, '.webp');
    const original = await sharp(fileURLToPath(new URL('../' + key, import.meta.url))).metadata();
    const image = sharp(file);
    const actual = await image.metadata();
    const ext = original.hasAlpha ? '.png' : '.jpg';
    assert.ok(
      name.endsWith(ext) && game.includes(JSON.stringify(key) + ':' + JSON.stringify(name)),
      name,
    );
    assert.equal(actual.format, original.hasAlpha ? 'png' : 'jpeg', name);
    assert.deepEqual(
      [actual.width, actual.height, actual.hasAlpha],
      [original.width, original.height, original.hasAlpha],
      name,
    );
    await image.raw().toBuffer();
  }
  console.log(
    'WeChat main',
    sizes.get('main'),
    'bytes, 4 split packages and 21 JPG/PNG images decoded.',
  );
}

async function play(job, folder) {
  const name = platforms[job.platform],
    portrait = name === 'bl';
  const directory = path.join(batch, folder, job.directory);
  if (name === 'wx') await checkWeChatArt(directory);
  const width = portrait ? 375 : 844,
    height = portrait ? 812 : 390;
  const p = await browser.newPage({ viewport: { width, height }, hasTouch: true, isMobile: true });
  p.setDefaultTimeout(12500);
  const errors = [];
  p.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.error(msg.text().slice(0, 220));
      errors.push(msg.text().slice(0, 80));
    }
  });
  await p.route('http://localhost/**', async (route) => {
    const key = decodeURIComponent(new URL(route.request().url()).pathname.slice(1));
    if (!key)
      return route.fulfill({
        contentType: 'text/html',
        body: '<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><script src="/game.js"></script></body></html>',
      });
    if (key === 'favicon.ico') return route.fulfill({ status: 204 });
    assert.ok(/^[a-z0-9_/.-]+$/i.test(key) && !key.includes('..'));
    if (name === 'wx' && key.endsWith('.webp')) return route.fulfill({ status: 415 });
    return route.fulfill({ path: path.join(directory, key) });
  });
  if (rewards || phone) {
    if (job.effectiveAdsEnabled) await p.addInitScript(installRewardSDK, name);
    await p.addInitScript(trackNativeText);
  }
  await p.addInitScript(install, {
    name,
    dpr: 1.5,
    area: { left: 12, top: 5, right: width - 8, bottom: height - 7 },
  });
  const state = () => p.evaluate(() => window.nativeCheck.state());
  const wait = async (key) => {
    await p.waitForFunction((key) => {
      const r = nativeCheck.current.snapshot();
      if (r?.error) throw Error(r.error);
      return r && (r.page || r.state) === key && r.active.length > 0;
    }, key);
  };
  const shot = async (key, force = false) => {
    if (!force && !process.env.CAPTURE) return;
    await p.screenshot({ path: 'outputs/native/' + name + '-' + key + '.png' });
  };
  const tap = async (id, page) => {
    await p.waitForFunction(
      (id) => nativeCheck.current.snapshot().active.some((b) => b.id === id),
      id,
    );
    await p.evaluate((id) => nativeCheck.tap(id), id);
    if (page) await wait(page);
  };
  try {
    await p.goto('http://localhost/');
    if (rewards || phone) {
      if (phone) {
        await p.waitForFunction(() => channelText.has('开始滑行'));
        await shot('phone-home');
      }
      await checkNativeEntry(p, job.platform, job.effectiveAdsEnabled);
      if (name === 'wx')
        assert.deepEqual(await p.evaluate(() => nativeCheck.loads.sort()), [
          'atelier',
          'horizon',
          'music',
          'resources',
        ]);
      assert.deepEqual(errors, []);
      return;
    }
    await p.evaluate(async () => {
      nativeCheck.current = await __skyboundDebug;
    });
    await wait('home');
    await shot('home');
    const initial = await state();
    assert.equal(initial.balance, 60);
    assert.equal(initial.synced, false);
    assert.ok(initial.dev && initial.saved);
    assert.deepEqual(
      await p.evaluate(() => nativeCheck.loads.sort()),
      name === 'tap'
        ? []
        : name === 'wx'
          ? ['atelier', 'horizon', 'music', 'resources']
          : ['atelier', 'horizon', 'resources'],
    );
    await tap('hub', 'hub');
    await shot('hub');
    await tap('heroes', 'heroes');
    await tap('cat');
    await p.waitForTimeout(240);
    await tap('trial', 'play');
    await tap('skill');
    await p.waitForFunction(() => nativeCheck.current.snapshot().skills === 1);
    assert.equal((await state()).hero, 'cat');
    await shot('trial');
    await p.evaluate(() => nativeCheck.calls.Hide());
    await p.evaluate(() => nativeCheck.calls.Show({}));
    await wait('pause');
    await tap('home', 'heroes');
    assert.equal((await state()).balance, 60);
    await tap('back', 'home');
    const steps = async (...ids) => {
      for (const id of ids) {
        await tap(id);
        await p.waitForTimeout(135);
      }
    };
    await tap('hub', 'hub');
    await steps('gear', 'bracer', 'cancel');
    assert.equal((await state()).balance, 60);
    await steps('bracer', 'confirm', 'bracer');
    assert.equal((await state()).balance, 0);
    await shot('gear');
    await steps('back', 'runes', 'socket', 'forge', 'confirm');
    await shot('runes');
    await steps('back', 'talents', 'learn', 't10', 'learn');
    await shot('talents');
    await steps('reset', 'confirm', 'back', 'tasks', 'sign', 'weekly', 'career');
    assert.equal((await state()).balance, 30);
    await shot('tasks');
    await steps('back', 'wheel', 'spin', 'odds', 'history');
    await wait('history');
    await shot('history');
    await steps(
      'back',
      'back',
      'back',
      'inventory',
      'cat1',
      'equip',
      'back',
      'shop',
      'cat3',
      'portrait',
      'preview',
    );
    await shot('preview');
    await steps('preview', 'equip', 'confirm', 'equip');
    await steps(
      'cat4',
      'cat5',
      'back',
      'back',
      'settings',
      'tune',
      'tint',
      'leftHand',
      'leftHand',
      'back',
      'back',
    );
    await wait('home');
    await tap('routes', 'records');
    await tap('share');
    await p.waitForTimeout(220);
    assert.deepEqual(await p.evaluate(() => nativeCheck.shares), [
      'game=skybound-odyssey&route=snowline',
    ]);
    await tap('back', 'home');
    await tap('play', 'play');
    await p.waitForFunction(() => nativeCheck.current.snapshot().d > 42);
    await shot('flight');
    await wait('result');
    await shot('result');
    assert.match((await state()).reason, /坠入云隙/);
    await tap('retry', 'play');
    await p.waitForFunction(() => nativeCheck.current.snapshot().d >= 77);
    await tap('jump');
    await p.waitForFunction(() => nativeCheck.current.snapshot().d > 103);
    await shot('jump');
    assert.equal((await state()).jumps, 1);
    await tap('pause', 'pause');
    await tap('home', 'home');
    await tap('dev', 'lab');
    await tap('kit', 'hub');
    assert.equal((await state()).balance, 9999);
    assert.ok((await p.evaluate(() => nativeCheck.audio)).includes('lift.wav'));
    const draw = (await state()).drawn;
    assert.ok(draw > 55);
    assert.deepEqual(errors, []);
    console.log(
      name,
      width + '×' + height,
      'WebGL2',
      draw,
      'frames. Portrait, trial, gear, forge, talents, tasks, draw history, inventory, shop, settings, share, lifecycle, idle failure, jump, audio, dev archive passed.',
    );
    await p.evaluate(async () => {
      await (await __skyboundDebug).dispose();
    });
  } catch (e) {
    if (rewards || phone) console.log(await p.evaluate(() => [...channelText.keys()].slice(-16)));
    else console.log(await state());
    await shot('failure', true);
    throw e;
  } finally {
    await p.close();
  }
}
try {
  let n = 0;
  for (const group of manifest.targets) {
    if (group.type !== 'minigame') continue;
    for (const job of group.variants) {
      if (phone) {
        if (job.platform !== 'wechat') continue;
        assert(job.buildType === 'test' && !job.backend && !job.devMode);
      } else if (rewards)
        assert.ok(
          job.buildType === 'test' && !job.backend && job.effectiveAdsEnabled && !job.devMode,
        );
      else if (job.buildType !== 'development')
        throw Error('Build a development batch to exercise native review hooks.');
      await play(job, group.directory);
      n++;
    }
  }
  assert.ok(n);
} finally {
  await browser.close();
}
