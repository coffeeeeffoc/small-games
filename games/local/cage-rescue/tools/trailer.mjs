// Re-cut the five original real-time takes after tools/capture.mjs.
// All type, illustrations and motion graphics are promotional layers, never used in the raw replay.
import { chromium } from '@playwright/test';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../', import.meta.url));
const footage = 'outputs/footage/';
const shots = [
  ['launch', 0.3, '瞄准，破笼！', '点出角度，让弹球飞起来', 'port'],
  ['launch', 6.85, '接住每一个人', '看准落点，连续接应能展翼', 'sky'],
  ['thunder', 3.35, '雷翼突击！', '蓄满能量，一击穿笼', 'mint'],
  ['split', 2.26, '闯过三十关', '开闸、反弹、让球一分为三', 'rose'],
  ['race', 13.2, '六十秒对决', '相同航线，连救正中争高分', 'islands'],
];
const art = {};
for (const f of [
  'port.jpg',
  'sky.jpg',
  'faces.png',
  'title.png',
  'pilot.png',
  'parts.png',
  'vistas.jpg',
  'symbols.png',
  'islands.jpg',
  'fleet.png',
]) {
  art[f.split('.')[0]] =
    'data:image/' +
    (f.endsWith('jpg') ? 'jpeg' : 'png') +
    ';base64,' +
    (await readFile(new URL('../art/' + f, import.meta.url))).toString('base64');
}
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const plates = await page.evaluate(
    async ({ art, shots }) => {
      const pics = {};
      for (const [k, url] of Object.entries(art)) {
        const im = new Image();
        im.src = url;
        await im.decode();
        pics[k] = im;
      }
      const canvas = document.createElement('canvas');
      const c = canvas.getContext('2d');
      canvas.width = 1920;
      canvas.height = 1080;
      c.scale(1.5, 1.5);
      c.imageSmoothingQuality = 'high';
      c.lineJoin = 'round';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const crop = (id, src, x, y, w, h = (w * src[3]) / src[2]) =>
        c.drawImage(pics[id], ...src, x, y, w, h);
      const fill = (y, y2, ...cols) => {
        const g = c.createLinearGradient(0, y, 0, y2);
        cols.forEach((s, i) => g.addColorStop(i / (cols.length - 1), s));
        return g;
      };
      const label = (v, x, y, size, w, ink, tint, edge) => {
        c.font = '1000 ' + size + 'px "Microsoft YaHei",sans-serif';
        c.lineWidth = edge;
        c.strokeStyle = ink;
        c.strokeText(v, x, y, w);
        c.fillStyle = tint;
        c.fillText(v, x, y, w);
      };
      const plate = (x, y, w, h, r, color) => {
        c.beginPath();
        c.roundRect(x, y, w, h, r);
        c.fillStyle = color;
        c.fill();
      };
      return shots.map(([, , name, copy, bg], i) => {
        const shade = '#072f52',
          sand = '#fff7d8';
        c.save();
        const field = bg === 'mint' || bg === 'rose';
        const photo = field ? pics.vistas : pics[bg];
        const x0 = field ? (bg === 'mint' ? 2 : 445) : 0,
          sw = field ? 439 : photo.width,
          sh = field ? 880 : photo.height;
        // The panorama is a full-width crop of the route, keeping its aspect.
        const sy = (sh - (sw * 9) / 16) * [0.97, 0.95, 0.22, 0.81, 0.31][i];
        c.drawImage(photo, x0, sy, sw, (sw * 9) / 16, 0, 0, 1280, 720);
        c.fillStyle = fill(0, 720, '#04426888', '#2181a122', '#0b3c6070');
        c.fillRect(0, 0, 1280, 720);
        for (let k = 0; k < 19; k++) {
          const x = (k * 259 + 6) % 1280,
            y = (k * 137 + 57) % 700,
            r = 5 + (k % 4) * 3;
          c.beginPath();
          c.moveTo(x, y - r * 1.3);
          for (const [a, b] of [
            [r, 0],
            [0, r * 1.3],
            [-r, 0],
            [0, -r * 1.3],
          ])
            c.quadraticCurveTo(x, y, x + a, y + b);
          c.fillStyle = '#ffffe4bb';
          c.fill();
        }
        c.save();
        c.shadowColor = '#102e55ae';
        c.shadowBlur = 18;
        c.shadowOffsetY = 10;
        if (i === 0) c.drawImage(pics.pilot, -4, 273, 755, 755);
        if (i === 1) crop('faces', [633, 0, 663, 321], 18, 341, 820);
        if (i === 2) {
          crop('fleet', [5, 42, 244, 193], -25, 392, 389);
          crop('parts', [260, 318, 249, 172], 241, 302, 594);
        }
        if (i === 3) {
          crop('faces', [1, 0, 504, 322], -19, 338, 664);
          crop('parts', [47, 8, 162, 263], 566, 318, 198);
          crop('symbols', [1, 1, 146, 146], 453, 525, 209);
        }
        if (i === 4) crop('faces', [581, 327, 714, 321], -20, 344, 879);
        c.restore();
        c.save();
        c.translate(421, 173);
        c.rotate(-0.046);
        const headline = fill(-51, 65, '#fffef0', '#ffef9a', '#ffc231', '#ff9516');
        label(name, 0, 10, 101, 742, shade, '#8f410d', 26);
        label(name, 0, 0, 101, 742, '#7e380d', headline, 8);
        label(name, 0, -1, 101, 742, '#fff3bd', headline, 2);
        const width = copy.length * 33 + 111;
        plate(-width / 2, 85, width, 64, 32, shade);
        plate(-width / 2 + 3, 83, width - 6, 60, 30, fill(84, 145, sand, '#ffce65'));
        plate(-width / 2 + 8, 88, width - 16, 50, 25, '#153c55');
        label(copy, 0, 114, 32, width - 55, shade, '#fff9d6', 2);
        for (const dir of [-1, 1]) {
          c.beginPath();
          c.arc(dir * (width / 2 - 22), 113, 4, 0, Math.PI * 2);
          c.fillStyle = '#ffcb4d';
          c.fill();
        }
        c.restore();
        for (let k = 0; k < 5; k++)
          plate(345 + k * 32, 46, 26, 7, 3, k === i ? '#ffd249' : '#e1feffaf');
        c.shadowColor = '#071b3bcc';
        c.shadowBlur = 25;
        c.shadowOffsetY = 11;
        plate(866, 7, 348, 706, 19, shade);
        c.shadowColor = 'transparent';
        plate(870, 11, 340, 698, 16, fill(10, 710, sand, '#fbb354', '#fff3a3', '#ee8917'));
        plate(877, 18, 326, 684, 8, shade);
        c.restore();
        return canvas.toDataURL('image/jpeg', 0.97);
      });
    },
    { art, shots },
  );
  for (const [i, src] of plates.entries())
    await writeFile(
      cwd + footage + 'plate-' + i + '.jpg',
      Buffer.from(src.split(',')[1], 'base64'),
    );
} finally {
  await browser.close();
}
if (process.argv.includes('--plates')) process.exit(0);
await mkdir(cwd + 'publishing/promo/videos', { recursive: true });
const run = (...args) =>
  execFileSync(
    'ffmpeg',
    ['-hide_banner', '-loglevel', 'error', '-y', '-filter_complex_threads', '4', ...args],
    { cwd, stdio: 'inherit' },
  );
const h264 = [
  '-c:v',
  'libx264',
  '-threads',
  '6',
  '-crf',
  '17',
  '-preset',
  'fast',
  '-pix_fmt',
  'yuv420p',
  '-movflags',
  '+faststart',
];
const audio = ['-c:a', 'aac', '-ar', '48000', '-b:a', '160k'];
const args = [],
  filters = [];
for (const [i, [id, start]] of shots.entries()) {
  args.push(
    '-framerate',
    '30',
    '-loop',
    '1',
    '-t',
    '4.4',
    '-i',
    footage + 'plate-' + i + '.jpg',
    '-ss',
    String(start),
    '-t',
    '4.45',
    '-i',
    footage + id + '.webm',
  );
  filters.push(
    '[' +
      (i * 2 + 1) +
      ':v]fps=30,scale=468:1012:flags=lanczos,setsar=1,format=yuv420p,trim=duration=4.4,setpts=PTS-STARTPTS[play' +
      i +
      ']',
  );
  filters.push('[' + i * 2 + ':v]format=yuv420p,setsar=1[bg' + i + ']');
  filters.push(
    '[bg' +
      i +
      '][play' +
      i +
      ']overlay=1326:34:shortest=1:format=yuv420,fps=30,settb=1/30,format=yuv444p[shot' +
      i +
      ']',
  );
  filters.push(
    '[' +
      (i * 2 + 1) +
      ':a]aresample=48000,asetpts=PTS-STARTPTS,apad=whole_dur=4.4,atrim=duration=4.4,afade=in:d=0.12,afade=out:st=4.10:d=0.27,volume=0.72,adelay=' +
      4000 * i +
      ':all=1[fx' +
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
  '3.6',
  '-i',
  'publishing/promo/images/sky-1920x1080.jpg',
  '-i',
  'sounds/flight.mp3',
  '-i',
  'sounds/win.mp3',
);
filters.push('[10:v]setsar=1,format=yuv444p,settb=1/30[shot5]');
for (let i = 1; i <= 5; i++) {
  const kind = ['', 'smoothleft', 'circleopen', 'smoothup', 'smoothleft', 'fade'][i];
  filters.push(
    '[' +
      (i === 1 ? 'shot0' : 'cut' + (i - 1)) +
      '][shot' +
      i +
      ']xfade=transition=' +
      kind +
      ':duration=0.4:offset=' +
      4 * i +
      '[cut' +
      i +
      ']',
  );
}
filters.push('[cut5]format=yuv420p[out]');
filters.push('[11:a]aresample=48000,volume=0.58[score]');
filters.push('[12:a]aresample=48000,volume=0.9,adelay=20100:all=1[chord]');
filters.push(
  '[score][chord][fx0][fx1][fx2][fx3][fx4]amix=inputs=7:normalize=0,alimiter=limit=0.92,atrim=duration=23.6,afade=t=out:st=22.1:d=1.5[music]',
);
run(
  ...args,
  '-filter_complex',
  filters.join(';'),
  '-map',
  '[out]',
  '-map',
  '[music]',
  ...h264,
  ...audio,
  '-shortest',
  'publishing/promo/videos/sky-1920x1080.mp4',
);
run(
  '-i',
  footage + 'rescue.webm',
  '-map',
  '0:v:0',
  '-map',
  '0:a:0',
  '-vf',
  'fps=30,setsar=1,format=yuv420p',
  ...h264,
  ...audio,
  '-shortest',
  'publishing/gameplay/videos/sky-rescue-780x1688.mp4',
);
