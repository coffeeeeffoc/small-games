import type { Tetracube } from './Tetracube';
import { askText, shareInvite, invitations } from './OrbitHost';
import { OrbitClub, messageOf, requestId } from './core/club.js';
import { OrbitMatch, invalidRoom } from './core/match.js';
import { ROOMS } from './core/arena.js';
import { LEVELS } from './core/campaign.js';
import { useSupply } from './core/supplies.js';

type Person = { id: string; name: string; publicId: string };
type Mail = Person & {
  playerId: string;
  recipientId: string;
  recipientName: string;
  recipientPublicId: string;
  roomCode?: string;
  sticker?: string;
  text: string;
  createdAt: number;
};
export type Good = {
  id: string;
  slot: string;
  name: string;
  price: number;
  detail: string;
  days?: number;
};
export const stickers = ['hello', 'taunt', 'praise'];
export const categories = [
  ['补给', '皮肤', '主题', '音效'],
  ['补给'],
  ['主题', '主题色', '皮肤', '特效', '音效'],
  ['转场', '头像', '装饰', '表情'],
];

export class OrbitHub {
  game: Tetracube;
  club: OrbitClub;
  match: OrbitMatch;
  page = 'battle';
  stack: string[] = [];
  mode = 'race';
  difficulty = 1;
  code = '';
  locked = false;
  access = 'friends';
  password = '';
  people: Person[] = [];
  mails: Mail[] = [];
  peer: Person | null = null;
  invitee: Person | null = null;
  messagesTo: Person | null = null;
  direct = false;
  mailTab = 'mail';
  articles: any[] = [];
  social = 'online';
  angle = 0;
  spinStart = 0;
  spinEnd = 0;
  spinAt = -10;
  prize = '';
  emote = -1;
  emoteEnd = 0;
  sender = '';
  sending = false;
  busy = false;
  waiting = 0;
  nextSocial = 0;
  nextPresence = 0;
  refreshing = false;
  item: Good | null = null;
  trial = false;
  previewAt = 0;
  bag = false;
  category = 0;
  index = 0;
  cursor = 0;
  confirm = '';
  article: any = null;
  articlePart = 0;
  manual = 0;
  guide = '';
  tip = '';
  tipFor = '';
  feature = '';
  rankLevel = 1;
  rankPage = 0;
  rankPer = 1;
  first = true;
  devOutfit: Record<string, string> = {};
  constructor(game: Tetracube, api: any, wallet: any) {
    this.game = game;
    this.club = new OrbitClub(api, game.vault, wallet, {
      receipt: (data: any) => this.receipt(data, true),
    });
    this.match = new OrbitMatch(api, {
      change: (status: string) => this.changed(status),
      error: (err: unknown) => this.error(err),
      notify: (s: string) => game.notify(s),
      readEmotes: (code: string) => void this.readEmotes(code),
    });
  }
  start() {
    const g = this.game;
    if (!this.club.local)
      void this.club
        .connect()
        .then(() => {
          if (g.disposed) return;
          this.nextSocial = g.time + 10;
          if (!this.club.guide.login && g.screen === 'home') {
            g.notify('已连接 · ' + this.club.lobby.me!.name + '  #' + this.club.lobby.me!.publicId);
            this.club.mark('login');
          }
        })
        .catch(() => {
          if (!g.disposed) g.notify('未连上星站，单机照常开放');
        });
    g.unregister.push(
      invitations((code, level) => {
        if (g.disposed || this.match.room || !['home', 'hub'].includes(g.screen)) return;
        if (code) {
          this.code = code;
          this.locked = false;
          this.show('join', true);
        } else {
          this.rankLevel = level;
          this.show('invite-level', true);
        }
      }),
    );
  }
  get outfit() {
    const out = { ...(this.game.decorations ? this.club.equipped : {}), ...this.devOutfit };
    if (this.trial && this.item) out[this.item.slot] = this.item.id;
    return out;
  }
  get goods(): Good[] {
    const items: Good[] = this.club.catalog;
    if (this.bag) return items.filter((g) => this.club.wallet.owned.includes(g.id));
    return this.category === 0
      ? items
      : items.filter((g) => categories[this.category].includes(g.slot));
  }
  get modeInfo() {
    return ROOMS.find((m) => m.id === this.mode) || ROOMS[0];
  }
  get spinning() {
    return this.spinAt >= 0;
  }
  update() {
    const g = this.game,
      c = this.club,
      m = this.match;
    if (this.spinning) {
      const t = Math.min(1, (g.time - this.spinAt) / (g.reducedMotion ? 0.08 : 2.6));
      this.angle = this.spinStart + (this.spinEnd - this.spinStart) * (1 - (1 - t) ** 4);
      if (t >= 1) {
        this.spinAt = -10;
        this.angle %= 2 * Math.PI;
        g.sound('win');
        g.burst(true);
        g.notify(this.prize);
      }
    }
    if (g.screen === 'hub' && this.page === 'room' && m.room?.quickMatch)
      this.waiting = Math.max(0, (this.match.clock || 0) / 1000);
    if (!c.online || this.refreshing || g.hidden) return;
    const watch =
      g.screen === 'home' ||
      (g.screen === 'hub' &&
        ['social', 'chat', 'room', 'mail', 'profile', 'lobby'].includes(this.page));
    if (watch && g.time >= this.nextSocial) {
      this.nextSocial = g.time + (g.screen === 'home' ? 19 : this.page === 'chat' ? 4 : 9);
      this.nextPresence = g.time + 20;
      this.refreshing = true;
      void c
        .refreshLobby()
        .catch((e) => {
          if (e?.code === 'IDENTITY_CHANGED') c.forget();
        })
        .finally(() => {
          this.refreshing = false;
        });
    } else if (g.time >= this.nextPresence) {
      this.nextPresence = g.time + 22;
      void c.call('presence', {}).catch(() => {});
    }
  }
  error(err: any) {
    if (err?.code === 'IDENTITY_CHANGED') this.club.forget();
    if (!this.game.disposed) this.game.notify(messageOf(err));
  }
  async act(task: () => Promise<unknown>) {
    if (this.busy) return;
    this.busy = true;
    try {
      await task();
    } catch (e) {
      this.error(e);
    } finally {
      this.busy = false;
    }
  }
  show(page: string, reset = false) {
    const g = this.game;
    if (reset || g.screen !== 'hub') this.stack = [];
    else if (page !== this.page) this.stack.push(this.page);
    this.page = page;
    this.cursor = 0;
    this.trial = false;
    this.confirm = '';
    if (page === 'lobby' && this.club.api) void this.club.list().catch((e) => this.error(e));
    if (['shop', 'bag', 'wheel', 'daily', 'profile'].includes(page) && this.club.online)
      void this.club.refreshWallet().catch((e) => this.error(e));
    if (['chat', 'mail', 'social'].includes(page)) this.nextSocial = 0;
    g.goto('hub');
  }
  back() {
    if (this.confirm) {
      this.confirm = '';
      return;
    }
    if (this.spinning) return;
    if (this.page === 'room') {
      this.confirm = 'leave';
      return;
    }
    if (this.page === 'result') {
      this.exitMatch();
      return;
    }
    if (this.page === 'create') this.invitee = null;
    if (this.page === 'join') {
      this.password = '';
      this.locked = false;
    }
    this.trial = false;
    this.cursor = 0;
    this.confirm = '';
    const previous = this.stack.pop();
    if (previous) {
      this.page = previous;
      this.game.goto('hub');
    } else if (this.match.room?.status === 'waiting') this.show('room', true);
    else this.game.goto('home');
  }
  closeTip(id = '') {
    if (
      this.guide &&
      (!this.tipFor ||
        id === 'tip' ||
        this.tipFor.split('|').some((prefix) => id.startsWith(prefix)))
    ) {
      this.club.mark(this.guide);
      this.guide = '';
    }
  }
  hint(key: string, text: string, action = '') {
    if (this.club.guide[key] || this.game.practice || !this.game.hints) return '';
    this.guide = key;
    this.tip = text;
    this.tipFor = action;
    return text;
  }
  receipt(data: any, recovered = false) {
    if (this.game.disposed || !data) return;
    const g = this.game;
    if (data.prize && !recovered && this.page === 'wheel' && g.screen === 'hub') {
      this.spinAt = g.time;
      this.spinStart = this.angle;
      const t = Math.PI * 2;
      const offset = ((data.prize.index * t) / 8 + this.angle) % t;
      this.spinEnd = this.angle + 4 * t - offset;
      this.prize = data.message;
    } else {
      if (data.message?.includes('+') || data.message?.startsWith('已购入')) g.sound('win');
      g.notify((recovered ? '已核对 · ' : '') + data.message);
    }
  }
  async trade(action: string, id = '') {
    if (this.spinning) return;
    const c = this.club;
    await this.act(async () => {
      if (!c.local) await c.ensure();
      if (c.debt) {
        await c.refreshWallet();
        return;
      }
      if (action === 'equip' || action === 'unequip') this.trial = false;
      const data = await c.grant(action, id);
      this.confirm = '';
      this.receipt(data);
      if (action === 'equip' && this.item && c.equipped[this.item.slot] === this.item.id) {
        if (!this.game.decorations) {
          this.game.decorations = true;
          this.game.settingsChanged();
        }
        if (this.item.slot === '转场') this.game.transition();
      }
    });
  }
  async enter(method: string) {
    const c = this.club,
      m = this.match;
    if (m.room) return;
    await this.act(async () => {
      await c.ensure();
      let room;
      try {
        if (method === 'recover') room = await c.api.getRoom({ code: c.recover });
        else if (method === 'join')
          room = await c.api.joinRoom({
            code: this.code,
            ...(this.password ? { password: this.password } : {}),
          });
        else if (method === 'match') room = await c.api.match();
        else
          room = await c.api.createRoom({
            mode: this.mode,
            ...(this.access === 'public'
              ? { visibility: 'public' }
              : this.access === 'locked'
                ? { visibility: 'private', password: this.password }
                : {}),
          });
      } catch (e: any) {
        if (e.code === 'INVALID_PASSWORD' || e.code === 'PASSWORD_REQUIRED') {
          this.locked = true;
          this.password = '';
        }
        if (method === 'recover' && invalidRoom(e.code)) c.remember('');
        throw e;
      }
      if (this.game.disposed) return;
      this.mode = room.mode;
      this.password = '';
      m.accept(room);
      if (method === 'create' && this.invitee) {
        const peer = this.invitee;
        this.invitee = null;
        await this.sendInvitation(peer);
      }
    });
  }
  async sendInvitation(peer?: Person) {
    const room = this.match.room;
    if (!room || room.status !== 'waiting') return;
    await this.club.post('一起玩' + this.modeInfo.title + '吧', peer?.id, undefined, room.code);
    this.game.notify(peer ? '已邀请 ' + peer.name : '邀请已发到大厅');
  }
  changed(status: string) {
    const g = this.game,
      m = this.match,
      c = this.club;
    if (g.disposed) return;
    this.waiting = 0;
    this.emote = -1;
    this.confirm = '';
    this.trial = false;
    // A local exit during an outage preserves the room code until the server answers.
    if (status === 'detached') return this.exitMatch();
    if (!m.local) c.remember(['waiting', 'playing'].includes(status) ? m.room.code : '');
    if (status === 'playing') g.enterArena();
    else if (status === 'waiting') {
      g.leaveArena();
      this.show('room', true);
    } else if (status === 'pass') this.show('pass', true);
    else if (status === 'closed' || status === 'left') this.exitMatch();
    else {
      if (!m.local) void c.refreshWallet().catch(() => {});
      this.show('result', true);
      if (m.result === '胜利') {
        g.sound('win');
        g.burst(true);
      }
    }
  }
  exitMatch() {
    this.match.reset();
    this.game.leaveArena();
    this.show('battle', true);
  }
  async readEmotes(code: string) {
    if (this.sending) return;
    const m = this.match;
    try {
      const { emotes } = await this.club.call('emotes', { code });
      if (m.room?.code !== code || !m.live || m.muted) return;
      const latest = emotes.find((v: any) => v.playerId !== this.club.owner);
      if (!latest || Number(latest.id) <= Number(m.seen)) return;
      m.seen = latest.id;
      if ((m.room.serverNow || 0) - latest.createdAt > 5200) return;
      this.sender = latest.name;
      this.emote = stickers.indexOf(latest.emote);
      this.emoteEnd = this.game.time + 2.2;
    } catch {}
  }
  async sendEmote(index: number) {
    const m = this.match,
      c = this.club,
      code = m.room?.code;
    if (!m.live || this.sending) return;
    if (index && !c.owns('tea-stickers')) {
      this.game.notify('在商店解锁喵星应援');
      return;
    }
    this.sending = true;
    try {
      if (!m.local)
        await c.call('emotes', {
          code,
          message: { round: 1, requestId: requestId(), emote: stickers[index] },
        });
      if (!m.live || code !== m.room?.code) return;
      this.emote = index;
      this.sender = '我';
      this.emoteEnd = this.game.time + 2;
      this.game.drawer = '';
    } catch (e) {
      this.error(e);
    } finally {
      this.sending = false;
    }
  }
  async activate(id: string) {
    const g = this.game,
      c = this.club,
      m = this.match;
    const [name, arg] = id.split(':');
    const n = Number(arg);
    if (this.spinning || (this.busy && !m.live)) return;
    if (id === 'tip') {
      this.closeTip('tip');
      return;
    }
    if (id === 'prev') {
      this.cursor = Math.max(0, this.cursor - 1);
      return;
    }
    if (id === 'next') {
      this.cursor++;
      return;
    }
    if (name === 'page') {
      this.show(arg);
      return;
    }
    if (id === 'cancel-confirm') {
      this.confirm = '';
      return;
    }
    if (id === 'hub-back') {
      this.back();
      return;
    }
    if (id === 'network') {
      await this.act(async () => {
        if (c.local) throw { code: 'OFFLINE' };
        await c.connect();
        g.notify('已连接 · ' + c.lobby.me!.name);
      });
      return;
    }
    if (
      id === 'profile' ||
      id === 'battle' ||
      id === 'daily' ||
      id === 'mail' ||
      id === 'social' ||
      id === 'wheel' ||
      id === 'lobby'
    ) {
      if (id === 'battle') this.mode = 'race';
      if (id === 'social') this.social = 'online';
      if (id === 'mail') {
        this.mailTab = 'mail';
        c.readMail('mail');
      }
      this.show(id);
      return;
    }
    if (id === 'shop' || id === 'bag') {
      this.bag = id === 'bag';
      this.index = 0;
      this.category = 0;
      if (g.screen === 'hub' && ['shop', 'bag'].includes(this.page)) {
        this.page = id;
        g.transition();
      } else this.show(id);
      return;
    }
    if (name === 'category') {
      this.category = n;
      this.index = 0;
      return;
    }
    if (id === 'goods-prev' || id === 'goods-next') {
      this.index += id === 'goods-prev' ? -1 : 1;
      return;
    }
    if (name === 'goods') {
      this.item = this.goods[n];
      this.show('detail');
      return;
    }
    if (id === 'preview' && this.item) {
      this.previewAt = g.time;
      this.trial = ['转场', '音效', '特效'].includes(this.item.slot) || !this.trial;
      if (this.item.slot === '音效' && !g.soundEnabled) g.notify('音效已关闭，可在设置中开启');
      if (this.trial && this.item.slot === '音效') g.sound('glass');
      if (this.trial && this.item.slot === '特效') g.burst(this.item.id === 'bloom');
      g.transition();
      return;
    }
    if (name === 'confirm') {
      this.confirm = arg;
      return;
    }
    if (name === 'trade') {
      await this.trade(arg, this.item?.id || '');
      return;
    }
    if (name === 'task') {
      await this.trade('task', arg);
      return;
    }
    if (id === 'sign' || id === 'draw' || id === 'daily-claim' || id === 'drawPaid') {
      await this.trade(id === 'daily-claim' ? 'daily' : id);
      return;
    }
    if (id === 'recover-wallet') {
      await this.act(() => c.refreshWallet());
      return;
    }
    if (id === 'rename') {
      const value = await askText('新昵称', c.lobby.me?.name || '', 16);
      if (value)
        await this.act(async () => {
          await c.rename(value);
          g.notify('昵称已更新');
        });
      return;
    }
    if (name === 'mail-tab') {
      this.mailTab = arg;
      this.cursor = 0;
      c.readMail(arg);
      return;
    }
    if (id === 'mail-inbox') {
      this.direct = true;
      this.messagesTo = null;
      c.readMail('inbox');
      this.show('chat');
      return;
    }
    if (id === 'chat-public') {
      this.direct = false;
      this.messagesTo = null;
      this.show('chat');
      return;
    }
    if (id === 'chat-private') {
      this.direct = true;
      this.messagesTo = this.peer;
      this.show('chat');
      return;
    }
    if (name === 'social-tab') {
      this.social = arg;
      this.cursor = 0;
      return;
    }
    if (name === 'peer' || name === 'sender') {
      const mail = this.mails[n];
      this.peer =
        name === 'peer'
          ? this.people[n]
          : mail.playerId === c.owner
            ? { id: mail.recipientId, name: mail.recipientName, publicId: mail.recipientPublicId }
            : { id: mail.playerId, name: mail.name, publicId: mail.publicId };
      if (this.peer?.id) this.show('peer');
      return;
    }
    if (name === 'friend' && this.peer) {
      const peer = this.peer;
      await this.act(async () => {
        await c.friend(peer.id, arg);
        this.confirm = '';
        g.notify(
          (
            {
              request: '已发送申请',
              accept: '已成为好友',
              decline: '已拒绝',
              withdraw: '已撤回',
              remove: '已解除好友',
            } as any
          )[arg],
        );
      });
      return;
    }
    if (id === 'challenge' && this.peer) {
      const peer = this.peer;
      if (m.room) {
        await this.act(() => this.sendInvitation(peer));
        return;
      }
      this.invitee = peer;
      this.show('create');
      return;
    }
    if (name === 'letter') {
      this.article = this.mails[n];
      this.articlePart = 0;
      this.show('letter');
      return;
    }
    if (id === 'reply') {
      const msg = this.article;
      this.direct = true;
      this.messagesTo = { id: msg.playerId, name: msg.name, publicId: msg.publicId };
      this.show('chat');
      return;
    }
    if (name === 'mail-join') {
      await this.activate('join-code:' + this.mails[n].roomCode);
      return;
    }
    if (id === 'chat-edit' || name === 'sticker') {
      if (name === 'sticker' && n > 0 && !c.owns('tea-stickers')) {
        g.notify('在商店解锁喵星应援');
        return;
      }
      const text =
        name === 'sticker'
          ? ['你好呀', '接招喵', '漂亮！'][n]
          : await askText(this.direct ? '发送私信' : '大厅发言', '', 120);
      if (!text || (this.direct && !this.messagesTo)) return;
      await this.act(async () => {
        await c.post(
          text,
          this.direct ? this.messagesTo?.id : undefined,
          name === 'sticker' ? stickers[n] : undefined,
        );
        this.cursor = 0;
        g.notify('已发送');
      });
      return;
    }
    if (name === 'mail-open') {
      this.article = this.articles[n];
      this.articlePart = 0;
      this.show('article');
      return;
    }
    if (id === 'claim') {
      await this.trade('claim', this.article.id);
      return;
    }
    if (id === 'article-prev' || id === 'article-next') {
      this.articlePart += id === 'article-prev' ? -1 : 1;
      return;
    }
    if (name === 'join-code') {
      if (m.room) {
        g.notify('请先退出当前房间');
        return;
      }
      this.code = arg === 'empty' ? '' : arg;
      this.password = '';
      this.locked = false;
      this.show('join');
      return;
    }
    if (id === 'room-code' || id === 'password') {
      const code = id === 'room-code';
      const value = await askText(
        code ? '输入 12 位房号' : '房间密码（4 至 64 位）',
        code ? this.code : '',
        code ? 12 : 64,
        !code,
      );
      if (value !== null) {
        if (code) {
          this.code = value.toUpperCase();
          this.locked = false;
          this.password = '';
        } else this.password = value;
      }
      return;
    }
    if (id === 'access') {
      this.access =
        this.access === 'friends' ? 'public' : this.access === 'public' ? 'locked' : 'friends';
      this.password = '';
      return;
    }
    if (name === 'mode') {
      this.mode = arg;
      return;
    }
    if (id === 'create-room') {
      this.invitee = null;
      this.password = '';
      this.show('create');
      return;
    }
    if (id === 'refresh-rooms') {
      await this.act(() => c.list());
      return;
    }
    if (id === 'recover' || id === 'join' || id === 'match' || id === 'create') {
      await this.enter(id);
      return;
    }
    if (id === 'ready') {
      await this.act(() => m.operation('ready', { ready: !m.room.players[m.seat].ready }));
      return;
    }
    if (id === 'invite-public') {
      await this.act(() => this.sendInvitation());
      return;
    }
    if (id === 'invite-friend') {
      this.social = 'friends';
      this.show('social');
      return;
    }
    if (id === 'share-room' || id === 'copy-code' || id === 'share-level') {
      await this.act(async () => {
        g.notify(
          await shareInvite(
            id === 'share-level' ? '' : m.room.code,
            (g.level?.index ?? 0) + 1,
            id === 'copy-code',
          ),
        );
      });
      return;
    }
    if (id === 'detach' && this.confirm === 'leave') {
      m.detach();
      return;
    }
    if (id === 'quit') {
      if (m.local || !m.room || !['waiting', 'playing'].includes(m.room.status)) this.exitMatch();
      else await this.act(() => m.operation('leave'));
      return;
    }
    if (id === 'again') {
      if (m.local) m.localGame(m.local, undefined, null, this.difficulty, m.room.mode);
      else if (m.room?.quickMatch) {
        this.exitMatch();
        await this.enter('match');
      } else
        await this.act(async () => {
          const password = m.room?.locked
            ? await askText('再次入座 · 输入原房密码', '', 64, true)
            : '';
          if (password === null) return;
          await m.operation('rematch', { password });
        });
      return;
    }
    if (id === 'pass-next') {
      m.handOver();
      return;
    }
    if (id === 'local-bot' || id === 'local-pass') {
      m.localGame(id === 'local-bot' ? 'bot' : 'pass', undefined, null, this.difficulty, this.mode);
      return;
    }
    if (id === 'difficulty') {
      this.difficulty = (this.difficulty + 1) % 3;
      return;
    }
    if (id === 'storm') {
      g.command('storm');
      return;
    }
    if (id === 'reconnect') {
      m.pollAt = 0;
      return;
    }
    if (name === 'emote') {
      await this.sendEmote(n);
      return;
    }
    if (id === 'mute') {
      m.muted = !m.muted;
      this.emote = -1;
      return;
    }
    if (id === 'help-prev' || id === 'help-next') {
      this.manual = (this.manual + (id === 'help-prev' ? 5 : 1)) % 6;
      return;
    }
    if (id === 'rank-prev' || id === 'rank-next') {
      this.rankLevel = Math.min(18, Math.max(1, this.rankLevel + (id === 'rank-prev' ? -1 : 1)));
      await g.loadRanking();
      return;
    }
    if (id === 'rank-me') {
      const index = g.rankRows.findIndex((row) => row.rank === g.rankMe?.rank);
      this.rankPage =
        index < 0 ? Math.ceil(g.rankRows.length / this.rankPer) : Math.floor(index / this.rankPer);
      return;
    }
    if (id === 'rank-back' || id === 'rank-more') {
      this.rankPage += id === 'rank-back' ? -1 : 1;
      return;
    }
    if (name === 'supply') {
      if (g.inArena || g.screen !== 'playing' || g.animating || g.run.mode !== 'endless') return;
      if (!c.owns(arg) && !g.practice) {
        g.notify('在星辰商店解锁，经典每局一次');
        return;
      }
      if (!useSupply(g.run, arg, c.owns(arg) || g.practice)) {
        g.notify(arg === 'pulse' ? '暂无可清理的层' : '补给暂不可用');
        return;
      }
      g.recorder?.invalidate('assisted');
      g.consume();
      g.persist();
      g.drawer = '';
      g.notify(c.item(arg).name + ' · 本局不入榜');
      g.burst(false);
      return;
    }
  }
}
