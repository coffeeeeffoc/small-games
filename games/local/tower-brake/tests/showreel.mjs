// Run after tests/media.mjs. Footage is the Creator game, rendered with touch input.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { FRIENDS } from '../assets/scripts/Companions.ts';

const frame = 25,
  W = 1280,
  H = 720;
const dir = 'reports/reel';
await mkdir(dir, { recursive: true });
await mkdir('publishing/promo/videos', { recursive: true });
const font = (process.env.DREAM_PROMO_FONT || 'C:/Windows/Fonts/msyhbd.ttc')
  .replaceAll('\\', '/')
  .replace(':', '\\:');
const poster = 'publishing/promo/images/dream-wide.jpg';
const file = (id) => 'reports/dream-' + id + '.mp4';
const timeline = async (id) =>
  JSON.parse(await readFile(file(id).replace('.mp4', '.json'), 'utf8'));
const win = await timeline('win'),
  comfort = await timeline('comfort');
const run = (args) =>
  execFileSync(
    'ffmpeg',
    ['-y', '-hide_banner', '-loglevel', 'error', '-filter_complex_threads', '4', ...args],
    { stdio: 'inherit', windowsHide: true },
  );
const cards = [],
  cues = [];
const transition = 6;
function cue(at, id, gain = 0.42) {
  cues.push({ at, id, gain });
}
function text(words, x, y, size, extra = '', fill = 'fff6de') {
  return (
    "drawtext=fontfile='" +
    font +
    "':text='" +
    words +
    "':fontcolor=0x" +
    fill +
    ':fontsize=' +
    size +
    ':borderw=' +
    Math.ceil(size * 0.065) +
    ':bordercolor=0x522653:shadowx=0:shadowy=5:shadowcolor=0x36164e@0.56:x=' +
    x +
    '-tw/2:y=' +
    y +
    extra
  );
}
// Soft corners are only applied to video windows. The captured game is never stretched.
function windowFx(width, targetHeight, r = 24) {
  const q = 'hypot(max(abs(X-W/2)-(W/2-' + r + '),0),max(abs(Y-H/2)-(H/2-' + r + '),0))';
  return (
    'scale=' +
    width +
    ':' +
    targetHeight +
    ":flags=lanczos,format=gbrap,geq=r=r(X\\,Y):g=g(X\\,Y):b=b(X\\,Y):a='255*clip(" +
    r +
    '-' +
    q +
    "+0.5,0,1)',format=rgba"
  );
}
function card(id, count, light, make) {
  const at = cards.length ? cards.at(-1).at + cards.at(-1).count - transition : 0;
  const inputs = [],
    pipes = [];
  let n = 0,
    last = 0;
  const add = (name, still = false) => {
    if (still) inputs.push('-loop', '1', '-framerate', '25');
    inputs.push('-threads', '2', '-i', name);
    return n++;
  };
  const sky = add('assets/resources/title.jpg', true);
  pipes.push(
    '[' +
      sky +
      ':v]scale=1280:-2,crop=1280:720:0:(ih-oh)*' +
      light +
      ',setsar=1,eq=brightness=-0.075:saturation=0.92[v0]',
  );
  const coat = (filter) => pipes.push('[v' + last + ']' + filter + '[v' + ++last + ']');
  const vid = (name, fx, x, y, first = 0, from = 0, still = false) => {
    const i = add(name, still);
    pipes.push(
      '[' +
        i +
        ':v]trim=start_frame=' +
        first +
        ',setpts=PTS-STARTPTS+' +
        from +
        '/' +
        frame +
        '/TB,' +
        fx +
        ',setsar=1[s' +
        i +
        ']',
    );
    pipes.push(
      '[v' +
        last +
        '][s' +
        i +
        ']overlay=' +
        x +
        ':' +
        y +
        ":enable='gte(n," +
        from +
        ")'[v" +
        ++last +
        ']',
    );
  };
  const tall = (id, x, start = 0) => vid(file(id), windowFx(316, 684, 28), x, 18, start);
  const logo = (x, y, w) =>
    vid(
      'assets/resources/kit.png',
      'format=rgba,crop=629:411:21:3,scale=' + w + ':-2:flags=lanczos',
      x,
      y,
      0,
      0,
      true,
    );
  make({ vid, coat, tall, logo, at });
  const dest = dir + '/' + id + '.mp4';
  console.log('Render', id, count, 'frames');
  run([
    ...inputs,
    '-filter_complex',
    pipes.join(';'),
    '-map',
    '[v' + last + ']',
    '-frames:v',
    String(count),
    '-an',
    '-c:v',
    'libx264',
    '-crf',
    '16',
    '-preset',
    'fast',
    '-pix_fmt',
    'yuv420p',
    dest,
  ]);
  cards.push({ id, at, count, dest });
}
card('hello', 130, 0.115, ({ vid, logo, coat }) => {
  logo(47, 105, 562);
  coat(text('栗栗，准备好了吗？', 330, 493, 48));
  vid(file('home'), 'crop=780:700:0:422,' + windowFx(584, 524, 65), 646, 98);
  cue(6, 'greet-0');
  cue(49, 'laugh-0');
  cue(94, 'bounce', 0.31);
});
card('companions', 70, 0.13, ({ vid, coat, at }) => {
  coat(text('今天想和谁一起跳？', 640, 72, 56));
  FRIENDS.forEach((friend, i) => {
    const x = 34 + 306 * i;
    vid(file(friend.id), 'crop=780:832:0:120,' + windowFx(294, 314, 45), x, 198);
    coat(text(friend.name, x + 147, 551, 40, '', 'ffe9a1'));
  });
  cue(at + 6, 'gift', 0.32);
  cue(at + 24, 'greet-1', 0.37);
  cue(at + 47, 'laugh-3', 0.24);
});
card('first-steps', 72, 0.2, ({ vid, tall, coat, at }) => {
  vid(file('walk'), 'crop=780:700:0:422,' + windowFx(502, 450, 55), 46, 74);
  coat(text('一步，两步，跳！', 297, 562, 46));
  tall('bunny', 588);
  tall('fox', 930);
  cue(at + 10, 'bounce', 0.24);
  cue(at + 21, 'bounce', 0.31);
  cue(at + 37, 'perfect', 0.28);
  cue(at + 55, 'pass', 0.22);
});
card('clouds', 110, 0.3, ({ tall, at }) => {
  tall('snow', 94);
  tall('race', 482);
  tall('rain', 870);
  cue(at + 10, 'bounce');
  cue(at + 21, 'bounce', 0.3);
  for (const n of [40, 50, 64, 76, 90, 101]) cue(at + n, n === 64 ? 'perfect' : 'pass', 0.22);
});
card('comfort', comfort.total, 0.18, ({ tall, coat, at, vid }) => {
  tall('comfort', 110);
  const lost = comfort.finished;
  const touched = comfort.poses.find(([, id]) => id === 'comfort')[0];
  const atTouch = touched / frame;
  const line = (words, condition) => coat(text(words, 855, 555, 48, ":enable='" + condition + "'"));
  vid(file('comfort'), 'crop=780:650:0:178,' + windowFx(520, 434, 56), 595, 78);
  line('小心红刺！', 'lt(t,' + lost / frame + ')');
  line('哎呀，碰疼了…', 'between(t,' + lost / frame + ',' + (atTouch - 0.01) + ')');
  line('摸摸头，再试一次。', 'gte(t,' + atTouch + ')');
  cue(at + lost, 'lost', 0.34);
  cue(at + lost + 5, 'whimper-0');
  cue(at + touched, 'greet-0', 0.37);
});
card('success', 144, 0.33, ({ tall, coat, at, logo }) => {
  tall('win', 805, win.total - 144);
  logo(76, 97, 590);
  const result = 144 - (win.total - win.finished);
  coat(text('对准缺口，穿过云海', 365, 505, 49, ":enable='lt(n," + result + ")'"));
  coat(text('把星星抱回家！', 365, 505, 52, ":enable='gte(n," + result + ")'", 'ffeb91'));
  for (const n of [11, 28, 50, 67]) cue(at + n, 'pass', 0.2);
  cue(at + result, 'won');
  cue(at + result + 15, 'laugh-0');
});
card('end', 54, 0.4, ({ vid, at }) => {
  vid(poster, 'scale=1280:720:flags=lanczos', 0, 0, 0, 0, true);
  cue(at + 4, 'gift', 0.35);
});
const count = cards.at(-1).at + cards.at(-1).count;
const duration = count / frame;
const inputs = cards.flatMap((c) => ['-i', c.dest]);
const filters = cards.map(
  (c, i) => '[' + i + ':v]fps=25,format=yuv444p,settb=1/25,setpts=N[q' + i + ']',
);
let last = 'q0';
for (const [i, c] of cards.entries()) {
  if (!i) continue;
  const id = 'v' + i;
  filters.push(
    '[' +
      last +
      '][q' +
      i +
      ']xfade=transition=fade:duration=' +
      transition / frame +
      ':offset=' +
      c.at / frame +
      '[' +
      id +
      ']',
  );
  last = id;
}
inputs.push('-stream_loop', '-1', '-i', 'assets/resources/music.wav');
filters.push(
  '[' + cards.length + ':a]aresample=48000,volume=0.46,atrim=duration=' + duration + '[music]',
);
const sources = ['[music]'];
for (const [i, q] of cues.entries()) {
  inputs.push('-i', 'assets/resources/' + q.id + '.wav');
  const label = '[a' + i + ']';
  filters.push(
    '[' +
      (cards.length + i + 1) +
      ':a]aresample=48000,volume=' +
      q.gain +
      ',adelay=' +
      q.at * 40 +
      ':all=1' +
      label,
  );
  sources.push(label);
}
filters.push(
  sources.join('') +
    'amix=inputs=' +
    sources.length +
    ':duration=first:normalize=0,alimiter=limit=.91:latency=1,afade=t=out:st=' +
    (duration - 1.1) +
    ':d=1.1[a]',
);
const output = 'publishing/promo/videos/dream.mp4';
run([
  ...inputs,
  '-filter_complex',
  filters.join(';'),
  '-map',
  '[' + last + ']',
  '-map',
  '[a]',
  '-c:v',
  'libx264',
  '-crf',
  '19',
  '-pix_fmt',
  'yuv420p',
  '-c:a',
  'aac',
  '-b:a',
  '144k',
  '-movflags',
  '+faststart',
  output,
]);
const created = JSON.parse(
  execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', output], {
    encoding: 'utf8',
  }),
);
const track = created.streams.find((t) => t.codec_type === 'video');
assert.equal(track.width, W);
assert.equal(track.height, H);
assert.ok(Math.abs(Number(track.nb_frames) - count) < 2);
await writeFile(
  'publishing/promo/videos/dream-edit.json',
  JSON.stringify(
    {
      frame,
      width: W,
      height: H,
      count,
      duration,
      cards: cards.map(({ id, at, count }) => ({ id, at, count })),
      cues,
    },
    null,
    2,
  ) + '\n',
);
console.log('PASS', output, track.nb_frames, 'frames', duration, 'seconds');
