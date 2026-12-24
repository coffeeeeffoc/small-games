// Separate permanent progress from replaceable downloads. Only read the old Web Storage keys.
export const legacyKeys = [
  'ciyu-progress',
  'ciyu-active-daily',
  'ciyu-daily-v1',
  'ciyu-active-mini',
  'ciyu-mini-v1',
  'ciyu-word-list',
  'ciyu-sound',
  'ciyu-catalog',
];
const readOld = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('ciyu-voyage', 1);
    const timeout = setTimeout(() => reject(new Error('存储打开超时')), 5000);
    req.onupgradeneeded = () => {
      for (const name of ['state', 'words', 'sound']) req.result.createObjectStore(name);
    };
    req.onsuccess = () => {
      clearTimeout(timeout);
      resolve(req.result);
    };
    req.onerror = req.onblocked = () => {
      clearTimeout(timeout);
      reject(new Error('存储不可用'));
    };
  });
}
function transaction(db, names, mode, work) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(names, mode);
    tx.onabort = () => reject(tx.error || new Error('存档已由另一页面更新，请刷新'));
    const stores = Object.fromEntries(names.map((n) => [n, tx.objectStore(n)]));
    try {
      const value = work(stores, tx);
      tx.oncomplete = () => resolve(value?.());
    } catch (e) {
      tx.abort();
      reject(e);
    }
  });
}
export async function openProgress() {
  let db,
    revision = 0,
    broken = false;
  const legacy = Object.fromEntries(legacyKeys.map((k) => [k, readOld(k)]));
  let saved = {},
    records = Object.create(null);
  try {
    db = await openDB();
    db.onversionchange = () => {
      broken = true;
      db.close();
    };
    await transaction(db, ['state', 'words'], 'readonly', ({ state, words }) => {
      state.openCursor().onsuccess = (e) => {
        const c = e.target.result;
        if (!c) return;
        if (legacyKeys.includes(c.key)) legacy[c.key] = c.value;
        else saved[c.key] = c.value;
        c.continue();
      };
      words.getAll().onsuccess = (e) => {
        for (const r of e.target.result) records[r.entry.word] = r;
      };
    });
    revision = saved.revision || 0;
  } catch {
    broken = true;
    saved = {};
    records = Object.create(null);
  }
  const storage = {
    saved,
    records,
    legacy,
    notice: broken ? '存储不可用，本次进度只在内存中保留' : '',
    putLegacy(key, value) {
      legacy[key] = value;
      if (broken) return Promise.resolve();
      return transaction(db, ['state'], 'readwrite', ({ state }, tx) => {
        state.put(value, key);
        // Submit now, before a navigation can abort the automatic commit task.
        tx.commit?.();
      }).catch(() => {
        storage.notice = '旧棋盘保存失败，当前仍可游玩';
      });
    },
    async commit(data, updates = [], retry = true) {
      if (broken) return false;
      try {
        await transaction(db, ['state', 'words'], 'readwrite', ({ state, words }, tx) => {
          const current = state.get('revision');
          current.onsuccess = () => {
            if ((current.result || 0) !== revision) {
              tx.abort();
              return;
            }
            try {
              for (const [key, v] of Object.entries(data)) state.put(v, key);
              for (const r of updates) words.put(r, r.entry.word);
              state.put(revision + 1, 'revision');
              tx.commit?.();
            } catch {
              tx.abort();
            }
          };
        });
        revision++;
        return true;
      } catch (error) {
        if (retry && error.name === 'QuotaExceededError') {
          // Only disposable pronunciation clips can be evicted to fund a progress write.
          try {
            await storage.clearSound();
            return storage.commit(data, updates, false);
          } catch {}
        }
        broken = true;
        storage.notice = error.message.includes('另一页面')
          ? error.message
          : '档案未写入，请检查剩余空间。本次仅在内存练习';
        return false;
      }
    },
    async sound(key, blob) {
      if (!db) throw new Error('未开启读音缓存');
      return transaction(db, ['sound'], blob ? 'readwrite' : 'readonly', ({ sound }) => {
        if (blob) {
          sound.put(blob, key);
          return;
        }
        const req = sound.get(key);
        return () => req.result;
      });
    },
    async saveReadings(pairs) {
      if (!db || broken) throw new Error('当前无法保存读音');
      return transaction(db, ['sound'], 'readwrite', ({ sound }) => {
        for (const [key, blob] of pairs) sound.put(blob, key);
      });
    },
    async voiceKeys() {
      if (!db || broken) throw new Error('当前无法保存读音');
      return transaction(db, ['sound'], 'readonly', ({ sound }) => {
        const req = sound.getAllKeys();
        return () => new Set(req.result);
      });
    },
    async clearSound() {
      if (db)
        await transaction(db, ['sound'], 'readwrite', ({ sound }) => {
          sound.clear();
        });
    },
    async info() {
      const size = await navigator.storage?.estimate?.().catch(() => null);
      const count = db
        ? await transaction(db, ['sound'], 'readonly', ({ sound }) => {
            const req = sound.count();
            return () => req.result;
          })
        : 0;
      return { size, count };
    },
    async persist() {
      try {
        return Boolean(await navigator.storage?.persist?.());
      } catch {
        return false;
      }
    },
  };
  return storage;
}
