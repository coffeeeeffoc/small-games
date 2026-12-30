import {
  _decorator,
  AudioClip,
  AudioSource,
  Component,
  EventMouse,
  EventKeyboard,
  EventTouch,
  Game,
  Input,
  KeyCode,
  game,
  input,
  resources,
  sys,
  view,
  VERSION,
} from 'cc';
import { GardenView, GOLD, CREAM } from './GardenView';
import { GardenPages } from './GardenPages';
import { GardenArchive, GUIDE_KEY, SETTINGS_KEY } from './GardenArchive';
import {
  GardenSession,
  SAVE_KEY,
  LEVELS,
  WEATHER,
  GOOD,
  SKILLS,
  dayIndex,
  isLevelUnlocked,
  dash,
  castSkill,
  createPlatformAdProvider,
  creatorRewards,
} from './generated/core.js';
import channel from './generated/channel';
const { ccclass } = _decorator;
type Point = { x: number; y: number };
type Press = { id: number; control: string; x: number; y: number; moved: boolean };
const SWIPE_DEAD_ZONE = 4;
const SWIPE_RADIUS = 18;
type Dev = {
  isEnabled(): boolean;
  registerSnapshot(fn: () => unknown): () => void;
  registerActions(actions: { id: string; label: string; run(): void }[]): () => void;
  openPanel?(): void;
};
const host = globalThis as typeof globalThis & {
  SmallGamesDev?: Dev;
  BulletGardenLoading?: { progress(n: number): void; ready(): void; fail(s: string): void };
  __bulletGarden?: { snapshot(): unknown };
  tap?: { createRewardedVideoAd?: unknown };
  SmallGamesPublishingConfig?: { adsEnabled?: boolean };
  SmallGamesRewardAds?: {
    available: boolean;
    show(request: unknown): Promise<{ status: string }>;
    cancel?(): void;
    dispose?(): void;
  };
};

@ccclass('BulletGarden')
export class BulletGarden extends Component {
  ui!: GardenView;
  session!: GardenSession;
  page = 0;
  selected = 'ruins';
  practice = false;
  pages = new GardenPages(this);
  archive = new GardenArchive();
  seen = new Set<string>();
  guided(key: string) {
    return !this.settings.hints || this.seen.has(key) || this.practice;
  }
  completeHint(key: string) {
    if (!key || this.guided(key)) return;
    this.seen.add(key);
    this.write(GUIDE_KEY, Array.from(this.seen));
  }
  currentDay = dayIndex();
  catalog = 'plants';
  presses = new Map<number, Press>();
  moveTouch: number | null = null;
  private readonly firstMoveAt = new WeakMap<object, number>();
  private actionHint = '';
  private rememberMove() {
    const state = this.session.state;
    if (state && !this.firstMoveAt.has(state)) this.firstMoveAt.set(state, state.time);
  }
  swipeHint = '';
  skillTouch: number | null = null;
  private skillTip: { index: number; until: number } | null = null;
  move = { x: 0, y: 0 };
  keys = new Set<number>();
  aim: (Point & { index: number }) | null = null;
  lastTouch = -1000;
  clock = 0;
  dirty = true;
  disposed = false;
  unregister: (() => void)[] = [];
  accessibility?: HTMLDivElement;
  pointerCanvas?: HTMLCanvasElement;
  a11yKey = '';
  announcedScreen = '';
  settings = {
    sound: true,
    music: true,
    vibration: true,
    reduced: false,
    leftHanded: false,
    hints: true,
  };
  audio?: AudioSource;
  soundClip?: AudioClip;
  message = '';
  messageUntil = 0;
  start() {
    void this.initialize();
  }
  async initialize() {
    view.enableAutoFullScreen(false);
    view.resizeWithBrowserSize(true);
    await this.archive.open([SAVE_KEY, SETTINGS_KEY, GUIDE_KEY]);
    if (this.disposed) return;
    const guide = this.archive.read(GUIDE_KEY);
    if (Array.isArray(guide)) this.seen = new Set(guide.filter((k) => typeof k === 'string'));
    const bili = channel.platform === 'bilibili' ? creatorRewards(host.SmallGamesRewardAds) : null;
    const adAvailable = () => bili ? bili.available :
      (sys.isBrowser && host.SmallGamesRewardAds
        ? host.SmallGamesRewardAds.available
        : channel.adsEnabled &&
          (sys.isBrowser ? channel.platform === 'taptap-h5' : channel.platform === 'taptap')) &&
      typeof host.tap?.createRewardedVideoAd === 'function';
    const provider = bili ?? (
      sys.isBrowser && host.SmallGamesRewardAds
        ? host.SmallGamesRewardAds
        : channel.adsEnabled
          ? createPlatformAdProvider({ platform: channel.platform, adUnitId: channel.adUnitId })
          : null);
    this.session = new GardenSession({
      profile: this.archive.read(SAVE_KEY),
      provider,
      adAvailable,
      save: (profile: unknown) => this.write(SAVE_KEY, profile),
    });
    const profile = this.session.profile;
    if (!isLevelUnlocked(profile, profile.selectedLevelId)) profile.selectedLevelId = 'ruins';
    this.selected = profile.selectedLevelId;
    const first = !profile.journal.number;
    if (first) profile.journal.number = 10000000 + Math.floor(Math.random() * 90000000);
    const settings = this.archive.read(SETTINGS_KEY);
    if (!settings) {
      const oldSound = this.archive.read('bullet-garden.sound');
      if (typeof oldSound === 'boolean') this.settings.sound = oldSound;
    }
    if (settings)
      for (const key of Object.keys(this.settings) as (keyof typeof this.settings)[])
        if (typeof settings[key] === 'boolean') this.settings[key] = settings[key];
    if (!this.dev()) {
      if (first || !this.archive.has(SAVE_KEY)) await this.archive.write(SAVE_KEY, profile);
      if (!this.archive.has(SETTINGS_KEY)) await this.archive.write(SETTINGS_KEY, this.settings);
    }
    if (this.disposed) return;
    if (this.archive.warning) this.notify(this.archive.warning);
    this.ui = new GardenView(this.node, () => {
      this.dirty = true;
      host.BulletGardenLoading?.progress(this.ui.loaded.size / this.ui.artCount);
      if (this.ui.ready) host.BulletGardenLoading?.ready();
      if (this.ui.failed) host.BulletGardenLoading?.fail('花园素材加载失败，请重试');
    });
    for (const key of ['shot', 'hit', 'clear', 'dew']) {
      resources.load('audio/' + key, AudioClip, (err, clip) => {
        if (!err && !this.disposed) {
          clip.addRef();
          this.clips.set(key, clip);
        }
      });
    }
    resources.load('audio/confirm', AudioClip, (err, clip) => {
      if (!err && !this.disposed) {
        clip.addRef();
        this.soundClip = clip;
        if (this.settings.sound && !this.session.hidden) this.feedbackSource().clip = clip;
      }
    });
    if (sys.isBrowser && typeof PointerEvent !== 'undefined') {
      this.pointerCanvas = document.getElementById('GameCanvas') as HTMLCanvasElement;
      this.pointerCanvas.style.touchAction = 'none';
      this.pointerCanvas.addEventListener('pointerdown', this.pointerDown);
      this.pointerCanvas.addEventListener('pointermove', this.pointerMove);
      this.pointerCanvas.addEventListener('pointerup', this.pointerUp);
      this.pointerCanvas.addEventListener('pointercancel', this.pointerCancel);
      this.pointerCanvas.addEventListener('lostpointercapture', this.pointerCancel);
    } else {
      input.on(Input.EventType.TOUCH_START, this.touchStart, this);
      input.on(Input.EventType.TOUCH_MOVE, this.touchMove, this);
      input.on(Input.EventType.TOUCH_END, this.touchEnd, this);
      input.on(Input.EventType.TOUCH_CANCEL, this.touchCancel, this);
      input.on(Input.EventType.MOUSE_DOWN, this.mouseDown, this);
      input.on(Input.EventType.MOUSE_MOVE, this.mouseMove, this);
      input.on(Input.EventType.MOUSE_UP, this.mouseUp, this);
    }
    input.on(Input.EventType.KEY_DOWN, this.keyDown, this);
    input.on(Input.EventType.KEY_UP, this.keyUp, this);
    game.on(Game.EVENT_HIDE, this.suspend, this);
    game.on(Game.EVENT_SHOW, this.show, this);
    view.on('canvas-resize', this.resize, this);
    if (sys.isBrowser) {
      window.addEventListener('resize', this.tapResize);
      window.addEventListener('blur', this.suspend);
      window.addEventListener('focus', this.show);
      window.addEventListener('pagehide', this.leave);
      document.addEventListener('visibilitychange', this.visibility);
      this.accessibility = document.createElement('div');
      this.accessibility.id = 'bullet-garden-accessibility';
      this.accessibility.style.cssText = 'position:fixed;left:-10000px;top:0';
      this.accessibility.setAttribute('aria-label', '子弹花园');
      document.body.appendChild(this.accessibility);
    }
    host.__bulletGarden = { snapshot: () => this.snapshot() };
    if (host.SmallGamesDev) {
      this.unregister.push(host.SmallGamesDev.registerSnapshot(() => this.snapshot()));
      this.unregister.push(
        host.SmallGamesDev.registerActions([
          {
            id: 'trial-levels',
            label: '全关试玩（不计正式奖励）',
            run: () => {
              if (this.dev()) {
                this.session.home();
                this.clearInput();
                this.practice = true;
                this.session.screen = 'levels';
                this.page = 0;
                this.dirty = true;
              }
            },
          },
        ]),
      );
    }
    this.render();
  }
  dev() {
    return !!host.SmallGamesDev?.isEnabled();
  }
  write(key: string, value: unknown) {
    if (this.dev()) return;
    void this.archive.write(key, value).then((ok) => {
      if (this.disposed) return;
      if (!ok) this.notify(this.archive.warning);
      this.dirty = true;
    });
  }
  notify(message: string) {
    this.message = message;
    this.messageUntil = this.clock + 3;
    this.dirty = true;
  }
  clips = new Map<string, AudioClip>();
  voices = new Map<string, AudioSource>();
  lastShot = -1;
  sound(name: string, volume: number, loop = false) {
    const clip = this.clips.get(name);
    if (!clip || this.disposed || this.session.hidden || (sys.isBrowser && document.hidden)) return;
    let voice = this.voices.get(name);
    if (!voice) {
      voice = this.node.addComponent(AudioSource);
      this.voices.set(name, voice);
      voice.playOnAwake = false;
      voice.clip = clip;
      voice.loop = loop;
      voice.volume = volume;
    }
    voice.play();
  }
  silence(name?: string) {
    for (const [key, v] of this.voices) {
      if (name && key !== name) continue;
      this.voices.delete(key);
      v.volume = 0;
      v.stop();
      v.clip = null;
      v.destroy();
    }
  }
  soundscape(before: string, shots: number, damage: number, kills: number) {
    const { state, screen, hidden } = this.session;
    if (screen !== 'playing' || hidden) {
      if (before === 'playing' || hidden) this.silence();
      if (
        !hidden &&
        before !== screen &&
        this.settings.sound &&
        ((screen === 'result' && state.phase === 'won') ||
          (screen === 'verdict' && this.session.contest.result.verdict > 0))
      )
        this.sound('clear', 0.38);
      if (!['result', 'verdict'].includes(screen) && this.voices.size) this.silence();
      return;
    }
    if (this.settings.music && !this.voices.has('dew')) this.sound('dew', 0.26, true);
    if (!this.settings.sound) return;
    if (this.clock - this.lastShot > 0.18 && state.stats.shots > shots) {
      this.sound('shot', 0.16);
      this.lastShot = this.clock;
    }
    if (state.stats.damageTaken > damage || state.kills > kills)
      this.sound('hit', state.stats.damageTaken > damage ? 0.4 : 0.19);
  }
  feedback() {
    if (this.disposed || this.session.hidden || (sys.isBrowser && document.hidden)) return;
    if (this.settings.sound && this.soundClip) {
      const audio = this.feedbackSource();
      audio.clip = this.soundClip;
      audio.volume = 0.25;
      audio.play();
    }
    if (this.settings.vibration && sys.isBrowser) navigator.vibrate?.(12);
  }
  feedbackSource() {
    if (!this.audio) {
      this.audio = this.node.addComponent(AudioSource);
      this.audio.playOnAwake = false;
      this.audio.volume = 0.25;
    }
    return this.audio;
  }
  stopFeedback() {
    const audio = this.audio;
    if (!audio) return;
    this.audio = undefined;
    // A detached one-shot cannot be stopped. Clear the controllable clip as well
    // so a pending load/context unlock cannot replay an old gesture on return.
    audio.volume = 0;
    audio.stop();
    audio.clip = null;
    // Creator matches async loads by clip identity. A fresh source after cancel
    // prevents clip A -> null -> A from accepting the previous load's callback.
    audio.destroy();
  }
  clearInput() {
    const pointers = Array.from(this.presses.keys());
    this.keys.clear();
    this.presses.clear();
    this.moveTouch = null;
    this.skillTouch = null;
    this.skillTip = null;
    this.move = { x: 0, y: 0 };
    this.aim = null;
    for (const id of pointers)
      if (this.pointerCanvas?.hasPointerCapture(id)) this.pointerCanvas.releasePointerCapture(id);
  }
  suspend = () => {
    this.stopFeedback();
    this.silence();
    if (!this.session) return;
    this.clearInput();
    this.session.suspend();
    this.dirty = true;
  };
  show = () => {
    if (!this.session) return;
    if (sys.isBrowser && document.hidden) return;
    this.session.show();
    // Suspend clears stale input; focus can arrive after a fresh pointerdown.
    this.dirty = true;
  };
  leave = () => {
    this.session.cancelAd();
    this.suspend();
  };
  visibility = () => {
    if (document.hidden) this.suspend();
    else this.show();
  };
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
    this.dirty = true;
  };
  update(dt: number) {
    if (!this.session || !this.ui) return;
    this.clock += Math.min(dt, 0.1);
    const before = this.session.screen,
      state = this.session.state;
    if (before !== 'playing' && this.currentDay !== dayIndex()) {
      this.currentDay = dayIndex();
      this.dirty = true;
    }
    const shots = state?.stats.shots,
      damage = state?.stats.damageTaken,
      kills = state?.kills;
    if (this.moveTouch === null) this.keyboardMove();
    const lesson = this.pages.practicePanel.lesson;
    if (before === 'lesson' && lesson && !this.session.hidden) {
      const previous = lesson.mode;
      lesson.tick(Math.min(dt, 0.1), this.move);
      if (previous !== lesson.mode && lesson.mode === 'done') this.clearInput();
      if (previous !== lesson.mode || previous === 'demo' || previous === 'trying' || this.aim)
        this.dirty = true;
    }
    this.session.tick(Math.min(dt, 0.1), {
      moveX: this.move.x,
      moveY: this.move.y,
      autoFire: true,
    });
    this.soundscape(before, shots, damage, kills);
    if (before !== this.session.screen) {
      this.clearInput();
      this.dirty = true;
    }
    if (this.message && this.clock > this.messageUntil) {
      this.message = '';
      this.dirty = true;
    }
    if (this.skillTip && this.clock >= this.skillTip.until) {
      this.skillTip = null;
      this.dirty = true;
    }
    if (
      this.session.screen === 'playing' ||
      (!this.archive.pending && (this.dirty || this.pages.spinning))
    )
      this.render();
  }
  navigate(screen: string) {
    this.clearInput();
    this.session.screen = screen;
    this.dirty = true;
  }
  begin(id = this.selected) {
    if (this.session.begin(id, { dev: this.practice && this.dev() })) {
      this.selected = id;
      this.pages.history = [];
      this.clearInput();
      this.dirty = true;
    }
  }
  private explainSkill(control: string) {
    this.skillTip = { index: Number(control.slice(6)), until: this.clock + 3 };
    this.dirty = true;
  }
  private get skillHint() {
    if (!this.skillTip) return '';
    const lesson = this.pages.practicePanel.lesson;
    if (lesson?.mode === 'demo') return '点「我来试」，再按住技能拖动';
    const slot = (lesson?.state ?? this.session.state)?.skillSlots[this.skillTip.index];
    if (!slot) return '';
    const skill = SKILLS[slot.kind];
    if (slot.energy < skill.energyMax) return skill.name + '充能中，充满后拖动释放';
    return (
      '按住' + skill.name + (skill.shape === 'line' ? '，朝敌人拖动后松手' : '，拖到目标处松手')
    );
  }
  private get swipeOrigin() {
    const press = this.moveTouch === null ? null : this.presses.get(this.moveTouch);
    return press ? { x: press.x, y: press.y } : null;
  }
  render() {
    this.dirty = false;
    this.announceHost();
    const { ui: u, session: s } = this;
    u.pressed = new Set(
      Array.from(this.presses.values())
        .filter((p) => !p.moved)
        .map((p) => p.control),
    );
    this.swipeHint = '';
    this.actionHint = '';
    u.scene = s.profile.journal.equipped.scene;
    u.begin(s.screen === 'playing' || s.screen === 'lesson', s.screen);
    if (!u.ready) {
      u.panel(20, u.h / 2 - 85, u.w - 40, 170);
      u.decal('icon', u.w / 2, u.h / 2 - 45, 64);
      u.text(
        u.failed ? '素材加载失败' : '正在唤醒花园… ' + u.loaded.size + '/' + u.artCount,
        u.w / 2,
        u.h / 2 + 8,
      );
      if (u.failed) u.button('retry-art', '重试', u.w / 2, u.h / 2 + 53, 180, 44);
    } else if (s.screen === 'playing') this.drawGame();
    else if (s.screen === 'lesson')
      this.pages.practicePanel.draw(
        u,
        this.aim,
        this.settings.leftHanded,
        this.settings.reduced,
        s.profile.journal.equipped.trail,
        this.skillHint,
      );
    else this.pages.draw();
    const origin = this.swipeOrigin;
    if (origin) {
      const notice =
        this.skillTip ||
        this.swipeHint ||
        this.actionHint ||
        this.aim ||
        u.controls.some((c) => c.id.startsWith('skip:'));
      const inset = s.screen === 'lesson' && u.landscape ? 116 : notice ? 56 : 0;
      u.directionDial(origin, this.move, SWIPE_RADIUS, inset);
    }
    u.end();
    this.syncAccessibility();
  }
  drawGame() {
    const { ui: u, session: session, settings } = this,
      s = session.state,
      contest = session.contest;
    const { w, h, top, left, right, battle: b, landscape } = u;
    const equipped = session.profile.journal.equipped;
    u.scene = equipped.scene;
    u.trail = GOOD[equipped.trail];
    u.reduced = settings.reduced;
    u.drawBattle(s, this.aim);
    const theme = GOOD[u.scene],
      edge = b.y + b.h;
    u.box(u.ui, 0, 0, w, b.y, theme.ink, 0);
    u.line(u.ui, 0, b.y - 1, w, b.y - 1, GOLD, 2);
    const room = u.headerRight - left - 60,
      bar = room * 0.43,
      px = left + 7;
    const ratio = s.player.hp / s.player.maxHp;
    u.box(u.ui, px, top, bar, 26, '#3c2240', 13);
    u.box(u.ui, px + 1, top + 1, (bar - 2) * ratio, 24, ratio < 0.3 ? '#c23a29' : '#cd395d', 12);
    u.box(u.ui, px + 1, top + 1, (bar - 2) * ratio, 10, '#ff9379', 10, 118);
    u.box(u.ui, px, top, bar, 26, GOLD, 13, 245, 1.5);
    u.decal('heart', px + 7, top + 12, 33);
    u.heading(
      Math.ceil(s.player.hp) + ' / ' + s.player.maxHp,
      px + bar / 2 + 9,
      top + 12,
      15,
      bar - 23,
    );
    const remain = Math.max(0, Math.ceil(s.duration - s.time));
    const count = remain
      ? Math.floor(remain / 60) + ':' + String(remain % 60).padStart(2, '0')
      : '清场 ' + s.enemies.length;
    u.heading(count, left + room * 0.6, top + 13, 20, room * 0.28, remain < 10 ? GOLD : CREAM);
    u.heading('击退 ' + s.kills, left + room * 0.875, top + 13, 16, room * 0.25);
    u.badge('pause', '暂停', 'pause', u.headerRight - 24, top + 23, 23);
    if (contest) {
      const rival =
        contest.mode === 'letter'
          ? contest.ticket
            ? '目标 ' + contest.ticket.kills + ' 击退'
            : '花签约战'
          : contest.rival
            ? '电脑击退 ' + contest.rival.kills
            : contest.mode === 'daily'
              ? '今日最佳 ' + (session.profile.journal.daily?.kills ?? '—') + ' 击退'
              : contest.first
                ? '第二位园丁'
                : '第一位园丁';
      u.heading(
        LEVELS[s.levelId].name + '   ·   ' + rival,
        left + room / 2,
        top + 44,
        15,
        room,
        GOLD,
      );
    } else {
      const prog = s.progression,
        xp = prog.pending ? 1 : Math.min(1, prog.xp / prog.nextXp);
      u.heading('Lv.' + prog.level, left + 24, top + 44, 14, 48, GOLD);
      u.box(u.ui, left + 52, top + 39, room - 55, 11, '#032c39', 6);
      u.box(u.ui, left + 52, top + 39, (room - 55) * xp, 11, '#88dc82', 6);
      u.box(u.ui, left + 52, top + 39, room - 55, 11, '#c2e2bd', 6, 230, 1);
    }
    if (!landscape) {
      u.box(u.ui, 0, edge, w, h - edge, theme.ink, 0);
      u.box(u.ui, 6, edge + 7, w - 12, h - edge - 14, theme.color, 22, 99);
      u.box(u.ui, 6, edge + 7, w - 12, h - edge - 14, '#f2d997', 22, 110, 1);
      u.line(u.ui, 0, edge, w, edge, GOLD, 2);
    }
    const flip = (x: number) => (settings.leftHanded ? w - x : x);
    const pad = Math.max(left, right);
    const usable = w - 2 * pad;
    const spacing = Math.max(57, Math.min(83, usable * 0.206));
    const dashX = flip(w - pad - (landscape ? 56 : 39));
    const dashY = landscape ? h - u.bottom - 64 : edge + 46;
    const cd = s.player.dashCooldown;
    u.badge('dash', '冲刺', 'bolt', dashX, dashY, 28, cd > 0, true);
    u.heading(cd > 0 ? cd.toFixed(1) + 's' : '冲刺', dashX, dashY + 39, 13, 68, GOLD);
    if (s.skillSlots.length) {
      if (!landscape) {
        const labelWidth = usable - 80 - spacing * s.skillSlots.length;
        const x = flip(pad + labelWidth / 2 + 5);
        const weather = s.weather;
        const label =
          WEATHER[weather.kind].name +
          (weather.thunder ? ' · 雷暴' : weather.wind ? ' · 大风' : '');
        u.heading(LEVELS[s.levelId].name, x, dashY - 3, 16, labelWidth);
        u.heading(label, x, dashY + 21, 13, labelWidth, GOLD);
      }
      s.skillSlots.forEach((slot: any, i: number) => {
        const order = s.skillSlots.length - i;
        const x = landscape ? dashX : flip(w - pad - 39 - order * spacing);
        const y = landscape ? dashY - order * 74 : dashY;
        const name = SKILLS[slot.kind].name;
        const charges = slot.energy / SKILLS[slot.kind].energyMax;
        u.badge('skill:' + i, name, slot.kind, x, y, 22, charges < 1);
        const count = Math.floor(charges);
        u.chargeRing(x, y, Math.min(1, charges));
        if (this.skillTip?.index === i) u.skillFocus(x, y, count > 0, this.clock);
        u.heading(
          count ? name + ' ×' + count : Math.floor(charges * 100) + '%',
          x,
          y + 37,
          12,
          landscape ? 80 : spacing - 2,
          count ? CREAM : '#ccded2',
        );
        for (let k = 0; k < 3; k++)
          u.circle(u.ui, x + (k - 1) * 11, y + 25, 3.5, count > k ? GOLD : '#3c6a74');
      });
    } else {
      const x = landscape ? dashX : flip(pad + (usable - 80) / 2);
      const y = landscape ? b.y + 66 : dashY + 8;
      const offset = landscape ? 0 : 26;
      u.decal('contest', landscape ? x : x - 59, landscape ? y - 17 : y, 44);
      u.heading('遇敌自动射击', x + offset, y + (landscape ? 16 : -10), 15, 108);
      u.text('Lv.2 解锁技能', x + offset, y + (landscape ? 36 : 14), 13, '#e9edbc', 104, 20);
    }
    if (this.aim) u.button('cancel-skill', '拖到此处取消', w / 2, edge - 30, 166, 46);
    else if (this.skillTip) {
      const width = Math.min(284, usable - 4),
        y = edge - 31;
      u.box(u.ui, (w - width) / 2, y - 19, width, 38, '#043c46', 19, 242);
      u.box(u.ui, (w - width) / 2, y - 19, width, 38, GOLD, 19, 200, 1.5);
      u.decal(s.skillSlots[this.skillTip.index].kind, (w - width) / 2 + 22, y, 29);
      u.heading(this.skillHint, w / 2 + 15, y, 15, width - 48);
    } else if (settings.hints && !this.practice) {
      const y = edge - 31;
      const moved = this.firstMoveAt.get(s);
      const showCast =
        !this.guided('cast') &&
        s.skillSlots.some((slot: any) => slot.energy >= SKILLS[slot.kind].energyMax);
      if (s.time < 5 && moved === undefined) {
        // The tip is paint only. A drag right on the text also starts movement.
        this.swipeHint = '滑动屏幕移动，松手停下';
        u.box(u.ui, w / 2 - 113, y - 19, 226, 38, '#043c46', 19, 238);
        u.box(u.ui, w / 2 - 113, y - 19, 226, 38, GOLD, 19, 190, 1.5);
        const x = w / 2 - 86 + (settings.reduced ? 0 : Math.sin(s.time * 5) * 3);
        u.line(u.ui, x - 10, y, x + 9, y, GOLD, 2.5);
        for (const dx of [-1, 1]) {
          u.line(u.ui, x + dx * 10, y, x + dx * 5, y - 5, GOLD, 2.5);
          u.line(u.ui, x + dx * 10, y, x + dx * 5, y + 5, GOLD, 2.5);
        }
        u.heading(this.swipeHint, w / 2 + 16, y, 15, 178);
      } else if (!showCast && moved !== undefined && moved < 5 && s.time - moved < 2.4) {
        this.actionHint = '靠近怪物自动开火，边走边打';
        u.box(u.ui, w / 2 - 113, y - 19, 226, 38, '#043c46', 19, 238);
        u.heading(this.actionHint, w / 2, y, 15, 208);
      } else {
        const step = showCast ? 'cast' : s.time < 7 && !this.guided('dash') ? 'dash' : '';
        if (step) {
          this.actionHint = step === 'dash' ? '点闪电，沿移动方向冲刺' : '按住技能，拖进战场松手释放';
          if (!settings.reduced && step === 'dash') {
            const p = (s.time % 1.8) / 1.8;
            u.circle(u.glints, dashX, dashY, 28 + 7 * p, CREAM, Math.round(210 * (1 - p)), 2);
          }
          u.target('skip:' + step, '跳过这条提示', w / 2 + 89, y, 50, 44);
          u.box(u.ui, w / 2 - 116, y - 17, 232, 34, '#063e49', 15, 232);
          u.text(this.actionHint, w / 2 - 21, y, 13, CREAM, 180, 24);
          u.heading('跳过', w / 2 + 89, y, 13, 38, GOLD);
        }
      }
    }
    if (!settings.reduced && s.cameraShake > 0) {
      const a = Math.min(210, Math.round(1150 * s.cameraShake));
      u.box(u.ui, 2, b.y + 2, w - 4, b.h - 4, '#ff5d54', 2, a, 5);
    }
  }
  activate(id: string) {
    if (id.startsWith('skip:')) {
      this.completeHint(id.slice(5));
      return;
    }
    this.pages.act(id);
  }
  down(id: number, p: Point) {
    const button = this.ui.hit(p.x, p.y, true);
    const skill = button?.id.startsWith('skill:');
    if (
      (button?.disabled && !(skill && this.session.screen === 'playing')) ||
      (skill && this.skillTouch !== null) ||
      this.presses.has(id) ||
      this.session.hidden ||
      (this.session.pending && button?.id !== 'cancel-ad') ||
      (this.session.screen !== 'playing' && this.archive.pending)
    )
      return;
    if (!button) {
      const lesson = this.pages.practicePanel.lesson;
      const canWalk =
        this.session.screen === 'playing' ||
        (this.session.screen === 'lesson' && lesson?.kind === 'walk' && lesson.active);
      if (!canWalk || !this.ui.ready || this.moveTouch !== null) return;
      this.moveTouch = id;
      this.move = { x: 0, y: 0 };
    }
    this.presses.set(id, { id, control: button?.id ?? 'swipe', x: p.x, y: p.y, moved: false });
    this.dirty = true;
    if (!button) return;
    if (skill) {
      this.skillTip = null;
      // A charging icon can explain itself, but this press can never turn into a cast.
      if (!button.disabled) this.skillTouch = id;
    }
    if (button.id === 'dash') {
      if (this.session.screen === 'lesson') this.pages.practicePanel.lesson?.act();
      else if (dash(this.session.state, this.move)) this.completeHint('dash');
      this.presses.delete(id);
      this.feedback();
    }
  }
  drag(id: number, p: Point) {
    const press = this.presses.get(id);
    if (!press) return;
    const dx = p.x - press.x,
      dy = p.y - press.y;
    if (!press.moved) this.dirty = true;
    press.moved ||= Math.hypot(dx, dy) > 10;
    if (id === this.moveTouch) {
      // Ignore taps and hand jitter. The origin follows a long swipe so a
      // short motion back turns the player even at the edge of the screen.
      const distance = Math.hypot(dx, dy);
      if (distance <= SWIPE_DEAD_ZONE) {
        this.move = { x: 0, y: 0 };
        return;
      }
      const speed = Math.min(1, (distance - SWIPE_DEAD_ZONE) / (SWIPE_RADIUS - SWIPE_DEAD_ZONE));
      this.move = { x: (dx / distance) * speed, y: (dy / distance) * speed };
      if (distance > SWIPE_RADIUS) {
        press.x = p.x - (dx / distance) * SWIPE_RADIUS;
        press.y = p.y - (dy / distance) * SWIPE_RADIUS;
      }
      if (this.session.screen === 'playing') this.rememberMove();
      return;
    }
    if (id === this.skillTouch && press.moved) {
      this.aim = { ...p, index: Number(press.control.slice(6)) };
    }
  }
  up(id: number, p: Point, cancel = false) {
    const press = this.presses.get(id);
    if (!press) return;
    this.presses.delete(id);
    this.dirty = true;
    if (id === this.moveTouch) {
      this.moveTouch = null;
      this.move = { x: 0, y: 0 };
      return;
    }
    if (press.control.startsWith('skill:')) {
      const area = this.ui.battle,
        button = this.ui.hit(p.x, p.y, true);
      if (
        !cancel &&
        !press.moved &&
        button?.id === press.control &&
        (this.skillTouch === null || this.skillTouch === id)
      )
        this.explainSkill(press.control);
      if (id !== this.skillTouch) return;
      if (
        !cancel &&
        this.aim &&
        p.x >= area.x &&
        p.x <= area.x + area.w &&
        p.y > area.y &&
        p.y < area.y + area.h &&
        !button
      ) {
        const target = this.ui.unworld(p.x, p.y);
        if (this.session.screen === 'lesson') {
          this.pages.practicePanel.lesson?.act(target);
        } else if (castSkill(this.session.state, target, this.aim.index)) this.completeHint('cast');
        this.feedback();
      }
      this.skillTouch = null;
      this.aim = null;
      return;
    }
    if (!cancel && !press.moved && this.ui.hit(p.x, p.y)?.id === press.control)
      this.activate(press.control);
  }
  touchStart(e: EventTouch) {
    this.lastTouch = this.clock;
    const p = e.getUILocation();
    this.down(e.getID() ?? 0, { x: p.x, y: this.ui.h - p.y });
  }
  pointerPoint(e: PointerEvent) {
    const rect = this.pointerCanvas!.getBoundingClientRect();
    const scale = Math.min(rect.width / this.ui.w, rect.height / this.ui.h);
    return {
      x: (e.clientX - rect.left - (rect.width - this.ui.w * scale) / 2) / scale,
      y: (e.clientY - rect.top - (rect.height - this.ui.h * scale) / 2) / scale,
    };
  }
  pointerDown = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    this.down(e.pointerId, this.pointerPoint(e));
    if (this.presses.has(e.pointerId)) this.pointerCanvas!.setPointerCapture(e.pointerId);
  };
  pointerMove = (e: PointerEvent) => {
    if (!this.presses.has(e.pointerId)) return;
    e.preventDefault();
    this.drag(e.pointerId, this.pointerPoint(e));
  };
  pointerUp = (e: PointerEvent) => {
    this.up(e.pointerId, this.pointerPoint(e));
    if (this.pointerCanvas!.hasPointerCapture(e.pointerId))
      this.pointerCanvas!.releasePointerCapture(e.pointerId);
  };
  pointerCancel = (e: PointerEvent) => this.up(e.pointerId, this.pointerPoint(e), true);
  touchMove(e: EventTouch) {
    const p = e.getUILocation();
    this.drag(e.getID() ?? 0, { x: p.x, y: this.ui.h - p.y });
  }
  touchEnd(e: EventTouch) {
    const p = e.getUILocation();
    this.up(e.getID() ?? 0, { x: p.x, y: this.ui.h - p.y });
  }
  touchCancel(e: EventTouch) {
    const p = e.getUILocation();
    this.up(e.getID() ?? 0, { x: p.x, y: this.ui.h - p.y }, true);
  }
  mouseDown(e: EventMouse) {
    if (this.clock - this.lastTouch < 0.6) return;
    const p = e.getUILocation();
    this.down(-1, { x: p.x, y: this.ui.h - p.y });
  }
  mouseMove(e: EventMouse) {
    const p = e.getUILocation();
    this.drag(-1, { x: p.x, y: this.ui.h - p.y });
  }
  mouseUp(e: EventMouse) {
    const p = e.getUILocation();
    this.up(-1, { x: p.x, y: this.ui.h - p.y });
  }
  keyboardMove() {
    const has = (...codes: number[]) => codes.some((code) => this.keys.has(code));
    this.move = {
      x:
        Number(has(KeyCode.KEY_D, KeyCode.ARROW_RIGHT)) -
        Number(has(KeyCode.KEY_A, KeyCode.ARROW_LEFT)),
      y:
        Number(has(KeyCode.KEY_S, KeyCode.ARROW_DOWN)) -
        Number(has(KeyCode.KEY_W, KeyCode.ARROW_UP)),
    };
  }
  keyDown(e: EventKeyboard) {
    if (this.session.screen !== 'playing' || this.session.hidden) return;
    const first = !this.keys.has(e.keyCode);
    this.keys.add(e.keyCode);
    if (this.moveTouch === null) this.keyboardMove();
    if (first && e.keyCode === KeyCode.SPACE && dash(this.session.state, this.move))
      this.completeHint('dash');
    if (this.move.x || this.move.y) this.rememberMove();
  }
  keyUp(e: EventKeyboard) {
    this.keys.delete(e.keyCode);
    if (this.moveTouch === null) this.keyboardMove();
  }
  syncAccessibility() {
    if (!this.accessibility) return;
    const status =
      this.skillHint || this.swipeHint || this.actionHint || (this.session.screen === 'quests' ? this.message : '');
    const key = status + JSON.stringify(this.ui.controls.map((b) => [b.id, b.label, b.disabled]));
    if (key === this.a11yKey) return;
    this.a11yKey = key;
    this.accessibility.replaceChildren();
    if (status) {
      const hint = document.createElement('span');
      hint.setAttribute('role', 'status');
      hint.textContent = status;
      this.accessibility.appendChild(hint);
    }
    for (const c of this.ui.controls) {
      const b = document.createElement('button');
      b.textContent = c.label;
      b.setAttribute('aria-label', c.label);
      b.disabled = c.disabled;
      b.onclick = () => {
        if (c.id.startsWith('skill:')) {
          if (this.skillTouch === null) this.explainSkill(c.id);
        } else if (c.id !== 'dash') this.activate(c.id);
      };
      this.accessibility.appendChild(b);
    }
  }
  announceHost() {
    if (!sys.isBrowser || window.parent === window) return;
    const screen = this.session.state ? 'playing' : 'home';
    if (screen === this.announcedScreen) return;
    try {
      const origin = window.location.origin;
      if (origin === 'null' || window.parent.location.origin !== origin) return;
      window.parent.postMessage(
        { type: 'small-games:display-state', gameId: 'bullet-garden', screen },
        origin,
      );
      this.announcedScreen = screen;
    } catch {
      // Cross-origin embeds cannot control the Shell's display state.
    }
  }
  snapshot() {
    const s = this.session,
      state = s.state;
    return {
      engine: `Cocos Creator ${VERSION}`,
      screen: s.screen,
      phase: state?.phase || null,
      art: { ready: this.ui.ready, loaded: Array.from(this.ui.loaded) },
      controls: {
        developerMode: this.dev(),
        practice: this.practice,
        swipeActive: this.moveTouch !== null,
        swipeOrigin: this.swipeOrigin,
        swipeHint: this.swipeHint,
        actionHint: this.actionHint,
        skillHint: this.skillHint,
        skillAiming: this.skillTouch !== null,
        move: { ...this.move },
        pointerInput: !!this.pointerCanvas,
      },
      viewport: {
        width: this.ui.w,
        height: this.ui.h,
        safeTop: this.ui.top,
        safeBottom: this.ui.bottom,
        battle: { ...this.ui.battle },
        camera: { x: this.ui.cameraX, y: this.ui.cameraY, zoom: this.ui.zoom },
        hero: this.ui.heroPose ? JSON.parse(JSON.stringify(this.ui.heroPose)) : null,
      },
      buttons: this.ui.controls.map((b) => ({
        ...b,
        rect: { ...b.rect },
        clientRect: this.ui.clientRect(b.rect),
      })),
      page: this.page,
      settings: { ...this.settings },
      guide: Array.from(this.seen),
      lesson: this.pages.practicePanel.lesson?.summary() ?? null,
      storage: { pending: this.archive.pending, warning: this.archive.warning },
      contest: s.contest
        ? {
            mode: s.contest.mode,
            tier: s.contest.tier,
            first: s.contest.first,
            rivalKills: s.contest.rival?.kills,
            result: s.contest.result,
          }
        : null,
      profile: JSON.parse(JSON.stringify(s.profile)),
      ads: {
        configured: channel.platform === 'bilibili' ? host.SmallGamesPublishingConfig?.adsEnabled === true : channel.adsEnabled,
        platform: channel.platform,
        pending: !!s.pending,
        used: { ...s.used },
        status: s.adStatus,
      },
      state: state
        ? {
            levelId: state.levelId,
            mapId: state.mapId,
            phase: state.phase,
            time: state.time,
            duration: state.duration,
            kills: state.kills,
            coins: state.coins,
            player: JSON.parse(JSON.stringify(state.player)),
            enemies: state.enemies
              .filter((e: any) => e.hp > 0)
              .map((e: any) => ({ id: e.id, kind: e.kind, x: e.x, y: e.y, hp: e.hp })),
            skills: state.skillSlots.map((x: any) => ({ ...x })),
            stats: { ...state.stats },
            upgrades: [...state.upgrades],
            boons: [...state.boons],
          }
        : null,
    };
  }
  onDestroy() {
    this.disposed = true;
    this.archive.close();
    this.silence();
    for (const clip of this.clips.values()) clip.decRef();
    this.clips.clear();
    this.stopFeedback();
    this.clearInput();
    this.session?.dispose();
    this.pointerCanvas?.removeEventListener('pointerdown', this.pointerDown);
    this.pointerCanvas?.removeEventListener('pointermove', this.pointerMove);
    this.pointerCanvas?.removeEventListener('pointerup', this.pointerUp);
    this.pointerCanvas?.removeEventListener('pointercancel', this.pointerCancel);
    this.pointerCanvas?.removeEventListener('lostpointercapture', this.pointerCancel);
    input.off(Input.EventType.TOUCH_START, this.touchStart, this);
    input.off(Input.EventType.TOUCH_MOVE, this.touchMove, this);
    input.off(Input.EventType.TOUCH_END, this.touchEnd, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.touchCancel, this);
    input.off(Input.EventType.MOUSE_DOWN, this.mouseDown, this);
    input.off(Input.EventType.MOUSE_MOVE, this.mouseMove, this);
    input.off(Input.EventType.MOUSE_UP, this.mouseUp, this);
    input.off(Input.EventType.KEY_DOWN, this.keyDown, this);
    input.off(Input.EventType.KEY_UP, this.keyUp, this);
    game.off(Game.EVENT_HIDE, this.suspend, this);
    game.off(Game.EVENT_SHOW, this.show, this);
    view.off('canvas-resize', this.resize, this);
    if (sys.isBrowser) {
      window.removeEventListener('resize', this.tapResize);
      window.removeEventListener('blur', this.suspend);
      window.removeEventListener('focus', this.show);
      window.removeEventListener('pagehide', this.leave);
      document.removeEventListener('visibilitychange', this.visibility);
    }
    this.accessibility?.remove();
    for (const unregister of this.unregister) unregister();
    delete host.__bulletGarden;
    this.ui?.dispose();
    this.soundClip?.decRef();
  }
}
