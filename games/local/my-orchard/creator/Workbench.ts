import { mid } from './Board';
import { clamp } from './Geometry';

// The paid job owns the recipe. These marks describe one manual pass over
// the tools. Cancelling a pointer never completes or charges a job.
export class Workbench {
  action = '';
  hand = mid - 120;
  lift = 0;
  effort = 0;
  pressed = new Set<number>();
  private direction = 0;
  private travel = 0;
  private teeth = 0;
  private get slots() {
    return this.action === '制坯烧瓦'
      ? 9
      : this.action === '扎束编草'
        ? 6
        : this.action === '缝制篷布'
          ? 19
          : 0;
  }
  get sound() {
    switch (this.action) {
      case '扎束编草':
        return 'twine';
      case '制坯烧瓦':
        return 'clay';
      case '缝制篷布':
        return 'stitch';
      case '拌砂浆':
        return 'mix';
      default:
        return 'saw';
    }
  }
  get cue() {
    if (this.effort === 1) return '松手完成';
    switch (this.action) {
      case '制坯烧瓦':
        return '逐块按压或划过陶坯';
      case '扎束编草':
        return '按住草束，划过六道绳结';
      case '缝制篷布':
        return '沿针脚划过布边';
      case '拌砂浆':
        return '转圈或来回搅拌';
      default:
        return '来回拉锯';
    }
  }
  begin(action: string, x: number, y: number) {
    this.action = action;
    this.hand = clamp(x, mid - 131, mid + 131);
    this.lift = clamp(y, -20, 20);
    this.direction = this.travel = 0;
    this.drag(x, y);
  }
  drag(x: number, y: number) {
    const next = clamp(x, mid - 131, mid + 131),
      height = clamp(y, -20, 20);
    const dx = next - this.hand;
    if (this.slots) {
      // Interpolate skipped moulds on a fast swipe. Pressing the same mould
      // twice does not produce extra tiles.
      const slot = (x: number) => Math.round(clamp((x - mid + 120) / 240) * (this.slots - 1));
      for (let i = slot(Math.min(next, this.hand)); i <= slot(Math.max(next, this.hand)); i++)
        this.pressed.add(i);
      this.effort = this.pressed.size / this.slots;
    } else if (this.action === '拌砂浆') {
      const span = Math.hypot(dx, (height - this.lift) * 2.15);
      if (span < 5) return;
      this.effort = clamp(this.effort + span / 354);
    } else {
      if (Math.abs(dx) < 5) return;
      if (this.direction !== Math.sign(dx)) {
        this.direction = Math.sign(dx);
        this.travel = 0;
      }
      const used = Math.max(0, this.travel - 39);
      this.travel += Math.abs(dx);
      this.teeth += Math.max(0, this.travel - 39) - used;
      this.effort = clamp(this.teeth / 315);
    }
    this.hand = next;
    this.lift = height;
  }
}
