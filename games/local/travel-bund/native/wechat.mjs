import { startBund } from '../src/night/game.mjs';
import { nativeStore } from '../src/night/archive.mjs';
import { roomCode } from '../src/night/race.mjs';

const sdk = globalThis.wx;
const surface = sdk.createCanvas();
const query = sdk.getLaunchOptionsSync?.()?.query || {};
const invite = (value) =>
  value?.game === 'travel-bund' && roomCode(value.room) ? value.room : null;
const raf =
  sdk.requestAnimationFrame?.bind(sdk) || globalThis.requestAnimationFrame?.bind(globalThis);
const cancel =
  sdk.cancelAnimationFrame?.bind(sdk) || globalThis.cancelAnimationFrame?.bind(globalThis);
const dev = globalThis.__SMALL_GAMES_BUILD__?.type === 'development';
function image(src) {
  return new Promise((resolve, reject) => {
    const img = sdk.createImage();
    img.onload = () => resolve(img);
    img.onerror = () => reject(Error('无法载入图像'));
    img.src = src;
  });
}
const share = (code) => ({
  title: code ? '来外滩挑战瞬间记忆' : '外滩漫游',
  query: code ? 'game=travel-bund&room=' + code : 'game=travel-bund',
});
const host = {
  surface,
  dev,
  identity: sdk,
  touch: true,
  room: invite(query),
  route: query.route,
  storage: async () => nativeStore(sdk),
  canvas: () => sdk.createCanvas(),
  image: (name) => image('resources/roll/' + name),
  player: (id) => {
    const voice = sdk.createInnerAudioContext();
    voice.src = 'sound/' + id + '.mp3';
    voice.onError?.(() => {});
    return voice;
  },
  get ads() {
    return globalThis.SmallGamesRewardAds;
  },
  async input(title, placeholder, max, value) {
    return new Promise((resolve) => {
      sdk.showModal({
        title,
        content: value,
        editable: true,
        placeholderText: placeholder,
        success: (res) => resolve(res.confirm ? (res.content || '').slice(0, max) : null),
        fail: () => resolve(null),
      });
    });
  },
  async share(code) {
    sdk.shareAppMessage(share(code));
  },
  announce() {},
  progress() {},
  focus() {},
  locked: () => false,
  unlock() {},
  buttons() {},
  phase() {},
  now: Date.now,
  frame: (fn) => (raf ? raf(() => fn(Date.now())) : setTimeout(() => fn(Date.now()), 16)),
  cancel: (id) => (cancel ? cancel(id) : clearTimeout(id)),
  dimensions() {
    const info = sdk.getWindowInfo?.() || sdk.getSystemInfoSync(),
      safe = info.safeArea;
    const w = info.windowWidth || info.screenWidth,
      h = info.windowHeight || info.screenHeight;
    const cap = sdk.getMenuButtonBoundingClientRect?.();
    if (w < h)
      return {
        w: h,
        h: w,
        rotate: true,
        pixel: Math.min(2.5, info.pixelRatio || 1),
        left: safe?.top || 0,
        right: h - (safe?.bottom || h),
      };
    return {
      w,
      h,
      pixel: Math.min(2.5, info.pixelRatio || 1),
      left: safe?.left || 0,
      right: w - (safe?.right || w),
      capsule: cap?.left > 0 ? w - cap.left : 104,
    };
  },
  buzz() {
    sdk.vibrateShort?.({ type: 'light', fail: () => {} });
  },
  bind(app) {
    const ctl = app.controls;
    const dispatch =
      (name, cancelled = false) =>
      (event) => {
        const { scale, dx, dy, rotate } = app.size;
        const changed = event.changedTouches;
        // On some hosts an end/cancel event only lists the fingers left
        // on screen. Never release those or leave the lifted stick active.
        if (name === 'up' && !changed?.length) {
          const live = new Set(Array.from(event.touches || [], (p) => p.identifier ?? 0));
          for (const [id, p] of ctl.pointers) if (!live.has(id)) ctl.up(id, p.x, p.y, cancelled);
          return;
        }
        const touch = Array.from(changed?.length ? changed : event.touches || []);
        for (const p of touch) {
          const x = p.clientX ?? p.x,
            y = p.clientY ?? p.y;
          const px = rotate ? y : x,
            py = rotate ? app.size.h * scale + dy * 2 - x : y;
          ctl[name](p.identifier ?? 0, (px - dx) / scale, (py - dy) / scale, cancelled);
        }
      };
    sdk.onTouchStart(dispatch('down'));
    sdk.onTouchMove(dispatch('move'));
    sdk.onTouchEnd(dispatch('up'));
    sdk.onTouchCancel?.(dispatch('up', true));
    sdk.onWindowResize?.(() => app.resize());
    sdk.onHide?.(() => app.hide(true));
    sdk.onShow?.((options) => {
      app.hide(false);
      const code = invite(options?.query);
      if (code && code !== app.rooms.room?.code && !app.session) app.join(code);
    });
    sdk.onShareAppMessage?.(() =>
      share(app.rooms.room?.status === 'waiting' ? app.rooms.room.code : ''),
    );
    sdk.onMemoryWarning?.(() => {
      if (!app.playing) app.thumbs.clear();
    });
    sdk.onAudioInterruptionBegin?.(() => app.sound.pause(true));
    sdk.onAudioInterruptionEnd?.(() => app.sound.pause(!!app.hidden));
    globalThis.__bund = Object.freeze({ snapshot: () => app.snapshot() });
  },
};
let starting = false;
async function launch() {
  if (starting) return;
  starting = true;
  sdk.showLoading?.({ title: '正在展开江岸', mask: true });
  try {
    await new Promise((success, fail) => sdk.loadSubpackage({ name: 'resources', success, fail }));
    await startBund(host);
    sdk.hideLoading?.();
  } catch (error) {
    console.error('外滩漫游启动失败', error?.message || error?.errMsg);
    starting = false;
    sdk.hideLoading?.();
    sdk.showModal({
      title: '江岸暂未就绪',
      content: '请检查网络连接和图形支持后重试。',
      confirmText: '重试',
      success: (r) => {
        if (r.confirm) void launch();
      },
    });
  }
}
void launch();
