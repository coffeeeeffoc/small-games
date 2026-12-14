// Capture unedited game video from the actual WebGL and WebAudio outputs.
// This script sends only touches. The browser has no external service or dev mode.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { clubGames, repo } from '../stage.mjs';
import { phone, startBrowser, profile } from './phone.mjs';
import { localPreview } from './serve.mjs';

function captureAudio() {
  const connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (target, ...args) {
    if (target === this.context.destination && this.context.createMediaStreamDestination) {
      window.__audioFeed ??= this.context.createMediaStreamDestination();
      if (window.__audioFeed.context === this.context) connect.call(this, window.__audioFeed);
    }
    return connect.call(this, target, ...args);
  };
}
async function start(p) {
  const detail = await p.page.evaluate(() => {
    const canvas = document.querySelector('#GameCanvas');
    const stream = canvas.captureStream(30);
    const audio = window.__audioFeed?.stream.getAudioTracks()[0];
    if (audio) stream.addTrack(audio);
    const chunks = [];
    const recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9,opus',
      videoBitsPerSecond: 8800000,
      audioBitsPerSecond: 128000,
    });
    recorder.ondataavailable = (e) => {
      if (e.data.size) chunks.push(e.data);
    };
    window.__finishRecording = () =>
      new Promise((resolve, reject) => {
        recorder.onstop = () => {
          const reader = new FileReader();
          reader.onerror = reject;
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks, { type: 'video/webm' }));
        };
        recorder.stop();
      });
    recorder.start(500);
    return { width: canvas.width, height: canvas.height, sound: !!audio };
  });
  console.log('CAPTURE_BEGIN', detail);
  assert(Math.min(detail.width, detail.height) >= 720, 'Canvas resolution must be at least 720px');
  return Date.now();
}
async function end(p, dir, label) {
  const data = await p.page.evaluate(() => window.__finishRecording());
  const source = path.join(dir, label + '.webm');
  await writeFile(source, Buffer.from(data, 'base64'));
  const dest = path.join(dir, label + '.mp4');
  execFileSync('ffmpeg', [
    '-y',
    '-hide_banner',
    '-loglevel',
    'error',
    '-i',
    source,
    '-vf',
    'fps=30,format=yuv420p',
    '-c:v',
    'libx264',
    '-crf',
    '18',
    '-preset',
    'fast',
    '-c:a',
    'aac',
    '-b:a',
    '144k',
    '-movflags',
    '+faststart',
    dest,
  ]);
  const info = JSON.parse(
    execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-of',
        'json',
        '-show_entries',
        'format=duration:stream=codec_name,width,height,nb_frames',
        dest,
      ],
      { encoding: 'utf8' },
    ),
  );
  console.log('CAPTURED', label, info.format, JSON.stringify(info.streams));
  assert.equal(info.streams[0].codec_name, 'h264');
  if (label === 'gameplay') assert(+info.format.duration >= 15 && +info.format.duration <= 120);
}
async function patrol(p) {
  await p.tap('开始', 700);
  const t = await start(p);
  await delay(850);
  const touch = await p.context.newCDPSession(p.page);
  const viewport = p.page.viewportSize();
  // Alternate direct dragging with tap-to-select on the seven-step patrol.
  for (const [index, [from, to]] of [
    [2, 1],
    [9, 4],
    [8, 9],
    [1, 0],
    [0, 1],
    [1, 6],
    [9, 8],
  ].entries()) {
    if (index % 2 === 0) {
      const s = await p.state(),
        a = s.game.points[from],
        b = s.game.points[to];
      for (let i = 0; i <= 24; i++) {
        const progress = i / 24;
        await touch.send('Input.dispatchTouchEvent', {
          type: i === 0 ? 'touchStart' : 'touchMove',
          touchPoints: [
            {
              x: ((a.x + (b.x - a.x) * progress + s.left) * viewport.width) / s.screenW,
              y: ((a.y - 12 + (b.y - a.y + 12) * progress + s.top) * viewport.height) / s.screenH,
            },
          ],
        });
        await delay(19);
      }
      await delay(180);
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await delay(1120);
    } else {
      await p.tap('地图-' + from, 680);
      await p.tap('地图-' + to, 1380);
    }
    assert.equal((await p.state()).game.turn, index + 1);
    if ([0, 2, 5].includes(index)) await p.capture('patrol-' + index);
  }
  await p.screen('result');
  await delay(Math.max(2100, t + 18500 - Date.now()));
}
async function street(p) {
  await p.tap('开始', 900);
  const t = await start(p);
  await delay(720);
  await p.tap('出发', 940);
  await p.point(17, 540);
  await p.tap('选人-1', 470);
  await p.point(13, 670);
  await p.tap('选人-2', 540);
  const seen = new Set();
  while (Date.now() - t < 76000) {
    const s = await p.state();
    if (s.screen === 'result') break;
    const road = s.hits.find((h) => h.id === '地图-道路');
    const target = s.game.robbers.find((r) => !r.caught);
    if (!road || !target) {
      await delay(180);
      continue;
    }
    await p.tapAt(road.x + (target.x * road.w) / 1000, road.y + (target.y * road.h) / 600, s, 440);
    for (const sec of [3, 7, 11, 15]) {
      if (s.game.ticks >= sec * 60 && !seen.has(sec)) {
        seen.add(sec);
        await p.capture('street-' + sec);
      }
    }
    await delay(400);
  }
  const result = await p.screen('result');
  assert(result.text.includes('行动成功'));
  await delay(1650);
}
async function chess(p) {
  await p.steps('本地对战', '同机双人');
  await p.screen('play');
  await delay(470);
  const t = await start(p);
  await delay(740);
  for (const [i, pos] of [40, 31, 41, 32, 50, 49, 42, 51, 58, 48, 39, 33, 43].entries()) {
    if (i % 3 === 0) await p.tap('抽子', 750);
    await p.tap('棋位-' + pos, 1060);
    if ([5, 9, 11].includes(i)) await p.capture('chess-' + i);
  }
  await p.screen('result');
  await delay(Math.max(1590, t + 19000 - Date.now()));
}
// The trailer takes a separate landscape recording of the short trials or
// the double-threat puzzle. No shots from the unedited gameplay reel are used.
async function montage(p, i) {
  await p.tap('关卡挑战', 820);
  if (i === 2) await p.tap('下一页', 660);
  else await p.tap('试炼', 600);
  await start(p);
  await delay(1280);
  await p.tap(i === 2 ? '关卡7' : '关卡1', 1360);
  if (i === 0) {
    await p.tap('地图-1', 1140);
    await p.tap('地图-4', 970);
    await p.tap('地图-3', 1820);
    await p.screen('result');
    await p.tap('下一关', 1240);
    await p.tap('提示', 1080);
    let state = await p.state();
    await p.tap('地图-' + state.game.hint, 1040);
    await p.tap('提示', 900);
    state = await p.state();
    await p.tap('地图-' + state.game.hint, 870);
  } else if (i === 1) {
    await p.tap('出发', 490);
    await p.point(1, 610);
    await p.tap('选人-1', 510);
    await p.point(1, 260);
    await p.screen('result');
    await delay(1480);
    await p.tap('下一关', 1120);
    await p.tap('出发', 300);
    await p.point(0, 400);
    for (const n of [1, 2]) {
      await p.tap('选人-' + n, 380);
      await p.point(0, 400);
    }
  } else {
    await p.tap('棋位-43', 1410);
    await p.tap('棋位-40', 1800);
    await p.until((s) => s.game.ply === 2, 'black reply');
    await p.tap('棋位-50', 1390);
    await p.tap('棋位-41', 1760);
    await p.screen('result');
    await p.tap('下一关', 1050);
    await p.tap('棋位-43', 920);
  }
  if (i !== 2) await p.screen('result');
  await delay(1800);
}
async function capture(browser, id, server, trailer) {
  const i = clubGames.indexOf(id);
  const label = trailer ? 'trailer' : 'gameplay';
  const viewport = trailer ? { width: 768, height: 432 } : profile(id);
  const dir = path.join(repo, 'outputs/creator-club', id, 'footage');
  await mkdir(dir, { recursive: true });
  const p = await phone(browser, id, {
    viewport,
    scale: 2,
    label: 'footage',
    offline: true,
    url: server.base + id + '/',
  });
  try {
    await p.page.addInitScript(captureAudio);
    await p.enter();
    assert.equal((await p.state()).dev, false);
    if (trailer) await montage(p, i);
    else await [patrol, street, chess][i](p);
    await p.capture(label + '-finish');
    await end(p, dir, label);
    assert.deepEqual(p.errors, []);
    assert.equal(p.actions.length, 0);
  } catch (e) {
    console.log('RECORDING_FAILED', id, p.errors, (await p.state())?.text.slice(-14));
    await p.capture('error');
    throw e;
  } finally {
    await p.clean();
  }
}
const args = process.argv.slice(2),
  selected = args.filter((a) => !a.startsWith('--')),
  ids = selected.length ? selected : clubGames;
const browser = await startBrowser(),
  server = await localPreview({ ids });
try {
  for (const id of ids) await capture(browser, id, server, args.includes('--trailer'));
} finally {
  await browser.close();
  await server.close();
}
