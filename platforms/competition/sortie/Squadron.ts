import { createGameServices } from '../game-services.js';
import {
  STICKERS,
  gameGoods,
  newWallet,
  ownsGood,
  equippedGoods,
  transact,
  wheelPrizes,
  clubTasks,
  clubPeriods,
  countClubPlay,
  claimClubTask,
} from '../../../games/local/carrom-club/src/club-wallet.mjs';
import type { Archive } from './Archive.ts';
import { versionOf, FRONT, Log } from './arena.ts';
import type { Engine } from './arena.ts';
const host = globalThis as any;
export const stickers = STICKERS;
export const active = (r: any) => r?.status === 'waiting' || r?.status === 'playing';
export const requestId = () =>
  host.crypto?.randomUUID?.() ||
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (k) => {
    const r = Math.floor(Math.random() * 16);
    return (k === 'x' ? r : (r & 3) | 8).toString(16);
  });
const friendly: Record<string, string> = {
  SESSION_EXPIRED: '身份已过期，请重新连接',
  IDENTITY_CHANGED: '身份已切换，请重新进入游戏',
  RULE_VERSION_CHANGED: '请更新游戏版本后再连接',
  ROOM_NOT_FOUND: '房间已关闭',
  INVITATION_NOT_FOUND: '房间已关闭，可重新开房',
  INVITATION_EXPIRED: '邀请已过期',
  GAME_CANCELLED: '本局已取消，请重新开始',
  ROOM_FULL: '房间已满',
  NOT_A_MEMBER: '已离开这间房',
  MATCH_CLOSED: '这场比赛已结束',
  ACTIVE_ROOM: '请先返回已有房间',
  LEVEL_LOCKED: '请先完成上一关',
  INVALID_LEVEL: '这关尚未解锁',
  INVALID_INPUT: '请检查输入内容',
  INVALID_PASSWORD: '口令不对，请确认后重试',
  RATE_LIMITED: '休息几秒再试',
  INVALID_NICKNAME: '请换个昵称',
  NOT_FRIENDS: '请先加为好友',
  RECIPIENT_OFFLINE: '对方已离线，可以先加好友',
  RECIPIENT_UNAVAILABLE: '暂时无法送达',
  CHAT_RATE_LIMIT: '发言请间隔三秒',
  INVITATION_UNAVAILABLE: '房间暂时无法邀请',
  MATCH_QUEUE_ONLY: '随机匹配房不能直接加入',
  GAME_DISABLED: '在线服务暂未开放',
  GAME_UNAVAILABLE: '在线服务暂未开放',
  RUN_EXPIRED: '战役已超时，请重新挑战',
  RUN_AHEAD_OF_TIME: '时钟同步中，请稍后重试',
  RUN_CLOSED: '本次记录已关闭',
  STORAGE_UNAVAILABLE: '无法保存，请检查设备空间',
};
// A cancelled/retired seat will never be restored by retrying. Transient
// network errors and temporarily disabled service must keep their receipt.
export function retiredRoom(error: any) {
  return [
    'GAME_CANCELLED',
    'INVITATION_NOT_FOUND',
    'INVITATION_EXPIRED',
    'WRONG_GAME',
    'NOT_A_MEMBER',
    'ROOM_NOT_FOUND',
    'ROOM_NOT_AVAILABLE',
    'RULE_VERSION_CHANGED',
  ].includes(error?.code);
}
export function reason(error: any) {
  return (
    friendly[error?.code] ||
    (!error?.code && /[\u4e00-\u9fa5]/.test(error?.message)
      ? error.message
      : '连接未成功，请稍后重试')
  );
}
export type Clear = { level: number; score: number; stars: number; ms: number };
function ledger(s: string | null) {
  try {
    const data = JSON.parse(s || '');
    if (data?.book && typeof data.book === 'object' && validWallet(data.wallet)) return data;
  } catch {
    /* A malformed local record cannot contaminate an online account. */
  }
  return { book: {}, wallet: newWallet() };
}
function validWallet(w: any) {
  return (
    w &&
    Number.isSafeInteger(w.balance) &&
    w.balance >= 0 &&
    Array.isArray(w.receipts) &&
    Array.isArray(w.owned) &&
    w.equipped &&
    Array.isArray(w.recentDraws)
  );
}
// The local ledger never populates a remote balance, a leaderboard or a room.
// A pending receipt is bound to game + environment + player, and persisted
// before the request is sent so a lost reply can be safely retried.
export class Squadron {
  readonly engine: Engine;
  readonly gameId: string;
  readonly goods: ReturnType<typeof gameGoods>;
  readonly levels: readonly { id: string }[];
  readonly version: string;
  api: any = null;
  storage: Archive;
  configured = false;
  // A production switch is distinct from a temporary connection failure.
  serviceClosed = false;
  connecting = false;
  online = false;
  owner = '';
  scope = 'local';
  ledger: any;
  wallet: any;
  mail: any = null;
  seen: string[] = [];
  rooms: any[] = [];
  room: any = null;
  returning: any = null;
  ranks: any = null;
  history: any[] = [];
  offset = 0;
  busy = false;
  closed = false;
  fault = '';
  syncMessage = '';
  binding = 0;
  mailSerial = 0;
  walletSerial = 0;
  roomSerial = 0;
  polling = false;
  nextPing = 0;
  nextRoom = 0;
  confirmed = 0;
  pending: any = null;
  order: any = null;
  changing = false;
  dirty: () => void;
  constructor(
    storage: Archive,
    engine: Engine,
    levels: readonly { id: string }[],
    dirty: () => void,
  ) {
    this.storage = storage;
    this.engine = engine;
    this.levels = levels;
    this.dirty = dirty;
    this.gameId = engine.id;
    this.version = versionOf(engine.id);
    this.goods = gameGoods(engine.id);
    this.ledger = ledger(storage.getItem('operations-v1'));
    this.wallet = this.ledger.wallet;
    this.configured = !!host.__COMPETITION_CONFIG__?.competitionEnabled;
    if (storage.volatile) {
      this.fault = '本机存储不可用 · 仅临时练习';
      this.configured = false;
    }
    if (this.configured) {
      try {
        this.api = createGameServices({
          gameId: this.gameId,
          ruleVersion: this.version,
          // A native session must use wx.getStorageSync and wx.setStorageSync
          // with the same identity key. Only H5 uses IndexedDB compare-and-set.
          storage:
            host.__COMPETITION_CONFIG__.platform === 'wechat' && host.wx ? undefined : storage,
        } as any);
      } catch (e: any) {
        this.fault = reason(e);
      }
    }
  }
  get day() {
    return clubPeriods(this.time).day;
  }
  get time() {
    return Date.now() + this.offset;
  }
  get jobs() {
    return clubTasks(this.wallet, this.time, this.gameId === FRONT ? '本周突围' : '本周出击');
  }
  get gear() {
    return equippedGoods(this.wallet, this.time, this.goods);
  }
  get availableGoods() {
    return this.online ? this.goods : this.goods.filter((item: any) => item.id !== 'tea-stickers');
  }
  get prizes() {
    return wheelPrizes(this.wallet, this.time, this.availableGoods);
  }
  get book() {
    return this.ledger.book;
  }
  get unlocked() {
    return Math.min(
      this.levels.length,
      1 +
        (this.online
          ? this.confirmed
          : Math.max(
              0,
              ...Object.keys(this.book)
                .map(Number)
                .filter((n) => n >= 1 && n <= this.levels.length && Number.isInteger(n)),
            )),
    );
  }
  get available() {
    return !!(this.api && this.online);
  }
  get unread() {
    return (
      !!this.mail &&
      (this.mail.incoming.length > 0 ||
        this.mail.inbox.some(
          (m: any) => m.playerId !== this.owner && !this.seen.includes('m' + m.id),
        ) ||
        this.mail.announcements.some(
          (m: any) => !this.seen.includes('a' + m.id) || this.claimable(m),
        ))
    );
  }
  claimable(m: any) {
    return (
      m.compensation &&
      m.compensation.claimUntil > this.time &&
      !this.wallet.receipts.includes('bulletin:' + m.id)
    );
  }
  owned(id: string) {
    return ownsGood(this.wallet, id, this.time, this.goods);
  }
  key(k: string) {
    return 'sortie:' + this.scope + ':' + k;
  }
  async readMessage(m: any) {
    const id = m.title ? 'a' + m.id : 'm' + m.id;
    this.seen = [id, ...this.seen.filter((x: any) => x !== id)].slice(0, 150);
    await this.storage.write(this.key('seen'), this.seen);
  }
  guard() {
    if (!this.online || this.closed) throw Error('请先连接联机服务');
    if (this.api.savedOwner()?.playerId !== this.owner) throw Error('身份已切换，请重新进入');
  }
  async call(operation: string, body?: any) {
    this.guard();
    const data = await this.api.club(operation, body, this.owner);
    this.guard();
    return data;
  }
  async connect(canBind: () => boolean = () => true, bound: () => void = () => {}) {
    if (this.connecting || !this.api || this.closed || this.busy) return;
    if (this.online) {
      await Promise.all([this.refreshMail(), this.refreshWallet(), this.retry()]);
      return;
    }
    this.connecting = true;
    this.dirty();
    try {
      const id = (await this.api.session()).playerId;
      const [state, box, board, meta] = await Promise.all([
        this.api.club('wallet', undefined, id),
        this.api.club('lobby', undefined, id),
        this.api.club('rankings', { board: 'progress', mode: 'campaign' }, id),
        this.api.metadata(),
      ]);
      if (meta.versions?.multiplayer !== this.version)
        throw Object.assign(Error(), { code: 'RULE_VERSION_CHANGED' });
      if (this.closed || !canBind() || this.api.savedOwner()?.playerId !== id || box.me.id !== id)
        return;
      this.owner = id;
      this.scope = this.api.authority + '|' + id;
      this.mail = box;
      this.seen = this.storage.read(this.key('seen'), []);
      this.returning = this.storage.read(this.key('seat'));
      this.pending = this.storage.read(this.key('clear'));
      this.order = this.storage.read(this.key('order'));
      this.confirmed = board.me?.value || 0;
      this.ledger = { book: this.storage.read(this.key('book'), {}) };
      for (let i = 1; i <= this.confirmed; i++) this.ledger.book[i] ??= { stars: 1 };
      this.acceptWallet(state);
      this.online = true;
      this.serviceClosed = false;
      this.fault = '';
      this.binding++;
      bound();
      this.nextPing = Date.now() + 10000;
      await this.retry();
    } catch (e: any) {
      this.serviceClosed =
        !this.online && ['GAME_DISABLED', 'GAME_UNAVAILABLE'].includes((e as any)?.code);
      this.fault = reason(e);
      if (!this.serviceClosed) throw e;
    } finally {
      this.connecting = false;
      this.dirty();
    }
  }
  async retry() {
    if (this.pending) await this.verify();
    if (this.order && !this.busy) await this.trade('retry');
  }
  acceptWallet(result: any) {
    this.wallet = result.wallet;
    this.offset = result.serverNow - Date.now();
    this.walletSerial++;
    this.dirty();
  }
  async refreshWallet() {
    const n = ++this.walletSerial;
    const w = await this.call('wallet');
    if (n === this.walletSerial) this.acceptWallet(w);
  }
  async refreshMail() {
    const n = ++this.mailSerial;
    const box = await this.call('lobby');
    if (n === this.mailSerial && box.me.id === this.owner) {
      this.mail = box;
      this.fault = '';
      this.dirty();
    }
  }
  async updateLedger<T>(mutate: (data: any) => T) {
    const result = await this.storage.mutate('operations-v1', (raw) => {
      const local = ledger(raw);
      const result = mutate(local);
      return { next: JSON.stringify(local), result: { result, local } };
    });
    if (!this.online) {
      this.ledger = result.local;
      this.wallet = result.local.wallet;
    }
    this.dirty();
    return result.result;
  }
  async trade(action: string, id = '') {
    if (this.busy || (this.connecting && !this.online)) throw Error('正在确认，请稍候');
    this.busy = true;
    try {
      if (!this.online) {
        if (action === 'claim' || action === 'retry') throw Error('请先连接联机服务');
        if (action === 'purchase' && id === 'tea-stickers') throw Error('贴纸仅在联机时使用');
        return await this.updateLedger((local) => {
          const w = local.wallet,
            prev = w.lastPrize;
          const message =
            action === 'task'
              ? claimClubTask(w, id, this.time)
              : transact(w, action, id, this.day, Math.random, this.time, this.availableGoods);
          return { message, prize: w.lastPrize === prev ? null : w.lastPrize };
        });
      }
      if (this.storage.volatile) throw Error('请恢复设备存储后再交易');
      const repeat = !!this.order;
      if (!repeat) {
        const cmd = { action, id, requestId: requestId() };
        await this.storage.durable(this.key('order'), cmd);
        this.order = cmd;
      }
      let result;
      try {
        result = await this.call('wallet', this.order);
      } catch (e: any) {
        if (['INVALID_ITEM', 'INVALID_INPUT', 'SEQUENCE_CONFLICT'].includes(e.code)) {
          await this.storage.write(this.key('order'), null);
          this.order = null;
        }
        throw e;
      }
      this.acceptWallet(result);
      await this.storage.write(this.key('order'), null);
      this.order = null;
      return { message: (repeat ? '已确认上次操作 · ' : '') + result.message, prize: result.prize };
    } finally {
      this.busy = false;
      this.dirty();
    }
  }
  async board(index: number, level: number) {
    const board = ['progress', 'level-time', 'level-score', 'points', 'win-rate'][index];
    const result = await this.call('rankings', {
      board,
      ...(index < 3 ? { mode: 'campaign' } : {}),
      ...(index === 1 || index === 2 ? { level } : {}),
    });
    if (index === 0) this.confirmed = result.me?.value || 0;
    return result;
  }
  async rename(nickname: string) {
    this.guard();
    await this.api.updateProfile({ nickname });
    await this.refreshMail();
  }
  async friend(action: string, playerId: string) {
    await this.call('friends', { action, playerId });
    await this.refreshMail();
  }
  // All channels share the three-second limit in carrom/community.ts.
  private nextMessage = 0;
  get messageDelay() {
    return Math.max(0, Math.ceil((this.nextMessage - Date.now()) / 1000));
  }
  async send(text: string, recipientId?: string, roomCode?: string, sticker?: string) {
    if (this.messageDelay) throw Error('稍等 ' + this.messageDelay + ' 秒再发言');
    await this.call('messages', {
      requestId: requestId(),
      text,
      ...(recipientId ? { recipientId } : {}),
      ...(roomCode ? { roomCode } : {}),
      ...(sticker ? { sticker } : {}),
    });
    this.nextMessage = Date.now() + 3000;
    await this.refreshMail();
  }
  async launch(level: number, craft = '') {
    this.guard();
    if (this.returning || active(this.room)) throw Error('请先返回或离开对战房');
    if (this.pending) await this.verify();
    const r = await this.api.startRun({
      playerId: this.owner,
      mode: 'campaign',
      levelId: this.levels[level - 1].id + (craft ? '-' + craft : ''),
    });
    this.guard();
    const log = new Log(r.id, level, r.seed);
    // Upload sealed batches only. Keep the originals until finish so a lost
    // reply can be retried with exactly the same sequence and input.
    const owner = this.owner;
    let sent = 0;
    let sending = false;
    const flush = async () => {
      while (log.checkpoint && sent < log.batches.length - 1) {
        this.guard();
        if (this.owner !== owner) return;
        await this.api.appendFrames({ runId: log.id, seq: sent + 1, frames: log.batches[sent] });
        sent++;
      }
    };
    log.checkpoint = () => {
      if (sending) return;
      sending = true;
      void flush()
        .catch(() => {})
        .finally(() => {
          sending = false;
        });
    };
    return log;
  }
  cancel(log?: Log | null) {
    if (!log || this.pending?.id === log.id) return;
    log.checkpoint = undefined;
    void this.api
      .cancelRun({ runId: log.id, playerId: this.owner })
      .catch(() => {})
      .finally(() => this.api.discardRun(log.id));
  }
  async settle(clear: Clear, log?: Log | null) {
    if (!this.online) {
      await this.updateLedger((local) => {
        const prior = local.book[clear.level];
        local.book[clear.level] = {
          score: Math.max(prior?.score || 0, clear.score),
          stars: Math.max(prior?.stars || 0, clear.stars),
          ms: Math.min(prior?.ms || Infinity, clear.ms),
        };
        local.wallet.games++;
        countClubPlay(local.wallet, this.time);
        if (!prior) local.wallet.balance += 10;
        this.syncMessage = prior ? '本机战绩已更新' : '本机首通 +10 金币';
      });
      return;
    }
    if (!log || log.level !== clear.level || this.pending) throw Error('本次未开始计分，请重试');
    this.syncMessage = '正在核验战绩';
    log.checkpoint = undefined;
    this.pending = {
      id: log.id,
      level: log.level,
      seed: log.seed,
      batches: log.batches,
      stats: clear,
    };
    await this.storage.durable(this.key('clear'), this.pending);
    await this.verify();
  }
  verifying: any = null;
  verify() {
    if (this.verifying) return this.verifying;
    this.verifying = this.complete().finally(() => {
      this.verifying = null;
      this.dirty();
    });
    return this.verifying;
  }
  async complete() {
    this.guard();
    const job = this.pending;
    if (!job) return;
    const runId = job.id;
    try {
      const info = await this.api.getRun({ runId, playerId: this.owner });
      if (info.status === 'finished' && !info.settlement && info.expiresAt <= Date.now())
        throw Object.assign(Error(), { code: 'RUN_EXPIRED' });
      let result = info.settlement;
      if (!result && info.status !== 'finished') {
        let seq = info.seq;
        if (!Number.isSafeInteger(seq) || seq < 0 || seq > job.batches.length)
          throw Object.assign(Error(), { code: 'RUN_CLOSED' });
        for (const frames of job.batches.slice(seq))
          await this.api.appendFrames({ runId, seq: ++seq, frames });
        result = await this.api.finishRun({ runId, seq });
      }
      this.guard();
      const first = job.level > this.confirmed;
      const rankings = await this.board(0, job.level);
      if (!result?.accepted || !(rankings.me?.value >= job.level))
        throw Object.assign(Error(), { code: 'RUN_CLOSED' });
      const prev = this.book[job.level] || {};
      this.book[job.level] = {
        ms: Math.min(prev.ms || Infinity, job.stats.ms),
        score: Math.max(prev.score || 0, job.stats.score),
        stars: Math.max(prev.stars || 0, job.stats.stars),
      };
      await this.storage.write(this.key('book'), this.book);
      this.syncMessage = first ? '首通奖励  +10 金币' : '成绩已核验';
      await this.finishReceipt(job);
      await this.refreshWallet().catch(() => {
        this.fault = '请刷新钱包';
      });
    } catch (e: any) {
      this.syncMessage = '待核验 · 点击重试';
      if (
        [
          'RUN_CLOSED',
          'GAME_CANCELLED',
          'RUN_FINISHED',
          'RUN_EXPIRED',
          'RUN_NOT_FOUND',
          'RULE_VERSION_CHANGED',
          'ILLEGAL_ACTION',
        ].includes(e.code)
      ) {
        this.syncMessage = ['GAME_CANCELLED', 'RUN_EXPIRED'].includes(e.code)
          ? reason(e)
          : '记录未通过，请重试本关';
        await this.finishReceipt(job);
      }
      throw e;
    }
  }
  async finishReceipt(job: any) {
    if (this.pending !== job) return;
    try {
      await this.storage.write(this.key('clear'), null);
    } finally {
      if (this.pending === job) this.pending = null;
      this.api.discardRun(job.id);
    }
  }
  async list() {
    this.guard();
    this.rooms = (await this.api.listRooms()).rooms.filter(
      (x: any) => x.version === this.version && x.status !== 'finished' && !x.quickMatch,
    );
    this.dirty();
  }
  async adopt(r: any) {
    this.guard();
    if (r.game !== this.gameId || r.version !== this.version)
      throw Object.assign(Error(), { code: 'RULE_VERSION_CHANGED' });
    if (r.players[r.you]?.id !== this.owner) throw Object.assign(Error(), { code: 'NOT_A_MEMBER' });
    const changed = r.code !== this.room?.code;
    this.room = r;
    this.fault = '';
    this.nextRoom = Date.now() + 1000;
    if (changed || this.returning || !active(r)) {
      this.returning = null;
      await this.storage.write(this.key('seat'), active(r) ? r.code : null);
    }
    this.dirty();
    return r;
  }
  async operate(op: string, code = '', password = '') {
    this.guard();
    if (this.changing) throw Error('房间正在更新');
    if ((active(this.room) || this.returning) && ['match', 'join', 'create'].includes(op))
      throw Error('请先返回已有的对战房');
    this.changing = true;
    this.roomSerial++;
    try {
      let response;
      const room = this.room;
      if (op === 'create')
        response = await this.api.createRoom({
          mode: this.engine.mode,
          visibility: password ? 'private' : 'public',
          ...(password ? { password } : {}),
        });
      else if (op === 'join') response = await this.api.joinRoom({ code, password });
      else if (op === 'match') {
        this.returning = { match: true };
        await this.storage.durable(this.key('seat'), this.returning);
        response = await this.api.match({ mode: this.engine.mode });
      } else if (op === 'recover')
        response =
          this.returning?.match === true
            ? await this.api.match({ mode: this.engine.mode, recover: true })
            : await this.api.getRoom({ code: this.returning || room?.code });
      else if (op === 'ready')
        response = await this.api.roomAction({
          code: room.code,
          operation: op,
          body: { ready: !room.players[room.you].ready },
        });
      else if (op === 'rematch') {
        response = await this.api.roomAction({ code: room.code, operation: op });
        if (!response.rematch) throw Error('未能建立下一场比赛');
        response = await this.api.joinRoom({ code: response.rematch, password });
      } else if (op === 'leave') {
        if (active(room)) await this.api.roomAction({ code: room.code, operation: op });
        await this.forget();
        return;
      }
      return await this.adopt(response);
    } catch (e: any) {
      if (
        ['match', 'recover', 'ready', 'leave'].includes(op) &&
        (retiredRoom(e) || e?.code === 'MATCH_CLOSED')
      ) {
        await this.forget();
      }
      throw e;
    } finally {
      this.changing = false;
      this.dirty();
    }
  }
  async forget() {
    this.roomSerial++;
    this.room = null;
    this.returning = null;
    await this.storage.write(this.key('seat'), null);
    this.dirty();
  }
  async sync(code: string, body?: any) {
    this.guard();
    if (this.changing || this.room?.code !== code) return;
    const n = this.roomSerial;
    try {
      const room = body
        ? await this.api.roomAction({ code, operation: 'actions', body })
        : await this.api.getRoom({ code });
      if (n === this.roomSerial && !this.closed) return await this.adopt(room);
    } catch (e: any) {
      if (n !== this.roomSerial || this.closed) return;
      if (retiredRoom(e)) {
        this.fault = reason(e);
        await this.forget();
      }
      throw e;
    }
  }
  tick(menu: boolean) {
    if (!this.online || this.closed) return;
    const now = Date.now();
    if (now >= this.nextPing) {
      this.nextPing = now + (menu ? 12000 : 32000);
      (menu ? this.refreshMail() : this.call('presence', {})).catch((e) => {
        this.fault = reason(e);
      });
    }
    if (
      this.room?.status === 'waiting' &&
      !this.polling &&
      !this.changing &&
      now >= this.nextRoom
    ) {
      this.nextRoom = now + 1150;
      this.polling = true;
      this.sync(this.room.code)
        .catch((e) => {
          this.fault = reason(e);
        })
        .finally(() => {
          this.polling = false;
        });
    }
  }
  localAccount() {
    if (
      this.closed ||
      this.changing ||
      this.busy ||
      this.connecting ||
      this.verifying ||
      active(this.room)
    )
      throw Error('请完成当前操作或离开对战房');
    this.closed = true;
    this.roomSerial++;
    return new Squadron(this.storage, this.engine, this.levels, this.dirty);
  }
  close() {
    this.closed = true;
    this.roomSerial++;
    this.storage.close();
  }
}
