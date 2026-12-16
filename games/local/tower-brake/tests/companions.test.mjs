import test from 'node:test';
import { sounds } from '../scripts/lullaby.mjs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  FRIENDS,
  ACTIONS,
  actionIds,
  samplePose,
  homePerformance,
  outcome,
  flightPerformance,
  companion,
  scarfColor,
  EMOTES,
  STAGES,
  VOICES,
} from '../assets/scripts/Companions.ts';
const read = (file) => readFile(new URL('../' + file, import.meta.url), 'utf8');

test('every character has the complete performance contract and a unique illustrated portrait row', async () => {
  assert.ok(FRIENDS.length >= 4);
  assert.equal(new Set(FRIENDS.map((f) => f.id)).size, FRIENDS.length);
  assert.equal(new Set(FRIENDS.map((f) => f.row)).size, FRIENDS.length);
  assert.equal(FRIENDS[0].price, 0);
  const sheet = await readFile(new URL('../assets/resources/portraits.png', import.meta.url));
  const cols = EMOTES.length,
    rows = sheet.readUInt32BE(20) / (sheet.readUInt32BE(16) / cols);
  assert.equal(
    FRIENDS.length,
    rows,
    'supply a complete new strip of portraits when adding a friend',
  );
  const doc = await read('docs/design/dream/characters.md');
  for (const key of [...actionIds, ...STAGES, ...VOICES, ...EMOTES])
    assert.ok(doc.includes(key), 'document ' + key);
  for (const f of FRIENDS) {
    assert.ok(doc.includes(f.name));
    assert.ok(f.row >= 0 && f.row < rows && Number.isInteger(f.row));
    for (const key of Object.keys(FRIENDS[0])) assert.notEqual(f[key], undefined, f.id + '.' + key);
    if (f !== FRIENDS[0]) assert.ok(f.price >= 6000);
    assert.ok(
      f.id && f.bio && f.name && f.greeting && f.voice > 0 && f.pace > 0 && ACTIONS[f.favorite],
    );
    for (const color of [f.fur, f.paw, f.scarf, scarfColor(f.id, 'ice'), scarfColor(f.id, 'amber')])
      assert.match(color, /^#[\da-f]{6}$/i);
    assert.equal(companion(f.id), f);
    const demonstrated = new Set();
    for (const act of actionIds) {
      for (const reduced of [false, true]) {
        for (let i = 0; i < 64; i++) {
          const pose = samplePose(act, i / 20, reduced, f.pace);
          assert.ok(Object.values(pose).every(Number.isFinite), f.id + ' ' + act);
          if (reduced)
            assert.equal(
              Math.abs(pose.x) + Math.abs(pose.y) + Math.abs(pose.roll) + Math.abs(pose.twinkle),
              0,
            );
          if (!reduced && i === 5) demonstrated.add(JSON.stringify(pose));
        }
      }
    }
    assert.ok(demonstrated.size >= 23, 'distinct silhouettes and expressions');
    const idle = new Set(Array.from({ length: 80 }, (_, i) => homePerformance(i, f.id).act));
    for (const a of ['hello', 'idle', 'waddle', 'hop', 'wink', 'peek', 'clap', f.favorite])
      assert.ok(idle.has(a), a);
  }
});
test('wince, tears and recovery give way to calm; landing, kick and braking win over ordinary flight', () => {
  const s = Object.freeze({ v: 380, brakeLeft: 0, status: 'playing' });
  assert.deepEqual(
    [0, 0.48, 1.5, 2.6, 4, 6].map((t) => outcome(t, false)),
    ['ouch', 'sob', 'cry', 'sob', 'sigh', 'idle'],
  );
  assert.equal(outcome(1, false, true), 'sigh');
  assert.equal(outcome(0, true), 'cheer');
  assert.equal(flightPerformance(s, 0.1, '', 0), 'crouch');
  assert.equal(flightPerformance(s, 0, 'bounce', 0.1), 'land');
  assert.equal(flightPerformance(s, 0, 'shield-hit', 0.2), 'guard');
  assert.equal(flightPerformance(s, 0, 'leap', 0.1), 'kick');
  assert.equal(flightPerformance(s, 0, 'perfect', 0.13), 'bell');
  assert.equal(flightPerformance({ ...s, brakeLeft: 0.1 }, 0, 'perfect', 0), 'hover');
  assert.equal(flightPerformance(s, 0, 'perfect', 0.4), 'dive');
});

test('the imported music box, bells and per-character vocal cues match the score, are audible and leave headroom', async () => {
  const clips = sounds(),
    ids = new Set();
  for (const f of FRIENDS)
    for (const key of VOICES) {
      const clip = clips[key + '-' + f.row];
      assert.ok(clip);
      ids.add(createHash('sha256').update(clip).digest('hex'));
    }
  assert.equal(ids.size, FRIENDS.length * VOICES.length);
  assert.ok(clips.music && clips.pass && clips.perfect && clips.gift);
  for (const [name, bytes] of Object.entries(clips)) {
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.readUInt16LE(34), 16);
    assert.equal(bytes.length - 44, bytes.readUInt32LE(40));
    let peak = 0;
    for (let i = 44; i < bytes.length; i += 2)
      peak = Math.max(peak, Math.abs(bytes.readInt16LE(i)));
    assert.ok(peak > 80 && peak <= 30000, name);
    const imported = await readFile(
      new URL('../assets/resources/' + name + '.wav', import.meta.url),
    );
    assert.equal(bytes.equals(imported), true, name + ' regeneration differs');
  }
});
