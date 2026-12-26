import { createH5Publishing } from '../publishing.js';
import { browserAudio } from './audio.mjs';
import { webArchive, oldProgress, identityCache } from './archive.mjs';
import { RescueApp } from './app.mjs';
import { artFiles, clamp } from './paint.mjs';
import { LEVELS, RANKED_RULE_VERSION } from './core.mjs';

const get = (id) => document.getElementById(id);
async function services(storage) {
  const config = globalThis.__COMPETITION_CONFIG__;
  if (
    config?.enabled === false ||
    config?.competitionEnabled === false ||
    globalThis.SmallGamesH5Package?.offline
  )
    return {};
  const url = new URL('../game-services.js', import.meta.url);
  const { createGameServices, createRunRecorder } = await import(url.href);
  const cache = identityCache(storage);
  const api = createGameServices({
    gameId: 'cage-rescue',
    ruleVersion: RANKED_RULE_VERSION,
    storage: cache,
  });
  return {
    api,
    cache,
    authority: api.authority,
    recorder: (onStatus) => createRunRecorder(api, { onStatus }),
  };
}
async function artwork() {
  const load = get('load');
  if (load) load.max = artFiles.length;
  return Object.fromEntries(
    await Promise.all(
      artFiles.map(async (file) => {
        const img = new Image();
        img.src = './art/' + file;
        await img.decode();
        if (load) load.value++;
        return [file.split('.')[0], img];
      }),
    ),
  );
}
function modal(params, done) {
  const dialog = get('editor'),
    input = get('entry');
  if (dialog.open) return;
  get('prompt-title').textContent = params.title;
  input.type = params.secret ? 'password' : 'text';
  input.value = params.value || '';
  input.maxLength = params.limit;
  dialog.returnValue = '';
  dialog.onclose = () => {
    const value = input.value;
    input.value = '';
    if (dialog.returnValue === 'ok') done(value);
  };
  input.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      dialog.close('ok');
    }
  };
  dialog.showModal();
  input.focus();
  input.select();
}
function targets(root, getApp) {
  const nodes = new Map();
  const pct = (n) => Math.round(n * 100000) / 1000 + '%';
  return (buttons, size) => {
    const seen = new Set();
    const count = get('rescue-count'),
      s = getApp().game;
    const value = s
      ? s.mode === 'campaign'
        ? s.rescued + '/' + s.target
        : String(s.totalRescued)
      : '';
    if (count.textContent !== value) count.textContent = value;
    for (const b of buttons) {
      const slider = b.role === 'slider';
      let el = nodes.get(b.id);
      if (!el) {
        el = document.createElement(slider ? 'div' : 'button');
        el.id = b.id;
        if (slider) {
          el.setAttribute('role', 'slider');
          el.tabIndex = 0;
          el.setAttribute('aria-valuemin', '0');
          el.setAttribute('aria-valuemax', '100');
        } else {
          el.type = 'button';
          // Screen readers and keyboard activation synthesize click without a pointer.
          // Chromium can emit a second click with detail=0 after a captured touch.
          el.onclick = (e) => {
            if (e.detail || e.pointerType || e.sourceCapabilities?.firesTouchEvents) return;
            const a = getApp();
            a.activate(b.id);
            a.draw();
          };
        }
        nodes.set(b.id, el);
        root.append(el);
      }
      seen.add(b.id);
      const rect = [b.x, b.y, b.w, b.h, size.h].join(',');
      if (el.dataset.bounds !== rect) {
        el.dataset.bounds = rect;
        Object.assign(el.style, {
          left: pct(b.x / 390),
          top: pct(b.y / size.h),
          width: pct(b.w / 390),
          height: pct(b.h / size.h),
        });
      }
      if (el.getAttribute('aria-label') !== b.label) el.setAttribute('aria-label', b.label);
      if (slider) {
        const p = getApp().game.paddle;
        const x = String(Math.round(((p.x - 16 - p.w / 2) / (358 - p.w)) * 100));
        if (el.getAttribute('aria-valuenow') !== x) el.setAttribute('aria-valuenow', x);
      } else {
        if (el.disabled !== b.disabled) el.disabled = b.disabled;
        if (b.role === 'switch') {
          el.setAttribute('role', 'switch');
          el.setAttribute('aria-checked', String(getApp().settings[b.id]));
        }
      }
    }
    for (const [id, node] of nodes)
      if (!seen.has(id)) {
        node.remove();
        nodes.delete(id);
      }
  };
}
export async function mountCageRescue(host) {
  const canvas = get('scene'),
    main = get('game'),
    root = get('targets'),
    ctx = canvas.getContext('2d', { alpha: false });
  const abort = new AbortController();
  const on = (target, type, fn, options = {}) =>
    target.addEventListener(type, fn, { signal: abort.signal, ...options });
  const audio = browserAudio();
  const storage = host?.storage || (await webArchive());
  const dev = globalThis.SmallGamesDev;
  const connecting = services(storage).catch(() => ({}));
  const art = await artwork();
  // A stalled optional service bundle must not hold the first playable frame hostage.
  const network = await Promise.race([
    connecting,
    new Promise((done) => setTimeout(() => done({}), 1200)),
  ]);
  const publishing = createH5Publishing({
    gameId: 'cage-rescue',
    title: '打破笼子接住人',
    publicUrl: globalThis.SmallGamesPublishingConfig?.publicUrl,
    adMode: 'off',
  });
  function screen(id, inGame) {
    document.body.dataset.screen = id;
    if (window.parent !== window)
      try {
        window.parent.postMessage(
          {
            type: 'small-games:display-state',
            gameId: 'cage-rescue',
            screen: inGame ? 'playing' : 'home',
          },
          new URL(document.referrer).origin,
        );
      } catch {}
  }
  const platform = {
    ctx,
    art,
    storage,
    legacy: host ? null : oldProgress(),
    audio,
    ...network,
    dev: dev?.isEnabled(),
    reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
    query: Object.fromEntries(new URL(location.href).searchParams),
    screen,
    hits: targets(root, () => app),
    input: modal,
    haptic: () => {
      try {
        navigator.vibrate?.(12);
      } catch {}
    },
    share: (request) => publishing.share(request),
    copy: (text) => navigator.clipboard.writeText(text),
    get reward() {
      if (host) return host.session?.adAuthority === 'none' ? null : host.ads;
      const port = globalThis.SmallGamesRewardAds;
      return port?.available && globalThis.SmallGamesPublishingConfig?.adsEnabled === true
        ? port
        : null;
    },
  };
  const app = new RescueApp(platform);
  await app.init();
  let frame,
    last = 0,
    painted = 0;
  function resize() {
    const bounds = main.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    app.resize(bounds.width, bounds.height);
    const { scale, h, left, top } = app.size;
    app.u.tap = window.SmallGamesTapViewport?.project(
      390,
      h,
      scale,
      bounds.left + left,
      bounds.top + top,
    );
    const ratio = Math.min(devicePixelRatio || 1, 2.5, 1170 / (390 * scale));
    const width = 390 * scale,
      height = h * scale;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    for (const node of [canvas, root])
      Object.assign(node.style, {
        left: left + 'px',
        top: top + 'px',
        width: width + 'px',
        height: height + 'px',
      });
    ctx.setTransform(canvas.width / 390, 0, 0, canvas.height / h, 0, 0);
    app.draw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(main);
  on(window, 'resize', resize);
  resize();
  get('boot').hidden = true;
  function loop(now) {
    if (app.disposed || document.hidden) return;
    const dt = last ? clamp((now - last) * 0.001, 0, 0.125) : 0;
    last = now;
    app.tick(dt);
    if (
      app.screen === 'play' ||
      (app.shouldPaint() && now - painted >= (app.settings.reduce ? 65 : 31))
    ) {
      app.draw();
      painted = now;
      const status = get('status'),
        text = app.notice?.until > app.time ? app.notice.text : app.tip?.text || '';
      if (status.textContent !== text) status.textContent = text;
      const description = get('result-message');
      if (description.textContent !== app.description) description.textContent = app.description;
    }
    frame = requestAnimationFrame(loop);
  }
  function visibility(hidden = document.hidden) {
    cancelAnimationFrame(frame);
    last = 0;
    app.visibility(hidden);
    if (!hidden) {
      resize();
      frame = requestAnimationFrame(loop);
    }
  }
  on(document, 'visibilitychange', () => visibility());
  on(window, 'pagehide', () => {
    visibility(true);
    app.cancelReward();
  });
  on(window, 'pageshow', () => {
    if (app.hidden) visibility();
  });
  on(window, 'blur', () => {
    app.cancelTouch();
    if (!app.duel?.online) app.pause();
  });
  on(main, 'contextmenu', (e) => e.preventDefault());
  const position = (event) => {
    const rect = canvas.getBoundingClientRect();
    return [
      ((event.clientX - rect.left) * 390) / rect.width,
      ((event.clientY - rect.top) * app.size.h) / rect.height,
    ];
  };
  on(main, 'pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    if (e.isTrusted) main.setPointerCapture?.(e.pointerId);
    app.pointerDown(e.pointerId, ...position(e));
    app.draw();
  });
  on(main, 'pointermove', (e) => {
    if (app.pointer?.id === e.pointerId || app.secondary?.id === e.pointerId)
      app.pointerMove(e.pointerId, ...position(e));
  });
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
    on(main, name, (e) => {
      if (app.pointer?.id !== e.pointerId && app.secondary?.id !== e.pointerId) return;
      app.pointerUp(e.pointerId, ...position(e), name !== 'pointerup');
      app.draw();
    });
  const key = (e) => {
    if (get('editor').open || e.composedPath().some((n) => n instanceof ShadowRoot)) return;
    if (e.target.tagName === 'BUTTON' && ['Enter', ' '].includes(e.key)) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (
      [
        'ArrowLeft',
        'ArrowRight',
        'Home',
        'End',
        'a',
        'd',
        ' ',
        'Enter',
        'Escape',
        'p',
        'q',
        'e',
      ].includes(k)
    ) {
      e.preventDefault();
      if (e.type === 'keydown') audio.unlock();
      app.key(k, e.type === 'keydown', e.repeat);
      app.draw();
    }
  };
  on(window, 'keydown', key);
  on(window, 'keyup', key);
  const snapshot = () => app.snapshot(),
    diagnostics = Object.freeze({ snapshot });
  globalThis.__cageRescue = diagnostics;
  const cleanups = [];
  if (platform.dev) {
    cleanups.push(dev.registerSnapshot(snapshot));
    cleanups.push(
      dev.registerActions([
        ...LEVELS.map((level, i) => ({
          id: 'cage-level-' + (i + 1),
          label: '试玩第 ' + (i + 1) + ' 关 · ' + level.name,
          run: () => app.start(i, { practice: true }),
        })),
        ...['win', 'lose', 'charge'].map((id, i) => ({
          id: 'cage-' + id,
          label: ['试玩本关通关', '试玩球机会耗尽', '试玩雷翼充能'][i],
          async run() {
            if (app.rooms.blocked) return;
            await app.start(Math.max(0, app.game?.levelIndex || 0), { practice: true });
            const s = app.game;
            if (id === 'win') {
              s.rescued = s.target;
              s.totalRescued = s.target;
            } else if (id === 'charge') {
              s.energy = 100;
              app.launch();
            } else {
              s.lives = 1;
              app.launch();
              s.ball.y = 720;
            }
          },
        })),
      ]),
    );
  }
  if (!document.hidden) frame = requestAnimationFrame(loop);
  return {
    snapshot,
    pause: () => app.pause(),
    resume: () => app.resume(),
    async dispose() {
      if (app.disposed) return;
      abort.abort();
      observer.disconnect();
      cancelAnimationFrame(frame);
      for (const cleanup of cleanups) cleanup?.();
      publishing.dispose();
      root.replaceChildren();
      canvas.width = 0;
      canvas.height = 0;
      if (globalThis.__cageRescue === diagnostics) delete globalThis.__cageRescue;
      await app.dispose();
    },
  };
}
if (!new URL(import.meta.url).searchParams.has('manual')) {
  mountCageRescue().catch((e) => {
    console.error(e);
    const retry = get('loading-error');
    retry.hidden = false;
    retry.onclick = () => location.reload();
  });
}
