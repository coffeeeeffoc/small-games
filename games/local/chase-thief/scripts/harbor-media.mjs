// Build the two distinct store videos from the regular mobile Web recording.
// Capture 18 cases and the 620 m duel with tests/capture-harbor.mjs first.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const cap = 'outputs/harbor-capture/';
const art = 'assets/resources/art/';
const store = 'publishing/';
const movie = 'gameplay/videos/harbor-chase-720x1280.mp4';
const trailer = 'promo/videos/harbor-race-1280x720.mp4';
const read = (name) => readFileSync(cwd + name);
const json = (name) => JSON.parse(read(name));
const encode = (...args) =>
  execFileSync('ffmpeg', ['-nostdin', '-hide_banner', '-loglevel', 'error', '-y', ...args], {
    cwd,
    stdio: 'inherit',
    windowsHide: true,
  });
const inspect = (...args) =>
  execFileSync('ffprobe', ['-v', 'error', ...args], { cwd, encoding: 'utf8', windowsHide: true });
const track = (name) => cap + name + '.webm';
const lastFrame = (name) =>
  Number(
    inspect(
      '-select_streams',
      'v:0',
      '-show_entries',
      'packet=pts_time',
      '-of',
      'csv=p=0',
      track(name),
    )
      .trim()
      .split(/\r?\n/)
      .at(-1),
  );
const h264 = [
  '-c:v',
  'libx264',
  '-threads',
  '6',
  '-preset',
  'slow',
  '-crf',
  '24',
  '-pix_fmt',
  'yuv420p',
  '-color_range',
  'tv',
  '-c:a',
  'aac',
  '-b:a',
  '160k',
  '-movflags',
  '+faststart',
];
const rows = json(cap + 'records.json');
const game = json('dist/build-info.json');
let packageSource;
if (process.argv.includes('--production-capture')) {
  packageSource = json(cap + 'source.json');
  const dir = 'outputs/platform-packages/taptap-h5/';
  const meta = json(dir + 'build.json');
  assert.equal(meta.game, 'chase-thief');
  assert.equal(meta.buildType, 'production');
  assert.equal(meta.devMode, false);
  assert.equal(
    createHash('sha256')
      .update(read(dir + 'game.zip'))
      .digest('hex'),
    meta.sha256,
  );
  assert.equal(packageSource.zipSha256, meta.sha256);
  assert.equal(packageSource.artifactSha256, game.artifactSha256);
}
assert.equal(rows.length, 19);
assert(
  rows.every(
    (record, i) =>
      record.name === (i === 18 ? 'duo' : 'pursuit-' + (i + 1)) &&
      !record.practice &&
      record.phase === 'won',
  ),
);
const finish = lastFrame('duo');
const finalCase = 'pursuit-18';
const length = lastFrame(finalCase);
assert(length > 18 && finish > 20);
for (const dir of ['gameplay/screenshots', 'gameplay/videos', 'promo/videos'])
  mkdirSync(cwd + store + dir, { recursive: true });

function makeTrailer() {
  // One cut per full bar of the actual 144 BPM score. Center clips keep
  // the vertical HUD, wide inserts focus on the live 3D animation.
  const files = [],
    graph = [];
  function input(...args) {
    const idx = files.length;
    files.push(args);
    return idx;
  }
  function still(name, frames, filters, tag) {
    const id = input('-loop', '1', '-framerate', '30', '-i', name);
    graph.push(
      '[' +
        id +
        ':v]trim=end_frame=' +
        frames +
        ',' +
        filters +
        ',scale=iw:ih:out_range=tv,format=yuv420p,setparams=range=tv,setsar=1,setpts=PTS-STARTPTS[' +
        tag +
        ']',
    );
  }
  function clip(name, start, frames, filters, tag) {
    const id = input('-ss', String(start), '-i', track(name));
    graph.push(
      '[' +
        id +
        ':v]fps=30,trim=end_frame=' +
        frames +
        ',' +
        filters +
        ',scale=iw:ih:out_range=tv,format=yuv420p,setparams=range=tv,setsar=1,setpts=PTS-STARTPTS[' +
        tag +
        ']',
    );
  }
  const title = store + 'promo/images/harbor-wide.jpg';
  function closeup(name, at, street, tag) {
    // Keep both feet and the top of the jump in frame. Draw the side
    // artwork from the corresponding in-game street, with no stretching.
    const y = 6 + 410 * street;
    for (const [side, x] of [
      ['L', 4],
      ['R', 296],
    ])
      still(
        art + 'streets.jpg',
        100,
        'crop=192:398:' + x + ':' + y + ',scale=348:720:flags=lanczos',
        tag + side,
      );
    clip(
      name,
      at,
      100,
      'crop=720:910:0:370,scale=570:720:flags=lanczos,pad=584:720:7:0:color=0xffe88a',
      tag + 'Center',
    );
    graph.push(
      '[' + tag + 'L][' + tag + 'Center][' + tag + 'R]hstack=inputs=3:shortest=1[' + tag + ']',
    );
  }
  const portrait = 'scale=406:720:flags=lanczos';
  const sep = ',pad=420:720:7:0:color=0xffe88a';
  still(title, 50, 'scale=1280:720:flags=lanczos', 'open');
  still(art + 'harbor.jpg', 150, 'crop=400:670:0:354,scale=430:720:flags=lanczos', 'hero');
  still(art + 'harbor.jpg', 150, 'crop=400:670:428:328,scale=430:720:flags=lanczos', 'bandit');
  clip('pursuit-3', 1.2, 150, portrait + sep, 'road');
  graph.push('[hero][road][bandit]hstack=inputs=3:shortest=1[start]');
  closeup('pursuit-6', 10.92, 0, 'jump');
  clip('pursuit-5', 5.7, 150, portrait + ',pad=426:720:10:0:color=0x113170', 'a');
  clip('pursuit-12', 14.48, 150, portrait + ',pad=428:720:11:0:color=0x113170', 'b');
  clip('pursuit-9', 4.1, 150, portrait + ',pad=426:720:10:0:color=0x113170', 'c');
  graph.push('[a][b][c]hstack=inputs=3:shortest=1[triple]');
  still(art + 'panels.jpg', 50, 'crop=464:262:488:349,scale=1280:720:flags=lanczos', 'duel');
  closeup('duo', 2.16, 1, 'race');
  still(art + 'panels.jpg', 150, 'crop=186:312:484:324,scale=430:720:flags=lanczos', 'blue');
  still(art + 'panels.jpg', 150, 'crop=186:312:770:324,scale=430:720:flags=lanczos', 'red');
  clip('duo', finish - 5.38, 150, portrait + sep, 'last');
  graph.push('[blue][last][red]hstack=inputs=3:shortest=1[gate]');
  still(title, 50, 'scale=1280:720:flags=lanczos', 'end');
  graph.push(
    '[open][start][jump][triple][duel][race][gate][end]concat=n=8:v=1:a=0,fps=30,format=yuv420p[out]',
  );
  const song = input('-i', art + 'pursuit.mp3');
  graph.push('[' + song + ':a]volume=0.49[song]');
  const fx = [
    ['slide', 3040],
    ['coin', 4167],
    ['jump', 5950],
    ['jump', 8667],
    ['dash', 10000],
    ['coin', 11667],
    ['coin', 12084],
    ['chime', 12500],
    ['turn', 15000],
    ['dash', 16667],
    ['charge', 20000],
    ['win', 23500],
  ];
  for (const [i, [name, when]] of fx.entries()) {
    const sound = input('-i', art + name + '.wav');
    graph.push('[' + sound + ':a]volume=0.29,adelay=' + when + ':all=1[fx' + i + ']');
  }
  graph.push(
    '[song]' +
      fx.map((_, i) => '[fx' + i + ']').join('') +
      'amix=inputs=' +
      (fx.length + 1) +
      ':normalize=0:duration=first,alimiter=limit=0.94:level=false,afade=t=out:st=26:d=0.64[mix]',
  );
  encode(
    ...files.flat(),
    '-filter_complex_threads',
    '4',
    '-filter_complex',
    graph.join(';'),
    '-map',
    '[out]',
    '-map',
    '[mix]',
    ...h264,
    store + trailer,
  );
}
if (!process.argv.includes('--stills')) {
  encode('-i', track(finalCase), '-vf', 'fps=30,format=yuv420p', ...h264, store + movie);
  makeTrailer();
}

const captures = [
  ['overpass', 'pursuit-6', 13.58],
  ['slide', 'pursuit-3', 2.9],
  ['duel', 'duo', 2.56],
  ['fork', 'pursuit-12', 16.69],
  ['pursuit', finalCase, length - 2.44],
  ['finish', 'duo', finish - 2.94],
  ['recapture', finalCase, length - 0.54],
  ['lighthouse', 'pursuit-1', 0.56],
  ['map', 'map.jpg', null],
];
const screenshots = captures.map(([slug, name, at], index) => {
  const filename = 'gameplay/screenshots/harbor-0' + (index + 1) + '-' + slug + '.jpg';
  if (at === null) copyFileSync(cwd + cap + name, cwd + store + filename);
  else
    encode('-ss', String(at), '-i', track(name), '-frames:v', '1', '-q:v', '2', store + filename);
  return filename;
});
const files = [
  'copy/tagline.md',
  'copy/introduction.md',
  'copy/developer-note.md',
  'icon/harbor.png',
  'promo/images/harbor-wide.jpg',
  'promo/images/harbor-square.jpg',
  ...screenshots,
  movie,
  trailer,
];
const manifest = {
  verified: new Date().toISOString().slice(0, 10),
  version: json('package.json').version,
  artifactSha256: game.artifactSha256,
  capture: {
    browser: 'Chromium',
    device: '360 x 640 CSS, DPR 2, simulated touch, dev=0',
    packageSource,
    cases: rows,
    frames: captures,
  },
  files: files.map((path) => {
    const record = {
      path,
      bytes: statSync(cwd + store + path).size,
      sha256: createHash('sha256')
        .update(read(store + path))
        .digest('hex'),
    };
    if (path.endsWith('.md')) return record;
    const { streams, format } = JSON.parse(
      inspect('-show_streams', '-show_format', '-of', 'json', store + path),
    );
    const video = streams.find((s) => s.codec_type === 'video');
    const { width, height, codec_name: codec, pix_fmt: formatName } = video;
    if (path.endsWith('.mp4')) {
      assert.equal(codec, 'h264');
      assert.equal(formatName, 'yuv420p');
      assert.equal(streams.find((s) => s.codec_type === 'audio')?.codec_name, 'aac');
      assert.equal(video.avg_frame_rate, '30/1');
      assert.equal(width, path === movie ? 720 : 1280);
      assert.equal(height, path === movie ? 1280 : 720);
      assert(Number(format.duration) >= 15 && Number(format.duration) < 120);
      if (path === trailer) assert(Math.abs(Number(format.duration) - 80 / 3) < 0.16);
      encode('-xerror', '-i', store + path, '-map', '0', '-f', 'null', '-');
      return {
        ...record,
        width,
        height,
        codec,
        formatName,
        audio: 'aac',
        seconds: Number(format.duration),
        fps: 30,
      };
    }
    assert(record.bytes < 4 * 1024 * 1024);
    if (screenshots.includes(path)) assert(width === 720 && height === 1280);
    else if (path.includes('wide')) assert(width === 1920 && height === 1080);
    else if (path.includes('square')) assert(width === 1440 && height === 1440);
    else assert(width === 1024 && height === 1024);
    return { ...record, width, height, codec, formatName };
  }),
};
writeFileSync(cwd + store + 'media-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
console.log('Publishing files', manifest.files.length, manifest.files.slice(-2));
