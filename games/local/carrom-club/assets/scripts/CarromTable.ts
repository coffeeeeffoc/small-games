import {
  _decorator,
  Component,
  UITransform,
  input,
  Input,
  EventTouch,
  view,
  game as engine,
  Game,
  AudioSource,
  AudioClip,
  resources,
  EditBox,
  Label,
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
import { readInvitation } from '../../src/friends.mjs';
import { FRIEND_COLORS, FRIEND_LEVELS } from '../../src/friends-content.mjs';
import { createClubCommunity } from '../../src/community.mjs';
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
import { transact } from '../../src/club-wallet.mjs';
import { TableView, ink, muted, gold, node } from './TableView';
import type { TableEffect } from './TableView';
import { ClubSave } from './ClubSave';
import { drawMenu, TABLES, TRICKS } from './ClubMenus';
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
  private busy = false;
  private screenEpoch = 0;
  private leavingTable = false;
  private lobbyData: any = null;
  private feedPage = 0;
  private serverOffset = 0;
  private roomKey = '';
  private netEnd: any = null;
  private roomAttached = false;
  private editor: EditBox | null = null;
  private editorTitle = '';
  private editBack = '';
  private editAction: ((s: string) => void) | null = null;
  dev: any;
  guideLengthsFrom = 'pause';
  showLengths(from: string) {
    this.guideLengthsFrom = from;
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
    return this.freeGuide || this.guideUnlocked || this.dev?.get('guide');
  }
  private guideUnlocked = false;
  private devCleanup?: () => void;
  private get debug() {
    return this.dev?.get('levels') === true;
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
      onError: (e: any) => this.alert(e.message),
    });
    const enabled = host.__SMALL_GAMES_BUILD__?.type
      ? host.__SMALL_GAMES_BUILD__.type === 'development'
      : !!host.SmallGamesDev?.isEnabled?.();
    this.dev = createDevSession(host, enabled, [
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
    input.on(Input.EventType.TOUCH_START, this.down, this);
    input.on(Input.EventType.TOUCH_MOVE, this.move, this);
    input.on(Input.EventType.TOUCH_END, this.up, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    engine.on(Game.EVENT_HIDE, this.hide, this);
    engine.on(Game.EVENT_SHOW, this.show, this);
    host.addEventListener?.('blur', this.onBlur);
    this.uiReady = true;
    this.fit();
    this.go('home');
    // Read-only positions and state also support the Shell's embedded game acceptance checks.
    host.__carromView = () => this.snapshot();
    const invite = readInvitation(
      host.location?.href ?? host.wx?.getLaunchOptionsSync?.().query?.pk ?? '',
    );
    if (invite && this.community.enabled)
      this.act(async () => {
        this.roomAttached = true;
        this.go('room');
        await this.community.rooms.join(invite);
      });
  }
  onDestroy() {
    input.off(Input.EventType.TOUCH_START, this.down, this);
    input.off(Input.EventType.TOUCH_MOVE, this.move, this);
    input.off(Input.EventType.TOUCH_END, this.up, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.cancel, this);
    engine.targetOff(this);
    host.removeEventListener?.('blur', this.onBlur);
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
    this.cancel();
    this.asleep = true;
    this.fraction = 0;
    if (this.screen === 'play' && !this.online) this.openSettings();
  }
  private show() {
    this.asleep = false;
    this.fraction = 0;
  }
  private fit(force = false) {
    const s = view.getVisibleSize(),
      key = s.width + '/' + s.height;
    if (this.viewKey === key && !force) return;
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
    this.v.resize(w, h, this.screen === 'play' || this.screen === 'result');
    const pos = this.v.layer.position;
    this.v.layer.setPosition(pos.x + dx, pos.y + dy);
    this.cancel();
    this.render();
  }
  go(s: string) {
    if (s !== this.screen) {
      this.v.prepareTransition(this.save.data.reduced);
      this.screenEpoch++;
      host.SmallGamesRewardAds?.cancel?.();
    }
    this.screen = s;
    this.notice = '';
    this.hold = null;
    this.page = 0;
    this.feedPage = 0;
    if (s === 'levels')
      this.levelPage = Math.floor(
        Math.max(
          0,
          LEVELS.findIndex((l: any) => !this.save.data.legacy.stars[l.id]),
        ) / 6,
      );
    if (s === 'lobby' && this.community.rooms.room) s = this.screen = 'room';
    if (s === 'room') this.roomAttached = true;
    if (s === 'home') {
      this.roomAttached = false;
      this.roomKey = '';
      this.online = false;
    }
    this.fit(true);
    if (s === 'lobby' || s === 'contacts') void this.reloadLobby();
    if (host.parent && host.parent !== host)
      host.parent.postMessage(
        {
          type: 'small-games:display-state',
          gameId: 'carrom-club',
          screen: s === 'home' ? 'home' : 'playing',
        },
        '*',
      );
  }
  private alert(text: string) {
    this.notice = text || '操作失败，请重试';
    if (this.uiReady && this.isValid) this.render();
  }
  async act(fn: () => any) {
    if (this.busy) return;
    this.busy = true;
    try {
      await fn();
    } catch (e) {
      this.alert((e as Error).message);
    } finally {
      this.busy = false;
    }
  }
  private async reloadLobby() {
    if (!this.community.enabled) return;
    const epoch = this.screenEpoch;
    try {
      const data = await this.community.lobby();
      if (epoch === this.screenEpoch && this.isValid) {
        this.lobbyData = data;
        this.render();
      }
    } catch (e) {
      if (epoch === this.screenEpoch) this.alert((e as Error).message);
    }
  }
  render() {
    if (!this.uiReady) return;
    this.v.clear(this.screen);
    this.statusLabel = null;
    this.editor = null;
    this.displayKey = '';
    if (this.screen === 'play') {
      this.drawPlay();
      if (this.online && this.community.rooms.pending)
        this.v.button(
          '重试上一杆',
          this.v.wide ? 465 : 112,
          this.v.wide ? 228 : this.v.h - 112,
          166,
          46,
          () => this.act(() => this.community.rooms.retry()),
          true,
        );
    } else if (this.screen === 'edit') this.drawEdit();
    else drawMenu(this);
  }
  unlocked(j: number) {
    return this.debug || unlocked(this.save.data.legacy, j);
  }
  stars() {
    return this.game?.players ? 0 : starsFor(this.game);
  }
  nextLesson() {
    const g = this.game;
    if (this.online || this.freePlay || !g?.levelId || !this.stars()) return null;
    const index = LEVELS.findIndex((l: any) => l.id === g.levelId);
    return index >= 0 && unlocked(this.save.data.legacy, index + 1) ? LEVELS[index + 1] : null;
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
      if (this.notice && !['已领取 10 棋票', '本局奖励已领取'].includes(this.notice))
        reward = this.notice;
      else if (receipts.includes('bonus/' + this.matchId)) reward = '本局所得  +20 棋票';
      else if (receipts.includes('finish/' + this.matchId)) reward = '本局所得  +10 棋票';
      else reward = this.freePlay ? '开发试玩 · 不计入成长' : '棋票结算中…';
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
  setup(mode: string) {
    this.mode = mode;
    this.count = TABLES.find((t) => t[0] === mode)![3];
    this.go('setup');
  }
  startTable(ai: boolean) {
    this.ai = ai;
    this.online = false;
    this.variant = 'classic';
    this.matchId = newId();
    this.freePlay = false;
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
    this.freePlay =
      this.debug &&
      !!levelId &&
      !unlocked(
        this.save.data.legacy,
        LEVELS.findIndex((l: any) => l.id === levelId),
      );
    this.game = createGame(levelId, variant, host.__SMALL_GAMES_BUILD__?.endlessRules);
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
      this.game = clone(t.state);
      this.ai = t.ai;
      this.online = false;
      this.matchId = t.id;
      this.mode = t.mode;
      this.variant = t.variant;
      this.count = t.count;
      this.freePlay = false;
      this.begin();
    } else if (this.save.data.legacy.match) {
      this.game = clone(this.save.data.legacy.match);
      this.mode = 'singles';
      this.variant = 'classic';
      this.ai = !this.game.levelId;
      this.online = false;
      this.freePlay = false;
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
  wallet(action: string, id = '') {
    void this.act(async () => this.alert(await this.save.award(action, id)));
  }
  canBonus() {
    return (
      !this.freePlay &&
      !!host.SmallGamesRewardAds?.available &&
      this.save.data.wallet.receipts.includes('finish/' + this.matchId) &&
      !this.save.data.wallet.receipts.includes('bonus/' + this.matchId)
    );
  }
  claimBonus() {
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
          : '视频未完成，本局基础棋票已保留',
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
      this.alert('开发试玩 · 不计入成长');
      return;
    }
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
        return transact(d.wallet, 'finish', id);
      })
      .then((message) => {
        if (this.screen === 'result' && this.matchId === id) this.alert(message);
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
      v.makeBoard(8, y, size, this.save.data.wallet.equipped['棋桌'] === 'walnut');
      v.scenery(g, this.viewSeat());
      this.paint();
      const x = size + 25,
        width = 740 - x - 16;
      v.art('walnut', x - 3, 17, width - 65, 54);
      v.text(title, x + 8, 19, width - 87, 46, 22, '#fff1be');
      v.settingsButton(674, 22, () => this.openSettings());
      v.shotHud(x, 92, width, 56, this.ruleText(), !!this.turnCue());
      v.art('walnut', x, 163, width, 68);
      this.statusLabel = v.text('', x + 18, 166, width - 36, 59, 16, '#fff1ce');
      v.slider(x, h - 105, width - 66, 46);
      v.cancelSlot(x + width - 60, h - 110);
      this.paint();
      this.hud();
      return;
    }
    v.art('walnut', 62, 15, 255, 60);
    v.text(title, 77, 20, 226, 47, 24, '#fff1be');
    v.settingsButton(322, 24, () => this.openSettings());
    v.shotHud(18, 79, 354, 42, this.ruleText(), !!this.turnCue());
    const size = Math.min(378, h - 310),
      top = (h - size) / 2 - 16;
    v.makeBoard((390 - size) / 2, top, size, this.save.data.wallet.equipped['棋桌'] === 'walnut');
    v.scenery(g, this.viewSeat());
    this.paint();
    v.art('walnut', 26, top + size + 8, 338, 61);
    this.statusLabel = v.text('', 48, top + size + 11, 294, 53, 16, '#fff1ce');
    v.slider(22, top + size + 77, 281, 46);
    v.cancelSlot(311, top + size + 72);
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
    const str = this.notice || [this.scoreLine(), clock, outcome].filter(Boolean).join('\n');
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
    this.v.pieces(this.game, this.viewSeat(), this.save.data.wallet.equipped, this.effects);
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
    const p = ((x - rail.x) / rail.w) * 530 + 235;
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
  private down(e: EventTouch) {
    if (this.hold || this.asleep || !this.uiReady || this.leavingTable || this.v.transitioning)
      return;
    const pt = this.v.point(e.getUILocation()),
      target = this.v.hit(pt.x, pt.y),
      id = e.getID();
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
    if (this.screen !== 'play' || !this.controlled()) return;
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
    if (held.range) {
      this.adjustRange(held.range, pt.x);
      const key = held.range.range,
        value = this.controls[key];
      this.save.storeHandControl(key, value).catch((e) => this.alert(e.message));
      return;
    }
    if (held.target) {
      if (this.v.hit(pt.x, pt.y) === held.target) held.target.fn();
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
    } else (this.game.players ? shootFriends : shoot)(this.game, shot.dx, shot.dy, shot.power);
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
        sound = this.save.data.wallet.equipped['声音'] === 'chime' ? 'chime' : 'wood';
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
        : this.v.targets.map(({ name, x, y, w, h }) => ({ name, x, y, w, h })),
      controls: { ...this.controls },
      cancelZone: { ...this.v.cancelZone },
      cancelReady: !!this.hold?.gesture?.cancelReady,
      knobPosition: this.v.knobPosition,
      guideVisible: !!this.guideVisible,
      power: this.hold?.gesture?.shot.power ?? 0,
      status: this.statusLabel?.string || this.notice,
      wallet: this.save.data.wallet.balance,
    };
  }
  createRoom(mode = this.mode, maxPlayers = this.count) {
    if (this.community.rooms.room) {
      this.go('room');
      return;
    }
    void this.act(async () => {
      await this.community.rooms.create({
        mode,
        maxPlayers,
        board: 'ordinary',
      });
      this.go('room');
    });
  }
  private editText(title: string, cb: (s: string) => void) {
    if (host.wx?.showModal) {
      host.wx.showModal({
        title,
        editable: true,
        placeholderText: '请输入内容',
        success: (r: any) => {
          if (r.confirm && r.content?.trim()) cb(r.content.trim());
        },
      });
      return;
    }
    this.editBack = this.screen;
    this.editorTitle = title;
    this.editAction = cb;
    this.go('edit');
  }
  private drawEdit() {
    const v = this.v;
    v.header(this.editorTitle, '输入完成后点击确认。', () => this.go(this.editBack));
    v.art('walnut', 20, 173, 350, 88);
    const n = node(v.layer, '文字输入', 195, 217, 328, 66);
    const box = n.addComponent(EditBox);
    box.maxLength = 120;
    const txt = node(n, '内容', 0, 0, 320, 60).addComponent(Label);
    txt.fontSize = 20;
    txt.lineHeight = 25;
    const ph = node(n, '输入提示', 0, 0, 320, 60).addComponent(Label);
    ph.fontSize = 20;
    ph.lineHeight = 25;
    box.textLabel = txt;
    box.placeholderLabel = ph;
    box.placeholder = '点此输入…';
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
          this.go(this.editBack);
          fn?.(s);
        }
      },
      true,
    );
  }
  private receive(r: any) {
    if (!this.isValid || !this.roomAttached) return;
    const viewingRoom =
      this.screen === 'room' ||
      this.screen === 'play' ||
      this.screen === 'result' ||
      (this.online && this.settingsFrom === 'play');
    if (!r) {
      this.roomKey = '';
      this.online = false;
      this.netEnd = null;
      if (viewingRoom) this.go('lobby');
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
      if (wasOnline && viewingRoom) this.go('room');
      else if (this.screen === 'room') this.render();
      return;
    }
    const key = [r.code, r.round, r.state.turnNumber, r.status, r.lastShot?.id].join(':');
    if (key === this.roomKey) return;
    const entering = !this.online || this.matchId !== r.code + '-' + r.round;
    this.roomKey = key;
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
  drawSocial() {
    const v = this.v,
      c = this.community,
      r = c.rooms.room,
      data = this.lobbyData;
    const row = (s: string, y: number, fn: (() => void) | null, detail = '') =>
      v.button(s, 22, y, 346, detail ? 59 : 47, fn, false, detail);
    const half = (s: string, i: number, y: number, fn: (() => void) | null) =>
      v.button(s, 22 + i * 178, y, 168, 46, fn);
    const send = (s: string, recipient?: string) =>
      this.act(async () => {
        await c.post(s, recipient);
        await this.reloadLobby();
        this.alert('留言已发送');
      });
    const join = (code: string) =>
      this.act(async () => {
        this.roomAttached = true;
        await c.rooms.join(code);
        if (!this.online) this.go('room');
      });
    const add = (id: string) =>
      this.act(async () => {
        await c.add(id);
        await this.reloadLobby();
        this.alert('好友申请已送达');
      });
    if (this.screen === 'room' && r) {
      const me = r.players[r.you],
        owner = r.hostId === me?.id,
        t = TABLES.find((t) => t[0] === r.settings.mode);
      v.header(
        t?.[1] || '好友棋桌',
        '房号 ' + r.code + '   ·   第 ' + Math.max(1, r.round) + ' 局',
        () => this.go('home'),
      );
      v.text(
        r.players
          .map(
            (p: any, i: number) =>
              i +
              1 +
              '  ' +
              p.name +
              '   ' +
              (p.ready ? '已准备' : '待准备') +
              (p.connected ? '' : ' · 离线'),
          )
          .join('\n'),
        22,
        138,
        345,
        124,
        17,
        ink,
        true,
      );
      if (r.status === 'waiting') {
        half(me.ready ? '取消准备' : '准备好了', 0, 275, () =>
          this.act(() => c.rooms.ready(!me.ready)),
        );
        half(
          '房主开局',
          1,
          275,
          owner &&
            r.players.length >= (t?.[3] || 2) &&
            r.players.every((p: any) => p.ready && p.connected)
            ? () => this.act(() => c.rooms.start())
            : null,
        );
        if (owner && r.settings.mode === 'colors')
          row(
            '换棋盘  ·  ' +
              (FRIEND_LEVELS.find((l: any) => l.id === r.settings.levelId)?.title || '普通'),
            338,
            () => {
              const ids = [null, ...FRIEND_LEVELS.map((l: any) => l.id)],
                next = ids[(ids.indexOf(r.settings.levelId) + 1) % ids.length];
              void this.act(() =>
                c.rooms.settings({
                  ...r.settings,
                  board: next ? 'level' : 'ordinary',
                  levelId: next,
                }),
              );
            },
          );
      } else if (r.status === 'playing')
        row('回到对局', 275, () => {
          this.roomAttached = true;
          this.roomKey = '';
          this.receive(r);
          this.go('play');
        });
      else if (r.status === 'finished' || r.status === 'abandoned')
        row('同桌再战', 275, owner ? () => this.act(() => c.rooms.rematch()) : null);
      row('邀请好友', 401, () => this.go('contacts'), '选择好友，把当前房号发送给对方');
      row('同步棋桌', 474, () => this.act(() => c.rooms.retry()));
      row('离开棋桌', 538, () => this.act(() => c.rooms.leave()));
      return;
    }
    const contacts = this.screen === 'contacts';
    v.header(
      contacts ? '棋友通讯录' : '全局大厅',
      c.enabled
        ? data
          ? '当前棋友  ·  ' + data.me.name
          : '连接棋社会所中…'
        : '本包使用离线棋桌，联网版可留言和约战。',
      () => this.go(r ? 'room' : 'home'),
    );
    if (!c.enabled) {
      half('好友对战', 0, 134, null);
      half('凭房号加入', 1, 134, null);
      row('选一张同机棋桌', 194, () => this.go('tables'));
      return;
    }
    if (contacts) {
      const entries = [
        ...(data?.incoming || []).map((p: any) => ({ ...p, type: 'in' })),
        ...(data?.friends || []).map((p: any) => ({ ...p, type: 'friend' })),
        ...(data?.outgoing || []).map((p: any) => ({ ...p, type: 'out' })),
      ];
      if (!entries.length) v.text('在大厅点击留言者即可申请好友。', 22, 149, 346, 65, 18, muted);
      entries.slice(this.feedPage * 4, this.feedPage * 4 + 4).forEach((p: any, i: number) => {
        const y = 150 + i * 83;
        v.text(p.name, 22, y, 146, 45, 17, ink, true);
        if (p.type === 'in') {
          v.button('接受', 170, y, 90, 46, () =>
            this.act(async () => {
              await c.respond(p.id, true);
              await this.reloadLobby();
            }),
          );
          v.button('婉拒', 271, y, 90, 46, () =>
            this.act(async () => {
              await c.respond(p.id, false);
              await this.reloadLobby();
            }),
          );
        } else
          v.button(
            p.type === 'out' ? '申请已发出' : r ? '邀请对战' : '给棋友留言',
            171,
            y,
            195,
            48,
            p.type === 'out'
              ? null
              : () =>
                  r
                    ? send('来我的棋桌 ' + r.code, p.id)
                    : this.editText('给' + p.name + '留言', (s) => send(s, p.id)),
          );
      });
      if (entries.length > 4)
        row('下一页棋友', 490, () => {
          this.feedPage = (this.feedPage + 1) % Math.ceil(entries.length / 4);
          this.render();
        });
      row('刷新通讯录', 555, () => this.reloadLobby());
      return;
    }
    v.button('好友对战', 22, 134, 168, 46, () => this.createRoom('classic', 2), true);
    half('凭房号加入', 1, 134, () => this.editText('输入好友房号', join));
    half('棋友与申请', 0, 191, () => this.go('contacts'));
    half(c.rooms.recoverable ? '恢复好友桌' : '刷新留言', 1, 191, () =>
      c.rooms.recoverable
        ? this.act(async () => {
            this.roomAttached = true;
            const active = await c.rooms.resume();
            if (active && !this.online) this.go('room');
          })
        : this.reloadLobby(),
    );
    const msgs = data?.messages || [];
    msgs.slice(this.feedPage * 3, this.feedPage * 3 + 3).forEach((m: any, i: number) => {
      const code = m.text.match(/\b[A-F\d]{12}\b/)?.[0],
        mine = m.playerId === data.me.id;
      const friend = data.friends.some((x: any) => x.id === m.playerId);
      row(
        (m.recipientId ? '私信 · ' : '') +
          m.name +
          (code ? '   加入棋桌' : mine ? '' : friend ? '   回复' : '   加为棋友'),
        259 + i * 72,
        code
          ? () => join(code)
          : mine
            ? null
            : friend
              ? () => this.editText('回复棋友', (s) => send(s, m.playerId))
              : () => add(m.playerId),
        m.text,
      );
    });
    if (!msgs.length) v.text('还没有留言。和第一位棋友打个招呼吧。', 25, 295, 340, 65, 17, muted);
    if (msgs.length > 3)
      row('翻阅留言', 476, () => {
        this.feedPage = (this.feedPage + 1) % Math.ceil(msgs.length / 3);
        this.render();
      });
    half('写留言', 0, 552, () => this.editText('大厅留言', (s) => send(s)));
    half(
      this.save.data.wallet.equipped['回复'] === 'salute' ? '抱拳 · 承让了' : '挥手 · 你好',
      1,
      552,
      () =>
        send(
          this.save.data.wallet.equipped['回复'] === 'salute' ? '承让了！' : '你好，来下一盘吗？',
        ),
    );
  }
}
