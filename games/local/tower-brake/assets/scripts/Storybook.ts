import { EMOTES, companion, homePerformance, type Action } from './Companions';
import { COCOA, PLUM, GRAPE, TowerUI } from './TowerUI';
import { TowerWorld } from './TowerWorld';

export class Storybook {
  ui: TowerUI;
  world: TowerWorld;
  page = '';
  since = 0;
  act?: Action;
  playUntil = 0;
  startAt = 0;
  tapCount = 0;
  guide = '';
  currentActor = 'lili';
  skin = 'natural';
  time = 0;
  reduced = false;
  seen: string[] = [];
  balance = 0;
  transition = true;
  met = new Set<string>();
  helloUntil = -10;
  configure(id: string, skin: string, coins: number, seen: string[], transition = true) {
    this.currentActor = id;
    this.skin = skin;
    this.seen = seen;
    this.balance = coins;
    this.transition = transition;
  }
  constructor(ui: TowerUI, world: TowerWorld) {
    this.ui = ui;
    this.world = world;
  }
  begin(screen: string, clock: number, reduced: boolean) {
    const u = this.ui,
      play = screen === 'playing';
    if (this.page !== screen) {
      this.page = screen;
      this.since = clock;
      this.act = undefined;
      this.playUntil = 0;
    }
    this.reduced = reduced;
    this.time = clock;
    this.guide = '';
    u.begin();
    this.world.root.active = play;
    this.world.stageCamera.enabled = !play && u.ready;
    this.world.camera.enabled = this.world.root.active;
    u.cover.node.active = !play;
    if (u.cover.node.active) u.sparkle(clock, reduced);
  }
  animate(act: Action, clock: number, duration = 1.45) {
    this.act = act;
    this.startAt = clock;
    this.playUntil = clock + duration;
  }
  play(
    id: string,
    skin: string,
    clock: number,
    reduced: boolean,
    x: number,
    y: number,
    scale: number,
    act: Action,
    t = clock - this.since,
  ) {
    if (this.act && clock < this.playUntil) {
      act = this.act;
      t = clock - this.startAt;
    }
    const first = reduced || !this.transition ? 1 : Math.min(1, this.age / 0.34);
    const zoom = 1 - 0.086 * (1 - first) ** 2 + 0.011 * Math.sin(first * Math.PI);
    this.world.stage(id, skin, x, y, scale * zoom, this.ui.H, act, t, reduced);
    const p = this.world.portrait?.placement;
    if (['home', 'friends', 'connecting'].includes(this.page)) {
      this.ui.footprint(x + (p?.x || 0) * scale, y + scale * 0.005, scale, p?.y || 0);
    }
    if (!reduced && ['home', 'friends', 'paused', 'result'].includes(this.page))
      this.ui.decorations(act, t, x, y, scale);
  }
  get age() {
    return this.time - this.since;
  }
  get bottom() {
    return this.ui.H - this.ui.safeBottom - this.ui.hitSize - 4;
  }
  get usable() {
    return this.bottom - 12;
  }
  get top() {
    return this.ui.safeTop;
  }
  wallet() {
    const u = this.ui,
      y = u.safeTop + 24;
    u.panel(246, y - 16, 106, 32, '#572c71eb', '#ffd5ac', 16);
    u.picture('wallet', 'coin', 261, y, 31);
    u.text('amount', String(this.balance), 309, y, 16, 66);
  }
  hint(key: string, tip: string, fallback: string, back = 'home', label = '返回') {
    const u = this.ui,
      y = this.bottom,
      s = u.hitSize;
    u.button(back, label, 10, y, 93);
    const show = tip && !this.seen.includes(key);
    this.guide = show ? key : '';
    const words = show ? tip : fallback;
    if (!words) return;
    u.panel(110, y + 1, 241, s - 2, '#472058ee', show ? '#ffd981' : '#c7a4d9', 16);
    if (show) {
      const row = companion(this.currentActor).row;
      u.avatar('hint', row, 3, 134, y + s / 2, 43);
      u.text('hint', tip, 244, y + s / 2 - 8, 13, 176, '#fff9ed', 24);
      u.text('skip', '轻点收起', 244, y + s / 2 + 10, 11, 170, '#ffd883', 21);
      u.hit('hint', '跳过提示', 110, y, 241, s, false, 'icon');
    } else u.text('footnote', words, 230, y + s / 2, 13, 222, '#fff7ee', s - 4);
  }
  pageHead(title: string, needed: number, act: Action = 'point', wallet = false) {
    const u = this.ui;
    const cap = Math.max(
      this.top + 35,
      Math.min(this.top + 196, this.usable - needed - 74, (u.H - this.top) * 0.25 + this.top),
    );
    const size = Math.min(152, (cap - this.top + 2) / 1.21);
    const time = this.age;
    const selected = time < 1.75 ? act : time % 8.1 > 6.2 ? 'peek' : 'idle';
    const compact = cap - this.top < 87;
    const extent = compact ? Math.max(46, (cap - this.top + 8) / 1.07) : size;
    this.play(
      this.currentActor,
      this.skin,
      this.time,
      this.reduced,
      compact ? 53 : 180,
      cap + extent * (compact ? 0.274 : 0.388),
      extent,
      selected,
    );
    u.pad(9, cap, 342, this.usable - cap);
    u.banner(title, cap + 5, compact ? 206 : 244);
    if (wallet) this.wallet();
    if (cap > this.top + 84) u.picture('bow', 'bell', 180, this.usable - 3, 39);
    return { y: cap + 50, h: this.usable - cap - 69 };
  }
  toast(message: string) {
    const u = this.ui,
      cy = this.top + 33;
    u.picture('toast', 'tile', 180, cy, 309, 48, 'notice', '#fff9cd');
    u.text('notice', message, 180, cy, 14, 282, PLUM, 38);
  }
  icon(
    id: string,
    art: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    marker = false,
  ) {
    const u = this.ui,
      offset = u.pressed === id ? 2 : 0;
    const cy = y + h / 2 + offset;
    const size = Math.min(h - 9, w - 9, 54);
    u.picture('plaque:' + id, 'tile', x, cy + size * 0.29, w - 7, 30, 'button');
    u.picture(
      'dock:' + id,
      art,
      x,
      cy - size * 0.22,
      size,
      size,
      'icon',
      '#ffffff',
      offset ? -6 : 0,
    );
    u.text('b:' + id, label, x, cy + size * 0.34, 15, w - 10, PLUM, 22);
    if (marker) u.picture('dot:' + id, 'star', x + size * 0.43, cy - size * 0.55, 19);
    u.hit(id, label, x - w / 2, y, w, h, false, 'icon');
  }
  home(
    id: string,
    skin: string,
    clock: number,
    reduced: boolean,
    level: number,
    xp: number,
    balance: number,
    selected: number,
    best: number,
    online: boolean,
    challenge: boolean,
    failed: boolean,
    mail: boolean,
    quest: boolean,
    equipped?: string,
    invite = false,
  ) {
    const u = this.ui,
      h = u.H,
      s = u.hitSize,
      top = u.safeTop;
    const w = Math.max(72, s);
    const bottomH = Math.max(74, s);
    const dockY = h - u.safeBottom - bottomH - 5;
    const modesY = dockY - s - 13;
    const mainH = Math.max(66, s);
    const mainY = modesY - mainH - 5;
    const p = companion(id);
    if (!this.met.has(id)) {
      this.met.add(id);
      this.helloUntil = clock + 2.85;
    }
    const barY = top + s / 2;
    u.panel(22, barY - 19, 106, 38, '#432268dc', '#ffe7df', 17);
    u.avatar('me', p.row, 0, 34, barY - 1, 59);
    u.text('b:profile', p.name, 88, barY - 7, 15, 73);
    u.text('lv', 'Lv.' + level, 88, barY + 7, 11, 70, '#ffdd91');
    u.panel(63, barY + 16, 50, 5, '#48204a', '#ffd3cf', 2);
    u.panel(63, barY + 16, Math.max(4, 50 * xp), 5, '#ffcb50', '', 2);
    u.hit('profile', p.name, 6, top, 124, s, false, 'icon');
    const assetW = 218 - 2 * s;
    u.panel(134, barY - 17, assetW, 34, '#582d74ed', '#ffe3bd', 16);
    u.picture('wallet', 'coin', 149, barY, 32);
    u.text('b:wallet', String(balance), 134 + assetW / 2 + 12, barY, 17, assetW - 32, '#fff3cf');
    u.hit('wallet', '金币 ' + balance + '，查看明细', 132, top, assetW + 2, s, false, 'icon');
    for (const [i, a] of ['mail', 'settings'].entries()) {
      const cx = 356 - s * (1.5 - i);
      u.picture('top-' + a, a, cx, barY + (u.pressed === a ? 2 : 0), 39);
      u.hit(a, i ? '设置' : '信箱', cx - s / 2, top, s, s, false, 'icon');
      if (!i && mail) u.picture('mail-star', 'star', cx + 16, barY - 13, 17);
    }
    const available = mainY - top - s;
    const logoH = Math.min(151, available * 0.33);
    u.picture('title', 'logo', 180, top + s + logoH * 0.46, logoH * 1.82, logoH, 'sky');
    const feet = mainY - 54,
      space = available - logoH - 48;
    const size = Math.min(170, space / 1.65);
    const perf = homePerformance(clock - this.since, id);
    u.cloud(feet + 24, Math.min(304, size * 1.94 + 38));
    this.play(id, skin, clock, reduced, 180, feet, size, perf.act, perf.time);
    const mid = feet - size * 0.88;
    u.hit('pet', '摸摸' + p.name, w, mid - size * 0.65, 360 - w * 2, size * 1.31, false, 'actor');
    this.icon('help', 'bell', '指南', w / 2, mid - s * 0.61, w, s);
    const extra = online || challenge;
    if (extra)
      this.icon(
        challenge ? 'challenge' : 'boards',
        'cup',
        challenge ? '挑战' : '排行',
        360 - w / 2,
        mid - s * 1.25,
        w,
        s,
      );
    this.icon('shop', 'shop', '商店', 360 - w / 2, mid - (extra ? 0.08 : 0.61) * s, w, s);
    const hello =
      clock < this.helloUntil
        ? p.greeting
        : clock < this.playUntil
          ? ['再拍一下吧！', '我会自己蹦啦！', '嘘，找到星星了。'][this.tapCount % 3]
          : '';
    const label = equipped
      ? equipped + ' · 单人出发使用，不计榜'
      : failed
        ? '本机存档不可用 · 仍可游玩'
        : hello || '第 ' + (selected + 1) + ' 关   ·   无尽最佳 ' + best + ' 层';
    const speaks = label === hello;
    u.panel(
      75,
      mainY - 34,
      210,
      30,
      speaks ? '#fff2dcee' : '#633a80ee',
      speaks ? '#ffbc6c' : '#ffdfd2',
      14,
    );
    u.text('home-best', label, 180, mainY - 19, 14, 200, speaks ? PLUM : '#fff6ed');
    u.button('start', '开始旅程', 42, mainY, 276, mainH, true);
    u.picture('play-l', 'star', 91, mainY + mainH / 2, 26);
    u.picture('play-r', 'star', 269, mainY + mainH / 2, 26);
    for (const [i, mode] of ['levels', 'endless', 'race'].entries())
      u.button(
        mode,
        ['选航线', '无尽', invite ? '好友邀约' : '竞速'][i],
        9 + i * 116,
        modesY,
        110,
        s,
      );
    for (const [i, item] of ['friends', 'bag', 'tasks', 'wheel'].entries())
      this.icon(
        item,
        ['face' + (p.row * EMOTES.length + 1), 'bag', 'tasks', 'wheel'][i],
        ['伙伴', '行囊', '心愿', '转盘'][i],
        48 + i * 88,
        dockY,
        82,
        bottomH,
        item === 'tasks' && quest,
      );
  }
}
