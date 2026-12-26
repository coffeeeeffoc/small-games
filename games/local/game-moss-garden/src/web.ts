import { createProgressStorage } from './storage.ts';
import type { GameHost } from '@coffeeeeffoc/game-contract';
import type { CanvasPointerEvent } from '@coffeeeeffoc/canvas-game-adapter';
import { createHintRewards } from './rewards.ts';
import '../dev-mode.js';
import { createMossGame } from './controller.ts';
import { isAccessibleActionClick } from './web-input.ts';
import { defaultMossGardenEnvelope, mossGardenManifest, validateMossContent } from './canvas.ts';
import { resultTitle, type View, type HitArea } from './render.ts';
import './style.css';
import { createH5Publishing, type AdProvider } from '../../../../platforms/h5/publishing.js';

const root = document.querySelector<HTMLElement>('#garden')!;
const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const controls = document.querySelector<HTMLElement>('#controls')!;
const status = document.querySelector<HTMLElement>('#status')!;
const abort = new AbortController();
const options = { signal: abort.signal };
const hintRewards = createHintRewards(
  globalThis as typeof globalThis & Parameters<typeof createHintRewards>[0],
);
const host: GameHost = {
  session: {
    gameId: 'moss-garden',
    gameVersion: mossGardenManifest.version,
    releaseChannel: 'stable',
    adAuthority: 'none',
    sessionId: 'moss-garden-local',
    locale: 'zh-CN',
    capabilities: ['content', 'storage', 'advertising'],
  },
  content: {
    async load() {
      return defaultMossGardenEnvelope;
    },
  },
  storage: createProgressStorage(),
  ads: hintRewards,
  telemetry: { async track() {} },
  navigation: { async navigate() {} },
};
let pointerListener: ((event: CanvasPointerEvent) => void) | null = null;
let actionListener: ((id: string) => void) | null = null;
const activePointers = new Map<number, { x: number; y: number }>();
const buttons = new Map<string, HTMLButtonElement>();
let game: Awaited<ReturnType<typeof createMossGame>> | null = null;
const clips = new Map<string, HTMLAudioElement>();
let unlockedAudio = false;
const media = (name: string) => {
  let clip = clips.get(name);
  if (!clip) {
    clip = new Audio('./moon/' + name + '.mp3');
    clip.loop = name === 'meadow';
    clip.volume = clip.loop ? 0.42 : name === 'pop' ? 0.48 : 0.86;
    clips.set(name, clip);
  }
  return clip;
};
function music(wanted: boolean) {
  if (!wanted || document.hidden || !unlockedAudio) {
    clips.get('meadow')?.pause();
    return;
  }
  const clip = media('meadow');
  if (clip.paused) void clip.play().catch(() => {});
}
function silence() {
  clips.forEach((clip) => clip.pause());
}
function vibrate() {
  try {
    navigator.vibrate?.(12);
  } catch {
    /* Haptics are optional */
  }
}

let publishingPaused = false;
const challengeParams = new URLSearchParams(location.search);
const challengeNumber = (key: string, maximum: number) => {
  const raw = challengeParams.get(key);
  return challengeParams.getAll(key).length === 1 &&
    /^\d{1,9}$/.test(raw || '') &&
    Number(raw) <= maximum
    ? Number(raw)
    : null;
};
const challengeHints = challengeNumber('targetHints', 10000),
  challengeMistakes = challengeNumber('targetMistakes', 10000),
  challengeTime = challengeNumber('targetTime', 604800000);
const challengeGoal =
  challengeHints !== null && challengeMistakes !== null && challengeTime !== null
    ? { hints: challengeHints, mistakes: challengeMistakes, elapsedMs: challengeTime }
    : undefined;
const publishingConfig = (
  globalThis as typeof globalThis & {
    SmallGamesPublishingConfig?: {
      adMode?: 'mock' | 'off' | 'host';
      provider?: AdProvider;
      publicUrl?: string;
    };
  }
).SmallGamesPublishingConfig;
const publishing = createH5Publishing({
  gameId: 'moss-garden',
  title: '一行一只兔',
  adMode: publishingConfig?.adMode ?? 'off',
  provider: publishingConfig?.provider,
  publicUrl: publishingConfig?.publicUrl,
  pause() {
    const wasSuspended = game?.isSuspended() ?? false;
    publishingPaused = true;
    cancel();
    game?.pause();
    silence();
    return () => {
      publishingPaused = false;
      if (!wasSuspended && !document.hidden) game?.resume();
    };
  },
});

let menu: View['menu'];
function resize() {
  cancel();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(root.clientWidth * ratio);
  canvas.height = Math.round(root.clientHeight * ratio);
  const tap = (window as any).SmallGamesTapViewport;
  if (tap) {
    const bounds = canvas.getBoundingClientRect();
    const ratio = canvas.width / bounds.width;
    menu = {
      safeTop: (tap.top - bounds.top) * ratio,
      left: (tap.menu.left - bounds.left - 6) * ratio,
      right: (tap.menu.right - bounds.left + 6) * ratio,
      top: (tap.menu.top - bounds.top - 6) * ratio,
      bottom: (tap.menu.bottom - bounds.top + 6) * ratio,
    };
  } else menu = undefined;
  game?.redraw();
}
function emit(event: PointerEvent, phase: CanvasPointerEvent['phase']) {
  const bounds = canvas.getBoundingClientRect();
  const x = ((event.clientX - bounds.left) * canvas.width) / bounds.width;
  const y = ((event.clientY - bounds.top) * canvas.height) / bounds.height;
  if (phase === 'down') {
    unlockedAudio = true;
    activePointers.set(event.pointerId, { x, y });
    root.setPointerCapture?.(event.pointerId);
  } else if (!activePointers.has(event.pointerId)) return;
  if (phase === 'move') activePointers.set(event.pointerId, { x, y });
  if (phase === 'up' || phase === 'cancel') activePointers.delete(event.pointerId);
  pointerListener?.({ phase, x, y, pointerId: event.pointerId });
  if ((phase === 'up' || phase === 'cancel') && root.hasPointerCapture?.(event.pointerId))
    root.releasePointerCapture(event.pointerId);
  event.preventDefault();
}
function cancel() {
  for (const [pointerId, point] of activePointers)
    pointerListener?.({ ...point, pointerId, phase: 'cancel' });
  activePointers.clear();
}
for (const [name, phase] of [
  ['pointerdown', 'down'],
  ['pointermove', 'move'],
  ['pointerup', 'up'],
  ['pointercancel', 'cancel'],
  ['lostpointercapture', 'cancel'],
] as const)
  root.addEventListener(name, (event) => emit(event, phase), options);
root.addEventListener(
  'click',
  (event) => {
    // Pointer gestures already dispatch once; keyboard and screen-reader clicks use actions.
    if (!isAccessibleActionClick(event)) return;
    unlockedAudio = true;
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-hit-id]');
    if (button) actionListener?.(button.dataset.hitId!);
  },
  options,
);
let previousLayout = '';
function mirror(view: View, hits: HitArea[]) {
  const fingerprint = JSON.stringify([
    view.page,
    view.width,
    view.height,
    view.mode,
    view.level.id,
    view.levelChapter,
    view.guide,
    view.puzzle.placed,
    view.puzzle.excluded,
    view.notice,
    view.puzzle.message,
    view.hintBusy,
    view.readOnly,
    hits,
  ]);
  if (previousLayout === fingerprint) return;
  previousLayout = fingerprint;
  const live = new Set(hits.map((hit) => hit.id));
  for (const [id, button] of buttons)
    if (!live.has(id)) {
      button.remove();
      buttons.delete(id);
    }
  for (const hit of hits) {
    let button = buttons.get(hit.id);
    if (!button) {
      button = document.createElement('button');
      button.type = 'button';
      button.dataset.hitId = hit.id;
      controls.append(button);
      buttons.set(hit.id, button);
    }
    button.setAttribute('aria-label', hit.label);
    button.textContent = hit.label;
    button.dataset.action = hit.id === 'home:start' ? 'start' : hit.id;
    button.style.left = `${(hit.x / view.width) * 100}%`;
    button.style.top = `${(hit.y / view.height) * 100}%`;
    button.style.width = `${(hit.width / view.width) * 100}%`;
    button.style.height = `${(hit.height / view.height) * 100}%`;
    if (hit.id.startsWith('cell:'))
      button.setAttribute(
        'aria-pressed',
        String(view.puzzle.placed.includes(Number(hit.id.slice(5)))),
      );
    else if (hit.id === 'play:seed' || hit.id === 'play:mark')
      button.setAttribute('aria-pressed', String(hit.id === `play:${view.mode}`));
  }
  const title =
    view.page === 'result'
      ? resultTitle(view)
      : view.page === 'play' || view.page === 'pause'
        ? `第 ${view.level.number} 关 · ${view.level.title}`
        : view.page === 'levels'
          ? `关卡选择 · 第 ${view.levelChapter ?? 1} 章`
          : '一行一只兔';
  canvas.setAttribute('aria-label', title);
  status.textContent =
    view.page === 'result'
      ? `${title}，${view.level.title} ${view.notice}`
      : view.notice ||
        (view.page === 'play' ? view.puzzle.message : '') ||
        view.guide ||
        (view.readOnly ? '进度仅在本次游玩中有效' : '');
  root.dataset.page = view.page;
}
function feedback(kind: 'place' | 'mark' | 'win', sound: boolean, vibration: boolean) {
  if (vibration) vibrate();
  if (!sound || document.hidden) return;
  try {
    const clip = media({ place: 'pop', mark: 'pencil', win: 'stars' }[kind]);
    clip.currentTime = 0;
    void clip.play().catch(() => {});
  } catch {
    /* Optional audio. */
  }
}
resize();
window.addEventListener('resize', resize, options);
window.addEventListener(
  'blur',
  () => {
    cancel();
    game?.pause();
    silence();
  },
  options,
);
window.addEventListener(
  'focus',
  () => {
    if (!publishingPaused) game?.resume();
  },
  options,
);
document.addEventListener(
  'visibilitychange',
  () => {
    if (document.hidden) {
      cancel();
      game?.pause();
      silence();
    } else if (!publishingPaused) game?.resume();
  },
  options,
);
window.addEventListener(
  'pagehide',
  () => {
    cancel();
    game?.cancelPendingHint();
    game?.pause();
  },
  options,
);
window.addEventListener(
  'pageshow',
  () => {
    if (!publishingPaused) game?.resume();
    resize();
  },
  options,
);

try {
  validateMossContent(defaultMossGardenEnvelope);
  game = await createMossGame(
    {
      canvas,
      native: false,
      loadImage(src) {
        return new Promise<HTMLImageElement>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = () => reject(new Error('Image unavailable'));
          img.src = './' + src;
        });
      },
      onMusic: music,
      vibrate,
      reduceMotion: () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
      canReward: () =>
        publishingConfig?.adMode !== 'off' &&
        !!(globalThis as typeof globalThis & { SmallGamesRewardAds?: unknown }).SmallGamesRewardAds,

      challengeLevel:
        challengeParams.getAll('level').length === 1
          ? (challengeParams.get('level') ?? undefined)
          : undefined,
      challengeGoal,
      cancelHint: () => hintRewards.cancel(),
      minimumTouchSize: () => 44 * Math.min(window.devicePixelRatio || 1, 2),
      async naturalBreak() {
        await publishing.interstitial({ placement: 'result-exit', naturalBreak: true });
      },
      async shareChallenge(result) {
        const response = await publishing.share({
          text: `一行一只兔第 ${result.levelNumber} 关：${Math.floor(result.elapsedMs / 1000)} 秒，${result.hints} 次提示、${result.mistakes} 次调整。同一块草场，看看谁先把小兔送回家！`,
          params: {
            level: result.levelId,
            targetHints: Math.min(10000, result.hints),
            targetMistakes: Math.min(10000, result.mistakes),
            targetTime: Math.min(604800000, Math.floor(result.elapsedMs)),
          },
        });
        return response.status === 'copied'
          ? '同关挑战链接已复制'
          : ['failed', 'unavailable'].includes(response.status)
            ? '分享暂不可用，仍可继续解题'
            : '';
      },
      dev: window.SmallGamesDev?.isEnabled() ?? false,
      onTap() {
        return () => {};
      },
      onPointer(listener) {
        pointerListener = listener;
        return () => {
          pointerListener = null;
        };
      },
      onAction(listener) {
        actionListener = listener;
        return () => {
          actionListener = null;
        };
      },
      menu: () => menu,
      onView: mirror,
      feedback,
    },
    host,
  );
  if (window.SmallGamesDev?.isEnabled()) {
    window.SmallGamesDev.registerActions([
      { id: 'moss-select', label: '任意选关（1–1000）', run: () => game?.act('dev:select') },
      { id: 'moss-next', label: '下一关（试玩）', run: () => game?.act('dev:next') },
      { id: 'moss-solve', label: '完成本关（试玩）', run: () => game?.act('dev:solve') },
    ]);
    window.SmallGamesDev.registerSnapshot(() => game?.snapshot());
  }
} catch {
  const error = document.createElement('div');
  error.id = 'load-error';
  const text = document.createElement('p');
  text.textContent = '草场暂时没有打开，请重新试一次。';
  const button = document.createElement('button');
  button.textContent = '重新打开';
  button.addEventListener('click', () => location.reload());
  error.append(text, button);
  root.append(error);
}
