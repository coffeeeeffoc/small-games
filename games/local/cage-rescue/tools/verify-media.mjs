// Run from any directory. Use --update only when publishing a new reviewed set.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { RANKED_RULE_VERSION, RUSH_VERSION } from '../src/core.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const directory = root + 'publishing/';
const sha = (data) => createHash('sha256').update(data).digest('hex');
const sourceSha256 = {};
for (const folder of ['src', 'art', 'sounds', 'native', 'tools']) {
  for (const name of (await readdir(root + folder)).sort()) {
    if (!/\.(?:jpg|png|mp3|mjs)$/.test(name)) continue;
    const file = folder + '/' + name;
    const data = await readFile(root + file);
    sourceSha256[file] = sha(
      name.endsWith('mjs') ? data.toString('utf8').replaceAll('\r\n', '\n') : data,
    );
  }
}
for (const file of [
  'index.html',
  'style.css',
  'wallet.mjs',
  '../carrom-club/src/club-wallet.mjs',
]) {
  sourceSha256[file] = sha((await readFile(root + file, 'utf8')).replaceAll('\r\n', '\n'));
}
const screens = (await readdir(directory + 'gameplay/screenshots'))
  .filter((f) => /^sky-\d\d-/.test(f))
  .sort();
assert(screens.length >= 3 && screens.length <= 10);
const files = [
  'copy/introduction.md',
  'copy/tagline.md',
  'copy/developer-note.md',
  'icon/sky-1024.png',
  'promo/images/sky-1920x1080.jpg',
  'promo/images/sky-1440x1440.jpg',
  'promo/videos/sky-1920x1080.mp4',
  ...screens.map((f) => 'gameplay/screenshots/' + f),
  'gameplay/videos/sky-rescue-780x1688.mp4',
];
const media = [];
for (const path of files) {
  const absolute = directory + path;
  let data = await readFile(absolute);
  if (path.endsWith('.md')) data = Buffer.from(data.toString('utf8').replaceAll('\r\n', '\n'));
  assert(data.byteLength > 0, path);
  const spec = { path, bytes: data.byteLength, sha256: sha(data) };
  media.push(spec);
  if (path.endsWith('.md')) continue;
  const { streams, format } = JSON.parse(
    execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-show_entries',
        'stream=codec_type,codec_name,width,height,pix_fmt,avg_frame_rate:format=duration',
        '-of',
        'json',
        absolute,
      ],
      { encoding: 'utf8' },
    ),
  );
  const video = streams.find((s) => s.codec_type === 'video');
  const { width, height, pix_fmt, codec_name } = video;
  Object.assign(spec, { width, height, codec: codec_name });
  if (path.endsWith('.mp4')) {
    const seconds = Number(format.duration),
      promo = path.startsWith('promo/');
    assert.equal(codec_name, 'h264');
    assert.equal(video.avg_frame_rate, '30/1');
    assert.equal(pix_fmt, 'yuv420p');
    assert.equal(streams.find((s) => s.codec_type === 'audio')?.codec_name, 'aac');
    assert(data.byteLength < 5e9 && seconds >= 15);
    if (promo) assert(width === 1920 && height === 1080);
    else assert(width === 780 && height === 1688 && seconds <= 1800);
    Object.assign(spec, { seconds, audio: 'aac', fps: 30 });
    execFileSync(
      'ffmpeg',
      ['-hide_banner', '-loglevel', 'error', '-xerror', '-i', absolute, '-f', 'null', '-'],
      { stdio: ['ignore', 'ignore', 'inherit'] },
    );
  } else {
    assert(data.byteLength < 4e6);
    if (path.startsWith('icon/')) {
      assert.equal(codec_name, 'png');
      assert.equal(pix_fmt, 'rgb24');
      assert.equal(width, 1024);
      assert.equal(height, 1024);
    } else {
      assert.equal(codec_name, 'mjpeg');
      if (path.startsWith('promo/'))
        assert((width === 1920 && height === 1080) || (width === 1440 && height === 1440));
      else assert(width === 780 && height === 1688);
    }
  }
  console.log(path, spec.bytes, spec.width + 'x' + spec.height, spec.seconds ?? '');
}
const manifest = {
  version: '2.0.0',
  verified: '2026-12-22 (Asia/Shanghai)',
  ruleVersion: RANKED_RULE_VERSION,
  duel: RUSH_VERSION,
  environment:
    'Windows · Chromium 140 · emulated touch 390×844 at DPR 2 · real-time Canvas + Web Audio capture',
  hashConvention: 'SHA-256 of binary bytes, LF for UTF-8 text',
  sourceSha256,
  media,
};
const out = directory + 'media-manifest.json';
if (process.argv.includes('--update'))
  await writeFile(out, JSON.stringify(manifest, null, 2) + '\n');
else assert.deepEqual(manifest, JSON.parse(await readFile(out, 'utf8')));
console.log('Reviewed', files.length, 'files including', screens.length, 'game screenshots');
