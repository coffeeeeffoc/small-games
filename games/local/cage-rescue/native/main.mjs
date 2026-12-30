import {
  createGameServices,
  createRunRecorder,
} from '../../../../platforms/competition/game-services.js';
import { createDevSession, drawDevPages } from '../../../../platforms/dev-tools/session.mjs';
import { RescueApp } from '../src/app.mjs';
import { nativeArchive } from '../src/archive.mjs';
import { nativeAudio } from '../src/audio.mjs';
import { artFiles, clamp } from '../src/paint.mjs';
import { RANKED_RULE_VERSION } from '../src/core.mjs';

const config = globalThis.__COMPETITION_CONFIG__;
const sdk = config.platform === 'bilibili' ? globalThis.bl : globalThis.wx;
const canvas = (config.platform === 'bilibili' && globalThis.__biliGameCanvas) || sdk.createCanvas(),
  ctx = canvas.getContext('2d');
const dev = globalThis.__SMALL_GAMES_BUILD__?.type === 'development';
const session = dev
  ? createDevSession({ wx: sdk, console: globalThis.console }, true, [
      { id: 'routes', label: '全航线试玩', initial: false },
    ])
  : null;
const art = {};
let app,
  dpr = 1,
  width,
  height,
  area,
  loaded = 0,
  retry = false,
  busy = false,
  editing = null,
  hidden = false,
  last = 0,
  paint = 0;
const frame =
  sdk.requestAnimationFrame?.bind(sdk) ||
  globalThis.requestAnimationFrame?.bind(globalThis) ||
  ((fn) => setTimeout(fn, 16));
function windowSize() {
  const info = sdk.getWindowInfo?.() || sdk.getSystemInfoSync();
  const safe = info.safeArea;
  let capsule;
  try {
    capsule = sdk.getMenuButtonBoundingClientRect?.();
  } catch {}
  width = info.windowWidth || info.screenWidth;
  height = info.windowHeight || info.screenHeight;
  dpr = Math.min(2.5, info.pixelRatio || 1, 1170 / width);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const top = Math.max(safe?.top || 0, (capsule?.bottom || 0) + 4),
    bottom = Math.max(0, height - (safe?.bottom || height));
  area = { top, bottom };
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (app) app.resize(width, height, area);
}
function background() {
  ctx.fillStyle = '#62bfe8';
  ctx.fillRect(0, 0, width, height);
  if (art.port) ctx.drawImage(art.port, 0, 0, width, height);
}
function loading() {
  background();
  const w = Math.min(width * 0.74, 303);
  if (art.title) ctx.drawImage(art.title, (width - w) / 2, height * 0.45 - w * 0.37, w, w * 0.666);
  const y = height * 0.67;
  ctx.fillStyle = '#12354f';
  ctx.fillRect(width * 0.225, y, width * 0.55, 9);
  ctx.fillStyle = '#ffca28';
  ctx.fillRect(width * 0.225 + 1, y + 1, ((width * 0.55 - 2) * loaded) / artFiles.length, 7);
  ctx.fillStyle = '#10324e';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(retry ? '载入未完成，点此重试' : '准备飞行…', width * 0.5, y + 34);
}
function keyboard(params, done) {
  if (editing) return;
  if (!sdk.showKeyboard || !sdk.onKeyboardConfirm) return app.toast('当前设备无法输入');
  editing = { ...params, done };
  const update = (e) => {
    if (editing) editing.value = e.value;
  };
  const end = (value) => {
    if (!editing || editing.done !== done) return;
    editing = null;
    sdk.offKeyboardInput?.(update);
    sdk.offKeyboardConfirm?.(ok);
    sdk.offKeyboardComplete?.(cancel);
    sdk.hideKeyboard?.({});
    done(value);
  };
  const cancel = () => end(null),
    ok = (e) => end(e.value);
  sdk.onKeyboardInput?.(update);
  sdk.onKeyboardComplete?.(cancel);
  sdk.onKeyboardConfirm(ok);
  sdk.showKeyboard({
    defaultValue: params.value,
    maxLength: params.limit,
    multiple: false,
    confirmHold: false,
    confirmType: 'done',
    fail: cancel,
  });
}
function share({ text, params = {} }) {
  if (!sdk.shareAppMessage) return { status: 'unavailable' };
  const query = Object.entries(params)
    .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(v))
    .join('&');
  sdk.shareAppMessage({ title: text, query });
  return { status: 'shared' };
}
function diagnostics(u, a, v) {
  const ink = '#12324e';
  drawDevPages(session, v.id, v.page, {
    header(title, subtitle) {
      u.header(title);
      u.panel(13, 74, 364, 478, 24, 'paper', 4);
      u.text(subtitle, 195, 107, 16, ink);
    },
    go: (id) => () => a.open(id),
    refresh() {},
    setPage: (n) => (v.page = n),
    row: (label, y, act) => u.btn('dev-' + y, label, [34, y - 11, 322, 45], act, { sz: 17 }),
    line: (text, y) => u.text(text, 27, y + 12, 14, ink, 'left', 336),
    tip: (text, y) => u.text(text, 195, y, 17, ink),
    nav: (page, total) => {
      if (total > 1) u.pages(v, total, 1, 569);
    },
  });
}
function draw() {
  if (!app) return;
  const { scale, top, left, h } = app.size;
  ctx.save();
  ctx.translate(left, top);
  ctx.scale(scale, scale);
  // Background artwork spans the capsule and bottom safe areas. Controls stay inset.
  app.draw();
  if (editing) {
    const u = app.u;
    u.rect(0, 0, 390, h, 0, '#0c304794');
    u.panel(27, 99, 336, 115, 21, 'paper', 4);
    u.text(editing.title, 195, 133, 18);
    u.text(
      editing.secret ? '•'.repeat(editing.value.length) : editing.value,
      195,
      178,
      16,
      '#604220',
      'center',
      293,
    );
  }
  ctx.restore();
}
let epoch = 0;
function loop(generation = ++epoch) {
  if (hidden || generation !== epoch) return;
  const now = Date.now(),
    dt = last ? clamp((now - last) * 0.001, 0, 0.125) : 0;
  last = now;
  app.tick(dt);
  if (
    app.screen === 'play' ||
    (app.shouldPaint() && now - paint >= (app.settings.reduce ? 65 : 31))
  ) {
    draw();
    paint = now;
  }
  frame(() => loop(generation));
}
function touch(type) {
  return (event) => {
    if (retry && type === 'pointerDown') {
      void start();
      return;
    }
    if (!app || editing || hidden) return;
    const { scale, top, left } = app.size;
    for (const t of Array.from(event.changedTouches || event.touches || [])) {
      const x = ((t.clientX ?? t.x) - left) / scale,
        y = ((t.clientY ?? t.y) - top) / scale;
      app[type](t.identifier ?? 0, x, y);
    }
    if (type !== 'pointerMove') draw();
  };
}
async function loadImage(file, prefix = '') {
  const name = file.split('.')[0];
  if (art[name]) return;
  const image = sdk.createImage();
  await new Promise((ok, fail) => {
    image.onload = ok;
    image.onerror = () => fail(new Error('无法载入 ' + file));
    image.src = prefix + 'art/' + file;
  });
  art[name] = image;
  loaded++;
  loading();
}
async function start() {
  if (busy) return;
  busy = true;
  retry = false;
  try {
    windowSize();
    loading();
    await Promise.all(['port.jpg', 'title.png'].map((f) => loadImage(f)));
    await new Promise((ok, fail) => sdk.loadSubpackage({ name: 'resources', success: ok, fail }));
    await Promise.all(artFiles.map((f) => loadImage(f, 'resources/')));
    const api = config.enabled
      ? createGameServices({
          gameId: 'cage-rescue',
          ruleVersion: RANKED_RULE_VERSION,
          storage: sdk,
        })
      : null;
    const game = new RescueApp({
      ctx,
      art,
      dev,
      session,
      diagnostics: dev ? diagnostics : null,
      bleed: true,
      api,
      authority: api?.authority,
      recorder: api ? (onStatus) => createRunRecorder(api, { onStatus }) : null,
      audio: nativeAudio(sdk, 'resources/sounds/'),
      storage: nativeArchive(sdk),
      query: sdk.getLaunchOptionsSync?.()?.query,
      share,
      input: keyboard,
      haptic: () => sdk.vibrateShort?.({ type: 'light' }),
      copy: (data) => new Promise((ok, fail) => sdk.setClipboardData({ data, success: ok, fail })),
      get reward() {
        const port = globalThis.SmallGamesRewardAds;
        return !dev && port && (port.available || port.pending) ? port : null;
      },
    });
    game.resize(width, height, area);
    await game.init();
    app = game;
    globalThis.__cageRescue = Object.freeze({ snapshot: () => game.snapshot() });
    if (hidden) game.visibility(true);
    else loop();
  } catch (e) {
    console.error('云港载入失败', e?.errMsg || e?.message);
    retry = true;
    loading();
  } finally {
    busy = false;
  }
}
sdk.onTouchStart(touch('pointerDown'));
sdk.onTouchMove(touch('pointerMove'));
sdk.onTouchEnd(touch('pointerUp'));
sdk.onTouchCancel?.(() => app?.cancelTouch());
sdk.onWindowResize?.(() => {
  windowSize();
  background();
  if (app) draw();
  else loading();
});
sdk.onHide(() => {
  hidden = true;
  app?.visibility(true);
});
sdk.onShow((info) => {
  const resume = hidden;
  hidden = false;
  last = 0;
  if (!app) return;
  if (info?.query) app.incoming(info.query);
  if (resume) {
    app.visibility(false);
    loop();
  }
});
sdk.onShareAppMessage?.(() => ({
  title: '打破笼子接住人 · 加入云港救援队',
  query:
    app?.rooms.room?.status === 'waiting' && !app.rooms.room.quickMatch
      ? 'room=' + app.rooms.room.code
      : '',
}));
void start();
