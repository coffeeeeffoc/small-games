// The synchronous cache is also the adapter expected by competition identity.
// Browser writes commit through IndexedDB. On a mini game wx storage is already
// synchronous; in either case an unavailable device store never blocks a sortie.
const host = globalThis as any;
export class Archive {
  readonly gameId: string;
  private queue = Promise.resolve();
  constructor(gameId: string) {
    this.gameId = gameId;
  }
  db: any;
  native: any;
  data = new Map<string, string>();
  identity = '';
  volatile = false;
  closed = false;
  // Returning from settings is a visible save boundary. A reload immediately
  // after that transition must see both rapid taps, even under slow IndexedDB.
  private pendingSettings = new Set<Promise<unknown>>();
  closingSettings = false;
  trackSettings(write: Promise<unknown>) {
    this.pendingSettings.add(write);
    const done = () => this.pendingSettings.delete(write);
    void write.then(done, done);
  }
  finishSettings(back: (delayed: boolean) => void) {
    if (this.closingSettings) return;
    if (!this.pendingSettings.size) {
      back(false);
      return;
    }
    this.closingSettings = true;
    let completed = false;
    const finish = (delayed: boolean) => {
      if (completed) return;
      completed = true;
      this.closingSettings = false;
      if (!this.closed) back(delayed);
    };
    const timer = setTimeout(() => finish(true), 2500);
    // Creator 3.8's legacy target lowers iterable spread to [].concat(set).
    const pending = Array.from(this.pendingSettings, (write) => write.catch(() => undefined));
    void Promise.all(pending).then(() => {
      clearTimeout(timer);
      finish(false);
    });
  }
  async open() {
    try {
      if (host.wx?.getStorageSync) {
        this.native = host.wx;
        return this;
      }
      this.db = await new Promise((resolve, reject) => {
        const q = host.indexedDB.open(this.gameId + '-sortie', 1);
        q.onupgradeneeded = () => q.result.createObjectStore('progress');
        q.onsuccess = () => resolve(q.result);
        q.onerror = q.onblocked = () => reject(Error('无法打开本机档案'));
      });
      this.db.onversionchange = () => {
        this.db.close();
        this.volatile = true;
      };
      await this.refresh();
    } catch {
      this.volatile = true;
    }
    return this;
  }
  getItem(k: string) {
    if (k.startsWith('competition-session-')) this.identity = k;
    if (this.native) {
      try {
        return this.native.getStorageSync(this.gameId + ':' + k) || null;
      } catch {
        this.volatile = true;
      }
    }
    return this.data.get(k) ?? null;
  }
  read(k: string, fallback: any = null) {
    try {
      return JSON.parse(this.getItem(k) || '') ?? fallback;
    } catch {
      return fallback;
    }
  }
  async refresh() {
    if (!this.db || this.volatile || this.closed) return;
    // Identity checks bracket every request. Only this key must be read back
    // across tabs. Stepping over all archived races can stall a live match.
    await new Promise<void>((resolve, reject) => {
      const tx = this.db.transaction('progress');
      const table = tx.objectStore('progress');
      const key = this.identity;
      if (key) {
        const query = table.get(key);
        query.onsuccess = () => {
          if (query.result == null) this.data.delete(key);
          else this.data.set(key, query.result);
          resolve();
        };
      } else {
        const keys = table.getAllKeys(),
          values = table.getAll();
        tx.oncomplete = () => {
          this.data = new Map(keys.result.map((k: string, i: number) => [k, values.result[i]]));
          resolve();
        };
      }
      tx.onabort = () => reject(tx.error);
    });
  }
  async compareAndSet(k: string, before: string | null | undefined, value: string | null) {
    if (this.closed) throw Error('存档已关闭');
    const update = () => {
      if (value === null) this.data.delete(k);
      else this.data.set(k, value);
    };
    if (!this.db || this.volatile) {
      if (before !== undefined && this.getItem(k) !== before) return false;
      if (this.native) {
        if (value === null) this.native.removeStorageSync(this.gameId + ':' + k);
        else this.native.setStorageSync(this.gameId + ':' + k, value);
      }
      update();
      return true;
    }
    return new Promise<boolean>((resolve, reject) => {
      const tx = this.db.transaction('progress', 'readwrite');
      const obj = tx.objectStore('progress');
      const q = obj.get(k);
      let changed = false;
      q.onsuccess = () => {
        if (before !== undefined && (q.result ?? null) !== before) return;
        if (value === null) obj.delete(k);
        else obj.put(value, k);
        changed = true;
      };
      tx.oncomplete = () => {
        if (changed) update();
        else if (q.result == null) this.data.delete(k);
        else this.data.set(k, q.result);
        resolve(changed);
      };
      tx.onabort = () => reject(tx.error);
    });
  }
  async durable(k: string, value: any) {
    if (this.volatile || this.closed) throw Error('无法写入本机，请检查设备空间');
    await this.write(k, value);
    if (this.volatile || this.closed || this.getItem(k) !== JSON.stringify(value))
      throw Error('未能保存凭据，请检查设备空间');
  }
  async write(k: string, value: any) {
    try {
      await this.compareAndSet(k, undefined, value === null ? null : JSON.stringify(value));
    } catch {
      // A rejected write does not mean the database should be replaced by a
      // memory cache. A later order must still obtain a durable receipt.
      throw Error('存档失败，请检查设备剩余空间');
    }
  }
  // Import old on-device progress once, never into a cloud identity or its wallet.
  async migrate(key: string) {
    if (this.getItem(key) !== null) return;
    try {
      const old = this.native ? this.native.getStorageSync(key) : host.localStorage?.getItem(key);
      if (typeof old === 'string' && old.length < 512 * 1024 && old.trim().startsWith('{')) {
        JSON.parse(old);
        await this.compareAndSet(key, null, old);
      }
    } catch {
      /* Invalid or unavailable legacy data must not prevent boot. */
    }
  }
  // Build mutations from the most recent committed value. A racing tab can only
  // invalidate the read. The request is recomputed after the conflicting commit.
  mutate<T>(k: string, apply: (value: string | null) => { next: string; result: T }): Promise<T> {
    const work = this.queue.then(async () => {
      for (let attempt = 0; attempt < 4; attempt++) {
        const raw = this.getItem(k);
        const { next, result } = apply(raw);
        if (await this.compareAndSet(k, raw, next)) return result;
      }
      throw Error('存档刚刚在另一页更新，请重试');
    });
    this.queue = work.then(
      () => {},
      () => {},
    );
    return work;
  }
  close() {
    this.closed = true;
    this.db?.close();
  }
}

export function ask(title: string, max = 12, value = ''): Promise<string | null> {
  return new Promise((resolve) => {
    const done = (v: any) => resolve(typeof v === 'string' ? v.trim().slice(0, max) || null : null);
    if (host.wx?.showModal)
      host.wx.showModal({
        title,
        editable: true,
        placeholderText: value || title,
        success: (r: any) => done(r.confirm ? r.content : null),
        fail: () => done(null),
      });
    else {
      try {
        done(host.prompt?.(title, value));
      } catch {
        done(null);
      }
    }
  });
}
export async function copyText(text: string) {
  if (host.wx?.setClipboardData)
    return new Promise((resolve, reject) =>
      host.wx.setClipboardData({ data: text, success: resolve, fail: reject }),
    );
  if (!host.navigator?.clipboard?.writeText) throw Error('请长按或手动记录房间码');
  return host.navigator.clipboard.writeText(text);
}
