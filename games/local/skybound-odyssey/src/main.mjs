import { laboratory, testStats, TUNING, toggleOption } from './tutorial.mjs';
import { createSupplies } from './supplies.mjs';
import { expedition } from './expedition.mjs';
import { onlineRace } from './online-race.mjs';
import { activeRoom } from './ui/rooms.mjs';
import { invitationFromSearch } from './invites.mjs';
import { localRace, standing, updateRace } from './race.mjs';
import { webJournal } from './web-journal.mjs';
import { attributes, wearing, freshWallet, HEROES } from './progression.mjs';
import { createWorld } from './world/world.mjs';
import { JOURNEY, SCENES, ROUTES, wingAt } from './content.mjs';
import { advance, newRun, takeControl } from './flight.mjs';
import { localHost, openArchive, finish, nextFlight } from './archive.mjs';
import { viewport, inputFor } from './controls.mjs';
import { orchestra } from './audio.mjs';
import { $, $$, interfaceFor } from './menu.mjs';

const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];
const id = 'skybound-odyssey';

export async function mountSkybound(host = localHost()) {
  const game = $('game');
  let shellScreen = '';
  const lifetime = new AbortController();
  const { signal } = lifetime;
  const on = (target, event, callback) => target.addEventListener(event, callback, { signal });
  let state = 'loading',
    run,
    frame = 0,
    last = 0,
    sheetFrom = 'home',
    pausedDuringLoad = false;
  let world,
    lodge,
    returnTo = 'home',
    fallTimer,
    width,
    height,
    request = 0;
  const cleanups = [];
  const screenIds = $$('#game > section');
  const progress = $('snow-progress');
  let departure;
  function paintProgress(loaded, total) {
    if (signal.aborted || state !== 'loading') return;
    if (progress.childElementCount !== total) {
      progress.replaceChildren(...Array.from({ length: total }, () => document.createElement('i')));
      progress.setAttribute('aria-valuemax', total);
    }
    progress.setAttribute('aria-valuenow', loaded);
    [...progress.children].forEach((star, i) => star.classList.toggle('lit', i < loaded));
    progress.hidden = false;
  }
  function resetDeparture() {
    progress.hidden =
      $('take-off').hidden =
      $('departure-back').hidden =
      $('first-bell').hidden =
        true;
    $('loading-label').textContent = '正在唤醒云海';
  }
  function cancelDeparture() {
    if (state !== 'loading' || $('departure-back').hidden) return;
    departure?.(false);
    departure = null;
    resetDeparture();
    home();
  }
  on($('departure-back'), 'click', cancelDeparture);
  on($('take-off'), 'click', () => {
    if (departure && !background()) {
      sound.awake();
      pausedDuringLoad = false;
      departure(true);
      departure = null;
    }
  });
  const error = (detail) => {
    resetDeparture();
    console.error(detail);
    state = 'loading';
    game.dataset.screen = 'loading';
    for (const el of screenIds) el.hidden = el.id !== 'loading-screen';
    $('loading-label').textContent = '未能载入飞行场景，请检查网络和浏览器的 WebGL 2 支持';
    $('reload').hidden = false;
  };
  on($('reload'), 'click', () => location.reload());
  viewport(
    game,
    (w, h) => {
      width = w;
      height = h;
      world?.resize(w, h);
      lodge?.resize();
      if (run && state === 'pause') world.draw(0, true);
    },
    signal,
  );
  let warning = '';
  let ui;
  const dev = window.SmallGamesDev;
  const lab = !!dev?.isEnabled();
  const tuning = lab ? {} : null;
  const history = [];
  function log(message) {
    if (!lab) return;
    history.push(new Date().toLocaleTimeString() + ' ' + message);
    if (history.length > 32) history.shift();
  }
  const archive = await openArchive(
    host,
    (text) => {
      warning = text;
      ui?.notify(text);
    },
    matchMedia('(prefers-reduced-motion: reduce)').matches,
    lab ? 'lab' : 'progress',
  );
  const prefs = archive.progress;
  if (!prefs.localId) {
    prefs.localId = Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) =>
      n.toString(16).padStart(2, '0'),
    )
      .join('')
      .toUpperCase();
    void archive.save();
  }
  const background = () => document.hidden || signal.aborted;
  const syncUI = () => {
    if (signal.aborted) return;
    ui?.profile(trip.club?.wallet);
    $('inbox').hidden = !trip.club;
    $('inbox').classList.toggle('unread', !!trip.club?.unread);
    $('race').classList.toggle('waiting', !!activeRoom(trip.club?.seat));
    lodge?.journal.changed();
  };
  const warn = (text) => {
    if (state === 'loading') warning = text;
    else if (state === 'lodge') lodge.journal.notify(text);
    else ui?.notify(text);
  };
  const trip = expedition({
    prefs,
    storage: host.storage,
    dev: lab,
    save: archive.save,
    time: () => performance.now(),
    notice: warn,
    change: syncUI,
    isVisible: () => !background() && !['play', 'loading', 'pause'].includes(state),
    showRoom: () => state !== 'loading' && lodge.open('room'),
    launchRoom: (room) => launch(room.mode, { duel: true }),
    page: () => lodge,
  });
  const supplies = createSupplies({
    port: () => globalThis.SmallGamesRewardAds,
    trip,
    prefs,
    save: archive.save,
    current: () => run,
    visible: () => !background() && state === 'result',
    dev: lab,
  });
  ui = interfaceFor(prefs, signal, trip, supplies);
  const sound = orchestra(prefs);
  lodge = webJournal(
    trip.bind({
      warn: ui.notify,
      show() {
        if (state !== 'lodge') returnTo = state === 'result' ? 'home' : state;
        display('lodge');
      },
      close() {
        display(returnTo);
      },
      fly: (route, fair) => launch(route, { fair }),
      trial: (hero) => launch('snowline', { trial: hero, seed: 1049, practice: true }),
      race: (route, mode, level) => launch(route, { race: { mode, level } }),
      update() {
        syncUI();
        ui.settings();
      },
      tap: () => sound.tap(),
      play: (type) => sound.sample(type),
    }),
    signal,
  );
  const snapshot = () => ({
    page: state === 'lodge' ? lodge.journal.active : undefined,
    screen: state,
    stage: run?.key,
    route: run?.route.id,
    d: run?.d,
    x: run?.x,
    vx: run?.vx,
    speed: run?.speed,
    stars: run?.stars,
    streak: run?.streak,
    health: run?.health,
    energy: run?.energy,
    air: run?.air,
    jumps: run?.jumps,
    skills: run?.skills,
    gaps: run?.clearedGaps,
    status: run?.status,
    seed: run?.seed,
    practice: run?.practice,
    watch: run?.watch,
    progress: JSON.parse(JSON.stringify(prefs)),
    render: world?.stats(),
    ...(lab ? { tuning, stats: run?.stats, history: [...history] } : {}),
  });
  const controls = inputFor(game, prefs, {
    active: () => state === 'play' && run?.status === 'playing',
    signal,
    notice: ui.notify,
    changed: () => {
      ui.settings();
      void archive.save();
    },
    takeOver() {
      if (run?.watch) {
        run.events.length = 0;
        takeControl(run);
        if (prefs.tilt && !controls.ready) void controls.enable();
        ui.hud(run, {});
        run.events.length = 0;
      }
    },
  });
  function display(next) {
    if (next !== 'lodge') lodge.close();
    controls.reset();
    ui.notify('');
    state = next;
    // Subpages own their back button. Leave the Shell's exit visible only on the cover.
    const target = state === 'home' ? 'home' : 'playing';
    if (
      (state !== 'loading' || shellScreen === 'home') &&
      shellScreen !== target &&
      window.parent !== window &&
      location.origin !== 'null'
    ) {
      shellScreen = target;
      window.parent.postMessage(
        { type: 'small-games:display-state', gameId: id, screen: target },
        location.origin,
      );
    }
    for (const el of screenIds) el.hidden = el.id !== state + '-screen';
    game.dataset.screen = state;
    if (state === 'routes') ui.routes((route) => launch(route), trip.club?.wallet);
    if (state === 'help') ui.guide(0);
    if (state === 'settings') ui.settings();
    if (state === 'home') {
      sheetFrom = 'home';
      syncUI();
      run = undefined;
      game.dataset.edge = 'false';
      if (warning) {
        ui.notify(warning);
        warning = '';
      }
    }
    const active = $(state + '-screen');
    const focus = active.querySelector('button:not([hidden]):not([disabled])');
    if (state === 'play') $('surface').focus({ preventScroll: true });
    else if (state === 'home') $('start-game').focus({ preventScroll: true });
    else focus?.focus({ preventScroll: true });
  }
  function toggleLive() {
    ui.settings();
    if (state !== 'play' || !run.live) return;
    $('live-tools').hidden = !$('live-tools').hidden;
    $('leave-race').textContent = '退出竞逐';
    controls.reset();
  }
  function pause() {
    if (run?.live) return;
    if (state === 'loading') {
      pausedDuringLoad = true;
      return;
    }
    if (state !== 'play' || run.status !== 'playing') return;
    cancelAnimationFrame(frame);
    display('pause');
    sound.pause();
  }
  function resume() {
    if (state !== 'pause' || document.hidden) return;
    display('play');
    last = performance.now();
    sound.awake();
    frame = requestAnimationFrame(tick);
  }
  function home() {
    if (supplies.busy) return;
    const trial = run?.trial;
    if (run?.attempt && !run.settled) void trip.club.cancel(run.attempt);
    if (run?.live && run.race.done && !run.race.interrupted)
      void trip.club.forget().catch((e) => warn(e.message));
    request++;
    cancelAnimationFrame(frame);
    sound.pause();
    display('home');
    if (trial) void lodge.open('heroes', { index: HEROES.findIndex((h) => h.id === trial) });
  }
  async function launch(route = 'dream', options = {}) {
    if (state === 'loading' || state === 'play' || signal.aborted || supplies.busy) return;
    const ticket = ++request;
    pausedDuringLoad = false;
    if (prefs.tilt && !controls.ready && !options.watch) void controls.enable();
    sound.awake();
    const { club } = trip;
    if (!options.duel && activeRoom(club?.seat)) {
      await lodge.open('room');
      return;
    }
    const prior = state;
    resetDeparture();
    display('loading');
    let live,
      attempt,
      offline = false;
    try {
      if (options.duel) live = onlineRace(club, () => performance.now());
      else if (club && !options.trial && !options.race && !options.watch && !options.practice) {
        try {
          attempt = await trip.begin(route, !!options.fair);
          offline = !attempt;
        } catch (e) {
          if (signal.aborted || ticket !== request) return;
          display(prior === 'lodge' ? 'home' : prior);
          ui.notify(e.message);
          return;
        }
      }
      const wallet = club?.wallet ?? prefs.wallet;
      const loadout = options.trial ? freshWallet() : wallet;
      if (options.trial) loadout.equipped.英雄 = options.trial;
      const stats = options.watch
        ? undefined
        : (attempt?.stats ?? testStats(attributes(loadout), options.trial ? null : tuning));
      const changed = lab && Object.values(tuning).some(Boolean);
      const flight =
        live?.run ??
        (options.race
          ? localRace(
              route,
              options.seed ?? seed(),
              options.race.mode,
              options.race.level,
              options.race.first,
            )
          : newRun(route, attempt?.seed ?? options.seed ?? seed(), {
              stats,
              ...options,
              practice: offline || changed || !!options.practice,
            }));
      log(
        '启程 ' +
          flight.key +
          ' / ' +
          flight.stats.hero +
          ' / ' +
          (flight.practice ? '试玩' : '独立存档'),
      );
      flight.live = live;
      flight.attempt = attempt;
      flight.offline = offline;
      flight.trial = options.trial;
      flight.style = wearing(wallet, club?.now() ?? Date.now());
      // Only local, untimed departures may wait for a second gesture. Never
      // suspend an active room, a server ticket or the spectator clock.
      const local = !trip.enabled && !options.duel;
      const leftAt = performance.now();
      if (local) {
        $('departure-back').hidden = false;
        $('first-bell').hidden = !!options.watch;
        $('loading-label').textContent = '正在铺开' + SCENES[flight.key].name;
      }
      await world.prepare(
        flight.key,
        local ? (n, total) => ticket === request && paintProgress(n, total) : undefined,
      );
      if (ticket !== request || signal.aborted) {
        live?.stop();
        if (attempt) void club.cancel(attempt);
        return;
      }
      if (local && !options.watch && performance.now() - leftAt >= 2200) {
        $('loading-label').textContent = SCENES[flight.key].name + ' · 准备就绪';
        $('take-off').hidden = false;
        $('take-off').focus({ preventScroll: true });
        const confirmed = await new Promise((resolve) => {
          departure = resolve;
        });
        if (!confirmed || ticket !== request || signal.aborted) return;
      }
      resetDeparture();
      // Keep the paused ticket usable until its replacement is playable.
      if (run?.attempt && !run.settled) void club.cancel(run.attempt);
      run = flight;
      world.start(run);
      ui.begin(run);
      world.draw(0, prefs.reduced);
      ui.hud(run, {});
      display('play');
      sound.start();
      last = performance.now();
      frame = requestAnimationFrame(tick);
      if (pausedDuringLoad || document.hidden) pause();
    } catch (e) {
      live?.stop();
      if (attempt) void club.cancel(attempt);
      if (ticket !== request || signal.aborted) return;
      // The cover is already usable. A missing painting should not force a
      // full page reload and discard the textures that did arrive.
      if (!$('departure-back').hidden) {
        cancelDeparture();
        ui.notify('未能载入画卷，请检查网络后再试');
        return;
      }
      error(e);
    }
  }
  function retry() {
    if (run.live) return lodge.open(run.race.interrupted ? 'race' : 'room');
    if (run.race) {
      const { mode, level, first } = run.race;
      return launch(run.route.id, {
        seed: run.seed,
        race: {
          mode,
          level,
          first:
            mode === 'relay' && !first && state === 'result'
              ? standing(run)
              : first && state === 'pause'
                ? first
                : null,
        },
      });
    }
    return launch(run.route.id, {
      seed: run.seed,
      trial: run.trial,
      fair: run.attempt?.fair,
      watch: run.watch,
      practice: run.practice && !run.offline,
      scene: run.scene,
    });
  }
  function tick(now) {
    if (state !== 'play' || signal.aborted) return;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    const command = controls.read(dt);
    if (run.live) run.live.tick(command, dt);
    else advance(run, command, dt, run.attempt?.input);
    updateRace(run);
    if (lab)
      for (const e of run.events)
        if (e.type !== 'star') log(Math.floor(e.d) + ' m · ' + e.type + ' ' + (e.value || ''));
    world.draw(dt, prefs.reduced);
    sound.step(run, wingAt(run, run.d));
    const crossed = !run.practice && run.clearedGaps && !(trip.seen & 16) ? 16 : 0;
    const taught = ui.hud(run, command) | crossed;
    if (taught) {
      trip.learn(trip.seen | taught);
    }
    if (prefs.motion && navigator.vibrate) {
      if (run.events.some((e) => e.type === 'hit')) navigator.vibrate(44);
      else if (run.events.some((e) => ['land', 'rush', 'ring'].includes(e.type)))
        navigator.vibrate(16);
    }
    if (run.status !== 'playing' && (!run.live || run.race.done)) {
      if (run.attempt) {
        const current = run;
        current.settled = current.confirming = true;
        void trip.club
          .settle(current.attempt)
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
            if (!signal.aborted && run === current && state === 'result') ui.result(current);
          });
      } else if (finish(prefs, run)) void archive.save();
      sound.finish();
      if (run.falling && !prefs.reduced) {
        game.dataset.fall = 'true';
        const current = run;
        const start = performance.now();
        let previous = start;
        const tumble = (t) => {
          if (signal.aborted || run !== current || state !== 'play') return;
          world.draw(
            Math.max(0, Math.min(0.07, (t - previous) * 0.001)),
            false,
            Math.min(0.59, Math.max(0, t - start) * 0.001),
          );
          previous = t;
          frame = requestAnimationFrame(tumble);
        };
        frame = requestAnimationFrame(tumble);
        fallTimer = setTimeout(() => {
          if (signal.aborted || run !== current || state !== 'play') return;
          cancelAnimationFrame(frame);
          ui.result(run);
          display('result');
        }, 590);
      } else {
        ui.result(run);
        display('result');
      }
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  function sheet(to) {
    sheetFrom = state;
    display(to);
  }
  function back() {
    if (state === 'loading') return cancelDeparture();
    if (state === 'result' && run?.reviewBonus) return bonusReview(false);
    if (state === 'lodge') return lodge.back();
    if (state === 'settings' || state === 'help') display(sheetFrom);
    else if (state === 'play') run.live ? toggleLive() : pause();
    else if (state === 'pause') resume();
    else if (state !== 'loading') home();
  }
  function tilt() {
    if (prefs.tilt || controls.pending) controls.stop('已切换到触屏控制');
    else {
      ui.notify('自然横握手机，保持舒适角度');
      void controls.enable();
    }
  }
  const action = (key, fn) => on($(key), 'click', fn);
  for (const [id, page] of Object.entries({
    port: 'hub',
    profile: 'profile',
    race: 'race',
    tune: 'tune',
    inbox: 'inbox',
  }))
    action(id, () => lodge.open(page));
  action('start-game', () => launch());
  action('routes-button', () => display('routes'));
  action('tilt-home', tilt);
  action('watch', () => launch('dream', { watch: true, seed: 1049 }));
  action('settings-button', () => sheet('settings'));
  action('help-button', () => sheet('help'));
  // A second finger, or a tap just after a swipe, can produce pointerup
  // without a synthetic click. Touch stays captured by its starting element.
  // Check the release location so sliding off the button still cancels it.
  const pauseButton = $('pause-button');
  on(pauseButton, 'pointerup', (e) => {
    if (e.pointerType !== 'touch' || state !== 'play') return;
    if (!run.live && pauseButton.contains(document.elementFromPoint(e.clientX, e.clientY))) pause();
  });
  action('pause-button', () => (run.live ? toggleLive() : pause()));
  action('return-live', toggleLive);
  action('leave-race', async () => {
    const el = $('leave-race');
    if (el.textContent !== '确认退出') {
      el.textContent = '确认退出';
      return;
    }
    el.disabled = true;
    try {
      await trip.club.leave();
      home();
    } catch (e) {
      ui.notify(e.message);
    } finally {
      el.disabled = false;
    }
  });
  action('resume-game', resume);
  action('pause-retry', retry);
  action('next', () => launch(nextFlight(run).id, { fair: run.attempt?.fair }));
  action('retry', () =>
    run.practice && !run.offline && run.route.id === 'dream'
      ? launch('dream', { seed: run.seed })
      : retry(),
  );
  function bonusReview(open) {
    run.reviewBonus = open;
    ui.result(run);
    $(run.reviewBonus ? 'bonus-cancel' : 'retry').focus({ preventScroll: true });
  }
  action('supplies', () => bonusReview(true));
  action('bonus-cancel', () => bonusReview(false));
  action('bonus-watch', async () => {
    run.reviewBonus = false;
    const request = run;
    if (!supplies.available(run)) {
      ui.result(run);
      ui.notify('补给已截止或今日次数已用完');
      return;
    }
    const task = supplies.watch(run);
    ui.result(run);
    const text = await task;
    if (run === request && state === 'result' && !signal.aborted) {
      ui.result(run);
      if (text) ui.notify(text, 4);
    }
  });
  action('reroll', () => launch(run.route.id, { fair: run.attempt?.fair }));
  action('calibrate', () => {
    controls.calibrate();
    ui.notify('保持当前握姿，采集新的中心位置');
  });
  action('tutorial', () => {
    trip.learn(63);
    $('tutorial').hidden = true;
    void archive.save();
  });
  action('relearn', () => {
    trip.learn(0);
    prefs.guides = prefs.guides.filter(
      (k) => !k.startsWith((trip.club?.playerId || 'local') + '/'),
    );
    void archive.save();
    ui.notify('下一次滑行时会重新提示');
  });
  for (const b of $$('[data-back]')) on(b, 'click', back);
  for (const b of $$('[data-go]'))
    on(b, 'click', () => (b.dataset.go === 'home' ? home() : sheet(b.dataset.go)));
  for (const b of $$('[data-choice],[data-live-pref]'))
    on(b, 'click', () => {
      const k = b.dataset.choice || b.dataset.livePref;
      if (k === 'tilt') {
        tilt();
        return;
      }
      toggleOption(prefs, k);
      ui.settings();
      if (b.dataset.livePref) syncUI();
      void archive.save();
      if (k === 'sound' || k === 'music') {
        sound.update();
        if (prefs.sound) sound.tap();
        if (sheetFrom === 'pause') sound.pause();
      }
      if (k === 'motion' && prefs.motion) {
        if (!navigator.vibrate?.(25)) ui.notify('当前设备不支持振动');
      }
      if (k === 'throttleTilt' && !prefs.tilt) ui.notify('开启体感后生效，仍可上下拖动调速');
    });
  on(game, 'click', (e) => {
    if (
      e.target.closest('button') &&
      !['play', 'pause', 'loading'].includes(state) &&
      sheetFrom !== 'pause'
    )
      sound.tap();
  });
  on(window, 'pointerdown', () => {
    game.dataset.keyboard = 'false';
  });
  on(window, 'keydown', (e) => {
    if (e.key === 'Tab') game.dataset.keyboard = 'true';
    if (e.repeat) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      back();
    } else if (e.key === 'Enter' && state === 'home' && document.activeElement === document.body)
      void launch();
  });
  on(window, 'blur', pause);
  on(document, 'visibilitychange', () => {
    if (document.hidden) {
      pause();
      sound.pause();
      controls.reset();
    } else {
      supplies.show();
      trip.tick();
      if (state === 'play' && run.live) sound.awake();
    }
  });
  function dispose() {
    if (signal.aborted) return;
    request++;
    lifetime.abort();
    departure?.(false);
    departure = null;
    clearTimeout(fallTimer);
    cancelAnimationFrame(frame);
    for (const fn of cleanups) fn();
    world?.dispose();
    sound.dispose();
    supplies.dispose();
    void trip.close().then(() => archive.close());
  }
  on(window, 'pagehide', (e) => (e.persisted ? pause() : dispose()));
  on($('world'), 'webglcontextlost', (e) => {
    e.preventDefault();
    pause();
    ui.notify('图形服务中断，恢复后可继续');
  });
  on($('world'), 'webglcontextrestored', () => {
    if (run) world.draw(0, true);
    ui.notify('画面已恢复');
  });
  if (lab) {
    cleanups.push(dev.registerSnapshot(snapshot));
    cleanups.push(
      dev.registerActions([
        ...TUNING.map(({ id, label }) => ({
          id: 'tune-' + id,
          label: '开关 · ' + label,
          run() {
            tuning[id] = !tuning[id];
            const msg = label + (tuning[id] ? ' 已开启' : ' 已关闭') + ' · 下次试飞生效';
            log(msg);
            return msg;
          },
        })),
        {
          id: 'lab-kit',
          label: '试装 · 全部解锁',
          dismiss: true,
          async run() {
            if (state === 'play') pause();
            if (state === 'loading') throw Error('请等待画卷加载');
            if (run) home();
            laboratory(prefs);
            log('试装全解锁');
            await archive.save();
            syncUI();
            await lodge.open('hub');
          },
        },
        {
          id: 'flight-log',
          label: '试飞日志',
          run() {
            return history.join('\n') || '尚未启程';
          },
        },
        ...JOURNEY.map((key, i) => ({
          id: 'fly-' + key,
          label: '试玩 · ' + SCENES[key].name,
          dismiss: true,
          async run() {
            if (state === 'play') pause();
            await launch('dream', { practice: true, seed: 1049, scene: i });
            // The shared developer dialog restores focus to its launcher on close.
            // Return arrow keys to the active flight after it has dismissed.
            requestAnimationFrame(() => {
              if (state === 'play' && !signal.aborted) $('surface').focus({ preventScroll: true });
            });
          },
        })),
      ]),
    );
  }
  try {
    world = createWorld($('world'));
    world.resize(width, height);
    // The offline title, settings and guide only need the UI artwork. Warm
    // snow in parallel and let launch() retry a failed background download.
    // Network rooms still have to be playable before accepting invitations.
    const snow = world.prepare('snow', trip.enabled ? paintProgress : undefined);
    if (trip.enabled) await Promise.all([snow, trip.init()]);
    else void snow.catch(() => {});
    if (!signal.aborted) {
      resetDeparture();
      display('home');
      const entry = invitationFromSearch(location.search);
      if (activeRoom(trip.club?.seat)) {
        await lodge.open('room');
        trip.tick();
      } else if (entry?.room) void lodge.open('invite', { code: entry.room });
      else if (entry?.route)
        void lodge.open('records', { index: ROUTES.findIndex((r) => r.id === entry.route) });
    }
  } catch (e) {
    error(e);
  }
  return { dispose };
}
void mountSkybound();
