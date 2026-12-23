import { DUEL, HZ, LIMIT, clamp, run, memoryTime } from './trail.mjs';
import { errorText } from './club.mjs';

const credentials = new Set([
  'SESSION_CHANGED',
  'IDENTITY_CHANGED',
  'REFRESH_EXPIRED',
  'SESSION_EXPIRED',
]);
const terminal = new Set([
  'ROOM_NOT_FOUND',
  'INVITATION_NOT_FOUND',
  'INVITATION_EXPIRED',
  'RULE_VERSION_CHANGED',
  'GAME_CANCELLED',
  'NOT_A_MEMBER',
  'PLAYER_DISCONNECTED',
  'MATCH_NOT_FOUND',
  'NO_ACTIVE_MATCH',
  'STALE_LEASE',
  'ROOM_CLOSED',
]);
export const roomCode = (value) => typeof value === 'string' && /^[A-F0-9]{12}$/.test(value);
export const active = (r) => r && ['waiting', 'playing'].includes(r.status);
const failure = (code) => Object.assign(Error(), { code });
// Opponents make the same choice as a player after their observation window.
export function computer(s, ticks, difficulty) {
  if (s.state !== 'playing') return;
  run(s, { x: 0, z: 0, yaw: 0, pitch: 0, zoom: 1 }, ticks);
  if (s.state !== 'playing' || memoryTime(s) > 0) return;
  const variation = Math.abs(Math.sin(s.seed * 0.13 + s.round * 9.87));
  if ((s.tick - s.began) / HZ < 3 + [2.91, 1.82, 0.81][difficulty] + variation * 0.71) return;
  const correct = variation < [0.54, 0.82, 0.98][difficulty];
  run(s, { op: 'pick', value: correct ? s.answer : (s.answer + 1) % 4 }, 0);
}

export class Rooms {
  constructor(a) {
    this.a = a;
    this.club = a.club;
    this.api = a.club.api;
    this.next = 0;
    this.serial = 0;
  }
  get active() {
    return !!active(this.room);
  }
  get pending() {
    return this.club.seat;
  }
  get blocked() {
    return this.active || this.pending || this.changing;
  }
  get elapsed() {
    return Date.now() + this.offset;
  }
  get lag() {
    return this.disconnected || Date.now() - this.synced > 2100;
  }
  async remember(value) {
    if (this.club.seat === value) return;
    this.club.seat = value;
    try {
      await this.a.storage.write(this.club.key('seat'), value);
    } catch {
      this.a.toast('返房记录未保存，请记住房号');
    }
  }
  clear(reason, preserveSeat = false) {
    this.serial++;
    this.room = null;
    this.password = '';
    this.choice = null;
    this.disconnected = false;
    this.changing = false;
    this.polling = false;
    const save = preserveSeat ? null : this.remember(null);
    if (!this.a.disposed) this.a.exitRoom(reason);
    return save;
  }
  lostIdentity(error) {
    this.club.fail(error);
    // This tab cannot decide the fate of the previous player's seat.
    this.clear(errorText(error), true);
  }
  offerOfflineExit() {
    const token = this.serial;
    this.a.confirm(
      '尚未确认退出',
      '网络中断，服务端对局可能仍在进行。先回首页会保留返房记录。',
      () => {
        if (this.serial === token && this.active) this.clear('已保留返房记录', true);
      },
      '先回首页',
      '留在房间',
    );
  }
  rematch() {
    const r = this.room;
    if (!r || r.status !== 'finished') return;
    if (r.quickMatch) return this.operate('match');
    if (r.visibility === 'private' && !this.password)
      return this.a.input('密码房再战', '输入上一局的密码', 32, (p) =>
        this.operate('rematch', '', p),
      );
    return this.operate('rematch', '', this.password || '');
  }
  async operate(op, code = '', password = '') {
    if (this.changing || !this.api) return;
    if (!this.active && !this.club.require()) return;
    if (['create', 'join', 'match'].includes(op) && this.blocked) return this.a.offerReturn();
    if (op === 'join' && !roomCode(code)) return this.a.toast('房号为 12 位数字和大写字母');
    if (password && (password.length < 4 || password.length > 32))
      return this.a.toast('请设置 4～32 位房间密码');
    const token = ++this.serial;
    this.changing = true;
    this.polling = false;
    this.a.dirty();
    try {
      const r = this.room;
      let data;
      if (op === 'match') {
        await this.remember('match');
        data = await this.api.match({ mode: 'sprint' });
      } else if (op === 'create') {
        data = await this.api.createRoom({
          mode: 'sprint',
          visibility: password ? 'private' : 'public',
          ...(password ? { password } : {}),
        });
      } else if (op === 'join') data = await this.api.joinRoom({ code, password });
      else if (op === 'recover') {
        data =
          this.pending === 'match'
            ? await this.api.match({ mode: 'sprint', recover: true })
            : await this.api.getRoom({ code: this.pending || r.code });
      } else if (op === 'leave') {
        if (this.active) await this.api.roomAction({ code: r.code, operation: 'leave' });
        if (token === this.serial) return this.clear();
      } else if (op === 'ready') {
        data = await this.api.roomAction({
          code: r.code,
          operation: 'ready',
          body: { ready: !r.players[r.you].ready },
        });
      } else if (op === 'rematch') {
        data = await this.api.roomAction({ code: r.code, operation: 'rematch' });
        data = await this.api.joinRoom({ code: data.rematch, password });
      }
      if (token === this.serial && data) {
        // Keep passwords only in this live session. A recovered room asks again.
        if (['create', 'join', 'rematch', 'match'].includes(op)) this.password = password;
        await this.accept(data, 0, true);
      }
    } catch (e) {
      if (token !== this.serial) return;
      if (credentials.has(e.code)) return this.lostIdentity(e);
      if (
        ['recover', 'match', 'ready', 'leave', 'rematch'].includes(op) &&
        (terminal.has(e.code) || e.code === 'MATCH_CLOSED')
      ) {
        await this.clear(errorText(e));
      } else {
        if (op === 'leave' && this.active) return this.offerOfflineExit();
        if (
          op === 'rematch' &&
          ['INVALID_PASSWORD', 'PASSWORD_REQUIRED', 'ROOM_PASSWORD_REQUIRED'].includes(e.code)
        )
          this.password = '';
        if (op === 'match' && e.code !== 'SERVICE_UNAVAILABLE') await this.remember(null);
        this.a.toast(errorText(e));
      }
    } finally {
      if (token === this.serial) {
        this.changing = false;
        this.a.dirty();
      }
    }
  }
  async accept(r, rtt, force = false) {
    if (this.a.disposed) return;
    if (r.version !== DUEL || r.game !== 'travel-bund') throw failure('RULE_VERSION_CHANGED');
    if (r.players[r.you]?.id !== this.club.owner) throw failure('NOT_A_MEMBER');
    if (!active(r) && r.status !== 'finished') return this.clear('约战已取消');
    const prev = this.room,
      same = prev?.code === r.code;
    if (same && (prev.seq > r.seq || prev.serverNow > r.serverNow)) return;
    this.room = r;
    const now = Date.now();
    this.synced = now;
    const fresh = r.serverNow - r.startedAt + Math.min(90, rtt * 0.5) - now;
    this.offset =
      same && Math.abs(fresh - this.offset) < 120 ? this.offset * 0.86 + fresh * 0.14 : fresh;
    this.next = now + (r.status === 'playing' ? Math.max(200, r.pollMs || 320) : 960);
    if (this.disconnected && this.a.screen === 'play') this.a.toast('连接已恢复');
    this.disconnected = false;
    if (!same) this.choice = null;
    const serial = this.serial;
    if (!same || !active(r) || force) await this.remember(active(r) ? r.code : null);
    if (this.a.disposed || serial !== this.serial) return;
    if (this.choice && r.seq >= this.choice.seq) this.choice = null;
    this.a.roomChange(r, prev, force);
    if (r.status === 'finished') this.club.next = 0;
  }
  pick(input) {
    if (this.choice || this.lag || this.room?.status !== 'playing' || this.elapsed < 0)
      return false;
    // A choice can be queued while a read is in flight.
    this.choice = { input: { ...input }, seq: Infinity };
    this.next = 0;
    return true;
  }
  paint(dt) {
    const r = this.room,
      s = this.a.session;
    if (!s?.online || r?.status !== 'playing') return;
    const elapsed = Math.min(this.elapsed, r.state.ms + 1750);
    if (s.run.state === 'playing')
      s.run.tick = Math.max(s.run.tick, Math.floor((clamp(elapsed, 0, LIMIT * 1000) * HZ) / 1000));
  }
  async poll() {
    if (!this.active || this.changing || this.polling || this.a.hidden || Date.now() < this.next)
      return;
    const { code, status, state, seq, you } = this.room;
    const token = this.serial,
      start = Date.now();
    this.polling = true;
    let sending;
    try {
      const lane = state?.lanes?.[you];
      if (
        !this.disconnected &&
        status === 'playing' &&
        this.elapsed >= 0 &&
        lane?.state === 'playing' &&
        this.choice
      ) {
        this.choice.seq = seq + 1;
        sending = { seq: seq + 1, action: { seq: seq + 1, input: this.choice.input } };
      }
      const r = sending
        ? await this.api.roomAction({ code, operation: 'actions', body: sending })
        : await this.api.getRoom({ code });
      if (token === this.serial) {
        await this.accept(r, Date.now() - start);
        if (this.choice) this.next = 0;
      }
    } catch (e) {
      if (token !== this.serial) return;
      if (credentials.has(e.code)) return this.lostIdentity(e);
      if (terminal.has(e.code)) return this.clear(errorText(e));
      this.disconnected = true;
      this.next =
        Date.now() +
        (['MATCH_CLOSED', 'ILLEGAL_ACTION', 'MATCH_STARTING', 'SEQUENCE_CONFLICT'].includes(e.code)
          ? 40
          : 750);
      if (e.code === 'ILLEGAL_ACTION' && sending?.action.input.op === 'pick') {
        this.choice = null;
        this.a.toast('变化刚开始，再选一次');
      }
    } finally {
      if (token === this.serial) this.polling = false;
    }
  }
}
