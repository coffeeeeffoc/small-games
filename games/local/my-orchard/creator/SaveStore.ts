import { fresh, valid, restore, Save } from './Orchard';
const key = 'my-orchard-v1';
const journalKey = 'my-orchard-diary-v1';
const saveLimit = 768 * 1024,
  diaryLimit = 56 * 1024;
export function storageBytes(text: string) {
  // Count UTF-8 including astral characters on mini-game runtimes without TextEncoder.
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c < 128) n++;
    else if (c < 2048) n += 2;
    else if (
      c >= 0xd800 &&
      c <= 0xdbff &&
      text.charCodeAt(i + 1) >= 0xdc00 &&
      text.charCodeAt(i + 1) <= 0xdfff
    ) {
      n += 4;
      i++;
    } else n += 3;
  }
  return n;
}
function tooLarge() {
  return Error('STORAGE_FULL');
}
export function quotaError(e: any) {
  return (
    e?.name === 'QuotaExceededError' ||
    /STORAGE_FULL|quota|exceed|storage.*(limit|full)|超出|容量|不足/i.test(
      e?.errMsg || e?.message || (typeof e === 'string' ? e : ''),
    )
  );
}
// Most mini-game versions expose the synchronous variant. A few versions
// only expose the callback or Promise API. A non-responsive SDK cannot
// hold the notebook UI indefinitely, even when offline.
async function storageInfo(sdk: any) {
  if (!sdk) {
    try {
      const usage = await (globalThis as any).navigator?.storage?.estimate?.();
      if (usage) return { limitSize: usage.quota / 1024, currentSize: usage.usage / 1024 };
    } catch {}
    return;
  }
  try {
    const info = sdk.getStorageInfoSync?.();
    if (info?.limitSize > 0 && info.currentSize >= 0) return info;
  } catch {}
  if (!sdk.getStorageInfo) return;
  return new Promise<any>((resolve) => {
    const complete = (info?: any) => {
      clearTimeout(timer);
      resolve(info);
    };
    const timer = setTimeout(() => complete(), 500);
    try {
      sdk
        .getStorageInfo({ success: complete, fail: () => complete() })
        ?.then?.(complete, () => complete());
    } catch {
      complete();
    }
  });
}
async function checkSize(sdk: any, value: string, previous: string | undefined, limit: number) {
  const bytes = storageBytes(value);
  if (bytes > limit || value.length > 496 * 1024) throw tooLarge();
  const info = await storageInfo(sdk);
  if (!info || !(info.limitSize > 0) || !(info.currentSize >= 0)) return;
  const growth = Math.max(
    bytes - storageBytes(previous ?? ''),
    2 * (value.length - (previous?.length ?? 0)),
  );
  // SDK sizes are rounded KiB. Leave room for key metadata, settings and
  // login refresh. A shrinking replacement (including deletion) is safe.
  if (growth > 0 && growth + 16384 > (info.limitSize - info.currentSize) * 1024) throw tooLarge();
}
export class SaveStore {
  private db: any;
  private canWrite = false;
  private previous?: string;
  conflict = false;
  private pending = Promise.resolve();
  private queued?: { value: string; done: Promise<boolean> };
  failed = false;
  full = false;
  constructor(private sdk: any) {}
  async open() {
    try {
      let raw: string;
      if (this.sdk) raw = this.sdk.getStorageSync(key);
      else {
        const db: any = await new Promise((resolve, reject) => {
          const request = (globalThis as any).indexedDB.open(key, 1);
          request.onupgradeneeded = () => request.result.createObjectStore('gardens');
          request.onerror = request.onblocked = () => reject(Error('storage'));
          request.onsuccess = () => resolve(request.result);
        });
        this.db = db;
        raw = await new Promise((resolve, reject) => {
          const tx = db.transaction('gardens', 'readonly'),
            req = tx.objectStore('gardens').get(key);
          tx.oncomplete = () => resolve(req.result);
          tx.onabort = tx.onerror = () => reject(tx.error);
        });
      }
      const parsed = raw == null || raw === '' ? undefined : JSON.parse(raw);
      const garden = parsed === undefined ? { ...fresh(), welcome: true } : restore(parsed);
      this.previous = raw;
      this.canWrite = true;
      // Materialise an upgrade once. Reloading before the first interaction
      // should not restart the old orchard's fruit clock.
      if (parsed && (parsed.version === 1 || !parsed.climate || !parsed.estates))
        await this.write(garden);
      return garden;
    } catch {
      this.failed = true;
      return { ...fresh(), welcome: true };
    }
  }
  write(garden: Save, autosave = false) {
    if (!this.canWrite || !valid(garden)) return Promise.resolve(false);
    const value = JSON.stringify(garden);
    // Many input and lifecycle events can run before a slow IndexedDB
    // transaction commits. Keep only the latest queued autosave. Explicit
    // purchases and upgrades each retain their own commit and ordering.
    if (autosave && this.queued) {
      this.queued.value = value;
      return this.queued.done;
    }
    const slot = { value, done: Promise.resolve(false) };
    this.queued = autosave ? slot : undefined;
    this.pending = this.pending
      .then(async () => {
        if (this.queued === slot) this.queued = undefined;
        if (!this.canWrite) return;
        const value = slot.value;
        await checkSize(this.sdk, value, this.previous, saveLimit);
        if (this.sdk) {
          if ((this.sdk.getStorageSync(key) || '') !== (this.previous || '')) {
            this.conflict = true;
            this.canWrite = false;
            throw Error('STALE_SAVE');
          }
          this.sdk.setStorageSync(key, value);
        } else
          await new Promise<void>((resolve, reject) => {
            const tx = this.db.transaction('gardens', 'readwrite');
            const gardens = tx.objectStore('gardens'),
              read = gardens.get(key);
            read.onsuccess = () => {
              // A second tab may have harvested since this tab opened.
              if (read.result !== this.previous) {
                this.canWrite = false;
                this.conflict = true;
                tx.abort();
                return;
              }
              gardens.put(value, key);
            };
            tx.oncomplete = () => resolve();
            tx.onabort = () => reject(tx.error);
          });
        this.previous = value;
        this.failed = this.full = false;
      })
      .catch((error) => {
        this.full = quotaError(error);
        this.failed = true;
      });
    slot.done = this.pending.then(() => !this.failed);
    return slot.done;
  }
  // Diary writes use their own key and compare the last read string in
  // the same transaction as the write. Never trim a garden or a notebook.
  journal(change?: { previous: string; next: string }): Promise<string> {
    // A late autosave and a diary backup must not each reserve the same
    // remaining quota. Read the second estimate after the first commit.
    this.queued = undefined;
    const result = this.pending.then(() => this.accessJournal(change));
    this.pending = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }
  private async accessJournal(change?: { previous: string; next: string }): Promise<string> {
    if (!this.db && !this.sdk) throw Error('NO_STORAGE');
    if (change) await checkSize(this.sdk, change.next, change.previous, diaryLimit);
    if (this.sdk) {
      const current = this.sdk.getStorageSync(journalKey) ?? '';
      if (change) {
        if (current !== change.previous) throw Error('STALE_DIARY');
        this.sdk.setStorageSync(journalKey, change.next);
        return change.next;
      }
      return current;
    }
    return new Promise<string>((resolve, reject) => {
      const tx = this.db.transaction('gardens', change ? 'readwrite' : 'readonly');
      const table = tx.objectStore('gardens'),
        read = table.get(journalKey);
      let current = '',
        stale = false;
      read.onsuccess = () => {
        current = read.result ?? '';
        if (!change) return;
        if (current !== change.previous) {
          stale = true;
          tx.abort();
          return;
        }
        table.put(change.next, journalKey);
      };
      tx.oncomplete = () => resolve(change ? change.next : current);
      tx.onabort = () => reject(stale ? Error('STALE_DIARY') : tx.error);
    });
  }
  // The shared identity client reads synchronously after refresh. Persist its
  // session under a separate IndexedDB key and reject a stale tab's rotation.
  identity() {
    if (!this.db) return undefined;
    let name = '',
      value: string | null = null;
    const transact = (change?: { expected: string | null; next: string | null }) =>
      new Promise<boolean>((resolve, reject) => {
        const tx = this.db.transaction('gardens', change ? 'readwrite' : 'readonly'),
          table = tx.objectStore('gardens'),
          read = table.get(name);
        let latest: string | null = null,
          accepted = false;
        read.onsuccess = () => {
          latest = read.result ?? null;
          if (change && latest === change.expected) {
            latest = change.next;
            table.put(latest, name);
            accepted = true;
          }
        };
        tx.oncomplete = () => {
          value = latest;
          resolve(accepted);
        };
        tx.onabort = tx.onerror = () => reject(tx.error);
      });
    return {
      getItem: (key: string) => {
        name = key;
        return value;
      },
      refresh: () => transact(),
      compareAndSet: (key: string, expected: string | null, next: string | null) =>
        key === name ? transact({ expected, next }) : Promise.resolve(false),
    };
  }
  close() {
    this.pending.then(() => this.db?.close());
  }
}
