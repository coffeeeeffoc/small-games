import {
  _decorator,
  Component,
  UITransform,
  input,
  Input,
  EventTouch,
  EventMouse,
  view,
  game as engine,
  Game,
  AudioSource,
  AudioClip,
  resources,
  EditBox,
  Label,
  VerticalTextAlignment,
  Size,
} from 'cc';
import {
  createGame,
  placeStriker,
  shoot,
  step,
  chooseShot,
  scoresFor,
  sideColor,
  starsFor,
  STEP,
} from '../../src/core.mjs';
import {
  createMultiplayerMatch,
  shootFriends,
  stepFriends,
  placeFriendsStriker,
  friendsScore,
  remainingFriends,
  chooseFriendsShot,
  seatToWorld,
  worldToSeat,
} from '../../src/friends-core.mjs';
import { listenForInvitations, readInvitation } from '../../src/friends.mjs';
import { FRIEND_COLORS, FRIEND_LEVELS } from '../../src/friends-content.mjs';
import { createClubCommunity } from '../../src/community.mjs';
import { createLessonRanking } from '../../src/lesson-rank.mjs';
import {
  createAimGesture,
  updateAimGesture,
  controlRanges,
  readControls,
  WIDE_FULL_POWER_PULL,
} from '../../src/aim.mjs';
import { createDevSession } from '../../../../../platforms/dev-tools/session.mjs';
import { LEVELS, endlessRules } from '../../src/content.mjs';
import { unlocked } from '../../src/storage.mjs';
import { trialWallet, transactTrial } from '../../src/club-trial.mjs';
import { GOODS, LOCAL_GOODS, STICKERS, ownsGood, equippedGoods, transact, newWallet } from '../../src/club-wallet.mjs';
import { TableView, ink, muted, gold, node } from './TableView';
import type { TableEffect } from './TableView';
import { ClubWheel } from './ClubWheel';
import { ClubSave } from './ClubSave';
import { drawMenu, TABLES, TRICKS } from './ClubMenus';
import { ClubSocial, playerTag, communityScreens } from './ClubSocial';
import { ClubOverlay } from './ClubOverlay';
type PageState = { screen: string; page: number; levelPage: number; restoreSelection?: () => void };
const pageGroup = (screen: string) =>
  screen === 'rooms' ? 'lobby' : screen === 'tricks' ? 'tables' : screen;
const { ccclass } = _decorator;
const host = globalThis as any;
const clone = (x: any) => JSON.parse(JSON.stringify(x));
const newId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
const soundPriority: Record<string, number> = {
  wall: 1, collision: 2, strike: 3, ice: 4, pocket: 5, queen: 6, scratch: 7,
};

@ccclass('CarromTable')
export class CarromTable extends Component {
  v!: TableView;
  save = new ClubSave();
  community: any;
  game: any;
  screen = 'home';
  mode = 'classic';
  count = 2;
  page = 0;
  levelPage = 0;
  notice = '';
  online = false;
  private ai = false;
  private matchId = '';
  private lessonRank: ReturnType<typeof createLessonRanking>;
  private resultAttempt = '';
  private variant = 'classic';
  private hold: any = null;
  private effects: TableEffect[] = [];
  private fraction = 0;
  private think = 0;
  private asleep = false;
  private audio!: AudioSource;
  private clips: Record<string, AudioClip> = {};
  private prevSound = 0;
  private uiReady = false;
  private viewKey = '';
  private displayKey = '';
  private statusLabel: Label | null = null;
  private boardScore: Label | null = null;
  private busy = false;
  private screenEpoch = 0;
  private leavingTable = false;
  lobbyData: any = null;
  social = new ClubSocial(this);
  overlay = new ClubOverlay(this);
  private history: PageState[] = [];
  private heartbeatIn = 0;
  private heartbeatPending = false;
  private reactionsIn = 0;
  private reactionsPending = false;
  private reactionKey = '';
  private reactionText = '';
  private reactionUntil = 0;
  private pickingReaction = false;
  private serverOffset = 0;
  private roomKey = '';
  private netEnd: any = null;
  private roomAttached = false;
  private queuedInvitation = '';
  private stopInvitations?: () => void;
  private editor: EditBox | null = null;
  private editorTitle = '';
  private editingNickname = '';
  private editingPassword = false;
  private roomPassword = '';
  private editAction: ((s: string) => void) | null = null;
  dev: any;
  showLengths() {
    this.go('guideLengths');
  }
  settingsFrom = 'home';
  controls = readControls(null);
  private baseline = 500;
  private guideEnabled: boolean | null = null;
  private get freeGuide() {
    return (
      (this.variant === 'training' &&
        (this.screen === 'play' || (this.screen === 'pause' && this.settingsFrom === 'play')) &&
        !this.online) ||
      (!host.SmallGamesPublishingConfig?.adsEnabled && !host.SmallGamesRewardAds?.available)
    );
  }
  get guideEntitled() {
    return this.trial || this.freeGuide || this.guideUnlocked || this.dev?.get('guide');
  }
  private guideUnlocked = false;
  private devCleanup?: () => void;
  get trial() {
    return this.dev?.get('all') === true;
  }
  refreshDebug() {
    if (!this.trial) {
      this.sandbox = null;
      this.trialChanged = false;
    } else if (!this.online && this.settingsFrom === 'play') this.freePlay = true;
    this.render();
  }
  private get debug() {
    return this.trial || this.dev?.get('levels') === true;
  }
  get rules() {
    return this.game?.endlessRules ?? endlessRules(host.__SMALL_GAMES_BUILD__?.endlessRules);
  }
  get guideAvailable() {
    return this.guideEntitled || host.SmallGamesRewardAds?.available;
  }
  get guideVisible() {
    return !!this.guideEntitled && (this.guideEnabled ?? true);
  }
  openSettings() {
    this.settingsFrom = this.screen;
    this.go('pause');
  }
  toggleGuide() {
    if (this.guideEntitled) {
      this.guideEnabled = !this.guideVisible;
      this.render();
      return;
    }
    const epoch = this.screenEpoch;
    if (!host.SmallGamesRewardAds?.available) return;
    void this.act(async () => {
      const result = await host.SmallGamesRewardAds.offer({ id: 'carrom-guide' });
      if (!this.isValid || epoch !== this.screenEpoch || this.screen !== 'pause') return;
      if (result?.status !== 'completed') {
        this.alert('完整观看后可开启球路提示');
        return;
      }
      this.guideUnlocked = this.guideEnabled = true;
      this.render();
    });
  }
  private freePlay = false;
  async start() {
    this.v = new TableView(this.node);
    this.audio = this.node.addComponent(AudioSource);
    for (const name of ['wood', 'pocket', 'chime', 'cushion', 'scratch', 'ice'])
      resources.load(name, AudioClip, (e, a) => {
        if (!e) this.clips[name] = a;
      });
    await this.save.open();
    if (!this.isValid) return;
    this.controls = this.save.readHandControls();
    const cache = this.save.data.roomCache ?? {};
    const storage = {
      getItem: (k: string) => cache[k] || null,
      setItem: (k: string, v: string) => {
        cache[k] = v;
        void this.save
          .edit((d) => {
            (d.roomCache ??= {})[k] = v;
          })
          .catch(() => {});
      },
      removeItem: (k: string) => {
        delete cache[k];
        void this.save
          .edit((d) => {
            if (d.roomCache) delete d.roomCache[k];
          })
          .catch(() => {});
      },
    };
    this.community = createClubCommunity({
      storage,
      onRoom: (r: any) => this.receive(r),
      onError: (e: any) => this.reportError(e),
    });
    this.lessonRank = createLessonRanking(this.community, this.save, (s: string) => {
      if (this.isValid) this.alert(s);
    }, (attemptId: string) => {
      if (!this.isValid) return;
      if (this.screen === 'result' && this.resultAttempt === attemptId) this.alert('+10 金币');
      void this.fetchWallet().then(() => {
        if (this.isValid && ['home','club','shop','result'].includes(this.screen)) this.render();
      }).catch(error => this.reportError(error));
    });
    void this.lessonRank.flush().catch(() => {});
    const enabled = host.__SMALL_GAMES_BUILD__?.type
      ? host.__SMALL_GAMES_BUILD__.type === 'development'
      : !!host.SmallGamesDev?.isEnabled?.();
    this.dev = createDevSession(host, enabled, [
      { id: 'all', label: '全部功能试玩', initial: true },
      { id: 'levels', label: '解锁全部关卡' },
      { id: 'guide', label: '模拟广告球路权益' },
    ]);
    if (enabled)
      this.devCleanup = host.SmallGamesDev?.registerActions?.([
        {
          id: 'carrom-tools',
          label: '权益、控制台与请求',
          dismiss: true,
          run: () => {
            if (this.screen !== 'home' && this.screen !== 'play') return;
            this.settingsFrom = this.screen;
            this.go('dev');
          },
        },
      ]);
    input.on(Input.EventType.MOUSE_WHEEL, this.scroll, this);
    input.on(Input.EventType.TOUCH_START, this.down, this);
    input.on(Input.EventType.TOUCH_MOVE, this.move, this);
    input.on(Input.EventType.TOUCH_END, this.up, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    engine.on(Game.EVENT_HIDE, this.hide, this);
    engine.on(Game.EVENT_SHOW, this.show, this);
    host.addEventListener?.('blur', this.onBlur);
    this.uiReady = true;
    this.fit();
    this.enter('home');
    if (this.community.enabled) void this.fetchWallet().then(() => {
      if (this.isValid && ['home','shop','club','profile'].includes(this.screen)) this.render();
    }).catch(() => {});
    // Read-only positions and state also support the Shell's embedded game acceptance checks.
    host.__carromView = () => this.snapshot();
    if (this.community.enabled) {
      this.stopInvitations = listenForInvitations(host, (code: string) => {
        this.queuedInvitation = code;
        this.openQueuedInvitation();
      });
    }
  }
  private openQueuedInvitation() {
    if (!this.isValid || this.busy || !this.queuedInvitation) return;
    const code = this.queuedInvitation;
    this.queuedInvitation = '';
    const rooms = this.community.rooms;
    if (rooms.room && rooms.room.code !== code) {
      this.alert('收到棋桌邀请 ' + code + '，请先离开当前棋桌，再用此房号加入');
      return;
    }
    if (rooms.room?.code === code) {
      if (this.screen !== 'room' && this.screen !== 'play') this.go('room');
      return;
    }
    if (rooms.recoveryCode === code) void this.resumeRoom();
    else void this.joinRoom(code);
  }
  onDestroy() {
    input.off(Input.EventType.MOUSE_WHEEL, this.scroll, this);
    input.off(Input.EventType.TOUCH_START, this.down, this);
    input.off(Input.EventType.TOUCH_MOVE, this.move, this);
    input.off(Input.EventType.TOUCH_END, this.up, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    engine.targetOff(this);
    host.removeEventListener?.('blur', this.onBlur);
    this.stopInvitations?.();
    this.devCleanup?.();
    this.dev?.dispose();
    this.community?.dispose();
    this.save.close();
    host.SmallGamesRewardAds?.cancel?.();
    delete host.__carromView;
  }
  private onBlur = () => {
    this.cancel();
  };
  private hide() {
    this.v?.finishTransition();
    this.cancel();
    this.asleep = true;
    this.fraction = 0;
    if (this.screen === 'play' && !this.online) this.openSettings();
  }
  private show() {
    this.asleep = false;
    this.overlay.resume();
    this.heartbeatIn = 0;
    this.fraction = 0;
  }
  private fit(force = false) {
    const s = view.getVisibleSize(), tap = !host.wx && host.SmallGamesTapViewport,
      key = s.width + '/' + s.height + '/' + (tap ? tap.top + '/' + JSON.stringify(tap.menu) : '');
    if (this.viewKey === key && !force) return;
    if (!force) this.v.finishTransition();
    this.viewKey = key;
    let w = s.width,
      h = s.height,
      dx = 0,
      dy = 0;
    try {
      const win = host.wx?.getWindowInfo?.(),
        safe = win?.safeArea;
      if (safe && win.windowWidth && win.windowHeight) {
        const top = Math.max(safe.top, host.wx.getMenuButtonBoundingClientRect?.()?.bottom || 0);
        const sx = s.width / win.windowWidth,
          sy = s.height / win.windowHeight;
        w = (safe.right - safe.left) * sx;
        h = (safe.bottom - top) * sy;
        dx = ((safe.right + safe.left - win.windowWidth) * sx) / 2;
        dy = ((win.windowHeight - top - safe.bottom) * sy) / 2;
      }
    } catch {}
    if (tap?.top) {
      const reserve = tap.top * s.height / host.innerHeight;
      h -= reserve;
      dy -= reserve / 2;
    }
    this.v.resize(w, h, this.screen === 'play' || this.screen === 'result');
    if (tap) {
      const scale = this.v.scale * host.innerHeight / s.height;
      this.v.bleedTop = tap.top / scale;
      this.v.tap = tap.project(this.v.width, this.v.h, scale, undefined, (host.innerHeight + tap.top - this.v.h * scale) / 2);
    } else {
      this.v.tap = undefined;
      this.v.bleedTop = 0;
    }
    const pos = this.v.layer.position;
    this.v.layer.setPosition(pos.x + dx, pos.y + dy);
    this.cancel();
    this.render();
  }
  back() {
    if (this.shopLarge) {
      if (this.transitionDemo!==null) {
        this.v.prepareTransition(this.save.data.reduced,true,false,this.transitionDemo);
        this.transitionDemo=null;
      }
      this.shopLarge=false;
      this.fit(true);
      return;
    }
    if (this.wheel?.closePanel()) return;
    const previous = this.history.pop();
    previous?.restoreSelection?.();
    this.enter(previous?.screen || 'home', previous);
  }
  go(s: string, replace = false) {
    if (s === this.screen) return;
    if (s === 'home') this.history = [];
    else if (s === 'play' || s === 'result') this.history = [{ screen: 'home', page: 0, levelPage: 0 }];
    else if (!replace)
      this.history.push({
        screen: this.screen,
        page: this.page,
        levelPage: this.levelPage,
        restoreSelection: this.social.captureSelection(),
      });
    this.enter(s);
  }
  private enter(s: string, saved?: PageState) {
    if (s !== this.screen) {
      if (s !== 'edit' && (this.screen === 'joinRoom' || this.screen === 'roomSetup'))
        this.roomPassword = '';
      if (pageGroup(s) !== pageGroup(this.screen))
        this.v.prepareTransition(this.save.data.reduced, !!saved || s === 'home',
          this.screen === 'play' || s === 'play');
      else this.v.finishTransition();
      this.screenEpoch++;
      host.SmallGamesRewardAds?.cancel?.();
    }
    this.shopLarge=false;
    this.transitionDemo=null;
    this.wheel = s === 'wheel' ? new ClubWheel(this) : null;
    if (s === 'ranks' && !saved) this.social.resetBoard();
    this.screen = s;
    this.notice = '';
    this.hold = null;
    this.pickingReaction = false;
    this.page = saved?.page ?? 0;
    if (saved) this.levelPage = saved.levelPage;
    else if (s === 'levels')
      this.levelPage = Math.floor(
        Math.max(
          0,
          LEVELS.findIndex((l: any) => !this.save.data.legacy.stars[l.id]),
        ) / 6,
      );
    if (s === 'room') this.roomAttached = true;
    if (s === 'home') {
      this.roomAttached = false;
      this.roomKey = '';
      this.online = false;
    }
    this.fit(true);
    if (this.community.enabled && ['shop', 'bag', 'appearance', 'goodsDetail', 'wheel', 'tasks', 'club', 'profile'].includes(s))
      void this.fetchWallet().then(() => {
        if (this.screen === s && this.isValid) this.render();
      }).catch(() => {});
    if (communityScreens.has(s) || (s === 'home' && !this.lobbyData)) void this.reloadLobby();
    if (s === 'ranks') void this.social.loadBoard();
  }
  syncDisplayState() {
    if (host.parent && host.parent !== host)
      host.parent.postMessage(
        {
          type: 'small-games:display-state',
          gameId: 'carrom-club',
          screen: this.screen === 'home' && !this.overlay.modal ? 'home' : 'playing',
        },
        '*',
      );
  }
  alert(text: string) {
    this.notice = text || '操作失败，请重试';
    if (this.uiReady && this.isValid) this.render();
  }
  async act(fn: () => any) {
    if (this.busy) return;
    this.busy = true;
    try {
      await fn();
    } catch (e) {
      const detail=this.reportError(e);
      if (!detail && this.isValid && this.screen !== 'home') this.alert('未收到棋社确认，请联网后重试');
    } finally {
      this.busy = false;
      this.openQueuedInvitation();
    }
  }
  private lobbyRequest = 0;
  private lobbyPageEpoch = -1;
  async reloadLobby(background = false) {
    if (!this.community.enabled) return;
    if (!background) this.lobbyPageEpoch = this.screenEpoch;
    const request = ++this.lobbyRequest;
    try {
      const data = await this.community.lobby();
      if (request === this.lobbyRequest && this.isValid) {
        const recovering = this.serviceState === 'offline';
        // The server selects active publications. A blank title or body cannot open a useful panel.
        data.announcements = (data.announcements ?? []).filter((item: any) =>
          typeof item?.title === 'string' && item.title.trim() &&
          typeof item.body === 'string' && item.body.trim());
        const titleChanged = data.onlineCount !== this.lobbyData?.onlineCount ||
          data.announcements[0]?.title !== this.lobbyData?.announcements?.[0]?.title;
        const contactsChanged = this.screen === 'contacts' &&
          ['incoming','outgoing','friends'].some(key =>
            JSON.stringify(data[key]) !== JSON.stringify(this.lobbyData?.[key]));
        this.lobbyData = data;
        this.setServiceState('ready');
        this.overlay.received();
        if (recovering) void this.fetchWallet().then(() => {
          if (this.isValid && ['home','shop','club','bag','appearance','goodsDetail','tasks','wheel'].includes(this.screen)) this.render();
        }).catch(error => this.reportError(error));
        if (contactsChanged || (this.screen === 'home' && titleChanged) ||
            (this.lobbyPageEpoch === this.screenEpoch && this.screen !== 'edit')) {
          this.lobbyPageEpoch = -1;
          this.render();
        }
      }
    } catch (e) {
      if (request === this.lobbyRequest && this.isValid) this.reportError(e);
    }
  }
  private menuRefreshPending = false;
  render() {
    if (!this.uiReady) return;
    // Keep the original press target alive when a response arrives between touch down and up.
    if ((this.hold?.target || this.touchingList) && ['ranks','home','contacts','club','lobby','rooms'].includes(this.screen)) {
      this.menuRefreshPending = true;
      return;
    }
    this.menuRefreshPending = false;
    this.reactionNode = null;
    this.social.list = null;
    const editValue = this.editor?.isValid ? this.editor.string : this.editingNickname;
    this.v.clear(this.screen, equippedGoods(this.clubWallet, this.walletNow),
      !!(this.save.data.table || this.save.data.legacy.match || this.community.rooms.room || this.community.rooms.recoverable));
    this.statusLabel = null;
    this.boardScore = null;
    this.editor = null;
    this.displayKey = '';
    if (this.screen === 'play') {
      this.drawPlay();
      if (this.online) this.drawReactionControls();
      if (this.online && this.community.rooms.pending)
        this.v.iconButton('重试上一杆', 'refresh', this.v.wide ? 515 : 173,
          this.v.wide ? 228 : this.v.h - 112, () => this.act(() => this.community.rooms.retry()));
    } else if (this.screen === 'edit') this.drawEdit(editValue);
    else drawMenu(this);
    this.overlay.sync();
  }
  enablePageEditor(enabled: boolean) {
    if (this.editor?.isValid) this.editor.enabled = enabled;
  }
  private hit(x: number, y: number) {
    return this.overlay.hit(x, y) ?? (this.overlay.modal ? undefined : this.v.hit(x, y));
  }
  unlocked(j: number) {
    return this.debug || unlocked(this.save.data.legacy, j);
  }
  stars() {
    return this.game?.players ? 0 : starsFor(this.game);
  }
  nextLesson() {
    const g = this.game;
    if (this.online || (this.freePlay && !this.trial) || !g?.levelId || !this.stars()) return null;
    const index = LEVELS.findIndex((l: any) => l.id === g.levelId);
    return index >= 0 && index + 1 < LEVELS.length && this.unlocked(index + 1) ? LEVELS[index + 1] : null;
  }
  resultSummary() {
    const g = this.game;
    const level = !g.players && LEVELS.find((l: any) => l.id === g.levelId);
    const exercise = !g.players && (level || this.variant !== 'classic');
    const training = this.variant === 'training';
    const endless = this.variant === 'endless';
    const mode = training
      ? '自由练习'
      : level?.title ||
        TRICKS.find((t) => t[0] === this.variant)?.[1] ||
        TABLES.find((t) => t[0] === this.mode)?.[1] ||
        '棋社对局';
    const viewer = this.online ? this.community.rooms.room?.you : 0;
    const player = g.players?.[viewer];
    const rank = player && g.ranking?.find((r: any) => r.playerId === player.id);
    const won = rank ? rank.won : g.winner === viewer;
    let title = won ? '你赢了' : '对手获胜';
    let detail = '';
    let icon = won ? 'trophy' : 'disks';
    let stats: { label: string; value: string }[];
    if (endless) {
      title = g.endlessScore + ' 分';
      icon = 'target';
      detail = g.message;
      stats = [
        { label: '本局出杆', value: g.playerShots + ' 杆' },
        { label: '个人最高', value: Math.max(this.save.data.best || 0, g.endlessScore) + ' 分' },
      ];
    } else if (exercise) {
      title = won ? '清台成功' : '挑战未通过';
      detail = level && won
        ? this.stars() === 3
          ? '三星达成 · ' + g.playerShots + ' 杆清台，零犯规'
          : '冲三星：' + level.par + ' 杆内清台，且零犯规'
        : g.message;
      stats = [
        {
          label: '本局用杆',
          value: g.playerShots + (g.shotLimit ? ' / ' + g.shotLimit : '') + ' 杆',
        },
        { label: '犯规', value: g.fouls + ' 次' },
      ];
    } else if (g.players) {
      const tied = g.winner == null;
      if (tied) {
        title =
          (this.online || this.ai) && rank && !rank.won ? '第 ' + rank.rank + ' 名' : '并列第一';
        icon = 'disks';
        const tiedNames = g.players.flatMap((p: any, i: number) =>
          g.ranking?.some((r: any) => r.playerId === p.id && r.won) ? [this.playerLabel(p, i)] : [],
        );
        detail = tiedNames.join('、') + ' 同分';
      } else if ((!this.online && !this.ai) || !won) {
        const doubles = ['classic-doubles', 'doubles'].includes(g.mode);
        title = doubles
          ? (g.winnerTeam === 0 ? '白队' : '黑队') + '获胜'
          : this.playerLabel(g.players[g.winner], g.winner) + '获胜';
        if (!this.online && !this.ai) icon = 'trophy';
      }
      const colors = ['colors', 'polarity'].includes(g.mode);
      stats = g.players.map((p: any, i: number) => {
        const side = p.color === 'white' ? ' · 白子' : p.color === 'black' ? ' · 黑子' : '';
        return {
          label: this.playerLabel(p, i) + side,
          value: colors ? '余 ' + remainingFriends(g, i) + ' 子' : friendsScore(g, i) + ' 分',
        };
      });
    } else {
      if (!won && this.ai) title = '阿洛获胜';
      stats = scoresFor(g).map((score: number, i: number) => ({
        label: i === 0 ? '我方 · 白子' : '对方 · 黑子',
        value: score + ' 分',
      }));
    }
    if (g.message?.includes('红后尚未补进时清台')) detail = '清台方未完成红后补进，按规则判负。';
    const receipts = this.save.data.wallet.receipts;
    let reward = '';
    if (!training) {
      if (this.community.enabled || (this.trial && this.freePlay)) reward = this.notice;
      else if (receipts.includes('bonus/' + this.matchId)) reward = '+20 金币';
      else if (receipts.includes('finish/' + this.matchId)) reward = '+10 金币';
      else if (this.freePlay) reward = '开发试玩 · 不计入成长';
    }
    return { title, mode, detail, icon, stats, stars: level ? this.stars() : null, reward };
  }
  ruleText() {
    if (this.variant === 'training') return '不限杆数，将三枚棋子送入袋口。';
    if (this.variant === 'endless')
      return '进袋后随机补子，连续 ' + this.rules.missLimit + ' 杆未进球结束。';
    return !this.game?.players && this.game?.levelId
      ? LEVELS.find((l: any) => l.id === this.game.levelId)?.tip || '限杆清台'
      : TRICKS.find((t) => t[0] === this.variant)?.[2] ||
          TABLES.find((t) => t[0] === this.mode)?.[2] ||
          '盖住红后，清完本色';
  }
  tableIntent: '' | 'ai' | 'local' = '';
  chooseTable(intent: '' | 'ai' | 'local') {
    this.tableIntent = intent;
    this.go('tables');
  }
  setup(mode: string) {
    this.mode = mode;
    this.count = TABLES.find((t) => t[0] === mode)![3];
    this.go('setup');
  }
  startTable(ai: boolean) {
    this.lessonRank.start(null);
    this.ai = ai;
    this.online = false;
    this.variant = 'classic';
    this.matchId = newId();
    this.freePlay = this.trial;
    this.game = createMultiplayerMatch({
      mode: this.mode,
      players: Array.from({ length: this.count }, (_, i) => ({
        id: 'seat-' + i,
        name: ai ? (i ? ['', '阿洛', '小满', '青禾'][i] : '你') : '玩家' + (i + 1),
      })),
    });
    this.begin();
  }
  newSolo(levelId: string | null, variant: string) {
    this.mode = 'classic';
    this.variant = variant;
    this.ai = !levelId && variant === 'classic';
    this.online = false;
    this.matchId = newId();
    this.freePlay = this.trial || (!!levelId && !unlocked(
      this.save.data.legacy, LEVELS.findIndex((l: any) => l.id === levelId),
    ));
    this.game = createGame(levelId, variant, host.__SMALL_GAMES_BUILD__?.endlessRules);
    this.lessonRank.start(this.freePlay || this.debug ? null : levelId);
    this.begin();
  }
  private begin() {
    this.netEnd = null;
    this.roomAttached = false;
    this.hold = null;
    this.effects = [];
    this.think = 0.7;
    this.fraction = 0;
    this.go('play');
    this.checkpoint();
  }
  continueGame() {
    const t = this.save.data.table;
    if (t?.state?.phase === 'ready') {
      if (this.trial) this.lessonRank.start(null);
      else this.lessonRank.restore(t.rankProof, t.state.levelId);
      this.game = clone(t.state);
      this.ai = t.ai;
      this.online = false;
      this.matchId = t.id;
      this.mode = t.mode;
      this.variant = t.variant;
      this.count = t.count;
      this.freePlay = this.trial;
      this.begin();
    } else if (this.save.data.legacy.match) {
      this.lessonRank.start(null);
      this.game = clone(this.save.data.legacy.match);
      this.mode = 'singles';
      this.variant = 'classic';
      this.ai = !this.game.levelId;
      this.online = false;
      this.freePlay = this.trial;
      this.variant = this.game.variant === 'endless' ? 'endless' : 'classic';
      this.matchId = newId();
      this.begin();
    } else this.newSolo(null, 'classic');
  }
  private checkpoint() {
    if (
      this.online ||
      this.freePlay ||
      this.variant === 'training' ||
      !this.game ||
      this.game.phase !== 'ready'
    )
      return;
    const t = {
      state: clone(this.game),
      id: this.matchId,
      mode: this.mode,
      rankProof: this.lessonRank.checkpoint(),
      ai: this.ai,
      variant: this.variant,
      count: this.count,
    };
    return this.save
      .edit((d) => {
        d.table = t;
        d.legacy.match = null;
      })
      .catch((e) => this.alert(e.message));
  }
  exitPlay() {
    if (this.leavingTable) return;
    this.leavingTable = true;
    void this.leaveAfterShot().finally(() => {
      this.leavingTable = false;
    });
  }
  private async leaveAfterShot() {
    if (!this.online && this.screen === 'play') {
      const g = this.game;
      const advance = g.players ? stepFriends : step;
      while (g.phase === 'moving') {
        const start = Date.now();
        do {
          advance(g);
          g.events.length = 0;
        } while (g.phase === 'moving' && Date.now() - start < 12);
        if (g.phase === 'moving')
          await new Promise<void>((resolve) => this.scheduleOnce(() => resolve(), 0));
      }
      if (g.phase === 'over') await this.finish();
      else await this.checkpoint();
    }
    if (this.isValid) this.go('home');
  }
  again() {
    if (this.online) {
      if (
        this.community.rooms.room?.hostId ===
        this.community.rooms.room?.players[this.community.rooms.room.you]?.id
      )
        void this.act(() => this.community.rooms.rematch());
      else this.go('room');
    } else if (this.game.players) this.startTable(this.ai);
    else this.newSolo(this.game.levelId, this.variant);
  }
  setting(k: string) {
    void this.act(async () => {
      await this.save.edit((d) => {
        if (k === 'reduced') d.reduced = !d.reduced;
        else d.legacy[k] = !d.legacy[k];
      });
      if (k === 'reduced' && this.save.data.reduced) this.effects = [];
      this.render();
    });
  }
  shopSelection = '';
  shopCurrent = false;
  shopLarge = false;
  private transitionDemo: string | null = null;
  previewTransition(effect:string) {
    if (this.screen!=='goodsDetail' && this.screen!=='appearance') return;
    this.v.prepareTransition(this.save.data.reduced,false,false,effect);
    this.transitionDemo=effect;
    this.shopLarge=true;
    this.fit(true);
  }
  previewChime() {
    if (this.clips.chime && this.save.data.legacy.sound) this.audio.playOneShot(this.clips.chime, .55);
  }
  networkWallet: any = null;
  private readonly pendingWallet = newWallet();
  private serviceState: 'connecting' | 'ready' | 'offline' = 'connecting';
  get serviceStatus() {
    if (!this.community?.enabled) return '离线棋桌';
    return this.serviceState === 'ready' ? '' : this.serviceState === 'offline' ? '棋社暂未连接' : '棋社连接中';
  }
  get coinsKnown() {
    return this.trial || !this.community?.enabled || !!this.networkWallet;
  }
  private setServiceState(next: 'ready' | 'offline') {
    if (this.serviceState === next) return;
    this.serviceState = next;
    if (this.screen === 'home' && this.uiReady && this.isValid) this.render();
  }
  reportError(error: any) {
    if (error?.code === 'SERVICE_UNAVAILABLE' || error?.code === 'NETWORK_ERROR'
        || error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      this.setServiceState('offline');
      return '';
    }
    const detail = String(error?.message || '操作未完成');
    this.alert(detail);
    return detail;
  }
  retryService() {
    if (!this.community?.enabled) return;
    void this.reloadLobby();
    void this.fetchWallet().then(() => {
      if (this.isValid && this.screen === 'home') this.render();
    }).catch(error => this.reportError(error));
  }
  private walletGeneration = 0;
  private walletClockOffset = 0;
  get walletNow() {
    return Date.now() + (this.community?.enabled && this.networkWallet ? this.walletClockOffset : 0);
  }
  ownsOnlineGood(id: string) {
    return this.networkWallet && ownsGood(this.networkWallet, id, Date.now() + this.walletClockOffset);
  }
  private receiveWallet(result: any) {
    ++this.walletGeneration;
    this.walletClockOffset = result.serverNow - Date.now();
    // The preview may open before the first account sync. Preserve any manual choices made meanwhile.
    if (!this.networkWallet && this.sandbox && !this.trialChanged) {
      this.sandbox.equipped = equippedGoods(result.wallet, result.serverNow);
    }
    this.networkWallet = result.wallet;
  }
  private trialChanged = false;
  private sandbox: ReturnType<typeof trialWallet> | null = null;
  get catalog() {
    return this.trial || this.community.enabled ? GOODS : LOCAL_GOODS;
  }
  get clubWallet() {
    const real = this.community?.enabled ? this.networkWallet ?? this.pendingWallet : this.save.data.wallet;
    if (!this.trial) return real;
    return this.sandbox ??= trialWallet(real, this.walletNow);
  }
  private async fetchWallet() {
    const generation = ++this.walletGeneration;
    const result = await this.community.wallet();
    if (this.isValid && generation === this.walletGeneration) this.receiveWallet(result);
  }
  async claimBulletin(id: string, coins: number) {
    if (this.trial) {
      const w = this.clubWallet, key = 'bulletin:' + id;
      if (!w.receipts.includes(key)) {
        w.balance += coins;
        w.receipts.push(key);
      }
      this.render();
      return '补偿到账 · 本机试玩';
    }
    ++this.walletGeneration;
    const result=await this.community.wallet('claim',id);
    if (this.isValid) {this.receiveWallet(result); this.render();}
    return result.message;
  }
  wheel: ClubWheel | null = null;
  async transactWallet(action: string, id = '') {
    if (this.trial) {
      const wallet = clone(this.clubWallet);
      if (action === 'equip' || action === 'unequip') this.trialChanged = true;
      const receipt = transactTrial(wallet, action, id, this.walletNow);
      this.sandbox = wallet;
      return receipt;
    }
    if (!this.community.enabled)
      return this.save.edit(d => {
        const previous = d.wallet.lastPrize;
        const message = transact(d.wallet,action,id,undefined,Math.random,Date.now(),LOCAL_GOODS);
        return {message, prize: previous !== d.wallet.lastPrize ? d.wallet.lastPrize : undefined};
      });
    ++this.walletGeneration;
    const result = await this.community.wallet(action,id,this.walletNow);
    this.receiveWallet(result);
    return result;
  }
  wallet(action: string, id = '') {
    void this.act(async () => {
      const {message} = await this.transactWallet(action,id);
      if (!this.isValid) return;
      if (this.screen==='goodsDetail' && this.shopSelection===id && (action==='equip' || action==='unequip')) this.shopCurrent=true;
      this.alert(message);
    });
  }
  canBonus() {
    if (this.trial && this.freePlay)
      return this.variant !== 'training' && !this.clubWallet.receipts.includes('bonus/' + this.matchId);
    return (
      !this.community.enabled && !this.freePlay &&
      !!host.SmallGamesRewardAds?.available &&
      this.save.data.wallet.receipts.includes('finish/' + this.matchId) &&
      !this.save.data.wallet.receipts.includes('bonus/' + this.matchId)
    );
  }
  claimBonus() {
    if (this.trial) {
      if (!this.canBonus()) return;
      transact(this.clubWallet, 'bonus', this.matchId);
      this.alert('试玩金币 +20');
      return;
    }
    const id = this.matchId,
      epoch = this.screenEpoch;
    void this.act(async () => {
      const result = await host.SmallGamesRewardAds.offer({ id: 'carrom-bonus' });
      if (
        !this.isValid ||
        this.screenEpoch !== epoch ||
        this.matchId !== id ||
        this.screen !== 'result'
      )
        return;
      this.alert(
        result?.status === 'completed'
          ? await this.save.award('bonus', id)
          : '视频未完成，本局基础金币已保留',
      );
    });
  }
  private finish() {
    if (this.screen === 'result') return;
    const id = this.matchId,
      stars = this.stars(),
      g = this.game,
      online = this.online,
      ai = this.ai;
    this.go('result');
    if (this.variant === 'training') return;
    if (this.freePlay) {
      if (this.trial) {
        transact(this.clubWallet, 'finish', id);
        this.alert('试玩金币 +10');
      } else this.alert('开发试玩 · 不计入成长');
      return;
    }
    this.resultAttempt = this.lessonRank.checkpoint()?.attemptId ?? '';
    if (!online && g.levelId && stars && !this.debug)
      void this.lessonRank.finish(g.levelId).catch(error => this.reportError(error));
    if (online) void this.fetchWallet().then(() => {
      if (this.screen === 'result' && this.matchId === id) this.alert(this.trial ? '实际账户 +10 金币' : '+10 金币');
    }).catch(error => this.reportError(error));
    if (online && this.trial) return;
    return this.save
      .edit((d) => {
        if (!online && d.table?.id === id) {
          d.table = null;
          d.legacy.match = null;
        }
        if (d.wallet.receipts.includes('finish/' + id)) return '本局奖励已领取';
        if (g.levelId && stars)
          d.legacy.stars[g.levelId] = Math.max(stars, d.legacy.stars[g.levelId] || 0);
        if (
          !g.levelId &&
          ai &&
          (g.players
            ? g.ranking?.find((r: any) => r.playerId === g.players[0].id)?.won
            : g.winner === 0)
        )
          d.legacy.wins++;
        d.best = Math.max(d.best || 0, g.endlessScore || 0);
        if (!this.community.enabled) return transact(d.wallet, 'finish', id);
        d.wallet.receipts.push('finish/' + id);
        return '';
      })
      .then((message) => {
        if (message && this.screen === 'result' && this.matchId === id) this.alert(message);
      })
      .catch((e) => this.alert(e.message));
  }
  private viewSeat() {
    if (!this.game?.players) return 0;
    const index = this.online
      ? (this.community.rooms.room?.you ?? 0)
      : this.ai
        ? 0
        : this.game.turn;
    return this.game.players[index]?.seat ?? 0;
  }
  private playerLabel(p: any, i: number) {
    if (this.online) return playerTag(this.community.rooms.room?.players.find((entry: any) => entry.id === p.id) ?? p);
    if (!this.online && !this.ai) return '玩家' + (i + 1);
    return p.name;
  }
  private turnCue() {
    const g = this.game;
    if (!g || (!g.players && !this.ai)) return null;
    const shared = !this.online && !this.ai;
    const room = this.online && this.community.rooms.room;
    const viewer = shared ? g.turn : this.online ? (room?.you ?? 0) : 0;
    const active = g.players?.[g.turn];
    let name = active ? this.playerLabel(active, g.turn) : g.turn === 0 ? '你' : '阿洛';
    if (!shared && viewer === g.turn) name = '你';
    const actor = name + '出杆';
    const seat = ((active?.seat ?? g.turn * 2) - (shared ? 0 : this.viewSeat()) + 4) % 4;
    if (['count', 'points', 'mixer'].includes(g.mode))
      return { actor, seat, target: g.mode === 'mixer' ? '争夺分值环' : '黑白均可打', color: '' };
    if (g.mode === 'hikone' && remainingFriends(g, viewer) === 0)
      return { actor, seat, target: '目标 · 红王', color: 'queen' };
    const color = g.players?.[viewer]?.color ?? sideColor(viewer);
    const palette = FRIEND_COLORS.find((entry) => entry.id === color);
    const disk = palette
      ? palette.name + '子 ' + palette.symbol
      : color === 'white'
        ? '白子'
        : '黑子';
    return { actor, seat, target: (shared ? '目标' : '我方') + ' · ' + disk, color };
  }
  scoreLine() {
    const g = this.game;
    if (this.online && g.mode === 'classic' && g.players)
      return g.players.map((p: any, i: number) =>
        (p.color === 'white' ? '白方' : '黑方') + '余 ' + remainingFriends(g, i) + ' 子',
      ).join('   ');
    if (g.players && ['classic', 'classic-doubles', 'hikone', 'colors', 'polarity'].includes(g.mode))
      return g.players
        .filter((p: any, i: number) => g.mode !== 'classic-doubles' || i < 2)
        .map((p: any, i: number) =>
          (g.mode === 'classic-doubles' ? (p.color === 'white' ? '白队' : '黑队') : this.playerLabel(p, i)) +
          '余' + remainingFriends(g, i) + '子')
        .join('  ');
    if (g.players)
      return g.players
        .map((p: any, i: number) => this.playerLabel(p, i) + ' ' + friendsScore(g, i) + '分')
        .join('   ');
    const left = g.coins.filter((c: any) => !c.pocketed && c.kind === 'white').length;
    if (this.variant === 'training') return '自由练习 · 剩 ' + left + ' 子 · 已用 ' + g.playerShots + ' 杆';
    if (g.levelId || this.variant !== 'classic')
      return this.variant === 'endless'
        ? g.endlessScore +
            ' 分   ·   ' +
            g.combo +
            ' 连击   ·   空杆 ' +
            g.misses +
            '/' +
            g.endlessRules.missLimit
        : '剩 ' + left + ' 白子 · 已用 ' +
            g.playerShots +
            ' / ' +
            (g.shotLimit || LEVELS.find((l: any) => l.id === g.levelId)?.shots || '—') +
            ' 杆';
    if (g.variant === 'classic') return '白方余 ' + left + ' 子   ·   黑方余 ' +
      g.coins.filter((c: any) => !c.pocketed && c.kind === 'black').length + ' 子';
    const [a, b] = scoresFor(g);
    return '白方 ' + a + '   ·   黑方 ' + b;
  }
  private drawPlay() {
    const v = this.v,
      g = this.game,
      h = v.h;
    const title =
      (this.variant === 'training' && '自由练习') ||
      (!g.players && LEVELS.find((l: any) => l.id === g.levelId)?.title) ||
      TRICKS.find((t) => t[0] === this.variant)?.[1] ||
      TABLES.find((t) => t[0] === this.mode)?.[1] ||
      '棋社对局';
    v.iconButton('返回主页', 'back', 12, v.wide ? 6 : 22, () => this.exitPlay());
    if (v.wide) {
      const size = Math.min(408, h - 65),
        y = 57;
      v.makeBoard(8, y, size);
      v.scenery(g, this.viewSeat());
      this.paint();
      const x = size + 25,
        width = 740 - x - 16;
      const edge = v.headerEnd(720, 22);
      v.art('walnut', x - 3, 17, width - 65 - (720 - edge), 54);
      v.text(title, x + 8, 19, width - 87 - (720 - edge), 46, 22, '#fff1be');
      v.settingsButton(edge - 46, 22, () => this.openSettings());
      v.shotHud(x, 92, width, 56, this.ruleText(), !!this.turnCue());
      v.art('walnut', x, 163, width, 68);
      this.statusLabel = v.text('', x + 18, 166, width - 36, 59, 16, '#fff1ce');
      v.slider(x + 66, h - 105, width - 132, 46);
      v.cancelSlot(this.clubWallet.equipped['布局'] === 'west-seat' ? x : x + width - 60, h - 110);
      this.paint();
      this.hud();
      return;
    }
    const edge = v.headerEnd(377, 5);
    const split = edge < 210 && v.tap?.below(331, 5, 46, 46) === 5;
    const gear = (split ? 377 : edge) - 46;
    v.text(title, split ? 8 : 72,9,split ? edge - 12 : gear-85,47,split ? 17 : 22,'#fff2d4');
    v.settingsButton(gear,5,() => this.openSettings());
    v.plate('blue',27,75,183,46);
    v.plate('red',195,75,166,46);
    const second=this.online && this.community.rooms.room?.you===1;
    if (second) v.art('head-boy',11,71,51,51);
    else v.portrait(36,96,24);
    if (second) v.portrait(354,96,24);
    else v.art(g.levelId||this.variant==='training'?'gold-crown':'head-girl',329,71,50,51);
    this.boardScore = v.text('',65,75,258,44,16,'#fff7da');
    const size=Math.min(378,h-361), top=Math.max(175,(h-size)*.39);
    v.shotHud(20,top-49,350,42,this.ruleText(),!!this.turnCue());
    v.makeBoard((390 - size) / 2, top, size);
    v.scenery(g, this.viewSeat());
    this.paint();
    v.plate('copper', 26, top + size + 63, 338, 51);
    this.statusLabel = v.text('', 36, top + size + 64, 318, 48, 16, '#fff1ce');
    v.slider(77, top + size + 9, 236, 46);
    v.cancelSlot(this.clubWallet.equipped['布局'] === 'west-seat' ? 11 : 319, top + size + 4);
    this.paint();
    this.hud();
  }
  private hud() {
    if (!this.statusLabel) return;
    const g = this.game;
    const room = this.online && this.community.rooms.room;
    const cue = this.turnCue();
    if (cue) this.v.showTurn(cue);
    const clock =
      room && g.phase === 'ready'
        ? Math.max(0, Math.ceil((room.turnDeadline - this.serverOffset - Date.now()) / 1000)) + '秒'
        : '';
    let outcome = '';
    if (g.phase === 'ready') {
      if (this.hold?.gesture)
        outcome = this.hold.gesture.cancelReady ? '松手撤杆，移出可继续瞄准' : '松手出杆，也可拖到「撤杆」取消';
      else if (!g.shots && this.controlled()) outcome = '按住底线上的母球，向后拉，松手出杆';
      else if (g.variant === 'endless' && g.misses === g.endlessRules.missLimit - 1 && g.misses)
        outcome = '再空一杆就结束，进一子即可续局';
      else if (g.shots && !g.players && !g.levelId && !['classic', 'legacy', 'endless'].includes(g.variant))
        outcome = g.shotFoul ? '母球落袋，本杆进子返场'
          : g.shotPots.length ? '本杆进 ' + g.shotPots.length + ' 子'
          : '沿底线换个角度，再试一杆';
      else if (g.shots) outcome = g.message;
    }
    const emote = this.online && Date.now() < this.reactionUntil ? this.reactionText : '';
    const score=this.scoreLine();
    if (this.boardScore && this.boardScore.string!==score) this.boardScore.string=score;
    const str = this.notice || [this.boardScore ? '' : score, clock, emote || outcome].filter(Boolean).join('\n');
    if (this.displayKey !== str) {
      this.statusLabel.string = str;
      this.displayKey = str;
    }
  }
  private paint() {
    if (this.game.variant === 'orbit') this.v.scenery(this.game, this.viewSeat());
    if (this.game.phase === 'ready')
      this.baseline = worldToSeat(this.game.striker, this.viewSeat()).x;
    this.v.slideKnob(this.baseline);
    this.v.pieces(this.game, this.viewSeat(), this.clubWallet.equipped, this.effects);
    this.paintAim();
  }
  private paintAim(frameMs = 0) {
    const gesture = this.hold?.gesture;
    if (gesture) gesture.dirty = false;
    this.v.aimOverlay(
      this.game,
      this.viewSeat(),
      gesture,
      this.guideVisible,
      this.controls.cue,
      this.controls.object,
      this.game.players?.[this.game.turn]?.seat ?? (this.ai ? this.game.turn * 2 : undefined),
      frameMs,
    );
  }
  private controlled() {
    if (!this.game || this.game.phase !== 'ready' || this.netEnd || this.asleep) return false;
    return this.online
      ? !this.community.rooms.pending &&
          !this.busy &&
          this.game.turn === this.community.rooms.room?.you
      : !this.ai || this.game.turn === 0;
  }
  private world(pt: { x: number; y: number }) {
    const b = this.v.board;
    return seatToWorld(
      { x: ((pt.x - b.x) * 1000) / b.size, y: ((pt.y - b.y) * 1000) / b.size },
      this.viewSeat(),
    );
  }
  private position(x: number) {
    const rail = this.v.targets.find((t) => t.name.includes('底 线'))!;
    const p = ((x - rail.x - 16) / (rail.w - 32)) * 530 + 235;
    (this.game.players ? placeFriendsStriker : placeStriker)(this.game, p);
    this.paint();
  }
  private adjustRange(target: any, x: number) {
    const key = target.range,
      r = controlRanges[key as keyof typeof controlRanges];
    const value = Math.round(
      r.min + (r.max - r.min) * Math.max(0, Math.min(1, (x - target.x) / target.w)),
    );
    this.controls[key] = value;
    this.v.setRange(key, r.min, r.max, value);
  }
  get touchingList() { return !!this.hold?.list; }
  private get list() {
    return this.overlay.modal ? this.overlay.list : this.social.list;
  }
  private scroll(e: EventMouse) {
    if (this.hold || this.asleep || !this.uiReady || this.v.transitioning || !this.list) return;
    const pt = this.v.point(e.getUILocation());
    if (this.list.contains(pt.x, pt.y)) this.list.move(-e.getScrollY() * .6);
  }
  private down(e: EventTouch) {
    if (this.hold || this.asleep || !this.uiReady || this.leavingTable || this.v.transitioning)
      return;
    const pt = this.v.point(e.getUILocation()),
      target = this.hit(pt.x, pt.y),
      id = e.getID();
    if (this.list?.contains(pt.x, pt.y) && (this.overlay.modal || !this.overlay.hit(pt.x, pt.y))) {
      this.list.stop();
      this.hold = { id, target, list: this.list, x: pt.x, y: pt.y, time: Date.now() };
      return;
    }
    if (target?.range) {
      this.hold = { id, range: target, initial: this.controls[target.range] };
      this.adjustRange(target, pt.x);
      return;
    }
    if (target?.name.includes('底 线') && this.screen === 'play' && this.controlled()) {
      this.hold = { id, slide: true };
      this.position(pt.x);
      return;
    }
    if (target) {
      this.hold = { id, target };
      this.v.press(target, this.save.data.reduced);
      return;
    }
    if (this.overlay.modal || this.screen !== 'play' || !this.controlled()) return;
    const point = this.world(pt),
      s = this.game.striker,
      k = this.v.board.size / 1000;
    const cssScale = (this.v.scale * view.getScaleX()) / view.getDevicePixelRatio();
    if (Math.hypot(point.x - s.x, point.y - s.y) * k > Math.max(25, 22 / cssScale)) return;
    this.hold = {
      id,
      gesture: createAimGesture(
        id,
        point.x,
        point.y,
        k * cssScale,
        Date.now(),
        this.game,
        this.controls,
        // The landscape board sits close to the bottom of the screen.
        this.v.wide ? WIDE_FULL_POWER_PULL : undefined,
      ),
    };
    this.paintAim();
    this.hud();
  }
  private move(e: EventTouch) {
    if (!this.hold || e.getID() !== this.hold.id) return;
    const pt = this.v.point(e.getUILocation());
    const held = this.hold;
    if (held.list) {
      if (held.list !== this.list) return;
      const delta = held.y - pt.y;
      if (!held.drag && Math.hypot(delta, held.x - pt.x) < 6) return;
      held.drag = true;
      held.target = null;
      const now = Date.now();
      held.list.move(delta, now - held.time);
      held.y = pt.y;
      held.time = now;
      return;
    }
    if (this.hold.range) this.adjustRange(this.hold.range, pt.x);
    if (this.hold.slide) this.position(pt.x);
    if (this.hold.gesture) {
      const gesture = this.hold.gesture,
        point = this.world(pt);
      updateAimGesture(gesture, point, Date.now());
      const cancelReady = this.v.overBin(pt);
      if (gesture.cancelReady !== cancelReady) {
        gesture.cancelReady = cancelReady;
        this.hud();
      }
      gesture.dirty = true;
    }
  }
  private up(e: EventTouch) {
    if (!this.hold || this.hold.id !== e.getID()) return;
    const held = this.hold,
      pt = this.v.point(e.getUILocation());
    this.hold = null;
    this.v.press();
    if (held.list) {
      if (held.list !== this.list) return;
      if (this.save.data.reduced || Date.now() - held.time > 90) held.list.stop();
      if (held.drag || Math.hypot(held.y - pt.y, held.x - pt.x) >= 6) return;
    }
    if (held.range) {
      this.adjustRange(held.range, pt.x);
      const key = held.range.range,
        value = this.controls[key];
      this.save.storeHandControl(key, value).catch((e) => this.alert(e.message));
      return;
    }
    if (held.target) {
      if (this.hit(pt.x, pt.y) === held.target) held.target.fn();
      return;
    }
    if (held.slide) {
      this.checkpoint();
      return;
    }
    if (!held.gesture || !this.controlled()) return;
    const end = this.world(pt);
    if (this.v.overBin(pt)) {
      this.paint();
      this.hud();
      return;
    }
    const shot = updateAimGesture(held.gesture, end, Date.now());
    if (!shot?.power) {
      this.paint();
      this.hud();
      return;
    }
    if (this.online) {
      const position = worldToSeat(this.game.striker, this.viewSeat()).x;
      void this.act(() =>
        this.community.rooms.shoot({ position, dx: shot.dx, dy: shot.dy, power: shot.power }),
      );
    } else {
      const position = this.game.striker.x;
      const sent = (this.game.players ? shootFriends : shoot)(this.game, shot.dx, shot.dy, shot.power);
      if (sent && this.game.levelId && !this.game.players) this.lessonRank.shot(position, shot);
    }
    this.paint();
  }
  private cancel(e?: EventTouch) {
    if (e && this.hold?.id !== e.getID()) return;
    if (this.hold?.range) {
      const key = this.hold.range.range,
        r = controlRanges[key as keyof typeof controlRanges];
      this.controls[key] = this.hold.initial;
      this.v.setRange(key, r.min, r.max, this.hold.initial);
    }
    this.hold?.list?.stop();
    this.v?.press();
    this.hold = null;
    if (this.uiReady && this.screen === 'play') {
      this.paint();
      this.hud();
    }
  }
  update(dt: number) {
    if (!this.uiReady || this.asleep || this.leavingTable) return;
    this.fit();
    this.v.advanceTransition(dt);
    if (this.menuRefreshPending && !this.hold) this.render();
    if (!this.hold && !this.v.transitioning) this.list?.tick(dt);
    this.overlay.tick(dt);
    this.tickCommunity(dt);
    this.wheel?.tick(dt);
    if (this.screen !== 'play') return;
    const g = this.game;
    if (g.phase === 'moving') {
      this.fraction += Math.min(dt, 0.075);
      while (this.fraction >= STEP && g.phase === 'moving') {
        (g.players ? stepFriends : step)(g);
        this.fraction -= STEP;
      }
      this.feedback();
      if (g.phase !== 'moving') {
        this.fraction = 0;
        this.think = 0.75;
        this.hold = null;
        if (this.netEnd) {
          this.game = this.netEnd;
          this.netEnd = null;
        }
        if (this.game.phase === 'over') this.finish();
        else {
          this.checkpoint();
          this.refreshBoard();
        }
      }
      if (this.screen === 'play') {
        this.paint();
        this.hud();
      }
    } else if (!this.online && this.ai && g.turn !== 0 && g.phase === 'ready') {
      this.think -= dt;
      if (this.think <= 0) {
        const a = (g.players ? chooseFriendsShot : chooseShot)(g);
        (g.players ? placeFriendsStriker : placeStriker)(g, a.x);
        (g.players ? shootFriends : shoot)(g, a.dx, a.dy, a.power);
        this.think = 0.7;
      }
    } else if (this.effects.length) {
      this.paint();
    }
    if (this.hold?.gesture?.dirty) this.paintAim(dt * 1000);
    if (this.online && this.screen === 'play') this.hud();
    const hadEffects = this.effects.length;
    this.effects = this.effects.filter((e) => (e.life -= dt) > 0);
    if (hadEffects && !this.effects.length && this.screen === 'play') this.paint();
  }
  private feedback() {
    let best = 0, sound = '', volume = 0;
    for (const hit of this.game.events.splice(0)) {
      const type = hit.type === 'pocket' && hit.kind === 'striker' ? 'scratch'
        : hit.type === 'pocket' && hit.kind === 'queen' ? 'queen' : hit.type;
      const strength = Math.min(1, hit.strength ?? 0.7);
      if (!this.save.data.reduced && Number.isFinite(hit.x) && Number.isFinite(hit.y) &&
          ['pocket', 'scratch', 'queen', 'ice', 'collision'].includes(type)) {
        if (this.effects.length === 10 && type !== 'collision') this.effects.shift();
        if (this.effects.length < 10) {
          const duration = type === 'collision' ? 0.18 : 0.38;
          this.effects.push({ type, x: hit.x, y: hit.y, life: duration, duration, strength });
        }
      }
      // Pick one accent per rendered frame, even when the break scatters a full rack.
      const priority = soundPriority[type];
      if (!priority || priority + strength <= best) continue;
      best = priority + strength;
      volume = type === 'wall' ? 0.16 + strength * 0.23 : 0.23 + strength * 0.42;
      if (type === 'wall') sound = 'cushion';
      else if (type === 'queen') sound = 'chime';
      else if (type === 'collision' || type === 'strike')
        sound = this.clubWallet.equipped['声音'] === 'chime' ? 'chime' : 'wood';
      else sound = type;
    }
    const clip = this.clips[sound];
    if (clip && this.save.data.legacy.sound && (best >= 4 || Date.now() - this.prevSound >= 65)) {
      this.prevSound = Date.now();
      this.audio.playOneShot(clip, volume);
    }
  }
  private snapshot() {
    const s = view.getVisibleSize(),
      f = this.v.scale;
    return {
      screen: this.screen,
      result: this.screen === 'result' ? this.resultSummary() : null,
      shots: this.game?.shots || 0,
      phase: this.game?.phase,
      turn: this.game?.turn,
      turnCue: this.game && this.screen === 'play' ? this.turnCue() : null,
      score: this.game ? this.scoreLine() : '',
      board: this.v.board,
      layoutWidth: this.v.width,
      scale: f,
      width: s.width,
      height: s.height,
      h: this.v.h,
      targets: this.v.transitioning
        ? []
        : [...this.overlay.targets, ...(this.overlay.modal ? [] : this.v.targets)].map(({ name, x, y, w, h }) => ({ name, x, y, w, h })),
      socialPanel: this.overlay.route?.kind ?? null,
      unreadMail: this.overlay.unreadCount,
      controls: { ...this.controls },
      cancelZone: { ...this.v.cancelZone },
      cancelReady: !!this.hold?.gesture?.cancelReady,
      knobPosition: this.v.knobPosition,
      guideVisible: !!this.guideVisible,
      power: this.hold?.gesture?.shot.power ?? 0,
      status: this.statusLabel?.string || this.notice,
      wallet: this.clubWallet.balance,
    };
  }
  editText(title: string, cb: (s: string) => void, { password = false, nickname = '' } = {}) {
    if (host.wx?.showModal) {
      host.wx.showModal({
        title,
        editable: true,
        content: nickname,
        placeholderText: password ? '请输入 4–16 位房间密码' : '请输入内容',
        success: (r: any) => {
          if (r.confirm && r.content?.trim()) cb(r.content.trim());
        },
      });
      return;
    }
    this.editorTitle = title;
    this.editingNickname = nickname;
    this.editingPassword = password;
    this.editAction = cb;
    this.go('edit');
  }
  private drawEdit(value: string) {
    const v = this.v;
    v.header(this.editorTitle, this.editingNickname ? '可与其他棋手重名，修改后点击确认。' : '输入完成后点击确认。', () => this.back());
    v.art('walnut', 20, 173, 350, 88);
    const n = node(v.layer, '文字输入', 195, 217, 268, 58);
    // Creator chooses input vs textarea when the component loads. Configure it first.
    n.active = false;
    const box = n.addComponent(EditBox);
    box.maxLength = 120;
    // EditBox positions its labels from the top left, unlike ordinary centered menu labels.
    const label = () => {
      const text = v.text('', -132, -29, 264, 58, 20, '#fff0ce', false, n);
      text.node.getComponent(UITransform)!.setAnchorPoint(0, 1);
      return text;
    };
    box.textLabel = label();
    box.placeholderLabel = label();
    // Changing inputMode before installing both labels creates a second, visible placeholder.
    if (this.editingPassword || this.editingNickname) box.inputMode = EditBox.InputMode.SINGLE_LINE;
    if (this.editingPassword) box.inputFlag = EditBox.InputFlag.PASSWORD;
    box.textLabel.verticalAlign = VerticalTextAlignment.CENTER;
    box.placeholder = this.editingPassword ? '请输入 4–16 位房间密码' : '点此输入…';
    n.active = true;
    box.string = value;
    this.editor = box;
    v.button(
      '确认',
      22,
      300,
      346,
      52,
      () => {
        const s = box.string.trim(),
          fn = this.editAction;
        if (s) {
          this.back();
          fn?.(s);
        }
      },
      true,
    );
  }
  private receive(r: any) {
    if (!this.isValid || !this.roomAttached) return;
    const viewingRoom =
      this.screen === 'roomSetup' || this.screen === 'room' ||
      this.screen === 'play' ||
      this.screen === 'result' ||
      (this.online && this.settingsFrom === 'play');
    if (!r) {
      this.reactionText = '';
      this.roomKey = '';
      this.online = false;
      this.netEnd = null;
      if (viewingRoom) {
        if (this.screen === 'room') this.back();
        else this.go('home');
      }
      return;
    }
    this.serverOffset = r.serverNow - Date.now();
    if (!['playing', 'finished'].includes(r.status)) {
      const wasOnline = this.online;
      this.online = false;
      this.netEnd = null;
      const key = [r.code, r.revision, r.status, ...r.players.map((p: any) => p.connected)].join(
        ':',
      );
      if (key === this.roomKey) return;
      this.roomKey = key;
      if (wasOnline && viewingRoom) {
        this.history = [{ screen: 'home', page: 0, levelPage: 0 }];
        this.go('room', true);
      }
      else if (this.screen === 'room' || this.screen === 'roomSetup') this.render();
      return;
    }
    const key = [r.code, r.round, r.state.turnNumber, r.status, r.lastShot?.id].join(':');
    if (key === this.roomKey) return;
    const entering = !this.online || this.matchId !== r.code + '-' + r.round;
    this.roomKey = key;
    if (entering) {
      this.reactionText = this.reactionKey = '';
      this.reactionsIn = this.reactionUntil = 0;
    }
    this.online = true;
    this.freePlay = false;
    this.ai = false;
    this.mode = r.settings.mode;
    this.variant = 'classic';
    this.matchId = r.code + '-' + r.round;
    this.hold = null;
    this.effects = [];
    this.fraction = 0;
    const shot = r.lastShot,
      remaining = shot ? shot.startedAt + shot.durationMs - r.serverNow : 0;
    if (remaining > 0) {
      this.game = clone(shot.initialState);
      this.netEnd = clone(r.state);
      const steps = Math.min(
        shot.steps,
        Math.max(0, Math.floor((r.serverNow - shot.startedAt) / 1000 / STEP)),
      );
      for (let i = 0; i < steps && this.game.phase === 'moving'; i++) stepFriends(this.game);
      this.game.events = [];
      if (this.game.phase !== 'moving') {
        this.game = this.netEnd;
        this.netEnd = null;
      }
    } else {
      this.game = clone(r.state);
      this.netEnd = null;
    }
    if (this.game.phase === 'over') this.finish();
    else if (entering || this.screen === 'room') this.go('play');
    else if (this.screen === 'play') this.refreshBoard();
  }
  private refreshBoard() {
    const needsRetry = !!(this.online && this.community.rooms.pending);
    if (needsRetry !== this.v.targets.some((t) => t.name === '重试上一杆')) {
      this.render();
      return;
    }
    this.v.scenery(this.game, this.viewSeat());
    this.paint();
    this.hud();
  }
  private tickCommunity(dt: number) {
    if (!this.community?.enabled) return;
    this.heartbeatIn -= dt;
    if (this.heartbeatIn <= 0 && !this.heartbeatPending) {
      this.heartbeatIn = 30;
      this.heartbeatPending = true;
      this.community.presence().then(() => this.lessonRank.flush()).catch(() => {}).finally(() => { this.heartbeatPending = false; });
    }
    if (this.screen !== 'play' || !this.online) return;
    if (this.reactionUntil && Date.now() >= this.reactionUntil) {
      this.reactionUntil = 0;
      this.reactionNode?.destroy();
      this.reactionNode = null;
    }
    this.reactionsIn -= dt;
    if (this.reactionsIn > 0 || this.reactionsPending) return;
    this.reactionsIn = 3;
    this.reactionsPending = true;
    const room = this.community.rooms.room;
    this.community.emotes(room.code).then(({ emotes }: any) => {
      const active = this.community.rooms.room;
      if (!this.isValid || this.screen !== 'play' || active?.code !== room.code || active.round !== room.round) return;
      const last = [...emotes].sort((a, b) => b.createdAt - a.createdAt)[0];
      if (!last || last.id === this.reactionKey || last.createdAt < Date.now() + this.serverOffset - 8000) return;
      this.reactionKey = last.id;
      const reaction = STICKERS.find((item: any) => item.id === last.emote);
      if (!reaction) return;
      this.reactionText = playerTag(last) + '　' + reaction.text;
      this.reactionUntil = Date.now() + 3200;
      this.reactionNode?.destroy();
      this.reactionNode = this.v.sticker(last.emote, this.v.board.x + 15, this.v.board.y + 15, 46);
    }).catch(() => {}).finally(() => { this.reactionsPending = false; });
  }
  private reactionNode: ReturnType<TableView['sticker']> | null = null;
  private drawReactionControls() {
    const v = this.v, room = this.community.rooms.room;
    const x = v.wide ? v.board.x + v.board.size + 20 : v.cancelZone.x < 195 ? 320 : 10;
    v.button('对局表情', x, v.wide ? 239 : v.cancelZone.y + 5, v.wide ? 91 : 60, 46, () => {
      this.pickingReaction = !this.pickingReaction;
      this.render();
    }, false, '', '', '表情');
    if (!this.pickingReaction) return;
    const stickers = STICKERS.filter((s: any) => this.trial || s.id === 'hello' || this.ownsOnlineGood('tea-stickers'));
    const left=v.wide ? v.board.x+12 : 24, top=v.wide ? 75 : v.board.y+18;
    const width=Math.min(342,v.board.size-24);
    v.sheet(left,top,width,207);
    v.text('对局表情',left+12,top+5,width-24,43,22,'#643818');
    const cell=(width-20)/stickers.length;
    stickers.forEach((sticker:any,i:number) => {
      const x=left+10+i*cell;
      const size=Math.min(84,cell-6);
      v.sticker(sticker.id,x+(cell-size)/2,top+54,size);
      v.text(sticker.text.split(' · ').pop(),x+2,top+143,cell-4,39,17,'#714228');
      v.targets.push({name:sticker.text,x,y:top+49,w:cell,h:144,fn:() => {
        this.pickingReaction=false; this.render();
        if(sticker.id!=='hello' && !this.ownsOnlineGood('tea-stickers')) {
          if (this.trial) {
            this.reactionText = '本机试玩 · ' + sticker.text;
            this.reactionUntil = Date.now() + 3200;
            this.reactionNode?.destroy();
            this.reactionNode = v.sticker(sticker.id, v.board.x + 15, v.board.y + 15, 46);
          }
          return;
        }
        void this.act(async () => {
          await this.community.react(room.code,room.round,sticker.id);
          this.reactionsIn=0;
        });
      }});
    });
  }
  private roomDraft = { index: 0, count: 2, code: '', levelId: null as string | null };
  openRoomSetup(edit = false, fromTable = false) {
    if (!edit && this.community.rooms.room) return this.go('room');
    this.roomPassword = '';
    const r = edit ? this.community.rooms.room : null;
    const mode = fromTable ? this.mode : r?.settings.mode;
    this.roomDraft = {index: Math.max(0,TABLES.findIndex(t => t[0] === mode)),
      count:fromTable ? this.count : r?.settings.maxPlayers || 2, code:r?.code || '', levelId:r?.settings.levelId || null};
    this.go('roomSetup');
  }
  drawPassword(y: number) {
    const has = !!this.roomPassword;
    const label = this.screen === 'joinRoom' ? '填写密码' : '设置密码';
    const change = (value:string) => {
      this.roomPassword = value;
      this.notice = '';
      this.render();
    };
    this.v.button(has ? '修改密码' : label,142,y,has ? 137 : 211,45,
      () => this.editText(label, value => {
        if (value.length < 4 || value.length > 16) return this.alert('房间密码需要 4–16 位');
        change(value);
      },{password:true}),has,'','',has ? '••••  修改' : label+'（可选）');
    if (has) this.v.button('清除密码',284,y,69,45,() => change(''),false,'','','清除');
  }
  drawRoomSetup() {
    const v = this.v, draft = this.roomDraft, r = this.community.rooms.room, table = TABLES[draft.index];
    const valid = !draft.code || (r?.code === draft.code && r.status === 'waiting' && r.hostId === r.players[r.you]?.id);
    v.header(draft.code ? '房间设置' : '创建房间','',() => this.back());
    const top=v.h*.147, rh=64;
    v.sheet(17,top,356,rh*5+94);
    const rows=[['房间密码',draft.code ? (r?.hasPassword ? '已设置' : '无密码') : ''],
      ['对战模式',''],['棋盘布局','普通棋盘'],['玩家人数',''],['开局方式','就绪后由房主开局']];
    rows.forEach(([label,value],i) => {
      const y=top+8+i*rh;
      v.text(label,33,y,109,rh,17,'#693d23',true);
      v.text(value,150,y,201,rh,18,'#4c2814');
      if (i) v.plate('cream',29,y-2,331,2);
    });
    if (!draft.code) this.drawPassword(top+17);
    const cycle=(delta:number) => {
      draft.index=(draft.index+delta+TABLES.length)%TABLES.length;
      const t=TABLES[draft.index]; draft.count=Math.max(t[3],Math.min(t[4],draft.count));
      draft.levelId=null; this.render();
    };
    const modeY=top+rh+17;
    v.button('上一桌规',141,modeY,43,45,() => cycle(-1),false,'','','‹');
    v.text(table[1],183,modeY,123,44,17,'#4c2814');
    v.button('下一桌规',308,modeY,45,45,() => cycle(1),false,'','','›');
    if (['colors','polarity'].includes(table[0])) {
      const levels=FRIEND_LEVELS.filter((l:any) => l.playerCounts.includes(draft.count));
      v.button('棋盘布局',142,modeY+rh,211,45,() => {
        const ids=[null,...levels.map((l:any) => l.id)];
        draft.levelId=ids[(ids.indexOf(draft.levelId)+1)%ids.length]; this.render();
      },false,'','',levels.find((l:any) => l.id===draft.levelId)?.title || '普通棋盘 ›');
    }
    for (let n=2;n<=4;n++) v.button(n+' 人',142+(n-2)*71,modeY+rh*2,67,44,
      n>=table[3] && n<=table[4] && n >= (draft.code ? r?.players?.length || 0 : 0)
        ? () => {draft.count=n; draft.levelId=null; this.render();} : null,n===draft.count);
    v.text(table[2],33,top+rh*5+8,324,71,16,'#825032',true);
    v.button(draft.code ? '保存设置' : '创建房间',70,Math.min(v.h-92,top+rh*5+115),250,60,
      valid && draft.count >= (draft.code ? r?.players?.length || 0 : 0) ? () => this.act(async () => {
        const settings={mode:table[0],maxPlayers:draft.count,board:draft.levelId ? 'level' : 'ordinary',levelId:draft.levelId};
        if (draft.code) {await this.community.rooms.settings(settings); this.back();}
        else {
          await this.community.rooms.create({...settings,password:this.roomPassword || undefined});
          this.go('room',true);
        }
      }) : null,true);
    if (!valid) v.text('棋桌状态已变化，请返回房间查看。',22,490,346,40,16,gold);
  }
  drawRoom() {
    const v = this.v,
      c = this.community,
      r = c.rooms.room;
    const row = (s: string, y: number, fn: (() => void) | null, detail = '') =>
      v.button(s, 22, y, 346, detail ? 59 : 47, fn, false, detail);
    const half = (s: string, i: number, y: number, fn: (() => void) | null) =>
      v.button(s, 22 + i * 178, y, 168, 46, fn);
    if (this.screen === 'room' && r) {
      const me = r.players[r.you],
        owner = r.hostId === me?.id,
        t = TABLES.find((t) => t[0] === r.settings.mode);
      const cancelMatch = () => { void this.act(() => c.rooms.leave()); };
      v.header(r.matching ? '正在匹配棋友…' : '房间等待','',r.matching ? cancelMatch : () => this.back());
      v.text('房号　'+r.code,48,66,294,33,18,'#ffdda1');
      const seats=r.settings.maxPlayers, step=354/seats, seatY=v.h*.18;
      for (let i=0;i<seats;i++) {
        const x=18+(i+.5)*step, player=r.players[i];
        if (i===r.you) v.portrait(x,seatY+29,29);
        else if (player) v.art(i%2?'head-girl':'head-boy',x-29,seatY,58,58);
        else {
          v.plate('copper',x-25,seatY+2,50,51);
          v.text(r.matching?'…':'＋',x-24,seatY,48,52,27,'#fff3cf');
          if (!r.matching) v.targets.push({name:'邀请入座 '+(i+1),x:x-30,y:seatY,w:60,h:59,fn:()=>this.go('contacts')});
        }
        v.text(player?.name || (r.matching ? '等待棋友' : '邀请'),x-step/2+2,seatY+59,step-4,26,16,'#fff0ce');
        if (player) v.text(r.matching?'已入座':(player.id===r.hostId?'房主 · ':'')+
          (!player.connected?'离线':player.ready?'已准备':'待准备'),x-step/2,seatY+86,step,20,13,'#ffe195');
      }
      const top=seatY+122, rows=[
        ['房间类型',r.quickMatch?'随机匹配':r.hasPassword?'密码房':r.inviteOnly?'邀请房':'公开房间'],['对战模式',t?.[1]||'好友棋桌'],
        ['玩家人数',r.players.length+' / '+seats+' 人'],['棋盘布局',FRIEND_LEVELS.find((l:any)=>l.id===r.settings.levelId)?.title||'普通棋盘'],
        ['当前局数','第 '+Math.max(1,r.round)+' 局'],
      ];
      v.sheet(18,top,354,rows.length*43+17);
      rows.forEach(([label,value],i) => {
        const y=top+9+i*43;
        if(i) v.plate('cream',29,y-1,331,2);
        v.text(label,35,y,132,43,17,'#61381e',true);
        v.text(value,166,y,184,43,18,'#4d2d1a');
      });
      const y=top+rows.length*43+31;
      if (r.matching) {
        v.text('匹配成功后自动开局',18,y,354,44,20,'#ffe5a4');
        v.button('取消匹配',95,y+57,200,53,cancelMatch);
        return;
      }
      if (r.status==='waiting') {
        v.button(me.ready?'取消准备':'准备好了',18,y,171,48,()=>this.act(()=>c.rooms.ready(!me.ready)),!me.ready);
        v.button('房主开局',201,y,171,48,owner && r.players.length >= (t?.[3]||2) &&
          r.players.every((p:any)=>p.ready && p.connected) ? ()=>this.act(()=>c.rooms.start()):null,true);
      } else if(r.status==='playing') row('回到对局',y,()=>{
        this.roomAttached=true;this.roomKey='';this.receive(r);this.go('play');
      });
      else if (r.status==='finished'||r.status==='abandoned') row('同桌再战',y,owner?()=>this.act(()=>c.rooms.rematch()):null);
      half('邀请好友',0,y+59,()=>this.go('contacts'));
      if(owner && r.status==='waiting') half('房间设置',1,y+59,()=>this.openRoomSetup(true));
      v.iconButton('同步棋桌','refresh',321,69,()=>this.act(()=>c.rooms.retry()));
      v.button('离开棋桌',131,y+115,128,42,()=>this.act(()=>c.rooms.leave()));
      return;
    }
    v.header('好友棋桌', '连接棋桌中…', () => this.back());
  }
  joinCode = '';
  openJoinRoom(code = '') {
    this.joinCode = code;
    this.roomPassword = '';
    this.go('joinRoom');
  }
  setJoinCode(text:string) {
    this.joinCode=readInvitation(text);
    if (!this.joinCode) this.alert('请输入完整的 12 位房号或有效邀请链接');
    else { this.notice=''; this.render(); }
  }
  matchRoom() {
    void this.act(async () => {
      const epoch = this.screenEpoch;
      this.alert('正在匹配棋友，配对后自动开局…');
      this.roomAttached=false;
      const matched=await this.community.rooms.match();
      if (!this.isValid) return;
      if (epoch !== this.screenEpoch) {
        // Navigating away cancels matchmaking, even when the reply arrives late.
        await this.community.rooms.leave();
        if (this.isValid && this.screen === 'rooms') this.render();
        return;
      }
      this.roomAttached=true;
      this.roomKey='';
      if (matched?.status==='playing') this.receive(matched);
      else this.go('room');
    });
  }
  async joinRoom(code: string) {
    await this.act(async () => {
      const manual = this.screen === 'joinRoom' && this.joinCode === code;
      try {
        await this.community.rooms.join(code, manual ? this.roomPassword : '');
      } catch (error: any) {
        if (error.code !== 'PASSWORD_REQUIRED' || manual) throw error;
        this.openJoinRoom(code);
        this.alert(error.message);
        return;
      }
      if (!this.online) this.go('room');
    });
  }
  async resumeRoom() {
    await this.act(async () => {
      this.roomAttached = true;
      this.roomKey='';
      if (this.community.rooms.recoverable) await this.community.rooms.resume();
      else if (this.community.rooms.room) this.receive(this.community.rooms.room);
      if (!this.online) this.go('room');
    });
  }
}
