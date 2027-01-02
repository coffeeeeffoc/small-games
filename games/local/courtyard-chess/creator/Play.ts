import { area, row, drawer, type Action } from '../../../../platforms/creator-club/src/Layout';
import { cut, clamp } from '../../../../platforms/creator-club/src/Paint';
import type { Game } from './Game';
import { actor, castIndex, position, stone, teams } from './Stones';
import { instruction, count, STOP, chant } from '../rules/game.mjs';
import { puzzles } from '../rules/problems.mjs';
import { glint, reading } from './Summer';
import { example } from '../rules/examples.mjs';
import { variant, ruleLabel } from '../rules/catalog.mjs';

const lessons = new Map<string, any[]>();
export function lesson(g: Game, bookX: number, bookY: number, preview = false) {
  const c = g.c,
    v = c.v,
    { mid, h, w, t, wide } = v,
    r = preview ? variant(g.mode) : g.rules,
    full = preview || g.details;
  if (!lessons.has(r.id)) lessons.set(r.id, example(r.id));
  const frames = lessons.get(r.id)!;
  const left = g.intro;
  const progress = full ? 1 : clamp(left / 560, 0, 1);
  const f = c.motion ? progress * progress * (3 - 2 * progress) : 1;
  const width = Math.min(w - 28, wide ? 732 : 404);
  const panelH = Math.min(h - (wide ? 24 : 38), wide ? 365 : full ? 608 : 512);
  const swing = c.motion && !full ? Math.sin(clamp((3800 - left) / 520, 0, 1) * Math.PI) * -9 : 0;
  const centerY = h * 0.5 + swing;
  const cx = bookX + (mid - bookX) * f,
    cy = bookY + (centerY - bookY) * f;
  const ww = 44 + (width - 44) * f,
    hh = 44 + (panelH - 44) * f;
  const x = cx - ww / 2,
    y = cy - hh / 2,
    bottom = y + hh;
  v.hits = [];
  if (f < 0.99) {
    const fade = Math.round(185 * f)
      .toString(16)
      .padStart(2, '0');
    v.box(-v.left, -v.top, v.screenW, v.screenH, '#281607' + fade);
    const size = Math.min(ww, hh) * (0.98 - 0.33 * f);
    v.image('book', cx, cy, size, size, '#FFFFFF', 26 * Math.sin(f * Math.PI));
    for (let i = 0; i < 4; i++) {
      const a = f * 5 + i * Math.PI * 0.5;
      glint(v, cx + Math.cos(a) * size * 0.52, cy + Math.sin(a) * size * 0.52, 3 + 5 * f);
    }
    return;
  }
  v.box(-v.left, -v.top, v.screenW, v.screenH, '#2A160BB8');
  v.panel(x, y, ww, hh, t.panel, 21);
  const infoW = wide ? ww * 0.552 : ww - 31;
  const tx = wide ? x + ww - infoW * 0.5 - 13 : cx;
  const ribbonH = wide ? 56 : 67;
  const title = r.title + ' · ' + r.label;
  const lift = Math.min(20, y - 2);
  g.ui.ribbon(
    title,
    tx,
    y + (0.5 * ribbonH - lift),
    Math.min(infoW + 7, 315),
    ribbonH,
    wide ? 20 : 22,
  );
  const top = y + ribbonH - lift + 6;
  const buttonY = bottom - (full ? 61 : 54);
  const maxBody = buttonY - top - (wide ? 5 : 112);
  let font = wide || ww < 335 ? 14 : 16;
  const blocks = () => [
    reading(r.aim, infoW, font),
    reading(ruleLabel(r.id) + ' · ' + r.how, infoW, font),
    full ? reading('比如　' + r.example, infoW - 13, font - 1) : [],
  ];
  const measure = () => {
    const [goal, how, eg] = blocks();
    return (goal.length + how.length) * (font + 5) + eg.length * (font + 4) + (full ? 23 : 12);
  };
  while (font > 12 && measure() > maxBody) font--;
  const [goal, how, eg] = blocks();
  const step = font + 5;
  const goalY = top + step * 0.5;
  goal.forEach((line, i) => v.text(line, tx, goalY + i * step, font, t.bad, infoW, true));
  const size = wide
    ? Math.min(hh - 32, ww * 0.37)
    : Math.min(ww * 0.708, buttonY - top - measure() - 10);
  const by = wide ? cy - size / 2 : top + goal.length * step + 8;
  const bx = wide ? x + 14 + (ww * 0.37 - size) * 0.5 : cx - size / 2;
  const loop = full ? g.now - g.lessonAt : (3800 - left) * 0.001;
  const clock = c.motion
    ? Math.max(0, loop) / (full ? 1.12 : Math.min(1, 3.22 / frames.length))
    : frames.length - 1;
  const at = Math.floor(clock) % frames.length;
  const age = c.motion ? clock % 1 : 1.4;
  const next = frames[at + 1]?.last;
  position(
    g,
    frames[at],
    bx,
    by,
    size,
    true,
    age,
    c.equip,
    next && (at === 0 || age > 0.46) ? next : undefined,
  );
  const gap = wide
    ? (buttonY - top - measure()) * 0.42
    : Math.max(0, (buttonY - top - size - measure()) * 0.33);
  let lineY = (wide ? top + goal.length * step + 8 : by + size) + gap + step * 0.5;
  for (const str of how) {
    v.text(str, tx - infoW * 0.5, lineY, font, t.ink, infoW, false, 'left');
    lineY += step;
  }
  if (full) {
    lineY += 9;
    v.line(tx - infoW * 0.5, lineY - 18, tx + infoW * 0.5, lineY - 18, t.line, 1);
    eg.forEach((str, i) =>
      v.text(
        str,
        tx - infoW * 0.5 + 3,
        lineY + i * (step - 1),
        font - 1,
        t.sub,
        infoW - 6,
        false,
        'left',
      ),
    );
    const actions: Action[] = [
      [
        '再演一次',
        () => {
          g.lessonAt = g.now;
          c.refresh();
        },
        'quiet',
        -1,
        '再演一次',
      ],
      [
        preview
          ? '知道了'
          : g.local
            ? '回到棋局'
            : '继续 · ' + Math.ceil(g.remaining / 1000) + ' 秒',
        () => {
          if (preview) c.menu = null;
          else g.details = false;
          c.refresh();
        },
        'hot',
        -1,
        preview ? '收起说明' : '回到棋局',
      ],
    ];
    row(v, area(tx - infoW / 2, y, infoW, hh), buttonY, actions, 50, 7, 15);
  } else {
    const span = infoW * clamp(left / 3800, 0, 1);
    v.box(tx - infoW / 2, bottom - 48, infoW, 7, t.line, 4);
    if (span > 1) v.box(tx - infoW / 2, bottom - 48, span, 7, t.accent, 4);
    if (c.motion) glint(v, tx - infoW / 2 + span, bottom - 45, 6);
    v.text(
      g.local
        ? '轻点收起 · 点右上角的书可以重看'
        : Math.ceil(left / 1000) + ' 秒后开局 · 点右上角的书可以重看',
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
        if (!g.intro) g.startSignal();
        c.refresh();
      });
  }
}
function player(g: Game, side: number, x: number, y: number, w: number, h: number) {
  const { c } = g,
    { v, net } = c,
    t = v.t,
    s = g.state;
  const p = (!g.local && net.room?.players?.[side]) || null;
  const hill = s.family === 'hill',
    eastBot = hill && side === 2 && g.kind !== 'pass';
  const active =
    s.winner === -1 &&
    (hill
      ? g.kind === 'pass'
        ? side === g.handSeat
        : !eastBot && !s.hands[side]
      : s.turn === side);
  const name = eastBot
    ? '电脑'
    : p
      ? cut(p.name, 6)
      : g.kind === 'pass'
        ? '玩家' + (side + 1)
        : side === g.side
          ? '我'
          : g.kind === 'puzzle'
            ? '对手'
            : '电脑 · ' + ['入门', '标准', '高手'][g.skill];
  const me = side === g.mine && g.kind !== 'pass';
  const color = teams[side],
    height = Math.min(h - 2, 64),
    top = y + (h - height) / 2,
    cy = top + height / 2;
  const narrow = hill && w < 269;
  const face = Math.min(height * 1.07, w * (narrow ? 0.255 : 0.206));
  const cx = x + face * 0.51 + 4;
  const role = g.rules.roles[side];
  const unit =
    role === '小鱼'
      ? ' 条'
      : role === '赶牛人'
        ? ' 人'
        : role === '小牛'
          ? ' 头'
          : role === '大炮' || role === '小炮'
            ? ' 门'
            : role === '小兵'
              ? ' 名'
              : ['wolf', 'cat', 'ant'].includes(s.family)
                ? ' 只'
                : ' 颗';
  const info =
    s.family === 'kiln'
      ? s.bank[side] + ' 颗'
      : hill
        ? s.hands[side]
          ? '已选'
          : eastBot
            ? '一起玩'
            : '选石子'
        : count(s, side) + unit + (s.reserve[side] ? '  待放 ' + s.reserve[side] : '');
  const text = name + (me && !g.local ? ' · 我' : '');
  const radius = Math.min(21, height * 0.39);
  const wave = c.motion ? Math.sin(g.now * 3.7 + side) : 0;
  const pop =
    c.motion && s.last?.side === side && g.moveTime < 0.47
      ? Math.sin((g.moveTime / 0.47) * Math.PI)
      : 0;
  v.box(x, top + 3, w, height, '#532709AE', radius);
  v.box(x, top, w, height, t.card, radius, color, 2.3);
  if (active) v.box(x + 3, top + 3, w - 6, height - 6, '', radius - 2, '#FFBE4A', 2.6);
  const tab = face * 0.95 + 7;
  v.box(x + 1, top + 1, tab, height - 2, color, radius - 1);
  v.path(
    [
      x + tab * 0.48,
      top + 1,
      x + tab + face * 0.16,
      top + 1,
      x + tab - 4,
      top + height - 1,
      x + tab * 0.48,
      top + height - 1,
    ],
    color,
  );
  const size = face * (1 + 0.09 * pop);
  v.image(
    actor(s.family, side, castIndex(c.equip['皮肤'])),
    cx,
    cy - wave * 1.25 - 5 * pop,
    size,
    size,
    '#FFFFFF',
    wave * 3 + pop * (side ? 9 : -9),
  );
  if (active) glint(v, cx + face * 0.42, top + height * 0.115, 4 + wave * 2);
  const tx = x + tab + face * 0.16 + 4,
    right = x + w;
  const token = narrow ? 0 : Math.min(42, height * 0.82);
  const space = right - tx - token - 10;
  if (!narrow)
    stone(
      v,
      s.family,
      side,
      c.equip['皮肤'],
      right - token * 0.5 - 9,
      cy,
      token,
      c.motion ? g.now : 0,
      0,
      c.data.highContrast,
    );
  if (height < 40 && !narrow) {
    v.text(text + ' · ' + role + ' ' + info, tx, cy, 15, t.ink, space, true, 'left');
  } else {
    const extra = !narrow && space > 175 && active;
    v.text(
      text,
      tx,
      cy - height * 0.17,
      narrow ? 14 : 17,
      t.ink,
      space - (extra ? 56 : 0),
      true,
      'left',
    );
    v.text(
      role + ' · ' + info,
      tx,
      cy + height * 0.189,
      narrow ? 13 : 14,
      t.sub,
      space - 1,
      false,
      'left',
    );
    if (extra) {
      const bx = tx + space - 35;
      v.box(bx - 27, cy - 12, 51, 23, color, 12);
      v.text(
        p && (p.disconnected || (side === g.mine && !net.available))
          ? '重连中'
          : hill
            ? '选石子'
            : g.input
              ? '请走棋'
              : g.bot
                ? '思考中'
                : '走棋中',
        bx - 1,
        cy,
        13,
        '#FFFADA',
        47,
        true,
      );
    }
  }
  if (active) {
    const k = clamp(g.remaining / (g.rules.seconds * 1000), 0, 1);
    const len = (w - 34) * k;
    if (len > 1) v.box(x + 17, top + height - 3, len, 3, k < 0.2 ? '#D9331F' : color, 2);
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
  const warn = n <= 5 && n > 0 && s.winner === -1 && !g.intro && !g.c.frozen;
  const flash = warn && g.c.motion && g.remaining % 1000 > 500;
  const pulse = warn && g.c.motion ? 1 + Math.sin(g.now * 12) * 0.04 : 1;
  let label =
    s.family === 'hill'
      ? g.hasHand
        ? '等大家选好'
        : g.rules.roles[g.mine] + '选石子'
      : g.kind === 'pass'
        ? '轮到' + g.rules.roles[s.turn]
        : g.bot
          ? '电脑在想'
          : g.mine === s.turn
            ? '轮到你了'
            : '对方回合';
  if (g.kind === 'puzzle') label = '一步破局';
  if (s.winner !== -1) label = s.reason;
  const opening =
    !s.ply &&
    !g.intro &&
    !g.details &&
    (g.local || (g.c.net.available && !g.c.net.room?.players.some((p) => p.disconnected))) &&
    g.now - g.started < 1.5 &&
    s.winner === -1;
  if (opening) label = s.family === 'hill' ? '开局选子' : g.rules.roles[s.turn] + '先走';
  const color = warn
    ? flash
      ? '#ED2818'
      : '#991318'
    : s.family === 'hill'
      ? teams[g.mine]
      : teams[s.turn];
  const hh = w < 161 ? 34 : 39;
  const done = s.winner !== -1;
  const size = w < 166 ? 14 : 17;
  if (warn) {
    v.box(
      x - 4,
      y - hh / 2 - 4,
      w + 8,
      hh + 8,
      flash ? '#FF523A' : '#8B1816',
      hh / 2 + 4,
      '#FFDD85',
      1.5,
    );
  }
  if (opening) {
    const age = (g.now - g.started) / 1.5;
    v.box(x - 3, y - hh / 2 - 3, w + 6, hh + 6, '#F8A72A', hh / 2 + 3);
    if (g.c.motion)
      for (const side of [-1, 1])
        glint(v, x + w / 2 + side * (w / 2 - 4), y - 10, 8 * Math.sin(age * Math.PI));
  }
  v.box(x, y - hh / 2 + 2.8, w, hh, '#56210D', hh / 2);
  v.box(x, y - hh / 2, w, hh, color, hh / 2, warn ? '#FFE257' : '#FFE78F', 2);
  v.line(x + hh * 0.55, y - hh * 0.5 + 3, x + w - hh * 0.5, y - hh * 0.5 + 3, '#FFFFFF60', 1.3);
  if (done) v.text(label, x + w / 2, y, size, '#FFFBE5', w - 16, true);
  else {
    const group = Math.min(w * 0.45, 87);
    v.text(label, x + (w - group) * 0.5 + 3, y, size, '#FFFBE4', w - group - 6, true);
    const cx = x + w - group;
    v.image(
      warn ? 'bell' : opening ? 'flag' : 16,
      cx + group * 0.16,
      y,
      group * 0.34 * pulse,
      group * 0.34 * pulse,
      '#FFFFFF',
      warn && g.c.motion ? Math.sin(g.now * 13) * 10 : 0,
    );
    v.text(
      n + ' 秒',
      cx + group * 0.612,
      y,
      (size + (warn ? 5 : 1)) * pulse,
      warn ? '#FFFFFF' : '#FFF5AC',
      group * 0.61,
      true,
    );
  }
}
// The board describes the active seat. Turn its instructions into an
// observation for the player who cannot move, including multi-action turns.
function watching(g: Game) {
  const s = g.state;
  if (s.winner !== -1) return '';
  if (s.family === 'hill') return g.hasHand ? '你选好了，等大家一起亮石子' : '';
  if (s.turn === g.mine) return '';
  const who = g.bot ? '电脑' : '对方';
  if (s.chain.length) return who + '还能接着跳';
  if (s.take) return who + '还能拿走 ' + s.take + ' 颗棋';
  if (s.reserve[s.turn]) return who + '还剩 ' + s.reserve[s.turn] + ' 颗棋没放';
  if (s.family === 'kiln') return '等' + who + '撒完这一把籽';
  if (s.family === 'cat') return who + ' · ' + instruction(s);
  return '等' + who + '走完这一步';
}
function status(g: Game, x: number, y: number, w: number) {
  const c = g.c,
    v = c.v,
    s = g.state;
  const away = g.local ? null : c.net.room?.players.find((p) => p.disconnected);
  const offline = !g.local && s.winner === -1 && (!c.net.available || away);
  const waiting = watching(g);
  const miss = !offline && g.input && g.misstep && g.now - g.misstep.at < 1.8 ? g.misstep : null;
  let label = instruction(s);
  const note = s.last?.note;
  if (waiting) label = waiting;
  else if (miss) label = miss.message;
  else if (s.family === 'hill' && s.last)
    label = s.last.reveal.join(' + ') + ' = ' + s.last.to + ' · ' + note;
  else if (g.advice) label = g.advice.from === STOP ? '建议点「结束连跳」' : '试试金色标记的位置';
  else if (s.take)
    label = s.opening ? '点金圈，拿走一颗腾个空位' : '点金圈，拿走对方 ' + s.take + ' 颗棋';
  else if (g.selected >= 0 && !s.chain.length) label = '点亮起的位置，或再点棋子取消';
  else if (g.kind === 'puzzle' && !s.last) label = puzzles[g.level - 1][0] + ' · 本轮内获胜';
  else if (note && !s.chain.length && g.moveTime < 1.2) label = note;
  else if (s.family === 'kiln') label = '第 ' + s.round + ' 盘 · ' + label;
  else if (g.input && !s.chain.length && s.family === 'wolf')
    label = s.turn ? '选一只羊，再点亮起的位置' : '选一只狼，再点亮起的位置';
  else if (g.input && !s.ply && s.mode === 'well-rows') label = '先点离井远的棋，再走到中间';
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
    else if (other && myTurn) hint = hill ? '选石子' : '请走棋';
    label = (other ? '对方掉线' : '我方掉线') + ' · ' + hint;
  }
  const live = !offline && s.winner === -1 && c.page === 'play' && !g.details && !g.intro;
  const placing = (s.family === 'mill' || s.family === 'square') && !s.take;
  const moving = placing && !s.reserve.some(Boolean);
  const transition = live && g.notice && !g.local;
  const warning = live && s.last?.warning && !miss && !g.advice && g.selected < 0;
  const song = live && s.family === 'cat' && !miss && !g.advice && !warning;
  if (song)
    label =
      s.turn === g.mine
        ? instruction(s)
        : (g.bot ? '电脑' : '对方') + '正在走第 ' + (s.verse + 1) + '/' + chant(s).length + ' 步';
  if (
    live &&
    !miss &&
    !g.advice &&
    !s.take &&
    g.selected < 0 &&
    s.family === 'horn' &&
    s.key === 'three'
  )
    label =
      '第 ' + s.round + ' 轮 · 封尖 ' + s.roundWins + '/3 · ' + (s.turn ? '牛抢底角' : '赶牛封尖');
  if (warning) label = s.last.warning;
  if (transition) label = g.notice === 'walk' ? '放完了 · 现在开始走子' : s.last.note;
  const compact = w < 238;
  const special =
    !!g.advice || s.chain.length > 0 || !!s.take || !!transition || !!warning || !!song;
  const dots = !compact && !song && waiting && label === waiting ? 27 : 0;
  const bubbleW =
    compact || song ? w : Math.min(w, Math.max(212, Math.ceil(label.length * 15.8 + 66 + dots)));
  const at = x + (w - bubbleW) * 0.5;
  const icon = compact ? (transition || moving ? 30 : 0) : 45;
  const height = compact ? 37 : 42;
  const bounce = c.motion && !compact ? Math.sin(g.now * 3.8) * 1.25 : 0;
  const bold = offline ? '#FFFDF0' : miss ? '#882411' : special ? '#743300' : v.t.ink;
  g.ui.panel(
    at,
    y - height / 2,
    bubbleW,
    height,
    offline ? '#AA321E' : miss ? '#FFE3B6' : special ? '#FFE38D' : v.t.card,
    20,
    offline ? '#FFF0BA' : miss ? '#B3441A' : v.t.edge,
  );
  if (icon) {
    const face = transition
      ? 'flag'
      : warning
        ? 'bell'
        : offline
          ? 'plane'
          : miss || g.advice
            ? 'bulb'
            : dots && g.bot
              ? 'robot'
              : actor(s.family, s.turn, castIndex(c.equip['皮肤']));
    const age = miss && c.motion ? clamp((g.now - miss.at) / 0.36, 0, 1) : 1;
    const tilt = 20 * Math.sin(age * Math.PI * 4) * (1 - age);
    if (moving && live && !miss && !g.advice && !warning)
      moveIcon(g, at + icon * 0.53, y, icon * 0.9);
    else v.image(face, at + icon * 0.48, y - 1 + bounce, icon, icon, '#FFFFFF', bounce * 3 + tilt);
  }
  if (dots)
    for (let i = 0; i < 3; i++) {
      const rise = c.motion ? Math.max(0, Math.sin(g.now * 9 - i * 1.2)) : 0;
      v.dot(at + bubbleW - 33 + 9 * i, y + 2 - 5 * rise, 2.6 + rise * 0.7, bold);
    }
  const width = bubbleW - icon - 13 - dots;
  if (song) {
    const words = chant(s);
    const cx = x + (w + icon) / 2,
      pitch = Math.min(22, (w - icon - 12) / words.length);
    for (let i = 0; i < words.length; i++) {
      const px = cx + (i - (words.length - 1) / 2) * pitch;
      if (i === s.verse) v.box(px - pitch / 2, y - 18, pitch, 18, '#AD3318', 5);
      v.text(
        words[i],
        px,
        y - 9,
        14,
        i === s.verse ? '#FFFFFF' : i < s.verse ? '#856038' : '#542307',
        pitch,
        true,
      );
    }
    v.text(label, cx, y + 9, compact ? 12 : 14, '#5E2B0B', width, true);
    return;
  }
  const parts = compact ? reading(label, width, 13) : [label];
  if (compact && parts.length === 2) {
    parts.forEach((message, i) =>
      v.text(message, x + (w + icon) * 0.5, y - 8 + i * 16, 13, bold, width, true),
    );
  } else v.text(label, x + (w - dots) / 2 + icon * 0.39, y, compact ? 13 : 15, bold, width, true);
}
function moveIcon(g: Game, x: number, y: number, d: number) {
  const v = g.c.v;
  const pulse = g.c.motion ? Math.sin(g.now * 5) * 0.05 : 0;
  const dx = d * 0.32;
  v.line(x - dx, y, x + dx, y, '#784315', d * 0.09);
  v.dot(x + dx, y, d * 0.15, '#FFF3C3', '#784315', 2);
  stone(v, g.state.family, g.state.turn, g.c.equip['皮肤'], x - dx + pulse * d, y, d * 0.54, 0, 0);
  v.path([x - d * 0.03, y - d * 0.2, x + d * 0.23, y, x - d * 0.03, y + d * 0.2], '#06735D');
}
function roundCard(g: Game) {
  const { c, state: s, notice } = g,
    v = c.v;
  const walk = notice === 'walk',
    horn = s.family === 'horn';
  const title = walk
    ? '放子结束，开始走子'
    : notice === 'repeat'
      ? '本轮重新摆棋'
      : horn
        ? '封尖成功！'
        : '这盘撒完了';
  const b = drawer(c, title, 354, 285);
  const cx = b.cx,
    cy = b.y + 41;
  const bounce = c.motion ? Math.sin(clamp(g.moveTime / 0.52, 0, 1) * Math.PI) * 6 : 0;
  if (walk) moveIcon(g, cx, cy - bounce, 96);
  else if (horn && s.key === 'three') {
    for (let i = 0; i < 3; i++) {
      const filled = i < s.roundWins;
      const x = cx + (i - 1) * 67;
      v.dot(x, cy, 27, filled ? '#FFBC42' : '#F3DEB1', '#8F5126', 2);
      v.image(
        filled ? 'medal' : 'flag',
        x,
        cy - (filled ? bounce : 0),
        49,
        49,
        filled ? '#FFFFFF' : '#A57A56A0',
      );
    }
  } else v.image('flag', cx, cy - bounce, 72, 72);
  const line1 = walk
    ? '手中已无棋子 · 选棋再点空位'
    : horn && s.key === 'three'
      ? '已封尖 ' + s.roundWins + ' / 3 次 · 还差 ' + (3 - s.roundWins) + ' 次'
      : s.last.note;
  const line2 = walk
    ? s.family === 'mill'
      ? s.key === 'fly'
        ? '沿线走，剩三子可飞到任意空点'
        : '沿线挪一步，拆开再合也能取子'
      : '横竖走一步，成方或成龙取子'
    : horn
      ? notice === 'repeat'
        ? s.key === 'three'
          ? '局面重复三次，保留已得分'
          : '这次试试换条路走'
        : '第 ' + s.round + ' 轮 · 小牛到底角仍能获胜'
      : g.rules.roles[s.turn] + '先撒';
  v.text(line1, cx, b.y + 96, 18, v.t.bad, b.w, true);
  v.text(line2, cx, b.y + 124, 15, v.t.ink, b.w, true);
  v.button(
    '继续对局',
    walk
      ? '开始走子'
      : notice === 'repeat'
        ? '重来这一轮'
        : horn
          ? '开始第 ' + s.round + ' 轮'
          : '开始下一盘',
    b.x,
    b.bottom - 51,
    b.w,
    51,
    () => g.dismissNotice(),
    'hot',
  );
}
function openRules(g: Game) {
  g.details = true;
  g.lessonAt = g.now;
  g.c.refresh();
}
function tools(g: Game, x: number, y: number, w: number) {
  const c = g.c,
    s = g.state,
    v = c.v;
  const actions: Action[] = [];
  if (s.family === 'hill') {
    // Render the actual pebbles being counted. No coin is spent here.
    const width = (w - 14) / 3;
    const size = Math.min(width * 0.235, 24);
    for (let n = 1; n <= 3; n++) {
      const id = '暗选' + n;
      const left = x + (width + 7) * (n - 1);
      const top = y + 2 + g.ui.squash(id) * 3;
      g.ui.sign(n === 2 ? 'accent' : 'light', left, top, width, 46, g.input);
      const tx = left + width / 2 + size * 0.77;
      const bright = n === 2 && g.input;
      v.text(
        n + ' 颗',
        tx,
        top + 21,
        16,
        bright ? '#FFFFE9' : '#542D11',
        width * 0.42,
        true,
        'center',
        bright ? '#07574A' : '',
      );
      for (let i = 0; i < n; i++) {
        const ox = n === 1 ? 0 : n === 2 ? i - 0.5 : i === 2 ? 0 : i - 0.5;
        const oy = n < 3 ? 0 : i === 2 ? -0.38 : 0.33;
        stone(
          v,
          'hill',
          g.mine,
          '',
          left + width * 0.275 + ox * size * 0.79,
          top + 20 + oy * size * 0.91,
          size,
          0,
          12 - i * 15,
        );
      }
      if (g.input) v.hit(id, left, y, width, 50, () => g.hand(n));
    }
  } else {
    if (g.kind === 'pass') actions.push(['再看走法', () => openRules(g), 'accent', 26]);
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
      actions.push(['结束连跳', () => g.endJump(), 'hot', -1, '收步']);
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
  const strip = wide ? Math.min(h - 26, w * 0.51) : w;
  const panelX = wide ? strip + 15 : 12,
    panelW = wide ? w - strip - 28 : w - 24;
  const { y: y0, width: headerW } = v.fitHeader(panelX, wide ? 7 : 11, panelW, 51, 180);
  const px = panelX + 24,
    bookX = panelX + headerW - 24,
    bookY = y0 + 24;
  g.ui.badge(px, bookY, 46, 'pause', g.ui.squash('暂停'));
  v.hit('暂停', px - 24, y0, 48, 49, () => c.pause());
  const sizeBook = 53 - 4 * g.ui.squash('规则示例');
  v.image(
    'book',
    bookX,
    bookY,
    sizeBook,
    sizeBook,
    '#FFFFFF',
    c.motion ? Math.sin(g.now * 2.2) * 5 : 0,
  );
  if (c.motion) glint(v, bookX - 19, bookY - 18, Math.max(0, Math.sin(g.now * 3.2)) * 6);
  v.hit('规则示例', bookX - 24, y0, 48, 49, () => openRules(g));
  const tx = panelX + headerW / 2;
  g.ui.ribbon(
    g.rules.title + ' · ' + g.rules.label,
    tx,
    bookY + 2,
    Math.min(324, headerW - 99),
    wide ? 53 : 59,
    19,
  );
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
    const compact = padding < 53;
    const barWidth = compact ? Math.min(146, w * 0.418) : 202;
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
  if (g.local && g.notice && c.page === 'play' && s.winner === -1) {
    roundCard(g);
    return;
  }
  if (g.curtain && c.page === 'play') {
    const b = drawer(c, '把手机交给' + g.rules.roles[g.handSeat], 340, 222);
    v.image(14, b.cx, b.y + 35, 59);
    v.text(
      '石子数已藏好 · ' + Math.ceil(g.remaining / 1000) + ' 秒',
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
