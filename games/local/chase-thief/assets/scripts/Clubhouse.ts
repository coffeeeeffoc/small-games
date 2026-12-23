import { Paint, ink, light, muted } from './Paint.ts';
import type { ChaseGame } from './ChaseGame.ts';
import { active } from './Harbor.ts';
import { CASES } from './core/cases.ts';
import { heading, tabs, empty, cover, pager, onlineOnly, plain, clock } from './Widgets.ts';

function board(p: Paint, g: ChaseGame) {
  const h = g.harbor,
    page = g.page,
    tab = page.tab;
  heading(
    p,
    g,
    h.serviceClosed ? '通关纪录' : '排行榜',
    2,
    h.serviceClosed
      ? '我的本机关卡成绩'
      : h.online
        ? '仅计核验成绩 · 轻点名字查看名片'
        : '本机通关纪录 · 联网可看全港排名',
    true,
  );
  p.panel(14, 128, 362, p.h - 149);
  if (!h.online) {
    const rows = Object.entries(h.book) as [string, any][];
    const n = pager(p, page, Math.ceil(rows.length / 5), p.h - 65);
    if (!rows.length)
      empty(p, p.h * 0.48, '还没有通关纪录', '试试第一关，追上小贼就能留下你的名字。', 2);
    rows.slice(n * 5, n * 5 + 5).forEach(([id, data], i) => {
      const y = 151 + i * Math.min(87, (p.h - 318) / 5);
      p.row(30, y, 330, 51);
      p.text(id + '  ' + CASES[+id - 1]?.name, 45, y + 25, 16, ink, 135, 'left');
      p.text(data.score + ' 分', 220, y + 25, 16, ink, 83);
      p.text(clock(data.ms), 345, y + 25, 15, muted, 86, 'right');
    });
    if (h.configured && !h.serviceClosed)
      p.button('connect', '连接晴港', 105, p.h - 153, 180, 47, 'gold', 'bars');
    return;
  }
  tabs(p, g, ['通关', '用时', '得分', '积分', '胜率'], 150);
  const byLevel = tab === 1 || tab === 2,
    level = page.level;
  if (byLevel) {
    p.roundButton('rank-level:' + (level === 1 ? 18 : level - 1), '上一关', 'left', 61, 229, 44);
    p.roundButton('rank-level:' + (level === 18 ? 1 : level + 1), '下一关', 'right', 329, 229, 44);
    p.text('第 ' + level + ' 关 · ' + CASES[level - 1].name, 195, 229, 17);
  }
  const y = byLevel ? 267 : 212;
  const b = page.board;
  if (!b || !b.entries?.length) {
    empty(
      p,
      (y + p.h) * 0.5,
      page.loading ? '正在读取排名' : '还没人上榜',
      page.error ||
        [
          '通关委托，争做第一个上榜的人。',
          '试试用更少时间抓住小贼。',
          '无伤连击可以获得更高分数。',
          '完成有效在线竞速后记录积分。',
          '胜率统计全部有效在线竞速。',
        ][tab],
      2,
    );
    return;
  }
  const format = (value: number) =>
    [value + ' 关', clock(value), value + ' 分', value + ' 分', value + '%'][tab];
  const size = Math.max(3, Math.floor((p.h - y - 144) / 63)),
    step = (p.h - y - 142) / size;
  const n = pager(p, page, Math.ceil(b.entries.length / size), p.h - 63);
  b.entries.slice(n * size, n * size + size).forEach((r, i) => {
    const top = y + step * i,
      mid = top + step / 2 - 4;
    p.row(30, top, 330, step - 8, r.id === h.owner);
    if (r.rank <= 3) p.icon(11, 56, mid, 39);
    p.text(r.rank, 56, mid + 1, 16, ink, 35);
    p.text(r.name, 90, mid, 17, ink, 137, 'left');
    p.text(format(r.value), 343, mid, 17, '#aa480b', 103, 'right');
    p.hit('peer:' + r.id, '查看' + r.name, 30, top, 330, step - 8);
  });
  plain(
    p,
    b.me ? '我的排名  ' + b.me.rank + '    ·    ' + format(b.me.value) : '本榜暂无个人纪录',
    p.h - 112,
  );
}
function race(p: Paint, g: ChaseGame) {
  const h = g.harbor,
    room = active(h.room) || !!h.returning;
  heading(p, g, '双人竞速', 12, '620 米 · 同一条赛道，看谁先到终点');
  const d = Math.min(223, Math.max(103, p.h - 540));
  cover(p, 3, 24, 129, 342, d);
  const y = 122 + d;
  p.panel(15, y, 360, p.h - y - 22);
  p.text('陪练难度', 41, y + 48, 16, ink, 93, 'left');
  ['新手', '熟手', '高手'].forEach((label, i) =>
    p.button(
      'skill:' + i,
      label,
      136 + 74 * i,
      y + 24,
      68,
      44,
      g.skill === i ? 'gold' : 'blue',
      null,
      16,
    ),
  );
  p.button('local:coach', '电脑陪练', 33, y + 90, 153, 51, 'blue', 10, 18, room);
  p.button('local:handoff', '同机双人', 202, y + 90, 153, 51, 'blue', 3, 18, room);
  const a = y + Math.min(203, Math.max(178, (p.h - y) * 0.42));
  p.path([36, a, 352, a], '#d3a673', 1.2);
  p.box(135, a - 12, 120, 25, 10, '#fff6df');
  if (h.serviceClosed) {
    p.text('同机双人', 195, a, 18, ink);
    p.paragraph(
      '第一位跑完后把手机交给第二位。第二位会在同一条路上和第一位的回放竞速。',
      195,
      a + 46,
      278,
      16,
      26,
      3,
    );
    plain(p, '先冲线者胜，均出局则比距离和得分', a + 136, 14);
    return;
  }
  p.text('在线约战', 195, a, 18, ink);
  if (!h.online) {
    plain(
      p,
      h.connecting
        ? '正在连接…'
        : h.fault ||
            (h.configured ? '连接后可约战好友、加入匹配' : '本包为单机版，可用电脑和同机竞速'),
      a + 46,
      15,
    );
    if (h.configured && !h.connecting)
      p.button('connect', '连接晴港', 95, a + 84, 200, 49, 'gold', 'bars');
    return;
  }
  if (room) {
    p.button('enter-room', '返回竞速房', 64, a + 42, 262, 56, 'gold', 12, 21);
    plain(p, '先完成或离开这场竞速，再开始新比赛', a + 130, 14);
    return;
  }
  p.button('match', '随机匹配', 33, a + 30, 153, 48, 'gold', 12, 17);
  p.button('rooms', '房间大厅', 202, a + 30, 153, 48, 'blue', 'home', 17);
  p.button('create', '开房', 33, a + 96, 96, 46, 'blue', 'plus', 16);
  p.button('friends', '约战好友', 142, a + 96, 114, 46, 'blue', 3, 15);
  p.button('by-code', '房间码', 269, a + 96, 86, 46, 'blue', null, 16);
  plain(p, '同一对手每天只计首场有效对局', p.h - 51, 13);
}
function rooms(p: Paint, g: ChaseGame) {
  heading(p, g, '房间大厅', 12, '公开房可直接加入 · 口令房通过房间码进入', true);
  p.panel(14, 128, 362, p.h - 150);
  const rows = g.harbor.rooms;
  const size = Math.max(3, Math.floor((p.h - 318) / 77));
  const n = pager(p, g.page, Math.ceil(rows.length / size), p.h - 145);
  if (!rows.length)
    empty(
      p,
      (p.h - 36) * 0.49,
      g.page.loading ? '正在寻找房间' : '暂无公开房',
      '建一间房邀请好友，或回去试试随机匹配。',
      12,
    );
  rows.slice(n * size, n * size + size).forEach((room, i) => {
    const y = 149 + i * 77;
    p.row(31, y, 328, 67);
    p.text(
      room.players[0]?.nickname || room.players[0]?.name || '追捕手',
      45,
      y + 21,
      18,
      ink,
      199,
      'left',
    );
    p.text(room.code, 45, y + 46, 14, muted, 180, 'left');
    p.button(
      'join:' + room.code,
      room.playerCount >= 2 ? '已满' : '加入',
      249,
      y + 10,
      99,
      44,
      'gold',
      null,
      16,
      room.playerCount >= 2,
    );
  });
  p.button('create', '开公开房', 31, p.h - 98, 105, 46, 'blue', null, 16);
  p.button('private', '口令房', 143, p.h - 98, 102, 46, 'blue', 'lock', 16);
  p.button('by-code', '输房间码', 252, p.h - 98, 105, 46, 'blue', null, 16);
}
function room(p: Paint, g: ChaseGame) {
  const r = g.harbor.room;
  heading(
    p,
    g,
    r?.quickMatch ? '随机匹配' : '竞速房',
    12,
    g.harbor.fault || '好友房双方准备后自动开跑',
  );
  p.panel(15, 129, 360, p.h - 151);
  if (!active(r)) {
    empty(p, p.h * 0.5, '房间已结束', '返回大厅，开启下一场。', 12);
    p.button('lobby', '回大厅', 104, p.h - 108, 182, 51, 'gold', 12, 18);
    return;
  }
  const y = Math.min(304, p.h * 0.36);
  p.text(r.quickMatch ? '正在寻找对手…' : r.code, 195, 182, 23, ink, 265);
  if (!r.quickMatch) {
    p.hit('copy', '复制房间码', 55, 147, 280, 68);
    plain(p, (r.locked ? '口令房 · ' : '') + '点按房间码复制', 211, 13);
  }
  for (let i = 0; i < 2; i++) {
    const m = r.players[i],
      x = 105 + i * 180;
    if (m) p.avatar(x, y + 74, 92, i === r.you ? 4 : 5, false, true);
    else if (r.quickMatch) p.icon(12, x, y + 74, 66);
    else p.roundButton('add-racer', '邀请好友', 'plus', x, y + 74, 68);
    p.text(
      m ? (m.nickname || m.name) + (i === r.you ? ' · 我' : '') : '等待对手',
      x,
      y + 148,
      17,
      ink,
      150,
    );
    p.text(!m ? '' : m.ready ? '已准备' : '未准备', x, y + 178, 15, m?.ready ? '#188d5c' : muted);
  }
  p.text('VS', 195, y + 79, 23, '#d9541e');
  if (!r.quickMatch && r.players.length < 2)
    p.button('friends', '邀请好友', 110, p.h - 175, 170, 47, 'blue', 3, 16);
  p.button(
    'leave',
    r.quickMatch ? '取消匹配' : '离开',
    r.quickMatch ? 105 : 36,
    p.h - 99,
    r.quickMatch ? 180 : 129,
    49,
    'red',
  );
  if (!r.quickMatch)
    p.button(
      'ready',
      r.players[r.you].ready ? '取消准备' : '准备',
      178,
      p.h - 99,
      171,
      49,
      'gold',
      'check',
    );
}
function human(p: Paint, m: any, x: number, y: number, size: number, online: boolean) {
  const id = String(m.publicId || m.id || '');
  const k = id.split('').reduce((n, s) => n + s.charCodeAt(0), 0) % 4;
  p.circle(x, y, size / 2 + 1.5, '#f7c778');
  p.image(
    'outfits',
    [0, 4, 6, 7][k],
    x - size / 2,
    y - size / 2,
    size,
    size,
    size / 2,
    true,
    0.5,
    0.05,
  );
  if (online) p.circle(x + size * 0.35, y + size * 0.34, 6, '#3dc864', '#fff', 2);
}
function friends(p: Paint, g: ChaseGame) {
  const h = g.harbor,
    b = h.mail;
  heading(
    p,
    g,
    '好友',
    3,
    b
      ? '在线 ' + b.onlineCount + ' 人  ·  好友 ' + b.friends.length + ' 人'
      : '相约晴港，挑战同一条街道',
    true,
  );
  const top = Math.max(216, Math.min(312, p.h - 431));
  cover(p, 2, 24, 128, 342, top - 104);
  p.panel(14, top, 362, p.h - top - 23);
  if (onlineOnly(p, g, '好友和在线玩家')) return;
  tabs(
    p,
    g,
    ['在线', '好友', '收到' + (b.incoming.length ? ' · ' + b.incoming.length : ''), '已申请'],
    top + 21,
  );
  const key = ['online', 'friends', 'incoming', 'outgoing'][g.page.tab];
  const rows = b[key];
  const size = Math.max(3, Math.floor((p.h - top - 187) / 66));
  const gap = Math.min(82, (p.h - top - 170) / size);
  const n = pager(p, g.page, Math.ceil(rows.length / size), p.h - 67);
  if (!rows.length) {
    empty(
      p,
      top + (p.h - top) * 0.52,
      ['暂无其他在线玩家', '还没有好友', '暂无新申请', '暂无待确认的申请'][g.page.tab],
      [
        '稍后刷新，或去竞速找电脑练手。',
        '从在线列表点开名片，发送好友申请。',
        '在这里同意或婉拒好友申请。',
        '发出的好友申请会显示在这里。',
      ][g.page.tab],
      3,
    );
  }
  rows.slice(n * size, n * size + size).forEach((m, i) => {
    const y = top + 83 + i * gap;
    p.row(30, y, 330, gap - 8);
    human(
      p,
      m,
      65,
      y + gap * 0.43,
      43,
      b.online.some((x) => x.id === m.id),
    );
    p.text(m.name, 100, y + gap * 0.29, 17, ink, 157, 'left');
    p.text('编号 ' + m.publicId, 100, y + gap * 0.65, 13, muted, 158, 'left');
    p.bevel(267, y + gap * 0.43 - 17, 78, 34, 'gold', 16);
    p.outlined(key === 'incoming' ? '回应' : '名片', 306, y + gap * 0.43, 15, 72);
    p.hit('peer:' + m.id, '查看 ' + m.name, 30, y, 330, gap - 8);
  });
  if (rows.length <= size) p.button('mail', '查看信箱', 110, p.h - 91, 170, 46, 'blue', 6, 16);
}
function peer(p: Paint, g: ChaseGame) {
  const m = g.page.peer,
    h = g.harbor,
    b = h.mail;
  const has = (s: string) => b[s].some((v) => v.id === m.id);
  heading(p, g, '追捕名片', 3, '对方收到邀请后，可在信箱中加入房间');
  p.panel(18, 130, 354, p.h - 153);
  const y = Math.min(285, p.h * 0.34);
  human(p, m, 195, y, 96, has('online'));
  p.text(m.name, 195, y + 79, 23);
  plain(p, '编号 ' + m.publicId + ' · ' + (has('online') ? '在线' : '离线'), y + 111);
  const start = Math.min(y + 155, p.h - 275);
  const acts = has('friends')
    ? ['remove', '移除好友']
    : has('incoming')
      ? ['accept', '同意申请']
      : has('outgoing')
        ? ['withdraw', '撤回申请']
        : ['request', '加好友'];
  p.button(
    'friend:' + acts[0],
    acts[1],
    37,
    start,
    151,
    48,
    acts[0] === 'remove' ? 'red' : 'blue',
    3,
    17,
  );
  if (has('incoming')) p.button('friend:decline', '婉拒', 204, start, 148, 48, 'blue');
  else p.button('chat', '留言', 204, start, 148, 48, 'blue', 6, 17);
  const s = h.owned('tea-stickers');
  ['hello', 'praise', 'taunt'].forEach((key, i) => {
    const disabled = i > 0 && !s;
    p.button(
      'sticker:' + key,
      ['挥手', '鼓掌', '接招'][i],
      39 + i * 107,
      start + 71,
      97,
      44,
      'blue',
      disabled ? 'lock' : [11, 9, 10][i],
      15,
      disabled,
    );
  });
  if (!s) plain(p, '商店里的「赛场应援」可解锁更多表情', start + 145, 13);
  p.button('invite', '邀请竞速', 68, p.h - 105, 254, 54, 'gold', 12, 20, !!g.origin);
}
function mailbox(p: Paint, g: ChaseGame) {
  const h = g.harbor,
    b = h.mail;
  heading(p, g, '晴港信箱', 6, '信件只在当前游戏中可见', true);
  p.panel(15, 130, 360, p.h - 151);
  if (onlineOnly(p, g, '限时补偿和好友来信')) return;
  tabs(p, g, ['公告', '约战', '私信', '大厅'], 151);
  const tab = g.page.tab,
    src = tab === 0 ? 'announcements' : tab === 3 ? 'publicMessages' : 'inbox';
  const rows = b[src].filter((m) => src !== 'inbox' || !!m.roomCode === (tab === 1));
  const size = Math.max(3, Math.floor((p.h - 335) / 70));
  const n = pager(p, g.page, Math.ceil(rows.length / size), p.h - 127);
  if (!rows.length) {
    empty(
      p,
      (p.h + 105) / 2,
      ['暂无公告', '暂无约战', '没有私信', '还没有人留言'][tab],
      [
        '限时补偿可在公告有效期内领取。',
        '到好友页邀请在线玩家竞速。',
        '在好友或在线名单里点开对方的名片。',
        '发送一条大厅留言，认识新的朋友。',
      ][tab],
      tab === 0 ? 15 : 6,
    );
  }
  rows.slice(n * size, n * size + size).forEach((m, i) => {
    const y = 213 + i * 70;
    const self = m.playerId === h.owner;
    const fresh = !self && !h.seen.includes((m.title ? 'a' : 'm') + m.id);
    p.row(29, y, 332, 62, h.claimable(m));
    p.icon(h.claimable(m) ? 14 : m.title ? 15 : m.roomCode ? 12 : 6, 59, y + 29, 43);
    if (fresh) p.dot(75, y + 13);
    p.text(
      m.title || (self ? '我' + (m.recipientName ? ' → ' + m.recipientName : '') : m.name),
      92,
      y + 19,
      17,
      ink,
      243,
      'left',
    );
    p.text((m.body || m.text).slice(0, 17), 92, y + 43, 14, muted, 246, 'left');
    p.hit('message:' + m.id + ':' + src, m.title || m.text, 29, y, 332, 62);
  });
  p.button(
    tab === 3 ? 'chat' : 'friends',
    tab === 3 ? '大厅留言' : '好友列表',
    104,
    p.h - 90,
    182,
    46,
    'blue',
    tab === 3 ? 6 : 3,
  );
}
function letter(p: Paint, g: ChaseGame) {
  const m = g.page.letter,
    h = g.harbor;
  const item = m.title ? h.mail.announcements.find((x) => x.id === m.id) : null;
  const admin = !!m.title;
  heading(
    p,
    g,
    admin ? '晴港公告' : '来信',
    admin ? 15 : 6,
    admin ? '请留意补偿有效期' : '点击下方按钮回应',
  );
  p.panel(16, 129, 358, p.h - 150);
  p.text(m.title || m.name, 195, 178, 21, ink, 300);
  const n = Math.max(4, Math.floor((p.h - 406) / 25));
  const total = p.paragraph(
    m.body || m.text,
    47,
    231,
    294,
    16,
    25,
    n,
    ink,
    false,
    g.page.index * n,
  );
  pager(p, g.page, Math.ceil(total / n), p.h - 153);
  if (m.compensation) {
    const got = h.wallet.receipts.includes('bulletin:' + m.id);
    const can = item && h.claimable(item);
    const until = new Date(m.compensation.claimUntil + 8 * 3600000)
      .toISOString()
      .slice(5, 16)
      .replace('T', ' ');
    plain(p, '截止 ' + until + '（北京时间）', p.h - 116, 13);
    p.button(
      'trade:claim:' + m.id,
      got ? '已领取' : can ? '领取 ' + m.compensation.coins + ' 金币' : '领取已截止',
      85,
      p.h - 94,
      220,
      47,
      'gold',
      14,
      17,
      !can,
    );
  } else if (!admin) {
    if (m.playerId !== h.owner) p.button('reply', '回复', 36, p.h - 103, 140, 50, 'blue', 6);
    if (m.roomCode) p.button('join:' + m.roomCode, '接受约战', 187, p.h - 103, 166, 50, 'gold', 12);
  }
}
export function club(p: Paint, g: ChaseGame, theme: number) {
  switch (g.screen) {
    case 'friends':
      friends(p, g);
      break;
    case 'peer':
      peer(p, g);
      break;
    case 'board':
      board(p, g);
      break;
    case 'rooms':
      rooms(p, g);
      break;
    case 'room':
      room(p, g);
      break;
    case 'race':
      race(p, g);
      break;
    case 'join': {
      heading(p, g, '加入竞速', 12, g.page.code);
      const y = p.h * 0.45;
      p.panel(18, y - 97, 354, 195);
      p.text('选择房间类型', 195, y - 45, 23);
      p.button('join:' + g.page.code, '公开房', 37, y + 6, 149, 48, 'blue');
      p.button('join:' + g.page.code + ':lock', '口令房', 202, y + 6, 149, 48, 'gold', 'lock');
      break;
    }
    case 'mail':
      mailbox(p, g);
      break;
    case 'letter':
      letter(p, g);
      break;
  }
}
