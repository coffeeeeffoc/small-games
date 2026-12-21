import test from 'node:test';
import assert from 'node:assert/strict';
import { Harbor, reason } from '../assets/scripts/Harbor.ts';
import { Duel } from '../assets/scripts/Duel.ts';
import { VERSION } from '../assets/scripts/core/cases.ts';
import { createRun } from '../assets/scripts/core/simulation.ts';
import { checkpoint } from '../assets/scripts/core/race.ts';

const failure = (code) => Object.assign(new Error(code), { code });
const reject = (code) => async () => {
  throw failure(code);
};
function fixture() {
  const cache = new Map();
  const harbor = new Harbor(
    {
      read: (key) => cache.get(key),
      write: async (key, value) => cache.set(key, value),
    },
    () => {},
  );
  const discarded = [];
  const owner = 'caller';
  const api = {
    savedOwner: () => ({ playerId: owner }),
    discardRun: (id) => discarded.push(id),
    startRun: async () => ({ id: 'next' }),
  };
  Object.assign(harbor, { online: true, owner, scope: 'fixture|caller', api });
  const room = {
    game: 'chase-thief',
    code: 'ABCD01234567',
    version: VERSION,
    you: 0,
    status: 'waiting',
    players: [{ id: owner }, { id: 'runner-2' }],
    serverNow: 1000,
    startedAt: 1000,
    seq: 0,
    state: { lanes: [0, 1].map(() => checkpoint(createRun({ mode: 'race', seed: 34 }))) },
  };
  return { harbor, api, room, cache, discarded };
}

test('cancelled campaign receipt retires once, transient failures keep the replay', async () => {
  const { harbor, api, cache, discarded } = fixture();
  const key = harbor.key('clear');
  const pending = { id: 'old', level: 1, batches: [] };
  harbor.pending = pending;
  cache.set(key, pending);
  for (const code of ['NETWORK_ERROR', 'GAME_DISABLED', 'RUN_AHEAD_OF_TIME']) {
    api.getRun = reject(code);
    await assert.rejects(harbor.verify(), { code });
    assert.equal(harbor.pending, pending);
    assert.equal(cache.get(key), pending);
    assert.deepEqual(discarded, []);
  }
  api.getRun = reject('GAME_CANCELLED');
  await assert.rejects(harbor.launch(1), { code: 'GAME_CANCELLED' });
  assert.equal(harbor.pending, null);
  assert.equal(cache.get(key), null);
  assert.deepEqual(discarded, ['old']);
  assert.equal(harbor.syncMessage, reason(failure('GAME_CANCELLED')));
  assert.equal((await harbor.launch(1)).id, 'next');
});

test('expired invitation, removed player and disabled-era seat no longer block a new game', async () => {
  for (const code of [
    'INVITATION_NOT_FOUND',
    'NOT_A_MEMBER',
    'GAME_CANCELLED',
    'RULE_VERSION_CHANGED',
    'ROOM_NOT_FOUND',
  ]) {
    const { harbor, room, api, cache } = fixture();
    await harbor.adopt(room);
    harbor.returning = room.code;
    harbor.room = null;
    api.getRoom = reject(code);
    await assert.rejects(harbor.operate('recover'), { code });
    assert.equal(harbor.returning, null);
    assert.equal(cache.get(harbor.key('seat')), null);
    assert.equal((await harbor.launch(1)).id, 'next');
  }
});

test('room polling cannot erase a newer seat when late failures arrive', async () => {
  const { harbor, room, api, cache } = fixture();
  await harbor.adopt(room);
  api.getRoom = reject('NETWORK_ERROR');
  await assert.rejects(harbor.sync(room.code), { code: 'NETWORK_ERROR' });
  assert.equal(cache.get(harbor.key('seat')), room.code);
  let cancel;
  api.getRoom = () =>
    new Promise((_, no) => {
      cancel = no;
    });
  const pending = harbor.sync(room.code);
  await harbor.forget();
  const next = { ...room, code: 'ABCD99999999' };
  await harbor.adopt(next);
  cancel(failure('INVITATION_NOT_FOUND'));
  await pending;
  assert.equal(harbor.room.code, next.code);
  assert.equal(cache.get(harbor.key('seat')), next.code);
  api.getRoom = async () => ({ ...next, version: 'old' });
  await assert.rejects(harbor.sync(next.code), { code: 'RULE_VERSION_CHANGED' });
  assert.equal(harbor.room, null);
  assert.equal(cache.get(harbor.key('seat')), null);
});

test('an expired live race ends immediately without creating an endless reconnect prompt', async () => {
  const { harbor, room, api, cache } = fixture();
  await harbor.adopt({ ...room, status: 'playing' });
  const race = new Duel(harbor);
  api.getRoom = reject('NETWORK_ERROR');
  await race.sync();
  assert(race.uncertain && !race.done);
  assert.equal(cache.get(harbor.key('seat')), room.code);
  api.getRoom = reject('GAME_CANCELLED');
  await race.sync();
  race.tick([]);
  assert(race.done && race.stopped && !race.sending);
  assert.equal(race.message, reason(failure('GAME_CANCELLED')));
  assert.equal(cache.get(harbor.key('seat')), null);
  assert.equal(harbor.returning, null);
  assert.equal((await harbor.launch(1)).id, 'next');
});

test('browsing a locked district preserves the chapter and never changes the playable selection', async () => {
  const { menuAction, preparePage } = await import('../assets/scripts/Menus.ts');
  const g = {
    screen: 'cases',
    page: { id: 'cases', tab: 0 },
    harbor: { online: false, unlocked: 5 },
    selected: 4,
    progress: { seen: ['cases'] },
    say() {},
    persist() {},
  };
  menuAction(g, 'tab:1');
  assert.equal(g.page.tab, 1);
  menuAction(g, 'case:8');
  preparePage(g, true);
  assert.equal(g.page.tab, 1);
  assert.equal(g.selected, 4);
  menuAction(g, 'tab:0');
  assert.equal(g.selected, 4);
  g.harbor.unlocked = 9;
  menuAction(g, 'tab:1');
  assert.equal(g.selected, 7);
  menuAction(g, 'case:9');
  assert.equal(g.selected, 9);
});
