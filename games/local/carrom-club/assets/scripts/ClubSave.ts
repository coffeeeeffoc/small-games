import { readControls } from '../../src/aim.mjs';
import { GOODS, newWallet, SPIN_HISTORY_LIMIT, transact } from '../../src/club-wallet.mjs';
import { readSave, validMatch } from '../../src/storage.mjs';
import { nativeSdk } from '../../src/native-host.mjs';
const KEY = 'club-house-v2';
const host = globalThis as any;
const sdk = nativeSdk(host);
const number = (v: any) => (Number.isSafeInteger(v) && v >= 0 ? v : 0);
// The previous factory pair was persisted even when the player never tuned the guides.
function storedControls(value: any) {
  if (!value?.guideVersion && value?.cue === 42 && value?.object === 50)
    return readControls({ ...value, cue: 100, object: 0 });
  return readControls(value);
}
function fresh() {
  let legacy;
  try {
    legacy = readSave(
      sdk ? { getItem: (k: string) => sdk.getStorageSync(k) } : host.localStorage,
    );
  } catch {
    legacy = readSave(null);
  }
  return {
    controls: readControls(null),
    wallet: newWallet(),
    legacy,
    table: null,
    best: 0,
    reduced: false,
    roomCache: {},
  };
}
function restore(value: any, fallback: any) {
  if (!value || typeof value !== 'object') return fallback;
  const wallet = newWallet(),
    w = value.wallet || {};
  wallet.balance = number(w.balance);
  wallet.games = number(w.games);
  wallet.paidSpins = number(w.paidSpins);
  if (Array.isArray(w.recentDraws))
    wallet.recentDraws = w.recentDraws.slice(0, SPIN_HISTORY_LIMIT).filter((r: any) =>
      typeof r?.day === 'string' && /^\d{4}-\d\d-\d\d$/.test(r.day) && typeof r.paid === 'boolean' &&
      (r.id === '' ? number(r.coins) > 0 : r.coins === 0 && GOODS.some(item => item.id === r.id)));
  for (const key of ['lastSign', 'lastDraw'])
    wallet[key] = typeof w[key] === 'string' && /^\d{4}-\d\d-\d\d$/.test(w[key]) ? w[key] : '';
  wallet.owned = GOODS.filter((item) => Array.isArray(w.owned) && w.owned.includes(item.id)).map(
    (item) => item.id,
  );
  wallet.expires = Object.fromEntries(
    GOODS.filter((item) => item.days && Number.isSafeInteger(w.expires?.[item.id]))
      .map((item) => [item.id, w.expires[item.id]]),
  );
  wallet.equipped = Object.fromEntries(
    GOODS.filter(
      (item) => wallet.owned.includes(item.id) && w.equipped?.[item.slot] === item.id,
    ).map((item) => [item.slot, item.id]),
  );
  wallet.receipts = Array.isArray(w.receipts)
    ? [...new Set<string>(w.receipts.filter((x: any) => typeof x === 'string' && x.length < 160))]
    : [];
  const t = value.table,
    g = t?.state;
  let table = null;
  if (typeof t?.id === 'string' && g?.phase === 'ready') {
    if (!g.players) {
      const state = validMatch(g);
      if (state) table = { ...t, state };
    } else if (
      Array.isArray(g.players) &&
      g.players.length >= 2 &&
      g.players.length <= 4 &&
      g.players[g.turn] &&
      g.players.every((p: any) => p && Number.isInteger(p.seat)) &&
      Array.isArray(g.events) &&
      Array.isArray(g.debt) &&
      Array.isArray(g.coins) &&
      g.coins.length <= 40 &&
      [...g.coins, g.striker].every(
        (c) => c && Number.isFinite(c.x) && Number.isFinite(c.y) && Number.isFinite(c.r) && c.r > 0,
      )
    )
      table = t;
  }
  const legacy = value.legacy
    ? readSave({ getItem: () => JSON.stringify(value.legacy) })
    : fallback.legacy;
  return {
    controls: { ...storedControls(value.controls), guideVersion: 2 },
    wallet,
    legacy,
    table,
    best: number(value.best),
    reduced: typeof value.reduced === 'boolean' ? value.reduced : fallback.reduced,
    roomCache: value.roomCache && typeof value.roomCache === 'object' ? value.roomCache : {},
  };
}
export class ClubSave {
  data: any;
  warning = '';
  private db: IDBDatabase | null = null;
  private native = false;
  private chain: Promise<any> = Promise.resolve();
  async open() {
    this.data = fresh();
    try {
      if (sdk?.getStorageSync) {
        this.native = true;
        const raw = sdk.getStorageSync(KEY);
        if (raw) this.data = restore(JSON.parse(raw), this.data);
      } else {
        this.db = await new Promise<IDBDatabase>((resolve, reject) => {
          const r = indexedDB.open('carrom-club-house', 1);
          r.onupgradeneeded = () => r.result.createObjectStore('profile');
          r.onsuccess = () => resolve(r.result);
          r.onerror = () => reject(r.error);
        });
        await this.edit((d) => {
          const clean = restore(d, this.data);
          Object.assign(d, clean);
        });
      }
    } catch {
      this.memoryOnly();
    }
    return this;
  }
  readHandControls() {
    try {
      const key = KEY + '/controls';
      const raw = sdk ? sdk.getStorageSync(key) : host.localStorage.getItem(key);
      if (raw) return storedControls(JSON.parse(raw));
    } catch {}
    return readControls(this.data.controls);
  }
  async storeHandControl(name: string, value: number) {
    const next = { ...this.readHandControls(), [name]: value, guideVersion: 2 };
    try {
      const key = KEY + '/controls',
        raw = JSON.stringify(next);
      if (sdk) sdk.setStorageSync(key, raw);
      else host.localStorage.setItem(key, raw);
    } catch {
      await this.edit((d) => {
        d.controls = { ...storedControls(d.controls), [name]: value, guideVersion: 2 };
      });
    }
  }
  private memoryOnly() {
    this.db?.close();
    this.db = null;
    this.native = false;
    this.warning = '存储不可用 · 本次进度仅保留在当前游戏';
  }
  edit(fn: (d: any) => any): Promise<any> {
    const work = async () => {
      const apply = (next: any) => {
        const result = fn(next);
        return { result, next };
      };
      if (this.db) {
        let applied: any, logicError: any;
        try {
          return await new Promise((resolve, reject) => {
            const t = this.db!.transaction('profile', 'readwrite'),
              store = t.objectStore('profile'),
              r = store.get(KEY);
            r.onsuccess = () => {
              try {
                applied = apply(
                  r.result && typeof r.result === 'object'
                    ? r.result
                    : JSON.parse(JSON.stringify(this.data)),
                );
              } catch (e) {
                logicError = e;
                t.abort();
                return;
              }
              try {
                store.put(applied.next, KEY);
              } catch {
                t.abort();
              }
            };
            t.oncomplete = () => {
              this.data = applied.next;
              resolve(applied.result);
            };
            t.onabort = t.onerror = () => reject(logicError || t.error || Error('进度保存失败'));
          });
        } catch (e) {
          if (logicError) throw logicError;
          this.memoryOnly();
          if (applied) {
            this.data = applied.next;
            return applied.result;
          }
        }
      }
      const { result, next } = apply(JSON.parse(JSON.stringify(this.data)));
      if (this.native) {
        try {
          sdk.setStorageSync(KEY, JSON.stringify(next));
        } catch {
          this.memoryOnly();
        }
      }
      this.data = next;
      return result;
    };
    const pending = this.chain.then(work);
    this.chain = pending.catch(() => {});
    return pending;
  }
  award(action: string, value = '') {
    return this.edit((d) => transact(d.wallet, action, value));
  }
  close() {
    void this.chain.finally(() => this.db?.close());
  }
}
