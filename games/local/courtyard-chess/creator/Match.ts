import type { Club } from '../../../../platforms/creator-club/src/Club';
import { create, legal, play, command, copyPosition, STOP, DRAW } from '../rules/game.mjs';
import { submitHand } from '../rules/special.mjs';
import { variant } from '../rules/catalog.mjs';
import { choose } from '../rules/strategy.mjs';
import { challenge, challengeMove, solution, puzzles } from '../rules/problems.mjs';

type Kind = 'practice' | 'pass' | 'puzzle' | 'network';
// Skins follow the catalogue order. A chosen sound pack overrides ordinary steps.
const materials = [
  'move',
  'wood',
  'earth',
  'wood',
  'porcelain',
  'porcelain',
  'move',
  'marble',
  'button',
  'wood',
  'marble',
  'move',
  'button',
  'wood',
  'leaf',
  'brass',
];
function moveSound(family: string, side: number, capture: boolean, skin?: string, pack?: string) {
  if (capture) {
    if (family === 'guns' || family === 'siege') return 'boom';
    if (family === 'wolf') return 'leap';
    return family === 'kiln' ? 'seeds' : 'good';
  }
  if (pack) return pack;
  if (skin?.startsWith('piece-')) return materials[Number(skin.slice(6))] || 'move';
  switch (family) {
    case 'wolf':
      return side ? 'hoof' : 'paw';
    case 'kiln':
      return 'seeds';
    case 'hill':
      return 'hill';
    case 'cat':
      return side ? 'fish' : 'paw';
    case 'ant':
      return 'hop';
    case 'horn':
      return side ? 'hoof' : 'wood';
    default:
      return 'move';
  }
}

export class Match {
  c: Club;
  kind: Kind = 'practice';
  mode = 'wolf-plain';
  level = 1;
  side = 0;
  skill = 1;
  state: any = null;
  selected = -1;
  handSeat = 0;
  curtain = false;
  advice: any = null;
  misstep?: { message: string; at: number };
  assisted = false;
  undoList: any[] = [];
  moveTime = 1;
  private beforeDrag?: { selected: number; advice: { from: number; to: number } | null };
  private aiWait = 0;
  notice: 'walk' | 'round' | 'repeat' | '' = '';
  private placing = false;
  started = -10;
  private lastTick = -1;
  private lastAlarm = 0;
  private suggestions = new Map<string, { from: number; to: number }>();
  private savedSecond = -1;
  private cachedMoves: any[] = [];
  private lastState: any;
  clock = 0;
  intro = 0;
  details = false;
  now = 0;
  lastRoom = '';
  constructor(c: Club) {
    this.c = c;
  }
  get rules() {
    return variant(this.state?.mode || this.mode);
  }
  get local() {
    return this.kind !== 'network';
  }
  get mine() {
    return this.kind === 'pass'
      ? this.state.family === 'hill'
        ? this.handSeat
        : this.state.turn
      : this.side;
  }
  get bot() {
    return (
      this.kind === 'practice' && this.state.family !== 'hill' && this.state.turn !== this.side
    );
  }
  get hasHand() {
    return this.state.family === 'hill' && !!this.state.hands[this.mine];
  }
  get input() {
    const c = this.c;
    if (
      !this.state ||
      c.frozen ||
      this.details ||
      (this.notice && this.local) ||
      this.curtain ||
      this.state.winner !== -1 ||
      this.intro > 0 ||
      this.hasHand
    )
      return false;
    if (!this.local && (!c.net.available || c.net.roomBusy || !c.online || this.remaining <= 0))
      return false;
    return this.state.family === 'hill' || this.state.turn === this.mine;
  }
  get remaining() {
    if (!this.local)
      return Math.max(
        0,
        Math.min(
          this.rules.seconds * 1000,
          (this.c.net.room?.startedAt || 0) + this.state.until - this.c.net.now,
        ),
      );
    return Math.max(0, this.clock);
  }
  get reveals() {
    return this.kind === 'network' && this.c.net.room?.tutorialAt > this.c.net.now;
  }
  get moves() {
    if (this.state !== this.lastState) {
      this.cachedMoves = legal(this.state);
      this.lastState = this.state;
    }
    return this.cachedMoves;
  }
  reset() {
    this.notice = '';
    this.placing = false;
    this.started = -10;
    this.handSeat = 0;
    this.curtain = false;
    this.details = false;
    this.assisted = false;
    this.beforeDrag = undefined;
    this.selected = -1;
    this.advice = null;
    this.misstep = undefined;
    this.moveTime = 1;
    this.lastAlarm = 0;
    this.undoList = [];
    this.aiWait = 0.68;
    this.suggestions.clear();
    this.lastState = null;
    this.lastTick = -1;
    this.savedSecond = -1;
  }
  open(kind: Kind, mode: string, side = 0, level = 0, restored?: any) {
    const c = this.c;
    this.reset();
    this.kind = kind;
    this.lastRoom = '';
    this.state = restored?.state ?? (kind === 'puzzle' ? challenge(level) : create(mode));
    this.placing = restored?.placing ?? this.state.reserve.some(Boolean);
    this.notice = ['walk', 'round', 'repeat'].includes(restored?.notice) ? restored.notice : '';
    this.side = kind === 'puzzle' ? this.state.turn : side;
    this.level = level;
    this.selected = this.state.chain[this.state.chain.length - 1] ?? -1;
    this.clock = restored?.clock ?? this.rules.seconds * 1000;
    this.intro = restored ? 0 : 3800;
    c.net.room = null;
    c.begin(kind === 'puzzle' ? 'tactics' : this.state.mode, level, kind === 'puzzle');
    this.persist();
    c.sound('start');
  }
  get saved() {
    let value = this.c.data.options.yard?.local;
    if (
      !value ||
      !['practice', 'pass'].includes(value.kind) ||
      !value.state ||
      value.state.winner !== -1 ||
      !Number.isFinite(value.clock) ||
      value.clock <= 0
    )
      return null;
    try {
      const check = create(value.state.mode);
      // Older screen-cannon saves use five files. Keep their stones and turn
      // when extending the board at the right and top.
      if (check.mode === 'guns-screen' && value.state.cells?.length === 25) {
        const cells = Array(36).fill(0);
        value.state.cells.forEach((n, i) => {
          cells[(Math.floor(i / 5) + 1) * 6 + (i % 5)] = n;
        });
        value = { ...value, state: { ...value.state, cells, last: null, positions: [] } };
      }
      if (
        ![0, 1].includes(value.side) ||
        ![0, 1, 2].includes(value.skill) ||
        value.clock > variant(value.state.mode).seconds * 1000 ||
        ![0, 1].includes(value.state.turn) ||
        value.state.family !== check.family ||
        Object.keys(check).some(
          (key) => Array.isArray(check[key]) && !Array.isArray(value.state[key]),
        ) ||
        check.cells.length !== value.state.cells.length ||
        value.state.cells.some(
          (n) => !Number.isInteger(n) || n < 0 || n > (check.family === 'kiln' ? 60 : 2),
        )
      )
        return null;
      if (!legal(value.state).length && check.family !== 'hill') return null;
      return value;
    } catch {
      return null;
    }
  }
  resume() {
    const value = this.saved;
    if (value) {
      this.skill = value.skill;
      this.mode = value.state.mode;
      this.open(value.kind, this.mode, value.side, 0, value);
    }
  }
  persist() {
    if (this.c.trial || !this.state || !['practice', 'pass'].includes(this.kind)) return;
    const local = this.c.data.options.yard;
    if (this.state.winner !== -1) delete local.local;
    else {
      // Never write a partly revealed three-player round to disk.
      const state = copyPosition(this.state);
      if (state.family === 'hill') state.hands = [0, 0, 0];
      local.local = {
        kind: this.kind,
        state,
        side: this.side,
        skill: this.skill,
        clock: this.clock,
        placing: this.placing,
        notice: this.notice,
      };
    }
    void this.c.save.write();
  }
  start(_mode: string, level: number) {
    if (!this.c.trial && level > 1 && !this.c.data.clears['tactics/' + (level - 1)])
      return this.c.toast('先解出上一道残局');
    this.open('puzzle', puzzles[level - 1][1] as string, 0, level);
  }
  restart() {
    if (this.kind === 'network') return;
    this.open(this.kind, this.state.mode, this.side, this.level);
  }
  stop() {
    this.state = null;
    this.reset();
  }
  online(room: any, start: boolean) {
    if (!room.state) return;
    const entering = start || this.lastRoom !== room.code;
    if (entering) {
      this.reset();
      this.kind = 'network';
      this.c.mode = room.mode;
      this.c.level = 0;
      this.level = 0;
      this.side = room.you;
      this.lastRoom = room.code;
      this.c.sound('match');
    }
    if (entering)
      this.placing =
        room.state.reserve.some(Boolean) || !!(room.state.take && room.state.last?.from === -1);
    const changed = !entering && this.state && room.state.ply !== this.state.ply;
    this.state = room.state;
    const waiting = this.intro > 0;
    this.intro = Math.max(0, room.startedAt - this.c.net.now);
    if (!entering && waiting && !this.intro && this.state.winner === -1) this.startSignal();
    if (changed) {
      this.animateMove();
      if (this.state.chain.length) this.selected = this.state.chain[this.state.chain.length - 1];
    }
    if (this.state.winner !== -1) {
      this.details = false;
      this.notice = '';
    }
  }
  dismissNotice() {
    this.notice = '';
    this.persist();
    this.c.refresh();
  }
  startSignal() {
    this.started = this.now;
    this.c.sound('chime');
  }
  private animateMove() {
    this.lastState = null;
    this.beforeDrag = undefined;
    this.selected = -1;
    this.advice = null;
    this.misstep = undefined;
    this.moveTime = 0;
    const c = this.c,
      s = this.state,
      last = s.last;
    if (!last) return;
    // Wait until the final placement's captures (including board clearing) are complete.
    this.notice = '';
    if (s.winner === -1) {
      if (this.placing && !s.reserve.some(Boolean) && !s.take) {
        this.placing = false;
        this.notice = 'walk';
      } else if (last.reset) {
        this.notice = last.repeated ? 'repeat' : 'round';
      }
    }
    if (this.notice) c.sound(this.notice === 'repeat' ? 'wood' : 'chime');
    const capture = last.removed.length > 0;
    c.sound(moveSound(s.family, last.side, capture, c.equip['皮肤'], c.equip['音效']));
    if (capture && c.data.vibrate) c.vibrateMove();
    this.aiWait = s.verse ? 0.39 : s.take || s.chain.length ? 0.56 : 0.8 + Math.random() * 0.36;
    c.refresh();
  }
  // Resize and navigation cancel a gesture, not a completed selection or hint.
  cancel() {
    if (!this.beforeDrag) return;
    this.selected = this.beforeDrag.selected;
    this.advice = this.beforeDrag.advice;
    this.beforeDrag = undefined;
  }
  drag(index: number, end: boolean) {
    if (end) this.beforeDrag = undefined;
    else this.beforeDrag ??= { selected: this.selected, advice: this.advice };
    this.select(index);
  }
  private select(index: number) {
    this.misstep = undefined;
    this.selected = index;
    if (this.advice?.from !== index) this.advice = null;
    this.c.refresh();
  }
  tap(index: number) {
    if (!this.input) return;
    const s = this.state;
    const action = this.moves.find(
      (m) => m.to === index && (m.from === this.selected || (m.from < 0 && m.from !== STOP)),
    );
    if (action) this.act(command(action));
    else if (this.moves.some((m) => m.from === index)) {
      this.select(this.selected === index && !s.chain.length ? -1 : index);
    } else {
      // Keep the selected stone and its legal targets visible for a second try.
      let message = '这颗走不了，换一颗试试';
      if (s.take) message = '只能拿走带金圈的棋子';
      else if (s.family === 'kiln') message = '点自己这排带金圈的洞';
      else if (s.reserve[s.turn]) message = '把棋放在亮起的空位上';
      else if (s.chain.length) message = '用刚才那颗棋，沿亮点接着跳';
      else if (this.selected >= 0) message = '走不到这里，试试亮起的位置';
      else if (s.cells[index] !== s.turn + 1) message = '先点自己能走的棋子';
      this.misstep = { message, at: this.now };
      this.c.refresh();
    }
  }
  endJump() {
    if (!this.input) return;
    const step = this.moves.find((m) => m.from === STOP);
    if (step) this.act(command(step));
  }
  private act(action: any, computer = false) {
    const s = this.state,
      c = this.c;
    if (!this.local) {
      if (this.input) c.net.action({ ...action, ply: s.ply });
      return;
    }
    if (!computer && this.kind === 'practice') {
      if (!this.undoList.length || this.undoList[this.undoList.length - 1].serial !== s.serial)
        this.undoList.push(copyPosition(s));
      if (this.undoList.length > 10) this.undoList.shift();
    }
    const before = s.serial;
    if (this.kind === 'puzzle') {
      challengeMove(s, action);
      c.attempt?.frames.push(action);
    } else play(s, action);
    this.moved(before);
  }
  hand(value: number) {
    if (!this.input) return;
    const s = this.state,
      before = s.serial;
    if (!this.local) return this.c.net.action({ ply: s.ply, hand: value });
    if (this.kind === 'pass') {
      submitHand(s, this.handSeat, value);
      this.handSeat = (this.handSeat + 1) % 3;
      this.curtain = this.handSeat !== 0;
    } else {
      for (let i = 0; i < 3; i++)
        submitHand(s, i, i === this.side ? value : 1 + Math.floor(Math.random() * 3));
    }
    if (this.curtain) {
      this.clock = this.rules.seconds * 1000;
      this.lastAlarm = 0;
      this.c.sound('wood');
      this.c.refresh();
      return;
    }
    this.moved(before);
  }
  private moved(before: number) {
    const s = this.state;
    if (before !== s.serial) {
      this.clock = this.rules.seconds * 1000;
      this.lastAlarm = 0;
    }
    this.animateMove();
    if (s.chain.length) this.selected = s.chain[s.chain.length - 1];
    if (s.winner !== -1) this.settle();
    else this.persist();
  }
  private settle() {
    const s = this.state,
      seat = s.winner;
    this.persist();
    const won = seat === this.side || (this.kind === 'pass' && seat !== DRAW);
    const title =
      seat === DRAW
        ? '平分秋色'
        : this.kind === 'pass'
          ? this.rules.roles[seat] + '赢啦'
          : this.kind === 'puzzle'
            ? won
              ? '破局成功'
              : '再想一步'
            : won
              ? '赢啦！'
              : seat === 2
                ? '东家赢了'
                : '惜败一局';
    this.c.finish(
      won,
      title,
      s.reason,
      this.kind === 'puzzle' && won ? (this.assisted ? 1 : 2) : 0,
    );
  }
  canUndo() {
    return (
      this.kind === 'practice' && !!this.undoList.length && !this.bot && this.state?.winner === -1
    );
  }
  undo() {
    if (!this.canUndo()) return;
    this.state = this.undoList.pop();
    this.placing = this.state.reserve.some(Boolean) || !!(this.state.take && this.state.hot.length);
    this.notice = '';
    this.moveTime = 1;
    this.lastState = null;
    this.advice = null;
    this.misstep = undefined;
    this.selected = -1;
    this.clock = this.rules.seconds * 1000;
    this.c.sound('wood');
    this.persist();
    this.c.refresh();
  }
  private get hintKey() {
    // Undo restores the same ply. Different choices at the same ply can produce
    // different boards, so reuse only an identical decision.
    const s = this.state;
    return JSON.stringify([
      s.ply,
      s.cells,
      s.turn,
      s.reserve,
      s.hot,
      s.take,
      s.chain,
      s.verse,
      s.last,
      s.closed,
      s.bank,
    ]);
  }
  hint() {
    if (!this.input || !this.local || this.kind === 'pass' || this.state.family === 'hill') return;
    const key = this.hintKey;
    const choice =
      this.suggestions.get(key) ||
      (this.kind === 'puzzle' ? solution(this.state) : choose(this.state, 2));
    if (!choice) return this.c.toast('这一步赢不了，重试一次吧');
    const reveal = () => {
      if (!this.state || this.hintKey !== key) return;
      this.misstep = undefined;
      this.advice = choice;
      this.suggestions.set(key, choice);
      this.assisted = true;
      this.c.assist();
      this.selected = choice.from === STOP ? choice.to : choice.from;
      this.c.sound('chime');
      this.c.refresh();
    };
    if (this.videoHint) {
      this.c.confirm(
        '这步怎么走？',
        '看完视频就能看这一步的提示。同一步可重复看。用了提示，这局不上榜。',
        '观看视频',
        () => this.c.reward('hint', reveal),
      );
    } else reveal();
  }
  get videoHint() {
    return (
      this.suggestions.size > 0 &&
      this.c.ads &&
      !this.c.trial &&
      !this.suggestions.has(this.hintKey)
    );
  }
  tick(dt: number) {
    const s = this.state;
    if (!s || s.winner !== -1) return;
    const now = Date.now();
    if (this.intro > 0) {
      const left = this.local ? this.intro - dt * 1000 : this.c.net.room.startedAt - this.c.net.now;
      this.intro = Math.max(0, left);
      if (!this.intro) this.startSignal();
      this.c.refresh();
      return;
    }
    if (this.local) {
      if (this.details || this.notice) return;
      this.clock -= dt * 1000;
      if (this.clock <= 0) {
        s.winner =
          s.family === 'hill'
            ? this.kind === 'pass'
              ? DRAW
              : this.side === 0
                ? 1
                : 0
            : 1 - s.turn;
        s.reason =
          (this.kind === 'pass' && s.family === 'hill'
            ? this.rules.roles[this.handSeat] + '未出，'
            : '') + '思考超时';
        this.settle();
        return;
      }
      if (this.bot && (this.aiWait -= dt) <= 0) {
        const best = choose(s, this.skill);
        if (best) this.act(best, true);
      }
      const second = Math.ceil(this.remaining / 1000);
      if (this.savedSecond !== second && second % 5 === 0) {
        this.savedSecond = second;
        this.persist();
      }
    }
    if (!this.local && this.notice && (this.moveTime > 2.5 || this.remaining <= 5000))
      this.notice = '';
    const seconds = Math.ceil(this.remaining / 1000);
    if (this.input && seconds <= 5 && seconds > 0 && seconds !== this.lastAlarm) {
      this.lastAlarm = seconds;
      this.c.sound('tick');
    }
    if (now - this.lastTick >= 120) {
      this.lastTick = now;
      this.c.refresh();
    }
  }
  tickResult(dt: number) {
    return this.moveTime >= 0.42 || !this.state;
  }
}
