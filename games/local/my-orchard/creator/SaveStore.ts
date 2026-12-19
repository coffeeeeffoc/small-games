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
      const garden = parsed === undefined ? fresh() : restore(parsed);
      this.previous = raw;
      this.canWrite = true;
      // Materialise an upgrade once. Reloading before the first interaction
      // should not restart the old orchard's fruit clock.
      if (parsed?.version === 1) await this.write(garden);
      return garden;
    } catch {
      this.failed = true;
      return fresh();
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
  close() {
    this.pending.then(() => this.db?.close());
  }
}
