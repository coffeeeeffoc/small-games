import { fresh, valid, restore, Save } from './Orchard';
const key = 'my-orchard-v1';
export class SaveStore {
  private db: any;
  private canWrite = false;
  private previous?: string;
  conflict = false;
  private pending = Promise.resolve();
  failed = false;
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
  write(garden: Save) {
    if (!this.canWrite || !valid(garden)) return Promise.resolve(false);
    const value = JSON.stringify(garden);
    this.pending = this.pending
      .then(async () => {
        if (!this.canWrite) return;
        if (this.sdk) this.sdk.setStorageSync(key, value);
        else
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
            tx.onabort = tx.onerror = () => reject(tx.error);
          });
        this.previous = value;
        this.failed = false;
      })
      .catch(() => {
        this.failed = true;
      });
    return this.pending.then(() => !this.failed);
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
