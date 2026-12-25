import { createRenderer } from '../competition-renderer.js';
import { itinerary, campaignVersion } from './campaign.js';

const screens = [
  'profile',
  'community',
  'people',
  'person',
  'mail',
  'public',
  'message',
  'rank',
  'rooms',
  'invite',
  'room',
  'duel',
  'battle',
];
const activeRoom = (r) => ['waiting', 'playing'].includes(r?.status);
const uuid = () =>
  globalThis.crypto?.randomUUID?.() ||
  'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (k) => {
    const n = Math.floor(Math.random() * 16);
    return (k === 'x' ? n : 8 | (n & 3)).toString(16);
  });
const terminal = new Set([
  'ROOM_NOT_FOUND',
  'ROOM_CLOSED',
  'NOT_IN_ROOM',
  'ROOM_EXPIRED',
  'ROOM_ABANDONED',
  'MATCH_CLOSED',
  'NOT_A_MEMBER',
]);
function readable(err) {
  return (
    {
      INVALID_PASSWORD: '密码不正确',
      PASSWORD_REQUIRED: '请输入房间密码',
      ROOM_PASSWORD_REQUIRED: '请输入房间密码',
      ROOM_FULL: '房间已满',
      ROOM_NOT_FOUND: '找不到这个房间',
      MATCH_CLOSED: '本局已结束',
      IDENTITY_CHANGED: '账号发生变化，请重新进入游戏',
      STALE_LEASE: '其他设备已接管房间',
      INVITATION_UNAVAILABLE: '该房间暂时无法邀请，请确认还有空位',
      RECIPIENT_UNAVAILABLE: '对方不在线，可先添加好友',
      INVALID_INPUT: '请检查输入内容',
      ILLEGAL_ACTION: '局面已更新，请按最新棋盘操作',
      SEQUENCE_CONFLICT: '同步局面中…',
      LEVEL_LOCKED: '请先在线通过上一站，本机记录独立保留',
      RUN_EXPIRED: '验证已过期，本机成绩保留',
      RULE_VERSION_CHANGED: '挑战版本已更新，请刷新后重试',
      RATE_LIMITED: '操作太快，请稍后再试',
      STORAGE_UNAVAILABLE: '存档不可用，请先检查本机空间',
    }[err.code] || '服务暂不可用，可重试或进行本机练习'
  );
}
export function invitation(params) {
  if (
    params?.game !== 'letters-words2' ||
    typeof params.room !== 'string' ||
    !/^[A-F0-9]{12}$/.test(params.room) ||
    params.daily ||
    params.mini
  )
    return null;
  return params.room;
}

export function createCommunity(app, getApi) {
  const c = {
    get api() {
      return getApi?.();
    },
    get optIn() {
      return !!app.host.privacy?.canConnect && !app.host.privacy.allowed;
    },
    get available() {
      return !!this.api;
    },
    get social() {
      return (
        this.available &&
        this.info?.capabilities?.social === true &&
        this.info?.capabilities?.wallet === true
      );
    },
    get canRankLevel() {
      return this.social && this.info?.versions?.ranked === campaignVersion;
    },
    get multiplayer() {
      return this.available && this.info?.capabilities?.multiplayer !== false;
    },
    async capabilities() {
      if (!this.api?.metadata || this.info) return;
      if (!this.checking) {
        this.checking = this.api
          .metadata()
          .then((info) => {
            if (info?.game !== 'letters-words2' || !info.capabilities)
              throw new Error('游戏服务信息无效');
            this.info = info;
            if (!this.social) this.useWallet = false;
            if (app.live && !app.hidden) app.paint();
          })
          .finally(() => {
            this.checking = null;
          });
      }
      await this.checking;
    },
    get name() {
      return app.p?.nickname || this.lobby?.me?.name || this.nickname;
    },
    get unread() {
      return this.lobby
        ? [
            ...this.lobby.announcements,
            ...this.lobby.inbox.filter((m) => m.playerId !== this.owner),
          ].filter((m) => !app.p.read?.includes(m.id)).length
        : 0;
    },
    get publicRoom() {
      const r = this.room;
      return r?.status === 'waiting' &&
        r.visibility === 'public' &&
        !r.quickMatch &&
        !r.locked &&
        r.players.length === 1
        ? r.code
        : null;
    },
    get roomCode() {
      return activeRoom(this.room) ? this.room.code : app.p?.room?.code;
    },
    board: 'points',
    peopleTab: 'online',
    mailTab: 'inbox',
    drafts: new Map(),
    render: createRenderer(),
    useWallet: false,
    wallet: null,
    pending: false,
    state: '',
    serial: 0,
    token: 0,
    async login() {
      if (!this.api) throw new Error('offline');
      const user = await this.api.session();
      if (!user?.playerId || (this.owner && this.owner !== user.playerId)) {
        this.lobby = null;
        this.ranking = null;
        this.useWallet = false;
        this.wallet = null;
        throw { code: 'IDENTITY_CHANGED' };
      }
      if (!this.owner) {
        const p = app.p;
        // A device can obtain a new guest after clearing only its login data.
        // Keep unacknowledged receipts tied to their original guest.
        const orders = Array.isArray(p.suspendedOrders) ? p.suspendedOrders : [];
        let changed = false;
        if (p.order && p.order.owner !== user.playerId) {
          orders.push(p.order);
          delete p.order;
          changed = true;
        }
        const found = orders.findIndex((r) => r.owner === user.playerId);
        if (!p.order && found >= 0) {
          [p.order] = orders.splice(found, 1);
          changed = true;
        }
        if (changed) p.suspendedOrders = orders;
        const staleRoom = p.room && p.room.owner !== user.playerId;
        if (staleRoom) delete p.room;
        if (changed || staleRoom) await app.save();
        if (staleRoom) throw { code: 'IDENTITY_CHANGED' };
      }
      this.owner = user.playerId;
      this.nickname = user.nickname || user.name;
      await this.capabilities();
    },
    call(op, data) {
      if (!this.social || !this.owner) throw new Error('当前服务未开启社区');
      return this.api.club(op, data, this.owner);
    },
    async run(job, { quiet = false } = {}) {
      if (this.pending || !this.available || !app.live || app.hidden) return;
      this.pending = true;
      if (!quiet) {
        this.state = '连接中…';
        app.paint();
      }
      try {
        await this.login();
        await job();
        this.state = '';
      } catch (e) {
        this.state = readable(e);
        if (!quiet && app.live) app.message(this.state);
      } finally {
        this.pending = false;
        const next = this.afterRefresh;
        this.afterRefresh = null;
        const queued = this.queued;
        this.queued = null;
        if (next && app.live && !app.hidden) next();
        if (
          queued &&
          queued.page === app.page &&
          queued.code === this.room?.code &&
          queued.seq === this.room?.seq &&
          !this.state
        )
          this.act(queued.op, queued.action);
        else {
          app.paint();
          this.schedule();
        }
      }
    },
    schedule() {
      clearTimeout(this.timer);
      if (!this.available || !app.live || app.hidden || !screens.includes(app.page)) return;
      const inside = ['room', 'battle'].includes(app.page);
      if (inside && this.roomCode)
        this.timer = setTimeout(
          () => this.poll(),
          this.state ? 3000 : app.page === 'battle' ? 950 : 1800,
        );
      else if (
        this.social &&
        ['community', 'people', 'person', 'public', 'mail', 'rooms'].includes(app.page)
      )
        this.timer = setTimeout(() => this.refresh(true), 6000);
    },
    open(page) {
      app.go(page);
      if (page === 'rank') this.rank(this.board);
      else if (this.available) this.refresh();
    },
    onPage(page) {
      if (page === 'me' && this.social && !this.pending && this.owner) this.refresh(true);
      if (
        ['duel', 'me', 'levels', 'prepare', 'tasks', 'wheel', 'shop'].includes(page) &&
        !this.info
      )
        void this.capabilities().catch(() => {});
      this.schedule();
    },
    resumeOrder() {
      if (app.p.order || app.p.suspendedOrders?.length || app.p.onlineOwner) this.refresh(true);
      else if (this.api?.savedOwner?.()) void this.capabilities().catch(() => {});
    },
    async loadLobby() {
      if (app.p.room && app.p.room.owner !== this.owner) throw { code: 'IDENTITY_CHANGED' };
      const [l, w] = await Promise.all([this.call('lobby'), this.call('wallet')]);
      if (l.me.id !== this.owner) throw { code: 'IDENTITY_CHANGED' };
      this.lobby = l;
      this.wallet = w.wallet;
      this.useWallet = app.p.onlineOwner === this.owner;
      if (app.p.onlineOwner && !this.useWallet) app.change('onlineOwner', '');
      if (app.page === 'rooms') this.list = (await this.api.listRooms()).rooms;
    },
    refresh(quiet = false) {
      return this.run(
        async () => {
          if (!this.social) return;
          await this.call('presence', {});
          await this.loadLobby();
          if (app.p.order?.owner === this.owner) await this.pay(app.p.order);
        },
        { quiet },
      );
    },
    switchWallet() {
      if (!this.social) return;
      if (this.pending) return app.message('正在同步，稍后可切换钱包');
      if (this.useWallet) {
        this.useWallet = false;
        app.change('onlineOwner', '');
        return;
      }
      this.run(async () => {
        await this.loadLobby();
        this.useWallet = true;
        app.change('onlineOwner', this.owner);
      });
    },
    async pay(row) {
      const confirm = this.purchaseConfirm;
      this.purchaseConfirm = null;
      const { owner, ...body } = row;
      if (owner !== this.owner) throw { code: 'IDENTITY_CHANGED' };
      let result;
      try {
        result = await this.call('wallet', body);
      } catch (e) {
        if (['INVALID_INPUT', 'INVALID_ITEM'].includes(e.code)) {
          delete app.p.order;
          await app.save();
        }
        throw e;
      }
      this.wallet = result.wallet;
      delete app.p.order;
      await app.save();
      if (app.page === 'confirm' && confirm && app.confirming === confirm) app.back();
      if (result.prize) app.roll(result.message);
      else app.message(result.message);
    },
    trade(action, id = '') {
      this.purchaseConfirm = app.page === 'confirm' ? app.confirming : null;
      return this.run(async () => {
        if (app.p.order) return this.pay(app.p.order);
        const row = { action, id, owner: this.owner, requestId: uuid() };
        app.p.order = row;
        if (!(await app.save())) {
          delete app.p.order;
          throw { code: 'STORAGE_UNAVAILABLE' };
        }
        await this.pay(row);
      });
    },
    rename(publicName = false) {
      if (publicName && (!this.social || !this.lobby)) return;
      app.input(
        publicName ? '公开昵称 · 其他玩家可见' : '本机称呼 · 仅自己可见',
        publicName ? this.lobby.me.name : app.p.nickname || '',
        (t) => {
          const nickname = t.trim();
          if (!/^[\u3400-\u9fffA-Za-z0-9 ·_-]{2,16}$/.test(nickname))
            throw new Error('请输入 2–16 个汉字、字母或数字');
          if (!publicName) return app.change('nickname', nickname);
          this.run(async () => {
            if (!this.social || !this.lobby) return;
            await this.api.updateProfile({ nickname });
            this.nickname = nickname;
            await this.loadLobby();
            app.message('已修改公开昵称');
          });
        },
        16,
      );
    },
    relation(id) {
      return ['friends', 'incoming', 'outgoing'].find((key) =>
        this.lobby?.[key]?.some((person) => person.id === id),
      );
    },
    friend(action) {
      const id = this.person.id;
      this.run(async () => {
        await this.call('friends', { playerId: id, action });
        await this.loadLobby();
        app.message('好友状态已更新');
      });
    },
    write(recipientId, roomCode, sticker, phrase) {
      const key = [recipientId, roomCode, sticker, phrase].join('|');
      const send = (t) => {
        const text = t.trim();
        if (!text) throw new Error('内容不能为空');
        if (this.pending) throw new Error('正在同步，请稍后再发送');
        if (roomCode && !recipientId && this.publicRoom !== roomCode)
          throw new Error('当前没有可发布的公开房');
        if (this.drafts.get(key)?.text !== text) this.drafts.set(key, { text, requestId: uuid() });
        this.run(async () => {
          await this.call('messages', { ...this.drafts.get(key), recipientId, roomCode, sticker });
          this.drafts.delete(key);
          this.toInvite = null;
          app.message('已发送');
          await this.loadLobby();
        });
      };
      app.input(
        recipientId ? '发私信' : '发布到消息大厅',
        this.drafts.get(key)?.text ||
          phrase ||
          (roomCode ? '来一场同题挑战吧！' : sticker ? '加油！' : ''),
        send,
        120,
      );
    },
    rank(board) {
      if (this.pending) {
        this.afterRefresh = () => {
          if (app.page === 'rank') this.rank(board);
        };
        return;
      }
      this.board = board;
      this.ranking = null;
      if (board === 'local') return app.paint();
      this.run(async () => {
        if (!this.social) {
          if (board !== 'points' || !this.info?.boards?.some((b) => b.id === 'versus')) {
            this.board = 'local';
            return;
          }
          const data = await this.api.leaderboard({ boardId: 'versus' });
          const row = (r) => ({
            rank: r.rank,
            id: r.playerId,
            name: r.name || '新玩家',
            value: r.score,
            elapsedMs: r.secondary,
          });
          this.ranking = { me: data.me ? row(data.me) : null, entries: data.top.map(row) };
          return;
        }
        this.ranking = await this.call('rankings', {
          board,
          ...(board.startsWith('level-')
            ? { mode: 'campaign', level: this.level || 1 }
            : board === 'progress'
              ? { mode: 'campaign' }
              : {}),
        });
      });
    },
    async startLevel(level) {
      try {
        await this.login();
        if (!this.canRankLevel) throw { code: 'RULE_VERSION_CHANGED' };
        const run = await this.api.startRun({
          mode: 'campaign',
          levelId: String(level),
          playerId: this.owner,
          version: campaignVersion,
        });
        if (run.levelId !== String(level) || run.playerId !== this.owner || !run.id)
          throw { code: 'IDENTITY_CHANGED' };
        return { id: run.id, owner: this.owner, order: itinerary(level, run.seed), perAnswer:true, answers: [] };
      } catch (e) {
        throw new Error(readable(e));
      }
    },
    checkpointLevel(s) {
      const record = s.online;
      if (!record?.perAnswer || record.receipt || !record.answers.length || this.submitting) return;
      // Saved answers are immutable. Resume at the first unconfirmed answer,
      // including after a lost acknowledgement or a restored local journal.
      this.savingAnswers = (this.savingAnswers || Promise.resolve())
        .then(async () => {
          if (!app.live || app.hidden) return;
          await this.login();
          await this.uploadAnswers(record);
        })
        .catch(() => {});
    },
    async uploadAnswers(record) {
      if (record.owner !== this.owner) throw { code: 'IDENTITY_CHANGED' };
      const runId = record.id;
      const info = await this.api.getRun({ runId, playerId: record.owner, version: campaignVersion });
      if (info.settlement) return info;
      if (info.status === 'finished') throw {code:'RUN_EXPIRED'};
      // Older journals contain one batch for the complete, six-answer station.
      const batches = record.perAnswer ? record.answers.map(answer=>[answer]) : [record.answers];
      let seq=info.seq;
      if (!Number.isSafeInteger(seq) || seq<0 || seq>batches.length) throw {code:'SEQUENCE_CONFLICT'};
      while (seq<batches.length) {
        const frames=batches[seq].map(answer=>({ticks:0,input:{answer}}));
        await this.api.appendFrames({runId,seq:++seq,frames});
      }
      return {seq};
    },
    async submitLevel(s) {
      const record = s.online;
      if (!record || record.receipt || !s.settled || this.submitting) return;
      this.submitting = true;
      this.report = '';
      app.paint();
      try {
        await this.savingAnswers;
        await this.login();
        const runId = record.id;
        const {seq,settlement} = await this.uploadAnswers(record);
        const result = settlement || await this.api.finishRun({runId,seq});
        if (result.runId !== runId) throw { code: 'INVALID_INPUT' };
        record.receipt = result.accepted ? '已通过在线验证' : '本次未达到上榜条件';
        await app.save();
        if (this.useWallet) this.refresh(true);
      } catch (e) {
        this.report = readable(e);
      } finally {
        this.submitting = false;
        app.paint();
      }
    },
    join(code, password) {
      const id = code.trim().toUpperCase();
      if (!/^[A-F0-9]{12}$/.test(id)) return app.message('请输入 12 位房号');
      if (this.roomCode && this.roomCode !== id) return app.message('请先退出当前房间');
      this.enter('join', id, password);
    },
    enter(kind, code, password) {
      if (this.roomCode && kind !== 'recover' && kind !== 'join') return this.reconnect();
      this.run(async () => {
        if (!this.social && (password || kind === 'match')) return app.message('请用好友房号加入');
        if (app.p.room && app.p.room.owner !== this.owner) throw { code: 'IDENTITY_CHANGED' };
        let room;
        try {
          if (kind === 'join') room = await this.api.joinRoom({ code, password });
          if (kind === 'create')
            room = await this.api.createRoom(
              !this.social
                ? {}
                : password
                  ? { visibility: 'private', password }
                  : { visibility: 'public' },
            );
          if (kind === 'match') room = await this.api.match();
          if (kind === 'recover') room = await this.api.getRoom({ code });
        } catch (e) {
          if (kind === 'recover' && terminal.has(e.code)) this.clearRoom();
          if (
            kind === 'join' &&
            this.social &&
            ['INVALID_PASSWORD', 'PASSWORD_REQUIRED', 'ROOM_PASSWORD_REQUIRED'].includes(e.code)
          )
            this.askPassword(code);
          throw e;
        }
        this.password = password || '';
        await this.accept(room, true);
        this.dismissInvite();
      });
    },
    dismissInvite() {
      this.invite = null;
      this.consumeLink?.();
      this.consumeLink = null;
    },
    askPassword(code) {
      app.input(
        '输入房间密码',
        '',
        (value) => {
          if (value.length < 4) return app.message('密码至少 4 位');
          this.join(code, value);
        },
        64,
        false,
        true,
      );
    },
    async accept(room, enter = false) {
      if (!room?.code || !room.players || room.players[room.you]?.id !== this.owner)
        throw { code: 'IDENTITY_CHANGED' };
      const old = this.room;
      if (old?.code !== room.code) {
        this.render = createRenderer();
        this.battleHelp = false;
      }
      this.room = room;
      if (activeRoom(room)) {
        if (app.p.room?.code !== room.code) {
          app.p.room = { code: room.code, owner: this.owner };
          await app.save();
        }
      } else if (app.p.room) {
        delete app.p.room;
        await app.save();
      }
      if (
        room.status === 'finished' &&
        (old?.code !== room.code || old.status !== 'finished') &&
        this.social &&
        this.useWallet
      ) {
        // The room result is authoritative even when the balance refresh fails.
        try {
          this.wallet = (await this.call('wallet')).wallet;
        } catch {
          app.message('对局已结算，余额请到个人资料刷新');
        }
      }
      if (!app.live) return;
      const next = room.status === 'playing' ? 'battle' : 'room';
      if (enter && !['room', 'battle'].includes(app.page)) {
        app.stack = [{ page: 'duel', scroll: 0 }];
        app.transition(next);
      } else if (['room', 'battle'].includes(app.page) && next !== app.page) app.transition(next);
    },
    clearRoom() {
      this.room = null;
      this.password = '';
      this.toInvite = null;
      delete app.p.room;
      app.save();
      clearTimeout(this.timer);
      if (['room', 'battle'].includes(app.page)) app.tab('games');
    },
    reconnect() {
      if (this.roomCode) this.enter('recover', this.roomCode);
    },
    poll() {
      if (!this.roomCode || this.pending) {
        this.schedule();
        return;
      }
      this.run(
        async () => {
          try {
            await this.accept(await this.api.getRoom({ code: this.roomCode }));
          } catch (e) {
            if (terminal.has(e.code)) {
              this.clearRoom();
              app.message('房间已关闭');
            }
            throw e;
          }
        },
        { quiet: true },
      );
    },
    act(op, action) {
      if (!this.room) return;
      const r = this.room;
      if (this.pending) {
        if (!this.acting && !this.queued)
          this.queued = { page: app.page, code: r.code, seq: r.seq, op, action };
        return;
      }
      this.acting = true;
      this.run(
        async () => {
          const body =
            op === 'ready'
              ? { ready: !r.players[r.you].ready }
              : op === 'actions'
                ? { seq: r.seq + 1, action }
                : {};
          const result = await this.api.roomAction({ code: r.code, operation: op, body });
          if (op === 'leave') {
            this.clearRoom();
            return;
          }
          if (op === 'rematch')
            return this.accept(
              await this.api.joinRoom({ code: result.rematch, password: this.password }),
              true,
            );
          await this.accept(result);
        },
        { quiet: op === 'actions' },
      ).finally(() => {
        this.acting = false;
        app.paint();
      });
    },
    back() {
      if (app.page === 'battle' && this.battleHelp) {
        this.battleHelp = false;
        app.scroll = 0;
        app.paint();
        return true;
      }
      if (!['battle', 'room'].includes(app.page)) return false;
      if (this.pending) return true;
      if (!activeRoom(this.room)) this.clearRoom();
      else if (this.room.status === 'playing')
        app.confirm('退出对战', '在线计时仍在继续，退出将结束本次对战。', () => {
          app.back();
          this.act('leave');
        });
      else this.act('leave');
      return true;
    },
    hide() {
      clearTimeout(this.timer);
    },
    show() {
      if (app.p.order && !this.pending) this.resumeOrder();
      if (['battle', 'room'].includes(app.page)) this.poll();
      else this.schedule();
    },
    dispose() {
      clearTimeout(this.timer);
    },
  };
  return c;
}
