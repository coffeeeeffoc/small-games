// Synchronous reads serve the existing engine. Identity changes and purchases
// have a separate commit barrier so an in-memory edit is never a receipt.
(() => {
  const cache = new Map();
  let database = null,
    pending = Promise.resolve(),
    failed = false;
  const legacy = (key) => {
    if (
      !key.startsWith('competition-session-v3:') &&
      !/^tetracube\.(?:save|progress|best|settings)\.v1$/.test(key)
    )
      return null;
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const read = (key) => (cache.has(key) ? cache.get(key) : legacy(key));
  const transact = (mode, fn) =>
    new Promise((resolve, reject) => {
      if (!database || failed) {
        reject(Error('Storage unavailable'));
        return;
      }
      const tx = database.transaction('entries', mode);
      const result = fn(tx.objectStore('entries'));
      tx.oncomplete = () => resolve(result?.());
      tx.onabort = () => reject(tx.error || Error('Write interrupted'));
    });
  const queue = (fn) => {
    const result = pending.then(fn);
    pending = result.catch(() => {
      failed = true;
    });
    return result;
  };
  const vault = {
    get failed() {
      return failed;
    },
    getItem: read,
    get length() {
      return cache.size;
    },
    key(index) {
      return [...cache.keys()][index] ?? null;
    },
    removeItem(key) {
      cache.delete(key);
      void queue(() =>
        transact('readwrite', (store) => {
          store.delete(key);
        }),
      );
    },
    setItem(key, value) {
      cache.set(key, value);
      void queue(() =>
        transact('readwrite', (store) => {
          store.put(value, key);
        }),
      );
    },
    async flush() {
      await pending;
      if (failed) throw Error('Storage unavailable');
    },
    async refresh() {
      if (!database || failed) return;
      await pending;
      // Read the identity namespace only. Keep an in-flight game in this tab.
      await transact('readonly', (store) => {
        const all = new Map();
        const req = store.openCursor(
          IDBKeyRange.bound('competition-session-v3:', 'competition-session-v3:\uffff'),
        );
        req.onsuccess = () => {
          const entry = req.result;
          if (entry) {
            all.set(entry.key, entry.value);
            entry.continue();
          }
        };
        return () => {
          for (const key of cache.keys())
            if (key.startsWith('competition-session-v3:')) cache.delete(key);
          for (const [k, v] of all) cache.set(k, v);
        };
      });
    },
    compareAndSet(key, expected, value) {
      if (failed) return Promise.resolve(false);
      return queue(async () => {
        const written = await transact('readwrite', (store) => {
          let match = false;
          const req = store.get(key);
          req.onsuccess = () => {
            const current = req.result === undefined ? legacy(key) : req.result;
            if (current !== (expected ?? null)) return;
            match = true;
            if (value === null) store.delete(key);
            else store.put(value, key);
          };
          return () => match;
        });
        if (written) {
          if (value === null) cache.delete(key);
          else cache.set(key, value);
        }
        return written;
      });
    },
  };
  globalThis.__tetracubeVault = vault;
  globalThis.__tetracubeVaultReady = new Promise((resolve) => {
    let settled = false;
    const timer = setTimeout(() => finish(true), 3500);
    function finish(error) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      failed = !!error;
      if (failed) database?.close();
      resolve(vault);
    }
    try {
      const req = indexedDB.open('tetracube.v1', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('entries');
      req.onerror = req.onblocked = () => finish(true);
      req.onsuccess = () => {
        if (settled) {
          req.result.close();
          return;
        }
        database = req.result;
        database.onversionchange = () => {
          database.close();
          failed = true;
        };
        transact('readonly', (store) => {
          const cursor = store.openCursor();
          cursor.onsuccess = () => {
            const entry = cursor.result;
            if (entry) {
              cache.set(entry.key, entry.value);
              entry.continue();
            }
          };
        }).then(
          () => finish(false),
          () => finish(true),
        );
      };
    } catch {
      finish(true);
    }
  });
})();
