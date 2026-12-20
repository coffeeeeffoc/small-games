import { localRegion } from './Climate';
import { quotaError, storageBytes } from './SaveStore';
import type { Game } from './Game';

export type Entry = { at: number; city: number; text: string };
export const maxEntries = 48,
  maxText = 240;
const maxBytes = 56 * 1024;
export function validEntries(items: unknown): items is Entry[] {
  if (!Array.isArray(items) || items.length > maxEntries) return false;
  return items.every(
    (e) =>
      e &&
      Object.keys(e).length === 3 &&
      Number.isInteger(e.at) &&
      e.at >= 946684800000 &&
      e.at <= 253402300799999 &&
      Number.isInteger(e.city) &&
      e.city >= 0 &&
      e.city <= 14 &&
      typeof e.text === 'string' &&
      e.text.trim() &&
      Array.from(e.text).length <= maxText &&
      !/[\u0000-\u0009\u000b-\u001f\u007f\ud800-\udfff]/u.test(e.text),
  );
}

export function linesOf(text: string) {
  const lines: string[] = [];
  for (const part of text.split('\n')) {
    const points = Array.from(part);
    for (let i = 0; i < points.length || i === 0; i += 17)
      lines.push(points.slice(i, i + 17).join(''));
  }
  return lines;
}
type Confirmation = 'backup' | 'restore' | 'delete' | 'discard' | 'clear';
type Snapshot = { me: string; revision: number; entries: Entry[] };

// A bounded notebook stored entirely outside Save and every postcard. No
// background writes to the server, retries or unbounded outbox of old copies.
export class Diary {
  entries: Entry[] = [];
  private local = '';
  private trialNotes: Entry[] = [];
  private snapshot?: Snapshot;
  get cloud() {
    return this.snapshot;
  }
  busy = false;
  failed = false;
  index = 0;
  sheet = 0;
  editing = false;
  creating = false;
  draft = '';
  confirm?: Confirmation;
  private valid(g: Game, token: number) {
    return g.token === token && g.page === 'diary' && !g.visitor;
  }
  async open(g: Game) {
    if (g.visitor || g.camera.area !== 'cabin') return;
    g.go('diary');
    const token = g.token;
    this.busy = true;
    this.failed = this.editing = false;
    this.snapshot = this.confirm = undefined;
    this.draft = '';
    this.entries = [];
    this.index = this.sheet = 0;
    try {
      const raw = g.trial ? JSON.stringify(this.trialNotes) : await g.store.journal();
      if (!this.valid(g, token)) return;
      if (typeof raw !== 'string' || storageBytes(raw) > maxBytes) throw Error('INVALID_NOTEBOOK');
      const list = raw ? JSON.parse(raw) : [];
      if (!validEntries(list)) throw Error('INVALID_NOTEBOOK');
      this.entries = list;
      this.local = raw;
    } catch {
      if (this.valid(g, token)) this.failed = true;
    } finally {
      if (this.valid(g, token)) {
        this.busy = false;
        g.dirty = true;
      }
    }
  }
  close(g: Game) {
    if (this.busy) {
      if (this.editing) g.host.editText?.cancel?.();
      return;
    }
    if (this.confirm) {
      this.confirm = undefined;
      this.snapshot = undefined;
      return;
    }
    if (this.editing) {
      if (this.draft !== (this.creating ? '' : this.entries[this.index]?.text))
        this.confirm = 'discard';
      else this.editing = false;
      return;
    }
    this.snapshot = undefined;
    this.entries = [];
    this.local = this.draft = '';
    g.play();
  }
  begin(g: Game, creating: boolean) {
    if (this.busy || g.visitor || this.failed) return;
    if (creating && this.entries.length >= maxEntries) return g.message('日记已满，请先整理一篇');
    this.editing = true;
    this.creating = creating;
    this.sheet = 0;
    this.draft = creating ? '' : this.entries[this.index].text;
    if (g.host.editText) void this.input(g);
  }
  async input(g: Game, paste = false) {
    if (this.busy || !this.editing || g.visitor) return;
    const token = g.token;
    this.busy = true;
    try {
      const value = paste
        ? await g.host.pasteNote?.()
        : await g.host.editText?.(this.draft, maxText);
      if (!this.valid(g, token) || value == null) return;
      const cleaned = value.replace(/\r\n?/g, '\n').replace(/\t/g, ' ');
      if (Array.from(cleaned).length > maxText) return g.message('每篇最多 240 字，草稿未更改');
      if (/[\u0000-\u0009\u000b-\u001f\u007f\ud800-\udfff]/u.test(cleaned))
        return g.message('有无法识别的字符，请换个写法');
      this.draft = cleaned;
      this.sheet = 0;
    } catch {
      if (this.valid(g, token))
        g.message(
          paste
            ? '未能粘贴，请检查剪贴板'
            : g.host.pasteNote
              ? '未能打开键盘，可点粘贴'
              : '未能打开键盘，请重试',
        );
    } finally {
      if (this.valid(g, token)) {
        this.busy = false;
        g.dirty = true;
      }
    }
  }
  private async save(g: Game, next: Entry[], index: number) {
    if (this.busy || g.visitor || this.failed) return;
    if (!validEntries(next)) return g.message('请写下 1 至 240 字');
    const value = JSON.stringify(next);
    const token = g.token;
    this.busy = true;
    try {
      if (g.trial) this.trialNotes = next;
      else await g.store.journal({ previous: this.local, next: value });
      if (!this.valid(g, token)) return;
      this.entries = next;
      this.index = Math.max(0, Math.min(next.length - 1, index));
      this.sheet = 0;
      this.local = value;
      this.editing = false;
      this.draft = '';
      g.message(g.trial ? '仅写入试用副本' : '已保存到本机');
    } catch (error) {
      if (!this.valid(g, token)) return;
      g.message(
        quotaError(error)
          ? '储存空间不足，原日记已保留'
          : (error as Error)?.message === 'STALE_DIARY'
            ? '其他窗口已修改，请重新打开日记'
            : '暂时无法保存，原日记已保留',
        3.5,
      );
    } finally {
      if (this.valid(g, token)) {
        this.busy = false;
        g.dirty = true;
      }
    }
  }
  commit(g: Game) {
    if (!this.editing) return;
    const text = this.draft.trim();
    if (!text || Array.from(text).length > maxText) return g.message('请写下 1 至 240 字');
    const next = this.entries.slice();
    if (this.creating) next.unshift({ text, at: Date.now(), city: localRegion(g.save).id });
    else next[this.index] = { ...next[this.index], text };
    return this.save(g, next, this.creating ? 0 : this.index);
  }
  async prepare(g: Game, op: 'backup' | 'restore' | 'clear') {
    const request = g.host.network;
    if (!request || g.trial || g.visitor || this.busy || this.editing || this.failed) return;
    const token = g.token;
    this.busy = true;
    this.snapshot = undefined;
    try {
      const { me, revision, diary } = await request({ action: 'read-diary' });
      if (!this.valid(g, token)) return;
      if (
        !me ||
        typeof revision !== 'number' ||
        !Number.isSafeInteger(revision) ||
        revision < 0 ||
        !validEntries(diary)
      )
        throw Error();
      if (!diary.length && op !== 'backup') return g.message('这个账号还没有云端日记');
      if (!this.entries.length && op === 'backup') return g.message('请先写一篇日记');
      this.snapshot = { me, revision, entries: diary };
      this.confirm = op;
    } catch {
      if (this.valid(g, token)) g.message('云端暂时不可用，本机内容不变');
    } finally {
      if (this.valid(g, token)) {
        this.busy = false;
        g.dirty = true;
      }
    }
  }
  async accept(g: Game) {
    if (this.busy || g.visitor) return;
    const op = this.confirm;
    this.confirm = undefined;
    if (op === 'discard') {
      this.editing = false;
      this.draft = '';
      this.sheet = 0;
      return;
    }
    if (op === 'delete')
      return this.save(
        g,
        this.entries.filter((_, i) => i !== this.index),
        this.index,
      );
    const snapshot = this.snapshot;
    this.snapshot = undefined;
    const request = g.host.network;
    if (!op || !request || !snapshot || g.trial || this.failed) return;
    this.busy = true;
    const token = g.token;
    const { me, revision } = snapshot;
    try {
      if (op === 'restore') {
        const fresh = await request({ action: 'read-diary' }, me);
        if (!this.valid(g, token)) return;
        if (fresh.me !== me || fresh.revision !== revision) throw Error('DIARY_CONFLICT');
        this.busy = false;
        return await this.save(g, snapshot.entries, 0);
      }
      const now = await g.store.journal();
      if (!this.valid(g, token)) return;
      if (now !== this.local) return g.message('本机内容已变，请重新打开日记');
      const response = await request(
        { action: 'write-diary', revision, entries: op === 'clear' ? [] : this.entries },
        me,
      );
      if (!this.valid(g, token)) return;
      if (response.me !== me || response.revision !== revision + 1) throw Error();
      g.message(op === 'clear' ? '云端已清空，本机不变' : '已备份到当前账号');
    } catch (e) {
      const error = e as { code?: string; message?: string };
      if (this.valid(g, token))
        g.message(
          (error?.code || error?.message) === 'DIARY_CONFLICT'
            ? '云端已有更新，请重新核对'
            : '未确认同步结果，请重新核对',
        );
    } finally {
      if (this.valid(g, token)) {
        this.busy = false;
        g.dirty = true;
      }
    }
  }
}
