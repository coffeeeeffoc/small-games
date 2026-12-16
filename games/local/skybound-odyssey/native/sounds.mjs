// Native audio fallback for hosts without a complete Web Audio graph. All
// tones are original and generated at build time, in a small PCM bank.
import path from 'node:path';
import { writeFile } from 'node:fs/promises';
const rate = 22050;
function render(duration, notes) {
  const count = Math.round(duration * rate);
  const pcm = new Float32Array(count),
    out = Buffer.alloc(44 + count * 2);
  out.write('RIFF', 0);
  out.writeUInt32LE(out.length - 8, 4);
  out.write('WAVEfmt ', 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write('data', 36);
  out.writeUInt32LE(count * 2, 40);
  for (const [at, pitch, length, volume] of notes) {
    const f = 2 * Math.PI * 440 * 2 ** ((pitch - 69) / 12);
    for (let i = 0; i < rate * length; i++) {
      const t = i / rate,
        x = t * f;
      const env = Math.min(1, t * 86, (length - t) * 12) * Math.exp((-5 * t) / length);
      pcm[(Math.round(at * rate) + i) % count] +=
        volume * env * (Math.sin(x) + 0.16 * Math.sin(x * 1.999) + 0.06 * Math.sin(x * 3.01));
    }
  }
  for (let i = 0; i < count; i++)
    out.writeInt16LE(Math.round(Math.tanh(pcm[i]) * 28500), 44 + 2 * i);
  return out;
}
export async function sounds(dir) {
  const song = [];
  const step = 0.298;
  for (let bar = 0; bar < 8; bar++) {
    const root = [50, 45, 47, 43, 50, 52, 47, 45][bar],
      at = step * 8 * bar;
    for (const note of [0, 7, 14]) song.push([at, root + note, 3.6, 0.098]);
    for (let i = 0; i < 8; i++) {
      const k = [12, 19, 24, 21, 26, 19, 21, 14][(i + bar) % 8],
        t = at + i * step;
      song.push([t, root + k, 1.26, 0.078], [t + 0.35, root + k + 12, 1.16, 0.027]);
    }
  }
  await writeFile(path.join(dir, 'theme.wav'), render(step * 64, song));
  for (const [name, pitches] of Object.entries({
    jump: [74, 81, 86],
    lift: [83, 90],
    hit: [38, 32],
    ring: [74, 81, 86, 90],
    tired: [63, 56],
    star: [86],
    chime: [93, 98],
    tap: [69, 81],
    fail: [69, 65, 57],
    cross: [81, 88],
    complete: [62, 69, 74, 78, 81, 86],
  })) {
    const length = name === 'complete' ? 1.9 : name === 'lift' ? 0.66 : 0.4;
    const notes = pitches.map((n, i) => [i * (name === 'lift' ? 0.15 : 0.058), n, length, 0.24]);
    await writeFile(
      path.join(dir, name + '.wav'),
      render(notes[notes.length - 1][0] + length + 0.01, notes),
    );
  }
}
