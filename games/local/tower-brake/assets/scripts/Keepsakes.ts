import {
  JOURNAL_KEY,
  readJournal,
  today,
  advance,
  transact,
  type Journal,
  type Intent,
} from './Journal.ts';

type Store = {
  readJournal: () => Promise<string | null>;
  writeJournal: (raw: string, previous: string | null) => Promise<boolean>;
};
export function nativeStore(storage: {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}): Store {
  const current = () => storage.getItem(JOURNAL_KEY) || null;
  return {
    async readJournal() {
      return current();
    },
    async writeJournal(raw, previous) {
      if (current() !== previous) return false;
      storage.setItem(JOURNAL_KEY, raw);
      return true;
    },
  };
}

// The UI only sees an acknowledged state. Writes from another open page cause a refresh, not a lost update.
export class Keepsakes {
  value = readJournal(null);
  previous: string | null = null;
  store?: Store;
  temporary = false;
  pending = false;
  preview = false;
  async open(store: Store | undefined, dye: string, preview = false) {
    this.preview = preview;
    try {
      this.value = readJournal(null, today(), dye);
      if (!store) throw Error('No storage');
      this.previous = await store.readJournal();
      this.value = readJournal(this.previous, today(), dye);
      if (!preview) this.store = store;
    } catch {
      this.temporary = true;
    }
  }
  async update<T>(change: (draft: Journal) => T): Promise<T> {
    if (this.pending) throw Error('正在记账，请稍候');
    this.pending = true;
    try {
      const next = readJournal(JSON.stringify(this.value));
      const result = change(next);
      next.revision++;
      const raw = JSON.stringify(next);
      if (this.store) {
        let committed;
        try {
          committed = await this.store.writeJournal(raw, this.previous);
        } catch {
          throw Error('本机保存失败，本次没有扣款或入账');
        }
        if (!committed) {
          const current = await this.store.readJournal();
          this.value = readJournal(current);
          this.previous = current;
          throw Error('另一窗口已更新，请确认后重试');
        }
      }
      this.previous = raw;
      this.value = next;
      return result;
    } finally {
      this.pending = false;
    }
  }
  do(intent: Intent) {
    return this.update((draft) => transact(draft, intent));
  }
  tick() {
    if (!this.pending) advance(this.value, today());
  }
}
