// Original bell and glass tones. The small loop uses the same major-sixth
// voicing as the lock sound. All tails wrap around the loop boundary.
import { mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const path = fileURLToPath(new URL('../assets/resources/audio/', import.meta.url));
await mkdir(path, { recursive: true });
const rate = 24000;
function synth(name, length, notes, loop = false) {
  const count = Math.round(rate * length);
  const data = new Float32Array(count);
  for (const [start, note, duration, volume, soft = 0] of notes) {
    const f = 440 * 2 ** ((note - 69) / 12);
    for (let j = 0; j < duration * rate; j++) {
      const t = j / rate,
        phase = 2 * Math.PI * t * f;
      const index = Math.round(start * rate) + j;
      const env =
        Math.min(1, t / (soft ? 0.14 : 0.006)) *
        Math.exp((-(soft ? 2.8 : 4.4) * t) / duration) *
        Math.min(1, (duration - t) / 0.12);
      const bell =
        Math.sin(phase) + 0.22 * Math.sin(phase * 2.001) + 0.065 * Math.sin(phase * 3.991);
      const pad = 0.66 * Math.sin(phase) + 0.34 * Math.sin(phase * 0.997);
      if (index < count || loop) data[index % count] += env * volume * (soft ? pad : bell);
    }
  }
  const input = Buffer.from(data.buffer);
  const result = spawnSync(
    'ffmpeg',
    [
      '-loglevel',
      'error',
      '-y',
      '-f',
      'f32le',
      '-ar',
      String(rate),
      '-ac',
      '1',
      '-i',
      'pipe:0',
      ...(loop ? ['-b:a', '56k'] : []),
      path + name + (loop ? '.mp3' : '.wav'),
    ],
    { input },
  );
  if (result.status) throw Error(String(result.stderr));
}
synth('bell', 0.24, [
  [0, 84, 0.22, 0.46],
  [0.019, 91, 0.2, 0.18],
]);
synth('glass', 0.52, [
  [0, 69, 0.45, 0.38],
  [0.03, 76, 0.44, 0.27],
  [0.062, 83, 0.45, 0.21],
]);
synth(
  'shine',
  0.76,
  [74, 78, 81, 88].map((n, i) => [i * 0.067, n, 0.55, 0.32]),
);
const chords = [
  [50, 57, 61, 66],
  [45, 52, 59, 64],
  [47, 54, 57, 62],
  [43, 50, 57, 59],
  [50, 57, 62, 66],
  [45, 52, 57, 61],
  [47, 54, 62, 66],
  [43, 50, 57, 64],
];
const track = [];
chords.forEach((chord, k) => {
  const start = 3 * k;
  chord.forEach((n, i) => track.push([start + i * 0.08, n, 3.8, i ? 0.12 : 0.21, 1]));
  const seq = k % 2 ? [1, 3, 2, null, 1, null, 2, null] : [2, null, 3, 2, 1, null, 2, 3];
  seq.forEach((i, j) => {
    if (i !== null) track.push([start + j * 0.375, chord[i] + 12, 1.65, j ? 0.082 : 0.12]);
  });
});
synth('orbit', 24, track, true);
