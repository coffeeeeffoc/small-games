// Real-time source for the store. Run against a local build. Never touches a live account.
import { chromium, expect } from '@playwright/test';
import { mkdir, open, writeFile } from 'node:fs/promises';
import { LEVELS } from '../src/levels.mjs';
import { steerWithPointer } from '../tests/pointer-play.mjs';

const dir = new URL('../outputs/footage/', import.meta.url);
await mkdir(dir, { recursive: true });
const origin = process.env.CAGE_RESCUE_RECORDING_ORIGIN || 'http://127.0.0.1:45631/';
if (!['127.0.0.1', 'localhost'].includes(new URL(origin).hostname))
  throw Error('Record local gameplay only');
const browser = await chromium.launch({ args: ['--no-proxy-server'] });
const all = ['rescue', 'launch', 'thunder', 'split', 'race', 'islands'];
try {
  for (const take of process.argv.length > 2 ? process.argv.slice(2) : all) await record(take);
} finally {
  await browser.close();
}

async function record(take) {
  if (!all.includes(take)) throw Error('Unknown take ' + take);
  const stage = { rescue: 1, thunder: 3, split: 8, islands: 19 }[take] || 1;
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });
  await context.addInitScript(
    ({ ids, theme }) => {
      globalThis.__COMPETITION_CONFIG__ = { enabled: false };
      if (ids.length)
        localStorage.setItem(
          'cage-rescue:host:progress',
          JSON.stringify({
            version: 'preview',
            value: {
              version: 1,
              theme,
              completed: Object.fromEntries(
                ids.map((id) => [id, { rescued: 6, seconds: 37, lives: 2 }]),
              ),
            },
          }),
        );
      // Duplicate the game's own mixer output. No computer audio, microphone or imported soundtrack.
      const connect = AudioNode.prototype.connect;
      const play = HTMLMediaElement.prototype.play;
      const routed = new WeakSet();
      globalThis.AudioContext = class extends AudioContext {
        constructor(...args) {
          super(...args);
          window.mixer = this;
          window.bus = this.createMediaStreamDestination();
        }
      };
      AudioNode.prototype.connect = function (...args) {
        if (this.context === window.mixer && args[0] === this.context.destination)
          connect.call(this, window.bus);
        return connect.apply(this, args);
      };
      HTMLMediaElement.prototype.play = function (...args) {
        if (window.mixer && !routed.has(this)) {
          window.mixer.createMediaElementSource(this).connect(window.mixer.destination);
          routed.add(this);
        }
        return play.apply(this, args);
      };
    },
    {
      ids: LEVELS.slice(0, stage - 1).map((x) => x.id),
      theme: take === 'thunder' ? 'mint' : take === 'islands' ? 'rose' : 'rescue',
    },
  );
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  const wait = (ms) => page.waitForTimeout(ms);
  const tap = async (id) => {
    await page.locator('#' + id).tap({ timeout: 6000 });
    await wait(310);
  };
  const photo = async (name) => {
    const jpeg = await page.evaluate(() =>
      document.querySelector('#scene').toDataURL('image/jpeg', 0.96),
    );
    await writeFile(new URL(name + '.jpg', dir), Buffer.from(jpeg.split(',')[1], 'base64'));
  };
  await page.goto(origin + '?dev=0');
  await expect(page.locator('#start')).toBeEnabled();
  await wait(540);
  console.log(take, await page.locator('#start').getAttribute('aria-label'));
  await tap('settings');
  await tap('guide');
  if (take !== 'rescue') await tap('music');
  await tap('back');
  await wait(1500);
  if (take === 'rescue') await photo('port');
  if (take === 'race') {
    for (const id of ['versus', 'mode-0', 'tab-1', 'difficulty-2']) await tap(id);
    await photo('select');
  } else if (take === 'islands') {
    await tap('levels');
    await wait(540);
    await photo('map');
    await tap('level-start');
  } else await tap('start');
  await wait(330);
  await page.evaluate(() => {
    const canvas = document.querySelector('#scene');
    if (canvas.width !== 780 || canvas.height !== 1688)
      throw Error('Unexpected resolution ' + canvas.width + 'x' + canvas.height);
    const video = canvas.captureStream(30);
    const stream = new MediaStream([
      ...video.getVideoTracks(),
      ...window.bus.stream.getAudioTracks(),
    ]);
    const recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp8,opus',
      videoBitsPerSecond: 6500000,
    });
    const data = [];
    recorder.ondataavailable = (e) => data.push(e.data);
    window.finish = () =>
      new Promise((resolve) => {
        recorder.onstop = () => {
          window.recorded = new Blob(data);
          resolve(window.recorded.size);
        };
        recorder.stop();
      });
    window.trace = [];
    const start = performance.now();
    recorder.start(1000);
    let last = '';
    window.sample = setInterval(() => {
      const { game: s, race } = window.__cageRescue.snapshot();
      if (!s) return;
      const next = [
        s.phase,
        s.rescued,
        s.people.filter((p) => p.status === 'falling').length,
        s.extraBalls.length,
        s.energy,
        s.score,
        race?.opponent,
      ].join(',');
      if (next !== last) {
        trace.push([+((performance.now() - start) / 1000).toFixed(3), next]);
        last = next;
      }
    }, 50);
  });
  if (take === 'race') await tap('race-start');
  else {
    await photo(take + '-ready');
    await wait(760);
    await page.locator('#launch').tap();
    await expect(page.locator('#launch')).toBeHidden();
  }
  const stop = await steerWithPointer(page, context);
  if (['thunder', 'race', 'islands'].includes(take)) {
    await page.evaluate(() => {
      window.powerTimer = setInterval(() => document.querySelector('#bolt:enabled')?.click(), 240);
    });
  }
  if (take === 'rescue') {
    await expect(page.locator('body')).toHaveAttribute('data-screen', 'result', { timeout: 95000 });
    await wait(2000);
  } else await wait(take === 'race' ? 21750 : take === 'launch' ? 12500 : 18950);
  await stop();
  const size = await page.evaluate(() => {
    clearInterval(window.sample);
    clearInterval(window.powerTimer);
    return window.finish();
  });
  const info = await page.evaluate(() => ({
    log: window.trace,
    rate: window.mixer.sampleRate,
    screen: document.body.dataset.screen,
  }));
  console.log(take, info.screen, info.rate, size, info.log.at(-1));
  await writeFile(new URL(take + '.json', dir), JSON.stringify(info, null, 2));
  await photo(take + '-final');
  const file = await open(new URL(take + '.webm', dir), 'w');
  try {
    for (let i = 0; i < size; i += 524288) {
      const src = await page.evaluate(
        (offset) =>
          new Promise((resolve) => {
            const fr = new FileReader();
            fr.onload = () => resolve(fr.result.split(',')[1]);
            fr.readAsDataURL(window.recorded.slice(offset, offset + 524288));
          }),
        i,
      );
      await file.write(Buffer.from(src, 'base64'));
    }
  } finally {
    await file.close();
  }
  await context.close();
  if (errors.length) throw new Error(errors.join('\n'));
}
