import { createWorld } from './world/world.mjs';
import { JOURNEY, SCENES, wingAt } from './content.mjs';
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
    width,
    height,
    request = 0;
  const cleanups = [];
  const screenIds = $$('#game > section');
  const error = (detail) => {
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
      if (run && state === 'pause') world.draw(0, true);
    },
    signal,
  );
  let warning = '';
  let ui;
  const archive = await openArchive(
    host,
    (text) => {
      warning = text;
      ui?.notify(text);
    },
    matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const prefs = archive.progress;
  ui = interfaceFor(prefs, signal);
  const sound = orchestra(prefs);
  const snapshot = () => ({
    screen: state,
    stage: run?.key,
    route: run?.route.id,
    d: run?.d,
    x: run?.x,
    vx: run?.vx,
    speed: run?.speed,
    stars: run?.stars,
    streak: run?.streak,
    hearts: run?.hearts,
    status: run?.status,
    seed: run?.seed,
    practice: run?.practice,
    watch: run?.watch,
    progress: JSON.parse(JSON.stringify(prefs)),
    render: world?.stats(),
  });
  const controls = inputFor(game, prefs, {
    active: () => state === 'play',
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
    controls.reset();
    ui.notify('');
    state = next;
    // Subpages own their back button. Leave the Shell's exit visible only on the cover.
    const target = state === 'home' ? 'home' : 'playing';
    if (
      state !== 'loading' &&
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
    if (state === 'routes') ui.routes((route) => launch(route));
    if (state === 'help') ui.guide(0);
    if (state === 'settings') ui.settings();
    if (state === 'home') {
      sheetFrom = 'home';
      run = undefined;
      game.dataset.edge = 'false';
      if (warning) ui.notify(warning);
    }
    const active = $(state + '-screen');
    const focus = active.querySelector('button:not([hidden]):not([disabled])');
    if (state === 'play') $('surface').focus({ preventScroll: true });
    else if (state === 'home') $('start-game').focus({ preventScroll: true });
    else focus?.focus({ preventScroll: true });
  }
  function pause() {
    if (state === 'loading') {
      pausedDuringLoad = true;
      return;
    }
    if (state !== 'play') return;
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
    request++;
    cancelAnimationFrame(frame);
    sound.pause();
    display('home');
  }
  async function launch(route = 'dream', options = {}) {
    if (state === 'loading' || state === 'play' || signal.aborted) return;
    const ticket = ++request;
    pausedDuringLoad = false;
    if (prefs.tilt && !controls.ready && !options.watch) void controls.enable();
    sound.awake();
    const flight = newRun(route, options.seed ?? seed(), options);
    display('loading');
    try {
      await world.prepare(flight.key);
      if (ticket !== request || signal.aborted) return;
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
      error(e);
    }
  }
  function retry() {
    return launch(run.route.id, {
      seed: run.seed,
      watch: run.watch,
      practice: run.practice,
      scene: run.scene,
    });
  }
  function tick(now) {
    if (state !== 'play' || signal.aborted) return;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    const command = controls.read(dt);
    advance(run, command, dt);
    world.draw(dt, prefs.reduced);
    sound.step(run, wingAt(run, run.d));
    const taught = ui.hud(run, command);
    if (taught) {
      prefs.seen |= taught;
      void archive.save();
    }
    if (prefs.motion && navigator.vibrate) {
      if (run.events.some((e) => e.type === 'hit')) navigator.vibrate(44);
      else if (run.events.some((e) => ['land', 'rush', 'ring'].includes(e.type)))
        navigator.vibrate(16);
    }
    if (run.status !== 'playing') {
      if (finish(prefs, run)) void archive.save();
      sound.finish();
      ui.result(run);
      display('result');
      return;
    }
    frame = requestAnimationFrame(tick);
  }
  function sheet(to) {
    sheetFrom = state;
    display(to);
  }
  function back() {
    if (state === 'settings' || state === 'help') display(sheetFrom);
    else if (state === 'play') pause();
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
    if (pauseButton.contains(document.elementFromPoint(e.clientX, e.clientY))) pause();
  });
  action('pause-button', pause);
  action('resume-game', resume);
  action('pause-retry', retry);
  action('next', () => launch(nextFlight(run).id));
  action('retry', () =>
    run.practice && run.route.id === 'dream' ? launch('dream', { seed: run.seed }) : retry(),
  );
  action('reroll', () => launch(run.route.id));
  action('calibrate', () => {
    controls.calibrate();
    ui.notify('保持当前握姿，采集新的中心位置');
  });
  action('tutorial', () => {
    prefs.seen = 15;
    $('tutorial').hidden = true;
    void archive.save();
  });
  action('relearn', () => {
    prefs.seen = 0;
    void archive.save();
    ui.notify('下一次滑行时会重新提示');
  });
  for (const b of $$('[data-back]')) on(b, 'click', back);
  for (const b of $$('[data-go]'))
    on(b, 'click', () => (b.dataset.go === 'home' ? home() : sheet(b.dataset.go)));
  for (const b of $$('[data-choice]'))
    on(b, 'click', () => {
      const k = b.dataset.choice;
      if (k === 'tilt') {
        tilt();
        return;
      }
      prefs[k] = !prefs[k];
      ui.settings();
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
    }
  });
  function dispose() {
    if (signal.aborted) return;
    request++;
    lifetime.abort();
    cancelAnimationFrame(frame);
    for (const fn of cleanups) fn();
    world?.dispose();
    sound.dispose();
    void archive.close();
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
  const dev = window.SmallGamesDev;
  if (dev?.isEnabled()) {
    cleanups.push(dev.registerSnapshot(snapshot));
    cleanups.push(
      dev.registerActions(
        JOURNEY.map((key, i) => ({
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
      ),
    );
  }
  try {
    world = createWorld($('world'));
    world.resize(width, height);
    await world.prepare('snow');
    if (!signal.aborted) display('home');
  } catch (e) {
    error(e);
  }
  return { dispose };
}
void mountSkybound();
