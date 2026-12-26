import { ink, brown, clamp } from './paint.mjs';
import { timeAt } from './club.mjs';
import { LEVELS } from './core.mjs';
import { STICKERS } from '../wallet.mjs';

const seatName = (player) => player?.nickname || player?.name || '等待加入';
const imageOf = (p) =>
  String(p?.publicId || p?.id || 0)
    .split('')
    .reduce((n, ch) => n + ch.charCodeAt(0), 0) % 4;
const modeName = (mode) => (mode === 'split' ? '机关竞速' : '晴空冲刺');
const me = (a, p) => p?.id === a.club.owner;
const entry = (a, p) => (me(a, p) ? a.open('profile') : a.open('person', { person: p }));
const select = (v, i) => {
  v.tab = i;
  v.page = 0;
};
const upper = (u, id, label, symbol, fn) =>
  u.btn(id, label, [Math.min(327, u.headerRight - 49), 9, 49, 43], fn, { symbol, icon: 29 });
function noData(u, msg, y, sub = '') {
  u.panel(22, y, 346, sub ? 117 : 88, 22, 'paper', 4);
  const symbol =
    {
      friends: 2,
      messages: 11,
      leaderboard: 1,
      rooms: 0,
      room: 8,
      mail: u.app.view.tab === 2 ? 15 : 5,
    }[u.app.screen] ?? 5;
  u.icon(symbol, 61, y + (sub ? 54 : 43), 49);
  u.text(msg, 103, y + (sub ? 40 : 45), 17, ink, 'left', 242);
  if (sub) u.text(sub, 103, y + 73, 14, brown, 'left', 244, '', 0, false);
}
function connect(u, a) {
  const p = a.club;
  if (p.ready) return true;
  u.face(0, 170, u.h * 0.49, 260);
  const y = u.h * 0.49 - 12;
  u.panel(21, y, 348, 180, 24, 'paper', 4);
  u.text(p.refreshing ? '联络云港中…' : '连接暂时中断', 195, y + 41, 22);
  u.text('本地关卡和无尽救援仍可游玩', 195, y + 80, 15, brown);
  u.btn('reconnect', '重新连接', [103, y + 106, 184, 46], () => p.refresh(), {
    tone: 'accent',
    symbol: 'retry',
    text: '重新连接',
    disabled: p.refreshing,
  });
  a.teach('offline', /^reconnect$/, '重连后核对房间、进度和到账记录');
  return false;
}
function list(u, v, items, top, draw, height = 83, bottom = 116) {
  const n = Math.max(1, Math.floor((u.h - top - bottom) / height));
  const first = u.pages(v, items.length, n, u.h - bottom + 8);
  items.slice(first, first + n).forEach((item, i) => draw(item, top + i * height, first + i));
  return n;
}
function copyCode(a, code) {
  Promise.resolve()
    .then(() => a.platform.copy(code))
    .then(
      () => a.toast('已复制 ' + code),
      () => a.toast('请记下编号 ' + code),
    );
}
function profile(u, a) {
  const p = a.club,
    who = p.lobby.me;
  u.header('飞行档案');
  upper(u, 'bag', '我的背包', 9, () => a.open('bag'));
  const top = Math.max(122, (u.h - 439) * 0.48);
  u.panel(22, top, 346, 420, 32, 'paper', 5);
  u.avatar(195, top, 108, a.face, a.outfit['装饰']);
  u.text(u.short(a.name, 204, 23), 184, top + 88, 23);
  u.btn(
    'edit-name',
    '修改昵称',
    [287, top + 65, 45, 41],
    () => a.ask('修改昵称', a.name, 16, (value) => p.rename(value)),
    { symbol: 'edit', icon: 22 },
  );
  const id = who?.publicId;
  u.text(id ? '编号  ' + id : p.online ? '正在连接' : '本地飞行员', 195, top + 143, 16, '#325973');
  if (id)
    u.btn('copy-profile', '复制编号', [287, top + 121, 45, 39], () => copyCode(a, id), {
      symbol: 'copy',
      icon: 22,
    });
  const fields = [
    [0, '已通过', Object.keys(a.progress.completed).length + ' / 30'],
    [14, '救援星章', Object.values(a.data.stars).reduce((x, y) => x + y, 0) + ' / 90'],
    [1, '无尽纪录', a.progress.endlessBest + ' 人'],
    [8, p.online ? '竞速积分' : '人机胜场', p.online ? (who?.points ?? '—') : a.data.localWins],
  ];
  fields.forEach(([icon, name, num], i) => {
    const y = top + 195 + i * 44;
    u.line(
      [
        [49, y - 22],
        [341, y - 22],
      ],
      '#e2b677',
      1,
    );
    u.icon(icon, 66, y, 31);
    u.text(name, 98, y, 16, ink, 'left');
    u.text(num, 319, y, 17, brown, 'right');
  });
  u.text(
    p.online
      ? p.ready
        ? (p.kind === 'platform' ? '平台账号' : '游客账号') + ' · 关卡保存在本机'
        : '离线中 · 资产以重连结果为准'
      : '离线版 · 记录仅保存在本机',
    195,
    top + 383,
    14,
    '#3f6674',
    'center',
    302,
  );
  a.teach('profile', /^edit-name|^copy-profile/, '点铅笔改昵称，用编号区分同名玩家');
}

function friends(u, a, v) {
  const p = a.club,
    l = p.lobby;
  u.header(v.inviting ? '邀请队友' : '好友');
  if (!connect(u, a)) return;
  upper(u, 'messages', '消息大厅', 11, () => a.open('messages'));
  u.tabs(
    [
      '好友 ' + l.friends.length,
      '在线 ' + l.onlineCount,
      '申请 ' + (l.incoming.length + l.outgoing.length),
    ],
    v.tab,
    (i) => select(v, i),
  );
  const query = v.filter || '';
  u.btn(
    'search',
    '搜索昵称或编号',
    [14, 132, query ? 302 : 362, 39],
    () =>
      a.ask('按昵称或编号查找', query, 24, (text) => {
        v.filter = text.trim();
        v.page = 0;
      }),
    { text: query ? '筛选   ' + query : '按昵称或编号查找', sz: 15, symbol: 2, icon: 25 },
  );
  if (query)
    u.btn(
      'clear-search',
      '清除筛选',
      [324, 132, 52, 39],
      () => {
        v.filter = '';
        v.page = 0;
      },
      { symbol: 'close', icon: 18 },
    );
  const items = [l.friends, l.online, [...l.incoming, ...l.outgoing]][v.tab].filter(
    (row) => !query || row.name.includes(query) || row.publicId.includes(query),
  );
  if (!items.length) {
    noData(
      u,
      query
        ? '未找到匹配的队员'
        : ['暂未添加好友', '还没有其他在线队员', '暂时没有好友申请'][v.tab],
      206,
      '可通过公开大厅认识新的飞行员',
    );
    if (!query)
      u.btn('go-talk', '去消息大厅', [100, 362, 190, 47], () => a.open('messages'), {
        tone: 'accent',
        symbol: 11,
        text: '去大厅',
      });
  }
  list(u, v, items, 188, (item, y) => {
    const online = l.online.some((row) => row.id === item.id),
      relation = p.relation(item.id);
    u.panel(14, y, 362, 71, 17, 'paper', 3);
    u.avatar(52, y + 35, 51, imageOf(item));
    u.dot(70, y + 53, 6, online ? '#22c486' : '#a7abaf', 'white', 2);
    u.text(u.short(item.name, 157, 17), 91, y + 23, 17, ink, 'left', 160);
    u.text('编号 ' + item.publicId, 91, y + 49, 14, brown, 'left', 161);
    u.hit('person-' + item.publicId, '查看 ' + item.name, 18, y + 4, 229, 63, () => entry(a, item));
    const invite = v.inviting || [undefined, 'friends', 'online'].includes(relation),
      accept = relation === 'incoming';
    const action = () =>
      invite ? challenge(a, item) : accept ? p.friend(item, 'accept') : entry(a, item);
    u.btn(
      'duel-' + item.publicId,
      invite ? '约战' : accept ? '同意' : '已申请',
      [258, y + 14, 106, 42],
      action,
      {
        symbol: invite ? 8 : accept ? 'check' : null,
        text: invite ? '约战' : accept ? '同意' : '已申请',
        tone: invite ? 'lemon' : 'mint',
        sz: 15,
        icon: 26,
      },
    );
  });
  a.teach(
    'friends-' + v.tab,
    /^person-|^duel-|^messages|^tab-/,
    [
      '点名片私聊，也可直接邀请好友竞速',
      '点头像查看名片，加好友或发起约战',
      '点名片处理申请，也可以撤回邀请',
    ][v.tab],
  );
}
function challenge(a, item) {
  const r = a.rooms;
  if (r.blocked) return r.enter('create', {}, item.id);
  a.open('create', { peer: item });
}
function person(u, a, v) {
  const item = v.person,
    p = a.club,
    relation = p.relation(item.id);
  u.header('队员名片');
  if (!connect(u, a)) return;
  const top = u.h / 2 - 131;
  u.panel(22, top, 346, 349, 26, 'paper', 5);
  u.avatar(195, top, 104, imageOf(item));
  u.text(u.short(item.name, 292, 24), 195, top + 89, 24);
  u.text('编号 ' + item.publicId, 195, top + 124, 16, brown);
  u.btn('chat', '私聊', [48, top + 163, 136, 49], () => a.open('messages', { peer: item }), {
    symbol: 11,
    text: '私聊',
    tone: 'teal',
  });
  u.btn('challenge', '约战', [206, top + 163, 136, 49], () => challenge(a, item), {
    symbol: 8,
    text: '约战',
    tone: 'lemon',
  });
  if (relation === 'incoming') {
    u.btn('accept', '接受申请', [48, top + 245, 136, 46], () => p.friend(item, 'accept'), {
      tone: 'mint',
    });
    u.btn('decline', '婉拒', [206, top + 245, 136, 46], () => p.friend(item, 'decline'));
  } else {
    const current = relation === 'friends',
      sent = relation === 'outgoing';
    const label = current ? '解除好友' : sent ? '撤回申请' : '添加好友';
    u.btn(
      'friend',
      label,
      [89, top + 245, 212, 48],
      () =>
        current
          ? a.confirm(
              '解除好友',
              '解除和「' + item.name + '」的好友关系？',
              () => void p.friend(item, 'remove'),
              '解除',
            )
          : p.friend(item, sent ? 'withdraw' : 'request'),
      { symbol: 2, text: label, tone: current || sent ? 'paper' : 'mint' },
    );
  }
  a.teach('card', /^chat|^challenge|^friend|^accept/, '点双剑约战，点对话框发送私信');
}
function mark(a, id) {
  if (a.data.read.includes(id)) return;
  a.data.read = [id, ...a.data.read].slice(0, 180);
  void a.save();
}
function author(a, m) {
  return m.playerId === a.club.owner
    ? { id: m.recipientId, name: m.recipientName, publicId: m.recipientPublicId }
    : { id: m.playerId, name: m.name, publicId: m.publicId };
}
function messagePage(u, a, v) {
  const p = a.club,
    l = p.lobby,
    peer = v.peer;
  u.header(peer ? u.short(peer.name, 146, 21) : '消息大厅');
  if (!connect(u, a)) return;
  upper(u, 'contacts', '好友与在线', 2, () => a.open('friends'));
  const feed = peer
    ? l.inbox.filter((m) => m.playerId === peer.id || m.recipientId === peer.id)
    : l.publicMessages;
  const inputY = u.h - 111;
  u.rect(32, 73, 326, 34, 17, '#103854dc');
  u.text(
    peer ? '私信 · 编号 ' + peer.publicId : '公开发言 · ' + l.onlineCount + ' 人在线',
    195,
    91,
    15,
    '#fff6db',
  );
  if (!feed.length)
    noData(u, '和队员打个招呼吧', 147, peer ? '只有你们两人可以查看' : '所有在线玩家都可以看到');
  list(
    u,
    v,
    feed,
    123,
    (m, y) => {
      const mine = m.playerId === p.owner;
      const who = { id: m.playerId, name: m.name, publicId: m.publicId };
      u.panel(14, y, 362, 78, 17, mine ? 'cream' : 'paper', 3);
      u.avatar(48, y + 37, 47, mine ? a.face : imageOf(who));
      u.hit('author-' + m.id, '查看发言人', 19, y + 7, 57, 62, () => entry(a, who));
      u.text(u.short(mine ? '我' : m.name, 128, 15), 85, y + 21, 15, '#125d75', 'left', 130);
      u.text(timeAt(m.createdAt), 356, y + 22, 12, brown, 'right');
      u.text(
        u.short(m.text, m.roomCode ? 180 : 263, 16),
        85,
        y + 52,
        16,
        ink,
        'left',
        m.roomCode ? 178 : 263,
      );
      u.hit('message-' + m.id, '查看全文', 79, y + 2, m.roomCode ? 176 : 274, 71, () =>
        a.open('letter', { letter: m, public: !peer }),
      );
      if (m.roomCode)
        u.btn(
          'join-' + m.id,
          '查看邀请',
          [269, y + 33, 97, 37],
          () => a.open('invite', { code: m.roomCode }),
          { text: '查看', symbol: 8, sz: 15, tone: 'lemon' },
        );
    },
    88,
    177,
  );
  const draft = p.drafts.get((peer?.id || '') + '||')?.text || '';
  u.btn(
    'compose',
    '输入消息',
    [14, inputY, 233, 44],
    () =>
      a.ask(peer ? '发送私信' : '发到公开大厅', draft, 120, (text) => {
        v.page = 0;
        void p.send(text, peer?.id);
      }),
    {
      text: draft ? u.short(draft, 188, 15) : peer ? '给队员写信' : '和大家聊聊',
      sz: 16,
      symbol: 'send',
    },
  );
  u.btn('stickers', '表情贴纸', [256, inputY, 55, 44], () => a.open('stickers', { peer }), {
    symbol: 2,
  });
  u.btn(
    'broadcast',
    '发布约战',
    [319, inputY, 57, 44],
    () => {
      const room = a.rooms.room;
      if (!room || room.status !== 'waiting' || room.quickMatch)
        return a.open('create', { peer, post: true });
      if (!peer && (room.locked || room.visibility !== 'public'))
        return a.toast('私密房只能单独邀请');
      a.confirm(
        '发出约战',
        peer ? '将当前房号发给对方？' : '在公开大厅发布本房间邀请？',
        () => p.send('云海竞速，等你挑战！', peer?.id, room.code),
        '发送',
      );
    },
    { symbol: 8, tone: 'lemon' },
  );
  a.teach(
    peer ? 'private' : 'public',
    /^compose|^stickers|^broadcast/,
    peer ? '私信仅双方可见，点双剑发送房间邀请' : '大厅发言公开，点表情发送飞行贴纸',
  );
}
function stickers(u, a, v) {
  u.header('飞行贴纸');
  STICKERS.forEach((item, i) => {
    const y = u.h * 0.5 - 147 + i * 101;
    const locked = i > 0 && a.outfit['表情'] !== 'tea-stickers';
    u.btn(
      'sticker-' + i,
      locked ? '前往商店' : item.text,
      [44, y, 302, 76],
      async () => {
        if (locked) return a.open('store', { tab: 3, page: 0 });
        if (await a.club.send(item.text, v.peer?.id, undefined, item.id))
          if (a.view === v) a.back();
      },
      { tone: 'paper', symbol: locked ? 'lock' : [2, 8, 14][i], text: item.text, icon: 43, sz: 19 },
    );
  });
  a.teach('stickers', /^sticker/, '第一张免费，装备飞行手势后可用其余贴纸');
}

function mail(u, a, v) {
  const p = a.club,
    l = p.lobby;
  u.header('信箱');
  if (!p.online) {
    noData(u, '云港救援队 · 欢迎归队', 134, '当前为离线版，请从手册了解操作');
    u.btn('book', '救援手册', [88, 293, 214, 48], () => a.open('help'), {
      tone: 'accent',
      symbol: 0,
      text: '救援手册',
    });
    return;
  }
  if (!connect(u, a)) return;
  upper(u, 'sync', '刷新信箱', 'retry', () => p.refresh());
  u.tabs(['私信', '公告', '礼包'], v.tab, (i) => select(v, i));
  const items = [l.inbox, l.announcements, l.announcements.filter((m) => m.compensation)][v.tab];
  if (!items.length)
    noData(
      u,
      ['还没有私信', '暂无新公告', '暂无可领礼包'][v.tab],
      158,
      '有新消息时，信封会亮起红点',
    );
  list(u, v, items, 137, (m, y) => {
    const person = v.tab ? null : author(a, m),
      key = (v.tab ? 'a' : 'm') + m.id;
    const claimed = a.data.wallet.receipts.includes('bulletin:' + m.id);
    const title = person ? person.name : m.title,
      sub = m.compensation
        ? claimed
          ? '已领取'
          : m.coins > 0
            ? '待领取 · ' + m.coins + ' 金币'
            : '已过期'
        : m.body || m.text;
    const open = () => {
      mark(a, key);
      a.open('letter', { bulletin: v.tab ? m : null, letter: v.tab ? null : m });
    };
    u.panel(14, y, 362, 74, 18, 'paper', 3);
    u.icon(m.compensation ? 15 : m.roomCode ? 8 : 5, 52, y + 37, 47);
    if (!a.data.read.includes(key) && m.playerId !== p.owner) u.badge(71, y + 22);
    u.text(u.short(title, 197, 17), 91, y + 24, 17, ink, 'left', 198);
    u.text(u.short(sub, 207, 14), 91, y + 51, 14, brown, 'left', 209, '', 0, false);
    u.icon('next', 344, y + 38, 21);
    u.hit('letter-' + m.id, '查看 ' + title, 16, y + 2, 356, 70, open);
  });
  a.teach(
    'mail-' + v.tab,
    /^letter-|^tab-|^sync/,
    [
      '点信件查看全文、回复或加入邀请',
      '点公告查看说明和补偿截止时间',
      '打开礼包领取，每份补偿只能领一次',
    ][v.tab],
  );
}
function letter(u, a, v) {
  const p = a.club;
  const m = v.letter,
    b = v.bulletin && p.lobby.announcements.find((b) => b.id === v.bulletin.id);
  u.header(m ? '来信' : '云港公告');
  if (!m && !b) return noData(u, '公告已下线', 178);
  const who = m
    ? v.public
      ? { id: m.playerId, name: m.name, publicId: m.publicId }
      : author(a, m)
    : null;
  const title = b ? b.title : who.name;
  const titleLines = u.lines(title, 299, 18),
    text = u.lines(m?.text || b?.body || '', 298, 16);
  const y = 89,
    dy = 52 + titleLines.length * 22;
  const per = Math.max(3, Math.floor((u.h - 302 - dy) / 24));
  const many = text.length > per;
  const start = u.pages(v, text.length, per, u.h - 191);
  u.panel(18, y, 354, u.h - y - (many ? 207 : 155), 24, 'paper', 5);
  titleLines.forEach((line, i) => u.text(line, 195, y + 26 + i * 22, 18));
  u.text(timeAt(m?.createdAt || b?.startsAt), 195, y + dy - 17, 14, brown);
  text
    .slice(start, start + per)
    .forEach((line, i) =>
      u.text(line, 43, y + dy + 19 + 24 * i, 16, ink, 'left', 303, '', 0, false),
    );
  if (m) {
    if (!me(a, who) && who?.id)
      u.btn('reply', '回复', [24, u.h - 121, 155, 47], () => a.open('messages', { peer: who }), {
        tone: 'teal',
        text: '回信',
        symbol: 11,
      });
    if (m.roomCode)
      u.btn(
        'open-invite',
        '查看约战',
        [198, u.h - 121, 168, 47],
        () => a.open('invite', { code: m.roomCode }),
        { tone: 'accent', symbol: 8, text: '查看约战' },
      );
    else if (who?.id)
      u.btn('open-card', '名片', [198, u.h - 121, 168, 47], () => entry(a, who), {
        text: '名片',
        symbol: 2,
      });
  } else if (b.compensation) {
    const claimed = p.wallet.receipts.includes('bulletin:' + b.id),
      live = b.coins && p.now < b.compensation.claimUntil;
    u.text(
      '领取截止  ' + timeAt(b.compensation.claimUntil) + '  北京时间',
      195,
      u.h - 132,
      14,
      'white',
      'center',
      329,
      ink,
      3,
    );
    u.btn(
      'claim',
      claimed ? '已领取' : live ? '领取 ' + b.coins + ' 金币' : '已过期',
      [70, u.h - 109, 250, 45],
      () => p.pay('claim', b.id),
      {
        disabled: claimed || !live || p.paying,
        tone: 'accent',
        symbol: 15,
        text: claimed ? '已领取' : live ? '领取 ' + b.coins + ' 金币' : '已过期',
      },
    );
    if (!claimed && live) a.teach('compensation', /^claim$/, '核对补偿内容与截止时间，再点领取');
  }
}
function podium(u, a, leaders, score, bottom) {
  // Only verified entries get a step. Keep the same player card as the list.
  const positions =
    leaders.length === 1 ? [195] : leaders.length === 2 ? [260, 130] : [195, 73, 317];
  for (const [i, r] of leaders.entries()) {
    const champion = r.rank === 1;
    const x = positions[i],
      top = bottom - (champion ? 96 : r.rank === 2 ? 81 : 71);
    const size = champion ? 76 : 62;
    const y = top - size * 0.31;
    u.panel(
      x - 57,
      top,
      114,
      bottom - top,
      16,
      champion ? 'lemon' : r.rank === 2 ? 'metal' : 'cream',
      4,
    );
    if (champion) {
      u.part('wing', x, y + 2, 151, 39);
      u.dot(x, y, size * 0.59, '#fff5b650', '#fff5af', 2.2);
    }
    u.avatar(x, y, size, me(a, r) ? a.face : imageOf(r), false);
    const badgeX = x + size * 0.37,
      badgeY = y + size * 0.38;
    u.dot(
      badgeX,
      badgeY,
      14,
      champion ? '#ffd43d' : r.rank === 2 ? '#d9edf6' : '#f4ac75',
      brown,
      2,
    );
    u.text(r.rank, badgeX, badgeY + 1, 18, brown, 'center', 22, '#fff9dd', 2);
    const label = r.name || r.nickname || '飞行员';
    u.text(
      u.short(label, 104, 15),
      x,
      bottom - (champion ? 48 : 37),
      15,
      ink,
      'center',
      104,
      '#fff7df',
      2,
    );
    u.text(score(r), x, bottom - (champion ? 22 : 15), 15, brown, 'center', 102, '#fff8e3', 2.5);
    if (r.id && r.publicId)
      u.hit(
        'rank-' + r.rank,
        '查看 ' + label + ' · 第 ' + r.rank + ' 名 · ' + score(r),
        x - 57,
        y - size / 2,
        114,
        bottom - y + size / 2,
        () => entry(a, r),
      );
  }
}

function leaderboard(u, a, v) {
  const p = a.club;
  u.header('排行榜');
  if (!p.online) {
    const records = Object.keys(a.progress.completed);
    u.panel(20, 84, 350, 89, 21, 'paper', 4);
    u.icon(1, 62, 130, 51);
    u.text(
      '本机航线 ' + records.length + ' / 30    无尽 ' + a.progress.endlessBest + ' 人',
      102,
      128,
      17,
      ink,
      'left',
      249,
    );
    if (!records.length) noData(u, '还没有本机通关纪录', 198);
    return list(
      u,
      v,
      records,
      196,
      (id, y, i) => {
        const record = a.progress.completed[id];
        u.panel(18, y, 354, 58, 16, 'paper', 3);
        u.text('第 ' + (i + 1) + ' 关', 38, y + 29, 17, ink, 'left');
        u.text(
          (a.data.high[id] ?? '—') + ' 分   ' + record.seconds.toFixed(2) + ' 秒',
          344,
          y + 29,
          16,
          brown,
          'right',
        );
      },
      68,
    );
  }
  if (!connect(u, a)) return;
  upper(u, 'refresh', '刷新排行', 'retry', () => p.rank(v));
  v.level ??= a.current + 1;
  const choose = (i) => {
    select(v, i);
    void p.rank(v);
  };
  u.tabs(['进度', '得分', '速通', '积分', '胜率', '无尽'], v.tab, choose);
  const level = [1, 2].includes(v.tab);
  if (level) {
    u.btn(
      'level-prev',
      '上一关',
      [25, 130, 50, 40],
      () => {
        v.level--;
        v.page = 0;
        void p.rank(v);
      },
      { symbol: 'prev', disabled: v.level <= 1 },
    );
    u.btn(
      'level-next',
      '下一关',
      [315, 130, 50, 40],
      () => {
        v.level++;
        v.page = 0;
        void p.rank(v);
      },
      { symbol: 'next', disabled: v.level >= 30 },
    );
    u.rect(87, 131, 216, 39, 18, '#0f405ce3');
    u.text(
      '第 ' + v.level + ' 关   ' + LEVELS[v.level - 1].name,
      195,
      151,
      16,
      'white',
      'center',
      202,
    );
  } else {
    u.text(
      ['最高通关进度', '', '', '竞速累计积分', '竞速胜率 · 胜场 / 总场', '无尽救回人数'][v.tab],
      195,
      153,
      18,
      'white',
      'center',
      329,
      ink,
      3,
    );
  }
  const best = v.rank?.me;
  const score = (r) =>
    [
      r.value + ' 关',
      r.value + ' 分',
      (r.value / 1000).toFixed(3) + ' 秒',
      r.value + ' 分',
      r.value + '%  ' + r.wins + '/' + r.played,
      r.value + ' 人',
    ][v.tab];
  const entries = [...(v.rank?.entries || [])];
  if (best && !entries.some((r) => r.rank === best.rank)) entries.push(best);
  const leaders = entries.filter((r) => r.rank <= 3).sort((a, b) => a.rank - b.rank);
  const rows = entries.filter((r) => r.rank > 3);
  const podiumHeight = leaders.length ? 184 : 0;
  const per = Math.max(1, Math.floor((u.h - 377 - podiumHeight) / 70));
  if (leaders.length) podium(u, a, leaders, score, 354);
  const start = v.loading ? 0 : u.pages(v, rows.length, per, u.h - 171);
  if (!entries.length) {
    noData(
      u,
      v.error || (v.loading ? '正在获取排行…' : '还没有成绩，来争第一吧'),
      203,
      '仅展示服务端已验证的完整对局',
    );
    u.face(1, 195, u.h - 194, Math.min(292, (u.h - 526) * 1.74));
  } else
    for (const [i, r] of rows.slice(start, start + per).entries()) {
      const y = 191 + podiumHeight + i * 70;
      u.panel(14, y, 362, 60, 18, best?.rank === r.rank ? 'lemon' : 'paper', 3);
      u.text(r.rank, 40, y + 30, 17, ink, 'center', 45);
      u.text(
        u.short(r.name || r.nickname || '飞行员', 144, 16),
        69,
        y + (r.publicId ? 20 : 30),
        16,
        ink,
        'left',
        154,
      );
      if (r.publicId) u.text('编号 ' + r.publicId, 69, y + 43, 12, brown, 'left', 142);
      u.text(score(r), 354, y + 30, 16, brown, 'right', 139);
      if (r.id && r.publicId)
        u.hit('rank-' + r.rank, '查看 ' + r.name, 14, y, 362, 60, () => entry(a, r));
    }
  const status = best ? '我的名次  ' + best.rank + '    ' + score(best) : '我的名次   ·   暂未上榜';
  u.btn(
    'my-rank',
    status,
    [20, u.h - 111, 350, 46],
    () => {
      v.page = Math.max(0, Math.floor(rows.findIndex((r) => r.rank === best.rank) / per));
    },
    { symbol: 1, text: status, disabled: !best, tone: 'teal', sz: 16 },
  );
  a.teach(
    'rank-' + v.tab,
    /^my-rank|^tab-|^level-/,
    level ? '左右换关，速通榜用时越短越靠前' : '切换榜单，点我的名次定位成绩',
  );
}

function versus(u, a) {
  const p = a.club,
    r = a.rooms;
  u.header('云海竞速', true, () => a.open('help', { page: 3 }));
  const options = [
    [8, '人机竞速', '三档难度', () => a.open('practice')],
    [2, '同机接力', '轮流挑战', () => a.open('practice', { handoff: true })],
    ...(p.online
      ? [
          [13, '快速匹配', '自动开局', () => r.enter('match')],
          [5, '好友约战', '建房邀请', () => a.open('create')],
          [0, '房间大厅', '公开房 / 房号', () => a.open('rooms')],
        ]
      : []),
  ];
  if (p.online && r.blocked) {
    options.splice(r.blocksSolo ? 0 : 2, options.length, [
      8,
      '回到房间',
      a.data.room,
      () => r.restore(),
    ]);
    if (!r.blocksSolo)
      options.push([
        'close',
        '放弃本地恢复',
        '清除房号',
        () =>
          a.confirm(
            '清除房号',
            '服务器上的竞速仍会计时。确定只清除本机保存的房号吗？',
            () => {
              r.detach();
              r.remember('');
            },
            '清除',
          ),
      ]);
  }
  const row = clamp((u.h - 298) / 5, 60, 81);
  const top = Math.min(u.h - 68 - row * options.length, u.h * 0.55);
  u.face(3, 195, top + 9, Math.min(405, (top - 73) * 2.15));
  u.text('VS', 195, top - 53, 43, '#ffec7b', 'center', 112, '#833a18', 7);
  options.forEach(([symbol, text, detail, fn], i) => {
    const y = top + i * row;
    u.panel(22, y, 346, row - 10, 23, a.pressed === 'mode-' + i ? 'lemon' : 'paper', 4);
    u.icon(symbol, 60, y + row * 0.5 - 5, Math.min(47, row * 0.7));
    u.text(text, 99, y + row * 0.5 - 4, 20, ink, 'left');
    u.text(detail, 320, y + row * 0.5 - 4, 14, brown, 'right', 112);
    u.icon('next', 345, y + row * 0.5 - 5, 21);
    u.hit('mode-' + i, text, 22, y, 346, row - 10, fn);
  });
  a.teach(
    'versus',
    /^mode-|^help$/,
    p.online ? '快速匹配会自动开局，等待时可以取消' : '人机可选难度，同机由两位玩家轮流接力',
  );
}
function practice(u, a, v) {
  const hand = v.handoff;
  u.header(hand ? '同机接力' : '人机竞速');
  const top = u.h * 0.5 - 77;
  u.face(3, 195, top + 5, Math.min(387, 2 * (top - 76)));
  u.panel(16, top, 358, 308, 27, 'paper', 5);
  u.text('同一航线 · 每人 60 秒', 195, top + 37, 19);
  u.tabs(['晴空冲刺', '机关竞速'], v.tab, (i) => select(v, i), top + 70, 39, 312);
  if (hand) u.text('一号机完成后，将设备交给二号机', 195, top + 161, 16, brown, 'center', 318);
  else {
    v.difficulty ??= 1;
    u.tabs(
      ['见习', '精英', '王牌'],
      v.difficulty,
      (i) => {
        v.difficulty = i;
      },
      top + 141,
      39,
      312,
      'difficulty',
    );
  }
  u.btn(
    'race-start',
    hand ? '一号机出发' : '开始竞速',
    [75, top + 216, 240, 59],
    () =>
      a.startRace({ mode: v.tab ? 'split' : 'sprint', difficulty: v.difficulty, handoff: hand }),
    { tone: 'accent', symbol: 'go', text: hand ? '一号机出发' : '开始竞速', sz: 21 },
  );
  a.teach(
    hand ? 'pass' : 'cpu',
    /^race-start$/,
    hand ? '轮流挑战同一关，第二局结束后比较成绩' : '选择航线和难度，再开始 60 秒竞速',
  );
}
function create(u, a, v) {
  u.header(v.peer ? '约战队友' : '创建房间');
  if (!connect(u, a)) return;
  const top = u.h * 0.5 - 105;
  u.face(3, 195, top + 7, Math.min(388, (top - 70) * 2));
  u.panel(17, top, 356, 324, 23, 'paper', 4);
  u.text(v.peer ? '邀请 ' + u.short(v.peer.name, 188, 18) : '选择竞速航线', 195, top + 35, 19);
  u.tabs(['晴空冲刺', '机关竞速'], v.tab, (i) => select(v, i), top + 65, 37, 316);
  u.btn(
    'password',
    '设置密码',
    [37, top + 130, 316, 45],
    () =>
      a.ask(
        '设 4～64 位密码，留空取消',
        '',
        64,
        (text) => {
          if (text && text.length < 4) return a.toast('密码至少需要四位');
          v.secret = text;
        },
        true,
      ),
    { symbol: 'lock', text: v.secret ? '已设密 · 点此修改' : '公开房 · 点此设密', sz: 16 },
  );
  u.text(
    v.secret ? '私密房不在大厅显示，请单独告知密码' : '空位将显示在公开房间列表',
    195,
    top + 205,
    14,
    brown,
  );
  const send = v.peer || (v.post && !v.secret);
  u.btn(
    'create-room',
    send ? '创建并邀请' : '创建房间',
    [61, top + 238, 268, 55],
    async () => {
      const config = {
        mode: v.tab ? 'split' : 'sprint',
        visibility: v.secret ? 'private' : 'public',
        ...(v.secret ? { password: v.secret } : {}),
      };
      const r = await a.rooms.enter('create', config, v.peer?.id);
      if (r?.code) {
        v.secret = '';
        if (v.post && !v.peer && r.visibility === 'public')
          await a.club.send('云海竞速，等你挑战！', undefined, r.code);
      }
    },
    {
      tone: 'accent',
      symbol: 8,
      text: send ? '创建并邀请' : '创建房间',
      disabled: a.rooms.busy,
      sz: 21,
    },
  );
  a.teach('create', /^create-room|^password/, '可设密码，邀请链接不会带上密码');
}
function rooms(u, a, v) {
  const p = a.club;
  u.header('房间大厅');
  if (!connect(u, a)) return;
  upper(u, 'sync-rooms', '刷新房间', 'retry', () => p.list());
  u.btn('create', '创建房间', [14, 76, 175, 45], () => a.open('create'), {
    tone: 'lemon',
    symbol: 'plus',
    text: '创建房间',
    sz: 17,
  });
  u.btn(
    'code',
    '输入房号',
    [201, 76, 175, 45],
    () =>
      a.ask('输入十二位房号', '', 12, (value) => {
        const code = value.trim().toUpperCase();
        if (!/^[A-F0-9]{12}$/.test(code)) return a.toast('请检查十二位房号');
        a.open('invite', { code });
      }),
    { text: '输入房号', symbol: 5, sz: 17 },
  );
  if (!p.rooms.length)
    noData(u, p.listing ? '正在查找…' : '当前没有公开房间', 164, '创建一个房间，邀请好友来挑战');
  list(
    u,
    v,
    p.rooms,
    147,
    (r, y) => {
      u.panel(13, y, 364, 76, 18, 'paper', 3);
      u.text(
        modeName(r.mode) + '   ' + r.playerCount + '/' + r.capacity,
        32,
        y + 24,
        16,
        ink,
        'left',
      );
      u.text(r.code + '  ' + seatName(r.players[0]), 32, y + 52, 14, brown, 'left', 211);
      const label = r.canJoin ? '加入' : r.status === 'playing' ? '竞速中' : '已满';
      u.btn(
        'room-' + r.code,
        label,
        [259, y + 16, 101, 42],
        () => a.open('invite', { code: r.code }),
        { tone: 'lemon', disabled: !r.canJoin, sz: 17 },
      );
    },
    86,
  );
  a.teach('rooms', /^room-|^create|^code/, '选一个空位加入，私密房请直接输入房号');
}
function invitation(u, a, v) {
  u.header('竞速邀请');
  if (!connect(u, a)) return;
  const y = u.h * 0.5;
  u.face(3, 195, y + 15, 389);
  u.panel(19, y, 352, 202, 27, 'paper', 4);
  u.text('房间号', 195, y + 34, 17);
  u.text(v.code, 195, y + 79, 26, brown, 'center', 311);
  u.btn(
    'join-room',
    '加入房间',
    [50, y + 124, 290, 51],
    () => a.rooms.enter('join', { code: v.code }),
    { disabled: a.rooms.busy, tone: 'accent', symbol: 8, text: '加入房间' },
  );
  a.teach('invite', /^join-room$/, '先核对房号，加入后再准备');
}
function room(u, a) {
  const r = a.rooms.room;
  u.header(r?.quickMatch ? '匹配中' : '对战室');
  if (!r) return noData(u, '正在同步房间', 165);
  const top = u.h * 0.47,
    waiting = r.quickMatch;
  u.panel(31, 83, 328, 54, 21, 'paper', 3);
  u.text(waiting ? '晴空冲刺 · 自动开局' : '房间 ' + r.code, waiting ? 195 : 172, 111, 19);
  if (!waiting)
    u.btn('copy-room', '复制房号', [301, 89, 46, 39], () => copyCode(a, r.code), {
      symbol: 'copy',
      icon: 25,
    });
  u.face(3, 195, top + 3, Math.min(400, (top - 138) * 2.17));
  u.text('VS', 195, top - 40, 41, '#ffdd3f', 'center', 100, '#8b410f', 6);
  for (let i = 0; i < 2; i++) {
    const player = r.players[i],
      x = i ? 287 : 103;
    u.panel(x - 83, top, 166, 101, 21, 'paper', 4);
    u.text(u.short(seatName(player), 145, 17), x, top + 23, 17);
    u.text(
      player ? (i === r.you ? '我 · ' : '') + '编号 ' + player.publicId : '…',
      x,
      top + 48,
      13,
      brown,
      'center',
      149,
    );
    u.text(
      !player ? '等待中' : player.ready ? '已准备' : '未准备',
      x,
      top + 77,
      16,
      player?.ready ? '#167d53' : '#ae5b17',
    );
  }
  const mine = r.players[r.you];
  const status = a.rooms.issue
    ? '正在恢复连接…'
    : waiting
      ? '正在寻找在线队员…'
      : modeName(r.mode) + (r.locked ? ' · 私密房' : ' · 公开房');
  u.text(status, 195, top + 134, 17, 'white', 'center', 330, ink, 3);
  if (waiting) {
    u.btn('leave', '取消匹配', [83, top + 172, 224, 50], () => a.rooms.op('leave'), {
      tone: 'accent',
    });
    a.teach('matching', /^leave$/, '找到对手自动开始，等待中可以取消');
    return;
  }
  u.btn(
    'ready',
    mine.ready ? '取消准备' : '准备',
    [30, top + 165, 205, 53],
    () => a.rooms.op('ready', { ready: !mine.ready }),
    {
      tone: mine.ready ? 'teal' : 'accent',
      symbol: 'check',
      text: mine.ready ? '取消准备' : '准备',
      sz: 20,
    },
  );
  u.btn(
    'invite-friends',
    '邀请好友',
    [246, top + 165, 114, 53],
    () => a.open('friends', { inviting: true }),
    { symbol: 2, text: '邀请', sz: 16, disabled: r.players.length >= 2 },
  );
  u.btn('leave', '退出房间', [30, top + 239, 153, 43], () => a.rooms.op('leave'), {
    symbol: 'back',
    text: '退出',
    sz: 16,
  });
  u.btn(
    'share-room',
    '分享房间',
    [199, top + 239, 161, 43],
    () => a.share('一起参加云海竞速！房号 ' + r.code, { room: r.code }),
    { symbol: 'share', text: '分享', sz: 16 },
  );
  a.teach('room', /^ready|^share-room|^invite-friends/, '双方准备后倒计时出发，分享不含密码');
}
export function socialPage(u, a, v) {
  const draw = {
    profile,
    friends,
    person,
    messages: messagePage,
    stickers,
    mail,
    letter,
    leaderboard,
    versus,
    practice,
    create,
    rooms,
    invite: invitation,
    room,
  }[v.id];
  draw(u, a, v);
}
