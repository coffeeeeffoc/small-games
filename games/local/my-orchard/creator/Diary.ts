import { localRegion } from './Climate';
import { quotaError } from './SaveStore';
import type { Game } from './Game';

export type Entry = { at: number; city: number; text: string };
export function validEntries(items: unknown): items is Entry[] {
  if (!Array.isArray(items)) return false;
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
type Confirmation = 'delete' | 'discard';

// The notebook stays on this device, separate from garden saves and invitations.
export class Diary {
  entries: Entry[] = [];
  private local = '';
  private trialNotes: Entry[] = [];
  inputting = false;
  busy = false;
  failed = false;
  index = 0;
  sheet = 0;
  editing = false;
  creating = false;
  draft = '';
  confirm?: Confirmation;
  private lastText?: string;
  private rows: string[] = [];
  lines(text: string) {
    if (text !== this.lastText) {
      this.lastText = text;
      this.rows = linesOf(text);
    }
    return this.rows;
  }
  private valid(g: Game, token: number) {
    return g.token === token && g.page === 'diary' && !g.visitor;
  }
  async open(g: Game) {
    if (g.visitor || g.camera.area !== 'cabin') return;
    g.go('diary');
    const token = g.token;
    this.busy = true;
    this.inputting = this.failed = this.editing = false;
    this.confirm = undefined;
    this.draft = '';
    this.entries = [];
    this.index = this.sheet = 0;
    try {
      const raw = g.trial ? JSON.stringify(this.trialNotes) : await g.store.journal();
      if (!this.valid(g, token)) return;
      if (typeof raw !== 'string') throw Error('INVALID_NOTEBOOK');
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

      return;
    }
    if (this.editing) {
      if (this.draft !== (this.creating ? '' : this.entries[this.index]?.text))
        this.confirm = 'discard';
      else this.editing = false;
      return;
    }

    this.entries = [];
    this.local = this.draft = '';
    this.lastText = undefined;
    this.rows = [];
    g.play();
  }
  begin(g: Game, creating: boolean) {
    if (this.busy || g.visitor || this.failed) return;
    this.editing = true;
    this.creating = creating;
    this.sheet = 0;
    this.draft = creating ? '' : this.entries[this.index].text;
    if (g.host.editText) void this.input(g);
  }
  async input(g: Game, paste = false) {
    if (this.busy || !this.editing || g.visitor) return;
    const token = g.token;
    this.inputting = this.busy = true;
    let commit = false;
    const preview = (text: string) => {
      if (!this.valid(g, token)) return;
      this.draft = text.replace(/\r\n?/g, '\n').replace(/\t/g, ' ');
      g.dirty = true;
    };
    try {
      const value = paste
        ? await g.host.pasteNote?.()
        : await g.host.editText?.(this.draft, preview, g.save.reduced);
      if (!this.valid(g, token) || value == null) return;
      const text = typeof value === 'string' ? value : value.text;
      if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ud800-\udfff]/u.test(text))
        return g.message('有无法识别的字符，请换个写法');
      preview(text);
      this.sheet = 0;
      commit = typeof value !== 'string' && value.save;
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
        this.inputting = this.busy = false;
        g.dirty = true;
      }
    }
    if (commit) await this.commit(g);
  }
  private async save(g: Game, next: Entry[], index: number) {
    if (this.busy || g.visitor || this.failed) return;
    if (!validEntries(next)) return g.message('请检查日记内容');
    const value = JSON.stringify(next);
    const token = g.token;
    this.busy = true;
    try {
      if (g.trial) this.trialNotes = next;
      else await g.store.journal({ previous: this.local, next: value });
      if (!this.valid(g, token)) return;
      const deleted = next.length < this.entries.length;
      this.entries = next;
      this.index = Math.max(0, Math.min(next.length - 1, index));
      this.sheet = 0;
      this.local = value;
      this.editing = false;
      this.draft = '';
      g.message(g.trial ? '仅写入试用副本' : deleted ? '已删除' : '已保存');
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
    const text = this.draft;
    if (!text.trim()) return g.message('写下此刻的心情吧');
    const next = this.entries.slice();
    if (this.creating) next.unshift({ text, at: Date.now(), city: localRegion(g.save).id });
    else next[this.index] = { ...next[this.index], text };
    return this.save(g, next, this.creating ? 0 : this.index);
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
  }
}
