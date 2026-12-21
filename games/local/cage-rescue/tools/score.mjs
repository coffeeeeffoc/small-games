// Recreate the original score and effects using Node + FFmpeg. No external samples.
// Run with "node tools/score.mjs". Both hosts play the same finished assets.
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root = fileURLToPath(new URL('../sounds/', import.meta.url));
mkdirSync(root, { recursive: true });
const hz = 32000,
  tau = 2 * Math.PI;
let out,
  seed = 718233;
const freq = (n) => 440 * 2 ** ((n - 69) / 12);
const noise = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 2147483648 - 1;
function begin(length) {
  out = new Float32Array(Math.round(length * hz));
}
function tone(at, len, note, vol, kind = 'vibe', bend = 0) {
  const f = freq(note),
    start = Math.round(at * hz);
  let phase = 0,
    air = 0,
    prev = 0;
  for (let i = 0; i < len * hz; i++) {
    const t = i / hz,
      k = t / len;
    phase += (tau * f * 2 ** ((bend * k) / 12)) / hz;
    const s = Math.sin(phase),
      second = Math.sin(phase * 2.002),
      third = Math.sin(phase * 3.004);
    const hiss = noise();
    air = air * 0.86 + hiss * 0.14;
    let v,
      decay = 4.6,
      attack = 0.003;
    switch (kind) {
      case 'bell':
        v =
          s +
          0.32 * second +
          0.23 * Math.sin(phase * 2.76) * Math.exp(-t * 15) +
          0.15 * Math.sin(phase * 4.08);
        break;
      case 'pluck':
        v = s + 0.35 * second + 0.16 * third + 0.07 * Math.sin(phase * 4);
        decay = 5.8;
        break;
      case 'reed':
        v = s + 0.2 * second + 0.16 * third + 0.12 * air;
        decay = 1.85;
        attack = 0.029;
        break;
      case 'kick':
        v = Math.sin(phase + Math.sin(phase * 0.35) * 1.55 * Math.exp(-t * 35));
        decay = 6;
        break;
      case 'snare':
        v = (hiss - prev) * 0.46 + air * 0.6 + 0.19 * s;
        decay = 7;
        break;
      case 'hat':
        v = (hiss - prev) * 0.33;
        decay = 6;
        break;
      case 'air':
        v = air * 2 * Math.sin(k * Math.PI) + s * 0.13;
        decay = 1.8;
        attack = 0.04;
        break;
      case 'crack':
        v = air * 0.9 + hiss * 0.35 + 0.45 * s + Math.sin(phase * 1.67) * 0.32;
        decay = 8;
        break;
      default:
        v = s + 0.27 * Math.sin(phase * 3.93) * Math.exp(-t * 25) + 0.12 * second;
        break;
    }
    prev = hiss;
    const sample = v * vol * Math.min(1, t / attack, (1 - k) * 23) * Math.exp(-k * decay);
    const p = (start + i) % out.length;
    out[p] += sample;
    if (!['snare', 'hat', 'kick'].includes(kind)) {
      out[(p + 2784) % out.length] += sample * 0.095;
      out[(p + 5333) % out.length] += sample * 0.048;
    }
  }
}
function emit(name, level = 1) {
  const pcm = Buffer.alloc(out.length * 2);
  for (let i = 0; i < out.length; i++)
    pcm.writeInt16LE(Math.round(Math.tanh(out[i] * level) * 30400), i * 2);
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
      String(hz),
      '-ac',
      '1',
      '-i',
      '-',
      '-c:a',
      'libmp3lame',
      '-b:a',
      name === 'flight' ? '96k' : '64k',
      '-map_metadata',
      '-1',
      root + name + '.mp3',
    ],
    { input: pcm, windowsHide: true },
  );
}
// A sixteen-bar round in D major. Answering bells and a syncopated string ostinato.
const beat = 60 / 132;
begin(beat * 64);
const melody = [
  [74, 78, 81, 85, 83, 81, 78, null],
  [76, null, 81, 78, 76, 73, 69, null],
  [71, 74, 78, 81, 78, null, 76, 74],
  [73, 74, 76, null, 81, null, 76, null],
  [79, 81, 83, 86, 83, 81, 79, 76],
  [78, null, 74, null, 69, 74, 78, null],
  [76, 79, 83, null, 81, 79, 76, 74],
  [73, null, 69, 73, 76, 78, 81, null],
  [86, null, 81, 78, 83, 81, 78, 74],
  [76, 78, 81, null, 85, null, 81, 78],
  [83, null, 78, 74, 81, 78, 74, 71],
  [73, 76, 81, 83, 85, 81, 76, null],
  [79, null, 83, 86, 88, null, 86, 83],
  [81, null, 78, 76, 74, null, 78, 81],
  [79, 76, 73, 69, 76, null, 81, 79],
  [78, 74, 69, 73, 74, null, null, 69],
];
const chords = [
  [50, 57, 62, 66],
  [49, 57, 61, 64],
  [47, 54, 59, 62],
  [45, 52, 57, 61],
  [43, 50, 55, 59],
  [42, 50, 54, 57],
  [40, 47, 52, 55],
  [45, 52, 57, 61],
];
for (let bar = 0; bar < 16; bar++) {
  const ch = chords[bar % 8];
  for (let eighth = 0; eighth < 8; eighth++) {
    const at = (bar * 4 + eighth * 0.5) * beat;
    const n = melody[bar][eighth];
    if (n) {
      tone(at, 0.41, n, 0.17, 'vibe');
      if (!(eighth % 2)) tone(at, 0.48, n - 12, 0.144, 'reed');
    }
    tone(at, 0.27, ch[[1, 2, 3, 2, 1, 3, 2, 3][eighth]] + 12, 0.076, 'pluck');
    if ([0, 3, 4, 6].includes(eighth))
      tone(at, 0.5, ch[eighth === 3 || eighth === 6 ? 1 : 0] - 12, 0.23, 'pluck');
    if (eighth % 4 === 0) tone(at, 0.23, 43, 0.28, 'kick', -20);
    if (eighth % 4 === 2) tone(at, 0.18, 55, 0.15, 'snare');
    if (eighth % 2 === 1) tone(at, 0.085, 90, 0.064, 'hat');
  }
}
emit('flight', 1.22);
const singles = {
  tap: [77, 0.115, 'pluck', -3],
  wall: [83, 0.09, 'vibe', -4],
  metal: [85, 0.28, 'bell', -1],
  bounce: [69, 0.17, 'vibe', 7],
  wood: [62, 0.15, 'pluck', -4],
  drop: [66, 0.41, 'vibe', -19],
  chute: [71, 0.3, 'air', -4],
  launch: [61, 0.31, 'air', 24],
  slow: [81, 0.64, 'air', -19],
};
for (const [id, [n, len, kind, bend]] of Object.entries(singles)) {
  begin(len + 0.19);
  tone(0, len, n, id === 'tap' ? 0.33 : 0.53, kind, bend);
  if (id === 'launch' || id === 'bounce') tone(0.005, 0.16, 51, 0.48, 'kick', -12);
  emit(id);
}
const motifs = {
  center: [76, 83],
  charge: [74, 78, 81, 86],
  bolt: [62, 69, 76, 81, 88],
  break: [78, 86, 93],
  coin: [83, 90],
  chime: [86, 93, 98],
  spin: [69, 74, 78, 81, 83, 85, 86],
  rescue1: [74, 78, 81],
  rescue2: [78, 81, 86],
  rescue3: [81, 86, 90],
  rescue4: [86, 90, 93],
  win: [74, 78, 81, 86, 81, 86, 90, 93],
  lose: [76, 73, 69, 62],
};
for (const [id, notes] of Object.entries(motifs)) {
  const spacing = { bolt: 0.026, break: 0.037, win: 0.104, lose: 0.14, spin: 0.1 }[id] || 0.063;
  const len = spacing * notes.length + 0.68;
  begin(len);
  notes.forEach((n, i) => tone(spacing * i, 0.41, n, 0.32, id === 'lose' ? 'pluck' : 'bell'));
  if (id === 'win' || id === 'lose')
    notes.forEach((n, i) => tone(spacing * i, 0.53, n - 12, 0.24, 'reed'));
  if (id === 'break' || id === 'bolt') {
    tone(0, 0.34, 48, 0.7, 'crack', -14);
    tone(0.064, 0.27, 56, 0.33, 'crack', 3);
    tone(0, 0.27, 47, 0.76, 'kick', -20);
    if (id === 'bolt') tone(0, 0.47, 66, 0.87, 'air', 24);
  }
  emit(id);
}
