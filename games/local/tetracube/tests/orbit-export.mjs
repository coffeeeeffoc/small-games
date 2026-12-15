// Run orbit-media.mjs with posters first. Writes only the Orbit release files.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, copyFile, writeFile, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';
import { sourceHash } from '../scripts/artifact.mjs';
import { root, out } from './orbit-browser-kit.mjs';

const src = out + 'capture/';
const dest = root + 'publishing/';
const png = 'gameplay/screenshots/taptap/';
const shots = [
  ['space-14-start', '01-fold'],
  ['race-hello', '02-wave'],
  ['pair-gold-1', '03-together'],
  ['relay-waiting', '04-pass'],
  ['race-gold-2', '05-race'],
  ['layered', '06-orbit'],
];
const poster = 'promo/images/taptap/orbit-landscape-1920x1080.jpg';
const full = 'gameplay/videos/taptap/orbit-gameplay-720x1280.mp4';
const trailer = 'promo/videos/taptap/orbit-trailer-1280x720.mp4';
const options = { windowsHide: true, encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] };
const render = (...args) =>
  execFileSync('ffmpeg', ['-hide_banner', '-y', '-loglevel', 'error', '-xerror', ...args], options);
const probe = (file) =>
  JSON.parse(
    execFileSync(
      'ffprobe',
      ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file],
      options,
    ),
  );
const hash = await sourceHash();
const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date());
const meta = JSON.parse(await readFile(src + 'challenge.json', 'utf8'));
const fmt = [
  '-c:v',
  'libx264',
  '-preset',
  'fast',
  '-crf',
  '18',
  '-pix_fmt',
  'yuv420p',
  '-c:a',
  'aac',
  '-ar',
  '48000',
  '-b:a',
  '128k',
  '-movflags',
  '+faststart',
];
const stills = shots.map(([, label]) => png + 'orbit-' + label + '-720x1280.png');
const files = [
  'icon/taptap/orbit-1024.png',
  poster,
  'promo/images/taptap/orbit-square-1440x1440.jpg',
  ...stills,
  full,
  trailer,
];
async function exportMedia() {
  // Trim and dissolve the separately recorded landscape footage on the 24s loop.
  const cuts = [
    ['menu', 0, 4.7],
    ['race', 0, 7.2],
    ['pair', 0.9, 6.2],
    ['relay', 0.9, 5.9],
  ];
  assert.equal(meta.sourceHash, hash);
  assert.equal(meta.audio, 1);
  assert.deepEqual(meta.size, [720, 1280]);
  const args = [];
  const filters = [];
  for (const [i, [id, start, duration]] of cuts.entries()) {
    const t = JSON.parse(await readFile(src + id + '.json', 'utf8'));
    assert.equal(t.sourceHash, hash);
    assert.deepEqual(t.size, [1280, 720]);
    assert.ok(t.duration >= start + duration, id + ' clip is too short');
    args.push('-i', src + id + '.webm');
    filters.push(
      '[' +
        i +
        ':v]trim=start=' +
        start +
        ':duration=' +
        duration +
        ',setpts=PTS-STARTPTS,fps=30,setsar=1,format=yuv420p,settb=AVTB[v' +
        i +
        ']',
    );
  }
  args.push(
    '-loop',
    '1',
    '-framerate',
    '30',
    '-t',
    '2.2',
    '-i',
    dest + poster,
    '-i',
    root + 'assets/resources/audio/orbit.mp3',
  );
  filters.push('[4:v]scale=1280:720:flags=lanczos,setsar=1,format=yuv420p,settb=AVTB[v4]');
  let length = 0,
    prev = 'v0';
  for (const [i, [, , duration]] of cuts.entries()) {
    length += duration - 0.5;
    const label = 'x' + i;
    filters.push(
      '[' +
        prev +
        '][v' +
        (i + 1) +
        ']xfade=transition=fade:duration=0.5:offset=' +
        length.toFixed(2) +
        '[' +
        label +
        ']',
    );
    prev = label;
  }
  assert.ok(Math.abs(length - 22) < 0.01);
  filters.push('[5:a]afade=t=in:d=0.2,afade=t=out:st=22.65:d=1.3[a]');
  for (const file of [png, 'gameplay/videos/taptap/', 'promo/videos/taptap/'])
    await mkdir(dest + file, { recursive: true });
  for (const [i, [id]] of shots.entries()) await copyFile(src + id + '.png', dest + stills[i]);
  render(
    '-i',
    src + 'challenge.webm',
    '-map',
    '0:v:0',
    '-map',
    '0:a:0',
    '-vf',
    'fps=30,setsar=1',
    ...fmt,
    dest + full,
  );
  render(
    ...args,
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[' + prev + ']',
    '-map',
    '[a]',
    '-t',
    '24',
    ...fmt,
    dest + trailer,
  );
}
async function verify(file) {
  const location = dest + file;
  const bytes = await readFile(location);
  const { streams, format } = probe(location);
  const {
    width,
    height,
    codec_name: codec,
    pix_fmt: pixelFormat,
  } = streams.find((t) => t.codec_type === 'video');
  const record = {
    file,
    bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    width,
    height,
    codec,
    pixelFormat,
  };
  const dimensions =
    file === trailer
      ? [1280, 720]
      : file === poster
        ? [1920, 1080]
        : file.includes('square')
          ? [1440, 1440]
          : file.includes('icon/')
            ? [1024, 1024]
            : [720, 1280];
  assert.deepEqual([width, height], dimensions, file);
  if (file.endsWith('.mp4')) {
    assert.ok(format.format_name.split(',').includes('mp4'));
    assert.equal(codec, 'h264');
    assert.equal(pixelFormat, 'yuv420p');
    assert.ok(bytes.length < 5000000000);
    record.durationSeconds = Number(format.duration);
    assert.ok(record.durationSeconds >= 15 && record.durationSeconds <= 120);
    const target = file === full ? meta.duration : 24;
    assert.ok(Math.abs(record.durationSeconds - target) < 0.3, 'Duration mismatch ' + file);
    record.audio = streams.find((t) => t.codec_type === 'audio')?.codec_name;
    assert.equal(record.audio, 'aac');
  } else {
    assert.equal(codec, file.endsWith('.png') ? 'png' : 'mjpeg');
    assert.ok(bytes.length < 4000000);
    if (file.includes('icon/')) assert.equal(pixelFormat, 'rgb24');
  }
  render('-i', location, '-f', 'null', '-');
  record.decoded = true;
  console.log('Decoded', file, width, height, record.durationSeconds || '', record.bytes);
  return record;
}
async function playback(records) {
  // Verify end-to-end playback independently of the FFmpeg decode.
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
      ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
      : { channel: 'chrome' }),
  });
  try {
    const page = await browser.newPage();
    for (const record of records.filter((r) => r.durationSeconds)) {
      await page.goto(pathToFileURL(dest + record.file).href);
      await page.waitForSelector('video');
      const result = await page.locator('video').evaluate(async (video) => {
        video.muted = true;
        video.currentTime = 0;
        await Promise.race([
          new Promise((resolve, reject) => {
            video.onended = resolve;
            video.onerror = () => reject(Error('Playback error ' + video.error?.code));
            video.play().catch(reject);
          }),
          new Promise((_, reject) => setTimeout(() => reject(Error('Playback timeout')), 50000)),
        ]);
        return {
          ended: video.ended,
          time: video.currentTime,
          frames: video.getVideoPlaybackQuality().totalVideoFrames,
        };
      });
      assert.ok(
        result.ended && result.frames > 350 && Math.abs(record.durationSeconds - result.time) < 0.1,
      );
      record.playback = { browser: 'Chrome ' + browser.version(), ...result };
      console.log('Played', record.file, result);
    }
  } finally {
    await browser.close();
  }
}
if (!process.argv.includes('--verify')) await exportMedia();
assert.equal(meta.sourceHash, hash);
const records = [];
for (const file of files) records.push(await verify(file));
await playback(records);
const manifest = {
  gameId: 'tetracube',
  name: '空间俄罗斯方块',
  version: JSON.parse(await readFile(root + 'package.json', 'utf8')).version,
  date,
  creator: '3.8.8',
  sourceHash: hash,
  environment:
    meta.engine +
    ' · Windows · Cocos WebGL · 2× Chromium touch emulation, real time. Browser capture, no physical device.',
  specification: 'docs/game-publishing.md · 2026-10-26/27 TapTap upload UI supplied by user',
  imageProcessing:
    'Built-in imagegen. Lanczos export of 1672×941 landscape, 1254×1254 square and icon. Gameplay PNGs are unmodified captures.',
  videos:
    'Continuous level 18 gameplay and original audio. Separate trailer from landscape home, three bot modes, poster and original music.',
  files: records,
};
await writeFile(dest + 'media-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
