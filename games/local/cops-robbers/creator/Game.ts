import type { Club } from '../../../../platforms/creator-club/src/Club';
import type { Point } from '../../../../platforms/creator-club/src/Paint';
import { legacyJSON, copy } from '../../../../platforms/creator-club/src/Host';
import { area, cards, header, row, Action } from '../../../../platforms/creator-club/src/Layout';
import { initialState, legalTargets, step, solve } from '../src/engine.js';
import { levels } from '../src/levels.js';
import { quickTrials, quickOutcome, quickSolutions, solveQuick } from '../src/quick-trials.js';
import { relayLevels, relayTargets, lastOfficer, movedOfficer, solveRelay } from '../src/relay.js';
import { optimalSolutions, optimalRelaySolutions } from '../src/optimal-solutions.js';
import { campaignRecord, campaignStars, campaignPar } from '../src/progress.js';
import { getDuelLevel } from '../src/duel-levels.js';
import { initialDuel, stepDuel, legalDuelTargets, chooseDuelAction } from '../src/duel.js';
import { draw, jump } from './Board';

type Drag = Point & { actor: number; target: number };
type MoveAnimation = {
  before: { cops: number[]; robbers: number[] };
  released: Drag | null;
  copsTime: number;
  robbersTime: number;
  time: number;
};

const catalogs = { campaign: levels, quick: quickTrials, relay: relayLevels };
const solutions = {
  campaign: optimalSolutions,
  quick: quickSolutions,
  relay: optimalRelaySolutions,
};
const roles = { pursuer: '追方', runner: '逃方' };
const opponent = (role: string) => (role === 'pursuer' ? 'runner' : 'pursuer');
const kind = (mode: string) => (mode === 'campaign' ? 'standard' : mode);
function valid(board: any, map: any) {
  if (!board || !map || !Number.isInteger(board.turn) || board.turn < 0 || board.turn > 10000)
    return false;
  if (map.turnLimit && board.turn >= map.turnLimit) return false;
  return (
    ['cops', 'robbers'].every(
      (key) =>
        Array.isArray(board[key]) &&
        board[key].length === map[key].length &&
        board[key].every(
          (n) => Number.isInteger(n) && n >= (key === 'cops' ? 0 : -1) && n < map.nodes.length,
        ),
    ) &&
    !board.cops.some((n) => board.robbers.includes(n)) &&
    new Set(board.cops).size === board.cops.length &&
    board.robbers.some((n) => n >= 0)
  );
}
import {
  validateTapProgress,
  mergeTapProgress,
  tapProgressSummary,
  tapProgressScore,
} from '../src/tap-save.js';
export class Game {
  readonly tapPort = {
    validate: validateTapProgress,
    summary: tapProgressSummary,
    score: tapProgressScore,
  };
  exportProgress() {
    const data: any = { version: 1, completed: {}, quickCompleted: {}, relayCompleted: {} };
    for (const mode of Object.keys(catalogs)) {
      const dest = data[mode === 'campaign' ? 'completed' : mode + 'Completed'];
      catalogs[mode].forEach((map, i) => {
        const record = this.c.data.records[mode + '/' + (i + 1)];
        if (record) dest[map.id] = record;
      });
    }
    return validateTapProgress(data);
  }
  restoreProgress(data: any) {
    const merged = mergeTapProgress(this.exportProgress(), data);
    for (const mode of Object.keys(catalogs)) {
      const records = merged[mode === 'campaign' ? 'completed' : mode + 'Completed'];
      catalogs[mode].forEach((map, i) => {
        const key = mode + '/' + (i + 1),
          record = records[map.id];
        if (record) {
          this.c.data.records[key] = record;
          this.c.data.clears[key] = record.stars;
        }
      });
    }
  }

  id = 'cops-robbers';
  title = '围捕小队';
  style = 'patrol' as const;
  modes = [
    {
      id: 'campaign',
      name: '巡逻',
      title: '小镇巡逻',
      count: levels.length,
      hint: '每次移动一名蓝队员，封住所有退路。',
    },
    {
      id: 'quick',
      name: '试炼',
      title: '限步试炼',
      count: quickTrials.length,
      hint: '在步数用尽之前，包围全部橘帽小偷。',
    },
    {
      id: 'relay',
      name: '接力',
      title: '换防接力',
      count: relayLevels.length,
      hint: '连续两次移动必须换人，留守不重置。',
    },
    {
      id: 'escape',
      name: '竞速',
      title: '出口竞速',
      count: 120,
      rank: false,
      hint: '人机对抗，追方可直接走到小偷所在路口。',
    },
    {
      id: 'survival',
      name: '周旋',
      title: '限步周旋',
      count: 120,
      rank: false,
      hint: '人机对抗，逃方坚持到最后一回合就获胜。',
    },
  ];
  duels = [
    { id: 'escape', name: '出口竞速' },
    { id: 'survival', name: '限步周旋' },
  ];
  help = [
    ['先选人，再点路口', '点击蓝队员，金色路口就是能到达的位置。也可以直接拖到相邻路口。'],
    [
      '堵住，不要重叠',
      '巡逻时橘帽小偷每轮都会避开你。围住其所有相邻路口即可捉住，任何一人抵达出口都会失败。',
    ],
    ['留守和接力', '留守会消耗一步。接力不能连续调动同一人，留守也不会换人。'],
    [
      '自由对抗',
      '人机、同机或线上对局中双方轮流行动。追方走到逃方路口即可抓获，逃方抵达出口或撑满回合即可获胜。',
    ],
    [
      '计分',
      '挑战按通关步数评星。未用提示或撤销的完整新局可提交验算，联机双方都行动且满四步才计入积分。',
    ],
  ];
  c: Club;
  mode = 'campaign';
  number = 1;
  map: any;
  board: any;
  history: any[] = [];
  selected = 0;
  hint = -1;
  duel = false;
  local = false;
  live = false;
  liveSide = 'pursuer';
  opening = 'pursuer';
  role = 'pursuer';
  initiative = 'pursuer';
  setupMode = 'escape';
  botDelay = 0;
  animation: MoveAnimation | null = null;
  drag: Drag | null = null;
  private submitted: Drag | null = null;
  points: Point[] = [];
  // The rules replace a captured/escaped robber with -1/-2, even on the final step.
  lastRobbers: number[] = [];
  guideTime = 0;
  reactionTime = 0;
  private popupTime = 0;
  private done = false;
  private hints = new WeakMap<object, { actor: number; target: number }>();
  constructor(c: Club) {
    this.c = c;
  }
  init() {
    const d = this.c.data;
    d.patrols ??= {};
    d.wins ??= {};
    d.records ??= {};
    if (!d.patrolImported) {
      const old = legacyJSON('cops-robbers-v3'),
        duel = legacyJSON('cops-robbers-duel-v1');
      if (typeof old.settings?.sound === 'boolean') d.sound = old.settings.sound;
      if (typeof old.settings?.reduced === 'boolean') d.reduced = old.settings.reduced;
      for (const mode of Object.keys(catalogs)) {
        const records = old[mode === 'campaign' ? 'completed' : mode + 'Completed'] || {};
        const snapshot =
          old.patrols?.[
            mode === 'relay'
              ? 'challenge:relay'
              : mode === 'quick'
                ? 'quick:standard'
                : 'challenge:standard'
          ];
        catalogs[mode].forEach((map, i) => {
          const record = campaignRecord(map, records[map.id], undefined, kind(mode));
          if (record) {
            d.clears[mode + '/' + (i + 1)] = record.stars;
            d.records[mode + '/' + (i + 1)] = record;
          }
          for (const s of [snapshot, old.current]) {
            const savedMode =
              s?.mode === 'quick' ? 'quick' : s?.rule === 'relay' ? 'relay' : 'campaign';
            if (mode === savedMode && s?.levelId === map.id && valid(s.state, map)) {
              d.patrols[mode] = {
                level: i + 1,
                state: s.state,
                history: Array.isArray(s.history)
                  ? s.history.filter((a) => valid(a, map)).slice(-100)
                  : [],
              };
              if (s === old.current) d.last = { mode, level: i + 1 };
            }
          }
        });
      }
      for (const [key, value] of Object.entries(duel.wins || {}))
        if (/^(escape|survival):(runner|pursuer):[0-9]{1,3}$/.test(key) && value)
          d.wins[key] = true;
      if (duel['solo-role'] === 'runner') d.options.role = 'runner';
      if (duel['solo-mode'] === 'survival') d.options.mode = 'survival';
      const mine = d.options.role || 'pursuer';
      if (['first', 'second', 'random'].includes(duel['solo-initiative'])) {
        d.options.first =
          duel['solo-initiative'] === 'random'
            ? 'random'
            : duel['solo-initiative'] === 'first'
              ? mine
              : opponent(mine);
      }
      d.patrolImported = true;
      this.c.save.write();
    }
    this.role = d.options.role === 'runner' ? 'runner' : 'pursuer';
    this.setupMode = d.options.mode === 'survival' ? 'survival' : 'escape';
    this.initiative = d.options.first || 'pursuer';
  }
  stars(mode: string, i: number) {
    return catalogs[mode]
      ? this.c.data.clears[mode + '/' + i] || 0
      : this.c.data.wins[mode + ':' + this.role + ':' + i]
        ? 3
        : 0;
  }
  unlocked(mode: string, i: number) {
    return (
      i === 1 ||
      this.stars(mode, i) ||
      this.stars(mode, i - 1) ||
      this.c.data.patrols[mode]?.level === i
    );
  }
  levelName(mode: string, i: number) {
    return catalogs[mode]?.[i - 1]?.name || getDuelLevel(mode, i)?.name;
  }
  mainLabel() {
    return this.c.data.patrols[this.c.data.last.mode]?.state.turn ? '继续巡逻' : '开始巡逻';
  }
  primary() {
    const d = this.c.data;
    const mode = catalogs[d.last.mode] ? d.last.mode : 'campaign';
    const i = catalogs[mode].findIndex(
      (m, k) => !this.stars(mode, k + 1) && this.unlocked(mode, k + 1),
    );
    this.start(mode, d.patrols[mode]?.level || Math.max(1, i + 1));
  }
  sharePuzzle() {
    if (this.live || this.local || !this.map) return null;
    if (this.duel)
      return { mode: this.mode, level: this.number, role: this.role, first: this.opening };
    return {
      mode: this.mode === 'quick' ? 'quick' : 'challenge',
      level: this.map.id,
      rule: this.mode === 'relay' ? 'relay' : 'standard',
    };
  }
  resolvePuzzle(q: Record<string, string>) {
    if (!/^[1-9][0-9]{0,2}$/.test(q.level) || q.challenge) return;
    const mode =
      !q.mode || q.mode === 'challenge' ? (q.rule === 'relay' ? 'relay' : 'campaign') : q.mode;
    const meta = this.modes.find((item) => item.id === mode);
    if (!meta || (q.rule && !['standard', 'relay', 'quick'].includes(q.rule))) return;
    if (
      (q.role && !['runner', 'pursuer'].includes(q.role)) ||
      (q.first && !['runner', 'pursuer'].includes(q.first))
    )
      return;
    const level = catalogs[mode]
      ? catalogs[mode].findIndex((map) => map.id === Number(q.level)) + 1
      : Number(q.level);
    if (level < 1 || level > meta.count) return;
    return {
      mode,
      level,
      start: () => {
        const before = this.role;
        if (!catalogs[mode]) this.role = q.role || 'pursuer';
        if (!this.unlocked(mode, level)) {
          this.role = before;
          this.c.open('levels', mode);
          this.c.toast('请先完成前一关');
          return;
        }
        this.start(mode, level, false, q.first || 'pursuer');
      },
    };
  }
  get side() {
    return this.duel ? this.board.side : 'pursuer';
  }
  get units() {
    return this.side === 'runner' ? this.board.robbers : this.board.cops;
  }
  get turn() {
    return !this.duel || this.local || this.side === (this.live ? this.liveSide : this.role);
  }
  get playable() {
    return (
      this.turn &&
      !this.done &&
      (!this.animation || this.live) &&
      !(this.live && this.c.net.roomBusy) &&
      this.c.page === 'play'
    );
  }
  get teaching() {
    return this.playable && !this.c.data.helpSeen.move && this.hint < 0;
  }
  get waitingDrop() {
    return this.live && this.c.net.roomBusy ? this.submitted : null;
  }
  get winner() {
    if (this.duel && this.board.winner) return this.board.winner;
    if (this.live) return this.c.result?.won ? this.liveSide : opponent(this.liveSide);
    return this.c.result?.won ? 'pursuer' : 'runner';
  }
  get label() {
    return roles[this.side];
  }
  get relayLast() {
    return this.mode === 'relay' ? lastOfficer(this.board, this.history) : -1;
  }
  start(mode: string, level: number, fresh = false, retry?: string) {
    const c = this.c;
    if (!c.trial && !this.unlocked(mode, level)) {
      c.toast('请先完成前一关');
      return;
    }
    this.stop();
    this.mode = mode;
    this.number = level;
    this.duel = !catalogs[mode];
    this.local = false;
    this.live = false;
    this.map = this.duel ? getDuelLevel(mode, level) : catalogs[mode][level - 1];
    this.history = [];
    this.done = false;
    const saved = !fresh && !c.trial && c.data.patrols[mode];
    const resume = !this.duel && saved?.level === level && valid(saved.state, this.map);
    if (this.duel) {
      const first = (this.opening =
        retry ||
        (this.initiative === 'random'
          ? Math.random() > 0.5
            ? 'runner'
            : 'pursuer'
          : this.initiative));
      this.board = initialDuel(this.map, first);
      this.botDelay = 0.61;
    } else if (resume) {
      this.board = copy(saved.state);
      this.history = copy(saved.history || []);
    } else this.board = initialState(this.map);
    this.selectDefault();
    c.begin(mode, level, !this.duel && (!resume || this.board.turn === 0));
    this.persist();
  }
  startDuel(local: boolean, level = 1, retry?: string) {
    if (local) {
      this.stop();
      this.history = [];
      this.number = level;
      this.mode = this.setupMode;
      this.done = false;
      this.map = getDuelLevel(this.mode, level);
      this.duel = true;
      this.live = false;
      this.local = true;
      this.opening =
        retry ||
        (this.initiative === 'random'
          ? Math.random() > 0.5
            ? 'runner'
            : 'pursuer'
          : this.initiative);
      this.board = initialDuel(this.map, this.opening);
      this.selectDefault();
      this.c.begin(this.mode, level, false);
    } else this.start(this.setupMode, level, true);
  }
  restart() {
    if (!this.live) {
      if (this.local) this.startDuel(true, this.number, this.opening);
      else this.start(this.mode, this.number, true, this.opening);
    }
  }
  canNext() {
    return !this.live && !this.local && this.c.result?.won && this.number < 120;
  }
  next() {
    this.start(this.mode, this.number + 1, true);
  }
  stop() {
    this.hint = -1;
    this.drag = null;
    this.animation = null;
    this.botDelay = 0;
    this.submitted = null;
    this.lastRobbers = [];
    this.guideTime = this.reactionTime = this.popupTime = 0;
  }
  cancel() {
    this.drag = null;
  }
  private persist() {
    const c = this.c;
    if (this.duel || c.trial) return;
    if (this.done) delete c.data.patrols[this.mode];
    else
      c.data.patrols[this.mode] = copy({
        level: this.number,
        state: this.board,
        history: this.history.slice(-100),
      });
    c.save.write();
  }
  private selectDefault(preferred = -1) {
    this.hint = -1;
    if (preferred >= 0 && this.targets(preferred).length > 1) {
      this.selected = preferred;
      return;
    }
    const index = this.units.findIndex((n, i) => n >= 0 && this.targets(i).length > 1);
    this.selected = Math.max(0, index >= 0 ? index : this.units.findIndex((n) => n >= 0));
  }
  targets(actor: number) {
    if (this.duel) return legalDuelTargets(this.map, this.board, actor);
    return this.mode === 'relay'
      ? relayTargets(this.map, this.board, actor, this.relayLast)
      : legalTargets(this.map, this.board, actor);
  }
  select(actor: number) {
    if (!this.playable) return;
    this.selected = actor;
    this.hint = -1;
    this.c.refresh();
    if (actor === this.relayLast) this.c.toast('接力要换一位队员');
  }
  returnPiece(drop: Drag) {
    if (!this.c.motion || this.animation) return;
    this.lastRobbers = this.board.robbers;
    this.animation = {
      before: this.board,
      released: { ...drop, target: this.units[drop.actor] },
      time: 0,
      copsTime: this.side === 'pursuer' ? 0.17 : 0,
      robbersTime: this.side === 'runner' ? 0.17 : 0,
    };
  }
  play(actor: number, target: number, bot = false, drop: Drag | null = null) {
    const c = this.c;
    if (
      this.done ||
      // An incoming move may still be animating when our turn starts.
      // The room sequence already protects live moves from duplicate taps.
      (this.animation && !this.live) ||
      (!bot && !this.playable) ||
      !this.targets(actor).includes(target)
    )
      return;
    const action = { type: 'move', side: this.side, actor, target };
    if (this.live) {
      this.submitted = drop;
      c.net.action(action);
      return;
    }
    const before = this.board;
    this.history.push(before);
    if (this.history.length > 100) this.history.shift();
    let robberMoves: number[] | undefined;
    if (this.duel) {
      this.board = stepDuel(this.map, before, action);
      this.botDelay = 0.64;
    } else {
      const plan = [...before.cops];
      plan[actor] = target;
      const result = step(this.map, before, plan);
      this.board = result.state;
      robberMoves = result.robberMoves;
      if (this.mode === 'relay')
        this.board.relayLast =
          movedOfficer(before, plan) >= 0 ? actor : lastOfficer(before, this.history.slice(0, -1));
      c.attempt?.frames.push({ actor, target });
    }
    this.changed(before, target, drop, robberMoves);
    this.check();
    this.persist();
  }
  private changed(before: any, target: number, released: Drag | null, moves?: number[]) {
    const c = this.c;
    this.drag = this.submitted = null;
    this.lastRobbers = this.board.robbers.map((place, i) =>
      place >= 0 ? place : moves?.[i] >= 0 ? moves[i] : before.robbers[i],
    );
    const beforeUnits = before.side === 'runner' ? before.robbers : before.cops;
    const moved = target != null && !beforeUnits.includes(target);
    const mine =
      !this.duel || this.local || before.side === (this.live ? this.liveSide : this.role);
    if (mine && moved && !c.trial && !c.data.helpSeen.move) {
      c.data.helpSeen.move = true;
      c.save.write();
    }
    const captured =
      this.board.robbers.filter((n) => n < 0).length > before.robbers.filter((n) => n < 0).length;
    // Resolve the turn once, then play the patrol and escape legs in order.
    const duration = (from: number[], to: number[], dropped: boolean) => {
      let seconds = 0;
      for (let i = 0; i < from.length; i++) {
        if (from[i] === to[i]) continue;
        const a = this.points[from[i]],
          b = this.points[to[i]];
        if (a && b)
          seconds = Math.max(
            seconds,
            Math.min(0.48, 0.24 + Math.hypot(b.x - a.x, b.y - a.y) / 950),
          );
      }
      return dropped && seconds ? 0.12 : seconds;
    };
    const copsTime = duration(before.cops, this.board.cops, !!released && before.side !== 'runner');
    const robbersTime = duration(
      before.robbers,
      this.lastRobbers,
      !!released && before.side === 'runner',
    );
    this.animation =
      c.motion && (copsTime || robbersTime)
        ? { before, released, time: 0, copsTime, robbersTime }
        : null;
    const point = this.points[target];
    if (point) this.c.pulse(point.x, point.y, captured);
    this.selectDefault(this.duel ? -1 : this.units.indexOf(target));
    this.c.refresh();
  }
  private check() {
    const c = this.c,
      b = this.board;
    if (this.duel) {
      if (!b.winner) return;
      this.done = true;
      const won = this.local || b.winner === this.role;
      if (!this.local && won && !c.trial) {
        c.data.wins[this.mode + ':' + this.role + ':' + this.number] = true;
        c.save.write();
      }
      c.finish(won, roles[b.winner] + '获胜', roles[b.winner] + '用 ' + b.turn + ' 步赢得本局');
      return;
    }
    const status =
      this.mode === 'quick'
        ? quickOutcome(this.map, b)
        : b.robbers.includes(-2)
          ? 'lost'
          : b.robbers.every((n) => n === -1)
            ? 'won'
            : 'planning';
    if (status === 'planning') return;
    this.done = true;
    const win = status === 'won';
    const stars = win ? campaignStars(this.map, b.turn, kind(this.mode)) : 0;
    if (win && !c.trial) {
      const key = this.mode + '/' + this.number;
      c.data.records[key] = campaignRecord(this.map, c.data.records[key], b.turn, kind(this.mode));
    }
    c.finish(
      win,
      win ? '成功合围' : b.robbers.includes(-2) ? '小偷逃走了' : '步数用尽',
      win
        ? '用了 ' + b.turn + ' 步    最优 ' + campaignPar(this.map, kind(this.mode)) + ' 步'
        : b.robbers.includes(-2)
          ? '小偷到达了出口，试试提前封路。'
          : '步数用完了，换个方向试试。',
      stars,
    );
  }

  online(room: any, start: boolean) {
    const state = room.state;
    if (!state?.board) return;
    if (start || !this.live) {
      this.stop();
      this.live = true;
      this.local = false;
      this.done = false;
      this.duel = true;
      this.mode = state.mode;
      this.number = state.levelId;
      this.liveSide = state.role;
      this.map = getDuelLevel(this.mode, this.number);
      this.history = [];
      this.board = state.board;
      this.selectDefault();
    } else if (this.board?.turn !== state.board.turn) {
      const before = this.board;
      this.board = state.board;
      const old = before.side === 'runner' ? before.robbers : before.cops;
      const next = before.side === 'runner' ? this.board.robbers : this.board.cops;
      const target = next.find((n, i) => n !== old[i]);
      this.changed(before, target, this.submitted?.target === target ? this.submitted : null);
    }
    this.c.refresh();
  }
  canUndo() {
    return !this.live && this.history.length > 0;
  }
  undo() {
    if (!this.canUndo()) return;
    this.c.assist();
    this.done = false;
    this.stop();
    this.board = this.history.pop();
    if (this.duel && !this.local && !this.turn && this.history.length)
      this.board = this.history.pop();
    this.selectDefault();
    this.persist();
    this.c.refresh();
  }
  after(): Action | null {
    return !this.duel && !this.c.result?.won && this.canUndo()
      ? [
          '退回上一步',
          () => {
            this.undo();
            this.c.go('play');
          },
          'quiet',
        ]
      : null;
  }
  get hintNeedsAd() {
    return this.c.ads && !this.c.trial && !this.hints.has(this.board);
  }
  guide() {
    if (this.live || !this.playable) return;
    const c = this.c,
      board = this.board,
      map = this.map;
    // Check that an actual move exists before asking the player to watch a video.
    // Re-selecting a piece or undoing back to the same position reuses the hint.
    let choice = this.hints.get(board);
    if (!choice) {
      if (this.duel) {
        const action = chooseDuelAction(map, board);
        if (action) choice = { actor: action.actor, target: action.target };
      } else {
        const plans =
          board.turn === 0
            ? solutions[this.mode][map.id]
            : this.mode === 'quick'
              ? solveQuick(map, board)
              : this.mode === 'relay'
                ? solveRelay(map, board, this.relayLast, { maxStates: 8500 })
                : solve(map, board, { maxStates: 8500 });
        if (plans?.length) {
          const actor = Math.max(0, movedOfficer(board, plans[0]));
          choice = { actor, target: plans[0][actor] };
        }
      }
    }
    if (!choice) {
      c.toast('暂未找到可行路线，试试撤销');
      return;
    }
    const suggestion = choice;
    const suggest = () => {
      if (this.board !== board || this.live || this.done) return;
      this.hints.set(board, suggestion);
      c.assist();
      this.selected = suggestion.actor;
      this.hint = suggestion.target;
      c.toast(this.hint === this.units[this.selected] ? '建议本轮留守' : '移到金星路口');
      c.refresh();
    };
    if (this.hintNeedsAd)
      c.confirm(
        '查看提示',
        '完整观看一段激励视频，可查看本步建议。本局不计入排行榜。',
        '观看视频',
        () => c.reward('hint', suggest),
      );
    else suggest();
  }
  private advanceMove(dt: number) {
    if (this.animation) {
      const a = this.animation;
      a.time += dt;
      if (!this.c.motion || a.time >= a.copsTime + a.robbersTime) this.animation = null;
      this.c.refresh();
    }
  }
  tickResult(dt: number) {
    if (this.c.page === 'celebrate') {
      if (this.animation) this.advanceMove(dt);
      else this.reactionTime += dt;
      this.c.refresh();
      return !this.c.motion || this.reactionTime >= 1.12;
    }
    if (this.popupTime < 1.56) {
      this.popupTime += dt;
      this.c.refresh();
    }
    return true;
  }
  drawResultActor(x: number, y: number, size: number) {
    const unit = (this.winner === 'runner' ? 1 : 0) + (this.c.equip['皮肤'] === 'costume' ? 2 : 0);
    const lift = this.c.motion ? jump(this.popupTime, 0.52, 3) : 0;
    const width = size * 0.86;
    this.c.v.image(
      'reaction' + unit,
      x,
      y + size * (0.06 - lift * 0.14),
      width,
      width,
      '#FFFFFF',
      lift * 5,
    );
  }
  tick(dt: number) {
    this.advanceMove(dt);
    if (this.teaching && this.c.motion && this.guideTime < 3.6) {
      this.guideTime += dt;
      this.c.refresh();
    }
    if (this.submitted && !this.c.net.roomBusy) this.submitted = null;
    if (this.duel && !this.live && !this.local && !this.turn && !this.done && !this.animation) {
      this.botDelay -= dt;
      if (this.botDelay <= 0) {
        const action = chooseDuelAction(this.map, this.board);
        if (action) this.play(action.actor, action.target, true);
      }
    }
  }
  setup() {
    const c = this.c,
      v = c.v,
      t = v.t,
      b = header(c, '自由对抗', 0, ['选关', () => c.open('levels', this.setupMode), 'accent']);
    const names = ['出口竞速', '限步周旋'];
    const option = (key: string, val: string) => {
      if (key === 'mode') this.setupMode = val;
      if (key === 'role') this.role = val;
      if (key === 'first') this.initiative = val;
      if (!c.trial) {
        c.data.options[key] = val;
        c.save.write();
      }
      c.refresh();
    };
    const buttons: Action[][] = [
      names.map((label, i) => [
        label,
        () => option('mode', this.duels[i].id),
        this.setupMode === this.duels[i].id ? 'hot' : 'quiet',
      ]),
      ['pursuer', 'runner'].map((role) => [
        '我选' + roles[role],
        () => option('role', role),
        role === this.role ? 'accent' : 'quiet',
      ]),
      ['pursuer', 'runner', 'random'].map((role) => [
        role === 'random' ? '随机先手' : roles[role] + '先手',
        () => option('first', role),
        role === this.initiative ? 'accent' : 'quiet',
      ]),
    ];
    if (v.wide) {
      const sub = area(b.x, b.y, b.w * 0.58, b.h);
      buttons.forEach((buttons, i) => row(v, sub, b.y + i * 51, buttons, 46));
      const right = area(b.x + b.w * 0.61, b.y, b.w * 0.39, b.h);
      row(v, right, b.y + 20, [['人机对战', () => this.startDuel(false), 'hot']]);
      row(v, right, b.y + 80, [['同机对战', () => this.startDuel(true), 'accent']]);
    } else {
      const size = Math.min(107, b.h * 0.19);
      v.image(0, b.cx - size * 0.69, b.y + size * 0.54, size);
      v.image(1, b.cx + size * 0.69, b.y + size * 0.54, size);
      v.text('VS', b.cx, b.y + size * 0.6, 22, t.bad, 45, true);
      const top = b.y + size + 22,
        step = Math.min(83, (b.bottom - top - 133) / 3);
      buttons.forEach((a, i) => row(v, b, top + step * i, a, Math.min(step - 6, 57)));
      v.text(
        this.setupMode === 'escape'
          ? '抓住橘帽小偷，或先一步逃出小镇。'
          : '坚持到最后一轮，逃方即可获胜。',
        b.cx,
        b.bottom - 105,
        15,
        t.sub,
        b.w,
      );
      row(
        v,
        b,
        b.bottom - 64,
        [
          ['人机对战', () => this.startDuel(false), 'hot'],
          ['同机对战', () => this.startDuel(true), 'accent'],
        ],
        60,
      );
    }
  }
  draw() {
    if (this.board) draw(this);
  }
  snapshot() {
    return {
      mode: this.mode,
      turn: this.board?.turn,
      side: this.board?.side,
      cops: this.board?.cops,
      robbers: this.board?.robbers,
      selected: this.selected,
      targets: this.board ? this.targets(this.selected) : [],
      hint: this.hint,
      teaching: this.teaching,
      dragging: this.drag?.target,
      moving: this.animation
        ? this.animation.time < this.animation.copsTime
          ? 'cops'
          : 'robbers'
        : '',
      reaction: this.reactionTime,
      winner: this.c.page === 'celebrate' || this.c.page === 'result' ? this.winner : undefined,
      points: this.points,
      level: this.number,
      duel: this.duel,
      role: this.live ? this.liveSide : this.role,
    };
  }
}
