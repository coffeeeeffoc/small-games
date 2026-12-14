// Run from the game directory after building web-mobile. Capture game frames at 25 fps.
import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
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
  const tap = async (id) => {
    const c = (await snapshot()).controls.find((c) => c.id === id);
    await p.touchscreen.tap(((c.x + c.w / 2) * 390) / 360, ((c.y + c.h / 2) * 390) / 360);
    await p.clock.runFor(40);
  };
  for (const [mode, frames] of [
    ['endless', 465],
    ['race', 115],
    ['rain', 110],
    ['snow', 110],
  ]) {
    const route = mode === 'rain' ? 'tower-27' : mode === 'snow' ? 'tower-24' : null;
    await p.goto('http://127.0.0.1:4467/' + (route ? '?challenge=tower-v1&level=' + route : ''));
    for (let i = 0; i < 90 && !(await snapshot())?.assetReady; i++) {
      await p.clock.runFor(100);
      await p.waitForTimeout(20);
    }
    assert.ok((await snapshot()).assetReady);
    await tap(route ? 'challenge' : mode);
    if (mode === 'race') await tap('race-bot2');
    if (mode === 'endless') await tap('tips-off');
    const output =
      mode === 'endless'
        ? 'publishing/gameplay/videos/cloud-temple.mp4'
        : 'reports/' + mode + '.mp4';
    const enc = spawn(
      'ffmpeg',
      [
        '-y',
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
        '19',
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
    await touch('touchStart');
    for (let i = 0; i < frames; i++) {
      const s = await snapshot();
      assert.equal(s.screen, 'playing', mode + ' ' + i);
      if (i === 21 && s.state.v >= 0) {
        await touch('touchEnd');
        await tap('leap');
        await touch('touchStart');
      }
      const dx = Math.max(-17, Math.min(17, (-s.landing.rotationToGap * 390) / (1.7 * Math.PI)));
      if (x + dx < 28 || x + dx > 355) {
        await touch('touchEnd');
        x = dx < 0 ? 324 : 52;
        await touch('touchStart');
      }
      if (i > 12) {
        x += dx;
        await touch('touchMove');
      }
      await p.clock.runFor(40);
      const jpeg = await p.screenshot({
        type: 'jpeg',
        quality: 93,
        ...(i === (mode === 'endless' ? 119 : 57)
          ? { path: 'publishing/gameplay/screenshots/' + mode + '.jpg' }
          : {}),
      });
      if (!enc.stdin.write(jpeg)) await once(enc.stdin, 'drain');
    }
    enc.stdin.end();
    assert.equal((await once(enc, 'exit'))[0], 0);
    console.log(mode, frames, (await snapshot()).state.totalFloors);
  }
} finally {
  await browser.close();
  server.kill();
}
