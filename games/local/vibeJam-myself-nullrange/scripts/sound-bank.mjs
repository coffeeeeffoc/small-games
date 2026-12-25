import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';

export const cues = [
  'shoot',
  'hit',
  'kill',
  'damage',
  'pickup',
  'missile',
  'scan',
  'won',
  'lost',
  'wind',
];
export function readCue(name) {
  assert(cues.includes(name));
  const wav = readFileSync(new URL('../art/sounds/' + name + '.wav', import.meta.url));
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 36, 40), 'data');
  assert.equal(wav.readUInt32LE(40), wav.length - 44);
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 22050);
  assert.equal(wav.readUInt16LE(34), 16);
  let energy = 0,
    peak = 0;
  for (let i = 44; i < wav.length; i += 2) {
    const sample = wav.readInt16LE(i) / 32768;
    peak = Math.max(peak, Math.abs(sample));
    energy += sample * sample;
  }
  return { wav, peak, rms: Math.sqrt((energy * 2) / (wav.length - 44)) };
}

export async function writeSoundBank(directory) {
  await mkdir(directory, { recursive: true });
  for (const name of cues) await writeFile(path.join(directory, name + '.wav'), readCue(name).wav);
}
