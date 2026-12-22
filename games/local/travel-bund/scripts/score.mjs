// Original 16-bar late-night swing and location cues. Run with Node and FFmpeg.
// Render once for both platforms so a low-power phone only has to mix a few voices.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const out = fileURLToPath(new URL('../public/sound/', import.meta.url));
mkdirSync(out, { recursive: true });
const rate = 32000,
  tau = Math.PI * 2,
  s = Math.sin;
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
let seed = 451;
const rand = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296) * 2 - 1;
function track(name, duration, compose, { loop = false, room = 0, gain = 0.82 } = {}) {
  const size = Math.round(duration * rate);
  const mix = new Float32Array(size);
  const add = (at, span, sample) => {
    let j = Math.round(rate * at);
    for (let i = 0; i < rate * span; i++, j++) {
      if (j >= size && !loop) break;
      if (j >= 0) mix[j % size] += sample(i / rate, span);
    }
  };
  const note = (at, dur, n, volume, voice = 'keys') => {
    const f = tau * hz(n);
    const reed = voice === 'sax',
      bass = voice === 'bass';
    add(at, dur, (t, d) => {
      const env =
        Math.min(1, t / (reed ? 0.056 : bass ? 0.011 : 0.005), (d - t) / (reed ? 0.096 : 0.05)) *
        Math.exp(-(reed ? 0.7 : bass ? 3.7 : 2.7) * t);
      const a =
        f *
        (t + (reed ? 0.0029 * Math.exp(-26 * t) + 0.00012 * s(t * 32) * Math.min(1, t * 3) : 0));
      if (reed)
        return (
          volume *
          env *
          (0.64 * s(a) +
            0.25 * s(2 * a + 0.6) +
            0.21 * s(3 * a + 0.1) +
            0.082 * s(4 * a) +
            0.073 * s(5 * a + 0.8) +
            0.045 * s(6 * a) +
            0.019 * rand())
        );
      if (bass) return volume * env * (s(a) + 0.33 * s(a * 2) * Math.exp(-4 * t) + 0.15 * s(a * 3));
      return (
        volume *
        env *
        (0.73 * s(a + 1.9 * s(a * 2.001) * Math.exp(-15 * t)) +
          0.24 * s(a * 1.0025) +
          0.055 * s(a * 4.012))
      );
    });
  };
  const brush = (at, duration, volume, low = 0.25) => {
    let prev = 0;
    add(at, duration, (t, d) => {
      const i = rand(),
        sparse = i - prev;
      prev += low * sparse;
      return (low < 0.3 ? prev : sparse) * volume * Math.exp((-5 * t) / d) * Math.min(1, 500 * t);
    });
  };
  compose({ add, note, brush });
  for (const [dt, weight] of [
    [0.083, 0.36],
    [0.169, 0.35],
    [0.245, 0.21],
    [0.322, 0.16],
    [0.429, 0.1],
  ]) {
    const delay = Math.floor(dt * rate);
    for (let j = size - 1; j >= 0; j--)
      mix[j] += room * weight * (mix[j - delay] ?? (loop ? mix[size + j - delay] : 0));
  }
  let peak = 0.1;
  for (const x of mix) peak = Math.max(peak, Math.abs(x));
  for (let j = 0; j < size; j++)
    mix[j] = ((gain * mix[j]) / peak) * (loop ? 1 : Math.min(1, j / 80, (size - 1 - j) / 810));
  execFileSync(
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
      '-map_metadata',
      '-1',
      '-codec:a',
      'libmp3lame',
      '-b:a',
      loop ? '72k' : '80k',
      out + name + '.mp3',
    ],
    { input: Buffer.from(mix.buffer) },
  );
}
const beat = 60 / 92;
const chords = [
  [38, 53, 57, 60, 64],
  [43, 53, 59, 62, 69],
  [36, 52, 55, 59, 62],
  [45, 55, 61, 64, 70],
  [38, 53, 57, 60, 64],
  [43, 53, 59, 64, 68],
  [36, 52, 57, 59, 64],
  [40, 50, 56, 60, 65],
  [45, 55, 59, 60, 64],
  [38, 54, 57, 60, 64],
  [43, 53, 57, 59, 64],
  [36, 52, 55, 58, 64],
  [41, 52, 55, 57, 60],
  [42, 51, 57, 60, 63],
  [43, 53, 57, 59, 64],
  [33, 52, 55, 58, 61],
];
track(
  'blue',
  chords.length * 4 * beat,
  ({ note, brush, add }) => {
    for (const [i, [root, ...keys]] of chords.entries()) {
      const base = i * 4 * beat;
      const next = chords[(i + 1) % chords.length][0];
      for (const [j, n] of [root, root + 7, root + 12, next + (i % 2 ? 1 : -1)].entries()) {
        const here = base + j * beat;
        note(here, 0.61, n, 0.4, 'bass');
        add(
          here,
          0.24,
          (t) => 0.1 * s(tau * (39 * t - 1.2 * Math.exp(-35 * t))) * Math.exp(-19 * t),
        );
        brush(here, 0.107, j % 2 ? 0.058 : 0.028, 0.71);
        if (j % 2) {
          brush(here + 0.01, 0.46, 0.14, 0.17);
          brush(here + 0.67 * beat, 0.135, 0.036, 0.68);
        }
      }
      keys.forEach((n, j) => {
        note(base + j * 0.016, 1.61, n, 0.151);
        note(base + beat * (i % 2 ? 2.62 : 1.65) + j * 0.009, 0.81, n, 0.096);
      });
      const melody = [
        [76, 77, 81, 79],
        [74, 71, 69],
        [67, 71, 74, 76],
        [73, 70],
        [69, 72, 76],
        [80, 79, 76],
        [74, 71, 69, 67],
        [68, 71, 76],
      ][i % 8];
      melody.forEach((n, j) =>
        note(base + beat * [0.64, 1.66, 2, 3.18][j], 1.04, n + (i > 7 ? -12 : 0), 0.134),
      );
    }
  },
  { loop: true, room: 0.59 },
);
track(
  'sax',
  16 * beat,
  ({ note }) => {
    const line = [
      [0, 0.62, 62],
      [0.68, 0.29, 65],
      [1, 1.55, 69],
      [2.68, 0.27, 72],
      [3, 0.8, 76],
      [4, 0.53, 74],
      [4.69, 0.36, 71],
      [5, 0.4, 67],
      [5.68, 1.4, 64],
      [7.72, 0.31, 67],
      [8, 1.27, 71],
      [9.59, 0.39, 72],
      [10, 1.57, 69],
      [12.1, 0.43, 67],
      [12.7, 0.23, 65],
      [13, 0.48, 61],
      [13.72, 1.62, 64],
    ];
    for (const [t, d, n] of line) note(t * beat, d * beat, n, 0.5, 'sax');
  },
  { loop: true, room: 0.86 },
);
track(
  'tide',
  9,
  ({ add }) => {
    let wave = 0,
      surf = 0,
      air = 0;
    add(0, 9, (t) => {
      const n = rand();
      wave += 0.014 * (n - wave);
      surf += 0.109 * (n - surf);
      air += 0.38 * (n - air);
      return (
        0.8 * wave +
        (0.18 + 0.09 * s((tau * t) / 3) + 0.045 * s((tau * 7 * t) / 9)) * surf +
        0.048 * (1 + s((tau * 4 * t) / 9)) * air
      );
    });
  },
  { loop: true },
);
track(
  'horn',
  3.5,
  ({ add }) => {
    for (const f of [103.83, 130.81, 155.58, 207.9])
      add(
        0,
        3.1,
        (t) =>
          Math.min(1, t * 3) *
          Math.exp(-2.5 * Math.max(0, t - 1.08)) *
          (s(f * t * tau + 0.05 * s(13 * t)) + 0.3 * s(f * t * tau * 2)),
      );
  },
  { room: 0.72 },
);
track(
  'bell',
  3.52,
  ({ add }) => {
    for (const [i, k] of [1, 1.002, 2, 2.38, 2.998, 3.038, 4.02, 5.4, 6.81].entries())
      add(0, 3.44, (t) => (s(tau * 196 * k * t) * Math.exp(-t * (1 + i * 0.41))) / (1 + 0.32 * i));
  },
  { room: 0.9 },
);
track(
  'gull',
  1.72,
  ({ add }) => {
    for (const at of [0, 0.68])
      add(at, 0.58, (t) => {
        const p = tau * (1010 * t - 127 * t * t - 11 * s(7 * t) + 1.2 * s(25 * t));
        return (s(p) + 0.25 * s(2 * p)) * Math.sin((t / 0.58) * Math.PI) ** 2;
      });
  },
  { room: 0.75 },
);
track('walk', 0.32, ({ brush, add }) => {
  brush(0.002, 0.17, 0.78, 0.29);
  brush(0.067, 0.19, 0.49, 0.1);
  add(0, 0.16, (t) => s(535 * t) * Math.exp(-24 * t) * 0.47);
});
track(
  'snap',
  0.79,
  ({ add, brush }) => {
    for (const [at, f] of [
      [0.005, 323],
      [0.034, 957],
      [0.092, 579],
      [0.109, 244],
      [0.164, 898],
    ]) {
      brush(at, 0.065, 0.8, 0.7);
      add(at, 0.11, (t) => s(tau * f * t) * 0.82 * Math.exp(-96 * t));
    }
    for (let i = 0; i < 26; i++) brush(0.239 + 0.013 * i + i * i * 0.00009, 0.022, 0.23, 0.38);
    add(0.222, 0.47, (t) => s(tau * (380 * t + 55 * t * t)) * 0.059 * s(7 * t));
  },
  { room: 0.26 },
);
for (const [name, tones, speed] of [
  ['tap', [74, 81], 0.039],
  ['focus', [84, 88], 0.068],
  ['miss', [56, 51], 0.137],
  ['print', [72, 76, 79, 83], 0.092],
  ['win', [62, 66, 69, 73, 76, 81, 86], 0.157],
]) {
  track(
    name,
    speed * tones.length + (name === 'tap' ? 0.116 : name === 'focus' ? 0.25 : 1.13),
    ({ note }) => tones.forEach((n, j) => note(j * speed, speed * 5, n, 0.4)),
    { room: 0.62 },
  );
}

for (const [i, n] of [60, 64, 67, 69].entries()) {
  track('key' + i, 0.86, ({ note }) => note(0, 0.74, n, 0.55, 'sax'), { room: 0.59 });
}
track(
  'bloom',
  2.84,
  ({ brush, add }) => {
    brush(0, 1.16, 0.51, 0.072);
    brush(0.059, 0.36, 0.25, 0.37);
    add(
      0.005,
      1.91,
      (t) =>
        Math.exp(-4.1 * t) *
        (0.55 * s(tau * (46 * t - 3 * Math.exp(-6 * t))) + 0.19 * s(tau * 77 * t)),
    );
    for (let i = 0; i < 108; i++)
      brush(0.13 + rand() ** 2 * 1.71, 0.032, 0.062 + rand() * 0.057, 0.56);
  },
  { room: 1.14 },
);
