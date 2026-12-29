import {
  _decorator,
  Component,
  Game as Life,
  game,
  input,
  Input,
  EventTouch,
  resources,
  SpriteFrame,
  Texture2D,
} from 'cc';
import { Paint, Press, Point, palette, cut } from './Paint';
import { Save, Sound, Entry, host, sdk, invitation, launchQuery, shareLink } from './Host';
import { Online } from './Online';
import { Tap } from './Tap';
import { Attempt } from './Attempt';
import { render, back, rank, open } from './Pages';
import { Game } from './game/Game';
import { createDevSession } from '../../../platforms/dev-tools/session.mjs';

const { ccclass } = _decorator;

const openingMove: Record<string, string> = {
  'cops-robbers': '拖动蓝队员到相邻路口，堵住小偷的退路',
  'cops-robbers-realtime': '分头堵路，两名队员一起围住小偷',
  'xiangqi-five': '车马炮照常走，同色连成五子就赢',
  'courtyard-chess': '狼跳过羊就能吃，羊围住狼就能赢',
};
type Question = {
  title: string;
  body: string;
  yes: string;
  run: () => void;
  input?: Entry;
  accept?: (value: string) => void;
  secret?: boolean;
};

@ccclass('Club')
export class Club extends Component {
  g: Game & {
    art?: string[];
    sounds?: string[];
    multiplayerVersion?: string;
    puzzleVersion?: string;
    calendarTasks?: boolean;
    pageTick?(dt: number): void;
    renderPage?(): boolean;
    showHints?(): void;
    previewBoard?(item: any): void;
    previewGood?(item: any, x: number, y: number, size: number): boolean;
    invitePlayer?(id: string): void;
    tickResult?(dt: number): boolean;
    drawResultActor?(x: number, y: number, size: number): void;
  };
  tap: Tap;
  v: Paint;
  save: Save;
  net: Online;
  audio: Sound;
  debug: any;
  page = 'loading';
  origin = 'home';
  tab = '';
  index = 0;
  mode = '';
  level = 1;
  board = 'progress';
  roomMode = '';
  role = 'pursuer';
  first = 'random';
  history: any[] = [];
  outfit: any = {};
  result: any = null;
  selected: any = null;
  attempt: Attempt | null = null;
  menu: any = null;
  toastText = '';
  toastUntil = 0;
  wheel: any = null;
  rewarding = false;
  hidden = false;
  closed = false;
  trial = false;
  pendingEntry: Question | null = null;
  private loading = false;
  private loadError = false;
  private artTotal = 0;
  private artReady = 0;
  private saveReady = false;
  private devRelease?: () => void;
  private ready = false;
  private dirty = true;
  private gesture: any = null;
  private transition: any = null;
  private spinAngle = 0;
  private effects: any[] = [];
  private alive = 0;
  private completedOffline = -1;
  private visibilityResume: (() => void) | null = null;
  private showHost = (options?: any) => {
    if (this.ready) {
      this.net.wake(options);
      if (options?.query) this.acceptChallenge(options);
    }
  };
  private shareHost = () =>
    this.net.room?.status === 'waiting' && !this.net.room.quickMatch
      ? invitation(this.g.id, this.g.title, this.net.room.code)
      : this.challenge() || { title: this.g.title, query: 'game=' + this.g.id };
  challenge() {
    if (this.trial || this.net.room || !['play', 'pause', 'result'].includes(this.page))
      return null;
    const puzzle = this.g.sharePuzzle();
    if (!puzzle) return null;
    const label = this.g.modes.find((item) => item.id === this.mode)?.title || '挑战';
    const query = Object.entries({ game: this.g.id, ...puzzle })
      .map(([k, v]) => k + '=' + encodeURIComponent(String(v)))
      .join('&');
    return { title: '《' + this.g.title + '》' + label + ' · 第 ' + this.level + ' 关', query };
  }
  shareChallenge() {
    const msg = this.challenge();
    if (msg)
      void shareLink(msg)
        .then((note) => this.toast(note))
        .catch(() => this.toast('此环境暂不支持分享'));
  }
  private acceptChallenge(options?: any) {
    if (this.page !== 'home' || this.pendingEntry || this.trial || this.net.active) return;
    const query = launchQuery(this.g.id, options);
    if (!query || query.room || !(query.level || query.challenge)) return;
    const match = this.g.resolvePuzzle(query);
    if (!match) return;
    const { mode, level } = match;
    const name = this.g.modes.find((item) => item.id === mode)?.title;
    this.confirm(
      '好友挑战',
      name + ' · 第 ' + level + ' 关。接受后将按本机的解锁进度进入。',
      '接受挑战',
      () => {
        if (!this.net.active && !this.trial) match.start();
      },
    );
  }
  get dev() {
    return !!this.debug?.enabled;
  }
  get data() {
    return this.save.data;
  }
  get motion() {
    return !this.data.reduced;
  }
  get online() {
    return this.net?.room?.status === 'playing';
  }
  get equip() {
    return this.trial ? this.outfit : this.net.equipped;
  }
  get ads() {
    return host.SmallGamesPublishingConfig?.adsEnabled === true;
  }
  get angle() {
    return this.spinAngle;
  }
  get normal() {
    return !this.trial && !this.online;
  }
  get started() {
    return this.alive;
  }
  get frozen() {
    return this.hidden || this.rewarding || !!this.pendingEntry || this.page !== 'play';
  }
  async start() {
    this.g = new Game(this);
    this.v = new Paint(this.node, this.g.style);
    this.v.resize(sdk, true);
    this.audio = new Sound(this.node, this.g.sounds);
    this.save = new Save(this.g.id);
    this.net = new Online(this);
    this.tap = new Tap(this);
    const type = host.__SMALL_GAMES_BUILD__?.type;
    this.debug = createDevSession(
      host,
      type ? type === 'development' : host.SmallGamesDev?.isEnabled?.() === true,
      [],
    );
    this.mode = this.g.modes[0].id;
    this.roomMode = this.g.duels[0].id;
    input.on(Input.EventType.TOUCH_START, this.down, this);
    input.on(Input.EventType.TOUCH_MOVE, this.move, this);
    input.on(Input.EventType.TOUCH_END, this.up, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    game.on(Life.EVENT_HIDE, this.hide, this);
    game.on(Life.EVENT_SHOW, this.show, this);
    this.render();
    await Promise.all([this.save.open(), this.loadArt()]);
    this.saveReady = true;
    this.finishBoot();
  }
  private async loadArt() {
    if (this.loading || this.closed) return;
    this.loading = true;
    this.loadError = false;
    this.v.hits = [];
    this.refresh();
    const files = this.g.art?.slice() ?? [
      'hero',
      'alternate',
      'scene',
      'sprites',
      'emote',
      'themes',
      'paper',
    ];
    if (this.v.style === 'patrol') files.push('reactions');
    this.artTotal = files.length;
    this.artReady = files.filter((name) => this.v.frames[name]).length;
    await Promise.all(
      files
        .filter((name) => !this.v.frames[name])
        .map(
          (name) =>
            new Promise<void>((resolve) => {
              resources.load(name + '/texture', Texture2D, (error, texture) => {
                if (error) console.warn('插画加载失败', name, error.message);
                else if (!this.closed) {
                  const frame = new SpriteFrame();
                  frame.texture = texture;
                  this.v.frame(name, frame);
                  this.artReady++;
                  this.refresh();
                }
                resolve();
              });
            }),
        ),
    );
    this.loading = false;
    this.loadError = files.some((name) => !this.v.frames[name]);
    this.refresh();
  }
  private finishBoot() {
    if (this.closed || this.ready || !this.saveReady || this.loadError || this.loading) return;
    this.g.init();
    this.ready = true;
    this.net.open();
    this.page = 'home';
    this.display();
    this.acceptChallenge();
    sdk?.onShow?.(this.showHost);
    sdk?.showShareMenu?.({ menus: ['shareAppMessage'] });
    sdk?.onShareAppMessage?.(this.shareHost);
    if (this.dev || host.__SMALL_GAMES_BUILD__?.type !== 'production') {
      host.__clubSnapshot = () => this.snapshot();
      if (this.dev)
        this.devRelease = host.SmallGamesDev?.registerActions?.([
          {
            id: 'club-tools',
            label: '游戏调试与装扮试穿',
            dismiss: true,
            run: () => {
              if (this.net.active || this.page === 'play' || this.page === 'pause') {
                this.toast('请先结束本局');
                return;
              }
              this.open('dev');
            },
          },
        ]);
      host.SmallGamesDev?.registerSnapshot?.(() => this.snapshot());
    }
    if (this.save.failed) this.toast('本机暂时无法保存，离开前请留意');
    this.refresh();
  }
  onDestroy() {
    this.closed = true;
    this.cancel();
    this.hidePrompt();
    input.off(Input.EventType.TOUCH_START, this.down, this);
    input.off(Input.EventType.TOUCH_MOVE, this.move, this);
    input.off(Input.EventType.TOUCH_END, this.up, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    game.off(Life.EVENT_HIDE, this.hide, this);
    game.off(Life.EVENT_SHOW, this.show, this);
    sdk?.offShow?.(this.showHost);
    sdk?.offShareAppMessage?.(this.shareHost);
    this.visibilityResume?.();
    host.SmallGamesRewardAds?.cancel?.();
    this.devRelease?.();
    this.debug?.dispose();
    this.g?.stop();
    this.tap?.close();
    this.save?.close();
    this.v?.destroy();
    delete host.__clubSnapshot;
  }
  private hide() {
    this.hidden = true;
    this.audio?.loop('');
    this.cancel();
    if (!this.ready) return;
    if (this.page === 'play' && !this.online && !this.rewarding) this.pause();
    this.save.write();
  }
  private show() {
    this.hidden = false;
    this.visibilityResume?.();
    this.visibilityResume = null;
    if (this.ready) {
      this.net.wake();
      this.v.resize(sdk, true);
      this.refresh();
    }
  }
  private down(e: EventTouch) {
    if (
      (!this.ready && !this.loadError) ||
      this.gesture ||
      this.rewarding ||
      this.hidden ||
      this.wheel ||
      this.net.joining ||
      this.tap.busy
    )
      return;
    const p = this.v.point(e.getUILocation()),
      target = this.v.find(p);
    if (!target) return;
    this.gesture = { id: e.getID(), p, target, moved: false };
    this.v.pressed = target.id;
    this.refresh();
  }
  private move(e: EventTouch) {
    const a = this.gesture;
    if (!a || a.id !== e.getID()) return;
    const q = this.v.point(e.getUILocation());
    if (!a.moved && Math.hypot(q.x - a.p.x, q.y - a.p.y) < 9) return;
    a.moved = true;
    this.v.pressed = '';
    a.target.drag?.(q, false, a.p);
    this.refresh();
  }
  private up(e: EventTouch) {
    const a = this.gesture;
    if (!a || a.id !== e.getID()) return;
    const p = this.v.point(e.getUILocation());
    const target: Press = a.target;
    this.gesture = null;
    this.v.pressed = '';
    this.refresh();
    // Some hosts coalesce a fast swipe into just a start and an end.
    if (
      target.drag &&
      (a.moved || (this.v.style === 'patrol' && Math.hypot(p.x - a.p.x, p.y - a.p.y) >= 9))
    ) {
      target.drag(p, true, a.p);
      return;
    }
    if (this.v.find(p)?.id !== target.id || a.moved) return;
    if (!target.id.startsWith('地图')) this.sound('tap');
    if (!target.drag) this.v.controls?.tap(target.id, p);
    target.click(p);
  }
  cancel() {
    this.gesture = null;
    if (this.v) this.v.pressed = '';
    this.g?.cancel?.();
    this.refresh();
  }
  refresh() {
    this.dirty = true;
  }
  sound(name: string) {
    if (!this.hidden && this.data.sound) this.audio.play(name);
  }
  previewEffect(effect: string, x: number, y: number, radius: number) {
    if (!this.motion) {
      this.toast('已开启减弱动态，可在设置中关闭');
      return;
    }
    this.effects = [{ effect, x, y, radius, good: true, large: true, age: 0 }];
    this.refresh();
  }
  vibrateMove() {
    if (this.data.vibrate && !this.hidden) sdk?.vibrateShort?.({ type: 'light', fail: () => {} });
  }
  pulse(x: number, y: number, good = false) {
    this.sound(good ? 'good' : 'move');
    if (this.motion) this.effects.push({ x, y, age: 0, good });
    if (good) this.vibrateMove();
    this.refresh();
  }
  toast(message: string) {
    this.toastText = String(message || '');
    this.toastUntil = Date.now() + 2500;
    this.refresh();
  }
  go(page: string, tab = '', returning = false) {
    this.cancel();
    this.hidePrompt();
    this.index = 0;
    this.effects = [];
    this.menu = null;
    this.tab = tab;
    if (this.page !== page && page !== 'celebrate' && this.motion)
      this.animate(this.equip['转场'] || 'rise', returning);
    this.v.hits = [];
    this.page = page;
    this.display();
    if (page === 'home') {
      this.history = [];
      this.origin = 'home';
      this.selected = null;
      this.net.peer = null;
    }
    this.refresh();
    if (
      [
        'rooms',
        'friends',
        'member',
        'mail',
        'chat',
        'profile',
        'bag',
        'tasks',
        'shop',
        'wheel',
      ].includes(page)
    )
      void this.net.refresh(['shop', 'tasks', 'bag', 'wheel'].includes(page));
    if (page === 'rank') rank(this);
  }
  private display() {
    if (!host.document || !host.parent || host.parent === host) return;
    host.parent.postMessage(
      {
        type: 'small-games:display-state',
        gameId: this.g.id,
        screen: this.page === 'home' ? 'home' : 'playing',
      },
      host.location.origin,
    );
  }
  open(page: string, tab = '', detail?: any) {
    open(this, page, tab, detail);
  }
  back() {
    back(this);
  }
  animate(style: string, returning = false) {
    this.transition = this.motion ? { style, age: 0, direction: returning ? -1 : 1 } : null;
    if (!this.transition) this.v.motion(1, 0, 0, 1);
  }
  ask(title: string, value: string, max: number, accept: (value: string) => void, secret = false) {
    this.cancel();
    this.hidePrompt();
    const edit = new Entry(this.v, value, max, secret);
    this.pendingEntry = {
      title,
      body: '',
      yes: '确定',
      run: () => {},
      input: edit,
      accept,
      secret,
    };
    this.render();
    edit.focus();
  }
  confirm(title: string, body: string, yes: string, run: () => void) {
    this.cancel();
    this.hidePrompt();
    this.v.hits = [];
    this.pendingEntry = { title, body, yes, run };
    this.refresh();
  }
  hidePrompt() {
    if (this.pendingEntry) this.v.hits = [];
    this.pendingEntry?.input?.close();
    this.pendingEntry = null;
    this.refresh();
  }
  acceptPrompt() {
    const question = this.pendingEntry;
    if (!question) return;
    const value = question.input?.edit.string ?? '';
    this.hidePrompt();
    if (question.accept) question.accept(value);
    else question.run();
  }
  async reward(id: string, grant: () => void) {
    if (this.rewarding || this.online || this.hidden || this.closed) return;
    if (this.trial) {
      grant();
      return;
    }
    if (!this.ads || !host.SmallGamesRewardAds?.available)
      return this.toast('当前没有可用的激励视频');
    const revision = this.alive,
      page = this.page;
    this.rewarding = true;
    this.cancel();
    try {
      const result = await host.SmallGamesRewardAds.offer({ id: this.g.id + '-' + id, reward: id });
      if (this.hidden && !this.closed)
        await new Promise<void>((resolve) => (this.visibilityResume = resolve));
      if (this.closed || revision !== this.alive || this.page !== page || this.online) return;
      if (result?.status === 'completed') {
        this.assist();
        grant();
      } else
        this.toast(
          result?.status === 'dismissed' ? '观看未完成，本次未使用辅助' : '视频未就绪，请稍后再试',
        );
    } catch {
      this.toast('视频播放失败，本次未使用辅助');
    } finally {
      this.rewarding = false;
      this.refresh();
    }
  }
  assist() {
    if (this.attempt) this.attempt.eligible = false;
  }
  begin(mode: string, level: number, ranked = true, street?: any) {
    this.alive++;
    this.mode = mode;
    this.level = level;
    this.result = null;
    this.attempt =
      ranked && !this.trial && this.net.enabled ? new Attempt(this.net, mode, level, street) : null;
    if (!this.trial && level > 0 && this.g.modes.some((m) => m.id === mode)) {
      this.data.last = { mode, level };
      this.save.write();
    }
    this.go('play');
  }
  enterOnline() {
    this.alive++;
    this.g.stop();
    this.result = null;
    this.attempt = null;
    this.go('play');
  }
  pause() {
    this.go('pause');
  }
  home() {
    if (this.net.active) {
      if (this.net.room.status === 'waiting' && !this.net.room.quickMatch) {
        this.go('home');
        return;
      }
      this.confirm(
        this.g.multiplayerVersion && this.online ? '认输离场' : '离开对局',
        this.g.multiplayerVersion && this.online
          ? '认输后这局立即结束，无法恢复。'
          : '联机进度由服务器继续计时。确定离开？',
        this.g.multiplayerVersion && this.online ? '确认认输' : '退出房间',
        () => void this.net.operation('leave'),
      );
      return;
    }
    this.g.stop();
    this.alive++;
    this.attempt = null;
    this.net.room = null;
    this.go('home');
  }
  finish(won: boolean, title: string, detail: string, stars = 0, proof?: any) {
    if (this.page === 'result' || this.page === 'celebrate') return;
    const result = (this.result = { won, title, detail, stars, record: '' });
    const attempt = this.attempt;
    // Count an offline win once per attempt. Only the first clear of a
    // challenge pays coins. Replays can still complete the ten-game task.
    if (!this.net.enabled && !this.trial && won && this.completedOffline !== this.alive) {
      this.completedOffline = this.alive;
      this.net.countOfflineWin();
      this.save.write();
    }
    if (this.trial) result.record = '开发试用 · 不存档、不计分';
    else if (won && stars > 0) {
      const key = this.mode + '/' + this.level;
      const old = this.data.clears[key] || 0;
      this.data.clears[key] = Math.max(old, stars);
      if (!this.net.enabled && !old) {
        this.net.wallet.balance += 10;
        result.record = '首次通关 · 获得 10 金币';
      }
      this.save.write();
      if (attempt?.eligible) {
        result.record = '正在核对成绩…';
        void attempt
          .submit(proof)
          .then((ok) => {
            result.record = ok ? '成绩已验证 · 可查询排行榜' : '进度已保存在本机';
            if (ok) {
              void this.net.refresh(true).then(() => {
                if (this.net.connected && this.result === result) {
                  result.record = '成绩已验证  ·  余额 ' + this.net.wallet.balance + ' 金币';
                  this.refresh();
                }
              });
            }
          })
          .catch(() => (result.record = '本机已通关 · 联机成绩未确认'))
          .finally(() => this.refresh());
      } else if (this.net.enabled) result.record = '本地成绩 · 本局不计排名';
    }
    // Save and submit immediately. Only the presentation waits for the last move.
    if (this.motion && this.g.tickResult) this.go('celebrate');
    else this.showResult();
  }
  private showResult() {
    this.go('result');
    this.sound(this.result.won ? 'win' : 'fail');
    if (this.result.won && this.motion)
      this.effects.push({ x: this.v.mid, y: this.v.h * 0.39, age: 0, good: true, large: true });
  }
  spin(index: number, message: string) {
    const from = this.spinAngle % 360,
      goal = (360 - index * 45) % 360;
    this.wheel = { age: 0, from, distance: ((goal - from + 360) % 360) + 1080, message };
    this.sound('good');
    this.refresh();
  }
  update(dt: number) {
    if (this.hidden || this.closed) return;
    if (!this.ready) {
      if (this.dirty && this.v) this.render();
      return;
    }
    dt = Math.min(dt, 0.15);
    if (this.v.resize(sdk)) this.cancel();
    this.net.tick();
    this.g.pageTick?.(dt);
    if (!this.frozen) this.g.tick(dt);
    else if (this.page === 'celebrate' && this.g.tickResult?.(dt)) this.showResult();
    else if (this.page === 'result' && this.motion) this.g.tickResult?.(dt);
    if (this.transition) {
      const t = this.transition;
      t.age += dt;
      const r = Math.max(0, 1 - t.age / (t.style === 'dissolve' ? 0.28 : 0.21)) ** 3;
      this.v.motion(
        1 - r * (t.style === 'dissolve' ? 1 : 0.38),
        t.style === 'slide' ? this.v.w * r * t.direction : 0,
        t.style === 'rise' ? 18 * r : 0,
        t.style === 'zoom' ? 1 - r * 0.15 * t.direction : 1,
      );
      if (!r) this.transition = null;
    }
    if (this.wheel) {
      const a = this.wheel;
      a.age += dt;
      const progress = this.motion ? Math.min(1, a.age / 2.75) : 1;
      this.spinAngle = a.from + a.distance * (1 - (1 - progress) ** 4);
      if (progress >= 1) {
        this.toast(a.message);
        this.sound('coin');
        this.wheel = null;
      }
      this.refresh();
    }
    if (this.effects.length) {
      this.effects = this.effects.filter((s) => (s.age += dt) < (s.large ? 0.84 : 0.38));
      this.refresh();
    }
    if (this.toastText && Date.now() > this.toastUntil) {
      this.toastText = '';
      this.refresh();
    }
    if (this.dirty) this.render();
  }
  private render() {
    this.dirty = false;
    const v = this.v;
    v.begin();
    if (!this.ready) {
      v.box(-v.left, -v.top, v.screenW, v.screenH, '#102634');
      const y = v.h / 2;
      const status = this.loadError ? '图像加载未完成' : '正在准备';
      v.text(this.g.title + '  ·  ' + status, v.mid, y - 32, 22, '#FFF5D8', v.w - 30, true);
      if (!this.loadError) {
        const width = Math.min(v.w - 64, 266);
        const progress = this.artTotal ? this.artReady / this.artTotal : 0;
        v.box(v.mid - width / 2, y, width, 6, '#264553', 3);
        if (progress) v.box(v.mid - width / 2, y, width * progress, 6, '#FFCA61', 3);
        v.text(openingMove[this.g.id] || '', v.mid, y + 36, 15, '#D1E7EB', v.w - 34, true);
      }
      if (this.loadError)
        v.button(
          '重新加载',
          '重新加载',
          v.mid - 93,
          v.h / 2 + 35,
          186,
          54,
          () => {
            void this.loadArt().then(() => this.finishBoot());
          },
          'hot',
        );
    } else {
      if (this.dev && host.document) {
        const key = host.document
          .querySelector?.('[data-game-dev-tools]')
          ?.shadowRoot?.querySelector?.('[data-toggle]');
        if (key && !key.style.left) {
          const home = this.page === 'home',
            play = this.page === 'play';
          const y =
            home && v.street && !v.wide
              ? Math.floor(host.innerHeight * 0.4)
              : home && v.wide
                ? Math.floor(host.innerHeight * (v.street ? 0.36 : 0.64))
                : home
                  ? 66
                  : play
                    ? 88
                    : v.wide
                      ? 7
                      : 13;
          key.style.top = 'max(' + y + 'px, env(safe-area-inset-top))';
        }
      }
      const outfit = this.equip;
      v.t = palette(v.style, outfit['主题色'], outfit['主题']);
      if (this.data.highContrast)
        Object.assign(v.t, {
          ink: '#071930',
          card: '#FFFFFF',
          panel: '#FFFDEE',
          soft: '#C7E4ED',
          sub: '#173554',
          bad: '#8F251C',
          accent: '#005453',
          accentInk: '#FFFFFF',
          hot: '#FFCE22',
          action: '#071930',
        });
      render(this);
      for (const s of this.effects) {
        const r = s.age / (s.large ? 0.84 : 0.38),
          effect = s.effect || outfit['特效'],
          ice = effect === 'ice-spark';
        const n = s.large ? 18 : outfit['特效'] || s.good ? 9 : 4;
        const size = (1 - r) * (s.large ? 34 : 14);
        for (let i = 0; i < n; i++) {
          const a = (2 * Math.PI * i) / n;
          const d =
            (s.radius || (s.large ? Math.min(v.w, v.h) * 0.5 : 48)) *
            (0.3 + Math.sqrt(r)) *
            (1 - 0.07 * (i % 3));
          const x = s.x + Math.cos(a) * d,
            y = s.y + Math.sin(a) * d + (s.large ? 49 : 18) * r * r;
          if (ice) {
            v.dot(x, y, size * 0.38, '#4DBFF968', '#90FDFF', Math.max(1.2, size * 0.09));
            if (size > 8) v.dot(x - size * 0.12, y - size * 0.15, size * 0.1, '#FCFFFF');
          } else if (s.good || effect === 'bloom')
            v.image(12, x, y, size, size, '#FFFFFF', r * 200);
          else v.dot(x, y, size * 0.27, v.t.hot);
        }
      }
    }
    v.end();
  }
  snapshot() {
    const v = this.v;
    const safe = this.pendingEntry?.secret;
    return {
      id: this.g.id,
      engine: 'Creator',
      screen: this.page,
      tab: this.tab,
      mode: this.mode,
      level: this.level,
      ready: this.ready,
      art: Object.keys(v.frames).length,
      dev: this.dev,
      trial: this.trial,
      hidden: this.hidden,
      w: v.w,
      h: v.h,
      left: v.left,
      top: v.top,
      screenW: v.screenW,
      screenH: v.screenH,
      hits: v.hits.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })),
      text: safe ? [] : v.words,
      game: this.g.snapshot(),
      online: this.net.connected,
      room: this.net.room?.code,
      roomState: this.net.room?.status,
      effects: this.effects.length,
      ads: this.ads,
      balance: this.net.wallet?.balance,
      saveFailed: this.save.failed,
      equipped: this.equip,
    };
  }
}
