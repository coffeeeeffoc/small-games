import { Color, Graphics, Node, UIOpacity, tween, Vec3 } from 'cc';
import {
  clubDay,
  GOODS,
  MAX_PAID_SPINS,
  SPIN_COST,
  SPIN_HISTORY_LIMIT,
  wheelPrizes,
} from '../../src/club-wallet.mjs';
import { trialDrawPool } from '../../src/club-trial.mjs';
import { circle, line, node, rect, ring, TableView } from './TableView';
import type { CarromTable } from './CarromTable';

const tints = ['#fff0ac', '#ffcee3', '#b9efff', '#dfc5ff', '#ffe59c', '#ffcfc4', '#baf4da', '#f7c5ff'];
const step = 360 / tints.length;
const rad = Math.PI / 180;
const color = (hex: string) => new Color().fromHEX(hex);
const paint = (parent: Node, name: string) => node(parent, name).addComponent(Graphics);
const scale = (s: number) => new Vec3(s, s, 1);
const prizeName = (p: { coins: number; id?: string }) =>
  p.coins ? p.coins + ' 金币' : GOODS.find((g) => g.id === p.id)?.name || '新藏品';

function polygon(g: Graphics, fill: string, ...p: number[]) {
  g.fillColor = color(fill);
  g.moveTo(p[0], -p[1]);
  for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], -p[i + 1]);
  g.close();
  g.fill();
}
function star(g: Graphics, x: number, y: number, r: number, fill = '#fff6bd') {
  const a = r * 0.24;
  polygon(
    g,
    fill,
    x,
    y - r,
    x + a,
    y - a,
    x + r * 0.8,
    y,
    x + a,
    y + a,
    x,
    y + r,
    x - a,
    y + a,
    x - r * 0.8,
    y,
    x - a,
    y - a,
  );
}
function rays(parent: Node, r: number) {
  const g = paint(parent, '星芒');
  for (let i = 0; i < 360; i += 30)
    polygon(
      g,
      '#ffffff0b',
      0,
      0,
      r * Math.cos(i * rad),
      r * Math.sin(i * rad),
      r * Math.cos((i + 14) * rad),
      r * Math.sin((i + 14) * rad),
    );
  return g.node;
}

function backdrop(v: TableView, cy: number, reduced: boolean) {
  const sky = node(v.layer, '星幕', 195, cy);
  const glow = paint(sky, '光晕');
  rect(glow, -195, -cy, 390, v.h, v.theme.base + '8c');
  for (let i = 0; i < 16; i++) circle(glow, 0, 0, 492 - 21 * i, v.theme.glow + (v.theme.custom ? '0d' : '08'));
  const beams = rays(sky, 680);
  const stars = paint(sky, '星光');
  for (let i = 0; i < 83; i++) {
    const x = ((i * 127) % 387) - 192,
      y = ((i * i * 13 + 71 * i) % v.h) - cy;
    if (i % 5 === 1) star(stars, x, y, 4 + (i % 6));
    else circle(stars, x, y, i % 2 ? 1.1 : 1.8, i % 3 ? '#fff4dcad' : '#ffd263');
  }
  const lights = stars.node.addComponent(UIOpacity);
  return (t: number) => {
    if (reduced) return;
    beams.angle = -t * 5;
    lights.opacity = 184 + 65 * Math.sin(t * 2.4);
  };
}

function heading(v: TableView, y: number, reduced: boolean, animate: boolean) {
  const title = node(v.layer, '转盘标题', 195, y);
  const g = paint(title, '丝带');
  const compact = v.h < 770;
  for (const s of [-1, 1]) {
    polygon(
      g,
      v.theme.style === 'starlight' ? '#a72282' : '#ba311b',
      s * 88,
      31,
      s * 127,
      31,
      s * 116,
      44,
      s * 127,
      57,
      s * 82,
      57,
    );
    polygon(g, v.theme.base, s * 82, 57, s * 98, 50, s * 82, 43);
    star(g, s * 124, -4, 11);
    star(g, s * 139, 6, 5, '#ffb448');
    if (!compact) {
      line(g, s * 68, -35, s * 94, -35, 1.3, v.theme.trim + '99');
      star(g, s * 58, -35, 4);
    }
  }
  rect(g, -99, 25, 198, 28, v.theme.base, 6);
  rect(g, -99, 24, 198, 26, v.theme.style === 'starlight' ? '#d53099' : '#d7421c', 5);
  rect(g, -98, 24, 196, 12, v.theme.style === 'starlight' ? '#f556af' : '#f0642c', 5);
  if (!compact) v.text('L U C K Y   S P I N', -80, -45, 160, 20, 12, v.theme.light, false, title).isBold = true;
  v.text('幸运大转盘', -122, -25, 244, 54, 40, v.theme.base, false, title);
  v.text('幸运大转盘', -122, -28, 244, 54, 40, '#c86a26', false, title);
  const label = v.text('幸运大转盘', -122, -31, 244, 54, 40, '#ffe37c', false, title);
  label.enableOutline = true;
  label.outlineWidth = 1;
  label.outlineColor = color('#fff4b6');
  v.text('转出好运 · 赢取稀有好礼', -97, 24, 194, 26, 14, '#fff9ed', false, title).isBold = true;
  if (animate && !reduced)
    tween(title)
      .set({ scale: scale(0.84) })
      .to(0.58, { scale: scale(1) }, { easing: 'backOut' })
      .start();
}

function action(
  v: TableView,
  name: string,
  x: number,
  y: number,
  w: number,
  label: string,
  hint: string,
  fn: (() => void) | null,
  green = false,
) {
  const group = node(v.layer, name),
    g = paint(group, '按钮');
  const [base, face, shine, edge, ink] = green
    ? ['#177860', '#52d88e', '#9bf795', '#e6ffba', '#104d41']
    : v.theme.custom
      ? [v.theme.dark, v.theme.accent, v.theme.light, v.theme.trim, v.theme.dark]
      : ['#b3611e', '#ffb92b', '#ffe67c', '#fff6bc', '#6f370d'];
  const h = hint ? 62 : 50;
  rect(g, x, y + 6, w, h, v.theme.base + '80', 17);
  rect(g, x, y + 4, w, h, base, 17);
  rect(g, x, y, w, h, edge, 17);
  rect(g, x + 1.5, y + 2, w - 3, h - 3, face, 16);
  rect(g, x + 2, y + 2, w - 4, h * 0.51, shine, 15);
  rect(g, x + 15, y + 4, w - 30, 2, '#ffffff80', 1);
  v.text(label, x + 5, y + (hint ? 5 : 0), w - 10, hint ? 30 : h, 20, ink, false, group);
  if (hint) v.text(hint, x + 4, y + 33, w - 8, 24, 14, ink, false, group).isBold = true;
  if (fn) v.targets.push({ name, x, y, w, h, fn, group });
  else rect(paint(group, '不可用'), x, y, w, h + 4, v.theme.base + '68', 17);
}

// Rotate the prize layer clockwise under a fixed pointer. Each icon stays upright.
function disk(v: TableView, cy: number, size: number, prizes: ReturnType<typeof wheelPrizes>, reduced: boolean) {
  const root = node(v.layer, '幸运转盘', 195, cy);
  root.setScale(size, size, 1);
  const rim = paint(root, '鎏金灯座');
  circle(rim, 0, 11, 178, '#19062f70');
  circle(rim, 0, 7, 176, '#88401b');
  circle(rim, 0, 3, 176, '#c47320');
  circle(rim, 0, 0, 176, '#ffe688');
  circle(rim, 0, 0, 173, '#e79526');
  circle(rim, 0, -2, 171, '#ffc046');
  ring(rim, 0, 0, 166, 10, '#de8125');
  ring(rim, 0, 0, 158, 4, '#fff2a4');
  circle(rim, 0, 0, 157, '#9c481f');
  const lamps = Array.from({ length: 4 }, () => paint(root, '灯泡'));
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16,
      x = Math.sin(a) * 166,
      y = -Math.cos(a) * 166;
    circle(rim, x, y + 1, 5.3, '#a14e1e');
    circle(rim, x, y, 4.5, '#ffcf5d');
    const g = lamps[i % 4];
    circle(g, x, y, 8, '#fff68958');
    circle(g, x, y, 5.5, '#ffef92');
    circle(g, x, y - 0.5, 4, '#fffdea');
  }
  const groups = lamps.map((g) => g.node.addComponent(UIOpacity));
  const rotor = node(root, '奖盘'),
    g = rotor.addComponent(Graphics);
  const icons = prizes.map((p, i) => {
    const a = i * step * rad,
      mid = Math.PI / 2 - a;
    g.fillColor = color(tints[i]);
    g.moveTo(0, 0);
    g.arc(0, 0, 154, mid - Math.PI / 8, mid + Math.PI / 8, true);
    g.lineTo(0, 0);
    g.close();
    g.fill();
    const badge = node(rotor, '奖位' + i, 107 * Math.sin(a), -107 * Math.cos(a));
    const big = p.coins === 100 || !p.coins;
    if (big) {
      const flare = paint(badge, '珍稀星光');
      star(flare, -24, -17, 7, '#fff');
      star(flare, 25, -6, 5, '#fff');
    }
    v.emblem(p.coins ? (p.coins <= 15 ? 'currency' : 'coin') : 'gift-box', 0, -10, big ? 44 : 38, badge);
    v.text(prizeName(p), -35, 9, 70, 24, 15, '#502347', false, badge).isBold = true;
    return badge;
  });
  for (let i = 0; i < prizes.length; i++) {
    const a = (i + 0.5) * step * rad;
    line(g, 0, 0, 154 * Math.sin(a), -154 * Math.cos(a), 1.6, '#b0503945');
  }
  ring(g, 0, 0, 151, 6, '#9d42141c');
  circle(g, 0, 3, 48, '#601c4345');
  const pin = node(root, '中奖指针', 0, -174),
    arrow = pin.addComponent(Graphics);
  polygon(arrow, '#842c2c88', -18, 6, 18, 6, 0, 43);
  polygon(arrow, '#a04a18', -19, 4, 19, 4, 0, 41);
  circle(arrow, 0, 1, 19, '#a04a18');
  polygon(arrow, '#ffe476', -19, 2, 19, 2, 0, 38);
  circle(arrow, 0, 0, 19, '#fff09c');
  polygon(arrow, '#c40e4c', -15, 3, 15, 3, 0, 31);
  circle(arrow, 0, 0, 15, '#f32d4d');
  circle(arrow, 0, -3, 12, '#ff5c58');
  circle(arrow, -4, -7, 4, '#ffded1');
  return (angle: number, t: number, rolling: boolean) => {
    rotor.angle = angle;
    for (const icon of icons) icon.angle = -angle;
    if (reduced) return;
    groups.forEach((lamp, i) => (lamp.opacity = 154 + 100 * Math.cos(t * 6 - (i * Math.PI) / 2)));
    const phase = (-angle / step + 8.5) % 1;
    pin.angle = rolling && phase < 0.32 ? 11 * Math.sin((phase * Math.PI) / 0.32) : 0;
  };
}

function hub(v: TableView, cy: number, size: number, title: string, hint: string, fn: (() => void) | null) {
  const group = node(v.layer, '抽奖按钮');
  const center = node(group, '按钮中心', 195, cy);
  center.setScale(size, size, 1);
  const g = paint(center, '红宝石');
  circle(g, 0, 4, 44, '#93254d');
  circle(g, 0, 0, 44, '#ffd04d');
  circle(g, 0, -1, 42, '#fff5aa');
  circle(g, 0, 0, 39, '#be2050');
  circle(g, 0, -2, 37, '#ef3653');
  circle(g, 0, -8, 31, '#fb5555');
  circle(g, 0, -17, 21, '#ff735a');
  star(g, -21, -25, 4);
  v.text(title, -36, -21, 72, 32, 22, '#af2845', false, center);
  v.text(title, -36, -23, 72, 32, 22, '#fffde9', false, center);
  v.text(hint, -35, 6, 70, 21, 13, '#fff6bf', false, center).isBold = true;
  if (fn) v.targets.push({ name: '中心抽奖', x: 159, y: cy - 36, w: 72, h: 72, fn, group });
}

function dialog(v: TableView, title: string, height: number, close: () => void) {
  v.targets = [];
  const y = (v.h - height) / 2;
  const g = paint(v.layer, '弹窗底板');
  rect(g, -1600, -1200, 3900, 3300, v.theme.base + 'bd');
  rect(g, 18, y + 6, 354, height, v.theme.base, 26);
  rect(g, 18, y, 354, height, '#ffcd59', 26);
  rect(g, 21, y + 3, 348, height - 6, v.theme.dark, 23);
  rect(g, 24, y + 6, 342, height - 12, v.theme.panel, 21);
  rect(g, 24, y + 6, 342, 54, v.theme.bright, 21);
  v.text(title, 65, y + 10, 260, 44, 24, '#ffea96');
  circle(g, 337, y + 32, 17, v.theme.dark);
  for (const s of [-1, 1]) line(g, 330, y + 32 + s * 7, 344, y + 32 - s * 7, 2.4, '#fff5db');
  v.targets.push({ name: '返回转盘', x: 312, y: y + 7, w: 50, h: 50, fn: close });
  return y;
}
function odds(v: TableView, prizes: ReturnType<typeof wheelPrizes>, close: () => void) {
  const pool = prizes[7].pool || [];
  const rows = Math.ceil(pool.length / 2);
  const y = dialog(v, '奖品概率', 390 + rows * 22, close);
  v.text(
    '每日免费 1 次，之后每次 ' + SPIN_COST + ' 金币，上限 ' + MAX_PAID_SPINS + ' 次',
    30,
    y + 68,
    330,
    26,
    15,
    '#fff2cc',
  );
  v.text('奖格大小相同，免费和金币抽奖共用以下概率', 30, y + 94, 330, 24, 14, v.theme.light);
  const g = paint(v.layer, '概率表');
  prizes.forEach((prize, i) => {
    const x = 33 + (i % 2) * 165,
      top = y + 130 + Math.floor(i / 2) * 40;
    rect(g, x, top, 159, 35, v.theme.dark, 9);
    v.art(prize.coins ? 'coin' : 'gift-box', x + 5, top + 4, 26, 26);
    v.text(prizeName(prize), x + 35, top, 78, 35, 15, '#fff6ef', true);
    v.text(prize.percent + '%', x + 109, top, 46, 35, 16, '#ffde71').isBold = true;
  });
  v.text(
    pool.length ? '新藏品 · 从未拥有的物品中等概率抽取' : '藏品已集齐，原奖位改为 60 金币',
    26,
    y + 302,
    338,
    32,
    16,
    '#ffebad',
  );
  pool.forEach((item, i) =>
    v.text(
      item.name + (item.days ? ' (' + item.days + '天)' : ''),
      31 + (i % 2) * 164,
      y + 341 + Math.floor(i / 2) * 22,
      164,
      22,
      14,
      v.theme.light,
    ),
  );
  if (pool.length)
    v.text(
      '每件约 ' + (prizes[7].percent / pool.length).toFixed(2) + '% · 限时物品到期后可再抽取',
      23,
      y + 344 + rows * 22,
      344,
      30,
      14,
      v.theme.light,
    );
}
type Award = { coins: number; id: string; index: number };
type RecordEntry = { day: string; paid: boolean; coins: number; id: string };
function records(v: TableView, list: RecordEntry[], close: () => void) {
  const y = dialog(v, '中奖记录', Math.max(274, 122 + list.length * 53), close);
  const g = paint(v.layer, '记录列表');
  if (!list.length) {
    v.emblem('gift-box', 195, y + 127, 85);
    v.text('还没有中奖记录，去试试手气吧', 35, y + 185, 320, 44, 17, '#fff0c8');
    return;
  }
  v.text('最近 ' + SPIN_HISTORY_LIMIT + ' 次抽奖 · 奖励已自动到账', 35, y + 64, 320, 38, 15, v.theme.light);
  list.forEach((r, i) => {
    const top = y + 103 + i * 53;
    rect(g, 34, top, 322, 48, v.theme.dark, 10);
    v.prizeIcon(r.id, 60, top + 24, 35);
    v.text(prizeName(r), 85, top, 124, 48, 16, '#ffe698', true).isBold = true;
    v.text(r.paid ? '金币抽奖' : '免费抽奖', 196, top, 86, 48, 14, v.theme.light);
    v.text(r.day.slice(5).replace('-', '/'), 283, top, 68, 48, 14, v.theme.light);
  });
}

function reward(v: TableView, prize: Award, trial: boolean, reduced: boolean, close: () => void, again: (() => void) | null) {
  const rare = !!prize.id || prize.coins === 100;
  const y = dialog(v, rare ? '惊喜大奖！' : '恭喜获得！', 386, close);
  const stage = node(v.layer, '中奖奖励', 195, y + 156);
  const g = paint(stage, '奖励光环');
  for (let i = 0; i < 8; i++) circle(g, 0, 0, 92 - i * 6, '#ffb54f17');
  rays(stage, 90);
  v.prizeIcon(prize.id, 0, 0, 114, stage);
  const item = GOODS.find((g) => g.id === prize.id);
  v.text(prizeName(prize), 40, y + 231, 310, 44, 27, '#ffea80');
  v.text(
    trial ? '开发试玩 · 奖励仅本次生效' : item ? (item.days ? item.days + ' 天 · ' : '') + '已放入我的背包' : '已存入金币余额',
    40,
    y + 275,
    310,
    25,
    15,
    v.theme.light,
  );
  action(v, '收下奖励', again ? 37 : 83, y + 312, again ? 149 : 224, '收下奖励', '', close);
  if (again) action(v, '再转一次', 198, y + 306, 155, '再转一次', trial ? '免费试玩' : SPIN_COST + ' 金币 / 次', again, true);
  tween(stage)
    .set({ scale: scale(reduced ? 0.96 : 0.55) })
    .to(reduced ? 0.2 : 0.45, { scale: scale(1) }, { easing: reduced ? 'quadOut' : 'backOut' })
    .start();
  if (reduced) return;
  const pieces = Array.from({ length: 24 }, (_, i) => {
    const piece = paint(v.layer, '彩纸');
    rect(piece, -3, -5, 6, 10, ['#ffce47', '#ff74c9', '#92fcff', '#f8f7b6'][i % 4], 1);
    return piece.node;
  });
  return (t: number) => {
    stage.setPosition(195, -y - 156 + Math.sin(t * 3) * 4);
    pieces.forEach((piece, i) => {
      const p = (t - (i % 7) * 0.055) / (1.18 + (i % 4) * 0.17);
      piece.active = p > 0 && p < 1;
      if (!piece.active) return;
      piece.setPosition(((i * 103) % 380) + Math.sin(p * 8 + i) * 22, 10 - p * (v.h + 20));
      piece.angle = p * 510 + i * 42;
    });
  };
}

export class ClubWheel {
  private panel: 'odds' | 'records' | 'reward' | null = null;
  private previous: CarromTable['clubWallet'] | null = null;
  private award: Award | null = null;
  private time = 0;
  private elapsed = 0;
  private angle = 0;
  private animate: (t: number, angle: number, rolling: boolean) => void;
  constructor(private c: CarromTable) {}

  closePanel() {
    if (!this.panel) return false;
    this.panel = null;
    this.c.notice = '';
    this.c.render();
    return true;
  }

  private spin(free: boolean) {
    const c = this.c;
    if (this.previous || c.wheel !== this) return;
    void c.act(async () => {
      // Keep the old balance and prize pool on screen until the pointer has stopped.
      this.previous = c.clubWallet;
      this.award = null;
      this.panel = null;
      c.notice = '';
      c.render();
      let result: { message: string; prize?: Award };
      try {
        result = await c.transactWallet(free ? 'draw' : 'drawPaid');
      } catch (e) {
        this.previous = null;
        throw e;
      }
      if (!c.isValid) return;
      if (c.wheel !== this) {
        if (['home', 'bag', 'shop', 'tasks', 'club', 'wheel'].includes(c.screen)) c.render();
        return;
      }
      const { message } = result;
      // Old servers only return a text receipt. Never animate a different device's prize.
      const last = c.clubWallet.lastPrize;
      const legacy = last?.id ? '获得「' + prizeName(last) + '」 · 已放入背包' : '获得 ' + last?.coins + ' 金币';
      const prize = result.prize ?? (last && message === legacy ? last : null);
      if (!prize) {
        this.previous = null;
        c.alert(message);
        return;
      }
      this.award = prize;
      this.elapsed = 0;
      c.notice = message;
    });
  }

  tick(dt: number) {
    const c = this.c,
      reduced = c.save.data.reduced;
    this.time += dt;
    let angle = this.angle;
    const rolling = !!(this.previous && this.award);
    if (rolling) {
      this.elapsed += dt;
      const duration = reduced ? 0.48 : 3.6;
      const p = Math.min(1, this.elapsed / duration);
      const stop = this.award.index * step;
      const arc = (this.angle - stop + 360) % 360;
      // First accelerate, then coast to rest. The endpoint depends only on the receipt.
      const ease = 1 - (1 - p) ** 3 * (1 + 3 * p);
      angle -= (reduced ? (arc > 180 ? arc - 360 : arc) : 1440 + arc) * ease;
      if (reduced && arc === 0) angle -= 6 * Math.sin(p * Math.PI);
      if (this.elapsed >= duration + (reduced ? 0.12 : 0.34)) {
        this.angle = stop;
        this.panel = 'reward';
        this.previous = null;
        c.render();
        return;
      }
    }
    this.animate?.(this.time, angle, rolling);
  }

  draw() {
    const c = this.c,
      v = c.v,
      h = v.h,
      reduced = c.save.data.reduced;
    const w = this.previous ?? c.clubWallet,
      now = c.walletNow;
    const prizes = wheelPrizes(c.trial ? trialDrawPool(w) : w, now, c.catalog);
    const today = c.community.enabled
      ? new Date(now + 8 * 3600000).toISOString().slice(0, 10)
      : clubDay(new Date(now));
    const free = w.lastDraw < today,
      left = MAX_PAID_SPINS - (free ? 0 : w.paidSpins || 0);
    const enough = w.balance >= SPIN_COST;
    const busy = !!this.previous;
    const ready = c.coinsKnown && !busy;
    const pay = ready && (c.trial || (!free && enough && left > 0)) ? () => this.spin(false) : null;
    const gift = ready && (c.trial || free) ? () => this.spin(true) : null;
    const show = (page: 'odds' | 'records') => {
      this.panel = page;
      c.notice = '';
      c.render();
    };
    const close = () => this.closePanel();
    const extra = h - 700,
      cy = 315 + extra * 0.46,
      size = Math.min(1, 0.89 + extra * 0.0008);
    const light = backdrop(v, cy, reduced);
    const g = paint(v.layer, '转盘导航');
    const edge = v.headerEnd(382, 5);
    const split = edge < 210 && v.tap?.below(330, 5, 52, 52) === 5;
    const infoX = split ? 356 : edge - 26;
    const coinEnd = Math.min(265, split ? edge : infoX - 33);
    const coinWidth = Math.min(140, coinEnd - 64);
    const coinX = coinEnd - coinWidth;
    rect(g, coinX, 12, coinWidth, 38, v.theme.trim + '55', 19);
    rect(g, coinX+1, 13, coinWidth-2, 36, v.theme.base, 18);
    const small = coinWidth < 110;
    v.emblem('coin', coinX + (small ? 14 : 26), 31, small ? 24 : 32);
    v.text(c.coinsKnown ? String(w.balance) : '—', coinX+(small?27:45), 12, coinWidth-(small?31:58), 38, small?16:20, '#ffe286');
    for (const x of [34, infoX]) {
      rect(g, x - 21, 10, 42, 42, v.theme.trim + '54', 14);
      rect(g, x - 20, 11, 40, 40, v.theme.panel, 13);
    }
    line(g, 37, 21, 27, 31, 3, '#fff3db');
    line(g, 27, 31, 37, 41, 3, '#fff3db');
    v.targets.push({ name: '‹', x: 8, y: 5, w: 52, h: 52, fn: () => c.back() });
    ring(g, infoX, 31, 13, 2, '#fff0d2');
    v.text('i', infoX - 19, 11, 38, 39, 20, '#fff0d2');
    if (!busy) v.targets.push({ name: '奖品概率', x: infoX - 26, y: 5, w: 52, h: 52, fn: () => show('odds') });
    heading(v, 83 + extra * 0.19, reduced, !this.animate);
    // Keep the winning gift under the pointer when the next pool is already complete.
    const completed = !!this.award?.id && prizes[this.award.index]?.coins > 0;
    const displayed = completed ? prizes.map((p, i) => (i === this.award.index ? { ...p, coins: 0 } : p)) : prizes;
    const rotate = disk(v, cy, size, displayed, reduced);
    hub(
      v,
      cy,
      size,
      busy ? '抽奖中' : !c.coinsKnown ? '同步中' : !left ? '已转完' : '抽奖',
      busy ? '好运来' : !c.coinsKnown ? '…' : free ? '免费' : left ? SPIN_COST + ' 金币' : '明天再来',
      gift || pay,
    );

    const y = 524 + extra * 0.69;
    const tip = busy
      ? '好运正在路上…'
      : c.trial ? '开发试玩 · 不限次数，不扣真实金币' : c.notice ||
        (!c.coinsKnown
          ? '正在同步金币…'
          : free
            ? '每日免费 1 次，先来试试手气吧'
            : completed
              ? '藏品已集齐，下次抽到该格可得 60 金币'
              : !left
                ? '今日抽奖次数已用完，明天再来吧'
                : !enough
                  ? '金币不足，去签到或完成棋局赚金币'
                  : '每次消耗 ' + SPIN_COST + ' 金币，点击即可抽奖');
    v.text(tip, 12, y - 41 - extra * 0.06, 366, 35, 15, v.theme.light);
    action(v, '金币转盘', 18, y, 171, '金币抽奖', c.trial ? '免费试玩' : !left ? '今日已用完' : SPIN_COST + ' 金币 / 次', pay);
    action(v, '今日抽奖', 201, y, 171, '免费抽奖', c.trial ? '不限次数' : free ? '今日可转 1 次' : '今日已使用', gift, true);
    const meter = y + 79 + extra * 0.07;
    const bar = paint(v.layer, '剩余次数');
    rect(bar, 18, meter, 354, 45, v.theme.trim + '4d', 14);
    rect(bar, 19, meter + 1, 352, 43, v.theme.base, 13);
    v.text('今日金币加转', 29, meter, 105, 45, 15, v.theme.light);
    v.text(c.trial ? '不限' : c.coinsKnown ? left + ' / ' + MAX_PAID_SPINS : '—', 297, meter, 65, 45, 16, '#b2ffb3').isBold = true;
    const dw = 146 / MAX_PAID_SPINS;
    for (let i = 0; i < MAX_PAID_SPINS; i++) {
      const x = 144 + dw * i;
      rect(bar, x, meter + 18, dw - 5, 10, v.theme.bright, 5);
      if (c.coinsKnown && i < left) {
        rect(bar, x, meter + 18, dw - 5, 10, '#61df91', 5);
        rect(bar, x + 2, meter + 19, dw - 9, 4, '#ceffac', 2);
      }
    }
    const foot = h - 51 - extra * 0.08;
    const link = (x: number, name: string, key: string, fn: () => void) => {
      v.emblem(key, x + 21, foot + 24, 24);
      v.text(name, x + 36, foot, 80, 48, 15, v.theme.light, true);
      if (!busy) v.targets.push({ name, x, y: foot, w: 114, h: 48, fn });
    };
    link(20, '中奖记录', 'scroll', () => show('records'));
    link(141, '我的背包', 'satchel', () => c.go('bag'));
    link(262, '赚金币', 'missions', () => c.go('tasks'));
    for (const x of [133, 254]) line(bar, x, foot + 16, x, foot + 32, 1, v.theme.trim + '63');

    const start = this.time;
    let celebrate: ((t: number) => void) | void = undefined;
    if (this.panel === 'odds') odds(v, prizes, close);
    if (this.panel === 'records') records(v, w.recentDraws ?? [], close);
    if (this.panel === 'reward') celebrate = reward(v, this.award, c.trial, reduced, close, pay);
    this.animate = (t, angle, rolling) => {
      light(t);
      rotate(angle, t, rolling);
      if (celebrate) celebrate(t - start);
    };
    this.animate(start, this.angle, false);
  }
}
