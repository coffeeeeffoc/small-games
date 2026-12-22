import path from 'node:path';
import { writeFile } from 'node:fs/promises';

// Modal resonances plus a short noise transient. The stick rings briefly,
// the porcelain holds its high partials, and the cannon falls in pitch.
const rate = 16000;
const tau = Math.PI * 2;
function clip(duration) {
  const n = Math.round(duration * rate);
  const data = new Float32Array(n);
  let seed = 32097;
  function add(start, freq, seconds, volume, kind = 'stone') {
    const count = Math.floor(seconds * rate);
    let low = 0;
    for (let i = 0; i < count; i++) {
      const t = i / rate,
        p = i / count,
        a = tau * t * freq;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      low += 0.145 * (noise - low);
      const attack = Math.min(1, t * (kind === 'flute' ? 18 : kind === 'brush' ? 30 : 920));
      const decay = Math.exp(-(kind === 'flute' ? 1.65 : kind === 'glass' ? 4 : 6) * p);
      const envelope = attack * decay * Math.min(1, (1 - p) * 25);
      let value;
      switch (kind) {
        case 'brush':
          // A short scrape of grit, with the brighter edge passing first.
          value = 1.7 * low + noise * (0.97 - 0.43 * p);
          break;
        case 'pad':
          value = Math.sin(a * (1 - 0.24 * p)) * 0.8 + Math.sin(1.61 * a) * 0.27 + low * 1.4;
          break;
        case 'wood':
          value =
            0.86 * Math.sin(a) +
            0.43 * Math.sin(a * 2.37) +
            0.29 * Math.sin(a * 4.72) +
            noise * 0.18;
          break;
        case 'glass':
          value = Math.sin(a) + 0.32 * Math.sin(2.67 * a) + 0.13 * Math.sin(a * 3.79);
          break;
        case 'flute': {
          const vibrato = 0.21 * Math.sin(33 * t) * Math.min(1, t * 8);
          value = Math.sin(a + vibrato) + 0.09 * Math.sin(a * 2 + vibrato) + low * 0.11;
          break;
        }
        case 'pluck':
          value =
            Math.sin(a + 0.42 * (1 - Math.exp(-50 * t))) +
            0.25 * Math.sin(2.012 * a) +
            Math.sin(3.027 * a) * 0.31 * Math.exp(-p * 9);
          break;
        case 'blast':
          value = 2.1 * low + Math.sin(a * (1 - 0.45 * p)) * 0.71 + Math.sin(a * 1.67) * 0.2;
          break;
        case 'bird':
          value = Math.sin(a * (0.72 + 0.43 * p) + 0.5 * Math.sin(102 * t));
          break;
        default:
          value =
            0.75 * Math.sin(a) +
            0.52 * Math.sin(a * 1.59) +
            0.26 * Math.sin(a * 2.78) +
            noise * 0.44 * Math.exp(-p * 9);
      }
      const index = (Math.round(rate * start) + i) % n;
      data[index] += envelope * value * volume;
    }
  }
  async function save(dir, name) {
    const a = Buffer.alloc(44 + n * 2);
    a.write('RIFF');
    a.writeUInt32LE(a.length - 8, 4);
    a.write('WAVEfmt ', 8);
    for (const [k, v] of [
      [16, 16],
      [24, rate],
      [28, rate * 2],
      [40, n * 2],
    ])
      a.writeUInt32LE(v, k);
    for (const [k, v] of [
      [20, 1],
      [22, 1],
      [32, 2],
      [34, 16],
    ])
      a.writeUInt16LE(v, k);
    a.write('data', 36);
    for (let i = 0; i < n; i++) a.writeInt16LE(Math.round(Math.tanh(data[i]) * 29300), 44 + i * 2);
    await writeFile(path.join(dir, name + '.wav'), a);
  }
  return { add, save };
}
export async function courtyardSounds(directory) {
  const cues = {
    tap: ['wood', 0.093, 0.03, 720],
    move: ['stone', 0.14, 0.018, 425, 780],
    good: ['pluck', 0.33, 0.072, 523, 784, 1175],
    win: ['glass', 0.47, 0.135, 523, 659, 784, 880, 1046, 1568],
    fail: ['pluck', 0.47, 0.19, 587, 523, 392],
    coin: ['glass', 0.32, 0.093, 1384, 1960],
    wood: ['wood', 0.155, 0.028, 252, 397],
    chime: ['glass', 0.51, 0.034, 1066, 1599],
    boom: ['blast', 0.48, 0.072, 117, 75],
    earth: ['pad', 0.135, 0.028, 153, 263],
    porcelain: ['glass', 0.275, 0.013, 831, 1371],
    marble: ['glass', 0.179, 0.039, 1568, 1319],
    button: ['wood', 0.084, 0.02, 532, 817],
    leaf: ['brush', 0.298, 0.128, 0, 0],
    brass: ['glass', 0.382, 0.021, 1318, 2070],
    seeds: ['stone', 0.079, 0.046, 748, 643, 812, 690, 949, 885],
    hop: ['pluck', 0.21, 0.042, 660, 989],
    fish: ['glass', 0.16, 0.07, 698, 880],
    hill: ['wood', 0.15, 0.089, 380, 481, 639],
    tick: ['wood', 0.107, 0.03, 1235],
    start: ['pluck', 0.39, 0.114, 392, 523, 659, 784],
    match: ['glass', 0.29, 0.067, 659, 784, 880, 1046, 1318],
  };
  for (const [name, [kind, life, gap, ...notes]] of Object.entries(cues)) {
    const out = clip(life + (notes.length - 1) * gap);
    notes.forEach((freq, i) =>
      out.add(i * gap, freq, life, name === 'tick' ? 0.3 : name === 'brass' ? 0.42 : 0.67, kind),
    );
    await out.save(directory, name);
  }
  // Impulses are baked into a single cue. The last contact lines up with
  // the 275 ms landing, without timers outliving a scene or a paused game.
  const paw = clip(0.47);
  paw.add(0, 204, 0.14, 0.64, 'pad');
  paw.add(0.064, 0, 0.17, 0.24, 'brush');
  paw.add(0.232, 158, 0.22, 0.86, 'pad');
  paw.add(0.251, 372, 0.133, 0.33, 'wood');
  await paw.save(directory, 'paw');
  const hoof = clip(0.54);
  hoof.add(0, 398, 0.075, 0.48, 'wood');
  hoof.add(0.078, 510, 0.09, 0.47, 'wood');
  hoof.add(0.206, 289, 0.14, 0.53, 'wood');
  hoof.add(0.259, 1319, 0.278, 0.28, 'glass');
  await hoof.save(directory, 'hoof');
  const leap = clip(0.59);
  leap.add(0, 227, 0.126, 0.73, 'wood');
  leap.add(0.049, 0, 0.26, 0.48, 'brush');
  leap.add(0.082, 392, 0.208, 0.45, 'pluck');
  leap.add(0.181, 523, 0.23, 0.5, 'pluck');
  leap.add(0.253, 161, 0.226, 0.76, 'pad');
  leap.add(0.275, 784, 0.31, 0.6, 'glass');
  await leap.save(directory, 'leap');
  // Four call-and-response phrases in a pentatonic scale, with answering birds.
  const beat = 0.241,
    melody = clip(64 * beat);
  const tones = [392, 440, 523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const song = [
    2,
    3,
    4,
    null,
    5,
    4,
    3,
    null,
    2,
    null,
    1,
    2,
    0,
    null,
    null,
    null,
    1,
    2,
    3,
    null,
    4,
    5,
    4,
    3,
    2,
    null,
    null,
    null,
    0,
    1,
    0,
    null,
    4,
    5,
    6,
    null,
    5,
    4,
    5,
    null,
    6,
    5,
    4,
    2,
    3,
    null,
    null,
    null,
    2,
    3,
    4,
    null,
    1,
    2,
    3,
    null,
    0,
    null,
    1,
    null,
    2,
    null,
    null,
    null,
  ];
  song.forEach((n, i) => {
    if (n === null) return;
    const flute = i >= 16 && i < 46;
    melody.add(
      i * beat,
      tones[n],
      flute ? 0.37 : 0.7,
      flute ? 0.34 : 0.47,
      flute ? 'flute' : 'pluck',
    );
    melody.add(i * beat + 0.215, tones[n], 0.52, 0.06, 'pluck');
  });
  for (let i = 0; i < 16; i++) {
    const root = [2, 0, 1, 0, 1, 0, 2, 0][i % 8];
    melody.add(i * 4 * beat, tones[root] / 2, 0.85, 0.31, 'pluck');
    melody.add((i * 4 + 2) * beat, tones[root + 2] / 2, 0.58, 0.18, 'pluck');
  }
  for (const n of [13.15, 13.77, 47, 47.64, 62]) melody.add(n * beat, 1810, 0.126, 0.11, 'bird');
  await melody.save(directory, 'summer');
}
