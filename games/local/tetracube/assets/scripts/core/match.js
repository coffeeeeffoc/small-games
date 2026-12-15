import {
  ARENA_VERSION,
  START_MS,
  LIMIT_MS,
  TARGET,
  arenaStart,
  gateGame,
  gate,
  duty,
  laneOf,
  advanceArena,
  playArena,
  solution,
} from './arena.js';

const closed = ['abandoned', 'expired', 'finished'];
export const invalidRoom = (code) =>
  [
    'ROOM_NOT_FOUND',
    'INVITATION_NOT_FOUND',
    'INVITATION_EXPIRED',
    'NOT_A_MEMBER',
    'RULE_VERSION_CHANGED',
    'GAME_CANCELLED',
    'WRONG_GAME',
  ].includes(code);
const terminal = (code) =>
  invalidRoom(code) || ['IDENTITY_CHANGED', 'GAME_DISABLED'].includes(code);
const codePattern = /^[0-9A-F]{12}$/;
const clone = (s) => structuredClone(s);
const time = () => Date.now();
const key = (room) => room?.code + '-' + room?.status;

// The authoritative room, a predicted pose, and the local campaign run are
// distinct. The server never accepts a pose, a score, a time or a client seed.
export class OrbitMatch {
  constructor(api, events) {
    this.api = api;
    this.events = events;
    this.reset();
  }
  reset() {
    this.epoch = (this.epoch || 0) + 1;
    this.room = null;
    this.local = '';
    this.first = null;
    this.pass = false;
    this.state = null;
    this.seat = 0;
    this.team = 0;
    this.queue = [];
    this.sent = null;
    this.pending = null;
    this.lost = false;
    this.pollAt = 0;
    this.lastSend = 0;
    this.lastSync = 0;
    this.checking = false;
    this.inputAt = 0;
    this.emoteAt = 0;
    this.seen = '';
    this.muted = false;
    this.pilots = [];
    this.supportAt = 0;
    this.difficulty = 1;
    this.clock = 0;
    this.busy = false;
    this.lag = 0;
  }
  get live() {
    return this.room?.status === 'playing' && !this.pass;
  }
  get role() {
    return this.state ? duty(this.state, this.seat) : 'wait';
  }
  get lane() {
    return this.state?.lanes[this.team];
  }
  get other() {
    return this.state?.lanes[1 - this.team];
  }
  get ready() {
    return (
      this.live &&
      this.lane &&
      this.state.winner === null &&
      this.state.ms >= this.lane.at &&
      !this.lost &&
      this.role !== 'wait'
    );
  }
  get game() {
    return this.state ? gateGame(this.state, this.team) : null;
  }
  get remaining() {
    return Math.ceil((LIMIT_MS - Math.max(START_MS, this.state?.ms || 0)) / 1000);
  }
  get second() {
    return !!this.first;
  }
  get result() {
    if (!this.state || this.room?.status !== 'finished') return '中止';
    return this.state.winner === -1 ? '平局' : this.state.winner === this.team ? '胜利' : '惜败';
  }
  localGame(
    kind,
    seed = Math.floor(Math.random() * 0x7fffffff),
    first = null,
    difficulty = 1,
    mode = 'race',
  ) {
    this.reset();
    this.difficulty = difficulty;
    this.local = kind;
    this.first = first;
    if (kind === 'pass') mode = 'race';
    this.room = {
      mode,
      status: 'playing',
      players: [
        { nickname: first ? '玩家二' : '玩家一' },
        { nickname: kind === 'bot' ? '星球喵' : first ? '玩家一' : '玩家二' },
        ...(mode === 'relay' ? [{ nickname: '红豆喵' }, { nickname: '蜜桃喵' }] : []),
      ],
    };
    this.state = arenaStart(seed, mode);
    this.events.change('playing');
  }
  handOver() {
    if (this.pass)
      this.localGame('pass', this.state.seed, { lane: clone(this.lane), ms: this.state.ms });
  }
  finishLocal() {
    if (this.local === 'pass') {
      if (!this.first) {
        this.pass = true;
        this.events.change('pass');
        return;
      }
      const { lane, ms } = this.first;
      const compare =
        this.lane.stars - lane.stars || (lane.stars === TARGET ? ms - this.state.ms : 0);
      this.state.lanes[1] = lane;
      this.state.winner = compare === 0 ? -1 : compare > 0 ? 0 : 1;
    }
    this.room.status = 'finished';
    this.events.change('finished');
  }
  // A partner uses the same move, rotate and confirmation commands as a
  // human. It never writes a pose, solves the human's half or forces a clear.
  partner() {
    const lane = this.lane,
      now = this.state.ms;
    if (now < lane.at || now < this.supportAt) return;
    const { turns, spot } = gate(this.state.seed, lane.stars);
    const pause = [850, 620, 420][this.difficulty];
    if (!this.pilots[0] || this.pilots[0].turn !== lane.turn) {
      this.pilots[0] = { turn: lane.turn, plan: turns.slice() };
      this.supportAt = now + pause;
      return;
    }
    const bot = this.pilots[0];
    let cmd;
    if (this.role === 'move' && bot.plan.length) {
      cmd = { action: 'rotate', plane: bot.plan[0], direction: 1 };
    } else if (this.role === 'rotate') {
      // A turn changes the piece's bounding box and can produce a wall
      // kick. Re-evaluate the offset instead of playing stale moves.
      const { cells, pos } = lane.active;
      for (const axis of [0, 1]) {
        const diff = spot[axis] - pos[axis] - Math.min(...cells.map((c) => c[axis]));
        if (diff) {
          cmd = { action: 'move', axis, direction: Math.sign(diff) };
          break;
        }
      }
    }
    if (cmd && playArena(this.state, 1, cmd)) {
      if (cmd.action === 'rotate') bot.plan.shift();
      this.supportAt = now + pause;
      return;
    }
    if (lane.ready[0] >= 0 && now - lane.ready[0] >= 380) {
      playArena(this.state, 1, { action: 'drop', revision: lane.revision, ready: true });
    } else this.supportAt = now + 120;
  }
  pilot(team, seat) {
    const lane = this.state.lanes[team];
    let bot = this.pilots[team];
    if (!bot || bot.turn !== lane.turn) {
      const plan = solution(this.state, team);
      const retry = lane.last === 'miss' || lane.last === 'timeout';
      const reaction =
        team === 0
          ? 950
          : retry
            ? 950
            : [3900, 2400, 1150][this.difficulty] + (this.state.seed % 11) * 83;
      const step = Math.min(
        team === 0 ? 520 : retry ? 420 : [1250, 860, 530][this.difficulty],
        Math.max(280, (7600 - reaction) / Math.max(1, plan.length - 1)),
      );
      bot = this.pilots[team] = { turn: lane.turn, plan, at: lane.at + reaction, step };
    }
    if (this.state.ms < bot.at || !bot.plan.length) return;
    if (team === 1 && lane.charge && lane.stars % 2 === 1)
      playArena(this.state, seat, { action: 'storm' });
    playArena(this.state, seat, bot.plan.shift());
    bot.at = this.state.ms + bot.step;
  }
  bot() {
    if (this.local !== 'bot' || !this.live || this.state.winner !== null) return;
    if (this.state.mode === 'pair') return this.partner();
    if (this.state.mode === 'relay') {
      if (this.role === 'wait') this.pilot(0, 1);
      if (this.state.winner === null) this.pilot(1, 2 + (this.other.turn % 2));
    } else this.pilot(1, 1);
  }
  input(cmd) {
    if (
      !this.ready ||
      (this.local === 'pass' && cmd.action === 'storm') ||
      (!this.local && this.queue.length >= 12)
    )
      return false;
    const turn = this.lane.turn;
    // Bind intent once, at tap time. Never re-stamp it against a later poll.
    if (cmd.action === 'drop' && this.state.mode === 'pair') {
      cmd = { ...cmd, revision: this.lane.revision, ready: this.lane.ready[this.seat] < 0 };
    }
    if (!playArena(this.state, this.seat, cmd)) return false;
    if (!this.local) {
      if (!this.queue.length) this.inputAt = this.clock;
      this.queue.push({ cmd, turn });
    } else if (this.state.winner !== null) this.finishLocal();
    return true;
  }
  tick(dt) {
    this.clock += dt;
    if (!this.room || closed.includes(this.room.status) || this.pass) return;
    if (this.local) {
      advanceArena(this.state, this.clock);
      this.bot();
      if (this.state.winner !== null) this.finishLocal();
      return;
    }
    const age = this.clock - this.lastSync;
    if (this.live) {
      if (age > 3200) this.lost = true;
      // Extrapolate briefly only. An interrupted link never silently turns
      // into a local match, nor grants a clear or a victory.
      if (!this.lost && this.room.state) {
        advanceArena(this.state, this.room.state.ms + Math.min(750, age + this.lag / 2));
      }
      if (this.clock >= this.emoteAt && !this.muted && !this.lost) {
        this.emoteAt = this.clock + 1150;
        this.events.readEmotes?.(this.room.code);
      }
    }
    if (this.busy || this.pending) return;
    const flush =
      !this.lost &&
      !this.checking &&
      this.queue.length &&
      (this.clock - this.inputAt >= 55 || this.queue.some((q) => q.cmd.action === 'drop')) &&
      this.clock - this.lastSend >= 100;
    if (flush || this.clock >= this.pollAt) this.pending = this.sync(!!flush);
  }
  async sync(write) {
    const epoch = this.epoch,
      code = this.room.code,
      start = time();
    let body;
    if (write) {
      const turn = this.queue[0].turn;
      const split = this.queue.findIndex((q) => q.turn !== turn);
      const batch = this.queue.splice(0, Math.min(12, split < 0 ? 12 : split));
      this.lastSend = this.clock;
      body = {
        seq: this.room.seq + 1,
        action: { turn: batch[0].turn, inputs: batch.map((q) => q.cmd) },
      };
      this.sent = body;
    }
    try {
      const value = await (body
        ? this.api.roomAction({ code, operation: 'actions', body })
        : this.api.getRoom({ code }));
      if (epoch !== this.epoch) return;
      this.lag = Math.min(800, time() - start);
      this.accept(value);
    } catch (error) {
      if (epoch !== this.epoch) return;
      if (terminal(error.code)) {
        this.reset();
        this.events.change('closed');
        this.events.error(error);
        return;
      }
      if (
        ['ILLEGAL_ACTION', 'MATCH_CLOSED', 'SEQUENCE_CONFLICT', 'PLAYER_FINISHED'].includes(
          error.code,
        )
      ) {
        this.sent = null;
        this.queue = [];
        this.checking = true;
        this.pollAt = 0;
        if (error.code === 'ILLEGAL_ACTION') this.events.notify('局面已变，正在校准');
      } else {
        // Keep the original batch until a read confirms whether its sequence
        // committed. Never issue the same tap with a different sequence.
        this.lost = true;
        this.checking = true;
        this.pollAt = this.clock + (error.code === 'RATE_LIMITED' ? 3400 : 650);
      }
    } finally {
      if (epoch === this.epoch) this.pending = null;
    }
  }
  accept(room) {
    if (!codePattern.test(room.code) || room.version !== ARENA_VERSION || !room.players?.[room.you])
      throw Object.assign(Error('room'), { code: 'RULE_VERSION_CHANGED' });
    const previous = key(this.room);
    const changed = this.room?.code !== room.code;
    if (changed) this.reset();
    this.lost = false;
    this.checking = false;
    this.lastSync = this.clock;
    this.room = room;
    this.seat = room.you;
    this.team = laneOf(room.mode, room.you);
    this.state = room.state ? clone(room.state) : null;
    this.pollAt = this.clock + (this.live ? Math.max(110, (room.pollMs || 260) - this.lag) : 620);
    if (this.live) {
      if (this.sent && this.sent.seq === room.seq + 1 && this.sent.action.turn === this.lane.turn) {
        const { turn, inputs } = this.sent.action;
        this.queue = inputs.map((cmd) => ({ turn, cmd })).concat(this.queue);
      }
      this.sent = null;
      advanceArena(this.state, this.state.ms + Math.min(300, this.lag / 2));
      const pending = [];
      for (const event of this.queue) {
        if (event.turn !== this.lane.turn || !playArena(this.state, this.seat, event.cmd)) break;
        pending.push(event);
      }
      this.queue = pending;
    } else {
      this.queue = [];
      this.sent = null;
    }
    if (previous !== key(room)) this.events.change(room.status);
  }
  async operation(operation, body = {}) {
    if (this.busy || !this.room || this.local) return;
    this.busy = true;
    const epoch = this.epoch;
    try {
      if (operation === 'leave' && this.lost) return this.detach();
      await this.pending;
      if (epoch !== this.epoch) return;
      const { code } = this.room;
      const room = await this.api.roomAction({
        code,
        operation,
        body: operation === 'rematch' ? {} : body,
      });
      if (epoch !== this.epoch) return;
      if (operation === 'leave') {
        this.reset();
        this.events.change('left');
      } else if (operation === 'rematch') {
        this.room = room;
        this.accept(
          await this.api.joinRoom({
            code: room.rematch,
            ...(body.password ? { password: body.password } : {}),
          }),
        );
      } else this.accept(room);
    } catch (error) {
      if (epoch !== this.epoch) return;
      if (terminal(error.code)) {
        this.reset();
        this.events.change('closed');
        this.events.error(error);
      } else if (operation === 'leave') this.detach();
      else throw error;
    } finally {
      if (epoch === this.epoch) this.busy = false;
    }
  }
  detach() {
    this.reset();
    this.events.change('detached');
    this.events.notify('已暂离，联网后可尝试返回');
  }
}
