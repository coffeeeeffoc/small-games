import { families, variant } from '../rules/catalog.mjs';
import { puzzles } from '../rules/problems.mjs';
import { Rect, Size, SpriteFrame } from 'cc';
import { area, type Action, type Box } from '../../../../platforms/creator-club/src/Layout';
import { clamp, lines, type Paint, type Point } from '../../../../platforms/creator-club/src/Paint';
import { host } from '../../../../platforms/creator-club/src/Host';
import type { Game } from './Game';

const letters = [
  '和电脑下',
  '找人对战',
  '两人轮流',
  '回到棋局',
  '开始下棋',
  '再来一局',
  '继续匹配',
  '下一关',
];
const mascots = ['robot', 'rivals', 'book', 'plane', 'clash', 'medal'];
const signs = ['orange', 'jade', 'biscuit', 'ribbon'];

const tools = [
  'bulb',
  'undo',
  'replay',
  'begin',
  'speaker',
  'vibrate',
  'snail',
  'contrast',
  'flag',
  'giveup',
  'leave',
  'stamp',
  'movie',
  'bell',
  'pencil',
  'sun',
];
// Use stable action ids so changing a price or a label does not change its art.
const actionIcons: Record<string, string | number> = {
  提示: 'bulb',
  视频提示: 'movie',
  悔棋: 'undo',
  撤销一步: 'undo',
  重试: 'replay',
  再演一次: 'replay',
  重新开始: 'replay',
  继续游戏: 'begin',
  返回首页: 4,
  认输: 'giveup',
  退出房间: 'giveup',
  玩法帮助: 'book',
  设置: 10,
  任务列表: 24,
  查看转盘记录: 'pencil',
  人机对战: 'robot',
  约战: 'rivals',
  领取补偿: 25,
  补偿已领取: 'stamp',
  换昵称: 'pencil',
  改昵称: 'pencil',
  转动: 'mark14',
  预览场景: 'sun',
  试听: 'speaker',
  分享关卡: 'plane',
  退出好友房: 'leave',
  发送: 'plane',
  分享: 'plane',
  离开: 'leave',
  取消准备: 'undo',
  再看走法: 'book',
  准备: 'begin',
};
// One texture per sheet. Create the individual frames once, in the same lifetime
// and ownership as the other frames in Paint.
function unpack(v: Paint, name: string, labels: string[], cols: number, heights?: number[]) {
  const texture = v.frames[name].texture;
  const w = texture.width / cols,
    dy = texture.height / Math.ceil(labels.length / cols);
  labels.forEach((label, i) => {
    const h = heights?.[i] ?? dy;
    const frame = new SpriteFrame();
    frame.reset({
      texture,
      rect: new Rect((i % cols) * w, Math.floor(i / cols) * dy, w, h),
      originalSize: new Size(w, h),
    });
    v.frames[label] = frame;
  });
}

export function glint(v: Paint, x: number, y: number, r: number, fill = '#FFF4AC') {
  if (r < 0.7) return;
  const a = r * 0.25;
  v.path(
    [
      x,
      y - r,
      x + a,
      y - a,
      x + r * 0.85,
      y,
      x + a,
      y + a,
      x,
      y + r,
      x - a,
      y + a,
      x - r * 0.85,
      y,
      x - a,
      y - a,
    ],
    fill,
    '#FFFEE6',
    0.9,
  );
}

// Keep punctuation and numbers together in the short notes around the board.
export function reading(value: string, width: number, font: number) {
  const max = width / (font * 1.035);
  const rows = lines(value, max, 36);
  for (let i = 1; i < rows.length; i++) {
    if (/^[。！、，：；？）》」]/.test(rows[i])) {
      rows[i - 1] += rows[i][0];
      rows[i] = rows[i].slice(1);
    }
    const prev = rows[i - 1];
    if (/[「（]$/.test(prev) || (/\d$/.test(prev) && /^\d/.test(rows[i]))) {
      rows[i - 1] = prev.slice(0, -1);
      rows[i] = prev.slice(-1) + rows[i];
    }
  }
  // Prefer the end of a phrase to a nearly empty final line. Keep the
  // already measured line count, so the buttons never move out of the card.
  if (rows.length > 1) {
    const i = rows.length - 1,
      tail = rows[i],
      head = rows[i - 1];
    if (tail.length > 0 && tail.length < max * 0.42) {
      const phrase =
        Math.max(head.lastIndexOf('。'), head.lastIndexOf('，'), head.lastIndexOf('！')) + 1;
      const cut =
        phrase >= max * 0.37 && phrase < head.length - 1
          ? phrase
          : Math.floor((tail.length + head.length) / 2);
      if (
        !/^[。！、，：；？）》」]/.test(head.slice(cut)) &&
        !/\d$/.test(head.slice(0, cut)) &&
        cut < head.length &&
        head.length - cut + tail.length <= max
      ) {
        rows[i - 1] = head.slice(0, cut);
        rows[i] = head.slice(cut) + tail;
      }
    }
  }
  return rows.filter(Boolean);
}

// Decorative motion runs on the presentation clock. No layout hit area,
// turn timer, legal move or network deadline follows its offsets.
export class Summer {
  private g: Game;
  private page = '';
  private since = 0;
  private touched = { id: '', time: -1, x: 0, y: 0 };
  private toast = '';
  private toastAt = 0;
  private toastUntil = 0;
  private toastPage = '';
  private paintingNotice = false;

  constructor(g: Game) {
    this.g = g;
    const v = g.c.v;
    unpack(v, 'tools', tools, 4);
    unpack(v, 'signs', signs, 1, [167, 169, 146, 142]);
    unpack(v, 'mascots', mascots, 3);
    unpack(
      v,
      'letters',
      letters.map((_, i) => 'call' + i),
      2,
    );
    unpack(
      v,
      'marks',
      Array.from({ length: 16 }, (_, i) => 'mark' + i),
      4,
    );
  }
  get elapsed() {
    const g = this.g;
    if (this.page !== g.c.page) {
      this.page = g.c.page;
      this.since = g.now;
    }
    return g.c.motion ? g.now - this.since : 10;
  }
  // A damped return instead of moving or delaying the clickable rectangle.
  pop(delay = 0) {
    const t = clamp((this.elapsed - delay) / 0.34, 0, 1);
    return (1 - t) ** 2 * Math.cos(6 * t);
  }
  step() {
    const g = this.g;
    if (
      g.c.motion &&
      (this.elapsed < 0.65 || g.now - this.touched.time < 0.32 || g.now - this.toastAt < 0.37)
    )
      g.c.refresh();
  }
  tap(id: string, p: Point) {
    if (this.g.c.motion) this.touched = { id, ...p, time: this.g.now };
  }
  finish() {
    const { c, now } = this.g,
      v = c.v;
    if (!this.paintingNotice) this.toast = '';
    this.paintingNotice = false;
    const t = (now - this.touched.time) / 0.31;
    if (!c.motion || t >= 1 || t < 0) return;
    const { x, y } = this.touched;
    for (let i = 0; i < 5; i++) {
      const a = i * 1.257 + 0.32,
        d = (20 + 21 * Math.sqrt(t)) * (1 + (i % 2) * 0.24);
      glint(
        v,
        x + Math.sin(a) * d,
        y + Math.cos(a) * d - 12 * t + t * t * 15,
        (1 - t) * [6, 4, 7, 4, 5][i],
        i % 2 ? '#FFD532' : '#FFFBE2',
      );
    }
  }
  squash(id: string) {
    if (this.g.c.v.pressed === id) return 1;
    if (!this.g.c.motion || this.touched.id !== id) return 0;
    const t = clamp((this.g.now - this.touched.time) / 0.24, 0, 1);
    return Math.cos(t * 8) * (1 - t) ** 2;
  }
  panel(x: number, y: number, w: number, h: number, fill?: string, r?: number, stroke?: string) {
    const v = this.g.c.v,
      t = v.t;
    const radius = Math.min(r ?? 20, h / 2, w / 2);
    const large = h >= 105 && w >= 180;
    v.box(x, y + (large ? 4 : 2.7), w, h, t.edge, radius);
    v.box(x, y, w, h, fill || t.panel, radius, stroke || t.edge, large ? 2.5 : 1.8);
    if (large) {
      v.box(x + 3.6, y + 3.6, w - 7.2, h - 7.2, '', radius - 2.3, '#FFF9DBB3', 3);
      v.box(x + 6.3, y + 6.3, w - 12.6, h - 12.6, '', radius - 4, t.line, 1.25);
    } else if (w > 56 && h > 24) {
      v.line(x + radius, y + 3, x + w - radius, y + 3, '#FFFFFF81', 1.6);
      v.line(x + radius, y + h - 2.8, x + w - radius, y + h - 2.8, '#C877304C', 2.5);
    }
  }
  ribbon(label: string, x: number, y: number, width: number, height: number, size = 22) {
    const { c, now } = this.g,
      v = c.v;
    v.image('ribbon', x, y, width, height);
    v.text(label, x, y - height * 0.065, size, '#FFF8CE', width * 0.755, true, 'center', '#90270F');
    if (c.motion && width > 148)
      glint(v, x - width * 0.332, y - height * 0.31, 2.6 + Math.cos(now * 2.6) * 2.5);
  }
  drawer(title: string, b: Box) {
    const v = this.g.c.v;
    v.panel(b.x, b.y, b.w, b.h, v.t.panel, 21);
    const lift = Math.min(21, Math.max(b.y - 3, 0));
    const height = 52 + lift * 0.77;
    const w = Math.min(b.w - 6, Math.max(204, Math.min(325, b.w * 0.81), title.length * 27 + 24));
    this.ribbon(title, b.cx, b.y + height / 2 - lift + this.pop() * 5, w, height, 23);
  }
  sign(kind: string, x: number, y: number, w: number, h: number, enabled = true, tilt = 0) {
    const c = this.g.c,
      v = c.v;
    const accent = c.equip['主题色'];
    const custom = kind === 'hot' && (accent === 'sea-glass' || accent === 'sakura');
    const id =
      custom || !enabled
        ? 'biscuit'
        : kind === 'hot'
          ? 'orange'
          : kind === 'accent'
            ? 'jade'
            : 'biscuit';
    const tint = !enabled
      ? '#B9B1A2'
      : custom
        ? accent === 'sea-glass'
          ? '#78FFDC'
          : '#FF94A9'
        : kind === 'quiet'
          ? '#F1E8D4'
          : '#FFFFFF';
    const leaf = id !== 'biscuit' ? h * 0.17 : 0;
    v.image(id, x + w * 0.5, y + h * 0.5 - leaf * 0.5, w, h + leaf, tint, tilt);
  }
  lettering(label: string, x: number, y: number, w: number, angle = 0) {
    const v = this.g.c.v;
    const index = letters.indexOf(label);
    if (index < 0) return false;
    v.image('call' + index, x, y, w, (w * 82) / 256, '#FFFFFF', angle);
    // Include the actual hand-lettered words in the accessibility/test transcript.
    v.words.push(label);
    return true;
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    click: (() => void) | null,
    kind = 'light',
    icon = -1,
    size = 16,
  ) {
    const v = this.g.c.v;
    const held = this.squash(id);
    const top = y + Math.max(1, h * 0.034) + 3.5 * held;
    const bh = h - 3 - 3.6 * held;
    const bw = w * (1 - 0.036 * held);
    const cx = x + w / 2,
      cy = top + bh * 0.451;
    const hot = !!click && kind === 'hot',
      green = !!click && kind === 'accent';
    this.sign(kind, cx - bw / 2, top, bw, bh, !!click);
    if (hot && w > 84 && this.lettering(label, cx, cy, Math.min(w - 15, bh * 2.33), held * 3))
      return;
    // The room uses one stable hit id for Ready and Undo ready.
    const key = Object.prototype.hasOwnProperty.call(actionIcons, label) ? label : id;
    const symbol =
      bw >= Math.max(81, 48 + String(label).length * 13) &&
      Object.prototype.hasOwnProperty.call(actionIcons, key)
        ? actionIcons[key]
        : icon;
    const iw = symbol === -1 ? 0 : Math.min(bh * 0.87, label ? bw * 0.29 : bw * 0.82, 46);
    const room = bw - iw - (bw < 78 ? 8 : 13);
    const tx = cx + iw * 0.49;
    const font = hot && bw > 136 ? Math.max(size, 18) : size;
    const inset = Math.max(8, (bw - Math.min(room, String(label).length * font) - iw - 6) / 2);
    if (iw)
      v.image(
        symbol,
        label ? cx - bw / 2 + inset + iw / 2 : cx,
        cy,
        iw,
        iw,
        click ? '#FFFFFF' : '#BFAF96',
        -4 * held,
      );
    if (label) {
      const fg = hot || green ? '#FFFDE7' : click ? '#5C2D12' : '#644D39';
      v.text(
        label,
        tx,
        cy,
        font,
        fg,
        room,
        true,
        'center',
        hot ? '#8C3410' : green ? '#05534D' : '',
      );
    }
  }
  badge(x: number, y: number, size: number, icon: string | number, held = 0) {
    const v = this.g.c.v;
    const r = size * 0.47;
    v.dot(x, y + 2.6, r, '#7C371A');
    v.dot(x, y + held * 2, r, '#FFCC68', '#723816', 2);
    v.dot(x, y + held * 2 - 1, r - 2.5, '#FFF1C5', '#FFFCE0', 1.4);
    if (icon === 'back') {
      const t = y - 1 + held * 2;
      v.path(
        [x + 7, t - 10, x - 1, t - 10, x - 11, t, x - 1, t + 10, x + 7, t + 10, x - 2, t],
        '#89451B',
      );
    } else if (icon === 'pause') {
      for (const i of [-1, 1])
        v.box(x + i * r * 0.23 - 3, y + held * 2 - 10, 6, 18, '#89451B', 2.4);
    } else v.image(icon, x, y + held * 2, size * 0.95, size * 0.95, '#FFFFFF', held * -6);
  }
  level(box: Box, level: number, available: boolean, stars: number) {
    const g = this.g,
      c = g.c,
      v = c.v,
      { t } = v;
    const id = '关卡' + level;
    const { x, w, h, cx } = box;
    const y = box.y + this.squash(id) * 3;
    const game = variant(puzzles[level - 1][1] as string);
    const index = families.findIndex((f) => f.id === game.family);
    const active = available && c.level === level;
    const ink = active ? '#6B2D0B' : t.ink;
    const tall = h >= 99;
    this.panel(
      x,
      y,
      w,
      h - 4,
      active ? '#FFDC6D' : available ? t.card : t.soft,
      14,
      available ? t.edge : t.line,
    );
    const size = Math.min(w * 0.84, h * (tall ? 0.44 : 0.53));
    const cy = y + h * (tall ? 0.412 : 0.3);
    const number = '' + level;
    const key = 'mark' + index;
    v.image(
      key,
      cx,
      cy,
      size,
      size,
      available ? '#FFFFFF' : '#D4C5ADC8',
      -this.pop(level * 0.014) * 10,
    );
    const r = Math.min(13, w * 0.153, h * 0.144);
    v.dot(x + r + 1, y + r + 1, r, available ? '#B13814' : t.edge, '#FFF3C6', 1.2);
    v.text(number, x + r + 1, y + r + 1, 13, '#FFF6D8', r * 1.9, true);
    if (!available) v.image(14, x + w - 10, y + 12, 21);
    v.text(g.levelName('tactics', level), cx, y + h * (tall ? 0.695 : 0.69), 14, ink, w - 4, true);
    if (stars) {
      for (let i = 0; i < 2; i++)
        v.image(
          12,
          cx + (i - 0.5) * 18,
          y + h * (tall ? 0.86 : 0.897),
          tall ? 20 : 14,
          tall ? 20 : 14,
          i < stars ? '#FFFFFF' : '#9169427A',
        );
    } else if (tall) {
      v.text(game.title, cx, y + h * 0.858, 12, active ? '#83421A' : t.sub, w - 5);
    }
  }
  header(title: string, _icon: number, right?: Action) {
    const { c } = this.g,
      v = c.v,
      free = ['setup', 'create', 'variant'].includes(c.page);
    const pad = v.wide ? Math.max(14, (v.w - 788) / 2) : 11;
    const safe = c.dev && host.SmallGamesDev ? Math.max(0, 65 - pad - v.left) : 0;
    const { y, width: w } = v.fitHeader(pad, v.wide ? 5 : 10, v.w - pad * 2 - safe, 48, 194);
    const rightW = Math.min(95, w * 0.264),
      back = 47,
      room = w - back - rightW - 9;
    this.badge(pad + 23, y + 23, 46, 'back', this.squash('返回'));
    v.hit('返回', pad, y, back, 48, () => c.back());
    const [text, fn, kind, icon, id] = right || [
      c.net.balance,
      () => c.open('tasks'),
      'light',
      8,
      '金币',
    ];
    v.button(
      id || text,
      text,
      pad + w - rightW,
      y,
      rightW,
      48,
      fn,
      kind || 'accent',
      icon ?? -1,
      15,
    );
    const width = Math.min(room, Math.max(193, 31 * title.length + 27));
    this.ribbon(
      title,
      pad + back + (w - back - rightW) / 2,
      y + 24 + this.pop() * 4,
      width,
      v.wide ? 52 : 60,
      21,
    );
    const start = y + (v.wide ? 52 : 61),
      bottom = v.h - (v.wide ? 8 : 13);
    if (free) return area(pad, start + 3, v.w - pad * 2, bottom - start - 3);
    const inset = clamp((v.w - 2 * pad - safe) * 0.038, 12, 21);
    v.panel(pad, start, v.w - pad * 2, bottom - start, v.t.panel, 20);
    return area(pad + inset, start + 12, v.w - 2 * (pad + inset), bottom - start - 24);
  }
  filters(b: Box, actions: Action[], active: number, cols: number) {
    const { c } = this.g,
      v = c.v,
      t = v.t;
    const pitch = b.h > 575 ? 47 : 43;
    const gap = 4;
    const n = actions.length;
    actions.forEach(([title, click, , , key], i) => {
      const row = Math.floor(i / cols);
      const count = Math.min(cols, n - row * cols);
      const width = (b.w + gap) / count - gap;
      const x = b.x + (width + gap) * (i % cols);
      const top = b.y + pitch * row;
      const on = i === active;
      const id = key || title;
      const y = top + 2 + this.squash(id) * 2.4;
      const h = pitch - 7;
      v.box(x, y + 1.9, width, h, on ? '#743217' : t.line, 13);
      v.box(x, y, width, h, on ? '#067962' : t.card, 13, on ? '#054C3E' : t.line, on ? 2 : 1.1);
      if (on) {
        v.line(x + 10, y + 3, x + width - 10, y + 3, '#81E5C490', 1.2);
        glint(v, x + 6, y + 4, 5.4, '#FFDB40');
      }
      v.text(title, x + width / 2, y + h / 2, 15, on ? '#FFFAD8' : t.ink, width - 5, true);
      if (click) v.hit(id, x, top, width, pitch - 1, click);
    });
    return Math.ceil(n / cols) * pitch + 6;
  }
  prompt(body: string, b: Box) {
    const { c } = this.g,
      v = c.v;
    const action = c.pendingEntry?.yes;
    const key =
      action === '确认购买'
        ? 8
        : action === '确认认输'
          ? 'giveup'
          : action === '加入'
            ? 'rivals'
            : 'bell';
    const art = Math.min(66, b.w * 0.198, b.h - 55);
    const width = b.w - art - 12;
    let font = 16;
    const room = b.h - 54;
    while (font > 12 && reading(body, width, font).length * (font + 5) > room) font--;
    const rows = reading(body, width, font);
    if (room < 45 || rows.length * (font + 5) > room) {
      v.paragraph(body, b.cx, b.y + 12, b.w - 8, 15, 3, v.t.ink, true);
      return;
    }
    const cy = b.y + room / 2;
    v.image(key, b.x + art * 0.5, cy, art, art, '#FFFFFF', this.pop() * 6);
    rows.forEach((line, i) =>
      v.text(
        line,
        b.x + art + 11,
        cy + (i - (rows.length - 1) / 2) * (font + 5),
        font,
        v.t.ink,
        width,
        false,
        'left',
      ),
    );
  }
  notice(message: string, target: number, icon: number) {
    const g = this.g,
      c = g.c,
      v = c.v;
    this.paintingNotice = true;
    const same = this.toast === message && this.toastUntil === c.toastUntil;
    if (same && this.toastPage !== c.page && message === c.toastText) return;
    if (!same) {
      this.toastUntil = c.toastUntil;
      this.toastPage = c.page;
      this.toast = message;
      this.toastAt = g.now;
    }
    const t = c.motion ? clamp((g.now - this.toastAt) / 0.34, 0, 1) : 1;
    const width = Math.min(v.w - 24, Math.max(155, message.length * 16 + 69));
    const rows = reading(message, width - 61, 15);
    const h = 24 + rows.length * 20;
    const x = v.mid - width / 2;
    if (!c.pendingEntry && c.page === 'tasks' && v.h >= 690) target = v.h * 0.595;
    // Prefer the open sky or ground. A confirmation should never cover its own
    // controls, and a successful invitation must leave Share and Ready visible.
    if (!c.pendingEntry && (c.page === 'room' || c.page === 'matching' || c.page === 'result')) {
      target = v.h - h / 2 - 15;
    }
    const min = h / 2 + 3,
      max = v.h - h / 2 - 4;
    const free = (cy: number) =>
      cy >= min &&
      cy <= max &&
      !v.hits.some(
        (a) =>
          a.x < x + width && a.x + a.w > x && a.y < cy + h / 2 + 4 && a.y + a.h > cy - h / 2 - 4,
      );
    const alternatives = [
      target,
      min + 6,
      max - 4,
      v.h * 0.535,
      v.h * 0.335,
      v.h * 0.65,
      v.h * 0.85,
    ];
    const anchor = alternatives.find(free) ?? clamp(target, min, max);
    const hop = (1 - t) ** 2 * Math.cos(5 * t) * 14;
    const y = clamp(anchor + (free(anchor + hop) ? hop : 0), min, max);
    this.panel(x, y - h / 2, width, h, v.t.card, 21);
    const prize = !icon && /金币|签到成功|获得|补偿到账/.test(message);
    const mark =
      icon ||
      (prize
        ? 8
        : /成功|已装备|已换上/.test(message)
          ? 'stamp'
          : /提示|棋子|走棋/.test(message)
            ? 'bulb'
            : 'plane');
    v.image(mark, x + 22, y, 48, 48, '#FFFFFF', (1 - t) * -18);
    if (prize && c.motion && t < 1) {
      for (let i = 0; i < 4; i++) {
        const u = i < 2 ? -1 : 1;
        const radius = (12 + t * 24) * (i % 2 ? 1 : 0.78);
        glint(
          v,
          x + 22 + u * radius,
          y - 12 - Math.sin(Math.PI * t) * 18 + (i % 2) * 27,
          7 * (1 - t),
          '#FFCC31',
        );
      }
    }
    rows.forEach((s, i) =>
      v.text(s, v.mid + 19, y + (i - (rows.length - 1) / 2) * 20, 15, v.t.ink, width - 61, true),
    );
  }
}
