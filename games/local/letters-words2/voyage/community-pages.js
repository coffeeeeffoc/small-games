import { modes, chapters } from './lesson.js';
import { guide } from './screens.js';
const badge = { hello: '挥手', taunt: '接招', praise: '鼓掌' };
const pages = {
  duel: '对战码头',
  profile: '个人资料',
  rank: '排行榜',
  community: '海岛社区',
  mail: '信箱',
  public: '消息大厅',
  message: '阅读来信',
  rooms: '在线同题赛',
  room: '同题赛',
  people: '岛上伙伴',
  person: '伙伴资料',
  invite: '好友邀请',
};
const score = (n) =>
  Math.floor(n / 1000000) + ' 词 · ' + Number(((n % 1000000) / 100).toFixed(2)) + '%';
const duration = (ms) => (ms / 1000).toFixed(1) + ' 秒';
const comparison = (a, b) =>
  (a.eligible ? 1 : 0) - (b.eligible ? 1 : 0) || a.score - b.score || b.secondary - a.secondary;
const numbers = (n) => String(n).padStart(2, '0');
function stamp(ms) {
  const d = new Date(ms);
  return (
    d.getMonth() +
    1 +
    '/' +
    d.getDate() +
    ' ' +
    numbers(d.getHours()) +
    ':' +
    numbers(d.getMinutes())
  );
}
function person(a, p) {
  a.club.person = { id: p.id, name: p.name, publicId: p.publicId };
  if (a.club.lobby) a.go('person');
  else a.club.open('person');
}
function greeting(v, c, recipient) {
  v.grid(
    [
      { label: '挥手', fn: () => c.write(recipient, undefined, 'hello') },
      { label: '鼓励', fn: () => c.write(recipient, undefined, undefined, '一起加油！') },
      { label: '问候', fn: () => c.write(recipient, undefined, undefined, '今天学了哪些新词？') },
    ],
    3,
    46,
    8,
  );
}
function mail(a, m) {
  a.club.message = m;
  a.change('read', [m.id, ...(a.p.read || []).filter((i) => i !== m.id)].slice(0, 180));
  a.go('message');
}
function invite(a, code) {
  a.club.invite = code;
  a.go('invite');
}
function duel(v, a, c) {
  v.sub('本机 · ' + a.p.source.name, '换词库 ›', () => a.library());
  v.paragraph('随机抽取最多 10 词。双人轮流答同一道题，得分分开记录。');
  const mode = c.duelMode || 'en';
  v.grid(
    ['en', 'zh'].map((id) => ({
      label: modes[id][0],
      fn: () => {
        c.duelMode = id;
        a.paint();
      },
      kind: mode === id ? 'yes' : '',
    })),
  );
  v.grid(
    [0.5, 0.7, 0.92].map((skill, i) => ({
      label: ['轻松', '进阶', '高手'][i],
      fn: () => {
        a.difficulty = skill;
        a.paint();
      },
      kind: a.difficulty === skill ? 'yes' : '',
    })),
    3,
    45,
  );
  v.grid(
    [
      {
        label: '人机挑战',
        icon: 15,
        kind: 'main',
        fn: () => a.plan(mode, { duel: { kind: 'bot', skill: a.difficulty } }),
      },
      { label: '同机轮答', icon: 9, fn: () => a.plan(mode, { duel: { kind: 'pass' } }) },
    ],
    2,
    64,
  );
  v.sub('在线 · 同题拼字');
  if (c.roomCode) v.action('回到对局 ' + c.roomCode, () => c.reconnect());
  if (c.invite) v.action('查看好友邀请', () => a.go('invite'), 'hot');
  if (c.optIn) {
    v.action('在线同题赛', a.host.privacy.request, 'main', 9);
  } else if (c.multiplayer) {
    v.notice(
      '限时 120 秒，同一套 18 词。排名先比独立拼对的词数，再比正确率与用时。使用提示的词不计入排名。',
      10,
    );
    v.grid([
      ...(c.social ? [{ label: '快速匹配', fn: () => c.enter('match'), kind: 'main' }] : []),
      { label: '好友开房', fn: () => c.open('rooms') },
    ]);
    v.grid([
      {
        label: '同题榜',
        icon: 10,
        fn: () => {
          c.board = 'points';
          c.open('rank');
        },
      },
      ...(c.social ? [{ label: '找伙伴', icon: 15, fn: () => c.open('people') }] : []),
    ]);
  } else {
    if (a.host.hasFriend()) v.action('好友同题', () => a.legacy('friend-button'));
    else v.notice('当前是离线版。连接对战服务的版本还可以匹配、开房、邀请好友。');
  }
}
function rooms(v, a, c) {
  if (c.roomCode) v.action('继续 ' + c.roomCode, () => c.reconnect());
  else {
    v.action('输入房号', () => a.input('输入 12 位房号', '', (id) => c.join(id), 12));
    if (!c.social) {
      v.action('创建好友房', () => c.enter('create'));
      v.notice('创建后把房号发给伙伴。两个人都准备好后，开始同题拼字。');
      return;
    }
    v.grid(
      [
        { label: '公开建房', icon: 8, fn: () => c.enter('create') },
        {
          label: '密码建房',
          icon: 12,
          fn: () =>
            a.input(
              '设置房间密码 · 4 至 32 位',
              '',
              (pwd) => {
                if (pwd.trim().length < 4) throw new Error('密码至少 4 位');
                c.enter('create', undefined, pwd);
              },
              32,
              false,
              true,
            ),
        },
      ],
      2,
      60,
    );
  }
  v.sub('可加入的公开房');
  const items = c.list?.filter((r) => r.canJoin && !r.players.some((p) => p.id === c.owner)) || [];
  if (!items.length) v.paragraph('暂时没有空位，你也可以创建房间邀请好友。');
  v.grid(
    items.map((r) => ({
      label: r.players[0]?.nickname || '等待伙伴',
      small: '房号 ' + r.code + '  ·  加入 ›',
      icon: 9,
      fn: () => invite(a, r.code),
    })),
    1,
    64,
  );
}
function room(v, a, c) {
  const r = c.room;
  if (!r) return v.action('重新连接', () => c.reconnect());
  const waiting = r.status === 'waiting',
    me = r.players[r.you],
    other = r.players[1 - r.you];
  if (!v.compact) {
    const h = Math.min(v.span * 0.46, 158);
    v.artBox(v.pad, v.y, v.span, h);
    v.y += h + 16;
  }
  v.paragraph(r.quickMatch && waiting ? '正在匹配伙伴…' : '房号  ' + r.code, {
    size: 22,
    bold: 750,
    color: v.c.ink,
    center: true,
    after: 18,
  });
  if (!waiting) {
    const result = r.status === 'finished' && me.result && other?.result;
    const diff = result ? comparison(me.result, other.result) : 0;
    const title = !result
      ? '本局已关闭，返回游乐可重新开房'
      : !me.result.eligible && !other.result.eligible
        ? '双方均未上榜'
        : diff > 0
          ? '你赢了！'
          : diff < 0
            ? '对方获胜'
            : '平局';
    v.notice(title, 10);
  }
  for (const who of [me, other]) {
    const label = who
      ? (who === me ? '我 · ' : '对手 · ') + (who.nickname || who.publicId || '访客')
      : '等待对手加入';
    const small = who
      ? waiting
        ? who.ready
          ? '已准备'
          : '尚未准备'
        : who.result
          ? score(who.result.score) +
            ' · ' +
            duration(who.result.secondary) +
            (who.result.eligible ? '' : ' · 未上榜')
          : '已结束'
      : '分享房号邀请同伴';
    v.grid(
      [{ label, small, icon: who === me ? 15 : 9, kind: waiting && who?.ready ? 'yes' : '' }],
      1,
      70,
    );
  }
  if (waiting) {
    v.paragraph(
      (!c.social ? '好友房' : r.locked ? '密码房' : r.quickMatch ? '快速匹配' : '公开房') +
        ' · 同一套 18 词，双方准备后开始 120 秒挑战。',
    );
    if (!r.quickMatch) {
      v.action(me.ready ? '取消准备' : '准备', () => c.act('ready'));
      if (!other) {
        v.grid(
          [
            {
              label: '分享房号',
              fn: async () => {
                try {
                  const t = await a.host.shareRoom(r.code);
                  if (t) a.message(t);
                } catch {
                  a.message('请将上方房号告诉伙伴');
                }
              },
            },
            {
              label: '邀请好友',
              fn: () => {
                c.toInvite = r.code;
                c.peopleTab = 'friends';
                c.open('people');
              },
            },
          ].slice(0, c.social ? 2 : 1),
          c.social ? 2 : 1,
        );
        if (c.social && c.publicRoom)
          v.action('向大厅发布约战', () => c.write(undefined, c.publicRoom), 'hot');
        if (r.locked) v.paragraph('向可信的伙伴另行告知密码，邀请中只包含房号。');
      }
    }
    v.action(r.quickMatch ? '取消匹配' : '退出房间', () => c.act('leave'), 'plain');
  } else {
    if (r.status === 'finished') v.action('再来一局', () => c.act('rematch'));
    v.action('回到游乐', () => c.clearRoom(), 'plain');
    v.action('查看榜单', () => c.open('rank'), 'hot');
  }
}
function battle(v, a, c) {
  const r = c.room;
  const help = () => {
    c.battleHelp = !c.battleHelp;
    a.scroll = 0;
    a.paint();
  };
  v.button(
    { label: '?', id: '对战规则', kind: 'plain', size: 20, fn: help },
    v.w - 135,
    v.top,
    44,
    44,
  );
  v.head('同题赛', c.state ? '重连' : c.acting ? '同步中' : '交卷', () =>
    c.state
      ? c.poll()
      : !c.acting &&
        a.confirm('提前交卷', '已拼对的词保留，交卷后等待伙伴完成。', () => {
          a.back();
          c.act('actions', { type: 'finish' });
        }),
  );
  v.begin();
  if (c.battleHelp) {
    v.sub('同题拼字 · 计时继续');
    v.notice(
      '本局还剩 ' +
        Math.max(0, Math.ceil((r.deadline - r.serverNow) / 1000)) +
        ' 秒。看完规则后按下方按钮返回。',
      10,
    );
    v.paragraph(
      '双方挑战同一套 18 词。点露出的字母，按顺序拼出英文，再点「检查」。例如看到猫时，依次点 C、A、T。',
    );
    v.paragraph(
      '「换词义」可以切换目标，没法继续时可重排。排名先比独立拼对词数，再比正确率与用时。使用提示的词不计入独立完成数。',
    );
    v.action('返回同题赛', help);
    v.end();
    return;
  }
  if (c.state) v.paragraph(c.state, { color: v.c.bad });
  if (!r.state || r.serverNow < r.startedAt || r.state.finished) {
    v.notice(r.state?.finished ? '你已完成，等待另一位玩家结算。' : '准备开始…', 9);
    v.end();
    return;
  }
  const y = v.y,
    h = Math.max(475, v.limit - y);
  v.ctx.save();
  v.ctx.translate(0, y);
  c.render.draw(v.ctx, v.w, h, r.state);
  v.ctx.restore();
  for (const t of c.render.getLayout()?.targets || [])
    if (t.action) {
      v.hit(
        t.tileId || t.label,
        t.x,
        y + t.y,
        t.w,
        t.h,
        () => {
          if (c.acting) return;
          const action = c.render.tap(t.x + t.w / 2, t.y + t.h / 2);
          if (action) c.act('actions', action);
          a.paint();
        },
        { tileId: t.tileId },
      );
    }
  v.y += h - 12;
  v.end();
}
function rank(v, a, c) {
  const boards = {
    points: '同题词量',
    'win-rate': '同题胜率',
    progress: '闯关进度',
    'level-score': '单关得分',
    'level-time': '单关用时',
    local: '本机记录',
  };
  const board = c.available ? c.board : 'local';
  if (c.optIn) v.action('查看在线排名', a.host.privacy.request, 'main', 10);
  if (c.available)
    v.grid(
      Object.entries(boards)
        .filter(
          ([key]) =>
            ['points', 'local'].includes(key) || (key === 'win-rate' ? c.social : c.canRankLevel),
        )
        .map(([key, label]) => ({
          label,
          fn: () => c.rank(key),
          kind: board === key ? 'yes' : '',
        })),
      3,
      46,
      8,
    );
  if (board === 'local') {
    v.sub('本机 · 通关最佳');
    if (!Object.keys(a.p.levels).length)
      v.notice('通过航线闯关后，在这里查看每一站的个人最佳。', 10);
    for (const [id, r] of Object.entries(a.p.levels))
      v.paragraph('第 ' + id + ' 站   ·   ' + r.best + ' / 6   ·   最快 ' + duration(r.fast));
    v.action('去闯关', () => a.go('levels'));
    return;
  }
  if (board.startsWith('level-')) {
    const level = c.level || 1;
    const step = (n) => () => {
      if (!c.pending) {
        c.level = n;
        c.rank(board);
      }
    };
    v.grid(
      [
        { label: '上一站', fn: level > 1 ? step(level - 1) : null },
        { label: '第 ' + level + ' 站', kind: 'plain' },
        { label: '下一站', fn: level < chapters.length ? step(level + 1) : null },
      ],
      3,
      46,
    );
  }
  const data = c.ranking;
  if (!data) return;
  const value = (r) =>
    board === 'points'
      ? score(r.value) + (r.elapsedMs ? ' · ' + duration(r.elapsedMs) : '')
      : board === 'win-rate'
        ? r.value + '% · ' + r.wins + '/' + r.played
        : board === 'progress'
          ? r.value + ' 站'
          : board === 'level-score'
            ? r.value + ' 分'
            : duration(r.value);
  v.sub(
    data.me ? '我的排名 · ' + data.me.rank + '    ' + value(data.me) : '我暂未上榜',
    '刷新',
    () => c.rank(board),
  );
  if (!data.entries.length) v.notice('榜单还空着。完成一次有效的在线挑战，争取第一个上榜！', 10);
  v.grid(
    data.entries.map((r) => ({
      label: r.rank + '    ' + r.name,
      small: value(r),
      icon: r.rank <= 3 ? 10 : undefined,
      fn: c.social && r.id !== c.owner ? () => person(a, r) : null,
      kind: r.id === c.owner ? 'yes' : '',
    })),
    1,
    63,
  );
}
function social(v, a, c) {
  const l = c.lobby,
    m = c.message,
    p = c.person;
  switch (a.page) {
    case 'community':
      guide(
        v,
        a,
        'social',
        '与伙伴练习、交流经验。大厅消息公开可见，请勿透露真实姓名、学校或联系方式。',
      );
      v.sub((l.onlineCount || 1) + ' 人在线');
      v.grid(
        [
          {
            label: '岛上伙伴',
            small: l.friends.length + ' 位好友',
            icon: 9,
            fn: () => c.open('people'),
          },
          { label: '消息大厅', small: '公开交流', icon: 0, fn: () => c.open('public') },
          { label: '信箱', small: c.unread + ' 封未读', icon: 3, fn: () => c.open('mail') },
          { label: '同题赛', small: '开房或加入', icon: 8, fn: () => c.open('rooms') },
        ],
        2,
        80,
      );
      for (const item of l.announcements)
        v.grid(
          [{ label: item.title, small: '游戏公告 · 点击查看', icon: 6, fn: () => mail(a, item) }],
          1,
          68,
        );
      v.action('我的资料', () => c.open('profile'), 'plain');
      break;
    case 'people': {
      const inviting = c.toInvite && c.roomCode === c.toInvite;
      if (inviting) v.notice('选择一位伙伴，向对方发出同题赛邀请。', 9);
      v.grid(
        ['online', 'friends', 'incoming', 'outgoing'].map((key, i) => ({
          label:
            ['在线', '好友', '申请', '已发'][i] +
            (key === 'incoming' && l[key].length ? ' ' + l[key].length : ''),
          kind: c.peopleTab === key ? 'yes' : '',
          fn: () => {
            c.peopleTab = key;
            a.paint();
          },
        })),
        4,
        46,
        7,
      );
      const list = l[c.peopleTab];
      if (!list.length) v.paragraph('这里暂时没有伙伴。');
      v.grid(
        list.map((item) => ({
          label: item.name,
          small: '编号 ' + item.publicId + (inviting ? '   ·   邀请' : ''),
          icon: 15,
          fn: () => (inviting ? c.write(item.id, c.toInvite) : person(a, item)),
        })),
        1,
        65,
      );
      break;
    }
    case 'person': {
      const state = c.relation(p.id);
      v.notice(p.name + ' · 编号 ' + p.publicId);
      const action = (label, key) => ({ label, fn: () => c.friend(key) });
      if (state === 'incoming') v.grid([action('接受好友', 'accept'), action('谢绝', 'decline')]);
      else if (state === 'friends')
        v.action(
          '解除好友关系',
          () =>
            a.confirm('解除好友', '解除与 ' + p.name + ' 的好友关系？', () => {
              a.back();
              c.friend('remove');
            }),
          'plain',
        );
      else
        v.grid(
          [state === 'outgoing' ? action('撤回申请', 'withdraw') : action('申请好友', 'request')],
          1,
        );
      v.action('发私信', () => c.write(p.id));
      if (c.room?.status === 'waiting' && !c.room.quickMatch)
        v.action('邀请加入本房间', () => c.write(p.id, c.room.code), 'hot');
      v.sub('打个招呼');
      greeting(v, c, p.id);
      break;
    }
    case 'public':
    case 'mail': {
      const pub = a.page === 'public';
      let list;
      if (pub) {
        v.paragraph('消息公开可见。请友善发言，保护个人信息。');
        v.action('发消息', () => c.write());
        greeting(v, c);
        if (c.publicRoom) v.action('发布同题约战', () => c.write(undefined, c.publicRoom), 'hot');
        list = l.publicMessages;
      } else {
        const tabs = {
          inbox: ['私信', l.inbox.filter((m) => !m.roomCode)],
          invites: ['邀请', l.inbox.filter((m) => m.roomCode)],
          announcements: ['公告', l.announcements.filter((m) => !m.compensation && !m.coins)],
          gifts: ['补偿', l.announcements.filter((m) => m.compensation || m.coins)],
        };
        v.grid(
          Object.entries(tabs).map(([key, [label, items]]) => {
            const badge = items.some((m) => m.playerId !== c.owner && !a.p.read?.includes(m.id));
            return {
              label: label + (badge ? ' •' : ''),
              id: label,
              kind: key === c.mailTab ? 'yes' : '',
              fn: () => {
                c.mailTab = key;
                a.scroll = 0;
                a.paint();
              },
            };
          }),
          4,
          46,
          6,
        );
        list = tabs[c.mailTab][1];
      }
      if (!list.length) v.notice('暂无消息。', 3);
      v.grid(
        list.map((item) => {
          const unread = !pub && !a.p.read?.includes(item.id) && item.playerId !== c.owner;
          const label =
            item.title ||
            (item.playerId === c.owner ? '我发给 ' + (item.recipientName || '大厅') : item.name) +
              ' · ' +
              stamp(item.createdAt);
          return {
            label: (unread ? '● ' : '') + label,
            small:
              (item.sticker ? '[' + badge[item.sticker] + '] ' : '') + (item.body || item.text),
            icon: item.roomCode ? 9 : 3,
            fn: () => mail(a, item),
          };
        }),
        1,
        67,
      );
      break;
    }
    case 'message': {
      const self = m.playerId === c.owner;
      v.sub(
        m.title ||
          (self ? '给 ' + (m.recipientName || '大厅') : m.name) + '  ·  ' + stamp(m.createdAt),
      );
      v.paragraph((badge[m.sticker] ? '[' + badge[m.sticker] + '] ' : '') + (m.body || m.text), {
        size: 17,
        color: v.c.ink,
        after: 20,
      });
      if (m.roomCode && !self) v.action('查看房间邀请', () => invite(a, m.roomCode));
      if (m.coins) {
        const claimed = c.wallet?.receipts.includes('bulletin:' + m.id);
        v.action(
          claimed ? '已领取' : '领取 ' + m.coins + ' 在线金币',
          claimed ? null : () => c.trade('claim', m.id),
          'hot',
        );
      }
      if (m.compensation && !m.coins) v.paragraph('补偿领取期已结束。');
      if (m.playerId && !self) greeting(v, c, m.playerId);
      if (m.playerId && !self)
        v.grid([
          { label: '查看资料', fn: () => person(a, { ...m, id: m.playerId }) },
          { label: '私信回复', fn: () => c.write(m.playerId) },
        ]);
      break;
    }
  }
}

export function drawCommunity(v, a) {
  const c = a.club;
  if (a.page === 'battle') return battle(v, a, c);
  v.head(
    pages[a.page],
    a.page === 'room' ? '' : c.available && a.page !== 'rank' && a.page !== 'duel' ? '刷新' : '',
    () => c.refresh(),
  );
  v.begin();
  if (c.state) v.paragraph(c.state, { color: c.pending ? v.c.soft : v.c.bad });
  if (a.page === 'duel') duel(v, a, c);
  else if (a.page === 'profile') {
    v.notice('本机称呼 · ' + (a.p.nickname || '本机学习者'));
    if (c.lobby) {
      v.paragraph('公开昵称 ' + c.lobby.me.name + ' · 编号 ' + c.lobby.me.publicId);
      v.paragraph('好友 ' + c.lobby.friends.length + ' 人   ·   在线金币 ' + c.wallet.balance);
      v.action('查看在线排名', () => c.open('rank'), 'plain');
    }
    v.paragraph(
      '本机学过 ' +
        Object.values(a.records).filter((r) => r.attempts).length +
        ' 词   ·   通过 ' +
        Object.keys(a.p.levels).length +
        ' 站',
    );
    v.action('修改本机称呼', () => c.rename());
    if (c.social && c.lobby) v.action('修改公开昵称', () => c.rename(true), 'plain');
    if (!c.social && c.available)
      v.paragraph(
        c.nickname
          ? '对战和排行显示「' + c.nickname + '」。本机称呼不会上传。'
          : '对战和排行使用游戏随机生成的称呼。本机称呼不会上传。',
      );
    v.action('背包与装扮', () => a.go('bag'), 'hot');
    v.paragraph(
      '个人学习记录仅保存在这台设备。' +
        (c.social ? '在线对局、社区与在线钱包使用当前账号。' : '金币与装扮也保存在本机。'),
    );
  } else if (a.page === 'rank') rank(v, a, c);
  else if (!c.available) {
    if (c.optIn) {
      v.notice(
        a.page === 'invite'
          ? '同意联网后可以查看邀请，再决定是否加入。'
          : '在这里可以找伙伴、收发消息，约一场同题赛。',
        9,
      );
      v.action(a.page === 'invite' ? '查看在线邀请' : '进入在线社区', a.host.privacy.request);
      if (a.page === 'invite')
        v.action(
          '忽略邀请',
          () => {
            c.dismissInvite();
            a.back();
          },
          'plain',
        );
    } else v.notice('当前版本可使用本机学习、背包、个人记录和同机对战。');
    v.action('去本机对战', () => a.go('duel'));
  } else if (a.page === 'rooms') rooms(v, a, c);
  else if (a.page === 'room') room(v, a, c);
  else if (a.page === 'invite') {
    v.notice('房号 ' + (c.invite || '已处理') + ' · 确认后才会加入，请仅接受可信伙伴的邀请。', 9);
    v.action('加入同题赛', () => c.join(c.invite));
    v.action(
      '忽略邀请',
      () => {
        c.dismissInvite();
        a.back();
      },
      'plain',
    );
  } else if (c.info && !c.social) {
    v.notice('本区开放好友同题赛，可分享房号邀请伙伴。');
    v.action('去对战码头', () => a.go('duel'));
  } else if (c.lobby) social(v, a, c);
  else if (!c.pending) v.action('重新连接', () => c.refresh());
  v.end();
}
