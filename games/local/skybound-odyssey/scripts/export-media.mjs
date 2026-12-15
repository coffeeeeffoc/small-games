import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, readFile, open, writeFile, rename } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from '@playwright/test';
import { buildId } from './identity.mjs';

const full = 'publishing/gameplay/videos/tilt-journey-1920x1080.mp4';
const promo = 'publishing/promo/videos/skybound-1920x1080.mp4';
const card = 'publishing/promo/images/skybound-1920x1080.jpg';
const format = ['-f', 's16le', '-ar', '44100', '-ac', '2'];
const codec = [
  '-c:v',
  'libx264',
  '-threads',
  '8',
  '-preset',
  'medium',
  '-profile:v',
  'high',
  '-level:v',
  '4.2',
  '-g',
  '120',
  '-pix_fmt',
  'yuv420p',
  '-color_primaries',
  'bt709',
  '-color_trc',
  'bt709',
  '-colorspace',
  'bt709',
  '-c:a',
  'aac',
  '-ar',
  '44100',
  '-b:a',
  '192k',
  '-movflags',
  '+faststart',
];
const hd =
  'scale=1920:1080:in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=lanczos,setsar=1,format=yuv420p';
async function ffmpeg(args, stream) {
  const child = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], {
    stdio: [stream ? 'pipe' : 'ignore', 'inherit', 'inherit'],
    windowsHide: true,
  });
  const exit = once(child, 'exit');
  if (stream) {
    child.stdin.on('error', (e) => {
      if (e.code !== 'EPIPE') throw e;
    });
    await stream(child.stdin);
    child.stdin.end();
  }
  const [code] = await exit;
  if (code !== 0) throw Error('FFmpeg exited with code ' + code);
}
// A constant gain keeps quiet passages and impacts intact. Reserve headroom
// for the AAC encoder, since each flight has different peaks.
function audioFilter(input, duration) {
  const meter = spawnSync(
    'ffmpeg',
    [
      '-y',
      '-hide_banner',
      ...format,
      '-i',
      input,
      '-af',
      'ebur128=peak=true:framelog=verbose',
      '-f',
      'null',
      '-',
    ],
    { windowsHide: true, encoding: 'utf8' },
  );
  if (meter.status !== 0) throw Error(meter.stderr || 'Unable to meter ' + input);
  const loudness = Number(meter.stderr.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  const peak = Number(meter.stderr.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  assert.ok(Number.isFinite(loudness) && Number.isFinite(peak));
  const gain = Math.min(-17.5 - loudness, -2.3 - peak).toFixed(2);
  console.log(input, loudness + ' LUFS,', peak + ' dBTP, gain ' + gain + ' dB');
  return 'volume=' + gain + 'dB,afade=t=out:st=' + (duration - 0.66) + ':d=0.66';
}

async function readCapture(mode) {
  const info = JSON.parse(await readFile('outputs/' + mode + '/record.json', 'utf8'));
  assert.equal(info.build, await buildId(), 'Re-capture after rebuilding');
  assert.equal(info.fps, 60);
  assert.equal(info.finish.d, 3360);
  return info;
}
async function encode(mode, compact) {
  const meta = await readCapture(mode);
  const folder = 'outputs/' + mode + '/';
  const sec = meta.frames / 60;
  const compactFile = mode === 'tilt' ? full : 'outputs/tour-mobile-1080p60.mp4';
  const dest = compact ? compactFile : 'outputs/' + mode + '-1080p60.mp4';
  const rendering = 'outputs/' + mode + (compact ? '-compact' : '') + '-rendering.mp4';
  // Keep the high bitrate master available outside the checked-in media set.
  const rates = compact
    ? ['-crf', '19', '-maxrate', '7460k', '-bufsize', '9M']
    : ['-crf', '16', '-maxrate', '42M', '-bufsize', '60M'];
  console.log('Encoding', meta.frames, dest);
  await ffmpeg([
    '-framerate',
    '60',
    '-i',
    folder + 'frames/%05d.jpg',
    ...format,
    '-i',
    folder + 'score.pcm',
    '-vf',
    hd,
    '-af',
    audioFilter(folder + 'score.pcm', sec),
    ...codec,
    ...rates,
    '-t',
    String(sec),
    rendering,
  ]);
  await rename(rendering, dest);
}

// An independent arrangement for the trailer. Every cut is a number of
// eighteenth-frame beats. Source frames come from the game's tour camera.
const shots = [
  ['浪从脚边涌起', 4002, 72],
  ['灼浪', 4455, 36],
  ['飞羽', 1740, 36],
  ['星门', 5240, 36],
  ['循着星光离开雪线', 404, 180],
  ['古树枝头', 704, 108],
  ['展翼离崖', 1044, 144],
  ['水雾中的桥', 1342, 90],
  ['在风眼里降落鹰背', 1677, 270],
  ['远古巨兽', 2256, 90],
  ['与虎并肩', 2452, 72],
  ['失落的邮机', 2565, 54],
  ['日落小镇', 2742, 72],
  ['与列车擦肩', 2878, 108],
  ['车顶连跳', 3504, 198],
  ['鲸跃', 4054, 144],
  ['海的尽头', 4324, 144],
  ['冲出大气层', 4835, 144],
  ['穿梭空间站', 5158, 162],
  ['抵达星盘', 5340, 108],
];
const track = 'outputs/tour/trailer.pcm';
async function trailerMusic(frameCount, cuts) {
  const { outputFiles } = await build({
    entryPoints: ['src/audio.mjs'],
    bundle: true,
    format: 'iife',
    globalName: 'Score',
    write: false,
  });
  const browser = await chromium.launch({ channel: 'chromium', headless: true });
  const file = await open(track, 'w');
  try {
    const page = await browser.newPage();
    await page.exposeFunction('appendAudio', (base64) =>
      file.writeFile(Buffer.from(base64, 'base64')),
    );
    await page.addScriptTag({ content: outputFiles[0].text });
    await page.evaluate(
      async ({ frameCount, cuts }) => {
        const ctx = new OfflineAudioContext(2, Math.ceil((frameCount * 44100) / 60), 44100);
        const music = window.Score.scoreGraph(ctx);
        const duration = frameCount / 60;
        music.travel(0, 43, 1);
        for (let j = 0; j * 0.3 < duration - 2.4; j++) {
          music.beat(j * 0.3, j, [6, 0, 1, 3, 6, 8, 8, 9][Math.floor(j / 16) % 8]);
          if (j % 4 === 3) music.cue({ type: 'star', value: 1 + (j % 8), x: (j % 8) - 4 }, j * 0.3);
        }
        cuts.forEach((frames, i) => {
          const t = frames / 60;
          if (i % 4 === 0)
            music.cue(
              { type: 'landscape', value: i === 12 ? 'rail' : i === 8 ? 'cloud' : 'snow' },
              t,
            );
          else music.cue({ type: i % 2 ? 'skim' : 'land' }, t);
        });
        music.cue({ type: 'complete' }, duration - 2.69);
        music.travel(duration - 2.9, 0, 1);
        const rendered = await ctx.startRendering(),
          a = rendered.getChannelData(0),
          b = rendered.getChannelData(1);
        for (let i = 0; i < rendered.length; i += 32768) {
          const packet = new Int16Array(Math.min(32768, rendered.length - i) * 2);
          for (let j = 0; j < packet.length / 2; j++) {
            packet[j * 2] = Math.max(-32767, Math.min(32767, a[i + j] * 32767));
            packet[j * 2 + 1] = Math.max(-32767, Math.min(32767, b[i + j] * 32767));
          }
          const data = new Uint8Array(packet.buffer);
          let chunk = '';
          for (let j = 0; j < data.length; j += 4096)
            chunk += String.fromCharCode(...data.subarray(j, j + 4096));
          await window.appendAudio(btoa(chunk));
        }
      },
      { frameCount, cuts },
    );
  } finally {
    await file.close();
    await browser.close();
  }
}

async function trailer() {
  const info = await readCapture('tour');
  const count = shots.reduce((sum, [, first, n]) => {
    assert.ok(first + n <= info.frames);
    return sum + n;
  }, 0);
  const dissolve = 30,
    title = 186,
    total = count + title - dissolve;
  const cuts = [];
  let offset = 0;
  for (const [, first, n] of shots) {
    cuts.push(offset);
    offset += n;
  }
  await trailerMusic(total, cuts);
  const filter = [
    '[0:v]crop=1696:954:48:92,' + hd + ',settb=1/60,setpts=N[run]',
    '[1:v]trim=end_frame=' + title + ',' + hd + ',settb=1/60,setpts=N[title]',
    '[run][title]xfade=transition=fade:duration=0.5:offset=' +
      (count - dissolve) / 60 +
      ',format=yuv420p[v]',
  ].join(';');
  await ffmpeg(
    [
      '-f',
      'image2pipe',
      '-framerate',
      '60',
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-loop',
      '1',
      '-framerate',
      '60',
      '-i',
      card,
      ...format,
      '-i',
      track,
      '-filter_complex',
      filter,
      '-map',
      '[v]',
      '-map',
      '2:a',
      '-af',
      audioFilter(track, total / 60),
      ...codec,
      '-crf',
      '17',
      '-maxrate',
      '14M',
      '-bufsize',
      '20M',
      '-t',
      String(total / 60),
      'outputs/promo-rendering.mp4',
    ],
    async (pipe) => {
      for (const [name, start, n] of shots) {
        console.log(name, start, n);
        for (let i = start; i < start + n; i++) {
          if (pipe.destroyed) return;
          const frame = await readFile(
            'outputs/tour/frames/' + String(i).padStart(5, '0') + '.jpg',
          );
          await new Promise((resolve, reject) =>
            pipe.write(frame, (e) => (e ? reject(e) : resolve())),
          );
        }
      }
    },
  );
  await rename('outputs/promo-rendering.mp4', promo);
  await writeFile(
    'outputs/tour/edit.json',
    JSON.stringify({ source: info.build, shots, total }, null, 2) + '\n',
  );
}
await mkdir('publishing/gameplay/videos', { recursive: true });
await mkdir('publishing/promo/videos', { recursive: true });
switch (process.argv[2]) {
  case 'tilt':
    await encode('tilt', false);
    await encode('tilt', true);
    break;
  case 'tour':
    await encode('tour', false);
    await trailer();
    break;
  case 'trailer':
    await trailer();
    break;
  case 'compact':
    await encode('tilt', true);
    break;
  case 'mobile':
    await encode('tour', true);
    break;
  default:
    throw Error('Expected tilt, tour, trailer, compact or mobile');
}
