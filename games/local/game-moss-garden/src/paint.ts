import type { View, HitArea, Art } from './view.ts';
import { goodsArt } from './meadow.ts';

type Ink = CanvasRenderingContext2D;
export const MILK = '#fff5d9',
  GOLD = '#ffdb83',
  FOAM = '#c5e1ec',
  DEEP = '#092042',
  WOOD = '#592d1a';
export type Tone = 'blue' | 'gold' | 'dim' | 'jade' | 'danger';
const palette: Record<Tone, string[]> = {
  blue: ['#224c7c', '#10294e', '#7ca5be', '#041831'],
  gold: ['#fff3aa', '#ffb134', '#fff1af', '#aa521f'],
  jade: ['#3a9591', '#176366', '#99ebd3', '#093e4a'],
  dim: ['#193555', '#122946', '#446485', '#051c37'],
  danger: ['#bf545a', '#852f48', '#ffc3a2', '#3d1430'],
};

export class Paint {
  hits: HitArea[] = [];
  w = 390;
  h: number;
  z: number;
  ox: number;
  oy: number;
  min: number;
  top: number;
  headerRight: number;
  menuRight: number;
  theme: number;
  accent: number;
  c: Ink;
  v: View;
  constructor(c: Ink, v: View) {
    this.c = c;
    this.v = v;
    this.z = Math.min(v.width / 390, v.height / 635);
    this.h = Math.min(910, v.height / this.z);
    this.ox = (v.width - this.w * this.z) / 2;
    this.oy = (v.height - this.h * this.z) / 2;
    this.min = Math.min(57, Math.max(46, (v.minimumTouchSize ?? 44) / this.z));
    this.top = Math.max(12, (this.h - 645) * 0.125);
    const m = v.menu;
    if (m) this.top = Math.max(this.top, (m.safeTop - this.oy) / this.z + 6);
    this.menuRight = m ? (m.right - this.ox) / this.z : Infinity;
    this.headerRight =
      m &&
      m.top < this.oy + (this.top + 55) * this.z &&
      m.bottom > this.oy + (this.top - 5) * this.z
        ? Math.min(372, (m.left - this.ox) / this.z)
        : 372;
    this.theme =
      (v.page === 'preview' || v.page === 'buy') && v.item?.slot === '夜色'
        ? v.item.art
        : goodsArt(v.meadow.wallet, '夜色');
    this.accent = v.meadow.accent ? v.meadow.accent - 1 : this.theme;
    c.save();
    c.fillStyle = '#06142c';
    c.fillRect(0, 0, v.width, v.height);
    c.translate(this.ox, this.oy);
    c.scale(this.z, this.z);
    this.round(0, 0, this.w, this.h, 0);
    c.clip();
  }
  end() {
    this.c.restore();
    return this.hits;
  }
  get mid() {
    return this.w / 2;
  }
  hit(id: string, label: string, x: number, y: number, w: number, h: number) {
    const height = id.startsWith('cell:') ? h : Math.max(this.min, h);
    const width = id.startsWith('cell:') ? w : Math.max(this.min, w);
    this.hits.push({
      id,
      label,
      x: this.ox + (x + (w - width) / 2) * this.z,
      y: this.oy + (y + (h - height) / 2) * this.z,
      width: width * this.z,
      height: height * this.z,
    });
  }
  round(x: number, y: number, w: number, h: number, r: number) {
    const c = this.c;
    r = Math.max(0, Math.min(w / 2, h / 2, r));
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }
  box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string | CanvasGradient,
    stroke?: string,
    sw = 1,
  ) {
    this.round(x, y, w, h, r);
    const c = this.c;
    c.fillStyle = fill;
    c.fill();
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = sw;
      c.stroke();
    }
  }
  color(y: number, h: number, a: string, b: string) {
    const g = this.c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  line(x: number, y: number, xx: number, yy: number, color: string, n = 2) {
    const c = this.c;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(xx, yy);
    c.strokeStyle = color;
    c.lineWidth = n;
    c.lineCap = 'round';
    c.stroke();
  }
  dot(x: number, y: number, r: number, color: string) {
    const c = this.c;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  }
  text(
    t: string | number,
    x: number,
    y: number,
    size = 16,
    color = MILK,
    max = 355,
    align: CanvasTextAlign = 'center',
    bold = true,
  ) {
    const c = this.c,
      s = String(t);
    c.save();
    c.font = (bold ? 'bold ' : '') + size + 'px "Microsoft YaHei", "PingFang SC", sans-serif';
    c.textAlign = align;
    c.textBaseline = 'middle';
    const width = c.measureText?.(s)?.width ?? 0;
    c.fillStyle = color;
    if (width > max) {
      c.translate(x, y);
      c.scale(max / width, 1);
      c.fillText(s, 0, 0);
    } else c.fillText(s, x, y);
    c.restore();
  }
  image(key: keyof Art, x: number, y: number, w: number, h: number) {
    const img = this.v.art[key];
    if (!img) return false;
    this.c.drawImage(img, x, y, w, h);
    return true;
  }
  sprite(n: number, x: number, y: number, s: number, bunny = false) {
    const cols = bunny ? 3 : 4;
    const src = bunny ? this.v.art.rabbits : this.v.art.tools;
    if (src) {
      const unit = bunny ? 216 : 128;
      this.c.drawImage(
        src,
        (n % cols) * unit,
        Math.floor(n / cols) * unit,
        unit,
        unit,
        x - s / 2,
        y - s / 2,
        s,
        s,
      );
      return;
    }
    if (!bunny) {
      this.text(
        [
          '★',
          '书',
          '图',
          '时',
          '日',
          '礼',
          '转',
          '店',
          '榜',
          '包',
          '赛',
          '信',
          '灯',
          '撤',
          '×',
          '设',
        ][n],
        x,
        y,
        s * 0.6,
        GOLD,
        s,
      );
      return;
    }
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.scale(s / 50, s / 50);
    this.box(-14, -20, 9, 22, 5, MILK, DEEP, 2);
    this.box(4, -20, 9, 22, 5, MILK, DEEP, 2);
    this.box(-18, -9, 36, 28, 14, MILK, DEEP, 2);
    this.dot(-6, 4, 2, DEEP);
    this.dot(6, 4, 2, DEEP);
    this.dot(0, 9, 2, '#ef9385');
    c.restore();
  }
  bun(n: number, x: number, y: number, s: number) {
    this.sprite(n, x, y, s, true);
  }
  bg(home = false) {
    const c = this.c,
      h = this.h;
    if (!home && this.theme && this.v.art.scenes) {
      c.drawImage(this.v.art.scenes, (this.theme - 1) * 640 + 4, 0, 632, 1280, 0, 0, this.w, h);
      this.box(0, 0, this.w, h * 0.23, 0, this.color(0, h * 0.23, '#03122c94', '#04132705'));
      return;
    }
    if (!this.image(home ? 'meadow' : 'night', 0, 0, this.w, h)) {
      this.box(0, 0, this.w, h, 0, this.color(0, h, '#112451', '#185078'));
      for (let i = 0; i < 80; i++)
        this.dot(195 + Math.sin(i * 7) * 186, 5 + ((i * 31) % h), (i % 3) * 0.7, '#eeeacd99');
      if (home) this.bun(0, this.mid, h * 0.42, h * 0.38);
    }
    if (this.theme) {
      const purple = this.theme === 1;
      this.box(
        0,
        0,
        this.w,
        h,
        0,
        this.color(0, h, purple ? '#ec7ec139' : '#16b98d42', purple ? '#44125e85' : '#02433184'),
      );
      for (let i = 0; i < 36; i++) {
        const x = (i * 73 + 51) % 390,
          y = (i * 47 + 7) % h;
        this.dot(x, y, (i % 3) + 0.6, purple ? '#ffbaea77' : '#6bffdf77');
      }
    }
  }
  panel(x: number, y: number, w: number, h: number, tone: Tone = 'blue', r = 20, id = '') {
    const down = id && this.v.pressed === id ? 3 : 0;
    const [a, b, edge, base] =
      tone === 'blue' && this.accent
        ? this.accent === 1
          ? ['#604886', '#332456', '#bd9ed7', '#19152f']
          : ['#216064', '#103e4d', '#8bccc8', '#082137']
        : palette[tone];
    this.box(x, y + 4, w, h, r, base, '#03132780');
    this.box(x, y + down, w, h, r, this.color(y, h, a, b), edge, tone === 'gold' ? 2.3 : 1.4);
    this.box(
      x + 3,
      y + 3 + down,
      w - 6,
      h - 7,
      r - 3,
      '#ffffff00',
      tone === 'gold' ? '#fff8c6a6' : '#ffffff15',
      1,
    );
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h = 52,
    tone: Tone = 'blue',
    options: { icon?: number; size?: number; aria?: string; radius?: number } = {},
  ) {
    const { icon, size = 16, aria = label, radius = 18 } = options;
    this.panel(x, y, w, h, tone, radius, id);
    const cy = y + h / 2 + (id && id === this.v.pressed ? 3 : 0);
    if (icon !== undefined) this.sprite(icon, x + 24, cy, 34);
    const color = tone === 'gold' ? WOOD : tone === 'dim' ? '#90abc4' : MILK;
    this.text(
      label,
      x + w / 2 + (icon !== undefined ? 16 : 0),
      cy,
      size,
      color,
      w - (icon !== undefined ? 48 : 16),
    );
    if (id) this.hit(id, aria, x, y, w, h);
  }
  icon(id: string, label: string, num: number, x: number, y: number, bun = false) {
    this.panel(x - 23, y - 23, 46, 46, 'blue', 19, id);
    const cy = y + (this.v.pressed === id ? 3 : 0);
    if (num === -1) {
      this.line(x + 3, cy - 9, x - 6, cy, MILK, 4);
      this.line(x + 3, cy + 9, x - 6, cy, MILK, 4);
    } else if (num === -2) {
      for (const dx of [-8, 3]) this.box(x + dx, cy - 10, 5, 20, 1, MILK);
    } else this.sprite(num, x, cy, bun ? 48 : 34, bun);
    this.hit(id, label, x - 24, y - 23, 48, 46);
  }
  header(title: string, right?: [string, string, number], back = 'nav:back') {
    const y = this.top + 26;
    this.icon(back, '返回', -1, 42, y);
    const split = this.headerRight < 215 && this.menuRight < 310;
    const end = this.headerRight - (right && !split ? 55 : 0);
    const center = Math.min(195, (end + 76) / 2),
      max = Math.min(235, end - 76);
    this.text(title, center, y + 2, 24, '#071733', max);
    this.text(title, center, y, 24, MILK, max);
    if (right) this.icon(...right, split ? 347 : this.headerRight - 24, y);
  }
  card(
    id: string,
    n: number,
    title: string,
    desc: string,
    val: string,
    y: number,
    hot = false,
    h = 74,
  ) {
    this.panel(22, y, 346, h, hot ? 'jade' : 'blue', 18, id);
    const cy = y + h / 2 + (id && this.v.pressed === id ? 3 : 0);
    this.sprite(n < 0 ? -1 - n : n, 55, cy, 48, n < 0);
    this.text(title, 87, cy - (desc ? 10 : 0), 17, MILK, 163, 'left');
    if (desc) this.text(desc, 87, cy + 13, 13, FOAM, 187, 'left', false);
    this.text(val, 349, cy, 15, hot ? '#ffe794' : GOLD, 80, 'right');
    if (id) this.hit(id, [title, desc, val].filter(Boolean).join('，'), 22, y, 346, h);
  }
  bar(items: [string, string, number][], y: number, h = 80, selected = '') {
    this.panel(18, y, 354, h, 'blue', 23);
    const step = 344 / items.length;
    items.forEach(([id, label, n], i) => {
      const left = 23 + i * step,
        x = left + step / 2,
        cy = y + (id && this.v.pressed === id ? 3 : 0);
      if (id && id === selected)
        this.box(left + 2, cy + 5, step - 4, h - 10, 17, '#ffdf7a30', GOLD, 1.6);
      this.sprite(n < 0 ? -1 - n : n, x, cy + h * 0.35, Math.min(h * 0.6, 46), n < 0);
      this.text(label, x, cy + h * 0.76, 14, id ? MILK : '#9db4c9', step - 5);
      if (id) this.hit(id, label, left, y, step, h);
    });
  }
  note(message: string, y: number, limit = 332) {
    this.text(message, this.mid, y, 14, GOLD, limit);
  }
  toast(message: string, y: number) {
    this.box(24, y - 19, 342, 38, 18, '#071732f5', '#edc680');
    this.text(message, 195, y, 14, GOLD, 324);
  }
}
