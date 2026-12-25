import type { Game } from './Game';
import { brown, cream, mid, leaf } from './Board';
import { linesOf } from './Diary';
import { copySave, type Save } from './Orchard';
import {
  type BulletinReceipt,
  applyBulletinReceipt,
  clearBulletinPending,
  receiptKey,
  startBulletinClaim,
  validBulletinReceipt,
} from './BulletinReceipt';

export type Bulletin = {
  id: string;
  title: string;
  body: string;
  coins: number;
  claimed: boolean;
  receipt?: BulletinReceipt;
};
export type BulletinResponse = {
  me: string;
  announcements?: Bulletin[];
  receipt?: BulletinReceipt;
};

function message(error: unknown) {
  switch ((error as { code?: string })?.code) {
    case 'GAME_DRAINING':
      return '果园联网维护中，请稍后领取';
    case 'GAME_DISABLED':
      return '果园联网服务暂时关闭';
    case 'SESSION_CHANGED':
    case 'SESSION_EXPIRED':
      return '登录身份已变化，请重新打开公告';
    case 'BULLETIN_UNAVAILABLE':
      return '这份补偿尚未开放或已结束';
    default:
      return '联网未完成，请稍后重试';
  }
}

export class Bulletins {
  private me = '';
  private items: Bulletin[] = [];
  private current = 0;
  private page = 0;
  private generation = 0;
  private busy = false;
  private notice = '';
  private loadFailed = false;

  back: Game['page'] = 'home';
  private target = '';
  private refreshAt = 0;
  private tickerStart = 0;
  private headlines: string[][] = [];
  private credit(g: Game, item: Bulletin) {
    const key = receiptKey(this.me, item.id);
    return (
      !g.save.bulletinReceipts.includes(key) &&
      (item.coins > 0 || item.claimed || !!item.receipt || g.save.bulletinPending.includes(key))
    );
  }

  hasGrant(g: Game) {
    return !!(
      g.onlineRank &&
      this.me &&
      (g.save.bulletinPending.some((key) => key.startsWith(this.me.toLowerCase() + ':')) ||
        this.items.some((item) => this.credit(g, item)))
    );
  }

  // The empty result is cached too. No placeholder or request per frame.
  home(g: Game) {
    if (!g.onlineRank || g.visitor) return;
    if (!this.busy && Date.now() >= this.refreshAt) void this.load(g);
    if (!this.items.length || !this.headlines.length) return;
    const y = g.h * 0.841 - 71,
      step = 16,
      left = mid - 98;
    let elapsed = g.clock - this.tickerStart;
    const time = (letters: string[]) => (g.save.reduced ? 6 : 1.25 + (letters.length * step) / 43);
    elapsed %= this.headlines.reduce((sum, line) => sum + time(line), 0);
    let i = 0;
    while (elapsed >= time(this.headlines[i])) {
      elapsed -= time(this.headlines[i]);
      i = (i + 1) % this.headlines.length;
    }
    const item = this.items[i],
      letters = this.headlines[i];
    const offset = g.save.reduced ? 0 : Math.max(0, elapsed - 0.95) * 43;
    g.rect(mid, y, 316, 39, '#26371ee1', 19, '#fff2b89c', 1.2);
    g.text('公告', mid - 130, y, 15, '#ffe092', 36);
    g.rect(mid - 108, y, 1, 18, '#fff1b66e', 0);
    const first = Math.floor(offset / step);
    for (let j = first; j < Math.min(letters.length, first + 15); j++) {
      const x = left + j * step - offset;
      const fade = Math.min(1, (x - left + 10) / 10, (mid + 134 - x) / 10);
      if (fade <= 0) continue;
      const alpha = Math.round(255 * fade)
        .toString(16)
        .padStart(2, '0');
      g.text(letters[j], x, y, 15, cream + alpha, step);
    }
    g.text('›', mid + 142, y - 1, 20, '#ffe092', 15);
    g.hit('bulletin-ticker', '公告 · ' + item.title, mid, y, 316, 44, () => this.open(g, item.id));
  }

  open(g: Game, target = '') {
    this.back = g.page;
    this.target = target;
    this.items = [];
    this.me = '';
    this.notice = '';
    this.current = this.page = 0;
    g.go('announcements');
    void this.load(g);
  }

  private async load(g: Game) {
    const generation = ++this.generation;
    this.loadFailed = false;
    this.refreshAt = Date.now() + 60000;
    this.busy = true;
    g.dirty = true;
    try {
      if (!g.host.network || g.trial || g.visitor) {
        this.items = [];
        this.me = '';
        this.notice = '联网后可查看来信和领取补偿';
        return;
      }
      const result: BulletinResponse = await g.host.network({ action: 'announcements' });
      if (generation !== this.generation || g.trial || g.visitor) return;
      if (
        !receiptKey(result?.me, 'check') ||
        !Array.isArray(result.announcements) ||
        result.announcements.length > 50 ||
        !result.announcements.every(
          (item) =>
            !!item &&
            !!receiptKey(result.me, item.id) &&
            typeof item.title === 'string' &&
            item.title.length > 0 &&
            item.title.length <= 160 &&
            typeof item.body === 'string' &&
            item.body.length <= 600 &&
            Number.isSafeInteger(item.coins) &&
            item.coins >= 0 &&
            item.coins <= 1_000_000 &&
            typeof item.claimed === 'boolean' &&
            (item.receipt === undefined ||
              (validBulletinReceipt(item.receipt) && item.receipt.id === item.id)),
        )
      )
        throw Error('Invalid announcements');
      this.me = result.me;
      const changed =
        this.items.length !== result.announcements.length ||
        this.items.some((item, i) => item.id !== result.announcements![i].id);
      this.items = result.announcements;
      this.headlines = this.items.map((item) => {
        const body = Array.from(item.body.trim().replace(/\s+/g, ' '));
        return Array.from(
          item.title.trim().replace(/\s+/g, ' ') +
            (body.length ? ' · ' + body.slice(0, 40).join('') + (body.length > 40 ? '…' : '') : ''),
        );
      });
      if (changed) this.tickerStart = g.clock;
      this.current = Math.max(
        0,
        this.items.findIndex((item) =>
          this.target ? item.id === this.target : this.credit(g, item),
        ),
      );
      this.page = 0;
      this.notice = '';
    } catch (error) {
      if (generation === this.generation) {
        this.items = [];
        this.me = '';
        this.loadFailed = true;
        this.notice = message(error);
      }
    } finally {
      if (generation === this.generation) {
        this.busy = false;
        g.dirty = true;
      }
    }
  }

  // Use a single durable garden save for the coin credit and receipt. A failed
  // write leaves the pending intent intact so a repeated server response can
  // never award money twice or silently consume the original grant.
  private async commit(g: Game, next: Save) {
    if (g.saving || g.trial || g.visitor || g.store.conflict) return false;
    const live = g.save;
    g.saving = true;
    try {
      if (!(await g.store.write(next))) return false;
      Object.assign(live, next);
      return true;
    } catch {
      return false;
    } finally {
      g.saving = false;
      g.dirty = true;
    }
  }

  private async claim(g: Game, id: string) {
    if (this.busy || !g.host.network || g.trial || g.visitor || g.saving || !this.me) return;
    const me = this.me,
      key = receiptKey(me, id),
      token = g.token;
    if (!key || g.save.bulletinReceipts.includes(key)) return;
    const generation = ++this.generation;
    this.busy = true;
    this.notice = '';
    g.dirty = true;
    try {
      if (!g.save.bulletinPending.includes(key)) {
        const next = copySave(g.save);
        if (!startBulletinClaim(next, me, id) || !(await this.commit(g, next))) {
          this.notice = '请先恢复本机存档，再领取补偿';
          return;
        }
      }
      if (token !== g.token || generation !== this.generation) return;
      const result: BulletinResponse = await g.host.network(
        { action: 'claim-announcement', id },
        me,
      );
      if (token !== g.token || generation !== this.generation) return;
      if (result.me !== me || !validBulletinReceipt(result.receipt) || result.receipt.id !== id)
        throw Error('Invalid bulletin receipt');
      const next = copySave(g.save);
      if (!applyBulletinReceipt(next, me, result.receipt) || !(await this.commit(g, next))) {
        this.notice = '补偿已登记，存档恢复后可补记到账';
        return;
      }
      if (generation === this.generation && token === g.token) {
        this.items = this.items.map((item) =>
          item.id === id ? { ...item, claimed: true, receipt: result.receipt } : item,
        );
        g.audio('coin');
        this.notice = `补偿到账 · +${result.receipt.coins} 金币`;
        g.message(this.notice);
      }
    } catch (error) {
      if (generation !== this.generation || token !== g.token) return;
      if ((error as { code?: string })?.code === 'BULLETIN_UNAVAILABLE') {
        const next = copySave(g.save);
        clearBulletinPending(next, me, id);
        await this.commit(g, next);
      }
      this.notice = message(error);
    } finally {
      if (generation === this.generation) {
        this.busy = false;
        g.dirty = true;
      }
    }
  }

  show(g: Game) {
    const item = this.items[this.current];
    const pending = this.me
      ? g.save.bulletinPending
          .filter((key) => key.startsWith(this.me.toLowerCase() + ':'))
          .map((key) => key.slice(key.indexOf(':') + 1))
      : [];
    const y = g.panel('果园信箱', item ? 570 : this.notice || pending.length ? 398 : 324, () =>
      g.go(this.back),
    );
    if (item) {
      const lines = [...linesOf(item.title), '', ...linesOf(item.body)];
      const pages = Math.max(1, Math.ceil(lines.length / 10));
      this.page = Math.min(this.page, pages - 1);
      const offset = this.page * 10;
      g.rect(mid, y + 190, 304, 260, '#fff9e9', 16, '#e9c380');
      lines
        .slice(offset, offset + 10)
        .forEach((line, i) => g.text(line, mid, y + 80 + i * 24, 16, brown, 288));
      if (pages > 1) {
        g.button(
          'bulletin-prev-page',
          '上一页',
          85,
          y + 335,
          85,
          () => {
            this.page = Math.max(0, this.page - 1);
            g.dirty = true;
          },
          this.page ? 'milk' : 'off',
          44,
          14,
        );
        g.text(`${this.page + 1} / ${pages}`, mid, y + 335, 14, leaf);
        g.button(
          'bulletin-next-page',
          '下一页',
          305,
          y + 335,
          85,
          () => {
            this.page = Math.min(pages - 1, this.page + 1);
            g.dirty = true;
          },
          this.page + 1 < pages ? 'milk' : 'off',
          44,
          14,
        );
      }
      if (this.items.length > 1) {
        g.button(
          'bulletin-prev',
          '上一条',
          85,
          y + 386,
          85,
          () => {
            this.current = Math.max(0, this.current - 1);
            this.page = 0;
            g.dirty = true;
          },
          this.current ? 'milk' : 'off',
          44,
          14,
        );
        g.text(`${this.current + 1} / ${this.items.length}`, mid, y + 386, 14, leaf);
        g.button(
          'bulletin-next',
          '下一条',
          305,
          y + 386,
          85,
          () => {
            this.current = Math.min(this.items.length - 1, this.current + 1);
            this.page = 0;
            g.dirty = true;
          },
          this.current + 1 < this.items.length ? 'milk' : 'off',
          44,
          14,
        );
      }
      const key = receiptKey(this.me, item.id);
      const received = g.save.bulletinReceipts.includes(key);
      const awaiting = pending.includes(item.id) || item.claimed || !!item.receipt;
      if (received || awaiting || item.coins > 0 || item.claimed) {
        const coins = item.receipt?.coins ?? item.coins;
        const canClaim = !received && !this.busy && (awaiting || item.coins > 0);
        g.text(coins ? `金币补偿 · ${coins}` : '金币补偿', mid, y + 422, 16, leaf);
        g.button(
          'bulletin-claim',
          received ? '已领取' : awaiting ? '补记到账' : item.coins > 0 ? '领取金币' : '已结束',
          mid,
          y + 466,
          188,
          () => {
            if (canClaim) void this.claim(g, item.id);
          },
          canClaim ? 'green' : 'off',
          46,
        );
      }
    } else {
      g.p.image('mailbox', mid, y + 157, 122);
      g.text(this.busy ? '正在收信…' : this.notice || '暂无来信', mid, y + 259, 17, brown, 293);
      if (this.loadFailed && g.onlineRank && !g.visitor && !this.busy)
        g.button('bulletin-refresh', '再试一次', mid, y + 335, 156, () => void this.load(g));
    }
    const otherPending = pending.find((id) => id !== item?.id);
    if (otherPending)
      g.button(
        'bulletin-retry',
        '补记待到账的金币',
        mid,
        y + (item ? 520 : 331),
        240,
        () => {
          if (!this.busy) void this.claim(g, otherPending);
        },
        this.busy ? 'off' : 'milk',
        44,
        15,
      );
    else if (item && this.notice) g.text(this.notice, mid, y + 522, 14, leaf, 310);
  }
}
