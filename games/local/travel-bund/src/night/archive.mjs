import { places, rolls, clamp } from './trail.mjs';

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
    wx.getStorageSync(id('album'));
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

const legacyNames = {
  'clock-tower': 'customs',
  'stone-dome': 'dome',
  'green-roof': 'peace',
  'pearl-skyline': 'pearl',
  'customs-house': 'customs',
  'hsbc-building': 'dome',
  'peace-hotel': 'peace',
  'broadway-mansions': 'hotel',
  'shanghai-tower': 'tower',
  'jin-mao-tower': 'jinmao',
  'world-financial-center': 'financial',
  'oriental-pearl': 'pearl',
  'waibaidu-bridge': 'bridge',
};
function list(value) {
  return Array.isArray(value)
    ? value.filter((x) => typeof x === 'string' && x.length < 80).slice(0, 256)
    : [];
}
export function legacy(get) {
  const read = (k) => {
    try {
      return JSON.parse(get('travel-bund.' + k + '.v1'));
    } catch {
      return null;
    }
  };
  const hunts = read('photo-hunts');
  const visited = list(read('visits')),
    moments = list(read('moments'));
  return {
    visited,
    moments,
    stamps: [
      ...new Set(
        [...visited, ...list(hunts?.completed || hunts?.passed || hunts)]
          .map((k) => legacyNames[k])
          .filter(Boolean),
      ),
    ],
  };
}
export function album(raw, old = {}, reduced = false) {
  const settings = {
    music: true,
    sound: true,
    buzz: true,
    steady: reduced,
    grid: false,
    sensitivity: 1,
    guide: true,
    detail: 'auto',
  };
  for (const k in settings)
    if (typeof raw?.settings?.[k] === typeof settings[k]) settings[k] = raw.settings[k];
  if (![0.72, 1, 1.34].includes(settings.sensitivity)) settings.sensitivity = 1;
  if (!['auto', 'high', 'low'].includes(settings.detail)) settings.detail = 'auto';
  const best = {};
  for (const { id } of rolls) {
    const row = raw?.best?.[id];
    if (row && Number.isInteger(row.score) && Number.isInteger(row.tick) && row.tick > 0)
      best[id] = { score: clamp(row.score, 0, 10000), tick: clamp(row.tick, 1, 14400) };
  }
  return {
    version: 2,
    settings,
    best,
    seen: list(raw?.seen),
    read: list(raw?.read),
    secrets: [...new Set(list(raw?.secrets).filter((id) => /^[0-3]$/.test(id)))],
    stamps: list(raw?.stamps || old.stamps).filter((k) => Object.hasOwn(places, k)),
    visited: list(raw?.visited || old.visited),
    moments: list(raw?.moments || old.moments),
    name: typeof raw?.name === 'string' ? raw.name.slice(0, 16) : '弄堂旅人',
    photos: list(raw?.photos).slice(-12),
    local: raw?.local,
  };
}
export async function journal(storage, old, reduced, report) {
  let row = await storage.read('album').catch(() => null);
  const data = album(row?.value, old, reduced);
  let blocked = storage.temporary,
    writing = Promise.resolve();
  // The displayed list can include pending / in-memory shots. Only move the
  // durable cursor after both the JPEG and the versioned album have been saved.
  let prints = data.photos.slice();
  const erase = async (id) => {
    try {
      await storage.remove('print:' + id);
    } catch {
      /* A failed cleanup must never roll back a committed album. */
    }
  };
  function enqueue(stamp, print) {
    if (blocked) return writing;
    const value = copy(data);
    writing = writing.then(async () => {
      if (blocked) return;
      if (stamp) {
        try {
          await storage.write('print:' + stamp, print, null);
        } catch {
          report('照片未写入设备，仅保留在本次漫游');
          return;
        }
      }
      const next = stamp ? [...prints, stamp].slice(-12) : prints;
      value.photos = next;
      try {
        row = await storage.write('album', value, row?.version ?? null);
      } catch (e) {
        if (stamp) await erase(stamp);
        blocked = true;
        report(
          e.code === 'CONFLICT'
            ? '另一窗口已保存，请刷新后继续'
            : '存档写入失败，本次进度只在内存保留',
        );
        return;
      }
      const outdated = stamp && prints.length === 12 ? prints[0] : null;
      prints = next;
      if (outdated) await erase(outdated);
    });
    return writing;
  }
  return {
    data,
    get temporary() {
      return blocked;
    },
    write: () => enqueue(),
    storePrint: (id, print) => enqueue(id, print),
    async close() {
      await writing;
      storage.close?.();
    },
  };
}
