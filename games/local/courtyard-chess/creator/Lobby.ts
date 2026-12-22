import {
  area,
  drawer,
  header,
  row,
  screen,
  type Action,
} from '../../../../platforms/creator-club/src/Layout';
import { clamp, cut } from '../../../../platforms/creator-club/src/Paint';
import { variant, variants } from '../rules/catalog.mjs';
import type { Game } from './Game';
import { actor, castIndex, teams } from './Stones';

export function meeting(g: Game) {
  const c = g.c,
    { v, net: n } = c,
    { w, h, t, mid } = v;
  screen(c);
  const room = n.room;
  const pair = !!room?.state && room.status === 'playing';
  const quick = !!room?.quickMatch || c.page === 'matching';
  const tall = h >= 540;
  // The quick-match flag survives expiry. Only a live ticket can keep searching.
  if (room ? !n.active : !quick) {
    const b = drawer(c, quick ? '暂时没找到棋友' : '房间已关闭', 368, 214);
    const tip = quick ? '本轮匹配已结束，可以再找一次。' : '换个对手，再来一局吧。';
    v.text(tip, b.cx, b.y + 34, 16, t.sub, b.w);
    row(v, b, b.bottom - 49, [
      ['返回', () => c.home()],
      quick ? ['继续匹配', () => n.match(), 'hot'] : ['对局大厅', () => n.closeRoom(), 'hot'],
    ]);
    return;
  }
  const flipping = quick && !pair;
  const title = pair ? '匹配成功！' : quick ? '正在寻找棋友' : '好友约战';
  const box = drawer(c, title, 434, Math.min(h - 28, tall ? 505 : 353));
  const source =
    pair || !quick ? variant(room.mode) : variants[Math.floor(g.now * 4) % variants.length];
  const top = box.y,
    zone = box.h;
  const u = Math.min(1, zone / 385),
    big = zone > 379;
  const icon = Math.min(box.w * 0.31, 116 * u);
  const cy = top + zone * 0.21;
  const d = clamp((n.now - room?.tutorialAt + 2500) / 480, 0, 1);
  const pop = pair && c.motion ? (1 - d) ** 3 : 0;
  for (let side = 0; side < 2; side++) {
    const p = room?.players?.[side],
      own = p && room.you === side;
    const name = p ? cut(p.name, 7) : side === 0 ? n.name : '等待棋友';
    const cx = box.cx + (side ? 1 : -1) * box.w * (0.265 + pop * 0.15);
    const bounce = c.motion ? Math.sin(g.now * 4 + side * 2) * 3 : 0;
    const face = flipping
      ? side
        ? 'friends10'
        : 'friends11'
      : actor(source.family, side, castIndex(c.equip['皮肤']));
    v.dot(cx, cy, icon * 0.51, t.card, teams[side], 2.8);
    v.image(
      face,
      cx,
      cy + bounce,
      icon,
      icon,
      p || side === 0 ? '#FFFFFF' : '#D1AB8F94',
      bounce * 1.7,
    );
    v.text(name + (own ? ' · 我' : ''), cx, cy + icon * 0.5 + 16, 16, t.ink, box.w * 0.47, true);
    if (!quick && big)
      v.text(
        p ? (p.ready ? '已准备' : '未准备') : '等你来',
        cx,
        cy + icon * 0.5 + 39,
        14,
        p?.ready ? t.accent : t.sub,
        box.w * 0.47,
        true,
      );
  }
  v.image(23, box.cx, cy, Math.min(62, zone * 0.15));
  const line = box.bottom - (big ? 181 : zone * 0.48);
  if (quick) {
    if (flipping) {
      const label = '先抽棋种，再抽家规';
      v.text(label, box.cx, line + 11, 15, t.sub, box.w);
      v.text(source.title, box.cx, line + 42, 21, t.ink, box.w, true);
      if (big) {
        const left = Math.ceil(Math.max(0, (room?.deadline || n.now + 90000) - n.now) / 1000);
        v.text('真实玩家匹配中 · ' + left + ' 秒', box.cx, line + 81, 15, t.sub, box.w);
      }
      if (!n.joining)
        v.button(
          '取消匹配',
          '取消匹配',
          box.x,
          box.bottom - 49,
          box.w,
          49,
          () => n.operation('leave'),
          'light',
        );
    } else {
      v.text(source.title, box.cx, line + 6, 25, t.bad, box.w, true);
      v.text(source.label, box.cx, line + 39, 18, t.ink, box.w, true);
      const bottom = box.bottom - 17;
      v.text(
        '你执' + source.roles[room.you] + ' · 每手 ' + source.seconds + ' 秒',
        box.cx,
        big ? line + 84 : bottom - 17,
        16,
        t.sub,
        box.w,
        true,
      );
      const span = box.w * clamp((room.tutorialAt - n.now) / 2500, 0, 1);
      v.box(box.x, bottom, box.w, 7, t.line, 4);
      if (span > 1) v.box(box.x, bottom, span, 7, t.accent, 4);
    }
  } else {
    const mine = room.players[room.you];
    if (!big) {
      v.hits = [];
      v.box(box.x, cy + icon * 0.5 + 5, box.w, zone - (cy - top + icon * 0.5 + 5), t.panel);
    }
    const name = source.title + ' · ' + source.label;
    v.text(name, box.cx, box.bottom - (big ? 163 : 119), 18, t.ink, box.w, true);
    v.text(
      (room.locked ? '密码房 ' : '房号 ') + room.code,
      box.cx,
      box.bottom - (big ? 130 : 96),
      16,
      t.sub,
      box.w,
      true,
    );
    if (big)
      v.text(
        '你执' + source.roles[room.you] + '  ·  双方准备后开局',
        box.cx,
        box.bottom - 101,
        15,
        t.sub,
        box.w,
      );
    const actions: Action[] = [
      ['分享', () => n.share(), 'light'],
      ['约战', room.players.length === 1 ? () => c.open('friends') : null, 'accent'],
    ];
    if (room.players.length === 1 && room.visibility === 'public' && !room.locked)
      actions.push([
        '邀大厅',
        () =>
          c.confirm('发到大厅', '所有在线棋友都能看到房号。', '发出邀请', () => {
            if (n.room?.code === room.code)
              void n.send('来玩' + source.title + '吧', undefined, room.code);
          }),
      ]);
    actions.push([
      mine.ready ? '取消准备' : '准备',
      () => n.operation('ready', { ready: !mine.ready }),
      'hot',
      -1,
      '准备',
    ]);
    row(v, box, box.bottom - 51, actions, 50, 6, 15);
    v.button('退出房间', '离开', box.x, box.y - 48, 66, 46, () => c.back(), 'quiet', -1, 14);
  }
}

export function settlement(g: Game) {
  const c = g.c,
    v = c.v,
    { t } = v,
    r = c.result,
    online = !g.local;
  if (!r) return;
  const tied = g.state?.winner === 3 || r.title === '本局和棋';
  const b = drawer(c, r.title, 389, 390);
  const tall = b.h > 270;
  const size = tall ? 111 : Math.max(37, b.h - 152);
  const cy = b.y + size * 0.5 - 3;
  const seat = g.state?.winner;
  const role = g.rules.roles[seat];
  const wave = c.motion ? Math.sin(g.now * 3.7) : 0;
  if (tied || !role) {
    v.image(5, b.cx, cy, size, size, '#FFFFFF', wave * 3);
  } else {
    const portrait = actor(g.rules.family, seat, castIndex(c.equip['皮肤']));
    v.dot(b.cx, cy + size * 0.04, size * 0.43, t.card, teams[seat], 2.4);
    v.image(
      portrait,
      b.cx,
      cy - wave * size * 0.025,
      size * 0.93,
      size * 0.93,
      '#FFFFFF',
      wave * 4,
    );
    const crown = size * 0.44;
    v.image(
      15,
      b.cx + size * 0.32,
      cy - size * (0.28 + wave * 0.037),
      crown,
      crown,
      '#FFFFFF',
      -16 + wave * 3,
    );
  }
  const reason = online ? g.state?.reason : r.detail;
  const label =
    !tied && role && g.kind !== 'pass' && g.kind !== 'puzzle' ? role + '胜 · ' + reason : reason;
  const ty = cy + size * 0.5 + 15;
  v.text(label, b.cx, ty, 19, t.ink, b.w, true);
  const sub = online ? r.detail : r.record || g.rules.title + ' · ' + g.rules.label;
  v.text(sub, b.cx, ty + 27, 15, t.sub, b.w, true);
  if (r.stars && tall)
    for (let i = 0; i < 2; i++)
      v.image(12, b.cx + (i - 0.5) * 34, ty + 58, 33, 33, i < r.stars ? '#FFFFFF' : '#9D836669');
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
  [
    '人机与同机',
    '先挑棋种，再左右换家规。可选择执子和难度。传着玩时，每次落子后把设备交给下一家。',
  ],
  [
    '棋子和走线',
    '点棋子再点亮点，也可以拖动。蓝方和红方的棋子深浅不同，开启高对比度会添加不同形状。',
  ],
  ['入场教学', '点右上角小书看本局走法与动图。联机时看书或打开菜单不会暂停计时。'],
  ['在线匹配', '只匹配真人。先抽棋种，再抽家规，双方一起看完开局示范再计时。'],
  ['重连', '短暂离线自动重试，重进游戏可返回房间。走子时间或 32 秒保留期先到就结算。'],
  [
    '好友与邀请',
    '从好友页查看在线棋友，点名片添加好友或约战。房号可分享，密码房的口令请另行告知。',
  ],
  ['消息与公告', '在对局大厅聊天，信箱可读公告、私信和约战。补偿在公告里领取，每份限领一次。'],
  [
    '残局与排行',
    '每关限一回合制胜，可连续取子。提示后只记本机一星。无辅助过关可查进度、分数和速通榜。',
  ],
  ['对战积分', '胜三分，平一分。与同一玩家每天只计首场有效局。未走满六手时认输或超时不计榜。'],
  [
    '签到与任务',
    '点金币签到，完成残局或有效对局后领取日常、周常和成长奖励。每日零点按北京时间更新。',
  ],
  ['换装与背包', '在商城预览后用金币购买，背包装备。不同部位可搭配，卸下棋子皮肤即换回河滩石子。'],
  ['转盘', '每日可免费转一次，还能用金币再转三次。可查看概率、奖池和最近记录。'],
  [
    '提示和视频',
    '练习和残局首个提示免费。开启广告的版本再提示需自愿看完激励视频。真人对战没有提示。',
  ],
  ['声音和显示', '设置中可关闭音效、振动或减少动画。练习进度和装扮会保留。'],
  [
    '和局约定',
    '最近 32 手内三次同局面或达到 240 手就和棋，散窑上限 600 手。上刀山联机由电脑当东家，东家赢算和棋。',
  ],
  ['个人资料', '点头像查看自己的昵称、编号和战绩。联机档案跟随当前登录身份，请记好编号。'],
  [
    '房间和口令',
    '选好棋与家规后创建房间。邀大厅会公开房号。分享链接不带口令，双方都点准备才开局。',
  ],
  ['聊天和表情', '消息大厅可以发言、约战。点好友名片可私聊。局内表情只发给当前房间里的棋友。'],
  ['公告和补偿', '到信箱查看通知。有补偿的公告会显示可领取的金币，领取后可在余额里核对。'],
  ['试穿和搭配', '点上盘试试，可切换不同棋种看装扮效果。购买后要装备才生效，随时可以在背包更换。'],
  ['装扮收藏', '同一部位同时只能装备一款。换下皮肤即可恢复原来的河滩石子，其他装扮保持不变。'],
  [
    '棋谱同步',
    '平台云存档只同步残局星级，合并时保留各关较高的星级。本地对局、金币和联机房间不随棋谱迁移。',
  ],
  [
    '练习与续局',
    '人机练习可悔棋。离开后从选棋页接着下，新开一局会覆盖上一盘练习。同机暗选在续局时重新出。',
  ],
  ['约战名片', '核对昵称和编号，点约战，选好棋种和家规后发邀请。在房间等朋友，两人准备后开局。'],
  ['棋盘上的小书', '开局动图会缩成小书。想多看几遍就点它，局内还能看本局例子。练习中开书会暂停。'],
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
  if (c.trial || c.pendingEntry || c.online || c.wheel || c.net.joining || c.tap.busy) return;
  const key = c.page;
  if (
    (key === 'letter' && !c.selected?.official) ||
    (key === 'item' && !['皮肤', '棋盘'].includes(c.selected?.slot))
  )
    return;
  if (!Object.prototype.hasOwnProperty.call(advice, key) || c.data.helpSeen[key]) return;
  const [title, body] = help[advice[key]];
  const b = drawer(c, title, 358, 246),
    v = c.v;
  v.paragraph(body, b.x + 4, b.y + 16, b.w - 8, 16, 5, v.t.ink);
  row(v, b, b.bottom - 49, [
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
      '知道了',
      () => {
        c.data.helpSeen[key] = true;
        c.save.write();
        c.refresh();
      },
      'hot',
    ],
  ]);
}
