import type { Game } from './Game';
import { mid, brown, leaf, cream } from './Board';
import { clamp, smooth } from './Geometry';
import { prizes } from './Rewards';

// Clockwise angles from the pointer. The gold 15-coin wedge straddles twelve o'clock.
export const centers = prizes.map(
  (p, i) =>
    (prizes.slice(0, i).reduce((sum, prize) => sum + prize.odds, 0) +
      (p.odds - prizes[0].odds) / 2) *
    3.6,
);
const mod = (angle: number) => ((angle % 360) + 360) % 360;
const icon = (n: number) => (n === 2 ? 'feed0' : 'art9');
const amount = ['15', '35', '×3', '100'];

export class Wheel {
  private from = 0;
  private target = 0;
  private started = -1;
  private won = -1;
  private duration = 0;
  private lastTick = 0;
  private tickAt = -1;
  private landed = false;
  get active() {
    return this.started >= 0;
  }
  reset() {
    this.started = -1;
    this.won = -1;
  }
  start(g: Game, previous: number) {
    this.won = g.save.rewards.history[0];
    this.from = previous >= 0 ? mod(-centers[previous]) : 0;
    this.target = this.from + 1080 + mod(-centers[this.won] - this.from);
    this.started = g.clock;
    this.duration = g.save.reduced ? 0.18 : 3.42;
    this.lastTick = Math.floor(this.from / 30);
    this.tickAt = -1;
    this.landed = false;
  }
  angle(elapsed: number) {
    const t = clamp(elapsed / this.duration);
    if (this.duration < 1) return this.target;
    // Smooth launch, a long coast, then a short spring back into the detent.
    const travel = 1 - (1 - t) ** 3 * (1 + 3 * t);
    const settle = clamp((t - 0.81) / 0.19);
    return this.from + (this.target - this.from) * travel + Math.sin(settle * Math.PI) * 4.8;
  }
  private animate(g: Game, elapsed: number, angle: number) {
    const tick = Math.floor(angle / 30);
    if (elapsed >= this.duration) {
      if (!this.landed) {
        this.landed = true;
        g.audio('magic');
        if (g.save.buzz)
          try {
            g.host.buzz?.();
          } catch {}
      }
      if (g.save.reduced || elapsed >= this.duration + 1.24) this.started = -1;
    } else if (!g.save.reduced && tick !== this.lastTick) {
      this.lastTick = tick;
      this.tickAt = g.clock;
      g.audio('tap');
    }
  }
  show(g: Game) {
    const y = g.panel('幸运转盘', 600, () => g.go('journal')),
      cy = y + 200;
    const p = g.p,
      r = g.save.rewards;
    const elapsed = g.clock - this.started;
    const angle = this.active ? this.angle(elapsed) : r.drawn ? -centers[r.history[0] ?? 0] : 0;
    if (this.active) this.animate(g, elapsed, angle);
    const spinning = this.active && !this.landed;
    const since = elapsed - this.duration;
    const winner = spinning || !r.drawn ? -1 : r.history[0];
    const pop =
      this.active && this.landed && !g.save.reduced ? Math.sin(Math.PI * clamp(since / 0.46)) : 0;
    const scale = 1 + pop * 0.036;
    g.rect(mid, cy + 6, 298, 298, '#7840186b', 149);
    p.image('wheel', mid, cy, 300 * scale, 300 * scale, undefined, -angle);
    for (let i = 0; i < prizes.length; i++) {
      const a = ((angle + centers[i]) * Math.PI) / 180;
      const x = mid + Math.sin(a) * 86 * scale,
        top = cy - Math.cos(a) * 86 * scale;
      const selected = i === winner;
      const size = (i === 3 ? 31 : 37) + (selected ? pop * 7 : 0);
      if (selected) p.image('halo', x, top, 72 + pop * 14);
      if (i === 1 || i === 3) p.image('art9', x - 7, top - 9, size * 0.76);
      p.image(icon(i), x + (i === 1 || i === 3 ? 4 : 0), top - 7, size);
      g.text(amount[i], x, top + 16, 18, cream, 46, i === 3 ? '#89220f' : brown);
    }
    g.rect(mid, cy + 3, 92, 92, '#84360899', 46);
    g.rect(mid, cy, 90, 90, '#f8bd43', 45, '#7f390f', 2);
    g.rect(mid, cy, 80, 80, '#fff2c2', 40, '#fff9d9', 3);
    p.image('art8', mid, cy + 1, 62 + pop * 7);
    p.image('art0', mid, cy - 13, 31 + pop * 4);
    const flick = g.save.reduced ? 0 : Math.sin(Math.PI * clamp((g.clock - this.tickAt) / 0.085));
    p.image('pointer', mid, cy - 135, 44, 54, undefined, 12 * flick);
    if (this.active && !g.save.reduced) {
      if (spinning) {
        for (let j = 0; j < 4; j++) {
          const a = ((Math.floor(elapsed * 12) + j * 6) * Math.PI) / 12;
          p.image('spark', mid + 136 * Math.sin(a), cy + 136 * Math.cos(a), 18);
        }
      } else {
        for (let j = 0; j < 18; j++) {
          const t = clamp((since - (j % 4) * 0.045) / 1.04);
          const d = (j % 2 ? 1 : -1) * (42 + (106 * (j % 7)) / 6);
          const size = (12 + (j % 4) * 4) * Math.sin(t * Math.PI);
          const height = 96 + ((j * 47) % 97);
          p.image(
            j % 3 ? 'spark' : 'art9',
            mid + d * (1 - (1 - t) ** 2),
            cy - 4 * height * t * (1 - t) + 58 * t,
            size,
            size,
            undefined,
            260 * t,
          );
        }
      }
    }
    const result = spinning
      ? '转盘旋转中…'
      : winner != null && winner >= 0
        ? '获得 ' + prizes[winner].label
        : '每日免费 1 次 · 当地零点刷新';
    g.text(
      result,
      mid,
      y + 371,
      winner >= 0 ? 21 + pop * 2 : 16,
      winner >= 0 ? '#a04512' : leaf,
      313,
    );
    if (!spinning && r.drawn && g.canOffer)
      g.button('extra', '视频加抽 · 今日还可 1 次', mid, y + 415, 266, () => g.gift(true));
    else
      g.button(
        'draw-prize',
        spinning ? '好运转动中' : r.drawn ? '今日已抽 · 余 0 次' : '免费抽取 · 余 1 次',
        mid,
        y + 415,
        240,
        () => void g.spin(),
        r.drawn || spinning ? 'off' : 'green',
      );
    for (const [i, prize] of prizes.entries()) {
      const x = mid + ((i % 2) - 0.5) * 151,
        top = y + 463 + Math.floor(i / 2) * 30;
      g.rect(x, top, 146, 27, '#fff9e4', 13, '#eac484');
      g.text(prize.label + '  ' + prize.odds + '%', x, top, 13, brown, 138);
    }
    g.text('最近五次 · 最新在前', mid, y + 527, 14, leaf);
    const past = spinning ? r.history.slice(1) : r.history;
    if (!past.length) g.text('还没有抽奖记录', mid, y + 556, 14);
    else
      past.forEach((n, i) => {
        const x = mid + (i - (past.length - 1) / 2) * 59;
        p.image(icon(n), x - 12, y + 556, 23);
        g.text(amount[n], x + 11, y + 556, 14, brown, 30);
      });
  }
}
