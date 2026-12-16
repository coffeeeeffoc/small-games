import {
  _decorator,
  Component,
  input,
  Input,
  EventTouch,
  EventMouse,
  EventKeyboard,
  KeyCode,
  game,
  Game,
  view,
  AudioSource,
  AudioClip,
  resources,
  Material,
  Label,
} from 'cc';
import {
  createGame,
  createEndlessGame,
  step,
  rotate,
  brake,
  leap,
  refillBrake,
  resumeCheckpoint,
  getLanding,
  RANKED_RULE_VERSION,
} from './core/engine.js';
import { LEVELS, CHAPTERS, environmentAt, createEndlessLayer } from './core/levels.js';
import { readProgress, saveProgress, recordWin } from './core/progress.js';
import { TowerUI, W } from './TowerUI';
import { Race } from './Race';
import { Relay, RELAY_LIMIT, invitedRoom } from './Relay';
import { TowerWorld } from './TowerWorld';
import { Storybook } from './Storybook';
import { DreamPages } from './DreamPages';
import { VoyagePages } from './VoyagePages';
import { Keepsakes, nativeStore } from './Keepsakes';
import { benefits, item, journey, settle, type Journey } from './Journal';
import { companion, FRIENDS, VOICES } from './Companions';
const { ccclass, property } = _decorator;
const web = globalThis as any;
const STEP = 1 / 120;
@ccclass('TowerBrake')
export class TowerBrake extends Component {
  @property(Material) surface: Material | null = null;
  @property(Material) velvet: Material | null = null;
  ui!: TowerUI;
  world!: TowerWorld;
  book!: Storybook;
  pages!: DreamPages;
  voyage!: VoyagePages;
  keeps!: Keepsakes;
  equipped = '';
  fromPause = false;
  trip?: Journey;
  aidUsed = false;
  settling = false;
  earned?: ReturnType<typeof settle>;
  receiptError = '';
  board = 'endless';
  lastVoice = -10;
  lastVibration = -10;
  hidden = false;
  state: any;
  get actor() {
    return this.relay?.actor || this.pages?.previewHero || this.keeps?.value.actor || 'lili';
  }
  get online() {
    return !!web.__towerHost?.available;
  }
  get canShare() {
    return !!web.__towerHost?.share;
  }
  get canInvite() {
    return !!web.__towerHost?.shareRoom;
  }
  get development() {
    const type = web.__SMALL_GAMES_BUILD__?.type;
    if (type === 'development' || type === 'test' || type === 'production')
      return type === 'development';
    return !!web.SmallGamesDev?.isEnabled();
  }
  get adsAvailable() {
    return (
      !this.practice &&
      !this.challenge &&
      !this.race &&
      !this.development &&
      !!web.SmallGamesRewardAds?.available
    );
  }
  progress: any;
  storage: any;
  storeReady = false;
  saveFailed = false;
  controlPointer = -1;
  race?: Race;
  relay?: Relay;
  invite = '';
  stopInvites?: () => void;
  giftDay = -1;
  get giftRetry() {
    return this.giftDay === this.keeps.value.day && !this.keeps.value.video;
  }
  windup = 0;
  screen = 'home';
  selected = 0;
  chapter = 0;
  practice = false;
  challenge = false;
  challengeIndex = -1;
  targetScore = 0;
  clock = 0;
  accumulator = 0;
  toast = '';
  toastLeft = 0;
  pressed = '';
  pointer = -1;
  lastX = 0;
  touched = -10;
  generation = 0;
  rewardToken = 0;
  rewardPending = false;
  rewardPort: any = null;
  pauseOnStart = false;
  previewSegment = 0;
  environmentName = '';
  rankStatus = 'local';
  boardText = '';
  clips = new Map<string, AudioClip>();
  audio!: AudioSource;
  windAudio!: AudioSource;
  music!: AudioSource;
  lastPop = -2;
  unlockAudio = false;
  onLoad() {
    const sdk = web.__towerHost?.sdk || web.wx;
    try {
      this.storage = sdk?.getStorageSync
        ? {
            getItem: (k: string) => sdk.getStorageSync(k),
            setItem: (k: string, v: string) => sdk.setStorageSync(k, v),
          }
        : undefined;
    } catch {}
    this.progress = readProgress(this.storage, LEVELS);
    this.keeps = new Keepsakes();
    this.selected = this.progress.selected;
    this.ui = new TowerUI(this.node);
    this.world = new TowerWorld(this.node, this.surface!, this.velvet!);
    this.book = new Storybook(this.ui, this.world);
    this.pages = new DreamPages(this);
    this.voyage = new VoyagePages(this);
    void this.loadProgress();
    this.state = createGame(LEVELS[this.selected]);
    this.audio = this.node.addComponent(AudioSource);
    this.windAudio = this.node.addComponent(AudioSource);
    this.music = this.node.addComponent(AudioSource);
    const voices = FRIENDS.flatMap((f) => VOICES.map((key) => key + '-' + f.row));
    for (const name of [
      'pass',
      'perfect',
      'brake',
      'bounce',
      'lost',
      'won',
      'wind',
      'tap',
      'gift',
      'spin',
      'music',
      ...voices,
    ])
      resources.load(name, AudioClip, (err, clip) => {
        if (err || !this.isValid) return;
        this.clips.set(name, clip);
        if (name === 'music') {
          this.music.clip = clip;
          this.music.loop = true;
        }
        if (name === 'wind') {
          this.windAudio.clip = clip;
          this.windAudio.loop = true;
        }
      });
    let query: Record<string, string> | undefined;
    try {
      query = sdk?.getLaunchOptionsSync?.()?.query;
    } catch {}
    const params =
      query || typeof URLSearchParams === 'undefined'
        ? { get: (key: string) => query?.[key] }
        : new URLSearchParams(web.location?.search || '');
    this.invite = invitedRoom(params.get('towerRoom'));
    this.stopInvites = web.__towerHost?.watchInvites?.((code: unknown) => {
      this.invite = invitedRoom(code);
    });
    if (params.get('challenge') === 'tower-v1') {
      this.challengeIndex = LEVELS.findIndex((l: any) => l.id === params.get('level'));
      this.targetScore = Math.max(0, Math.min(100000, Number(params.get('targetScore')) || 0));
    }
    input.on(Input.EventType.TOUCH_START, this.touchStart, this);
    input.on(Input.EventType.TOUCH_MOVE, this.touchMove, this);
    input.on(Input.EventType.TOUCH_END, this.touchEnd, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    input.on(Input.EventType.MOUSE_DOWN, this.mouseDown, this);
    input.on(Input.EventType.MOUSE_MOVE, this.mouseMove, this);
    input.on(Input.EventType.MOUSE_UP, this.mouseUp, this);
    input.on(Input.EventType.KEY_DOWN, this.keyDown, this);
    game.on(Game.EVENT_HIDE, this.hide, this);
    game.on(Game.EVENT_SHOW, this.show, this);
    web.addEventListener?.('focus', this.show);
    view.on('canvas-resize', this.resize, this);
    web.addEventListener?.('blur', this.hide);
    web.addEventListener?.('pagehide', this.pageHide);
    web.document?.addEventListener?.('visibilitychange', this.visibility);
    web.__tower = Object.freeze({ snapshot: () => this.snapshot() });
    web.__towerHost?.connect({
      action: (id: string) => this.action(id),
      snapshot: () => this.snapshot(),
      version: RANKED_RULE_VERSION,
      status: (s: string) => {
        this.rankStatus = s;
      },
    });
    web.SmallGamesDev?.registerSnapshot(() => this.snapshot());
    if (this.development)
      web.SmallGamesDev?.registerActions([
        {
          id: 'tower-next',
          label: '试玩下一关',
          run: () => this.beginRun((this.selected + 1) % LEVELS.length, false, true),
        },
        {
          id: 'tower-clouds',
          label: '试玩云海 · 第23关',
          run: () => this.beginRun(22, false, true),
        },
        {
          id: 'tower-atmosphere',
          label: '无尽大气过渡 · 试玩',
          run: async () => {
            await this.beginRun(0, true, true);
            this.fixtureDepth(60 + (this.previewSegment++ % 6) * 72);
          },
        },
      ]);
    this.draw();
    web.document?.getElementById?.('tower-loading')?.remove?.();
  }
  resize = () => {
    this.cancel();
    this.ui.resize();
    this.draw();
  };
  visibility = () => {
    if (web.document?.hidden) this.hide();
    else this.show();
  };
  show = () => {
    this.hidden = false;
    this.keeps?.tick();
  };
  hide = () => {
    this.hidden = true;
    if (this.screen === 'connecting') this.pauseOnStart = true;
    if (this.screen === 'playing') this.pause();
    this.cancel();
    this.audio?.stop();
    this.windAudio?.stop();
    this.music?.pause();
  };
  pageHide = () => {
    this.cancelReward();
    this.hide();
  };
  cancelReward() {
    ++this.rewardToken;
    const port = this.rewardPort;
    this.rewardPort = null;
    this.rewardPending = false;
    port?.cancel?.();
  }
  async requestRefill() {
    const state = this.state,
      port = web.SmallGamesRewardAds;
    if (
      this.rewardPending ||
      this.screen !== 'paused' ||
      state.status !== 'playing' ||
      state.charge !== 0 ||
      state.rewardRefillUsed ||
      this.practice ||
      this.challenge ||
      this.race ||
      this.development
    )
      return;
    if (!port?.available) {
      this.say('补给暂不可用 · 可继续免费游玩');
      this.draw();
      return;
    }
    const token = ++this.rewardToken;
    this.rewardPending = true;
    this.rewardPort = port;
    this.say('正在准备补给 · 可取消');
    this.draw();
    let status = 'failed';
    try {
      status = (await port.offer({ id: 'tower-brake:refill' }))?.status;
    } catch {}
    if (token !== this.rewardToken || this.state !== state || this.screen !== 'paused') return;
    this.rewardPending = false;
    this.rewardPort = null;
    if (status === 'completed' && refillBrake(state)) {
      web.__towerHost?.invalidate('practice');
      this.say('刹车已补满 · 本局不计纪录，点击继续');
    } else this.say(status === 'dismissed' ? '已取消 · 未获得补给' : '未获得补给 · 可继续游玩');
    this.draw();
  }
  async requestGift() {
    if (
      (!this.adsAvailable && !this.giftRetry) ||
      this.keeps.temporary ||
      this.rewardPending ||
      this.screen !== 'mail' ||
      this.keeps.pending ||
      this.keeps.value.video
    )
      return;
    if (this.giftRetry) return this.collectGift();
    const port = web.SmallGamesRewardAds,
      token = ++this.rewardToken,
      day = this.keeps.value.day;
    this.rewardPending = true;
    this.rewardPort = port;
    this.draw();
    let status;
    try {
      status = (await port.offer({ id: 'tower-brake:gift' }))?.status;
    } catch {}
    if (token !== this.rewardToken || this.screen !== 'mail') return;
    this.rewardPending = false;
    this.rewardPort = null;
    if (status === 'completed') {
      this.giftDay = day;
      await this.collectGift();
    } else
      this.say(status === 'dismissed' ? '已取消 · 未获得补给' : '补给暂不可用 · 可继续免费游玩');
    if (this.isValid) this.draw();
  }
  async collectGift() {
    await this.pages.apply({ type: 'video', day: this.giftDay }, () => {
      this.giftDay = -1;
      this.sound('gift');
      this.book.animate('gift', this.clock);
    });
  }
  async loadProgress() {
    try {
      const native = !!this.storage;
      if (!native)
        this.storage = await web.__towerHost?.openProgress(() => (this.saveFailed = true));
      if (!this.storage) throw Error('no local storage');
      this.progress = readProgress(this.storage, LEVELS);
      await this.keeps.open(
        native ? nativeStore(this.storage) : this.storage,
        this.progress.skin,
        this.development,
      );
    } catch {
      this.saveFailed = true;
      try {
        this.progress = readProgress(web.localStorage, LEVELS);
      } catch {}
      await this.keeps.open(undefined, this.progress.skin, this.development);
    }
    this.selected = this.progress.selected;
    this.storeReady = true;
    if (this.isValid) {
      this.state = createGame(LEVELS[this.selected]);
      this.book.since = this.clock;
    } else this.storage?.close?.();
  }
  save() {
    if (!this.practice && !this.challenge && !this.development)
      this.saveFailed ||= !saveProgress(this.storage, this.progress);
  }
  say(message: string, seconds = 2.6) {
    this.toast = message;
    this.toastLeft = seconds;
  }
  sound(name: string) {
    const clip = this.clips.get(name);
    if (!clip || !this.progress.sound || !this.unlockAudio || this.hidden || this.rewardPending)
      return;
    if (name === 'pass' || name === 'bounce') {
      if (this.clock - this.lastPop < 0.21) return;
      this.lastPop = this.clock;
    }
    this.audio.playOneShot(clip, name === 'bounce' ? 0.24 : name.includes('-') ? 0.5 : 0.42);
  }
  voice(name: (typeof VOICES)[number], id = this.actor) {
    if (this.hidden || this.clock - this.lastVoice < 1.05) return;
    this.sound(name + '-' + companion(id).row);
    this.lastVoice = this.clock;
  }
  vibrate() {
    if (!this.hidden && this.keeps?.value.vibrate && this.clock - this.lastVibration > 0.27) {
      web.__towerHost?.haptic?.();
      this.lastVibration = this.clock;
    }
  }
  restoreRoute() {
    this.selected = Math.min(this.progress.selected, this.progress.unlocked - 1);
    this.state = createGame(LEVELS[this.selected]);
    this.world.level = null;
    this.trip = undefined;
    this.earned = undefined;
    this.receiptError = '';
    this.fromPause = false;
  }
  async beginRun(index: number, endless = false, practice = false, challenge = false) {
    this.cancelReward();
    if (this.screen === 'connecting' || this.settling || this.race) return;
    const token = ++this.generation;
    this.cancel();
    this.practice = practice || this.development;
    this.challenge = challenge;
    this.selected = Math.max(
      0,
      Math.min(this.practice || challenge ? 29 : this.progress.unlocked - 1, index),
    );
    this.pauseOnStart = false;
    this.earned = undefined;
    this.receiptError = '';
    this.trip = undefined;
    this.aidUsed = false;
    this.fromPause = false;
    const local = !this.practice && !challenge;
    const aid = local ? this.equipped : '';
    this.screen = 'connecting';
    this.draw();
    const run = await web.__towerHost?.start({
      mode: endless ? 'endless' : 'campaign',
      levelId: endless ? undefined : LEVELS[this.selected].id,
      practice: !local || !!aid,
    });
    if (token !== this.generation) return;
    if (aid) {
      try {
        await this.keeps.do({ type: 'use', id: aid });
        if (token !== this.generation) return;
        this.equipped = '';
      } catch (error) {
        this.equipped = '';
        this.action('home');
        this.say((error as Error).message);
        return;
      }
    }
    if (local && this.keeps)
      this.trip = journey(
        Date.now() + '-' + token + '-' + Math.random().toString(36).slice(2, 8),
        aid,
        this.actor,
      );
    this.state = endless ? createEndlessGame(run?.seed ?? 0) : createGame(LEVELS[this.selected]);
    if (aid === 'shield') this.state.shield = true;
    if (aid === 'feather') this.state.slowLeft = benefits(this.keeps.value).feather;
    this.world.level = null;
    this.windup = 0.44;
    this.state.paused = this.pauseOnStart || !!web.document?.hidden;
    this.screen = this.state.paused ? 'paused' : 'playing';
    this.accumulator = 0;
    this.environmentName = this.state.environment.name;
    if (!endless && !this.practice && !this.challenge) {
      this.progress.selected = this.selected;
      this.save();
    }
    this.say(
      aid ? item(aid)!.name + '已使用 · 本局不计榜' : this.environmentName + ' · 对准金铃 +50 分',
      2.6,
    );
    this.draw();
  }
  // Development-only visual fixture never records progress or ranked input.
  fixtureDepth(floor: number) {
    if (!this.development || !this.practice || this.state.mode !== 'endless') return;
    const s = this.state;
    s.level.layers = Array.from({ length: 24 }, (_, i) => createEndlessLayer(floor + i, s.seed));
    s.layerOffset = floor;
    s.nextLayer = 0;
    s.totalFloors = floor;
    s.rewardedThrough = floor - 1;
    s.y = s.level.layers[0].y - 12;
    s.environment = environmentAt(s.level, s.y);
    s.ballRadius = s.environment.radius;
    s.y = s.level.layers[0].y - s.ballRadius;
    s.speedScale = s.environment.speed;
    s.lastCheckpoint = null;
    this.world.level = null;
  }
  action(id: string) {
    this.unlockAudio = true;
    if (this.settling || (this.keeps?.pending && id !== 'reward-cancel')) return;
    if (id === 'ad-gift' && this.rewardPending) return;
    if (id === 'reward-refill') {
      void this.requestRefill();
      return;
    }
    if (id === 'reward-cancel') {
      this.cancelReward();
      this.say('已取消 · 未获得补给');
      this.draw();
      return;
    }
    this.cancelReward();
    if (this.audio && this.screen !== 'playing' && !this.rewardPending) this.sound('tap');
    if (this.pages?.action(id)) {
      this.draw();
      return;
    }
    if (id === 'retry-receipt' && this.screen === 'result' && this.receiptError && this.trip) {
      void this.payOut(this.trip);
      return;
    }
    if (id === 'comfort') {
      this.voyage.comforted = true;
      this.book.animate('comfort', this.clock);
      this.voice('greet');
      this.draw();
      return;
    }
    if (id === 'retry-assets') {
      this.ui.load();
      return;
    }
    if (id === 'tips-off' || id === 'tips-on') {
      if (id === 'tips-on') void this.pages.apply({ type: 'resetGuides' });
      this.progress.tips = id === 'tips-off' ? 3 : 0;
      this.save();
      this.draw();
      return;
    }
    if (id === 'relay') {
      this.race?.close();
      this.race = undefined;
      this.world.peer = null;
      this.relay = new Relay(this.keeps.value.actor);
      this.practice = true;
      this.trip = undefined;
      this.pages.go('handoff');
      this.draw();
      return;
    }
    if (id === 'relay-change' && this.relay) {
      this.relay.change(this.keeps.value.friends);
      this.voice('greet');
      this.draw();
      return;
    }
    if (id === 'relay-start' && this.relay && this.screen === 'handoff') {
      void this.beginRun(2, false, true);
      return;
    }
    if (
      id === 'invite' &&
      this.race?.room &&
      !this.race.room.quickMatch &&
      this.screen === 'lobby'
    ) {
      const code = this.race.room.code;
      void web.__towerHost
        ?.shareRoom?.(code)
        .then((message: string) => {
          if (this.race?.room?.code === code && this.screen === 'lobby') this.say(message);
        })
        .catch(() => this.say('分享未完成，好友也可以从列表加入'));
      return;
    }
    if (id === 'race') {
      this.cancel();
      this.race?.close();
      this.world.peer = null;
      this.relay = undefined;
      this.trip = undefined;
      this.practice = this.challenge = false;
      this.race = new Race(web.__towerHost?.raceApi, (state) => {
        this.state = state;
        this.screen = 'playing';
        this.selected = 2;
        this.windup = 0.44;
        this.accumulator = 0;
        this.world.level = null;
        this.environmentName = state.environment.name;
        this.say('你在正中 · 穿檐更多者胜，通关比用时');
      });
      this.screen = 'lobby';
      if (this.online) void this.race.request('list');
      return;
    }
    if (this.race && id.startsWith('race-')) {
      const op = id.slice(5);
      if (op === 'join-' + this.invite) this.invite = '';
      if (op.startsWith('bot')) this.race.train(op === 'bot1' ? 2.82 : 4.9);
      else void this.race.request(op);
      return;
    }
    if (id === 'start') {
      void this.beginRun(this.selected);
      return;
    }
    if (id === 'endless') {
      void this.beginRun(0, true);
      return;
    }
    if (id === 'challenge') {
      void this.beginRun(this.challengeIndex, false, false, true);
      return;
    }
    if (id.startsWith('level-')) {
      const i = Number(id.slice(6));
      if (Number.isInteger(i) && i >= 0 && i < this.progress.unlocked) void this.beginRun(i);
      return;
    }
    if (id.startsWith('chapter-')) {
      this.chapter = Number(id.slice(8));
      this.draw();
      return;
    }
    if (id === 'pause') {
      this.pause();
      return;
    }
    if (id === 'resume') {
      this.state.paused = false;
      this.screen = 'playing';
      this.accumulator = 0;
      this.cancel();
    } else if (id === 'home') {
      ++this.generation;
      this.race?.close();
      this.race = undefined;
      this.relay = undefined;
      this.world.peer = null;
      this.windup = 0;
      web.__towerHost?.invalidate();
      this.screen = 'home';
      this.toastLeft = 0;
      this.practice = this.challenge = false;
      if (this.pages) this.pages.previewHero = '';
      this.restoreRoute();
      this.cancel();
    } else if (['levels', 'help', 'settings'].includes(id)) {
      this.fromPause = this.screen === 'paused';
      if (id === 'settings') this.pages.settingsTab = 0;
      if (id === 'help') this.pages.helpTab = 0;
      this.toastLeft = 0;
      this.screen = id;
      this.chapter = Math.max(
        0,
        CHAPTERS.findIndex((c: any) => this.selected + 1 <= c.to),
      );
    } else if (id === 'retry') {
      void this.beginRun(
        this.selected,
        this.state.mode === 'endless',
        this.practice,
        this.challenge,
      );
    } else if (id === 'next') {
      void this.beginRun(this.selected + 1);
    } else if (id === 'continue' && resumeCheckpoint(this.state)) {
      web.__towerHost?.invalidate('practice');
      this.screen = 'playing';
      this.accumulator = 0;
      this.world.level = null;
      this.earned = undefined;
      this.receiptError = '';
      this.say('免费续关 · 本局不计排行榜');
    } else if (id === 'leap' && leap(this.state)) {
      this.record({ leap: true }, 0);
      this.world.bump('leap');
      if (this.trip?.aid === 'spring' && !this.aidUsed) {
        this.aidUsed = true;
        this.state.leapReady = true;
      }
      if (!this.race && !this.practice && !this.challenge && this.progress.tips === 1) {
        this.progress.tips = 2;
        this.save();
      }
      this.sound('bounce');
      this.say(this.state.leapReady ? '弹跳星星 · 云跃已恢复' : '集齐三枚金铃恢复云跃', 1.4);
    } else if (id === 'brake' && brake(this.state)) {
      this.record({ brake: true }, 0);
      if (this.trip?.aid === 'time') this.state.brakeLeft += benefits(this.keeps.value).time;
      this.vibrate();
      if (!this.race && !this.practice && !this.challenge && this.progress.tips === 2) {
        this.progress.tips = 3;
        this.save();
      }
      this.sound('brake');
      this.say('刹车 ' + Number(this.state.brakeLeft.toFixed(2)) + '秒 · 现在转动轨道', 1.2);
    } else if (id === 'sound') {
      this.progress.sound = !this.progress.sound;
      if (!this.progress.sound) {
        this.audio.stop();
        this.windAudio.stop();
      }
      this.save();
    } else if (id === 'motion') {
      this.progress.reducedMotion = !this.progress.reducedMotion;
      this.save();
    } else if (id === 'share') {
      void web.__towerHost
        ?.share(LEVELS[this.selected].id, this.state.score)
        .then((message: string) => this.say(message));
    } else if (id === 'boards' || id === 'board-campaign' || id === 'board-endless') {
      this.screen = 'boards';
      this.boardText = '正在读取成绩…';
      const board = id === 'board-campaign' ? 'campaign' : 'endless';
      this.board = board;
      void web.__towerHost?.leaderboard(board).then((text: string) => {
        if (this.board === board) this.boardText = text;
      });
    }
    this.draw();
  }
  pause() {
    if (this.screen !== 'playing' || this.race) return;
    this.state.paused = true;
    this.toastLeft = 0;
    this.screen = 'paused';
    this.accumulator = 0;
    this.cancel();
    this.windAudio.stop();
    this.draw();
  }
  record(input: any, ticks: number) {
    if (this.race) this.race.record(input, ticks);
    else web.__towerHost?.record(input, ticks);
  }
  turn(delta: number) {
    if (this.keeps?.value.reverse) delta = -delta;
    if (this.screen === 'playing' && rotate(this.state, delta)) {
      this.record({ rotation: delta }, 0);
      if (
        !this.race &&
        !this.practice &&
        !this.challenge &&
        !this.progress.tips &&
        Math.abs(delta) > 0.005
      ) {
        this.progress.tips = 1;
        this.save();
      }
    }
  }
  down(x: number, y: number, id: number) {
    this.unlockAudio = true;
    const control = this.ui.at(x, y);
    if (control) {
      if (this.controlPointer !== -1) return;
      this.pressed = control.id;
      this.ui.pressed = control.id;
      if (['leap', 'brake'].includes(control.id)) this.action(control.id);
      else this.controlPointer = id;
      return;
    }
    if (this.screen === 'playing' && this.pointer === -1) {
      this.pointer = id;
      this.lastX = x;
    }
  }
  move(x: number, y: number, id: number) {
    if (id === this.controlPointer) {
      const target = this.ui.controls.find((c) => c.id === this.pressed);
      if (
        target &&
        (x < target.x || x > target.x + target.w || y < target.y || y > target.y + target.h)
      )
        this.pressed = this.ui.pressed = '';
    }
    if (this.pointer !== id) return;
    this.turn((-(x - this.lastX) * Math.PI * 1.7) / W);
    this.lastX = x;
  }
  release(x: number, y: number, id: number) {
    const action = this.pressed;
    const valid = id === this.controlPointer && this.ui.at(x, y)?.id === action;
    if (id === this.pointer) this.pointer = -1;
    if (id === this.controlPointer || this.controlPointer === -1) {
      this.controlPointer = -1;
      this.ui.pressed = this.pressed = '';
    }
    if (valid) this.action(action);
  }
  cancel = () => {
    this.controlPointer = -1;
    this.pointer = -1;
    this.pressed = '';
    if (this.ui) this.ui.pressed = '';
  };
  touchStart(e: EventTouch) {
    this.touched = this.clock;
    const p = e.getUILocation();
    this.down(p.x, this.ui.H - p.y, e.getID() ?? 0);
  }
  touchMove(e: EventTouch) {
    const p = e.getUILocation();
    this.move(p.x, this.ui.H - p.y, e.getID() ?? 0);
  }
  touchEnd(e: EventTouch) {
    const p = e.getUILocation();
    this.release(p.x, this.ui.H - p.y, e.getID() ?? 0);
  }
  mouseDown(e: EventMouse) {
    if (this.clock - this.touched < 0.7 || e.getButton() !== 0) return;
    const p = e.getUILocation();
    this.down(p.x, this.ui.H - p.y, -2);
  }
  mouseMove(e: EventMouse) {
    const p = e.getUILocation();
    this.move(p.x, this.ui.H - p.y, -2);
  }
  mouseUp(e: EventMouse) {
    const p = e.getUILocation();
    this.release(p.x, this.ui.H - p.y, -2);
  }
  keyDown(e: EventKeyboard) {
    this.unlockAudio = true;
    if (e.keyCode === KeyCode.ESCAPE) {
      if (this.screen === 'playing') this.pause();
      else if (this.screen === 'paused') this.action('resume');
    }
    if (this.screen !== 'playing') return;
    if (e.keyCode === KeyCode.ARROW_UP) this.action('leap');
    if (e.keyCode === KeyCode.SPACE) this.action('brake');
    if ([KeyCode.ARROW_LEFT, KeyCode.KEY_A].includes(e.keyCode)) this.turn(0.18);
    if ([KeyCode.ARROW_RIGHT, KeyCode.KEY_D].includes(e.keyCode)) this.turn(-0.18);
  }
  update(dt: number) {
    if (Math.floor(this.clock + dt) !== Math.floor(this.clock)) this.keeps.tick();
    this.clock += dt;
    this.toastLeft = Math.max(0, this.toastLeft - dt);
    if (this.screen === 'playing') {
      const frame = Math.min(dt, 0.1);
      this.accumulator += Math.max(0, frame - this.windup);
      this.windup = Math.max(0, this.windup - frame);
      while (this.accumulator >= STEP && this.state.status === 'playing') {
        // A four-second pickup must not shorten an upgraded feather. Ranked play is unchanged.
        const remaining = this.trip?.aid === 'feather' ? this.state.slowLeft - STEP : 0;
        step(this.state, STEP);
        if (remaining > this.state.slowLeft) this.state.slowLeft = remaining;
        this.record({}, 1);
        this.accumulator -= STEP;
        if (this.relay && this.state.elapsed >= RELAY_LIMIT) break;
      }
      for (const event of this.state.events.splice(0)) {
        if (['pass', 'bounce', 'lost', 'won'].includes(event.type)) {
          this.sound(event.perfect ? 'perfect' : event.type);
          this.world.bump(event.type);
        }
        if (event.type === 'brake-end' && this.trip?.aid === 'chime' && !this.aidUsed) {
          this.aidUsed = true;
          this.state.charge = 1;
          this.say('备用风铃 · 刹车已恢复', 1.6);
        }
        if (event.perfect) {
          this.world.bump('perfect');
          if (event.streak >= 3) this.vibrate();
        }
        if (event.type === 'shield-hit' || event.type === 'lost') {
          this.world.bump(event.type);
          this.vibrate();
        }
        if (event.type === 'pass' && event.streak > 1)
          this.say(`连穿 ${event.streak} 层 · +${event.points}`, 1);
        if (event.perfect)
          this.say(
            `正中金铃 ×${this.state.bells} · 连穿 ${event.streak} 层 +${event.points}`,
            0.85,
          );
        if (event.type === 'charge') this.say('连穿成功 · 刹车已补充', 1.7);
        if (event.type === 'pickup')
          this.say(
            event.kind === 'shield'
              ? '护盾就绪 · 抵挡一次危险碰撞'
              : event.kind === 'slow'
                ? '缓降 ' + this.state.slowLeft.toFixed(1) + '秒 · 从容找准缺口'
                : '拾取补给 · 刹车就绪',
            2.3,
          );
        if (event.type === 'shield-hit') this.say('护盾挡住了撞击', 1.5);
      }
      if (this.environmentName !== this.state.environment.name) {
        this.environmentName = this.state.environment.name;
        this.say(`进入${this.environmentName} · 风向与速度正在变化`, 4);
      }
      if (this.relay && this.relay.record(this.state)) {
        this.windup = 0;
        this.accumulator = 0;
        web.__towerHost?.invalidate('practice');
        if (this.relay.turns.length === 1) {
          this.relay.change(this.keeps.value.friends);
          this.pages.go('handoff');
        } else {
          const winner = this.relay.winner;
          if (winner) this.relay.actor = this.relay.turns[winner - 1].actor;
          this.pages.go('relayResult');
        }
      } else if (this.state.status !== 'playing' && !this.race) this.finish();
    }
    if (this.race) {
      this.race.update(this.windup > 0 ? 0 : Math.min(dt, 0.1));
      this.world.peer = this.race.ghost.pose;
      if (this.race.finished) this.screen = 'raceResult';
    }
    const paused = this.screen === 'paused';
    if (!paused) {
      this.world.windup = this.windup;
      this.world.update(
        this.state,
        dt,
        this.progress.reducedMotion,
        this.keeps.value.dye,
        this.screen !== 'playing',
        this.actor,
      );
      if (this.screen === 'playing')
        this.ui.background(
          this.state.environment,
          this.world.time,
          this.progress.reducedMotion,
          this.world.distance,
        );
    }
    const environment = this.state.environment;
    const wind = Math.min(
      1,
      environment.from + (environment.to - environment.from) * environment.blend,
    );
    this.windAudio.volume =
      !this.hidden && this.screen === 'playing' && this.progress.sound ? wind * 0.14 : 0;
    const musicEnabled =
      this.keeps.value.music && this.unlockAudio && !this.hidden && !this.rewardPending;
    if (musicEnabled && this.music.clip) {
      this.music.volume = this.screen === 'playing' ? 0.095 : 0.165;
      if (!this.music.playing) this.music.play();
    } else if (this.music.playing) this.music.pause();
    if (
      this.unlockAudio &&
      this.windAudio.volume > 0 &&
      this.windAudio.clip &&
      !this.windAudio.playing
    )
      this.windAudio.play();
    this.draw();
  }
  finish() {
    this.screen = 'result';
    if (this.voyage) {
      this.voyage.comforted = false;
      this.voice(
        this.state.status === 'won' ? 'laugh' : this.state.mode === 'endless' ? 'sigh' : 'whimper',
      );
    }
    this.toastLeft = 0;
    this.cancel();
    void web.__towerHost?.finish();
    if (this.state.status === 'won')
      this.state.stars =
        1 +
        Number(this.state.maxStreak >= 6) +
        Number(this.state.bells >= Math.ceil(this.state.passes * 0.5));
    if (this.state.status === 'won')
      recordWin(
        this.progress,
        this.selected,
        LEVELS[this.selected].id,
        this.trip?.aid ? { ...this.state, rewardRefillUsed: true } : this.state,
        {
          practice: this.practice || this.challenge,
        },
      );
    if (
      this.state.mode === 'endless' &&
      !this.practice &&
      !this.challenge &&
      !this.trip?.aid &&
      !this.state.rewardRefillUsed
    )
      this.progress.endlessBest = Math.max(this.progress.endlessBest, this.state.totalFloors);
    this.save();
    if (this.trip) void this.payOut(this.trip);
  }
  async payOut(trip: Journey) {
    this.receiptError = '';
    this.settling = true;
    try {
      const receipt = await this.keeps.update((j) => settle(j, trip, this.state));
      this.earned = receipt;
      this.trip = receipt.trip;
    } catch (e) {
      this.receiptError = (e as Error).message;
    } finally {
      this.settling = false;
      if (this.isValid && this.screen === 'result') this.draw();
    }
  }
  title(text: string, subtitle: string) {
    this.ui.text('title', text, W / 2, 64, 31);
    this.ui.text('subtitle', subtitle, W / 2, 105, 14);
  }
  draw() {
    if (!this.ui) return;
    const u = this.ui,
      h = u.H,
      s = this.state;
    this.book.begin(this.screen, this.clock, this.progress.reducedMotion);
    if (!u.ready || !this.storeReady) {
      this.title('穿云落星', '正在打开天空');
      if (u.error) u.button('retry-assets', u.error, 26, h / 2, 308);
      u.end();
      return;
    }
    if (!this.pages.draw()) this.voyage.draw();
    if (this.toastLeft > 0 && this.screen !== 'playing' && this.screen !== 'connecting')
      this.book.toast(this.toast);
    u.end();
    // The accessibility mirror only needs public layout, never the frame-by-frame replay or wallet.
    web.__towerHost?.sync({
      screen: this.screen,
      assetReady: true,
      width: W,
      height: h,
      controls: u.controls,
      environment: { name: s.environment.name },
      rankStatus: this.rankStatus,
    });
  }
  snapshot() {
    const s = this.state,
      landing = getLanding(s);
    return {
      engine: 'Cocos Creator 3.8.8',
      screen: this.screen,
      relay: this.relay
        ? { rounds: this.relay.turns.map((v) => ({ ...v })), winner: this.relay.winner }
        : null,
      race: this.race
        ? {
            code: this.race.room?.code,
            seq: this.race.room?.seq,
            peer: this.race.ghost.pose?.y,
            age: this.race.ghost.age,
            result: this.race.result,
          }
        : null,
      pose: (this.world.stageCamera.enabled ? this.world.portrait : this.world.hero)?.pose,
      actor: this.world.stageCamera.enabled ? this.world.portrait?.id : this.actor,
      trial: this.pages.previewHero,
      busy: this.pages.busy || this.settling,
      guide: this.book.guide,
      journal: JSON.parse(JSON.stringify(this.keeps.value)),
      equipped: this.equipped,
      aid: this.trip?.aid,
      earned: this.earned && JSON.parse(JSON.stringify(this.earned)),
      temporary: this.keeps.temporary,
      audio: { loaded: this.clips.size, music: this.music.playing, wind: this.windAudio.playing },
      ads: this.adsAvailable,
      assetReady: this.ui.ready && this.storeReady,
      width: W,
      height: this.ui.H,
      controls: this.ui.controls.map((c) => ({ ...c })),
      practice: this.practice,
      challenge: this.challenge,
      selected: this.selected,
      unlocked: this.progress.unlocked,
      pointerActive: this.pointer !== -1,
      reducedMotion: this.progress.reducedMotion,
      sound: this.progress.sound,
      skin: this.keeps.value.dye,
      rankStatus: this.rankStatus,
      toast: this.toastLeft > 0 ? this.toast : '',
      sightings: [...this.world.visibleNames],
      cameraReference: this.world.reference,
      sceneryDistance: this.world.distance,
      ringMeshes: Array.from(this.world.rings.values()).map((r) => r.meshes.length),
      sky: this.ui.skies.map((s) => ({
        x: s.node.position.x,
        y: s.node.position.y,
        alpha: s.color.a,
        frame: this.ui.frames.indexOf(s.spriteFrame!),
      })),
      illustrations: Array.from(this.ui.nodes.entries())
        .filter(([, n]) => n.active && !n.getComponent(Label))
        .map(([id]) => id),
      labels: Array.from(this.ui.nodes.entries())
        .filter(([, n]) => n.active && n.getComponent(Label))
        .map(([id, n]) => ({
          id,
          text: n.getComponent(Label)?.string,
          x: n.position.x + W / 2,
          y: this.ui.H / 2 - n.position.y,
        })),
      environment: { ...s.environment },
      state: {
        status: s.status,
        mode: s.mode,
        y: s.y,
        v: s.v,
        rotation: s.rotation,
        elapsed: s.elapsed,
        nextLayer: s.nextLayer,
        totalFloors: s.totalFloors,
        leapReady: s.leapReady,
        score: s.score,
        bells: s.bells,
        stars: s.stars,
        streak: s.streak,
        maxStreak: s.maxStreak,
        charge: s.charge,
        rewardRefillUsed: s.rewardRefillUsed,
        brakeLeft: s.brakeLeft,
        ballRadius: s.ballRadius,
        speedScale: s.speedScale,
        shield: s.shield,
        slowLeft: s.slowLeft,
        continued: s.continued,
        paused: s.paused,
        wind: s.wind,
      },
      landing: landing
        ? {
            number: landing.number,
            y: landing.y,
            type: landing.type,
            rotationToGap: landing.rotationToGap,
          }
        : null,
    };
  }
  onDestroy() {
    this.stopInvites?.();
    this.cancelReward();
    ++this.generation;
    for (const [event, handler] of [
      [Input.EventType.TOUCH_START, this.touchStart],
      [Input.EventType.TOUCH_MOVE, this.touchMove],
      [Input.EventType.TOUCH_END, this.touchEnd],
      [Input.EventType.TOUCH_CANCEL, this.cancel],
      [Input.EventType.MOUSE_DOWN, this.mouseDown],
      [Input.EventType.MOUSE_MOVE, this.mouseMove],
      [Input.EventType.MOUSE_UP, this.mouseUp],
      [Input.EventType.KEY_DOWN, this.keyDown],
    ] as const)
      input.off(event, handler as any, this);
    this.storage?.close?.();
    game.off(Game.EVENT_SHOW, this.show, this);
    web.removeEventListener?.('focus', this.show);
    game.off(Game.EVENT_HIDE, this.hide, this);
    view.off('canvas-resize', this.resize, this);
    web.removeEventListener?.('blur', this.hide);
    web.removeEventListener?.('pagehide', this.pageHide);
    web.document?.removeEventListener?.('visibilitychange', this.visibility);
    web.__towerHost?.invalidate();
    delete web.__tower;
    this.race?.close();
    this.ui?.dispose();
    this.world?.dispose();
  }
}
