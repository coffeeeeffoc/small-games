import {
  createGameServices,
  createRunRecorder,
} from '../../../../platforms/competition/game-services.js';
let services, recorder;
globalThis.__towerHost = {
  get raceApi() {
    return services;
  },
  connect({ version, status }) {
    if (!globalThis.__COMPETITION_CONFIG__.enabled) return;
    services = createGameServices({ gameId: 'tower-brake', ruleVersion: version, storage: wx });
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
  async share(level, score) {
    wx.shareAppMessage({
      title: '穿云落星 · 一起来挑战风铃塔',
      query: 'challenge=tower-v1&level=' + encodeURIComponent(level) + '&targetScore=' + score,
    });
    return '已打开分享';
  },
};
