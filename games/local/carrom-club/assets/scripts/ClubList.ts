import { Graphics, Mask, Node } from 'cc';
import { node, rect, type Target } from './TableView';

type Row = { group: Node; target?: Target };
type Bounds = { x: number; y: number; w: number; h: number };

// One snapshot per list. Only materialize visible rows, including the two clipped edges.
export class ClubList {
  private rows = new Map<number, Row>();
  private content: Node;
  private thumb?: Node;
  private travel = 0;
  private max: number;
  private velocity = 0;
  private offset = 0;

  constructor(
    parent: Node,
    private bounds: Bounds,
    private count: number,
    private height: number,
    private targets: Target[],
    private drawRow: (group: Node, index: number) => Pick<Target, 'name' | 'fn'> | void,
    private remember: (offset: number) => void,
    initial = 0,
  ) {
    const { x, y, w, h } = bounds;
    const clip = node(parent, '列表视口', x + w / 2, y + h / 2, w, h);
    clip.addComponent(Mask).type = Mask.Type.GRAPHICS_RECT;
    this.content = node(clip, '滚动内容', -w / 2, -h / 2);
    this.max = Math.max(0, count * height - h);
    if (this.max) {
      const size = Math.max(26, h * h / (count * height));
      this.travel = h - size;
      this.thumb = node(parent, '滚动位置');
      rect(this.thumb.addComponent(Graphics), x + w - 4, y, 3, size, '#af7338', 1.5);
    }
    this.scrollTo(initial);
  }
  contains(x: number, y: number) {
    const b = this.bounds;
    return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h;
  }
  stop() { this.velocity = 0; }
  move(delta: number, elapsed = 0) {
    this.velocity = elapsed > 0 ? Math.max(-2400, Math.min(2400, delta * 1000 / Math.max(16, elapsed))) : 0;
    this.scrollTo(this.offset + delta);
  }
  tick(dt: number) {
    if (Math.abs(this.velocity) < 12) return;
    const step = Math.min(dt, .04);
    this.scrollTo(this.offset + this.velocity * step);
    this.velocity *= Math.exp(-7 * step);
  }
  private scrollTo(value: number) {
    const { x, y, w, h } = this.bounds;
    this.offset = Math.min(this.max, Math.max(0, value));
    if (this.offset !== value) this.stop();
    this.remember(this.offset);
    if (this.thumb) this.thumb.setPosition(0, -this.travel * this.offset / this.max);
    const first = Math.floor(this.offset / this.height);
    const end = Math.min(this.count, Math.ceil((this.offset + h) / this.height));
    for (const [index, row] of this.rows) {
      if (index >= first && index < end) continue;
      if (row.target) this.targets.splice(this.targets.indexOf(row.target), 1);
      row.group.removeFromParent();
      row.group.destroy();
      this.rows.delete(index);
    }
    for (let index = first; index < end; index++) {
      let row = this.rows.get(index);
      if (!row) {
        const group = node(this.content, '列表项');
        const action = this.drawRow(group, index);
        row = { group };
        if (action) {
          row.target = { ...action, x, y, w, h: this.height };
          this.targets.push(row.target);
        }
        this.rows.set(index, row);
      }
      const top = index * this.height - this.offset;
      row.group.setPosition(0, -top);
      if (row.target) {
        row.target.y = y + Math.max(0, top);
        row.target.h = Math.min(h, top + this.height) - Math.max(0, top);
      }
    }
  }
}
