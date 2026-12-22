import './web.css';
import { webStore, legacy } from './archive.mjs';
import { startBund } from './game.mjs';
import { rolls, routes } from './trail.mjs';
import { roomCode } from './race.mjs';

const el = (q) => document.querySelector(q);
const main = el('main'),
  surface = el('canvas'),
  bar = el('nav'),
  dialog = el('dialog'),
  form = el('form'),
  msg = el('input');
const params = new URLSearchParams(location.search);
const single = (k) => (params.getAll(k).length === 1 ? params.get(k) : null);
const shared = single('game') === null || single('game') === 'travel-bund';
const ctrl = new AbortController();
const listen = (target, event, fn, opts = {}) =>
  target.addEventListener(event, fn, { ...opts, signal: ctrl.signal });
const script = globalThis.SmallGamesDev;
const file = (path) => new URL('./' + path, document.baseURI).href;
const sound = (id) => file('sound/' + id + '.mp3');
function image(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(Error('江岸图像读取失败'));
    img.src = src;
  });
}
function encode(pic) {
  return new Promise((resolve, reject) =>
    pic.toBlob((blob) => (blob ? resolve(blob) : reject(Error('未生成照片'))), 'image/jpeg', 0.92),
  );
}
function input(title, placeholder, max, value) {
  return new Promise((resolve) => {
    const close = (result) => {
      form.hidden = true;
      msg.blur();
      form.onsubmit = form.onreset = null;
      resolve(result);
    };
    form.hidden = false;
    el('form label').textContent = title;
    msg.placeholder = placeholder;
    msg.maxLength = max;
    msg.value = value;
    form.onsubmit = (e) => {
      e.preventDefault();
      close(msg.value);
    };
    form.onreset = (e) => {
      e.preventDefault();
      close(null);
    };
    msg.focus();
    msg.select();
  });
}
let signature = '',
  unregister,
  snapshot;
const r = single('route');
const host = {
  surface,
  storage: webStore,
  legacy: legacy((key) => localStorage.getItem(key)),
  route: r && Object.hasOwn(routes, r) ? r : null,
  room:
    shared && params.getAll('game').length < 2 && roomCode(single('room')) ? single('room') : null,
  detail: { original: 'high', balanced: 'auto', light: 'low' }[single('renderDetail')],
  dev: !!script?.isEnabled(),
  reduce: matchMedia('(prefers-reduced-motion: reduce)').matches,
  touch: matchMedia('(pointer:coarse)').matches,
  audioContext: () => {
    try {
      return new AudioContext();
    } catch {
      return null;
    }
  },
  audioData: (id) => fetch(sound(id)).then((r) => r.arrayBuffer()),
  player: (id) => new Audio(sound(id)),
  get ads() {
    return globalThis.SmallGamesRewardAds;
  },
  canvas: () => document.createElement('canvas'),
  image: (name) => image(file('roll/' + name)),
  encode,
  input,
  async decode(blob) {
    const url = URL.createObjectURL(blob);
    try {
      return await image(url);
    } finally {
      URL.revokeObjectURL(url);
    }
  },
  async export(pic, original) {
    const url = URL.createObjectURL(original || (await encode(pic)));
    const link = document.createElement('a');
    link.download = '外滩漫游-' + Date.now() + '.jpg';
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  },
  async share(code) {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('game', 'travel-bund');
    url.searchParams.set('room', code);
    if (navigator.share) {
      await navigator.share({ title: '外滩漫游 · 同卷竞拍', url: url.href });
      return;
    }
    await navigator.clipboard.writeText(url.href);
    return '邀请链接已复制';
  },
  announce: (text) => (el('#caption').textContent = text),
  now: () => performance.now(),
  frame: (fn) => requestAnimationFrame(fn),
  cancel: (id) => cancelAnimationFrame(id),
  progress(n, total) {
    el('progress').max = total;
    el('progress').value = n;
    el('#loading span').textContent = '展开江岸   ' + n + ' / ' + total;
  },
  dimensions() {
    return {
      w: main.clientWidth,
      h: main.clientHeight,
      pixel: Math.max(1, window.devicePixelRatio || 1),
    };
  },
  resized() {
    signature = '';
  },
  focus() {
    surface.focus({ preventScroll: true });
  },
  locked: () => document.pointerLockElement === surface,
  unlock() {
    if (this.locked()) document.exitPointerLock?.();
  },
  lock() {
    this.focus();
    if (this.locked()) return this.unlock();
    try {
      surface.requestPointerLock()?.catch(() => this.app.toast('请拖动画面环顾'));
    } catch {
      this.app.toast('请拖动画面环顾');
    }
  },
  buzz() {
    navigator.vibrate?.(13);
  },
  phase(a) {
    main.dataset.screen = a.screen;
    const paused = !!a.session && !a.playing && !['finish', 'result'].includes(a.screen);
    main.dataset.phase = paused ? 'paused' : a.playing ? 'playing' : 'home';
    dialog.open = paused;
    if (window.parent !== window)
      window.parent.postMessage(
        {
          type: 'small-games:display-state',
          gameId: 'travel-bund',
          screen: a.playing ? 'playing' : 'home',
        },
        location.origin,
      );
    signature = '';
  },
  buttons(items, a) {
    const next = items
      .map((b) => [b.id, b.label, b.disabled, b.x, b.y, b.w, b.h].join('|'))
      .join('/');
    if (signature === next) return;
    signature = next;
    const { dx, dy, scale } = a.size,
      group = el('.settings-footer'),
      target = dialog.open ? group : bar;
    const focused = document.activeElement;
    bar.replaceChildren();
    group.replaceChildren();
    for (const b of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.id = b.id;
      btn.textContent = b.label;
      btn.disabled = b.disabled;
      btn.setAttribute('aria-label', b.label);
      if (b.id === 'look') btn.className = 'look-mode';
      if (b.id === 'resume') btn.className = 'primary';
      btn.style.cssText =
        'left:' +
        (dx + b.x * scale) +
        'px;top:' +
        (dy + b.y * scale) +
        'px;width:' +
        b.w * scale +
        'px;height:' +
        b.h * scale +
        'px';
      btn.onclick = (e) => {
        // Pointer paths use capture so a second thumb can press the shutter.
        // Keyboard and accessibility clicks have no accompanying pointer sequence.
        if (!e.detail) a.controls.trigger(b.id);
      };
      target.append(btn);
      if (focused?.id === b.id) btn.focus({ preventScroll: true });
    }
  },
  bind(app) {
    this.app = app;
    const ctl = app.controls;
    const point = (e) => {
      const { dx, dy, scale } = app.size,
        rect = main.getBoundingClientRect();
      const rotated = matchMedia('(orientation:portrait)').matches;
      return [
        ((rotated ? e.clientY - rect.top : e.clientX - rect.left) - dx) / scale,
        ((rotated ? rect.right - e.clientX : e.clientY - rect.top) - dy) / scale,
      ];
    };
    listen(main, 'pointerdown', (e) => {
      if (e.target.closest('form,#loading') || e.button !== 0) return;
      e.preventDefault();
      app.sound.wake();
      if (this.locked()) {
        app.shoot();
        return;
      }
      main.setPointerCapture?.(e.pointerId);
      ctl.down(e.pointerId, ...point(e));
    });
    listen(main, 'pointermove', (e) => {
      if (this.locked()) ctl.turn(e.movementX / app.size.scale, e.movementY / app.size.scale);
      else ctl.move(e.pointerId, ...point(e));
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      listen(main, event, (e) => ctl.up(e.pointerId, ...point(e), event !== 'pointerup'));
    }
    listen(
      main,
      'wheel',
      (e) => {
        if (app.playing) {
          e.preventDefault();
          app.zoom(app.camera.zoom * Math.exp(-e.deltaY * 0.002));
        }
      },
      { passive: false },
    );
    listen(document, 'pointerlockchange', () => {
      if (!this.locked()) this.released = performance.now();
      app.dirty();
    });
    listen(document, 'keydown', (e) => {
      if (!form.hidden) {
        if (e.code === 'Escape') form.reset();
        return;
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target?.tagName === 'BUTTON' && ['Space', 'Enter'].includes(e.code)) return;
      if (
        e.code === 'Escape' &&
        (this.locked() || performance.now() - (this.released || -500) < 180)
      ) {
        this.unlock();
        return;
      }
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code))
        e.preventDefault();
      ctl.key(e.code, true, e.repeat);
    });
    listen(document, 'keyup', (e) => ctl.key(e.code, false));
    listen(window, 'blur', () => ctl.reset());
    listen(window, 'resize', () => {
      if (form.hidden) app.resize();
    });
    listen(window, 'pagehide', (e) => (e.persisted ? app.hide(true) : app.dispose()));
    listen(window, 'pageshow', () => app.hide(false));
    listen(document, 'visibilitychange', () => app.hide(document.hidden));
    listen(surface, 'webglcontextlost', (e) => {
      e.preventDefault();
      app.hide(true);
    });
    listen(surface, 'webglcontextrestored', () => app.rebuild());
    snapshot = script?.registerSnapshot(() => app.snapshot());
    if (host.dev)
      unregister = script?.registerActions([
        {
          id: 'bund-roll',
          label: '试拍指定卷',
          input: { label: '卷号', min: 1, max: 12, value: 1 },
          dismiss: true,
          run: (n) => {
            if (!Number.isInteger(n) || !rolls[n - 1]) throw Error('请选择 1 到 12 卷');
            app.begin(rolls[n - 1]);
          },
        },
        {
          id: 'bund-studio',
          label: '试装与转盘',
          dismiss: true,
          run: () => {
            app.home();
            app.club.owned.balance = 500;
            app.open('rewards');
          },
        },
        { id: 'bund-show', label: '预览烟花', dismiss: true, run: () => app.celebrate() },
        { id: 'bund-home', label: '退出试拍', dismiss: true, run: () => app.home() },
      ]);
    globalThis.__bund = Object.freeze({ snapshot: () => app.snapshot() });
  },
  dispose() {
    ctrl.abort();
    snapshot?.();
    unregister?.();
    this.unlock();
  },
};
startBund(host)
  .then(() => el('#loading').remove())
  .catch((error) => {
    console.error(error);
    el('#loading span').textContent = '江岸暂未就绪，请重试';
    const retry = el('#loading button');
    retry.hidden = false;
    retry.onclick = () => location.reload();
  });
