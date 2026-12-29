import { UPDATE_LOG } from './UpdateLog';
import { captureOverwatchSnapshot } from './OverwatchSnapshot';
import {
  _decorator,
  Component,
  input,
  Input,
  EventMouse,
  EventTouch,
  EventKeyboard,
  game,
  Game,
  view,
  sys,
  macro,
} from 'cc';
import { Simulation, type PauseReason } from './core/Simulation';
import { ACTIONS, TUTORIAL } from './core/Actions';
import { World } from './World';
import { HUD } from './HUD';
import { Platform, RADIO } from './Platform';
import { Online, playerId } from './Online';
import { DuelPresentation } from './Presentation';
import { shareScreenControl } from './ShareScreen';
import { observeNightInputs } from './core/Replay';
import { MAP, WEAPONS, type Point } from './core/Data';
import { MISSIONS, nextMission, readMissionSearch, type MissionId } from './core/MissionCatalog';
import { completeMission, missionUnlocked } from './core/MissionProgress';
import { bestTrainingRecord } from './core/TrainingRecords';
import { recordMissionTime } from './core/BattleRecords';
import { nextZoomLimit, type RewardKind, type SupplyReward } from './core/Rewards';
import { Quartermaster, type ProgressionPage, type LoadoutSlot } from './Quartermaster';
import { trainingLoadout, practiceLoadout, offlineLoadout } from './core/Progression';
import { installDeveloperTools } from './DeveloperTools';
const { ccclass } = _decorator;
type TouchRole = { role: string; x: number; y: number; originX?: number; originY?: number; button?: string; moved?: boolean };
@ccclass('Overwatch')
export class Overwatch extends Component {
  sim = new Simulation();
  world!: World;
  hud!: HUD;
  platform!: Platform;
  online?: Online;
  quartermaster?:Quartermaster;
  private stopDeveloperTools?: () => void;
  private starting?: { sim: Simulation; cancel: () => void };
  private servicesReady?: Promise<void>;
  private lateBridge?: unknown;
  touches = new Map<number, TouchRole>();
  keys = new Set<number>();
  mouseButton = '';
  private infoHold?:{id:string;at:number};
  private listGesture?:{pointer:number|'mouse';key:string;x:number;y:number;lastX:number;lastY:number;axis:'x'|'y';button?:string;moved:boolean;thumbGrab?:number};
  private loadoutGesture?:{pointer:number|'mouse';item?:string;source?:LoadoutSlot;x:number;y:number;lastY:number;mode:'pending'|'scroll'|'drag'};
  private controlGesture?: { pointer: number | 'mouse'; button: string; x: number; y: number; origin: { x: number; y: number }; position?: { x: number; y: number }; moved: boolean };
  private fireGesture?: { pointer: number | 'mouse'; x: number; y: number; origin: { x: number; y: number }; position?: { x: number; y: number }; moved: boolean };
  accumulator = 0;
  lastEvent = 0;
  frameCount = 0;
  frameSeconds = 0;
  measuredFps = 0;
  resizeKey = '';
  lastAimInput = 0;
  selectedMission: MissionId = 'corridor-01';
  private radioMission?: Simulation;
  private radioTarget?: number;
  private radioAt = -Infinity;
  operationPractice = false;
  private rewardRequest?: { kind: RewardKind; supply?: SupplyReward; sim: Simulation };
  private deferredSupply?: { sim: Simulation; reward: SupplyReward };
  private disposed = false;
  private startupSignalled = false;
  private pauseControl?: HTMLButtonElement;
  private screenControl?: ReturnType<typeof shareScreenControl>;
  private presentation = new DuelPresentation();
  private presentedTime = 0;
  private completionSpoken = false;
  start() {
    view.enableAutoFullScreen(false);
    view.resizeWithBrowserSize(true);
    view.setOrientation(macro.ORIENTATION_LANDSCAPE);
    this.world = new World(this.node);
    this.hud = new HUD(this.node);
    this.world.camera.visibility = 1 << 30;
    this.platform = new Platform(this.node, this.pause, this.clear);
    this.prepareMission(sys.isBrowser ? location.search : '');
    this.online = new Online(this.platform.storage, (state, start) => {
      if (!state) { this.resetOnlineRoom(); return; }
      const previous = this.sim, pauses = new Set(previous.pauses);
      this.sim = Simulation.restore(state.simulation);
      this.sim.pauses = pauses;
      if (state.finished) {
        if(previous.phase==='playing')void this.quartermaster?.refresh();
        for (const reason of ['settings', 'help', 'manual', 'countdown'] as const) this.sim.pauses.delete(reason);
        this.hud.exitConfirm = this.hud.reportOpen = this.hud.equipmentOpen = this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = this.hud.layoutEditing = false;
      }
      if (!start) this.sim.aim = { ...previous.aim };
      this.online!.bind(this.sim, () => this.sim.paused || !!this.hud.activeModal);
      if (this.online!.peerChoice && !this.hud.modalKey.startsWith('peerOffline:')) this.clear();
      if (start) {
        this.presentation = new DuelPresentation(); this.completionSpoken = false;
        this.clear(); this.lastEvent = 0; this.accumulator = 0;
        this.hud.controlPositions = {};
        this.hud.reportOpen = this.hud.equipmentOpen = false; this.hud.timeComparison = undefined;
        this.hud.missionsOpen = false; this.hud.tutorial = false;
        this.syncWorld(); this.world.follow = false; this.world.center = { x: 0, z: 0 }; this.world.updateCamera();
      }
      this.presentation.push(this.sim, performance.now());
      this.hud.modalKey = state.finished ? 'rebuild' : this.hud.modalKey;
    });
    this.hud.online = this.online;
    try{this.hud.majorUpdate=this.platform.storage.getItem('night-update-seen')!==UPDATE_LOG[0].id;}catch{this.hud.majorUpdate=true;}
    this.quartermaster=new Quartermaster(this.online,this.platform.storage);
    this.hud.quartermaster=this.quartermaster;
    this.stopDeveloperTools=installDeveloperTools(this);
    this.servicesReady = this.connectServices();
    this.syncWorld();
    this.hud.tutorial = this.platform.readCoach();
    this.hud.muted = this.platform.muted;
    this.hud.voicePrompts = this.platform.voicePrompts;
    this.hud.autoPriority = this.platform.autoPriority;
    this.hud.fireScale = this.platform.fireScale;
    this.hud.controlScale = this.platform.controlScale;
    this.hud.reducedEffects = this.platform.reducedEffects;
    if (sys.isBrowser) {
      this.screenControl = shareScreenControl(location.search, active => { this.hud.screenActive = active; });
      this.hud.screenControl = !!this.screenControl;
      this.hud.resize();
      const button = document.createElement('button');
      button.setAttribute('aria-label', '设置');
      button.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);';
      button.addEventListener('click', () => this.action('settings'));
      document.body.appendChild(button);
      this.pauseControl = button;
    }
    input.on(Input.EventType.MOUSE_MOVE, this.mouseMove, this);
    input.on(Input.EventType.MOUSE_DOWN, this.mouseDown, this);
    input.on(Input.EventType.MOUSE_UP, this.mouseUp, this);
    input.on(Input.EventType.MOUSE_WHEEL, this.wheel, this);
    input.on(Input.EventType.TOUCH_START, this.touchStart, this);
    input.on(Input.EventType.TOUCH_MOVE, this.touchMove, this);
    input.on(Input.EventType.TOUCH_END, this.touchEnd, this);
    input.on(Input.EventType.TOUCH_CANCEL, this.touchCancel, this);
    input.on(Input.EventType.KEY_DOWN, this.keyDown, this);
    input.on(Input.EventType.KEY_UP, this.keyUp, this);
    game.on(Game.EVENT_HIDE, this.hide, this);
    game.on(Game.EVENT_SHOW, this.show, this);
    if (sys.isBrowser) window.addEventListener('pagehide', this.persistRanking);
    if (sys.isBrowser && (location.hostname === 'localhost' || location.hostname === '127.0.0.1'))
      (globalThis as any).__night = {
        snapshot: () => this.snapshot(),
        // Read-only observability. Tests send real keyboard/mouse/touch inputs.
        screenPoint: (p: Point) => {
          const q = this.world.project(p);
          return { x: q.x / view.getScaleX(), y: this.hud.h - q.y / view.getScaleY() };
        },
        flightTime: (p: Point, weapon: number) => this.sim.flightTime(weapon, p),
      };
  }
  pause = (reason: PauseReason, on: boolean) => {
    if (on) this.clear();
    this.sim.pause(reason, on);
    this.accumulator = 0;
    if (on) this.platform?.stop(this.sim.extractionRemaining !== undefined && this.sim.extractionRadioPending);
    else this.activateDeferredSupply();
  };
  prepareMission(search: string) {
    this.hud.missionProgress = this.platform.readOperationProgress();
    this.hud.developer = this.platform.developer;
    this.operationPractice = this.hud.developer;
    this.selectedMission = this.platform.readMission();
    if (!this.hud.developer && !missionUnlocked(this.hud.missionProgress, this.selectedMission)) this.selectedMission = 'corridor-01';
    let launch = readMissionSearch(search);
    if (launch && launch !== 'training-60' && !this.hud.developer && !missionUnlocked(this.hud.missionProgress, launch)) launch = undefined;
    if (launch && launch !== 'training-60') this.selectedMission = launch;
    this.sim = new Simulation(launch || this.selectedMission);
    this.hud.trainingBest = this.platform.readWarmupRecord();
  }
  clear = () => {
    this.cancelFireGesture();
    if (this.controlGesture) this.hud.placeControl(this.controlGesture.button, this.controlGesture.position);
    this.controlGesture = undefined;
    if (this.hud) this.hud.mousePointer = undefined;
    this.infoHold=undefined;this.listGesture=undefined;this.loadoutGesture=undefined;if(this.quartermaster?.drag){this.quartermaster.drag=undefined;this.quartermaster.revision++;}
    this.sim.clearInput();
    this.touches.clear();
    this.keys.clear();
    this.mouseButton = '';
    if (this.world) {
      this.world.temporary = false;
      this.world.updateCamera();
    }
  };
  private persistRanking = () => this.online?.recorder?.persist?.();
  hide() {
    this.online?.setForeground(false);
    this.pause('background', true);
    this.online?.recorder?.persist?.();
  }
  show() {
    this.resizeKey='';
    this.platform?.restoreFocus();
    this.online?.setForeground(true);
    this.pause('background', false);
    void this.online?.recorder?.recover?.();
  }
  retry() {
    this.deferredSupply = undefined;
    const pauses = new Set(this.sim.pauses);
    this.clear();
    this.sim = new Simulation(this.sim.mission.id);
    for (const r of Array.from(pauses))
      if (['background', 'orientation', 'focus'].includes(r)) this.sim.pauses.add(r);
    this.beginCampaign();
    this.accumulator = 0;
    this.lastEvent = 0;
    this.world.reset();
    this.world.setView(this.platform.viewMode);
    this.syncRewards();
    this.hud.modalKey = 'rebuild';
    this.hud.equipmentOpen = this.hud.supplyOpen = this.hud.reportOpen = this.hud.equipmentOpen = false;
    this.hud.timeComparison = undefined;
    this.hud.exitConfirm = this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = this.hud.layoutEditing = false;
  }
  selectMission(id: MissionId, persist = false) {
    if (this.sim.phase === 'playing') return;
    this.deferredSupply = undefined;
    this.online?.cancelRanking?.();
    this.hud.developer = this.platform.developer;
    if (id !== 'training-60' && !this.hud.developer && !missionUnlocked(this.hud.missionProgress || this.platform.missions, id)) {
      this.hud.toast = this.hud.t('完成上一关卡后解锁', 'COMPLETE THE PREVIOUS LEVEL TO UNLOCK');
      this.hud.toastUntil = Date.now() + 3000;
      return;
    }
    this.starting?.cancel(); this.starting = undefined; this.hud.toastUntil = 0;
    this.operationPractice = this.hud.developer;
    const pauses = new Set(this.sim.pauses);
    this.clear();
    this.sim = new Simulation(id);
    if (this.sim.mission.mode === 'escort') {
      this.selectedMission = this.sim.mission.id;
      if (persist) this.platform.saveMission(this.selectedMission);
    }
    this.syncMissionAddress();
    for (const reason of pauses)
      if (['background', 'orientation', 'focus'].includes(reason)) this.sim.pauses.add(reason);
    this.hud.trainingBest = this.platform.readWarmupRecord();
    this.syncWorld();
    this.lastEvent = this.accumulator = 0;
    this.hud.modalKey = 'rebuild';
    this.hud.equipmentOpen = this.hud.supplyOpen = this.hud.reportOpen = this.hud.equipmentOpen = false;
    this.hud.timeComparison = undefined;
    this.hud.exitConfirm = this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = this.hud.layoutEditing = false;
  }
  syncWorld() {
    if (this.world.map !== this.sim.mission.map) {
      this.world.root.active = false;
      this.world.root.destroy();
      this.world = new World(this.node, this.sim.mission.map);
      this.world.camera.visibility = 1 << 30;
    }
    this.world.reset();
    this.world.setView(this.platform.viewMode);
    this.syncRewards();
  }
  async connectServices() {
    const globals = globalThis as any, deadline = Date.now() + 8000;
    while (!globals.SmallGamesServices && globals.__COMPETITION_CONFIG__?.competitionEnabled && !this.disposed && Date.now() < deadline)
      await new Promise(resolve => setTimeout(resolve, 50));
    if (this.disposed) return;
    await this.online?.connect(globals.SmallGamesServices, sys.isBrowser ? location.search : '');
    if(!this.disposed)void this.quartermaster?.refresh();
    if (!this.disposed) this.hud.modalKey = 'rebuild';
  }
  beginCampaign() {
    if (this.starting?.sim === this.sim) return;
    this.starting?.cancel(); this.starting = undefined;
    this.hud.toastUntil = 0;
    this.hud.storageError = '';
    this.online?.cancelRanking?.();
    this.online?.leave();
    if(this.quartermaster)this.quartermaster.page='';
    const sim = this.sim, online = this.online;
    const begin = () => { if (this.sim !== sim || this.disposed) return;
      if (sim.phase === 'briefing') this.hud.controlPositions = {};
      sim.start(); this.completionSpoken = false;
      const recorder = online?.recorder;
      if (online?.rankStatus === 'recording') this.hud.toastUntil = 0;
      if (sim.mission.mode === 'escort' && online?.rankStatus === 'offline') {
        this.hud.toast = this.hud.t('暂未连上行动服务 · 本局离线进行，联网后自动结算', 'OFFLINE RUN · REWARDS SETTLE WHEN ONLINE'); this.hud.toastUntil = Date.now() + 5000;
      } else if (sim.mission.mode === 'escort' && online?.rankStatus === 'pending-sync') {
        this.hud.toast = this.hud.t('进度暂存本机，联网后自动同步', 'PROGRESS SAVED · SYNC WHEN ONLINE'); this.hud.toastUntil = Date.now() + 5000;
      } else if (sim.mission.mode === 'escort' && online?.rankStatus === 'storage-unavailable') {
        this.hud.toast = this.hud.t('行动记录暂未保存，请保持页面打开并联网', 'RUN NOT SAVED · KEEP THIS PAGE OPEN AND ONLINE'); this.hud.toastUntil = Date.now() + 5000;
      } else if (sim.mission.mode === 'escort' && online?.rankStatus !== 'recording') {
        this.hud.toast = this.hud.t('本局成绩仅保存在本机，不计入全站榜', 'LOCAL RESULT · NOT RANKED'); this.hud.toastUntil = Date.now() + 5000;
      }
      if (recorder) observeNightInputs(sim, (input, ticks) => recorder.record(input, ticks));
      if (recorder && sim.homingAmmo > 0) recorder.record({ command: 'grantHomingAmmo', args: [sim.homingAmmo] }, 0);
      if (recorder) for (const reason of sim.pauses) recorder.record({ command: 'pause', args: [reason, true] }, 0);
    };
    if (!online || sim.mission.mode !== 'escort') { if(!sim.loadout.effects.length)sim.applyLoadout(practiceLoadout(online?.assets,'solo',online?performance.now()-online.assetsReceivedAt:0));begin(); return; }
    const attempt = { sim, cancel: () => {} };
    this.starting = attempt;
    const current = () => this.starting === attempt && this.sim === sim && !this.disposed;
    let stage = 'services', timedOut = false, offlineTried = false;
    this.hud.toast = this.hud.t('正在连接行动服务…', 'CONNECTING TO MISSION SERVICE…'); this.hud.toastUntil = Infinity;
    const start = async (): Promise<boolean | 'offline'> => {
      await (this.servicesReady ??= this.connectServices());
      if (!current() || timedOut) return false;
      stage = 'run';
      this.hud.toast = this.hud.t('正在保存并确认行动…', 'SAVING AND CONFIRMING MISSION…');
      const run=await online.startRanking({ mode: 'level-' + sim.mission.id, levelId: sim.mission.id,
        practice: this.operationPractice || this.platform.developer });
      if(!current() || timedOut)return false;
      if(run?.loadout){sim.applyLoadout(run.loadout);if(run.loadout.skipped.length){this.hud.toast=this.hud.t('部分军需不足或已过期，本场使用其余方案','Some gear is unavailable. Remaining loadout applied.');this.hud.toastUntil=Date.now()+5000;}}
      else if(this.operationPractice||this.platform.developer)sim.applyLoadout(practiceLoadout(online.assets,'solo',performance.now()-online.assetsReceivedAt));
      // Only an unreachable service falls back; version, account, storage and verification failures still stop here.
      else if (['unavailable', 'pending-sync', 'connecting', 'local'].includes(online.rankStatus)) return 'offline';
      else if (online.recorder || (globalThis as any).__COMPETITION_CONFIG__?.competitionEnabled) return false;
      return true;
    };
    // The service is down or too slow: play now and settle the journal on a later sync.
    const offline = async () => {
      offlineTried = true;
      if (!online.recorder?.startOffline) { sim.applyLoadout(offlineLoadout(online.assets)); return true; }
      const loadout = await online.startOffline(sim.mission.id);
      if (!current() || !loadout) return false;
      sim.applyLoadout(loadout);
      return true;
    };
    const failed = () => {
      if (!current()) return;
      const message: Record<string, [string,string]> = {
        'update-required':['当前版本暂不能开新局，请返回首页查看版本提示','NEW RUNS UNAVAILABLE · CHECK VERSION ON HOME'],
        'identity-changed':['账号状态已变化，请重新开始行动','ACCOUNT CHANGED · START AGAIN'],
        'storage-unavailable':['行动记录暂时无法保存，请重试','CANNOT SAVE THE RUN · PLEASE RETRY'],
        'pending-sync':['暂时无法确认本局军需，请联网后重试','CANNOT CONFIRM LOADOUT · CONNECT AND RETRY'],
        'needs-attention':['行动校验未通过，请重新开始行动','RUN COULD NOT BE VERIFIED · START AGAIN'],
      };
      this.hud.toast = this.hud.t(...(message[online.rankStatus] || ['行动服务暂不可用，请联网后重试','SERVICE UNAVAILABLE · CONNECT AND RETRY']));
      if(timedOut&&!offlineTried)this.hud.toast = stage === 'services'
        ? this.hud.t('连接行动服务超时，请再次点击出发', 'CONNECTION TIMED OUT · TAP START TO RETRY')
        : this.hud.t('准备行动超时，请再次点击出发', 'PREPARATION TIMED OUT · TAP START TO RETRY');
      this.hud.toastUntil = Infinity;
      if((!timedOut||offlineTried)&&online.rankStatus==='storage-unavailable'&&online.storageDiagnostic){this.hud.storageError=online.storageDiagnostic;this.hud.toastUntil=0;}
      this.hud.missionsOpen = true; this.hud.modalKey = 'rebuild';
    };
    const deadline = new Promise<boolean | 'offline'>(resolve => {
      // A pending identity lookup can use the local journal early. Once a run
      // has been requested, keep the full confirmation window for its receipt.
      const expire = () => {
        if (!current() || timedOut) { resolve(false); return; }
        timedOut = true;
        online.cancelRanking?.();
        this.servicesReady = undefined;
        resolve('offline');
      };
      const connection = setTimeout(() => {
        if (stage === 'services' && online.recorder?.startOffline) expire();
      }, 3500);
      const timer = setTimeout(expire, 12000);
      attempt.cancel = () => { clearTimeout(connection); clearTimeout(timer); resolve(false); };
    });
    void Promise.race([start(), deadline]).catch(() => 'offline' as const).then(async ready => {
      // The deadline applies to the service only, never to committing an offline journal.
      attempt.cancel();
      if (ready === 'offline' && current()) ready = await offline();
      if (current()) { if (ready) begin(); else failed(); }
    }).catch(failed).finally(() => {
      attempt.cancel();
      if (this.starting === attempt) this.starting = undefined;
    });
  }
  syncRewards() {
    if (this.sim.duelMode) { this.hud.rewardsAvailable = false; this.hud.pendingSupply = false; this.sim.homingAmmo = 0; return; }
    this.hud.rewardsAvailable = this.platform.rewardsAvailable;
    const additionalAmmo = this.platform.rewards.ammo - this.sim.homingAmmo;
    if (additionalAmmo > 0) this.sim.grantHomingAmmo(additionalAmmo);
    this.world.zoomLimit = this.platform.rewards.zoomLimit;
    this.hud.zoomLimit = this.platform.rewards.zoomLimit;
    this.hud.pendingSupply = this.platform.rewards.pendingSupply;
    this.world.updateCamera();
  }
  async requestReward(kind: RewardKind, supply?: SupplyReward) {
    if (this.sim.duelMode || !this.platform.rewardsAvailable) return;
    if (this.rewardRequest || this.sim.phase !== 'playing' || this.sim.buff || this.sim.resumeCountdown > 0 ||
        ['background', 'focus', 'orientation', 'help', 'mission'].some(reason => this.sim.pauses.has(reason as PauseReason)) ||
        kind === 'zoom' && !nextZoomLimit(this.platform.rewards.zoomLimit)) return;
    if (this.platform.rewards.pendingSupply) { this.openSupply(); return; }
    const request = { kind, supply, sim: this.sim };
    this.rewardRequest = request;
    this.hud.toast = '';
    this.hud.toastUntil = 0;
    this.hud.supplyMessage = '';
    this.hud.supplyOpen = false;
    this.pause('manual', true);
    this.pause('settings', false);
    this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = this.hud.layoutEditing = false;
    this.pause('supply', false);
    this.hud.advert = { kind, mock: false };
    this.pause('advert', true);
    const outcome = await this.platform.offerReward(kind);
    if (this.rewardRequest !== request) return;
    if (outcome === 'mock') { this.hud.advert = { kind, mock: true }; return; }
    this.finishReward(outcome === 'completed');
    if (outcome !== 'completed' && !this.disposed) {
      this.hud.toast = outcome === 'dismissed' ? this.hud.t('观看已中断，未获得奖励', 'INTERRUPTED · NO REWARD')
        : this.hud.t('未获得奖励，请稍后再试', 'UNAVAILABLE · NO REWARD');
      this.hud.toastUntil = Date.now() + 4000;
      if (kind === 'supply') {
        this.hud.supplyMessage = this.hud.toast;
        this.hud.toast = '';
        this.hud.toastUntil = 0;
        this.hud.modalKey = 'rebuild';
      }
    }
  }
  finishReward(completed: boolean) {
    if (!this.rewardRequest) return;
    const { kind, supply, sim } = this.rewardRequest;
    this.rewardRequest = undefined;
    if (completed) this.platform.grantReward(kind);
    if (this.disposed) return;
    this.syncRewards();
    this.hud.advert = undefined;
    this.platform.restoreFocus();
    this.pause('advert', false);
    this.pause('manual', true);
    if (kind === 'supply') {
      this.openSupply();
      if (completed && supply && sim === this.sim) {
        this.deferredSupply = { sim, reward: supply };
        this.activateDeferredSupply();
      }
      else if (!completed) this.hud.supplyMessage = this.hud.t('未领取支援，可重试或继续战斗', 'NO REWARD · RETRY OR RESUME');
    }
    else if (completed) this.resumeBattle(false);
    this.hud.modalKey = 'rebuild';
  }
  openSupply() {
    if (!this.platform.rewardsAvailable && !this.platform.rewards.pendingSupply) return;
    if (this.sim.phase !== 'playing' || this.rewardRequest || this.sim.resumeCountdown > 0) return;
    this.hud.reportOpen = this.hud.equipmentOpen = this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = this.hud.layoutEditing = false;
    this.pause('supply', true);
    this.pause('settings', false);
    this.hud.supplyOpen = true;
    this.hud.supplyMessage = '';
    this.hud.pendingSupply = this.platform.rewards.pendingSupply;
    this.hud.modalKey = 'rebuild';
  }
  closeSupply() {
    this.deferredSupply = undefined;
    this.hud.supplyOpen = false;
    this.clear();
    this.hud.toast = '';
    this.hud.toastUntil = 0;
    this.pause('countdown', false);
    this.pause('supply', false);
    this.pause('manual', false);
    this.accumulator = 0;
  }
  private activateDeferredSupply() {
    const pending = this.deferredSupply;
    if (!pending) return;
    if (this.disposed || pending.sim !== this.sim || this.sim.phase !== 'playing' || !this.hud.supplyOpen || !this.platform.rewards.pendingSupply) {
      this.deferredSupply = undefined;
      return;
    }
    if (['background', 'focus', 'orientation'].some(reason => this.sim.pauses.has(reason as PauseReason))) return;
    this.deferredSupply = undefined;
    this.claimSupply(pending.reward);
  }
  claimSupply(reward: SupplyReward) {
    if (this.sim.phase !== 'playing' || !this.hud.supplyOpen || this.sim.buff ||
        !['tracking', 'ammo', 'rate', 'restock'].includes(reward) || !this.platform.claimSupply(reward)) return;
    if (reward === 'restock') this.sim.grantAmmoSupply();
    else if (reward !== 'ammo') this.sim.grantBuff(reward);
    this.syncRewards();
    if (reward === 'ammo') this.sim.selectHoming();
    this.hud.toast = this.hud.t(reward === 'ammo' ? '追踪弹 +2 · 点选敌人，再按开火' : reward === 'tracking' ? '自动追踪已启用 · 持续60秒' : '射速提升30% · 持续60秒',
      reward === 'ammo' ? '+2 HOMING · TAP ENEMY, THEN FIRE' : reward === 'tracking' ? 'AUTO TRACKING · 60 SECONDS' : '+30% FIRE RATE · 60 SECONDS');
    this.hud.toastUntil = Date.now() + 7500;
    if (reward === 'restock') this.hud.toast = this.hud.t('弹药已补充：榴弹 +60 · 重炮 +24 · 燃烧 +6', 'RESTOCKED: HE +60 · HEAVY +24 · FIRE +6');
    this.hud.supplyOpen = false;
    this.pause('supply', false);
    this.resumeBattle(false);
  }
  resumeBattle(_countdown = false) {
    this.clear();
    this.accumulator = 0;
    this.pause('countdown', false);
    this.pause('manual', false);
  }
  syncMissionAddress() {
    if (!sys.isBrowser) return;
    try {
      const url = new URL(location.href);
      if (!url.searchParams.has('mission')) return;
      const dev = url.searchParams.get('dev');
      url.search = new URLSearchParams({ mission: this.sim.mission.id }).toString();
      if (dev !== null) url.searchParams.set('dev', dev);
      url.hash = url.username = url.password = '';
      history.replaceState(null, '', url.href);
    } catch { /* A public shortcut stays optional when browser history is unavailable. */ }
  }
  saveMissionResult() {
    if (this.sim.duelMode) return;
    void this.online?.finishRanking();
    this.hud.timeComparison = recordMissionTime(this.platform.times, this.sim, this.operationPractice || this.platform.developer);
    if (this.hud.timeComparison) this.platform.saveTimes();
    const previous = this.platform.missions;
    const next = completeMission(previous, this.sim.mission.id,
      this.sim.mission.mode === 'escort' && this.sim.phase === 'success' && this.sim.threatsRemaining === 0,
      this.operationPractice || this.platform.developer);
    if (next !== previous) this.platform.saveOperationProgress(next);
    this.hud.missionProgress = next;
  }
  saveTrainingResult() {
    if (this.sim.mission.mode !== 'training') return;
    const previous = this.platform.readWarmupRecord();
    const best = bestTrainingRecord(previous, this.sim);
    this.hud.trainingBest = best;
    if (best && best !== previous) this.platform.saveWarmupRecord(best);
  }
  private progressionAction(id:string){
    if(id==='qm:warehouseGo')id='qm:warehouse';

    const q=this.quartermaster;if(!q)return false;
    if(id==='skillUse'){if(!this.hud.activeModal&&!this.online?.spectator)this.sim.useSkill();return true;}
    if(!/^(qm:|mode:|term:|product:|loadout:|slot:|gear:|equip:|package:|pool:|growth:|skill:|tasks:|task:|taskalt:|achievement:|inbox:|mail:|inventory:|info:)/.test(id))return false;
    this.clear();this.hud.modalKey='rebuild';const [group,...rest]=id.split(':'),value=rest.join(':');
    if(group==='qm'){
      if(value==='artRetry'){this.hud.retryArtwork();return true;}
      const pages=['modes','loadout','shop','supply','growth','tasks','inbox','warehouse','craft','receipts','checkin','probability'];
      if(pages.includes(value)){if(value==='loadout'&&q.page==='modes')q.mode=q.actionMode==='duel'?'duel':'solo';if(value==='loadout'&&q.page==='warehouse')q.selectInventorySlot();this.online?.show('');this.hud.missionsOpen=false;q.requestLeave(value as ProgressionPage);return true;}
      if(value==='home'){q.requestLeave('');return true;}
      if(value==='back'){
        if(q.info)q.info='';
        else if(q.confirmation)q.confirmation=undefined;
        else if(q.leaveTo!==undefined)q.cancelLeave();
        else if(q.gift){if(!q.busy)q.gift=undefined;}
        else q.back();
        q.revision++;return true;
      }
      if(value==='announcements'){q.show('inbox');q.section='news';q.selectedMail=q.assets?.announcements[0]?.id||'';return true;}
      if(value==='refresh'){void q.refresh();return true;}
      if(value==='retry'){void q.execute();return true;}
      if(value==='prev'||value==='choosePrev')q.index=Math.max(0,q.index-1);
      if(value==='next'||value==='chooseNext')q.index++;
      if(q.page==='inbox'&&(value==='prev'||value==='next'))q.selectedMail='';
      if(value==='list')q.detail=false;
      if(value.startsWith('choose:')){q.index=0;q.message=['从右侧选择已有军需；缺少时可前往商店','Select owned gear on the right, or visit the armory.'];}
      if(value==='buy')void q.execute({kind:'buy',item:q.selected,quantity:1});
      if(value==='equip')q.equip(q.selected);
      if(value==='save')void q.save();
      if(value==='unequip')q.unequip();
      if(value==='keepEditing')q.cancelLeave();
      if(value==='discard')q.discard();
      if(value==='leavePending')q.leavePending();
      if(value==='giftOpen')void q.openGifts();
      if(value==='giftClose')q.gift=undefined;
      if(value==='giftSkip'&&q.gift){q.gift.started=undefined;q.gift.revealed=Date.now();}
      if(value==='infoClose')q.info='';
      if(value==='wheelSkip')q.finishWheel();
      if(value==='wheelNudge')q.nudgeWheel();
      if(value==='wheelSpin'||value==='wheelTap'){this.platform.play('wheel-click');void q.spin();}
      if(value==='wheelWatch')void q.watch(()=>this.platform.offerSupplyVideo(),'wheel');
      if(value==='giftWarehouse'){q.gift=undefined;q.show('warehouse');}
      if(value==='buyPacks')void q.execute({kind:'buy-packs',quantity:q.quantity,pool:'general'});
      if(value==='watch')void q.watch(()=>this.platform.offerSupplyVideo());
      if(value.startsWith('shopCategory:')){const category=value.slice(13);if(['mod','weapon','skill'].includes(category)){q.shopCategory=category as typeof q.shopCategory;q.detail=false;q.index=0;}}
      if(value.startsWith('craftTerm:'))q.craftTerm=value.endsWith('permanent')?'permanent':'match';
      if(value.startsWith('craftItem:')&&q.assets?.economy)q.confirmation={kind:'craft',item:value.slice(10)};
      if(value==='checkinClaim')void q.execute({kind:'checkin'});
      if(value==='claimAll')void q.execute({kind:'claim-all'});
      if(value==='claimMail'&&q.selectedMail)void q.execute({kind:'claim-mail',mailId:q.selectedMail});
      if(value==='minus')q.amount=Math.max(1,q.amount-1);
      if(value==='plus')q.amount=Math.min(100,q.amount+1);
      if(value==='open'&&q.item)void q.execute({kind:'open',item:q.item,quantity:q.amount});
      if(value==='sell'&&q.item)q.confirmation={kind:'sell',item:q.item,quantity:q.amount};
      if(value==='activate'&&q.item)q.confirmation={kind:'activate',item:q.item};
      if(value==='confirm'&&q.confirmation){const intent=q.confirmation;q.confirmation=undefined;void q.execute(intent);}
      if(value==='cancel')q.confirmation=undefined;
      if(value==='trial'){
        const p=q.catalog.find(p=>p.id===q.selected);if(p){q.page='';this.selectMission('training-60');this.sim.applyLoadout(trainingLoadout(p.effect));this.beginCampaign();}
      }
    }else if(group==='mode'){
      if(value==='enter'){
        q.externalReturn='modes';q.page='';if(q.actionMode==='solo')this.action('missions');else if(q.actionMode==='duel')this.action('online:menu');else{this.selectMission('training-60');this.beginCampaign();}
      }else if(['solo','duel','training'].includes(value))q.actionMode=value as typeof q.actionMode;
    }else if(group==='term'){q.term=value as typeof q.term;q.selected='burst-'+value;q.index=0;q.detail=false;}
    else if(group==='product'){q.selected=value;q.detail=true;}
    else if(group==='loadout'){q.mode=value as typeof q.mode;q.index=0;q.loadoutScroll=0;}
    else if(group==='slot')q.selectSlot(value as LoadoutSlot);
    else if(group==='equip'||group==='gear')q.equip(value);
    else if(group==='package')q.quantity=Number(value);
    else if(group==='pool')q.pool=value as typeof q.pool;
    else if(group==='growth'||group==='tasks'){q.section=value;q.index=0;}
    else if(group==='skill')q.selectedSkill=value as typeof q.selectedSkill;
    else if(group==='task'){
      const task=q.assets?.tasks.find(t=>t.id===value);if(task){
        if(task.progress>=task.target)void q.execute({kind:'claim-task',taskId:task.id});
        else if(task.event==='checkin')q.show('checkin');else if(task.event==='open')q.show('warehouse');else if(['video','exchange'].includes(task.event))q.show('supply');else{q.show('modes');q.actionMode=task.event==='duel'?'duel':'solo';}
      }
    }else if(group==='taskalt')void q.execute({kind:'alternate-task',taskId:value});
    else if(group==='achievement'){const task=q.assets?.achievements.find(t=>t.id===value);if(task&&task.progress>=task.target)void q.execute({kind:'claim-achievement',achievementId:value});else q.show('modes');}
    else if(group==='inbox'){q.section=value==='news'?'news':'';q.index=0;q.selectedMail='';}
    else if(group==='mail'){q.selectedMail=value;const mail=q.assets?.mail.find(m=>m.id===value);if(mail&&!mail.read)void q.execute({kind:'read-mail',mailId:value});}
    else if(group==='inventory'){q.item=value;q.amount=1;}
    else if(group==='info'){q.info=value;}
    q.revision++;return true;
  }
  private canReenter = () => !this.disposed && this.sim.phase !== 'playing' && !this.starting && !this.hud.advert && !this.quartermaster?.busy && !this.quartermaster?.viewing && !this.online?.active && !this.online?.room && !this.online?.busy;
  private resetOnlineRoom() {
    this.clear(); this.platform.stopRadio();
    this.sim = new Simulation(this.selectedMission);
    this.presentation = new DuelPresentation(); this.completionSpoken = false;
    this.lastEvent = 0; this.accumulator = 0; this.presentedTime = 0;
    this.hud.exitConfirm = this.hud.reportOpen = this.hud.equipmentOpen = this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = this.hud.layoutEditing = false;
    this.hud.missionsOpen = this.hud.tutorial = this.hud.updatesOpen = false;
    this.hud.controlPositions = {}; this.hud.timeComparison = undefined; this.hud.modalKey = 'rebuild';
    this.syncWorld();
  }
  action(id: string) {
    if(this.hud.storageError){if(id==='close'){this.hud.storageError='';this.hud.modalKey='rebuild';}return;}
    if (id === 'resultClose') id = 'home';
    const online = this.online;
    if (online?.peerChoice) {
      if (!['online:peerContinue', 'online:peerLeave'].includes(id)) return;
      this.clear(); online.continueWithoutPeer(); this.hud.modalKey = 'rebuild';
      if (id === 'online:peerLeave') { this.hud.layoutEditing = false; this.action('online:backLobby'); }
      return;
    }
    if (this.hud.layoutEditing && !['layoutDone','settings','close','resume','pause'].includes(id)) return;
    if (id === 'online:version' && !this.canReenter()) {
      this.hud.toast = this.hud.t('本局结束后可在首页查看更新', 'CHECK UPDATES ON HOME AFTER THIS MATCH');
      this.hud.toastUntil = Date.now() + 4000; return;
    }
    this.platform.activate();
    if(id==='updates'||id==='social:updates'){this.clear();this.hud.updatesOpen=true;this.hud.majorUpdate=false;this.hud.modalKey='rebuild';try{this.platform.storage.setItem('night-update-seen',UPDATE_LOG[0].id);}catch{}return;}
    if(id==='updates:close'){this.hud.updatesOpen=false;this.hud.modalKey='rebuild';return;}
    if(id==='social:dismiss'){if(online?.notification&&performance.now()<online.notificationUntil){online.notification=undefined;}else{this.hud.majorUpdate=false;try{this.platform.storage.setItem('night-update-seen',UPDATE_LOG[0].id);}catch{}}return;}
    if(id==='social:reply'&&online?.notification){this.clear();online.openConversation({playerId:online.notification.playerId,nickname:online.notification.nickname});this.hud.listScroll.direct=Number.MAX_SAFE_INTEGER;return;}
    if(id==='social:close'){this.clear();online?.closeConversation();this.hud.modalKey='rebuild';return;}
    if((id==='social:removeCancel'||id==='social:removeClose')&&online){online.friendRemoval=undefined;online.revision++;this.hud.modalKey='rebuild';return;}
    if(id==='social:removeConfirm'&&online?.friendRemoval){void online.friendAction('remove',playerId(online.friendRemoval),true);this.hud.modalKey='rebuild';return;}
    if(id==='social:older'){void online?.loadConversation(online.conversationBefore);this.hud.listScroll.direct=0;return;}
    if(id==='social:inbox'&&online){this.clear();if(online.chatRetryPending&&online.chatPeer){online.openConversation(online.chatPeer);}else if(online.notification){online.openConversation({playerId:online.notification.playerId,nickname:online.notification.nickname});}else if(online.social.conversations.length){online.openConversation(online.social.conversations.find(c=>c.unread)||online.social.conversations[0]);}else{online.lobbyTab='friends';online.show('friends');}return;}
    if(this.progressionAction(id))return;
    if (id === 'screen') {
      void this.screenControl?.toggle().catch(() => {
        this.hud.toast = this.hud.t('浏览器暂不支持此操作', 'SCREEN MODE UNAVAILABLE'); this.hud.toastUntil = Date.now() + 3000;
      });
      return;
    }
    if (online && id.startsWith('online:')) {
      if(this.quartermaster&&!online.socialOpen)this.quartermaster.page='';
      const action = id.slice(7);
      if (action === 'close') { this.action('online:back'); return; }
      if (action === 'dismiss') { this.action(online.room || online.active ? 'online:backLobby' : 'online:back'); return; }
      this.clear(); this.hud.modalKey = 'rebuild';
      if (action === 'version') { this.pause('settings', false); online.show('version'); return; }
      if (action === 'releaseCheck') { void online.checkRelease(); return; }
      if(action==='players'){online.showPlayers();return;}
      if(action==='friends'){online.lobbyTab='friends';if(online.panel!=='menu')online.show('friends');else online.revision++;void online.refreshSocial(Number.MAX_SAFE_INTEGER);return;}
      if(action.startsWith('friendAction:')){const [,kind,peer]=action.split(':');void online.friendAction(kind as 'request',peer);return;}
      if(action==='lobbyRooms'){online.lobbyTab='rooms';online.revision++;return;}
      if(action==='playersNext'||action==='playersPrev'){online.pagePlayers(action==='playersNext');this.hud.listScroll.players=0;return;}
      if(action==='chatPublic'||action==='chatInbox'){online.selectChat(undefined,action==='chatInbox');this.hud.listScroll.chat=0;return;}
      if(action.startsWith('whisper:')||action.startsWith('invitePlayer:')){const peer=online.peer(action.slice(action.indexOf(':')+1))||[online.opponent,online.chatPeer].find(p=>p&&playerId(p)===action.slice(action.indexOf(':')+1));if(peer){if(action.startsWith('invitePlayer:'))void online.invitePlayer(peer);else online.openConversation(peer);}return;}
      if(action.startsWith('chatReply:')){const m=[...online.chatMessages,...online.conversation].find(m=>m.id===action.slice(10));if(m){const own=m.playerId===online.authenticatedId;online.openConversation({playerId:own?m.recipientId:m.playerId,nickname:own?m.recipientNickname:m.nickname});}return;}
      if(action==='chatBlocks'){online.chatMenu=online.chatMenu==='blocks'?'':'blocks';online.chatRevision++;return;}
      if(action==='chatSend'){void online.sendChat(false, online.socialOpen ? 'direct' : 'public');return;}
      if(action==='roomReturn'||action===`roomReturn:${online.room?.code}`){if(!online.room)this.action('online:backLobby');else if(online.view?.finished&&!online.spectator)void online.rematch();else online.show('room');return;}
      if(action==='roomCollapse'&&online.room){online.show('menu');return;}
      // 邀请后留在当前界面（房间或收起后的大厅），结果显示在房间提示与大厅状态行。
      if (action === 'chatInvite') {
        if (!online.room) { online.show('create'); online.publicChat.status = '先创建公开房间，即可邀请大厅玩家'; }
        else if (!online.chatAvailable) online.publicChat.status = '大厅交流暂不可用，请把房间号告诉好友';
        else void online.sendChat(true, 'public');
        return;
      }
      if(action==='chatLatest'){this.hud.listScroll.chat=Number.MAX_SAFE_INTEGER;this.hud.modalKey='rebuild';return;}
      if(action.startsWith('chatMenu:')){online.chatMenu=online.chatMenu===action.slice(9)?'':action.slice(9);online.chatRevision++;return;}
      if(action.startsWith('chatBlock:')){online.toggleBlock(action.slice(10));return;}
      if(action.startsWith('chatReport:')){void online.reportChat(action.slice(11));return;}
      if(action.startsWith('chatJoin:')){const m=[...online.chatMessages,...online.conversation].find(m=>m.id===action.slice(9));if(m?.room&&online.canJoinInvitation(m))void online.open('join',m.room.code,m.room.createdAt);return;}
      if (action === 'chat') { online.selectChat();online.show('chat');return; }
      if (action === 'menu') { online.selectChat();online.lobbyTab='rooms';online.show('menu'); void online.loadRooms(); }
      if (action === 'profile') { this.pause('settings', false); online.show('profile'); }
      if (action === 'saveName') void online.saveName();
      if (action === 'friend') { online.draftPassword = ''; online.show('create'); }
      if (action === 'join') { online.draftPassword = ''; online.show('join'); }
      if (action === 'public' || action === 'private') { online.privateRoom = action === 'private'; online.revision++; }
      if (action === 'createConfirm') { online.publicChat.status = ''; void online.open('friend'); }
      if (action === 'joinConfirm') void online.open('join');
      if (action.startsWith('joinCode:')) void online.open('join', action.slice(9));
      if (action.startsWith('watchCode:')) void online.open('watch', action.slice(10));
      if (online.resumeCode && (action === 'resumeRoom' || action === `resumeRoom:${online.resumeCode}`)) void online.open('resume', online.resumeCode);
      if (action === 'roomsRefresh') void online.loadRooms();
      if (action === 'roomPrev' || action === 'roomNext') {
        online.roomPage = Math.max(0, Math.min(Math.ceil(online.rooms.length / online.pageSize) - 1, online.roomPage + (action === 'roomNext' ? 1 : -1))); online.revision++;
      }
      if(action==='historyMore'&&online.history?.nextCursor){void online.loadHistory(online.history.nextCursor);return;}
      if (action === 'history') void online.loadHistory();
      if (action === 'historyPrev') { online.historyPage = Math.max(0, online.historyPage - 1); online.revision++; }
      if (action === 'historyNext' && online.history) {
        if ((online.historyPage + 1) * online.pageSize < online.history.matches.length) online.historyPage++;
        else if (online.history.nextCursor) {
          void online.loadHistory(online.history.nextCursor).then(() => {
            online.historyPage = Math.min(online.historyPage + 1, Math.max(0, Math.ceil((online.history?.matches.length || 0) / online.pageSize) - 1)); online.revision++;
          });
        }
        online.revision++;
      }
      if (action === 'ranking') void online.loadRanking(Math.max(0, MISSIONS.findIndex(m => m.id === this.selectedMission)));
      if (action === 'category:solo' && !['clears', 'level'].includes(online.board)) void online.loadRanking(online.level, 'clears');
      if (action === 'category:duel' && !['points', 'win-rate'].includes(online.board)) void online.loadRanking(online.level, 'points');
      if (action.startsWith('board:') && ['clears', 'level', 'points', 'win-rate'].includes(action.slice(6))) void online.loadRanking(online.level, action.slice(6) as typeof online.board);
      if (action === 'previous') void online.loadRanking(online.level - 1);
      if (action === 'next') void online.loadRanking(online.level + 1);
      if (action === 'refresh') void online.loadRanking();
      if (action === 'ruleVersion') void online.cycleRankingVersion();
      if (action === 'match' || action === 'bot') void online.open(action);
      if(action==='rematch'){void online.rematch();return;}
      if (action === 'ready') void online.ready();
      if (action === 'share' && sys.isBrowser) void online.share(location.href);
      if(action==='back'&&online.panel!=='room'){online.back();if(!online.panel&&!online.room&&!online.active&&this.quartermaster?.externalReturn==='modes'){this.quartermaster.show('modes',false);this.quartermaster.externalReturn='';}return;}
      if (action === 'back' || action === 'backLobby') {
        this.platform.stopRadio();
        online.leave(); this.sim.phase = 'briefing'; this.selectMission(this.selectedMission); this.hud.missionsOpen = false;
        if (sys.isBrowser) { const url = new URL(location.href); url.searchParams.delete('room'); history.replaceState(null, '', url.href); }
        if (action === 'backLobby') { const message = online.message; online.show('menu'); online.message = message; void online.loadRooms(); }
      }
      return;
    }
    if (online?.panel && !this.sim.pauses.has('settings') && !this.sim.pauses.has('help') && ['close', 'home', 'resume'].includes(id)) { this.action('online:back'); return; }
    if (this.sim.duelMode && ['supply', 'homingReward', 'homing', 'zoomUpgrade', 'convoy', 'mission', 'retry', 'missionNext'].includes(id)) return;
    if (this.sim.duelMode && (id === 'exitConfirm' || id === 'home' && this.sim.phase !== 'playing')) { this.hud.exitConfirm = false; this.action(id==='home'?'online:back':'online:backLobby'); return; }
    // 对战结算页也可打开战况查看双方战绩。
    const reportable = this.sim.phase === 'playing' || this.sim.duelMode && !!online?.view?.finished;
    if (['equipment','reportOverview'].includes(id) && reportable) { this.clear();this.hud.reportOpen=true;this.hud.equipmentOpen=id==='equipment';this.hud.modalKey='rebuild';return; }
    if (id === 'battleReport' && reportable) {
      this.clear(); this.hud.reportOpen = !this.hud.reportOpen; this.hud.equipmentOpen=false; this.hud.modalKey = 'rebuild'; return;
    }
    if ((this.hud.reportOpen || this.hud.equipmentOpen) && ['close', 'equipmentClose', 'resume', 'pause'].includes(id)) {
      this.hud.reportOpen = this.hud.equipmentOpen = false; this.hud.modalKey = 'rebuild'; return;
    }
    if (id === 'lensIn') id = 'zoomIn';
    if (id === 'lensOut') id = 'zoomOut';
    this.platform.activate();
    if (this.rewardRequest) {
      if (this.hud.advert?.mock && ['adClose', 'adCancel', 'close'].includes(id)) this.finishReward(id === 'adClose');
      else if (['adCancel', 'close'].includes(id)) this.platform.cancelReward();
      return;
    }
    if (this.hud.exitConfirm) {
      if (id === 'exitConfirm') {
        this.hud.exitConfirm = false;
        this.clear();
        this.sim.phase = 'briefing';
        this.selectMission(this.selectedMission);
        this.hud.missionsOpen = false;
      } else if (['exitCancel', 'close', 'resume', 'pause', 'settings'].includes(id)) {
        this.hud.exitConfirm = false;
        this.action('resume');
      }
      return;
    }
    if (this.sim.resumeCountdown > 0) {
      if (id === 'pause') this.pause('manual', true);
      return;
    }
    if (id === 'supply' || id === 'homingReward') { this.openSupply(); return; }
    if (this.hud.supplyOpen) {
      if (id === 'supplyWatch') {
        if (this.platform.rewards.pendingSupply) this.claimSupply(this.hud.supplySelection);
        else void this.requestReward('supply', this.hud.supplySelection);
      } else if (id.startsWith('reward:') && ['tracking', 'ammo', 'rate', 'restock'].includes(id.slice(7))) {
        this.hud.supplySelection = id.slice(7) as SupplyReward;
        this.hud.modalKey = 'rebuild';
      }
      else if (['supplyLater', 'close', 'resume', 'pause'].includes(id)) this.closeSupply();
      return;
    }
    if (id === 'zoomUpgrade') { void this.requestReward('zoom'); return; }
    if (id === 'zoomControls') {
      this.pause('settings', true);
      this.hud.zoomOpen = !this.hud.zoomOpen;
      this.hud.toolsOpen = this.hud.controlsOpen = false;
      return;
    }
    if (id === 'home') {
      if(this.quartermaster)this.quartermaster.page='';
      if (this.sim.phase === 'playing') {
        this.hud.exitConfirm = true;
        this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = this.hud.layoutEditing = false;
        this.pause('settings', true);
        return;
      }
      this.clear();
      this.sim.phase = 'briefing';
      this.selectMission(this.selectedMission);
      this.hud.missionsOpen = false;
      void online?.checkRelease();
      return;
    }
    if (id === 'missions' || id === 'homeMenu') {
      if(this.starting){this.starting.cancel();this.starting=undefined;this.online?.cancelRanking?.();}
      this.hud.toastUntil = 0;
      if(this.quartermaster){this.quartermaster.page='';if(id==='homeMenu'&&this.quartermaster.externalReturn==='modes'){this.quartermaster.show('modes',false);this.quartermaster.externalReturn='';}}
      this.online?.leave();
      this.clear();
      this.hud.missionsOpen = id === 'missions';
      if (id === 'missions') {this.hud.missionPage = Math.floor(Math.max(0, MISSIONS.findIndex(mission => mission.id === this.selectedMission)) / 3);this.hud.missionFocus=Math.max(0,MISSIONS.findIndex(mission=>mission.id===this.selectedMission));}
      this.hud.modalKey = 'rebuild';
      return;
    }
    if (id === 'missionsPrevious' || id === 'missionsNext') {
      if (!this.hud.missionsOpen || this.sim.phase !== 'briefing') return;
      this.clear();
      this.hud.missionPage = Math.max(0, Math.min(Math.ceil(MISSIONS.length / 3) - 1,
        this.hud.missionPage + (id === 'missionsNext' ? 1 : -1)));
      this.hud.missionFocus=this.hud.missionPage*3;
      this.hud.modalKey = 'rebuild';
      return;
    }
    if (id.startsWith('mission:')) {
      const mission = MISSIONS.find(m => m.id === id.slice(8));
      if (mission) this.selectMission(mission.id, true);
      return;
    }
    if (id === 'training' || id === 'missionReturn') {
      this.selectMission(id === 'training' ? 'training-60' : this.selectedMission);
      if(id === 'training')this.beginCampaign();
      return;
    }
    if (id === 'missionNext') {
      const startNext = this.sim.phase === 'success';
      const id = nextMission(this.sim.mission.mode === 'training' ? this.selectedMission : this.sim.mission.id);
      this.selectMission(id, true);
      if (startNext && this.sim.mission.id === id && this.sim.phase === 'briefing') this.retry();
      return;
    }
    if (id === 'tools' || id === 'flightControls') {
      this.pause('settings', true);
      this.hud.controlsOpen = false;
      this.hud.zoomOpen = false;
      this.hud.toolsOpen = !this.hud.toolsOpen;
      return;
    }
    const flightActions = ['rotateLeft', 'rotateRight', 'orbitLeft', 'orbitRight',
      'altitudeUp', 'altitudeDown', 'radiusIn', 'radiusOut'];
    if (id === 'close' || id === 'resume') {
      if (this.hud.layoutEditing) { this.action('layoutDone'); return; }
      if (this.sim.pauses.has('help')) this.pause('help', false);
      else if (this.sim.pauses.has('mission')) this.pause('mission', false);
      else if (id === 'close' && (this.hud.toolsOpen || this.hud.zoomOpen || this.hud.controlsOpen)) {
        this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = false;
        this.hud.modalKey = 'rebuild';
      } else {
        this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = this.hud.layoutEditing = false;
        this.pause('settings', false);
        if (this.sim.resumeRequired) this.resumeBattle();
        else this.pause('manual', false);
      }
      return;
    }
    if (id === 'settings') {
      if (this.hud.layoutEditing) { this.action('layoutDone'); return; }
      if (this.sim.pauses.has('settings') || this.sim.pauses.has('manual')) { this.action('resume'); return; }
      this.hud.toolsOpen = this.hud.zoomOpen = this.hud.controlsOpen = false;
      const wasHelp = this.sim.pauses.has('help');
      if (wasHelp) this.pause('help', false);
      this.pause('settings', wasHelp || !this.sim.pauses.has('settings'));
      return;
    }
    if (id === 'help') {
      this.hud.helpTouch = this.hud.touch;
      this.pause('help', !this.sim.pauses.has('help'));
      return;
    }
    if (id === 'pause') { this.action('settings'); return; }
    if (id === 'mission') {
      this.pause('mission', !this.sim.pauses.has('mission'));
      return;
    }
    if (id === 'language') {
      this.hud.lang = this.hud.lang === 'zh' ? 'en' : 'zh';
      this.hud.resize();
      return;
    }
    if (id === 'input') {
      this.hud.helpTouch = !this.hud.helpTouch;
      return;
    }
    if (id.startsWith('tab:')) {
      this.hud.helpGroup = id.slice(4) as HUD['helpGroup'];
      return;
    }
    if (id === 'tutorial') {
      this.hud.tutorial = true;
      this.sim.completed.clear();
      this.pause('help', false);
      return;
    }
    if (id === 'sound') {
      this.platform.muted = !this.platform.muted;
      this.hud.muted = this.platform.muted;
      this.platform.savePreferences();
      this.hud.modalKey = 'rebuild';
      if (this.platform.muted) this.platform.stop();
      return;
    }
    if (id === 'voicePrompts' || id === 'autoPriority') {
      this.platform[id] = !this.platform[id];
      this.hud[id] = this.platform[id];
      if (id === 'autoPriority' && !this.platform.autoPriority && ['priority','night'].some(cue => this.platform.radio.clip === this.platform.clips.get(`radio-${cue}-${this.hud.lang}`))) {
        this.platform.stopRadio(); this.hud.radioText = '';
      }
      this.platform.savePreferences();
      if (id === 'voicePrompts' && !this.platform.voicePrompts) {
        this.platform.stopRadio();
        if (this.sim.extractionRemaining !== undefined) this.sim.setExtractionRadioPending(false);
      }
      this.hud.modalKey = 'rebuild';
      return;
    }
    if (id === 'sensor' || ['view:night', 'view:enhanced', 'view:thermal'].includes(id)) {
      if (this.sim.paused && Array.from(this.sim.pauses).some(reason => !['settings','manual'].includes(reason))) return;
      if (id === 'sensor') this.world.sensor();
      else this.world.setView(id.slice(5) as Platform['viewMode']);
      this.platform.viewMode = this.world.viewMode;
      this.platform.savePreferences();
      this.sim.completed.add('sensor');
      if (this.hud.activeModal) this.hud.modalKey = 'rebuild';
      return;
    }
    if (id === 'effects') {
      this.platform.reducedEffects = !this.platform.reducedEffects;
      this.hud.reducedEffects = this.platform.reducedEffects;
      this.platform.savePreferences();
      this.hud.modalKey = 'rebuild';
      return;
    }
    if (id === 'buttonControls' || id === 'layoutDone') {
      this.clear();
      this.pause('settings', true);
      this.hud.toolsOpen = this.hud.zoomOpen = this.hud.layoutEditing = false;
      this.hud.controlsOpen = true;
      this.hud.modalKey = 'rebuild';
      return;
    }
    if (id === 'layoutEdit') {
      if (this.sim.phase !== 'playing' || this.online?.spectator || this.online?.entering) return;
      this.pause('settings', true);
      this.hud.layoutEditing = true;
      this.hud.modalKey = 'rebuild';
      return;
    }
    if (id === 'layoutReset') {
      this.clear(); this.hud.controlPositions = {}; this.hud.modalKey = 'rebuild'; return;
    }
    if (/^(fireScale|controlScale):(up|down)$/.test(id)) {
      const [key, direction] = id.split(':') as ['fireScale' | 'controlScale', string];
      this.clear();
      this.platform[key] = this.hud[key] = Math.max(.8, Math.min(1.5, Math.round((this.platform[key] + (direction === 'up' ? .1 : -.1)) * 10) / 10));
      this.platform.savePreferences(); this.hud.modalKey = 'rebuild'; return;
    }
    if (id === 'retry') {
      this.retry();
      return;
    }
    if (id === 'start') {
      this.world.reset();
      this.beginCampaign();
      return;
    }
    const menuAction = [...flightActions, 'sensor', 'convoy', 'locate', 'zoomIn', 'zoomOut'].includes(id);
    const menuPaused = this.sim.paused && Array.from(this.sim.pauses).every(reason => ['settings', 'manual'].includes(reason));
    if (this.online?.entering || this.online?.spectator || this.sim.phase !== 'playing' || this.sim.paused && !(menuPaused && menuAction)) return;
    if (menuPaused) { this.pause('settings', true); this.hud.modalKey = 'rebuild'; }
    if (id === 'priority') {
      const threat = this.sim.priorityThreat;
      if (threat && this.platform.autoPriority) this.locateMap(threat.unit);
      return;
    }
    if (flightActions.includes(id)) {
      this.sim.clearInput();
      if (id === 'rotateLeft' || id === 'rotateRight')
        this.world.rotate(id === 'rotateLeft' ? -12 : 12);
      if (id === 'orbitLeft' || id === 'orbitRight')
        this.sim.setOrbitDirection(id === 'orbitLeft' ? -1 : 1);
      if (id === 'altitudeUp' || id === 'altitudeDown')
        this.sim.adjustAltitude(id === 'altitudeUp' ? 20 : -20);
      if (id === 'radiusIn' || id === 'radiusOut')
        this.sim.adjustRadius(id === 'radiusOut' ? 20 : -20);
      return;
    }
    if (id.startsWith('weapon')) this.sim.choose(Number(id.slice(-1)));
    if (id === 'homing') {
      if (this.sim.homingAmmo <= 0) { this.openSupply(); return; }
      this.clear();
      this.sim.selectHoming();
    }
    if (id === 'previous') this.sim.choose((this.sim.selected + WEAPONS.length - 1) % WEAPONS.length);
    if (id === 'next') this.sim.choose((this.sim.selected + 1) % WEAPONS.length);
    if (id === 'convoy') this.sim.command();
    if (id === 'locate') {
      this.world.locate(this.sim.rescue);
      this.sim.setAim({ x: this.sim.rescue.x + 8, z: this.sim.rescue.z - 6 });
      this.sim.completed.add('locate');
    }
    if (id === 'zoomIn' || id === 'zoomOut') {
      this.world.adjustZoom(id === 'zoomIn' ? 1.5 : 1 / 1.5);
      this.sim.completed.add('zoom');
    }
  }
  mousePosition(e: EventMouse) {
    const p = e.getUILocation();
    return { x: p.x, y: this.hud.h - p.y };
  }
  lockAt(x: number, y: number) {
    const target = this.sim.units.filter(u => u.hp > 0).map(u => {
      const p = this.world.project(u);
      return { id: u.id, distance: Math.hypot(p.x / view.getScaleX() - x, this.hud.h - p.y / view.getScaleY() - y) };
    }).filter(u => u.distance <= 28).sort((a, b) => a.distance - b.distance)[0];
    if (target) this.sim.lockHoming(target.id);
    else {
      const aim = this.world.aimAt(x * view.getScaleX(), (this.hud.h - y) * view.getScaleY());
      if (aim) this.sim.setAim(aim);
    }
  }
  locateMap(p: Point) {
    if (this.sim.paused || this.sim.phase !== 'playing') return;
    this.clear();
    this.world.center = { ...p };
    this.world.follow = false;
    this.world.updateCamera();
    this.sim.setAim(p);
  }
  private beginListGesture(pointer:number|'mouse',x:number,y:number){
    const area=this.hud.listAt(x,y);if(!area||this.listGesture)return false;
    const bar=area.scrollbar;
    if(bar&&y>=bar.y){
      const thumbGrab=x>=bar.thumbX&&x<=bar.thumbX+bar.thumbWidth?x-bar.thumbX:bar.thumbWidth/2;
      this.listGesture={pointer,key:area.key,x,y,lastX:x,lastY:y,axis:'x',moved:true,thumbGrab};
      this.hud.seekList(area.key,x-thumbGrab);
      return true;
    }
    const button=this.hud.hit(x,y);
    if(button?.id.startsWith('info:'))this.infoHold={id:button.id,at:Date.now()};
    this.listGesture={pointer,key:area.key,x,y,lastX:x,lastY:y,axis:area.axis||'y',button:button?.id,moved:false};return true;
  }
  private beginControlGesture(pointer: number | 'mouse', x: number, y: number) {
    const editing = this.hud.layoutEditing && Array.from(this.sim.pauses).every(reason => reason === 'settings' || reason === 'manual');
    if (this.controlGesture || this.hud.activeModal || this.sim.paused && !editing || this.sim.phase !== 'playing' || this.online?.spectator || this.online?.entering) return false;
    const button = this.hud.controlAt(x, y); if (!button || button.id === 'fire' && !editing) return false;
    const bounds = this.hud.controlBounds(button.id), saved = this.hud.controlPositions[button.id];
    this.controlGesture = { pointer, button: button.id, x, y, position: saved && { ...saved },
      origin: { x: (button.x - bounds.x) / Math.max(1, bounds.w), y: (button.y - bounds.y) / Math.max(1, bounds.h) }, moved: false };
    return true;
  }
  private moveControlGesture(pointer: number | 'mouse', x: number, y: number) {
    const gesture = this.controlGesture; if (!gesture || gesture.pointer !== pointer) return false;
    if (Math.hypot(x - gesture.x, y - gesture.y) > 8) gesture.moved = true;
    if (gesture.moved) {
      const bounds = this.hud.controlBounds(gesture.button);
      this.hud.placeControl(gesture.button, { x: gesture.origin.x + (x - gesture.x) / Math.max(1, bounds.w), y: gesture.origin.y + (y - gesture.y) / Math.max(1, bounds.h) });
    }
    return true;
  }
  private endControlGesture(pointer: number | 'mouse', x: number, y: number) {
    const gesture = this.controlGesture; if (!gesture || gesture.pointer !== pointer) return false;
    this.moveControlGesture(pointer, x, y); this.controlGesture = undefined;
    if (!this.hud.layoutEditing && !gesture.moved && this.hud.hit(x, y)?.id === gesture.button) this.action(gesture.button);
    return true;
  }
  private beginFireGesture(pointer: number | 'mouse', x: number, y: number) {
    if(this.fireGesture||this.sim.paused||this.hud.activeModal||this.sim.phase!=='playing'||this.online?.spectator||this.online?.entering)return false;
    const button=this.hud.hit(x,y);if(button?.id!=='fire')return false;
    const bounds=this.hud.controlBounds('fire'),saved=this.hud.controlPositions.fire;
    this.fireGesture={pointer,x,y,position:saved&&{...saved},origin:{x:(button.x-bounds.x)/Math.max(1,bounds.w),y:(button.y-bounds.y)/Math.max(1,bounds.h)},moved:false};
    this.sim.setFire(pointer==='mouse'?'mouse':'touch:'+pointer,true);return true;
  }
  private moveFireGesture(pointer: number | 'mouse', x: number, y: number) {
    const gesture=this.fireGesture;if(!gesture||gesture.pointer!==pointer)return false;
    if(Math.hypot(x-gesture.x,y-gesture.y)>8)gesture.moved=true;
    if(gesture.moved){
      this.sim.setFire(pointer==='mouse'?'mouse':'touch:'+pointer,false);
      const bounds=this.hud.controlBounds('fire');this.hud.placeControl('fire',{x:gesture.origin.x+(x-gesture.x)/Math.max(1,bounds.w),y:gesture.origin.y+(y-gesture.y)/Math.max(1,bounds.h)});
    }
    return true;
  }
  private endFireGesture(pointer: number | 'mouse', x: number, y: number) {
    if(!this.fireGesture||this.fireGesture.pointer!==pointer)return false;
    this.moveFireGesture(pointer,x,y);this.fireGesture=undefined;
    this.sim.setFire(pointer==='mouse'?'mouse':'touch:'+pointer,false);if(pointer==='mouse')this.mouseButton='';return true;
  }
  private cancelFireGesture() {
    const gesture=this.fireGesture;if(!gesture)return;
    this.hud.placeControl('fire',gesture.position);this.fireGesture=undefined;
    this.sim.setFire(gesture.pointer==='mouse'?'mouse':'touch:'+gesture.pointer,false);
  }
  private moveListGesture(pointer:number|'mouse',x:number,y:number){
    const a=this.listGesture;if(!a||a.pointer!==pointer)return false;
    if(a.thumbGrab!==undefined){this.hud.seekList(a.key,x-a.thumbGrab);return true;}
    if(Math.hypot(x-a.x,y-a.y)>8){a.moved=true;this.infoHold=undefined;}
    if(a.moved)this.hud.moveList(a.key,a.axis==='x'?a.lastX-x:a.lastY-y);a.lastX=x;a.lastY=y;return true;
  }
  private endListGesture(pointer:number|'mouse',x:number,y:number){
    const a=this.listGesture;if(!a||a.pointer!==pointer)return false;this.listGesture=undefined;this.infoHold=undefined;
    if(a.thumbGrab!==undefined){this.hud.seekList(a.key,x-a.thumbGrab);return true;}
    if(!a.moved&&Math.hypot(x-a.x,y-a.y)<=8&&a.button&&this.hud.hit(x,y)?.id===a.button)this.action(a.button);return true;
  }
  private beginLoadoutGesture(pointer:number|'mouse',x:number,y:number){
    if(this.hud.activeModal!==this.hud.modal)return false;
    const q=this.quartermaster;if(!q||q.page!=='loadout'||q.gift||q.info||q.leaveTo!==undefined||q.confirmation||q.busy||q.pending||this.loadoutGesture)return false;
    const button=this.hud.hit(x,y);if(button?.id.startsWith('info:'))return false;const source=button?.id.startsWith('slot:')?button.id.slice(5) as LoadoutSlot:undefined,a=q.loadoutArea;
    if(!source&&(x<a.x||x>a.x+a.w||y<a.y||y>a.y+a.h))return false;
    const item=source?(source.startsWith('mod:')?q.modSlots[Number(source.slice(-1))]:q.loadout[source as 'weapon'|'skill'])||undefined:button&&/^(gear|equip):/.test(button.id)?button.id.slice(button.id.indexOf(':')+1):undefined;
    this.loadoutGesture={pointer,item,source,x,y,lastY:y,mode:'pending'};return true;
  }
  private moveLoadoutGesture(pointer:number|'mouse',x:number,y:number){
    const gesture=this.loadoutGesture,q=this.quartermaster;if(!gesture||gesture.pointer!==pointer||!q)return false;
    const dx=x-gesture.x,dy=y-gesture.y;
    if(gesture.mode==='pending'&&Math.max(Math.abs(dx),Math.abs(dy))>8)gesture.mode=gesture.item&&(gesture.source||Math.abs(dx)>Math.abs(dy))?'drag':'scroll';
    if(gesture.mode==='scroll'&&!gesture.source)q.scrollLoadout(gesture.lastY-y);
    if(gesture.mode==='drag'&&gesture.item){
      const hit=this.hud.hit(x,y),slot=hit?.id.startsWith('slot:')?hit.id.slice(5) as LoadoutSlot:undefined,category=q.catalog.find(p=>p.id===gesture.item)?.category;
      const target=slot&&(slot.startsWith('mod:')?'mod':slot)===category?slot:undefined;
      q.drag={item:gesture.item,x,y,target};q.revision++;
    }
    gesture.lastY=y;return true;
  }
  private endLoadoutGesture(pointer:number|'mouse',x:number,y:number){
    const gesture=this.loadoutGesture,q=this.quartermaster;if(!gesture||gesture.pointer!==pointer||!q)return false;
    this.loadoutGesture=undefined;q.drag=undefined;
    const target=this.hud.hit(x,y);
    if(gesture.item&&gesture.mode==='drag'&&target?.id.startsWith('slot:')){
      const slot=target.id.slice(5) as LoadoutSlot;if(gesture.source)q.moveMod(gesture.source,slot);else q.equip(gesture.item,slot);
    }
    else if(gesture.source&&gesture.mode==='pending'&&target?.id==='slot:'+gesture.source)q.selectSlot(gesture.source);
    else if(gesture.item&&gesture.mode==='pending'&&target?.id.endsWith(':'+gesture.item))q.equip(gesture.item);
    q.revision++;return true;
  }
  mouseMove(e: EventMouse) {
    if (this.platform.touchInput) return;
    this.hud.touch = false;
    const p = this.mousePosition(e);
    this.hud.mousePointer = p;
    if(this.moveFireGesture('mouse',p.x,p.y)||this.moveControlGesture('mouse',p.x,p.y)||this.moveLoadoutGesture('mouse',p.x,p.y)||this.moveListGesture('mouse',p.x,p.y))return;
    if (this.mouseButton && this.hud.hit(p.x, p.y)?.id !== this.mouseButton) {
      this.sim.setFire('mouse', false);
      this.mouseButton = '';this.infoHold=undefined;
    }
    if (this.hud.blocksBattlefield(p.x, p.y) && this.mouseButton !== 'fire')
      this.sim.setFire('mouse', false);
    if (!this.sim.homingSelected && !this.hud.activeModal && !this.hud.blocksBattlefield(p.x, p.y)) {
      const q = e.getLocation();
      const aim = this.world.aimAt(q.x, q.y);
      if (aim) this.sim.setAim(aim);
      else this.sim.setFire('mouse', false);
      this.lastAimInput = Date.now();
    }
  }
  mouseDown(e: EventMouse) {
    if (this.platform.touchInput) return;
    this.hud.touch = false;
    this.platform.activate();
    const p = this.mousePosition(e),
      b = this.hud.hit(p.x, p.y);
    this.hud.mousePointer = p;
    if(e.getButton()===0&&(this.beginControlGesture('mouse',p.x,p.y)||this.beginLoadoutGesture('mouse',p.x,p.y)||this.beginListGesture('mouse',p.x,p.y)))return;
    if (b) {
      if (e.getButton() !== 0) return;
      if (this.hud.activeModal && !this.hud.inModal(b.label.node) && !this.hud.isGlobalAction(b.id)) return;
      this.mouseButton = b.id;if(b.id.startsWith('info:'))this.infoHold={id:b.id,at:Date.now()};
      if (b.id === 'fire') this.beginFireGesture('mouse',p.x,p.y);
      return;
    }
    const mapPoint = this.hud.minimapPoint(p.x, p.y);
    if (mapPoint && e.getButton() === 0) {
      this.locateMap(mapPoint);
      return;
    }
    if (this.hud.activeModal || this.online?.spectator || this.online?.entering || this.hud.blocksBattlefield(p.x, p.y)) return;
    if (e.getButton() === 2) {
      this.world.temporary = true;
      this.world.updateCamera();
      this.sim.completed.add('zoom');
      return;
    }
    if (e.getButton() === 0) {
      if (this.sim.homingSelected) { this.lockAt(p.x, p.y); return; }
      const q = e.getLocation();
      const aim = this.world.aimAt(q.x, q.y);
      if (!aim) return;
      this.sim.setAim(aim);
      this.sim.setFire('mouse', true);
    }
  }
  mouseUp(e: EventMouse) {
    if (this.platform.touchInput) return;
    if (e.getButton() === 2) {
      this.world.temporary = false;
      this.world.updateCamera();
    }
    if (e.getButton() !== 0) return;
    this.sim.setFire('mouse', false);
    const p = this.mousePosition(e),
      b = this.hud.hit(p.x, p.y);
    if(this.endFireGesture('mouse',p.x,p.y)||this.endControlGesture('mouse',p.x,p.y)||this.endLoadoutGesture('mouse',p.x,p.y)||this.endListGesture('mouse',p.x,p.y))return;
    this.infoHold=undefined;
    const id = this.mouseButton;
    this.mouseButton = '';
    if (id && id !== 'fire' && b?.id === id) this.action(id);
  }
  wheel(e: EventMouse) {
    if (this.hud.activeModal) {
      const point=this.mousePosition(e),area=this.hud.listAt(point.x,point.y);if(area){this.hud.moveList(area.key,(area.axis==='x'&&e.getScrollX?.()?e.getScrollX():-e.getScrollY())*.2);return;}
      if(this.hud.activeModal!==this.hud.modal)return;
      const q=this.quartermaster;if(q?.page==='loadout'&&!q.gift&&!q.confirmation&&!q.info&&q.leaveTo===undefined){const p=this.mousePosition(e),a=q.loadoutArea;if(p.x>=a.x&&p.x<=a.x+a.w&&p.y>=a.y&&p.y<=a.y+a.h){q.scrollLoadout(-e.getScrollY()*.2);return;}}
      if (this.hud.scrollNode) this.hud.scrollBy(-e.getScrollY() * 0.2);
      return;
    }
    const p = this.mousePosition(e);
    if (this.sim.phase !== 'playing' || this.sim.paused || this.hud.blocksBattlefield(p.x, p.y)) return;
    const q = e.getLocation();
    this.world.adjustZoom(Math.exp(Math.max(-0.35, Math.min(0.35, e.getScrollY() * 0.0015))), q.x, q.y);
    this.sim.completed.add('zoom');
  }
  touchStart(e: EventTouch) {
    // Creator 3.8.8 leaves simulate=false on mouse-generated touches; browser pointer type is authoritative.
    if (e.simulate || (sys.isBrowser && !this.platform.touchInput)) return;
    this.platform.useTouchInput(true);
    this.hud.mousePointer = undefined;
    this.hud.touch = true;
    this.platform.activate();
    for (const t of e.getTouches()) {
      const p = t.getUILocation(),
        x = p.x,
        y = this.hud.h - p.y,
        b = this.hud.hit(x, y),
        id = t.getID();
      if (this.touches.has(id)) continue;
      if(this.controlGesture&&this.controlGesture.pointer!==id){this.touches.set(id,{role:'cancelled',x,y});continue;}
      if(this.beginControlGesture(id,x,y)){this.touches.set(id,{role:'control',x,y});continue;}
      if(this.loadoutGesture&&this.loadoutGesture.pointer!==id){this.touches.set(id,{role:'cancelled',x,y});continue;}
      if(this.beginLoadoutGesture(id,x,y)){this.touches.set(id,{role:'loadout',x,y});continue;}
      if(this.listGesture&&this.listGesture.pointer!==id){this.touches.set(id,{role:'cancelled',x,y});continue;}
      if(this.beginListGesture(id,x,y)){this.touches.set(id,{role:'list',x,y});continue;}
      const mapPoint = this.hud.minimapPoint(x, y);
      if (!b && mapPoint) {
        this.locateMap(mapPoint);
        this.touches.set(id, { role: 'map', x, y });
        continue;
      }
      if (b && (!this.hud.activeModal || this.hud.inModal(b.label.node) || this.hud.isGlobalAction(b.id))) {
        if (b.id === 'fire' && (Array.from(this.touches.values()).some((t) => t.role === 'pinch') || !this.beginFireGesture(id,x,y))) {
          this.touches.set(id, { role: 'cancelled', x, y });
          continue;
        }
        if(b.id.startsWith('info:'))this.infoHold={id:b.id,at:Date.now()};
        this.touches.set(id, { role: b.id === 'fire' ? 'fire' : 'button', x, y, button: b.id });
      } else if (this.hud.activeModal) {
        const area = this.hud.scrollArea;
        if (this.hud.activeModal === this.hud.modal && this.hud.scrollNode && x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h)
          this.touches.set(id, { role: 'scroll', x, y });
      } else if (
        !this.hud.blocksBattlefield(x, y) && this.sim.phase === 'playing' && !this.sim.paused
      )
        this.touches.set(id, { role: 'aim', x, y, originX: x, originY: y });
    }
    const fingers = Array.from(this.touches.values()).filter((t) => t.role === 'aim' || t.role === 'pinch');
    if (fingers.length >= 2) {
      this.cancelFireGesture();
      this.sim.clearInput();
      fingers.forEach((t, i) => { t.role = i < 2 ? 'pinch' : 'cancelled'; });
      for (const t of this.touches.values()) if (t.role === 'fire') t.role = 'cancelled';
    }
  }
  touchMove(e: EventTouch) {
    if (e.simulate || (sys.isBrowser && !this.platform.touchInput)) return;
    for (const t of e.getTouches()) {
      const role = this.touches.get(t.getID()), p = t.getUILocation();
      if(role?.role==='fire'&&this.moveFireGesture(t.getID(),p.x,this.hud.h-p.y))continue;
      if(role?.role==='control'){this.moveControlGesture(t.getID(),p.x,this.hud.h-p.y);continue;}
      if(role?.role==='list'){this.moveListGesture(t.getID(),p.x,this.hud.h-p.y);continue;}
      if(role?.role==='loadout'){this.moveLoadoutGesture(t.getID(),p.x,this.hud.h-p.y);continue;}
      if (role?.role === 'button' && this.hud.hit(p.x,this.hud.h-p.y)?.id !== role.button) {role.role='cancelled';this.infoHold=undefined;}
    }
    const fingers = Array.from(this.touches.values()).filter((t) => t.role === 'pinch');
    if (fingers.length === 2) {
      const before = Math.hypot(fingers[0].x - fingers[1].x, fingers[0].y - fingers[1].y);
      const previousX = (fingers[0].x + fingers[1].x) / 2 * view.getScaleX();
      const previousY = (this.hud.h - (fingers[0].y + fingers[1].y) / 2) * view.getScaleY();
      for (const t of e.getTouches()) {
        const role = this.touches.get(t.getID());
        if (role?.role !== 'pinch') continue;
        const p = t.getUILocation();
        role.x = p.x;
        role.y = this.hud.h - p.y;
      }
      const after = Math.hypot(fingers[0].x - fingers[1].x, fingers[0].y - fingers[1].y);
      if (before > 8 && after > 8 && !this.sim.paused) {
        this.world.adjustZoom(after / before,
          (fingers[0].x + fingers[1].x) / 2 * view.getScaleX(),
          (this.hud.h - (fingers[0].y + fingers[1].y) / 2) * view.getScaleY(), previousX, previousY);
        this.sim.completed.add('zoom');
      }
      return;
    }
    for (const t of e.getTouches()) {
      const role = this.touches.get(t.getID());
      if (!role) continue;
      const p = t.getUILocation(),
        x = p.x,
        y = this.hud.h - p.y;
      if (role.role === 'scroll') this.hud.scrollBy(role.y - y);
      if (role.role === 'fire' && !this.fireGesture && this.hud.hit(x, y)?.id !== 'fire') {
        this.sim.setFire('touch:' + t.getID(), false);
        role.role = 'cancelled';
      }
      if (role.role === 'aim' && !this.sim.paused) {
        if (Math.hypot(x - (role.originX ?? role.x), y - (role.originY ?? role.y)) > 2) role.moved = true;
        // Move from the reticle's depth, preserving the finger offset and excluding visual recoil.
        const reticle = this.world.project(this.sim.aim, 0, true);
        const aim = this.world.aimAt(reticle.x + (x - role.x) * view.getScaleX(),
          reticle.y - (y - role.y) * view.getScaleY());
        if (aim) this.sim.setAim(aim);
      }
      role.x = x;
      role.y = y;
    }
  }
  touchEnd(e: EventTouch) {
    if (e.simulate || (sys.isBrowser && !this.platform.touchInput)) return;
    for (const t of e.getTouches()) {
      const id = t.getID(),
        role = this.touches.get(id);
      this.touches.delete(id);this.infoHold=undefined;
      this.sim.setFire('touch:' + id, false);
      if(role?.role==='fire'){const p=t.getUILocation();this.endFireGesture(id,p.x,this.hud.h-p.y);continue;}
      if(role?.role==='control'){const p=t.getUILocation();this.endControlGesture(id,p.x,this.hud.h-p.y);continue;}
      if(role?.role==='list'){const p=t.getUILocation();this.endListGesture(id,p.x,this.hud.h-p.y);continue;}
      if(role?.role==='loadout'){const p=t.getUILocation();this.endLoadoutGesture(id,p.x,this.hud.h-p.y);continue;}
      if (role?.role === 'pinch')
        for (const finger of this.touches.values()) if (finger.role === 'pinch') finger.role = 'cancelled';
      if (role?.role === 'button') {
        const p = t.getUILocation(),
          b = this.hud.hit(p.x, this.hud.h - p.y);
        if (b && b.id === role.button) this.action(b.id);
      }
      if (role?.role === 'aim' && !this.sim.paused) {
        const p = t.getUILocation(), x = p.x, y = this.hud.h - p.y;
        const tap = !role.moved && Math.hypot(x - (role.originX ?? role.x), y - (role.originY ?? role.y)) <= 2;
        if (tap && !this.hud.blocksBattlefield(x, y)) {
          if (this.sim.homingSelected) this.lockAt(x, y);
          else {
            const aim = this.world.aimAt(x * view.getScaleX(), (this.hud.h - y) * view.getScaleY());
            if (aim) this.sim.setAim(aim);
          }
        }
        else if (this.sim.homingSelected && this.sim.homingTarget) this.sim.lockHoming(this.sim.homingTarget.id);
      }
    }
  }
  touchCancel(e: EventTouch) {
    if (e.simulate || (sys.isBrowser && !this.platform.touchInput)) return;
    this.clear();
  }
  keyDown(e: EventKeyboard) {
    if (!this.platform.focused || this.keys.has(e.keyCode)) return;
    this.keys.add(e.keyCode);
    this.hud.touch = false;
    this.platform.activate();
    if(this.hud.storageError){if(e.keyCode===27)this.action('close');return;}
    if(this.online?.friendRemoval){if(e.keyCode===27)this.action('social:removeCancel');return;}
    if(this.online?.socialOpen||this.hud.updatesOpen){if(e.keyCode===27)this.action(this.online?.socialOpen?'social:close':'updates:close');return;}
    if(this.quartermaster?.page&&(['help','settings','mission'] as const).some(reason=>this.sim.pauses.has(reason))){if(e.keyCode===27)this.action('close');this.keys.add(e.keyCode);return;}
    if((this.hud.reportOpen||this.hud.equipmentOpen)&&e.keyCode===27){this.action('equipmentClose');return;}
    if(this.quartermaster?.page){if(e.keyCode===27)this.action('qm:back');else if(e.keyCode===13&&this.quartermaster.page==='modes')this.action('mode:enter');this.keys.add(e.keyCode);return;}
    if (this.online?.panel || this.online?.entering) { if (e.keyCode === 27) this.action('online:back'); return; }
    if (e.keyCode === 27 && ['help', 'settings', 'mission', 'advert', 'supply'].some((reason) => this.sim.pauses.has(reason as PauseReason))) {
      this.action('close');
      return;
    }
    if (e.keyCode === 13 && this.sim.phase !== 'playing') {
      this.action(this.sim.phase === 'briefing' ? this.hud.missionsOpen ? 'start' : 'qm:modes' : 'retry');
      return;
    }
    const a = ACTIONS.find((a) => (a.keys as readonly number[]).includes(e.keyCode));
    if (!a) return;
    if (a.id === 'fire') { if (!this.hud.activeModal && !this.sim.paused && !this.online?.spectator) this.sim.setFire('space', true); }
    else this.action(a.id);
  }
  keyUp(e: EventKeyboard) {
    this.keys.delete(e.keyCode);
    if (e.keyCode === 32) this.sim.setFire('space', false);
  }
  updateRadio(dt = 0) {
    if (this.sim.phase === 'success') {
      if (!this.completionSpoken) { this.completionSpoken = true; this.platform.speak('complete', this.hud.lang); }
      this.platform.advanceRadio(dt);
      return;
    }
    if (this.sim.duelMode || this.sim.phase !== 'playing') { this.platform.stopRadio(); this.hud.radioText = ''; return; }
    if (this.sim.paused) { this.platform.stop(this.sim.extractionRemaining !== undefined && this.sim.extractionRadioPending); return; }
    let cue: keyof typeof RADIO | undefined;
    const threat = this.sim.priorityThreat;
    const newMission = this.radioMission !== this.sim;
    if (newMission) {
      this.radioMission = this.sim;
      this.radioTarget = undefined;
      this.radioAt = -Infinity;
    }
    if (this.sim.extractionRemaining !== undefined && this.radioTarget !== -1) {
      cue = 'clear'; this.radioTarget = -1;
    } else if (newMission) {
      cue = this.platform.autoPriority ? 'night' : 'day';
    } else if (this.sim.time - this.radioAt >= 10) {
      if (threat && (threat.unit.id !== this.radioTarget || this.sim.time - this.radioAt >= 24)) {
        cue = threat.critical ? 'critical' : this.platform.autoPriority ? 'priority' : undefined;
        if (!cue) { this.hud.radioText = this.hud.t('敌方即将开火 · 掩护友军', 'ENEMY PREPARING TO FIRE · COVER OUR UNITS'); this.radioAt = this.sim.time; }
        this.radioTarget = threat.unit.id;
      } else if (!threat && this.radioTarget !== undefined && this.sim.units.find(u => u.id === this.radioTarget)?.hp === 0) {
        cue = 'clear'; this.radioTarget = undefined;
      }
    }
    if (cue) {
      this.platform.speak(cue, this.hud.lang);
      this.hud.radioText = RADIO[cue][this.hud.lang === 'zh' ? 0 : 1];
      this.radioAt = this.sim.time;
    } else if (this.sim.time - this.radioAt > 8) this.hud.radioText = '';
    this.platform.advanceRadio(dt);
    if (this.sim.extractionRemaining !== undefined && this.sim.extractionRadioPending !== this.platform.radioPending)
      this.sim.setExtractionRadioPending(this.platform.radioPending);
  }
  update(dt: number) {
    if(this.online)this.online.activity=this.sim.phase==='playing'?'playing':'available';
    if (!this.hud) return;
    // Connect once per late-arriving bridge; a failed recorder must not reconnect on every frame.
    const bridge = (globalThis as any).SmallGamesServices;
    if (this.online && !this.online.recorder && bridge && bridge !== this.lateBridge) {
      this.lateBridge = bridge;
      this.servicesReady = this.connectServices();
    }
    const settled = this.starting ? undefined : this.online?.offlineSettled;
    if (settled && this.online) {
      this.online.offlineSettled = undefined;
      this.hud.toast = this.hud.t(`离线行动已结算 · 金币 +${settled.coins ?? 0} · 经验 +${settled.xp ?? 0}`, `OFFLINE RUN SETTLED · +${settled.coins ?? 0} COINS · +${settled.xp ?? 0} EXP`);
      this.hud.toastUntil = Date.now() + 5000;
    }
    const frame = view.getFrameSize(),
      key = frame.width + 'x' + frame.height + ':' + this.hud.touch + ':' + this.hud.safeRevision;
    // Keyboard resize and input-mode changes must not destroy an active EditBox.
    if (key !== this.resizeKey && !this.hud.editing) {
      this.resizeKey = key;
      if (this.controlGesture || this.fireGesture) this.clear();
      this.hud.resize();
      this.world.updateCamera();
      this.pause('orientation', frame.width < frame.height);
    }
    if(this.infoHold&&Date.now()-this.infoHold.at>=450){const id=this.infoHold.id;this.infoHold=undefined;this.action(id);}
    if (this.online) void this.online.pump(performance.now());
    const before = this.sim.phase;
    const wasExtracting = this.sim.extractionRemaining !== undefined;
    // Arm before stepping: a convoy already at its destination can clear on this very frame.
    if (!this.sim.duelMode && before === 'playing' && this.sim.mission.mode === 'escort' && !wasExtracting && !this.sim.extractionRadioPending)
      this.sim.setExtractionRadioPending(true);
    const buffBefore = this.sim.buff?.kind;
    if (this.sim.duelMode) { this.accumulator = 0; }
    else if (this.sim.resumeCountdown > 0) {
      this.sim.stepCountdown(Math.min(dt, 0.1));
      this.accumulator = 0;
    } else if (this.sim.phase === 'playing' && !this.sim.paused) {
      this.accumulator += Math.min(dt, 0.1);
      let steps = 0;
      while (this.accumulator >= 1 / 60 && steps++ < 6) {
        this.sim.step(1 / 60);
        this.accumulator -= 1 / 60;
      }
    } else this.accumulator = 0;
    if (!wasExtracting && this.sim.extractionRemaining !== undefined) {
      this.world.zoom = 1;
      this.world.locate(this.sim.rescue);
    }
    if (buffBefore && !this.sim.buff) {
      this.hud.toast = buffBefore === 'tracking' ? this.hud.t('追踪模式已结束', 'TRACKING ENDED') : this.hud.t('射速已恢复', 'FIRE RATE RESTORED');
      this.hud.toastUntil = Date.now() + 3000;
    }
    if (!this.sim.duelMode && before === 'playing' && this.sim.phase !== 'playing') {
      this.saveTrainingResult(); this.saveMissionResult();
      const finished = this.sim;
      (globalThis as typeof globalThis & { SmallGamesRewardAds?: { atBreak(id: object, current: () => boolean): void } })
        .SmallGamesRewardAds?.atBreak?.(finished, () => this.sim === finished && ['success', 'failure'].includes(this.sim.phase));
    }
    // Pan in screen space: the ground axes rotate with the aircraft and sensor.
    if (
      !this.sim.paused &&
      !this.hud.activeModal &&
      this.sim.phase === 'playing' &&
      this.world.zoom > 1.05 &&
      (Array.from(this.touches.values()).some((t) => t.role === 'aim') ||
        (!this.platform.touchInput && Date.now() - this.lastAimInput < 500))
    ) {
      const p = this.world.project(this.sim.aim),
        x = p.x / view.getScaleX(),
        y = this.hud.h - p.y / view.getScaleY();
      const dx = x < 55 ? -1 : x > this.hud.w - 68 ? 1 : 0;
      const dy = y < 78 ? 1 : y > this.hud.h - 105 ? -1 : 0;
      if (dx || dy) {
        const a = this.world.aimAt(this.hud.w * view.getScaleX() / 2, this.hud.h * view.getScaleY() / 2);
        const b = this.world.aimAt(
          (this.hud.w / 2 + dx * dt * 70) * view.getScaleX(),
          (this.hud.h / 2 + dy * dt * 70) * view.getScaleY(),
        );
        if (a && b && Number.isFinite(a.x) && Number.isFinite(a.z) && Number.isFinite(b.x) && Number.isFinite(b.z)) {
          this.world.center.x = Math.max(-MAP.halfWidth, Math.min(MAP.halfWidth, this.world.center.x + b.x - a.x));
          this.world.center.z = Math.max(-MAP.halfDepth, Math.min(MAP.halfDepth, this.world.center.z + b.z - a.z));
        }
        this.world.follow = false;
        this.world.updateCamera();
      }
    }
    for (const e of this.sim.events)
      if (e.id > this.lastEvent) {
        if (e.type === 'shot' && (!this.sim.duelMode || e.side === this.sim.pilotSide)) this.platform.play(WEAPONS[e.weapon].id);
        else if (e.type === 'impact') {
          if (e.weapon > 0) this.platform.play('impact' + e.weapon);
          if (e.outcome === 'hit' || e.outcome === 'destroyed') this.platform.play('hit');
        } else if (e.type === 'attack') this.platform.play(e.friendly ? 'rapid' : 'alert', .22);
        else if (e.type === 'wave') this.platform.play('alert');
        this.lastEvent = e.id;
      }
    this.world.root.active = this.sim.phase !== 'briefing' || this.hud.missionsOpen;
    const presented = this.sim.duelMode ? this.presentation.sample(this.sim, performance.now()) : this.sim;
    this.presentedTime = presented.time;
    this.world.update(presented, this.platform.reducedEffects);
    if (presented !== this.sim && !this.online?.spectator && Math.hypot(this.sim.aim.x-presented.aim.x,this.sim.aim.z-presented.aim.z)>1e-6) this.sim.setAim(presented.aim);
    if (!this.sim.duelMode && this.platform.rewards.ammo !== this.sim.homingAmmo) {
      this.platform.rewards.ammo = this.sim.homingAmmo;
      this.platform.saveRewards();
    }
    this.updateRadio(Math.min(dt, .1));
    const touchPress = Array.from(this.touches.values()).find((touch) => touch.role === 'button' || touch.role === 'fire');
    const controlPress = this.controlGesture && !this.controlGesture.moved ? this.controlGesture : undefined;
    this.hud.pressedButton = controlPress?.button || this.mouseButton || touchPress?.button || '';
    this.hud.pressedPoint = controlPress || (this.mouseButton ? this.hud.mousePointer : touchPress);
    this.hud.update(presented, this.world);
    this.platform.wheelAudio(this.quartermaster?.wheel,this.quartermaster?.page==='supply');
    this.platform.crateAudio(this.quartermaster?.gift);
    if (this.pauseControl) {
      this.pauseControl.hidden = !this.hud.buttons.find(button => button.id === 'settings')?.label.node.activeInHierarchy;
      this.pauseControl.disabled = !!this.rewardRequest || this.hud.supplyOpen || this.sim.resumeCountdown > 0 || this.hud.exitConfirm;
      this.pauseControl.setAttribute('aria-pressed', String(this.sim.pauses.has('settings') || this.sim.pauses.has('manual')));
    }
    if (sys.isBrowser && !this.startupSignalled) {
      const startupError=this.world.aircraftModel.status==='error'?'机舱资源加载失败，请重试。':this.hud.progressionArt.homeFailed?'首页画面加载失败，请检查网络后重试。':'';
      if(startupError||this.world.aircraftModel.status!=='loading'&&this.world.modelImport!=='loading'&&this.hud.interfaceArtworkReady&&this.hud.homeArtwork.spriteFrame){
        this.startupSignalled = true;
        if(startupError)window.dispatchEvent(new CustomEvent('night-overwatch:error',{detail:new Error(startupError)}));
        else window.dispatchEvent(new Event('night-overwatch:ready'));
      }
    }
    this.platform.ambience(this.sim.phase === 'playing' && !this.sim.paused);
    if (TUTORIAL.every((e) => this.sim.completed.has(e)) && this.hud.tutorial) {
      this.hud.tutorial = false;
      this.platform.saveCoach();
    }
    this.frameCount++;
    this.frameSeconds += dt;
    if (this.frameSeconds >= 2) {
      this.measuredFps = this.frameCount / this.frameSeconds;
      this.frameCount = 0;
      this.frameSeconds = 0;
    }
  }
  snapshot() {
    return captureOverwatchSnapshot(this, this.presentedTime);
  }
  onDestroy() {
    this.disposed = true;
    this.starting?.cancel(); this.starting = undefined;
    this.stopDeveloperTools?.();
    this.quartermaster?.dispose();this.online?.dispose();
    this.online?.recorder?.persist?.();
    this.online?.cancelRanking();
    this.pauseControl?.remove();
    this.screenControl?.dispose();
    input.off(Input.EventType.MOUSE_MOVE, this.mouseMove, this);
    input.off(Input.EventType.MOUSE_DOWN, this.mouseDown, this);
    input.off(Input.EventType.MOUSE_UP, this.mouseUp, this);
    input.off(Input.EventType.MOUSE_WHEEL, this.wheel, this);
    input.off(Input.EventType.TOUCH_START, this.touchStart, this);
    input.off(Input.EventType.TOUCH_MOVE, this.touchMove, this);
    input.off(Input.EventType.TOUCH_END, this.touchEnd, this);
    input.off(Input.EventType.TOUCH_CANCEL, this.touchCancel, this);
    input.off(Input.EventType.KEY_DOWN, this.keyDown, this);
    input.off(Input.EventType.KEY_UP, this.keyUp, this);
    game.targetOff(this);
    if (sys.isBrowser) window.removeEventListener('pagehide', this.persistRanking);
    this.platform?.dispose();
  }
}
