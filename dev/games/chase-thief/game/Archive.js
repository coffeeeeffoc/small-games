// The synchronous cache is also the adapter expected by competition identity.
// Browser writes commit through IndexedDB. On a mini game wx storage is already
// synchronous; in either case an unavailable device store never blocks a chase.
const host = globalThis       ;
export class Archive {
  db     ;
  native     ;
  data = new Map                ();
  identity = '';
  volatile = false;
  closed = false;
  async open() {
    try {
      if (host.wx?.getStorageSync) {
        this.native = host.wx;
        return this;
      }
      this.db = await new Promise((resolve, reject) => {
        const q = host.indexedDB.open('chase-thief-harbor', 1);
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
  getItem(k        ) {
    if (k.startsWith('competition-session-')) this.identity = k;
    if (this.native) {
      try {
        return this.native.getStorageSync(k) || null;
      } catch {
        this.volatile = true;
      }
    }
    return this.data.get(k) ?? null;
  }
  read(k        , fallback      = null) {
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
    await new Promise      ((resolve, reject) => {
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
          this.data = new Map(keys.result.map((k, i) => [k, values.result[i]]));
          resolve();
        };
      }
      tx.onabort = () => reject(tx.error);
    });
  }
  async compareAndSet(k        , before                           , value               ) {
    if (this.closed) throw Error('存档已关闭');
    const update = () => {
      if (value === null) this.data.delete(k);
      else this.data.set(k, value);
    };
    if (!this.db || this.volatile) {
      if (before !== undefined && this.getItem(k) !== before) return false;
      if (this.native) {
        if (value === null) this.native.removeStorageSync(k);
        else this.native.setStorageSync(k, value);
      }
      update();
      return true;
    }
    return new Promise         ((resolve, reject) => {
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
  async write(k        , value     ) {
    try {
      await this.compareAndSet(k, undefined, value === null ? null : JSON.stringify(value));
    } catch {
      this.volatile = true;
      throw Error('存档失败，请检查设备剩余空间');
    }
  }
  close() {
    this.closed = true;
    this.db?.close();
  }
}

export function ask(title        , max = 12, value = '')                         {
  return new Promise((resolve) => {
    const done = (v     ) => resolve(typeof v === 'string' ? v.trim().slice(0, max) || null : null);
    if (host.wx?.showModal)
      host.wx.showModal({
        title,
        editable: true,
        placeholderText: value || title,
        success: (r     ) => done(r.confirm ? r.content : null),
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
export async function copyText(text        ) {
  if (host.wx?.setClipboardData)
    return new Promise((resolve, reject) =>
      host.wx.setClipboardData({ data: text, success: resolve, fail: reject }),
    );
  if (!host.navigator?.clipboard?.writeText) throw Error('请长按或手动记录房间码');
  return host.navigator.clipboard.writeText(text);
}
