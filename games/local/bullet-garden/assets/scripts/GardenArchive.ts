import { sys } from 'cc';

const TABLE = 'garden';
export const SETTINGS_KEY = 'bullet-garden.settings.v1';
export const GUIDE_KEY = 'bullet-garden.guide.v2';
const MESSAGE = '存储不可用，本次进度仅在内存中';

/** Browser progress lives in IndexedDB. Native games keep Creator's channel storage. */
export class GardenArchive {
  db?: IDBDatabase;
  values = new Map<string, string>();
  private unavailable = false;
  private conflicts = new Map<string, string>();
  get warning() {
    return this.unavailable ? MESSAGE : this.conflicts.values().next().value || '';
  }
  private blocked(key: string) {
    return this.unavailable || this.conflicts.has(key);
  }
  closed = false;
  pending = 0;
  private queue = Promise.resolve();

  async open(keys: string[]) {
    if (sys.isBrowser) {
      try {
        this.db = await new Promise<IDBDatabase>((resolve, reject) => {
          const request = indexedDB.open('bullet-garden-progress', 1);
          let expired = false;
          const timer = setTimeout(() => {
            expired = true;
            reject(Error('存档打开超时'));
          }, 4000);
          request.onupgradeneeded = () => request.result.createObjectStore(TABLE);
          request.onblocked = request.onerror = () => {
            clearTimeout(timer);
            expired = true;
            reject(Error('无法打开存档'));
          };
          request.onsuccess = () => {
            clearTimeout(timer);
            if (expired || this.closed) {
              request.result.close();
              reject(Error('存档已关闭'));
              return;
            }
            resolve(request.result);
          };
        });
        this.db.onversionchange = () => {
          this.db?.close();
          this.unavailable = true;
        };
        await new Promise<void>((resolve, reject) => {
          const tx = this.db!.transaction(TABLE);
          const items = keys.map((k) => tx.objectStore(TABLE).get(k));
          tx.oncomplete = () => {
            keys.forEach((k, i) => {
              if (items[i].result != null) this.values.set(k, items[i].result);
            });
            resolve();
          };
          tx.onabort = () => reject(tx.error);
        });
      } catch {
        this.unavailable = true;
      }
    }
  }
  read(key: string) {
    try {
      const raw = this.values.get(key) ?? sys.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      this.conflicts.set(key, '本地数据读取失败，原记录已保留');
      return null;
    }
  }
  has(key: string) {
    return this.values.has(key);
  }
  async write(key: string, data: unknown) {
    if (this.closed || this.blocked(key)) return false;
    const value = JSON.stringify(data);
    // Capture the serialized state now. Later edits cannot alter a queued transaction.
    this.pending++;
    const save = async () => {
      if (this.blocked(key)) return;
      if (!sys.isBrowser) {
        sys.localStorage.setItem(key, value);
        this.values.set(key, value);
        return;
      }
      const db = this.db!;
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(TABLE, 'readwrite');
        const table = tx.objectStore(TABLE),
          q = table.get(key);
        let conflict = false;
        q.onsuccess = () => {
          // Another tab may have dismissed the same hint or saved the same settings.
          if (q.result === value) return;
          if (q.result !== this.values.get(key)) {
            conflict = true;
            return;
          }
          table.put(value, key);
        };
        tx.oncomplete = () => {
          if (conflict) {
            const label = key === GUIDE_KEY ? '引导' : key === SETTINGS_KEY ? '设置' : '存档';
            this.conflicts.set(key, '其他窗口已更新' + label + '，请重新打开');
          } else this.values.set(key, value);
          resolve();
        };
        tx.onabort = () => reject(tx.error);
      });
    };
    this.queue = this.queue.then(save).catch(() => {
      this.unavailable = true;
    });
    try {
      await this.queue;
      return !this.blocked(key);
    } finally {
      this.pending--;
    }
  }
  close() {
    this.closed = true;
    void this.queue.then(() => this.db?.close());
  }
}
