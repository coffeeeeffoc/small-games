// Small original sound palette. Run with Node to reproduce the shipped clips.
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const rate = 32000;
function synth(name, duration, fn) {
  const length = Math.round(duration * rate),
    data = Buffer.alloc(44 + 2 * length);
  data.write('RIFF');
  data.writeUInt32LE(data.length - 8, 4);
  data.write('WAVEfmt ', 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(rate, 24);
  data.writeUInt32LE(rate * 2, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write('data', 36);
  data.writeUInt32LE(length * 2, 40);
  for (let i = 0; i < length; i++)
    data.writeInt16LE(
      Math.round(30000 * Math.tanh(fn(i / rate)) * Math.min(1, (length - i) / 180)),
      44 + i * 2,
    );
  const file = 'creator/art/' + name;
  if (name === 'garden')
    execFileSync(
      'ffmpeg',
      ['-y', '-loglevel', 'error', '-i', 'pipe:0', '-b:a', '96k', file + '.mp3'],
      { input: data },
    );
  else writeFileSync(file + '.wav', data);
}
const wave = (t, f) => Math.sin(t * f * Math.PI * 2);
const bell = (t, f, d) =>
  t < 0
    ? 0
    : Math.min(1, t * 400) *
      Math.exp(-t * d) *
      (wave(t, f) + 0.27 * wave(t, 2.005 * f) + 0.09 * wave(t, f * 3.02));
const tick = (t, f) =>
  t < 0
    ? 0
    : Math.min(1, t * 1250) *
      Math.exp(-95 * t) *
      (0.7 * wave(t, f * (1.05 - 2 * t)) + 0.31 * wave(t, f * 1.69) + 0.23 * wave(t, f * 2.57));
// Contact sounds use separate noise streams. Keep them short enough for a
// second stroke and let the effects switch silence them with the other tools.
function workshop() {
  function rasp(name, length, seed, voice) {
    let bass = 0,
      mids = 0,
      highs = 0;
    synth(name, length, (t) => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const dust = seed / 2147483648 - 1;
      highs += 0.65 * (dust - highs);
      mids += 0.28 * (highs - mids);
      bass += 0.087 * (mids - bass);
      return Math.min(1, t * 730) * voice(t, bass, mids - bass, highs - mids);
    });
  }
  rasp('saw', 0.215, 98, (t, b, m, h) => {
    const stroke = Math.sin((Math.PI * t) / 0.215);
    const teeth = 0.68 + 0.43 * wave(t, 37 + 187 * t - 653 * t * t);
    const scrape = wave(t, 1163 - 1586 * t + 3221 * t * t + 0.83 * wave(t, 92));
    return (
      stroke *
      teeth *
      (0.51 * m + 0.25 * h + 0.18 * b + 0.084 * scrape + 0.044 * wave(t, 293 + 534 * t))
    );
  });
  rasp('twine', 0.152, 826, (t, b, m, h) => {
    const pull = (x) => (x < 0 ? 0 : Math.min(1, x * 210) * Math.exp(-x * 32));
    return (
      (pull(t) + 0.89 * pull(t - 0.043) + 0.63 * pull(t - 0.081)) *
        (0.26 * h + 0.26 * m + 0.28 * b) +
      0.08 * tick(t - 0.094, 331)
    );
  });
  rasp(
    'stitch',
    0.085,
    38,
    (t, b, m, h) =>
      Math.exp(-38 * t) * (0.16 * m + 0.24 * h) +
      0.12 * tick(t - 0.021, 1351) +
      0.13 * tick(t - 0.036, 687),
  );
  rasp(
    'clay',
    0.113,
    871,
    (t, b, m, h) =>
      (0.94 * b + 0.56 * m + 0.17 * h) * Math.exp(-41 * t) + 0.19 * bell(t, 171 - 320 * t, 38),
  );
  rasp('mix', 0.209, 504, (t, b, m, h) => {
    const drag = Math.sin((Math.PI * t) / 0.209);
    return (
      drag * (0.8 * b + 0.26 * m + 0.049 * h) +
      0.15 * bell(t - 0.042, 307 + 694 * t, 49) +
      0.11 * bell(t - 0.109, 503 + 903 * t, 46) +
      0.104 * bell(t - 0.144, 1201, 52)
    );
  });
  rasp(
    'knock',
    0.17,
    711,
    (t, b, m, h) =>
      (0.89 * b + 0.55 * m + 0.27 * h) * Math.exp(-66 * t) +
      0.24 * bell(t, 221, 38) +
      0.1 * bell(t, 531, 47) +
      0.09 * tick(t - 0.067, 308),
  );
}
workshop();
if (process.argv.includes('--workshop')) process.exit(0);
for (const [i, f] of [523, 587, 659, 784].entries()) {
  synth(
    'pluck' + i,
    0.245,
    (t) => tick(t, f * 1.94) + 0.84 * tick(t - 0.032, f * 1.18) + 0.2 * bell(t - 0.033, f, 18),
  );
}
synth('tap', 0.104, (t) => tick(t, 654) * 0.55);
synth('drop', 0.13, (t) => 0.33 * bell(t, 255 - 460 * t, 34));
for (const [k, notes] of Object.entries({
  heart: [659, 880],
  coin: [988, 1318],
  magic: [523, 659, 784, 988, 1175],
}))
  synth(k, 0.86, (t) => notes.reduce((a, n, i) => a + 0.3 * bell(t - i * 0.087, n, 7), 0));
const tune = [
  [196, 294, 370, 587, 494],
  [165, 247, 392, 494, 659],
  [131, 196, 330, 392, 587],
  [147, 220, 330, 440, 370],
  [196, 247, 370, 494, 587],
  [165, 247, 392, 659, 784],
  [131, 196, 330, 494, 392],
  [147, 220, 294, 440, 587],
];
const events = tune.flatMap((chord, i) =>
  [0, 1, 2, 4, 3, 2].map((n, j) => [i * 4 + [0, 0.65, 1.32, 2, 2.66, 3.3][j], chord[n]]),
);
synth('garden', 32, (t) =>
  events.reduce((v, [at, f]) => {
    const dt = (t + 32 - at) % 32;
    if (dt > 4) return v;
    return v + 0.105 * Math.min(dt * 22, 1) * bell(dt, f, 1.85) + 0.029 * bell(dt - 0.34, f, 2.4);
  }, 0),
);
// A soft scatter of pitched droplets for the watering can and bowl.
function droplets(t, spacing, speed) {
  let value = 0;
  for (let i = 0; i < 25; i++) {
    const age = t - i * spacing - Math.sin(i * 8.38) * 0.004;
    if (age > 0 && age < 0.12) {
      const f = speed * (1 + Math.sin(i * 13.89) * 0.39);
      value += 0.14 * wave(age, f * (1 + age * 2.9)) * Math.exp(-age * 36) * Math.min(age * 330, 1);
    }
  }
  return value;
}
synth('water', 1, (t) => droplets(t, 0.031, 898) + 0.74 * droplets(t, 0.024, 586));
synth('lap', 1.38, (t) => droplets(t, 0.049, 473) * (0.43 + 0.36 * Math.sin(t * 18)));

// Sole on packed soil and the short rustle of grass, with separate heel
// and toe transients. Seed the noise so channel rebuilds are deterministic.
for (const side of [0, 1]) {
  let seed = side + 71,
    soft = 0,
    mid = 0;
  synth('step' + side, 0.238, (t) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const sample = seed / 2147483648 - 1;
    soft += (sample - soft) * 0.05;
    mid += (sample - mid) * 0.41;
    const toe = t - 0.089 + side * 0.012;
    const press = Math.min(1, t * 120) * Math.exp(-31 * t);
    const sweep = toe < 0 ? 0 : Math.min(1, toe * 86) * Math.exp(-26 * toe);
    return (
      (0.046 * wave(t, (99 + side * 12) * (1 - 0.9 * t)) + 0.23 * soft) * press +
      (mid - soft) * (0.048 * press + 0.05 * sweep) +
      sample * 0.009 * sweep
    );
  });
}

// Alternating hollow hoof strikes, then the softer fall of the hind hoof.
// Use a separate noise stream so modifying one sound never changes another.
for (const side of [0, 1]) {
  let seed = 819 + 23 * side,
    low = 0,
    band = 0;
  synth('hoof' + side, 0.23, (t) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const sample = seed / 2147483648 - 1;
    low += 0.047 * (sample - low);
    band += 0.23 * (sample - band);
    const tap = (s, pitch) => {
      if (s < 0) return 0;
      const shell =
        0.065 * wave(s, pitch * (1 - 0.36 * s)) + 0.072 * wave(s, pitch * 1.72) + 0.096 * band;
      const earth = 0.089 * wave(s, 94 * (1 - 1.38 * s)) + 0.36 * low;
      return Math.min(1, s * 836) * (shell * Math.exp(-81 * s) + earth * Math.exp(-36 * s));
    };
    return tap(t, 339 + side * 26) + 0.57 * tap(t - 0.062 - 0.017 * side, 246 + side * 35);
  });
}
// The blade enters, scoops, then spills a short trail of droplets.
{
  let seed = 93,
    slow = 0,
    fast = 0;
  synth('paddle', 0.694, (t) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const sample = seed / 2147483648 - 1;
    slow += 0.021 * (sample - slow);
    fast += 0.25 * (sample - fast);
    const press = Math.min(1, t * 15) * Math.exp(-4.9 * t);
    const wake = Math.max(0, 1 - Math.abs(t - 0.27) / 0.236);
    return (
      (0.34 * slow + 0.054 * (fast - slow)) * (press + 0.49 * wake) +
      0.43 * droplets(t, 0.012, 311) +
      0.31 * droplets(t - 0.28, 0.013, 724)
    );
  });
}
