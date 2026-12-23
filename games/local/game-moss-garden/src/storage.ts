import type { GameHost, JsonValue } from '@coffeeeeffoc/game-contract';

const KEY = 'moss-garden.save.v1';
const STORE = 'saves';
type RecordV2 = { value: JsonValue; revision: number };

/** Old H5 storage is read once. Each committed revision also guards against a stale open tab. */
export function createProgressStorage(): GameHost['storage'] {
  let connection: Promise<IDBDatabase> | undefined;
  let revision: number | undefined;
  const open = () =>
    (connection ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('moss-garden', 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('Storage upgrade blocked'));
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => db.close();
        resolve(db);
      };
    }));
  async function access(next?: JsonValue) {
    const db = await open();
    return new Promise<RecordV2 | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE, next === undefined ? 'readonly' : 'readwrite');
      const store = tx.objectStore(STORE);
      let result: RecordV2 | undefined;
      tx.onabort = () => reject(tx.error ?? new Error('Save changed in another session'));
      tx.oncomplete = () => {
        revision = result?.revision ?? 0;
        resolve(result);
      };
      const read = store.get(KEY);
      read.onsuccess = () => {
        const record = read.result as RecordV2 | undefined;
        if (
          record !== undefined &&
          (!record ||
            !Number.isSafeInteger(record.revision) ||
            record.revision <= 0 ||
            !record.value)
        ) {
          tx.abort();
          return;
        }
        if (next === undefined) {
          result = record;
          return;
        }
        if (revision === undefined || revision !== (record?.revision ?? 0)) {
          tx.abort();
          return;
        }
        result = { value: next, revision: revision + 1 };
        store.put(result, KEY);
      };
    });
  }
  return {
    async read() {
      let legacy: JsonValue | null = null;
      let readable = true;
      try {
        const value = localStorage.getItem(KEY);
        if (value) legacy = JSON.parse(value);
      } catch {
        readable = false;
      }
      let record: RecordV2 | undefined;
      try {
        record = await access();
      } catch (error) {
        if (legacy) return { value: legacy, version: 'legacy-readonly' };
        throw error;
      }
      if (!record && !readable) {
        revision = undefined;
        throw new Error('Old storage unavailable');
      }
      const value = record?.value ?? legacy;
      if (
        value !== null &&
        (!value || typeof value !== 'object' || !('version' in value) || value.version !== 1)
      ) {
        revision = undefined;
        throw new Error('Save format is newer or damaged');
      }
      if (!record && legacy) {
        try {
          record = await access(legacy);
        } catch {
          revision = undefined;
          return { value: legacy, version: 'legacy-readonly' };
        }
      }
      return record ? { value: record.value, version: String(record.revision) } : null;
    },
    async write(_key, value) {
      const result = await access(value);
      return { value, version: String(result!.revision) };
    },
  };
}
