// Layout in safe-area units. The two games own different camera/label conventions.
// Text, vectors and hit rectangles share this one transform, including rotated H5.
import type { Operations } from './Operations.ts';

const white = '#f4f8fc';
export const muted = '#b0c8d6';
export const gold = '#ffd281';
export const clock = (ms: number) => (ms > 0 ? (ms / 1000).toFixed(2) + ' 秒' : '未记录');
export function wrap(value: string, cols: number) {
  const output: string[] = [];
  let row = '',
    width = 0;
  for (const x of value) {
    const step = x.charCodeAt(0) < 128 ? 0.57 : 1;
    if (x === '\n' || width + step > cols) {
      output.push(row);
      row = '';
      width = 0;
    }
    if (x !== '\n') {
      row += x;
      width += step;
    }
  }
  if (row) output.push(row);
  return output;
}
export function display(value: string, n: number) {
  const lines = wrap(String(value || ''), n);
  return lines.length > 1 ? lines[0].slice(0, -1) + '…' : lines[0] || '';
}

// Creator design units can differ from both backing pixels and wx window pixels.
export function menuBottom(height: number) {
  try {
    const wx = (globalThis as any).wx,
      box = wx?.getMenuButtonBoundingClientRect?.();
    if (!box) return 0;
    const info = wx.getWindowInfo?.() || wx.getSystemInfoSync?.();
    if (
      info?.windowWidth < info?.windowHeight ||
      !Number.isFinite(info?.windowHeight) ||
      !(info.windowHeight > 0) ||
      !(box.bottom > 0 && box.bottom <= info.windowHeight / 4)
    )
      return 0;
    return Math.ceil(((box.bottom + 3) * height) / info.windowHeight);
  } catch {
    return 0;
  }
}
export class Deck {
  op: Operations;
  ui: any;
  front: boolean;
  scale: number;
  x: number;
  y: number;
  w: number;
  h = 360;
  min: number;
  accent: string;
  ink: string;
  next = 0;
  highlight = '';
  constructor(op: Operations, ui: any) {
    this.op = op;
    this.ui = ui;
    this.front = op.front;
    const a = ui.safe,
      wd = a.right - a.left,
      ht = a.bottom - a.top;
    this.scale = Math.min((ht - 6) / 360, (wd - 20) / 440);
    this.w = Math.min(898, (wd - 20) / this.scale);
    this.x = a.left + (wd - this.w * this.scale) / 2;
    this.y = a.top + (ht - this.h * this.scale) / 2;
    this.min = Math.max(43, 44 / (this.scale * ui.scale));
    this.accent = op.accent;
    this.ink = op.front ? '#181e26ef' : '#071f32ed';
  }
  line(x: number, y: number, u: number, v: number, color: string, width = 1) {
    const s = this.scale;
    this.ui.line(this.x + x * s, this.y + y * s, this.x + u * s, this.y + v * s, color, width * s);
  }
  disk(x: number, y: number, r: number, color: string, stroke = color) {
    const s = this.scale;
    if (this.front) this.ui.circle(this.x + x * s, this.y + y * s, r * s, color);
    else this.ui.circle(this.x + x * s, this.y + y * s, r * s, color, stroke, s);
  }
  panel(x: number, y: number, w: number, h: number, fill = this.ink, stroke = '#91b6cf52') {
    const s = this.scale;
    if (this.front) this.ui.panel(this.x + x * s, this.y + y * s, w * s, h * s, fill, stroke);
    else
      this.ui.plate(
        this.x + x * s,
        this.y + y * s,
        w * s,
        h * s,
        fill,
        stroke,
        Math.min(9, h / 5) * s,
      );
  }
  text(
    t: string | number,
    x: number,
    y: number,
    w: number,
    size = 15,
    color = white,
    align = 0,
    bold = false,
  ) {
    const s = this.scale,
      id = 'deck-' + this.next++;
    const str = String(t);
    const rows = str.split('\n');
    const width = Math.max(
      1,
      ...rows.map((row) =>
        Array.from(row).reduce((n, c) => n + (c.charCodeAt(0) < 128 ? 0.59 : 1), 0),
      ),
    );
    const font = Math.max(10, Math.min(size, (w - 2) / width)) * s;
    if (this.front) {
      const h = font * 1.45 * rows.length;
      const label = this.ui.text(
        id,
        str,
        this.x + x * s,
        this.y + y * s - h / 2,
        w * s,
        font,
        color,
        h,
        align === 0,
      );
      label.horizontalAlign = align;
      label.isBold = bold;
    } else
      this.ui.text(
        id,
        str,
        this.x + x * s,
        this.y + y * s,
        font,
        color,
        w * s,
        align,
        bold,
        rows.length,
      );
  }
  title(t: string, y = 102) {
    this.text(t, 10, y, this.w - 20, 26, white, 1, true);
  }
  hint(t: string, y = 139) {
    this.text(t, 8, y, this.w - 16, 15, muted, 1);
  }
  hot(id: string, label: string, x: number, y: number, w: number, h: number, disabled = false) {
    const s = this.scale;
    const height = Math.min(this.h, Math.max(h, this.min)),
      top = Math.min(this.h - height, Math.max(0, y + (h - height) * 0.5));
    if (!disabled && this.highlight && id.startsWith(this.highlight)) {
      // Corner brackets stay outside labels, icons and hit targets.
      for (const [a, b, k] of [
        [x + 2, y + 5, 1],
        [x + w - 2, y + h - 5, -1],
      ]) {
        this.line(a, b, a + 14 * k, b, gold, 2.5);
        this.line(a, b, a, b + 11 * k, gold, 2.5);
      }
      this.highlight = '';
    }
    this.ui.controls.push({
      id,
      label,
      x: this.x + x * s,
      y: this.y + top * s,
      w: w * s,
      h: height * s,
      disabled,
    });
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    primary = false,
    disabled = false,
  ) {
    const pressed = this.ui.pressed.has(id);
    const fill = disabled ? '#182632cc' : pressed ? '#527b8f' : primary ? this.accent : this.ink;
    this.panel(
      x,
      y + 2,
      w,
      h - 4,
      fill,
      disabled ? '#47606d' : primary ? this.accent : '#96bccda3',
    );
    if (primary && !disabled) this.line(x + 10, y + 5, x + w - 14, y + 5, '#fffdf877');
    this.text(
      label,
      x + 6,
      y + h / 2,
      w - 12,
      h > 68 ? 19 : 16,
      disabled ? '#96a7b1' : primary && !pressed ? '#071421' : white,
      1,
      primary,
    );
    this.hot(id, label, x, y, w, h, disabled);
  }
  row(items: [string, string, boolean?, boolean?][], y = 304, h = 54) {
    const w = (this.w + 8) / items.length;
    items.forEach(([id, label, primary, disabled], i) =>
      this.button(id, label, i * w, y, w - 8, h, primary, disabled),
    );
  }
  tabs(options: string[]) {
    this.row(
      options.map((s, i) => ['tab:' + i, s, this.op.current.tab === i]),
      62,
      Math.max(this.min, 46),
    );
  }
  pager(total: number, items: [string, string, boolean?, boolean?][] = [], y = 304) {
    const page = this.op.current;
    page.index = Math.max(0, Math.min(page.index, total - 1));
    if (total > 1) {
      const w = Math.max(48, this.min);
      this.button('previous', '‹', this.w - w * 2 - 58, y, w, 54, false, page.index === 0);
      this.text(page.index + 1 + ' / ' + total, this.w - w - 58, y + 27, 58, 14, white, 1, true);
      this.button('forward', '›', this.w - w, y, w, 54, false, page.index + 1 >= total);
      if (items.length) {
        const width = (this.w - 2 * w - 61) / items.length;
        items.forEach(([id, label, primary, disabled], i) =>
          this.button(id, label, width * i, y, width - 8, 54, primary, disabled),
        );
      }
    } else if (items.length) this.row(items, y);
    return page.index;
  }
  list(
    entries: any[],
    start: number,
    end: number,
    draw: (entry: any, x: number, y: number, w: number, h: number, i: number) => void,
    empty: string,
    footer: [string, string, boolean?, boolean?][] = [],
    cols = 1,
  ) {
    const rows = Math.max(1, Math.floor((end - start) / Math.max(58, this.min + 3)));
    const n = cols * rows,
      h = (end - start) / rows,
      w = (this.w + 8) / cols;
    const offset = n * this.pager(Math.ceil(entries.length / n), footer);
    if (!entries.length) this.hint(empty, (start + end) / 2);
    entries
      .slice(offset, offset + n)
      .forEach((entry, i) =>
        draw(entry, (i % cols) * w, start + Math.floor(i / cols) * h, w - 8, h, i + offset),
      );
  }
  // Hand-drawn squad marks share the visual grammar of each game's HUD.
  dial(items: { coins?: number }[], selected: number) {
    const cx = this.w * 0.263,
      cy = 178,
      r = 87;
    this.disk(cx, cy, r + 26, '#0a101de3', '#9ab9cc');
    this.disk(cx, cy, 45, '#163345', '#4b7089');
    items.forEach((g: any, i) => {
      const angle = i * Math.PI * 0.25 - Math.PI / 2;
      const x = cx + r * Math.cos(angle),
        y = cy + r * Math.sin(angle);
      const pick = i === selected;
      this.panel(x - 27, y - 20, 54, 40, pick ? this.accent : '#183044', pick ? white : '#5b7f91');
      this.text(g.coins || '装扮', x - 24, y, 48, 16, pick ? '#031522' : white, 1, true);
    });
    this.emblem(cx, cy, 23, 'wheel', gold);
  }
  emblem(x: number, y: number, r: number, kind: string, color = this.accent) {
    const stroke = (a: number, b: number, c: number, d: number) =>
      this.line(x + a * r, y + b * r, x + c * r, y + d * r, color, Math.max(1.25, r * 0.11));
    if (kind === 'ranks' || kind === 'orders' || kind === 'profile') {
      for (const i of [-1, 0, 1]) {
        stroke(-0.82, i * 0.49 - 0.2, 0, i * 0.49 + 0.28);
        stroke(0, i * 0.49 + 0.28, 0.82, i * 0.49 - 0.2);
      }
    } else if (kind === 'mail') {
      stroke(-0.92, -0.68, 0.92, -0.68);
      stroke(0.92, -0.68, 0.92, 0.65);
      stroke(0.92, 0.65, -0.92, 0.65);
      stroke(-0.92, 0.65, -0.92, -0.68);
      stroke(-0.92, -0.6, 0, 0.13);
      stroke(0, 0.13, 0.92, -0.6);
    } else if (kind === 'shop' || kind === 'bag') {
      for (const i of [-1, 1]) {
        stroke(0, -0.88, i * 0.82, -0.54);
        stroke(i * 0.82, -0.54, i * 0.82, 0.54);
        stroke(0, -0.18, i * 0.82, -0.54);
        stroke(i * 0.82, 0.54, 0, 0.88);
      }
      stroke(0, -0.18, 0, 0.88);
    } else if (kind === 'friends') {
      for (const i of [-1, 1]) {
        this.disk(x + i * 0.45 * r, y - 0.28 * r, 0.33 * r, color);
        stroke(i * 0.1, 0.22, i * 0.64, 0.22);
        stroke(i * 0.64, 0.22, i * 0.97, 0.71);
      }
      stroke(-1, 0.71, 1, 0.71);
    } else if (kind === 'wheel') {
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          b = ((i + 1) * Math.PI) / 4;
        stroke(Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b));
        stroke(0.6 * Math.cos(a), 0.6 * Math.sin(a), Math.cos(a), Math.sin(a));
      }
      this.disk(x, y, r * 0.26, color);
    } else if (this.front) {
      stroke(-1, -0.72, 1, -0.72);
      stroke(-1, -0.72, -0.77, 0.26);
      stroke(1, -0.72, 0.77, 0.26);
      stroke(-0.77, 0.26, 0, 0.91);
      stroke(0, 0.91, 0.77, 0.26);
      stroke(-0.52, -0.15, 0.52, -0.15);
      stroke(0, -0.51, 0, 0.45);
    } else {
      stroke(0, -1, -0.2, -0.3);
      stroke(0, -1, 0.2, -0.3);
      for (const i of [-1, 1]) {
        stroke(0.2 * i, -0.3, i, 0.32);
        stroke(i, 0.32, 0.16 * i, 0.12);
        stroke(0.16 * i, 0.12, 0.32 * i, 0.8);
        stroke(0.32 * i, 0.8, 0, 0.64);
      }
    }
  }
  header(title: string, brief: string) {
    const { team } = this.op;
    this.panel(-4, -2, this.w + 8, 58, '#051420ed', '#98bdce70');
    this.button('back', '返回', 0, 0, 70, 54);
    const tap = this.ui.tapViewport;
    const leftEnd = tap
      ? Math.min(
          this.w,
          (tap.rightAt(this.ui.safe.right, this.y, 54 * this.scale) - this.x) / this.scale,
        )
      : this.w;
    const split =
      tap &&
      leftEnd < this.w &&
      tap.below(this.x + (this.w - 199) * this.scale, this.y, 199 * this.scale, 54 * this.scale) ===
        this.y;
    const right = split ? this.w : leftEnd;
    this.text(title, 84, 17, leftEnd - (split ? 84 : 290), 21, white, 0, true);
    this.text(brief, 84, 40, leftEnd - (split ? 84 : 179), 13, this.highlight ? gold : muted);
    this.text(
      (team.online ? '在线' : '本机') + '    ◈  ' + team.wallet.balance,
      right - 199,
      18,
      125,
      14,
      gold,
      2,
      true,
    );
    this.button('guide', '指引', right - 63, 0, 63, 54);
    this.line(0, 55, this.w * 0.18, 55, this.accent, 2);
  }
}
