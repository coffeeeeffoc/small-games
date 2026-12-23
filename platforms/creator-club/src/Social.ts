import type { Club } from './Club';
import { Paint, cut, clamp, lines } from './Paint';
import { area, header, row, avatar, badge, list, cards, pager, caption, Action } from './Layout';
export function rank(c: Club) {
  const mode = c.g.modes.find((m) => m.id === c.mode && m.rank !== false) || c.g.modes[0];
  c.mode = mode.id;
  c.level = clamp(c.level, 1, mode.count);
  void c.net.rankings(c.board, mode.id, c.level);
}
import { labels } from './Online';

function identity(name: string, id?: string, limit = 8) {
  return cut(name, limit) + (id ? '#' + id : '');
}
const date = (stamp: number) =>
  new Date(stamp + 8 * 3600000).toISOString().slice(5, 16).replace('T', ' ');
export function social(c: Club) {
  const v = c.v,
    n = c.net,
    { t } = v,
    l = n.lobby;
  if (c.page === 'profile') {
    const b = header(c, '个人资料', 0, [
      '改昵称',
      () => c.ask('修改昵称', n.nameDraft || n.name, 16, (name) => n.rename(name)),
      'accent',
    ]);
    const wide = v.wide,
      aw = wide ? b.w * 0.32 : b.w;
    const profileH = wide ? b.h : clamp(b.h * 0.37, 161, 284);
    const cx = b.x + aw / 2,
      sy = b.y + profileH * 0.32;
    v.box(b.x, b.y, aw - (wide ? 11 : 0), profileH, t.soft, v.radius, t.line, 1.5);
    if (profileH > 209) {
      v.image(v.style === 'yard' ? 'sun' : 16, b.x + aw * 0.18, sy + 7, Math.min(98, aw * 0.29));
      v.image(v.style === 'yard' ? 'plane' : 17, b.x + aw * 0.82, sy + 7, Math.min(98, aw * 0.29));
    }
    avatar(c, cx, sy, Math.min(96, profileH * 0.52));
    v.text(n.name, cx, sy + 68, 22, t.ink, aw - 4, true);
    v.text(
      n.me ? '#' + n.me.publicId + '  ·  对战积分 ' + n.me.points : '本机玩家',
      cx,
      sy + 96,
      14,
      t.sub,
      aw - 4,
    );
    const buttons: Action[] =
      !n.enabled || c.trial
        ? [
            ['本地对战', () => c.open('setup'), 'light', 0],
            ['玩法帮助', () => c.open('help'), 'light', 12],
          ]
        : [
            ['好友列表', () => c.open('friends', '好友'), 'light', 5],
            ['消息大厅', () => c.open('chat'), 'light', 9],
          ];
    buttons.push(
      ['任务列表', () => c.open('tasks'), 'light', 12],
      ['幸运转盘', () => c.open('wheel'), 'hot', 11],
      ['我的背包', () => c.open('bag'), 'light', 13],
      ['设置', () => c.open('settings'), 'light', 10],
    );
    if (c.tap.enabled)
      buttons.push(
        ['TapTap 小站', () => c.open('tap'), 'accent', 26],
        n.enabled && !c.trial
          ? ['排行榜', () => c.open('rank'), 'light', 6]
          : ['关卡挑战', () => c.open('levels'), 'light', 6],
      );
    const stats = profileH > 207;
    if (stats) {
      const text =
        n.wallet.games +
        (v.style === 'yard' ? ' 局计入成绩  ·  ' : ' 局有效成绩  ·  ') +
        n.goods.filter((g) => n.owns(g.id)).length +
        ' 件装扮';
      v.text(text, cx, b.y + profileH - 21, 14, t.ink, aw - 18, true);
    }
    const grid = wide
      ? area(b.x + aw, b.y, b.w - aw, b.h)
      : area(b.x, b.y + profileH + 14, b.w, Math.min(277, b.h - profileH - 15));
    cards(v, grid, buttons.length, 2, (r, i) => row(v, r, r.y, [buttons[i]], r.h));
    if (!wide && b.bottom - grid.bottom > 79) {
      const y = grid.bottom + (b.bottom - grid.bottom) * 0.45;
      v.box(b.x, y - 34, b.w, 68, t.card + 'EA', v.radius, t.line, 1.2);
      v.image(26, b.x + 34, y, 57);
      v.text(c.g.title, b.x + 76, y - 11, 18, t.ink, b.w - 88, true, 'left');
      v.text(
        n.connected ? '当前有 ' + l.onlineCount + ' 位玩家在线' : '进度保存在本机',
        b.x + 76,
        y + 13,
        14,
        t.sub,
        b.w - 88,
        false,
        'left',
      );
    }
  } else if (c.page === 'friends') {
    const b = header(c, '好友', 5, ['消息大厅', () => c.open('chat'), 'accent']);
    const names = ['在线', '好友', '申请', '已发出'];
    const groups = [l.online, l.friends, l.incoming, l.outgoing];
    row(
      v,
      b,
      b.y,
      names.map((name, i) => [
        name + (i === 2 && l.incoming.length ? ' ' + l.incoming.length : ''),
        () => {
          c.tab = name;
          c.index = 0;
          c.refresh();
        },
        name === c.tab ? 'hot' : 'quiet',
      ]),
      47,
      5,
      15,
    );
    const index = Math.max(0, names.indexOf(c.tab));
    const group = groups[index];
    const info = area(b.x, b.y + 57, b.w, b.h - 57);
    list(
      c,
      info,
      group,
      [
        '暂时没有其他在线玩家',
        v.style === 'yard' ? '点「在线」，选一个人加好友' : '在「在线」中点名片添加好友',
        '没有待处理的申请',
        '还没有发出的申请',
      ][index],
      (p, r) => {
        const cy = r.y + r.h / 2,
          online = l.online.some((q) => q.id === p.id);
        badge(v, r.x + 28, cy, 42, online ? 0 : 1);
        v.dot(r.x + 43, cy + 15, 5, online ? '#10B66E' : '#A7A7AB', '#FCF5DB', 1.5);
        v.text(p.name, r.x + 56, cy - 10, 16, t.ink, r.w - (index === 2 ? 188 : 136), true, 'left');
        v.text(
          '#' + p.publicId + (online ? '  ·  在线' : '  ·  离线'),
          r.x + 56,
          cy + 12,
          13,
          t.sub,
          r.w - (index === 2 ? 189 : 136),
          false,
          'left',
        );
        if (index === 2) {
          v.button(
            '同意-' + p.id,
            '同意',
            r.x + r.w - 127,
            cy - 22,
            59,
            46,
            () => n.friend(p.id, 'accept'),
            'accent',
            -1,
            14,
          );
          v.button(
            '婉拒-' + p.id,
            '婉拒',
            r.x + r.w - 65,
            cy - 22,
            59,
            46,
            () => n.friend(p.id, 'decline'),
            'quiet',
            -1,
            14,
          );
        } else {
          v.text('名片 〉', r.x + r.w - 10, cy, 15, t.sub, 64, true, 'right');
          v.hit('名片-' + p.id, r.x, r.y, r.w, r.h, () => {
            c.open('member', '', p);
          });
        }
      },
    );
  } else if (c.page === 'member') {
    const p = n.peer;
    if (!p) {
      header(c, '玩家名片', 5);
      return;
    }
    const known = l.friends.some((q) => q.id === p.id),
      requested = l.outgoing.some((q) => q.id === p.id),
      pending = l.incoming.some((q) => q.id === p.id);
    const management: Action = known
      ? [
          '解除好友',
          () =>
            c.confirm(
              '解除好友关系',
              '确定将 ' + identity(p.name, p.publicId) + ' 从好友列表中移除？',
              '解除好友',
              () => n.friend(p.id, 'remove'),
            ),
        ]
      : ['撤回申请', () => n.friend(p.id, 'withdraw')];
    const b = header(c, '玩家名片', 5, known || requested ? management : undefined);
    const height = Math.min(b.h - 59, 242);
    badge(v, b.cx, b.y + height * 0.3, Math.min(97, height * 0.51), 1);
    v.text(p.name, b.cx, b.y + height * 0.7, 21, t.ink, b.w, true);
    v.text('#' + p.publicId, b.cx, b.y + height * 0.92, 15, t.sub, b.w);
    row(
      v,
      b,
      b.bottom - 52,
      [
        [
          known ? '已是好友' : requested ? '已申请' : pending ? '同意申请' : '加好友',
          known || requested ? null : () => n.friend(p.id, pending ? 'accept' : 'request'),
        ],
        ['私聊', () => c.open('chat', '私信'), 'quiet'],
        ['约战', () => n.openRoom({}, p.id), 'hot'],
      ],
      51,
      7,
      15,
    );
  } else if (c.page === 'mail') mail(c);
  else if (c.page === 'letter') letter(c);
  else if (c.page === 'chat') chat(c);
}
function mail(c: Club) {
  const v = c.v,
    n = c.net,
    { t } = v,
    b = header(c, '信箱', 9, ['消息大厅', () => c.open('chat'), 'accent']);
  const official = c.tab === '公告',
    data = official ? n.lobby.announcements : n.lobby.inbox;
  row(
    v,
    b,
    b.y,
    ['公告', '私信'].map((key, i) => [
      i ? '私信与邀请' : '公告与补偿',
      () => c.go('mail', key),
      c.tab === key ? 'hot' : 'quiet',
    ]),
    47,
  );
  list(
    c,
    area(b.x, b.y + 56, b.w, b.h - 56),
    data,
    official ? '目前没有生效的公告' : '暂时没有私信',
    (item, r) => {
      const mine = item.playerId === n.owner;
      const title = official
        ? item.title
        : mine
          ? '发给 ' + identity(item.recipientName, item.recipientPublicId)
          : identity(item.name, item.publicId);
      const key = n.owner + '/' + (official ? '' : 'm/') + item.id,
        read = !!c.data.read[key];
      const y = r.y + r.h / 2;
      v.image(item.coins ? (v.style === 'yard' ? 25 : 11) : 9, r.x + 27, y, 42);
      if (!read && !mine) v.dot(r.x + 40, y - 15, 5, '#EE5B3C');
      v.text(
        official ? cut(title, 18) : title,
        r.x + 53,
        y - 13,
        17,
        t.ink,
        r.w - 119,
        true,
        'left',
      );
      v.text(cut(item.body || item.text, 26), r.x + 53, y + 12, 14, t.sub, r.w - 66, false, 'left');
      v.text(
        item.coins ? '+' + item.coins : item.roomCode ? '约战' : '查看',
        r.x + r.w - 10,
        y - 12,
        14,
        t.bad,
        53,
        true,
        'right',
      );
      v.hit('信件-' + item.id, r.x, r.y, r.w, r.h, () => {
        c.data.read[key] = true;
        c.save.write();
        c.open('letter', '', { item, official });
      });
    },
    75,
  );
}
function letter(c: Club) {
  const { item: selected, official } = c.selected,
    n = c.net,
    v = c.v;
  const current = official ? n.lobby.announcements.find((a) => a.id === selected.id) : null;
  const item = current || selected;
  const b = header(c, official ? '公告详情' : '私信详情', 9);
  const mine = item.playerId === n.owner;
  const heading = official
    ? item.title
    : mine
      ? '发给 ' + identity(item.recipientName, item.recipientPublicId)
      : identity(item.name, item.publicId);
  const inset = b.w > 235 ? 14 : 8,
    inner = b.w - inset * 2;
  const rows = lines(item.body || item.text, inner / 16.5, 512),
    page = Math.max(1, Math.floor((b.h - 185) / 23));
  const visible = rows.slice(c.index * page, (c.index + 1) * page);
  const height = Math.min(b.h - 57, (rows.length > page ? 81 : 88) + visible.length * 23);
  v.box(b.x, b.y, b.w, height, v.t.card + 'FC', v.radius, v.t.line, 1.6);
  v.image(
    official
      ? item.compensation
        ? v.style === 'yard'
          ? 25
          : 11
        : v.style === 'yard'
          ? 'bell'
          : 27
      : 9,
    b.x + 30,
    b.y + 30,
    43,
  );
  v.text(heading, b.x + 58, b.y + 19, 19, v.t.ink, b.w - 70, true, 'left');
  const received = n.wallet.receipts.includes('bulletin:' + item.id);
  const grant = official && item.compensation;
  const open = !!current && grant && grant.claimUntil > n.now && item.coins > 0;
  const until = grant ? '可领至 ' + date(grant.claimUntil) : date(item.startsAt ?? item.createdAt);
  v.text(until, b.x + 58, b.y + 43, 14, v.t.sub, b.w - 70, false, 'left');
  v.line(b.x + inset, b.y + 62, b.x + b.w - inset, b.y + 62, v.t.line, 1);
  pager(c, area(b.x, b.y, b.w, b.h - 53), rows.length, page);
  visible.forEach((line, i) =>
    v.text(line, b.x + inset, b.y + 81 + 23 * i, 16, v.t.ink, inner, false, 'left'),
  );
  if (grant && b.h - height > 157) {
    const y = b.y + height + 16;
    v.box(b.x, y, b.w, 78, v.t.soft + 'F9', v.radius, v.t.line, 1.5);
    v.image(25, b.x + 44, y + 39, 58);
    v.text('随信补偿', b.x + 85, y + 25, 15, v.t.sub, b.w - 96, false, 'left');
    v.text(grant.coins + ' 金币', b.x + 85, y + 51, 19, v.t.ink, b.w - 96, true, 'left');
  }
  if (grant)
    row(v, b, b.bottom - 49, [
      [
        received ? '补偿已领取' : open ? '领取 ' + item.coins + ' 金币' : '领取已截止',
        !received && open ? () => n.purchase('claim', item.id) : null,
        'hot',
        11,
        '领取补偿',
      ],
    ]);
  else if (!official && (!mine || item.recipientId)) {
    const actions: Action[] = [
      [
        '回复',
        () => {
          c.open(
            'chat',
            '私信',
            mine
              ? { id: item.recipientId, name: item.recipientName, publicId: item.recipientPublicId }
              : { id: item.playerId, name: item.name, publicId: item.publicId },
          );
        },
        'accent',
      ],
    ];
    if (item.roomCode && !mine) actions.push(['加入房间', () => n.join(item.roomCode), 'hot']);
    row(v, b, b.bottom - 49, actions);
  }
}
function chat(c: Club) {
  const v = c.v,
    n = c.net,
    { t } = v,
    peer = c.tab === '私信' ? n.peer : null;
  const b = header(c, peer ? identity(peer.name, peer.publicId, 5) : '消息大厅', 9, [
    '好友',
    () => c.open('friends'),
    'accent',
  ]);
  const data = peer
    ? n.lobby.inbox.filter((m) => m.recipientId === peer.id || m.playerId === peer.id)
    : n.lobby.publicMessages;
  const input = () =>
    c.ask(peer ? '输入私信' : '向大厅发送消息', n.draft(peer?.id), 120, (text) =>
      n.send(text, peer?.id),
    );
  const actions: Action[] = [
    ['写消息', input, 'hot'],
    [
      '表情',
      () => {
        c.menu = c.menu === '表情' ? null : '表情';
        c.refresh();
      },
      'quiet',
    ],
    [
      peer ? '约战' : '对局大厅',
      () => (peer ? n.openRoom({}, peer.id) : c.open('rooms')),
      'accent',
    ],
  ];
  if (c.menu === '表情') {
    row(
      v,
      b,
      b.bottom - 103,
      Object.entries(labels).map(([key, name], i) => [
        name,
        () => {
          if (key !== 'hello' && !n.owns('tea-stickers')) {
            c.toast('可在商城解锁对局表情');
            return;
          }
          c.menu = null;
          void n.send(name, peer?.id, undefined, key);
        },
        'quiet',
        key !== 'hello' && !n.owns('tea-stickers') ? 14 : 20 + i,
      ]),
      47,
    );
  }
  row(v, b, b.bottom - 49, actions);
  const areaH = b.h - (c.menu === '表情' ? 112 : 56);
  list(
    c,
    area(b.x, b.y, b.w, areaH),
    data,
    '还没有消息，来打个招呼',
    (m, r) => {
      const mine = m.playerId === n.owner;
      const ax = mine ? r.x + r.w - 23 : r.x + 23;
      if (mine) avatar(c, ax, r.y + 27, 42);
      else badge(v, ax, r.y + 27, 42, 1);
      const width = Math.min(
        r.w - 57,
        Math.max(228, m.text.length * 15 + 33, m.roomCode ? 273 : 0),
      );
      const left = mine ? r.x + r.w - width - 55 : r.x + 55;
      const fill = mine ? t.soft : t.card;
      v.box(left, r.y, width, r.h, fill, v.radius, t.line, 1.4);
      const edge = mine ? left + width : left;
      v.path([edge, r.y + 17, edge + (mine ? 8 : -8), r.y + 23, edge, r.y + 29], fill, t.line, 1);
      v.text(
        mine ? '我' : identity(m.name, m.publicId, 6),
        left + 12,
        r.y + 18,
        14,
        mine ? t.bad : t.sub,
        width - 114,
        true,
        'left',
      );
      v.text(date(m.createdAt), left + width - 9, r.y + 18, 12, t.sub, 95, false, 'right');
      if (m.sticker) v.image(20 + Object.keys(labels).indexOf(m.sticker), left + 33, r.y + 52, 43);
      if (m.roomCode) {
        v.text(
          '约战  ' + m.roomCode,
          left + 12,
          r.y + 50,
          15,
          t.ink,
          width - (mine ? 20 : 95),
          true,
          'left',
        );
      } else
        v.paragraph(
          m.text,
          left + (m.sticker ? 63 : 12),
          r.y + (m.sticker ? 51 : 41),
          width - (m.sticker ? 75 : 24),
          15,
          2,
          t.ink,
        );
      v.hit('消息-' + m.id, r.x, r.y, r.w, r.h, () => {
        c.data.read[n.owner + '/m/' + m.id] = true;
        c.save.write();
        c.open('letter', '', { item: m, official: false });
      });
      if (m.roomCode && !mine)
        v.button(
          '入场-' + m.id,
          '加入',
          left + width - 78,
          r.y + 30,
          70,
          46,
          () => n.join(m.roomCode),
          'accent',
        );
    },
    86,
    true,
  );
}

const roleName = (id: string) => (id === 'runner' ? '逃方' : id === 'pursuer' ? '追方' : '随机');
const cycle = (current: string, values: string[]) =>
  values[(values.indexOf(current) + 1) % values.length];
// Both the preflight and waiting room use the same player order as the server.
function opponents(
  c: Club,
  b: ReturnType<typeof area>,
  players: any[],
  yourIndex: number,
  preview = false,
) {
  const v = c.v,
    t = v.t,
    compact = b.h < 103;
  const cy = b.y + b.h / 2;
  const gap = Math.min(36, b.w * 0.098),
    width = (b.w - gap) / 2;
  for (let i = 0; i < 2; i++) {
    const p = players[i],
      x = b.x + i * (width + gap),
      cx = x + width / 2;
    const escape = v.ink ? i === 1 : p ? p.role === 'runner' : players[0]?.role !== 'runner';
    const side = v.ink ? (i ? '黑方' : '红方') : roleName(escape ? 'runner' : 'pursuer');
    const mine = yourIndex === i;
    const name = preview
      ? mine
        ? '你'
        : '对手'
      : p
        ? (mine ? '我 · ' : '') + identity(p.nickname, p.publicId, 5)
        : '等待加入';
    const subtitle = preview
      ? side + (v.ink ? (i ? ' · 后手' : ' · 先手') : '')
      : side + ' · ' + (p ? (p.ready ? '已准备' : '未准备') : '空位');
    v.box(
      x,
      b.y,
      width,
      b.h,
      mine ? t.soft : t.card,
      v.radius,
      mine ? t.accent : t.line,
      mine ? 2 : 1.5,
    );
    const inline = b.h < 135 || width > 240;
    const size = Math.min(inline ? width * 0.4 : width * 0.92, inline ? b.h - 5 : b.h - 57, 203);
    const ax = inline ? x + width * 0.23 : cx,
      ay = inline ? cy : cy - 28;
    if (size > 24) {
      if (!inline && b.h > 174) {
        const radius = Math.min(size * 0.46, width * 0.4);
        v.dot(
          ax,
          ay,
          radius,
          escape ? '#F5B75350' : '#4297CB44',
          escape ? '#E69958' : '#54ABCC',
          1.3,
        );
        v.dot(ax, ay, radius * 0.88, '', t.card, 1);
      }
      v.image(
        16 + Number(escape),
        ax,
        ay,
        size,
        size * (v.ink ? 1.06 : 1),
        p || preview ? '#FFFFFF' : '#94AEC7AD',
      );
    }
    const textX = inline ? x + width * 0.69 : cx,
      textW = inline ? width * 0.58 : width - 9;
    const ny = inline ? cy - 11 : b.bottom - 42;
    v.text(name, textX, ny, compact ? 16 : 18, t.ink, textW, true);
    v.text(subtitle, textX, ny + 24, 14, p?.ready ? t.bad : t.sub, textW, true);
  }
  if (b.h > 45) v.dot(b.cx, cy, Math.min(23, gap * 0.71), t.hot, t.edge, 2);
  v.text('VS', b.cx, cy, 17, t.action, 32, true);
}
function matchHint(c: Club, b: ReturnType<typeof area>, title: string, instruction: string) {
  const v = c.v,
    t = v.t;
  if (b.h < 27) return;
  if (b.h > 69) {
    v.image(26, b.cx, b.y + Math.min(62, (b.h - 55) * 0.54), Math.min(80, b.h - 56));
  }
  if (b.h > 49) v.text(title, b.cx, b.bottom - 39, 18, t.ink, b.w - 3, true);
  if (b.h > 54) caption(v, b, b.bottom - 11, instruction, 14);
  else v.text(instruction, b.cx, b.bottom - 11, 14, t.sub, b.w);
}
function createRoom(c: Club) {
  const n = c.net,
    v = c.v,
    b = header(c, '创建好友房', 14, ['房间列表', () => c.go('rooms'), 'quiet']);
  const config = () => (v.ink ? {} : { mode: c.roomMode, role: c.role, initiative: c.first });
  const title = c.g.duels.find((m) => m.id === c.roomMode)?.name || '象五子棋';
  const go = (password?: string) =>
    n.openRoom({ ...config(), visibility: password ? 'private' : 'public', password });
  const controls: Action[] = v.ink
    ? []
    : [
        [
          '玩法  ·  ' + title,
          () => {
            c.roomMode = cycle(
              c.roomMode,
              c.g.duels.map((m) => m.id),
            );
            c.refresh();
          },
        ],
        [
          '阵营  ·  ' + roleName(c.role),
          () => {
            c.role = c.role === 'runner' ? 'pursuer' : 'runner';
            c.refresh();
          },
        ],
        [
          '先手  ·  ' + roleName(c.first),
          () => {
            c.first = cycle(c.first, ['random', 'pursuer', 'runner']);
            c.refresh();
          },
        ],
      ];
  const wide = v.wide,
    zone = b.h - 101;
  const controlH = v.ink ? 0 : wide ? clamp(zone * 0.43, 46, 65) : clamp(zone * 0.44, 150, 206);
  const artH = zone - controlH - (v.ink ? 0 : 12);
  const show = artH > (wide ? 51 : 109);
  if (show) {
    const panelH = Math.min(artH, v.ink ? 281 : 265);
    opponents(c, area(b.x, b.y, b.w, panelH), [{ role: c.role }], 0, true);
    matchHint(
      c,
      area(b.x, b.y + panelH + 3, b.w, artH - panelH - 5),
      v.ink ? '九路象五子棋' : title,
      v.ink ? '红方先行，连成五子即获胜' : '轻点下方选项，轮换对局规则',
    );
  }
  if (!v.ink) {
    cards(
      v,
      area(b.x, b.y + zone - controlH, b.w, controlH),
      3,
      wide ? 3 : 1,
      (r, i) => row(v, r, r.y, [controls[i]], r.h),
      8,
    );
  } else if (!show) {
    v.text('房主执红先行  ·  九路象五子棋', b.cx, b.y + zone * 0.5, 17, v.t.ink, b.w, true);
  }
  caption(v, b, b.bottom - 78, '密码房不会公开展示，分享时请另行告知密码。', 14);
  row(
    v,
    b,
    b.bottom - 55,
    [
      ['公开房', () => go(), 'accent'],
      [
        '设置密码',
        () =>
          c.ask(
            '设置密码，至少 4 位',
            '',
            64,
            (password) => {
              if (password.trim().length < 4) {
                c.toast('密码需要至少 4 个有效字符');
                return;
              }
              go(password);
            },
            true,
          ),
        'hot',
        14,
      ],
    ],
    54,
  );
}
export function rooms(c: Club) {
  if (c.page === 'create') return createRoom(c);
  const v = c.v,
    b = header(c, '对局大厅', 5, ['消息大厅', () => c.open('chat'), 'accent']),
    n = c.net;
  const busy = n.active || n.recover;
  const y = b.y;
  if (busy) {
    row(v, b, y, [
      [
        '返回房间 ' + (n.room?.code || n.recover),
        () => (n.active ? c.go(c.online ? 'play' : 'room') : n.resume()),
        'hot',
      ],
    ]);
  } else
    row(
      v,
      b,
      y,
      [
        ['随机匹配', () => n.match(), 'hot'],
        [
          '创建房间',
          () => {
            if (n.require()) c.open('create');
          },
          'accent',
        ],
        [
          '输入房号',
          () => {
            if (n.require()) c.ask('输入 12 位房号', '', 12, (code) => n.join(code));
          },
        ],
      ],
      48,
      6,
      15,
    );
  row(
    v,
    b,
    y + 54,
    [
      [
        v.style === 'yard' ? '和电脑下' : v.street ? '人机追逐' : '人机与同机',
        () => c.open('setup'),
        'quiet',
        0,
        '人机对战',
      ],
      ['邀请好友', () => c.open('friends', '好友'), 'quiet', 5, '好友约战'],
    ],
    46,
  );
  const info = area(b.x, y + 111, b.w, b.h - 111);
  if (!n.connected) {
    caption(
      v,
      b,
      info.y + info.h * 0.48,
      n.enabled ? '等待连接对局服务' : '离线版仍可进行本地对战',
    );
    return;
  }
  list(
    c,
    info,
    n.rooms,
    v.style === 'yard' ? '还没有公开房间，来开一间吧' : '暂无公开房间，可以创建或匹配',
    (r, box) => {
      const y = box.y + box.h * 0.5;
      const title = c.g.duels.find((a) => a.id === r.mode)?.name || c.g.title;
      v.text(
        identity(r.players?.[0]?.nickname || '玩家', r.players?.[0]?.publicId, 5) + '  ·  ' + title,
        box.x + 12,
        y - 11,
        16,
        v.t.ink,
        box.w - 115,
        true,
        'left',
      );
      v.text(
        r.code + '    ' + r.playerCount + '/' + r.capacity,
        box.x + 12,
        y + 12,
        14,
        v.t.sub,
        box.w - 111,
        false,
        'left',
      );
      v.button(
        '加入-' + r.code,
        r.canJoin ? '加入' : r.status === 'playing' ? '对战中' : '已满',
        box.x + box.w - 90,
        y - 22,
        80,
        46,
        r.canJoin ? () => n.join(r.code) : null,
        'hot',
      );
    },
    66,
  );
}
export function room(c: Club) {
  const v = c.v,
    n = c.net,
    r = n.room;
  if (!r) {
    v.text('房间已关闭', v.mid, v.h / 2, 18, '#FFFFFF');
    return;
  }
  const t = v.t,
    quick = r.quickMatch,
    waiting = r.status === 'waiting';
  const b = header(c, quick ? '随机匹配' : '好友房', 5, [
    '退出',
    () => c.back(),
    'quiet',
    -1,
    '退出房间',
  ]);
  const mine = r.players[r.you];
  const title = quick ? '等待对手加入…' : (r.locked ? '密码房  ' : '房号  ') + r.code;
  v.text(title, b.cx, b.y + 13, 19, t.ink, b.w - 6, true);
  const top = b.y + 35;
  const bottom = b.bottom - (waiting && !quick && !v.ink ? 104 : 53);
  const space = bottom - top - 6;
  const game = c.g.duels.find((m) => m.id === r.mode)?.name || c.g.duels[0].name;
  const showDetails = space > (v.wide ? 172 : 238);
  const h = Math.max(49, Math.min(v.wide ? 163 : 300, space * (showDetails ? 0.69 : 1)));
  const offset = Math.min(49, Math.max(0, (space - h - 117) * 0.28));
  opponents(c, area(b.x, top + offset, b.w, h), r.players, r.you);
  if (showDetails) {
    const invitation = quick
      ? '系统正在为你寻找对手'
      : !waiting
        ? '此房间已结束'
        : r.players.length < 2
          ? r.locked
            ? '分享邀请后，记得单独告知密码'
            : '分享房间链接，或在好友列表中约战'
          : mine.ready
            ? '已准备，等待对方确认'
            : '双方准备后自动开局';
    const after = top + h + offset + 6;
    matchHint(c, area(b.x, after, b.w, Math.min(137, bottom - after - 9)), game, invitation);
  }
  if (!waiting) {
    row(v, b, b.bottom - 49, [['返回大厅', () => n.closeRoom(), 'hot']]);
    return;
  }
  if (quick) {
    row(v, b, b.bottom - 49, [['取消匹配', () => n.operation('leave'), 'quiet']]);
    return;
  }
  if (!v.ink) {
    row(
      v,
      b,
      b.bottom - 100,
      [
        [
          '换到' + roleName(mine.role === 'pursuer' ? 'runner' : 'pursuer'),
          () => n.operation('role', { role: mine.role === 'pursuer' ? 'runner' : 'pursuer' }),
          'quiet',
        ],
        [
          '先手  ·  ' + roleName(r.initiative),
          r.you === 0
            ? () =>
                n.operation('initiative', {
                  initiative: cycle(r.initiative, ['random', 'pursuer', 'runner']),
                })
            : null,
          'quiet',
        ],
      ],
      46,
    );
  }
  const actions: Action[] = [
    ['分享', () => n.share(), 'light'],
    ['约战', r.players.length < 2 ? () => c.open('friends') : null, 'accent'],
  ];
  if (r.players.length < 2 && r.visibility === 'public' && !r.locked)
    actions.push([
      '大厅邀请',
      () =>
        c.confirm(
          '发布公开邀请',
          '消息大厅的玩家将看到房号，可以直接加入本局。',
          '发到大厅',
          () => {
            if (n.room?.code === r.code) void n.send('来一起玩' + game + '吧', undefined, r.code);
          },
        ),
      'light',
    ]);
  actions.push([
    mine.ready ? '取消准备' : '准备',
    () => n.operation('ready', { ready: !mine.ready }),
    'hot',
    -1,
    '准备',
  ]);
  row(v, b, b.bottom - 49, actions, 48, 7, actions.length === 4 ? 15 : 16);
}
const boards = [
  ['progress', '闯关进度'],
  ['level-score', '关卡高分'],
  ['level-time', '关卡速通'],
  ['points', '对战积分'],
  ['win-rate', '对战胜率'],
];
export function ranking(c: Club) {
  const v = c.v,
    { t } = v,
    n = c.net,
    b = header(c, '排行榜', 6, ['刷新', () => rank(c), 'accent']);
  const mode = c.g.modes.find((m) => m.id === c.mode) || c.g.modes[0];
  const duel = ['points', 'win-rate'].includes(c.board);
  const active = boards.findIndex(([key]) => key === c.board);
  const choose = (i: number) => {
    c.board = boards[i][0];
    c.index = 0;
    rank(c);
  };
  let y = b.y;
  if (v.controls) {
    const names = ['闯关', '高分', '最快', '积分', '胜率'];
    const choices: Action[] = boards.map(([key], i) => [
      names[i],
      () => choose(i),
      'light',
      -1,
      '榜单-' + key,
    ]);
    y += v.controls.filters(b, choices, active, boards.length);
  } else {
    const change = (direction: number) =>
      choose((active + direction + boards.length) % boards.length);
    v.button('上一榜', '〈', b.x, b.y, 54, 46, () => change(-1), 'quiet');
    v.button('下一榜', '〉', b.x + b.w - 54, b.y, 54, 46, () => change(1), 'quiet');
    v.text(
      boards[active]?.[1] + (c.board === 'level-time' ? ' ↑' : ' ↓'),
      b.cx,
      b.y + 20,
      19,
      t.ink,
      b.w - 116,
      true,
    );
    y += 50;
  }
  if (!duel) {
    const modes = c.g.modes.filter((m) => m.rank !== false);
    const opts: Action[] = [
      [
        mode.name,
        () => {
          c.mode = cycle(
            c.mode,
            modes.map((m) => m.id),
          );
          c.index = 0;
          rank(c);
        },
        'accent',
        -1,
        '切换玩法',
      ],
    ];
    if (c.board !== 'progress')
      opts.push([
        '第 ' + c.level + ' 关',
        () =>
          c.ask('输入关卡 1 至 ' + mode.count, String(c.level), 3, (value) => {
            const level = Number(value);
            if (!Number.isInteger(level) || level < 1 || level > mode.count)
              return c.toast('关卡编号不正确');
            c.level = level;
            c.index = 0;
            rank(c);
          }),
        'quiet',
        -1,
        '选择关卡',
      ]);
    if (v.controls && modes.length === 1) {
      // A single mode should never look like a button that does nothing.
      const w = opts.length > 1 ? b.w * 0.59 : b.w;
      v.text(mode.name + ' · ' + boards[active]?.[1], b.x + w / 2, y + 21, 17, t.ink, w - 4, true);
      if (opts.length > 1) row(v, area(b.x + w, y, b.w - w, 45), y, [opts[1]], 45);
    } else row(v, b, y, opts, 45);
    y += 49;
  }
  const info = n.rank;
  const me = info?.me;
  let content = area(b.x, y, b.w, b.bottom - y - 33);
  const fmt = (score: number) =>
    c.board === 'level-time'
      ? (score / 1000).toFixed(2) + ' 秒'
      : score + (c.board === 'win-rate' ? '%' : c.board === 'progress' ? ' 关' : ' 分');
  const data = info?.entries || [];
  const podium = content.h >= 338 && data.length > 0;
  const profile = (e: any) => {
    if (e.id === n.owner) c.open('profile');
    else c.open('member', '', e);
  };
  if (podium) {
    const h = Math.min(199, content.h * 0.46);
    const order = data.length === 1 ? [0] : data.length === 2 ? [0, 1] : [1, 0, 2];
    cards(
      v,
      area(content.x, content.y, content.w, h),
      order.length,
      order.length,
      (box, i) => {
        const e = data[order[i]],
          mine = e.id === n.owner;
        const cy = box.y + (e.rank === 1 ? 0 : e.rank === 2 ? 17 : 27);
        const size = Math.min(box.w * 0.94, h - 83, 106);
        v.box(
          box.x,
          cy + size * 0.39,
          box.w,
          box.bottom - cy - size * 0.39,
          mine ? t.soft : t.card,
          v.radius,
          mine ? t.accent : t.line,
          mine ? 2 : 1.4,
        );
        v.image(27 + e.rank, box.cx, cy + size * 0.5, size);
        v.text(e.rank, box.cx, cy + size * 0.44, 30, '#FFF8E8', 59, true, 'center', '#5B3013');
        v.text(
          identity(e.name, e.publicId, order.length === 3 ? 3 : 6),
          box.cx,
          box.bottom - 48,
          16,
          mine ? t.bad : t.ink,
          box.w - 8,
          true,
        );
        v.text(fmt(e.value), box.cx, box.bottom - 22, 15, t.sub, box.w - 8, true);
        v.hit('榜单名片-' + e.id, box.x, cy, box.w, box.bottom - cy, () => profile(e));
      },
      8,
    );
    content = area(b.x, y + h + 11, b.w, content.h - h - 11);
  }
  if (!podium || data.length > 3)
    list(
      c,
      content,
      podium ? data.slice(3) : data,
      !info
        ? '正在读取…'
        : info.failed
          ? '读取失败，请刷新'
          : v.style === 'yard'
            ? '还没人上榜，来争第一吧'
            : '还没有已验证的成绩',
      (entry, r) => {
        const cy = r.y + r.h / 2;
        if (entry.rank <= 3) v.image(27 + entry.rank, r.x + 25, cy, 39);
        v.text(
          entry.rank,
          r.x + 25,
          cy + 1,
          15,
          entry.rank <= 3 ? '#FFFFFF' : t.ink,
          30,
          true,
          'center',
          entry.rank <= 3 ? '#492E23' : '',
        );
        v.text(
          identity(entry.name, entry.publicId),
          r.x + 49,
          cy,
          16,
          entry.id === n.owner ? t.bad : t.ink,
          r.w - 149,
          true,
          'left',
        );
        v.text(fmt(entry.value), r.x + r.w - 10, cy, 16, t.ink, 89, true, 'right');
        v.hit('榜单名片-' + entry.id, r.x, r.y, r.w, r.h, () => profile(entry));
      },
      53,
    );
  if (podium && data.length <= 3) {
    const description = duel
      ? '只计入双方完成的有效对战'
      : c.board === 'level-time'
        ? '已验证用时越短，排名越高'
        : '已验证成绩越高，排名越靠前';
    v.image(26, content.cx, content.y + content.h * 0.42, Math.min(82, content.h * 0.48));
    caption(
      v,
      content,
      content.y + content.h * 0.42 + Math.min(64, content.h * 0.3) + 9,
      description,
    );
  }
  v.box(b.x, b.bottom - 29, b.w, 34, t.soft, 9);
  const hint =
    v.style === 'yard'
      ? ['通关越多越靠前', '得分越高越靠前', '用时越短越靠前', '胜一局得 3 分', '按获胜比例排名'][
          active
        ]
      : duel
        ? '有效对局'
        : c.board === 'level-time'
          ? '复核用时 · 越短越好'
          : '复核成绩';
  v.text(
    (me ? '我的排名  ' + me.rank + '   ' + fmt(me.value) : '我还未上榜') + '   ·   ' + hint,
    b.cx,
    b.bottom - 11,
    15,
    t.ink,
    b.w - 9,
    true,
  );
}
