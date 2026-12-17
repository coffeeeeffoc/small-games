import {
  Save,
  fresh,
  renew,
  species,
  spots,
  owned,
  names,
  prices,
  values,
  icon,
  tasks,
  pick,
  sell,
  purchase,
  claim,
  count,
  amount,
  total,
  night,
  postcard,
  readCard,
  full,
} from './Orchard';
import { SaveStore } from './SaveStore';
export const pictures = [
  'valley',
  'moon',
  'logo',
  'plank',
  'tree',
  'blossom',
  'magicTree',
  'shade',
  'spark',
  'halo',
  ...Array.from({ length: 16 }, (_, n) => 'art' + n),
  ...Array.from({ length: 4 }, (_, n) => 'artpet' + n),
  ...Array.from({ length: 4 }, (_, n) => 'artfarmer' + n),
];
export const clips = [
  'tap',
  'pluck0',
  'pluck1',
  'pluck2',
  'pluck3',
  'drop',
  'heart',
  'coin',
  'magic',
  'garden',
];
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
    align: 'center',
    edge: string,
  ) => void;
};
export type Host = {
  sound: (clip: string) => void;
  music: (on: boolean) => void;
  buzz?: () => void;
  share: (card: string) => Promise<string>;
  readCode?: () => Promise<string>;
  ads?: {
    available: boolean;
    offer: (options: { id: string; reward: string }) => Promise<{ status: string }>;
    cancel?: () => void;
  };
  debug?: boolean;
};
type Hit = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  run: () => void;
};
type Page =
  | 'home'
  | 'play'
  | 'shop'
  | 'basket'
  | 'receipt'
  | 'detail'
  | 'settings'
  | 'journal'
  | 'invite'
  | 'arrival'
  | 'help'
  | 'bonus';
const milk = '#fff3d1',
  brown = '#57311d',
  cream = '#fffaf0',
  leaf = '#39752a';
const mid = 195;
export class Game {
  page: Page = 'home';
  hits: Hit[] = [];
  visitor: Save | null = null;
  private card: Save | null = null;
  private tab = 0;
  private selected = 0;
  private receipt = 0;
  private returnPage: Page = 'play';
  private t = 0;
  private clock = 0;
  private p!: PaintPort;
  private h = 780;
  private note = '';
  private expires = 0;
  private touched = [-10, -10];
  private flights: { x: number; y: number; item: number; start: number }[] = [];
  private bounce = -1;
  private lastPick = -1;
  private chain = 0;
  private resumeReward?: () => void;
  private reward = 0;
  private busy = false;
  private trial = false;
  private regular: Save | null = null;
  private token = 0;
  private dirty = true;
  private guidance = false;
  private lastTick = 0;
  private pointer?: { id: number; hit: Hit };
  hidden = false;
  constructor(
    public save: Save,
    public store: SaveStore,
    private host: Host,
  ) {
    if (renew(save)) this.persist();
  }
  get garden() {
    return this.visitor || this.save;
  }
  get playing() {
    return (
      this.page !== 'home' &&
      !(this.returnPage === 'home' && ['settings', 'help'].includes(this.page))
    );
  }
  get isNight() {
    return night(this.garden);
  }
  get pressed() {
    return this.pointer?.hit.id;
  }
  get paused() {
    return this.page === 'settings' || this.page === 'help';
  }
  private message(text: string, duration = 2.3) {
    this.note = text;
    this.expires = this.clock + duration;
    this.dirty = true;
  }
  private persist() {
    return this.trial
      ? Promise.resolve(true)
      : this.store.write(this.save).then((saved) => {
          this.dirty = true;
          return saved;
        });
  }
  private saving = false;
  private async trade(change: (next: Save) => boolean, receipt: () => void) {
    if (this.saving) return;
    const next = { ...this.save, fruit: [...this.save.fruit], basket: [...this.save.basket] };
    if (!change(next)) return;
    const token = this.token;
    this.saving = true;
    const saved = this.trial || (await this.store.write(next));
    this.saving = false;
    this.dirty = true;
    Object.assign(this.save, next);
    if (token !== this.token) return;
    receipt();
    if (!saved)
      this.message(this.store.conflict ? '其他窗口已更新，请刷新' : '仅本次有效，暂时无法保存');
  }
  private audio(clip: string) {
    if (this.save.sound && !this.hidden) this.host.sound(clip);
  }
  private bg() {
    this.host.music(this.playing && !this.paused && !this.hidden && this.save.music);
  }
  private go(page: Page) {
    this.cancel();
    if (this.busy) {
      this.reward++;
      this.busy = false;
      this.resumeReward?.();
      this.host.ads?.cancel?.();
    }
    this.token++;
    this.page = page;
    this.hits = [];
    this.note = '';
    this.dirty = true;
    this.bg();
  }
  private home() {
    this.visitor = null;
    this.flights = [];
    this.go('home');
  }
  private play() {
    this.go('play');
  }
  private shop(tab = 0) {
    this.tab = tab;
    this.go('shop');
  }
  private settings() {
    this.returnPage = this.page;
    this.go('settings');
  }
  private leave() {
    this.visitor = null;
    this.card = null;
    this.flights = [];
    this.play();
  }
  private arrive() {
    this.visitor = this.card;
    this.card = null;
    this.flights = [];
    this.play();
    const g = this.garden;
    this.message(
      g.fruit[g.tree]
        ? '随便摘一颗试试，不会带走哦'
        : g.fruit.some((n) => n > 0)
          ? '换棵树，试摘一颗吧'
          : '这批果子摘完啦，一起看看风景吧',
    );
  }
  receive(code: unknown) {
    if (!code) return;
    const card = readCard(code);
    if (card) {
      this.card = card;
      this.go('arrival');
    } else this.message('邀请无效，请朋友重新分享');
  }
  trialMode() {
    if (!this.host.debug || this.busy || this.saving) return;
    if (this.trial) {
      this.save = this.regular!;
      this.regular = null;
    } else {
      this.regular = this.save;
      this.save = { ...fresh(), coins: 2000, fruit: species.map(() => full), pets: 3, clothes: 15 };
    }
    this.trial = !this.trial;
    this.visitor = null;
    this.flights = [];
    this.play();
    this.message(this.trial ? '试种中 · 不保存' : '已回到自己的果园');
  }
  private refresh() {
    if (this.saving) return;
    if (renew(this.save)) {
      this.flights = [];
      this.persist();
      this.message('早安，树上又结满果子啦');
    }
  }
  visibility(hidden: boolean) {
    this.hidden = hidden;
    this.cancel();
    if (!hidden) {
      this.resumeReward?.();
      this.refresh();
      this.dirty = true;
    }
    this.bg();
  }
  dispose() {
    this.visibility(true);
    this.reward++;
    this.resumeReward?.();
    this.token++;
    this.host.ads?.cancel?.();
    this.store.close();
  }
  private hit(
    id: string,
    label: string,
    x: number,
    y: number,
    w: number,
    h: number,
    run: () => void,
  ) {
    this.hits.push({ id, label, x, y, w: Math.max(54, w), h: Math.max(54, h), run });
  }
  private at(x: number, y: number) {
    return this.hits
      .filter((a) => Math.abs(a.x - x) <= a.w / 2 && Math.abs(a.y - y) <= a.h / 2)
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  }
  down(id: number, x: number, y: number) {
    if (this.hidden || this.pointer) return;
    const hit = this.at(x, y);
    if (hit) this.pointer = { id, hit };
    this.dirty = true;
  }
  move(id: number, x: number, y: number) {
    if (this.pointer?.id === id && this.at(x, y)?.id !== this.pressed) this.cancel();
  }
  cancel(id?: number) {
    if (id == null || this.pointer?.id === id) {
      this.pointer = undefined;
      this.dirty = true;
    }
  }
  up(id: number, x: number, y: number) {
    if (this.pointer?.id !== id) return;
    const hit = this.at(x, y),
      pressed = this.pressed;
    this.cancel();
    if (hit && hit.id === pressed) this.activate(hit.id);
  }
  activate(id: string) {
    const hit = this.hits.find((a) => a.id === id);
    if (!hit || this.hidden || this.saving) return;
    if (renew(this.save)) {
      this.persist();
      this.message('新的一天，果子熟了');
      return;
    }
    if (!id.startsWith('pick-') && !id.startsWith('pet-')) this.audio('tap');
    hit.run();
    this.dirty = true;
  }
  back() {
    if (this.saving) return;
    if (this.page === 'play') {
      if (this.visitor) this.leave();
      else this.settings();
    } else this.hits.find((a) => a.id === 'close')?.run();
  }
  private pluck(i: number, x: number, y: number) {
    const s = this.garden,
      hidden = s.fruit.slice(6);
    if (this.visitor) {
      if (!(s.fruit[s.tree] & (1 << i))) return;
      s.fruit[s.tree] &= ~(1 << i);
      s.basket[s.tree]++;
    } else if (!pick(s, i)) return;
    this.chain = this.t - this.lastPick < 0.8 ? (this.chain + 1) % 4 : 0;
    this.lastPick = this.t;
    this.audio('pluck' + this.chain);
    if (this.save.buzz)
      try {
        this.host.buzz?.();
      } catch {}
    if (!this.save.reduced) this.flights.push({ start: this.t, item: s.tree, x, y });
    if (!this.visitor) {
      this.guidance = false;
      this.save.guided = true;
      this.persist();
      const found = hidden.findIndex((v, j) => v < 0 && s.fruit[6 + j] >= 0);
      if (found >= 0) {
        this.message('发现隐藏树 · ' + species[6 + found] + '，去果树页看看', 4);
        this.audio('magic');
      } else if (!s.fruit[s.tree]) this.message('这一树摘完啦，点果篮卖果子');
    }
  }
  private switchTree(i: number) {
    this.garden.tree = i;
    this.flights = [];
    if (!this.visitor) this.persist();
    this.play();
  }
  private async readInvitation() {
    const token = this.token;
    const text = await this.host.readCode?.().catch(() => null);
    if (token !== this.token) return;
    if (text == null) {
      this.message('未能读取果园码');
      return;
    }
    if (!text) return;
    const matches = text.trim().split(/[?&]visit=/);
    this.receive(matches.length === 2 ? matches[1].split(/[&#]/)[0] : text.trim());
  }
  private async share() {
    const token = this.token;
    const text = await this.host.share(postcard(this.save)).catch(() => '分享未完成，请再试一次');
    if (token === this.token) this.message(text);
  }
  private async bonus() {
    if (this.busy || !this.host.ads?.available || this.save.claimed & 16 || this.trial) return;
    const day = this.save.day,
      token = ++this.reward;
    this.busy = true;
    const result = await (async () =>
      this.host.ads!.offer({ id: 'my-orchard:gift', reward: 'gift' }))().catch(() => ({
      status: 'failed',
    }));
    if (this.hidden && token === this.reward)
      await new Promise<void>((resolve) => {
        this.resumeReward = resolve;
      });
    this.resumeReward = undefined;
    if (token !== this.reward) return;
    this.busy = false;
    this.refresh();
    if (this.page !== 'bonus' || day !== this.save.day || this.save.claimed & 16) return;
    this.go('journal');
    if (result.status === 'completed')
      await this.trade(
        (next) => {
          next.claimed |= 16;
          next.coins += 30;
          return true;
        },
        () => {
          this.message('礼物到账，获得 30 金币');
          this.audio('coin');
        },
      );
    else this.message('未完整观看，没有领取金币');
  }
  private text(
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
  private rect(
    x: number,
    y: number,
    w: number,
    h: number,
    c: string,
    r = 18,
    edge = '',
    stroke = 1,
  ) {
    this.p.box(x - w / 2, y - h / 2, w, h, c, r, edge, stroke);
  }
  private paper(x: number, y: number, w: number, h: number, kind = 'milk', r = 20) {
    const green = kind === 'green',
      off = kind === 'off';
    this.rect(x, y + 4, w + 3, h + 3, '#3b200f50', r + 2);
    this.rect(x, y + 2, w, h, green ? '#426515' : '#bd8448', r, '#754323', 1.4);
    this.rect(
      x,
      y - 1,
      w - 2,
      h - 2,
      green ? '#79b932' : off ? '#dfd4ae' : milk,
      r,
      green ? '#ffedac' : '#fff7d8',
      2,
    );
    this.rect(x, y - h * 0.2, w - 10, h * 0.43, green ? '#c7ed584f' : '#ffffff67', r);
  }
  private button(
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
      kind === 'green' ? cream : kind === 'off' ? '#67563d' : brown,
      w - 14,
      kind === 'green' ? '#315919' : '',
    );
    if (kind !== 'off') this.hit(id, label, x, y, w, h, run);
  }
  private landscape() {
    const { p, h } = this,
      t = this.save.reduced ? 0 : this.t,
      n = this.isNight;
    p.image(n ? 'moon' : 'valley', mid, h / 2, Math.max(390, h * 0.5625), h);
    for (let i = 0; i < 22; i++) {
      const x = (i * 149 + 14 * Math.sin(t * 0.83 + i)) % 405,
        y = (h * ((i * 37) % 99)) / 100 + 6 * Math.cos(t + i);
      const r = (1.1 + Math.sin(t * (1 + (i % 3) * 0.35) + i * 14)) * (n ? 6 : 4);
      if (y < h * 0.33 && n) p.image('spark', x, y, r);
      else p.image('halo', x, y, r, n ? r : r * 0.8);
    }
  }
  private pet(i: number, x: number, base: number, size: number, interactive = true) {
    const dt = this.t - this.touched[i],
      happy = dt < 1.2,
      move = !this.save.reduced;
    const y =
      base -
      size / 2 -
      (move ? (happy ? Math.max(0, Math.sin(dt * 7)) * 10 : 1.7 * Math.sin(this.t * 2 + i)) : 0);
    this.p.image('shade', x, base - 7, size * 1.16, 32);
    this.p.image(
      'artpet' + (i + (happy ? 2 : 0)),
      x,
      y,
      size,
      size,
      this.isNight ? '#e5e3ff' : '#ffffff',
    );
    if (happy)
      this.text('♥', x, y - size * 0.55 - (move ? dt * 16 : 0), 24, '#ff6375', 60, '#ffffff');
    if (interactive)
      this.hit('pet-' + i, '摸摸' + names[8 + i], x, y, size * 0.88, size, () => {
        this.touched[i] = this.t;
        this.audio('heart');
      });
  }
  private basket(x: number, y: number, w: number, fruit: number[]) {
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
        this.p.image(icon(n), x + w * pile[i][0], y + w * (pile[i][1] - 0.14), w * 0.28),
      );
  }
  private gear() {
    this.paper(353, 41, 48, 48, 'milk', 24);
    this.p.image('art14', 353, 41, this.pressed === 'settings' ? 29 : 35);
    this.hit('settings', '设置与暂停', 353, 41, 56, 56, () => this.settings());
  }
  private title() {
    const { h, p } = this;
    const t = this.save.reduced ? 0 : this.t;
    p.image('tree', -100, h * 0.19, 456, 480, this.isNight ? '#6896c7' : '#ffffff');
    p.image('tree', 495, h * 0.25, 415, 426, this.isNight ? '#6896c7' : '#ffffff');
    for (const [x, y] of [
      [37, 0.105],
      [91, 0.044],
      [340, 0.226],
      [15, 0.248],
      [370, 0.116],
    ])
      p.image(icon(0), x, h * y, 54, 54, this.isNight ? '#d1caff' : '#ffffff', x - 40);
    p.image('logo', mid, h * 0.262 + Math.sin(t) * 3, 343, 171.5);
    const base = h * 0.72;
    this.pet(1, 273, base, 194);
    this.pet(0, 107, base + 7, 190);
    this.basket(mid, base - 9, 136, [6]);
    this.button(
      'start',
      this.save.picked ? '继续采摘' : '进入果园',
      mid,
      h * 0.839,
      235,
      () => this.play(),
      'green',
      61,
      25,
    );
    this.button('trees', '我的果树', mid, h * 0.934, 135, () => this.shop(), 'milk', 36, 15);
    if (this.host.debug)
      this.button('trial', '切换试种', mid, 44, 107, () => this.trialMode(), 'milk', 39, 15);
    this.gear();
  }
  private scene() {
    const { p, h, garden: s } = this,
      n = this.isNight,
      vis = !!this.visitor,
      t = this.save.reduced ? 0 : this.t;
    const y0 = h * 0.174,
      bottom = h * 0.695,
      width = Math.min(440, h * 0.62),
      height = bottom - y0;
    const swing = Math.sin(t * 0.93) * 1.7;
    const tint = [
      '#ffffff',
      '#fff2ef',
      '#ffecbb',
      '#d9ffed',
      '#ffe3de',
      '#dfdbff',
      '#95edff',
      '#ffe792',
    ][s.tree];
    p.image('shade', mid, bottom - 6, 317, 62);
    p.image(
      s.tree >= 6 ? 'magicTree' : s.tree === 1 || s.tree === 4 ? 'blossom' : 'tree',
      mid + swing,
      bottom - height / 2,
      width,
      height,
      n ? (s.tree === 6 ? '#56bde6' : '#6488c6') : tint,
    );
    spots.forEach(([a, b], i) => {
      if (!(s.fruit[s.tree] & (1 << i))) return;
      const id = 'pick-' + i,
        x = mid + (a - 0.5) * width + swing,
        y = y0 + b * height + 1.25 * Math.sin(i + t * 1.6);
      const size = Math.min(55, width * 0.132) * (this.pressed === id ? 1.17 : 1);
      if (s.tree >= 6) p.image('halo', x, y, size * 1.8);
      p.image('shade', x + 2, y + 8, size * 1.26, size * 1.08);
      if (this.pressed === id) p.image('halo', x, y, size * 1.7);
      p.image(icon(s.tree), x, y, size, size, n ? '#ffe4ec' : '#ffffff', Math.sin(i * 4 + t) * 7);
      if (i % 4 === 0 || s.tree >= 6)
        p.image('spark', x - size * 0.24, y - size * 0.18, 10 + 6 * Math.sin(t * 3 + i));
      this.hit(
        id,
        '摘' + species[s.tree] + (i + 1),
        x,
        y,
        Math.max(size, 54),
        Math.max(size, 54),
        () => this.pluck(i, x, y),
      );
    });
    const basketY = Math.min(h * 0.774, h - 160),
      base = Math.min(h * 0.827, h - 118);
    if (s.pets & 1) this.pet(0, 73, base, 116);
    if (s.pets & 2) this.pet(1, 317, base, 120);
    const elapsed = this.t - this.bounce;
    const stack = [...s.basket];
    for (const f of this.flights) stack[f.item] = Math.max(0, stack[f.item] - 1);
    this.basket(mid, basketY, 134 + (elapsed < 0.25 ? 10 * Math.sin(elapsed * 12) : 0), stack);
    this.paper(mid, Math.min(h * 0.834, h - 110), 147, 29);
    this.text(
      vis
        ? '试摘  ' + total(stack) + '  颗'
        : total(stack)
          ? '果篮  ' + total(stack) + '  ·  去出售'
          : '果篮  ·  0 颗',
      mid,
      Math.min(h * 0.834, h - 110),
      14,
    );
    if (!vis) this.hit('basket', '打开果篮', mid, basketY + 12, 145, 116, () => this.go('basket'));
    this.paper(44, 45, 58, 58, 'milk', 29);
    p.image(icon(10 + s.outfit), 44, 44, 57);
    if (vis) {
      this.text('好友的果园', 144, 42, 20, cream, 140, '#373248');
      this.button('leave', '回家', 335, 42, 82, () => this.leave(), 'milk', 41);
    } else {
      this.hit('outfit', '打开衣橱', 44, 45, 58, 58, () => this.shop(2));
      this.paper(128, 43, 104, 33, 'milk');
      p.image('art9', 92, 43, 30);
      this.text(s.coins, 141, 43, 17, brown, 68);
      this.hit('wallet', '今日收获', 128, 43, 100, 46, () => this.go('journal'));
      this.gear();
      this.button(
        'light',
        n ? '看日出' : '看星星',
        274,
        42,
        86,
        () => {
          s.light = n ? 1 : 2;
          this.persist();
        },
        'milk',
        37,
        14,
      );
    }
    const all = species.map((_, i) => i).filter((i) => owned(s, i));
    const pos = all.indexOf(s.tree),
      row = Math.min(110, h * 0.143);
    this.text(
      species[s.tree] + '树  ·  ' + count(s.fruit[s.tree]) + ' 颗',
      mid,
      row,
      18,
      cream,
      205,
      n ? '#252a61' : '#455625',
    );
    if (all.length > 1) {
      for (const dir of [-1, 1])
        this.button(
          dir === 1 ? 'next' : 'prev',
          dir === 1 ? '›' : '‹',
          mid + dir * 112,
          row,
          41,
          () => this.switchTree(all[(pos + dir + all.length) % all.length]),
          'milk',
          40,
          27,
        );
    }
    if (!vis && !this.note && (!s.guided || this.guidance || !s.fruit[s.tree])) {
      const hint = s.fruit[s.tree]
        ? '点一颗果子，听听看'
        : total(s.basket)
          ? '摘完啦，点果篮去卖吧'
          : all.some((i) => s.fruit[i])
            ? '换棵树，还有果子哦'
            : '明天又会长出新果子';
      this.rect(mid, h * 0.594, 206, 34, '#392004c9', 17, '#ffeda2');
      this.text(hint, mid, h * 0.594, 15, cream);
    }
    if (vis) this.button('return', '回到我的果园', mid, h - 48, 196, () => this.leave());
    else {
      const nav: [string, string, string, () => void][] = [
        ['trees', '果树', 'art10', () => this.shop()],
        ['pets', '伙伴', 'artpet0', () => this.shop(1)],
        ['tasks', '手账', 'art11', () => this.go('journal')],
        ['invite', '邀请', 'art13', () => this.go('invite')],
      ];
      nav.forEach(([id, label, img, action], i) => {
        const x = 55 + i * 93,
          y = h - 51 + (this.pressed === id ? 3 : 0);
        this.paper(x, y, 73, 67);
        p.image(img, x, y - 11, 43);
        this.text(label, x, y + 18, 14);
        this.hit(id, label, x, y, 82, 74, action);
        if (id === 'tasks' && tasks(s).some((k, j) => k.now >= k.goal && !(s.claimed & (1 << j))))
          this.rect(x + 30, y - 28, 13, 13, '#ec5238', 7, '#fff5be', 2);
      });
    }
    for (const f of this.flights) {
      const u = (this.t - f.start) / 0.43,
        b = u * u;
      const fx = f.x + (mid - f.x) * u,
        fy = f.y + (basketY - 16 - f.y) * b - 48 * Math.sin(Math.PI * u);
      p.image(icon(f.item), fx, fy, 56 - 22 * b, 56 - 22 * b, '#ffffff', u * 42);
      for (let j = 0; j < 7; j++) {
        const angle = j * 2.4;
        p.image(
          j % 2 ? 'spark' : 'halo',
          f.x + Math.cos(angle) * 53 * u,
          f.y + Math.sin(angle) * 53 * u + 23 * b,
          18 * (1 - u),
        );
      }
    }
  }
  private panel(label: string, height: number, back: () => void) {
    const y = (this.h - height) / 2;
    this.hits = [];
    this.rect(mid, this.h / 2, 800, this.h + 300, '#14282766', 0);
    this.paper(mid, this.h / 2, 356, height, 'milk', 32);
    this.p.image('plank', mid, y + 5, 240, 78);
    this.text(label, mid, y + 8, 23, cream, 188, '#6b3617');

    this.button('close', '×', 344, y + 16, 39, back, 'milk', 39, 24);
    return y;
  }
  private shopPage() {
    const y = this.panel(['果树图鉴', '看园伙伴', '我的衣橱'][this.tab], 562, () => this.play()),
      s = this.save;
    ['果树', '伙伴', '衣橱'].forEach((label, i) =>
      this.button(
        'tab-' + i,
        label,
        92 + i * 103,
        y + 72,
        94,
        () => this.shop(i),
        this.tab === i ? 'green' : 'milk',
        39,
      ),
    );
    this.p.image('art9', 61, y + 120, 26);
    this.text(s.coins, 108, y + 120, 16, brown, 62);
    this.text(
      ['点种子，种下就有果子摘', '领回家后，点它摸摸头', '点头像试穿，随时换回'][this.tab],
      248,
      y + 120,
      14,
      brown,
      204,
    );
    const from = [0, 8, 10][this.tab],
      num = [8, 2, 4][this.tab];
    for (let i = 0; i < num; i++) {
      const n = from + i,
        x = 115 + (i % 2) * 160,
        cy = y + (this.tab === 0 ? 193 + Math.floor(i / 2) * 96 : 246 + Math.floor(i / 2) * 185);
      const has = owned(s, n),
        secret = n >= 6 && n < 8 && !has,
        big = this.tab !== 0,
        id = 'item-' + n;
      this.rect(
        x,
        cy,
        149,
        big ? 174 : 86,
        this.pressed === id ? '#ffe09b' : '#fff9e9',
        18,
        '#e4bc79',
        1.6,
      );
      if (secret) this.text('?', x - 38, cy, 33, '#caa256');
      else this.p.image(icon(n), big ? x : x - 39, cy - (big ? 26 : 0), big ? 112 : 61);
      const cx = big ? x : x + 31,
        ty = big ? cy + 43 : cy - 14;
      this.text(secret ? '隐藏树' : names[n], cx, ty, 16, brown, big ? 130 : 79);
      const info = secret
        ? '摘 ' + (n === 6 ? 36 : 72) + ' 颗'
        : !has
          ? prices[n] + ' 金币'
          : n < 8
            ? count(s.fruit[n]) + ' 颗'
            : n < 10
              ? '已看园'
              : s.outfit === n - 10
                ? '穿戴中'
                : '换上';
      this.text(info, cx, ty + 23, 14, has ? leaf : '#a75319', 84);
      this.hit(id, secret ? '隐藏树' : names[n], x, cy, 149, big ? 174 : 86, () => {
        if (n < 8 && has) this.switchTree(n);
        else {
          this.selected = n;
          this.go('detail');
        }
      });
    }
    if (this.tab === 1) {
      this.text('橘子爱撒娇，布丁爱晒太阳。', mid, y + 409, 17);
      this.text('可以一起守着你的果园。', mid, y + 440, 16);
      this.p.image('art13', mid, y + 497, 66);
    }
  }
  private detail() {
    const n = this.selected,
      s = this.save,
      has = owned(s, n),
      secret = n >= 6 && n < 8 && !has;
    const y = this.panel(secret ? '神秘种子' : names[n], 430, () => this.shop(this.tab));
    if (secret) this.text('?', mid, y + 135, 93, '#c09147');
    else this.p.image(icon(n), mid, y + 139, 173);
    const desc =
      n < 8
        ? '种下即结果，每天 12 颗，每颗 ' + values[n] + ' 金币'
        : n < 10
          ? '永久伙伴，来访的朋友也能摸摸它'
          : '永久装扮，换上后会出现在邀请中';
    this.text(
      secret ? '累计摘 ' + (n === 6 ? 36 : 72) + ' 颗，免费长出隐藏树' : desc,
      mid,
      y + 250,
      16,
      brown,
      314,
    );
    this.text(
      secret
        ? '已经摘了 ' + s.picked + ' 颗' + (n === 6 ? '，还有机会提前发现' : '')
        : has
          ? '已经拥有'
          : '现有 ' + s.coins + ' 金币  ·  永久 ' + prices[n] + ' 金币',
      mid,
      y + 288,
      15,
    );
    const can = has || secret || s.coins >= prices[n];
    const label = secret
      ? '继续采摘'
      : has
        ? n < 10
          ? '去摸摸它'
          : s.outfit === n - 10
            ? '已穿戴'
            : '换上它'
        : !can
          ? '金币不足'
          : n < 8
            ? '买种子并种下'
            : n < 10
              ? '带回果园'
              : '买下装扮';
    this.button(
      'confirm',
      label,
      mid,
      y + 365,
      226,
      () => {
        if (secret || (n < 10 && has)) {
          this.play();
          return;
        }
        if (has) {
          s.outfit = n - 10;
          this.persist();
          this.play();
          this.message('已换上' + names[n]);
        } else
          void this.trade(
            (next) => purchase(next, n),
            () => {
              this.audio('magic');
              if (n < 10) {
                this.play();
                this.message(n < 8 ? names[n] + '树结果啦' : '欢迎' + names[n] + '！点它摸摸头');
              } else this.message('已买下，点下方换上它');
            },
          );
      },
      can ? 'green' : 'off',
      52,
      19,
    );
  }
  private overlays() {
    const s = this.save,
      p = this.p;
    switch (this.page) {
      case 'shop':
        this.shopPage();
        break;
      case 'detail':
        this.detail();
        break;
      case 'basket': {
        const rows = s.basket.map((n, i) => ({ n, i })).filter((row) => row.n);
        const h = 240 + Math.max(2, rows.length) * 43,
          y = this.panel('我的果篮', h, () => this.play());
        this.text('摘下的果子可以一直存着', mid, y + 63, 15);
        if (!rows.length) {
          p.image('art8', mid, y + 121, 104);
        }
        rows.forEach(({ n, i }, j) => {
          const ry = y + 109 + j * 43;
          this.rect(mid, ry, 303, 40, '#fffaf0', 14, '#eed4a0');
          p.image(icon(i), 71, ry, 39);
          this.text(species[i], 133, ry, 15);
          this.text('× ' + n, 209, ry, 15);
          p.image('art9', 259, ry, 22);
          this.text(values[i] * n, 303, ry, 15, brown, 55);
        });
        this.text(
          rows.length ? '合计  ' + amount(s) + '  金币' : '果篮还是空的，去树上摘一颗吧',
          mid,
          y + h - 123,
          17,
        );
        this.button(
          'sell',
          rows.length ? '一键出售' : '去采摘',
          mid,
          y + h - 59,
          222,
          () => {
            if (!rows.length) {
              this.play();
              return;
            }
            void this.trade(
              (next) => {
                this.receipt = sell(next);
                return this.receipt > 0;
              },
              () => {
                this.flights = [];
                this.audio('coin');
                this.go('receipt');
              },
            );
          },
          'green',
          53,
          21,
        );
        break;
      }
      case 'receipt': {
        const y = this.panel('卖掉啦', 362, () => this.play());
        p.image('art9', mid, y + 111, 100);
        this.text('+ ' + this.receipt + ' 金币', mid, y + 193, 27, '#a55016');
        this.text('现在有 ' + s.coins + ' 金币', mid, y + 235);
        this.button('continue', '回果园', 117, y + 301, 133, () => this.play(), 'milk');
        this.button('plant', '种棵新树', 269, y + 301, 147, () => this.shop());
        break;
      }
      case 'journal': {
        const y = this.panel('今日收获', 515, () => this.play());
        this.text('每天零点刷新前三项，请及时领取', mid, y + 67, 14);
        tasks(s).forEach(({ name, now, goal, reward }, i) => {
          const cy = y + 124 + i * 84,
            done = !!(s.claimed & (1 << i));
          this.rect(mid, cy, 315, 73, '#fff9e9', 18, '#e9c380');
          p.image(['art11', 'art0', 'art8', 'art10'][i], 76, cy, 54);
          this.text(name + '  ' + Math.min(now, goal) + '/' + goal, 168, cy - 13, 15, brown, 137);
          this.text('+' + reward + ' 金币', 164, cy + 13, 14, '#986122');
          this.button(
            'claim-' + i,
            done ? '已领' : now >= goal ? '领取' : '进行中',
            295,
            cy,
            87,
            () => {
              void this.trade(
                (next) => claim(next, i),
                () => {
                  this.audio('coin');
                  this.message('获得 ' + reward + ' 金币');
                },
              );
            },
            done || now < goal ? 'off' : 'green',
            39,
            15,
          );
        });
        if (!this.trial && this.host.ads?.available && !(s.claimed & 16))
          this.button('bonus', '果园礼物', mid, y + 460, 175, () => this.go('bonus'));
        else
          this.text(
            '累计采摘 ' + s.picked + ' 颗  ·  已种 ' + s.fruit.filter((n) => n >= 0).length + ' 棵',
            mid,
            y + 458,
          );
        break;
      }
      case 'bonus': {
        const y = this.panel('果园礼物', 330, () => this.go('journal'));
        p.image('art11', mid, y + 104, 110);
        this.text('完整观看一次视频，获得 30 金币', mid, y + 185);
        this.text('每日一次，关闭不影响采摘', mid, y + 213, 14);
        this.button(
          'watch',
          this.busy ? '等待播放完成' : '观看领取',
          mid,
          y + 271,
          205,
          () => void this.bonus(),
          this.busy ? 'off' : 'green',
        );
        break;
      }
      case 'invite':
      case 'arrival': {
        const visit = this.page === 'arrival',
          garden = visit ? this.card! : s;
        const y = this.panel(visit ? '来串门啦' : '果园明信片', 490, () => this.play());
        p.image(icon(garden.tree), 91, y + 141, 81);
        p.image(icon(garden.outfit + 10), mid, y + 129, 144);
        p.image(garden.pets ? 'artpet' + (garden.pets & 1 ? 0 : 1) : 'art13', 305, y + 141, 82);
        this.text(
          garden.fruit.filter((v) => v >= 0).length +
            ' 棵树  ·  ' +
            names[10 + garden.outfit] +
            '  ·  ' +
            (night(garden) ? '星夜' : '晴天'),
          mid,
          y + 224,
          18,
        );
        this.text('保存分享时的风景，试摘不带走果子', mid, y + 259, 15);
        if (visit) this.button('visit', '去逛逛', mid, y + 336, 204, () => this.arrive());
        else {
          this.button('share', '邀请朋友来玩', mid, y + 326, 214, () => void this.share());
          this.button(
            'preview',
            '看看朋友的视角',
            mid,
            y + 389,
            204,
            () => {
              this.card = readCard(postcard(s));
              this.arrive();
            },
            'milk',
            39,
            15,
          );
          if (this.host.readCode)
            this.button(
              'read',
              '使用果园码串门',
              mid,
              y + 447,
              204,
              () => void this.readInvitation(),
              'milk',
              39,
              15,
            );
        }
        break;
      }
      case 'settings': {
        const y = this.panel('果园设置', 552, () => this.go(this.returnPage));
        const settings: [string, 'music' | 'sound' | 'reduced' | 'buzz'][] = [
          ['背景音乐', 'music'],
          ['采摘音效', 'sound'],
          ['减弱动态', 'reduced'],
        ];
        if (this.host.buzz) settings.push(['轻震反馈', 'buzz']);
        settings.forEach(([label, key], i) => {
          const cy = y + 87 + i * 58;
          this.text(label, 107, cy, 17);
          this.button(
            key,
            s[key] ? '开启' : '关闭',
            284,
            cy,
            86,
            () => {
              s[key] = !s[key];
              this.persist();
              this.bg();
              if (key === 'sound') this.audio('pluck0');
            },
            s[key] ? 'green' : 'milk',
            37,
            15,
          );
        });
        this.text('昼夜', 87, y + 324, 17);
        this.button(
          'theme',
          ['跟随时间', '晴天', '星夜'][s.light],
          265,
          y + 324,
          132,
          () => {
            s.light = (s.light + 1) % 3;
            this.persist();
          },
          'milk',
          39,
        );
        this.button('help', '重看引导', mid, y + 389, 216, () => this.go('help'), 'milk');
        this.button(
          'resume',
          this.returnPage === 'home' ? '回到首页' : '继续采摘',
          mid,
          y + 453,
          218,
          () => this.go(this.returnPage),
        );
        if (this.returnPage !== 'home')
          this.button('home', '返回首页', mid, y + 510, 157, () => this.home(), 'milk', 36, 15);
        break;
      }
      case 'help': {
        const y = this.panel('采摘小贴士', 465, () => this.go('settings'));
        [
          '点树上的果子，它会落进篮里',
          '点果篮卖金币，果树页买种子',
          '果树每天零点重新结果',
          '点头像换装，点伙伴领养猫狗',
          '手账里有签到和采摘奖励',
          '邀请里可以分享果园给朋友',
          '傍晚六点到清晨六点，抬头看星星',
        ].forEach((v, i) => this.text(v, mid, y + 78 + i * 43, 16, brown, 312));
        this.button('learn', '去试试看', mid, y + 404, 208, () => {
          this.guidance = true;
          this.play();
        });
        break;
      }
    }
  }
  draw(p: PaintPort, h: number, delta: number, force = false) {
    if (this.hidden) return false;
    this.clock += Math.min(delta, 0.08);
    if (!this.paused) this.t += Math.min(delta, 0.08);
    if (!this.saving && this.t - this.lastTick >= 1) {
      this.refresh();
      this.lastTick = this.t;
      this.dirty = true;
    }
    const animation = ['home', 'play'].includes(this.page) && !this.save.reduced;
    if (
      !force &&
      !this.dirty &&
      !animation &&
      !this.note &&
      !this.touched.some((t) => this.t - t < 1.3)
    )
      return false;
    this.p = p;
    this.h = h;
    this.hits = [];
    this.dirty = false;
    if (this.save.reduced) this.flights = [];
    if (!this.paused) {
      this.flights = this.flights.filter((f) => {
        if (this.t - f.start < 0.43) return true;
        if (this.page === 'play') {
          this.bounce = this.t;
          this.audio('drop');
        }
        return false;
      });
    }
    this.landscape();
    if (this.page === 'home') this.title();
    else if (this.page === 'play') this.scene();
    else {
      this.p.image('tree', mid, h * 0.43, 430, h * 0.53, this.isNight ? '#6383b5' : '#ffffff');
      this.overlays();
    }
    if (this.trial || this.store.failed) {
      this.rect(mid, h - 10, 280, 20, '#44281dd1');
      this.text(
        this.trial
          ? '试种模式 · 不保存'
          : this.store.conflict
            ? '其他窗口已更新，请刷新后再继续'
            : '暂时无法保存 · 本次仅在内存中游玩',
        mid,
        h - 10,
        12,
        cream,
      );
    }
    if (this.note && this.expires > this.clock) {
      const y = this.page === 'play' ? h * 0.594 : Math.min(h - 26, h / 2 + 310);
      this.rect(mid, y, Math.min(362, this.note.length * 16 + 44), 41, '#442515f5', 20, '#ffdd90');
      this.text(this.note, mid, y, 15, cream, 326);
    } else this.note = '';
    return true;
  }
}
