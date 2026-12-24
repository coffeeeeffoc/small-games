// The classic challenge and the study pages must share one owner.
// Keep identity data out of downloadable study snapshots.
(() => {
  const g = globalThis;
  if (g.__ciyuIdentityReady) return;
  let db,
    failed = false,
    pending = Promise.resolve();
  const values = new Map();
  const legacy = (k) => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  };
  function queue(fn) {
    const task = pending.then(fn);
    pending = task.catch(() => {
      failed = true;
    });
    return task;
  }
  function transact(mode, work) {
    return new Promise((resolve, reject) => {
      if (failed || !db) return reject(new Error('Storage unavailable'));
      const tx = db.transaction('keys', mode);
      tx.onabort = () => reject(tx.error || new Error('Storage error'));
      const finish = work(tx.objectStore('keys'));
      tx.oncomplete = () => resolve(finish?.());
    });
  }
  function refresh() {
    return queue(() =>
      transact('readonly', (store) => {
        const items = new Map();
        store.openCursor().onsuccess = (e) => {
          const cursor = e.target.result;
          if (cursor) {
            items.set(cursor.key, cursor.value);
            cursor.continue();
          }
        };
        return () => {
          values.clear();
          for (const [k, v] of items) values.set(k, v);
        };
      }),
    );
  }
  function put(k, v) {
    values.set(k, v);
    queue(() =>
      transact('readwrite', (store) => {
        store.put(v, k);
      }),
    );
  }
  g.__ciyuIdentity = {
    getItem: (k) => (values.has(k) ? values.get(k) : legacy(k)),
    setItem: put,
    removeItem: (k) => put(k, null),
    refresh,
    flush: () => pending,
    compareAndSet(k, expected, value) {
      return queue(async () => {
        const ok = await transact('readwrite', (store) => {
          const check = store.get(k);
          let match = false;
          check.onsuccess = () => {
            const old = check.result === undefined ? legacy(k) : check.result;
            if (old !== (expected ?? null)) return;
            // A null tombstone prevents resurrecting a logged-out legacy user.
            store.put(value, k);
            match = true;
          };
          return () => match;
        });
        if (ok) values.set(k, value);
        return ok;
      });
    },
  };
  g.__ciyuIdentityReady = new Promise((resolve, reject) => {
    const req = indexedDB.open('ciyu-service', 1);
    const timer = setTimeout(reject, 5000);
    req.onupgradeneeded = () => req.result.createObjectStore('keys');
    req.onblocked = req.onerror = () => {
      clearTimeout(timer);
      reject();
    };
    req.onsuccess = () => {
      clearTimeout(timer);
      db = req.result;
      db.onversionchange = () => {
        failed = true;
        db.close();
      };
      resolve();
    };
  })
    .then(refresh)
    .catch(() => {
      failed = true;
    })
    .then(() => g.__ciyuPrivacy?.ready);
})();
