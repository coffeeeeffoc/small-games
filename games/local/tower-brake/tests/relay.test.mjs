import assert from 'node:assert/strict';
import test from 'node:test';
import { invitedRoom, Relay, RELAY_LIMIT } from '../assets/scripts/Relay.ts';

test('only the bounded public room code is actionable', () => {
  const code = 'FEABCD987654';
  assert.equal(invitedRoom(code), code);
  for (const v of [
    code + '&dev=1',
    code.toLowerCase(),
    code + '0',
    123456789123,
    null,
    undefined,
    '',
  ])
    assert.equal(invitedRoom(v), '');
});
test('same-device runs have independent characters and a score that only compares finished legs', () => {
  const turn = { status: 'playing', totalFloors: 14, bells: 3, elapsed: 15 };
  const duel = new Relay('lili');
  assert.equal(duel.record(turn), false);
  assert.equal(duel.record({ ...turn, elapsed: RELAY_LIMIT }), true);
  assert.equal(duel.winner, undefined);
  duel.change(['lili', 'tuantuan']);
  assert.equal(duel.actor, 'tuantuan');
  assert.equal(duel.record({ ...turn, status: 'lost', bells: 4 }), true);
  assert.equal(duel.winner, 2);
  assert.equal(duel.turns[0].actor, 'lili');
  assert.equal(duel.record({ ...turn, status: 'won' }), false);
  for (const [a, b, win] of [
    [16, 15, 2],
    [13.55, 15, 1],
    [14, 14, 0],
  ]) {
    const r = new Relay('lili');
    for (const elapsed of [a, b]) r.record({ ...turn, status: 'won', elapsed });
    assert.equal(r.winner, win);
  }
});
