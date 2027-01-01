import { fresh, valid, restore, Save } from './Orchard';
import { gardenKey as key, journalKey, quotaError, SaveMedia } from './SaveMedia';
export { storageBytes, quotaError } from './SaveMedia';

export class SaveStore {
  private media: SaveMedia;
  private get db() {
    return this.media.db;
  }
  private canWrite = false;
  // An unreadable store is playable for this session. A failed transaction
  // on a writable save must instead leave the previous balance intact.
  get volatile() {
    return !this.canWrite && this.failed && !this.conflict && !this.full && !this.newerOnDisk;
  }
  private previous?: string;
  conflict = false;
  newerOnDisk = false;
  private pending = Promise.resolve();
  private queued?: { value: string; done: Promise<boolean> };
  failed = false;
  full = false;
  constructor(sdk: any) {
    this.media = new SaveMedia(sdk);
  }
  private opening?: Promise<Save>;
  open() {
    return (this.opening ??= this.restoreCurrent().finally(() => {
      this.opening = undefined;
    }));
  }
  private async restoreCurrent() {
    // The native boot screen can retry after an unrelated asset failed.
    // A second read must not inherit permission to replace the first save.
    await this.pending;
    this.previous = undefined;
    this.canWrite = false;
    this.failed = this.conflict = this.full = this.newerOnDisk = false;
    try {
      await this.media.connect();
      const raw = await this.media.read(key);
      const parsed = raw == null || raw === '' ? undefined : JSON.parse(raw);
      const garden = parsed === undefined ? { ...fresh(), welcome: true } : restore(parsed);
      this.previous = raw;
      this.canWrite = true;
      // Materialise an upgrade once. Reloading before the first interaction
      // should not restart the old orchard's fruit clock.
      if (
        parsed &&
        (parsed.version === 1 ||
          parsed.basket?.length === 8 ||
          !parsed.climate ||
          !parsed.estates ||
          garden.climate.policy !== parsed.climate.policy ||
          garden.estates.some(
            (estate, i) => estate.climate.policy !== parsed.estates[i].climate.policy,
          ))
      )
        await this.write(garden);
      return garden;
    } catch (error: any) {
      this.newerOnDisk = error?.message === 'NEWER_GARDEN_ON_DISK';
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
        await this.media.write(key, this.previous ?? '', value);
        this.previous = value;
        this.failed = this.full = false;
      })
      .catch((error) => {
        if (error?.message === 'NEWER_GARDEN_ON_DISK') {
          this.newerOnDisk = true;
          this.canWrite = false;
        }
        if (error?.message === 'STALE_SAVE') {
          this.conflict = true;
          this.canWrite = false;
        }
        this.full = quotaError(error);
        this.failed = true;
      });
    slot.done = this.pending.then(() => !this.failed);
    return slot.done;
  }
  // Diary writes use their own key and compare the last read string in
  // the same transaction as the write. Never trim a garden or a notebook.
  journal(change?: { previous: string; next: string }): Promise<string> {
    // A late autosave and a diary edit must not each reserve the same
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
    if (!change) return this.media.read(journalKey);
    await this.media.write(journalKey, change.previous, change.next);
    return change.next;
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
