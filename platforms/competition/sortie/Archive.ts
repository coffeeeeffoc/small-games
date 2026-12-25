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

// App-scoped invitation cards only carry the game and the 12-digit room code.
// Never forward an existing search string, a private room password or a device ID.
const tapCards: Record<string, string> = {
  'ashfall-front': 'ST1798212389681AIJUWLEV8',
  'vibeJam-myself-nullrange': 'ST17982123945320JM2RE4ZW',
};
function roomCode(value: unknown) {
  return typeof value === 'string' && /^[0-9a-f]{12}$/i.test(value) ? value.toUpperCase() : '';
}
function inviteQuery(game: string, code: string) {
  return 'game=' + encodeURIComponent(game) + '&room=' + code;
}
function nativeInvite(game: string, query: any, wechat: boolean) {
  // Older WeChat cards were already scoped to the app but only sent room.
  if (wechat && (query?.game === undefined || query.game === game)) return roomCode(query?.room);
  const value = query?.sceneParam;
  return !wechat && typeof value === 'string' && value.startsWith(game + ':')
    ? roomCode(value.slice(game.length + 1))
    : '';
}
function webInvite(game: string) {
  if (!host.location?.href) return '';
  const params = new URL(host.location.href).searchParams;
  if (
    params.getAll('game').length !== 1 ||
    params.get('game') !== game ||
    params.getAll('room').length !== 1
  )
    return '';
  return roomCode(params.get('room'));
}
export function watchInvites(game: string, receive: (code: string, cold: boolean) => void) {
  const wechat = host.__COMPETITION_CONFIG__?.platform === 'wechat';
  const app = wechat ? host.wx : host.tap;
  let last = '',
    closed = false;
  try {
    const query = (app?.getEnterOptionsSync?.() || app?.getLaunchOptionsSync?.())?.query;
    last =
      nativeInvite(game, query, wechat) || (!wechat && !query?.sceneParam ? webInvite(game) : '');
  } catch {
    // Partial host bridges must not prevent offline startup.
  }
  if (last) receive(last, true);
  const show = (entry: any) => {
    if (closed) return;
    const code = nativeInvite(game, entry?.query, wechat);
    if (code && code !== last) receive(code, false);
    last = code;
  };
  try {
    app?.onShow?.(show);
  } catch {
    // Some WebViews implement launch options only.
  }
  return () => {
    closed = true;
    try {
      app?.offShow?.(show);
    } catch {
      // A disposed host may no longer accept bridge calls.
    }
  };
}
export async function shareRoom(
  game: string,
  code: string,
  title: string,
  notify: (msg: string) => void,
) {
  if (!roomCode(code) || !Object.prototype.hasOwnProperty.call(tapCards, game))
    throw Error('房间码无效');
  if (host.__COMPETITION_CONFIG__?.platform === 'wechat' && host.wx?.shareAppMessage) {
    host.wx.shareAppMessage({ title, query: inviteQuery(game, code) });
    return;
  }
  if (typeof host.tap?.showShareboard === 'function') {
    try {
      // The callback confirms the panel opened, not that an invite was sent.
      host.tap.showShareboard({
        templateId: tapCards[game],
        sceneParam: game + ':' + code,
        fail: () => notify('分享面板未打开，可点「复制房间码」'),
      });
      return;
    } catch {
      // The system share sheet and manual code remain available.
    }
  }
  if (host.navigator?.share) {
    try {
      const payload: { title: string; text: string; url?: string } = {
        title,
        text: '房间码 ' + code,
      };
      const page = host.location?.href && new URL(host.location.href);
      // A TapTap asset URL or a local preview is not a public game link.
      if (
        page?.protocol === 'https:' &&
        !page.username &&
        !page.password &&
        !/(^|\.)(localhost|tapimg\.com)$/i.test(page.hostname) &&
        !/^([\d.]+|\[)/.test(page.hostname) &&
        (page.pathname.endsWith('/' + game + '/') ||
          page.pathname.endsWith('/' + game + '/index.html'))
      ) {
        payload.url = page.origin + page.pathname + '?' + inviteQuery(game, code);
      }
      await host.navigator.share(payload);
      return;
    } catch (e: any) {
      if (e.name === 'AbortError') return;
    }
  }
  notify('请点「复制房间码」后发给好友，口令另发');
}
