import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as engine from '../engine.mjs';
import { LEVELS } from '../levels.mjs';
import { readProgress, recordWin } from '../progress.mjs';
const src = stripTypeScriptTypes(
  (await readFile(new URL('../assets/scripts/Race.ts', import.meta.url), 'utf8'))
    .replace(/^import .*$/gm, '')
    .replaceAll('export class', 'class'),
  { mode: 'transform' },
);
const { Ghost, Race } = new Function(
  ...Object.keys(engine),
  'LEVELS',
  src + ';return {Ghost,Race};',
)(...Object.values(engine), LEVELS);

test('projection is bounded during loss, rejects reordered samples and eases back to a newer trajectory', () => {
  const g = new Ghost();
  const first = engine.createGame(LEVELS[2]);
  g.accept(first);
  g.update(0.08);
  assert.ok(g.pose.y < first.y);
  for (let i = 0; i < 75; i++) g.update(0.02);
  assert.ok(Math.abs(g.sim.elapsed - 0.35) < 1e-6);
  const y = g.pose.y;
  g.accept({ ...first, y: y + 28, v: 0, elapsed: 0.8, brakeLeft: 0.8 });
  g.accept({ ...first, y: 900, elapsed: 0.3 });
  assert.equal(g.pose.y, y);
  g.update(0.016);
  assert.ok(g.pose.y > y && g.pose.y < y + 28);
  for (let i = 0; i < 50; i++) g.update(0.016);
  assert.ok(Math.abs(g.pose.y - y - 28) < 0.02);
  assert.equal(first.elapsed, 0);
});
test('a dropped acknowledgment retries exactly once with identical frames before refreshing a closed room', async () => {
  const packets = [];
  const race = new Race(
    {
      roomAction: async ({ body }) => {
        packets.push(body);
        throw Object.assign(Error(), {
          code: packets.length === 1 ? 'SERVICE_UNAVAILABLE' : 'MATCH_CLOSED',
        });
      },
      getRoom: async () => ({ status: 'abandoned', version: 'tower-race-v1' }),
    },
    () => {},
  );
  race.room = { code: 'test', seq: 3 };
  race.launch({});
  race.record({ rotation: 0.3 }, 0);
  race.record({}, 1);
  await race.request('sync');
  race.record({}, 1);
  await race.request('sync');
  race.record({}, 1);
  await race.request('sync');
  assert.equal(packets.length, 2);
  assert.deepEqual(packets[0], {
    seq: 4,
    action: { frames: [{ input: { rotation: 0.3 }, ticks: 1 }] },
  });
  assert.deepEqual(packets[0], packets[1]);
  assert.equal(race.result, '房间已关闭');
});
test('cloud jump requires falling, consumes a charge and is restored by three centered gates', () => {
  const s = engine.createGame(LEVELS[0]);
  assert.equal(engine.leap(s), false);
  engine.step(s, 0.37);
  assert.equal(engine.leap(s), true);
  assert.ok(s.v < 0);
  assert.equal(engine.leap(s), false);
  engine.rotate(s, Math.PI / 2);
  for (let i = 0; i < 400 && s.bells < 3; i++) engine.step(s, 1 / 120);
  assert.equal(s.bells, 3);
  assert.equal(s.leapReady, true);
});
test('the new course has independent time and stars, retaining the classic time', () => {
  const p = readProgress(null);
  for (const [elapsed, stars] of [
    [5, undefined],
    [29, 3],
    [22, 2],
  ])
    recordWin(p, 0, LEVELS[0].id, { elapsed, stars, brakesUsed: 0, maxStreak: 5 });
  assert.deepEqual(p.best[LEVELS[0].id], {
    classicTime: 5,
    elapsed: 22,
    stars: 3,
    brakesUsed: 0,
    maxStreak: 5,
  });
});
