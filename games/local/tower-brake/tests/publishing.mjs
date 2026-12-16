// Verify the actual exported files before refreshing the eight-category publishing inventory.
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { sourceHash } from '../scripts/artifact.mjs';
const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const { version } = await json('package.json');
const hash = await sourceHash();
const inputs = [
  'dist/build-info.json',
  'build/wechatgame/wechat-manifest.json',
  'build/bilibili/bilibili-manifest.json',
  'docs/design/dream/screens/checks.json',
];
for (const name of inputs) assert.equal((await json(name)).sourceHash, hash, name);
for (const mode of [
  'endless',
  'race',
  'rain',
  'snow',
  'bunny',
  'fox',
  'home',
  'walk',
  'lili',
  'nuonuo',
  'tuantuan',
  'youyou',
  'comfort',
  'win',
]) {
  assert.equal((await json('reports/dream-' + mode + '.json')).fingerprint, hash, mode);
}
const files = [];
const add = async (category, path, extra = {}) => {
  const data = await readFile('publishing/' + path);
  const bytes = path.endsWith('.md') ? Buffer.from(data.toString().replaceAll('\r\n', '\n')) : data;
  files.push({
    category,
    path,
    bytes: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    ...extra,
  });
};
for (const [category, name] of [
  ['游戏简介', 'introduction'],
  ['一句话推荐', 'tagline'],
  ['开发者的话', 'developer-note'],
]) {
  const path = 'copy/' + name + '.md';
  assert.ok((await readFile('publishing/' + path, 'utf8')).trim().length > 10);
  await add(category, path);
}
const scan = (path) => {
  const abs = 'publishing/' + path;
  const tracks = JSON.parse(
    execFileSync(
      'ffprobe',
      ['-loglevel', 'error', '-count_frames', '-show_streams', '-of', 'json', abs],
      { windowsHide: true, encoding: 'utf8' },
    ),
  ).streams;
  const video = tracks.find((t) => t.codec_type === 'video'),
    audio = tracks.find((t) => t.codec_type === 'audio');
  execFileSync(
    'ffmpeg',
    ['-hide_banner', '-y', '-xerror', '-loglevel', 'error', '-i', abs, '-f', 'null', '-'],
    { windowsHide: true },
  );
  assert.ok(video);
  return {
    width: video.width,
    height: video.height,
    codec: video.codec_name,
    ...(path.endsWith('.mp4')
      ? {
          frames: +video.nb_read_frames,
          seconds: +video.duration,
          fps: video.avg_frame_rate,
          audio: audio?.codec_name || null,
        }
      : {}),
  };
};
for (const [category, path] of [
  ['图标', 'icon/dream.png'],
  ['宣传图', 'promo/images/dream-wide.jpg'],
  ['宣传图', 'promo/images/dream-square.jpg'],
  ...['endless', 'race', 'bunny', 'snow', 'fox', 'rain', 'comfort', 'win'].map((id) => [
    '游戏截图',
    'gameplay/screenshots/dream-' + id + '.jpg',
  ]),
  ['游戏实录', 'gameplay/videos/dream.mp4'],
  ['宣传视频', 'promo/videos/dream.mp4'],
]) {
  const meta = scan(path),
    { width: w, height: h } = meta;
  if (category === '图标') assert.ok(w === h && w >= 512 && meta.codec === 'png');
  else if (category === '宣传图')
    assert.ok(path.includes('square') ? w === h && w >= 1440 : w * 9 === h * 16 && w >= 1920);
  else if (category === '游戏截图')
    assert.ok(w === 780 && h === 1688 && w / h >= 3 / 8 && w / h <= 5 / 8);
  else {
    assert.ok(meta.codec === 'h264' && meta.seconds >= 15 && meta.fps === '25/1');
    if (category === '游戏实录')
      assert.ok(w === 780 && h === 1688 && meta.frames === 465 && !meta.audio);
    else {
      const edits = await json('publishing/promo/videos/dream-edit.json');
      assert.ok(
        w * 9 === h * 16 && w >= 1280 && meta.audio === 'aac' && meta.frames === edits.count,
      );
    }
  }
  await add(category, path, meta);
  if (path.endsWith('.jpg')) assert.ok(files.at(-1).bytes < 4e6);
  console.log('Checked', path, w, h, meta.frames || '');
}
assert.equal(new Set(files.map((f) => f.category)).size, 8);
const metadata = {
  game: 'tower-brake',
  name: '穿云落星',
  version,
  creator: '3.8.8',
  sourceHash: hash,
  checked: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10),
  capture:
    'Creator web-mobile / Chromium 390x844 touch simulation at DPR 2, controlled clock. Local input only. Text digests use LF.',
  files,
};
await writeFile('publishing/manifest-v4.json', JSON.stringify(metadata, null, 2) + '\n');
console.log('PASS publishing', files.length, 'files', hash);
