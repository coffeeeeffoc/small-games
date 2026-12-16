// Use a local video element to play the exported files from start to end.
// This is independent of FFmpeg's full decode. No device audio is captured.
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { mkdir, readFile } from 'node:fs/promises';
import { saveEvidence } from './evidence.mjs';
import { buildId, sha256 } from './identity.mjs';

const runtime = await buildId();
const gpu = process.argv.includes('--gpu');
const mobile = process.argv.includes('--mobile');
const includeMasters = process.argv.includes('--masters');
const evidence = process.argv.includes('--evidence');
assert.ok(!mobile || !includeMasters, 'Choose either the mobile copy or the full masters');
const sourceFile = mobile ? 'outputs/mobile.json' : 'publishing/media-validation.json';
const source = JSON.parse(await readFile(sourceFile, 'utf8'));
assert.equal(source.runtime, runtime);
const entries = Object.entries(source.files)
  .filter(([file]) => file.endsWith('.mp4'))
  .map(([file, info]) => [mobile ? file : 'publishing/' + file, info]);
assert.equal(entries.length, mobile ? 1 : 2);
if (includeMasters) {
  const masters = JSON.parse(await readFile('outputs/masters.json', 'utf8'));
  assert.equal(masters.runtime, runtime);
  entries.push(...Object.entries(masters.files));
}
await mkdir('outputs', { recursive: true });
const channel = process.env.PLAYBACK_CHANNEL || 'chrome';
const browser = await chromium.launch({
  channel,
  headless: true,
  args: [
    ...(gpu ? ['--enable-gpu'] : []),
    '--autoplay-policy=no-user-gesture-required',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
  ],
});
const report = { runtime, channel, browser: browser.version(), rate: 1, files: {} };
const masters = { ...report, files: {} };
try {
  for (const [path, info] of entries) {
    assert.equal(await sha256(path), info.sha256);
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, offline: true });
    // Ask the media pipeline which decoder it actually used. Enabling GPU
    // support in a headless browser does not guarantee hardware decoding.
    const decoder = {};
    if (gpu) {
      const session = await page.context().newCDPSession(page);
      session.on('Media.playerPropertiesChanged', ({ properties }) => {
        for (const { name, value } of properties)
          if (['kVideoDecoderName', 'kIsPlatformVideoDecoder'].includes(name))
            decoder[name] = value;
      });
      await session.send('Media.enable');
    }
    const wrapper = resolve('outputs/player.html');
    await saveEvidence(
      wrapper,
      '<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0;background:#000}video{width:100vw;height:100vh}</style><video playsinline muted preload="auto"></video>',
    );
    await page.goto(pathToFileURL(wrapper).href);
    console.log('Playing', path);
    const state = await page.evaluate(
      async ({ url, duration }) => {
        const v = document.querySelector('video');
        let samples = 0,
          first = null,
          last = null,
          seeks = 0;
        let nativeFrames = 0;
        const begin = performance.now();
        const events = [];
        const sample = (_now, metadata) => {
          samples++;
          first ??= metadata.mediaTime;
          last = metadata.mediaTime;
          nativeFrames = metadata.presentedFrames;
          if (!v.ended) v.requestVideoFrameCallback(sample);
        };
        v.requestVideoFrameCallback(sample);
        v.onseeking = () => seeks++;
        const end = new Promise((resolve, reject) => {
          const timer = setTimeout(
            () => reject(Error('Playback timed out')),
            (duration + 45) * 1000,
          );
          v.onended = () => {
            clearTimeout(timer);
            resolve();
          };
          v.onerror = () => {
            clearTimeout(timer);
            reject(Error(v.error?.message || 'Media error'));
          };
          for (const key of ['loadeddata', 'playing', 'stalled', 'waiting', 'ended'])
            v.addEventListener(key, () =>
              events.push({ name: key, at: Math.round(v.currentTime * 1000) / 1000 }),
            );
        });
        v.muted = true;
        v.src = url;
        await Promise.all([end, v.play()]);
        const quality = v.getVideoPlaybackQuality();
        return {
          width: v.videoWidth,
          height: v.videoHeight,
          duration: v.duration,
          playedSeconds: v.currentTime,
          elapsedSeconds: (performance.now() - begin) / 1000,
          ended: v.ended,
          seeks,
          rate: v.playbackRate,
          events,
          samples,
          first,
          last,
          nativeFrames,
          frames: quality.totalVideoFrames,
          dropped: quality.droppedVideoFrames,
          errors: v.error?.code ?? 0,
        };
      },
      { url: pathToFileURL(resolve(path)).href, duration: info.seconds },
    );
    if (gpu) {
      state.decoder = decoder;
      console.log('Decoder:', decoder);
    }
    await page.close();
    assert.ok(state.ended && !state.errors && !state.seeks && state.rate === 1);
    assert.ok(
      state.first < 0.5 && state.last > info.seconds - 0.5 && state.samples > info.seconds * 15,
    );
    assert.equal(state.width, info.width);
    assert.equal(state.height, info.height);
    assert.ok(
      Math.abs(state.duration - info.seconds) < 0.08 &&
        Math.abs(state.playedSeconds - info.seconds) < 0.08,
    );
    assert.ok(state.frames >= info.frames - 2);
    const target = path.startsWith('outputs/') ? masters : report;
    target.files[path.replace(/^publishing\//, '')] = { ...state, sha256: info.sha256 };
    console.log('Ended', path, state.frames, 'frames,', state.dropped, 'dropped by browser');
    if (Object.keys(report.files).length === 2)
      await saveEvidence(
        (evidence ? 'publishing' : 'outputs') + '/playback-validation.json',
        JSON.stringify(report, null, 2) + '\n',
      );
    if (target === masters)
      await saveEvidence(
        mobile ? 'outputs/mobile-playback.json' : 'outputs/masters-playback.json',
        JSON.stringify(masters, null, 2) + '\n',
      );
  }
} finally {
  await browser.close();
}
