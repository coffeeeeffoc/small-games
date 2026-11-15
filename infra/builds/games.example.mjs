/** 修改根目录 game-build.local.mjs，先 pnpm build:games --dry-run，再正式构建。
 * 仅填写公开应用信息、广告位和 API 地址；配置不包含服务端凭据。
 */
export default {
  version: 2,
  // outputRoot: '../small-games-artifacts/outputs', // 可相对工作树，也可填绝对路径。
  games: ['cops-robbers', 'cops-robbers-realtime', 'xiangqi-five'],
  targets: [
    {
      platform: 'taptap',
      type: 'h5',
      // 开广告时按游戏填写 H5 广告位。
      adUnits: {},
      // 可选云存档、排行榜与好友对战，使用各 H5 应用自己的公开配置。
      tapServices: {},
    },
    // 将 'night-overwatch' 加入根 games 后可启用微信目标，并按需给 H5 目标填写 games。
    // {
    //   platform: 'wechat', type: 'minigame', games: ['night-overwatch'], buildType: 'test',
    //   appIds: { 'night-overwatch': 'wx0123456789abcdef' },
    //   resourceUrls: { 'night-overwatch': 'https://cdn.example/night-wechat/{version}/' },
    // },
  ],
  ads: [false], // [false, true] 同时生成两种广告变体。
  backend: [false], // [false, true] 同时生成离线和在线变体。
  buildType: 'production', // development / test / production；--build-type 可覆盖全局默认。
  apiUrls: { production: 'https://api.nenggongzhiren.cn/small-games/v1' },
  // 测试服支持共用时在 apiUrls.test 填写；单游戏覆盖优先于全局和 CLI。
  gameOverrides: {}, // 例：{ 'night-overwatch': { buildType: 'test', apiUrls: { test: 'https://test.example/api/competition/v1' } } }
  localBackend: false, // true 仅允许本机 H5 HTTP 验证。
};
// 输出 outputs/game-builds/<批次>/taptap-h5/，单款 ZIP 上传到 H5 入口。
