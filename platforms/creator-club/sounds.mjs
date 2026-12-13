import path from 'node:path';
import { writeFile } from 'node:fs/promises';

// Deterministic short, original cues. The chip, the street and the wood board
// each have a different register and decay. No browser AudioContext required.
export async function createSounds(dir, game) {
  const wood = game === 'xiangqi-five',
    street = game === 'cops-robbers-realtime';
  const scale = wood ? 0.8 : street ? 1.25 : 1;
  const sounds = {
    tap: [620],
    move: [392, 528],
    good: [659, 784, 988],
    win: [523, 659, 784, 1046, 1318],
    fail: [440, 370, 294],
    coin: [988, 1318],
  };
  for (const [name, notes] of Object.entries(sounds)) {
    const rate = 22050,
      step = name === 'win' || name === 'fail' ? 0.095 : 0.054;
    const duration = notes.length <= 2 ? 0.18 : 0.34;
    const count = Math.round((step * (notes.length - 1) + duration) * rate);
    const wave = Buffer.alloc(44 + count * 2);
    wave.write('RIFF', 0);
    wave.writeUInt32LE(wave.length - 8, 4);
    wave.write('WAVEfmt ', 8);
    for (const [pos, value] of [
      [16, 16],
      [24, rate],
      [28, rate * 2],
      [40, count * 2],
    ])
      wave.writeUInt32LE(value, pos);
    for (const [pos, value] of [
      [20, 1],
      [22, 1],
      [32, 2],
      [34, 16],
    ])
      wave.writeUInt16LE(value, pos);
    wave.write('data', 36);
    for (let i = 0; i < count; i++) {
      let signal = 0;
      notes.forEach((note, index) => {
        const t = i / rate - step * index;
        if (t < 0 || t >= duration) return;
        const a = t * note * scale * 2 * Math.PI;
        const env =
          Math.min(1, 500 * t) *
          Math.exp((-(wood ? 7 : 5) * t) / duration) *
          Math.min(1, (duration - t) * 150);
        signal +=
          env * (Math.sin(a) + 0.19 * Math.sin(a * (wood ? 3.3 : 2)) + 0.08 * Math.sin(a * 4.2));
      });
      wave.writeInt16LE(Math.round(9600 * signal), 44 + i * 2);
    }
    await writeFile(path.join(dir, name + '.wav'), wave);
  }
}
