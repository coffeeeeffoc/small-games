import { validPolicy, changeRhythm, day, gardenPolicy } from './Climate';
import { Planner } from './Planner';
import { Builder } from './Builder';
import { buildingMenu } from './BuildMenu';
import { physicalPieces, screened } from './Walkways';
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
import { available, phase, water, fertilize, species, origin, full, occupiedPlots } from './Crops';
import { pasted, postcard, readCard } from './Invite';
import { Board, PaintPort, mid, cream } from './Board';
import { Action } from './Controls';
import { Frame, V, add, along, clamp, len, pointAt, project, rad, ray, sub } from './Geometry';
import { Area, bankRadius, drinking, hut, onPasture, pond, west } from './Paths';
import { pondCount, residents } from './Husbandry';
import { Diary } from './Diary';
import { Bulletins } from './Bulletins';
import { Soundscape } from './Soundscape';
import type { Editor } from './Keyboard';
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
  'almanac',
  'barn',
  'koi',
  'hut',
  'cup',
  'sign',
  'sun',
  'moon',
  'satchel',
  'pen',
  'mailbox',
  'signs',
  ...species.slice(8).map((_, i) => 'fruit' + (i + 8)),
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
  'saw',
  'twine',
  'stitch',
  'mix',
  'clay',
  'knock',
  'heart',
  'coin',
  'magic',
  'water',
  'lap',
  'bark',
  'bark2',
  'meow',
  'hoof0',
  'hoof1',
  'paddle',
  'step0',
  'step1',
];
export type { PaintPort };
export type Host = {
  sound: (clip: string) => void;
  music: (track: string, ambience: string, ended: (name: string) => void) => void;
  buzz?: () => void;
  share: (card: string, copy?: boolean) => Promise<string>;
  canCopyCode?: boolean;
  readCode?: () => Promise<string>;
  pasteNote?: () => Promise<string>;
  editText?: Editor;
  ads?: {
    available: boolean;
    offer: (options: { id: string; reward: string }) => Promise<{ status: string }>;
    cancel?: () => void;
  };
  debug?: boolean;
  overlay?: Board['overlay'];
  network?: Network;
  render?: (frame: Frame) => void;
  pets?: PetData;
  clear?: () => void;
};

export type Page =
  | 'build'
  | 'devfunds'
  | 'welcome'
  | 'choose'
  | 'calendar'
  | 'bloom'
  | 'atlas'
  | 'world'
  | 'city'
  | 'farm'
  | 'diary'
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
  | 'announcements'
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
  builder = new Builder();
  grade = 0;
  shopPage = 0;
  atlasPage = 0;
  giftPage = 0;
  bagPage = 0;
  basketPage = 0;
  bagBack: Page = 'map';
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
  get onlineRank() {
    return !!this.host.network && !this.trial;
  }
  get basketX() {
    return this.camera.mode === 'walk' ? mid - (this.onlineRank ? 140 : 105) : this.right - 43;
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
    super(host.overlay);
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
        state.policy = gardenPolicy(this.save, reply.policy);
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
  private unrecorded?: { save: Save; city: number; id: number; progress: number };
  retryVideo(id: number) {
    const r = this.unrecorded;
    return (
      !!r &&
      r.id === id &&
      r.save === this.save &&
      this.save.climate.city === r.city &&
      this.save.videos[id] === r.progress &&
      !this.trial &&
      !this.visitor &&
      !this.store.conflict &&
      !this.store.newerOnDisk
    );
  }
  async enterRegion(id: number, payment?: 'coins' | 'video' | 'visit') {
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
    // Keep the offer the player saw. Ad inventory may change between the
    // preview frame and a tap, and must never trigger an unapproved debit.
    const method =
      payment ??
      (owned
        ? 'visit'
        : this.retryVideo(id) || (!this.trial && this.host.ads?.available)
          ? 'video'
          : 'coins');
    if (owned !== (method === 'visit')) return this.message('果园状态已更新，请重新选择');
    const video = method === 'video';
    const arrive = () => {
      this.unrecorded = undefined;
      if (this.save.climate.city !== id) {
        this.message('开园进度 ' + this.save.videos[id] + '/' + requiredVideos + ' · 下次可继续');
        return;
      }
      this.home();
      this.play();
      this.audio('magic');
      if (!owned) this.message('新园苹果熟了！各园共用 ' + this.save.coins + ' 金币');
    };
    if (id === current) return arrive();
    if (video && !this.retryVideo(id)) {
      if (this.trial) return this.message('试用副本不播放广告');
      if (!this.host.ads?.available) return this.message('视频暂不可用，没有扣除金币');
      if (this.store.failed || this.store.conflict)
        return this.message('存档不可写，恢复保存后再看视频');
      const token = ++this.reward;
      this.busy = true;
      this.bg();
      const result = await (async () =>
        this.host.ads!.offer({ id: 'my-orchard:gift', reward: 'estate' }))().catch(() => undefined);
      if (this.hidden && token === this.reward)
        await new Promise<void>((resolve) => {
          this.resumeReward = resolve;
        });
      this.resumeReward = undefined;
      if (this.disposed || token !== this.reward) return;
      this.busy = false;
      this.bg();
      if (
        this.trial ||
        this.page !== 'city' ||
        id !== this.planner.previewCity ||
        result?.status !== 'completed'
      )
        return this.message('视频未完成，保留原进度');
      // A completed offer may outlive a transient disk failure. Retain
      // only this visit and progress count, never a transferable reward.
      this.unrecorded = { save: this.save, city: current, id, progress: this.save.videos[id] };
    }
    await this.trade((n) => enterGarden(n, id, method), arrive, true);
    if (video && this.retryVideo(id) && this.page === 'city' && this.planner.previewCity === id)
      this.message('本次视频已看完 · 请重试保存，不必重看');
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
      this.bg();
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
      this.bg();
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
      !(this.page === 'announcements' && this.bulletins.back === 'home') &&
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
    if (this.page === 'build' && this.builder.screen === 'site') return this.builder.view;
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
    // A transaction's copied save must finish before an autosave can capture
    // live state; otherwise a stale queued snapshot can erase its receipt.
    if (this.saving) return Promise.resolve(false);
    return this.trial
      ? Promise.resolve(true)
      : this.store.write(this.save, true).then((saved) => {
          this.dirty = true;
          return saved;
        });
  }
  saving = false;
  async trade(change: (next: Save) => boolean, receipt: () => void, durable = false) {
    if (this.saving || this.visitor) return;
    const next = copySave(this.save);
    if (!change(next)) return;
    const token = this.token;
    this.saving = true;
    const saved = this.trial || (await this.store.write(next).catch(() => false));
    this.saving = false;
    this.dirty = true;
    if (durable && !saved && !this.store.volatile) {
      if (token === this.token)
        this.message(
          this.store.conflict ? '其他窗口已更新，请刷新' : '保存失败，原有金币和材料已保留',
        );
      return;
    }
    Object.assign(this.save, next);
    if (token !== this.token) return;
    receipt();
    if (!saved)
      this.message(this.store.conflict ? '其他窗口已更新，请刷新' : '仅本次有效，暂时无法保存');
  }
  audio(clip: string) {
    if (this.save.sound && !this.hidden) this.host.sound(clip);
  }
  readonly soundscape = new Soundscape();
  private get audible() {
    return this.playing && !this.paused && !this.hidden && !this.disposed && !this.busy;
  }
  private ended = (name: string) => {
    if (!this.audible) return;
    if (this.soundscape.ended(name, this.camera.area === 'cabin' && !this.visitor)) {
      this.bg();
      this.dirty = true;
    }
  };
  bg() {
    const cabin = this.camera.area === 'cabin' && !this.visitor,
      s = this.soundscape;
    if (!s.garden && this.audible) s.nextOutdoor();
    this.host.music(
      this.audible && this.save.music && (!cabin || s.music) ? (cabin ? s.room : s.garden) : '',
      this.audible && this.save.sound && cabin && s.ambience ? s.insect : '',
      this.ended,
    );
  }
  go(page: Page) {
    if (
      this.page === 'home' &&
      !['home', 'settings', 'help', 'credits', 'announcements'].includes(page)
    )
      this.soundscape.nextOutdoor();
    this.cancel();
    if (this.page === 'diary') this.host.editText?.cancel?.();
    if (this.busy) {
      this.reward++;
      this.busy = false;
      this.resumeReward?.();
      this.host.ads?.cancel?.();
    }
    if (page !== 'farm') this.beforeAlbum = undefined;
    if (this.page === 'draw') this.lottery.reset();
    this.token++;
    this.neighbors.busy = false;
    if (page !== 'play') this.quiet = false;
    if (page !== 'map') this.rowPreview = false;
    if (page === 'basket') this.basketPage = 0;
    if (page !== 'basket' && page !== 'receipt') this.builder.funding = false;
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
    this.builder.reset();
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
  openBag() {
    if (this.visitor) return;
    if (this.save.welcome) {
      this.go('welcome');
      this.message('先选开园礼，种子和树苗会放入背包');
      return;
    }
    this.bagBack = this.page;
    if (this.page !== 'map') {
      this.grade =
        this.save.wildSeeds || this.save.seeds.some(Boolean)
          ? 0
          : this.save.saplings.some(Boolean)
            ? 1
            : this.save.adults.some(Boolean)
              ? 2
              : 0;
      if (this.page === 'home') this.camera.enter(this.garden);
    }
    this.bagPage = 0;
    this.go('seeds');
  }
  shop(tab = 0) {
    if (this.visitor) return;
    if (this.page !== 'detail' && this.page !== 'shop') {
      this.shopBack = ['seeds', 'map', 'feed', 'companions', 'atlas'].includes(this.page)
        ? this.page
        : 'play';
      this.shopPage = 0;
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
    if (hidden) this.host.editText?.cancel?.();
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
    if (this.page === 'build' && this.builder.grab(this, id, x, y)) return;
    this.controls.down(this.input, id, x, y, pan);
    this.dirty = true;
  }
  move(id: number, x: number, y: number) {
    if (this.page === 'build' && this.builder.stroke(this, id, x, y)) return;
    this.controls.move(id, x, y);
    if (this.controls.active) this.dirty = true;
  }
  private gesture() {
    if (this.saving) return;
    const pinch = this.controls.flushGesture(),
      camera = this.input;
    if (!pinch || !camera) return;
    const { cx, cy, first, ratio } = pinch;
    const x = cx + this.pad;
    if (this.page === 'build') return this.builder.view.magnify(ratio);
    if (this.page === 'city' || this.page === 'bloom') {
      camera.zoomBy(this.planner.snapshot ?? this.garden, ratio, x, cy);
      return;
    }
    if (
      first &&
      !camera.mount &&
      !camera.sitting &&
      camera.area === 'orchard' &&
      camera.mode === 'walk' &&
      camera.zoom === 1 &&
      ratio > 1
    ) {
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
    if (this.page === 'build' && this.builder.release(this, id, x, y)) return;
    this.gesture();
    const hit = this.controls.up(id, x, y);
    if (hit) this.perform(hit);
    else if (hit === null && this.page === 'build') this.builder.touch(this, x + this.pad, y);
    else if (hit === null && this.page === 'city' && y < this.h - 210)
      this.yard.tour.point(this.planner.snapshot ?? this.garden, x + this.pad, y);
    else if (hit === null && this.page === 'play') {
      if (this.quiet) this.scenery();
      else if (!this.countryTap(x + this.pad, y)) this.camera.point(this.garden, x + this.pad, y);
    }
    this.dirty = true;
  }
  cancel(id?: number) {
    this.builder.cancel(id);
    this.controls.cancel(id);
    if (id == null) this.camera.stop();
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
      if (this.camera.mode === 'walk') this.camera.keys.add(code);
      else if (code.startsWith('Arrow'))
        this.camera.rotate(
          code === 'ArrowLeft' ? -22 : code === 'ArrowRight' ? 22 : 0,
          code === 'ArrowUp' ? 14 : code === 'ArrowDown' ? -14 : 0,
        );
      if (code === 'Equal' || code === 'Minus')
        this.wheel(mid, this.h / 2, code === 'Minus' ? 140 : -140);
      if (
        code === 'KeyM' &&
        this.camera.area === 'orchard' &&
        !this.camera.mount &&
        !this.camera.sitting
      )
        this.map();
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
    if (this.page === 'build') {
      this.dirty = true;
      return this.builder.view.magnify(Math.exp(clamp(-dy * 0.0028, -0.72, 0.72)));
    }
    if (this.page === 'city' || this.page === 'bloom') {
      camera.zoomBy(
        this.planner.snapshot ?? this.garden,
        Math.exp(clamp(-dy * 0.0028, -0.72, 0.72)),
        x + this.pad,
        y,
      );
      return;
    }
    if (!camera.mount && camera.area === 'orchard' && camera.mode === 'walk') {
      if (camera.sitting) return;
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
    if (hit.role === 'ui' || hit.role === 'plot') this.audio('tap');
    hit.run();
    this.dirty = true;
  }
  activate(id: string) {
    const hit = this.hits.find((h) => h.id === id);
    if (hit) this.perform(hit);
  }
  visit(area: Area) {
    if (this.visitor) return;
    this.shopTrail = false;
    this.camera.explore = true;
    this.camera.visit(area);
    if (area === 'cabin') this.soundscape.enterRoom();
    this.go('play');
    if (area === 'pond') {
      this.animal = 0;
      this.message('沿岸散步，轻点水面撒食，也可以上船');
    }
    if (area === 'pasture') {
      this.animal = pondCount;
      this.message('拖动看四周，靠近或点动物一起玩');
    }
    if (area === 'cabin') this.message('点床休息，也可以听虫鸣、写日记');
  }
  readonly diary = new Diary();
  readonly bulletins = new Bulletins();
  openDiary() {
    void this.diary.open(this);
  }
  private cabinTap(x: number, y: number) {
    const v = this.camera.view;
    const d = ray(v, x, y);
    const intersects = (p: V, half: V) => {
      let lo = 0,
        hi = 10;
      for (let j = 0; j < 3; j++) {
        const offset = p[j] - v.eye[j],
          dir = d[j] || 0.000001;
        const a = (offset - half[j]) / dir,
          b = (offset + half[j]) / dir;
        lo = Math.max(lo, Math.min(a, b));
        hi = Math.min(hi, Math.max(a, b));
      }
      return hi >= lo;
    };
    if (intersects(add(hut, [-2.34, 0.61, 1.88]), [1.15, 0.54, 0.56])) {
      this.openDiary();
      return true;
    }
    if (!this.camera.lying && intersects(add(hut, [2.35, 0.489, -0.46]), [0.854, 0.44, 1.28])) {
      this.camera.lie(this.save.reduced);
      return true;
    }
    if (intersects(add(hut, [0, 1.17, 2.93]), [0.71, 1.17, 0.13])) {
      this.visit('orchard');
      return true;
    }
    return this.camera.lying;
  }
  boardBoat() {
    if (this.visitor || this.camera.area !== 'pond') return;
    this.cancel();
    if (this.camera.transferring) return;
    if (this.yard.farm.feeding.active) this.yard.farm.feeding.reset();
    this.camera.setBoat(!this.camera.boat, this.save.reduced);
    this.audio('lap');
    this.message(this.camera.boat ? '摇杆划船，右上切换视角，点水面撒食' : '靠岸下船', 1.63);
  }
  sprinkle(point?: V) {
    const c = this.camera;
    if (this.visitor || c.area !== 'pond') return;
    const nearby = add(c.feet, rad(-c.yaw, -(c.boat ? 2.82 : 3.02)));
    const look = len(sub(nearby, pond)) < bankRadius - 0.67;
    const aim = look ? nearby : along(c.feet, sub(pond, c.feet), 0.145);
    // The throw and the splash confirm the action without covering the hand.
    this.yard.farm.sprinkle(point ?? aim);
  }
  cabinDoor() {
    const c = this.camera;
    if (this.visitor || c.area !== 'orchard' || c.mode !== 'walk' || c.sitting || c.mount) return;
    const point: V = [hut[0], 1.45, hut[2] + 3];
    const door = project(c.view, point);
    if (
      door.z > 0.1 &&
      door.z < 21 &&
      !screened(physicalPieces(this.garden.lot), c.view.eye, point)
    )
      return door;
  }
  private countryTap(x: number, y: number) {
    const c = this.camera;
    if (this.visitor || c.mount || c.mode !== 'walk') return false;
    if (c.area === 'cabin') return this.cabinTap(x, y);
    if (c.area === 'orchard') {
      const door = this.cabinDoor();
      if (door && Math.hypot(x - door.x, y - door.y) < Math.max(33, (this.h * 0.9) / door.z)) {
        this.visit('cabin');
        return true;
      }
      return false;
    }
    const picked = this.yard.farm.grazing.pick(c.view, x, y);
    if (picked >= 0 && !c.boat) {
      this.observe(picked);
      return true;
    }
    if (c.area === 'pond') {
      const d = ray(c.view, x, y);
      if (d[1] < -0.02) {
        const p = along(c.view.eye, d, (0.08 - c.view.eye[1]) / d[1]);
        if (len(sub(pond, p)) < bankRadius) {
          this.sprinkle(p);
          return true;
        }
      }
    }
    return false;
  }
  private beforeAlbum?: {
    area: Area;
    feet: V;
    yaw: number;
    pitch: number;
    boat: boolean;
    boatYaw: number;
    boatThird: boolean;
    lowView: boolean;
    zoom: number;
  };
  leaveAlbum() {
    const saved = this.beforeAlbum;
    if (saved) {
      const c = this.camera;
      c.place(saved.area, saved.feet, saved.yaw, saved.pitch);
      c.boat = saved.boat;
      c.boatYaw = saved.boatYaw;
      c.boatThird = saved.boatThird;
      c.lowView = saved.lowView;
      c.zoom = saved.zoom;
    }
    this.play();
  }
  observe(i: number) {
    if (this.visitor || !residents[i]) return;
    const c = this.camera;
    if (this.page !== 'farm')
      this.beforeAlbum = {
        area: c.area,
        feet: [...c.feet],
        yaw: c.yaw,
        pitch: c.pitch,
        boat: c.boat,
        boatYaw: c.boatYaw,
        boatThird: c.boatThird,
        lowView: c.lowView,
        zoom: c.zoom,
      };
    this.animal = i;
    if (i >= pondCount) {
      const group = this.yard.farm.grazing,
        animal = group.find(i);
      const low = animal.height < 0.52;
      const range = [1.28, 1.42, 2.26, 4.41, 4.96][animal.kind];
      const places = [1.02, -1.02, 1.76, -1.76, 0.11].map((a) => {
        const p = add(animal.pos, rad(animal.yaw + a, range));
        const q = onPasture(group.avoid(onPasture(p, 0.29), 0.29), 0.29);
        // Leave a clear view of an animal lowering its muzzle to the
        // trough, including when the pump is in front of the near bank.
        const delta = sub(q, animal.pos);
        const between = (point: V, r: number) => {
          const t = sub(point, animal.pos),
            d2 = Math.max(0.001, delta[0] ** 2 + delta[2] ** 2);
          const ratio = (t[0] * delta[0] + t[2] * delta[2]) / d2;
          return (
            ratio > 0.09 &&
            ratio < 1.09 &&
            Math.hypot(t[0] - delta[0] * ratio, t[2] - delta[2] * ratio) < r
          );
        };
        const blocked =
          (animal.kind === 3 && len(sub(animal.pos, drinking)) < 2.2 && q[2] > animal.pos[2]) ||
          between(add(drinking, [-0.387, 0, 0.92]), 0.92) ||
          group.herd.some(
            (o) => o !== animal && o.height > 0.42 && between(o.pos, o.radius + 0.34),
          );
        return { q, score: len(sub(p, q)) + (blocked ? 2.6 : 0) };
      });
      const feet = places.sort((a, b) => a.score - b.score)[0].q;
      const { yaw, pitch } = pointAt(add(feet, [0, low ? 0.66 : 1.55, 0]), animal.target);
      c.place('pasture', feet, yaw, pitch - 0.118);
      c.lowView = low;
    } else {
      // A view from the bank, looking down at the section of water closest to this species.
      const { pos } = this.yard.farm.swim(i, this.yard.daytime);
      const a = Math.atan2(pos[0] - pond[0], pos[2] - pond[2]);
      const p = add(pond, rad(a, bankRadius + 0.57));
      const { yaw, pitch } = pointAt(add(p, [0, 1.55, 0]), pos);
      c.place('pond', p, yaw, pitch - 0.16);
    }
    this.go('farm');
  }
  ride() {
    const i = this.animal;
    if (this.visitor || i < pondCount + 2 || !residents[i] || !(this.save.livestock[i] >= 0))
      return;
    const { pos, facing } = this.yard.farm.grazing.departure(i);
    this.camera.place('pasture', pos, Math.PI - facing, -0.17);
    this.camera.ride(i, this.save);
    this.play();
    this.message('摇杆骑行，拖动看风景，右上角切换视角');
  }
  dismount() {
    const c = this.camera,
      mount = c.mount;
    if (!mount) return;
    const animal = this.yard.farm.grazing.find(mount.animal);
    if (west(c.feet)) {
      c.feet = this.yard.farm.grazing.dismount(mount.animal, c.feet, mount.facing);
      c.yaw = pointAt(c.feet, animal.pos).yaw;
    }
    c.dismount(this.save.reduced);
    c.pitch = -0.23;
    this.go('play');
    this.message(west(c.feet) ? '已下地，可以继续散步' : '已下地，坐骑回牧场休息了');
  }
  back() {
    if (this.saving) return;
    if (this.page === 'build') return this.builder.back(this);
    if (this.page === 'play' && this.camera.sitting) return this.builder.stand(this);
    if (this.page === 'play' && this.camera.mount) return this.dismount();
    if (this.quiet) return this.scenery();
    if (this.page === 'play' && this.camera.area !== 'orchard') {
      if (this.camera.boat) return this.boardBoat();
      if (this.camera.lying) return this.camera.lie(this.save.reduced);
      return this.visit('orchard');
    }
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
    this.note = '';
    this.audio('pluck' + this.chain);
    if (this.save.buzz)
      try {
        this.host.buzz?.();
      } catch {}
    if (!this.save.reduced) this.flights.push(pickFlight(f, tree, s.now, this.t, this.pad));
    if (!this.visitor) {
      const first = !this.save.guided;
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
      else if (first) this.message('按住图标看说明，右下锤子能搭院子', 3.4);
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
      const blocked = occupiedPlots(s);
      s.plots.forEach((t, i) => {
        if (t || blocked.has(i)) return;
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
  async share(copy = false) {
    if (this.visitor || this.page === 'arrival' || this.save.welcome) return;
    const token = this.token;
    const text = await this.host
      .share(postcard(this.save), copy)
      .catch(() => '分享未完成，请再试一次');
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
    this.bg();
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
    this.bg();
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
      if (this.page === 'build' && this.builder.screen === 'dryer') this.dirty = true;
      if (['world', 'city', 'rhythm', 'welcome', 'gallery'].includes(this.page)) this.dirty = true;
      if (this.page === 'play' || this.page === 'map') this.dirty = true;
    }
    const live =
      (this.page === 'build' && this.builder.screen === 'site') ||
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
    this.camera.explore = !this.visitor;
    this.gesture();
    const cover = !this.playing;
    this.camera.sensitivity = this.yard.preview.sensitivity = [0.4, 0.56, 0.74, 1, 1.25][
      this.save.sensitivity - 1
    ];
    // The wheel is a HUD animation over a frozen garden. Keep the existing 3D frame.
    if (this.page === 'build') this.builder.view.time = this.clock;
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
            : -1,
        this.page === 'farm' ? this.animal : -1,
        this.page === 'build' && this.builder.scene ? this.builder.view : undefined,
      );
    if (this.page === 'home') drawTitle(this);
    else if (this.page === 'play') drawScene(this);
    else if (this.page === 'build') buildingMenu(this);
    else drawMenu(this);
    if (this.page === 'play' && this.clock - this.travelStart < 3.4) this.planner.travel(this);
    if (this.trial || this.store.failed) {
      this.rect(mid, h - 10, 300, 20, '#44281dd1');
      this.text(
        this.trial
          ? '开发试用 · 不保存'
          : this.store.newerOnDisk
            ? '存档暂不可读 · 恢复访问后请重新打开'
            : this.store.full
              ? '存储空间不足 · 原存档已保留'
              : this.store.conflict
                ? '其他窗口已更新，请刷新后再继续'
                : '暂时无法保存 · 本次仅在内存中游玩',
        mid,
        h - 10,
        12,
        cream,
      );
    }
    let noteY: number | undefined;
    if (this.note && this.expires > this.clock) {
      const y =
        this.page === 'play'
          ? this.camera.mode === 'walk'
            ? this.camera.mount
              ? 168
              : this.camera.area === 'pond'
                ? 153
                : h - 243
            : 139
          : this.page === 'build'
            ? this.builder.screen === 'site'
              ? h - 259
              : Math.min(h - 25, h / 2 + 292)
            : this.page === 'diary'
              ? Math.min(h * 0.35, h - 537)
              : this.page === 'farm'
                ? h - 230
                : Math.min(h - 26, h / 2 + 307);
      this.tag(this.note, mid, y, Math.min(362, this.note.length * 16 + 44), 15);
      noteY = y;
    } else this.note = '';
    this.hint(noteY);
    return true;
  }
}
