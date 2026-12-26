import { Controls } from './Controls';
import { fruitArt } from './Crops';
export type PaintPort = {
  image: (
    name: string,
    x: number,
    y: number,
    w: number,
    h?: number,
    tint?: string,
    angle?: number,
  ) => void;
  box: (
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    r?: number,
    edge?: string,
    stroke?: number,
  ) => void;
  text: (
    label: string,
    x: number,
    y: number,
    size: number,
    color: string,
    max: number,
    bold: boolean,
    align: 'center' | 'left',
    edge: string,
  ) => void;
};

export const mid = 195,
  milk = '#fff1d0',
  brown = '#543520',
  cream = '#fffaf0',
  leaf = '#3e7026';
export class Board {
  constructor(
    readonly overlay?: () =>
      | { left: number; right: number; top: number; bottom: number }
      | undefined,
  ) {}
  tap?: {
    top: number;
    rightAt(right: number, y: number, h: number): number;
    below(x: number, y: number, w: number, h: number): number;
  };
  safeY(y: number) {
    return Math.max(y, (this.tap?.top || 0) + 28);
  }
  belowMenu(x: number, y: number, w: number, h: number) {
    if (!this.tap) return y;
    // Controls.hit expands every UI target to a minimum of 49 units.
    w = Math.max(w, 49);
    h = Math.max(h, 49);
    y = Math.max(y, this.tap.top + h / 2 + 3);
    return this.tap.below(x + this.pad - w / 2, y - h / 2, w, h) + h / 2;
  }
  clearHud = false;
  controls = new Controls();
  p!: PaintPort;
  h = 780;
  w = 390;
  get pad() {
    return (this.w - 390) / 2;
  }
  get left() {
    return -this.pad;
  }
  get right() {
    return 390 + this.pad;
  }
  get hits() {
    return this.controls.hits;
  }
  get pressed() {
    return this.controls.pressed;
  }
  hit = this.controls.hit.bind(this.controls);
  layout(p: PaintPort, h: number, w: number) {
    this.controls.hits = [];
    this.h = h;
    this.w = w;
    const dx = this.pad;
    this.p =
      dx === 0
        ? p
        : {
            box: (x, y, ...args) => p.box(x + dx, y, ...args),
            text: (name, x, y, ...args) => p.text(name, x + dx, y, ...args),
            image: (name, x, y, ...args) => p.image(name, x + dx, y, ...args),
          };
  }
  text(
    value: string | number,
    x: number,
    y: number,
    size = 16,
    color = brown,
    max = 340,
    edge = '',
  ) {
    this.p.text(String(value), x, y, size, color, max, true, 'center', edge);
  }
  rect(x: number, y: number, w: number, h: number, c: string, r = 18, edge = '', stroke = 1) {
    this.p.box(x - w / 2, y - h / 2, w, h, c, r, edge, stroke);
  }
  paper(x: number, y: number, w: number, h: number, kind = 'milk', r = 20) {
    if (this.clearHud) {
      if (kind === 'green') this.rect(x, y, w, h, '#3059218f', r, '#e9f8cb99', 1);
      else if (kind === 'milk') this.rect(x, y, w, h, '#12241527', r, '#ffffed61', 1);
      return;
    }
    const green = kind === 'green',
      off = kind === 'off';
    this.rect(x, y + 4, w + 3, h + 3, '#3b200f50', r + 2);
    this.rect(x, y + 2, w, h, green ? '#304d20' : '#b27b3d', r, '#754323', 1.4);
    this.rect(
      x,
      y - 1,
      w - 2,
      h - 2,
      green ? '#6b982c' : off ? '#dfd4ae' : milk,
      r,
      green ? '#ffedac' : '#fff7d8',
      2,
    );
    this.rect(x, y - h * 0.2, w - 10, h * 0.43, green ? '#d0eb6936' : '#fffaf04d', r);
  }
  button(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    run: () => void,
    kind = 'green',
    h = 46,
    size = 17,
  ) {
    const yy = y + (this.pressed === id ? 3 : 0);
    this.paper(x, yy, w, h, kind, h / 2);
    this.text(
      label,
      x,
      yy,
      size,
      this.clearHud ? cream : kind === 'green' ? cream : kind === 'off' ? '#67563d' : brown,
      w - 14,
      this.clearHud ? '#263622' : kind === 'green' ? '#315919' : '',
    );
    if (kind !== 'off') this.hit(id, label, x, y, w, h, run);
  }

  tool(
    id: string,
    label: string,
    key: string,
    x: number,
    y: number,
    run: () => void,
    size = 57,
    active = false,
  ) {
    const n = this.pressed === id ? 3 : 0;
    this.paper(x, y + n, size, size + 6, active ? 'green' : 'milk', 16);
    this.p.image(key, x, y - 9 + n, size * 0.63);
    this.text(
      label,
      x,
      y + 16 + n,
      13,
      this.clearHud || active ? cream : brown,
      size - 4,
      this.clearHud ? '#233524' : '',
    );
    this.hit(id, label, x, y, size + 2, size + 8, run);
  }
  chip(id: string, label: string, key: string, x: number, y: number, run: () => void, size = 42) {
    const n = this.pressed === id ? 3 : 0;
    this.paper(x, y + n, size, size, 'milk', size / 2);
    this.p.image(key, x, y + n, size * 0.78);
    this.hit(id, label, x, y, size + 4, size + 4, run);
  }
  tag(label: string, x: number, y: number, width = 216, size = 14) {
    this.rect(x, y, width, 31, '#2d261be0', 16, '#fff3b590', 1);
    this.text(label, x, y, size, cream, width - 13);
  }
  progress(x: number, y: number, w: number, t: number) {
    this.rect(x, y, w, 9, '#9074416f', 5);
    const fill = Math.max(8, Math.min(1, t) * w);
    this.rect(x - w / 2 + fill / 2, y, fill, 8, '#659338', 4, '#345b28');
  }
  panel(label: string, height: number, back: () => void) {
    const y = (this.h - height) / 2;
    this.controls.hits = [];
    this.rect(mid, this.h / 2, this.w + 40, this.h + 300, '#14282766', 0);
    this.rect(mid, this.h / 2 + 5, 350, height, '#361b1166', 32);
    this.p.image('paper', mid, this.h / 2, 372, height + 30);
    this.p.image('plank', mid, y + 5, 240, 78);
    this.text(label, mid, y + 8, 23, cream, 188, '#6b3617');

    // H5's draggable developer control may cover the dismiss target on
    // short screens. Both ends of the title plank have a free margin.
    const toggle = this.overlay?.();
    const closeY = y + 13;
    const covered = (x: number) =>
      this.belowMenu(x, closeY, 48, 48) !== closeY ||
      (toggle &&
        toggle.left < this.pad + x + 24 &&
        toggle.right > this.pad + x - 24 &&
        toggle.top < closeY + 24 &&
        toggle.bottom > closeY - 24);
    const closeX = covered(344) && !covered(46) ? 46 : 344;
    this.button(
      'close',
      '×',
      closeX,
      this.belowMenu(closeX, closeY, 49, 49),
      41,
      back,
      'milk',
      39,
      24,
    );
    return y;
  }

  pager(id: string, index: number, count: number, y: number, change: (page: number) => void) {
    if (count <= 1) return;
    this.text(index + 1 + ' / ' + count, mid, y, 16, leaf);
    for (const dir of [-1, 1])
      this.button(
        id + (dir < 0 ? '-prev' : '-next'),
        dir < 0 ? '‹ 上一页' : '下一页 ›',
        mid + dir * 104,
        y,
        100,
        () => change((index + dir + count) % count),
        'milk',
        44,
        15,
      );
  }
  basket(x: number, y: number, w: number, fruit: number[]) {
    this.p.image('shade', x, y + w * 0.28, w * 1.26, 29);
    this.p.image('art8', x, y, w);
    const pile = [
      [0, 0],
      [-0.23, -0.01],
      [0.23, -0.01],
      [-0.12, -0.13],
      [0.12, -0.13],
      [0, -0.23],
    ];
    const items: number[] = [];
    fruit.forEach((v, i) => {
      for (let j = 0; j < Math.min(v, 6); j++) items.push(i);
    });
    items
      .slice(-6)
      .forEach((n, i) =>
        this.p.image(fruitArt(n), x + w * pile[i][0], y + w * (pile[i][1] - 0.14), w * 0.28),
      );
  }
}
