import { area, row, drawer, type Action } from '../../../../platforms/creator-club/src/Layout';
import { cut, clamp } from '../../../../platforms/creator-club/src/Paint';
import type { Game } from './Game';
import { actor, castIndex, position, stone, teams } from './Stones';
import { instruction, count, STOP } from '../rules/game.mjs';
import { puzzles } from '../rules/problems.mjs';
import { example } from '../rules/examples.mjs';

const lessons = new Map<string, any[]>();
function lesson(g: Game, bookX: number, bookY: number) {
  const c = g.c,
    v = c.v,
    { mid, h, w, t } = v,
    r = g.rules,
    full = g.details;
  if (!lessons.has(r.id)) lessons.set(r.id, example(r.id));
  const frames = lessons.get(r.id)!;
  const left = g.intro;
  const progress = full ? 1 : clamp(left / 560, 0, 1);
  const f = c.motion ? progress * progress * (3 - 2 * progress) : 1;
  const sideBySide = v.wide;
  const width = Math.min(w - 28, sideBySide ? 697 : 394);
  const panelH = Math.min(h - 20, sideBySide ? 366 : full ? 615 : 511);
  const centerY =
    h / 2 + (c.motion && !full ? Math.sin(clamp((3800 - left) / 550, 0, 1) * Math.PI) * -11 : 0);
  const cx = bookX + (mid - bookX) * f,
    cy = bookY + (centerY - bookY) * f;
  const ww = 44 + (width - 44) * f,
    hh = 44 + (panelH - 44) * f;
  const x = cx - ww / 2,
    y = cy - hh / 2;
  v.hits = [];
  if (f > 0.04) v.box(-v.left, -v.top, v.screenW, v.screenH, '#23170FC4');
  v.panel(x, y, ww, hh, t.panel);
  if (f < 0.75) {
    v.image(26, cx, cy, Math.min(hh, ww) * 0.72);
    return;
  }
  const horizontal = sideBySide;
  const infoW = horizontal ? ww * 0.54 : ww - 32;
  const tx = horizontal ? x + ww * 0.694 : cx;
  const bottom = y + hh;
  const size = horizontal
    ? Math.min(hh - 31, ww * 0.35)
    : Math.min(ww * 0.71, hh - (full ? 287 : 205));
  const by = horizontal ? cy - size / 2 : y + 90;
  const bx = horizontal ? x + 15 + (ww * 0.37 - size) / 2 : cx - size / 2;
  if (f < 0.99) {
    v.image(26, cx, cy, Math.min(hh, ww) * 0.6);
    return;
  }
  const titleY = y + 30;
  v.text(r.title + ' · ' + r.label, tx, titleY, 20, t.ink, infoW, true);
  v.paragraph(r.aim, tx, titleY + 31, infoW, 15, 2, t.bad, true);
  const loop = full ? g.now - g.lessonAt : (3800 - left) * 0.001;
  const clock = c.motion
    ? Math.max(0, loop) / (full ? 1.12 : Math.min(1, 3.22 / frames.length))
    : frames.length - 1;
  const at = Math.floor(clock) % frames.length;
  position(g, frames[at], bx, by, size, true, c.motion ? clock % 1 : 1.4);
  const howY = horizontal ? y + 101 : by + size + 22;
  const small = infoW < 300 || hh < 510;
  v.paragraph(r.how, tx, howY, infoW, small ? 14 : 16, 4, t.ink, true);
  const buttonY = bottom - 60;
  if (full) {
    const exampleY = Math.min(buttonY - 50, howY + (small ? 79 : 90));
    v.paragraph('举例 · ' + r.example, tx, exampleY, infoW, 14, 3, t.sub, true);
  }
  if (horizontal && panelH < 310 && full) {
    v.box(tx - infoW / 2, y + 80, infoW, hh - 145, t.panel, 5);
    v.paragraph(r.how + '  ' + r.example, tx, y + 88, infoW, 14, 6, t.ink, true);
  }
  if (full) {
    const actions: Action[] = [
      [
        '再演一次',
        () => {
          g.lessonAt = g.now;
          c.refresh();
        },
        'quiet',
      ],
    ];
    actions.push([
      g.local ? '回到棋局' : '继续 · ' + Math.ceil(g.remaining / 1000) + ' 秒',
      () => {
        g.details = false;
        c.refresh();
      },
      'hot',
    ]);
    row(v, area(tx - infoW / 2, y, infoW, hh), buttonY, actions, 50, 7, 15);
  } else {
    const span = infoW * clamp(left / 3800, 0, 1);
    v.box(tx - infoW / 2, bottom - 49, infoW, 6, t.line, 3);
    if (span > 1) v.box(tx - infoW / 2, bottom - 49, span, 6, t.accent, 3);
    v.text(
      g.local
        ? '轻点收起 · 书签可重看'
        : '开局还有 ' + Math.ceil(left / 1000) + ' 秒 · 稍后点书签重看',
      tx,
      bottom - 23,
      14,
      t.sub,
      infoW,
      true,
    );
    if (g.local)
      v.hit('收起教学', x, y, ww, hh, () => {
        g.intro = c.motion ? Math.min(550, g.intro) : 0;
        c.refresh();
      });
  }
}
function player(g: Game, side: number, x: number, y: number, w: number, h: number) {
  const c = g.c,
    { v, net } = c,
    { t } = v,
    s = g.state;
  const p = !g.local && net.room?.players[side];
  const hill = s.family === 'hill',
    eastBot = hill && side === 2 && g.kind !== 'pass';
  const active =
    s.winner === -1 &&
    (hill
      ? g.kind === 'pass'
        ? side === g.handSeat
        : !eastBot && !s.hands[side]
      : side === s.turn);
  const name = eastBot
    ? '电脑'
    : p
      ? cut(p.name, 6)
      : g.kind === 'pass'
        ? '玩家' + (side + 1)
        : side === g.side
          ? '我'
          : g.kind === 'puzzle'
            ? '守方'
            : ['入门棋伴', '街坊好手', '院里棋王'][g.skill];
  const me = side === g.mine && g.kind !== 'pass';
  const color = teams[side];
  const height = Math.min(h - 2, 64),
    top = y + (h - height) / 2;
  const face = Math.min(height - 3, w * 0.21),
    cx = x + face * 0.56 + 5;
  v.panel(
    x,
    top,
    w,
    height,
    active ? t.card : t.panel,
    Math.min(24, height * 0.4),
    active ? color : t.edge,
  );
  const breath = c.motion ? Math.sin(g.now * 3 + side) : 0;
  v.image(
    actor(s.family, side, castIndex(c.equip['皮肤'])),
    cx,
    y + h / 2 - breath * 1.3,
    face,
    face,
    '#FFFFFF',
    breath * 3,
  );
  const tx = cx + face * 0.55 + 5,
    room = x + w - tx - 6;
  const text = name + (me && !g.local ? ' · 我' : '');
  const role = g.rules.roles[side];
  const info =
    s.family === 'kiln'
      ? s.bank[side] + ' 颗'
      : hill
        ? s.hands[side]
          ? '已选'
          : eastBot
            ? '补位'
            : '暗选'
        : count(s, side) + ' 子' + (s.reserve[side] ? '  手中 ' + s.reserve[side] : '');
  const mini = height < 43,
    narrow = hill && w < 252;
  if (narrow) {
    v.text(text, tx, top + height * 0.31, 14, t.ink, room, true, 'left');
    v.text(role + ' · ' + info, tx, top + height * 0.72, 13, t.sub, room, false, 'left');
  } else {
    const px = x + w - 26;
    if (mini)
      v.text(
        text + ' · ' + role + ' ' + info,
        tx,
        top + height / 2,
        14,
        t.ink,
        room - 52,
        true,
        'left',
      );
    else {
      v.text(text, tx, top + height * 0.305, 16, t.ink, room - 46, true, 'left');
      v.text(role + ' · ' + info, tx, top + height * 0.725, 14, t.sub, room - 39, false, 'left');
    }
    stone(
      v,
      s.family,
      side,
      c.equip['皮肤'],
      px,
      top + height / 2,
      Math.min(height * 0.88, 40),
      c.motion ? g.now : 0,
      0,
      c.data.highContrast,
    );
  }
  if (active) {
    const r = clamp(g.remaining / (g.rules.seconds * 1000), 0, 1);
    v.box(x + 18, top + height - 4, (w - 36) * r, 4, r < 0.22 ? '#E14421' : color, 2);
  }
}
function opponents(g: Game, side: number, x: number, y: number, w: number, h: number) {
  if (g.state.family !== 'hill') return player(g, side, x, y, w, h);
  const half = (w - 6) / 2;
  player(g, side, x, y, half, h);
  player(g, 2, x + half + 6, y, half, h);
}
function clock(g: Game, x: number, y: number, w: number) {
  const v = g.c.v,
    s = g.state;
  const n = Math.ceil(g.remaining / 1000);
  const warn = n <= 5;
  const pulse = warn && g.c.motion ? 1 + Math.sin(g.now * 12) * 0.04 : 1;
  let label =
    s.family === 'hill'
      ? g.hasHand
        ? '等对方亮手'
        : g.rules.roles[g.mine] + '选子'
      : g.kind === 'pass'
        ? g.rules.roles[s.turn] + '行动'
        : g.bot
          ? '对手思考'
          : g.mine === s.turn
            ? '轮到你了'
            : '对方回合';
  if (g.kind === 'puzzle') label = '一步破局';
  if (s.winner !== -1) label = s.reason;
  const color = warn ? '#AC311E' : s.family === 'hill' ? teams[g.mine] : teams[s.turn];
  v.box(x, y - 19, w, 38, color, 18, '#FFF6D2', 1.8);
  v.text(label, x + w * 0.4, y, 16, '#FFF4DB', w * 0.66, true);
  if (s.winner === -1) {
    v.image(16, x + w * 0.75 - 6, y, 27 * pulse);
    v.text(n + 's', x + w * 0.864, y, 17 * pulse, '#FFFFFF', w * 0.22, true);
  }
}
function status(g: Game, x: number, y: number, w: number) {
  const c = g.c,
    v = c.v,
    s = g.state;
  const away = g.local ? null : c.net.room?.players.find((p) => p.disconnected);
  const offline = !g.local && (!c.net.available || away);
  let label = instruction(s);
  const note = s.last?.note;
  if (s.family === 'hill' && s.last)
    label = s.last.reveal.join(' + ') + ' = ' + s.last.to + ' · ' + note;
  else if (g.local && g.kind === 'puzzle' && !s.last)
    label = puzzles[g.level - 1][0] + ' · 本轮内获胜';
  else if (note && g.moveTime < 1.8) label = note;
  else if (g.advice) label = g.advice.from === STOP ? '这一手建议收步' : '试试金色标记的位置';
  else if (s.family === 'kiln') label = '第 ' + s.round + ' 盘 · ' + label;
  else if (g.selected >= 0 && !s.chain.length) label = '点亮点落子 · 再点棋子取消';
  else if (!g.local && s.turn !== g.mine && s.family !== 'hill') label = '等对方走完这手';
  if (c.page === 'pause') label = g.local ? '棋局已暂停' : '联机倒计时继续';
  if (g.intro || g.details) label = '点右上角的小书可以重看走法';
  if (s.winner !== -1) label = '对局结束';
  else if (offline) {
    const other = c.net.available && away?.id !== c.net.owner;
    const room = c.net.room;
    const started = room?.startedAt || 0;
    // The server caps reconnectUntil at the current turn deadline. The turn
    // clock already shows that time. Only count down a shorter connection lease.
    const grace =
      (other && away?.reconnectUntil) || Math.max(started, room?.serverNow || 0) + 32000;
    const turnEnd = started + s.until;
    const secs = Math.ceil((grace - c.net.now) / 1000);
    const hill = s.family === 'hill';
    const myTurn = hill ? !g.hasHand : s.turn === g.mine;
    let hint = other ? '等待重连' : '正在重连';
    if (secs <= 0 || g.remaining <= 0) hint = '等待同步';
    else if (grace < turnEnd) hint = '重连剩 ' + secs + ' 秒';
    else if (other && myTurn) hint = hill ? '请选子' : '请走棋';
    label = (other ? '对方掉线' : '我方掉线') + ' · ' + hint;
  }
  v.box(x, y - 17, w, 34, offline ? '#A02F17' : '#452616E6', 16, '#FAD298', 1.2);
  v.text(label, x + w / 2, y, 15, '#FFF8DE', w - 16, true);
}
function tools(g: Game, x: number, y: number, w: number) {
  const c = g.c,
    s = g.state,
    v = c.v;
  const actions: Action[] = [];
  if (s.family === 'hill') {
    for (let i = 1; i <= 3; i++)
      actions.push([
        i + ' 颗',
        g.input ? () => g.hand(i) : null,
        i === 2 ? 'accent' : 'light',
        8,
        '暗选' + i,
      ]);
  } else {
    if (g.local && g.kind !== 'pass')
      actions.push([
        g.videoHint ? '视频提示' : '提示',
        g.input ? () => g.hint() : null,
        'light',
        12,
      ]);
    if (g.kind === 'practice')
      actions.push(['悔棋', g.canUndo() ? () => g.undo() : null, 'light', -1]);
    if (!g.local) actions.push(['表情', () => c.go('emotes'), 'light', 20]);
    if (g.moves.some((m) => m.from === STOP) && g.input)
      actions.push(['收步', () => g.endJump(), 'hot', -1]);
    else if (g.kind === 'puzzle') actions.push(['重试', () => g.restart(), 'accent']);
    else if (g.local)
      actions.push([
        '棋盘',
        () => {
          c.go('pause');
          c.open('bag', '棋盘');
        },
        'light',
        3,
      ]);
    else actions.push(['认输', () => c.home(), 'quiet']);
  }
  row(v, area(x, y, w, 51), y, actions, 50, 7, 15);
}
export function playPage(g: Game) {
  const c = g.c,
    v = c.v,
    { w, h, t, wide, mid } = v,
    s = g.state;
  if (!s) return;
  const y0 = wide ? 7 : 11;
  const strip = wide ? Math.min(h - 26, w * 0.51) : w;
  const panelX = wide ? strip + 15 : 12,
    panelW = wide ? w - strip - 28 : w - 24;
  const px = panelX + 24,
    bookX = panelX + panelW - 24,
    bookY = y0 + 24;
  v.pause(px, bookY, 48, () => c.pause());
  v.panel(bookX - 22, y0 + 2, 44, 43, t.card, 16);
  v.image(26, bookX, bookY, 41, 41, '#FFFFFF', c.motion ? Math.sin(g.now * 2.2) * 4 : 0);
  v.hit('规则示例', bookX - 24, y0, 48, 49, () => {
    g.details = true;
    g.lessonAt = g.now;
    c.refresh();
  });
  const tx = panelX + panelW / 2;
  v.box(px + 30, y0, panelW - 108, 49, '#FFF4DDF4', 18, '#844821', 1.6);
  v.text(g.rules.title, tx, y0 + 15, 19, '#572912', panelW - 115, true);
  v.text(g.rules.label, tx, y0 + 36, 13, '#75411A', panelW - 114, true);
  const size = wide ? strip : Math.min(w - 16, h - 285);
  const padding = wide ? 0 : (h - size - 285) / 2;
  const by = wide ? (h - size) / 2 : 130 + padding;
  const bx = wide ? 7 : mid - size / 2;
  const shake =
    c.motion && s.last?.removed.length && g.moveTime < 0.4
      ? Math.sin(g.moveTime * 96) * 2.4 * (1 - g.moveTime / 0.4)
      : 0;
  position(g, s, bx + shake, by, size);
  const upper = 1 - (g.side || 0),
    lower = 1 - upper;
  if (wide) {
    const gap = h - 62 - 95;
    const ph = clamp((gap - 47) / 2, 38, 67);
    const extra = (gap - ph * 2 - 47) / 2;
    const base = 62 + extra;
    opponents(g, upper, panelX, base, panelW, ph);
    clock(g, tx - Math.min(97, panelW / 2), base + ph + 23, Math.min(194, panelW));
    player(g, lower, panelX, base + ph + 47, panelW, ph);
    status(g, panelX, h - 77, panelW);
    tools(g, panelX, h - 53, panelW);
  } else {
    const ph = clamp(padding + 45, 45, 66);
    const compact = padding < 49;
    const barWidth = compact ? Math.min(146, w * 0.43) : 193;
    if (compact) {
      opponents(g, upper, 14, by - 57, w - 28, 46);
      player(g, lower, 14, by + size + 7, w - 28, 46);
      clock(g, 12, h - 82, barWidth);
      status(g, 18 + barWidth, h - 82, w - 30 - barWidth);
    } else {
      opponents(g, upper, 16, by - ph - 15, w - 32, ph);
      clock(g, mid - barWidth / 2, (by - ph - 15 + 60) / 2, barWidth);
      player(g, lower, 16, by + size + 14, w - 32, ph);
      status(g, 16, (by + size + ph + 14 + h - 67) / 2, w - 32);
    }
    tools(g, 14, h - 57, w - 28);
  }
  if (g.curtain && c.page === 'play') {
    const b = drawer(c, '把手机交给' + g.rules.roles[g.handSeat], 340, 222);
    v.image(14, b.cx, b.y + 35, 59);
    v.text(
      '上一手已藏好 · ' + Math.ceil(g.remaining / 1000) + ' 秒',
      b.cx,
      b.y + 80,
      16,
      t.sub,
      b.w,
    );
    v.button(
      '接过手机',
      '轮到我了',
      b.x,
      b.bottom - 48,
      b.w,
      48,
      () => {
        g.curtain = false;
        c.refresh();
      },
      'hot',
    );
  }
  if ((g.intro > 0 || g.details) && c.page === 'play') {
    lesson(g, bookX, bookY);
    if (!g.local && (!c.net.available || c.net.room?.players.some((p) => p.disconnected)))
      status(g, 14, 20, w - 28);
  }
}
