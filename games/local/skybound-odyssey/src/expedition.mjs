import { openClub } from './cloud.mjs';
import { roomsUI, activeRoom, askLeave } from './ui/rooms.mjs';
import { GAME } from './invites.mjs';

// Opening the home screen must not wait through several eight-second SDK
// timeouts. A late receipt may finish in storage but cannot replace the
// selected journal while someone is already playing on this device.
export async function timely(task, ms, late) {
  let timeout;
  try {
    return await Promise.race([
      task,
      new Promise((resolve) => {
        timeout = setTimeout(() => {
          resolve(null);
          if (late) void task.then(late).catch(() => {});
        }, ms);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

export function expedition({
  prefs,
  storage,
  sdk,
  dev,
  time,
  save,
  notice,
  change,
  showRoom,
  launchRoom,
  page,
  isVisible,
}) {
  const config = globalThis.__COMPETITION_CONFIG__;
  const enabled = !dev && !!config?.competitionEnabled && config.game === GAME;
  let club,
    pending,
    closed = false,
    launching = false,
    clock,
    refreshing = false;
  let lastRoom = -Infinity,
    lastMail = -Infinity,
    lastWallet = -Infinity;
  const journal = () => page()?.journal;
  const connect = async (id, initial = false) => {
    if (!enabled || closed) return;
    if (!club) {
      pending ??= openClub({ storage, sdk, time, change, notice }).finally(() => {
        pending = null;
      });
      const opened = initial ? await timely(pending, 2700) : await pending;
      if (!opened) throw Error('云端连接超时');
      if (closed) {
        await opened.close();
        return;
      }
      club = opened;
      lastMail = lastWallet = time();
      if (activeRoom(club.seat)) await showRoom();
    } else {
      await club.recover();
      await Promise.all([club.messages(), club.refreshWallet(), club.refreshRoom()]);
      if (!id) journal()?.notify('旅历已更新');
    }
    change();
    if (id && id !== 'match' && !activeRoom(club.seat)) journal()?.go(id);
    if (id === 'match') journal()?.notify('已连接，请点随机匹配');
    tick();
  };
  function visit(id, s) {
    if (!club) return;
    if (id === 'rankings') void roomsUI.refreshBoard(journal(), s);
    if (id === 'rooms')
      void club.list().catch((e) => {
        s.error = e.message;
        change();
      });
    if (['race', 'lobby', 'people', 'inbox'].includes(id)) lastMail = -Infinity;
    if (['shop', 'tasks', 'wheel', 'profile'].includes(id)) lastWallet = -Infinity;
    tick();
  }
  async function sync() {
    if (!club || refreshing || !isVisible() || club.driver || closed) return;
    const active = journal()?.active;
    const social = [
      'race',
      'lobby',
      'inbox',
      'people',
      'room',
      'rooms',
      'message',
      'contact',
    ].includes(active);
    const now = time();
    if (now - lastMail < (social ? 4200 : 36000) && now - lastWallet < 60000) return;
    refreshing = true;
    try {
      if (now - lastMail >= (social ? 4200 : 36000)) {
        lastMail = now;
        await club.messages();
      }
      if (!club.locked && now - lastWallet >= 60000) {
        lastWallet = now;
        await club.refreshWallet();
      }
    } catch (e) {
      if (social) journal()?.notify(e.message);
    } finally {
      refreshing = false;
    }
  }
  function tick() {
    if (!club || closed || !isVisible() || launching || club.driver) return;
    const r = club.seat;
    if (r?.status === 'playing') {
      launching = true;
      void Promise.resolve(launchRoom(r))
        .catch((e) => notice(e.message))
        .finally(() => {
          launching = false;
        });
      return;
    }
    const at = time();
    if (
      r &&
      (r.status === 'waiting' || (!r.quickMatch && !r.rematch && journal()?.active === 'room')) &&
      at - lastRoom > (r.status === 'waiting' ? 750 : 3000)
    ) {
      lastRoom = at;
      void club
        .refreshRoom()
        .then((next) => {
          if (next?.status === 'playing') tick();
        })
        .catch(() => {});
    }
    void sync();
  }
  async function init() {
    if (!enabled) return;
    clock ??= setInterval(tick, 285);
    try {
      await connect(null, true);
    } catch {
      notice('云端暂未连接 · 正在使用本机旅历，可到竞逐重连');
    }
  }
  async function begin(route, fair = false) {
    const owner = club;
    let ticket;
    try {
      ticket = await timely(owner.start(route, fair), 2200, (t) => owner.cancel(t));
    } catch (e) {
      if (e.code !== 'SERVICE_UNAVAILABLE' || fair) throw e;
    }
    if (!ticket && fair) throw Error('公平挑战需联网，请稍后再试');
    return ticket;
  }
  function bind(host) {
    return Object.defineProperties(host, {
      wallet: { get: () => club?.wallet ?? prefs.wallet },
      playerId: { get: () => club?.playerId },
      nickname: { get: () => club?.mail?.me.name ?? prefs.nickname },
      completed: { get: () => club?.wallet.clears ?? prefs.completed },
      number: { get: () => club?.mail?.me.publicId ?? '本机 ' + prefs.localId },
      now: { value: () => club?.now() ?? Date.now() },
      networkEnabled: { value: enabled },
      club: { get: () => club },
      purchase: { get: () => club?.order },
      connect: { value: connect },
      beforeBack: { value: (id) => id === 'room' && askLeave(journal()) },
      visit: { value: visit },
      resetTutorial: {
        value: () => {
          if (club) club.remember(0);
          else prefs.seen = 0;
          void save();
        },
      },
      prefs: { value: prefs },
      save: { value: save },
      time: { value: time },
      asyncRename: {
        value: async (name) => {
          if (!name || /[\u0000-\u001f]/u.test(name)) return '请填写昵称';
          if (club) return club.rename(name);
          prefs.nickname = name;
          return (await save()) ? '已更换昵称' : '已更换昵称 · 仅本次有效';
        },
      },
    });
  }
  async function close() {
    closed = true;
    clearInterval(clock);
    await club?.close();
  }
  return {
    bind,
    tick,
    init,
    close,
    connect,
    begin,
    get club() {
      return club;
    },
    get enabled() {
      return enabled;
    },
    get seen() {
      return club?.seen ?? prefs.seen;
    },
    learn(mask) {
      if (club) club.remember(mask);
      else {
        prefs.seen = mask;
        void save();
      }
    },
  };
}
