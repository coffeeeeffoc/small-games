import { spawnSync } from 'node:child_process';
import { readFile, readdir, stat, mkdir } from 'node:fs/promises';
import { saveEvidence } from './evidence.mjs';
import assert from 'node:assert/strict';
import { buildId, sha256, tree, digest } from './identity.mjs';
import { JOURNEY, LENGTH } from '../src/content.mjs';

const evidence = process.argv.includes('--evidence');
const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
const save = (file, data) => saveEvidence(file, JSON.stringify(data, null, 2) + '\n');
const runtime = await buildId();
const expected = evidence ? null : await json('publishing/media-validation.json');
if (expected) assert.equal(expected.runtime, runtime);
const list = (dir) =>
  readdir('publishing/' + dir).then((names) => names.sort().map((name) => dir + '/' + name));
const test = (tool, args) => {
  const result = spawnSync(tool, args, {
    encoding: 'utf8',
    windowsHide: true,
    maxBuffer: 4 * 1024 * 1024,
  });
  if (result.status !== 0) throw Error(result.error?.message || result.stderr);
  return result;
};

async function probe(file) {
  const result = test('ffprobe', [
    '-v',
    'error',
    '-show_streams',
    '-show_format',
    '-of',
    'json',
    file,
  ]);
  const { format, streams } = JSON.parse(result.stdout);
  const video = streams.find((stream) => stream.codec_type === 'video');
  const audio = streams.find((stream) => stream.codec_type === 'audio');
  const { width, height, pix_fmt, codec_name } = video;
  const data = {
    bytes: (await stat(file)).size,
    sha256: await sha256(file),
    width,
    height,
    codec: codec_name,
    pixelFormat: pix_fmt,
  };
  if (!audio) {
    assert.ok(['png', 'mjpeg'].includes(codec_name));
    test('ffmpeg', ['-y', '-hide_banner', '-v', 'error', '-xerror', '-i', file, '-f', 'null', '-']);
    return data;
  }
  assert.ok(format.format_name.split(',').includes('mp4'));
  assert.equal(streams.length, 2);
  assert.equal(codec_name, 'h264');
  assert.equal(pix_fmt, 'yuv420p');
  assert.equal(video.avg_frame_rate, '60/1');
  assert.equal(audio.codec_name, 'aac');
  assert.equal(audio.channels, 2);
  assert.ok(Math.abs(Number(video.duration) - Number(audio.duration)) < 0.06);
  assert.ok(data.bytes <= 5_000_000_000 && Number(format.duration) >= 15);
  // Decode every video and audio sample. Report any sustained blackout
  // or freeze instead of treating a correct header as a playable movie.
  const { stderr } = test('ffmpeg', [
    '-y',
    '-hide_banner',
    '-xerror',
    '-nostats',
    '-i',
    file,
    '-vf',
    'scale=480:270,blackdetect=d=0.14:pix_th=0.04,freezedetect=n=-56dB:d=1.0',
    '-af',
    'ebur128=peak=true:framelog=verbose',
    '-f',
    'null',
    '-',
  ]);
  const integrated = Number(stderr.match(/I:\s+(-?[\d.]+) LUFS/)?.[1]);
  const peak = Number(stderr.match(/Peak:\s+(-?[\d.]+) dBFS/)?.[1]);
  assert.ok(
    peak < -0.5 && integrated > -24 && integrated < -12,
    file + ' audio ' + integrated + ' LUFS peak ' + peak,
  );
  assert.ok(!stderr.includes('black_start:'), file + ' contains a black segment');
  const freezes = Array.from(stderr.matchAll(/freeze_start:\s*([\d.]+)/g), (m) => Number(m[1]));
  const duration = Number(format.duration);
  assert.ok(
    freezes.every((time) => time > duration - 3.5),
    file + ' froze before the closing card: ' + freezes,
  );
  return {
    ...data,
    seconds: duration,
    fps: 60,
    frames: Number(video.nb_frames),
    audio: audio.codec_name,
    channels: audio.channels,
    sampleRate: Number(audio.sample_rate),
    integratedLUFS: integrated,
    truePeakDb: peak,
    fullDecode: true,
    blackouts: 0,
    steadyFramesAtEndFrom: freezes,
  };
}

const copy = ['introduction', 'tagline', 'developer-note'].map((name) => 'copy/' + name + '.md');
const icons = await list('icon'),
  covers = await list('promo/images'),
  shots = await list('gameplay/screenshots');
const runs = await list('gameplay/videos'),
  trailers = await list('promo/videos');
for (const entries of [icons, covers, runs, trailers]) assert.equal(entries.length, 1);
assert.equal(shots.length, JOURNEY.length);
const result = { runtime, files: {} };
for (const name of [...copy, ...icons, ...covers, ...shots, ...runs, ...trailers]) {
  const path = 'publishing/' + name;
  const meta = copy.includes(name)
    ? { sha256: await sha256(path), characters: (await readFile(path, 'utf8')).trim().length }
    : await probe(path);
  if (copy.includes(name)) assert.ok(meta.characters > 0);
  else if (icons.includes(name)) {
    assert.equal(meta.width, meta.height);
    assert.ok(meta.width >= 512);
    assert.equal(meta.pixelFormat, 'rgb24');
  } else {
    assert.equal(meta.width, 1920);
    assert.equal(meta.height, 1080);
    if (shots.includes(name) || covers.includes(name)) assert.ok(meta.bytes <= 4_000_000);
    if (runs.includes(name)) assert.ok(meta.seconds <= 120);
  }
  if (expected) assert.equal(meta.sha256, expected.files[name]?.sha256, name);
  console.log(name, meta.seconds ?? meta.characters ?? meta.width, meta.bytes ?? '');
  result.files[name] = meta;
}
assert.notEqual(result.files[runs[0]].sha256, result.files[trailers[0]].sha256);
if (expected)
  assert.deepEqual(Object.keys(expected.files).sort(), Object.keys(result.files).sort());
if (evidence) {
  const tilt = await json('outputs/tilt/record.json'),
    tour = await json('outputs/tour/record.json');
  const edit = await json('outputs/tour/edit.json');
  const masters = { runtime, files: {} };
  for (const capture of [tilt, tour]) {
    assert.equal(capture.build, runtime);
    assert.equal(capture.finish.d, LENGTH * JOURNEY.length);
    assert.equal(capture.finish.screen, '飞越星海');
    assert.equal(capture.fps, 60);
    const name = 'outputs/' + capture.mode + '-1080p60.mp4';
    const master = await probe(name);
    assert.equal(master.frames, capture.frames);
    masters.files[name] = master;
    console.log(name, master.seconds, master.bytes);
  }
  assert.equal(tilt.frames, result.files[runs[0]].frames);
  assert.equal(edit.source, runtime);
  assert.equal(edit.total, result.files[trailers[0]].frames);
  assert.deepEqual(
    tilt.screenshots.map((s) => s.path),
    shots,
  );
  for (const { path, d, frame } of tilt.screenshots) {
    const raw = 'outputs/tilt/frames/' + String(frame).padStart(5, '0') + '.jpg';
    assert.equal(await sha256(raw), result.files[path].sha256);
    assert.equal(Math.floor(d / LENGTH), shots.indexOf(path));
    Object.assign(result.files[path], { sourceFrame: frame, distance: d });
  }
  const fingerprint = await tree('dist');
  assert.equal(digest(fingerprint), runtime);
  for (const qa of ['report', 'shell', 'portable']) {
    const log = await json('docs/qa/' + qa + '.json');
    assert.equal(log.runtime, runtime);
    assert.deepEqual(log.errors, []);
  }
  assert.equal((await json('docs/qa/portable.json')).file, await sha256('outputs/无界滑行.html'));
  assert.ok((await json('docs/qa/dev-mode.json')).passed);
  result.capture = {
    browser: tilt.browser,
    seed: tilt.seed,
    control:
      '60 Hz synthetic deviceorientation, Space takeoffs and fixed frame timestamps in Chromium',
    audio: 'Running Web Audio graph rendered offline, constant gain, final fade',
    finish: tilt.finish,
  };
  result.trailer = {
    ...edit,
    mode: 'Separate in-game tour camera, timed cuts and musical arrangement, cover dissolve',
  };
  await mkdir('docs/qa', { recursive: true });
  await save('docs/qa/runtime-sha256.json', {
    algorithm: 'sha256(JSON of sorted relative dist file hashes)',
    runtime,
    files: fingerprint,
  });
  await save('outputs/masters.json', masters);
  await save('publishing/media-validation.json', result);
}
if (process.argv.includes('--mobile')) {
  const masters = await json('outputs/masters.json');
  assert.equal(masters.runtime, runtime);
  const original = masters.files['outputs/tour-1080p60.mp4'];
  const file = 'outputs/tour-mobile-1080p60.mp4';
  const compact = await probe(file);
  for (const key of ['width', 'height', 'frames', 'seconds', 'sampleRate', 'channels'])
    assert.equal(compact[key], original[key], key);
  assert.ok(compact.bytes < original.bytes && compact.bytes < 100_000_000);
  await save('outputs/mobile.json', { runtime, files: { [file]: compact } });
  console.log(file, compact.seconds, compact.bytes);
}
assert.equal(await buildId(), runtime, 'Runtime changed during validation');
console.log('Verified all publishing files for ' + runtime);
