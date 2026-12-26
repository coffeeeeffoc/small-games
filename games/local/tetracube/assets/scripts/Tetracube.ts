import {
  _decorator,
  AudioClip,
  AudioSource,
  Component,
  EventKeyboard,
  EventMouse,
  EventTouch,
  Game as CocosGame,
  Input,
  KeyCode,
  game,
  input,
  resources,
  view,
  VERSION,
} from 'cc';
import { OrbitHub } from './OrbitHub';
import { requestId } from './core/club.js';
import { OrbitHud } from './OrbitHud';
import { OrbitPages } from './OrbitPages';
import { native, browser, safeArea, type Vault } from './OrbitHost';
import { Game, rotateCells, type Cell, type MotionEvent, type Vec } from './core/engine.js';
import { adPolicy, createRewardController, REVIVE_LIMIT } from './core/rewards.js';
import { createSaveStore } from './core/storage.js';
import { C, TetracubeView, type Rect } from './TetracubeView';
import { piecePose, type Turn } from './core/projection.js';
import { LEVELS, CHAPTERS } from './core/campaign.js';
import {
  createRun,
  applyInput,
  advanceTicks,
  checkRun,
  runResult,
  RANKED_RULE_VERSION,
} from './core/session.js';
import { createProgressStore } from './core/progress.js';
const { ccclass } = _decorator;
type Screen =
  | 'hub'
  | 'home'
  | 'levels'
  | 'playing'
  | 'paused'
  | 'result'
  | 'help'
  | 'reward'
  | 'settings'
  | 'ranking'
  | 'dev'
  | 'connecting';
type Recorder = {
  start(value: {
    mode: string;
    levelId?: string;
    practice?: boolean;
  }): Promise<{ seed: number } | null>;
  record(input: Record<string, unknown>, ticks?: number): void;
  finish(): Promise<{ accepted?: boolean } | null>;
  invalidate(reason?: string): void;
};
type RankingRow = {
  rank: number;
  name?: string;
  nickname?: string;
  score: number;
  secondary: number;
  playerId?: string;
  value?: number;
  wins?: number;
  played?: number;
  publicId?: string;
};
type RewardKind = 'invert' | 'revive';
type RewardResult = { status: 'completed' | 'dismissed' | 'unavailable' | 'failed' };
type RewardPort = {
  available?: boolean;
  offer(request: { id: string; reward: Record<string, string | number> }): Promise<RewardResult>;
  cancel?(): void;
};
type Dev = {
  isEnabled(): boolean;
  registerSnapshot(fn: () => unknown): () => void;
  registerActions(actions: { id: string; label: string; run(): void }[]): () => void;
};
const platform = globalThis as typeof globalThis & {
  SmallGamesDev?: Dev;
  SmallGamesRewardAds?: RewardPort;
  TetracubeHost?: { ads?: RewardPort };
  SmallGamesServices?: {
    createRecorder(version: string, options: { onStatus(status: string): void }): Recorder;
    refresh(): Promise<unknown>;
    status?: string;
    metadata?: { capabilities?: { leaderboards?: boolean } };
    services: {
      leaderboard(input: { boardId: string }): Promise<{ top: RankingRow[]; me?: RankingRow }>;
    };
  };
  __tetracube?: { snapshot(): unknown };
};
type Press = {
  id: number;
  control: string;
  x: number;
  y: number;
  originX: number;
  originY: number;
  anchor: Vec;
  dx: number;
  dy: number;
  moved: boolean;
  movedAt: number;
};
type Animation = {
  event: MotionEvent;
  dims: Vec;
  board: Cell[];
  elapsed: number;
  duration: number;
};
type Motion = { event: MotionEvent; elapsed: number; duration: number };

@ccclass('Tetracube')
export class Tetracube extends Component {
  ui!: TetracubeView;
  run = createRun('endless', 1);
  state = this.run.game;
  progress!: ReturnType<typeof createProgressStore>;
  chapter = 0;
  reverse = false;
  drawer: '' | 'view' | 'layer' | 'more' | 'nudge' = '';
  selectedLayer = -1;
  layerSlice = false;
  recorder: Recorder | null = null;
  runToken = 0;
  rankToken = 0;
  rankBoard = 'campaign';
  rankState = 'idle';
  rankRows: RankingRow[] = [];
  rankMe: RankingRow | undefined;
  recordStatus = 'local';
  settled = false;
  touchPoints = new Map<number, { x: number; y: number }>();
  gesture: { x: number; y: number; distance: number } | null = null;
  multiBlocked = false;
  screen: Screen = 'home';
  returnScreen: Screen = 'home';
  rewardOrigin: Screen = 'playing';
  rewardKind: RewardKind = 'invert';
  store!: ReturnType<typeof createSaveStore>;
  rewards!: ReturnType<typeof createRewardController>;
  runStarted = false;
  practice = false;
  decorations = true;
  pauseAfterConnect = false;
  tutorialStep = 0;
  best = 0;
  soundEnabled = true;
  reducedMotion = false;
  hidden = false;
  disposed = false;
  time = 0;
  fall = 0;
  lastTouch = -10;
  toast = '';
  toastUntil = 0;
  shift = false;
  rewardWasHidden = false;
  mode = 'move';
  viewName = 'iso';
  press: Press | null = null;
  touches = new Set<number>();
  animations: Animation[] = [];
  motions: Motion[] = [];
  audio!: AudioSource;
  clips: Record<string, AudioClip> = {};
  unregister: (() => void)[] = [];
  waitVisible: ((result: RewardResult) => void) | null = null;
  ready = false;
  accessibility?: HTMLDivElement;
  accessibilityKey = '';
  rewardAttempt = 0;
  safe = { top: 0, right: 0, bottom: 0, left: 0 };
  vault!: Vault;
  hub!: OrbitHub;
  pages!: OrbitPages;
  hud!: OrbitHud;
  initialized = false;
  inArena = false;
  arenaPose = '';
  arenaTurn = -1;
  hints = true;
  musicEnabled = true;
  vibration = true;
  sensitivity = 1;
  music!: AudioSource;
  unlockedAudio = false;
  pageStart = -1;
  backwards = false;
  burstAt = -4;
  burstClear = false;
  burstChain = 0;
  devSpeed = 1;
  transient = false;
  devLog: string[] = [];
  official: {
    run: Tetracube['run'];
    recordStatus: string;
    recorder: Recorder | null;
    used: number;
    tutorialStep: number;
    settled: boolean;
    chapter: number;
  } | null = null;
  get development() {
    return native
      ? (platform as any).__SMALL_GAMES_BUILD__?.type === 'development'
      : !!platform.SmallGamesDev?.isEnabled();
  }
  trace(line: string) {
    if (this.development)
      this.devLog = [Math.floor(this.time) + 's   ' + line, ...this.devLog].slice(0, 9);
  }
  async start() {
    if (browser) await (platform as any).__tetracubeVaultReady;
    if (this.disposed) return;
    this.vault = browser
      ? (platform as any).__tetracubeVault
      : {
          getItem: (key: string) => native.getStorageSync(key) || null,
          setItem: (key: string, value: string) => native.setStorageSync(key, value),
        };
    view.enableAutoFullScreen(false);
    view.resizeWithBrowserSize(true);
    this.ui = new TetracubeView(this.node);
    this.audio = this.node.addComponent(AudioSource);
    this.music = this.node.addComponent(AudioSource);
    this.music.loop = true;
    this.music.volume = 0.26;
    this.store = createSaveStore(this.vault);
    this.progress = createProgressStore(this.vault);
    this.hub = new OrbitHub(
      this,
      platform.SmallGamesServices?.services,
      (platform as any).__orbitWallet,
    );
    this.pages = new OrbitPages(this);
    this.hud = new OrbitHud(this);
    const saved = this.store.read();
    if (saved) {
      this.run = saved.run;
      this.state = saved.game;
      this.runStarted = true;
      this.tutorialStep = saved.tutorialStep;
      // Earlier versions could save a winning drop before recording its clear.
      // Only restore the validated local level, never replay a reward or a ranking.
      const level = this.level;
      if (
        level &&
        this.run.status === 'won' &&
        this.progress.unlocked(level.index) &&
        !this.progress.levels[level.id]
      )
        this.recordClear(runResult(this.run));
    }
    this.setupRewards(saved?.revivesUsed || 0);
    try {
      this.best = Math.max(
        0,
        Number(JSON.parse(this.vault.getItem('tetracube.best.v1') || '0')) || 0,
      );
      const s = JSON.parse(this.vault.getItem('tetracube.settings.v1') || '{}');
      this.soundEnabled = s?.sound !== false;
      this.reducedMotion = s?.reducedMotion === true;
      this.musicEnabled = s?.music !== false;
      this.vibration = s?.vibration !== false;
      this.hints = s?.hints !== false;
      this.decorations = s?.decorations !== false;
      this.sensitivity = [0.7, 1, 1.35].includes(s?.sensitivity) ? s.sensitivity : 1;
    } catch {}
    if (browser) {
      this.reducedMotion ||= window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.addEventListener('resize', this.tapResize);
      window.addEventListener('blur', this.blur);
      window.addEventListener('pagehide', this.exit);
      document.addEventListener('visibilitychange', this.visibility);
      this.accessibility = document.createElement('div');
      this.accessibility.id = 'tetracube-accessibility';
      this.accessibility.setAttribute('aria-label', '空间俄罗斯方块');
      this.accessibility.style.cssText =
        'position:fixed;left:-10000px;width:1px;height:1px;overflow:hidden';
      document.body.append(this.accessibility);
      platform.__tetracube = { snapshot: () => this.snapshot() };
    }
    for (const name of ['click', 'merge', 'win', 'bell', 'glass', 'shine', 'orbit'])
      resources.load('audio/' + name, AudioClip, (err, clip) => {
        if (!err && !this.disposed) {
          this.clips[name] = clip;
          if (name === 'orbit') this.backgroundMusic();
        }
      });
    input.on(Input.EventType.TOUCH_START, this.touchStart, this);
    input.on(Input.EventType.TOUCH_MOVE, this.touchMove, this);
    input.on(Input.EventType.TOUCH_END, this.touchEnd, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.touchCancel, this);
    input.on(Input.EventType.MOUSE_DOWN, this.mouseDown, this);
    input.on(Input.EventType.MOUSE_MOVE, this.mouseMove, this);
    input.on(Input.EventType.MOUSE_UP, this.mouseUp, this);
    input.on(Input.EventType.MOUSE_WHEEL, this.mouseWheel, this);
    input.on(Input.EventType.KEY_DOWN, this.keyDown, this);
    input.on(Input.EventType.KEY_UP, this.keyUp, this);
    game.on(CocosGame.EVENT_HIDE, this.suspend, this);
    game.on(CocosGame.EVENT_SHOW, this.resumeVisibility, this);
    view.on('canvas-resize', this.resize, this);
    if (native && (platform as any).__SMALL_GAMES_BUILD__?.type !== 'production')
      platform.__tetracube = { snapshot: () => this.snapshot() };
    if (this.development) {
      this.trace('Tetracube · Creator ' + VERSION);
      const unsubscribe = (platform.SmallGamesServices as any)?.subscribeRequests?.((v: any) => {
        // Only log the operation and outcome. No player details or request bodies.
        const end =
          String(v.path || '')
            .split('?')[0]
            .split('/')
            .pop() || '';
        this.trace(
          v.method +
            '  ' +
            (/^[a-z-]{1,22}$/.test(end) ? end : 'room') +
            '  ' +
            (v.error ? '失败' : 'OK'),
        );
      });
      if (unsubscribe) this.unregister.push(unsubscribe);
    }
    if (platform.SmallGamesDev) {
      this.unregister.push(platform.SmallGamesDev.registerSnapshot(() => this.snapshot()));
      this.unregister.push(
        platform.SmallGamesDev.registerActions([
          {
            id: 'tetracube-select',
            label: '试玩选关 · 不存档不上榜',
            run: () => this.devAction('select'),
          },
          {
            id: 'tetracube-speed',
            label: '试玩速度 ×1 / ×2 / ×4',
            run: () => this.devAction('speed'),
          },
          {
            id: 'tetracube-style',
            label: '临时试装 / 还原',
            run: () => this.devAction('style'),
          },
          {
            id: 'tetracube-danger',
            label: '试玩：出生区堵塞（不存档）',
            run: () => this.fixture('danger'),
          },
          {
            id: 'tetracube-chain',
            label: '试玩：两层连锁（不存档）',
            run: () => this.fixture('chain'),
          },
        ]),
      );
    }
    this.initialized = true;
    this.resize();
    this.display();
    this.hub.start();
    if (!this.store.writable || this.vault.failed) this.notify('存储不可用，仍可单机游玩');
  }
  devAction(key: string) {
    if (
      !this.development ||
      this.hub.match.room ||
      this.hub.busy ||
      this.hub.spinning ||
      ['connecting', 'reward'].includes(this.screen)
    )
      return;
    this.trace('试玩 ' + key);
    if (key === 'panel') this.goto('dev');
    else if (key === 'select') {
      this.transient = true;
      this.goto('levels');
    } else if (key === 'speed') {
      this.devSpeed = this.devSpeed === 4 ? 1 : this.devSpeed * 2;
      this.notify('仅试玩局 · ×' + this.devSpeed);
    } else if (key === 'style') {
      this.hub.devOutfit = this.hub.devOutfit['皮肤']
        ? {}
        : { 皮肤: 'prism', 主题: 'dusk', 特效: 'bloom', 转场: 'zoom' };
      this.transition();
    } else if (key === 'danger' || key === 'chain') this.fixture(key);
    else if (key === 'back') this.goto('settings');
    else if (key === 'classic') void this.begin(true);
  }
  provider() {
    return platform.TetracubeHost?.ads || platform.SmallGamesRewardAds;
  }
  setupRewards(used = 0) {
    this.rewards?.dispose();
    this.rewards = createRewardController(
      this.state,
      async (kind: RewardKind) => {
        const attempt = this.rewardAttempt,
          port = this.provider();
        if (!adPolicy(port).invertNeedsAd || !port) return { status: 'unavailable' };
        let result: RewardResult;
        try {
          result = await port.offer({
            id: 'tetracube:' + kind,
            reward: kind === 'revive' ? { clearTopLayers: 4 } : { rotateDegrees: 180 },
          });
        } catch {
          return { status: 'failed' };
        }
        if (this.disposed || attempt !== this.rewardAttempt) return { status: 'dismissed' };
        if (result.status === 'completed' && this.hidden)
          result = await new Promise<RewardResult>((resolve) => {
            this.waitVisible = resolve;
          });
        return result;
      },
      used,
    );
  }
  tap?: {
    rightAt(x: number, y: number, h: number): number;
    below(x: number, y: number, w: number, h: number): number;
  };
  rowWidth(x: number, y: number, w: number, h: number) {
    return this.tap ? this.tap.rightAt(x + w, y, h) - x : w;
  }
  // A new menu rectangle can arrive without a Creator canvas-resize event.
  private tapViewport?: unknown;
  private tapResize = () => {
    const current = (window as any).SmallGamesTapViewport;
    if (current && current !== this.tapViewport) this.resize();
  };
  resize = () => {
    if (!this.ui) return;
    this.tapViewport = (globalThis as any).SmallGamesTapViewport;
    this.clearInput();
    this.ui.resize();
    this.safe = safeArea(this.ui.w, this.ui.h);
    this.tap = browser
      ? (platform as any).SmallGamesTapViewport?.project(this.ui.w, this.ui.h)
      : undefined;
    this.render();
  };
  clearInput = () => {
    this.press = null;
    this.ui.pressed = '';
    this.touches.clear();
    this.touchPoints.clear();
    this.gesture = null;
    this.multiBlocked = false;
    this.shift = false;
    this.ui.projection.stopOrbit();
  };
  suspend = () => {
    this.hidden = true;
    if (this.screen === 'reward') this.rewardWasHidden = true;
    this.clearInput();
    this.audio?.stop();
    this.music?.pause();
    this.fall = 0;
    if (this.screen === 'playing') this.goto('paused');
    this.persist();
  };
  blur = () => {
    this.clearInput();
    this.fall = 0;
    if (this.screen === 'connecting') this.pauseAfterConnect = true;
    if (this.screen === 'playing') this.goto('paused');
    this.audio?.stop();
    this.persist();
  };
  visibility = () => {
    if (document.hidden) this.suspend();
    else this.resumeVisibility();
  };
  resumeVisibility = () => {
    this.hidden = false;
    this.backgroundMusic();
    if (this.hub?.match.live && !this.hub.match.local) {
      this.hub.match.lost = true;
      this.hub.match.pollAt = 0;
    }
    this.hub.nextSocial = 0;
    this.fall = 0;
    this.waitVisible?.({ status: 'completed' });
    this.waitVisible = null;
  };
  cancelReward() {
    this.rewardAttempt++;
    this.rewards.cancel();
    this.waitVisible?.({ status: 'dismissed' });
    this.waitVisible = null;
    this.provider()?.cancel?.();
  }
  exit = () => {
    this.suspend();
    this.cancelReward();
  };
  goto(screen: Screen) {
    this.clearInput();
    this.drawer = '';
    this.transition(screen === 'home' || screen === 'playing');
    this.screen = screen;
    this.backgroundMusic();
    if (screen === 'home') {
      this.transient = false;
      this.hub.devOutfit = {};
      if (this.official) {
        const { used, ...save } = this.official;
        Object.assign(this, save);
        this.practice = false;
        this.state = this.run.game;
        this.setupRewards(used);
        this.official = null;
        this.animations = [];
        this.motions = [];
        this.selectedLayer = -1;
        this.layerSlice = false;
        this.mode = 'move';
        this.reverse = false;
        this.viewName = 'iso';
        this.ui.projection.setView('iso');
        this.trace('返回正式存档');
      }
    }
    this.fall = 0;
    this.display();
    this.render();
  }
  display() {
    if (browser && window.parent !== window) {
      try {
        window.parent.postMessage(
          {
            type: 'small-games:display-state',
            gameId: 'tetracube',
            screen:
              ['home', 'hub', 'levels', 'ranking', 'settings'].includes(this.screen) ||
              (this.screen === 'help' && this.returnScreen === 'home')
                ? 'home'
                : 'playing',
          },
          window.location.origin,
        );
      } catch {}
    }
  }
  persist() {
    if (this.inArena || this.practice || !this.runStarted || !this.initialized) return;
    this.store.write(this.state, this.rewards.used, this.tutorialStep, this.run);
  }
  notify(text: string) {
    this.toast = text;
    this.toastUntil = this.time + (text.length > 14 ? 2.9 : 1.9);
  }
  sound(name = 'click') {
    if (this.ui?.outfit['音效'] === 'chime')
      name =
        ({ click: 'bell', merge: 'glass', win: 'shine' } as Record<string, string>)[name] || name;
    if (this.soundEnabled && !this.hidden && this.clips[name])
      this.audio.playOneShot(this.clips[name], 0.35);
  }
  settingsChanged() {
    if (this.reducedMotion) {
      this.motions = [];
      this.ui.projection.stopOrbit();
    }
    this.backgroundMusic();
    try {
      this.vault.setItem(
        'tetracube.settings.v1',
        JSON.stringify({
          sound: this.soundEnabled,
          music: this.musicEnabled,
          reducedMotion: this.reducedMotion,
          vibration: this.vibration,
          hints: this.hints,
          decorations: this.decorations,
          sensitivity: this.sensitivity,
        }),
      );
    } catch {
      this.notify('设置暂时无法保存');
    }
  }
  backgroundMusic() {
    if (!this.music || !this.clips.orbit) return;
    if (!this.unlockedAudio || this.hidden || !this.musicEnabled || this.screen === 'reward') {
      if (this.music.playing) this.music.pause();
    } else if (!this.music.playing) {
      if (this.music.clip !== this.clips.orbit) this.music.clip = this.clips.orbit;
      this.music.play();
    }
  }
  transition(back = false) {
    this.backwards = back;
    this.pageStart = this.time;
  }
  burst(clear: boolean, chain = 0) {
    this.burstChain = chain;
    this.burstAt = this.time;
    this.burstClear = clear;
    if (this.vibration && !this.hidden && this.screen === 'playing') {
      try {
        if (native) native.vibrateShort?.({ type: clear ? 'medium' : 'light' });
        else if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(clear ? 18 : 8);
      } catch {}
    }
  }
  enterArena() {
    if (!this.inArena) this.persist();
    this.inArena = true;
    this.arenaPose = '';
    this.arenaTurn = -1;
    this.selectedLayer = -1;
    this.layerSlice = false;
    this.reverse = false;
    this.motions = [];
    this.animations = [];
    this.mode = ['wait', 'rotate'].includes(this.hub.match.role) ? 'observe' : 'move';
    this.viewName = 'iso';
    this.ui.projection.setView(this.viewName);
    this.toast = '';
    this.syncArena();
    this.goto('playing');
  }
  leaveArena() {
    if (!this.inArena) return;
    this.inArena = false;
    this.state = this.run.game;
    this.animations = [];
    this.motions = [];
    this.selectedLayer = -1;
    this.layerSlice = false;
    this.mode = 'move';
    this.reverse = false;
    this.viewName = 'iso';
    this.ui.projection.setView(this.viewName);
  }
  syncArena(cmd?: Record<string, unknown>) {
    const m = this.hub.match;
    if (!this.inArena || !m.lane || !m.state) return;
    const lane = m.lane;
    const pose = lane.turn + '|' + JSON.stringify(lane.active);
    if (this.arenaPose === pose) return;
    const before = this.state;
    const next = m.game!;
    if (this.arenaTurn >= 0 && this.arenaTurn < lane.turn) {
      const board = [...before.board],
        dims = [...before.dims];
      if (m.live && lane.last !== 'timeout' && before.active) {
        before.hardDrop();
        this.consume(dims, board);
      } else this.motions = [];
      this.selectedLayer = -1;
      this.layerSlice = false;
      if (lane.last === 'clear') {
        if (m.live && !this.animations.some((a) => a.event.type === 'clear')) {
          // The partner may have rotated and dropped between two samples.
          this.burst(true, lane.combo);
          this.sound('win');
        }
      } else this.notify(lane.last === 'timeout' ? '方块落定 · 再试一次' : '差一点，再试一次');
      if (this.drawer === 'nudge' && (m.role === 'rotate' || m.role === 'wait')) this.drawer = '';
      if (m.state.mode === 'relay') {
        this.mode = m.role === 'wait' ? 'observe' : 'move';
        this.clearInput();
      }
      if (m.state.mode === 'pair' && lane.last === 'clear') {
        this.mode = m.role === 'rotate' ? 'observe' : 'move';
        this.clearInput();
      }
    } else if (
      this.arenaTurn === lane.turn &&
      before.active &&
      next.active &&
      !this.reducedMotion
    ) {
      const from = before.cells(),
        to = next.cells();
      const event = { type: 'move', from, to, plane: '', direction: 1 } as MotionEvent;
      if (cmd?.action === 'rotate') {
        event.type = 'rotate';
        event.plane = String(cmd.plane);
        event.direction = Number(cmd.direction);
      } else if (
        !cmd &&
        JSON.stringify(before.active.cells) !== JSON.stringify(next.active.cells)
      ) {
        // A partner's rotation uses the same geometric interpolation when
        // the two snapshots differ by one quarter turn.
        for (const plane of ['XY', 'XZ', 'YZ'])
          for (const direction of [-1, 1]) {
            if (
              JSON.stringify(rotateCells(before.active.cells, plane, direction)) ===
              JSON.stringify(next.active.cells)
            ) {
              event.type = 'rotate';
              event.plane = plane;
              event.direction = direction;
            }
          }
      }
      this.motions.push({ event, elapsed: 0, duration: event.type === 'rotate' ? 0.14 : 0.095 });
    } else this.motions = [];
    this.arenaTurn = lane.turn;
    this.arenaPose = pose;
    this.state = next;
  }
  playOnline(payload: Record<string, unknown>) {
    if (!this.inArena) return;
    const m = this.hub.match;
    if (!m.live || !['move', 'rotate', 'drop', 'storm'].includes(String(payload.action))) return;
    if (!m.input(payload)) {
      if (m.role === 'wait') this.notify('等队友落下就轮到你');
      else if (m.role === 'rotate' && payload.action === 'move')
        this.notify('你负责转向，队友负责移动');
      else if (payload.action === 'rotate')
        this.notify(m.role === 'move' ? '转向交给队友' : '试试反转或移开');
      return;
    }
    this.syncArena(payload);
    if (payload.action === 'storm') {
      this.sound('glass');
      this.notify('流星雨已出发');
    } else if (payload.action !== 'drop' || m.state.mode === 'pair') this.sound('click');
    this.hub.closeTip(String(payload.action));
  }
  get level() {
    if (this.inArena) return undefined;
    return LEVELS.find((item) => item.id === this.run.levelId);
  }
  async begin(practice = false, mode = 'endless', levelId?: string) {
    if (this.inArena || this.hub.match.room) return;
    if (mode === 'campaign') {
      const level = LEVELS.find((item) => item.id === levelId);
      if (!level || (!practice && !this.progress.unlocked(level.index))) return;
    }
    if (practice && !this.development) return;
    if (practice && !this.practice && this.runStarted) {
      this.official = {
        run: this.run,
        recordStatus: this.recordStatus,
        recorder: this.recorder,
        used: this.rewards.used,
        tutorialStep: this.tutorialStep,
        settled: this.settled,
        chapter: this.level?.chapter || 0,
      };
    }
    const token = ++this.runToken;
    this.cancelReward();
    if (!practice) this.recorder?.invalidate();
    this.recorder = null;
    this.pauseAfterConnect = false;
    this.recordStatus = practice ? 'practice' : 'local';
    let seed = Math.floor(Math.random() * 0x100000000);
    const bridge = platform.SmallGamesServices;
    if (!practice && bridge) {
      const recorder = bridge.createRecorder(RANKED_RULE_VERSION, {
        onStatus: (status) => {
          if (token === this.runToken) this.recordStatus = status;
        },
      });
      this.recorder = recorder;
      this.goto('connecting');
      const online = await recorder.start({ mode, levelId });
      if (token !== this.runToken || this.disposed || this.screen !== 'connecting') {
        recorder.invalidate();
        return;
      }
      if (online) seed = online.seed;
    }
    this.practice = practice;
    this.transient = false;
    this.run = createRun(mode, seed, levelId);
    this.state = this.run.game;
    this.setupRewards();
    this.runStarted = true;
    this.settled = false;
    this.animations = [];
    this.motions = [];
    this.mode = 'move';
    this.tutorialStep = 0;
    this.selectedLayer = -1;
    this.toast = '';
    this.layerSlice = false;
    this.reverse = false;
    this.ui.projection.setView('iso');
    this.viewName = 'iso';
    this.goto(this.hidden || this.pauseAfterConnect ? 'paused' : 'playing');
    this.persist();
  }
  async loadRanking() {
    const token = ++this.rankToken,
      board = this.rankBoard;
    this.rankState = 'loading';
    this.hub.rankPage = 0;
    this.rankRows = [];
    this.rankMe = undefined;
    const bridge = platform.SmallGamesServices;
    if (!bridge) {
      this.rankState = 'offline';
      return;
    }
    try {
      await bridge.refresh();
      if (bridge.status === 'offline') {
        if (token === this.rankToken) this.rankState = 'offline';
        return;
      }
      if (!bridge.metadata?.capabilities?.leaderboards) {
        if (token === this.rankToken) this.rankState = 'unavailable';
        return;
      }
      // The two original boards retain verified history and the steps tie-breaker.
      if (board !== 'endless' && board !== 'campaign' && this.hub.club.api?.club) {
        const c = this.hub.club;
        await c.ensure();
        const data = await c.call('rankings', {
          board,
          ...(board.startsWith('level-') ? { mode: 'campaign', level: this.hub.rankLevel } : {}),
        });
        if (this.disposed || token !== this.rankToken || this.screen !== 'ranking') return;
        this.rankRows = data.entries;
        this.rankMe = data.me || undefined;
        this.rankState = 'ready';
        return;
      }
      const result = await bridge.services.leaderboard({ boardId: board });
      if (this.disposed || token !== this.rankToken || this.screen !== 'ranking') return;
      this.rankRows = result.top;
      this.rankMe = result.me;
      this.rankState = 'ready';
    } catch {
      if (token === this.rankToken) this.rankState = 'error';
    }
  }
  get animating() {
    return this.animations.length > 0;
  }
  command(action: string, arg?: string | number, direction = 1) {
    if (this.screen !== 'playing' || this.hidden || this.animating || this.rewards.pending) return;
    const dims = [...this.state.dims],
      before = this.state.board.map((c) => ({ ...c }));
    if (!this.inArena && this.run.status !== 'playing') return;
    const payload: Record<string, unknown> =
      action === 'move'
        ? { action, axis: Number(arg), direction }
        : action === 'rotate'
          ? { action, plane: String(arg), direction }
          : action === 'flip'
            ? { action, turn: String(arg) }
            : { action };
    if (this.inArena) return this.playOnline(payload);
    const ok = applyInput(this.run, payload);
    if (ok) this.recorder?.record(payload, 0);
    if (ok && this.run.assisted) this.recorder?.invalidate('assisted');
    if (!ok) {
      if (action === 'rotate') this.notify('这个方向被挡住，试试反转或移开');
      return;
    }
    this.hub.closeTip(action);
    this.consume(dims, before);
    if (action !== 'tick' && action !== 'drop') this.sound(action === 'flip' ? 'merge' : 'click');
    if (['move', 'rotate', 'drop', 'flip'][this.tutorialStep] === action) this.tutorialStep++;
    if (action === 'drop' || action === 'flip') this.fall = 0;
    this.persist();
    this.settle();
  }
  consume(dims = [...this.state.dims], board = this.state.board.map((c) => ({ ...c }))) {
    for (const event of this.state.drainEvents()) {
      if (['move', 'rotate', 'fall'].includes(event.type) && !this.reducedMotion)
        this.motions.push({
          event,
          elapsed: 0,
          duration: event.type === 'rotate' ? 0.16 : 0.1,
        });
      else this.motions = [];
      if (['drop', 'flip', 'compact', 'clear', 'revive'].includes(event.type)) {
        if (event.type === 'flip') dims = [...event.beforeDims];
        this.animations.push({
          event,
          dims: [...dims],
          board,
          elapsed: 0,
          duration: this.reducedMotion
            ? 0.06
            : event.type === 'flip'
              ? 0.48
              : event.type === 'drop'
                ? this.inArena
                  ? 0.16
                  : 0.2
                : this.inArena
                  ? 0.2
                  : 0.24,
        });
        if (event.type === 'flip') dims = [...event.afterDims];
      }
      if (['lock', 'flip', 'compact', 'clear', 'revive'].includes(event.type)) board = event.after;
      if (event.type === 'revive') this.burst(false);
    }
  }
  // Keep audio, vibration and particles on the visible contact frame. A
  // drop followed by a clear has one impact even in reduced-motion mode.
  feedback(event: MotionEvent) {
    if (event.type === 'drop') {
      if (this.animations[0]?.event.type !== 'clear') {
        this.burst(false);
        this.sound('merge');
      }
    } else if (event.type === 'clear') {
      this.burst(true, this.inArena ? this.hub.match.lane.combo : event.combo);
      this.sound('win');
      if (!this.inArena)
        this.notify(
          event.combo > 1
            ? '连锁 ×' + event.combo + '   +' + event.points
            : '整层消除  +' + event.points,
        );
    }
  }
  private recordClear(result: ReturnType<typeof runResult>) {
    const level = this.level;
    if (level && this.run.status === 'won' && !this.practice)
      this.progress.complete(level.id, { stars: result.stars, secondary: result.elapsedMs });
  }
  settle() {
    if (this.inArena) return;
    checkRun(this.run);
    if (this.run.status !== 'playing' && this.screen === 'playing') {
      const result = runResult(this.run);
      if (!this.practice && !this.settled) {
        this.settled = true;
        this.recordClear(result);
        if (this.store.writable && this.state.score > this.best && this.run.mode === 'endless') {
          this.best = this.state.score;
          try {
            this.vault.setItem('tetracube.best.v1', JSON.stringify(this.best));
          } catch {}
        }
        if (this.hub.club.local && this.level && result.eligible) {
          const id = 'level-' + this.level.id;
          void this.hub.club
            .grant('finish', id, null, requestId())
            .then((data) => {
              if (data?.message?.includes('10')) this.notify('首次通关 · +10 金币');
            })
            .catch((e) => this.hub.error(e));
        }
        const token = this.runToken;
        void this.recorder?.finish().then((receipt) => {
          if (token !== this.runToken || this.disposed) return;
          if (receipt?.accepted) {
            this.notify('成绩已验证');
            if (this.hub.club.online) void this.hub.club.refreshWallet().catch(() => {});
          }
        });
      }
      // Only the result page waits for the animation. Pausing or hiding the
      // game during a clear must not bypass the once-only settlement above.
      if (this.animating) return;
      this.goto('result');
      this.persist();
    }
  }
  askReward(kind: RewardKind) {
    if (this.inArena || (this.practice && this.provider()?.available)) return;
    if (this.animating || this.rewards.pending) return;
    if (kind === 'invert' && this.level && this.state.flipCount >= this.level.maxFlips) {
      this.notify('本关的整舱重排次数已用完');
      return;
    }
    if (kind === 'invert' && !adPolicy(this.provider()).invertNeedsAd) {
      this.command('flip', 'invert');
      this.notify('已使用空间重排：本局仅保存本地成绩');
      return;
    }
    if (
      kind === 'revive' &&
      (!adPolicy(this.provider()).showRevive || this.rewards.used >= REVIVE_LIMIT)
    )
      return;
    this.rewardAttempt++;
    this.rewardWasHidden = false;
    this.rewardKind = kind;
    this.rewardOrigin = this.screen;
    this.goto('reward');
  }
  async watch() {
    if (this.screen !== 'reward' || this.rewards.pending) return;
    const controller = this.rewards,
      kind = this.rewardKind,
      attempt = this.rewardAttempt;
    this.notify('准备广告…');
    this.render();
    const result = await controller.request(kind);
    if (
      this.disposed ||
      controller !== this.rewards ||
      this.screen !== 'reward' ||
      attempt !== this.rewardAttempt
    )
      return;
    if (result.applied) {
      this.run.assisted = true;
      this.run.status = 'playing';
      this.recorder?.invalidate('assisted');
      this.settled = false;
      checkRun(this.run);
      this.consume();
      this.persist();
      this.goto('paused');
      this.notify(kind === 'revive' ? '顶部四层已清理，原方块已返回' : '方舱已颠倒，点击继续游戏');
    } else {
      this.goto(
        this.rewardWasHidden && this.rewardOrigin === 'playing' ? 'paused' : this.rewardOrigin,
      );
      this.notify(
        result.status === 'dismissed'
          ? '未完整观看，本次未获得奖励'
          : result.status === 'unavailable'
            ? '暂时没有可用广告，请稍后再试'
            : '广告未完成，本次未获得奖励',
      );
    }
  }
  activate(id: string) {
    if (this.hidden || (this.hub.busy && this.screen === 'hub')) return;
    this.ui.released = id;
    this.ui.releasedAt = this.reducedMotion ? -1 : this.time;
    id = ({ 'home-result': 'home', 'back-help': 'back' } as Record<string, string>)[id] || id;
    this.toast = '';
    if (id === 'dismiss-notice') return;
    if (!this.unlockedAudio) {
      this.unlockedAudio = true;
      this.backgroundMusic();
    }
    if (
      this.screen !== 'playing' ||
      !/^(rotate-|nudge-[01]-|drop$|hold$|left$|right$|storm$)/.test(id)
    )
      this.sound();
    this.hub.closeTip(id);
    if (id.startsWith('dev:')) return this.devAction(id.slice(4));
    if (this.screen === 'help' && this.hub.manual === 1 && this.pages.demoAction(id)) return;
    if (id === 'start') return this.begin();
    if (id === 'restart') return this.begin(this.practice, this.run.mode, this.run.levelId);
    if (id === 'levels') {
      if (this.practice && this.screen === 'result') this.transient = true;
      this.goto('levels');
      return;
    }
    if (id === 'next-level' && this.level) {
      const next = LEVELS[this.level.index + 1];
      if (next) return this.begin(this.practice, 'campaign', next.id);
      this.goto('levels');
      return;
    }
    if (id.startsWith('level-')) return this.begin(this.transient, 'campaign', id.slice(6));
    if (id === 'chapter-prev' || id === 'chapter-next') {
      this.chapter = Math.max(
        0,
        Math.min(CHAPTERS.length - 1, this.chapter + (id === 'chapter-next' ? 1 : -1)),
      );
      return;
    }
    if (id === 'ranking') {
      this.goto('ranking');
      void this.loadRanking();
      return;
    }
    if (
      [
        'rank-campaign',
        'rank-endless',
        'rank-level-score',
        'rank-level-time',
        'rank-points',
        'rank-win-rate',
      ].includes(id)
    ) {
      this.rankBoard = id.slice(5);
      void this.loadRanking();
      return;
    }
    if (id === 'rank-refresh') {
      void this.loadRanking();
      return;
    }
    if (id === 'settings') {
      this.returnScreen = this.screen;
      this.goto('settings');
      return;
    }
    if (id === 'nudge-open') {
      this.drawer = this.drawer === 'nudge' ? '' : 'nudge';
      this.mode = 'move';
      this.clearInput();
      return;
    }
    if (id === 'view-open' || id === 'layer-open' || id === 'more-open') {
      if (this.screen !== 'playing') return;
      const drawer = id === 'view-open' ? 'view' : id === 'layer-open' ? 'layer' : 'more';
      this.clearInput();
      this.drawer = this.drawer === drawer ? '' : drawer;
      this.render();
      return;
    }
    if (id === 'reverse') {
      this.reverse = !this.reverse;
      return;
    }
    if (id === 'zoom-in' || id === 'zoom-out') {
      this.ui.projection.magnify(id === 'zoom-in' ? 1.2 : 1 / 1.2);
      return;
    }
    if (id === 'fit') {
      this.ui.projection.resetZoom();
      return;
    }
    if (id === 'layer-down' || id === 'layer-up') {
      const current =
        this.selectedLayer < 0
          ? Math.min(...this.state.ghost().map((c) => c[2]), this.state.dims[2] - 1)
          : this.selectedLayer;
      this.selectedLayer = Math.max(
        0,
        Math.min(this.state.dims[2] - 1, current + (id === 'layer-up' ? 1 : -1)),
      );
      return;
    }
    if (id === 'layer-slice') {
      this.layerSlice = !this.layerSlice;
      return;
    }
    if (id === 'layer-auto') {
      this.selectedLayer = -1;
      this.layerSlice = false;
      return;
    }
    if (id === 'finish-run' && !this.inArena) {
      this.goto('playing');
      this.command('end');
      return;
    }
    if (id === 'continue') {
      this.goto(this.animating || this.run.status === 'playing' ? 'playing' : 'result');
      return;
    }
    if (id === 'pause') {
      this.persist();
      this.goto('paused');
      return;
    }
    if (id === 'resume') {
      if (this.inArena) {
        if (this.hub.match.live) this.goto('playing');
        return;
      }
      this.goto(this.animating || this.run.status === 'playing' ? 'playing' : 'result');
      return;
    }
    if (id === 'home') {
      if (this.inArena) return;
      if (this.screen === 'connecting') {
        this.runToken++;
        this.recorder?.invalidate();
      }
      this.rankToken++;
      this.cancelReward();
      this.persist();
      this.goto('home');
      return;
    }
    if (id === 'help') {
      this.pages.resetDemo();
      this.hub.manual = 0;
      this.returnScreen = this.screen;
      this.goto('help');
      return;
    }
    if (id === 'back') {
      this.goto(this.returnScreen);
      return;
    }
    if (
      [
        'sound',
        'music',
        'motion',
        'vibrate',
        'sensitivity',
        'hints',
        'decorations',
        'reset-hints',
      ].includes(id)
    ) {
      if (id === 'sound') this.soundEnabled = !this.soundEnabled;
      if (id === 'music') this.musicEnabled = !this.musicEnabled;
      if (id === 'motion') this.reducedMotion = !this.reducedMotion;
      if (id === 'decorations') this.decorations = !this.decorations;
      if (id === 'vibrate') this.vibration = !this.vibration;
      if (id === 'sensitivity')
        this.sensitivity = this.sensitivity === 1 ? 1.35 : this.sensitivity === 1.35 ? 0.7 : 1;
      if (id === 'hints') this.hints = !this.hints;
      if (id === 'reset-hints') {
        this.hints = true;
        this.hub.club.resetGuide();
        this.notify('新手引导已重置');
      }
      this.settingsChanged();
      return;
    }
    if (id === 'cancel') {
      this.cancelReward();
      this.goto(this.rewardOrigin);
      return;
    }
    if (id === 'watch') {
      void this.watch();
      return;
    }
    if (id === 'invert') {
      this.askReward('invert');
      return;
    }
    if (id === 'revive') {
      this.askReward('revive');
      return;
    }
    if (id === 'retry-assets') {
      this.ui.load();
      return;
    }
    if (id.startsWith('view-')) {
      this.viewName = id.slice(5);
      this.ui.projection.setView(this.viewName);
      return;
    }
    if (id === 'move' || id === 'observe' || id === 'pan') {
      this.clearInput();
      this.mode = id;
      return;
    }
    if (id.startsWith('rotate-')) {
      const [, plane, sign] = id.split('-');
      this.command('rotate', plane, sign === 'minus' ? -1 : 1);
      return;
    }
    if (id === 'left' || id === 'right') {
      this.command('flip', id);
      return;
    }
    if (id === 'drop' || id === 'hold') return this.command(id);
    if (id.startsWith('nudge-')) {
      this.mode = 'move';
      const [, a, d] = id.split('-');
      this.command('move', Number(a), d === 'p' ? 1 : -1);
      return;
    }
    void this.hub.activate(id).catch((e) => this.hub.error(e));
  }
  point(event: EventTouch | EventMouse) {
    const p = event.getUILocation();
    return { x: p.x, y: this.ui.h - p.y };
  }
  pressStart(id: number, x: number, y: number) {
    if (this.press || this.hidden) return;
    this.ui.projection.stopOrbit();
    const hit = this.ui.at(x, y);
    const r = this.layout().scene;
    if (!hit && (this.screen !== 'playing' || x < r.x || y < r.y || x > r.x + r.w || y > r.y + r.h))
      return;
    this.press = {
      id,
      control: hit?.id || '',
      x,
      y,
      originX: x,
      originY: y,
      anchor: this.state.active?.pos.slice() || [0, 0, 0],
      dx: 0,
      dy: 0,
      moved: false,
      movedAt: this.time,
    };
    this.ui.pressed = hit?.id || '';
  }
  pressMove(id: number, x: number, y: number) {
    const p = this.press;
    if (!p || id !== p.id) return;
    const dx = x - p.x,
      dy = y - p.y;
    p.x = x;
    p.y = y;
    // A thumb can drift on release. pressEnd still requires the same button.
    const slop = p.control === 'next-level' ? 16 : 8;
    p.moved ||= Math.hypot(x - p.originX, y - p.originY) > slop;
    if (p.control) {
      if (this.ui.at(x, y)?.id !== p.control) this.ui.pressed = '';
      return;
    }
    if (this.screen !== 'playing' || this.hidden) return;
    if (this.mode === 'observe') {
      this.ui.projection.orbit(dx, dy, this.time - p.movedAt);
      p.movedAt = this.time;
      if (this.reducedMotion) this.ui.projection.stopOrbit();
      this.viewName = 'free';
      return;
    }
    if (this.mode === 'pan') {
      this.ui.projection.shiftView(dx, dy);
      return;
    }
    if (this.animating) return;
    const delta = this.ui.projection.planeDelta(dx, dy, p.anchor);
    p.dx += delta.x * this.sensitivity;
    p.dy += delta.y * this.sensitivity;
    for (const [axis, field] of [
      [0, 'dx'],
      [1, 'dy'],
    ] as const) {
      let limit = 8;
      while (Math.abs(p[field]) >= 0.7 && limit-- > 0) {
        const sign = Math.sign(p[field]);
        this.command('move', axis, sign);
        p[field] -= sign;
      }
    }
  }
  pressEnd(id: number, x: number, y: number) {
    const p = this.press;
    if (!p || p.id !== id) return;
    this.press = null;
    this.ui.pressed = '';
    if (p.control || this.time - p.movedAt > 0.08) this.ui.projection.stopOrbit();
    if (p.control && !p.moved && this.ui.at(x, y)?.id === p.control) this.activate(p.control);
  }
  gestureState() {
    const points = Array.from(this.touchPoints.values());
    if (points.length !== 2) return null;
    return {
      x: (points[0].x + points[1].x) / 2,
      y: (points[0].y + points[1].y) / 2,
      distance: Math.hypot(points[0].x - points[1].x, points[0].y - points[1].y),
    };
  }
  touchStart(e: EventTouch) {
    const id = e.getID();
    if (id === null) return;
    this.lastTouch = this.time;
    const p = this.point(e);
    const wasBlocked = this.multiBlocked;
    this.touches.add(id);
    this.touchPoints.set(id, p);
    if (this.touches.size > 1) {
      this.press = null;
      this.ui.pressed = '';
      this.ui.projection.stopOrbit();
      this.multiBlocked = true;
      const r = this.layout().scene;
      this.gesture =
        !wasBlocked &&
        this.touches.size === 2 &&
        this.screen === 'playing' &&
        Array.from(this.touchPoints.values()).every(
          (v) => v.x >= r.x && v.x <= r.x + r.w && v.y >= r.y && v.y <= r.y + r.h,
        )
          ? this.gestureState()
          : null;
      return;
    }
    if (!this.multiBlocked) this.pressStart(id, p.x, p.y);
  }
  touchMove(e: EventTouch) {
    const id = e.getID();
    if (id === null || !this.touches.has(id)) return;
    const p = this.point(e);
    this.touchPoints.set(id, p);
    if (this.gesture && this.touches.size === 2 && this.screen === 'playing') {
      const next = this.gestureState()!,
        r = this.layout().scene;
      if (this.gesture.distance > 4 && next.distance > 4)
        this.ui.projection.magnify(
          next.distance / this.gesture.distance,
          { x: this.gesture.x - r.x, y: this.gesture.y - r.y },
          { x: next.x - r.x, y: next.y - r.y },
        );
      this.gesture = next;
      return;
    }
    if (this.touches.size === 1 && !this.multiBlocked) this.pressMove(id, p.x, p.y);
  }
  touchEnd(e: EventTouch) {
    const id = e.getID();
    if (id === null) return;
    const p = this.point(e);
    if (!this.multiBlocked) this.pressEnd(id, p.x, p.y);
    this.touches.delete(id);
    this.touchPoints.delete(id);
    this.gesture = null;
    if (!this.touches.size) this.multiBlocked = false;
  }
  touchCancel(e: EventTouch) {
    const id = e.getID();
    if (id !== null) {
      this.touches.delete(id);
      this.touchPoints.delete(id);
    }
    this.press = null;
    this.gesture = null;
    this.multiBlocked = this.touches.size > 0;
    this.ui.pressed = '';
    this.ui.projection.stopOrbit();
  }
  mouseWheel(e: EventMouse) {
    if (this.screen !== 'playing' || this.hidden) return;
    const q = this.point(e),
      r = this.layout().scene;
    if (q.x < r.x || q.x > r.x + r.w || q.y < r.y || q.y > r.y + r.h) return;
    this.ui.projection.magnify(Math.exp(Math.max(-0.25, Math.min(0.25, e.getScrollY() * 0.001))), {
      x: q.x - r.x,
      y: q.y - r.y,
    });
  }
  mouseDown(e: EventMouse) {
    if (this.time - this.lastTouch < 0.6 || e.getButton() !== 0) return;
    const p = this.point(e);
    this.pressStart(-1, p.x, p.y);
  }
  mouseMove(e: EventMouse) {
    const p = this.point(e);
    this.pressMove(-1, p.x, p.y);
  }
  mouseUp(e: EventMouse) {
    const p = this.point(e);
    this.pressEnd(-1, p.x, p.y);
  }
  keyDown(e: EventKeyboard) {
    if (this.hub.confirm) {
      if (e.keyCode === KeyCode.ESCAPE && !this.hub.busy) this.hub.confirm = '';
      return;
    }
    if (browser && document.getElementById('orbit-field')) return;
    if (e.keyCode === KeyCode.SHIFT_LEFT || e.keyCode === KeyCode.SHIFT_RIGHT) {
      this.shift = true;
      return;
    }
    if (e.keyCode === KeyCode.ESCAPE || e.keyCode === KeyCode.KEY_P) {
      if (this.screen === 'playing') this.activate('pause');
      else if (this.screen === 'paused') this.activate('resume');
      return;
    }
    if (this.screen !== 'playing') return;
    if (e.keyCode === KeyCode.SPACE) {
      this.command('drop');
      return;
    }
    if (e.keyCode === KeyCode.KEY_C) {
      this.command('hold');
      return;
    }
    if (e.keyCode === KeyCode.KEY_G) {
      this.askReward('invert');
      return;
    }
    const plane = (
      { [KeyCode.KEY_Q]: 'XY', [KeyCode.KEY_E]: 'XZ', [KeyCode.KEY_R]: 'YZ' } as Record<
        number,
        string
      >
    )[e.keyCode];
    if (plane) {
      this.command('rotate', plane, this.shift ? -1 : 1);
      return;
    }
    const move = (
      {
        [KeyCode.ARROW_LEFT]: [-1, 0],
        [KeyCode.ARROW_RIGHT]: [1, 0],
        [KeyCode.ARROW_UP]: [0, -1],
        [KeyCode.ARROW_DOWN]: [0, 1],
        [KeyCode.KEY_A]: [-1, 0],
        [KeyCode.KEY_D]: [1, 0],
        [KeyCode.KEY_W]: [0, -1],
        [KeyCode.KEY_S]: [0, 1],
      } as Record<number, number[]>
    )[e.keyCode];
    if (move) {
      const delta = this.ui.projection.planeDelta(
        move[0] * 24,
        move[1] * 24,
        this.state.active?.pos,
      );
      const axis = Math.abs(delta.x) > Math.abs(delta.y) ? 0 : 1;
      const direction = Math.sign(axis === 0 ? delta.x : delta.y);
      if (direction) this.command('move', axis, direction);
    }
  }
  keyUp(e: EventKeyboard) {
    if (e.keyCode === KeyCode.SHIFT_LEFT || e.keyCode === KeyCode.SHIFT_RIGHT) this.shift = false;
  }
  layout() {
    const u = this.ui,
      s = this.safe,
      land = u.w > u.h * 1.15;
    const m = land && u.h < 390 ? 6 : 10;
    const x = s.left + m,
      y = s.top + m,
      w = u.w - s.left - s.right - m * 2,
      h = u.h - s.top - s.bottom - m * 2;
    const spacious = land && h >= 472;
    const cw = land
        ? Math.min(spacious ? 460 : 385, Math.max(244, w * (spacious ? 0.407 : 0.433)))
        : Math.min(535, w),
      cx = land ? x + w - cw : x + (w - cw) / 2;
    const ch = spacious
      ? Math.min(264, Math.max(198, h * 0.346))
      : land
        ? Math.min(187, Math.max(144, h - 162))
        : Math.min(218, Math.max(156, h * 0.247));
    const preview = spacious ? Math.min(92, h * 0.124) : 41;
    const below = land && !spacious;
    const controls: Rect = { x: cx, y: below ? y + 47 : y + h - ch, w: cw, h: ch };
    const dh = this.drawer ? (this.drawer === 'layer' ? 145 : 106) : 0;
    const drawer: Rect = {
      x: cx,
      y: below ? controls.y + ch + 6 : controls.y - dh - 6,
      w: cw,
      h: below ? Math.min(dh, y + h - controls.y - ch - 6) : dh,
    };
    const padY = y + preview + 9;
    const pad: Rect | null = spacious
      ? { x: cx, y: padY, w: cw, h: (this.drawer ? drawer.y : controls.y) - 9 - padY }
      : null;
    const top = land ? 48 : h < 675 ? 92 : 110;
    const hintH = this.inArena || this.hints || this.practice || this.run.assisted ? 44 : 6;
    const cap = land ? y + h - hintH : (this.drawer ? drawer.y : controls.y) - hintH;
    const scene: Rect = {
      x: land ? x : cx,
      y: y + top,
      w: land ? w - cw - 10 : cw,
      h: Math.max(60, cap - y - top),
    };
    return { land, x, y, w, h, scene, controls, drawer, preview, pad };
  }
  render() {
    if (!this.initialized || this.disposed) return;
    const u = this.ui,
      l = this.layout(),
      hub = this.hub;
    u.begin();
    u.notice = this.time < this.toastUntil ? this.toast : '';
    u.clock = this.reducedMotion ? 0 : this.time;
    u.outfit = hub.outfit;
    hub.guide = '';
    u.interference = !!(
      this.inArena &&
      hub.match.lane &&
      hub.match.lane.storm > hub.match.state.ms
    );
    u.background(this.screen === 'home' || this.screen === 'levels' || this.screen === 'hub');
    if (!u.ready) {
      u.star(u.w / 2, u.h / 2 - 32, 18, C.amber);
      u.text('loading', u.error || '正在点亮星空…', u.w / 2, u.h / 2 + 12, 18, u.w - 30);
      if (u.error) u.button('retry-assets', '重新加载', u.w / 2 - 80, u.h / 2 + 48, 160);
      u.end();
      return;
    }
    if (!this.ready) {
      this.ready = true;
      if (browser) {
        document.body.dataset.tetracubeReady = 'true';
        document.getElementById('tetracube-loading')?.remove();
      }
    }
    const playing = this.screen === 'playing';
    if (playing) {
      this.playfield(l.scene);
      this.hud.draw(l);
    } else this.pages.draw(l);
    this.hud.effects(l);
    if (u.notice && this.screen !== 'connecting') {
      const tw = Math.min(playing ? l.scene.w : l.w - 4, Math.max(145, u.notice.length * 15 + 40));
      const cx = playing ? l.scene.x + l.scene.w / 2 : l.x + l.w / 2;
      const cy = playing ? l.scene.y + 23 : l.y + l.h * 0.33;
      u.panel(cx - tw / 2, cy - 18, tw, 36, '#0c164afc', '#6f9fea', 18, 7);
      u.text('toast', u.notice, cx, cy, 14, tw - 18, C.text, 8, 34);
    }
    const duration = this.reducedMotion ? 0 : 0.26;
    const progress = duration ? (this.time - this.pageStart) / duration : 1;
    u.animate(progress, playing ? 'dissolve' : u.outfit['转场'] || 'lift', this.backwards);
    u.end();
    this.accessible();
  }
  playfield(scene: Rect) {
    const u = this.ui;
    let dims = this.state.dims,
      board = this.state.board,
      active = this.state.cells(),
      ghost = this.state.ghost(),
      flip = null;
    let activeTurn: Turn | null = null;
    const a = this.animations[0];
    if (a) {
      const e = a.event,
        t = Math.min(1, a.elapsed / a.duration),
        ease = t * t * (3 - 2 * t);
      active = [];
      ghost = [];
      dims = a.dims;
      if (e.type === 'flip') {
        board = e.before;
        flip = { axis: e.axis, angle: e.angle * ease };
      } else if (e.type === 'drop') {
        board = a.board;
        active = e.from.map((v, i) => v.map((n, k) => n + (e.to[i][k] - n) * ease));
      } else if (e.type === 'compact') {
        const start = new Map(e.before.map((c) => [c.id, c]));
        board = e.after.map((c) => {
          const b = start.get(c.id) || c;
          return {
            ...c,
            x: b.x + (c.x - b.x) * ease,
            y: b.y + (c.y - b.y) * ease,
            z: b.z + (c.z - b.z) * t * t,
          };
        });
      } else {
        const removed = new Set(e.removed.map((c) => c.id));
        board = e.before.map((c) =>
          removed.has(c.id) ? { ...c, scale: 1 - t, color: t < 0.3 ? '#e6fff5' : c.color } : c,
        );
      }
    } else if (this.motions.length) {
      const motion = this.motions[0];
      const pose = piecePose(motion.event, motion.elapsed / motion.duration);
      active = pose.cells;
      activeTurn = pose.rotation;
    }
    u.world(
      scene,
      dims,
      board,
      active,
      a?.event.piece?.color || this.state.active?.color || C.amber,
      ghost,
      flip,
      activeTurn,
      this.selectedLayer < 0
        ? Math.max(0, Math.min(...ghost.map((c) => c[2]), dims[2] - 1))
        : Math.min(this.selectedLayer, dims[2] - 1),
      this.layerSlice,
    );
  }
  accessible() {
    if (!this.accessibility) return;
    const key = JSON.stringify(this.ui.controls.map((c) => [c.id, c.label, c.disabled]));
    if (key === this.accessibilityKey) return;
    this.accessibilityKey = key;
    this.accessibility.replaceChildren();
    for (const control of this.ui.controls) {
      const b = document.createElement('button');
      b.textContent = control.label;
      b.setAttribute('aria-label', control.label);
      b.disabled = control.disabled;
      b.addEventListener('click', () => this.activate(control.id));
      this.accessibility.append(b);
    }
  }
  snapshot() {
    return {
      engine: VERSION,
      page: this.screen === 'hub' ? this.hub.page : this.screen,
      toast: this.time < this.toastUntil ? this.toast : '',
      rankCount: this.rankRows.length,
      myRank: this.rankMe?.rank,
      hint: this.hub.guide,
      onTarget: this.ui.onTarget,
      settings: {
        vibration: this.vibration,
        music: this.musicEnabled,
        sound: this.soundEnabled,
        hints: this.hints,
        decorations: this.decorations,
        reducedMotion: this.reducedMotion,
        sensitivity: this.sensitivity,
      },
      online: this.hub.club.online,
      local: this.hub.club.local,
      busy: this.hub.busy,
      balance: this.hub.club.available ? this.hub.club.wallet.balance : null,
      owned: [...this.hub.club.wallet.owned],
      equipped: { ...this.ui.outfit },
      guide: this.hub.guide,
      demo: this.screen === 'help' && this.hub.manual === 1 ? this.pages.demo : undefined,
      supplies: [...((this.run as any).supplies || [])],
      slow: Math.max(0, ((this.run as any).slowUntil || 0) - this.run.ticks),
      particles: this.time - this.burstAt < 0.55,
      room: this.hub.match.room
        ? {
            code: this.hub.match.room.code,
            mode: this.hub.match.room.mode,
            status: this.hub.match.room.status,
            seat: this.hub.match.seat,
            players: this.hub.match.room.players.length,
            ready: this.hub.match.room.players.map((p: any) => p.ready),
            role: this.hub.match.role,
            turn: this.hub.match.lane?.turn,
            stars: this.hub.match.state?.lanes.map((v: any) => v.stars),
            ms: this.hub.match.state?.ms,
            countdown: this.hub.match.remaining,
            synced: !this.hub.match.lost,
            seq: this.hub.match.room.seq,
            local: this.hub.match.local,
            seed: this.hub.match.state?.seed,
            winner: this.hub.match.state?.winner,
            team: this.hub.match.team,
            charge: this.hub.match.lane?.charge,
            storm: this.ui.interference,
            emote: this.time < this.hub.emoteEnd ? this.hub.emote : -1,
            harmony: this.hub.match.lane?.harmony,
          }
        : null,
      ready: this.ready,
      dev: this.development,
      events: this.devLog.slice(),
      screen: this.screen,
      drawer: this.drawer,
      game: this.state.getSnapshot(),
      controls: this.ui?.controls.map((c) => ({ ...c })) || [],
      viewport: { width: this.ui?.w, height: this.ui?.h, coordinateSpace: 'css-px' },
      scene: this.ui ? this.layout().scene : null,
      gesture: {
        fingers: Array.from(this.touches),
        points: Array.from(this.touchPoints.values()),
        blocked: this.multiBlocked,
        pinch: this.gesture && { ...this.gesture },
      },
      animating: this.animating,
      motions: this.motions.length,
      visualPiece: this.motions.length
        ? piecePose(this.motions[0].event, this.motions[0].elapsed / this.motions[0].duration)
        : { cells: this.state.cells(), rotation: null },
      orbitVelocity: this.ui ? { ...this.ui.projection.velocity } : null,
      revivesUsed: this.rewards?.used || 0,
      adsAvailable: adPolicy(this.provider()).invertNeedsAd,
      rewardPending: this.rewards?.pending || false,
      inputMode: this.mode,
      view: this.viewName,
      camera: this.ui ? { ...this.ui.projection.camera } : null,
      zoom: this.ui?.projection.zoom,
      pan: this.ui ? { ...this.ui.projection.pan } : null,
      mode: this.run.mode,
      levelId: this.run.levelId,
      runStatus: this.run.status,
      steps: this.run.steps,
      elapsedMs: runResult(this.run).elapsedMs,
      selectedLayer: this.selectedLayer,
      layerSlice: this.layerSlice,
      recordStatus: this.recordStatus,
      assisted: this.run.assisted,
      rankState: this.rankState,
      progress: this.progress?.levels,
      containerCorners: this.ui?.projection._corners() || [],
      hidden: this.hidden,
      practice: this.practice,
      tutorialStep: this.tutorialStep,
      saveWritable: this.store?.writable,
    };
  }
  fixture(kind: string) {
    if (!this.development || this.hub.match.room || ['connecting', 'reward'].includes(this.screen))
      return;
    this.begin(true);
    const snapshot = this.state.getSnapshot();
    snapshot.active = null;
    snapshot.pending = this.state.next[0];
    snapshot.status = 'danger';
    snapshot.board = [];
    const z = kind === 'danger' ? 17 : 0;
    for (let layer = z; layer < (kind === 'danger' ? 18 : 2); layer++)
      for (let x = 0; x < 8; x++)
        for (let y = 0; y < 8; y++)
          snapshot.board.push({ id: snapshot.board.length + 1, x, y, z: layer, color: '#92b5ff' });
    snapshot.serial = snapshot.board.length;
    this.state.restore(snapshot);
    this.run.status = kind === 'danger' ? 'lost' : 'playing';
    this.setupRewards();
    this.animations = [];
    this.goto(kind === 'danger' ? 'result' : 'playing');
    if (kind === 'chain') {
      this.state.flipContainer('invert');
      this.consume();
    }
  }
  update(dt: number) {
    this.time += Math.min(dt, 0.1);
    if (!this.initialized || this.disposed) return;
    const m = this.hub.match;
    if (!this.hidden) {
      this.hub.update();
      if (m.room && (!m.local || this.screen === 'playing')) {
        m.tick(Math.max(0, dt * 1000));
        if (m.live) this.syncArena();
      }
    }
    if (!this.hidden && this.screen === 'playing') {
      if (this.mode === 'observe' && !this.press && !this.reducedMotion)
        this.ui.projection.coast(Math.min(dt, 0.05));
      if (this.animations.length) {
        const a = this.animations[0];
        if (a.elapsed === 0 && a.event.type === 'clear') this.feedback(a.event);
        a.elapsed += Math.min(dt, 0.05);
        if (a.elapsed >= a.duration) {
          this.animations.shift();
          if (a.event.type === 'drop') this.feedback(a.event);
          this.settle();
        }
      } else {
        // Catch up rapid taps in order, so successive quarter-turns never reverse direction.
        let remaining = Math.min(dt, 0.05) * Math.max(1, this.motions.length);
        while (this.motions.length && remaining > 0) {
          const motion = this.motions[0];
          const step = Math.min(remaining, motion.duration - motion.elapsed);
          motion.elapsed += step;
          remaining -= step;
          if (motion.elapsed >= motion.duration) this.motions.shift();
        }
        if (this.inArena) {
          this.render();
          return;
        }
        this.fall += Math.min(dt, 0.05) * 120 * (this.practice ? this.devSpeed : 1);
        const ticks = Math.floor(this.fall);
        this.fall -= ticks;
        const falling =
          this.run.fallTicks + ticks >= Math.ceil((this.state.fallInterval * 120) / 1000);
        const before = falling ? this.state.board.map((c) => ({ ...c })) : null,
          dims = [...this.state.dims];
        let applied = 0;
        for (let i = 0; i < ticks && this.run.status === 'playing'; i++) {
          advanceTicks(this.run, 1);
          applied++;
        }
        if (applied) this.recorder?.record({}, applied);
        if (before) {
          this.consume(dims, before);
          this.persist();
        }
        this.settle();
      }
    }
    this.render();
  }
  onDestroy() {
    this.disposed = true;
    if (!this.initialized) return;
    this.hub.match.reset();
    this.music.stop();
    this.runToken++;
    this.rankToken++;
    this.recorder?.invalidate();
    this.official?.recorder?.invalidate();
    this.persist();
    this.cancelReward();
    this.rewards?.dispose();
    this.clearInput();
    this.audio?.stop();
    input.off(Input.EventType.TOUCH_START, this.touchStart, this);
    input.off(Input.EventType.TOUCH_MOVE, this.touchMove, this);
    input.off(Input.EventType.TOUCH_END, this.touchEnd, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.touchCancel, this);
    input.off(Input.EventType.MOUSE_DOWN, this.mouseDown, this);
    input.off(Input.EventType.MOUSE_MOVE, this.mouseMove, this);
    input.off(Input.EventType.MOUSE_UP, this.mouseUp, this);
    input.off(Input.EventType.MOUSE_WHEEL, this.mouseWheel, this);
    input.off(Input.EventType.KEY_DOWN, this.keyDown, this);
    input.off(Input.EventType.KEY_UP, this.keyUp, this);
    game.off(CocosGame.EVENT_HIDE, this.suspend, this);
    game.off(CocosGame.EVENT_SHOW, this.resumeVisibility, this);
    view.off('canvas-resize', this.resize, this);
    if (browser) {
      window.removeEventListener('resize', this.tapResize);
      window.removeEventListener('blur', this.blur);
      window.removeEventListener('pagehide', this.exit);
      document.removeEventListener('visibilitychange', this.visibility);
      delete platform.__tetracube;
      delete document.body.dataset.tetracubeReady;
      this.accessibility?.remove();
    }
    this.unregister.forEach((fn) => fn());
    this.ui.dispose();
    for (const name of Object.keys(this.clips)) resources.release('audio/' + name, AudioClip);
  }
}
