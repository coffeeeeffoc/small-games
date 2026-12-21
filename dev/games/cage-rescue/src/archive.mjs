import { createLocalHost } from './host.mjs';
import { readProgress } from './progress.mjs';
import { newWallet } from '../wallet.mjs';

export const copy = (x) => JSON.parse(JSON.stringify(x));
export const uuid = () =>
  globalThis.crypto?.randomUUID?.() ||
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const n = (Math.random() * 16) | 0;
    return (c === 'x' ? n : (n & 3) | 8).toString(16);
  });
const conflict = () => Object.assign(new Error('存档已更新'), { code: 'CONFLICT' });

export function nativeArchive(wx) {
  return {
    async read(key) {
      return wx.getStorageSync('cage-rescue:2:' + key) || null;
    },
    async write(key, value, expected) {
      const id = 'cage-rescue:2:' + key;
      if (expected !== undefined && (wx.getStorageSync(id)?.version ?? null) !== expected)
        throw conflict();
      const next = { version: uuid(), value };
      wx.setStorageSync(id, next);
      return next;
    },
  };
}

export async function webArchive() {
  let db;
  try {
    db = await new Promise((ok, fail) => {
      const request = indexedDB.open('cage-rescue', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('archive');
      request.onsuccess = () => ok(request.result);
      request.onerror = request.onblocked = () => fail(request.error);
    });
  } catch {
    const storage = createLocalHost(null).storage;
    storage.transient = true;
    return storage;
  }
  const access = (key, value, expected) =>
    new Promise((ok, fail) => {
      const writing = value !== undefined;
      const tx = db.transaction('archive', writing ? 'readwrite' : 'readonly');
      const store = tx.objectStore('archive');
      const query = store.get(key);
      let result, err;
      query.onsuccess = () => {
        result = query.result ?? null;
        if (!writing) return;
        if (expected !== undefined && (result?.version ?? null) !== expected) {
          err = conflict();
          tx.abort();
          return;
        }
        result = { value, version: uuid() };
        store.put(result, key);
      };
      tx.oncomplete = () => ok(result);
      tx.onabort = () => fail(err || tx.error);
    });
  return { read: (key) => access(key), write: access, close: () => db.close() };
}

// One read-only bridge for pre-2.0 browser saves. No identity or balance is imported.
export function oldProgress() {
  try {
    return JSON.parse(globalThis.localStorage?.getItem('cage-rescue:host:progress') || 'null')
      ?.value;
  } catch {
    return null;
  }
}
export function identityCache(storage) {
  let key,
    raw = null;
  return {
    getItem(k) {
      key = k;
      return raw;
    },
    async refresh() {
      if (key) raw = (await storage.read(key))?.value ?? null;
    },
    async compareAndSet(k, expected, value) {
      key = k;
      const prev = await storage.read(k);
      raw = prev?.value ?? null;
      if (raw !== expected) return false;
      try {
        await storage.write(k, value, prev?.version ?? null);
        raw = value;
        return true;
      } catch {
        await this.refresh();
        if (raw !== expected) return false;
        throw Object.assign(Error(), { code: 'STORAGE_UNAVAILABLE' });
      }
    },
  };
}

function readWallet(wallet) {
  return wallet &&
    Array.isArray(wallet.receipts) &&
    Array.isArray(wallet.owned) &&
    Number.isFinite(wallet.balance)
    ? { ...newWallet(), ...wallet }
    : newWallet();
}

export function flightLog(data, legacy, reduce) {
  const progress = readProgress(data?.progress || legacy);
  const settings = {
    music: true,
    sound: progress.sound,
    vibration: true,
    reduce: !!reduce,
    guide: true,
    sensitivity: 1,
  };
  for (const k in settings)
    if (typeof data?.settings?.[k] === typeof settings[k]) settings[k] = data.settings[k];
  if (![0.75, 1, 1.3].includes(settings.sensitivity)) settings.sensitivity = 1;
  return {
    progress,
    settings,
    high: data?.high || {},
    stars: data?.stars || {},
    name: data?.name || '见习飞行员',
    steps: (data?.guideVersion === 2 && data.steps) || {},
    guideVersion: 2,
    read: data?.read || [],
    room: data?.room || '',
    localWins: data?.localWins || 0,
    wallet: readWallet(data?.wallet),
    ...(data?.localWallet ? { localWallet: readWallet(data.localWallet) } : {}),
  };
}
export class Logbook {
  constructor(platform, notice) {
    this.platform = platform;
    this.storage = platform.storage;
    this.notice = notice;
    this.queue = Promise.resolve();
    this.revisions = new Map();
  }
  async open(owner, first = false) {
    const prefix = this.platform.authority || 'local';
    const key = 'flight:' + prefix + ':' + (owner || 'guest');
    if (this.key === key) return;
    await this.queue;
    let file, legacy;
    try {
      file = await this.storage.read(key);
      if (!file && first) {
        const migration = await this.storage.read('2.0-import');
        if (!migration) {
          legacy = (await this.storage.read('progress'))?.value || this.platform.legacy;
          if (legacy) {
            const initial = flightLog(null, legacy, this.platform.reduce);
            file = await this.storage.write(key, initial, null);
            await this.storage.write('2.0-import', key, null);
          }
        }
      }
    } catch {
      this.problem();
    }
    this.revisions.set(key, file?.version ?? null);
    this.key = key;
    this.data = flightLog(file?.value, legacy, this.platform.reduce);
    if (this.storage.transient) this.problem();
  }
  problem(e) {
    if (!this.warned)
      this.notice(
        e?.code === 'CONFLICT'
          ? '另一个窗口已更新进度，请重新进入'
          : '本机无法保存，进度仅在本次有效',
      );
    this.warned = true;
  }
  save() {
    const key = this.key,
      snapshot = copy(this.data);
    this.queue = this.queue.then(async () => {
      try {
        const file = await this.storage.write(key, snapshot, this.revisions.get(key));
        this.revisions.set(key, file.version);
      } catch (e) {
        this.problem(e);
      }
    });
    return this.queue;
  }
}
