import {
  createGameServices,
  createRunRecorder,
} from '../../../../platforms/competition/game-services.js';
const bili = globalThis.__COMPETITION_CONFIG__?.platform === 'bilibili';
const sdk = bili ? globalThis.bl : globalThis.wx;
let services, recorder;
globalThis.__towerHost = {
  sdk,
  watchInvites(receive) {
    if (bili || !sdk?.onShow || !sdk?.offShow) return;
    const onShow = ({ query } = {}) => {
      if (query && Object.prototype.hasOwnProperty.call(query, 'towerRoom'))
        receive(query.towerRoom);
    };
    sdk.onShow(onShow);
    return () => sdk.offShow(onShow);
  },
  insets() {
    let info = {},
      capsule;
    try {
      info = sdk?.getWindowInfo?.() || sdk?.getSystemInfoSync?.() || {};
    } catch {}
    try {
      capsule = sdk?.getMenuButtonBoundingClientRect?.();
    } catch {}
    return {
      top: Math.max(capsule?.bottom || 56, info.safeArea?.top || 0),
      bottom:
        info.safeArea && info.screenHeight
          ? Math.max(0, info.screenHeight - info.safeArea.bottom)
          : 0,
    };
  },
  haptic() {
    try {
      sdk.vibrateShort?.({ type: 'light' });
    } catch {}
  },
  get raceApi() {
    return services;
  },
  connect({ version, status }) {
    if (!globalThis.__COMPETITION_CONFIG__.enabled) return;
    services = createGameServices({ gameId: 'tower-brake', ruleVersion: version, storage: sdk });
    recorder = createRunRecorder(services, { onStatus: status });
    services
      .metadata()
      .then(() => (this.available = true))
      .catch(() => (this.available = false));
  },
  start(options) {
    return recorder?.start(options);
  },
  record(input, ticks) {
    recorder?.record(input, ticks);
  },
  invalidate(reason) {
    recorder?.invalidate(reason);
  },
  finish() {
    return recorder?.finish();
  },
  sync() {},
  async leaderboard(boardId) {
    try {
      const data = await services.leaderboard({ boardId });
      return (
        data.top
          .slice(0, 8)
          .map((row) => row.rank + '. ' + row.name + '   ' + row.score)
          .join('\n') || '暂无成绩'
      );
    } catch {
      return '暂时无法读取成绩';
    }
  },
  shareRoom:
    bili || typeof sdk?.shareAppMessage !== 'function'
      ? undefined
      : async (code) => {
          sdk.shareAppMessage({
            title: '穿云落星 · 来我的风铃竞速公开房',
            query: 'towerRoom=' + encodeURIComponent(code),
          });
          return '已打开系统分享';
        },
  share:
    bili || typeof sdk?.shareAppMessage !== 'function'
      ? undefined
      : async (level, score) => {
          sdk.shareAppMessage({
            title: '穿云落星 · 一起来挑战风铃塔',
            query:
              'challenge=tower-v1&level=' + encodeURIComponent(level) + '&targetScore=' + score,
          });
          return '已打开分享';
        },
};
