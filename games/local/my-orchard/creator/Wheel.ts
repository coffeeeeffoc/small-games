import type { Game } from './Game';
import { mid, brown, leaf, cream } from './Board';
import { clamp, smooth } from './Geometry';
import { prizes, receipts } from './Rewards';

// Clockwise angles from the pointer. The gold 15-coin wedge straddles twelve o'clock.
export const centers = prizes.map(
  (p, i) =>
    (prizes.slice(0, i).reduce((sum, prize) => sum + prize.odds, 0) +
      (p.odds - prizes[0].odds) / 2) *
    3.6,
);
const mod = (angle: number) => ((angle % 360) + 360) % 360;

export class Wheel {
  private from = 0;
  private target = 0;
  private started = -1;
  private won = -1;
  private demo = false;
  private info = false;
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
    this.demo = false;
    this.info = false;
  }
  start(g: Game, previous: number) {
    this.begin(g, previous, receipts[g.save.rewards.history[0]].sector, false);
  }
  preview(g: Game) {
    if (g.page !== 'draw' || this.active || this.info || g.saving || !g.save.rewards.drawn) return;
    // Animation only. Never call the prize sampler, ad port or save writer.
    this.begin(g, g.save.rewards.history[0], Math.floor(Math.random() * prizes.length), true);
    g.dirty = true;
  }
  private begin(g: Game, previous: number, sector: number, demo: boolean) {
    const last = this.demo ? this.won : receipts[previous]?.sector;
    this.demo = demo;
    this.won = sector;
    this.from = last != null ? mod(-centers[last]) : 0;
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
  private details(g: Game) {
    const dismiss = () => {
      this.info = false;
      g.dirty = true;
    };
    const y = g.panel('奖品说明', 600, dismiss);
    g.text(
      g.host.ads?.available && !g.trial
        ? '每次抽中一项 · 免费抽取和视频加抽概率相同'
        : '每天免费一次 · 每次抽中一项',
      mid,
      y + 61,
      14,
      leaf,
      314,
    );
    prizes.forEach((p, i) => {
      const top = y + 104 + i * 55;
      g.rect(mid, top, 318, 51, i % 2 ? '#fff8e6' : '#fffbef', 13, '#eed4a1');
      g.p.image(p.icon, 63, top, 36);
      g.text(p.label, 164, top - 10, 16, brown, 155);
      g.text(p.odds + '%', 309, top - 10, 16, leaf, 55);
      g.text(p.detail, 214, top + 11, 13, brown, 253);
    });
    g.text('空转仅供体验，不发奖、不计入记录', mid, y + 529, 14, '#93481b');
    g.button('dismiss-prizes', '知道了', mid, y + 565, 155, dismiss, 'green', 39, 16);
  }
  show(g: Game) {
    if (this.info) return this.details(g);
    if (!g.save.rewards.drawn && !this.active) this.demo = false;
    const y = g.panel('幸运转盘', 600, () => g.go('journal')),
      cy = y + 200;
    const p = g.p,
      r = g.save.rewards;
    const elapsed = g.clock - this.started;
    const last = r.drawn ? receipts[r.history[0]] : undefined;
    const rest = this.demo ? this.won : (last?.sector ?? 0);
    const angle = this.active ? this.angle(elapsed) : -centers[rest];
    if (this.active) this.animate(g, elapsed, angle);
    const spinning = this.active && !this.landed;
    const since = elapsed - this.duration;
    const winner = spinning || this.demo ? -1 : (last?.sector ?? -1);
    const infoY = y + 13;
    g.paper(46, infoY, 41, 39, 'milk', 20);
    g.text('i', 46, infoY - 1, 23, leaf, 30);
    if (!this.active)
      g.hit('prize-info', '奖品详情和概率', 46, infoY, 48, 48, () => {
        this.info = true;
      });
    const pop =
      this.active && this.landed && !g.save.reduced ? Math.sin(Math.PI * clamp(since / 0.46)) : 0;
    const scale = 1 + pop * 0.036;
    g.rect(mid, cy + 6, 298, 298, '#7840186b', 149);
    p.image('wheel', mid, cy, 300 * scale, 300 * scale, undefined, -angle);
    for (let i = 0; i < prizes.length; i++) {
      const a = ((angle + centers[i]) * Math.PI) / 180;
      const x = mid + Math.sin(a) * 88 * scale,
        top = cy - Math.cos(a) * 88 * scale;
      const selected = i === winner;
      const size = (i === 3 ? 28 : 31) + (selected ? pop * 7 : 0);
      if (selected) p.image('halo', x, top, 72 + pop * 14);
      if (i === 1 || i === 3) p.image('art9', x - 7, top - 9, size * 0.76);
      p.image(prizes[i].icon, x + (i === 1 || i === 3 ? 4 : 0), top - 7, size);
      g.text(prizes[i].amount, x, top + 14, 16, cream, 46, i === 3 ? '#89220f' : brown);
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
            j % 3 || this.demo ? 'spark' : 'art9',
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
    const busy = this.active || g.saving;
    const result = this.demo
      ? spinning
        ? '本次空转不发放奖励'
        : '空转结束 · 未发放奖励'
      : spinning
        ? '转盘旋转中…'
        : last
          ? '获得 ' + last.label
          : '每日免费 1 次 · 当地零点刷新';
    g.text(
      result,
      mid,
      y + 376,
      winner >= 0 ? 20 + pop * 2 : 17,
      winner >= 0 || this.demo ? '#a04512' : leaf,
      314,
    );
    if (!r.drawn || busy) {
      g.button(
        'draw-prize',
        busy
          ? spinning
            ? '转动中…'
            : this.demo
              ? '体验结束'
              : '奖励已到账'
          : '免费抽取 · 余 1 次',
        mid,
        y + 429,
        242,
        () => void g.spin(),
        busy ? 'off' : 'green',
      );
    } else {
      const preview = () => this.preview(g);
      g.button(
        'demo-spin',
        '空转体验',
        g.canOffer ? 114 : mid,
        y + 429,
        g.canOffer ? 137 : 212,
        preview,
        'green',
      );
      g.hit('demo-disc', '点击转盘空转，不发奖励', mid, cy, 277, 277, preview);
      if (g.canOffer)
        g.button('extra', '视频加抽 1 次', 272, y + 429, 154, () => g.gift(true), 'milk', 46, 16);
    }
    if (r.drawn && !spinning)
      g.text(
        this.demo ? '点击轮盘可以再次体验' : '今日免费次数已用完 · 空转不发奖',
        mid,
        y + 472,
        14,
        brown,
        308,
      );
    g.rect(mid, y + 530, 315, 77, '#fff8e6', 17, '#e7c88e');
    g.text('最近五次 · 最新在前', mid, y + 512, 14, leaf);
    const past = spinning && !this.demo ? r.history.slice(1) : r.history;
    if (!past.length) g.text('还没有抽奖记录', mid, y + 544, 14);
    else
      past.forEach((n, i) => {
        const x = mid + (i - (past.length - 1) / 2) * 59;
        const reward = receipts[n];
        p.image(reward.icon, x - 12, y + 544, 23);
        g.text(reward.amount, x + 11, y + 544, 14, brown, 30);
      });
  }
}
