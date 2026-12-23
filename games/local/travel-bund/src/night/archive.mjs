import { places, missions, clamp } from './trail.mjs';

export const uid = () =>
  globalThis.crypto?.randomUUID?.() ||
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const n = Math.floor(Math.random() * 16);
    return (c === 'x' ? n : (n & 3) | 8).toString(16);
  });
export const copy = (value) => JSON.parse(JSON.stringify(value));
const conflict = () => Object.assign(Error('存档已更新，请刷新'), { code: 'CONFLICT' });
const transient = () => {
  const cache = new Map();
  return {
    temporary: true,
    read: async (key) => cache.get(key),
    async write(key, value, version) {
      const row = cache.get(key);
      if (version !== undefined && version !== (row?.version ?? null)) throw conflict();
      const next = { value: copy(value), version: uid() };
      cache.set(key, next);
      return next;
    },
  };
};
export function nativeStore(wx) {
  const id = (k) => 'travel-bund:2:' + k;
  try {
    wx.getStorageSync(id('city'));
  } catch {
    return transient();
  }
  return {
    async read(k) {
      return wx.getStorageSync(id(k)) || null;
    },
    async remove(k) {
      wx.removeStorageSync(id(k));
    },
    async write(k, value, expected) {
      const prev = wx.getStorageSync(id(k));
      if (expected !== undefined && (prev?.version ?? null) !== expected) throw conflict();
      const next = { value, version: uid() };
      wx.setStorageSync(id(k), next);
      return next;
    },
  };
}

export async function webStore() {
  try {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open('travel-bund', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('night');
      req.onsuccess = () => resolve(req.result);
      req.onerror = req.onblocked = () => reject(req.error);
    });
    function access(key, value, expected, remove = false) {
      return new Promise((resolve, reject) => {
        const writing = value !== undefined || remove;
        const tx = db.transaction('night', writing ? 'readwrite' : 'readonly');
        const bucket = tx.objectStore('night'),
          query = bucket.get(key);
        let row, err;
        query.onsuccess = () => {
          row = query.result;
          if (!writing) return;
          if (expected !== undefined && (row?.version ?? null) !== expected) {
            err = conflict();
            tx.abort();
            return;
          }
          if (remove) {
            bucket.delete(key);
            return;
          }
          row = { value, version: uid() };
          bucket.put(row, key);
        };
        tx.oncomplete = () => resolve(row);
        tx.onabort = () => reject(err || tx.error);
      });
    }
    return {
      read: (key) => access(key),
      write: access,
      remove: (key) => access(key, undefined, undefined, true),
      close: () => db.close(),
    };
  } catch {
    return transient();
  }
}

// The synchronous identity reader is refreshed on each request. Token changes
// are committed by CAS so a second tab can't overwrite a newer sign-in.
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
      const row = await storage.read(k);
      raw = row?.value ?? null;
      if (raw !== expected) return false;
      try {
        await storage.write(k, value, row?.version ?? null);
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

function list(value) {
  return Array.isArray(value)
    ? value.filter((x) => typeof x === 'string' && x.length < 80).slice(0, 256)
    : [];
}
export function passport(raw, reduced = false) {
  const settings = {
    music: true,
    sound: true,
    buzz: true,
    steady: reduced,
    directions: true,
    sensitivity: 1,
    guide: true,
    detail: 'auto',
  };
  for (const k in settings)
    if (typeof raw?.settings?.[k] === typeof settings[k]) settings[k] = raw.settings[k];
  if (![0.72, 1, 1.34].includes(settings.sensitivity)) settings.sensitivity = 1;
  if (!['auto', 'high', 'low'].includes(settings.detail)) settings.detail = 'auto';
  const best = {};
  for (const { id } of missions) {
    const row = raw?.best?.[id];
    if (row && Number.isInteger(row.score) && Number.isInteger(row.tick) && row.tick > 0)
      best[id] = { score: clamp(row.score, 0, 10000), tick: clamp(row.tick, 1, 28800) };
  }
  return {
    version: 3,
    settings,
    best,
    seen: list(raw?.seen),
    read: list(raw?.read),
    echoes: [...new Set(list(raw?.echoes).filter((k) => Object.hasOwn(places, k)))],
    stamps: [...new Set(list(raw?.stamps).filter((k) => Object.hasOwn(places, k)))],
    name: typeof raw?.name === 'string' ? raw.name.slice(0, 16) : '漫游旅人',
    local: raw?.local,
  };
}
export async function journal(storage, reduced, report) {
  let row = await storage.read('city').catch(() => null);
  // Keep purchased equipment and messages. Photo records are never interpreted
  // as new mission scores or overwritten.
  const previous = row ? null : (await storage.read('album').catch(() => null))?.value;
  const data = passport(
    row?.value ||
      (previous && {
        settings: previous.settings,
        local: previous.local,
        read: previous.read,
        name: previous.name,
      }),
    reduced,
  );
  let blocked = storage.temporary,
    writing = Promise.resolve();
  return {
    data,
    get temporary() {
      return blocked;
    },
    write() {
      if (blocked) return writing;
      const value = copy(data);
      writing = writing.then(async () => {
        if (blocked) return;
        try {
          row = await storage.write('city', value, row?.version ?? null);
        } catch (e) {
          blocked = true;
          report(
            e.code === 'CONFLICT'
              ? '另一个窗口更新了档案，请刷新后继续'
              : '存档写入失败，本次进度只在内存保留',
          );
        }
      });
      return writing;
    },
    async close() {
      await writing;
      storage.close?.();
    },
  };
}
