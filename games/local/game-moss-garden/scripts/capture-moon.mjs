// Capture from the extracted upload ZIP. No private state, dev actions or injected game settings.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { LEVELS } from '../src/content.ts';
import { solve } from '../src/rules.ts';
import { withPreview } from '../tests/preview.mjs';
import { readCommitted } from '../tests/browser-save.mjs';

assert.ok(process.env.MOON_DIST, 'Set MOON_DIST to the extracted dist/ directory.');
const folder = 'outputs/moon/footage';
await mkdir(folder, { recursive: true });
const errors = [];
await withPreview(async (browser, url) => {
  const context = await browser.newContext({
    viewport: { width: 360, height: 640 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'zh-CN',
    acceptDownloads: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', (r) => {
    if (r.status() >= 400 || !r.url().startsWith(url)) errors.push(r.url());
  });
  // Route only this game's actual HTML media output to the recording's audio track.
  await page.addInitScript(() => {
    const sources = new WeakMap(),
      play = HTMLMediaElement.prototype.play;
    let sound, mix;
    function setup() {
      if (!sound) {
        sound = new AudioContext();
        mix = sound.createMediaStreamDestination();
      }
      if (sound.state === 'suspended') void sound.resume();
    }
    window.addEventListener('pointerdown', setup, true);
    HTMLMediaElement.prototype.play = function () {
      setup();
      if (!sources.has(this)) {
        const source = sound.createMediaElementSource(this);
        source.connect(mix);
        sources.set(this, source);
      }
      return play.apply(this, arguments);
    };
    window.startCapture = () => {
      setup();
      const canvas = document.querySelector('#scene');
      if (canvas.width !== 720 || canvas.height !== 1280) throw Error('Unexpected canvas size');
      const stream = canvas.captureStream(30);
      stream.addTrack(mix.stream.getAudioTracks()[0].clone());
      const options = {
        mimeType: 'video/webm;codecs=vp9,opus',
        videoBitsPerSecond: 8000000,
        audioBitsPerSecond: 160000,
      };
      const recorder = new MediaRecorder(stream, options);
      const chunks = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const a = document.createElement('a');
        a.download = 'capture.webm';
        a.href = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' }));
        a.click();
        stream.getTracks().forEach((track) => track.stop());
      };
      recorder.start(1000);
      window.finishCapture = () => recorder.stop();
    };
  });
  const hit = (id) => page.locator('[data-hit-id="' + id + '"]');
  const delay = (ms) => page.waitForTimeout(ms);
  const tap = async (id, ms = 0) => {
    await hit(id).tap();
    if (ms) await delay(ms);
  };
  const at = (name) => expect(page.locator('#garden')).toHaveAttribute('data-page', name);
  const save = async (name) => {
    await page.screenshot({ path: folder + '/' + name + '-720x1280.png' });
    console.log(name);
  };
  const start = async () => page.evaluate(() => window.startCapture());
  const stop = async (name) => {
    const pending = page.waitForEvent('download', { timeout: 15000 });
    await page.evaluate(() => window.finishCapture());
    await (await pending).saveAs(folder + '/' + name + '.webm');
    console.log(name);
  };
  const enter = async (query = '') => {
    await page.goto(url + query);
    await at('home');
    assert.equal(await page.evaluate(() => window.__SMALL_GAMES_BUILD__.type), 'production');
    assert.equal(await page.locator('small-games-devtools').count(), 0);
    await delay(320);
  };
  const solution = async () => {
    const label = await page.locator('#scene').getAttribute('aria-label');
    return solve(LEVELS[Number(label.match(/第 (\d+) 关/)[1]) - 1], 1)[0];
  };
  const line = async (a, b) => {
    const session = await page.context().newCDPSession(page);
    const cells = await Promise.all([a, b].map((index) => hit('cell:' + index).boundingBox()));
    const points = cells.map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2, id: 1 }));
    try {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [points[0]],
      });
      for (let i = 1; i <= 10; i++) {
        const f = i / 10;
        await session.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [
            {
              x: points[0].x * (1 - f) + points[1].x * f,
              y: points[0].y * (1 - f) + points[1].y * f,
              id: 1,
            },
          ],
        });
        await delay(35);
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } finally {
      await session.detach();
    }
  };
  // A new board or the result view ends the platform's continuous gameplay interval.
  // This separate recording stays on the 8×8 invitation from first to last frame.
  await enter('?level=moss-1000');
  await tap('home:start', 520);
  await at('play');
  const answer = await solution();
  const sequence = [
    [42, [40, 47], [2, 58], [33, 35], [49, 51]],
    [32, [0, 56], [33, 39], [24, 25]],
    [3, [0, 7], [11, 59], [10, 12]],
    [13, [8, 15], [5, 61], [20, 22]],
    [23, [16, 22], [7, 63]],
    [28, [24, 31], [4, 60]],
    [57, [56, 63], [1, 49]],
  ];
  const timeline = [];
  const stamp = async (action) => {
    await at('play');
    await expect(page.locator('#scene')).toHaveAttribute('aria-label', /^第 1000 关/);
    timeline.push({ ms: Date.now() - startMs, action });
  };
  const startMs = Date.now();
  await start();
  await delay(520);
  for (const [cell, ...lines] of sequence) {
    assert.ok(answer.includes(cell));
    await tap('cell:' + cell, 1170);
    await expect(hit('cell:' + cell)).toHaveAttribute('aria-pressed', 'true');
    await stamp('place ' + cell);
    await tap('play:mark', 440);
    for (const [a, b] of lines) {
      await line(a, b);
      await delay(765);
      await stamp('exclude ' + a + '-' + b);
    }
    await tap('play:seed', 560);
  }
  assert.equal(await page.locator('[aria-pressed="true"][data-hit-id^="cell:"]').count(), 7);
  await stamp('one rabbit remaining');
  await stop('single-board');
  assert.ok(timeline.at(-1).ms >= 30000);
  assert.deepEqual(errors, []);
  await writeFile(
    folder + '/single-board.json',
    JSON.stringify({ browser: browser.version(), level: 1000, timeline, errors }, null, 2),
  );
  if (process.argv.includes('--gameplay-only')) {
    await context.close();
    return;
  }
  await enter();
  await tap('home:start', 300);
  await at('play');
  await delay(850);
  await tap('cell:14', 1300);
  await tap('play:mark', 560);
  await line(9, 11);
  await delay(1000);
  await tap('play:seed', 600);
  await tap('cell:7', 1300);
  await tap('cell:8', 1050);
  await save('01-meadow');
  await delay(700);
  await tap('cell:1', 1650);
  await at('result');
  await save('05-complete');
  await delay(600);
  await tap('result:next', 1350);
  await tap('cell:11', 1250);
  await tap('cell:4', 1250);
  await tap('play:mark', 480);
  await line(8, 10);
  await delay(800);
  await tap('play:undo', 630);
  await tap('play:seed', 500);
  await tap('cell:13', 1200);
  await tap('cell:2', 1650);
  await at('result');
  await tap('result:home', 320);
  await tap('home:help', 250);
  await tap('help:study', 320);
  await start();
  await delay(1000);
  for (const i of [14, 7, 8, 1]) await tap('study:' + i, 1450);
  await stop('teach');
  await tap('nav:back-bottom');
  await tap('help:back');
  await tap('home:daily');
  await tap('daily:play-bottom', 450);
  await start();
  await delay(800);
  const daily = await solution();
  for (let i = 0; i < daily.length; i++) {
    await tap('cell:' + daily[i], 1050);
    if (i === daily.length - 2) await save('02-daily');
  }
  await at('result');
  await delay(1200);
  await stop('daily');
  await tap('result:home');
  // A third first-clear supplies the remaining stars for two cosmetic items.
  await tap('home:start');
  for (const i of await solution()) await tap('cell:' + i);
  await at('result');
  await tap('result:home');
  await tap('home:tasks');
  for (const name of ['sign', 'day', 'first', 'three']) {
    await tap('task:' + name);
    await expect(hit('task:' + name)).toHaveCount(0);
  }
  await tap('nav:back');
  assert.equal((await readCommitted(page)).meadow.wallet.balance, 166);
  await tap('home:shop');
  async function wear(id, slot) {
    await tap('item:' + id);
    await tap('preview:apply');
    await tap('buy:yes');
    await at('preview');
    await tap('preview:apply');
    await expect
      .poll(async () => (await readCommitted(page)).meadow.wallet.equipped[slot])
      .toBe(id);
    await tap('nav:back');
  }
  await wear('tea', '兔子');
  await tap('category:夜色');
  await wear('violet', '夜色');
  await tap('nav:back');
  await tap('home:race');
  await tap('race:bot');
  await tap('pace:2', 320);
  await start();
  await delay(820);
  const bot = await solution();
  for (let i = 0; i < bot.length; i++) {
    await tap('cell:' + bot[i], 1150);
    if (i === 3) await save('03-race');
  }
  await delay(1000);
  await stop('race');
  await enter('?level=moss-1000');
  await tap('home:start', 350);
  await start();
  await delay(700);
  const last = await solution();
  for (let i = 0; i < last.length; i++) {
    await tap('cell:' + last[i], 1000);
    if (i === 5) await save('04-challenge');
  }
  await at('result');
  await delay(1500);
  await stop('challenge');
  assert.deepEqual(errors, []);
  await writeFile(
    folder + '/capture.json',
    JSON.stringify(
      { browser: browser.version(), viewport: '360x640 DPR 2', daily, bot, last, errors },
      null,
      2,
    ),
  );
  await context.close();
});
