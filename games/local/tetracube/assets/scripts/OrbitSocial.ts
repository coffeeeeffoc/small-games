import { OrbitPanel, type Layout } from './OrbitPanel';
import { OrbitArenaPages } from './OrbitArenaPages';
import { C } from './TetracubeView';
import { stickers } from './OrbitHub';
import type { Tetracube } from './Tetracube';

const since = (ms: number) =>
  new Date(ms + 8 * 3600000).toISOString().slice(5, 16).replace('T', ' ');
const lines = (s: string, width: number) =>
  s.split(/\r?\n/).flatMap((part) => {
    const arr = Array.from(part),
      rows = [];
    do {
      rows.push(arr.splice(0, width).join(''));
    } while (arr.length);
    return rows;
  });
export class OrbitSocial extends OrbitPanel {
  arena: OrbitArenaPages;
  constructor(game: Tetracube) {
    super(game);
    this.arena = new OrbitArenaPages(game);
  }
  draw(l: Layout) {
    switch (this.hub.page) {
      case 'profile':
      case 'peer':
        this.profile(l);
        return;
      case 'social':
        this.friends(l);
        return;
      case 'chat':
        this.chat(l);
        return;
      case 'letter':
      case 'article':
        this.letter(l);
        return;
      case 'mail':
        this.mail(l);
        return;
      default:
        this.arena.draw(l);
    }
  }
  profile(l: Layout) {
    const mine = this.hub.page === 'profile',
      c = this.club,
      h = this.hub,
      u = this.u;
    const b = this.head(
      l,
      mine ? '我的名片' : '星友名片',
      'hub-back',
      mine && !c.local ? 'network' : '',
      mine
        ? c.local
          ? ['local-profile', '单机成绩与物品保存在本机', 'daily']
          : ['profile', '点铅笔修改昵称，编号可以区分同名玩家', 'rename']
        : ['peer', '可私聊、约战或申请添加好友', 'friend:|chat-private|challenge'],
    );
    const info = mine ? c.lobby.me : h.peer;
    const name = info?.name || (c.local ? '单机飞行员' : '正在连接');
    const width = b.land ? b.w * 0.49 : b.w,
      x = b.x + b.w - width;
    const height = b.land ? b.h : b.h - 184;
    const ax = b.land ? b.x + b.w * 0.235 : b.cx;
    const size = Math.min(196, height * 0.49);
    this.avatar('person', ax, b.y + height * 0.317, size, mine, mine ? 0 : 7);
    u.text('personName', name, ax, b.y + height * 0.69, 23, width - 14, C.text);
    u.text(
      'number',
      info ? '# ' + info.publicId : c.local ? '仅本机保存' : '星站未连接',
      ax,
      b.y + height * 0.83,
      16,
      width - 5,
      C.mint,
    );
    const y = b.land ? b.y + b.h * 0.5 - 89 : b.bottom - 181;
    if (mine) {
      u.text(
        'inventory',
        '对战积分 ' +
          (c.lobby.me?.points || 0) +
          '    ·    金币 ' +
          (c.available ? c.wallet.balance : '–') +
          '    ·    物品 ' +
          c.wallet.owned.filter((id: string) => c.owns(id)).length,
        ax,
        b.y + height * 0.945,
        14,
        width - 8,
        C.amber,
      );
      u.text(
        'myScore',
        '经典最佳  ' +
          this.g.best +
          '    ·    已通关  ' +
          Object.keys(this.g.progress.levels).length +
          ' / 18',
        x + width / 2,
        y + 13,
        16,
        width,
        C.amber,
      );
      this.row({ x, y: y + 42, w: width, h: 50 }, [
        ['rename', '改昵称', 'blue', 'edit', c.online ? '' : 'off'],
        ['social', '星友', 'violet', 'b:1'],
      ]);
      u.button('daily', '签到与任务', x, y + 108, width, 50, 'amber', false, 3, 'b:3');
    } else {
      const has = (key: 'incoming' | 'friends' | 'outgoing') =>
        c.lobby[key].some((p) => p.id === info?.id);
      const relation = has('incoming')
        ? 'incoming'
        : has('friends')
          ? 'friends'
          : has('outgoing')
            ? 'outgoing'
            : '';
      const state =
        relation === 'friends'
          ? '已是好友'
          : relation === 'outgoing'
            ? '已发送申请'
            : relation === 'incoming'
              ? '申请成为好友'
              : '尚未成为好友';
      u.text('relation', state, x + width / 2, y + 13, 15, width, C.muted);
      this.row({ x, y: y + 42, w: width, h: 50 }, [
        ['chat-private', '私信', 'blue', 'chat'],
        ['challenge', '约战', 'violet', 'b:15'],
      ]);
      if (relation === 'incoming')
        this.row({ x, y: y + 108, w: width, h: 49 }, [
          ['friend:decline', '拒绝', 'quiet'],
          ['friend:accept', '同意', 'mint'],
        ]);
      else {
        const [id, txt] =
          relation === 'friends'
            ? ['confirm:remove', '解除好友']
            : relation === 'outgoing'
              ? ['friend:withdraw', '撤回申请']
              : ['friend:request', '加为好友'];
        u.button(id, txt, x, y + 108, width, 49, relation ? 'quiet' : 'amber');
      }
    }
  }
  friends(l: Layout) {
    const h = this.hub,
      u = this.u,
      c = this.club,
      d = c.lobby;
    const b = this.head(l, '星友', 'hub-back', 'network', [
      'friends',
      '点头像打开名片，可私信、加好友和约战',
      'peer:|social-tab:',
    ]);
    if (!this.account(b)) return;
    const items = [
      ['online', '在线 ' + d.onlineCount],
      ['friends', '好友 ' + d.friends.length],
      ['incoming', '申请 ' + d.incoming.length],
      ['outgoing', '发出'],
    ];
    this.row(
      { x: b.x, y: b.y, w: b.w, h: 44 },
      items.map(([k, name]) => ['social-tab:' + k, name, h.social === k ? 'amber' : 'quiet']),
      5,
    );
    const people = (h.people = d[h.social as 'online' | 'friends' | 'incoming' | 'outgoing']);
    const visible = Math.max(1, Math.min(8, Math.floor((b.h - 103) / 58)));
    const per = people.length > visible ? Math.max(1, visible - 1) : visible;
    h.cursor = Math.min(h.cursor, Math.max(0, Math.ceil(people.length / per) - 1));
    const offset = per * h.cursor;
    if (!people.length)
      this.empty(
        { x: b.x, y: b.y + 52, w: b.w, h: b.h - 114 },
        h.social === 'online' ? '暂时没有其他玩家在线' : '这里还没有星友',
      );
    people.slice(offset, offset + per).forEach((v, i) => {
      const yy = b.y + 51 + 58 * i;
      const pressed = u.hit('peer:' + (i + offset), v.name + '  #' + v.publicId, b.x, yy, b.w, 52);
      u.sheet(b.x, yy + pressed, b.w, 52, 15, 3, !!pressed);
      this.avatar('friend' + i, b.x + 28, yy + 25, 41, false, i % 2 ? 7 : 6);
      u.dot(
        b.x + 46,
        yy + 41,
        5,
        d.online.some((p) => p.id === v.id) ? '#6df3be' : '#8889a7',
        '#0c1942',
        1.5,
      );
      u.text('friendName' + i, v.name, b.cx, yy + 16, 17, b.w - 125, C.text);
      u.text('friendNum' + i, '#' + v.publicId, b.cx, yy + 36, 13, b.w - 125, C.muted);
      u.icon('forward', b.x + b.w - 28, yy + 26, 19, C.mint);
    });
    if (people.length > per) this.pages(b, people.length, per, h.cursor, b.bottom - 102);
    this.row({ x: b.x, y: b.bottom - 47, w: b.w, h: 46 }, [
      ['chat-public', '聊天大厅', 'blue', 'chat'],
      ['mail-inbox', '私信', 'violet', 'b:7'],
    ]);
  }
  chat(l: Layout) {
    const h = this.hub,
      d = this.club.lobby,
      u = this.u;
    const direct = h.direct,
      peer = h.messagesTo;
    const b = this.head(
      l,
      peer ? peer.name : direct ? '私信' : '聊天大厅',
      'hub-back',
      'network',
      direct
        ? ['inbox', '点头像回复，点消息查看详情', 'sender:|letter:|chat-edit']
        : ['chat', '大厅发言大家可见，点贴纸直接发送', 'chat-edit|sticker:|sender:'],
    );
    if (!this.account(b)) return;
    const canWrite = !direct || !!peer;
    h.mails = peer
      ? d.inbox.filter((r) => r.recipientId === peer.id || r.playerId === peer.id)
      : direct
        ? d.inbox.filter((m) => !m.roomCode)
        : d.publicMessages;
    const items = h.mails;
    const rowH = 68,
      footer = canWrite ? 54 : 0;
    const visible = Math.max(1, Math.min(9, Math.floor((b.h - footer) / rowH)));
    const per = items.length > visible ? Math.max(1, visible - 1) : visible;
    h.cursor = Math.max(0, Math.min(h.cursor, Math.ceil(items.length / per) - 1));
    const offset = per * h.cursor;
    if (!items.length)
      this.empty(
        { x: b.x, y: b.y, w: b.w, h: b.h - footer },
        direct ? '还没有私信' : '来打个招呼吧',
      );
    items.slice(offset, offset + per).forEach((msg, i) => {
      const y = b.y + i * rowH,
        self = msg.playerId === this.club.owner;
      const spot = msg.sticker ? stickers.indexOf(msg.sticker) : -1;
      const name = self && direct ? '发给 ' + msg.recipientName : self ? '我' : msg.name;
      u.sheet(b.x, y, b.w, 62, 14, 3, self);
      const card = b.w - 61 - (msg.roomCode ? 65 : 2);
      u.hit('sender:' + (offset + i), name + '的名片', b.x, y, 55, 62, self && !direct);
      if (spot >= 0) u.cat('stamp' + i, spot, b.x + 29, y + 30, 48);
      else this.avatar('sender' + i, b.x + 29, y + 30, 40, self, i % 2 ? 7 : 0);
      u.hit('letter:' + (offset + i), '查看消息', b.x + 57, y, card, 62);
      u.text(
        'mailTitle' + i,
        name + '  ·  ' + since(msg.createdAt),
        b.x + 57 + card * 0.5,
        y + 17,
        12,
        card - 6,
        C.muted,
      );
      const cut = Math.floor((card - 6) / 16);
      u.text(
        'msg' + i,
        Array.from(msg.text).slice(0, cut).join('') + (msg.text.length > cut ? '…' : ''),
        b.x + 57 + card * 0.5,
        y + 41,
        16,
        card - 6,
        C.text,
      );
      if (msg.roomCode)
        u.button(
          'mail-join:' + (offset + i),
          '入座',
          b.x + b.w - 64,
          y + 9,
          58,
          44,
          'mint',
          self || !!this.m.room,
        );
    });
    if (items.length > per) this.pages(b, items.length, per, h.cursor, b.bottom - footer - 46);
    if (canWrite) {
      const y = b.bottom - 48;
      u.button(
        'chat-edit',
        direct ? '发私信' : '说点什么',
        b.x,
        y,
        b.w - 162,
        48,
        'blue',
        false,
        3,
        'edit',
      );
      for (let i = 0; i < 3; i++) {
        const x = b.x + b.w - 154 + 53 * i;
        u.key('sticker:' + i, ['挥手', '接招', '鼓掌'][i], 'c:' + i, x, y, 48, 48, 'quiet');
        if (i > 0 && !this.club.owns('tea-stickers')) u.icon('lock', x + 40, y + 7, 14, C.amber, 4);
      }
    }
  }
  mail(l: Layout) {
    const c = this.club,
      h = this.hub,
      u = this.u;
    const b = this.head(l, '信箱', 'hub-back', 'network', [
      'mail',
      '点邀请入座，点补偿查看领取期限',
      'mail-inbox|mail-tab:|mail-open:',
    ]);
    if (!this.account(b)) return;
    const tabs = [
      ['inbox', '私信'],
      ['invite', '邀请'],
      ['mail', '公告'],
      ['bonus', '补偿'],
    ];
    const w = (b.w - 15) / 4;
    tabs.forEach(([key, txt], i) => {
      const x = b.x + i * (w + 5);
      u.button(
        key === 'inbox' ? 'mail-inbox' : 'mail-tab:' + key,
        txt,
        x,
        b.y,
        w,
        46,
        key === h.mailTab ? 'amber' : 'quiet',
      );
      if (c.unreadTab(key)) u.dot(x + w - 6, b.y + 6, 5, '#ff5f92', '#ffef95', 1.2, 4);
    });
    if (h.mailTab === 'invite') {
      const group = (h.mails = c.lobby.inbox.filter(
        (m) => m.roomCode && m.recipientId === c.owner,
      ));
      const per = Math.max(1, Math.floor((b.h - 111) / 70));
      h.cursor = Math.max(0, Math.min(h.cursor, Math.ceil(group.length / per) - 1));
      if (!group.length) this.empty({ x: b.x, y: b.y + 55, w: b.w, h: b.h - 55 }, '暂时没有邀请');
      group.slice(per * h.cursor, per * (h.cursor + 1)).forEach((msg, i) => {
        const y = b.y + 57 + i * 70,
          index = per * h.cursor + i;
        u.sheet(b.x, y, b.w, 62, 14);
        u.hit('sender:' + index, msg.name + '的名片', b.x, y, b.w - 91, 62);
        u.badge('mailart' + i, 15, b.x + 28, y + 31, 43);
        u.text('invite' + i, msg.name, b.x + 54 + (b.w - 148) / 2, y + 17, 16, b.w - 150, C.text);
        u.text(
          'when' + i,
          since(msg.createdAt),
          b.x + 54 + (b.w - 148) / 2,
          y + 42,
          13,
          b.w - 150,
          C.muted,
        );
        u.button(
          'mail-join:' + index,
          '入座',
          b.x + b.w - 82,
          y + 9,
          76,
          44,
          'mint',
          !!this.m.room,
        );
      });
      if (group.length > per) this.pages(b, group.length, per, h.cursor, b.bottom - 47);
      return;
    }
    const list = (h.articles = c.lobby.announcements.filter(
      (v) => !!v.compensation === (h.mailTab === 'bonus'),
    ));
    if (!list.length) {
      this.empty(
        { x: b.x, y: b.y + 55, w: b.w, h: b.h - 55 },
        h.mailTab === 'bonus' ? '暂无补偿' : '暂无公告',
      );
      return;
    }
    const count = Math.max(1, Math.min(7, Math.floor((b.h - 115) / 72)));
    h.cursor = Math.min(h.cursor, Math.max(0, Math.ceil(list.length / count) - 1));
    list.slice(count * h.cursor, count * (h.cursor + 1)).forEach((r, i) => {
      const y = b.y + 57 + i * 72;
      u.sheet(b.x, y, b.w, 63);
      u.hit('mail-open:' + (count * h.cursor + i), r.title, b.x, y, b.w, 63);
      u.badge('mail-art' + i, r.coins ? 3 : 7, b.x + 33, y + 31, 48);
      u.text('mail-head' + i, r.title, b.cx + 8, y + 18, 17, b.w - 110, C.text);
      const claimed = c.wallet.receipts.includes('bulletin:' + r.id);
      u.text(
        'mail-time' + i,
        claimed ? '已领取' : r.coins ? '待领取   +' + r.coins + ' 金币' : since(r.startsAt),
        b.cx + 8,
        y + 42,
        14,
        b.w - 110,
        r.coins ? C.amber : C.muted,
      );
      u.icon('forward', b.x + b.w - 20, y + 31, 16, C.mint);
    });
    if (list.length > count) this.pages(b, list.length, count, h.cursor, b.bottom - 48);
  }
  letter(l: Layout) {
    const u = this.u,
      h = this.hub,
      c = this.club,
      post = h.page === 'article',
      item = h.article;
    const b = this.head(
      l,
      post ? '公告' : '消息详情',
      'hub-back',
      '',
      post && item.coins
        ? ['compensation', '领取后可在余额中查看，同一份只能领一次', 'claim']
        : undefined,
    );
    const full = lines(
      (post ? item.title + '\n' : '') + (post ? item.body : item.text),
      Math.floor((b.w - 30) / 16),
    );
    const per = Math.max(2, Math.floor((b.h - 141) / 25));
    const page = h.articlePart;
    u.sheet(b.x, b.y, b.w, b.h - 113);
    u.text(
      'letter-sub',
      post ? since(item.startsAt) : item.name + ' · ' + since(item.createdAt),
      b.cx,
      b.y + 16,
      13,
      b.w - 16,
      C.muted,
    );
    full
      .slice(page * per, (page + 1) * per)
      .forEach((line, i) =>
        u.text('letter-line' + i, line, b.cx, b.y + 43 + i * 25, 16, b.w - 25, C.text),
      );
    if (full.length > per)
      this.pages(b, full.length, per, page, b.bottom - 105, 'article-prev', 'article-next');
    if (post && item.compensation) {
      const claimed = c.wallet.receipts.includes('bulletin:' + item.id),
        expired = !item.coins || item.compensation.claimUntil <= c.now;
      const label = claimed ? '已领取' : expired ? '已过期' : '领取  +' + item.coins;
      u.text(
        'until',
        '截止 ' + since(item.compensation.claimUntil),
        b.x + b.w * 0.245,
        b.bottom - 27,
        14,
        b.w * 0.48,
        C.muted,
      );
      u.button(
        'claim',
        label,
        b.cx,
        b.bottom - 51,
        b.w * 0.5,
        47,
        'amber',
        expired || claimed,
        3,
        'b:3',
      );
    }
    if (!post && item.playerId !== c.owner)
      u.button('reply', '回复私信', b.cx - 90, b.bottom - 50, 180, 46, 'mint', false, 3, 'chat');
  }
}
