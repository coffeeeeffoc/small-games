import {
  gameGoods,
  newWallet,
  transact,
  claimTask,
  countRescueGame,
  equippedGoods,
  ownsGood,
  rescueWeek,
} from '../wallet.mjs';
import { copy, uuid } from './archive.mjs';
import { RANKED_RULE_VERSION } from './core.mjs';

export const goods = gameGoods('cage-rescue');
export const boards = ['progress', 'level-score', 'level-time', 'points', 'win-rate', 'endless'];
export const dayAt = (ms) => new Date(ms + 28800000).toISOString().slice(0, 10);
export const timeAt = (ms) => new Date(ms + 28800000).toISOString().slice(5, 16).replace('T', ' ');
const messages = {
  INVITATION_NOT_FOUND: '房间已失效',
  GAME_DISABLED: '联机维护中',
  INVALID_PASSWORD: '房间密码不正确',
  ROOM_NOT_FOUND: '房间已关闭',
  NOT_A_MEMBER: '已不在该房间',
  ROOM_FULL: '房间已满',
  ROOM_UNAVAILABLE: '房间无法加入',
  ROOM_NOT_AVAILABLE: '房间不可用',
  MATCH_CLOSED: '对局已结束',
  ALREADY_IN_ROOM: '请先退出原房间',
  GAME_UNAVAILABLE: '联机维护中',
  FRIEND_REQUEST_NOT_FOUND: '申请状态已更新',
  CHAT_RATE_LIMIT: '请间隔 3 秒再发言',
  INVALID_INPUT: '请检查填写的内容',
  RECIPIENT_UNAVAILABLE: '对方已离线，可先加好友',
  INVITATION_UNAVAILABLE: '邀请已失效或房间不公开',
  INVALID_NICKNAME: '请修改昵称后重试',
  RATE_LIMITED: '请稍候再试',
  RULE_VERSION_CHANGED: '规则已更新，请更新游戏',
  IDENTITY_CHANGED: '账号已更换，请重新进入',
  SESSION_EXPIRED: '登录已过期，重新连接后重试',
  STORAGE_UNAVAILABLE: '无法保存请求，请检查存储空间',
  FRIEND_LIMIT: '好友人数已达上限',
  VERSION_CONFLICT: '请刷新后再试',
  STALE_LEASE: '房间已在其他设备打开',
};
export const errorText = (e) => messages[e?.code] || '连接中断，请稍后重试';
const defaultLobby = () => ({
  me: null,
  online: [],
  friends: [],
  incoming: [],
  outgoing: [],
  announcements: [],
  inbox: [],
  publicMessages: [],
  onlineCount: 0,
});
export class Club {
  constructor(a) {
    this.a = a;
    this.api = a.platform.api;
    this.online = !!this.api;
    this.lobby = defaultLobby();
    this.offset = 0;
    this.ready = false;
    this.walletKnown = !this.online;
    this.checkingService = !!this.api?.metadata;
    this.legacyService = false;
    this.next = 0;
    this.drafts = new Map();
    this.rooms = [];
    this.rankEpoch = 0;
    this.epoch = 0;
    this.busy = false;
    this.error = '';
    this.owner = '';
  }
  get now() {
    return Date.now() + this.offset;
  }
  get day() {
    return dayAt(this.now);
  }
  get week() {
    return rescueWeek(this.day);
  }
  get walletKey() {
    return this.legacyService ? 'localWallet' : 'wallet';
  }
  get wallet() {
    return this.a.data[this.walletKey];
  }
  get outfit() {
    return equippedGoods(this.wallet, this.now, goods);
  }
  available(id) {
    return ownsGood(this.wallet, id, this.now, goods);
  }
  get pending() {
    const w = this.wallet;
    return (
      this.walletKnown &&
      (w.lastSign < this.day ||
        (w.lastPlayed === this.day && w.dailyClaim !== this.day) ||
        (w.playWeek === this.week && w.weekPlays >= 5 && w.weekClaim !== this.week) ||
        [
          [1, 'first'],
          [3, 'three'],
          [10, 'ten'],
        ].some(([n, id]) => w.games >= n && !w.receipts.includes('task:' + id)))
    );
  }
  get unread() {
    const b = this.lobby;
    return (
      b.incoming.length ||
      b.inbox.some((m) => m.playerId !== this.owner && !this.a.data.read.includes('m' + m.id)) ||
      b.announcements.some(
        (m) =>
          !this.a.data.read.includes('a' + m.id) ||
          (m.coins > 0 && !this.wallet.receipts.includes('bulletin:' + m.id)),
      )
    );
  }
  async start() {
    const a = this.a;
    if (!this.online) return a.log.open('', true);
    this.api.savedOwner();
    await a.platform.cache?.refresh().catch(() => {});
    this.owner = this.api.savedOwner()?.playerId || '';
    // Let slow gateways finish in the background without holding the first frame.
    const deadline = new Promise((resolve) => setTimeout(resolve, 1200));
    const connect = this.api.session().catch(() => null);
    if (!this.owner) {
      const first = await Promise.race([
        connect,
        new Promise((resolve) => setTimeout(resolve, 700)),
      ]);
      this.owner = first?.playerId || '';
    }
    await a.log.open(this.owner, true);
    await Promise.race([this.refresh(connect), deadline]);
  }
  async refresh(connection) {
    if (!this.online || this.refreshing || this.a.disposed) return;
    this.refreshing = true;
    const a = this.a;
    try {
      const user = await (connection || this.api.session());
      if (!user?.playerId) throw Error();
      if (this.owner && this.owner !== user.playerId) throw { code: 'IDENTITY_CHANGED' };
      if (!this.owner) {
        const guest = a.data;
        await a.log.open(user.playerId);
        if (!a.log.revisions.get(a.log.key)) {
          a.log.data = { ...copy(guest), room: '', wallet: newWallet() };
          a.save();
        }
        this.owner = user.playerId;
      }
      if (this.checkingService) {
        const service = await this.api.metadata().catch(() => null);
        if (a.disposed) return;
        this.checkingService = false;
        // Only the known solo predecessor gets a local wallet. Never convert
        // a timeout, disabled release or newer rules into spendable credit.
        if (
          service?.game === 'cage-rescue' &&
          service.versions?.ranked === 'rescue-ranked-v2' &&
          service.versions.multiplayer === null &&
          service.capabilities?.multiplayer === false &&
          !service.capabilities.wallet
        ) {
          this.online = false;
          this.walletKnown = true;
          this.legacyService = true;
          a.data.localWallet ??= newWallet();
          if (!a.log.warned && a.screen === 'home') a.pageTip('联机服务待更新 · 金币仅存本机');
          return;
        }
      }
      const rev = this.epoch;
      const [lobby, balance] = await Promise.all([this.call('lobby'), this.call('wallet')]);
      if (a.disposed || lobby.me.id !== this.owner) return;
      if (rev === this.epoch && !this.paying) this.balance(balance);
      const was = this.ready;
      this.lobby = lobby;
      this.error = '';
      this.ready = true;
      if (!was) {
        this.kind = user.identityKind;
        if (this.seen) a.toast('已恢复连接 · ' + lobby.me.name);
        else if (!a.data.steps.identity && a.screen === 'home') {
          a.pageTip((this.kind === 'platform' ? '已登录' : '游客档案') + ' · ' + lobby.me.name);
          a.done('identity');
        }
        this.seen = true;
        await this.recover();
        if (a.data.room && !a.game && !a.rooms.active && !a.rooms.busy) void a.rooms.restore();
        if (a.view.id === 'leaderboard') void this.rank(a.view);
      }
    } catch (e) {
      this.fail(e, true);
    } finally {
      this.next = Date.now() + (!this.ready ? 12000 : a.screen === 'home' ? 16000 : 5000);
      this.refreshing = false;
    }
  }
  call(operation, input) {
    return this.api.club(operation, input, this.owner);
  }
  fail(e, quiet = false) {
    if (['IDENTITY_CHANGED', 'SESSION_CHANGED', 'SESSION_EXPIRED'].includes(e?.code)) {
      this.lobby = defaultLobby();
      this.walletKnown = false;
      this.drafts.clear();
      this.rooms = [];
      this.ready = false;
    }
    if (e?.code === 'SERVICE_UNAVAILABLE' || !e?.code) this.ready = false;
    this.error = errorText(e);
    if (!quiet) this.a.toast(this.error);
  }
  tick() {
    if (
      !this.online ||
      Date.now() < this.next ||
      this.refreshing ||
      this.a.disposed ||
      this.a.hidden
    )
      return;
    const page = this.a.view.id;
    if (this.ready && ['home', 'play', 'pause', 'result', 'levels'].includes(page)) {
      this.next = Date.now() + 18000;
      void this.call('presence', {}).catch((e) => this.fail(e, true));
      if (page === 'home') void this.refresh();
    } else if (!this.a.duel?.online) {
      void this.refresh();
      if (page === 'rooms') void this.list();
    }
  }
  async list() {
    if (!this.ready || this.listing) return;
    this.listing = true;
    try {
      this.rooms = (await this.api.listRooms()).rooms;
    } catch (e) {
      this.fail(e);
    } finally {
      this.listing = false;
    }
  }
  require() {
    if (!this.online) {
      this.a.toast('当前为离线版');
      return false;
    }
    if (!this.ready) {
      void this.refresh();
      this.a.toast('正在连接云港，请稍后再试');
      return false;
    }
    return true;
  }
  balance(result) {
    this.offset = result.serverNow - Date.now();
    this.walletKnown = true;
    if (JSON.stringify(this.wallet) !== JSON.stringify(result.wallet)) {
      this.a.data.wallet = result.wallet;
      this.a.save();
    }
  }
  get receipt() {
    return this.a.log.key + ':order';
  }
  async recover() {
    if (this.paying || !this.ready) return;
    const pending = (await this.a.platform.storage.read(this.receipt))?.value;
    if (pending?.requestId && pending.owner === this.owner)
      await this.pay(pending.action, pending.id, true);
  }
  async pay(action, id = '', recovery = false) {
    const a = this.a;
    if (this.paying || a.disposed) return;
    if (this.online && !this.require()) return;
    this.paying = true;
    ++this.epoch;
    try {
      let result;
      if (this.online) {
        const key = this.receipt,
          archive = a.platform.storage;
        // A lost response may mean the debit succeeded. Finish the same order
        // with its original ID before allowing a different one, even after reload.
        let record = await archive.read(key);
        const prior = record?.value;
        if (prior && prior.owner !== this.owner) throw { code: 'IDENTITY_CHANGED' };
        if (!prior) {
          if (recovery) return;
          record = await archive.write(
            key,
            { owner: this.owner, action, id, requestId: uuid() },
            record?.version ?? null,
          );
        }
        const cmd = record.value;
        try {
          result = await this.call('wallet', {
            action: cmd.action,
            id: cmd.id,
            requestId: cmd.requestId,
          });
        } catch (e) {
          if (['INVALID_ITEM', 'INVALID_INPUT'].includes(e?.code))
            await archive.write(key, null, record.version);
          throw e;
        }
        if (this.owner !== cmd.owner || a.disposed) return;
        this.balance(result);
        await archive.write(key, null, record.version);
        if (recovery || cmd.action !== action || cmd.id !== id) {
          a.toast('上次操作 · ' + result.message);
          return;
        }
      } else {
        const wallet = copy(this.wallet);
        const before = wallet.recentDraws;
        const message =
          action === 'task'
            ? claimTask(wallet, id)
            : transact(wallet, action, id, this.day, Math.random, this.now, goods);
        result = {
          wallet,
          message,
          prize: before !== wallet.recentDraws ? wallet.lastPrize : undefined,
        };
        a.data[this.walletKey] = wallet;
        await a.save();
      }
      a.sound(result.prize ? 'spin' : 'coin');
      if (!result.prize) a.toast(result.message);
      return result;
    } catch (e) {
      if (['CONFLICT', 'UNAVAILABLE'].includes(e.code)) a.toast('未扣款，请检查存储或重新进入');
      else this.fail(e);
    } finally {
      ++this.epoch;
      this.paying = false;
    }
  }
  localClear(level) {
    if (this.online) return;
    const w = this.wallet,
      key = 'clear:' + level;
    countRescueGame(w, this.day);
    w.games++;
    if (!w.receipts.includes(key)) {
      w.receipts.push(key);
      w.balance += 10;
      return 10;
    }
    return 0;
  }
  async social(work, msg) {
    if (!this.require() || this.busy) return;
    this.busy = true;
    try {
      await work();
      if (this.a.disposed) return;
      this.a.toast(msg);
      if (this.refreshing) this.next = 0;
      else await this.refresh();
      return true;
    } catch (e) {
      this.fail(e);
      return false;
    } finally {
      this.busy = false;
    }
  }
  rename(nickname) {
    nickname = nickname.trim();
    if (!/^[\u3400-\u9fffA-Za-z0-9 ·_-]{2,16}$/.test(nickname))
      return this.a.toast('请输入 2～16 个汉字、字母或数字');
    if (!this.online) {
      this.a.data.name = nickname;
      this.a.save();
      return this.a.toast('昵称已保存');
    }
    return this.social(() => this.api.updateProfile({ nickname }), '昵称已保存');
  }
  friend(person, action) {
    return this.social(
      () => this.call('friends', { playerId: person.id, action }),
      {
        request: '已发送申请',
        accept: '已成为好友',
        decline: '已婉拒',
        remove: '已解除好友关系',
        withdraw: '已撤回申请',
      }[action],
    );
  }
  relation(id) {
    return ['friends', 'incoming', 'outgoing', 'online'].find((k) =>
      this.lobby[k].some((p) => p.id === id),
    );
  }
  send(text, recipientId, roomCode, sticker) {
    text = text.trim();
    if (!text) return this.a.toast('请先输入消息');
    const key = (recipientId || '') + '|' + (roomCode || '') + '|' + (sticker || '');
    let draft = this.drafts.get(key);
    if (draft?.text !== text) {
      draft = { requestId: uuid(), text };
      this.drafts.set(key, draft);
    }
    return this.social(
      async () => {
        await this.call('messages', { ...draft, recipientId, roomCode, sticker });
        if (this.drafts.get(key) === draft) this.drafts.delete(key);
      },
      roomCode ? '已发送约战邀请' : '消息已发出',
    );
  }
  async rank(v) {
    if (!this.ready) return;
    const token = ++this.rankEpoch;
    const board = boards[v.tab],
      level = v.level;
    v.loading = true;
    v.rank = null;
    v.error = '';
    try {
      let data;
      if (board === 'endless') {
        const rows = await this.api.leaderboard({
          boardId: 'endless',
          ruleVersion: RANKED_RULE_VERSION,
        });
        data = {
          entries: rows.top.map((r) => ({ ...r, value: r.score })),
          me: rows.me && { ...rows.me, value: rows.me.score },
        };
      } else
        data = await this.call('rankings', {
          board,
          ...(v.tab < 3 ? { mode: 'campaign' } : {}),
          ...([1, 2].includes(v.tab) ? { level } : {}),
        });
      if (token === this.rankEpoch) v.rank = data;
    } catch (e) {
      if (token === this.rankEpoch) v.error = errorText(e);
    } finally {
      if (token === this.rankEpoch) v.loading = false;
    }
  }
}
