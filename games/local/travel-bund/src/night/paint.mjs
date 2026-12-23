import { cards, across } from './postcards.mjs';
// Device-independent painter. Hit regions are also projected into the web
// accessibility tree. Native and web use the same geometry and action handlers.
export const ink = '#0a191d',
  paper = '#fff4dc',
  gold = '#efc37e',
  quiet = '#bac8c4',
  mint = '#9ce0cb',
  rust = '#ff9579';
export const serif = '"Songti SC", STSong, SimSun, "Noto Serif CJK SC", serif';
const sans = '"PingFang SC", "Microsoft YaHei", sans-serif';
const art = {
  arcade: ['arcade', 0.481, 0.536],
  pearl: ['east', 0.33, 0.5],
  customs: ['customs', 0.68, 0.47],
  dome: ['customs', 0.33, 0.51],
  north: ['north', 0.46, 0.55],
  bridge: ['north', 0.47, 0.55],
  peace: ['peace', 0.53, 0.44],
  hotel: ['north', 0.165, 0.44],
  tower: ['east', 0.645, 0.44],
  financial: ['east', 0.585, 0.43],
  jinmao: ['east', 0.533, 0.46],
  boat: ['east', 0.41, 0.64],
  salon: ['salon', 0.196, 0.51],
  water: ['east', 0.47, 0.5],
};
export function crop(c, img, x, y, w, h, ox = 0.5, oy = 0.5, scale = 1) {
  const iw = img.width,
    ih = img.height;
  if (!iw || !ih || w <= 0 || h <= 0) return;
  const s = Math.max(w / iw, h / ih) * scale,
    pw = w / s,
    ph = h / s;
  c.drawImage(
    img,
    Math.max(0, Math.min(iw - pw, iw * ox - pw / 2)),
    Math.max(0, Math.min(ih - ph, ih * oy - ph / 2)),
    pw,
    ph,
    x,
    y,
    w,
    h,
  );
}
export class Paint {
  constructor(a, ctx) {
    this.a = a;
    this.c = ctx;
  }
  begin() {
    const { w, h, k, left, top } = this.a.size;
    this.w = w;
    this.h = h;
    this.x = w / 2;
    this.y = h / 2;
    this.items = [];
    this.title = '';
    this.gold =
      { jade: mint, rose: '#ffb1a8' }[this.a.outfit.主题色] ||
      { silver: '#c6e4fb', amber: '#ffb65c' }[this.a.outfit.主题] ||
      gold;
    const c = this.c;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, this.a.hud.width, this.a.hud.height);
    c.setTransform(k, 0, 0, k, left, top);
    c.textBaseline = 'middle';
    c.lineJoin = 'round';
    c.lineCap = 'round';
  }
  fill(color, x = -300, y = -300, w = this.w + 600, h = this.h + 600) {
    this.c.fillStyle = color;
    this.c.fillRect(x, y, w, h);
  }
  fade(x, y, w, h, colors, horizontal = false) {
    const g = this.c.createLinearGradient(x, y, x + (horizontal ? w : 0), y + (horizontal ? 0 : h));
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    this.fill(g, x, y, w, h);
  }
  line(points, color = paper, width = 1, fill = false) {
    const c = this.c;
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    if (fill) {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    } else {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    }
  }
  circle(x, y, r, color, width = 0, start = 0, span = Math.PI * 2) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, start, start + span, false);
    if (width) {
      c.lineWidth = width;
      c.strokeStyle = color;
      c.stroke();
    } else {
      c.fillStyle = color;
      c.fill();
    }
  }
  panel(x, y, w, h, fill = 'rgba(8,25,28,.92)', stroke = 'rgba(236,200,148,.38)', r = 6) {
    const p = [
      x + r,
      y,
      x + w - r,
      y,
      x + w,
      y + r,
      x + w,
      y + h - r,
      x + w - r,
      y + h,
      x + r,
      y + h,
      x,
      y + h - r,
      x,
      y + r,
      x + r,
      y,
    ];
    if (fill) this.line(p, fill, 1, true);
    if (stroke) this.line(p, stroke, 0.89);
  }
  text(value, x, y, size = 16, color = paper, align = 'center', max = Infinity, style = '') {
    const c = this.c,
      str = String(value ?? '');
    const font = (px) =>
      (style.includes('b') ? 'bold ' : '') + px + 'px ' + (style.includes('s') ? serif : sans);
    c.font = font(size);
    if (max < Infinity && c.measureText(str).width > max) {
      c.font = font(Math.max(size * 0.79, (max * size) / c.measureText(str).width));
    }
    c.fillStyle = color;
    c.textAlign = align;
    let display = str;
    if (max < Infinity && c.measureText(str).width > max) {
      const chars = Array.from(str);
      while (chars.length && c.measureText(chars.join('') + '…').width > max) chars.pop();
      display = chars.join('') + '…';
    }
    c.fillText(display, x, y);
  }
  spaced(value, x, y, size, gap, color = paper, style = 's') {
    const chars = Array.from(value),
      step = size + gap;
    chars.forEach((v, i) =>
      this.text(
        v,
        x + step * (i - (chars.length - 1) / 2),
        y,
        size,
        color,
        'center',
        Infinity,
        style,
      ),
    );
  }
  wrap(str, x, y, w, size = 15, color = quiet, align = 'left', lines = 3) {
    let row = '',
      num = 0;
    this.c.font = size + 'px ' + sans;
    for (const ch of Array.from(str || '')) {
      if (ch === '\n' || this.c.measureText(row + ch).width > w) {
        this.text(row, x, y, size, color, align, w);
        row = '';
        y += size * 1.56;
        if (++num === lines) return;
      }
      if (ch !== '\n') row += ch;
    }
    if (row) this.text(row, x, y, size, color, align, w);
  }
  diamond(x, y, s = 4, color = this.gold, filled = true) {
    this.line([x, y - s, x + s, y, x, y + s, x - s, y, x, y - s], color, 1, filled);
  }
  ornament(x, y, width, color = this.gold) {
    for (const d of [-1, 1]) {
      this.line([x + d * 9, y, x + d * width * 0.5, y], color, 0.77);
      this.diamond(x + d * 9, y, 2, color);
    }
    this.diamond(x, y, 4, color, false);
  }
  person(index, x, y, diameter) {
    const c = this.c,
      r = diameter / 2;
    c.save();
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.clip();
    c.drawImage(
      this.a.art.walkers,
      (index ? 650 : 886) - 55,
      index ? 7 : 15,
      110,
      110,
      x - r,
      y - r,
      diameter,
      diameter,
    );
    c.restore();
    this.circle(x, y, r, this.gold, 1.2);
  }
  image(id, x, y, w, h, scale = 1) {
    if (id?.startsWith('place/')) {
      const slot = cards.indexOf(id.slice(6)),
        atlas = this.a.art.postcards;
      if (slot >= 0 && atlas) {
        const cw = atlas.width / across,
          ch = atlas.height / Math.ceil(cards.length / across);
        const s = Math.max(w / cw, h / ch) * 1.012,
          pw = w / s,
          ph = h / s;
        this.c.drawImage(
          atlas,
          ((slot % across) + 0.5) * cw - pw / 2,
          (Math.floor(slot / across) + 0.5) * ch - ph / 2,
          pw,
          ph,
          x,
          y,
          w,
          h,
        );
        return;
      }
    }
    const [key, u, v] = art[id] || art.water;
    crop(this.c, this.a.art[key], x, y, w, h, u, v, scale);
    if (id === 'boat') {
      const span = Math.min(w * 0.92, h * 1.16);
      this.c.drawImage(
        this.a.art.boat,
        x + (w - span) / 2,
        y + h * 0.84 - span * 0.355,
        span,
        span * 0.355,
      );
    }
    if (id === 'bird') {
      for (const [i, k] of [1, 0.55, 0.41].entries()) {
        const cx = x + w * (0.43 + i * 0.174),
          cy = y + h * (0.39 + i * 0.11),
          s = w * k;
        this.line(
          [
            cx - s * 0.29,
            cy - s * 0.07,
            cx - s * 0.13,
            cy - s * 0.06,
            cx,
            cy - s * 0.011,
            cx + s * 0.12,
            cy - s * 0.065,
            cx + s * 0.31,
            cy - s * 0.11,
            cx + s * 0.123,
            cy - s * 0.037,
            cx,
            cy + s * 0.028,
            cx - s * 0.14,
            cy - s * 0.034,
          ],
          paper,
          1,
          true,
        );
      }
    }
  }
  // Single-line 24-unit glyphs keep tactile buttons legible without an icon font.
  icon(type, x, y, size = 24, col = this.gold) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.scale(size / 24, size / 24);
    const l = (...p) => this.line(p, col, 1.5),
      o = (x, y, r) => this.circle(x, y, r, col, 1.5),
      d = (x, y, r) => this.circle(x, y, r, col);
    const box = (x, y, w, h) => l(x, y, x + w, y, x + w, y + h, x, y + h, x, y);
    switch (type) {
      case 'pause':
        this.fill(col, -6, -8, 4, 16);
        this.fill(col, 2, -8, 4, 16);
        break;
      case 'left':
        l(4, -8, -4, 0, 4, 8);
        break;
      case 'right':
        l(-4, -8, 4, 0, -4, 8);
        break;
      case 'close':
        l(-7, -7, 7, 7);
        l(-7, 7, 7, -7);
        break;
      case 'check':
        l(-9, 0, -3, 6, 9, -7);
        break;
      case 'gear':
        for (let i = 0; i < 8; i++) {
          l(-2.7, -7.1, -2, -10.1, 2, -10.1, 2.7, -7.1, 3.2, -6.95);
          c.rotate(Math.PI / 4);
        }
        o(0, 0, 7.4);
        o(0, 0, 3.3);
        break;
      case 'album':
        box(-10, -8, 20, 16);
        l(-10, 5, -4, -1, 0, 3, 4, -3, 10, 4);
        o(-3, -4, 1.5);
        break;
      case 'cam':
        l(-10, -5, -5, -5, -3, -8, 3, -8, 5, -5, 10, -5, 10, 8, -10, 8, -10, -5);
        o(0, 1, 4.5);
        d(7, -2, 1);
        break;
      case 'cup':
        l(-6, -9, 6, -9, 5, -1, 3, 3, 0, 5, -3, 3, -5, -1, -6, -9);
        l(-6, -7, -10, -7, -9, -2, -4, 1);
        l(6, -7, 10, -7, 9, -2, 4, 1);
        l(0, 5, 0, 9);
        l(-5, 9, 5, 9);
        break;
      case 'shop':
        l(-8, -5, 8, -5, 10, 9, -10, 9, -8, -5);
        l(-4, -2, -4, -7, -2, -10, 2, -10, 4, -7, 4, -2);
        break;
      case 'gift':
        box(-10, -4, 20, 4);
        box(-8, 0, 16, 9);
        l(0, -5, 0, 9);
        l(0, -4, -7, -6, -6, -10, -2, -9, 0, -4, 2, -9, 6, -10, 7, -6, 0, -4);
        break;
      case 'mail':
        box(-10, -7, 20, 14);
        l(-10, -6, 0, 2, 10, -6);
        break;
      case 'talk':
        l(-10, -8, 10, -8, 10, 5, 0, 5, -6, 10, -6, 5, -10, 5, -10, -8);
        for (const i of [-4, 0, 4]) d(i, -1, 1.1);
        break;
      case 'people':
        o(0, -4, 3.8);
        l(-6, 8, -5, 3, 0, 1, 5, 3, 6, 8, -6, 8);
        l(-8, 6, -11, 6, -10, 2, -7, 0);
        l(8, 6, 11, 6, 10, 2, 7, 0);
        o(7, -4, 2);
        o(-7, -4, 2);
        break;
      case 'user':
        o(0, 0, 10);
        o(0, -3, 3.5);
        l(-7, 7, -5, 3, 0, 2, 5, 3, 7, 7);
        break;
      case 'music':
        l(-4, 5, -4, -7, 8, -10, 8, 3);
        d(-7, 5, 3);
        d(5, 3, 3);
        break;
      case 'sound':
        l(-9, -3, -5, -3, 0, -8, 0, 8, -5, 3, -9, 3, -9, -3);
        l(4, -4, 6, 0, 4, 4);
        l(7, -7, 10, 0, 7, 7);
        break;
      case 'target':
        o(0, 0, 8);
        o(0, 0, 3);
        for (let i = 0; i < 4; i++) {
          l(0, -6, 0, -11);
          c.rotate(Math.PI / 2);
        }
        break;
      case 'map':
        l(-10, -7, -3, -10, 3, -7, 10, -10, 10, 7, 3, 10, -3, 7, -10, 10, -10, -7);
        l(-3, -10, -3, 7);
        l(3, -7, 3, 10);
        break;
      case 'lock':
        box(-7, -2, 14, 11);
        l(-5, -2, -5, -6, -3, -9, 3, -9, 5, -6, 5, -2);
        d(0, 3, 1.4);
        break;
      case 'task':
        box(-8, -9, 16, 18);
        l(-4, -3, -2, -1, 3, -5);
        l(-4, 4, 4, 4);
        break;
      case 'wheel':
        o(0, 0, 10);
        o(0, 0, 3);
        for (let i = 0; i < 8; i++) {
          l(0, 3, 0, 10);
          c.rotate(Math.PI / 4);
        }
        break;
      case 'coin':
        o(0, 0, 9.5);
        o(0, 0, 7.4);
        this.diamond(0, 0, 4, col);
        break;
      case 'share':
        l(-9, 0, 6, -8);
        l(-9, 0, 6, 8);
        d(-8, 0, 3);
        d(7, -8, 3);
        d(7, 8, 3);
        break;
      case 'home':
        l(-11, 0, 0, -10, 11, 0);
        l(-8, -2, -8, 9, -2, 9, -2, 3, 2, 3, 2, 9, 8, 9, 8, -2);
        break;
      case 'flag':
        l(-7, 10, -7, -10, 9, -6, -7, 0);
        break;
      case 'play':
        this.line([-6, -9, 9, 0, -6, 9], col, 1, true);
        break;
      case 'book':
        l(0, 9, -5, 6, -10, 6, -10, -8, -5, -8, 0, -5, 5, -8, 10, -8, 10, 6, 5, 6, 0, 9, 0, -5);
        break;
      default:
        o(0, 0, 10);
        this.text('?', 0, 0, 15, col, 'center', 18, 'b');
    }
    c.restore();
  }
  hot(id, label, x, y, w, h, fn, disabled = false) {
    const padY = Math.max(0, (44 - h) / 2),
      padX = Math.max(0, (44 - w) / 2);
    this.items.push({
      id,
      label,
      x: x - padX,
      y: y - padY,
      w: w + padX * 2,
      h: h + padY * 2,
      fn,
      disabled,
    });
    return !disabled && this.a.pressed === id;
  }
  button(id, label, x, y, w, h, fn, mode = '', icon = '') {
    const primary = mode === 'gold',
      off = mode === 'off';
    const pressed = this.hot(id, label, x, y, w, h, fn, off);
    const col = off ? '#829393' : primary ? ink : mode === 'danger' ? rust : paper;
    const inset = pressed ? 2 : 0;
    x += inset;
    y += inset;
    w -= 2 * inset;
    h -= 2 * inset;
    if (mode !== 'bare') {
      const bg = this.c.createLinearGradient(x, y, x, y + h);
      bg.addColorStop(0, primary ? '#ffedc6' : pressed ? '#426467' : 'rgba(30,56,58,.94)');
      bg.addColorStop(0.52, primary ? this.gold : 'rgba(13,33,37,.95)');
      bg.addColorStop(1, primary ? '#db9954' : 'rgba(6,21,25,.94)');
      const cut = Math.min(h * 0.42, 15);
      const path = (i) => [
        x + i,
        y + h / 2,
        x + cut + i,
        y + i,
        x + w - cut - i,
        y + i,
        x + w - i,
        y + h / 2,
        x + w - cut - i,
        y + h - i,
        x + cut + i,
        y + h - i,
        x + i,
        y + h / 2,
      ];
      this.line(path(0), bg, 1, true);
      this.line(path(0), off ? '#496064' : primary ? '#ffe7b4' : 'rgba(239,210,158,.83)', 1);
      this.line(path(3), primary ? 'rgba(140,82,32,.55)' : 'rgba(238,209,154,.24)', 0.65);
    }
    const big = h >= 46 && w >= 160;
    if (icon)
      this.icon(icon, x + (mode === 'bare' ? 14 : 25), y + h / 2, 20, primary ? ink : this.gold);
    if (big && !icon) this.diamond(x + w - 31, y + h / 2, 3.1, col, true);
    this.text(
      label,
      x + w / 2 + (icon ? 11 : 0),
      y + h / 2,
      big ? 19 : 15.5,
      col,
      'center',
      w - (icon ? 38 : 24),
      big ? 'bs' : '',
    );
  }
  tool(id, label, icon, cx, cy, fn, dim = 46) {
    const r = dim / 2,
      down = this.hot(id, label, cx - r, cy - r, dim, dim, fn);
    this.panel(
      cx - r + 3,
      cy - r + 3,
      dim - 6,
      dim - 6,
      down ? '#365255' : 'rgba(6,18,24,.73)',
      'rgba(239,228,191,.55)',
      6,
    );
    this.icon(icon, cx, cy, 22, paper);
  }
  badge(x, y, hot) {
    if (hot) {
      this.circle(x, y, 5.4, '#d64b39');
      this.circle(x, y, 5.5, '#ffd886', 1);
    }
  }
  tabs(arr, x, y, w, index, select, prefix = 'tab') {
    const sw = w / arr.length;
    for (const [i, label] of arr.entries())
      this.button(
        prefix + '-' + i,
        label,
        x + i * sw + 2,
        y,
        sw - 4,
        39,
        () => select(i),
        index === i ? 'gold' : '',
      );
  }
  pager(count, page, select, y = this.h - 38, x = this.x) {
    if (count < 2) return;
    this.tool('prev', '上一页', 'left', x - 79, y, () => select((page + count - 1) % count));
    this.tool('next', '下一页', 'right', x + 79, y, () => select((page + 1) % count));
    this.text(page + 1 + '  /  ' + count, x, y, 17, this.gold);
  }
  background() {
    this.fill('rgba(4,14,19,.76)');
    crop(this.c, this.a.art.salon, 15, 15, this.w - 30, this.h - 30, 0.5, 0.5);
    this.fade(15, 15, this.w - 30, this.h - 30, [
      'rgba(7,21,23,.35)',
      'rgba(9,27,30,.66)',
      'rgba(2,12,17,.71)',
    ]);
    this.panel(12, 11, this.w - 24, this.h - 22, 'rgba(6,25,28,.77)', 'rgba(238,206,140,.61)', 11);
    this.panel(16, 15, this.w - 32, this.h - 30, null, 'rgba(238,206,140,.26)', 9);
    for (const x of [21, this.w - 21])
      for (const y of [20, this.h - 20]) {
        const dx = x === 21 ? 1 : -1,
          dy = y === 20 ? 1 : -1;
        this.diamond(x, y, 2.7);
        this.line(
          [x + dx * 4, y, x + dx * 20, y, x + dx * 4, y + dy * 4, x, y + dy * 20, x, y + dy * 4],
          'rgba(244,206,139,.52)',
          0.75,
        );
      }
  }
  header(title, back, tail = '') {
    this.background();
    this.button('back', '返回', 30, 19, 80, 40, back, 'bare', 'left');
    this.title = title;
    if (this.a.tip && !this.a.notice) return;
    this.spaced(title, this.x, 37, 24, 4, this.gold, 'bs');
    this.ornament(this.x, 60, 211);
    this.text(
      tail,
      this.w - 34 - this.a.size.capsule,
      37,
      15,
      quiet,
      'right',
      this.w * 0.3 - this.a.size.capsule,
    );
  }
}
