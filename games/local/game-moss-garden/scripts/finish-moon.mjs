import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const source = 'outputs/moon/footage/';
const assets = 'assets/moon/';
const cover = 'publishing/promo/images/meadow-1920x1080.jpg';
const font = resolve(process.env.MOON_FONT || 'C:/Windows/Fonts/msyhbd.ttc').replaceAll('\\', '/');
const encode = ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p'];
const sound = ['-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart'];
const ff = (...args) => {
  const out = spawnSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], {
    stdio: 'inherit',
  });
  if (out.status !== 0) throw out.error || new Error('Video export failed');
};
function duration(file) {
  const out = spawnSync(
    'ffprobe',
    [
      '-v',
      'error',
      '-select_streams',
      'a',
      '-show_entries',
      'packet=pts_time',
      '-of',
      'csv=p=0',
      file,
    ],
    { encoding: 'utf8' },
  );
  const t = Number.parseFloat(out.stdout.trim().split('\n').at(-1));
  if (!Number.isFinite(t) || t < 1) throw Error('Audio duration not available.');
  return t;
}
const movie = source + 'single-board.webm';
const length = duration(movie);
if (length < 30) throw Error('The uninterrupted run is too short');
const gameplayOnly = process.argv.includes('--gameplay-only');
for (const file of readdirSync(source))
  if (!gameplayOnly && file.endsWith('-720x1280.png'))
    copyFileSync(source + file, 'publishing/gameplay/screenshots/' + file);
ff(
  '-i',
  movie,
  '-map',
  '0:v:0',
  '-map',
  '0:a:0',
  '-vf',
  'fps=30:start_time=0,scale=iw:ih:in_range=full:out_range=tv,format=yuv420p',
  '-af',
  'aresample=async=1:first_pts=0,afade=t=in:d=0.12,afade=t=out:st=' + (length - 0.42) + ':d=0.42',
  ...encode,
  ...sound,
  '-t',
  String(length),
  'publishing/gameplay/videos/single-board-720x1280.mp4',
);
if (gameplayOnly) process.exit(0);

if (!existsSync(font)) throw Error('Set MOON_FONT to a Chinese bold font file.');
const fmt = 'format=yuv420p,setsar=1,settb=AVTB';
const still = (path) => ['-loop', '1', '-framerate', '30', '-i', path];
const boards = [
  ['teach', '先找只剩一格的草场', '放下一只兔，就能排除一片。', 0, 0, 6.6],
  ['daily', '每晚都有新谜题', '不用提示，试试刷新今天的纪录。', 1, 3, 7.2],
  ['race', '比陪练快一步', '赶在时间到之前，把小兔都送回家。', 2, 1, 8.4],
  ['challenge', '从四行小院到八行草场', '1000 道谜题，邀好友解同一盘。', 1, 4, 9.9],
];
boards.forEach(([clip, name, caption, scene, rabbit, seconds], i) => {
  const left = i % 2 === 0,
    center = left ? 853 : 427,
    x = left ? 86 : 834;
  const text = (value, y, size, color) =>
    "drawtext=fontfile='" +
    font.replace(':', '\\:') +
    "':text='" +
    value +
    "':x=" +
    center +
    '-tw/2:y=' +
    y +
    ':fontsize=' +
    size +
    ':fontcolor=' +
    color +
    ':shadowx=1:shadowy=3:shadowcolor=0x04152f';
  const filters = [
    '[0:v]' +
      (scene ? 'crop=628:1280:' + (scene === 1 ? 6 : 646) + ':0,' : '') +
      'scale=1280:-2,crop=1280:720:0:0,drawbox=c=0x071633@0.43:t=fill[bg]',
    '[1:v]fps=30:start_time=0,tpad=stop_mode=clone:stop_duration=4,scale=360:640:in_range=full:out_range=tv,pad=368:648:4:4:color=0xffd47d[screen]',
    '[2:v]scale=516:172[title]',
    '[3:v]crop=216:216:' +
      (rabbit % 3) * 216 +
      ':' +
      Math.floor(rabbit / 3) * 216 +
      ',scale=184:184[bun]',
    '[bg][screen]overlay=' + (x - 4) + ':36[composite]',
    '[composite][title]overlay=' + (center - 258) + ':57[heading]',
    '[heading][bun]overlay=' + (center - 92) + ':465[frame]',
    '[frame]' +
      text(name, 282, 49, '0xffebae') +
      ',' +
      text(caption, 374, 28, '0xfffbe8') +
      ',' +
      fmt +
      '[v]',
  ];
  ff(
    ...still(assets + (scene ? 'scenes.webp' : 'night.webp')),
    '-i',
    source + clip + '.webm',
    ...still(assets + 'title.png'),
    ...still(assets + 'rabbits.png'),
    '-filter_complex',
    filters.join(';'),
    '-map',
    '[v]',
    '-an',
    '-t',
    String(seconds),
    ...encode,
    source + clip + '-wide.mp4',
  );
});
const inputs = [
  ...still(cover),
  ...boards.flatMap(([clip]) => ['-i', source + clip + '-wide.mp4']),
  '-i',
  assets + 'meadow.mp3',
];
const filters = [
  '[0:v]scale=1280:720,' + fmt + ',split=2[key][end]',
  '[key]trim=duration=2.7,fade=t=in:d=0.32[a0]',
  '[end]trim=duration=3.4[endcard]',
];
let offset = 2.7;
for (let i = 1; i <= 5; i++) {
  if (i < 5) filters.push('[' + i + ':v]fps=30,' + fmt + '[c' + i + ']');
  offset -= 0.5;
  filters.push(
    '[a' +
      (i - 1) +
      ']' +
      (i < 5 ? '[c' + i + ']' : '[endcard]') +
      'xfade=transition=fade:duration=0.5:offset=' +
      offset.toFixed(2) +
      '[a' +
      i +
      ']',
  );
  offset += i < 5 ? boards[i - 1][5] : 3.4;
}
filters.push('[a5]fade=t=out:st=' + (offset - 0.6).toFixed(2) + ':d=0.6,format=yuv420p[v]');
filters.push('[5:a]afade=t=in:d=0.5,afade=t=out:st=' + (offset - 1).toFixed(2) + ':d=1[sound]');
ff(
  ...inputs,
  '-filter_complex',
  filters.join(';'),
  '-map',
  '[v]',
  '-map',
  '[sound]',
  '-t',
  offset.toFixed(2),
  ...encode,
  ...sound,
  'publishing/promo/videos/moon-trailer-1280x720.mp4',
);
