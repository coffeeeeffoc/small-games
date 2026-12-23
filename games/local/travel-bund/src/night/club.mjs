import {
  createGameServices,
  createRunRecorder,
} from '../../../../../platforms/competition/game-services.js';
import {
  gameGoods,
  newWallet,
  chaseTasks,
  chasePeriods,
  countChaseGame,
  claimChaseTask,
  transact,
  ownsGood,
  equippedGoods,
  wheelPrizes,
} from '../../../carrom-club/src/club-wallet.mjs';
import { identityCache, uid } from './archive.mjs';
import { VERSION, DUEL } from './trail.mjs';

// Only acknowledged batches and settlement have stable run/sequence keys.
// Delay the built-in retry for these two requests across a short gateway
// restart. Never repeat entry, wallet or room operations here.
export function retryBatch(
  send,
  active,
  wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
) {
  return async (batch) => {
    const until = Date.now() + 9100;
    const backoff = [0, 500, 1200, 2300, 3950];
    for (const delay of backoff) {
      if (delay) await wait(delay);
      if (!active()) throw Object.assign(new Error('Run cancelled'), { code: 'RUN_CANCELLED' });
      try {
        return await send(batch);
      } catch (e) {
        if (
          e?.code !== 'SERVICE_UNAVAILABLE' ||
          delay === backoff[backoff.length - 1] ||
          Date.now() >= until
        )
          throw e;
      }
    }
  };
}

const gameId = 'travel-bund';
export const goods = gameGoods(gameId);
export const boards = [
  ['progress', '通关'],
  ['level-score', '得分'],
  ['level-time', '用时'],
  ['points', '积分'],
  ['win-rate', '胜率'],
];
export const statusText = {
  connecting: '正在与漫游社联络',
  recording: '计入挑战',
  syncing: '正在核验成绩',
  finished: '成绩已确认',
  practice: '练习记录',
  unavailable: '仅本机记录',
  local: '仅本机记录',
  'update-required': '请更新后再挑战',
};
export const errorText = (e) =>
  ({
    INVITATION_NOT_FOUND: '房间不存在或已经关闭',
    INVITATION_EXPIRED: '房间邀请已过期',
    GAME_CANCELLED: '对局已结束',
    CHAT_RATE_LIMIT: '发言间隔为 3 秒，请稍候',
    GAME_DISABLED: '漫游社暂未开放',
    GAME_MAINTENANCE: '漫游社维护中',
    IDENTITY_CHANGED: '账号已切换，请重新进入',
    SESSION_CHANGED: '会话已变更，请重新进入',
    REFRESH_EXPIRED: '身份已过期，请重新进入',
    STORAGE_UNAVAILABLE: '无法保存，请检查存储空间',
    CONFLICT: '其他页面已更新，请刷新再试',
    INVALID_ROOM: '请核对房间号',
    ROOM_NOT_FOUND: '房间已关闭',
    ROOM_FULL: '房间已满',
    NOT_A_MEMBER: '你已离开房间',
    MATCH_CLOSED: '对局已结束',
    MATCH_NOT_FOUND: '未找到先前的匹配',
    INVALID_PASSWORD: '房间密码不正确',
    ROOM_PASSWORD_REQUIRED: '请输入房间密码',
    PASSWORD_REQUIRED: '请输入房间密码',
    STALE_LEASE: '另一设备已接手对局',
    INVALID_INPUT: '请检查输入内容',
    ILLEGAL_ACTION: '请稍候再操作',
    MATCH_STARTING: '倒计时即将结束',
    MESSAGE_REJECTED: '请修改内容再发',
    RATE_LIMITED: '操作较快，稍等片刻再试',
    NOT_FRIENDS: '请先加为好友',
    BUILD_DISABLED: '当前版本已停用',
    RULE_VERSION_CHANGED: '请更新游戏',
    LEVEL_LOCKED: '请先完成上一关',
  })[e?.code] || '漫游社连接中断，可继续单人漫游';

const failure = (code) => Object.assign(Error(), { code });
export class Club {
  constructor(app) {
    this.a = app;
    const c = globalThis.__COMPETITION_CONFIG__;
    this.network =
      !!c &&
      c.enabled !== false &&
      c.competitionEnabled !== false &&
      !globalThis.SmallGamesH5Package?.offline &&
      !app.dev;
    this.offset = 0;
    this.revision = 0;
    this.next = 0;
    this.rankToken = 0;
    this.verified = undefined;
    this.owned = newWallet();
    this.online = false;
    this.drafts = new Map();
    if (!this.network) {
      const local = app.data.local;
      if (
        !Array.isArray(local?.owned) ||
        !Array.isArray(local?.receipts) ||
        !Number.isSafeInteger(local?.balance)
      )
        app.data.local = newWallet();
      this.owned = app.data.local;
      return;
    }
    this.cache = app.host.identity || identityCache(app.storage);
    this.api = createGameServices({
      gameId,
      ruleVersion: VERSION,
      multiplayerVersion: DUEL,
      storage: this.cache,
      sessionOwner: () => this.owner,
    });
  }
  recorderFor(session) {
    if (!this.network) return;
    const api = this.api;
    let owner;
    const active = () =>
      !this.a.disposed && !session.cancelled && !session.assist && owner === this.owner;
    return createRunRecorder(
      {
        ...api,
        appendFrames: retryBatch(api.appendFrames, active),
        finishRun: retryBatch(api.finishRun, active),
        startRun: async (request) => {
          try {
            owner = this.owner;
            return await api.startRun({ ...request, playerId: owner });
          } catch (error) {
            this.fail(error);
            throw error;
          }
        },
      },
      {
        startTimeoutMs: 3000,
        onStatus: (value) => {
          session.status = value;
          this.a.dirty();
        },
      },
    );
  }
  get scoreStatus() {
    return this.a.session?.status || 'local';
  }
  rememberLevel(level) {
    if (!Number.isSafeInteger(level) || level < 0 || level > 12) return;
    this.verified = Math.max(this.verified || 0, level);
    this.a.dirty();
  }
  async progress() {
    const owner = this.owner;
    try {
      const r = await this.call('rankings', { board: 'progress', mode: 'campaign' });
      if (owner === this.owner && (!r.me || r.me.id === owner))
        this.rememberLevel(r.me?.value || 0);
    } catch {
      /* A failed rank lookup does not block a server-authorized start. */
    }
  }
  get now() {
    return Date.now() + this.offset;
  }
  get day() {
    return chasePeriods(this.now).day;
  }
  get name() {
    return this.lobby?.me.name || (this.network ? '漫游旅人' : this.a.data.name);
  }
  get equipment() {
    return equippedGoods(this.owned, this.now, goods);
  }
  get tasks() {
    return chaseTasks(this.owned, this.now).map((t) =>
      t.id === 'week' ? { ...t, label: '每周寻景' } : t,
    );
  }
  get prizes() {
    return wheelPrizes(this.owned, this.now, goods);
  }
  has(id) {
    return ownsGood(this.owned, id, this.now, goods);
  }
  get state() {
    return this.online ? '已连接' : this.network ? this.error || '连接中' : '本机游玩';
  }
  get unread() {
    const l = this.lobby;
    return (
      l &&
      (l.incoming.length ||
        l.inbox.some((m) => m.playerId !== this.owner && !this.a.data.read.includes(m.id)) ||
        l.announcements.some(
          (b) =>
            !this.a.data.read.includes('a' + b.id) ||
            (b.coins > 0 && !this.owned.receipts.includes('bulletin:' + b.id)),
        ))
    );
  }
  key(k) {
    return this.owner + ':' + k;
  }
  require() {
    if (this.online) return true;
    if (this.network) void this.refresh();
    this.a.toast(this.network ? this.state : '离线版本 · 联机需连接服务');
    return false;
  }
  call(op, input) {
    return this.api.club(op, input, this.owner);
  }
  fail(e) {
    this.error = errorText(e);
    if (
      [
        'IDENTITY_CHANGED',
        'SESSION_CHANGED',
        'REFRESH_EXPIRED',
        'SERVICE_UNAVAILABLE',
        'GAME_DISABLED',
        'SESSION_EXPIRED',
      ].includes(e?.code)
    ) {
      this.online = false;
      this.next = Date.now() + 8000;
    }
    this.a.dirty();
  }
  balance(res) {
    this.offset = res.serverNow - Date.now();
    this.owned = res.wallet;
    this.a.dirty();
  }
  async refresh() {
    if (!this.network || this.a.disposed) return;
    if (!this.updating)
      this.updating = this.pull().finally(() => {
        this.updating = null;
      });
    return this.updating;
  }
  async pull() {
    try {
      if (!this.owner) {
        this.api.savedOwner();
        await this.cache.refresh?.();
        this.owner = this.api.savedOwner()?.playerId;
      }
      const user = await this.api.session();
      if (!user?.playerId || (this.owner && user.playerId !== this.owner))
        throw failure('IDENTITY_CHANGED');
      this.owner = user.playerId;
      const rev = this.revision;
      const [lobby, wallet] = await Promise.all([this.call('lobby'), this.call('wallet')]);
      if (this.a.disposed || lobby.me.id !== this.owner) return;
      this.lobby = lobby;
      this.kind = user.identityKind;
      if (!this.paying && rev === this.revision) this.balance(wallet);
      this.online = true;
      this.error = '';
      if (this.verified === undefined || this.progressAt < this.now) {
        this.progressAt = this.now + 60000;
        await this.progress();
      }
      if (!this.checked) {
        this.checked = true;
        this.seat = (await this.a.storage.read(this.key('seat')))?.value;
        if ((await this.a.storage.read(this.key('order')))?.value) await this.pay('recover');
        if (this.seat && !this.a.session && this.a.screen === 'home' && !this.a.modal)
          this.a.offerReturn();
      }
      if (this.a.screen === 'rooms') await this.rooms();
      this.a.dirty();
    } catch (e) {
      this.fail(e);
    } finally {
      this.next =
        Date.now() +
        (!this.online
          ? 12000
          : ['club', 'players', 'lobby', 'mail', 'rooms', 'room'].includes(this.a.screen)
            ? 4900
            : 19500);
    }
  }
  async rooms() {
    if (!this.online || this.listing) return;
    this.listing = true;
    try {
      this.list = (await this.api.listRooms()).rooms;
    } catch (e) {
      this.fail(e);
      this.list = null;
    } finally {
      this.listing = false;
      this.a.dirty();
    }
  }
  async pay(action, id = '') {
    if (this.paying || this.a.disposed || (this.network && !this.require())) return;
    this.paying = true;
    this.revision++;
    try {
      if (this.network) {
        const k = this.key('order'),
          storage = this.a.storage;
        if (storage.temporary) throw failure('STORAGE_UNAVAILABLE');
        let row = await storage.read(k);
        if (!row?.value) {
          if (action === 'recover') return;
          row = await storage.write(k, { action, id, requestId: uid() }, row?.version ?? null);
        }
        // An interrupted debit retains its original request id until its outcome is known.
        let result;
        try {
          result = await this.call('wallet', row.value);
        } catch (e) {
          if (['INVALID_INPUT', 'INVALID_ITEM'].includes(e.code))
            await storage.write(k, null, row.version);
          throw e;
        }
        this.balance(result);
        await storage.write(k, null, row.version);
        return this.paid(result);
      }
      const w = this.owned,
        before = w.lastPrize;
      const message =
        action === 'task'
          ? claimChaseTask(w, id, this.now)
          : transact(w, action, id, this.day, Math.random, this.now, goods);
      this.a.save();
      return this.paid({ message, prize: w.lastPrize !== before ? w.lastPrize : undefined });
    } catch (e) {
      this.fail(e);
      this.a.toast(errorText(e));
    } finally {
      this.paying = false;
      this.revision++;
      this.a.dirty();
    }
  }
  paid(result) {
    this.a.award(result);
    return result;
  }
  localWin(level) {
    if (this.network || this.a.dev) return;
    const w = this.owned,
      k = 'clear:city-v2:' + level;
    w.games++;
    countChaseGame(w, this.now);
    if (!w.receipts.includes(k)) {
      w.receipts.push(k);
      w.balance += 10;
      return 10;
    }
    return 0;
  }
  async social(task, success) {
    if (!this.require() || this.sending) return;
    this.sending = true;
    try {
      await task();
      this.a.toast(success);
      this.next = 0;
      await this.refresh();
      return true;
    } catch (e) {
      this.fail(e);
      this.a.toast(errorText(e));
    } finally {
      this.sending = false;
    }
  }
  rename(raw) {
    const nickname = raw.trim();
    if (!/^[\u3400-\u9fffA-Za-z0-9 ·_-]{2,16}$/.test(nickname))
      return this.a.toast('昵称需 2～16 个汉字、字母或数字');
    if (!this.network) {
      this.a.data.name = nickname;
      this.a.save();
      this.a.toast('昵称已修改');
      return;
    }
    return this.social(() => this.api.updateProfile({ nickname }), '昵称已修改');
  }
  relation(id) {
    return ['friends', 'incoming', 'outgoing', 'online'].find((k) =>
      this.lobby?.[k].some((row) => row.id === id),
    );
  }
  friend(person, action) {
    return this.social(
      () => this.call('friends', { playerId: person.id, action }),
      {
        request: '已提交好友申请',
        accept: '已成为好友',
        decline: '已婉拒',
        withdraw: '已撤回申请',
        remove: '已解除好友关系',
      }[action],
    );
  }
  send(raw, recipientId, roomCode, sticker) {
    const text = raw.trim();
    if (!text) return this.a.toast('请先写点什么');
    const key = [recipientId || '', roomCode || '', sticker || ''].join('/');
    let draft = this.drafts.get(key);
    if (draft?.text !== text) {
      draft = { text, requestId: uid() };
      this.drafts.set(key, draft);
    }
    return this.social(
      async () => {
        await this.call('messages', { ...draft, recipientId, roomCode, sticker });
        this.drafts.delete(key);
      },
      roomCode ? '约战邀请已发送' : '已发送',
    );
  }
  async rank(tab, level) {
    const token = ++this.rankToken;
    this.ranking = null;
    this.rankError = '';
    if (!this.online) {
      this.rankError = this.state;
      return;
    }
    try {
      const result = await this.call('rankings', {
        board: boards[tab][0],
        ...(tab < 3 ? { mode: 'campaign' } : {}),
        ...([1, 2].includes(tab) ? { level } : {}),
      });
      if (token === this.rankToken) {
        this.ranking = result;
        if (tab === 0) this.rememberLevel(result.me?.value || 0);
      }
    } catch (e) {
      if (token === this.rankToken) this.rankError = errorText(e);
    }
    this.a.dirty();
  }
  tick() {
    if (!this.network || (!this.owner && this.updating)) return;
    if (Date.now() < this.next) return;
    if (this.online && this.a.screen === 'play') {
      this.next = Date.now() + 22000;
      void this.call('presence', {}).catch((e) => this.fail(e));
      return;
    }
    void this.refresh();
  }
}
