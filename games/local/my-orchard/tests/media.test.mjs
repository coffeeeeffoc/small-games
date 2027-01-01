import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fresh, enterGarden } from '../creator/Orchard.ts';
import { SaveStore } from '../creator/SaveStore.ts';
import { gardenKey, journalKey } from '../creator/SaveMedia.ts';

function device() {
  const records = new Map(),
    files = new Map();
  const disk = {
    readFileSync(path, text) {
      assert.equal(text, 'utf8');
      if (!files.has(path)) throw Error('readFile:fail no such file');
      return files.get(path);
    },
    writeFileSync(path, value, text) {
      assert.equal(text, 'utf8');
      if (disk.full) throw Error('ENOSPC');
      files.set(path, disk.short ? value.slice(0, 55) : value);
    },
  };
  return {
    records,
    files,
    disk,
    env: { USER_DATA_PATH: 'host://user' },
    getFileSystemManager: () => disk,
    getStorageSync: (key) => records.get(key),
    setStorageSync: (key, value) => records.set(key, value),
    getStorageInfoSync() {
      return { currentSize: this.nearlyFull ? 10239 : 30, limitSize: 10240 };
    },
  };
}
const notes = JSON.stringify([{ text: '荷叶上的蜻蜓 🐾', city: 0, at: Date.now() }]);
const reopen = async (d) => {
  const store = new SaveStore(d);
  const garden = await store.open();
  assert(!store.failed);
  return { store, garden };
};

test('native file storage can exceed the legacy character ceiling with a full KV store, and rotates two slots per record', async () => {
  const dev = device();
  const old = fresh();
  old.coins = 412;
  dev.records.set(gardenKey, JSON.stringify(old));
  dev.nearlyFull = true;
  const { store, garden } = await reopen(dev);
  assert.equal(garden.coins, 412);
  for (let i = 0; i < 8; i++)
    assert(await store.write({ ...garden, coins: 100 + i, extra: 'A'.repeat(530 * 1024) }));
  await store.journal({ previous: '', next: notes });
  await store.journal({ previous: notes, next: '[]' });
  assert.equal(dev.files.size, 4);
  assert.equal(dev.records.get(gardenKey), JSON.stringify(old));
  assert.equal(dev.records.has(journalKey), false);
  assert.equal(dev.records.size, 2); // original KV and the file revision only
  const after = await reopen(dev);
  assert.equal(after.garden.coins, 107);
  assert.equal(await after.store.journal(), '[]');
});

test('a cold restart without file access recovers the latest balance and never resurrects deleted notes', async () => {
  const dev = device();
  const first = await reopen(dev);
  await first.store.write({ ...first.garden, coins: 217 });
  await first.store.journal({ previous: '', next: notes });
  await first.store.journal({ previous: notes, next: '[]' });
  const fs = dev.getFileSystemManager;
  dev.getFileSystemManager = undefined;
  const cold = await reopen(dev);
  assert.equal(cold.garden.coins, 217);
  assert.equal(await cold.store.journal(), '[]');
  assert([...dev.files.values()].every((row) => !row.includes('蜻蜓')));
  await cold.store.write({ ...cold.garden, coins: 332 });
  dev.getFileSystemManager = fs;
  assert.equal((await reopen(dev)).garden.coins, 332);
});

test('two native writers cannot spend the same balance in one event loop turn', async () => {
  const d = device(),
    a = await reopen(d),
    b = await reopen(d);
  const ok = await Promise.all([
    a.store.write({ ...a.garden, coins: 72 }),
    b.store.write({ ...b.garden, coins: 86 }),
  ]);
  assert.equal(ok.filter(Boolean).length, 1);
  assert(a.store.conflict || b.store.conflict);
  assert.equal((await reopen(d)).garden.coins, ok[0] ? 72 : 86);
});

test('a short write or full file system sends both records to KV, newest version wins after recovery', async () => {
  const dev = device();
  const { store, garden } = await reopen(dev);
  dev.disk.short = true;
  assert(await store.write({ ...garden, coins: 812 }));
  await store.journal({ previous: '', next: notes });
  assert(dev.records.has(gardenKey) && dev.records.has(journalKey));
  const next = await reopen(dev);
  assert.equal(next.garden.coins, 812);
  assert.equal(await next.store.journal(), notes);
  dev.disk.short = false;
  dev.nearlyFull = true;
  assert(await next.store.write({ ...garden, coins: 999 }));
  assert.equal(await next.store.journal({ previous: notes, next: '[]' }), '[]');
  dev.nearlyFull = false;
  dev.disk.full = true;
  const third = await reopen(dev);
  assert.equal(third.garden.coins, 999);
  assert.equal(await third.store.journal(), '[]');
  assert(await third.store.write({ ...garden, coins: 505 }));
  await third.store.journal({ previous: '[]', next: notes });
  const last = await reopen(dev);
  assert.equal(last.garden.coins, 505);
  assert.equal(await last.store.journal(), notes);
  assert.equal(await next.store.write(garden), false);
  assert(next.store.conflict);
  await assert.rejects(next.store.journal({ previous: '[]', next: '[]' }), /STALE_DIARY/);
});

test('interrupted second write plus low KV quota never evicts the previous garden or notebook', async () => {
  const dev = device();
  const { store, garden } = await reopen(dev);
  // No room to create a secondary record on the first commit.
  dev.nearlyFull = true;
  assert(await store.write({ ...garden, coins: 222 }));
  await store.journal({ previous: '', next: notes });
  dev.disk.short = true;
  assert.equal(await store.write({ ...garden, coins: 223 }), false);
  assert(store.full && !store.conflict);
  await assert.rejects(
    store.journal({ previous: notes, next: notes.replace('蜻蜓', '蝴蝶') }),
    /STORAGE_FULL/,
  );
  const last = await reopen(dev);
  assert.equal(last.garden.coins, 222);
  assert.equal(await last.store.journal(), notes);
  dev.disk.short = false;
  assert(await store.write({ ...garden, coins: 224 }));
  assert.equal((await reopen(dev)).garden.coins, 224);
});

test('a same-size overwrite still works in an existing KV slot with little remaining quota', async () => {
  const d = device(),
    a = await reopen(d);
  assert(await a.store.write({ ...a.garden, coins: 222 }));
  d.disk.short = d.nearlyFull = true;
  assert(await a.store.write({ ...a.garden, coins: 223 }));
  assert.equal((await reopen(d)).garden.coins, 223);
});

test('temporarily unavailable file API, stale second instance and independent notebook access', async () => {
  const dev = device();
  const fs = dev.getFileSystemManager;
  dev.getFileSystemManager = () => {
    throw Error('unavailable');
  };
  const { store, garden } = await reopen(dev);
  assert(await store.write({ ...garden, coins: 232 }));
  await store.journal({ previous: '', next: notes });
  dev.getFileSystemManager = fs;
  const other = await reopen(dev);
  assert.equal(other.garden.coins, 232);
  assert.equal(await other.store.journal(), notes);
  assert(await other.store.write({ ...garden, coins: 444 }));
  const stale = await reopen(dev);
  const clip = dev.disk.readFileSync;
  dev.disk.readFileSync = () => {
    throw Error('permission denied');
  };
  assert(await other.store.write({ ...garden, coins: 999 }));
  dev.disk.readFileSync = clip;
  assert.equal((await reopen(dev)).garden.coins, 999);
  assert.equal(await stale.store.write(garden), false);
  assert(stale.store.conflict);
});

test('a stale KV balance cannot overwrite a larger second garden on a cold start without file access', async () => {
  const dev = device(),
    fs = dev.getFileSystemManager;
  const { store } = await reopen(dev);
  const s = fresh();
  s.coins = 3000;
  assert(enterGarden(s, 0, 'visit'));
  assert(await store.write(s));
  const old = dev.records.get(gardenKey);
  dev.nearlyFull = true;
  assert(enterGarden(s, 1, 'coins'));
  s.version = 3;
  s.lot.pieces.push({ k: 24, x: 7, z: 9, r: 0, c: 0 });
  s.lot.drying = [{ kind: 2, rack: 0, until: s.now + 80000 }];
  assert(await store.write(s));
  assert.equal(dev.records.get(gardenKey), old);
  dev.getFileSystemManager = undefined;
  dev.nearlyFull = false;
  const blocked = new SaveStore(dev);
  await blocked.open();
  assert(blocked.failed && blocked.newerOnDisk && !blocked.volatile);
  assert.equal(await blocked.write(fresh()), false);
  dev.getFileSystemManager = fs;
  const cold = await reopen(dev);
  assert.equal(cold.garden.coins, 1800);
  assert.equal(cold.garden.climate.city, 1);
  assert.deepEqual(cold.garden.lot, s.lot);
  assert(await cold.store.write(cold.garden));
  dev.getFileSystemManager = undefined;
  assert.equal((await reopen(dev)).garden.coins, 1800);
});

test('a denied KV read cannot reopen an older file as writable after a coin purchase', async () => {
  const d = device(),
    s = fresh();
  s.coins = 3000;
  assert(enterGarden(s, 0, 'visit'));
  const { store } = await reopen(d);
  assert(await store.write(s));
  d.disk.full = true;
  assert(enterGarden(s, 1, 'coins'));
  assert(await store.write(s));
  d.disk.full = false;
  const read = d.getStorageSync;
  d.getStorageSync = () => {
    throw Error('offline');
  };
  const locked = new SaveStore(d);
  const guest = await locked.open();
  assert(locked.failed && locked.newerOnDisk);
  d.getStorageSync = read;
  assert.equal(await locked.write(guest), false);
  const next = await locked.open();
  assert(!locked.failed && !locked.newerOnDisk);
  assert.equal(next.coins, 1800);
  assert.equal(next.climate.city, 1);
});
test('a failed second boot cannot overwrite the successful boot using the old write permission', async () => {
  const d = device(),
    s = fresh();
  s.coins = 3200;
  assert(enterGarden(s, 0, 'visit') && enterGarden(s, 2, 'coins'));
  const { store } = await reopen(d);
  assert(await store.write(s));
  const disk = d.disk.readFileSync,
    kv = d.getStorageSync;
  d.disk.readFileSync = d.getStorageSync = () => {
    throw Error('offline');
  };
  const guest = await store.open();
  assert(store.failed && guest.welcome);
  d.disk.readFileSync = disk;
  d.getStorageSync = kv;
  assert(!(await store.write(guest)));
  assert.equal((await reopen(d)).garden.climate.city, 2);
  assert.equal((await store.open()).coins, 2000);
  assert(!store.failed);
});
test('a late KV fallback yields to a newer file written during the asynchronous quota check', async () => {
  const d = device(),
    first = await reopen(d),
    other = await reopen(d);
  let resume, wait;
  const called = new Promise((resolve) => {
    wait = resolve;
  });
  const info = d.getStorageInfoSync;
  d.getStorageInfoSync = undefined;
  d.getStorageInfo = ({ success }) => {
    resume = () => success({ limitSize: 10240, currentSize: 30 });
    wait();
  };
  d.disk.full = true;
  const slow = first.store.write({ ...first.garden, coins: 1520 });
  await called;
  d.disk.full = false;
  d.nearlyFull = true;
  d.getStorageInfoSync = info;
  assert(await other.store.write({ ...other.garden, coins: 461 }));
  resume();
  assert.equal(await slow, false);
  assert(first.store.conflict);
  assert.equal((await reopen(d)).garden.coins, 461);
});
