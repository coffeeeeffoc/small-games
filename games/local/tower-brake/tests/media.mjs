// Run from the game directory after building web-mobile. Capture game frames at 25 fps.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { mkdir, copyFile, readFile, writeFile } from 'node:fs/promises';
import { sourceHash } from '../scripts/artifact.mjs';
import { BALL_ANGLE, normalizeAngle, layerRotationAt } from '../engine.mjs';
import { LEVELS } from '../levels.mjs';
import { FRIENDS } from '../assets/scripts/Companions.ts';
const fingerprint = JSON.parse(await readFile('dist/build-info.json', 'utf8')).sourceHash;
assert.equal(fingerprint, await sourceHash());
for (const dir of ['reports', 'publishing/gameplay/screenshots', 'publishing/gameplay/videos'])
  await mkdir(dir, { recursive: true });
const server = spawn(process.execPath, ['scripts/serve.mjs', '--port', '4467'], {
  windowsHide: true,
});
await once(server.stdout, 'data');
const browser = await chromium.launch();
try {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  await p.addInitScript(() => (globalThis.__COMPETITION_CONFIG__ = { enabled: false }));
  const cdp = await p.context().newCDPSession(p);
  await p.clock.install();
  await p.clock.pauseAt(new Date());
  const snapshot = () => p.evaluate(() => globalThis.__tower?.snapshot());
  const tap = async (id, advance = true) => {
    const before = await snapshot(),
      c = before.controls.find((c) => c.id === id && !c.disabled);
    assert.ok(
      c,
      before.screen + ' missing ' + id + ' [' + before.controls.map((c) => c.id).join(',') + ']',
    );
    await p.touchscreen.tap(((c.x + c.w / 2) * 390) / 360, ((c.y + c.h / 2) * 390) / 360);
    if (advance) await p.clock.runFor(40);
  };
  for (const [mode, frames] of [
    ['endless', 465],
    ['race', 115],
    ['rain', 110],
    ['snow', 110],
    ['bunny', 72],
    ['fox', 72],
    ['home', 135],
    ['walk', 74],
    ...FRIENDS.map((f) => [f.id, 70]),
    ['comfort', 190],
    ['win', 780],
  ]) {
    if (process.argv.length > 2 && !process.argv.slice(2).includes(mode)) continue;
    const visitor = FRIENDS.findIndex((f) => f.id === mode);
    const atHome = mode === 'home' || mode === 'walk';
    const starring = visitor >= 0 || atHome;
    const promo = starring || mode === 'comfort' || mode === 'win';
    const route = mode === 'rain' ? 'tower-27' : mode === 'snow' ? 'tower-20' : null;
    const trial = mode === 'bunny' ? 'nuonuo' : mode === 'fox' ? 'youyou' : '';
    const shot = { endless: 119, race: 57, rain: 76, snow: 12, bunny: 36, fox: 15 }[mode];
    await p.goto('http://127.0.0.1:4467/' + (route ? '?challenge=tower-v1&level=' + route : ''));
    for (let i = 0; i < 90 && !(await snapshot())?.assetReady; i++) {
      await p.clock.runFor(100);
      await p.waitForTimeout(20);
    }
    assert.ok((await snapshot()).assetReady);
    // The asynchronous resource callback precedes the first draw on some cold starts.
    for (let i = 0; i < 24 && !(await snapshot()).controls.some((c) => c.id === 'start'); i++)
      await p.clock.runFor(30);
    assert.ok((await snapshot()).controls.some((c) => c.id === 'start'));
    if (trial) {
      await tap('friends');
      await tap('pick-' + FRIENDS.findIndex((f) => f.id === trial));
      await tap('trial');
      const current = await snapshot();
      assert.equal(current.actor, trial);
      assert.ok(current.practice);
      if (current.controls.some((c) => c.id === 'tips-off')) await tap('tips-off');
    } else if (visitor >= 0) {
      await tap('friends');
      await tap('pick-' + visitor);
    } else if (mode === 'walk') {
      for (let i = 0; i < 102 && (await snapshot()).pose !== 'waddle'; i++)
        await p.clock.fastForward(78);
      assert.equal((await snapshot()).pose, 'waddle');
    } else if (!atHome) {
      await tap(route ? 'challenge' : promo ? 'start' : mode);
    }
    if (mode === 'race') await tap('race-bot2');
    if (mode === 'endless') await tap('tips-off');
    const output = 'reports/dream-' + mode + '.mp4';
    const enc = spawn(
      'ffmpeg',
      [
        '-y',
        '-hide_banner',
        '-loglevel',
        'error',
        '-f',
        'image2pipe',
        '-framerate',
        '25',
        '-vcodec',
        'mjpeg',
        '-i',
        '-',
        '-an',
        '-c:v',
        'libx264',
        '-crf',
        promo ? '17' : '22',
        '-pix_fmt',
        'yuv420p',
        '-movflags',
        'faststart',
        output,
      ],
      { windowsHide: true, stdio: ['pipe', 'inherit', 'inherit'] },
    );
    let x = 190;
    const touch = (type) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y: 375, id: 1 }],
      });
    let lastPose = '',
      finished = -1,
      held = false;
    const poses = [];
    let total = 0;
    for (let i = 0; i < frames; i++) {
      const s = await snapshot();
      if (lastPose !== s.pose) {
        lastPose = s.pose;
        poses.push([i, lastPose]);
      }
      if (mode === 'home') {
        if (i === 48 || i === 93) await tap('pet', false);
      } else if (!starring && s.screen === 'playing') {
        if (!held) {
          await touch('touchStart');
          held = true;
        }
        if (i === 21 && s.state.v >= 0 && mode !== 'comfort') {
          await touch('touchEnd');
          await tap('leap', false);
          await touch('touchStart');
        }
        let angle = s.landing.rotationToGap;
        if (mode === 'comfort') {
          const layer = LEVELS[s.selected].layers[s.state.nextLayer],
            danger = layer.danger[0];
          angle =
            normalizeAngle(
              BALL_ANGLE -
                danger.start -
                normalizeAngle(danger.end - danger.start) / 2 -
                s.state.rotation -
                layerRotationAt(layer, s.state.elapsed) +
                Math.PI,
            ) - Math.PI;
        }
        const dx = Math.max(-17, Math.min(17, (-angle * 390) / (1.7 * Math.PI)));
        if (x + dx < 28 || x + dx > 355) {
          await touch('touchEnd');
          x = dx < 0 ? 324 : 52;
          await touch('touchStart');
        }
        if (i > 12 || mode === 'comfort') {
          x += dx;
          await touch('touchMove');
        }
      } else if (!starring) {
        if (held) {
          await touch('touchEnd');
          held = false;
        }
        assert.equal(s.screen, 'result', mode + ' frame ' + i);
        assert.ok(mode === 'win' || mode === 'comfort', mode + ' unexpected result at ' + i);
        assert.equal(s.state.status, mode === 'win' ? 'won' : 'lost');
        if (finished < 0) finished = i;
        if (mode === 'comfort' && i === finished + 54) await tap('comfort', false);
        if (i >= finished + (mode === 'win' ? 69 : 106)) break;
      }
      await p.clock.runFor(40);
      const jpeg = await p.screenshot({
        type: 'jpeg',
        quality: 93,
        ...(i === shot || (finished >= 0 && i === finished + (mode === 'win' ? 35 : 42))
          ? { path: 'publishing/gameplay/screenshots/dream-' + mode + '.jpg' }
          : {}),
      });
      total++;
      if (!enc.stdin.write(jpeg)) await once(enc.stdin, 'drain');
    }
    if (held) await touch('touchEnd');
    enc.stdin.end();
    assert.equal((await once(enc, 'exit'))[0], 0);
    if (mode === 'win' || mode === 'comfort') assert.ok(finished > 0, mode + ' missing result');
    if (mode === 'endless') await copyFile(output, 'publishing/gameplay/videos/dream.mp4');
    await writeFile(
      'reports/dream-' + mode + '.json',
      JSON.stringify({ fingerprint, total, finished, poses }) + '\n',
    );
    console.log(
      mode,
      total,
      'frames',
      finished,
      'result frame',
      (await snapshot()).state.totalFloors,
      'floors',
    );
  }
} finally {
  await browser.close();
  server.kill();
}
