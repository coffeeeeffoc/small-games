import { createGameServices } from '../../../../platforms/competition/game-services.js';
import { GAME, invitation } from './invites.mjs';
import { COURSES } from './race.mjs';
import { VERSION, boardFor, appendInput } from './protocol.mjs';

const messages = {
  LOGIN_REQUIRED: '请重新进入游戏以连接旅历',
  INVALID_PASSWORD: '请核对房间口令',
  INVALID_INPUT: '请检查输入内容',
  INVALID_LEVEL: '请先通关前一条航线',
  ROOM_FULL: '房间已满',
  NOT_A_MEMBER: '不在这个房间中',
  MATCH_CLOSED: '本局已结束',
  INVITATION_EXPIRED: '邀请已过期或比赛已开始',
  INVITATION_NOT_FOUND: '找不到此房间，请核对房间码',
  WRONG_GAME: '这是其他游戏的房间',
  ROOM_NOT_FOUND: '房间已失效',
  ROOM_NOT_JOINABLE: '房间已关闭',
  ROOM_NOT_AVAILABLE: '房间已关闭',
  MATCH_QUEUE_ONLY: '匹配房间不能直接加入',
  INVITATION_UNAVAILABLE: '此房间暂时不能邀请旅伴',
  CHAT_RATE_LIMIT: '请间隔 3 秒再发言',
  FRIEND_LIMIT: '好友数量已达上限',
  RECIPIENT_UNAVAILABLE: '旅人已离线或不可接收消息',
  RECIPIENT_OFFLINE: '旅人已离线，可以先加好友',
  NOT_FRIENDS: '需先成为好友',
  RATE_LIMITED: '稍等片刻再试，发言需间隔 3 秒',
  SESSION_EXPIRED: '身份已过期，请重新连接',
  REFRESH_EXPIRED: '本机身份已失效，重新进入将建立新身份',
  IDENTITY_CHANGED: '旅人身份已改变，请重新进入游戏',
  SESSION_CHANGED: '身份已变化，请重新进入游戏',
  STORAGE_UNAVAILABLE: '设备没有保存旅历，请检查可用空间',
  RULE_VERSION_CHANGED: '请更新游戏后再联网',
  SERVICE_UNAVAILABLE: '暂时未连接到驿站，请稍后重试',
  GAME_UNAVAILABLE: '云端旅历暂未开放',
  LEVEL_LOCKED: '请先完成前一条航线',
  REWARD_EXPIRED: '这趟航行的补给已过期',
  ACTIVE_ROOM: '请先返回上次房间',
  GAME_CANCELLED: '这场航行已由驿站撤销',
  RUN_FINISHED: '这趟航行已结束，未产生奖励',
  RUN_CLOSED: '这趟航行已经关闭',
  RUN_NOT_FOUND: '航程记录已过期',
  ILLEGAL_ACTION: '这趟航行未通过核验',
  RUN_AHEAD_OF_TIME: '航行时钟正在校准，请稍后重试',
  GAME_DISABLED: '云端旅历暂未开放',
  RUN_EXPIRED: '本次航程核验已过期',
  SEQUENCE_CONFLICT: '数据已更新，请重新连接',
};
function friendly(reason) {
  if (!reason?.code && /[\u4e00-\u9fff]/u.test(reason?.message)) return reason;
  return Object.assign(Error(messages[reason?.code] ?? '驿站暂未受理，请刷新后重试'), {
    code: reason?.code,
  });
}
// Public operation identifiers, never used as authentication credentials.
export function requestId() {
  return (
    globalThis.crypto?.randomUUID?.() ??
    'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (k) => {
      const r = Math.floor(Math.random() * 16);
      return (k === 'x' ? r : (r & 3) | 8).toString(16);
    })
  );
}

// The shared identity client expects a synchronous read after refresh(). Keep
// the token in the host archive, with a real compare-and-set across Web tabs.
export function identityCache(storage) {
  let key,
    raw = null;
  return {
    getItem(k) {
      key = k;
      return raw;
    },
    async refresh() {
      if (key) raw = (await storage.read(key))?.value ?? null;
    },
    async compareAndSet(k, expected, value) {
      key = k;
      const prev = await storage.read(k);
      raw = prev?.value ?? null;
      if (raw !== expected) return false;
      try {
        await storage.write(k, value, prev?.version ?? null);
        raw = value;
        return true;
      } catch {
        await this.refresh();
        if (raw !== expected) return false;
        throw Object.assign(Error(), { code: 'STORAGE_UNAVAILABLE' });
      }
    },
  };
}
const invalidRoom = [
  'NOT_A_MEMBER',
  'INVITATION_NOT_FOUND',
  'ROOM_NOT_FOUND',
  'WRONG_GAME',
  'RULE_VERSION_CHANGED',
  'GAME_CANCELLED',
  'MATCH_CLOSED',
  'ROOM_NOT_AVAILABLE',
];
export const roomClosed = (e) => invalidRoom.includes(e?.code);
export const playerChanged = (e) =>
  [
    'IDENTITY_CHANGED',
    'SESSION_CHANGED',
    'REFRESH_EXPIRED',
    'LOGIN_REQUIRED',
    'IDENTITY_SCOPE_MISMATCH',
  ].includes(e?.code);
const retired = (e) =>
  [
    'RULE_VERSION_CHANGED',
    'RUN_EXPIRED',
    'RUN_NOT_FOUND',
    'ILLEGAL_ACTION',
    'RUN_CLOSED',
    'RUN_FINISHED',
    'GAME_CANCELLED',
    'SEQUENCE_CONFLICT',
    'WRONG_GAME',
  ].includes(e?.code);
const retryable = (e) =>
  ['SERVICE_UNAVAILABLE', 'SESSION_EXPIRED', 'RATE_LIMITED', 'RUN_AHEAD_OF_TIME'].includes(e?.code);
const ended = (r) => r && !['playing', 'waiting'].includes(r.status);
const codeValid = (room) => !!invitation({ game: GAME, room });
function journal(storage, authority, playerId) {
  let queue = Promise.resolve();
  const key = 'expedition/' + encodeURIComponent(authority) + '/' + playerId;
  const data = { seat: null, mail: [], order: null, run: null, seen: 0 };
  const committed = {};
  function decode(saved) {
    if (!saved) return { version: 1, playerId };
    const value = saved.value;
    if (value?.version !== 1 || value.playerId !== playerId)
      throw Error('云端回执无法识别，请更新游戏');
    return value;
  }
  async function read() {
    const value = decode(await storage.read(key));
    Object.assign(committed, value);
    if (codeValid(value.seat) || COURSES.includes(value.seat?.match)) data.seat = value.seat;
    if (Array.isArray(value.mail)) data.mail = value.mail.slice(-300);
    data.order = value.order ?? null;
    data.run = value.run ?? null;
    data.seen = value.seen || 0;
  }
  // Different tabs can mark mail and learn controls while a race is running.
  // Rebase only the changed field. A competing order or run must never be
  // overwritten or cleared using the other tab's version.
  function write(field) {
    const local = JSON.parse(JSON.stringify(data[field]));
    const op = queue.then(async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        const saved = await storage.read(key);
        const latest = decode(saved);
        let next = local;
        if (field === 'mail') next = [...new Set([...(latest.mail || []), ...local])].slice(-300);
        else if (field === 'seen') next = local ? (latest.seen || 0) | local : 0;
        else if (
          latest[field] != null &&
          JSON.stringify(latest[field]) !== JSON.stringify(committed[field]) &&
          JSON.stringify(latest[field]) !== JSON.stringify(local)
        )
          throw Error('另一窗口有未确认的回执，请先完成该操作');
        try {
          await storage.write(key, { ...latest, [field]: next }, saved?.version ?? null);
          committed[field] = next;
          return;
        } catch {
          if (attempt === 2) throw Error('本机无法保存回执，请检查可用空间');
        }
      }
    });
    queue = op.catch(() => {});
    return op;
  }
  return { data, read, write, flush: () => queue };
}

export async function openClub({ storage, sdk, time, change, notice, services }) {
  const api =
    services ??
    createGameServices({
      gameId: GAME,
      ruleVersion: VERSION,
      storage: sdk || identityCache(storage),
    });
  api.savedOwner(); // Warm the IndexedDB mirror key before session refresh.
  let playerId;
  try {
    ({ playerId } = await api.session());
  } catch (e) {
    throw friendly(e);
  }
  const record = journal(storage, api.authority, playerId);
  await record.read();
  const { data, write } = record;
  let closed = false,
    walletVersion = 0,
    roomVersion = 0,
    mailVersion = 0,
    serverClock = 0;
  let changing, confirming, fetching, orderBusy, attach;
  const net = {
    playerId,
    wallet: null,
    mail: null,
    seat: null,
    rooms: [],
    fault: '',
    now: () => Date.now() + serverClock,
    get pending() {
      return !!(data.order || data.run);
    },
    get returning() {
      return !!data.seat && !net.seat;
    },
    detach() {
      ++roomVersion;
      attach?.stop();
      attach = null;
      net.seat = null;
      change();
    },
    get seen() {
      return data.seen;
    },
    remember(mask) {
      data.seen = mask;
      void write('seen').catch((e) => notice(e.message));
    },
    get unread() {
      return (
        !!net.mail &&
        (net.mail.incoming.length > 0 ||
          net.mail.inbox.some((m) => net.unseen(m)) ||
          net.mail.announcements.some((m) => net.unseen(m, true) || net.claimable(m)))
      );
    },
    get locked() {
      return changing || fetching || confirming || orderBusy;
    },
    unseen(m, admin = false) {
      return (
        (admin || m.playerId !== playerId) && !data.mail.includes((admin ? 'a/' : 'm/') + m.id)
      );
    },
    mark(m, admin = false) {
      if (!net.unseen(m, admin)) return;
      data.mail = [...data.mail.slice(-299), (admin ? 'a/' : 'm/') + m.id];
      change();
      void write('mail').catch((e) => notice(e.message));
    },
    claimable(m) {
      return (
        m.coins > 0 &&
        net.now() < m.compensation?.claimUntil &&
        !net.wallet.receipts.includes('bulletin:' + m.id)
      );
    },
    messages: refreshMail,
    refreshWallet,
    recover: retryReceipts,
    order,
    rename,
    friend,
    send,
    list,
    board,
    create: (input) =>
      roomChange(async () => {
        await checkVersion();
        return api.createRoom(input);
      }),
    join: (code, password) =>
      roomChange(async () => {
        await checkVersion();
        return api.joinRoom({ code, password });
      }),
    match: (mode) => roomChange(() => requestMatch(mode)),
    ready: (ready) =>
      roomChange(
        () => api.roomAction({ code: net.seat.code, operation: 'ready', body: { ready } }),
        true,
      ),
    leave,
    rematch,
    refreshRoom,
    forget,
    session: () => playerId,
    start,
    settle,
    cancel,
    get driver() {
      return attach;
    },
    set driver(value) {
      attach = value;
    },
    get roomStamp() {
      return roomVersion;
    },
    get syncedAt() {
      return net.seat?.arrived ?? time();
    },
    async sync(code, body) {
      if (changing || closed || net.seat?.code !== code) return null;
      const v = roomVersion;
      const r = await safe(() =>
        body ? api.roomAction({ code, operation: 'actions', body }) : api.getRoom({ code }),
      );
      if (v !== roomVersion || code !== net.seat?.code || closed) return null;
      return adopt(r);
    },
    async close() {
      closed = true;
      attach?.stop();
      await record.flush();
    },
  };
  async function safe(fn) {
    if (closed) throw Error('航程已关闭');
    try {
      if ((await api.session()).playerId !== playerId)
        throw Object.assign(Error(), { code: 'IDENTITY_CHANGED' });
      const result = await fn();
      if (closed || api.savedOwner()?.playerId !== playerId)
        throw Object.assign(Error(), { code: 'IDENTITY_CHANGED' });
      return result;
    } catch (e) {
      throw friendly(e);
    }
  }
  const call = (op, input) => safe(() => api.club(op, input, playerId));
  async function refreshMail() {
    const ticket = ++mailVersion;
    const box = await call('lobby');
    if (mailVersion !== ticket || box.me.id !== playerId) return;
    net.mail = box;
    change();
  }
  function acceptWallet(result) {
    ++walletVersion;
    serverClock = result.serverNow - Date.now();
    net.wallet = result.wallet;
    net.prize = result.prize;
    change();
  }
  async function refreshWallet() {
    const ticket = ++walletVersion;
    const state = await call('wallet');
    if (ticket === walletVersion) acceptWallet(state);
  }
  async function commitOrder() {
    const cmd = data.order;
    let result;
    try {
      result = await call('wallet', cmd);
    } catch (e) {
      if (!retryable(e) && !playerChanged(e) && e.code) {
        data.order = null;
        await write('order').catch((err) => notice(err.message));
      }
      throw e;
    }
    acceptWallet(result);
    data.order = null;
    await write('order').catch((err) => notice(err.message));
    return result.message;
  }
  async function order(action, id = '') {
    if (orderBusy) throw Error('上一份回执正在路上');
    orderBusy = true;
    try {
      if (data.order) {
        const prev = await commitOrder();
        return '上次操作已确认 · ' + prev;
      }
      data.order = { action, id, requestId: requestId() };
      try {
        await write('order');
      } catch (e) {
        data.order = null;
        throw e;
      }
      return await commitOrder();
    } finally {
      orderBusy = false;
    }
  }
  async function rename(nickname) {
    await safe(() => api.updateProfile({ nickname }));
    await refreshMail();
    return '已更换昵称';
  }
  async function friend(action, id) {
    await call('friends', { action, playerId: id });
    await refreshMail();
    return {
      request: '已发出好友申请',
      accept: '已结为旅伴',
      decline: '已婉拒',
      withdraw: '已撤回申请',
      remove: '已解除好友关系',
    }[action];
  }
  async function send(text, extra = {}) {
    await call('messages', { text, ...extra, requestId: requestId() });
    await refreshMail();
  }
  async function checkVersion() {
    const { versions } = await api.metadata();
    if (versions?.multiplayer !== VERSION) throw friendly({ code: 'RULE_VERSION_CHANGED' });
  }
  async function list() {
    net.rooms = (await safe(() => api.listRooms())).rooms.filter((r) => r.version === VERSION);
    change();
  }
  async function board(input) {
    if (input.board !== 'endless') return call('rankings', input);
    const result = await safe(() => api.leaderboard({ boardId: 'endless' }));
    const row = (r) => ({
      rank: r.rank,
      name: r.nickname || r.name,
      value: r.score,
      time: r.secondary,
    });
    return { entries: result.top.map(row), me: result.me ? row(result.me) : null };
  }
  async function adopt(room) {
    if (room.version !== VERSION) throw friendly({ code: 'RULE_VERSION_CHANGED' });
    if (room.game !== GAME || room.players[room.you]?.id !== playerId)
      throw friendly({ code: 'NOT_A_MEMBER' });
    ++roomVersion;
    room.arrived = time();
    net.seat = room;
    net.fault = '';
    if (data.seat !== room.code) {
      data.seat = room.code;
      await write('seat').catch((e) => notice(e.message));
    }
    change();
    return room;
  }
  async function roomChange(fn, continuation = false) {
    if (net.returning) throw Error('先从竞逐页面恢复上次房间');
    if (changing || (!continuation && net.seat && !ended(net.seat)))
      throw Error('请先返回已有房间或退出');
    changing = true;
    ++roomVersion;
    try {
      return await adopt(await safe(fn));
    } finally {
      changing = false;
    }
  }
  async function requestMatch(mode) {
    if (!COURSES.includes(mode)) throw Error('请选择竞逐航线');
    // Persist intent before the server can pair another player. Recovery is
    // read-only: it cannot start a new match if this queue already expired.
    net.detach();
    data.seat = { match: mode };
    try {
      await write('seat');
    } catch (e) {
      data.seat = null;
      throw e;
    }
    try {
      return await api.match({ mode });
    } catch (e) {
      if (retryable(e) || !e.code) {
        try {
          return await api.match({ mode, recover: true });
        } catch (check) {
          if (!roomClosed(check)) throw Error('匹配尚未确认，请回竞逐页恢复房间');
        }
      }
      await forget();
      throw e;
    }
  }
  async function refreshRoom() {
    const code = data.seat;
    if (!code || changing || fetching || attach) return;
    const v = roomVersion;
    fetching = true;
    try {
      const r = await safe(() =>
        typeof code === 'object'
          ? api.match({ mode: code.match, recover: true })
          : api.getRoom({ code }),
      );
      if (v === roomVersion && data.seat === code) return await adopt(r);
    } catch (e) {
      if (v !== roomVersion) return;
      if (roomClosed(e)) {
        await forget();
        if (typeof code === 'object') e.message = '匹配已结束，可重新匹配';
      }
      net.fault = e.message;
      change();
      throw e;
    } finally {
      fetching = false;
    }
  }
  async function forget() {
    data.seat = null;
    net.detach();
    await write('seat').catch((e) => notice(e.message));
  }
  async function leave() {
    if (changing) return;
    changing = true;
    ++roomVersion;
    const code = data.seat;
    try {
      if (typeof code === 'object' && code?.match) throw Error('请先恢复匹配，再取消或退出');
      if (code && !ended(net.seat)) {
        try {
          await safe(() => api.roomAction({ code, operation: 'leave' }));
        } catch (e) {
          if (!roomClosed(e)) throw e;
        }
      }
      await forget();
    } finally {
      changing = false;
    }
  }
  async function rematch(password) {
    return roomChange(async () => {
      const old = net.seat;
      if (old.quickMatch) return requestMatch(old.mode);
      await checkVersion();
      const room = await api.roomAction({ code: old.code, operation: 'rematch' });
      if (!codeValid(room.rematch)) throw Error('未能建立下一程');
      return api.joinRoom({ code: room.rematch, password });
    }, true);
  }
  // Compact exact 120 Hz input batches. Finished batches are retained until
  // acknowledged and sent with identical sequence numbers after a disconnect.
  async function start(route, fair) {
    if ((net.seat && !ended(net.seat)) || net.returning)
      throw Error('请先从竞逐页返回上次房间或退出');
    await retryReceipts();
    const init = await safe(() => api.startRun({ playerId, ...boardFor(route, fair) }));
    const log = { runId: init.id, seq: 0, batches: [], ticks: 0 };
    let inflight = false,
      done = false,
      lastTry = -Infinity;
    async function stream() {
      if (inflight || done || log.batches.length < 2 || time() - lastTry < 2000) return;
      lastTry = time();
      inflight = true;
      try {
        const seq = log.seq + 1;
        await safe(() => api.appendFrames({ runId: init.id, seq, frames: log.batches[0] }));
        if (!done) {
          log.seq = seq;
          log.batches.shift();
        }
      } catch {
        /* the exact same batch will be retried at settlement */
      } finally {
        inflight = false;
      }
    }
    function input(cmd, ticks) {
      if (done) return;
      if (
        !log.batches.length ||
        log.ticks + ticks > 1200 ||
        log.batches[log.batches.length - 1].length >= 540
      ) {
        log.batches.push([]);
        log.ticks = 0;
      }
      appendInput(log.batches[log.batches.length - 1], cmd, ticks);
      log.ticks += ticks;
      if (log.batches.length > 1) void stream();
    }
    return {
      seed: init.seed,
      stats: init.stats,
      fair,
      input,
      runId: init.id,
      log,
      stop() {
        done = true;
      },
    };
  }
  async function cancel(ticket) {
    if (!ticket) return;
    ticket.stop();
    await safe(() => api.cancelRun({ runId: ticket.runId, playerId })).catch(() => {});
    api.discardRun?.(ticket.runId);
  }
  async function complete(log) {
    const { runId } = log;
    try {
      const info = await safe(() => api.getRun({ runId, playerId }));
      if (info.status === 'finished' && !info.settlement) throw friendly({ code: 'RUN_FINISHED' });
      let result = info.settlement;
      if (!result) {
        let seq = log.seq;
        for (const frames of log.batches) {
          seq++;
          await safe(() => api.appendFrames({ runId, seq, frames }));
        }
        result = await safe(() => api.finishRun({ runId, seq }));
      }
      await refreshWallet().catch(() => notice('成绩已确认，可在竞逐页刷新旅历'));
      data.run = null;
      await write('run').catch((e) => notice(e.message));
      api.discardRun?.(runId);
      return result;
    } catch (e) {
      if (retired(e)) {
        data.run = null;
        await write('run').catch((err) => notice(err.message));
        api.discardRun?.(runId);
        e.retired = true;
      }
      throw e;
    }
  }
  function verify() {
    if (!confirming)
      confirming = complete(data.run).finally(() => {
        confirming = null;
      });
    return confirming;
  }
  async function settle(ticket) {
    ticket.stop();
    data.run = ticket.log;
    // Never suppress a valid server settlement just because the recovery
    // copy did not fit on this device. Keep the live log for a retry.
    await write('run').catch(() => notice('本机未保存航程，确认前请保持此窗口开启'));
    return verify();
  }
  async function retryReceipts() {
    if (data.order && !orderBusy) {
      orderBusy = true;
      try {
        notice('上次操作 · ' + (await commitOrder()));
      } finally {
        orderBusy = false;
      }
    }
    if (data.run) {
      try {
        return await verify();
      } catch (e) {
        if (!e.retired) throw e;
        notice(e.message + ' · 可重新出发');
      }
    }
  }
  await Promise.all([refreshWallet(), refreshMail()]);
  await retryReceipts().catch((e) => notice(e.message));
  if (data.seat) await refreshRoom().catch((e) => notice(e.message));
  return net;
}
