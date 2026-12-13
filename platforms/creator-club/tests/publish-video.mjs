// Render the separate 16:9 trailer from record.browser.mjs --trailer.
// The original PCM arrangement is synthesized locally, with no external samples.
// Requires ffmpeg/ffprobe and a CJK font (override with CLUB_VIDEO_FONT).
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { clubGames, gameRoot, repo, json } from '../stage.mjs';

const sampleRate = 48000;
function score(length, i) {
  const beat = 60 / [124, 142, 94][i];
  const audio = new Float32Array(Math.ceil(length * sampleRate));
  const melodies = [
    [
      0, 4, 7, 9, 7, 4, 2, -1, 0, 2, 4, 7, 9, 7, 12, -1, 12, 11, 9, 7, 4, 7, 2, 4, 0, 2, 4, 9, 7,
      -1, 4, -1,
    ],
    [
      0, 7, -1, 10, 12, 7, 3, 5, 0, 7, 10, 12, -1, 15, 14, 12, 5, 8, 10, 12, 10, 7, 3, 5, 7, 10, -1,
      5, 7, 3, 2, -1,
    ],
    [
      12, -1, 9, 7, 4, -1, 7, 9, 2, -1, 4, 7, 9, -1, -1, -1, 9, 7, 4, 2, 0, -1, 2, 4, 7, -1, 9, 12,
      14, 9, 7, -1,
    ],
  ];
  const roots = [
    [0, -3, 5, 7],
    [0, -4, 3, -2],
    [0, -5, -3, -5],
  ][i];
  const root = [60, 57, 62][i],
    melody = melodies[i];
  function note(at, midi, span, gain, voice) {
    const hz = 440 * Math.pow(2, (midi - 69) / 12),
      samples = span * sampleRate;
    const from = Math.floor(at * sampleRate);
    for (let n = 0; n < samples && from + n < audio.length; n++) {
      const t = n / sampleRate,
        w = 2 * Math.PI * hz * t;
      const envelope =
        Math.min(1, t * 190) *
        Math.min(1, (span - t) * 55) *
        Math.exp(-t * (voice === 'pad' ? 1.6 : voice === 'bass' ? 3.8 : 5.1));
      const harmonic =
        voice === 'bass'
          ? Math.sin(w) + 0.12 * Math.sin(2 * w)
          : voice === 'pad'
            ? Math.sin(w) * 0.78 + 0.4 * Math.sin(1.003 * w)
            : Math.sin(w) +
              0.23 * Math.sin(w * 2.006) +
              0.17 * Math.sin(3.007 * w) * Math.exp(-t * 12);
      audio[from + n] += gain * harmonic * envelope;
    }
  }
  function beatSound(at, kick) {
    const from = Math.floor(at * sampleRate);
    for (let n = 0; n < 11520 && n + from < audio.length; n++) {
      const t = n / sampleRate;
      const x = kick
        ? Math.sin(2 * Math.PI * (54 * t - 2.8 * Math.exp(-t * 48))) * Math.exp(-t * 19) * 0.2
        : (Math.sin(t * 34860) * Math.sin(t * 22400) + Math.sin(t * 47898) * 0.6) *
          Math.exp(-t * 66) *
          0.057;
      audio[n + from] += x * Math.min(t * 900, 1);
    }
  }
  for (let s = 0; (s * beat) / 2 < length - 1.5; s++) {
    const t = (s * beat) / 2,
      step = melody[s % 32],
      base = root + roots[Math.floor(s / 8) % 4];
    if (!(s % 8)) {
      for (const n of [0, 7, 14]) note(t, base + n - 12, beat * 4, 0.075, 'pad');
    }
    if (!(s % 4)) note(t, base - 12, beat * 1.8, 0.18, 'bass');
    if (i !== 2) beatSound(t, s % 4 === 0 || (i === 1 && s % 8 === 6));
    if (step >= 0) {
      note(t, root + step, beat * 2, 0.16, 'bell');
      note(t + beat * 0.75, root + step, beat * 1.4, 0.039, 'bell');
    }
  }
  for (const [j, n] of [0, 7, 12, 16, 19].entries())
    note(length - 1.49 + j * 0.095, root + n, 1.1, 0.14, 'bell');
  const file = Buffer.alloc(2 * audio.length);
  for (let k = 0; k < audio.length; k++)
    file.writeInt16LE(Math.round(31744 * Math.tanh(audio[k])), 2 * k);
  return file;
}
const probe = (source) =>
  JSON.parse(
    execFileSync(
      'ffprobe',
      [
        '-v',
        'error',
        '-of',
        'json',
        '-show_entries',
        'format=duration,size:stream=codec_name,width,height,nb_frames',
        source,
      ],
      { encoding: 'utf8' },
    ),
  );
function ffmpeg(dir, args) {
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...args], {
    cwd: dir,
    stdio: 'inherit',
  });
}
async function render(id) {
  const i = clubGames.indexOf(id),
    base = gameRoot(id);
  const dir = path.join(repo, 'outputs/creator-club', id, 'footage');
  const art = path.join(base, 'creator/art'),
    dest = path.join(base, 'publishing');
  const { title } = await json(path.join(base, 'creator/project.json'));
  const source = path.join(dir, 'trailer.mp4');
  const seconds = Number(probe(source).streams[0].nb_frames) / 30;
  const outro = seconds + 1.5,
    length = outro + 3;
  const copy = ['卡住出口，轮流包抄', '分头追赶，路口合围', '棋走象棋步，同色连成五'][i];
  const ink = ['0x0a314a', '0x062441', '0x073c33'][i];
  const gold = ['0xffda51', '0xff8845', '0xffcf85'][i];
  const animation = ['circleopen', 'smoothleft', 'fade'][i];
  const promoDir = path.join(dest, 'promo/videos'),
    playDir = path.join(dest, 'gameplay/videos');
  await mkdir(promoDir, { recursive: true });
  await mkdir(playDir, { recursive: true });
  await writeFile(path.join(dir, 'soundtrack.pcm'), score(length, i));
  await copyFile(
    process.env.CLUB_VIDEO_FONT || 'C:/Windows/Fonts/' + (i === 2 ? 'simkai.ttf' : 'msyhbd.ttc'),
    path.join(dir, 'title.ttf'),
  );
  const common =
    'scale=1280:720:flags=lanczos,setsar=1,fps=30,format=yuv444p,settb=AVTB,setpts=PTS-STARTPTS';
  const montage = [
    '[0:v]' + common + '[play]',
    '[1:v]' + common + '[cover]',
    '[2:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,gblur=sigma=4,drawbox=color=' +
      ink +
      '@0.70:t=fill[bg]',
    '[3:v]format=rgba,split=2[raw1][raw2]',
    '[raw1]crop=iw/4:ih/4:0:0,scale=320:320:flags=lanczos[one]',
    '[raw2]crop=iw/4:ih/4:iw/4:0,scale=320:320:flags=lanczos[two]',
    "[bg][one]overlay=x='8-350*pow(max(1-t*1.55,0),3)':y=194[left]",
    "[left][two]overlay=x='952+350*pow(max(1-t*1.55,0),3)':y=194[cut]",
    "[cut]drawtext=fontfile=title.ttf:text='" +
      title +
      "':fontsize=68:fontcolor=white:x=(w-text_w)/2:y=269:shadowcolor=" +
      ink +
      ':shadowy=4,' +
      "drawtext=fontfile=title.ttf:text='" +
      copy +
      "':fontsize=39:fontcolor=" +
      gold +
      ':x=(w-text_w)/2:y=394,' +
      common +
      '[end]',
    '[cover][play]xfade=duration=0.4:offset=2:transition=' + animation + '[first]',
    '[first][end]xfade=duration=0.5:offset=' +
      outro +
      ':transition=fade,fade=t=out:st=' +
      (length - 0.45) +
      ':d=0.45,format=yuv420p[video]',
    '[0:a]aresample=48000,volume=0.8,adelay=2000:all=1[sound]',
    '[4:a]volume=0.60,afade=t=out:st=' + (length - 0.95) + ':d=0.9[music]',
    '[music][sound]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.9[audio]',
  ].join(';');
  const image = (file, time) => ['-loop', '1', '-framerate', '30', '-t', String(time), '-i', file];
  const out = 'promo-1280x720.mp4';
  ffmpeg(dir, [
    '-i',
    source,
    ...image(path.join(dest, 'promo/images/cover-1920x1080.jpg'), 2.4),
    ...image(path.join(art, 'scene.jpg'), 3),
    ...image(path.join(art, 'emote.png'), 3),
    '-f',
    's16le',
    '-ar',
    '48000',
    '-ac',
    '1',
    '-i',
    'soundtrack.pcm',
    '-filter_complex',
    montage,
    '-map',
    '[video]',
    '-map',
    '[audio]',
    '-c:v',
    'libx264',
    '-crf',
    '17',
    '-preset',
    'fast',
    '-c:a',
    'aac',
    '-b:a',
    '160k',
    '-movflags',
    '+faststart',
    out,
  ]);
  const dim = i === 1 ? '1688x780' : '780x1688';
  for (const [file, folder, name] of [
    ['gameplay.mp4', playDir, 'gameplay-' + dim + '.mp4'],
    [out, promoDir, out],
  ]) {
    const f = path.join(dir, file),
      result = probe(f);
    const { width, height, codec_name: codec } = result.streams[0];
    assert.equal(codec, 'h264');
    assert.equal(result.streams[1].codec_name, 'aac');
    assert(+result.format.duration >= 15 && +result.format.size <= 5e9);
    assert.equal(width + 'x' + height, folder === playDir ? dim : '1280x720');
    ffmpeg(dir, ['-xerror', '-i', f, '-f', 'null', '-']);
    await copyFile(f, path.join(folder, name));
    console.log(id, name, result.format);
  }
}
const args = process.argv.slice(2);
for (const id of args.length ? args : clubGames) await render(id);
