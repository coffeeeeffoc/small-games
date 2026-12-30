import { createCreatorAdBridge } from '../../../../packages/native-game-shell/src/creator-ads.ts';
import { createDevSession } from '../../../../platforms/dev-tools/session.mjs';
import { expedition } from '../src/expedition.mjs';
import { GAME, inviteQuery, invitation } from '../src/invites.mjs';
import { activeRoom } from '../src/ui/rooms.mjs';
import { createJournal } from '../src/ui/journal.mjs';
import { loadPaintings } from '../src/ui/painting.mjs';
import { createSupplies } from '../src/supplies.mjs';
import { openArchive, finish } from '../src/archive.mjs';
import { advance, newRun, takeControl } from '../src/flight.mjs';
import { localRace, standing, updateRace } from '../src/race.mjs';
import { attributes, wearing, freshWallet, HEROES } from '../src/progression.mjs';
import { ROUTES, wingAt } from '../src/content.mjs';
import { onlineRace } from '../src/online-race.mjs';
import { lesson, laboratory, testStats, TUNING, toggleOption } from '../src/tutorial.mjs';
import { surface, now } from './surface.mjs';
import { nativeArchive, resources, softKeyboard } from './resources.mjs';
import { renderMenu } from './hud.mjs';
import { inputs } from './input.mjs';
import { music } from './audio.mjs';

export async function start(sdk, config, globals) {
  if (!sdk) throw Error('缺少小游戏平台');
  const dev = config.buildType === 'development';
  const session = dev
    ? createDevSession({ ...globals, console: globalThis.console }, true, TUNING)
    : null;
  globalThis.__COMPETITION_CONFIG__ = {
    game: GAME,
    appId: config.appId,
    platform: config.platform,
    apiUrl: config.apiUrl,
    competitionEnabled: config.backend,
  };
  const port = createCreatorAdBridge(
    { platform: config.platform, adsEnabled: !dev && config.adsEnabled, adUnitId: config.adUnitId },
    globals,
  );
  const load = resources(sdk, config);
  const display = surface(sdk, load.image, config.platform === 'bilibili' ? globalThis.__biliGameCanvas : undefined);
  const { world } = display;
  const host = nativeArchive(sdk);
  const animation =
    sdk.requestAnimationFrame?.bind(sdk) ??
    globalThis.requestAnimationFrame?.bind(globalThis) ??
    ((fn) => setTimeout(fn, 16));
  const cancel =
    sdk.cancelAnimationFrame?.bind(sdk) ??
    globalThis.cancelAnimationFrame?.bind(globalThis) ??
    clearTimeout;
  let frame,
    disposed = false,
    hidden = false,
    state = 'loading',
    run,
    hot = [],
    pressed = '',
    dirty = true,
    last = 0,
    drawAt = -Infinity;
  let help = '',
    helpStep = 0,
    helpAt = 0,
    effect = '',
    until = 0,
    confirmLeave = false,
    liveMenu = false,
    logIndex = 0;
  let entry = sdk.getLaunchOptionsSync?.().query,
    toast = '',
    expires = 0,
    returnTo = 'home',
    error = '',
    loading = '风起，云海正在铺开…';
  let art = {},
    beforeSettings = 'home',
    busy = false,
    drawn = 0,
    initializing = false,
    fallEnd = 0;
  const change = () => {
    dirty = true;
  };
  function notify(text) {
    toast = text;
    expires = now() + 2900;
    change();
  }
  const archive = await openArchive(host, notify, false, dev ? 'lab' : 'progress');
  const prefs = archive.progress;
  if (!prefs.localId) {
    prefs.localId = Array.from({ length: 10 }, () => Math.floor(Math.random() * 16).toString(16))
      .join('')
      .toUpperCase();
    await archive.save();
  }
  const audio = music(sdk, prefs);
  const keyboard = softKeyboard(sdk, change);
  const trip = expedition({
    prefs,
    storage: host.storage,
    sdk,
    dev,
    save: archive.save,
    time: now,
    notice: notify,
    change,
    showRoom: () => {
      if (state !== 'loading') open('room');
    },
    isVisible: () => !hidden && !disposed && !['loading', 'play', 'pause'].includes(state),
    launchRoom: (r) => launch(r.mode, { duel: true }),
    page: () => ({ journal }),
  });
  const supplies = createSupplies({
    port: () => port,
    trip,
    prefs,
    save: archive.save,
    current: () => run,
    visible: () => !hidden && !disposed && state === 'result',
    dev,
  });
  const wallet = () => trip.club?.wallet ?? prefs.wallet;
  const style = () => wearing(wallet(), trip.club?.now() ?? Date.now());
  async function share(item) {
    const query = inviteQuery(item);
    if (sdk.shareAppMessage) {
      sdk.shareAppMessage({
        title: item.room ? '无界滑行 · 和我一起飞越云海' : '无界滑行 · 一起挑战这条航线',
        query,
        fail: () => journal.notify('未能分享，请稍后重试'),
      });
    } else if (sdk.setClipboardData) {
      sdk.setClipboardData({
        data: item.room || query,
        success: () => journal.notify(item.room ? '已复制房间码' : '已复制航线信息'),
        fail: () => journal.notify('未能复制'),
      });
    } else journal.notify('当前平台无法分享，可告诉好友房间码');
  }
  const lodge = trip.bind({
    close: () => show(returnTo),
    ask: keyboard.ask,
    share,
    async rename() {
      const input = await keyboard.ask('旅人的名字', lodge.nickname, 16);
      if (input !== null) journal.notify(await lodge.asyncRename(input));
    },
    fly: (route, fair) => launch(route, { fair }),
    trial: (hero) => launch('snowline', { trial: hero, seed: 1049, practice: true }),
    race: (route, mode, level) => launch(route, { race: { mode, level } }),
    update: change,
    change,
    tap: audio.tap,
    play: audio.sample,
  });
  const journal = createJournal(lodge);
  function open(id, data) {
    if (state !== 'lodge') returnTo = ['settings', 'pause'].includes(state) ? state : 'home';
    show('lodge');
    journal.open(id, data);
  }
  function show(next) {
    if (next === 'settings' && state !== 'lodge') beforeSettings = state;
    if (next === 'home') run = null;
    state = next;
    liveMenu = confirmLeave = false;
    pressed = toast = '';
    hot = [];
    control.reset();
    change();
  }
  function home() {
    if (supplies.busy) return;
    if (run?.attempt && !run.settled) void trip.club.cancel(run.attempt);
    if (run?.live && run.race.done && !run.race.interrupted)
      void trip.club.forget().catch((e) => notify(e.message));
    const trial = run?.trial;
    audio.pause();
    show('home');
    if (trial) open('heroes', { index: HEROES.findIndex((h) => h.id === trial) });
  }
  function back() {
    if (keyboard.request) return keyboard.end();
    if (state === 'result' && run?.reviewBonus) {
      run.reviewBonus = false;
      change();
      return;
    }
    if (state === 'settings') show(beforeSettings);
    else if (state === 'lodge') journal.back();
    else if (state === 'play' || state === 'pause') pause();
    else if (state !== 'loading') home();
  }
  function pause() {
    if (state === 'play' && run.live) {
      liveMenu = !liveMenu;
      confirmLeave = false;
      control.reset();
      change();
      return;
    }
    if (state === 'play' && run.status === 'playing') {
      audio.pause();
      show('pause');
    } else if (state === 'pause' && !hidden) {
      show('play');
      last = now();
      audio.start();
    }
  }
  async function leave() {
    if (!confirmLeave) {
      confirmLeave = true;
      change();
      return;
    }
    await trip.club.leave();
    home();
  }
  async function launch(route = 'dream', options = {}) {
    if (state === 'play' || state === 'loading' || disposed || supplies.busy) return;
    const { club } = trip;
    if (!options.duel && activeRoom(club?.seat)) return open('room');
    const previous = state;
    loading = '下一程，风正好…';
    show('loading');
    let live,
      attempt,
      offline = false;
    try {
      if (options.duel) live = onlineRace(club, now);
      else if (club && !options.race && !options.practice && !options.watch) {
        attempt = await trip.begin(route, !!options.fair);
        offline = !attempt;
      }
      const loadout = options.trial ? freshWallet() : wallet();
      if (options.trial) loadout.equipped.英雄 = options.trial;
      const tuning = dev
        ? Object.fromEntries(session.definitions.map((d) => [d.id, session.get(d.id)]))
        : null;
      const seed = attempt?.seed ?? options.seed ?? Math.floor(Math.random() * 2147483647);
      const stats = options.watch
        ? undefined
        : (attempt?.stats ?? testStats(attributes(loadout), options.trial ? null : tuning));
      const race = options.race;
      const next =
        live?.run ??
        (race
          ? localRace(route, seed, race.mode, race.level, race.first)
          : newRun(route, seed, {
              stats,
              ...options,
              practice:
                offline || !!options.practice || (!!tuning && Object.values(tuning).some(Boolean)),
            }));
      next.offline = offline;
      next.attempt = attempt;
      next.live = live;
      next.trial = options.trial;
      next.style = style();
      await world.prepare(next.key);
      if (disposed) {
        live?.stop();
        if (attempt) void club.cancel(attempt);
        return;
      }
      if (run?.attempt && !run.settled) void club.cancel(run.attempt);
      run = next;
      world.start(run);
      help = effect = '';
      helpStep = fallEnd = 0;
      if (prefs.tilt) control.motion(true);
      show('play');
      last = now();
      if (hidden && !live) pause();
      else if (!hidden) audio.start();
      if (dev) console.info('试飞', route, run.key, run.stats.hero);
    } catch (e) {
      live?.stop();
      if (attempt) void club.cancel(attempt);
      show(previous === 'pause' ? 'pause' : 'home');
      notify(e.message);
      if (dev) console.warn(e);
    }
  }
  function retry() {
    if (run.live) return open(run.race.interrupted ? 'race' : 'room');
    if (run.watch && state === 'result') return launch('dream');
    const { race } = run;
    return launch(run.route.id, {
      seed: run.seed,
      trial: run.trial,
      fair: run.attempt?.fair,
      watch: run.watch,
      practice: run.practice && !run.offline,
      scene: run.scene,
      race: race
        ? {
            mode: race.mode,
            level: race.level,
            first:
              race.mode === 'relay' && !race.first && state === 'result'
                ? standing(run)
                : race.first && state === 'pause'
                  ? race.first
                  : null,
          }
        : undefined,
    });
  }
  function toggle(key) {
    if (key === 'tilt' && !control.motion(!prefs.tilt)) return;
    toggleOption(prefs, key);
    if (key === 'tilt' && prefs.tilt) control.calibrate();
    if (key === 'motion' && prefs.motion) vibrate(false);
    audio.update();
    void archive.save();
    change();
  }
  function vibrate(heavy) {
    if (!prefs.motion) return;
    try {
      sdk.vibrateShort?.({ type: heavy ? 'heavy' : 'light' });
    } catch {}
  }
  const control = inputs(sdk, {
    prefs,
    layout: () => display.metrics,
    hot: () => hot,
    notify,
    isPlay: () => state === 'play',
    hold(id) {
      pressed = id;
      if (state === 'lodge') journal.hold(id);
      change();
    },
    async press(b) {
      if (busy || hidden || keyboard.request) return;
      try {
        if (state === 'lodge') return await journal.activate(b.id);
        busy = true;
        audio.tap();
        await b.act();
      } catch (e) {
        notify(e.message);
      } finally {
        busy = false;
        change();
      }
    },
    takeOver() {
      if (run.watch) {
        takeControl(run);
        notify('已接管 · 本次不记成绩');
      }
    },
  });
  function step(t, dt) {
    if (fallEnd) {
      if (t >= fallEnd) show('result');
      return;
    }
    const input = control.read();
    if (run.live) run.live.tick(input, dt);
    else advance(run, input, dt, run.attempt?.input);
    updateRace(run);
    if (!run.practice && run.clearedGaps && !(trip.seen & 16)) trip.learn(trip.seen | 16);
    const tip = lesson(run, input, trip.seen, prefs.tilt);
    help = tip?.[1] || '';
    if (tip) {
      if (helpStep !== tip[0]) {
        helpStep = tip[0];
        helpAt = run.time;
      }
      if (tip[2] || (tip[0] !== 16 && run.time - helpAt > 3.75)) trip.learn(trip.seen | tip[0]);
    }
    for (const e of run.events) {
      if (dev && e.type !== 'star')
        console.info('试飞', Math.floor(e.d) + ' m', e.type, e.value || '');
      if (['hit', 'land', 'rush', 'ring'].includes(e.type)) vibrate(e.type === 'hit');
      let msg =
        e.type === 'hit'
          ? '−' + e.amount + '　' + e.value
          : ['skill', 'revive', 'tired'].includes(e.type)
            ? e.value
            : null;
      if (e.type === 'cross' && !run.race) msg = '越过云隙 +55';
      if (e.type === 'ring') msg = '穿环 +120';
      if (e.type === 'rush') msg = '追风 ×' + e.value;
      if (e.type === 'skim') msg = '擦身 +75';
      if (msg && !run.watch) {
        effect = msg;
        until = t + 940;
        change();
      }
      if (['lift', 'jump', 'cross', 'landscape'].includes(e.type)) change();
    }
    audio.step(run, wingAt(run, run.d));
    if (run.status !== 'playing' && (!run.live || run.race.done)) {
      if (!run.settled) {
        if (run.attempt) {
          run.settled = run.confirming = true;
          const current = run;
          void trip.club
            .settle(run.attempt)
            .then((result) => {
              current.gain = result.gain;
              current.ranked = result.accepted;
            })
            .catch((e) => {
              current.outstanding = e.message;
              current.retired = e.retired;
            })
            .finally(() => {
              current.confirming = false;
              change();
            });
        } else if (finish(prefs, run)) void archive.save();
        run.settled = true;
        audio.finish();
        fallEnd = t + (run.falling && !prefs.reduced ? 590 : 0);
      }
      if (t >= fallEnd) show('result');
    }
  }
  const actions = {
    show,
    back,
    pause,
    retry,
    launch,
    home,
    open,
    toggle,
    leave,
    journal,
    supplies,
    dev: session,
    prefs,
    flip: (i) => {
      logIndex += i;
    },
    calibrate: control.calibrate,
    skip: () => trip.learn(63),
    reboot: boot,
    lab: () => {
      laboratory(prefs);
      void archive.save();
      open('hub');
    },
    async bonus() {
      run.reviewBonus = false;
      change();
      const text = await supplies.watch(run);
      if (text) notify(text);
    },
  };
  function loop() {
    if (disposed || hidden) return;
    const t = now(),
      dt = Math.max(0, Math.min(0.1, (t - last) * 0.001));
    last = t;
    try {
      if (state === 'play') step(t, dt);
      const play = state === 'play';
      if (play) {
        world.draw(dt, prefs.reduced, fallEnd ? Math.max(0, (590 + t - fallEnd) * 0.001) : 0);
        drawn++;
      }
      const update = dirty || t - drawAt >= (play ? 33 : prefs.reduced ? 175 : 50);
      if (update) {
        drawAt = t;
        dirty = false;
        display.clear();
        hot = renderMenu(display.ctx, art, display.metrics, {
          ...actions,
          run,
          help,
          liveMenu,
          confirmLeave,
          logIndex,
          state,
          time: t,
          pressed,
          input: keyboard.request,
          loading,
          error,
          wallet: wallet(),
          style: style(),
          club: trip.club,
          effect: t < until ? effect : '',
          toast: t < expires ? toast : '',
        });
      }
      if (update || play) display.present(play, update);
    } catch (e) {
      console.error('Skybound render', e?.message);
      audio.pause();
      state = 'loading';
      error = '画卷暂时中断，请重新进入';
      dirty = true;
    }
    frame = animation(loop);
  }
  function invitationAtHome() {
    if (state !== 'home' || !entry) return;
    const item = invitation(entry);
    entry = null;
    if (item?.room) open('invite', { code: item.room });
    if (item?.route) open('records', { index: ROUTES.findIndex((r) => r.id === item.route) });
  }
  const cleanup = [];
  function listen(name, fn) {
    sdk['on' + name]?.(fn);
    cleanup.push(() => sdk['off' + name]?.(fn));
  }
  listen('Hide', () => {
    hidden = true;
    cancel(frame);
    keyboard.end();
    control.reset();
    control.motion(false);
    if (state === 'play' && !run.live) pause();
    audio.pause();
  });
  listen('Show', (e) => {
    const was = hidden;
    hidden = false;
    if (e?.query && invitation(e.query)) entry = e.query;
    if (was) {
      if (prefs.tilt) control.motion(true);
      if (state === 'play') audio.start();
      supplies.show();
      display.resize();
      change();
      last = now();
      frame = animation(loop);
    }
    if (trip.club) void trip.club.refreshRoom().catch(() => {});
    trip.tick();
    invitationAtHome();
  });
  listen('WindowResize', () => {
    display.resize();
    control.reset();
    change();
  });
  listen('BackPress', back);
  try {
    sdk.showShareMenu?.({ menus: ['shareAppMessage'] });
    listen('ShareAppMessage', () => {
      const seat = trip.club?.seat;
      const target =
        seat?.status === 'waiting' && !seat.quickMatch
          ? { room: seat.code }
          : { route: run?.route.id || 'dream' };
      return { title: '无界滑行 · 云海同行', query: inviteQuery(target) };
    });
  } catch {}
  async function dispose() {
    if (disposed) return;
    disposed = true;
    cancel(frame);
    supplies.dispose();
    keyboard.end();
    control.dispose();
    session?.dispose();
    for (const fn of cleanup) fn();
    audio.dispose();
    display.dispose();
    await trip.close();
    await archive.close();
  }
  async function boot() {
    if (initializing || disposed) return;
    initializing = true;
    error = '';
    state = 'loading';
    change();
    try {
      art.cover ??= await load.image('./art/cover.webp');
      await Promise.all([
        loadPaintings(load.image, {
          title: 'title',
          relics: 'relics',
          poses: 'poses',
          couriers: 'couriers',
          skyport: 'skyport',
          dusk: 'vistas/rail',
          night: 'vistas/orbit',
          jade: 'vistas/falls',
        }).then((images) => Object.assign(art, images)),
        world.prepare('snow'),
        load.load('horizon'),
        load.load('music'),
      ]);
      loading = '正在唤醒云上驿站…';
      change();
      if (!trip.club) await trip.init();
      if (disposed) return;
      const warning = expires > now() ? toast : '';
      show('home');
      if (warning) notify(warning);
      if (activeRoom(trip.club?.seat)) {
        open('room');
        trip.tick();
      } else invitationAtHome();
      if (dev) console.info('已进入独立试飞存档');
    } catch (e) {
      error = e.message;
      change();
      console.warn(error);
    } finally {
      initializing = false;
    }
  }
  frame = animation(loop);
  await boot();
  return {
    dispose,
    snapshot: () => ({
      state,
      error,
      page: state === 'lodge' ? journal.active : '',
      active: hot.map(({ id, x, y, w, h }) => ({ id, x, y, w, h })),
      drawn,
      key: run?.key,
      d: run?.d,
      hp: run?.health,
      energy: run?.energy,
      hero: run?.stats.hero,
      skills: run?.skills,
      jumps: run?.jumps,
      dev,
      balance: wallet().balance,
      ranked: !!run?.ranked,
      saved: !!prefs.localId,
      synced: !!trip.club,
      unread: trip.club?.unread,
      reason: run?.reason,
    }),
  };
}
