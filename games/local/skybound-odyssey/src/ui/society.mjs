import { gold, ink, light } from './painting.mjs';
import { canInvite } from './rooms.mjs';
import { routeById } from '../content.mjs';

const club = (j) => j.host.club;
const shorten = (text, n) =>
  Array.from(text).length > n
    ? Array.from(text)
        .slice(0, n - 1)
        .join('') + '…'
    : text;
const stamp = (at) => new Date(at + 8 * 3600000).toISOString().slice(5, 16).replace('T', ' ');
const stickers = { hello: ['送你一朵云', 9], praise: ['飞得好漂亮', 3], taunt: ['再来一局吧', 15] };
const tags = {
  online: '在线',
  friends: '好友',
  incoming: '申请',
  outgoing: '已发出',
  direct: '私信',
  invites: '邀请',
  bulletin: '公告',
  compensation: '补偿',
};
function tabs(p, s, groups, dot) {
  s.tab ??= groups[0];
  const step = 792 / groups.length;
  groups.forEach((id, i) =>
    p.button(
      id,
      tags[id],
      26 + step * (i + 0.5),
      99,
      step - 16,
      () => {
        s.tab = id;
        s.index = 0;
      },
      { size: 21, selected: s.tab === id, dot: dot(id) },
    ),
  );
}
function refresh(p, j) {
  p.button('refresh', '刷新', 560, 33, 132, () => club(j).messages(), { small: true });
}
function blank(p, text, icon) {
  p.panel(72, 140, 700, 119, 0.85);
  p.icon(icon, 199, 199, 98, true);
  p.label(text, 484, 199, 23, ink, 463);
}
function people(p, j, s) {
  const n = club(j),
    box = n.mail;
  refresh(p, j);
  tabs(
    p,
    s,
    ['online', 'friends', 'incoming', 'outgoing'],
    (k) => k === 'incoming' && box.incoming.length,
  );
  const members = box[s.tab];
  const i = j.paginate(p, Math.ceil(members.length / 4));
  if (!members.length)
    blank(
      p,
      {
        online: '此刻只有你在云端',
        friends: '点在线旅人的名片，结为好友',
        incoming: '还没有收到好友申请',
        outgoing: '没有待回复的申请',
      }[s.tab],
      0,
    );
  members.slice(i * 4, i * 4 + 4).forEach((m, k) => {
    p.button(
      'member' + k,
      shorten(m.name, 13),
      222 + 400 * (k % 2),
      165 + Math.floor(k / 2) * 66,
      373,
      () => j.go('contact', { person: m }),
      {
        aria: m.name + ' · 编号 ' + m.publicId,
        small: true,
        detail: '编号 ' + m.publicId,
        icon: k % 2 ? 14 : 15,
        height: 55,
      },
    );
  });
  s.note =
    '在线 ' + box.onlineCount + ' 人　·　好友 ' + box.friends.length + ' 人　·　点名片可私信、邀请';
}
async function compose(j, peer, sticker) {
  const text = sticker
    ? stickers[sticker][0]
    : await j.host.ask(peer ? '寄给 ' + peer.name : '给大厅的旅人留言', '', 120);
  if (!text) return;
  await club(j).send(text, {
    ...(peer ? { recipientId: peer.id } : {}),
    ...(sticker ? { sticker } : {}),
  });
  if (j.active === 'stickers') j.back();
  if (j.page()) j.page().index = 0;
  j.notify('信笺已送达');
}
function invite(j, m) {
  const n = club(j),
    room = n.seat;
  if (!canInvite(room)) return j.notify('请先创建一间等待加入的好友房');
  if (!m && (room.locked || room.visibility !== 'public'))
    return j.notify('非公开房请在好友名册中单独邀请');
  j.confirm(
    m ? '邀请 ' + shorten(m.name, 10) : '在大厅招募旅伴',
    routeById(room.mode).name +
      ' · ' +
      room.code +
      (room.locked ? '\n请另外告知好友口令。' : '\n对方可从邀请进入房间。'),
    async () => {
      await n.send('来「' + routeById(room.mode).name + '」一起滑行吧！', {
        roomCode: room.code,
        ...(m ? { recipientId: m.id } : {}),
      });
      j.notify('已送出邀请');
    },
    '发送邀请',
    12,
  );
}
function contact(p, j, s) {
  const n = club(j),
    { person: m } = s;
  const has = (key) => n.mail[key].some((v) => v.id === m.id);
  const incoming = has('incoming'),
    friend = has('friends'),
    outgoing = has('outgoing');
  const action = friend ? 'remove' : incoming ? 'accept' : outgoing ? 'withdraw' : 'request';
  async function act(kind) {
    const msg = await n.friend(kind, m.id);
    j.back();
    j.notify(msg);
  }
  p.panel(64, 74, 716, 249, 0.89);
  p.icon(13, 173, 175, 143, true);
  p.label(shorten(m.name, 16), 287, 115, 24, ink, 403, 'left');
  p.label(
    '编号　' + m.publicId + '　·　' + (has('online') ? '在线' : '离线'),
    287,
    153,
    19,
    light,
    428,
    'left',
  );
  p.label(
    friend
      ? '已是好友'
      : outgoing
        ? '等待对方回复'
        : incoming
          ? '想和你成为好友'
          : '萍水相逢的旅伴',
    287,
    192,
    20,
    gold,
    401,
    'left',
  );
  const btn = (id, name, k, fn, opts) =>
    p.button(id, name, 171 + k * 169, 275, 154, fn, { size: 19, ...opts });
  btn(
    'relation',
    { remove: '解除好友', accept: '同意申请', withdraw: '撤回申请', request: '添加好友' }[action],
    0,
    () => {
      if (friend)
        return j.confirm(
          '解除好友关系',
          '不再将 ' + shorten(m.name, 12) + ' 列为好友？',
          () => act('remove'),
          '解除',
        );
      return act(action);
    },
    {
      primary: incoming,
      aria:
        { remove: '解除好友', accept: '同意申请', withdraw: '撤回申请', request: '添加好友' }[
          action
        ] +
        ' · 编号 ' +
        m.publicId,
    },
  );
  if (incoming) btn('decline', '婉拒', 1, () => act('decline'));
  else btn('stickers', '表情', 1, () => j.go('stickers', { peer: m }), { icon: 9 });
  btn('write', '写私信', 2, () => compose(j, m), { icon: 12 });
  btn('invite', '邀入房间', 3, () => invite(j, m));
  s.note = '未成为好友时，只能给在线旅人发私信。';
}
function stickersPage(p, j, s) {
  const owned = j.style().表情 === 'tea-stickers';
  p.panel(45, 77, 754, 236, 0.89);
  Object.keys(stickers).forEach((id, i) => {
    const [title, img] = stickers[id],
      x = 188 + i * 233;
    p.icon(img, x, 150, 116, true);
    p.button(id, title, x, 253, 207, () => (owned ? compose(j, s.peer, id) : j.go('inventory')), {
      small: true,
    });
  });
  s.note = owned
    ? '点图案下方的名字发送给' + (s.peer ? s.peer.name : '大厅旅人')
    : '请在集市购买表情，随后在行囊装备。';
}
function listMail(p, j, s, items, admin = false) {
  const n = club(j),
    i = j.paginate(p, Math.ceil(items.length / 2));
  if (!items.length)
    blank(p, s.id === 'lobby' ? '还没有留言，寄出第一封信吧' : '暂无' + tags[s.tab], 12);
  items.slice(i * 2, i * 2 + 2).forEach((m, k) => {
    const self = n.playerId === m.playerId;
    const title = admin
      ? m.title
      : (self ? (m.recipientId ? '寄给 ' + m.recipientName : '我') : m.name) +
        '　' +
        (m.roomCode ? '同行邀请' : '') +
        stamp(m.createdAt);
    const dot = n.unseen(m, admin) || (admin && n.claimable(m));
    p.button(
      'message' + k,
      shorten(title, 32),
      422,
      165 + 66 * k,
      756,
      () => {
        n.mark(m, admin);
        j.go(admin ? 'bulletin' : 'message', { m });
      },
      {
        detail: shorten(admin ? m.body : m.text, 36),
        icon: admin ? 4 : m.roomCode ? 13 : (stickers[m.sticker]?.[1] ?? 12),
        dot,
        height: 57,
        size: 19,
      },
    );
  });
}
function lobby(p, j, s) {
  const n = club(j),
    r = n.seat;
  refresh(p, j);
  p.button('write', '写留言', 130, 99, 192, () => compose(j), { primary: true, size: 21 });
  p.button('stickers', '表情', 336, 99, 176, () => j.go('stickers'), { small: true, icon: 9 });
  p.button('invite', '发布邀请', 538, 99, 192, () => invite(j), { small: true, icon: 13 });
  p.button('people', '在线 ' + n.mail.onlineCount, 731, 99, 161, () => j.go('people'), {
    small: true,
  });
  listMail(p, j, s, n.mail.publicMessages);
  s.note =
    canInvite(r) && !r.locked && r.visibility === 'public'
      ? '点发布邀请，邀请在线旅人进入你的公开房。'
      : '发言间隔 3 秒，勿公开个人资料与房间口令。';
}
function inbox(p, j, s) {
  const n = club(j),
    box = n.mail;
  const groups = {
    direct: box.inbox.filter((m) => !m.roomCode),
    invites: box.inbox.filter((m) => m.roomCode),
    bulletin: box.announcements.filter((m) => !m.compensation),
    compensation: box.announcements.filter((m) => m.compensation),
  };
  const admin = (id) => id === 'bulletin' || id === 'compensation';
  const unread = (id) =>
    groups[id].some((m) => n.unseen(m, admin(id)) || (id === 'compensation' && n.claimable(m)));
  s.tab ??= Object.keys(groups).find(unread) || 'direct';
  refresh(p, j);
  tabs(p, s, Object.keys(groups), unread);
  listMail(p, j, s, groups[s.tab], admin(s.tab));
  if (box.incoming.length)
    p.button('requests', '好友申请', 697, 297, 188, () => j.go('people', { tab: 'incoming' }), {
      small: true,
      dot: true,
    });
  s.note =
    s.tab === 'compensation'
      ? '领取补偿前请留意截止时间，按北京时间计算。'
      : '时间均为北京时间。红点标记未读来信。';
}
function message(p, j, s) {
  const { m } = s,
    n = club(j);
  const self = n.playerId === m.playerId;
  const peer = self
    ? m.recipientId
      ? { id: m.recipientId, name: m.recipientName, publicId: m.recipientPublicId }
      : null
    : { id: m.playerId, name: m.name, publicId: m.publicId };
  p.panel(50, 75, 744, 181, 0.93);
  p.icon(stickers[m.sticker]?.[1] ?? 12, 111, 135, 89, true);
  p.label(
    (self ? '我' : m.name) +
      (m.recipientId ? '  →  ' + (self ? m.recipientName : '我') : '  ·  大厅'),
    171,
    106,
    21,
    gold,
    384,
    'left',
  );
  p.label(stamp(m.createdAt), 753, 106, 18, light, 192, 'right');
  p.wrap(m.text, 172, 142, 18, 588, 5, ink);
  if (peer) {
    p.button('card', '旅人名片', 166, 297, 199, () => j.go('contact', { person: peer }), {
      small: true,
      icon: 0,
    });
    p.button('reply', '回信', 402, 297, 197, () => compose(j, peer), { small: true, icon: 12 });
  }
  if (m.roomCode)
    p.button('join', '查看邀请', 664, 297, 221, () => j.go('invite', { code: m.roomCode }), {
      primary: true,
    });
  s.note = m.roomCode ? '邀请房间　' + m.roomCode : '互相尊重，一起守护云端的宁静。';
}
function bulletin(p, j, s) {
  const n = club(j),
    m = n.mail.announcements.find((item) => item.id === s.m.id) ?? s.m;
  const claimed = n.wallet.receipts.includes('bulletin:' + m.id),
    claimable = n.claimable(m);
  p.panel(38, 73, 768, 186, 0.94);
  const text = Array.from(m.title + '\n' + m.body);
  // Paginate by measured glyphs, including explicit newlines from long notices.
  const pages = [''];
  let row = '',
    lines = 0;
  p.c.save();
  p.c.font = 'bold 19px KaiTi,STKaiti,SimSun,serif';
  for (const ch of text) {
    if (ch === '\n' || (row && p.c.measureText(row + ch).width > 688)) {
      pages[pages.length - 1] += row + '\n';
      row = '';
      if (++lines === 6) {
        pages.push('');
        lines = 0;
      }
    }
    if (ch !== '\n') row += ch;
  }
  pages[pages.length - 1] += row;
  p.c.restore();
  const i = j.paginate(p, pages.length, 238);
  p.wrap(pages[i], 78, 105, 19, 692, 6, ink);
  if (m.compensation)
    p.button(
      'claim',
      claimed ? '已领取' : claimable ? '领取 ' + m.coins + ' 金币' : '领取已截止',
      644,
      297,
      264,
      async () => {
        await j.tx('claim', m.id);
        await n.messages();
      },
      { primary: claimable, disabled: !claimable || claimed, size: 21, icon: 11 },
    );
  s.note = m.compensation
    ? '补偿截止至 ' + stamp(m.compensation.claimUntil) + '（北京时间）'
    : '云上驿站 · ' + stamp(m.startsAt);
}
export const society = {
  titles: {
    lobby: '消息大厅',
    people: '旅伴名册',
    contact: '旅人名片',
    stickers: '表情笺',
    inbox: '信箱',
    message: '云端来信',
    bulletin: '驿站公告',
  },
  hints: {
    lobby: ['write', '写一条公开留言。点下面的邀请可查看房间。'],
    people: ['incoming', '点申请可接受或婉拒新旅伴，已发出页可撤回。'],
    contact: ['relation', '可在名片中添加或解除好友，也能发送私信。'],
    stickers: ['hello', '在行囊装备表情后，点名字把心意送出去。'],
    inbox: ['compensation', '切到补偿页领取限时奖励。红点标记新信和未领奖励。'],
    message: ['reply', '回信只会发给对方，打开邀请后仍需确认。'],
    bulletin: ['claim', '有补偿的公告可在截止前领取一次。'],
  },
  people,
  contact,
  stickers: stickersPage,
  inbox,
  lobby,
  message,
  bulletin,
};
