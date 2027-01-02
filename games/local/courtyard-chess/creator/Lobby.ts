import {
  area,
  drawer,
  header,
  row,
  screen,
  type Action,
} from '../../../../platforms/creator-club/src/Layout';
import { clamp, cut } from '../../../../platforms/creator-club/src/Paint';
import { families, variant, variants } from '../rules/catalog.mjs';
import { reading, glint } from './Summer';
import type { Game } from './Game';
import { actor, castIndex, teams } from './Stones';

export function meeting(g: Game) {
  const c = g.c,
    { v, net: n } = c,
    { h, t, wide } = v;
  screen(c);
  const room = n.room;
  const pair = !!room?.state && room.status === 'playing';
  const quick = !!room?.quickMatch || c.page === 'matching';
  // A ticket can keep its quickMatch flag after the server closes it.
  if (room ? !n.active : !quick) {
    const b = drawer(c, quick ? '没找到棋友' : '房间已关闭', 368, 233);
    v.image('plane', b.x + 36, b.y + 40, 72);
    v.text('换个对手，再来一盘吧。', b.cx + 34, b.y + 40, 16, t.ink, b.w - 70, true);
    row(v, b, b.bottom - 49, [
      ['返回', () => c.home()],
      quick ? ['继续匹配', () => n.match(), 'hot'] : ['对局大厅', () => n.closeRoom(), 'hot'],
    ]);
    return;
  }
  const looking = quick && !pair;
  const title = pair ? (quick ? '匹配成功！' : '准备开局！') : quick ? '正在找棋友' : '好友约战';
  const b = drawer(c, title, wide ? 724 : 426, Math.min(h - 26, wide ? 355 : 522));
  const familyMode = looking
    ? variants[c.motion ? Math.floor(g.now / 1.16) % variants.length : 0]
    : variant(room.mode);
  const mark = 'mark' + families.findIndex((f) => f.id === familyMode.family);
  const low = b.bottom - 50;
  const revealTime = pair ? clamp(1 - (room.tutorialAt - n.now) / 2500, 0, 1) : 0;
  const impact = c.motion && pair ? (1 - clamp(revealTime * 4, 0, 1)) ** 3 : 0;
  const controls = pair ? 20 : !quick && !wide ? 109 : 55;
  const field = b.h - controls;
  const players = wide ? area(b.x, b.y, b.w * 0.49, field) : area(b.x, b.y, b.w, field * 0.47);
  const offer = wide
    ? area(players.x + players.w + 9, b.y, b.w * 0.51 - 9, field)
    : area(b.x, players.bottom + 6, b.w, field * 0.53 - 13);
  const iw = Math.min(players.w * 0.299, players.h * (quick ? 0.685 : 0.59), 111);
  const cy = players.y + (players.h - (quick ? 24 : 42)) * 0.5;
  for (let i = 0; i < 2; i++) {
    const player = room?.players?.[i],
      mine = player && i === room.you;
    const name = player ? cut(player.name, 6) : i ? '等你来' : '我';
    const cx = players.cx + (i ? 1 : -1) * players.w * (0.292 + impact * 0.114);
    const bounce = c.motion ? Math.sin(g.now * 4.4 + i * 2.5) * 2.5 : 0;
    const face = looking
      ? i
        ? 'friends10'
        : 'friends11'
      : actor(familyMode.family, i, castIndex(c.equip['皮肤']));
    v.dot(cx, cy + 3, iw * 0.533, t.edge);
    v.dot(cx, cy, iw * 0.53, t.card, teams[i], 3);
    v.dot(cx, cy, iw * 0.475, '', i ? '#5ACDD4' : '#FFC146', 2);
    v.image(face, cx, cy + bounce, iw, iw, i && !player ? '#C39875AB' : '#FFFFFF', bounce * 1.5);
    const textY = cy + iw * 0.53 + 15;
    v.text(name + (mine ? ' · 我' : ''), cx, textY, 16, t.ink, players.w * 0.455, true);
    if (!quick)
      v.text(
        player ? (player.ready ? '已准备' : pair ? '即将开始' : '还没准备') : '等待加入',
        cx,
        textY + 20,
        13,
        player?.ready ? t.accent : t.sub,
        players.w * 0.42,
        true,
      );
  }
  const flight = looking && c.motion ? Math.sin(g.now * 3) : 0;
  const size = Math.min(iw * 0.89, players.w * 0.246) * (1 - impact * 0.5);
  v.image(
    looking ? 'plane' : 'clash',
    players.cx + flight * 6,
    cy - flight * 7,
    size,
    size,
    '#FFFFFF',
    -flight * 9,
  );
  if (c.motion && pair)
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + 0.22;
      const d = size * (0.38 + Math.sin(g.now * 5 + i) * 0.12);
      glint(v, players.cx + Math.cos(a) * d, cy + Math.sin(a) * d, 4 + Math.sin(g.now * 6 + i) * 3);
    }
  const hh = offer.h;
  v.panel(offer.x, offer.y, offer.w, hh, t.card, 18, t.line);
  const limit = hh < 162;
  const centre = offer.cx,
    ty = offer.y + (limit ? hh * 0.23 : hh * 0.305);
  const big = Math.min(74, hh * 0.39);
  const font = limit ? 19 : 23;
  const textWidth = Math.min(offer.w - big - 25, (familyMode.title.length + 0.5) * font);
  const at = centre - (textWidth + 9) * 0.5;
  v.image(mark, at, ty, big, big, '#FFFFFF', -5 + flight * 5);
  v.text(familyMode.title, centre + (big + 9) * 0.5, ty, font, t.ink, textWidth, true);
  const seconds = familyMode.seconds + ' 秒';
  if (looking) {
    const remaining = Math.ceil(Math.max(0, (room?.deadline || n.now + 90000) - n.now) / 1000);
    v.text('玩哪种棋、用哪套规则都随机', centre, offer.y + hh * 0.586, 15, t.sub, offer.w - 19);
    v.text(
      '正在等待对手 · ' + remaining + ' 秒',
      centre,
      offer.y + hh * 0.801,
      16,
      t.accent,
      offer.w - 17,
      true,
    );
    if (!n.joining)
      v.button('取消匹配', '取消匹配', b.x, low, b.w, 49, () => n.operation('leave'), 'light');
    return;
  }
  v.text(familyMode.label, centre, offer.y + hh * 0.576, 18, t.bad, offer.w - 19, true);
  const seat = familyMode.roles[room.you];
  const code = (room.locked ? '密码房 ' : '房号 ') + room.code;
  v.text(
    pair ? '你是' + seat + ' · 每回合 ' + seconds : code,
    centre,
    offer.y + hh * 0.795,
    16,
    t.accent,
    offer.w - 22,
    true,
  );
  if (pair) {
    const len = b.w * (1 - revealTime);
    v.box(b.x, b.bottom - 9, b.w, 7, t.line, 4);
    if (len > 1) v.box(b.x, b.bottom - 9, len, 7, t.accent, 4);
    return;
  }
  const mine = room.players[room.you];
  const share: Action = ['分享', () => n.share(), 'light', 9];
  const leave: Action = ['离开', () => c.back(), 'quiet', -1, '退出房间'];
  const invite: Action = [
    '约战',
    room.players.length === 1 ? () => c.open('friends') : null,
    'accent',
  ];
  const actions: Action[] = wide ? [leave, share, invite] : [invite];
  if (!wide) row(v, b, low - 52, [leave, share], 47, 6);
  if (room.players.length === 1 && room.visibility === 'public' && !room.locked)
    actions.push([
      '发到大厅',
      () =>
        c.confirm('发到大厅', '所有在线棋友都能看到房号。', '发出邀请', () => {
          if (n.room?.code === room.code)
            void n.send('来玩' + familyMode.title + '吧', undefined, room.code);
        }),
      'light',
      -1,
      '邀大厅',
    ]);
  actions.push([
    mine.ready ? '取消准备' : '准备',
    () => n.operation('ready', { ready: !mine.ready }),
    mine.ready ? 'quiet' : 'hot',
    -1,
    '准备',
  ]);
  row(v, b, low, actions, 50, 6, 15);
}
export function settlement(g: Game) {
  const c = g.c,
    v = c.v,
    t = v.t,
    r = c.result,
    online = !g.local;
  if (!r) return;
  const seat = g.state?.winner;
  const tied = seat === 3 || r.title === '本局和棋';
  const won = r.won && !tied;
  const short = v.h < 442;
  const title = online
    ? seat === 2
      ? '东家先到 · 双方平分'
      : tied
        ? '本局和棋'
        : won
          ? '赢啦！'
          : '惜败一局'
    : tied
      ? '本局和棋'
      : r.title;
  const b = drawer(c, title, short ? 524 : 389, short ? 364 : 419);
  const portrait = short ? area(b.x, b.y, b.w * 0.34, b.h - 56) : area(b.x, b.y, b.w, 156);
  const info = short
    ? area(portrait.x + portrait.w, b.y, b.w - portrait.w, b.h - 59)
    : area(b.x, portrait.bottom, b.w, b.h - portrait.h - 58);
  const base = Math.min(portrait.h * 0.91, portrait.w * 0.77);
  const wave = c.motion ? Math.sin(g.now * 3.7) : 0;
  const size = base * (1 - g.ui.pop() * 0.6);
  const cy = portrait.y + portrait.h * 0.5 + wave * 2;
  const role = g.rules.roles[seat];
  const elapsed = g.ui.elapsed;
  if (won) {
    // Celebration stays outside the explanation and the next action.
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6 + (c.motion ? elapsed * 0.34 : 0);
      const r = base * (0.39 + 0.16 * (i % 3) * 0.5);
      glint(
        v,
        portrait.cx + r * Math.cos(angle) * 1.45,
        cy + r * Math.sin(angle),
        4 + Math.sin(i + 4 * (c.motion ? elapsed : 0)) * 2,
        i % 2 ? '#FF9729' : '#FFDA42',
      );
    }
    v.image('medal', portrait.cx, cy, size, size, '#FFFFFF', wave * 3);
    if (role)
      v.image(
        actor(g.rules.family, seat, castIndex(c.equip['皮肤'])),
        portrait.cx + size * 0.352,
        cy + size * 0.225,
        size * 0.53,
        size * 0.53,
        '#FFFFFF',
        -9 - wave * 4,
      );
    if (c.motion && !short && elapsed < 1.65) {
      for (let i = 0; i < 14; i++) {
        const age = ((elapsed + i * 0.17) % 1.65) / 1.65;
        const x = b.cx + (i % 2 ? 1 : -1) * b.w * (0.362 + 0.087 * Math.sin(i * 2 + age * 7));
        const y = b.y + age * portrait.h;
        const spin = 6 * Math.cos(i + age * 20);
        v.line(x, y, x + spin, y + 6, ['#F85528', '#FFBA13', '#34AC9C'][i % 3], 3.2);
      }
    }
  } else {
    v.image(tied ? 'rivals' : 'plane', portrait.cx, cy, size, size, '#FFFFFF', wave * 5);
  }
  const reason = online ? g.state?.reason : r.detail;
  const label =
    (!tied && role && g.kind !== 'pass' && g.kind !== 'puzzle' ? role + '赢了 · ' : '') +
    (reason || '本局结束');
  const record = online
    ? r.detail === '本局未满足有效成绩条件'
      ? '这一盘不计入排行'
      : r.detail
    : r.record || g.rules.title + ' · ' + g.rules.label;
  const ty = info.y + info.h * (r.stars ? 0.236 : 0.31);
  v.text(label, info.cx, ty, 19, t.bad, info.w - 3, true);
  v.text(record, info.cx, ty + Math.min(34, info.h * 0.28), 15, t.sub, info.w, true);
  if (r.stars)
    for (let i = 0; i < 2; i++) {
      const width = clamp(info.h * 0.31, 22, 39) * (1 - g.ui.pop(0.13 + i * 0.105) * 0.8);
      v.image(
        12,
        info.cx + (i - 0.5) * 43,
        info.y + info.h * 0.758,
        width,
        width,
        i < r.stars ? '#FFFFFF' : '#81542275',
      );
    }
  const next = g.canNext();
  const again = () => {
    if (online) {
      if (!c.net.require()) return;
      g.stop();
      c.net.room = null;
      c.result = null;
      void c.net.match();
    } else if (next) g.next();
    else g.restart();
  };
  const exit = () => {
    c.home();
    if (g.kind === 'puzzle') c.open('levels', 'tactics');
    else if (!online) c.open('setup', g.kind === 'pass' ? 'pass' : 'ai');
  };
  const buttons: Action[] = [['返回', exit, 'light', 4]];
  if (online && c.net.room && !c.net.room.quickMatch)
    buttons.push(['再约战', () => c.net.operation('rematch'), 'light']);
  buttons.push([online ? '继续匹配' : next ? '下一关' : '再来一局', again, 'hot']);
  row(v, b, b.bottom - 50, buttons, 50, 7, 16);
}

export const help = [
  ['想玩哪种棋？', '挑一种棋，再选玩法。开局会演示怎么走。'],
  [
    '怎么走棋？',
    '点自己的棋，再点亮起的位置。也可以按住棋子拖过去。分不清双方时，去设置里打开高对比度。',
  ],
  ['再看一遍', '点棋盘右上角的小书，随时能看走法和例子。在线对战时，翻书和打开菜单都会继续计时。'],
  ['找人对战', '会帮你找一位真人对手。玩哪种棋、用哪套规则都随机。先看示范，再开始计时。'],
  ['掉线怎么办？', '断网后会自动重连。走棋时间用完，或掉线满 32 秒，先到哪条就按哪条结算。'],
  ['一起下棋', '点头像就能加好友或邀请对方下棋。密码房的密码要单独告诉对方。'],
  ['信箱里有什么？', '这里收公告、私信和对战邀请。公告里有补偿时，点进去就能领。'],
  ['一步破局', '在一个回合里赢下这盘棋，可以连续吃子。用了提示能得一颗星，自己解开能得两颗。'],
  [
    '怎么算分？',
    '赢一盘加 3 分，平局加 1 分。和同一个人每天只算第一盘有效对局。没走满六步就认输或超时，不计分。',
  ],
  ['别忘了领奖', '先签到领金币。完成任务后，点「领取」拿奖励。每日任务在北京时间零点更新。'],
  ['换个样子', '点一件喜欢的装扮，先看看效果。买好后在背包里换上，随时可以换回来。'],
  ['转转试试', '每天免费转一次，还能用金币多转三次。转之前可以查看奖品和中奖机会。'],
  [
    '卡住了？',
    '练习和残局的第一次提示免费。看到「视频提示」时，完整观看视频后再给提示。真人对战没有提示。',
  ],
  ['按你的习惯玩', '可以关声音、关振动，也可以减少动画。棋子分不清时，打开高对比度试试。'],
  [
    '什么时候平局？',
    '最近 32 步中同一局面出现三次，或达到 240 步，就算平局。散窑最多 600 步。上刀山联机时电脑当东家，电脑赢算平局。',
  ],
  ['我的资料', '点头像看昵称、编号和战绩。把编号告诉朋友，对方就能认出你。'],
  ['开一间房', '选好棋和玩法，朋友就能凭房号加入。密码房还要输入密码。双方都准备好才开局。'],
  ['聊两句', '在大厅可以聊天和邀请大家下棋。点好友名片能发私信，棋局里的表情只有对手看得见。'],
  ['领补偿', '点「领取补偿」收下金币。每条公告只能领一次，领完可以核对金币余额。'],
  ['摆上去看看', '点「棋盘预览」看实际效果，还能左右切换不同的棋。买好后记得点「装备」。'],
  ['我的背包', '点装扮就能换上。想换回最初的河滩石子，卸下当前棋子就行。'],
  ['同步进度', '云存档会保留每一关最高的星数。练习中的棋局、金币和房间不会随星数一起转移。'],
  ['接着下', '练习时可以悔棋。离开后，在选棋页点「接着下」。开始新的一盘会替换上次进度。'],
  ['邀请好友', '确认是你要找的人，点「约战」。选好棋和玩法发出邀请，等对方准备好就开局。'],
  ['这盘怎么玩？', '点上面的选项换玩法，棋盘和说明会跟着变。点「看演示」先学一手。'],
];
const advice = {
  setup: 0,
  levels: 7,
  rank: 8,
  rooms: 3,
  friends: 5,
  mail: 6,
  shop: 10,
  bag: 20,
  tasks: 9,
  wheel: 11,
  settings: 13,
  chat: 17,
  profile: 15,
  member: 23,
  letter: 18,
  tap: 21,
  create: 16,
  item: 19,
  variant: 24,
};
export function tips(g: Game) {
  const c = g.c;
  if (c.trial || c.pendingEntry || c.menu || c.online || c.wheel || c.net.joining || c.tap.busy)
    return;
  const key = c.page;
  if (
    (key === 'letter' && !c.selected?.official) ||
    (key === 'item' && !['皮肤', '棋盘'].includes(c.selected?.slot))
  )
    return;
  if (!Object.prototype.hasOwnProperty.call(advice, key) || c.data.helpSeen[key]) return;
  const canTry = () =>
    c.page === 'setup' &&
    c.tab === 'ai' &&
    !c.trial &&
    !g.saved &&
    !c.pendingEntry &&
    !c.online &&
    !c.net.active &&
    !c.net.recover &&
    !c.net.joining;
  const quick = canTry();
  const [title, body] = quick
    ? ['先试一盘狼羊棋？', '你来当狼，跳过一只羊就能吃掉它。也可以自己挑棋、选阵营和难度。']
    : help[advice[key]];
  const v = c.v;
  const pictures: Record<string, string | number> = {
    setup: c.tab === 'pass' ? 'rivals' : 'robot',
    create: 'rivals',
    variant: 'book',
    tasks: 8,
    wheel: 11,
    shop: 7,
    bag: 13,
    mail: 9,
    profile: 'friends11',
    settings: 10,
    levels: 'mark5',
    item: 3,
    friends: 5,
    chat: 'plane',
    rank: 6,
    member: 5,
    letter: 9,
    tap: 'book',
    rooms: 'rivals',
  };
  const b = drawer(c, title, 366, v.wide ? 252 : 260);
  const icon = Math.min(91, b.w * 0.266);
  const width = b.w - icon - 10;
  const font = width < 200 ? 14 : 16;
  const rows = reading(body, width, font);
  const mid = b.y + (b.h - 53) * 0.48;
  const bob = c.motion ? Math.sin(g.now * 3.7) * 2 : 0;
  v.image(
    pictures[key] || 'book',
    b.x + icon * 0.5,
    mid + bob,
    icon,
    icon,
    '#FFFFFF',
    bob - 10 * g.ui.pop(),
  );
  const left = b.x + icon + 9;
  rows.forEach((message, i) =>
    v.text(
      message,
      left,
      mid + (i - (rows.length - 1) / 2) * (font + 6),
      font,
      v.t.ink,
      width,
      false,
      'left',
    ),
  );

  const actions: Action[] = [
    [
      '跳过引导',
      () => {
        Object.keys(advice).forEach((id) => (c.data.helpSeen[id] = true));
        c.save.write();
        c.refresh();
      },
      'quiet',
    ],
    [
      quick ? '自己选棋' : '知道了',
      () => {
        c.data.helpSeen[key] = true;
        c.save.write();
        c.refresh();
      },
      quick ? 'light' : 'hot',
    ],
  ];
  if (quick)
    actions.push([
      '试下狼羊棋',
      () => {
        if (!canTry()) return c.refresh();
        c.data.helpSeen.setup = true;
        g.mode = 'wolf-plain';
        g.first = 0;
        g.remember();
        g.open('practice', g.mode, g.first);
      },
      'hot',
    ]);
  row(v, b, b.bottom - 49, actions, 48, 6, quick ? 15 : 16);
}
