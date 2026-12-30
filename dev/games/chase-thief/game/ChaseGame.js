import * as cc from '../vendor/cocos/cc.js';
import { World } from './World.js';
import { Hud } from './Hud.js';
import {
  createRun,
  act,
  updateRun,
  advanceSteps,
  pauseRun,
  resumeRun,
  drainEvents,
  markPractice,
  rewardProtection,
} from './core/simulation.js';
                                                              
import { loadProgress, recordRun, SAVE_KEY, LEGACY_KEY } from './core/progress.js';
import { sampleRoute, DISTRICTS, DISTRICT_NAMES } from './core/route.js';
import { CASES } from './core/cases.js';
import { compare, pilot } from './core/race.js';
import { Archive } from './Archive.js';
import { Harbor, active, reason } from './Harbor.js';
                                       
import { Duel } from './Duel.js';
import { menuAction, preparePage } from './Menus.js';

const host = globalThis       ;
                          
              
                        
                        
                     
                     
                                      
                              
                   
  
export async function loadAssets(web = false)                      {
  function load(name        , type     , extension        )               {
    return new Promise((resolve, reject) => {
      const done = (e, a) => (e ? reject(e) : resolve(a));
      if (web) cc.assetManager.loadRemote('art/' + name + extension, { ext: extension }, done);
      else cc.resources.load('art/' + name, type, done);
    });
  }
  const files = {
    harbor: '.jpg',
    chart: '.jpg',
    nautical: '.png',
    icons: '.png',
    title: '.png',
    streets: '.jpg',
    panels: '.jpg',
    outfits: '.png',
  };
  const cues = [
    'step',
    'jump',
    'slide',
    'coin',
    'hit',
    'click',
    'turn',
    'dash',
    'charge',
    'chime',
    'win',
    'lose',
    'plaza',
    'pursuit',
  ];
  const audio                      = {};
  const loadAudio = () =>
    Promise.all(
      cues.map(async (key) => {
        try {
          audio[key] = await load(key, cc.AudioClip, ['plaza', 'pursuit'].includes(key) ? '.mp3' : '.wav');
        } catch {
          // A missing cue should not prevent racing.
        }
      }),
    );
  const [models, image, sky, portImage, stone, pics, archive] = await Promise.all([
    load('city-models', cc.JsonAsset, '.json'),
    ...['walls', 'horizon', 'port', 'quay'].map((key) =>
      load(web ? key : key + '/texture', web ? cc.ImageAsset : cc.Texture2D, '.jpg'),
    ),
    Promise.all(
      Object.entries(files).map(async ([key, ext]) => {
        const im = await load(key, cc.ImageAsset, ext);
        return [key, im.data || im];
      }),
    ),
    new Archive().open(),
    web ? undefined : loadAudio(),
  ]);
  // Let the first interactive frame and the service connection proceed on slow audio downloads.
  if (web) void loadAudio();
  const texture = (asset     ) => {
    const t               = web ? new cc.Texture2D() : asset;
    if (web) t.image = asset;
    t.setFilters(cc.Texture2D.Filter.LINEAR, cc.Texture2D.Filter.LINEAR);
    return t;
  };
  return {
    models: models.json || models,
    facades: texture(image),
    horizon: texture(sky),
    port: texture(portImage),
    quay: texture(stone),
    audio,
    images: Object.fromEntries(pics),
    archive,
  };
}

export class ChaseGame {
  scene          ;
  world       ;
  hud     ;
  assets            ;
  run     ;
  progress     ;
  harbor        ;
  screen = 'home';
  page      = { id: 'home', tab: 0, index: 0 };
  stack        = [];
  origin      = null;
  direction = 1;
  entered = 0;
  ready = false;
  manual = false;
  disposed = false;
  rewardToken = 0;
  rewardPending = false;
  rewardPort      = null;
  rewardMessage = '';
  rewardUntil = 0;
  activeTouch                = null;
  startPoint      = null;
  pressed      = null;
  inputCount = 0;
  resultNewRecord = false;
  toast = '';
  toastTime = 0;
  lastFoot = 0;
  ambient = 0;
  sound                ;
  music                ;
  track = '';
  removers                    = [];
  width = 390;
  height = 844;
  legacyLink = false;
  buildKind = 'official-engine-source-web';
  selected = 1;
  trial      = null;
  log             = null;
  queued           = [];
  race = ''; // solo, coach, handoff, online
  rival             = null;
  first             = null;
  firstInputs             = [];
  duel              = null;
  countdown = 0;
  finishTime = -1;
  verdict = 0;
  skill = 1;
  feedback        = [];
  spin      = null;
  guide = '';
  lock = '';
  lockedAt = 0;
  ticket = 0;
  hidden = false;
  connection                       = null;
  lastFrame = 0;
  constructor(scene          , assets            ) {
    this.scene = scene;
    this.assets = assets;
    let raw = assets.archive.getItem(SAVE_KEY),
      legacy = null;
    try {
      if (!raw) raw = cc.sys.localStorage.getItem(SAVE_KEY);
      if (!raw) legacy = cc.sys.localStorage.getItem(LEGACY_KEY);
    } catch {}
    this.progress = loadProgress(raw, legacy);
    if (raw === null && host.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
      this.progress.reducedMotion = true;
    this.run = createRun({ seed: 4729, departure: this.progress.selected });
    pauseRun(this.run);
    this.harbor = new Harbor(assets.archive, () => {
      if (this.hud) this.hud.key = '';
    });
    this.selected = this.harbor.unlocked;
    this.world = new World(
      scene,
      assets.models,
      assets.facades,
      assets.horizon,
      assets.port,
      assets.quay,
    );
    this.hud = new Hud(scene, assets.images);
    const effects = new cc.Node('晴港 · 动作音效'),
      bg = new cc.Node('晴港 · 乐队');
    scene.addChild(effects);
    scene.addChild(bg);
    this.sound = effects.addComponent(cc.AudioSource);
    this.music = bg.addComponent(cc.AudioSource);
    this.music.loop = true;
    this.music.playOnAwake = false;
    try {
      this.legacyLink = new URL(host.location.href).searchParams.has('chaseChallenge');
    } catch {}
    this.installInput();
    this.resize();
    this.ready = true;
    this.syncHost();
    void this.connect().catch(() => {});
    host.__chase = { snapshot: () => this.snapshot() };
    if (host.SmallGamesDev?.isEnabled()) this.developer();
  }
  developer() {
    const safe = () => !this.duel && !this.race;
    const invalidate = () => {
      markPractice(this.run);
      this.harbor.cancel(this.log);
      this.log = null;
    };
    host.__chaseDev = {
      snapshot: () => this.snapshot(true),
      setManual: (v         ) => {
        if (!safe()) return;
        this.manual = !!v;
        invalidate();
      },
      advance: (s        ) => {
        if (!safe() || !Number.isFinite(s)) return;
        invalidate();
        if (this.screen === 'running') {
          updateRun(this.run, Math.min(120, Math.max(0, s)));
          this.afterStep();
        }
      },
      invincible: (v         ) => {
        if (safe()) {
          invalidate();
          this.run.invincible = !!v;
        }
      },
      jumpTo: (s        ) => {
        if (!safe() || !Number.isFinite(s) || s < 0) return;
        invalidate();
        this.run.invincible = true;
        updateRun(this.run, Math.max(0, Math.min(120, (s - this.run.s) / this.run.speed)));
        this.afterStep();
      },
    };
    const actions = [
      {
        id: 'invincible',
        label: '切换无敌试玩',
        run: () => host.__chaseDev.invincible(!this.run.invincible),
      },
      ...DISTRICTS.map((id) => ({
        id: 'district-' + id,
        label: '试玩 · ' + DISTRICT_NAMES[id],
        run: () => {
          if (!safe()) return;
          this.progress.selected = id;
          this.start(true);
        },
      })),
      ...CASES.map((c) => ({
        id: 'case-' + c.order,
        label: '试玩 · ' + c.name,
        run: () => {
          if (safe()) this.begin('campaign', c.order, true);
        },
      })),
    ];
    const a = host.SmallGamesDev.registerActions(actions),
      b = host.SmallGamesDev.registerSnapshot(() => this.snapshot(true));
    if (typeof a === 'function') this.removers.push(a);
    if (typeof b === 'function') this.removers.push(b);
  }
  connect() {
    if (!this.connection)
      this.connection = this.openArchive().finally(() => {
        this.connection = null;
      });
    return this.connection;
  }
  async openArchive() {
    const h = this.harbor;
    await h.connect(
      () =>
        !this.disposed &&
        !this.origin &&
        !this.lock?.startsWith('正在交易') &&
        !h.busy &&
        !this.spin,
    );
    if (this.disposed || this.origin) return;
    if (h.serviceClosed) {
      // The first request may finish after the player has already opened a page.
      if (this.screen === 'mail' || this.screen === 'friends') this.home();
      else if (this.screen !== 'home') preparePage(this);
      this.hud.key = '';
    } else if (h.online) {
      this.selected = h.unlocked;
      this.hud.key = '';
      if (this.screen !== 'home') preparePage(this);
      if (this.screen === 'home' && h.returning) this.say('有未结束的竞速，点旗帜返回');
    }
  }
  get gear() {
    const equipped = this.harbor.gear;
    if (this.trial) equipped[this.trial.slot] = this.trial.id;
    return equipped;
  }
  persist() {
    if (!this.progress.writable) return;
    this.assets.archive.write(SAVE_KEY, this.progress).catch((e) => this.say(reason(e)));
  }
  play(name        , volume = 0.45) {
    if (this.progress.sound && this.assets.audio[name])
      this.sound.playOneShot(this.assets.audio[name], volume);
  }
  mix() {
    const playing = this.screen === 'running';
    const should =
      this.progress.music && this.inputCount > 0 && !this.hidden && !this.rewardPending;
    const wanted = playing ? 'pursuit' : 'plaza';
    const key = should && this.assets.audio[wanted] ? wanted : '';
    if (key === this.track) return;
    this.track = key;
    this.music.stop();
    if (key && this.assets.audio[key]) {
      this.music.clip = this.assets.audio[key];
      this.music.volume = playing ? 0.34 : 0.28;
      this.music.play();
    }
  }
  say(text        , time = 2.35) {
    this.toast = text;
    this.toastTime = time;
    if (this.hud) this.hud.key = '';
  }
  async work(label        , job                                        ) {
    if (this.lock || this.disposed) return;
    const n = ++this.ticket;
    this.lock = label;
    this.lockedAt = this.ambient;
    const valid = () => !this.disposed && this.ticket === n;
    try {
      await job(valid);
    } catch (e) {
      if (valid()) this.say(reason(e));
    } finally {
      if (valid()) {
        this.lock = '';
        this.hud.key = '';
      }
    }
  }
  resize() {
    const canvas = host.wx ? null : host.document?.getElementById('GameCanvas');
    const windowInfo = host.wx?.getWindowInfo?.() || host.wx?.getSystemInfoSync?.();
    const ratio = canvas
      ? canvas.clientHeight / Math.max(1, canvas.clientWidth)
      : windowInfo?.windowHeight && windowInfo.windowWidth
        ? windowInfo.windowHeight / windowInfo.windowWidth
        : cc.view.getVisibleSize().height / Math.max(1, cc.view.getVisibleSize().width);
    this.height = Math.max(600, Math.min(980, 390 * ratio));
    this.width = 390;
    cc.view.setDesignResolutionSize(this.width, this.height, cc.ResolutionPolicy.SHOW_ALL);
    if (canvas) cc.director.root?.resize(canvas.width, canvas.height);
    this.hud.resize(this.width, this.height);
    this.activeTouch = null;
    this.startPoint = null;
    this.pressed = null;
  }
  syncHost() {
    if (host.document?.body?.dataset) {
      host.document.body.dataset.phase = this.screen;
      host.document.body.dataset.ready = String(this.ready);
    }
    if (host.parent && host.parent !== host) {
      try {
        host.parent.postMessage(
          {
            type: 'small-games:display-state',
            gameId: 'chase-thief',
            screen:
              this.origin || ['running', 'paused', 'result'].includes(this.screen)
                ? 'playing'
                : 'home',
          },
          new URL(host.document.referrer).origin,
        );
      } catch {}
    }
  }

  show(screen        , page      , reverse = false) {
    this.cancelReward();
    this.direction = reverse ? -1 : 1;
    this.entered = this.ambient;
    this.page = page || { id: screen, tab: 0, index: 0 };
    this.screen = screen;
    this.guide = '';
    this.activeTouch = null;
    this.startPoint = null;
    this.pressed = null;
    this.toast = '';
    this.toastTime = 0;
    this.hud.key = '';
    this.hud.controls = [];
    this.syncHost();
  }
  push(id        , params      = {}) {
    // Bidirectional shortcuts (shop / bag, friends / mail, invitations)
    // revisit the existing page so its tab, offset and selection survive.
    if (Object.keys(params).length === 0) {
      const at = this.stack.map((page) => page.id).lastIndexOf(id);
      if (at >= 0) {
        this.stack.length = at + 1;
        this.pop();
        return;
      }
    }
    if (this.stack.length > 12) {
      this.say('请先返回上一级');
      return;
    }
    this.stack.push(this.page);
    // The selected case picks the initial chapter only. Browsing a locked
    // chapter or returning from Help must not jump back to the selected case.
    const tab = id === 'cases' ? Math.floor((this.selected - 1) / 6) : 0;
    this.show(id, { id, tab, index: 0, ...params });
    this.play('turn', 0.3);
    preparePage(this);
  }
  pop() {
    const back = this.stack.pop();
    if (!back) {
      this.home();
      return;
    }
    this.show(back.id, back, true);
    this.play('turn', 0.25);
    preparePage(this, true);
  }
  returnMenu(forceHome = false) {
    const previous = this.origin;
    this.cleanRun();
    if (previous && !forceHome) {
      this.preview();
      this.stack = previous.stack;
      this.show(previous.page.id, previous.page, true);
      preparePage(this, true);
    } else this.home();
  }
  preview() {
    this.run = createRun({ seed: 4729, departure: this.progress.selected });
    pauseRun(this.run);
  }
  home() {
    this.cleanRun();
    this.preview();
    this.stack = [];
    this.show('home', undefined, true);
    if (this.harbor && !this.harbor.online && !this.harbor.fault)
      void this.connect().catch(() => {});
  }
  cleanRun() {
    if (this.duel) this.duel.stopped = true;
    this.harbor?.cancel(this.log);
    this.duel = null;
    this.log = null;
    this.race = '';
    this.first = null;
    this.firstInputs = [];
    this.rival = null;
    this.trial = null;
    this.origin = null;
    this.manual = false;
    this.queued = [];
    this.feedback = [];
  }
  begin(
    mode      ,
    level = 1,
    practice = false,
    seed = Math.floor(Math.random() * 0x7fffffff) + 1,
    departure = this.progress.selected,
  ) {
    this.cancelReward();
    this.origin ??= { page: this.page, stack: this.stack?.slice() || [] };
    this.stack = [];
    this.run = this.duel?.run || createRun({ seed, departure, practice, mode, level });
    this.lastFrame = 0;
    this.finishTime = -1;
    this.toast = '';
    this.toastTime = 0;
    this.manual = false;
    this.lastFoot = 0;
    this.queued = [];
    this.feedback = [];
    this.rewardMessage = '';
    this.rewardUntil = 0;
    this.resultNewRecord = false;
    this.verdict = 0;
    if (this.harbor) this.harbor.syncMessage = '';
    this.countdown = this.duel ? this.duel.countdown : mode === 'race' ? 2 : 0;
    if (this.harbor) this.world.dress(this.gear);
    this.world.reset(this.run);
    this.show('running');
    this.play('click');
  }
  start(practice = false) {
    if (active(this.harbor?.room) || this.harbor?.returning) {
      this.say('请先返回或离开竞速房');
      this.trial = null;
      return;
    }
    this.harbor?.cancel(this.log);
    this.log = null;
    this.race = '';
    this.rival = null;
    this.begin('endless', 1, practice);
  }
  pursuit(level        , practice = false) {
    const h = this.harbor;
    if (active(h.room) || h.returning) {
      this.say('请先返回或离开竞速房');
      return;
    }
    if (!practice && level > h.unlocked) {
      this.say('通关上一关后解锁');
      return;
    }
    this.harbor.cancel(this.log);
    this.log = null;
    this.selected = level;
    this.rival = null;
    this.race = '';
    if (practice || !h.online) {
      this.begin('campaign', level, practice);
      return;
    }
    void this.work('准备追捕', async (valid) => {
      try {
        const log = await h.launch(level);
        if (!valid()) {
          h.cancel(log);
          return;
        }
        this.log = log;
        this.begin('campaign', level);
      } catch (e) {
        if (!valid()) return;
        this.push('confirm', {
          title: '暂时无法核验',
          body: reason(e) + '。可先试玩这关，试玩不计成绩和奖励。',
          label: '先试玩',
          onAccept: () => this.pursuit(level, true),
        });
      }
    });
  }
  localRace(kind        , second = false) {
    if (active(this.harbor.room) || this.harbor.returning) {
      this.say('请先返回或离开竞速房');
      return;
    }
    this.race = kind;
    if (!second) {
      this.first = null;
      this.firstInputs = [];
    }
    const seed = this.first?.seed || Math.floor(Math.random() * 0x7fffffff) + 1;
    const departure = this.first?.departure ?? this.progress.selected;
    this.rival =
      kind === 'handoff' && !second ? null : createRun({ mode: 'race', seed, departure });
    this.begin('race', 1, false, seed, departure);
  }
  onlineRace() {
    if (this.harbor.room?.status !== 'playing' || this.duel || this.origin) return;
    this.ticket++;
    this.lock = '';
    this.duel = new Duel(this.harbor);
    this.race = 'online';
    this.rival = this.duel.rival;
    this.begin('race');
  }
  again() {
    if (this.race === 'online') return;
    if (this.race) this.localRace(this.race);
    else if (this.run.mode === 'campaign') this.pursuit(this.run.level, !!this.trial);
    else this.start(!!this.trial);
  }
  command(id        ) {
    if (this.disposed || this.lock) return;
    // Do not spend a local reward or start an unverified run while the
    // configured online profile is being resolved on the first screen.
    if (this.connection && this.harbor.connecting && !this.harbor.online) {
      if (id === 'start') {
        const page = this.page;
        void this.work('正在连接晴港', async () => {
          await this.connection;
        }).then(() => {
          if (this.disposed || page !== this.page) return;
          if (this.harbor.online || this.harbor.serviceClosed) this.command('start');
          else this.say('暂时离线 · 再点一次按本机进度开始');
        });
        return;
      }
      if (id.startsWith('trade:') || id === 'try' || id.startsWith('local:')) {
        this.say('正在读取档案，请稍候');
        return;
      }
    }
    this.inputCount++;
    if (!['left', 'right', 'jump', 'slide', 'dash'].includes(id)) this.play('click', 0.23);
    if (id === 'reward-protection') {
      void this.requestProtection();
      return;
    }
    if (id === 'reward-cancel') {
      this.cancelReward();
      this.rewardMessage = '已取消 · 未获得保护';
      return;
    }
    this.cancelReward();
    if (id === 'home') {
      this.home();
      return;
    }
    if (id === 'pause') {
      this.pause();
      return;
    }
    if (id === 'resume') {
      resumeRun(this.run);
      this.stack = [];
      this.show('running', undefined, true);
      return;
    }
    if (id === 'retry') {
      this.again();
      return;
    }
    if (['left', 'right', 'jump', 'slide', 'dash'].includes(id)) {
      this.action(id);
      return;
    }
    menuAction(this, id);
  }
  action(key        ) {
    if (
      this.screen !== 'running' ||
      this.countdown > 0 ||
      this.run.phase !== 'running' ||
      this.queued.length >= 5
    )
      return;
    this.inputCount++;
    const action = key          ;
    if (this.duel) {
      this.queued.push(action);
      return;
    }
    if (act(this.run, action)) this.queued.push(action);
    else if (key === 'dash' && this.run.dash <= 0) this.say('收集金币、越过障碍来充能', 1.3);
  }
  cancelReward() {
    ++this.rewardToken;
    const port = this.rewardPort;
    this.rewardPort = null;
    this.rewardPending = false;
    port?.cancel?.();
  }
  get rewardRemaining() {
    // Normal hit invulnerability reuses run.protection after the rewarded window.
    const r = this.run;
    return r.rewardProtectionUsed
      ? Math.max(0, Math.min(r.protection, this.rewardUntil - r.elapsed))
      : 0;
  }
  async requestProtection() {
    const run = this.run,
      port = host.SmallGamesRewardAds;
    if (
      this.disposed ||
      this.rewardPending ||
      this.screen !== 'paused' ||
      run.phase !== 'paused' ||
      run.mode !== 'endless' ||
      run.practice ||
      run.rewardProtectionUsed
    )
      return;
    if (!port?.available) {
      this.rewardMessage = '保护暂不可用 · 可继续免费游玩';
      return;
    }
    const token = ++this.rewardToken;
    this.rewardPending = true;
    this.rewardPort = port;
    this.rewardMessage = '正在准备保护 · 可取消';
    let status = 'failed';
    try {
      status = (await port.offer({ id: 'chase-thief:protection' }))?.status;
    } catch {}
    if (this.disposed || token !== this.rewardToken || this.run !== run || this.screen !== 'paused')
      return;
    this.rewardPending = false;
    this.rewardPort = null;
    if (status === 'completed' && rewardProtection(run)) {
      this.rewardUntil = run.elapsed + run.protection;
      this.rewardMessage = '';
    } else {
      this.rewardMessage =
        status === 'dismissed' ? '已取消 · 未获得保护' : '未获得保护 · 可继续游玩';
    }
  }

  pause() {
    if (this.screen !== 'running' || this.run.phase !== 'running') return;
    if (this.duel) {
      this.say('联网竞速中 · 时间不会暂停');
      return;
    }
    pauseRun(this.run);
    this.sound.stop();
    this.show('paused');
  }
  installInput() {
    const bind = (type     , fn     ) => {
      cc.input.on(type, fn, this);
      this.removers.push(() => cc.input.off(type, fn, this));
    };
    const point = (e     ) => {
      const p = e.getUILocation();
      return { x: p.x, y: this.height - p.y };
    };
    bind(cc.Input.EventType.TOUCH_START, (e               ) => {
      if (this.activeTouch !== null) return;
      this.activeTouch = e.getID();
      this.startPoint = point(e);
      this.pressed = this.hud.at(this.startPoint.x, this.startPoint.y);
    });
    const swipe = (e               ) => {
      if (e.getID() !== this.activeTouch || !this.startPoint || this.pressed) return;
      const p = point(e),
        dx = p.x - this.startPoint.x,
        dy = p.y - this.startPoint.y;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
      this.startPoint = null;
      this.action(
        Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'slide' : 'jump',
      );
    };
    bind(cc.Input.EventType.TOUCH_MOVE, swipe);
    bind(cc.Input.EventType.TOUCH_END, (e               ) => {
      if (e.getID() !== this.activeTouch) return;
      swipe(e);
      const p = point(e),
        a = this.startPoint,
        pressed = this.pressed;
      this.activeTouch = null;
      this.startPoint = null;
      this.pressed = null;
      if (!a) return;
      if (pressed) {
        if (this.hud.at(p.x, p.y)?.id === pressed.id) this.command(pressed.id);
        return;
      }
    });
    bind(cc.Input.EventType.TOUCH_CANCEL, (e               ) => {
      if (e.getID() === this.activeTouch) {
        this.activeTouch = null;
        this.startPoint = null;
        this.pressed = null;
      }
    });
    // Cocos maps mouse down/up to touch events; a second mouse handler would activate controls twice.
    bind(cc.Input.EventType.KEY_DOWN, (e                  ) => {
      const map = {
        37: 'left',
        65: 'left',
        39: 'right',
        68: 'right',
        38: 'jump',
        87: 'jump',
        32: 'jump',
        16: 'dash',
        88: 'dash',
        40: 'slide',
        83: 'slide',
      };
      if (map[e.keyCode]) this.action(map[e.keyCode]);
      else if (e.keyCode === 27) {
        if (this.screen === 'running') this.pause();
        else if (this.screen === 'paused') this.command('resume');
        else if (this.stack?.length) this.command('back');
      } else if (e.keyCode === 13 && this.screen === 'home') this.command('start');
      else if (e.keyCode === 13 && this.screen === 'result') this.command('retry');
    });
    const hide = () => {
      this.hidden = true;
      if (this.duel) this.queued = [];
      this.activeTouch = null;
      this.startPoint = null;
      this.pressed = null;
      this.pause();
    };
    const wake = () => {
      this.hidden = false;
    };
    cc.game.on(cc.Game.EVENT_SHOW, wake, this);
    this.removers.push(() => cc.game.off(cc.Game.EVENT_SHOW, wake, this));
    cc.game.on(cc.Game.EVENT_HIDE, hide, this);
    this.removers.push(() => cc.game.off(cc.Game.EVENT_HIDE, hide, this));
    if (host.wx?.onWindowResize) {
      const resize = () => this.resize();
      host.wx.onWindowResize(resize);
      this.removers.push(() => host.wx.offWindowResize?.(resize));
    }
    if (!host.wx && host.addEventListener && host.document?.addEventListener) {
      const resize = () => this.resize(),
        blur = () => {
          this.activeTouch = null;
          this.startPoint = null;
          this.pause();
        };
      const visibility = () => {
        if (host.document.hidden) {
          hide();
          blur();
        } else wake();
      };
      const pagehide = () => {
        this.cancelReward();
        blur();
      };
      // Reapply the HUD after Cocos updates its viewport and Canvas camera.
      cc.view.on('canvas-resize', resize);
      host.addEventListener('resize', resize);
      host.addEventListener('blur', blur);
      host.addEventListener('focus', wake);
      host.addEventListener('pagehide', pagehide);
      host.document.addEventListener('visibilitychange', visibility);
      host.document.addEventListener('game-displaychange', resize);
      this.removers.push(
        () => cc.view.off('canvas-resize', resize),
        () => host.document.removeEventListener('game-displaychange', resize),
        () => host.removeEventListener('resize', resize),
        () => host.removeEventListener('blur', blur),
        () => host.removeEventListener('focus', wake),
        () => host.removeEventListener('pagehide', pagehide),
        () => host.document.removeEventListener('visibilitychange', visibility),
      );
    }
  }

  step(dt        ) {
    const r = this.run;
    if (this.duel) {
      this.duel.tick(this.queued);
      this.countdown = this.duel.countdown;
      if (this.duel.done) {
        this.verdict = this.duel.verdict;
        this.end();
      }
      return;
    }
    if (this.countdown > 0) {
      const n = Math.ceil(this.countdown);
      this.countdown = Math.max(0, this.countdown - dt);
      if (Math.ceil(this.countdown) !== n) this.play(this.countdown ? 'click' : 'charge');
      return;
    }
    if (!this.race) {
      const tick = r.ticks;
      updateRun(r, dt);
      if (r.ticks !== tick) {
        this.log?.input(this.queued, r.ticks - tick);
        this.queued.length = 0;
      }
      return;
    }
    this.lastFrame += dt;
    while (this.lastFrame >= 1 / 60) {
      this.lastFrame -= 1 / 60;
      if (this.race === 'handoff' && !this.first) this.firstInputs.push(this.queued.slice());
      this.queued.length = 0;
      advanceSteps(r, 1);
      const b = this.rival;
      if (b && b.phase === 'running') {
        for (const a of this.first ? this.firstInputs[b.ticks] || [] : pilot(b, this.skill))
          act(b, a);
        advanceSteps(b, 1);
        b.events.length = 0;
      }
      if (
        r.phase !== 'running' &&
        (!b || b.phase !== 'running' || r.phase === 'won' || (r.phase === 'lost' && b.s > r.s))
      ) {
        if (this.first) this.rival = this.first;
        this.verdict = this.rival ? Math.sign(compare(r, this.rival)) : 0;
        break;
      }
    }
  }
  effect(type        ) {
    this.feedback?.push({ type, time: this.ambient, lane: this.run.lane });
    if (this.feedback?.length > 14) this.feedback.shift();
  }
  afterStep() {
    const r = this.run;
    for (const e of drainEvents(r)) {
      if (typeof e.obstacleId === 'string') this.world.struck = { id: e.obstacleId, at: e.elapsed };
      if (e.type === 'action') {
        const action = e.action          ;
        if (['jump', 'slide', 'dash'].includes(action)) this.play(action, 0.48);
        if (action === 'dash') {
          this.toast = '';
          this.toastTime = 0;
          this.effect('dash');
        }
      } else if (e.type === 'pickup') {
        this.play(this.harbor && this.gear['音效'] === 'chime' ? 'chime' : 'coin', 0.27);
        this.effect('coin');
      } else if (e.type === 'collision') {
        this.play('hit', 0.68);
        this.effect('hit');
        if (this.progress.haptics) {
          if (host.wx?.vibrateShort) host.wx.vibrateShort({ type: 'light', fail: () => {} });
          else host.navigator?.vibrate?.(35);
        }
      } else if (e.type === 'charged') {
        this.play('charge');
        this.effect('charged');
        this.say('闪电已满 · 点按冲刺', 1.45);
      } else if (e.type === 'smash') {
        this.effect('smash');
        this.play('hit', 0.28);
      } else if (e.type === 'clear' && r.combo > 1) {
        this.effect('combo');
      } else if (e.type === 'fork-clear') this.say('穿过街口 · 追回失物', 1.45);
    }
    if (!this.duel && this.screen === 'running' && r.phase !== 'running') {
      const b = this.rival;
      if (b && b.phase === 'running' && r.phase === 'lost' && b.s <= r.s) return;
      this.end();
    }
  }
  end() {
    if (this.finishTime >= 0 || this.screen !== 'running') return;
    const r = this.run,
      h = this.harbor;
    this.finishTime = this.ambient || 0;
    this.resultNewRecord = false;
    if (r.mode === 'endless') {
      this.resultNewRecord =
        !r.practice &&
        !r.rewardProtectionUsed &&
        r.s > (this.progress.best[r.departure]?.distance || 0);
      this.progress = recordRun(this.progress, r);
      this.persist();
    } else if (r.mode === 'campaign') {
      if (!r.practice && r.phase === 'won' && !this.progress.tutorialSeen) {
        this.progress.tutorialSeen = true;
        this.persist();
      }
      const log = this.log;
      this.log = null;
      void h
        .settle(r, log)
        .then(() => {
          if (this.run === r && r.phase === 'won' && !r.practice)
            this.selected = Math.min(r.level + 1, h.unlocked);
        })
        .catch((e) => {
          if (this.run === r) this.say(reason(e));
        });
    }
    if (this.race === 'handoff' && !this.first) {
      this.first = r;
      this.show('handoff');
      return;
    }
    this.play(
      this.race
        ? this.verdict > 0
          ? 'win'
          : 'lose'
        : r.phase === 'won' || this.resultNewRecord
          ? 'win'
          : 'lose',
      0.54,
    );
    this.show('result');
  }
  update(dt        ) {
    if (!this.ready || this.disposed) return;
    dt = Math.min(0.1, Math.max(0, dt));
    this.ambient += dt;
    this.harbor.tick(!this.origin);
    this.onlineRace();
    if (this.screen === 'running') {
      if (!this.manual) this.step(dt);
      this.afterStep();
      if (
        this.run.s - this.lastFoot > 2.9 &&
        this.run.action === 'run' &&
        this.run.phase === 'running'
      ) {
        this.lastFoot = this.run.s;
        this.play('step', 0.12);
      }
    }
    if (this.spin && this.ambient >= this.spin.end) {
      const result = this.spin;
      this.spin = null;
      if (this.screen === 'wheel') {
        this.page.angle = result.angle;
        this.page.prize = result.message;
        this.play('win', 0.45);
        this.effect('prize');
      }
    }
    this.toastTime = Math.max(0, this.toastTime - dt);
    if (!this.toastTime) this.toast = '';
    while (this.feedback.length && this.ambient - this.feedback[0].time > 1.1)
      this.feedback.shift();
    this.mix();
    const onRoad =
      this.screen === 'running' ||
      (this.screen === 'result' && this.ambient - this.entered < 1.1) ||
      this.screen === 'paused';
    this.world.root.active = onRoad;
    if (onRoad)
      this.world.update(
        this.run,
        dt,
        false,
        this.progress.reducedMotion,
        this.rival,
        this.finishTime < 0 ? -1 : this.ambient - this.finishTime,
        this.verdict,
      );
    this.hud.draw(this);
    if (host.document?.body?.dataset) {
      host.document.body.dataset.lane = String(this.run.lane);
      host.document.body.dataset.action = this.run.action;
    }
  }
  snapshot(deep = false) {
    const r = this.run;
    return {
      ready: this.ready,
      engine: 'Cocos Engine 3.8.8',
      buildKind: this.buildKind,
      screen: this.screen,
      width: this.width,
      height: this.height,
      inputCount: this.inputCount,
      controls: this.hud.controls.map((c) => ({ ...c })),
      phase: r.phase,
      mode: r.mode,
      level: r.level,
      lead: r.lead,
      energy: r.energy,
      bursts: r.bursts,
      score: r.score,
      reason: r.reason,
      target: r.target,
      limit: r.limit,
      dash: r.dash,
      online: this.harbor.online,
      connected: !this.harbor.fault && this.harbor.online,
      serviceClosed: this.harbor.serviceClosed,
      balance: this.harbor.wallet.balance,
      gear: this.gear,
      unlocked: this.harbor.unlocked,
      selected: this.selected,
      tab: this.page.tab,
      index: this.page.index,
      room: this.harbor.room?.status || '',
      rival: this.rival?.s,
      countdown: this.countdown,
      verdict: this.verdict,
      rated: this.duel?.result?.rated,
      ratingNote: this.duel?.result?.reason,
      verified: !this.harbor.pending && !this.harbor.verifying,
      syncMessage: this.harbor.syncMessage,
      lock: this.lock,
      toast: this.toast,
      guide: this.guide,
      reducedMotion: this.progress.reducedMotion,
      distance: r.s,
      speed: r.speed,
      lane: r.lane,
      laneVisual: r.laneVisual,
      action: r.action,
      health: r.health,
      coins: r.coins,
      combo: r.combo,
      practice: r.practice,
      rewardProtectionUsed: r.rewardProtectionUsed,
      rewardRemaining: this.rewardRemaining,
      rewardPending: this.rewardPending,
      seed: r.seed,
      departure: r.departure,
      district: sampleRoute(r.s, r.seed, r.departure).district,
      world: this.world.stats(),
      best: this.progress.best,
      legacyBest: this.progress.legacyBest,
      ...(deep ? { run: JSON.parse(JSON.stringify(r)) } : {}),
    };
  }
  destroy() {
    if (this.disposed) return;
    this.disposed = true;
    this.cancelReward();
    this.cleanRun();
    for (const fn of this.removers) fn();
    this.music?.stop();
    this.music?.node.destroy();
    this.sound.stop();
    this.sound.node.destroy();
    this.harbor?.close();
    this.world.destroy();
    this.hud.destroy();
    delete host.__chase;
    delete host.__chaseDev;
  }
}
