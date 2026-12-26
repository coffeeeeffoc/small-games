// Measured, scrollable Canvas stationery for both hosts. The hit list also drives
// keyboard and assistive technology on H5. Handlers capture the visible entry, not a row index.
import { drawIcon } from './icons.js';
export const palettes = {
  coast: {
    bg: '#f6f9fa',
    sheet: '#ffffff',
    ink: '#172f37',
    soft: '#536770',
    caption: '#62757e',
    line: '#dce6e8',
    shade: '#e3ebec',
    main: '#08776c',
    strong: '#095951',
    light: '#e4f4ef',
    peach: '#fff3e6',
    accent: '#086d65',
    gold: '#179989',
    bad: '#ab3f32',
    red: '#fff0ec',
  },
  dusk: {
    bg: '#f8ebdb',
    sheet: '#fffaf0',
    ink: '#452f3c',
    soft: '#76514a',
    caption: '#826859',
    line: '#ecd1ba',
    shade: '#e8ceb7',
    main: '#a5492f',
    strong: '#7a3224',
    light: '#fce1c9',
    peach: '#f7eac6',
    accent: '#934413',
    gold: '#df8a32',
    bad: '#9a2933',
    red: '#fbe0e0',
  },
  polar: {
    bg: '#102c41',
    sheet: '#1c4058',
    ink: '#fff7dc',
    soft: '#bfd5da',
    caption: '#b4cdd6',
    line: '#395a66',
    shade: '#0b2334',
    main: '#167773',
    strong: '#0a363e',
    light: '#235461',
    peach: '#51433c',
    accent: '#ffbb75',
    gold: '#edab64',
    bad: '#ffb1a0',
    red: '#5b3940',
  },
};
export function palette(outfit) {
  const c = { ...(palettes[outfit['主题']] || palettes.coast) };
  if (outfit['主题色'] === 'jade') {
    c.main = '#177044';
    c.strong = '#11472e';
  }
  if (outfit['主题色'] === 'berry') {
    c.main = '#a33c53';
    c.strong = '#6e2437';
  }
  return c;
}
export const inside = (t, x, y) => x >= t.x && x < t.x + t.w && y >= t.y && y < t.y + t.h;
const typeface = '"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif';

export class Paper {
  constructor(ctx, area, app) {
    Object.assign(this, area);
    this.edge = this.w - (this.corner || 0);
    this.ctx = ctx;
    this.app = app;
    this.c = palette(app.look);
    this.pad = this.w < 352 ? 14 : 19;
    this.span = this.w - 2 * this.pad;
    this.hits = [];
    this.y = this.top;
    this.limit = this.h - this.bottom;
    this.fixed = true;
    this.compact = this.h - this.top - this.bottom < 670;
    this.navSize = this.compact ? 56 : 68;
  }
  path(x, y, w, h, r) {
    const g = this.ctx;
    r = Math.min(w / 2, h / 2, r);
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, w, h, r);
    else {
      g.moveTo(x + r, y);
      g.lineTo(x + w - r, y);
      g.quadraticCurveTo(x + w, y, x + w, y + r);
      g.lineTo(x + w, y + h - r);
      g.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      g.lineTo(x + r, y + h);
      g.quadraticCurveTo(x, y + h, x, y + h - r);
      g.lineTo(x, y + r);
      g.quadraticCurveTo(x, y, x + r, y);
      g.closePath();
    }
  }
  rect(x, y, w, h, color, r = 12, line) {
    if (w <= 0 || h <= 0) return;
    const g = this.ctx;
    this.path(x, y, w, h, r);
    g.fillStyle = color;
    g.fill();
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = 1;
      g.stroke();
    }
  }
  font(size, weight = 500, serif = false) {
    this.ctx.font =
      weight + ' ' + size + 'px ' + (serif ? 'Georgia, "Times New Roman", serif' : typeface);
  }
  measure(value) {
    return this.ctx.measureText(String(value)).width;
  }
  text(
    value,
    x,
    y,
    size = 15,
    color = this.c.ink,
    weight = 500,
    align = 'left',
    max = Infinity,
    serif = false,
  ) {
    const g = this.ctx;
    this.font(size, weight, serif);
    let label = String(value ?? '').replace(/[\r\n]+/g, ' ');
    if (Number.isFinite(max) && this.measure(label) > max) {
      while (size > 12 && this.measure(label) > max) {
        size--;
        this.font(size, weight, serif);
      }
      if (this.measure(label) > max) {
        let chars = [...label];
        while (chars.length && this.measure(chars.join('') + '…') > max) chars.pop();
        label = chars.join('') + '…';
      }
    }
    g.fillStyle = color;
    g.textAlign = align;
    g.textBaseline = 'middle';
    g.fillText(label, x, y);
  }
  lines(value, w, size = 15, weight = 500) {
    this.font(size, weight);
    const result = [];
    for (const line of String(value).split('\n')) {
      let current = '';
      // Break between words, keeping closing punctuation on the same line.
      // A long headword may still have to wrap inside the word on a narrow phone.
      const tokens =
        line.match(
          /[（「“《(]?(?:[a-zA-Z]+(?:['’-][a-zA-Z]+)*|\d+(?:[.:]\d+)*|.)[.,!?;:，。！？：；、）)」”》…]*/gu,
        ) || [];
      const append = (chunk) => {
        if (current && this.measure(current + chunk) > w) {
          result.push(current.trimEnd());
          current = '';
        }
        if (current || chunk.trim()) current += chunk;
      };
      for (const token of tokens) {
        if (this.measure(token) <= w) append(token);
        else for (const part of token.match(/.[.,!?;:，。！？：；、）)」”》…]*/gu)) append(part);
      }
      if (current) result.push(current.trimEnd());
    }
    return result.length ? result : [''];
  }
  paragraph(
    value,
    { size = 14, color = this.c.soft, bold = 500, inset = 0, center = false, after = 10 } = {},
  ) {
    const width = this.span - inset * 2;
    for (const line of this.lines(value, width, size, bold)) {
      this.text(
        line,
        center ? this.w / 2 : this.pad + inset,
        this.y + size * 0.8,
        size,
        color,
        bold,
        center ? 'center' : 'left',
        width,
      );
      this.y += size + 7;
    }
    this.y += after;
  }
  icon(name, x, y, size = 22, color = this.c.ink, fill = false) {
    drawIcon(this.ctx, name, x, y, size, color, fill);
  }
  stamp(id, cx, cy, size) {
    const name = [
      'book',
      'cards',
      'retry',
      'star',
      'edit',
      'audio',
      'note',
      'grid',
      'home',
      'user',
      'list',
      'grid',
      'user',
      'clock',
      'calendar',
      'hint',
    ][id];
    if (name) this.icon(name, cx, cy, Math.min(25, size * 0.76), this.c.main);
  }
  artBox(x, y, w, h, theme = this.app.look['主题'], r = 12) {
    // A theme swatch shows the colours used in the actual study view.
    const c = palette({ 主题: theme });
    this.rect(x, y, w, h, c.bg, r, c.line);
    this.rect(x + 14, y + 12, w - 28, h - 24, c.sheet, 10, c.line);
    this.icon('book', x + w / 2, y + h * 0.35, 23, c.main);
    this.text('study', x + w / 2, y + h * 0.63, 24, c.ink, 600, 'center', w - 44, true);
  }
  paper(x, y, w, h, fill = this.c.sheet, radius = 12, line = this.c.line) {
    this.rect(x, y, w, h, fill, Math.min(radius, 12), line);
  }
  hit(id, x, y, w, h, fn, extra = {}) {
    if (!fn) return;
    const cy = y - (this.fixed ? 0 : this.scroll);
    this.hits.push({ id, x, y: cy, w, h, action: fn, fixed: this.fixed, ...extra });
    if (this.press && inside({ x, y: cy, w, h }, this.press.x, this.press.y))
      this.rect(x, y + 1, w, h, 'rgba(12,59,61,.14)', 12);
  }
  // Icon-first menus retain the same labelled hit regions for touch and screen readers.
  menu(items, columns, height = 82) {
    const w = this.span / columns,
      c = this.c;
    const rows = Math.ceil(items.length / columns);
    this.rect(this.pad, this.y, this.span, rows * height, c.sheet, 14);
    items.forEach(({ label, icon, id = label, fn, legacy }, i) => {
      const x = this.pad + (i % columns) * w;
      const y = this.y + Math.floor(i / columns) * height;
      this.icon(icon, x + w / 2, y + height / 2 - 11, height > 86 ? 31 : 27, this.iconColor());
      this.text(label, x + w / 2, y + height / 2 + 19, 13, c.caption, 400, 'center', w - 6);
      this.hit(id, x, y, w, height, fn, { legacy });
    });
    this.y += rows * height + 9;
  }
  iconColor() {
    return this.app.look['主题'] === 'polar' ? this.c.accent : this.c.main;
  }
  button(o, x, y, w, h = 48) {
    let { label, id = label, small, icon, fn, kind, mark } = o;
    const c = this.c,
      primary = kind === 'main',
      chosen = kind === 'yes',
      negative = kind === 'no',
      plain = kind === 'plain';
    const color = primary
      ? '#fffef6'
      : negative
        ? c.bad
        : !fn
          ? c.soft
          : kind === 'hot'
            ? c.accent
            : c.ink;
    if (primary) {
      this.rect(x, y, w, h, c.main, 11);
    } else if (!plain)
      this.paper(
        x,
        y,
        w,
        h,
        chosen ? c.light : negative ? c.red : kind === 'hot' ? c.peach : c.sheet,
        14,
        chosen ? c.main : negative ? c.bad : c.line,
        fn ? 2 : 0,
      );
    if (o.symbol) {
      this.icon(o.symbol, x + w / 2, y + h / 2, o.size || 22, o.color || color, !!o.fill);
      this.hit(id, x, y, w, h, fn, { legacy: o.legacy });
      return;
    }
    if (o.centered && icon) {
      const size = w < 116 ? 12 : 14;
      this.font(size, 450);
      const center = x + w / 2;
      const iconX = center - (this.measure(label) + 7) / 2;
      this.icon(icon, iconX, y + h / 2, 21, primary ? color : this.iconColor());
      this.text(
        label,
        center + 14,
        y + h / 2,
        size,
        primary ? color : c.caption,
        450,
        'center',
        w - 34,
      );
      this.hit(id, x, y, w, h, fn);
      return;
    }
    const named = typeof icon === 'string';
    const large = named || Number.isInteger(icon);
    const size = large ? Math.min(w * 0.2, h - 12, 28) : 0;
    if (named)
      this.icon(icon, x + size / 2 + 9, y + h / 2, size - 2, primary ? color : this.iconColor());
    else if (large) this.stamp(icon, x + size / 2 + 9, y + h / 2, size);
    const left = x + size + (large ? 15 : 12);
    const align = large || small ? 'left' : 'center';
    const width = w - (large ? size + 24 : 18);
    const base = small ? y + h / 2 - 10 : y + h / 2;
    if (id === '暂停' && !o.icon) {
      for (const offset of [-6, 2]) this.rect(x + w / 2 + offset, base - 8, 4, 16, c.ink, 1);
    } else {
      this.text(
        (mark || (chosen ? '✓ ' : negative ? '× ' : '')) + label,
        align === 'left' ? left : x + w / 2,
        base,
        o.size || (primary ? 17 : large ? 14 : 15),
        large && !primary && !chosen && !negative ? c.caption : color,
        primary || chosen ? 650 : large || plain ? 400 : 500,
        align,
        width,
      );
      if (small)
        this.text(
          small,
          left,
          y + h / 2 + 12,
          12,
          primary ? '#f2ead6' : c.soft,
          450,
          'left',
          width,
        );
    }
    this.hit(id, x, y, w, h, fn, { legacy: o.legacy, disabled: !fn });
  }
  grid(items, cols = 2, h = 52, gap = 10) {
    const width = (this.span - gap * (cols - 1)) / cols;
    items.forEach((item, i) => {
      if (item)
        this.button(
          item,
          this.pad + (i % cols) * (width + gap),
          this.y + Math.floor(i / cols) * (h + gap),
          width,
          h,
        );
    });
    this.y += Math.ceil(items.length / cols) * (h + gap);
  }
  action(label, fn, kind = 'main', icon) {
    this.grid([{ label, fn, kind, icon }], 1, 50);
  }
  sub(label, link, fn) {
    const y = this.y;
    this.text(
      label,
      this.pad + 1,
      y + 22,
      15,
      this.c.soft,
      550,
      'left',
      this.span - (link ? 94 : 0),
    );
    if (link) {
      this.text(link, this.w - this.pad - 2, y + 22, 13, this.c.accent, 400, 'right', 100);
      this.hit(link, this.w - this.pad - 90, y, 90, 44, fn);
    }
    this.y += 45;
  }
  bar(x, y, w, progress) {
    this.rect(x, y, w, 7, this.c.shade, 4);
    this.rect(x, y, w * Math.min(1, Math.max(progress, 0)), 7, this.c.gold, 4);
  }
  notice(value, icon = 15, fn) {
    const lines = this.lines(value, this.span - 72, 13, 400);
    const height = Math.max(58, lines.length * 19 + 24);
    this.rect(this.pad, this.y, this.span, height, this.c.light, 14);
    this.stamp(icon, this.pad + 29, this.y + height / 2, 41);
    lines.forEach((line, i) =>
      this.text(
        line,
        this.pad + 56,
        this.y + height / 2 + 19 * (i - (lines.length - 1) / 2),
        13,
        this.c.soft,
        400,
      ),
    );
    if (fn) this.hit('收起提示', this.pad, this.y, this.span, height, fn);
    this.y += height + 11;
  }
  head(title, right, fn) {
    const y = this.top;
    this.button(
      {
        label: '返回',
        symbol: 'back',
        size: 22,
        id: '返回',
        fn: () => this.app.back(),
        kind: 'plain',
      },
      4,
      y,
      46,
      44,
    );
    this.text(title, 54, y + 22, 21, this.c.ink, 750, 'left', this.edge - (right ? 147 : 72));
    if (right)
      this.button({ label: right, size: 14, fn, kind: 'plain' }, this.edge - 87, y, 78, 44);
    this.y = y + 54;
  }
  begin(nav = false, foot = 0) {
    this.fixed = false;
    this.limit -= nav ? this.navSize : foot;
    this.start = this.y;
    this.ctx.save();
    this.ctx.beginPath();
    this.ctx.rect(0, this.y, this.w, Math.max(0, this.limit - this.y));
    this.ctx.clip();
    this.ctx.translate(0, -this.scroll);
    this.y += 4;
  }
  end() {
    this.ctx.restore();
    this.fixed = true;
    this.max = Math.max(0, this.y + 12 - this.limit);
    if (this.max > 0) {
      const h = this.limit - this.start;
      const thumb = Math.max(18, (h * h) / (h + this.max));
      this.rect(
        this.w - 5,
        this.start + ((h - thumb) * this.scroll) / this.max,
        3,
        thumb,
        this.c.line,
        2,
      );
    }
  }
  tabs(active) {
    const c = this.c,
      y = this.limit,
      h = this.navSize;
    this.rect(0, y, this.w, h + this.bottom, c.sheet, 0, c.line);
    ['首页', '学习', '拓展', '我的'].forEach((name, i) => {
      const page = ['home', 'learn', 'games', 'me'][i];
      const x = (this.w / 4) * (i + 0.5),
        focus = active === page;
      const color = focus ? this.iconColor() : c.soft;
      if (focus) this.rect(x - 15, y, 30, 3, color, 2);
      this.icon(['home', 'book', 'grid', 'user'][i], x, y + h * 0.37, 26, color);
      this.text(name, x, y + h - 14, 12, focus ? c.accent : c.caption, 400, 'center');
      this.hit(name, (i * this.w) / 4, y, this.w / 4, h, () => this.app.tab(page));
    });
  }
}
