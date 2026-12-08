import { carromLocalApi } from './games/local/carrom-club/network-config.mjs';

/** 仅填写公开的渠道配置。
 * pnpm build:games --dry-run validates; pnpm build:games builds without uploading.
 */
const nightBuild = {
  version: 2,
  // 构建批次放在仓库外，工作树只保留编译所需的临时文件。
  outputRoot: '../small-games-artifacts/outputs',
  games: [
    // 'cops-robbers',
    // 'cops-robbers-realtime',
    // 'xiangqi-five',
    'night-overwatch',
    // 'wulong-city',
    // 'carding-car',
    // 'letters-words2',
    // 'homebound-station',
    // 'bullet-garden',
    // 'merge-front',
    // 'tower-brake',
    // 'tetracube',
    // 'place-and-clear',
    // 'tianxia-chalu',
    // 'ball-roguelite',
    // 'flick-arena',
    // 'chase-thief',
    // 'moss-garden',
    // 'cage-rescue',
    // 'bullet-garden',
    // 'ashfall-front',
  ],
  targets: [
    {
      platform: 'taptap',
      type: 'h5',
      ads: [true],
      backend: [true],
      tapIdentityAppIds: { 'night-overwatch': 'tapmcjgwi2thafs87k' },
      adUnits: {
        // 'cops-robbers': '1054324',
        // 'cops-robbers-realtime': '1054324',
        // 'xiangqi-five': '1054324',
        // Verified per app through TapTap MCP on 2026-10-23 (H5 only).
        'night-overwatch': '1054323',
        'wulong-city': '1054323',
        'carding-car': '1054323',
        'letters-words2': '1054324',
        // Empty IDs keep rewards off; user-entered drafts below still need per-app MCP checks.
        'homebound-station': '',
        'merge-front': '',
        'tower-brake': '',
        tetracube: '',
        'place-and-clear': '',
        'tianxia-chalu': '',
        'flick-arena': '',
        'ball-roguelite': '',
        'bullet-garden': '1054324', // User-entered; App 1000882, portrait; MCP check pending.
        'chase-thief': '1054324', // User-entered; App 1003107, portrait; MCP check pending.
        'moss-garden': '1054324', // MCP verified 2026-10-27; App 1000893, portrait.
        'cage-rescue': '1054324', // User-entered; App 1000885, portrait; MCP check pending.
        'ashfall-front': '1054323', // User-entered; App 1000862, landscape; MCP check pending.
      },
      tapServices: {
        'cops-robbers': {
          enabled: true,
          appConsoleId: '982507',
          appId: 'tapmcxkgyp8f6atdqr',
          leaderboardId: 'z3nf6zkrricapllh2k',
        },
        'cops-robbers-realtime': {
          enabled: true,
          appConsoleId: '980554',
          appId: 'tapmc7uoynpdag3hl5',
          leaderboardId: 'vkxuarn8divk17o04z',
        },
        'xiangqi-five': {
          enabled: true,
          appConsoleId: '982449',
          appId: 'tapmcyzizzcvo4amav',
          leaderboardId: 'mdgzfvle71ugtv1ird',
        },
      },
    },
    {
      platform: 'wechat',
      type: 'minigame',
      games: ['night-overwatch'],
      buildType: 'test',
      ads: [false],
      backend: [true],
      appIds: { 'night-overwatch': 'wx8f283351143d2dd3' },
      resourceUrls: {
        'night-overwatch': 'https://nas.hc2a5c9f0.nyat.app:29549/night-wechat/{version}/',
      },
      latestDirs: {
        'night-overwatch': '../outputs-night-overwatch/wechat-mini-game',
      },
    },
  ],
  ads: [false],
  backend: [false],
  // development：开发测试包；test：普通测试包；production：正式包。
  // 命令行 --build-type 覆盖此默认值；单游戏 buildType 优先级更高。
  buildType: 'production',
  apiUrls: {
    production: 'https://api.nenggongzhiren.cn/small-games/v1',
  },
  gameOverrides: {
    'night-overwatch': {
      // 该 API 路径用于夜航；克朗棋使用独立的 /carrom-test/ 路径。
      apiUrls: { test: 'https://nas.hc2a5c9f0.nyat.app:29549/api/competition/v1' },
    },
  },
  localBackend: false,
};

// 修改此处即可切换默认项目，也可用 SMALL_GAMES_BUILD_PROFILE 临时选择。
const profiles = {
  'night-overwatch': nightBuild,
  'carrom-club': {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: ['carrom-club'],
    buildType: 'development', // development 显示调试入口；test / production 关闭。
    localBackend: true, // 允许 H5 开发包连接本机。微信联网需可访问的 HTTPS 地址。
    apiUrls: {
      test: process.env.CARROM_API_URL || carromLocalApi,
      ...(process.env.CARROM_PRODUCTION_API_URL
        ? { production: process.env.CARROM_PRODUCTION_API_URL }
        : {}),
    },
    ads: [false],
    backend: [process.env.CARROM_OFFLINE !== '1'],
    targets: [
      {
        platform: 'taptap',
        type: 'h5',
        adUnits: { 'carrom-club': process.env.CARROM_TAPTAP_AD_UNIT_ID || '' },
      },
      {
        platform: 'wechat',
        type: 'minigame',
        appIds: {
          'carrom-club':
            process.env.CARROM_WECHAT_APP_ID || process.env.CARROM_WECHAT_TEST_APP_ID || '',
        },
        adUnits: { 'carrom-club': process.env.CARROM_WECHAT_AD_UNIT_ID || '' },
      },
    ],
    gameOverrides: {
      'carrom-club': {
        endlessRules: {
          missLimit: 2,
          tiers: [
            { through: 2, points: 1 },
            { through: 5, points: 2 },
            { through: 10, points: 3 },
          ],
          extraEvery: 5,
          extraPoints: 1,
        },
      },
    },
  },
};
export const carromBuild = profiles['carrom-club'];
const selected = process.env.SMALL_GAMES_BUILD_PROFILE || 'carrom-club';
if (!Object.hasOwn(profiles, selected)) throw Error('未知打包配置 ' + selected);
export default profiles[selected];
