import { host, uuid, share, shareCode, sdk, copy } from './Host';
import {
  newWallet,
  gameGoods,
  transact,
  claimTask,
  claimClubTask,
  countClubPlay,
  ownsGood,
  equippedGoods,
} from '../../../games/local/carrom-club/src/club-wallet.mjs';
import type { Club } from './Club';

const empty = () => ({
  online: [],
  onlineCount: 0,
  friends: [],
  incoming: [],
  outgoing: [],
  publicMessages: [],
  inbox: [],
  announcements: [],
  me: null,
});
export const labels = { hello: '你好', taunt: '接招', praise: '漂亮' };
const terminalRooms = [
  'ROOM_NOT_FOUND',
  'INVITATION_NOT_FOUND',
  'NOT_A_MEMBER',
  'ROOM_EXPIRED',
  'RULE_VERSION_CHANGED',
  'GAME_CANCELLED',
];
const errors = {
  ILLEGAL_ACTION: '局面已变化，请重新选择可用位置',
  STICKER_EXPIRED: '表情包已过期，可到商城重新获取',
  INVITATION_NOT_FOUND: '房间已失效，请重新创建或加入',
  ROOM_EXPIRED: '该房间已过期',
  NOT_A_MEMBER: '你已经不在该房间内',
  INVALID_PASSWORD: '密码不正确',
  PASSWORD_REQUIRED: '密码需要 4 至 64 个字',
  CHAT_RATE_LIMIT: '发送太快，请稍候再试',
  RECIPIENT_UNAVAILABLE: '对方已下线，请稍后再试',
  INVITATION_UNAVAILABLE: '房间已开始或已满',
  ROOM_NOT_FOUND: '没有找到这个房间',
  MATCH_QUEUE_ONLY: '匹配房仅限排队加入',
  SESSION_CHANGED: '登录身份已切换，请重新打开游戏',
  INVALID_LEVEL: '请选择有效关卡',
  INVALID_INPUT: '请检查输入内容',
  STORE_UNAVAILABLE: '暂时无法访问商店',
  FRIEND_LIMIT: '好友和申请数量已到上限',
  FRIEND_REQUEST_NOT_FOUND: '关系已变化，请刷新好友列表',
};
export class Online {
  c: Club;
  id: string;
  enabled = false;
  connected = false;
  working = false;
  joining = false;
  owner = '';
  walletKnown = false;
  private unsent = new Map<string, { text: string; requestId: string }>();
  nameDraft = '';
  lobby: any = empty();
  wallet: any = newWallet();
  goods: any[];
  room: any = null;
  rooms: any[] = [];
  rank: any = null;
  peer: any = null;
  roomBusy = false;
  lastEmote = '';
  emoteIcon = 20;
  emoteUntil = 0;
  emoteText = '';
  available = true;
  private client: any;
  private clock = 0;
  private epoch = 0;
  private syncAt = 0;
  private roomAt = 0;
  private listAt = 0;
  private emoteAt = 0;
  private reading = false;
  private refreshing: Promise<void> | null = null;
  private again = false;
  private reloadWallet = false;
  private walletRev = 0;
  private rankingRev = 0;
  private invite = '';
  private ruleVersion = '';
  constructor(c: Club) {
    this.c = c;
    this.id = c.g.id;
    this.goods = gameGoods(this.id);
  }
  open() {
    const config = host.__COMPETITION_CONFIG__;
    this.enabled = !!(config?.enabled && config.game === this.id);
    if (!this.enabled) {
      this.wallet = this.c.save.data.localWallet;
      return;
    }
    try {
      host.__installCompetition(
        config,
        sdk,
        this.c.g.multiplayerVersion ? this.c.save.identity() : undefined,
      );
      this.client = host.__competition;
      this.invite = shareCode(this.id);
      void this.refresh(true);
    } catch {
      this.c.toast('联机服务暂不可用，仍可单机游玩');
    }
  }
  session() {
    return this.client.session();
  }
  get base() {
    return '/games/' + this.id;
  }
  get me() {
    return this.lobby.me;
  }
  get name() {
    return this.me?.name || (this.enabled ? '新朋友' : this.c.save.data.localName);
  }
  get now() {
    return Date.now() + this.clock;
  }
  get balance() {
    return this.enabled && !this.walletKnown ? '—' : String(this.wallet.balance);
  }
  get day() {
    return new Date(this.now + 8 * 3600000).toISOString().slice(0, 10);
  }
  countOfflineWin() {
    this.wallet.games++;
    if (this.c.g.calendarTasks) countClubPlay(this.wallet, this.now);
  }
  get equipped() {
    return equippedGoods(this.wallet, this.now, this.goods);
  }
  owns(id: string) {
    return ownsGood(this.wallet, id, this.now, this.goods);
  }
  get active() {
    return this.room?.status === 'playing' || this.room?.status === 'waiting';
  }
  get recover() {
    return this.owner ? this.c.save.data.rooms[this.owner] : null;
  }
  async api(path: string, body?: any) {
    if (!this.enabled || !this.client) throw Error('此包未开启联机');
    return this.client.request(
      path,
      {
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        ...(this.id === 'courtyard-chess'
          ? { headers: { 'X-Game-Build': this.c.g.multiplayerVersion } }
          : {}),
      },
      this.owner || undefined,
    );
  }
  async call(path: string, body?: any) {
    const roomRequest =
      (path.startsWith('/rooms/') ||
        (path === '/rooms' && body !== undefined) ||
        path === '/match') &&
      !path.endsWith('/leave');
    if (roomRequest && !this.ruleVersion) {
      // /boards goes through the same version/role/mode check as the original
      // unscoped competition client. Chess has one fixed board contract.
      const info = await this.api('/boards/' + this.id);
      if (
        !info.version ||
        info.game !== this.id ||
        (this.c.g.multiplayerVersion && info.version !== this.c.g.multiplayerVersion) ||
        (this.c.v.ink && info.version !== 'xiangqi9x10-duel-v1')
      )
        throw Object.assign(Error('联机规则已更新，请刷新游戏'), { code: 'RULE_VERSION_CHANGED' });
      this.ruleVersion = info.version;
    }
    const data = await this.api(this.base + path, body);
    if (
      roomRequest &&
      (data.game !== this.id ||
        data.version !== this.ruleVersion ||
        (!this.c.v.ink &&
          !this.c.g.multiplayerVersion &&
          !['pursuer', 'runner'].every((role) => data.roles?.includes(role))))
    ) {
      this.ruleVersion = '';
      throw Object.assign(Error('联机规则已更新，请刷新游戏'), { code: 'RULE_VERSION_CHANGED' });
    }
    return data;
  }
  async use(task: () => Promise<any>) {
    if (this.working || this.c.closed) return;
    this.working = true;
    this.c.refresh();
    try {
      await task();
    } catch (e) {
      this.error(e);
    } finally {
      this.working = false;
      this.c.refresh();
    }
  }
  error(e: any) {
    if (e?.code === 'STICKER_EXPIRED') void this.refresh(true);
    this.c.toast(errors[e?.code] || (e?.code ? e.message : '连接未完成，请稍后重试'));
  }
  require() {
    if (this.connected && !this.c.trial) return true;
    if (this.c.trial) this.c.toast('退出试用后再联机');
    else if (!this.enabled) this.c.toast('离线包仅支持单机内容');
    else {
      this.c.toast('正在重新连接');
      void this.refresh(true);
    }
    return false;
  }
  async refresh(wallet = false) {
    if (!this.client || this.c.closed || this.c.trial) return;
    // A mutation or a page change during a slow GET needs one more snapshot.
    // Coalesce readers and preserve a request for the authoritative balance.
    this.reloadWallet ||= wallet;
    if (this.refreshing) {
      this.again = true;
      return this.refreshing;
    }
    this.refreshing = this.readLobby();
    try {
      await this.refreshing;
    } finally {
      this.refreshing = null;
    }
  }
  private async readLobby() {
    do {
      this.again = false;
      let wallet = this.reloadWallet;
      this.reloadWallet = false;
      try {
        const session = await this.client.session(),
          user = session.userId || session.playerId;
        if (!user) throw Error('未登录');
        if (this.owner !== user) {
          const switched = !!this.owner;
          this.walletRev++;
          this.epoch++;
          this.rankingRev++;
          this.owner = user;
          this.room = null;
          this.peer = null;
          this.ruleVersion = '';
          this.rooms = [];
          this.rank = null;
          this.lastEmote = '';
          this.emoteText = '';
          this.available = true;
          if (switched) {
            this.c.tap.close();
            this.c.home();
            this.c.toast('玩家身份已更新');
          }
          this.wallet = newWallet();
          this.walletKnown = false;
          this.lobby = empty();
          wallet = true;
          this.nameDraft = '';
          this.unsent.clear();
        }
        const lobby = await this.call('/club');
        if (this.c.closed || lobby.me.id !== user) return;
        this.lobby = lobby;
        this.connected = true;
        if (this.peer) {
          const current = [
            ...lobby.online,
            ...lobby.friends,
            ...lobby.outgoing,
            ...lobby.incoming,
          ].find((person) => person.id === this.peer.id);
          if (current) this.peer = current;
        }
        if (wallet) await this.syncWallet();
        this.checkInvite();
      } catch (e) {
        this.connected = false;
      } finally {
        this.syncAt =
          Date.now() +
          (!this.connected
            ? 9000
            : ['friends', 'member', 'chat', 'letter', 'mail', 'room', 'rooms'].includes(this.c.page)
              ? 3800
              : 26000);
        this.c.refresh();
      }
    } while (this.again && !this.c.closed && !this.c.trial);
  }
  private checkInvite() {
    if (
      !this.invite ||
      this.c.page !== 'home' ||
      this.c.pendingEntry ||
      this.c.trial ||
      !this.connected
    )
      return;
    const code = this.invite;
    this.invite = '';
    if (this.active) {
      if (this.room.code !== code) this.c.toast('请先退出当前房间，再打开邀请');
      return;
    }
    this.c.confirm('好友约战', '是否加入房间 ' + code + '？', '加入', () => this.join(code));
  }
  wake(options?: any) {
    const code = options && shareCode(this.id, options);
    if (code && code !== this.room?.code && !this.c.pendingEntry?.body?.includes(code))
      this.invite = code;
    this.syncAt = 0;
    this.roomAt = 0;
  }
  async syncWallet() {
    const rev = ++this.walletRev;
    const data = await this.call('/club/wallet');
    if (rev === this.walletRev) this.acceptWallet(data);
  }
  private acceptWallet(data: any) {
    this.clock = data.serverNow - Date.now();
    this.wallet = data.wallet;
    this.walletKnown = true;
    this.c.refresh();
  }
  purchase(action: string, id?: string) {
    if (this.c.trial) {
      this.c.toast('试用中不修改正式背包');
      return;
    }
    return this.use(async () => {
      let message: string, prize: any;
      if (!this.enabled) {
        const before = copy(this.wallet),
          old = this.wallet.lastPrize;
        message =
          action === 'task'
            ? this.c.g.calendarTasks
              ? claimClubTask(this.wallet, id, this.now)
              : claimTask(this.wallet, id)
            : transact(this.wallet, action, id, this.day, Math.random, Date.now(), this.goods);
        if (old !== this.wallet.lastPrize) prize = this.wallet.lastPrize;
        if (!(await this.c.save.write())) {
          this.wallet = this.c.data.localWallet = before;
          this.c.toast('保存失败，未改变余额');
          return;
        }
      } else {
        if (!this.require()) return;
        // Persist the id before sending: a reload after a lost response must
        // replay the same receipt, especially for a paid spin.
        const owner = this.owner,
          key = owner + '|' + action + '|' + (id || '');
        const receipts = (this.c.data.pendingWallet ??= {});
        const requestId = (receipts[key] ??= uuid());
        if (!(await this.c.save.write())) {
          this.c.toast('无法保存交易记录，请稍后再试');
          return;
        }
        if (this.owner !== owner || this.c.closed) return;
        this.walletRev++;
        const data = await this.call('/club/wallet', { action, id, requestId });
        if (this.owner !== owner || this.c.closed || receipts[key] !== requestId) return;
        this.walletRev++;
        this.acceptWallet(data);
        delete receipts[key];
        if (!(await this.c.save.write())) {
          receipts[key] = requestId;
          this.c.toast('交易已完成，重进后可重新核对');
          return;
        }
        message = data.message;
        prize = data.prize;
      }
      if (prize && this.c.page === 'wheel') this.c.spin(prize.index, message);
      else {
        this.c.toast(message);
        this.c.sound('coin');
      }
    });
  }
  rename(nickname: string) {
    nickname = nickname.trim();
    if (this.c.trial) return this.c.toast('退出试用后再修改昵称');
    this.nameDraft = nickname;
    if (!/^[\u3400-\u9fffA-Za-z0-9 ·_-]{2,16}$/.test(nickname)) {
      this.c.toast('请输入 2 至 16 个汉字、字母或数字');
      return;
    }
    if (!this.enabled) {
      this.c.save.data.localName = nickname;
      this.c.save.write();
      this.nameDraft = '';
      this.c.refresh();
      return;
    }
    return this.use(async () => {
      await this.api('/me', { nickname });
      this.nameDraft = '';
      await this.refresh();
      this.c.toast('昵称已保存');
    });
  }
  friend(playerId: string, action: string) {
    return this.use(async () => {
      await this.call('/club/friends', { playerId, action });
      await this.refresh();
      this.c.toast(
        action === 'request'
          ? '已发送好友申请'
          : action === 'accept'
            ? '已成为好友'
            : action === 'withdraw'
              ? '已撤回申请'
              : action === 'remove'
                ? '已解除好友关系'
                : '已婉拒',
      );
    });
  }
  draft(recipientId = '') {
    return this.unsent.get(recipientId)?.text || '';
  }
  send(text: string, recipientId?: string, roomCode?: string, sticker?: string) {
    if (!text.trim()) return this.c.toast('消息不能为空');
    // A failed POST may already have reached the server. Keep a separate
    // in-memory draft per conversation and reuse its ID for an unchanged retry.
    const key = recipientId || '',
      draft = !roomCode && !sticker;
    const previous = draft && this.unsent.get(key);
    const requestId = previous && previous.text === text ? previous.requestId : uuid();
    if (draft) this.unsent.set(key, { text, requestId });
    if (this.working) return this.c.toast('正在发送，请稍后重试');
    return this.use(async () => {
      await this.call('/club/messages', {
        requestId,
        text: text.trim(),
        recipientId,
        roomCode,
        sticker,
      });
      if (draft && this.unsent.get(key)?.requestId === requestId) this.unsent.delete(key);
      this.c.index = 0;
      await this.refresh();
      this.c.toast(roomCode ? '已发送约战邀请' : '发送成功');
    });
  }
  async rankings(board: string, mode: string, level: number) {
    if (!this.require()) return;
    const query =
      '?board=' +
      board +
      (['points', 'win-rate'].includes(board)
        ? ''
        : '&mode=' + mode + (board === 'progress' ? '' : '&level=' + level));
    const rev = ++this.rankingRev;
    this.rank = null;
    this.c.refresh();
    try {
      const data = await this.call('/club/rankings' + query);
      if (rev === this.rankingRev) this.rank = data;
    } catch (e) {
      if (rev === this.rankingRev) {
        this.rank = { entries: [], failed: true };
        this.error(e);
      }
    }
    this.c.refresh();
  }
  async list() {
    if (!this.client || this.listAt > Date.now()) return;
    this.listAt = Infinity;
    const owner = this.owner;
    try {
      const response = await this.call('/rooms');
      if (owner === this.owner) this.rooms = response.rooms;
    } catch (e) {
      this.error(e);
    } finally {
      this.listAt = Date.now() + 5000;
      this.c.refresh();
    }
  }
  private accept(room: any) {
    if (this.c.closed || room.game !== this.id || room.players[room.you]?.id !== this.owner) return;
    const old = this.room;
    this.room = room;
    if (this.c.g.multiplayerVersion && Number.isFinite(room.serverNow))
      this.clock = room.serverNow - Date.now();
    this.available = true;
    this.roomAt = Date.now() + Math.max(180, room.pollMs || 1000);
    if (old?.code !== room.code || old.status !== room.status) {
      if (this.active) this.c.save.data.rooms[this.owner] = room.code;
      else delete this.c.save.data.rooms[this.owner];
      this.c.save.write();
    }
    if (room.status === 'playing') {
      const start = old?.status !== 'playing' || old?.code !== room.code;
      if (start) this.c.enterOnline();
      this.c.g.online(room, start);
    } else if (room.status === 'finished' && old?.status !== 'finished') {
      this.c.g.online(room, false);
      const player = room.players[room.you],
        winner = player?.result?.score === 3;
      const outcome = room.results?.find((row) => row.playerId === this.owner);
      const detail = outcome?.rated
        ? '本局积分 ' + outcome.result.score
        : outcome?.reason || '本局未计排名';
      this.c.finish(
        winner,
        winner ? '对战获胜' : player?.result?.score === 1 ? '本局和棋' : '对战结束',
        detail,
      );
      void this.refresh(true);
    } else if (!this.active && old?.status !== 'finished' && old?.status !== room.status) {
      this.c.g.stop();
      this.c.go('room');
      this.c.toast(room.status === 'expired' ? '房间已过期' : '对局已关闭');
    } else if (room.status === 'waiting' && old?.code !== room.code) this.c.go('room');
    this.c.refresh();
  }
  private enter(task: () => Promise<any>) {
    return this.use(async () => {
      this.joining = true;
      this.c.cancel();
      try {
        await task();
      } finally {
        this.joining = false;
      }
    });
  }
  openRoom(config: any = {}, recipientId?: string) {
    if (!this.require()) return;
    if (recipientId && !config.mode && !this.active && this.c.g.invitePlayer)
      return this.c.g.invitePlayer(recipientId);
    if (this.active) {
      if (recipientId && this.room.status === 'waiting' && !this.room.quickMatch)
        this.send('一起对战吧', recipientId, this.room.code);
      else this.c.go(this.room.status === 'playing' ? 'play' : 'room');
      return;
    }
    return this.enter(async () => {
      const room = await this.call('/rooms', config);
      this.accept(room);
      if (recipientId) {
        await this.call('/club/messages', {
          requestId: uuid(),
          text: '一起对战吧',
          recipientId,
          roomCode: room.code,
        });
        this.c.toast('约战已发送');
      }
    });
  }
  join(code: string, password?: string) {
    if (!this.require()) return;
    code = code.trim().toUpperCase();
    if (!/^[A-F0-9]{12}$/.test(code)) return this.c.toast('请输入 12 位房号');
    if (this.active) {
      if (code !== this.room.code) return this.c.toast('请先退出原房间');
      this.c.go(this.c.online ? 'play' : 'room');
      return;
    }
    return this.enter(async () => {
      try {
        this.accept(await this.call('/rooms/join', { code, password }));
      } catch (e) {
        if (e.code !== 'INVALID_PASSWORD') throw e;
        this.c.ask(
          password ? '密码有误，请重新输入' : '输入好友房密码',
          '',
          64,
          (value) => this.join(code, value),
          true,
        );
      }
    });
  }
  resume() {
    if (!this.require() || !this.recover) return;
    return this.enter(async () => {
      try {
        this.accept(await this.call('/rooms/' + this.recover));
      } catch (e) {
        if (terminalRooms.includes(e.code)) {
          delete this.c.save.data.rooms[this.owner];
          this.c.save.write();
        }
        throw e;
      }
    });
  }
  match() {
    if (!this.require() || this.working) return;
    if (this.c.g.multiplayerVersion && this.recover && !this.active) return this.resume();
    if (this.active) return this.c.go(this.room.status === 'playing' ? 'play' : 'room');
    if (this.c.g.multiplayerVersion) {
      this.room = null;
      this.c.go('matching');
      return this.enter(async () => {
        const since = Date.now();
        try {
          const found = await this.call('/match', {});
          // Even the second arrival gets a perceptible wait before the reveal.
          const delay = Math.min(
            560 - (Date.now() - since),
            found.tutorialAt ? found.tutorialAt - this.now - 900 : 560,
          );
          if (delay > 0) await new Promise((resolve) => setTimeout(resolve, delay));
          this.accept(found);
        } catch (e) {
          this.c.go('home');
          throw e;
        }
      });
    }
    return this.enter(async () => this.accept(await this.call('/match', {})));
  }
  async operation(name: string, body: any = {}) {
    const room = this.room;
    if (!room || this.roomBusy) return;
    this.roomBusy = true;
    const token = ++this.epoch;
    try {
      const data = await this.call('/rooms/' + room.code + '/' + name, body);
      if (token !== this.epoch || this.c.closed) return;
      if (name === 'leave') {
        if (this.c.g.multiplayerVersion && data.status === 'finished') {
          this.accept(data);
          return;
        }
        this.closeRoom();
        return;
      }
      if (name === 'rematch') {
        await this.join(data.rematch);
        return;
      }
      this.accept(data);
    } catch (e) {
      this.error(e);
      this.roomAt = 0;
    } finally {
      this.roomBusy = false;
      this.c.refresh();
    }
  }
  closeRoom() {
    const quick = this.room?.quickMatch && this.c.g.multiplayerVersion;
    this.epoch++;
    this.room = null;
    this.lastEmote = '';
    this.emoteText = '';
    if (this.owner) delete this.c.save.data.rooms[this.owner];
    this.c.save.write();
    this.c.g.stop();
    this.c.history = [];
    this.c.origin = 'home';
    this.listAt = 0;
    this.c.go(quick ? 'home' : 'rooms');
  }
  action(action: unknown) {
    if (this.room?.status === 'playing' && !this.roomBusy)
      void this.operation('actions', { seq: this.room.seq + 1, action });
  }
  share() {
    if (!this.room || this.room.quickMatch) return;
    void share(this.id, this.c.g.title, this.room.code)
      .then((s) => this.c.toast(s))
      .catch(() => this.c.toast('请将房号告知好友'));
  }
  async emotes(emote?: string) {
    const code = this.room?.code;
    if (!code) return;
    this.emoteAt = Date.now() + 3000;
    try {
      const url = '/club/rooms/' + code + '/emotes';
      if (emote) await this.call(url, { requestId: uuid(), round: 1, emote });
      const { emotes } = await this.call(url);
      const latest = emotes[0];
      if (
        this.room?.code === code &&
        latest &&
        this.lastEmote !== latest.id &&
        this.now - latest.createdAt < 9000
      ) {
        this.lastEmote = latest.id;
        this.emoteUntil = Date.now() + 2400;
        this.emoteIcon = 20 + Object.keys(labels).indexOf(latest.emote);
        this.emoteText = latest.name + '#' + latest.publicId + '  ·  ' + labels[latest.emote];
        this.c.refresh();
      }
    } catch (e) {
      if (emote) this.error(e);
    }
  }
  private async poll() {
    this.reading = true;
    const token = this.epoch,
      code = this.room.code;
    try {
      const data = await this.call('/rooms/' + code);
      if (token === this.epoch) this.accept(data);
    } catch (e) {
      if (token !== this.epoch) return;
      this.available = false;
      this.roomAt = Date.now() + 2400;
      if (terminalRooms.includes(e.code)) {
        this.closeRoom();
        this.error(e);
      }
      this.c.refresh();
    } finally {
      this.reading = false;
    }
  }
  tick() {
    if (!this.enabled || !this.client || this.c.trial || this.c.closed) return;
    const t = Date.now();
    if (this.invite) this.checkInvite();
    if (t >= this.syncAt && !this.refreshing) void this.refresh(!this.connected);
    if (this.c.page === 'rooms') void this.list();
    if (this.active) {
      if (!this.reading && !this.roomBusy && t >= this.roomAt) void this.poll();
      if (this.room.status === 'playing' && this.emoteAt <= t) void this.emotes();
    }
    if (this.emoteText && this.emoteUntil < t) {
      this.emoteText = '';
      this.c.refresh();
    }
  }
}
