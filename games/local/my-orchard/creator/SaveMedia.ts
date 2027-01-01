// Real files and the platform key store have independent quotas. Browsers
// share one origin budget between IndexedDB and their private file system.
export const gardenKey = 'my-orchard-v1';
export const journalKey = 'my-orchard-diary-v1';
const latest = gardenKey + '-latest';
const saveLimit = 768 * 1024;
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
    /STORAGE_FULL|quota|exceed|storage.*(limit|full)|no space|ENOSPC|file size limit|超出|容量|不足/i.test(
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

async function checkRoom(sdk: any, value: string, previous: string) {
  const bytes = storageBytes(value);
  const info = await storageInfo(sdk);
  if (!info || !(info.limitSize > 0) || !(info.currentSize >= 0)) return;
  const growth = Math.max(bytes - storageBytes(previous), 2 * (value.length - previous.length));
  // SDK sizes are rounded KiB. Leave room for key metadata, settings and
  // login refresh. A shrinking replacement (including deletion) is safe.
  if (growth > 0 && growth + 16384 > (info.limitSize - info.currentSize) * 1024) throw tooLarge();
}

type Snapshot = { value: string; rev: number; side?: number };
type Medium = {
  read(name: string): Promise<Snapshot>;
  readSync?(name: string): Snapshot;
  put(name: string, current: Snapshot, next: Snapshot, checkOther?: () => void): Promise<void>;
};

const empty = (): Snapshot => ({ value: '', rev: 0 });
const same = (a: Snapshot, b: Snapshot) => a.value === b.value && a.rev === b.rev;
const stale = (name: string) => Error(name === gardenKey ? 'STALE_SAVE' : 'STALE_DIARY');
function frame(s: Snapshot) {
  return 'orchard#' + s.rev + '#' + s.value.length + '\n' + s.value;
}
function unpack(text: string | undefined, legacy = false): Snapshot {
  if (!text) return empty();
  const header = /^orchard#(\d{1,16})#(\d+)\n/.exec(text);
  if (!header && legacy && typeof text === 'string') return { value: text, rev: 0 };
  if (!header || !Number.isSafeInteger(+header[1]) || text.length !== header[0].length + +header[2])
    throw Error('INCOMPLETE_SAVE');
  const value = text.slice(header[0].length);
  if (!value || (!value.endsWith('}') && !value.endsWith(']'))) throw Error('INCOMPLETE_SAVE');
  try {
    JSON.parse(value);
  } catch {
    throw Error('INCOMPLETE_SAVE');
  }
  return { rev: +header[1], value };
}
function missing(e: any) {
  return (
    e?.name === 'NotFoundError' ||
    /ENOENT|no such file|file (does )?not exist|not found|1300002|1301112|文件不存在/i.test(
      e?.errMsg || e?.message || String(e),
    )
  );
}

// Use two bounded slots. A power loss or a full disk while writing the
// inactive slot never truncates the current one. No append-only log.
function files(root: string, fs: any): Medium {
  const path = (name: string, side: number) => root + '/' + name + '-' + side + '.dat';
  function current(name: string) {
    let best = empty(),
      broken;
    for (let side = 0; side < 2; side++) {
      try {
        const raw = fs.readFileSync(path(name, side), 'utf8');
        const s = unpack(raw);
        if (s.rev > best.rev) best = { ...s, side };
      } catch (e) {
        if (!missing(e)) broken = e;
      }
    }
    if (broken && !best.value) throw broken;
    return best;
  }
  return {
    readSync: current,
    async read(name) {
      return current(name);
    },
    async put(name, last, next, checkOther) {
      checkOther?.();
      // Synchronous native APIs run in the same JS turn. Recheck if a
      // different game instance wrote between the scan and this turn.
      try {
        if (!same(current(name), last)) throw stale(name);
      } catch (e: any) {
        if (e?.message !== 'INCOMPLETE_SAVE' || last.value) throw e;
      }
      const to = path(name, last.side === 0 ? 1 : 0),
        raw = frame(next);
      fs.writeFileSync(to, raw, 'utf8');
      if (fs.readFileSync(to, 'utf8') !== raw) throw Error('INCOMPLETE_SAVE');
      // After committing a notebook edit, don't leave removed entries in
      // the old slot where a later media failure could resurrect them.
      if (name === journalKey && last.side !== undefined) {
        try {
          fs.writeFileSync(path(name, last.side), raw, 'utf8');
        } catch {}
      }
    },
  };
}
function channel(sdk: any, versioned: boolean): Medium {
  const read = (name: string) => unpack(sdk.getStorageSync(name), true);
  return {
    readSync: read,
    async read(name) {
      return read(name);
    },
    async put(name, last, next, checkOther) {
      // Preserve plain JSON for legacy runtimes without a filesystem.
      const raw = versioned || last.rev ? frame(next) : next.value;
      if (name === gardenKey && raw.length > 496 * 1024) throw tooLarge();
      await checkRoom(sdk, raw, last.rev ? frame(last) : last.value);
      checkOther?.();
      if (!same(read(name), last)) throw stale(name);
      sdk.setStorageSync(name, raw);
      if (sdk.getStorageSync(name) !== raw) throw Error('INCOMPLETE_SAVE');
    },
  };
}

function browserFiles(root: any): Medium {
  async function read(name: string) {
    try {
      const file = await (await root.getFileHandle(name + '.dat')).getFile();
      if (name === gardenKey && file.size > saveLimit + 128) throw tooLarge();
      return unpack(await file.text());
    } catch (e) {
      if (missing(e)) return empty();
      throw e;
    }
  }
  return {
    read,
    async put(name, last, next) {
      const raw = frame(next);
      await checkRoom(null, raw, last.value ? frame(last) : '');
      if (!same(await read(name), last)) throw stale(name);
      const file = await root.getFileHandle(name + '.dat', { create: true });
      const out = await file.createWritable();
      try {
        await out.write(raw);
        await out.close();
      } catch (e) {
        try {
          await out.abort();
        } catch {}
        throw e;
      }
    },
  };
}

function table(db: any): Medium {
  // Raw JSON stays compatible with old garden saves and notebook readers.
  // Revision and value are committed together in one IDB transaction.
  function access(name: string, last?: Snapshot, next?: Snapshot) {
    return new Promise<Snapshot>((resolve, reject) => {
      const tx = db.transaction('gardens', next ? 'readwrite' : 'readonly'),
        store = tx.objectStore('gardens'),
        version = name + ':revision',
        raw = store.get(name),
        rev = store.get(version);
      let current: Snapshot,
        conflict = false;
      rev.onsuccess = () => {
        current = { value: raw.result ?? '', rev: rev.result ?? 0 };
        if (!last || !next) return;
        if (!same(current, last)) {
          conflict = true;
          tx.abort();
          return;
        }
        store.put(next.value, name);
        store.put(next.rev, version);
      };
      tx.oncomplete = () => resolve(current);
      tx.onabort = () => reject(conflict ? stale(name) : tx.error);
    });
  }
  return {
    read: access,
    async put(name, last, next) {
      await checkRoom(null, next.value, last.value);
      await access(name, last, next);
    },
  };
}

async function database() {
  return new Promise<any>((resolve) => {
    let done = false;
    const finish = (db?: any) => {
      if (done) {
        db?.close();
        return;
      }
      done = true;
      clearTimeout(timer);
      resolve(db);
    };
    const timer = setTimeout(() => finish(), 2200);
    try {
      const request = (globalThis as any).indexedDB.open(gardenKey, 1);
      request.onupgradeneeded = () => request.result.createObjectStore('gardens');
      request.onerror = request.onblocked = () => finish();
      request.onsuccess = () => finish(request.result);
    } catch {
      finish();
    }
  });
}

// The garden and the notebook can fail over independently. A stale player
// must never use a secondary medium to bypass a compare-and-set failure.
export class SaveMedia {
  db?: any;
  private entries: Medium[] = [];
  private seen = new Map<string, { snapshot: Snapshot; medium: Medium }>();
  constructor(private sdk: any) {}
  async connect() {
    this.entries = [];
    this.seen.clear();
    if (this.sdk) {
      let native = false;
      try {
        const root = this.sdk.env?.USER_DATA_PATH;
        native = !!root || !!this.sdk.getFileSystemManager;
        const fs = root && this.sdk.getFileSystemManager?.();
        if (fs?.readFileSync && fs.writeFileSync) this.entries.push(files(root, fs));
      } catch {}
      if (this.sdk.getStorageSync) this.entries.push(channel(this.sdk, native));
    } else {
      this.db = await database();
      if (this.db) this.entries.push(table(this.db));
      try {
        const root = await (globalThis as any).navigator?.storage?.getDirectory?.();
        if (root) this.entries.push(browserFiles(root));
      } catch {}
    }
  }
  private async scan(name: string) {
    const choices = await Promise.all(
      this.entries.map(async (medium) => {
        try {
          return { medium, snapshot: await medium.read(name) };
        } catch (error) {
          return { medium, error };
        }
      }),
    );
    let best: { medium: Medium; snapshot: Snapshot } | undefined;
    let failure: any;
    for (const { medium, snapshot, error } of choices) {
      if (!snapshot) {
        failure = error;
        continue;
      }
      if (
        !best ||
        snapshot.rev > best.snapshot.rev ||
        (snapshot.rev === best.snapshot.rev && !best.snapshot.value && snapshot.value)
      )
        best = { medium, snapshot };
    }
    if (!best) throw failure || Error('NO_STORAGE');
    const last = this.seen.get(name);
    if (
      last &&
      choices.some((c) => c.medium === last.medium && !c.snapshot) &&
      (last.snapshot.rev > best.snapshot.rev || (!best.snapshot.value && last.snapshot.value))
    )
      best = last;
    if (!best.snapshot.value && failure?.message === 'INCOMPLETE_SAVE') throw failure;
    // Native file and KV quotas are independent. A tiny revision stamp
    // still fits when the new estate no longer fits the KV mirror. On a
    // cold start do not spend a stale balance while the disk is offline.
    if (name === gardenKey && this.sdk?.getStorageSync) {
      // If the file system was full, the newest balance can be in KV
      // alone. A denied read is not proof that the mirror is empty.
      const channel = choices[choices.length - 1];
      if (!channel.snapshot && (channel.error as any)?.message !== 'INCOMPLETE_SAVE')
        throw Error('NEWER_GARDEN_ON_DISK');
      let rev = 0;
      try {
        rev = Number(this.sdk.getStorageSync(latest));
      } catch {
        throw Error('NEWER_GARDEN_ON_DISK');
      }
      if (Number.isSafeInteger(rev) && rev > best.snapshot.rev) throw Error('NEWER_GARDEN_ON_DISK');
    }
    return { best, choices };
  }
  async read(name: string) {
    const { best } = await this.scan(name);
    this.seen.set(name, best);
    return best.snapshot.value;
  }
  async write(name: string, expected: string, value: string) {
    if (name === gardenKey && storageBytes(value) > saveLimit) throw tooLarge();
    const commit = async () => {
      const { best, choices } = await this.scan(name);
      if (best.snapshot.value !== expected) throw stale(name);
      const next = { value, rev: Math.max(Date.now(), best.snapshot.rev + 1) };
      let error: any;
      for (const choice of choices) {
        const medium = choice.medium;
        // Interrupted first file write with an intact secondary copy.
        const snapshot =
          choice.snapshot ??
          (best.snapshot.value && (choice.error as any)?.message === 'INCOMPLETE_SAVE'
            ? empty()
            : undefined);
        if (!snapshot) {
          error ??= choice.error;
          continue;
        }
        try {
          // After an async quota check the other medium might hold a
          // newer purchase even if our own slot has not changed. Recheck
          // before a primary/fallback write, not before mirroring a commit.
          const checkOther = () => {
            if (!this.sdk || name !== gardenKey) return;
            for (const other of choices) {
              if (other === choice || !other.medium.readSync) continue;
              let current: Snapshot;
              try {
                current = other.medium.readSync(name);
              } catch {
                continue;
              }
              if (
                current.rev > best.snapshot.rev ||
                (other.snapshot && !same(current, other.snapshot))
              )
                throw stale(name);
            }
            if (
              this.sdk.getStorageSync &&
              Number(this.sdk.getStorageSync(latest)) > best.snapshot.rev
            )
              throw stale(name);
          };
          await medium.put(name, snapshot, next, checkOther);
          this.seen.set(name, { medium, snapshot: next });
          // A cold start cannot consult the previous process's in-memory
          // copy. Keep one current fallback when its own quota permits.
          // Never retry a stale write on a different medium.
          if (choice === choices[0]) {
            const backup = choices[1];
            if (name === gardenKey && backup && this.sdk?.setStorageSync) {
              try {
                const last = Number(this.sdk.getStorageSync(latest)) || 0;
                if (last < next.rev) this.sdk.setStorageSync(latest, String(next.rev));
              } catch {
                // A completed native file write remains valid even on a
                // device whose entire KV store has become read-only.
              }
            }
            if (backup?.snapshot && !same(backup.snapshot, next)) {
              try {
                await backup.medium.put(name, backup.snapshot, next);
              } catch {
                // The primary copy is already committed. A low secondary
                // quota must not turn a completed purchase into a failure.
              }
            }
          }
          return;
        } catch (e: any) {
          if (e?.message === stale(name).message) throw e;
          if (!error || quotaError(e)) error = e;
        }
      }
      throw error || Error('NO_STORAGE');
    };
    let entered = false;
    try {
      const locks = !this.sdk && (globalThis as any).navigator?.locks;
      if (locks?.request) {
        await locks.request(name, () => {
          entered = true;
          return commit();
        });
        return;
      }
    } catch (e) {
      // A denied Web Locks API still permits IDB's transactional CAS.
      if (entered) throw e;
    }
    await commit();
  }
}
