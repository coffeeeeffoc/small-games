import { paper, quiet, mint, rust, ink } from './paint.mjs';
import { roomCode } from './race.mjs';
import { boards } from './club.mjs';

const social = [
  ['players', '在线旅人', 'people'],
  ['lobby', '聊天大厅', 'talk'],
  ['rooms', '约战大厅', 'cup'],
  ['friends', '我的好友', 'book'],
  ['mail', '我的信箱', 'mail'],
  ['profile', '个人名片', 'user'],
];
const collection = [
  ['tasks', '签到任务', 'task'],
  ['wheel', '幸运转盘', 'wheel'],
  ['rank', '排行榜', 'cup'],
  ['shop', '收藏商店', 'shop'],
  ['bag', '我的背包', 'gift'],
  ['album', '旅途相册', 'album'],
];
const date = (t) => new Date(t + 28800000).toISOString().slice(5, 16).replace('T', ' ');
function avatar(a, u, x, y, r, type = a.outfit.头像) {
  u.circle(x, y, r, '#162f32');
  u.circle(x, y, r, u.gold, 1.2);
  if (type) {
    u.c.save();
    u.c.beginPath();
    u.c.arc(x, y, r - 2, 0, Math.PI * 2);
    u.c.clip();
    u.person(type === 'jazz' ? 1 : 0, x, y + r * 4.9, r * 5.7);
    u.c.restore();
  } else u.icon('user', x, y, r * 1.26);
  if (a.outfit.装饰 === 'stamp') {
    u.circle(x + r * 0.7, y + r * 0.65, r * 0.34, '#973f29');
    u.circle(x + r * 0.7, y + r * 0.65, r * 0.34, u.gold, 1.2);
    u.text('滬', x + r * 0.7, y + r * 0.65, r * 0.44, paper, 'center', r * 0.59, 'bs');
  }
}
export function cabinet(a, u, v) {
  const club = a.club,
    l = club.lobby,
    { w, h } = u,
    hub = a.screen === 'club';
  const amount = club.owned.balance;
  u.header(hub ? '摄影社' : '旅途收藏', () => a.back(), hub ? club.state : amount + ' 金币');
  const iw = w * 0.322;
  u.image('salon', 33, 77, iw, h - 110);
  u.fade(33, h - 164, iw, 131, ['rgba(5,18,22,0)', 'rgba(5,18,22,.7)', '#051216']);
  avatar(a, u, 76, h - 87, 25);
  u.text(club.name, 116, h - 97, 17, paper, 'left', iw - 92, 'b');
  u.text(
    hub ? (l ? '当前在线 ' + l.onlineCount + ' 人' : club.state) : '持有 ' + amount + ' 金币',
    116,
    h - 72,
    14,
    u.gold,
    'left',
    iw - 95,
  );
  u.hot('card', '查看我的名片', 34, h - 126, iw, 88, () => a.open('profile'));
  const sx = iw + 51,
    sw = (w - sx - 33) / 3,
    sh = (h - 110) / 2;
  for (const [i, [key, label, icon]] of (hub ? social : collection).entries()) {
    const x = sx + sw * (i % 3),
      y = 77 + Math.floor(i / 3) * sh;
    const hot = u.hot(key, label, x + 2, y + 2, sw - 4, sh - 4, () => {
      if (hub && !['profile', 'rooms'].includes(key) && !club.require()) return;
      if (key === 'friends') a.open('players', { tab: l.incoming.length ? 2 : 1 });
      else a.open(key);
    });
    u.panel(x + 3, y + 3, sw - 6, sh - 6, hot ? '#24464a' : 'rgba(18,39,40,.68)', '#465449', 5);
    u.icon(icon, x + sw / 2, y + sh / 2 - 16, 30);
    u.text(label, x + sw / 2, y + sh / 2 + 20, 17, paper, 'center', sw - 8, 's');
    u.badge(
      x + sw - 21,
      y + 20,
      {
        mail: club.unread,
        tasks: a.rewardsReady,
        friends: l?.incoming?.length,
        wheel: club.owned.lastDraw < club.day,
        rooms: a.rooms.pending,
      }[key],
    );
  }
}
export function profile(a, u, v) {
  const c = a.club,
    l = c.lobby,
    p = v.person || l?.me || { name: c.name },
    own = !v.person || p.id === c.owner;
  const rel = c.relation(p.id),
    x = u.w * 0.675;
  u.header(own ? '个人名片' : '旅人名片', () => a.back(), c.state);
  u.image('salon', 37, 79, u.w * 0.35, u.h - 113);
  const cx = 37 + u.w * 0.175;
  u.fill('rgba(7,16,21,.61)', 37, 79, u.w * 0.35, u.h - 113);
  if (own) avatar(a, u, cx, u.y - 15, 49);
  else u.icon('user', cx, u.y - 15, 67);
  u.text(p.name, cx, u.y + 61, 19, paper, 'center', u.w * 0.32, 'bs');
  u.text(p.publicId ? '编号  ' + p.publicId : '本机旅人', cx, u.y + 94, 15, u.gold);
  if (own) {
    u.text(
      c.online ? '摄影社 · ' + (c.kind === 'platform' ? '平台身份' : '访客身份') : c.state,
      x,
      u.y - 76,
      19,
      u.gold,
    );
    u.text(
      '显影 ' +
        Object.keys(a.data.best).length +
        ' 卷   /   邮戳 ' +
        a.data.secrets.length +
        ' 枚   /   ' +
        (l?.me.points || 0) +
        ' 积分',
      x,
      u.y - 31,
      15,
      paper,
    );
    u.text('账号随渠道与设备保存，请勿清除存储', x, u.y + 6, 14, quiet);
    u.button(
      'rename',
      '修改昵称',
      x - 106,
      u.y + 48,
      212,
      46,
      () => a.input('修改昵称', '输入 2～16 个字', 16, (s) => c.rename(s), p.name),
      'gold',
    );
    if (!c.online && c.network)
      u.button('reconnect', '重新连接', x - 99, u.y + 102, 198, 40, () => c.refresh());
  } else {
    const actions =
      rel === 'friends'
        ? [
            ['私信', 'dm'],
            ['发起约战', 'invite'],
            ['解除好友', 'remove'],
          ]
        : rel === 'incoming'
          ? [
              ['接受好友', 'accept'],
              ['婉拒', 'decline'],
            ]
          : rel === 'outgoing'
            ? [['撤回申请', 'withdraw']]
            : [
                ['申请好友', 'request'],
                ['发起约战', 'invite'],
              ];
    u.text(rel === 'friends' ? '摄影好友' : '摄影旅人', x, u.y - 90, 19, u.gold);
    actions.forEach(([label, id], i) =>
      u.button(
        id,
        label,
        x - 110,
        u.y - 41 + 56 * i,
        220,
        44,
        () => {
          if (id === 'dm') return a.message(p);
          if (id === 'invite') return a.invite(p);
          if (id === 'remove')
            return a.confirm('解除好友', '解除与 ' + p.name + ' 的好友关系？', () =>
              c.friend(p, id),
            );
          return c.friend(p, id);
        },
        i ? '' : 'gold',
      ),
    );
  }
}
function rows(a, u, items, empty, draw, count = 4, y = 128, step = 47, py = u.h - 42, px = u.x) {
  const v = a.view,
    pages = Math.ceil(items.length / count);
  v.page = Math.min(v.page, Math.max(0, pages - 1));
  if (!items.length) u.text(empty, u.x, u.y + 19, 16, quiet);
  items.slice(v.page * count, v.page * count + count).forEach((p, i) => {
    const cy = y + i * step;
    u.panel(43, cy, u.w - 86, step - 3, i % 2 ? '#122a2e' : '#132d30', null, 3);
    draw(p, i, cy);
  });
  u.pager(pages, v.page, (i) => a.tabPage(i), py, px);
}
export function players(a, u, v) {
  const c = a.club,
    l = c.lobby || {};
  u.header('摄影好友', () => a.back(), c.state);
  const labels = ['在线', '好友', '收到申请', '已申请'];
  u.tabs(labels, 62, 73, u.w - 124, v.tab, (i) => a.tab(i));
  const list = l[['online', 'friends', 'incoming', 'outgoing'][v.tab]] || [];
  rows(
    a,
    u,
    list,
    ['还没有其他旅人在线', '去在线列表认识一位旅人吧', '暂无申请', '暂无待处理申请'][v.tab],
    (p, i, y) => {
      u.icon('user', 73, y + 22, 23);
      u.text(p.name, 101, y + 22, 16, paper, 'left', u.w * 0.34);
      u.text('编号 ' + p.publicId, u.x + 7, y + 22, 14, quiet, 'left', 139);
      u.button('person-' + i, '看名片', u.w - 175, y + 3, 115, 38, () =>
        a.open('member', { person: p }),
      );
    },
  );
}
export function messages(a, u, v) {
  const c = a.club,
    l = c.lobby,
    mail = a.screen === 'mail',
    system = mail && v.tab === 1;
  u.header(mail ? '我的信箱' : '聊天大厅', () => a.back(), c.state);
  if (mail) u.tabs(['私信', '公告'], u.x - 180, 73, 360, v.tab, (i) => a.tab(i));
  else u.text('大厅消息对所有在线旅人可见', u.x, 94, 15, quiet);
  const list = (system ? l?.announcements : mail ? l?.inbox : l?.publicMessages) || [];
  rows(
    a,
    u,
    list,
    system ? '暂时没有公告' : '还没有消息',
    (m, i, y) => {
      const mine = m.playerId === c.owner;
      const sender = system
        ? '摄影社'
        : mine && m.recipientName
          ? '致 ' + m.recipientName
          : mine
            ? '我'
            : m.name;
      const label = system ? m.title : m.text;
      const w = u.w - 116;
      u.hot('msg-' + i, label, 48, y, w, 56, () => a.read(m, system));
      u.icon(system ? 'mail' : m.roomCode ? 'cup' : m.sticker ? 'gift' : 'talk', 73, y + 28, 22);
      u.text(sender, 99, y + 16, 14, u.gold, 'left', 242);
      u.text(label, 99, y + 39, 15, paper, 'left', w - 164);
      u.text(
        system
          ? m.coins
            ? '补偿 ' + m.coins
            : '公告'
          : m.roomCode
            ? '约战邀请'
            : date(m.createdAt),
        u.w - 69,
        y + 17,
        13,
        mint,
        'right',
      );
      u.badge(55, y + 10, mail && !mine && !a.data.read.includes((system ? 'a' : '') + m.id));
    },
    3,
    124,
    60,
    u.h - 46,
    mail ? u.x : 150,
  );
  if (!mail) {
    u.button('sticker', '表情', u.w - 464, u.h - 69, 110, 43, () => a.open('stickers'), '', 'gift');
    u.button('public-invite', '发邀请', u.w - 344, u.h - 69, 130, 43, () => a.invite());
    u.button('write', '写消息', u.w - 204, u.h - 69, 154, 43, () => a.message(), 'gold', 'talk');
  }
}
export function letter(a, u, v) {
  const { m, system } = v,
    c = a.club,
    own = m.playerId === c.owner;
  u.header(system ? '系统公告' : m.roomCode ? '约战邀请' : '消息详情', () => a.back());
  const from = system ? m.title : (own ? '我' : m.name) + '   ·   ' + date(m.createdAt);
  u.text(from, u.x, 95, 20, u.gold, 'center', u.w - 88);
  u.wrap(system ? m.body || m.content || m.text : m.text, 74, 141, u.w - 150, 16, paper, 'left', 5);
  if (system) {
    const claimed = c.owned.receipts.includes('bulletin:' + m.id);
    if (m.coins) {
      u.text(
        m.compensation?.claimUntil ? '领取截止 ' + date(m.compensation.claimUntil) : '限时补偿',
        u.x,
        u.h - 105,
        14,
        quiet,
      );
      u.button(
        'claim',
        claimed ? '已领取' : '领取 ' + m.coins + ' 金币',
        u.x - 104,
        u.h - 82,
        208,
        46,
        () => c.pay('claim', m.id),
        claimed ? 'off' : 'gold',
      );
    }
  } else {
    if (!own)
      u.button('reply', '看名片', u.x - 190, u.h - 82, 178, 46, () =>
        a.open('member', { person: { id: m.playerId, name: m.name, publicId: m.publicId } }),
      );
    if (m.roomCode)
      u.button(
        'invite-join',
        '查看邀请',
        u.x + 8,
        u.h - 82,
        179,
        46,
        () => a.join(m.roomCode),
        'gold',
      );
    else if (!own)
      u.button(
        'send',
        '回复',
        u.x + 8,
        u.h - 82,
        179,
        46,
        () => a.message({ name: m.name, id: m.playerId }),
        'gold',
      );
  }
}
export function stickers(a, u) {
  u.header('同行暗号', () => a.back());
  [
    ['hello', '你好，旅人', 'user'],
    ['taunt', '比比手速', 'cam'],
    ['praise', '拍得漂亮', 'cup'],
  ].forEach(([id, label, icon], i) => {
    const x = u.x + (i - 1) * 197;
    u.icon(icon, x, u.y - 42, 55);
    const locked = i !== 0 && a.outfit.表情 !== 'tea-stickers';
    u.button(
      id,
      locked ? '未装备' : label,
      x - 85,
      u.y + 24,
      170,
      45,
      () => {
        a.back();
        a.club.send(label, undefined, undefined, id);
      },
      locked ? 'off' : 'gold',
    );
  });
  u.text('后两款需在背包装备「同行暗号」', u.x, u.h - 49, 15, quiet);
}
export function rooms(a, u, v) {
  const c = a.club,
    r = a.rooms;
  u.header('约战大厅', () => a.back(), c.state);
  const list = (c.list || []).filter((i) => i.canJoin);
  const actions = [
    ['create', '公开房'],
    ['private', '密码房'],
    ['join', '输房号'],
    ['match', '快速匹配'],
  ];
  actions.forEach(([key, label], i) =>
    u.button(
      key,
      label,
      42 + (i * (u.w - 84)) / 4,
      78,
      (u.w - 84) / 4 - 5,
      43,
      () => {
        if (!c.require()) return;
        if (r.pending) return a.offerReturn();
        if (key === 'private')
          return a.input('设置密码', '至少 4 个字，请另行告知好友', 32, (p) =>
            r.operate('create', '', p),
          );
        if (key === 'join')
          return a.input('输入房号', '12 位房间号', 12, (input) =>
            a.join(input.trim().toUpperCase()),
          );
        return r.operate(key);
      },
      r.changing ? 'off' : key === 'match' ? 'gold' : '',
    ),
  );
  rows(
    a,
    u,
    list,
    c.online ? (c.listing ? '正在查找房间' : '暂无空位 · 试试快速匹配') : c.state,
    (p, i, y) => {
      u.text(p.players[0]?.nickname || '等候中', 66, y + 24, 16, paper, 'left', 208);
      u.text(p.code, u.x - 38, y + 24, 15, u.gold);
      u.text(p.playerCount + ' / ' + p.capacity, u.w - 235, y + 24, 16, quiet);
      u.button('join-' + i, '加入', u.w - 173, y + 4, 111, 39, () => r.operate('join', p.code));
    },
    3,
    140,
    53,
  );
  u.button('refresh', '刷新', u.w - 156, u.h - 65, 113, 40, () =>
    c.online ? c.rooms() : c.refresh(),
  );
  if (r.pending)
    u.button('return', '重新连接', 44, u.h - 65, 132, 40, () => a.offerReturn(), 'gold');
}
export function room(a, u) {
  const r = a.rooms.room;
  if (!r || !roomCode(r.code)) return;
  const m = r.quickMatch;
  u.header(m ? '寻找对手' : '同卷竞拍', () => a.leave(), m ? '配对后自动开局' : '房号  ' + r.code);
  for (let i = 0; i < 2; i++) {
    const p = r.players[i],
      x = u.x + (i - 0.5) * 304;
    u.panel(x - 136, 88, 272, 147, '#11282b', '#516159');
    u.icon(p ? 'user' : 'target', x, 122, 35);
    u.text(
      p ? (p.nickname || p.name) + (r.you === i ? '  ·  我' : '') : '等待对手',
      x,
      167,
      18,
      paper,
      'center',
      231,
    );
    u.text(p ? (p.ready ? '已准备' : '未准备') : '…', x, 203, 14, p?.ready ? mint : quiet);
  }
  u.text(
    a.rooms.disconnected
      ? '正在重新连接'
      : m
        ? '正在寻找同一场比赛的旅人…'
        : '六张作品，75 秒。两人准备后开始。',
    u.x,
    u.y + 69,
    15,
    quiet,
  );
  u.button('leave', m ? '取消匹配' : '离开房间', u.x - (m ? 95 : 306), u.h - 87, 190, 46, () =>
    a.leave(),
  );
  if (!m) {
    u.button('share', '分享房号', u.x - 95, u.h - 87, 190, 46, () => a.share(), '', 'share');
    u.button(
      'ready',
      r.players[r.you].ready ? '取消准备' : '准备',
      u.x + 116,
      u.h - 87,
      190,
      46,
      () => a.rooms.operate('ready'),
      'gold',
    );
  }
}
export function ranking(a, u, v) {
  const c = a.club,
    r = c.ranking,
    level = v.level || 1;
  u.header('排行榜', () => a.back(), c.state);
  u.tabs(
    boards.map((x) => x[1]),
    37,
    70,
    u.w - 74,
    v.tab,
    (i) => a.tab(i),
  );
  const levelled = [1, 2].includes(v.tab);
  if (levelled) {
    u.tool('minus', '上一卷', 'left', 93, 139, () => a.rankLevel(level === 1 ? 12 : level - 1));
    u.text('第 ' + level + ' 卷', 164, 139, 15, u.gold);
    u.tool('plus', '下一卷', 'right', 236, 139, () => a.rankLevel((level % 12) + 1));
  }
  const show = (n) =>
    [n + ' 卷', n + ' 分', (n / 1000).toFixed(2) + ' 秒', n + ' 分', n + '%'][v.tab];
  const mine = r?.me;
  u.button(
    'mine',
    mine ? '我的名次  ' + mine.rank + '    ' + show(mine.value) : '暂未上榜',
    u.w - 265,
    119,
    226,
    40,
    () => {
      if (mine.rank <= 200) a.tabPage(Math.floor((mine.rank - 1) / 3));
      else a.toast('我的名次 ' + mine.rank);
    },
    mine ? '' : 'off',
  );
  rows(
    a,
    u,
    r?.entries || [],
    c.rankError || (!r ? '正在查询' : '尚无成绩'),
    (p, i, y) => {
      u.text(p.rank, 82, y + 23, 16, u.gold);
      u.text(p.name, 126, y + 23, 16, p.id === c.owner ? mint : paper, 'left', 296);
      u.text(show(p.value), u.w - 75, y + 23, 16, paper, 'right');
    },
    3,
    169,
    46,
  );
}
