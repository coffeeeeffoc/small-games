// Original score and synthesized effects for 晴港飞追. Offline only.
// Regenerate with node scripts/harbor-audio.mjs (requires ffmpeg).
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const sampleRate = 24000;
const tau = Math.PI * 2;
const freq = (n) => 440 * 2 ** ((n - 69) / 12);
let buffer,
  seed = 17,
  wrap = false;
function reset(seconds) {
  buffer = new Float64Array(Math.round(sampleRate * seconds));
}
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 2147483648 - 1;
}
function noise(t) {
  return random() * Math.sin(Math.PI * t);
}
function instrument(start, length, amp, wave) {
  const offset = Math.round(start * sampleRate),
    n = Math.floor(length * sampleRate);
  for (let j = 0; j < n; j++) {
    const i = offset + j;
    if (!wrap && i >= buffer.length) break;
    buffer[i % buffer.length] +=
      amp * wave(j / sampleRate, j / n) * Math.min(1, j / 40, (n - j) / 92);
  }
}
function note(start, key, length, amp = 0.3, kind = 'bell') {
  const f = freq(key) * tau;
  instrument(start, length, amp, (t, u) => {
    const p = f * t;
    if (kind === 'brass')
      return (
        (Math.sin(p + 0.6 * Math.sin(36 * t)) + 0.45 * Math.sin(2 * p) + 0.18 * Math.sin(3 * p)) *
        (1 - u) ** 0.6 *
        Math.min(1, t * 60) *
        0.77
      );
    if (kind === 'bass')
      return (Math.sin(p) + 0.32 * Math.sin(2 * p) + 0.09 * Math.sin(4 * p)) * Math.exp(-1.65 * u);
    if (kind === 'guitar')
      return (
        (Math.sin(p + 0.23 * Math.sin(2 * p)) + 0.35 * Math.sin(2 * p) + 0.16 * Math.sin(3 * p)) *
        Math.exp(-5 * u)
      );
    return (
      (Math.sin(p) +
        0.37 * Math.sin(2.002 * p) +
        0.17 * Math.sin(3.014 * p) +
        0.28 * Math.sin(4.92 * p) * Math.exp(-14 * u)) *
      Math.exp(-4 * u)
    );
  });
}
function sweep(at, duration, from, to, amp) {
  instrument(
    at,
    duration,
    amp,
    (t, u) => Math.sin(tau * t * (from + ((to - from) * u) / 2)) * Math.sin(Math.PI * u) ** 0.8,
  );
}
function air(at, len, amp, band = 0.3) {
  let low = 0;
  instrument(at, len, amp, (t, u) => {
    low += band * (noise(u) - low);
    return low * (1 - u) ** 2;
  });
}
function save(file, gain = 1) {
  const pcm = Buffer.alloc(buffer.length * 2);
  for (let i = 0; i < buffer.length; i++)
    pcm.writeInt16LE(Math.round(30500 * Math.tanh(gain * buffer[i])), i * 2);
  const dst = fileURLToPath(new URL('../assets/resources/art/' + file, import.meta.url));
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      's16le',
      '-ar',
      String(sampleRate),
      '-ac',
      '1',
      '-i',
      'pipe:0',
      ...(file.endsWith('mp3') ? ['-b:a', '80k'] : []),
      dst,
    ],
    { input: pcm },
  );
}
function cue(name, s, make) {
  reset(s);
  make();
  save(name + '.wav', 1.24);
}
cue('step', 0.088, () => {
  sweep(0, 0.06, 150, 61, 0.45);
  air(0, 0.064, 1.14, 0.46);
});
cue('coin', 0.2, () => {
  note(0, 88, 0.16, 0.41);
  note(0.047, 95, 0.15, 0.37);
});
cue('chime', 0.38, () => {
  note(0, 81, 0.35, 0.34);
  note(0.05, 88, 0.32, 0.29);
  note(0.12, 97, 0.23, 0.18);
});
cue('jump', 0.27, () => {
  air(0, 0.24, 1.3);
  sweep(0, 0.15, 230, 560, 0.21);
  note(0.09, 79, 0.18, 0.29);
});
cue('slide', 0.32, () => {
  sweep(0, 0.23, 280, 88, 0.14);
  air(0, 0.3, 1.35, 0.28);
  air(0.1, 0.18, 0.44, 0.47);
  note(0.13, 69, 0.18, 0.2, 'guitar');
});
cue('hit', 0.32, () => {
  sweep(0, 0.24, 200, 38, 0.78);
  air(0, 0.23, 3.2, 0.53);
  note(0.04, 45, 0.28, 0.53, 'brass');
});
cue('click', 0.116, () => {
  note(0, 77, 0.1, 0.44);
  note(0.022, 84, 0.09, 0.21);
});
cue('dash', 0.63, () => {
  air(0, 0.62, 1.74, 0.41);
  sweep(0.02, 0.32, 101, 431, 0.21);
  [69, 76, 81, 88].forEach((n, i) => note(i * 0.055, n, 0.24, 0.26, 'brass'));
});
cue('charge', 0.41, () => {
  [76, 81, 85, 88].forEach((n, i) => note(0.052 * i, n, 0.24, 0.34));
});
cue('win', 1.42, () => {
  [69, 73, 76, 81, 80, 81].forEach((n, i) => {
    note(i * 0.135, n, i < 5 ? 0.155 : 0.66, 0.43, 'brass');
    note(i * 0.135, n - 12, 0.38, 0.36);
  });
  air(0.66, 0.72, 0.78, 0.75);
});
cue('lose', 0.88, () => {
  [66, 64, 61, 57].forEach((n, i) => note(i * 0.112, n, 0.51, 0.36, 'guitar'));
});
cue('turn', 0.2, () => {
  air(0, 0.18, 0.8);
  note(0, 72, 0.15, 0.27);
  note(0.044, 77, 0.13, 0.28);
});

function score(name, speed, fast) {
  wrap = true;
  const beat = 60 / speed;
  reset(beat * 64);
  // Two answering phrases in A, played on plucked strings with a bell doubling the cadence.
  const chords = [
    [45, 61, 64, 68],
    [40, 59, 64, 68],
    [42, 61, 64, 69],
    [38, 57, 62, 66],
    [45, 61, 64, 69],
    [42, 61, 64, 69],
    [38, 57, 62, 66],
    [40, 59, 62, 68],
  ];
  const tune = [
    [76, 76, 73, 69, 71, 73],
    [71, 68, 71, 76, 80],
    [78, 76, 73, 69, 73, 76],
    [74, 73, 69, 66],
    [69, 73, 76, 81, 80, 76],
    [78, 73, 69, 73, 76],
    [74, 78, 81, 78, 76, 74],
    [71, 73, 74, 71, 68],
  ];
  for (let bar = 0; bar < 16; bar++) {
    const offset = bar * 4,
      [root, ...triad] = chords[bar % 8];
    for (let count = 0; count < 4; count++) {
      const a = beat * (offset + count);
      if (fast || count % 2 === 0)
        instrument(
          a,
          0.22,
          0.59,
          (t) => Math.sin(tau * (49 * t + 2.6 * (1 - Math.exp(-33 * t)))) * Math.exp(-17 * t),
        );
      if (count % 2) {
        air(a, 0.16, fast ? 1.44 : 1.03, 0.66);
        sweep(a, 0.075, 210, 145, 0.15);
      }
      if (fast) air(a + beat * 0.5, 0.085, 0.52, 0.74);
      if (fast && count === 3) air(a + beat * 0.75, 0.07, 0.57, 1);
      if (count % 2 === 0 || fast) note(a, root + (count === 2 ? 7 : 0), beat * 0.81, 0.35, 'bass');
      if (count % 2 === 0 || fast)
        triad.forEach((n, i) => note(a + beat * 0.49 + 0.007 * i, n, beat * 0.48, 0.14, 'guitar'));
      if (count === 3) note(a + beat * 0.49, root + 12, beat * 0.46, 0.2, 'bass');
    }
    const notes = tune[bar % 8];
    notes.forEach((n, i) => {
      const t = beat * (offset + [0, 0.75, 1.25, 1.97, 2.5, 3.33][i]);
      note(
        t,
        n + (bar >= 8 && i === 0 ? 12 : 0),
        beat * (i === notes.length - 1 ? 0.81 : 0.52),
        0.21,
        fast ? 'brass' : 'bell',
      );
      if (i === 2 || bar >= 8) note(t, n - 12, beat * 0.68, 0.15, 'guitar');
    });
  }
  save(name + '.mp3', 0.91);
}
score('plaza', 108, false);
score('pursuit', 144, true);
