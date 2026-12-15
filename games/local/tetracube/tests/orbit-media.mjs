// Capture the actual game canvas and only its Web Audio output. No fixture,
// injected inventory, score or replaced clock. Desktop Chromium touch emulation.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { suite, press, phase, wait, snap, delay, out, root, verify } from './orbit-browser-kit.mjs';
import { LEVELS } from '../assets/scripts/core/campaign.js';
import { arenaStart, solution, START_MS } from '../assets/scripts/core/arena.js';
const dir = out + 'capture/';
await mkdir(dir, { recursive: true });
const include = (process.env.ORBIT_MEDIA || 'challenge,menu,race,pair,relay').split(',');
assert(!process.env.TETRACUBE_QA_URL, 'Capture the local, offline Creator build');
async function audio(page) {
  await page.addInitScript(() => {
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (...args) {
      const result = connect.apply(this, args);
      if (args[0] === this.context.destination && this.context.createMediaStreamDestination) {
        globalThis.__gameAudio ??= this.context.createMediaStreamDestination();
        if (this.context === globalThis.__gameAudio.context)
          connect.call(this, globalThis.__gameAudio);
      }
      return result;
    };
  });
}
async function record(p, id, withAudio = false) {
  const info = await p.evaluate((sound) => {
    const canvas = document.querySelector('#GameCanvas');
    const stream = canvas.captureStream(30);
    const audio = globalThis.__gameAudio?.stream.getAudioTracks() || [];
    if (sound) for (const track of audio) stream.addTrack(track);
    const options = {
      mimeType: 'video/webm;codecs=vp8' + (sound && audio.length ? ',opus' : ''),
      videoBitsPerSecond: 10000000,
      audioBitsPerSecond: 128000,
    };
    const recorder = new MediaRecorder(stream, options);
    const data = [];
    recorder.ondataavailable = (e) => {
      if (e.data.size) data.push(e.data);
    };
    globalThis.__stopClip = () =>
      new Promise((ok, no) => {
        recorder.onstop = async () => {
          const reader = new FileReader();
          reader.onerror = no;
          reader.onload = () => ok(String(reader.result).split(',')[1]);
          reader.readAsDataURL(new Blob(data, { type: 'video/webm' }));
          stream.getVideoTracks().forEach((t) => t.stop());
        };
        recorder.stop();
      });
    recorder.start(400);
    return { size: [canvas.width, canvas.height], audio: stream.getAudioTracks().length };
  }, withAudio);
  console.log('Recording', id, info);
  const start = Date.now();
  return async () => {
    const duration = (Date.now() - start) / 1000;
    const buf = Buffer.from(await p.evaluate(() => globalThis.__stopClip()), 'base64');
    await writeFile(dir + id + '.webm', buf);
    await writeFile(
      dir + id + '.json',
      JSON.stringify(
        {
          ...info,
          engine: await p.evaluate(() => navigator.userAgent),
          sourceHash: JSON.parse(await readFile(root + 'dist/build-info.json', 'utf8')).sourceHash,
          duration,
          bytes: buf.length,
        },
        null,
        2,
      ),
    );
    console.log('Captured', id, buf.length, duration);
  };
}
async function still(p, name, ms = 330) {
  await delay(p, ms);
  const s = await snap(p);
  assert.equal(s.screen, 'playing');
  assert.deepEqual(verify(s), []);
  await p.screenshot({ path: dir + name + '.png' });
}
async function nudge(p, axis, sign, pace = 0) {
  if ((await snap(p)).drawer !== 'nudge') {
    await press(p, 'nudge-open');
    if (pace) await delay(p, pace);
  }
  await press(p, 'nudge-' + axis + (sign > 0 ? '-p' : '-m'));
  if (pace) await delay(p, pace);
}
async function orbit(p, dx, dy) {
  await press(p, 'observe');
  await delay(p, 360);
  const s = await snap(p),
    r = s.scene;
  const canvas = await p.locator('#GameCanvas').boundingBox();
  const cdp = await p.context().newCDPSession(p);
  try {
    for (let i = 0; i <= 22; i++) {
      const t = 0.5 - 0.5 * Math.cos((Math.PI * i) / 22);
      const x = canvas.x + ((r.x + r.w / 2 + dx * (t - 0.5)) * canvas.width) / s.viewport.width;
      const y = canvas.y + ((r.y + r.h / 2 + dy * (t - 0.5)) * canvas.height) / s.viewport.height;
      await cdp.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart',
        touchPoints: [{ x, y }],
      });
      await delay(p, 22);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } finally {
    await cdp.detach();
  }
  await delay(p, 300);
  await press(p, 'move');
}
const clear = (p) => wait(p, () => !globalThis.__tetracube.snapshot().animating);
async function challenge(p) {
  await press(p, 'levels');
  await press(p, 'level-space-01');
  let stop;
  for (const level of LEVELS) {
    await phase(p, 'playing');
    const last = level.index === 17;
    if ([1, 3, 6, 7, 12, 14, 16].includes(level.index + 1))
      await still(p, level.id + '-start', 455);
    if (last) {
      await delay(p, 480);
      stop = await record(p, 'challenge', true);
      await delay(p, 910);
    }
    for (let n = 0; n < level.layers; n++) {
      await clear(p);
      if (last) {
        if (n === 0) await orbit(p, 65, -48);
        if (n === 1) {
          await delay(p, 620);
          await press(p, 'view-open');
          await delay(p, 510);
          await press(p, 'view-top');
          await delay(p, 1080);
          await press(p, 'view-iso');
          await delay(p, 600);
          await press(p, 'view-open');
        }
        if (n === 2) await orbit(p, -55, 27);
        await delay(p, 510);
      }
      for (const plane of level.turns) {
        await press(p, 'rotate-' + plane + '-plus');
        if (last) await delay(p, 670);
      }
      const piece = (await snap(p)).game.active;
      for (const axis of [0, 1]) {
        const diff =
          Math.min(...level.target.map((c) => c[axis])) -
          piece.pos[axis] -
          Math.min(...piece.cells.map((c) => c[axis]));
        for (let k = 0; k < Math.abs(diff); k++) await nudge(p, axis, diff, last ? 500 : 0);
      }
      await wait(p, () => globalThis.__tetracube.snapshot().onTarget, undefined, 1800);
      if ([4, 10, 12, 16, 18].includes(level.index + 1) && !n)
        await still(p, level.id + '-aligned');
      if (last && (await snap(p)).drawer === 'nudge') await press(p, 'nudge-open');
      if (last) {
        if (n === 0) await still(p, 'layered', 580);
        await delay(p, 690);
      }
      await press(p, 'drop');
      if (last) await delay(p, 850);
    }
    await phase(p, 'result');
    assert.equal((await snap(p)).progress[level.id].stars, 3);
    if (!last) await press(p, 'next-level');
  }
  await delay(p, 1230);
  await stop();
}
async function menu(p) {
  await delay(p, 440);
  const stop = await record(p, 'menu');
  await delay(p, 1750);
  await press(p, 'battle');
  await delay(p, 850);
  await press(p, 'mode:pair');
  await delay(p, 940);
  await press(p, 'mode:relay');
  await delay(p, 1090);
  await stop();
}
async function race(p, mode, poster = false) {
  await press(p, 'battle');
  await press(p, 'mode:' + mode);
  await press(p, 'difficulty');
  if (mode !== 'pair') await press(p, 'difficulty');
  await press(p, 'local-bot');
  await phase(p, 'playing');
  await wait(p, (n) => globalThis.__tetracube.snapshot().room?.ms >= n, START_MS - 600);
  const stop = poster ? null : await record(p, mode);
  const time = Date.now();
  await delay(p, 990);
  for (let k = 0; k < (mode === 'race' ? 3 : 2); k++) {
    const { room: r } = await snap(p);
    if (r.stars[0] !== k) throw Error(mode + ' missed turn ' + k);
    if (r.role === 'wait') {
      if (poster) await still(p, mode + '-waiting');
      await wait(p, (next) => globalThis.__tetracube.snapshot().room.stars[0] === next, k + 1);
      continue;
    }
    const state = arenaStart(r.seed, mode);
    state.lanes[0].stars = k;
    state.lanes[0].active = null;
    const plan = solution(state, 0);
    if (r.role === 'move')
      await delay(p, 640 + plan.filter((a) => a.action === 'rotate').length * 470);
    if (poster) await still(p, mode + '-start-' + k);
    for (const action of plan) {
      if (mode === 'pair' && action.action !== 'drop' && action.action !== r.role) continue;
      if (action.action === 'rotate') {
        await press(p, 'rotate-' + action.plane + '-plus');
        await delay(p, 300);
      } else if (action.action === 'move') {
        await nudge(p, action.axis, action.direction, 245);
      } else {
        await wait(p, () => globalThis.__tetracube.snapshot().onTarget, undefined, 3900);
        if ((await snap(p)).drawer === 'nudge') await press(p, 'nudge-open');
        if (poster) await still(p, mode + '-gold-' + k);
        else await delay(p, 520);
        await press(p, 'drop');
      }
    }
    await wait(p, (next) => globalThis.__tetracube.snapshot().room.stars[0] === next, k + 1, 4000);
    await delay(p, 670);
    if (mode === 'race' && k === 0) {
      await press(p, 'storm');
      await delay(p, 510);
      await press(p, 'more-open');
      await delay(p, 500);
      await press(p, 'emote:0');
      if (poster) await still(p, 'race-hello', 380);
      await delay(p, 350);
    }
  }
  await delay(p, Math.max(880, 8100 - (Date.now() - time)));
  if (stop) await stop();
}
// QA replay only. Outline each real target just before tapping its centre.
// No guides or pointers are added to the unmodified publishing clips.
async function guide(p) {
  const stop = await record(p, 'guide');
  const from = Date.now(),
    boxes = [];
  async function tap(id, ms = 980) {
    await delay(p, ms);
    const s = await snap(p);
    assert.deepEqual(verify(s), []);
    const target = s.controls.find((c) => c.id === id && !c.disabled);
    assert.ok(target, [s.page, id].join('/'));
    const { x, y, w, h } = target;
    const time = (Date.now() - from) / 1000;
    boxes.push([id, time, x, y, w, h]);
    await press(p, id);
  }
  await tap('help', 1300);
  await tap('help-next');
  for (const axis of ['XY', 'XZ', 'YZ']) await tap('rotate-' + axis + '-plus', 850);
  await tap('reverse');
  await tap('rotate-YZ-minus', 800);
  await tap('back-help');
  await tap('settings', 750);
  await tap('tip', 1200);
  await tap('back', 570);
  await tap('settings', 660);
  assert.equal((await snap(p)).guide, '');
  await tap('reset-hints', 840);
  await tap('dismiss-notice', 790);
  await tap('back');
  await tap('levels', 860);
  await tap('level-space-01');
  await tap('drop', 1540);
  await phase(p, 'result');
  await tap('next-level', 1850);
  await phase(p, 'playing');
  await tap('nudge-open', 1420);
  const level = LEVELS[1],
    piece = (await snap(p)).game.active;
  for (const axis of [0, 1]) {
    const diff =
      Math.min(...level.target.map((c) => c[axis])) -
      piece.pos[axis] -
      Math.min(...piece.cells.map((c) => c[axis]));
    for (let n = 0; n < Math.abs(diff); n++)
      await tap('nudge-' + axis + (diff > 0 ? '-p' : '-m'), 730);
  }
  assert.ok((await snap(p)).onTarget);
  await tap('nudge-open', 710);
  await tap('drop', 980);
  await phase(p, 'result');
  await delay(p, 1770);
  await stop();
  const filter = ['fps=30', 'setsar=1'];
  for (const [, time, x, y, w, h] of boxes) {
    const t = time.toFixed(3);
    const rect = [x + 1, y + 1, w - 2, h - 2].map(Math.round).join(':');
    const point = [x + w / 2 - 5, y + h / 2 - 5, 10, 10].map(Math.round).join(':');
    filter.push(
      'drawbox=' + rect + ":0xffed98@0.95:2:enable='between(t," + t + '-0.42,' + t + ")'",
      'drawbox=' + point + ":white@0.86:fill:enable='between(t," + t + '-0.12,' + t + "+0.09)'",
    );
  }
  const dest = root + 'docs/design/orbit/actual/';
  await mkdir(dest, { recursive: true });
  await writeFile(dir + 'guide-targets.json', JSON.stringify(boxes));
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-y',
      '-loglevel',
      'error',
      '-xerror',
      '-i',
      dir + 'guide.webm',
      '-vf',
      filter.join(','),
      '-c:v',
      'libx264',
      '-crf',
      '21',
      '-pix_fmt',
      'yuv420p',
      '-an',
      '-movflags',
      '+faststart',
      dest + 'guide.mp4',
    ],
    { windowsHide: true },
  );
  console.log('Replayed', boxes.length, 'touch targets');
}
await suite(async (open) => {
  for (const id of include) {
    const upright = id === 'challenge' || id.startsWith('poster');
    const p =
      id === 'guide'
        ? await open(390, 844)
        : await open(upright ? 360 : 640, upright ? 640 : 360, { scale: 2, init: audio });
    try {
      if (id === 'guide') await guide(p);
      else if (id === 'challenge') await challenge(p);
      else if (id === 'menu') await menu(p);
      else await race(p, id.replace('poster-', ''), upright);
    } finally {
      await p.context().close();
    }
  }
});
