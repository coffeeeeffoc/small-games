import './sortie/legacy-polyfills.js';
import {
  _decorator,
  AudioClip,
  AudioSource,
  Component,
  Game,
  Material,
  game,
  resources,
  sys,
  view,
} from 'cc';
import { DT, createRun, step, targetInCone } from './core/rules';
import {
  readProgress,
  saveProgress,
  recordVictory,
  missionUnlocked,
  craftUnlocked,
} from './core/progress';
import type { Progress, StoragePort } from './core/progress';
import { RULE_VERSION, MISSIONS, MISSILE_RANGE, craftById, rankedCraft } from './core/content';
import { trainingDrops, dropLabel } from './core/presentation';
import { FlightInput } from './FlightInput';
import { UI } from './UI';
import type { Screen } from './UI';
import { World } from './World';
import { Archive } from './sortie/Archive';
import { Operations } from './sortie/Operations';
import { airOrders } from './sortie/arena';
import { dogfight } from './core/duel';
import { rating } from './core/progress';
const { ccclass, property } = _decorator;
const web = globalThis as typeof globalThis & {
  SmallGamesDev?: { isEnabled(): boolean; registerSnapshot(fn: () => unknown): () => void };
  NullRangeHost?: { ready(): void; display(immersive: boolean): void };
  __nullrange?: { snapshot: () => unknown };
};
@ccclass('NullRange')
export class NullRange extends Component {
  @property(Material) surface: Material | null = null;
  state = createRun();
  screen: Screen = 'home';
  returnScreen: Screen = 'home';
  ui!: UI;
  world!: World;
  controls!: FlightInput;
  progress!: Progress;
  archive!: Archive;
  ops!: Operations;
  adBusy = false;
  adSerial = 0;
  adTaken = false;
  testFlight = false;
  private trialMission?: (typeof MISSIONS)[number];
  private hangarFrom: Screen = 'home';
  storageKey = 'nullrange-progress-v1';
  engine!: AudioSource;
  sounds = new Map<string, AudioSource>();
  accumulator = 0;
  uiClock = 0;
  practice = false;
  cleanupDev?: () => void;
  worldShown = false;
  crashTime = 0;
  async onLoad() {
    this.archive = await new Archive('vibeJam-myself-nullrange').open();
    if (!this.isValid) {
      this.archive.close();
      return;
    }
    await this.archive.migrate(this.storageKey);
    if (!this.isValid) {
      this.archive.close();
      return;
    }
    if (!this.archive.getItem(this.storageKey)) {
      // The first build used two primitive preference keys.
      try {
        const legacy = sys.localStorage;
        if (legacy?.getItem('nullrange-cn-best') || legacy?.getItem('nullrange-cn-muted')) {
          const copy = readProgress(legacy);
          await this.archive.compareAndSet(this.storageKey, null, JSON.stringify(copy));
        }
      } catch {}
    }
    this.progress = readProgress({ getItem: (k) => this.archive.getItem(k), setItem: () => {} });
    this.state = createRun(
      MISSIONS.find(
        (m) => !this.progress.completed[m.id] && missionUnlocked(this.progress, m.id),
      ) || MISSIONS[0],
      craftById(this.progress.selectedCraft),
    );
    this.ops = new Operations(this.archive, dogfight, MISSIONS, {
      refresh: () => {
        this.uiClock = 1;
      },
      exit: () => {
        this.selectNext();
        this.change('home');
      },
      menu: (name) => {
        this.returnScreen = 'home';
        this.change(name === 'online' ? 'online' : 'station');
      },
      enter: (state) => {
        this.state = state;
        this.practice = false;
        this.change('playing');
      },
      resume: () => this.change('playing'),
      bind: () => this.syncAccount(),
      canBind: () =>
        ['home', 'online', 'station', 'missions', 'prepare'].includes(this.screen) ||
        (['settings', 'help'].includes(this.screen) && this.returnScreen === 'home'),
      reduced: () => this.progress.reduced,
      practice: () => !!web.SmallGamesDev?.isEnabled(),
      ready: () => this.world?.ready,
    });
    this.ui = new UI(this.node);
    this.ui.ops = this.ops;
    this.world = new World(this.node, this.surface!);
    this.ui.project = (point) => this.world.project(point);
    this.engine = this.node.addComponent(AudioSource);
    this.engine.loop = true;
    this.engine.volume = 0.16;
    for (const name of [
      'shoot',
      'hit',
      'kill',
      'damage',
      'pickup',
      'missile',
      'scan',
      'won',
      'lost',
      'wind',
    ])
      resources.load('audio/' + name, AudioClip, (err, clip) => {
        if (err || !this.isValid) return;
        if (name === 'wind') this.engine.clip = clip;
        else {
          const source = this.node.addComponent(AudioSource);
          source.clip = clip;
          source.volume = name === 'shoot' ? 0.19 : name === 'hit' ? 0.24 : 0.34;
          this.sounds.set(name, source);
        }
      });
    this.controls = new FlightInput(
      this.ui,
      (id) => this.action(id),
      () => this.screen === 'playing' && this.state.status === 'running',
      (value) => this.setSensitivity(value),
    );
    game.on(Game.EVENT_HIDE, this.hide, this);
    view.on('canvas-resize', this.resize, this);
    if (typeof window !== 'undefined') {
      window.addEventListener('blur', this.hide);
      window.addEventListener('pagehide', this.hide);
      // A 90-degree rotation may leave the logical Cocos canvas size unchanged.
      window.addEventListener('resize', this.resize);
      document.addEventListener('visibilitychange', this.visibility);
    }
    this.cleanupDev = web.SmallGamesDev?.registerSnapshot(() => this.snapshot());
    if (web.SmallGamesDev?.isEnabled())
      web.__nullrange = Object.freeze({ snapshot: () => this.snapshot() });
    if (this.archive.volatile) this.ops.say('存储不可用 · 退出后本机进度会丢失');
    this.ops.boot();
    this.draw();
    this.world.update(this.state, true, this.progress.reduced);
  }
  snapshot() {
    return JSON.parse(
      JSON.stringify({
        version: RULE_VERSION,
        screen: this.screen,
        operations: this.ops.snapshot(),
        adBusy: this.adBusy,
        wheelAngle: this.ui.wheelAngle,
        wheelStop: this.ops.spinStop,
        adTaken: this.adTaken,
        crashTime: this.crashTime,
        practice: this.practice,
        width: this.ui.width,
        height: this.ui.height,
        scale: this.ui.scale,
        safe: this.ui.safe,
        controls: this.ui.controls,
        atlasReady: this.ui.atlasReady,
        insigniaReady: this.ui.insigniaReady,
        slider: this.ui.previewSensitivity ?? this.progress.sensitivity,
        audio: {
          muted: this.progress.muted,
          engine: this.engine.playing,
          effects: Array.from(this.sounds.values()).filter((s) => s.playing).length,
          loaded: this.sounds.size,
        },
        input: {
          pointers: this.controls.pointers.size,
          keys: this.controls.keys.size,
          stick: this.ui.stick,
        },
        state: this.state,
        lock: targetInCone(this.state, 25, MISSILE_RANGE)?.id,
        targetMarker: this.ui.targetMarker,
        navigationBox: this.ui.navigationBox,
        progress: this.progress,
        engine: 'Cocos Creator 3.8.8',
        world: this.world.snapshot(),
      }),
    );
  }
  resize = () => {
    if (!this.ui) return;
    this.controls?.clear();
    this.accumulator = 0;
    this.ui.resize();
    this.draw();
  };
  visibility = () => {
    if (document.hidden) this.hide();
  };
  hide = () => {
    this.controls?.clear();
    this.accumulator = 0;
    if (this.screen === 'playing') this.action('pause');
    this.stopSounds();
    this.engine?.stop();
  };
  draw() {
    if (!this.ui) return;
    this.ui.adReady =
      this.ops.rewardsAllowed &&
      !!(web as any).SmallGamesRewardAds?.available &&
      this.state?.status === 'running' &&
      !this.adTaken &&
      !this.ops.battle &&
      !this.testFlight;
    this.ui.trial = this.testFlight;
    const team = this.ops.team;
    if (
      this.screen !== 'playing' &&
      (this.ops.assist === 'airdrop' ||
        ['wheel', 'history', 'odds', 'loadout'].includes(this.ops.current?.name))
    ) {
      const drop = this.archive.getItem(team.key('training-spin'))
        ? this.archive.read(team.key('training-spin'))
        : null;
      this.ui.trainingIndex =
        drop?.day === team.day && Number.isInteger(drop.index) && trainingDrops[drop.index]
          ? drop.index
          : -1;
      this.ui.wheelReady =
        !!(web as any).SmallGamesRewardAds?.available &&
        this.ops.rewardsAllowed &&
        !team.storage.volatile &&
        !this.ops.battle &&
        !this.ops.inRoom &&
        !web.SmallGamesDev?.isEnabled() &&
        (!drop || drop.day < team.day);

      if (this.ui.trainingIndex < 0 && this.ops.assist === 'airdrop') this.ops.assist = '';
    }
    this.ui.adBusy = this.adBusy;
    this.ui.draw(
      this.screen,
      this.state,
      this.progress,
      (this.practice && ['playing', 'paused', 'result'].includes(this.screen)) ||
        !!web.SmallGamesDev?.isEnabled(),
    );
  }
  change(screen: Screen) {
    this.controls.clear();
    this.accumulator = 0;
    this.screen = screen;
    this.engine.stop();
    if (screen !== 'result') this.stopSounds();
    web.NullRangeHost?.display(
      ['playing', 'paused', 'result'].includes(screen) ||
        (['settings', 'help'].includes(screen) && this.returnScreen === 'paused'),
    );
    this.draw();
  }
  selectNext() {
    this.state = createRun(
      MISSIONS.find(
        (m) => !this.progress.completed[m.id] && missionUnlocked(this.progress, m.id),
      ) || MISSIONS[0],
      craftById(this.progress.selectedCraft),
    );
  }
  syncAccount() {
    const h = this.ops.team;
    if (!h.online) {
      this.progress = readProgress({ getItem: (k) => this.archive.getItem(k), setItem: () => {} });
      this.selectNext();
      return;
    }
    const completed: Progress['completed'] = {};
    let best = 0;
    for (const [i, m] of MISSIONS.entries()) {
      if (i >= h.confirmed) break;
      const r = h.book[i + 1];
      completed[m.id] = {
        medal: r?.stars || 1,
        best: r?.score || 0,
        time: r?.ms ? Math.round(r.ms * 0.06) : 0,
      };
      best = Math.max(best, r?.score || 0);
    }
    this.progress.completed = completed;
    this.progress.best = best;
    const chosen = h.storage.read(h.key('craft'), 'falcon');
    this.progress.selectedCraft = craftUnlocked(this.progress, chosen) ? chosen : 'falcon';
    if (['home', 'online', 'station', 'help', 'settings'].includes(this.screen)) this.selectNext();
    else if (this.screen === 'missions' || this.screen === 'prepare') {
      // An early tap can beat guest login. Keep a valid choice and never send
      // an old local-only craft or locked mission into a cloud run.
      if (!missionUnlocked(this.progress, this.state.mission.id)) this.selectNext();
      else this.state = createRun(this.state.mission, craftById(this.progress.selectedCraft));
    }
  }
  begin(trial?: string) {
    const o = this.ops;
    const craft = craftById(trial || this.state.craft.id);
    if (!craft || !this.world.ready) return;
    const mission = trial ? MISSIONS[0] : this.state.mission;
    if (trial && !this.testFlight) this.trialMission = this.state.mission;
    this.testFlight = !!trial;
    this.practice = !!web.SmallGamesDev?.isEnabled() || !!trial || !!o.assist || !!o.gearTrial;
    const profile = o.team.online && !this.practice ? rankedCraft(craft) : craft;
    const launch = (_seed?: number, offline = false) => {
      if (offline) this.practice = true;
      this.adSerial++;
      this.adTaken = false;
      this.state = createRun(
        mission,
        offline || profile === craft
          ? craft
          : { ...profile, id: craft.id, name: craft.name, nozzles: craft.nozzles },
      );
      if (!trial && o.assist === 'airdrop') {
        const reward = trainingDrops[this.ui.trainingIndex];
        if (reward) {
          this.state.player.shield += reward.shield;
          this.state.missiles += reward.missiles;
        }
      }
      if (!trial && o.assist === 'guard') this.state.player.shield += 40;
      if (!trial && o.assist === 'power') this.state.missiles += 2;
      if (this.practice && !web.SmallGamesDev?.isEnabled()) {
        this.state.notice = offline
          ? '离线练习 · 不计榜'
          : trial
            ? '试飞 · 仅限本局'
            : '特训 · 本局不计榜';
        this.state.noticeTime = 3;
      }
      this.change('playing');
    };
    if (this.practice) {
      o.cancel();
      launch();
    } else void o.launch(MISSIONS.indexOf(mission) + 1, profile.id, launch);
  }
  private async spinVideo() {
    const o = this.ops,
      t = o.team,
      ads = (web as any).SmallGamesRewardAds;
    if (!this.ui.wheelReady || !ads?.available || t.connecting || t.order || t.busy || this.adBusy)
      return;
    const page = o.current,
      scope = t.scope,
      key = t.key('training-spin'),
      day = t.day,
      token = ++this.adSerial;
    const valid = () =>
      this.isValid &&
      !t.closed &&
      o.team === t &&
      t.scope === scope &&
      token === this.adSerial &&
      o.current === page &&
      o.rewardsAllowed;
    await o.work('确认中', async () => {
      const reply = await ads.offer({
        id: 'sortie-wheel-' + Date.now() + '-' + token,
        placement: 'wheel',
      });
      if (!valid()) return;
      if (reply?.status !== 'completed') {
        o.say(reply?.status === 'dismissed' ? '未看完，次数保留' : '视频暂不可用，次数保留');
        return;
      }
      // Only practice supplies live on device, never write to the cloud wallet.
      const index = Math.floor(Math.random() * trainingDrops.length);
      const awarded = await t.storage.mutate(key, (raw) => {
        if (!valid() || t.storage.volatile) throw Error('未能保存补给');
        if (raw && JSON.parse(raw).day >= day) return { next: raw, result: false };
        return { next: JSON.stringify({ day: t.day, index }), result: true };
      });
      if (!valid()) return;
      if (!awarded) {
        o.say('今日视频补给已领');
        return;
      }
      this.ui.spinItems = trainingDrops.map((item) => ({
        label: item.shield + '/' + item.missiles,
      }));
      o.spinStop = index;
      o.spinResult = dropLabel(index);
      o.spinStart = this.progress.reduced ? 0 : Date.now();
      if (!o.spinStart) this.sound('pickup');
    });
  }
  async supply() {
    const state = this.state,
      ads = (web as any).SmallGamesRewardAds;
    if (
      state.status !== 'running' ||
      !this.ui.adReady ||
      !ads?.available ||
      this.screen !== 'paused' ||
      this.adBusy
    )
      return;
    const token = ++this.adSerial;
    this.adBusy = true;
    this.draw();
    try {
      const response = await ads.offer({
        id: 'sortie-' + Date.now() + '-' + token,
        placement: 'supply',
      });
      if (
        !this.isValid ||
        token !== this.adSerial ||
        state !== this.state ||
        state.status !== 'running' ||
        this.screen !== 'paused'
      )
        return;
      if (response?.status === 'completed') {
        this.adTaken = true;
        this.practice = true;
        this.ops.cancel();
        state.player.shield += 40;
        state.missiles += 2;
        this.ops.say('补给到账 · 本局不计榜');
        this.change('paused');
      } else
        this.ops.say(
          response?.status === 'dismissed' ? '未看完，未领取补给' : '暂无可用广告，可继续行动',
        );
    } catch {
      if (this.isValid && token === this.adSerial) this.ops.say('补给暂不可用，可继续行动');
    } finally {
      if (this.isValid && token === this.adSerial) {
        this.adBusy = false;
        this.draw();
      }
    }
  }
  setSensitivity(value: number) {
    if (
      this.screen !== 'settings' ||
      this.archive.closingSettings ||
      this.progress.sensitivity === value
    )
      return;
    this.progress.sensitivity = value;
    this.persistField('sensitivity');
    this.draw();
  }
  action(id: string) {
    if (this.archive.closingSettings) return;
    const o = this.ops;

    if (o.current) {
      if (o.current.name === 'wheel' && !o.busy && !o.spinning) {
        this.ui.spinFrom = this.ui.wheelAngle;
        if (['pause', 'back', 'page:odds', 'page:history'].includes(id)) {
          o.spinResult = '';
          o.spinStop = -1;
          this.ui.spinItems = [];
        }
        if (id === 'wheel-video') {
          void this.spinVideo();
          return;
        }
        if (id === 'equip-drop' && this.ui.trainingIndex >= 0) {
          o.assist = o.assist === 'airdrop' ? '' : 'airdrop';
          o.say(o.assist ? '已装备 · 今日单人练习有效' : '恢复正常计分');
          this.draw();
          return;
        }
        if (id === 'trade:draw' || id === 'trade:retry') this.ui.spinItems = o.team.prizes;
      }
      if (
        o.current.name === 'confirm' &&
        id === 'confirm' &&
        o.current.data?.action?.startsWith('apply:drawPaid:')
      )
        this.ui.spinItems = o.team.prizes;
      o.action(id === 'pause' ? 'back' : id);
      this.draw();
      return;
    }
    if (this.adBusy && ['pause', 'back'].includes(id)) {
      this.adSerial++;
      this.adBusy = false;
      this.draw();
      return;
    }
    if (o.busy || this.adBusy) return;
    if (o.battle) {
      if (id === 'pause') o.pause();
      return;
    }
    if (id === 'privacy' && this.screen === 'home') {
      o.open('policy');
      return;
    }
    if (this.screen === 'home' && id.startsWith('page:')) {
      const section = id.slice(5);
      o.open(section);
      if (['friends', 'mail', 'profile', 'ranks'].includes(section) && o.team.online) o.refresh();
      return;
    }
    if (id === 'station' || id === 'online') {
      o.open(id);
      return;
    }
    if (id === 'supply' && this.screen === 'paused' && this.ui.adReady) {
      void this.supply();
      return;
    }
    if (id.startsWith('trial:') && this.screen === 'prepare') {
      this.begin(id.slice(6));
      return;
    }
    const dev = !!web.SmallGamesDev?.isEnabled();
    if (id.startsWith('mission:') && this.screen === 'missions') {
      const m = MISSIONS.find((m) => m.id === id.slice(8));
      if (m) this.state = createRun(m, this.state.craft);
      this.draw();
      return;
    }
    if (id === 'mission-page') {
      const i = MISSIONS.indexOf(this.state.mission);
      this.state = createRun(MISSIONS[i < 3 ? 3 : 0], this.state.craft);
      this.draw();
      return;
    }
    if (id.startsWith('craft:') && this.screen === 'prepare') {
      const c = craftById(id.slice(6));
      if (c) {
        this.state = createRun(this.state.mission, c);
        if (!dev && craftUnlocked(this.progress, c.id)) {
          this.progress.selectedCraft = c.id;
          this.persistField('selectedCraft');
        }
        this.draw();
      }
      return;
    }
    if (id === 'next') {
      if (this.practice) {
        o.gearTrial = '';
        this.testFlight = false;
        this.practice = false;
        this.selectNext();
        this.change('missions');
        return;
      }
      const i = MISSIONS.indexOf(this.state.mission);
      this.state = createRun(
        MISSIONS[Math.min(i + 1, MISSIONS.length - 1)],
        craftById(this.state.craft.id),
      );
      this.change('missions');
      return;
    }

    if (id === 'prepare' || id === 'prepare-detail') {
      this.state = createRun(this.state.mission, craftById(this.state.craft.id));
      this.hangarFrom = this.returnScreen = this.screen === 'home' ? 'home' : 'missions';
      this.change('prepare');
      return;
    }
    if (id === 'start' || id === 'restart') {
      if (this.testFlight && id === 'restart') {
        this.begin(this.state.craft.id);
        return;
      }
      if (
        !this.world.ready ||
        (!dev &&
          (!missionUnlocked(this.progress, this.state.mission.id) ||
            !craftUnlocked(this.progress, this.state.craft.id)))
      )
        return;
      this.begin();
      return;
    }
    if (id === 'pause') {
      if (this.screen === 'playing') this.change('paused');
      else if (this.screen === 'paused') this.change('playing');
      else if (['settings', 'help', 'prepare'].includes(this.screen)) this.action('back');
      else if (this.screen === 'missions') this.action('home');
      return;
    }
    if (id === 'resume' && this.screen === 'paused') {
      this.change('playing');
      return;
    }
    if (id === 'home') {
      o.cancel();
      if (this.testFlight) {
        this.state = createRun(this.trialMission || MISSIONS[0], this.state.craft);
        this.testFlight = false;
        this.trialMission = undefined;
        this.practice = false;
        this.returnScreen = this.hangarFrom;
        this.change('prepare');
        return;
      }
      if (!missionUnlocked(this.progress, this.state.mission.id) || this.screen === 'result')
        this.selectNext();
      if (this.practice) {
        o.gearTrial = '';
        this.selectNext();
      }
      this.practice = false;
      this.testFlight = false;
      this.change('home');
      return;
    }
    if (['settings', 'help'].includes(id)) {
      this.returnScreen = this.screen;
      this.change(id as Screen);
      return;
    }
    if (id === 'back') {
      if (this.screen === 'prepare' && !dev && !craftUnlocked(this.progress, this.state.craft.id))
        this.state = createRun(this.state.mission, craftById(this.progress.selectedCraft));
      if (this.screen !== 'settings') this.change(this.returnScreen);
      else
        this.archive.finishSettings((delayed) => {
          if (delayed) o.say('存档尚未完成，请稍后再刷新');
          this.change(this.returnScreen);
        });
      return;
    }
    if (id === 'missions') {
      this.change('missions');
      return;
    }
    if (this.screen !== 'settings') return;
    if (id === 'reset-sensitivity') return this.setSensitivity(1);
    let changed: 'muted' | 'reduced';
    if (id === 'sound') {
      changed = 'muted';
      this.progress.muted = !this.progress.muted;
      this.stopSounds();
      this.engine.stop();
    } else if (id === 'reduced') {
      changed = 'reduced';
      this.progress.reduced = !this.progress.reduced;
    } else return;
    this.persistField(changed);
    this.draw();
  }
  persistField(
    field: 'muted' | 'reduced' | 'sensitivity' | 'selectedCraft' | 'completed',
    mission?: string,
  ) {
    const o = this.ops,
      h = o.team;
    if (h.online && field === 'selectedCraft') {
      void h.storage
        .write(h.key('craft'), this.progress.selectedCraft)
        .catch(() => o.say('机体选择未保存'));
      return;
    }
    const value = JSON.parse(JSON.stringify(this.progress)) as Progress;
    // Only settings cross the account boundary. Save completions in their own scope.
    if (h.online) {
      value.completed = {};
      value.best = 0;
    }
    const work = async () => {
      const saved = await this.archive.mutate(this.storageKey, (raw) => {
        let next = raw;
        const port: StoragePort = {
          getItem: (k) => (k === this.storageKey ? raw : null),
          setItem: (_, v) => {
            next = v;
          },
        };
        const candidate = { ...value, completed: { ...value.completed } };
        if (!saveProgress(port, candidate, field, mission) || !next)
          throw Error('存档格式暂不支持');
        return { next, result: candidate };
      });
      if (!this.isValid || h.online) return;
      if (field === 'completed') {
        this.progress.best = Math.max(this.progress.best, saved.best);
        for (const [id, r] of Object.entries(saved.completed)) this.progress.completed[id] ??= r;
      }
      if (this.archive.volatile) o.say('进度只保留至关闭页面');
    };
    const persisted =
      typeof navigator !== 'undefined' && navigator.locks
        ? navigator.locks.request('nullrange-progress-v2', work)
        : work();
    if (['muted', 'reduced', 'sensitivity'].includes(field)) this.archive.trackSettings(persisted);
    void persisted.catch(() => o.say('本次变更未写入，请检查存储'));
  }
  sound(name: string) {
    const source = this.sounds.get(
      (
        {
          shield: 'hit',
          phase: 'scan',
          wave: 'scan',
          'escort-hit': 'damage',
          danger: 'damage',
          crash: 'kill',
        } as Record<string, string>
      )[name] || name,
    );
    if (source && !this.progress.muted) {
      source.stop();
      source.play();
    }
  }
  stopSounds() {
    for (const source of this.sounds.values()) source.stop();
  }
  update(dt: number) {
    if (!this.world) return;
    const o = this.ops;
    const landing = o.spinStart > 0;
    o.tick(this.screen !== 'playing');
    if (landing && !o.spinStart && o.current?.name === 'wheel') this.sound('pickup');
    const f = o.fight;
    this.world.livery = (o.battle ? o.gear['皮肤'] : o.preview) || 'standard';
    this.world.ion = o.gear['特效'] === 'comet';
    if (this.world.ready && !this.worldShown) {
      this.worldShown = true;
      web.NullRangeHost?.ready();
    }
    if (this.screen === 'playing' && !f && this.state.status !== 'running') {
      this.crashTime += Math.max(0, Math.min(dt, 0.1));
      if (this.crashTime >= 1.4) this.change('result');
    } else if (this.screen === 'playing') {
      this.crashTime = 0;
      this.accumulator += Math.min(0.1, Math.max(0, dt));
      while (this.accumulator >= DT && this.screen === 'playing') {
        const controls = this.controls.read(this.progress.sensitivity);
        this.accumulator -= DT;
        if (f) {
          const before = f.state.tick;
          f.step(airOrders(controls));
          this.state = f.mine;
          if (f.state.tick !== before) for (const cue of this.state.events) this.sound(cue);
          if (f.done) {
            o.finish();
            break;
          }
          continue;
        }
        o.log?.input(airOrders(controls));
        step(this.state, controls);
        for (const event of this.state.events) this.sound(event);
        if (this.state.status !== 'running') {
          const terminal = this.state;
          if (!o.team.online && recordVictory(undefined, this.progress, terminal, this.practice))
            this.persistField('completed', terminal.mission.id);
          if (!this.practice && terminal.status === 'won') {
            o.settle({
              level: MISSIONS.indexOf(terminal.mission) + 1,
              score: terminal.score,
              stars: rating(terminal),
              ms: Math.round((terminal.tick * 1000) / 60),
            });
          } else o.cancel();
          if (this.state.impacts.some((e) => e.kind === 'crash')) {
            this.controls.clear();
            this.engine.stop();
            this.accumulator = 0;
            break;
          }
          this.change('result');
        }
      }
      if (
        !this.progress.muted &&
        this.engine.clip &&
        !this.engine.playing &&
        this.screen === 'playing' &&
        this.state.status === 'running'
      )
        this.engine.play();
    }
    this.world.update(
      this.state,
      ['home', 'missions', 'prepare', 'online', 'station', 'result'].includes(this.screen) ||
        (['settings', 'help'].includes(this.screen) && this.returnScreen !== 'paused'),
      this.progress.reduced,
      o.inspecting ? 'fitting' : this.screen,
      this.crashTime,
      this.ui.width / this.ui.height,
    );
    this.uiClock += dt;
    if (this.uiClock > (this.screen === 'playing' ? 1 / 30 : 0.08)) {
      this.uiClock = 0;
      this.draw();
    }
  }
  onDestroy() {
    this.adSerial++;
    this.ops?.close();
    game.off(Game.EVENT_HIDE, this.hide, this);
    view.off('canvas-resize', this.resize, this);
    if (typeof window !== 'undefined') {
      window.removeEventListener('blur', this.hide);
      window.removeEventListener('pagehide', this.hide);
      window.removeEventListener('resize', this.resize);
      document.removeEventListener('visibilitychange', this.visibility);
    }
    this.cleanupDev?.();
    delete web.__nullrange;
    this.controls?.dispose();
    this.stopSounds();
    this.engine?.stop();
    this.ui?.dispose();
    this.world?.dispose();
    web.NullRangeHost?.display(false);
  }
}
