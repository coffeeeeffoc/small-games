import { validPolicy, changeRhythm, day } from './Climate';
import { Planner } from './Planner';
import {
  Save,
  copySave,
  hasGarden,
  enterGarden,
  requiredVideos,
  renew,
  currentTree,
  trialGarden,
  petId,
  companionItem,
  breeds,
  models,
  night,
  pick,
  plant,
  sowingRow,
  dryRow,
} from './Orchard';
import { available, phase, water, fertilize, species, origin, full } from './Crops';
import { pasted, postcard, readCard } from './Invite';
import { Board, PaintPort, mid, cream } from './Board';
import { Action } from './Controls';
import { Frame, clamp, len, sub } from './Geometry';
import { SaveStore } from './SaveStore';
import { Yard, Target } from './Yard';
import { Activity, PetData } from './Pets';
import { atPlot } from './Botany';
import { Flight, carry, flightSeconds, pickFlight } from './Harvest';
import { drawScene, drawTitle } from './Hud';
import { drawPrize } from './Rewards';
import { Wheel } from './Wheel';
import { Gallery } from './Gallery';
import { Neighbors, Network } from './Neighbors';
import { drawMenu } from './Menus';

export const pictures = [
  'logo',
  'plank',
  'shade',
  'spark',
  'halo',
  'paper',
  'wheel',
  'pointer',
  'market',
  'map',
  'watercan',
  'feed0',
  'feed1',
  'lens',
  'book',
  'paw',
  'spade',
  ...['fetch', 'follow', 'sit', 'greet', 'circle', 'thirsty', 'sleep', 'receive'].map(
    (n) => 'cmd' + n,
  ),
  ...Array.from({ length: 16 }, (_, i) => 'art' + i),
  ...Array.from({ length: 4 }, (_, i) => 'artfarmer' + i),
  ...breeds.map((_, i) => 'breed' + i),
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
  'water',
  'lap',
  'bark',
  'bark2',
  'meow',
  'step0',
  'step1',
];
export type { PaintPort };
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
  network?: Network;
  render?: (frame: Frame) => void;
  pets?: PetData;
  clear?: () => void;
};

export type Page =
  | 'devfunds'
  | 'welcome'
  | 'choose'
  | 'calendar'
  | 'bloom'
  | 'atlas'
  | 'world'
  | 'city'
  | 'farm'
  | 'rhythm'
  | 'accelerate'
  | 'home'
  | 'play'
  | 'map'
  | 'seeds'
  | 'gallery'
  | 'sample'
  | 'rank'
  | 'draw'
  | 'shop'
  | 'basket'
  | 'receipt'
  | 'detail'
  | 'settings'
  | 'journal'
  | 'invite'
  | 'arrival'
  | 'help'
  | 'bonus'
  | 'credits'
  | 'feed'
  | 'expand'
  | 'companions';
export class Game extends Board {
  page: Page = 'home';
  planner = new Planner();
  grade = 0;
  formerGrade = 0;
  shopBack: Page = 'play';
  mapBack: Page = 'play';
  galleryBack: Page = 'play';
  shopTrail = false;
  travelStart = -10;
  travelSteps = 0;
  private lastSync = -Infinity;
  private disposed = false;
  lottery = new Wheel();
  gallery = new Gallery();
  neighbors = new Neighbors();
  drawBack: Page = 'play';
  fundBack: Page = 'play';
  animal = 0;
  amount = '';
  developerCoins() {
    if (!this.host.debug || this.visitor) return;
    this.fundBack = this.page;
    this.amount = '';
    this.go('devfunds');
  }
  weekly = false;
  giftDraw = false;
  visitor: Save | null = null;
  yard: Yard;
  plot = origin;
  seed = -1;
  quantity = 1;
  region = false;
  rowPreview = false;
  mapStart = 0;
  care = '';
  careAt = -10;
  carePlot = -1;
  card: Save | null = null;
  tab = 0;
  selected = 0;
  receipt = 0;
  returnPage: Page = 'play';
  t = 0;
  clock = 0;
  note = '';
  expires = 0;
  touched = -10;
  flights: Flight[] = [];
  quiet = false;
  get basketX() {
    return this.camera.mode === 'walk' ? mid - 105 : this.right - 43;
  }
  scenery() {
    this.cancel();
    this.quiet = !this.quiet;
    if (this.quiet) this.message('轻点空白处，恢复界面', 1.9);
    else this.note = '';
  }
  bounce = -1;
  lastPick = -1;
  chain = 0;
  // A guide only moves the lens. A new pointer-up is required for each pick.
  followFruit?: { nextAt: number; mate?: number };
  togglePicking() {
    if (this.visitor) return;
    if (this.followFruit) {
      this.followFruit = undefined;
      this.message('已停止连摘');
      return;
    }
    const s = this.garden;
    if (this.page !== 'play' || this.camera.mode !== 'tree' || !available(currentTree(s), s.now))
      return;
    this.followFruit = { nextAt: Infinity };
    const site = this.camera.anchor?.site;
    const keep = site != null && site >= 0 && available(currentTree(s), s.now) & (1 << site);
    this.camera.seek(s, keep ? site : undefined, this.save.reduced);
    this.message('点果子摘下，镜头会找下一颗');
  }
  private followNext() {
    const guide = this.followFruit;
    if (!guide) return;
    const s = this.garden,
      ripe = available(currentTree(s), s.now);
    if (!ripe || this.camera.mode !== 'tree' || this.page !== 'play') {
      this.followFruit = undefined;
      return;
    }
    if (this.t < guide.nextAt || this.controls.active || this.camera.turning) return;
    guide.nextAt = Infinity;
    const next = guide.mate;
    this.camera.seek(
      s,
      next !== undefined && ripe & (1 << next) ? next : undefined,
      this.save.reduced,
    );
  }
  resumeReward?: () => void;
  reward = 0;
  busy = false;
  trial = false;
  regular: Save | null = null;
  token = 0;
  dirty = true;
  guidance = false;
  lastTick = 0;

  hidden = false;
  constructor(
    public save: Save,
    public store: SaveStore,
    public host: Host,
  ) {
    super();
    if (renew(save)) this.persist();
    this.yard = new Yard(host.pets ?? []);
    if (host.network) void this.syncClimate();
  }
  async syncClimate() {
    if (!this.host.network || this.trial || this.disposed || Date.now() - this.lastSync < 30000)
      return;
    this.lastSync = Date.now();
    try {
      const reply = await this.host.network({
        action: 'weather',
        version: this.planner.synced ? this.save.climate.policy.version : 0,
      });
      if (this.saving) {
        this.lastSync = Date.now() - 1770000;
        return;
      }
      if (this.disposed || this.trial || !reply?.time || !reply.version) return;
      const state = this.save.climate,
        previous = state.policy.version,
        skewBefore = state.skew;
      if (reply.policy) {
        if (!validPolicy(reply.policy) || reply.policy.version !== reply.version) return;
        state.policy = reply.policy;
        if (
          this.page === 'city' &&
          !state.policy.regions.some((r) => r.id === this.planner.previewCity)
        )
          this.go('world');
      } else if (state.policy.version !== reply.version) return;
      const skew = reply.time - Date.now();
      if (Math.abs(skew) < day) state.skew = Math.abs(skew) < 60000 ? 0 : skew;
      this.planner.synced = true;
      if (this.visitor) {
        this.visitor.climate.policy = state.policy;
        this.visitor.climate.skew = state.skew;
      }
      this.dirty = true;
      if (!this.save.welcome && (state.policy.version !== previous || skewBefore !== state.skew))
        this.persist();
    } catch {
      this.planner.synced = false;
    }
  }
  async enterRegion(id: number) {
    if (
      this.busy ||
      this.saving ||
      this.visitor ||
      this.page !== 'city' ||
      id !== this.planner.previewCity ||
      this.save.welcome
    )
      return;
    const current = this.save.climate.city;
    const owned = hasGarden(this.save, id) || current < 0;
    const video = !owned && !!this.host.ads?.available;
    const arrive = () => {
      if (this.save.climate.city !== id) {
        this.message('开园进度 ' + this.save.videos[id] + '/' + requiredVideos + ' · 下次可继续');
        return;
      }
      this.home();
      this.play();
      this.audio('magic');
      if (!owned) this.message('新园已开，苹果熟了！各地果园独立经营');
    };
    if (id === current) return arrive();
    if (video) {
      if (this.trial) return this.message('试用副本不播放广告');
      if (this.store.failed || this.store.conflict)
        return this.message('存档不可写，恢复保存后再看视频');
      const token = ++this.reward;
      this.busy = true;
      const result = await (async () =>
        this.host.ads!.offer({ id: 'my-orchard:gift', reward: 'estate' }))().catch(() => undefined);
      if (this.hidden && token === this.reward)
        await new Promise<void>((resolve) => {
          this.resumeReward = resolve;
        });
      this.resumeReward = undefined;
      if (this.disposed || token !== this.reward) return;
      this.busy = false;
      if (
        this.trial ||
        this.page !== 'city' ||
        id !== this.planner.previewCity ||
        result?.status !== 'completed'
      )
        return this.message('视频未完成，保留原进度');
    }
    await this.trade(
      (n) => enterGarden(n, id, owned ? 'visit' : video ? 'video' : 'coins'),
      arrive,
    );
  }
  async adjustWeather() {
    if (this.visitor || this.busy || this.saving || this.page !== 'rhythm') return;
    const f = this.planner.frequency,
      d = this.planner.span;
    const ad = !!this.host.ads?.available;
    if (ad) {
      if (this.trial) return this.message('试种时不播放广告');
      const token = ++this.reward;
      this.busy = true;
      const result = await (async () =>
        this.host.ads!.offer({ id: 'my-orchard:gift', reward: 'weather' }))().catch(
        () => undefined,
      );
      if (this.hidden && token === this.reward)
        await new Promise<void>((resolve) => {
          this.resumeReward = resolve;
        });
      this.resumeReward = undefined;
      if (this.disposed || token !== this.reward) return;
      this.busy = false;
      if (this.trial || this.page !== 'rhythm' || result?.status !== 'completed')
        return this.message('视频未完成，天气未修改');
    }
    await this.trade(
      (n) => changeRhythm(n, f, d, ad),
      () => {
        this.go('world');
        this.message('天气节奏已更新');
      },
    );
  }
  get garden() {
    return this.visitor || this.save;
  }
  get playing() {
    return (
      this.page !== 'home' &&
      !(this.returnPage === 'home' && ['settings', 'help', 'credits'].includes(this.page))
    );
  }
  get isNight() {
    return night(this.garden);
  }

  get camera() {
    return this.yard.camera;
  }
  get preview() {
    return this.page === 'detail' && companionItem(this.selected);
  }
  get paused() {
    return ['settings', 'help', 'credits'].includes(this.page);
  }
  get input() {
    return this.page === 'city' || this.page === 'bloom'
      ? this.yard.tour
      : this.preview
        ? this.yard.preview
        : this.page === 'play'
          ? this.camera
          : undefined;
  }
  message(text: string, duration = 2.3) {
    this.note = text;
    this.expires = this.clock + duration;
    this.dirty = true;
  }
  persist() {
    return this.trial
      ? Promise.resolve(true)
      : this.store.write(this.save).then((saved) => {
          this.dirty = true;
          return saved;
        });
  }
  saving = false;
  async trade(change: (next: Save) => boolean, receipt: () => void) {
    if (this.saving || this.visitor) return;
    const next = copySave(this.save);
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
  audio(clip: string) {
    if (this.save.sound && !this.hidden) this.host.sound(clip);
  }
  bg() {
    this.host.music(this.playing && !this.paused && !this.hidden && this.save.music);
  }
  go(page: Page) {
    this.cancel();
    if (this.busy) {
      this.reward++;
      this.busy = false;
      this.resumeReward?.();
      this.host.ads?.cancel?.();
    }
    if (this.page === 'draw') this.lottery.reset();
    this.token++;
    this.neighbors.busy = false;
    if (page !== 'play') this.quiet = false;
    if (page !== 'map') this.rowPreview = false;
    this.page = page;
    if (page !== 'city' && page !== 'bloom') {
      this.yard.tour.stop();
      this.planner.snapshot = undefined;
    }
    this.controls.hits = [];
    this.note = '';
    this.dirty = true;
    this.bg();
  }

  home() {
    this.shopTrail = false;
    this.mapBack = this.shopBack = 'play';
    this.grade = 0;
    this.travelStart = -10;
    this.neighbors.owner = '';
    this.visitor = null;
    this.card = null;
    this.flights = [];
    this.yard.reset();
    this.go('home');
  }
  play() {
    if (!this.visitor && this.save.welcome) return this.go('welcome');
    if (this.page === 'home' || this.page === 'welcome') this.camera.enter(this.garden);
    this.go('play');
  }
  closeShop() {
    if (['map', 'seeds'].includes(this.shopBack)) this.grade = this.formerGrade;
    this.go(this.shopBack);
  }
  shop(tab = 0) {
    if (this.visitor) return;
    if (this.page !== 'detail' && this.page !== 'shop') {
      this.shopBack = ['seeds', 'map', 'feed', 'companions', 'atlas'].includes(this.page)
        ? this.page
        : 'play';
      this.formerGrade = this.grade;
      if (this.page !== 'seeds' && this.page !== 'map') this.grade = 0;
    }
    this.tab = tab;
    this.quantity = 1;
    this.go('shop');
  }
  settings() {
    this.returnPage = this.page;
    this.go('settings');
  }
  leave() {
    this.visitor = null;
    this.yard.reset();
    this.card = null;
    this.flights = [];
    this.play();
    if (this.neighbors.owner) this.neighbors.open(this, this.neighbors.topic, this.neighbors.page);
  }
  arrive() {
    this.mapBack = 'play';
    this.shopTrail = false;
    this.visitor = this.card;
    if (this.visitor) {
      this.visitor.climate.policy = this.save.climate.policy;
      this.visitor.climate.skew = this.save.climate.skew;
    }
    this.card = null;
    this.flights = [];
    this.play();

    this.yard.reset();
    if (this.garden.tree !== origin) this.camera.goTo(this.garden.tree, this.garden);
    else this.camera.enter(this.garden);
    this.message('拖动看景，点宠物打招呼，果子留给园主');
  }
  receive(code: unknown) {
    if (!code) return;
    const card = readCard(code);
    if (!card) {
      this.message('邀请无效，请朋友重新分享');
      return;
    }
    this.neighbors.owner = '';
    this.card = card;
    this.go('arrival');
  }
  addCoins(amount = 1000) {
    if (
      !this.host.debug ||
      this.busy ||
      this.saving ||
      this.visitor ||
      this.page === 'arrival' ||
      this.page === 'rank' ||
      !Number.isSafeInteger(amount) ||
      amount < 1 ||
      amount > 99999 ||
      this.save.coins + amount > 1e9
    )
      return;
    if (!this.trial) {
      this.regular = this.save;
      this.save = copySave(this.save);
      this.trial = true;
    }
    this.save.coins += amount;
    this.audio('coin');
    this.message('开发模式 · 试用金币 +' + amount);
  }
  trialMode() {
    if (!this.host.debug || this.busy || this.saving) return;
    if (this.trial) {
      this.save = this.regular!;
      this.regular = null;
    } else {
      this.regular = this.save;
      this.save = trialGarden();
    }
    this.trial = !this.trial;
    this.visitor = null;
    this.flights = [];
    this.yard.reset();
    if (this.trial) this.camera.goTo(origin, this.save);
    this.play();
    this.message(this.trial ? '试种 120 棵树 · 不保存' : '已回到自己的果园');
  }
  refresh() {
    if (this.saving) return;
    const t = currentTree(this.save);
    const p = phase(t, this.save.now);
    if (renew(this.save)) {
      this.persist();
      this.dirty = true;
      if (!this.visitor && this.camera.mode === 'tree') {
        const next = phase(t, this.save.now);
        if ((p === 1 && next > 1) || (p > 1 && next <= 1)) this.camera.resetZoom(true);
        if (next === 6 && p !== 6) this.message(species[t.kind] + '熟了，挑一颗尝尝');
      }
    }
  }
  visibility(hidden: boolean) {
    if (hidden && !this.hidden && !this.saving && !this.save.welcome) void this.persist();
    this.hidden = hidden;
    this.cancel();
    if (!hidden) {
      this.refresh();
      void this.syncClimate();
      this.resumeReward?.();
      this.dirty = true;
    }
    this.bg();
  }
  dispose() {
    this.disposed = true;
    this.visibility(true);
    this.reward++;
    this.resumeReward?.();
    this.token++;
    this.host.ads?.cancel?.();
    this.store.close();
  }
  down(id: number, x: number, y: number, pan = false) {
    if (this.hidden || this.saving) return;
    this.controls.down(this.input, id, x, y, pan);
    this.dirty = true;
  }
  move(id: number, x: number, y: number) {
    this.controls.move(id, x, y);
    if (this.followFruit && this.controls.adjustingView) this.followFruit = undefined;
    if (this.controls.active) this.dirty = true;
  }
  private gesture() {
    const pinch = this.controls.flushGesture(),
      camera = this.input;
    if (!pinch || !camera) return;
    const { cx, cy, first, ratio } = pinch;
    const x = cx + this.pad;
    if (this.page === 'city' || this.page === 'bloom') {
      camera.zoomBy(this.planner.snapshot ?? this.garden, ratio, x, cy);
      return;
    }
    if (first && !camera.mount && camera.mode === 'walk' && camera.zoom === 1 && ratio > 1) {
      const plot = this.yard
        .trees(this.garden)
        .find((t) => Math.abs(x - t.x) < t.w / 2 && Math.abs(cy - t.y) < t.h / 2);
      if (plot) {
        this.garden.tree = plot.plot;
        this.controls.releaseSticks();
        camera.tree(this.garden, true);
        if (!this.visitor) this.persist();
      }
    }
    camera.zoomBy(this.garden, ratio, x, cy);
  }
  up(id: number, x: number, y: number) {
    if (this.hidden || this.saving) return this.cancel(id);
    this.gesture();
    const hit = this.controls.up(id, x, y);
    if (hit) this.perform(hit);
    else if (hit === null && this.page === 'city' && y < this.h - 210)
      this.yard.tour.point(this.planner.snapshot ?? this.garden, x + this.pad, y);
    else if (hit === null && this.page === 'play') {
      if (this.quiet) this.scenery();
      else this.camera.point(this.garden, x + this.pad, y);
    }
    this.dirty = true;
  }
  cancel(id?: number) {
    this.controls.cancel(id);
    if (id == null) {
      this.camera.stop();
      this.followFruit = undefined;
    }
    this.dirty = true;
  }
  key(code: string, on: boolean) {
    if (!on) {
      this.camera.keys.delete(code);
      this.yard.tour.keys.delete(code);
    }
    if (this.page === 'city' && on && !this.hidden) {
      this.yard.tour.keys.add(code);
      return;
    }
    if (this.page !== 'play' || this.hidden || this.saving) return;
    if (on) {
      if (code.startsWith('Arrow')) this.followFruit = undefined;
      if (this.camera.mode === 'walk') this.camera.keys.add(code);
      else if (code.startsWith('Arrow'))
        this.camera.rotate(
          code === 'ArrowLeft' ? -22 : code === 'ArrowRight' ? 22 : 0,
          code === 'ArrowUp' ? 14 : code === 'ArrowDown' ? -14 : 0,
        );
      if (code === 'Equal' || code === 'Minus')
        this.wheel(mid, this.h / 2, code === 'Minus' ? 140 : -140);
      if (code === 'KeyM') this.map();
      if (code === 'KeyH') this.scenery();
    }
    this.dirty = true;
  }
  private nearTree(x: number, y: number) {
    const plots = this.yard.trees(this.garden);
    return (
      plots.find((t) => Math.abs(x + this.pad - t.x) < t.w / 2 && Math.abs(y - t.y) < t.h / 2) ??
      plots[0]
    );
  }
  wheel(x: number, y: number, dy: number) {
    const camera = this.input;
    if (!camera || this.saving || this.hidden || !dy) return;
    this.followFruit = undefined;
    if (this.page === 'city' || this.page === 'bloom') {
      camera.zoomBy(
        this.planner.snapshot ?? this.garden,
        Math.exp(clamp(-dy * 0.0028, -0.72, 0.72)),
        x + this.pad,
        y,
      );
      return;
    }
    if (!camera.mount && camera.mode === 'walk') {
      if (dy > 0) return;
      const plot = this.nearTree(x, y);
      if (!plot) return;
      this.inspect(plot.plot);
      return;
    }
    camera.zoomBy(this.garden, Math.exp(clamp(-dy * 0.0028, -0.72, 0.72)), x + this.pad, y);
    this.dirty = true;
  }
  private perform(hit: Action) {
    if (this.hidden || this.saving) return;
    this.refresh();
    if (hit.role === 'ui' && hit.id !== 'auto-seek') this.followFruit = undefined;
    if (hit.role === 'ui' || hit.role === 'plot') this.audio('tap');
    hit.run();
    this.dirty = true;
  }
  activate(id: string) {
    const hit = this.hits.find((h) => h.id === id);
    if (hit) this.perform(hit);
  }
  dismount() {
    this.camera.dismount(this.save.reduced);
    this.go('farm');
  }
  back() {
    if (this.saving) return;
    if (this.page === 'play' && this.camera.mount) return this.dismount();
    if (this.quiet) return this.scenery();
    if (this.page === 'play' && this.shopTrail && !this.visitor && this.camera.mode === 'tree')
      return this.openPreviousShop();
    if (this.page === 'play') {
      if (this.camera.mode !== 'walk') this.camera.back(this.save.reduced);
      else if (this.visitor) this.leave();
      else this.home();
    } else this.hits.find((h) => h.id === 'close')?.run();
  }
  inspect(plot: number, travel = false) {
    const s = this.garden;
    if (!s.plots[plot]) return;
    if (travel) this.camera.goTo(plot, s);
    s.tree = plot;
    this.play();
    this.camera.tree(s, this.save.reduced);
    if (!this.visitor) this.persist();
  }
  pluck(f: Target) {
    if (this.visitor) return;
    const s = this.garden;
    if (!s.plots[f.plot] || !(available(s.plots[f.plot]!, s.now) & (1 << f.site))) return;
    const tree = s.plots[f.plot]!;
    if (tree.kind === 4 && f.radius < 6) {
      if (this.camera.mode !== 'tree' || s.tree !== f.plot) this.inspect(f.plot);
      this.camera.seek(s, f.site, this.save.reduced);
      this.message('再点一颗樱桃，轻轻摘下');
      return;
    }
    s.tree = f.plot;
    const known = s.discovered;
    if (!pick(s, f.site)) return;
    this.chain = this.t - this.lastPick < 0.82 ? (this.chain + 1) % 4 : 0;
    this.lastPick = this.t;
    if (this.followFruit) {
      this.followFruit.nextAt = this.t + (this.save.reduced ? 0.18 : 0.35);
      // The two cherries sharing one stalk are only a small pan apart.
      this.followFruit.mate = tree.kind === 4 ? f.site ^ 1 : undefined;
    }
    this.note = '';
    this.audio('pluck' + this.chain);
    if (this.save.buzz)
      try {
        this.host.buzz?.();
      } catch {}
    if (!this.save.reduced) this.flights.push(pickFlight(f, tree, s.now, this.t, this.pad));
    if (!this.visitor) {
      this.guidance = false;
      this.save.guided = true;
      this.persist();
      if (known !== s.discovered) {
        this.message(
          '找到 ' + species[(known ^ s.discovered) & 1 ? 6 : 7] + ' 种子，去地图选块地',
          3.9,
        );
        this.audio('magic');
      } else if (tree.picked === full) this.message('这一树摘完了，去果篮卖果子吧');
    }
  }
  openPreviousShop() {
    if (this.visitor) return;
    this.shopTrail = false;
    this.shopBack = 'play';
    this.tab = 0;
    this.quantity = 1;
    this.go('shop');
  }
  map(seed = -1) {
    if (!this.visitor && this.save.welcome) return this.go('welcome');
    if (this.page !== 'expand') {
      this.mapBack = this.page === 'detail' ? 'shop' : this.page === 'home' ? 'home' : 'play';
      if (this.mapBack === 'shop') {
        this.shopBack = 'play';
        this.shopTrail = true;
      } else if (seed < 0) this.grade = 0;
    }
    const s = this.garden;
    this.region = false;
    this.rowPreview = false;
    this.seed = seed;
    this.plot = s.tree;
    if (seed >= 0) {
      let best = Infinity,
        capacity = 0;
      s.plots.forEach((t, i) => {
        if (t) return;
        const d = len(sub(atPlot(i), atPlot(s.tree)));
        const room = sowingRow(s, seed, i, this.grade).length;
        if (room > capacity || (room === capacity && d < best)) {
          best = d;
          capacity = room;
          this.plot = i;
        }
      });
    }
    this.go('map');
  }
  sow() {
    if (this.visitor || this.seed < 0) return;
    const { plot, seed } = this;
    if (this.rowPreview) {
      const plots = sowingRow(this.save, seed, plot, this.grade);
      if (!plots.length) return;
      void this.trade(
        (next) => {
          const before = next.tree;
          if (!plots.every((i) => plant(next, seed, i, this.grade))) return false;
          // Stay on the map. The view behind it still belongs to the old tree.
          next.tree = before;
          return true;
        },
        () => {
          this.audio('magic');
          this.seed = -1;
          this.rowPreview = false;
          this.message(
            '种下了 ' +
              plots.length +
              ' 棵' +
              species[seed] +
              (this.grade === 2 ? '，可以采摘了' : '，可以给这排浇水了'),
          );
        },
      );
      return;
    }
    void this.trade(
      (next) => plant(next, seed, plot, this.grade),
      () => {
        this.audio('magic');
        this.seed = -1;
        this.inspect(plot, true);
        this.message(
          species[seed] + (this.grade === 2 ? '已栽好，可以摘果了' : '已种下，先浇一次水'),
        );
      },
    );
  }
  waterRow() {
    if (this.visitor) return;
    const plot = this.plot,
      slots = dryRow(this.save, plot);
    if (!slots.length) return;
    void this.trade(
      (next) => {
        if (!slots.every((i) => water(next.plots[i]!, next.now))) return false;
        next.rewards.watered += slots.length;
        return true;
      },
      () => {
        this.inspect(plot, true);
        this.carePlot = this.save.tree;
        this.careAt = this.t;
        this.care = 'watercan';
        this.audio('water');
        this.message('给这排的 ' + slots.length + ' 颗种子浇好了水');
      },
    );
  }
  careTree(index: number) {
    if (this.visitor) return;
    void this.trade(
      (next) => {
        const tree = currentTree(next);
        if (index >= 0) return fertilize(tree, next.now, next.feed, index);
        if (!water(tree, next.now)) return false;
        next.rewards.watered++;
        return true;
      },
      () => {
        this.play();
        this.camera.resetZoom(true);
        this.carePlot = this.save.tree;
        this.careAt = this.t;
        this.care = index < 0 ? 'watercan' : 'feed' + index;
        this.audio(index < 0 ? 'water' : 'magic');
        this.message(
          index < 0
            ? '浇好啦，离开果园也会继续生长'
            : index === 0
              ? '已施有机肥，最多省 6 小时'
              : '已施花果肥，最多省 24 小时',
        );
      },
    );
  }
  watchPet(id: number) {
    if (id < 0) return;
    this.yard.kennel.sync(this.garden, this.camera);
    const pet = this.yard.kennel.byId(id);
    if (!pet) return;
    this.play();
    this.camera.watch(id, pet.yaw, this.save.reduced);
    this.touched = this.t;
    this.audio('heart');
  }
  command(action: Activity) {
    if (this.visitor && action !== 'circle' && action !== 'greet') return;
    const pet = this.yard.kennel.byId(this.camera.watching);
    if (!pet) return;
    pet.order(action, this.garden, this.camera);
    if (action === 'greet') {
      this.touched = this.t;
      this.audio('heart');
    }
  }
  async readInvitation() {
    const token = this.token;
    const text = await this.host.readCode?.().catch(() => null);
    if (token !== this.token) return;
    if (text == null) {
      this.message('未能读取果园码');
      return;
    }
    if (!text) return;
    this.receive(pasted(text));
  }
  async share() {
    const token = this.token;
    const text = await this.host.share(postcard(this.save)).catch(() => '分享未完成，请再试一次');
    if (token === this.token) this.message(text);
  }
  async spin(extra: boolean | 'coins' = false) {
    if (
      this.page !== 'draw' ||
      this.lottery.active ||
      this.visitor ||
      this.saving ||
      (extra === true && !this.canOffer)
    )
      return;
    const previous = this.save.rewards.drawn ? this.save.rewards.history[0] : -1;
    // Save the outcome before the first tick. Closing the wheel never re-rolls it.
    await this.trade(
      (next) => drawPrize(next, Math.random, extra),
      () => this.lottery.start(this, previous),
    );
  }
  gift(draw: boolean) {
    this.giftDraw = draw;
    this.go('bonus');
  }
  get canOffer() {
    return !this.visitor && !this.trial && this.host.ads?.available && !(this.save.claimed & 16);
  }
  async bonus() {
    const draw = this.giftDraw;
    if (
      !this.canOffer ||
      this.page !== 'bonus' ||
      this.busy ||
      this.saving ||
      (draw && !this.save.rewards.drawn)
    )
      return;
    const day = this.save.day,
      token = ++this.reward;
    this.busy = true;
    const result = await (async () =>
      this.host.ads!.offer({ id: 'my-orchard:gift', reward: draw ? 'draw' : 'gift' }))().catch(
      () => ({
        status: 'failed',
      }),
    );
    if (this.hidden && token === this.reward)
      await new Promise<void>((resolve) => {
        this.resumeReward = resolve;
      });
    this.resumeReward = undefined;
    if (token !== this.reward) return;
    this.busy = false;
    this.refresh();
    if (this.page !== 'bonus' || this.visitor || this.trial || this.save.claimed & 16) return;
    this.go(draw ? 'draw' : 'journal');
    if (day !== this.save.day) {
      this.message('日期已刷新，本次视频未计入');
      return;
    }
    if (result?.status !== 'completed') {
      this.message('视频未完成，未发放奖励');
      return;
    }
    if (draw) return this.spin(true);
    await this.trade(
      (next) => {
        next.coins += 30;
        next.claimed |= 16;
        return true;
      },
      () => {
        this.message('礼物到账，获得 30 金币');
        this.audio('coin');
      },
    );
  }

  draw(p: PaintPort, h: number, delta: number, force = false, width = 390) {
    if (this.hidden) return false;
    const dt = clamp(delta, 0, 0.094);
    this.clock += dt;
    if (this.host.network && !this.trial && Date.now() - this.lastSync > 1800000)
      void this.syncClimate();
    if (!this.paused) this.t += dt;
    if (this.clock - this.lastTick >= 0.48) {
      this.refresh();
      this.lastTick = this.clock;
      if (this.visitor) this.visitor.climate.viewTime = Date.now();
      if (this.page === 'city') this.planner.refreshPreview(this);
      if (['world', 'city', 'rhythm', 'welcome', 'gallery'].includes(this.page)) this.dirty = true;
      if (this.page === 'play' || this.page === 'map') this.dirty = true;
    }
    const live =
      this.page === 'home' ||
      this.page === 'play' ||
      this.preview ||
      this.page === 'sample' ||
      this.page === 'city' ||
      this.page === 'bloom' ||
      this.page === 'farm';
    if (!live && !this.lottery.active && !force && !this.dirty && !this.note) return false;
    this.clearHud = this.page === 'play';
    this.layout(p, h, width);
    this.dirty = false;
    this.host.clear?.();
    if (this.save.reduced) this.flights = [];
    if (!this.paused)
      this.flights = this.flights.filter((f) => {
        if (this.t - f.start < flightSeconds) return true;
        if (this.page === 'play') {
          this.bounce = this.t;
          this.audio('drop');
        }
        return false;
      });
    this.gesture();
    this.followNext();
    const cover = this.page === 'home' || (!this.playing && this.paused);
    this.camera.sensitivity = this.yard.preview.sensitivity = [0.4, 0.56, 0.74, 1, 1.25][
      this.save.sensitivity - 1
    ];
    // The wheel is a HUD animation over a frozen garden. Keep the existing 3D frame.
    if (!this.lottery.active || force)
      this.yard.render(
        this.planner.renderGarden(this),
        live ? dt : 0,
        width,
        h,
        this.save.reduced,
        cover ? 'home' : this.preview ? 'shop' : 'garden',
        petId(this.selected),
        (n) => this.audio(n),
        this.host.render &&
          ((frame: Frame) => {
            if (this.page === 'play' && this.flights.length)
              carry(frame, this.flights, this.t, this.basketX, this.h - 55, this.pad);
            this.host.render!(frame);
          }),
        this.page === 'sample'
          ? this.gallery.slot
          : this.page === 'city' || this.page === 'bloom'
            ? 20
            : this.page === 'farm'
              ? 21 + this.animal
              : -1,
      );
    if (this.page === 'home') drawTitle(this);
    else if (this.page === 'play') drawScene(this);
    else drawMenu(this);
    if (this.page === 'play' && this.clock - this.travelStart < 3.4) this.planner.travel(this);
    if (this.trial || this.store.failed) {
      this.rect(mid, h - 10, 300, 20, '#44281dd1');
      this.text(
        this.trial
          ? '开发试用 · 不保存'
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
      const y =
        this.page === 'play'
          ? this.camera.mode === 'walk'
            ? this.camera.mount
              ? 112
              : h - 243
            : 139
          : this.page === 'farm'
            ? h - 339
            : Math.min(h - 26, h / 2 + 307);
      this.tag(this.note, mid, y, Math.min(362, this.note.length * 16 + 44), 15);
    } else this.note = '';
    return true;
  }
}
