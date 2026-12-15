// The host supplies the shared club catalog and its transaction rules. Local
// play and online balances intentionally have independent persistence.
const offlineKey = 'tetracube.orbit.wallet.v1';
/** @typedef {{id:string,name:string,publicId:string,points?:number}} Person */
/** @typedef {{me:Person|null,online:Person[],onlineCount:number,friends:Person[],incoming:Person[],outgoing:Person[],publicMessages:any[],inbox:any[],announcements:any[]}} Lobby */
/** @returns {Lobby} */
const blankLobby = () => ({
  onlineCount: 0,
  online: [],
  friends: [],
  incoming: [],
  outgoing: [],
  publicMessages: [],
  inbox: [],
  announcements: [],
  me: null,
});
export const requestId = () =>
  globalThis.crypto?.randomUUID?.() ||
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const v = Math.floor(Math.random() * 16);
    return (c === 'x' ? v : (v & 3) | 8).toString(16);
  });
const storageError = () => Object.assign(Error('Cannot save'), { code: 'NO_STORAGE' });
const fail = (code) => Object.assign(Error(code), { code });
const calendar = (now) => new Date(now + 8 * 3600 * 1000).toISOString().slice(0, 10);
const read = (storage, key, fallback) => {
  try {
    return JSON.parse(storage.getItem(key) || 'null') ?? fallback;
  } catch {
    return fallback;
  }
};
export function messageOf(error) {
  return (
    {
      OFFLINE: '本次为单机版，可玩人机或同机双人',
      IDENTITY_CHANGED: '账号已变化，请重新连接',
      NO_STORAGE: '存储不可用，暂时无法交易',
      ROOM_NOT_FOUND: '未找到这个房间',
      INVITATION_NOT_FOUND: '房间已失效，请重新邀请',
      GAME_CANCELLED: '对局已关闭，请重新开房',
      WRONG_GAME: '该房间属于其他游戏',
      NOT_A_MEMBER: '已离开房间',
      INVITATION_UNAVAILABLE: '房间已开局、已满或不可公开',
      INVITATION_EXPIRED: '邀请已失效',
      ROOM_FULL: '来晚一步，房间已满',
      PASSWORD_REQUIRED: '请输入房间密码',
      WRONG_PASSWORD: '密码不正确，请重试',
      INVALID_PASSWORD: '请检查房间密码',
      ROOM_PASSWORD_REQUIRED: '需要房间密码',
      ROOM_PASSWORD_INVALID: '请检查房间密码',
      MATCH_STARTED: '已开局，请回到赛场',
      MATCH_CLOSED: '对局已结束',
      RECIPIENT_UNAVAILABLE: '对方不在线，先加为好友',
      CHAT_RATE_LIMIT: '等 3 秒再发一条吧',
      RATE_LIMITED: '操作频繁，稍后再试',
      RULE_VERSION_CHANGED: '对战版本已更新，请重新进入',
      GAME_DISABLED: '服务维护中，单机照常开放',
      GAME_UNAVAILABLE: '联机暂未开放',
      FORBIDDEN: '暂时没有权限',
      INVALID_INPUT: '请检查输入内容',
      STICKER_REQUIRED: '这张表情需要喵星应援',
      BUSY: '正在同步，请稍候',
      CHECK_BALANCE: '上一笔待确认，点刷新查收',
      CANCEL: '操作已取消',
    }[error?.code] || '暂时未连上，请稍后重试'
  );
}
export class OrbitClub {
  constructor(api, storage, rules, events) {
    this.api = api;
    this.events = events;
    this.storage = storage;
    this.rules = rules;
    this.catalog = rules.gameGoods('tetracube').filter((g) => api || g.slot !== '表情');
    this.owner = '';
    this.online = false;
    this.connecting = null;
    this.loading = false;
    this.busy = false;
    this.debt = false;
    this.disabled = false;
    this.offset = 0;
    this.lobby = blankLobby();
    /** @type {any[]} */
    this.rooms = [];
    this.recover = '';
    this.wallet = rules.newWallet();
    this.generation = 0;
    this.inboxRead = '';
    this.inviteRead = '';
    this.mailRead = [];
    /** @type {Record<string,boolean>} */
    this.guide = {};
    this.guideKey = '';
    this.loadGuide();
    if (!api) {
      try {
        const w = JSON.parse(storage.getItem(offlineKey) || 'null');
        if (w) {
          if (
            !Array.isArray(w.owned) ||
            !Array.isArray(w.receipts) ||
            !Number.isSafeInteger(w.balance) ||
            w.balance < 0 ||
            !Number.isSafeInteger(w.games) ||
            w.games < 0 ||
            !w.equipped
          )
            throw storageError();
          this.wallet = w;
        }
      } catch {
        this.disabled = true;
      }
    }
  }
  get local() {
    return !this.api;
  }
  get now() {
    return Date.now() + this.offset;
  }
  get day() {
    return calendar(this.now);
  }
  get scope() {
    return 'tetracube.orbit.' + (this.owner || 'local') + '.';
  }
  get tasks() {
    return this.rules.CLUB_TASKS;
  }
  get equipped() {
    return this.rules.equippedGoods(this.wallet, this.now, this.catalog);
  }
  get odds() {
    return this.rules.wheelPrizes(this.wallet, this.now, this.catalog);
  }
  unreadTab(kind) {
    if (kind === 'inbox' || kind === 'invite')
      return this.lobby.inbox.some(
        (m) =>
          m.recipientId === this.owner &&
          !!m.roomCode === (kind === 'invite') &&
          Number(m.id) > Number(kind === 'invite' ? this.inviteRead : this.inboxRead),
      );
    return this.lobby.announcements.some(
      (a) => !!a.compensation === (kind === 'bonus') && !this.mailRead.includes(a.id),
    );
  }
  get unread() {
    return ['inbox', 'invite', 'mail', 'bonus'].some((k) => this.unreadTab(k));
  }
  get available() {
    return this.local || (this.online && this.owner !== '');
  }
  owns(id) {
    return this.rules.ownsGood(this.wallet, id, this.now, this.catalog);
  }
  item(id) {
    return this.catalog.find((g) => g.id === id);
  }
  readMail(kind) {
    if (!this.online) return;
    if (kind === 'mail' || kind === 'bonus') {
      const posts = this.lobby.announcements;
      this.mailRead = posts
        .filter((a) => this.mailRead.includes(a.id) || !!a.compensation === (kind === 'bonus'))
        .map((a) => a.id);
    } else {
      const invite = kind === 'invite';
      const newest = this.lobby.inbox.find(
        (m) => !!m.roomCode === invite && m.recipientId === this.owner,
      );
      if (invite) this.inviteRead = newest?.id || this.inviteRead;
      else this.inboxRead = newest?.id || this.inboxRead;
    }
    this.save(this.scope + 'read', [this.inboxRead, this.mailRead, this.inviteRead]);
  }
  loadGuide() {
    this.guideKey = this.scope + 'tips.v1';
    this.guide = read(this.storage, this.guideKey, {});
    if (!this.guide || typeof this.guide !== 'object') this.guide = {};
  }
  mark(step) {
    if (!step || this.guide[step]) return;
    this.guide[step] = true;
    this.save(this.guideKey, this.guide);
  }
  resetGuide() {
    this.guide = {};
    this.save(this.guideKey, this.guide);
  }
  save(key, value) {
    try {
      this.storage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }
  async commit(key, value) {
    if (!this.save(key, value)) throw storageError();
    try {
      await this.storage.flush?.();
      if (this.storage.getItem(key) !== JSON.stringify(value)) throw storageError();
    } catch {
      throw storageError();
    }
  }
  remember(code) {
    if (!this.owner) return;
    this.recover = code;
    this.save(this.scope + 'room', code);
  }
  async call(op, body) {
    if (!this.api) throw fail('OFFLINE');
    if (!this.owner) throw fail('IDENTITY_CHANGED');
    const owner = this.owner;
    const data = await this.api.club(op, body, owner);
    if (owner !== this.owner) throw fail('IDENTITY_CHANGED');
    return data;
  }
  async connect() {
    if (this.local) return false;
    if (this.connecting) return this.connecting;
    this.connecting = this.open().finally(() => {
      this.connecting = null;
    });
    return this.connecting;
  }
  async open() {
    try {
      const { playerId } = await this.api.session();
      if (!playerId) throw fail('IDENTITY_CHANGED');
      const changed = this.owner !== playerId;
      if (changed) {
        this.generation++;
        this.wallet = this.rules.newWallet();
        this.lobby = blankLobby();
        this.rooms = [];
        this.owner = playerId;
        this.loadGuide();
        const mark = read(this.storage, this.scope + 'read', []);
        this.inboxRead = mark?.[0] || '';
        this.inviteRead = mark?.[2] || '';
        this.mailRead = Array.isArray(mark?.[1]) ? mark[1] : [];
        const saved = read(this.storage, this.scope + 'room', '');
        this.recover = /^[0-9A-F]{12}$/.test(saved) ? saved : '';
        this.debt = !!read(this.storage, this.scope + 'receipt', null);
      }
      await Promise.all([this.refreshWallet(), this.refreshLobby()]);
      this.online = true;
      return true;
    } catch (error) {
      this.online = false;
      if (error.code === 'IDENTITY_CHANGED') this.forget();
      throw error;
    }
  }
  forget() {
    this.generation++;
    this.online = false;
    this.owner = '';
    this.recover = '';
    this.lobby = blankLobby();
    this.rooms = [];
    this.wallet = this.rules.newWallet();
    this.debt = false;
    this.loadGuide();
  }
  async ensure() {
    if (!this.api) throw fail('OFFLINE');
    if (!this.online) await this.connect();
    if (!this.online) throw fail('SERVICE_UNAVAILABLE');
    if ((await this.api.session()).playerId !== this.owner) {
      this.forget();
      throw fail('IDENTITY_CHANGED');
    }
  }
  async refreshLobby() {
    const lobby = await this.call('lobby');
    if (lobby?.me?.id !== this.owner) throw fail('IDENTITY_CHANGED');
    this.lobby = lobby;
  }
  async list() {
    await this.ensure();
    const owner = this.owner;
    const { rooms } = await this.api.listRooms();
    if (owner === this.owner) this.rooms = rooms;
  }
  async friend(playerId, action) {
    await this.ensure();
    await this.call('friends', { playerId, action });
    await this.refreshLobby();
  }
  async post(text, recipientId, sticker, roomCode) {
    await this.ensure();
    await this.call('messages', {
      requestId: requestId(),
      text,
      ...(recipientId ? { recipientId } : {}),
      ...(sticker ? { sticker } : {}),
      ...(roomCode ? { roomCode } : {}),
    });
    await this.refreshLobby();
  }
  async rename(nickname) {
    await this.ensure();
    await this.api.updateProfile({ nickname });
    await this.refreshLobby();
  }
  async refreshWallet() {
    if (this.local || this.busy) return;
    const receipt = read(this.storage, this.scope + 'receipt', null);
    if (receipt) {
      const data = await this.grant(receipt.action, receipt.id, receipt);
      if (data) this.events.receipt(data, true);
      return;
    }
    const version = ++this.generation;
    const data = await this.call('wallet');
    if (version === this.generation) this.assign(data);
  }
  assign(data) {
    this.wallet = data.wallet;
    if (Number.isFinite(data.serverNow)) this.offset = data.serverNow - Date.now();
  }
  async grant(action, id = '', replay = null, attempt = '') {
    if (this.disabled || this.storage.failed) throw storageError();
    if (this.busy) throw fail('BUSY');
    if (this.debt && !replay) throw fail('CHECK_BALANCE');
    this.busy = true;
    this.generation++;
    try {
      if (this.local) {
        const next = structuredClone(this.wallet);
        const prior = next.lastPrize;
        if (attempt && action === 'finish' && next.receipts.includes('round/' + attempt))
          return { message: '本局已结算' };
        const message =
          action === 'task'
            ? this.rules.claimTask(next, id)
            : this.rules.transact(next, action, id, this.day, Math.random, this.now, this.catalog);
        if (action === 'finish' && attempt) {
          next.receipts.push('round/' + attempt);
          if (next.games === this.wallet.games) next.games++;
        }
        if (action === 'finish' && next.games !== this.wallet.games) next.lastPlayed = this.day;
        if (next.receipts.length > 200)
          next.receipts = next.receipts
            .filter((k) => !k.startsWith('round/'))
            .concat(next.receipts.filter((k) => k.startsWith('round/')).slice(-80));
        await this.commit(offlineKey, next);
        this.wallet = next;
        return { message, prize: prior !== next.lastPrize ? next.lastPrize : undefined };
      }
      if (!this.owner || (!this.online && !replay)) throw fail('SERVICE_UNAVAILABLE');
      const key = this.scope + 'receipt';
      const receipt = replay || { action, id, requestId: requestId() };
      if (!replay) await this.commit(key, receipt);
      this.debt = true;
      const data = await this.call('wallet', receipt);
      this.assign(data);
      await this.commit(key, null);
      this.debt = false;
      return data;
    } finally {
      this.busy = false;
    }
  }
}
