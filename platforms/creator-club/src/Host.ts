import { AudioClip, AudioSource, EditBox, Label, Layers, Node, resources, UITransform } from 'cc';
import { newWallet } from '../../../games/local/carrom-club/src/club-wallet.mjs';
import type { Paint } from './Paint';

export const host = globalThis as any;
const platform = host.__COMPETITION_CONFIG__?.platform;
export const sdk =
  platform === 'bilibili'
    ? host.bl
    : platform === 'wechat'
      ? host.wx
      : platform === 'taptap'
        ? host.tap
        : null;
export function uuid() {
  if (host.crypto?.randomUUID) return host.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (host.crypto?.getRandomValues) host.crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(256 * Math.random());
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  return Array.from(bytes)
    .map((b, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + b.toString(16).padStart(2, '0'))
    .join('');
}
export function copy<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

export function legacy(key: string) {
  try {
    return sdk?.getStorageSync ? sdk.getStorageSync(key) : host.localStorage?.getItem(key);
  } catch {
    return null;
  }
}
export function legacyJSON(key: string) {
  try {
    return JSON.parse(legacy(key)) || {};
  } catch {
    return {};
  }
}
const record = (x: any) => x !== null && typeof x === 'object' && !Array.isArray(x);
function readable(data: any) {
  if (
    data?.version !== 1 ||
    !['clears', 'last', 'options', 'read', 'rooms'].every((key) => record(data[key])) ||
    !Object.values(data.rooms).every(
      (code) => typeof code === 'string' && /^[0-9a-f]{12}$/i.test(code),
    )
  )
    return false;
  const wallet = data.localWallet;
  if (
    !record(wallet) ||
    ![wallet.balance, wallet.games, wallet.paidSpins].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) ||
    ![wallet.owned, wallet.receipts, wallet.recentDraws].every(Array.isArray) ||
    !wallet.recentDraws.every(record) ||
    !record(wallet.equipped) ||
    !record(wallet.expires)
  )
    return false;
  if (data.chess !== undefined && (!record(data.chess) || !record(data.chess.progress)))
    return false;
  if (
    data.street !== undefined &&
    (!record(data.street) ||
      !record(data.street.best) ||
      !record(data.street.assisted) ||
      (data.street.verified !== undefined && !record(data.street.verified)))
  )
    return false;
  if (
    data.patrols !== undefined &&
    (!record(data.patrols) ||
      !Object.values(data.patrols).every(
        (run: any) =>
          record(run) &&
          Number.isInteger(run.level) &&
          record(run.state) &&
          Array.isArray(run.history),
      ))
  )
    return false;
  return ['pendingWallet', 'tap', 'records', 'wins', 'assist', 'helpSeen'].every(
    (key) => data[key] === undefined || record(data[key]),
  );
}
export class Save {
  private db: any;
  private key: string;
  private fallback = false;
  private pending = Promise.resolve();
  failed = false;
  data: any = {
    version: 1,
    sound: true,
    vibrate: true,
    reduced: false,
    highContrast: false,
    localName: '新朋友',
    localWallet: newWallet(),
    clears: {},
    last: {},
    options: {},
    read: {},
    rooms: {},
    assist: {},
    helpSeen: {},
  };
  constructor(id: string) {
    this.key = id + '-club-v1';
  }
  async open() {
    try {
      let raw;
      if (sdk?.getStorageSync) {
        raw = sdk.getStorageSync(this.key);
      } else {
        this.db = await new Promise((resolve, reject) => {
          const r = host.indexedDB.open('small-games-' + this.key, 1);
          r.onupgradeneeded = () => r.result.createObjectStore('save');
          r.onsuccess = () => resolve(r.result);
          r.onerror = r.onblocked = () => reject(new Error('无法读取本地进度'));
        });
        raw = await new Promise((resolve, reject) => {
          const request = this.db.transaction('save').objectStore('save').get(this.key);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => reject(request.error);
        });
      }
      // A missing key yields undefined on IndexedDB and an empty string on WeChat.
      // Preserve unknown values, including a truncated empty file in IndexedDB.
      if (raw !== undefined && !(sdk?.getStorageSync && (raw === '' || raw === null))) {
        const data = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!readable(data)) throw Error('未知存档，保留原始数据');
        this.data = { ...this.data, ...data };
      }
    } catch {
      this.fallback = true;
      this.failed = true;
    }
  }
  async write() {
    if (this.fallback) return false;
    const value = JSON.stringify(this.data);
    if (sdk?.setStorageSync) {
      try {
        sdk.setStorageSync(this.key, value);
        this.failed = false;
      } catch {
        this.failed = true;
      }
      return !this.failed;
    }
    this.pending = this.pending
      .then(
        () =>
          new Promise<void>((resolve, reject) => {
            const tx = this.db.transaction('save', 'readwrite');
            tx.objectStore('save').put(value, this.key);
            tx.oncomplete = () => {
              this.failed = false;
              resolve();
            };
            tx.onabort = tx.onerror = () => reject(tx.error);
          }),
      )
      .catch(() => {
        this.failed = true;
      });
    await this.pending;
    return !this.failed;
  }
  // The shared identity client reads synchronously after refresh. Persist its
  // session under a separate IndexedDB key and reject a stale tab's rotation.
  identity() {
    if (!this.db) return null;
    let name = '',
      value: string | null = null;
    const transact = (change?: { expected: string | null; next: string | null }) =>
      new Promise<boolean>((resolve, reject) => {
        const tx = this.db.transaction('save', change ? 'readwrite' : 'readonly'),
          table = tx.objectStore('save'),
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

export class Sound {
  private player: AudioSource;
  private clips: Record<string, AudioClip> = {};
  private track = '';
  constructor(parent: Node, extra: string[] = []) {
    this.player = parent.addComponent(AudioSource);
    for (const key of ['tap', 'move', 'win', 'fail', 'good', 'coin', ...extra])
      resources.load(key, AudioClip, (e, a) => {
        if (!e && a) this.clips[key] = a;
      });
  }
  loop(name: string) {
    if (!this.player.isValid || name === this.track) return;
    const clip = this.clips[name];
    if (name && !clip) return;
    if (this.track) this.player.stop();
    this.track = name;
    if (!name) return;
    this.player.clip = clip;
    this.player.loop = true;
    this.player.volume = 0.32;
    this.player.play();
  }
  play(key: string) {
    const clip = this.clips[key];
    if (clip && this.player.isValid) this.player.playOneShot(clip, key === 'tap' ? 0.36 : 0.65);
  }
}

// Only public coordinates are accepted. Never import account or server
// parameters, a room password, a replay or unlocked progress from a URL.
export function launchQuery(id: string, input?: any) {
  const args: Record<string, string> = {};
  try {
    const source = input ? input.query : sdk?.getLaunchOptionsSync?.()?.query;
    const params = !sdk && host.location ? new host.URL(host.location.href).searchParams : null;
    for (const key of ['game', 'room', 'level', 'mode', 'first', 'role', 'rule', 'challenge']) {
      const values = params?.getAll(key);
      if (values?.length > 1) return null;
      const value = values?.[0] ?? source?.[key];
      if (value === undefined) continue;
      if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{1,64}$/.test(value)) return null;
      args[key] = value;
    }
    if (args.game && args.game !== id) return null;
    if (args.room && (!/^[0-9a-f]{12}$/i.test(args.room) || args.level || args.challenge))
      return null;
    return args;
  } catch {
    return null;
  }
}
export function shareCode(id: string, input?: any) {
  return launchQuery(id, input)?.room?.toUpperCase() || '';
}
export function invitation(id: string, title: string, code: string) {
  return {
    title: '来《' + title + '》和我对局',
    query: 'game=' + encodeURIComponent(id) + '&room=' + code,
  };
}
export async function share(id: string, title: string, code: string) {
  if (!/^[0-9A-F]{12}$/.test(code)) throw Error('没有可邀请的房间');
  return shareLink(invitation(id, title, code), true);
}
export async function shareLink(msg: { title: string; query: string }, room = false) {
  if (sdk?.shareAppMessage) {
    sdk.shareAppMessage(msg);
    return room ? '已打开分享，密码另行告知好友' : '已打开关卡分享';
  }
  const url = new host.URL(host.location.href);
  url.search = msg.query;
  url.hash = '';
  url.username = '';
  url.password = '';
  if (host.navigator?.share) {
    try {
      await host.navigator.share({ title: msg.title, url: url.href });
      return room ? '已分享房间邀请' : '已分享关卡邀请';
    } catch (e) {
      if (e.name === 'AbortError') return '已取消分享';
    }
  }
  if (host.navigator?.clipboard?.writeText) {
    await host.navigator.clipboard.writeText(url.href);
    return room ? '邀请链接已复制，链接不含密码' : '关卡链接已复制';
  }
  throw Error('此环境暂不支持分享');
}

// Cocos EditBox forwards to the platform keyboard. Passwords live only in this
// transient input and are never put into a share query, snapshot or save.
export class Entry {
  node: Node;
  edit: EditBox;
  label: Label;
  constructor(v: Paint, initial: string, max: number, secret: boolean) {
    this.node = new Node('输入框');
    this.node.layer = Layers.Enum.UI_2D;
    v.root.addChild(this.node);
    this.node.addComponent(UITransform);
    this.edit = this.node.addComponent(EditBox);
    const child = new Node('输入文字');
    child.layer = Layers.Enum.UI_2D;
    this.node.addChild(child);
    child.addComponent(UITransform);
    this.label = child.addComponent(Label);
    this.label.fontSize = 18;
    this.label.lineHeight = 28;
    this.label.horizontalAlign = Label.HorizontalAlign.LEFT;
    this.label.overflow = Label.Overflow.CLAMP;
    this.label.enableWrapText = false;
    this.label.color = this.label.color.fromHEX('#193942');
    this.edit.textLabel = this.label;
    this.edit.maxLength = max;
    this.edit.inputMode = EditBox.InputMode.SINGLE_LINE;
    this.edit.inputFlag = secret ? EditBox.InputFlag.PASSWORD : EditBox.InputFlag.DEFAULT;
    this.edit.returnType = EditBox.KeyboardReturnType.DONE;
    this.edit.string = initial;
  }
  place(x: number, y: number, w: number) {
    this.node.setSiblingIndex(-1);
    this.node.setPosition(x, -y, 0);
    this.node.getComponent(UITransform)!.setContentSize(w, 42);
    this.label.node.getComponent(UITransform)!.setContentSize(w - 8, 38);
  }
  focus() {
    if (this.node.isValid) this.edit.focus();
  }
  close() {
    this.edit.blur();
    this.edit.string = '';
    this.node.destroy();
  }
}
