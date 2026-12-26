// All scene coordinates are in 390-wide design units. Drawing and hit regions share
// this transform on web and on the native WeChat canvas, including the capsule inset.
export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export const artFiles = [
  'sky.jpg',
  'port.jpg',
  'fleet.png',
  'islands.jpg',
  'vistas.jpg',
  'vistas2.jpg',
  'pilot.png',
  'title.png',
  'symbols.png',
  'crew.png',
  'parts.png',
  'faces.png',
];
export const ink = '#152e46',
  brown = '#673e26',
  gold = '#ffb722';
export const skins = {
  paper: ['#fffef5', '#fff1d7', '#ffe2b8', '#c48446', '#704629'],
  cream: ['#fffcf1', '#fff6e6', '#ffebc6', '#cea677', '#8c6545'],
  orange: ['#ffea54', '#ffb217', '#f77a05', '#ae400a', '#653016'],
  lemon: ['#fff693', '#ffce29', '#ff9916', '#cb6111', '#7d410f'],
  teal: ['#45f5ef', '#0ebab7', '#097e98', '#115576', '#113e56'],
  mint: ['#adfa75', '#53c951', '#1b9c67', '#146856', '#0c4941'],
  blue: ['#7fdcfb', '#35a7eb', '#1973be', '#194881', '#173c69'],
  lilac: ['#e6bdff', '#be8bfd', '#7e53c8', '#5e428e', '#452f74'],
  rose: ['#ffc2b1', '#ff7f71', '#e15257', '#a43648', '#662e41'],
  metal: ['#f2f4f7', '#a8bed2', '#6d86a2', '#4c5f7c', '#253d60'],
  night: ['#265679', '#14446c', '#103055', '#0d2b4e', '#0c2345'],
};
const parts = {
  cage: [47, 8, 162, 263],
  chute: [268, 78, 231, 130],
  wing: [3, 383, 250, 60],
  plane: [260, 318, 249, 172],
  brick: [14, 611, 228, 91],
  teal: [271, 611, 228, 91],
};
const faces = [
  [1, 0, 504, 322],
  [633, 0, 663, 321],
  [48, 326, 465, 321],
  [581, 327, 714, 321],
];
const paths = {
  back: [
    [-0.02, -0.67],
    [-0.77, 0],
    [-0.02, 0.67],
    [-0.02, 0.24],
    [0.76, 0.24],
    [0.76, -0.24],
    [-0.02, -0.24],
  ],
  go: [
    [-0.45, -0.72],
    [0.71, 0],
    [-0.45, 0.72],
  ],
  next: [
    [-0.28, -0.55],
    [0.33, 0],
    [-0.28, 0.55],
  ],
  prev: [
    [0.28, -0.55],
    [-0.33, 0],
    [0.28, 0.55],
  ],
  check: [
    [-0.68, -0.02],
    [-0.2, 0.48],
    [0.69, -0.52],
  ],
  home: [
    [-0.86, -0.04],
    [0, -0.79],
    [0.86, -0.04],
    [0.61, -0.04],
    [0.61, 0.67],
    [0.16, 0.67],
    [0.16, 0.18],
    [-0.16, 0.18],
    [-0.16, 0.67],
    [-0.61, 0.67],
    [-0.61, -0.04],
  ],
  close: [
    [-0.55, -0.55],
    [0.55, 0.55],
  ],
  edit: [
    [-0.69, 0.69],
    [-0.53, 0.16],
    [0.3, -0.67],
    [0.66, -0.31],
    [-0.16, 0.54],
  ],
  share: [
    [-0.8, 0.6],
    [-0.67, -0.05],
    [-0.27, -0.41],
    [0.15, -0.41],
    [0.15, -0.8],
    [0.87, -0.12],
    [0.15, 0.55],
    [0.15, 0.15],
    [-0.32, 0.2],
  ],
  plus: [
    [-0.61, 0],
    [0.61, 0],
  ],
  minus: [
    [-0.58, 0],
    [0.58, 0],
  ],
  send: [
    [-0.87, -0.06],
    [0.86, -0.76],
    [0.38, 0.81],
    [0.04, 0.36],
    [0.48, -0.35],
    [-0.18, 0.16],
  ],
  volume: [
    [-0.78, -0.24],
    [-0.36, -0.24],
    [0.15, -0.7],
    [0.15, 0.7],
    [-0.36, 0.24],
    [-0.78, 0.24],
  ],
  retry: [
    [-0.88, -0.56],
    [-0.84, 0.06],
    [-0.22, -0.05],
  ],
  arrow: [
    [-0.46, 0.1],
    [0, -0.54],
    [0.46, 0.1],
  ],
};
export function layout(width, height, insets = {}) {
  const top = insets.top || 0,
    bottom = insets.bottom || 0;
  const scale = Math.min(width / 390, (height - top - bottom) / 660);
  const h = clamp((height - top - bottom) / scale, 660, 920);
  return {
    w: 390,
    h,
    left: (width - 390 * scale) / 2,
    top: top + (height - top - bottom - h * scale) / 2,
    scale,
    width,
    height,
  };
}
export class Painter {
  constructor(ctx, art) {
    this.c = ctx;
    this.art = art;
    this.buttons = [];
    this.widths = new Map();
    this.gradients = new Map();
  }
  begin(app) {
    this.app = app;
    this.h = app.size.h;
    this.buttons = [];
    this.t = app.settings.reduce ? 0 : app.time;
    this.accent = app.color;
    this.c.lineJoin = 'round';
    this.c.lineCap = 'round';
    this.c.textBaseline = 'middle';
  }
  grad(y, h, ...stops) {
    const key = [y, h, ...stops].join('|');
    if (this.gradients.has(key)) return this.gradients.get(key);
    const g = this.c.createLinearGradient(0, y, 0, y + h);
    stops.forEach((color, i) => g.addColorStop(i / (stops.length - 1), color));
    if (this.gradients.size > 192) this.gradients.clear();
    this.gradients.set(key, g);
    return g;
  }
  round(x, y, w, h, r = 0) {
    const c = this.c;
    r = Math.min(r, w * 0.5, h * 0.5);
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.arcTo(x + w, y, x + w, y + r, r);
    c.lineTo(x + w, y + h - r);
    c.arcTo(x + w, y + h, x + w - r, y + h, r);
    c.lineTo(x + r, y + h);
    c.arcTo(x, y + h, x, y + h - r, r);
    c.lineTo(x, y + r);
    c.arcTo(x, y, x + r, y, r);
    c.closePath();
  }
  paint(fill, line, lw) {
    const c = this.c;
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (line) {
      c.lineWidth = lw || 1;
      c.strokeStyle = line;
      c.stroke();
    }
  }
  rect(x, y, w, h, r, fill, line, lw) {
    if (w <= 0 || h <= 0) return;
    this.round(x, y, w, h, r);
    this.paint(fill, line, lw);
  }
  dot(x, y, r, fill, line, lw) {
    if (r <= 0) return;
    this.c.beginPath();
    this.c.arc(x, y, r, 0, 2 * Math.PI);
    this.paint(fill, line, lw);
  }
  line(points, stroke, w = 2, fill = null) {
    const c = this.c;
    c.beginPath();
    points.forEach(([x, y], i) => (i === 0 ? c.moveTo(x, y) : c.lineTo(x, y)));
    if (fill) c.closePath();
    this.paint(fill, stroke, w);
  }
  transform(x, y, angle, sx, sy, fn) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    if (angle) c.rotate(angle);
    c.scale(sx, sy);
    fn();
    c.restore();
  }
  alpha(a, fn) {
    if (a <= 0) return;
    const c = this.c;
    c.save();
    c.globalAlpha *= Math.min(1, a);
    fn();
    c.restore();
  }
  font(size, bold = true) {
    this.c.font =
      (bold ? 'bold ' : '') +
      size +
      'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
  }
  width(s) {
    const key = this.c.font + '|' + s;
    if (this.widths.has(key)) return this.widths.get(key);
    const w = this.c.measureText(s).width;
    if (this.widths.size > 800) this.widths.clear();
    this.widths.set(key, w);
    return w;
  }
  text(
    s,
    x,
    y,
    sz = 16,
    color = ink,
    align = 'center',
    max = 360,
    outline = '',
    lw = 3,
    bold = true,
  ) {
    if (s == null || s === '') return;
    const c = this.c;
    s = String(s);
    this.font(sz, bold);
    if (max && this.width(s) > max)
      this.font(Math.max(9, Math.floor((sz * max) / this.width(s))), bold);
    c.textAlign = align;
    if (outline) {
      c.lineWidth = lw;
      c.strokeStyle = outline;
      c.strokeText(s, x, y);
    }
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  lines(value, max, size = 15) {
    this.font(size, false);
    const out = [];
    for (const para of String(value).split('\n')) {
      let s = '';
      for (const ch of para) {
        if (s && this.width(s + ch) > max) {
          out.push(s);
          s = '';
        }
        s += ch;
      }
      out.push(s);
    }
    return out;
  }
  // Truncate on glyph boundaries. Full user text is available from its detail page.
  short(s, max, size) {
    this.font(size);
    if (this.width(s) <= max) return s;
    let out = '';
    for (const ch of String(s)) {
      if (this.width(out + ch + '…') > max) break;
      out += ch;
    }
    return out + '…';
  }
  backdrop(name, x, y, w, h, src) {
    const r = this.app.platform.bleed ? this.app.size : null;
    if (r) {
      const pad = r.top / r.scale;
      y -= pad;
      h += r.height / r.scale - r.h;
      const side = Math.max(0, r.left / r.scale);
      x -= side;
      w += side * 2;
    }
    // Cover the short vertical entrance animation, including safe area insets.
    this.image(name, x, y - 12, w, h + 12, src);
  }
  image(name, x, y, w, h, src) {
    const img = this.art[name];
    if (!img || w <= 0 || h <= 0) return;
    if (src) this.c.drawImage(img, ...src, x, y, w, h);
    else this.c.drawImage(img, x, y, w, h);
  }
  part(id, x, y, w, h) {
    this.image('parts', x - w / 2, y - h / 2, w, h, parts[id]);
  }
  face(n, x, y, w) {
    const src = faces[n];
    this.image('faces', x - w / 2, y - (w * src[3]) / src[2], w, (w * src[3]) / src[2], src);
  }
  crew(row, col, x, y, size, head = false) {
    const f = head ? 1 : 0.94;
    this.image('crew', x - (size * f) / 2, y - size / 2, size * f, size, [
      173 * col + (head ? 36 : 1),
      184 * row + 1,
      head ? 101 : 171,
      head ? 101 : 182,
    ]);
  }
  icon(n, x, y, size, color = brown) {
    if (typeof n === 'number')
      this.image('symbols', x - size / 2, y - size / 2, size, size, [
        (n % 4) * 148 + 1,
        Math.floor(n / 4) * 148 + 1,
        146,
        146,
      ]);
    else if (n === 'plane') this.part(n, x, y, size * 1.18, size * 0.81);
    else this.glyph(n, x, y, size, color);
  }
  glyph(n, x, y, size, color) {
    const c = this.c,
      r = size / 2;
    this.transform(x, y, 0, r, r, () => {
      const path = paths[n];
      const stroke = ['prev', 'next', 'check', 'plus', 'close', 'arrow', 'minus'].includes(n);
      if (path) this.line(path, color, stroke ? 0.26 : 0.1, stroke ? null : color);
      if (n === 'retry' || n === 'volume') {
        c.beginPath();
        if (n === 'retry') c.arc(0, 0, 0.61, 2.27, 3.01, true);
        else c.arc(0.1, 0, 0.57, -0.84, 0.84);
        this.paint(null, color, 0.23);
      }
      if (n === 'pause' || n === 'video') {
        if (n === 'pause') {
          for (const a of [-0.39, 0.1]) this.rect(a, -0.51, 0.29, 1.02, 0.1, color);
        } else {
          this.rect(-0.78, -0.57, 1.56, 1.14, 0.22, '#fffbe2', ink, 0.09);
          this.line(
            [
              [-0.2, -0.36],
              [0.4, 0],
              [-0.2, 0.36],
            ],
            null,
            1,
            ink,
          );
        }
      }
      if (n === 'plus')
        this.line(
          [
            [0, -0.61],
            [0, 0.61],
          ],
          color,
          0.26,
        );
      if (n === 'close')
        this.line(
          [
            [0.55, -0.55],
            [-0.55, 0.55],
          ],
          color,
          0.26,
        );
      if (n === 'lock') {
        c.beginPath();
        c.arc(0, -0.22, 0.35, Math.PI, Math.PI * 2);
        this.paint(null, color, 0.18);
        this.rect(-0.55, -0.24, 1.1, 0.86, 0.2, color);
        this.dot(0, 0.1, 0.12, '#fff4db');
      }
      if (n === 'copy') {
        this.rect(-0.62, -0.62, 0.88, 1.01, 0.13, null, color, 0.16);
        this.rect(-0.23, -0.32, 0.88, 1.01, 0.13, '#ffe6b7', color, 0.16);
      }
      if (n === 'endless') {
        c.beginPath();
        c.moveTo(0, 0);
        for (const d of [1, -1]) {
          c.bezierCurveTo(0.96 * d, -1.54 * d, 1.42 * d, 1.42 * d, 0, 0);
        }
        this.paint(null, color, 0.25);
      }
      if (n === 'help' || n === 'info') this.text(n === 'help' ? '?' : 'i', 0, 0, 1.62, color);
    });
  }
  panel(x, y, w, h, r = 23, style = 'cream', depth = 4) {
    const [top, mid, low, base, edge] = skins[style];
    if (depth) this.rect(x, y + depth + 2, w, h, r, 'rgba(30,46,65,.26)');
    this.rect(x, y, w, h + depth, r, base, edge, 1.6);
    this.rect(x, y, w, h, r, this.grad(y, h, top, mid, low), '#fff8df', 1.8);
    if (h >= 24)
      this.rect(
        x + 2,
        y + 2,
        w - 4,
        h - 4,
        r - 2,
        null,
        style === 'cream' || style === 'paper' ? '#d7a77a' : '#fff6cf99',
        1.2,
      );
  }
  bar(x, y, w, h, value, tone = 'mint') {
    this.rect(x, y, w, h, h / 2, '#886e5a', '#fff9e9', 1);
    this.rect(x + 1, y + 1, w - 2, h - 2, h / 2, '#b8a289');
    this.rect(
      x + 1,
      y + 1,
      (w - 2) * clamp(value, 0, 1),
      h - 2,
      h / 2,
      this.grad(y, h, ...skins[tone].slice(0, 3)),
      skins[tone][3],
    );
  }
  badge(x, y, value = '') {
    this.dot(x, y, value ? 10 : 6, '#d33415', '#872715', 1);
    this.dot(x, y - 1, value ? 9 : 5, '#ff4831', '#ffb894');
    if (value) this.text(value, x, y, 11, 'white');
  }
  avatar(x, y, size, who = 0, ring = false) {
    this.dot(x, y + 1, size / 2, ring ? '#ffba14' : '#ffefc8', '#7c451f', 2);
    const r = size / 2 - 3;
    this.dot(x, y, r, this.grad(y - r, 2 * r, '#a4e4fa', '#1d798f'), ring ? '#fff6b0' : ink, 1.5);
    this.c.save();
    this.c.clip();
    this.crew(who, 1, x, y + size * 0.04, size * 1.02, true);
    this.c.restore();
    if (ring) this.icon(14, x + r * 0.71, y + r * 0.75, size * 0.42);
  }
  hit(id, label, x, y, w, h, act, disabled = false, role = 'button') {
    if (!id || !act) return;
    this.buttons.push({ id, label, x, y, w, h, act, disabled, role });
  }
  btn(
    id,
    label,
    box,
    act,
    {
      tone = 'paper',
      symbol,
      text = symbol === undefined ? label : '',
      sz = 18,
      icon,
      disabled = false,
      r,
      outline = false,
      depth = 4,
    } = {},
  ) {
    const [x, y, w, h] = box,
      cx = x + w / 2,
      cy = y + h / 2;
    const down = this.app.pressed === id && !!id;
    const tall = Math.max(44, h);
    this.hit(id, label, x, cy - tall / 2, w, tall, act, disabled);
    const fill = disabled ? 'metal' : tone === 'accent' ? this.accent : tone;
    const light =
      ['teal', 'blue', 'rose', 'mint', 'night', 'lilac', 'metal'].includes(fill) || outline;
    const color = light ? '#fffdf3' : ink;
    const c = this.c;
    c.save();
    if (down) c.translate(0, depth);
    this.panel(x, y, w, h, r ?? h * 0.47, fill, down ? 0 : depth);
    const size = icon ?? Math.min(h * 0.79, sz + 12);
    const withIcon = symbol != null;
    const max = w - 14 - (withIcon ? size + 3 : 0);
    this.font(sz);
    const span = text ? Math.min(max, this.width(text)) : 0;
    if (withIcon)
      this.icon(symbol, cx - (text ? (span + 5) * 0.5 : 0), cy, size, light ? '#fffce4' : brown);
    if (text)
      this.text(
        text,
        cx + (withIcon ? (size + 5) / 2 : 0),
        cy + 1,
        sz,
        color,
        'center',
        max,
        light ? skins[fill][4] : '#fff3cd',
        light ? Math.max(2.5, sz * 0.15) : 2,
      );
    c.restore();
  }
  get splitHeader() {
    return this.tap && this.tap.rightAt(383, 4, 54) < 202 && this.tap.below(325, 4, 58, 54) === 4;
  }
  get headerRight() {
    return this.splitHeader ? 383 : (this.tap?.rightAt(383, 4, 54) ?? 383);
  }
  header(title, back = true, help = null) {
    const leftEnd = this.splitHeader ? this.tap.rightAt(383, 4, 54) : this.headerRight;
    const center = this.splitHeader ? (leftEnd + 68) / 2 : Math.min(195, (leftEnd + 8) / 2);
    const w = this.splitHeader
      ? leftEnd - 68
      : Math.min(center * 2 - 148, clamp(title.length * 23 + 46, 120, 204));
    this.part('wing', center, 33, w + 72, 44);
    this.panel(center - w / 2, 9, w, 44, 16, 'paper', 3);
    this.text(title, center, 32, 23, ink, 'center', w - 26, '#fffdf4', 3);
    if (back)
      this.btn('back', '返回', [13, 10, 48, 42], () => this.app.back(), {
        symbol: 'back',
        icon: 29,
      });
    if (help)
      this.btn('help', '查看说明', [Math.min(329, this.headerRight - 48), 10, 48, 42], help, {
        symbol: 'help',
        icon: 30,
      });
  }
  tabs(items, selected, change, y = 72, x = 13, w = 364, prefix = 'tab') {
    const col = (w + 6) / items.length;
    items.forEach((name, i) =>
      this.btn(prefix + '-' + i, name, [x + i * col, y, col - 6, 40], () => change(i), {
        tone: selected === i ? 'lemon' : 'paper',
        sz: 16,
        depth: 3,
      }),
    );
  }
  pages(v, total, per, y = this.h - 60) {
    const last = Math.max(0, Math.ceil(total / per) - 1);
    v.page = clamp(v.page || 0, 0, last);
    if (!last) return 0;
    this.btn(
      'prev',
      '上一页',
      [94, y, 54, 40],
      () => {
        v.page--;
      },
      { symbol: 'prev', disabled: v.page === 0 },
    );
    this.btn(
      'next',
      '下一页',
      [242, y, 54, 40],
      () => {
        v.page++;
      },
      { symbol: 'next', disabled: v.page === last },
    );
    this.rect(155, y + 4, 80, 34, 17, '#123954cd');
    this.text(v.page + 1 + ' / ' + (last + 1), 195, y + 21, 16, 'white');
    return v.page * per;
  }
}
