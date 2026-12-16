import { FRIENDS, VOICES } from '../assets/scripts/Companions.ts';

// Score and foley written for this game. Render once before importing the Creator project.
// A soft attack/release on every note avoids clicks and leaves room for the character.
const tau = 2 * Math.PI;
function envelope(t, d, a = 0.025, r = 0.05) {
  return Math.max(0, Math.min(1, t / a, (d - t) / r));
}
function track(duration, render, rate = 16000) {
  const n = Math.round(rate * duration);
  const wave = new Float32Array(n);
  let seed = 113;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296 - 0.5;
  const mix = (start, d, amp, sample, wrap = false) => {
    const end = Math.floor(d * rate),
      offset = Math.round(start * rate);
    for (let i = 0; i < end && (wrap || offset + i < n); i++) {
      const t = i / rate;
      wave[(offset + i) % n] += amp * sample(t, t / d, random);
    }
  };
  const chime = (start, f, d = 0.65, v = 0.63, wrap = false) => {
    mix(
      start,
      d,
      v,
      (t, u) => {
        const phase = t * f * tau;
        return (
          envelope(t, d, 0.006, d * 0.32) *
          Math.exp(-4.5 * u) *
          (0.85 * Math.sin(phase) +
            0.11 * Math.sin(phase * 2.003) +
            0.11 * Math.sin(phase * 3.027) * Math.exp(-9 * u) +
            0.12 * Math.sin(phase * 0.5))
        );
      },
      wrap,
    );
  };
  render({ chime, mix });
  const b = Buffer.alloc(44 + n * 2);
  b.write('RIFF');
  b.writeUInt32LE(b.length - 8, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(2 * rate, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(30000 * Math.tanh(wave[i])), 44 + 2 * i);
  return b;
}

function call(kind, pitch) {
  const syllables = {
    greet: [
      [0, 0.16, 416, 618, 0.14],
      [0.184, 0.27, 562, 431, 0.3],
    ],
    laugh: [
      [0, 0.11, 628, 432, 0.68],
      [0.135, 0.12, 688, 516, 0.64],
      [0.284, 0.178, 611, 394, 0.46],
    ],
    whimper: [
      [0, 0.28, 517, 386, 0.33],
      [0.327, 0.334, 482, 331, 0.2],
    ],
    sigh: [[0, 0.62, 445, 255, 0.16]],
  }[kind];
  if (!syllables) throw new Error('No voice for ' + kind);
  const last = syllables.at(-1);
  return track(last[0] + last[1] + 0.02, ({ mix }) => {
    for (const [start, d, f0, f1, vowel] of syllables) {
      let noise = 0;
      mix(start, d, 0.68, (t, u, random) => {
        const cry = kind === 'whimper',
          breath = kind === 'sigh';
        const vibrato = (cry ? 0.51 : 0.14) * Math.sin(t * tau * (cry ? 12 : 8));
        const note = pitch * (t * f0 + 0.5 * t * u * (f1 - f0) + 1.4 * Math.sin(u * Math.PI));
        const p = tau * note + vibrato;
        noise = 0.65 * noise + 0.35 * random();
        const voiced =
          Math.sin(p) +
          vowel * Math.sin(2 * p - 0.34) +
          0.24 * Math.sin(3 * p + 0.2) +
          0.078 * Math.sin(4 * p);
        const shape =
          envelope(t, d, d * 0.19, d * 0.45) *
          (1 - 0.21 * u) *
          (cry ? 1 + 0.16 * Math.sin(68 * t) : 1);
        return shape * ((breath ? 0.55 * (1 - u) : 0.78) * voiced + (breath ? 1.5 : 0.21) * noise);
      });
    }
  });
}

export function sounds() {
  const clips = {
    pass: track(0.23, ({ chime }) => chime(0, 988, 0.225, 0.45)),
    perfect: track(0.44, ({ chime }) => {
      chime(0, 1046, 0.37);
      chime(0.06, 1568, 0.38, 0.31);
    }),
    brake: track(0.46, ({ chime }) => {
      chime(0, 659, 0.46);
      chime(0.066, 494, 0.36, 0.4);
    }),
    bounce: track(0.166, ({ mix }) =>
      mix(
        0,
        0.159,
        0.56,
        (t, u) => Math.sin(tau * t * (253 + 117 * u)) * envelope(t, 0.159, 0.011, 0.108),
      ),
    ),
    tap: track(0.104, ({ chime }) => chime(0.001, 784, 0.103, 0.27)),
    lost: track(0.45, ({ chime }) => {
      chime(0, 392, 0.37, 0.42);
      chime(0.112, 293.67, 0.326, 0.36);
    }),
    won: track(0.95, ({ chime }) =>
      [523, 659, 784, 1046].forEach((f, i) => chime(i * 0.12, f, 0.588, 0.51)),
    ),
    gift: track(0.68, ({ chime }) =>
      [659, 881, 1319].forEach((f, i) => chime(i * 0.072, f, 0.518, 0.46)),
    ),
    spin: track(1.8, ({ chime }) => {
      for (let i = 0; i < 12; i++)
        chime(0.03 + i * 0.058 + 0.006 * i * i, 740 + 61 * (i % 4), 0.15, 0.232);
      chime(1.49, 1174, 0.3, 0.46);
    }),
    wind: track(2, ({ mix }) => {
      let n = 0;
      mix(0, 2, 1.65, (t, u, random) => {
        n = n * 0.94 + random() * 0.06;
        return n * envelope(t, 2, 0.16, 0.19) * (0.75 + 0.25 * Math.sin(t * tau));
      });
    }),
    music: track(
      16,
      ({ chime }) => {
        const melody = [
          [0, 76],
          [0.5, 79],
          [1, 83],
          [1.75, 81],
          [2, 79],
          [3.25, 74],
          [4, 76],
          [5, 72],
          [5.75, 74],
          [6, 76],
          [7, 79],
          [8, 81],
          [8.5, 84],
          [9, 83],
          [9.75, 79],
          [10, 76],
          [11.5, 72],
          [12, 74],
          [13, 71],
          [13.5, 69],
          [14, 67],
        ];
        const hz = (m) => 440 * 2 ** ((m - 69) / 12);
        for (const [t, m] of melody) {
          chime(t, hz(m), 1.77, 0.41, true);
          chime(t + 0.31, hz(m) * 0.998, 1.9, 0.075, true);
        }
        [48, 47, 45, 43, 41, 40, 38, 43].forEach((m, i) => {
          chime(i * 2, hz(m), 2.86, 0.28, true);
          chime(i * 2 + 0.74, hz(m + 7), 2.21, 0.15, true);
          chime(i * 2 + 1.24, hz(m + 12), 1.62, 0.19, true);
        });
      },
      12000,
    ),
  };
  for (const actor of FRIENDS)
    for (const kind of VOICES) clips[kind + '-' + actor.row] = call(kind, actor.voice);
  return clips;
}
