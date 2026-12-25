import test from 'node:test';
import assert from 'node:assert/strict';
import { Harbor, reason } from '../assets/scripts/Harbor.ts';
import { Duel } from '../assets/scripts/Duel.ts';
import { VERSION } from '../assets/scripts/core/cases.ts';
import { createRun } from '../assets/scripts/core/simulation.ts';
import { checkpoint } from '../assets/scripts/core/race.ts';
import { campaignSave } from './campaign-save.mjs';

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

test('an explicit service closure keeps the device ledger, while a transport failure remains retryable', async () => {
  const { harbor, api, cache } = fixture();
  Object.assign(harbor, { online: false, owner: '', scope: '', configured: true });
  Object.assign(api, {
    session: async () => ({ playerId: 'caller' }),
    metadata: async () => ({ versions: { multiplayer: VERSION } }),
  });
  const wallet = harbor.wallet,
    book = harbor.book;
  for (const code of ['GAME_DISABLED', 'GAME_UNAVAILABLE']) {
    api.club = reject(code);
    await harbor.connect();
    assert.equal(harbor.serviceClosed, true);
    assert.equal(harbor.online, false);
    assert.equal(harbor.connecting, false);
    assert.equal(harbor.owner, '');
    assert.equal(harbor.wallet, wallet);
    assert.equal(harbor.book, book);
    assert.equal(cache.size, 0);
  }
  api.club = reject('NETWORK_ERROR');
  await assert.rejects(harbor.connect(), { code: 'NETWORK_ERROR' });
  assert.equal(harbor.serviceClosed, false);
  assert.equal(harbor.online, false);
  assert.equal(harbor.connecting, false);
});

test('active campaign batches reach the server in sequence and a lost reply can be replayed',async ()=>{
  const {harbor, api}=fixture();
  const requests=[];
  api.appendFrames=async data=>{
    requests.push(structuredClone(data));
    if(requests.length===1) throw failure('NETWORK_ERROR');
  };
  api.cancelRun=async()=>{};
  const log=await harbor.launch(1);
  const play=async ()=>{
    for(let i=0;i<1100;i++) log.input([],1);
    await new Promise(resolve=>setImmediate(resolve));
  };
  await play();
  assert.equal(requests.length,0);
  await play();
  await play();
  assert.deepEqual(requests.map(r=>r.seq),[1,1,2]);
  assert.deepEqual(requests[0],requests[1]);
  harbor.cancel(log);
  await play();
  assert.equal(requests.length,3);
});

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

test('a restored local campaign cannot unlock unconfirmed online chapters', async () => {
  for (const [clears, unlocked] of [
    [4, 5],
    [8, 9],
    [18, 18],
  ]) {
    const records = await campaignSave(clears);
    const harbor = new Harbor({ read: (key) => records.get(key) }, () => {});
    assert.equal(harbor.unlocked, unlocked);
    harbor.online = true;
    assert.equal(harbor.unlocked, 1);
    harbor.confirmed = 6;
    assert.equal(harbor.unlocked, 7);
    harbor.online = false;
    assert.equal(harbor.unlocked, unlocked);
  }
});
