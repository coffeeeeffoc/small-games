import { clubGames, localApi } from './platforms/creator-club/stage.mjs';
import { carromLocalApi } from './games/local/carrom-club/network-config.mjs';

/** 仅填写公开的渠道配置。
 * pnpm build:games --dry-run validates; pnpm build:games builds without uploading.
 */
const nightBuild = {
  version: 2,
  // 历史批次放在仓库外。各游戏的固定渠道目录由构建器更新。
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
        'bullet-garden': '1065042', // MCP verified 2026-12-24; App 1000882, portrait.
        'chase-thief': '1054324', // MCP verified 2026-12-22; App 1003107, portrait.
        'moss-garden': '1054324', // MCP verified 2026-10-27; App 1000893, portrait.
        'cage-rescue': '1054324', // MCP verified 2026-12-22; App 1000885, portrait.
        'ashfall-front': '1065044', // MCP 2026-12-25, App 1000862, landscape.
        'vibeJam-myself-nullrange': '1065044', // MCP 2026-12-25, App 1206035, landscape.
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
        'night-overwatch': {
          test: 'https://nas.hc2a5c9f0.nyat.app:29549/night-wechat/{version}/',
          production:
            'https://small-games-1304037822.cos.ap-shanghai.myqcloud.com/small-games/releases/night-wechat/{version}/',
        },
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

// 三款游戏可整批构建，或通过 SMALL_GAMES_BUILD_PROFILE 单独选择。
// 空白广告位保持关闭。只给已开通的游戏填入本应用所属的 ID 即可启用。
// 也可直接在下方各字段填写公开 ID。登录密钥只在服务器配置。
const clubChannels = {
  'cops-robbers': {
    wechatApp: process.env.COPS_ROBBERS_WECHAT_APP_ID || '',
    wechatAd: process.env.COPS_ROBBERS_WECHAT_AD_UNIT_ID || '',
    tapAd: process.env.COPS_ROBBERS_TAPTAP_AD_UNIT_ID || '',
    tapNativeApp: process.env.COPS_ROBBERS_TAPTAP_MINIAPP_ID || '',
    tapNativeAd: process.env.COPS_ROBBERS_TAPTAP_NATIVE_AD_UNIT_ID || '',
    tapLogin: process.env.COPS_ROBBERS_TAPTAP_LOGIN === '1',
  },
  'cops-robbers-realtime': {
    wechatApp: process.env.COPS_ROBBERS_REALTIME_WECHAT_APP_ID || '',
    wechatAd: process.env.COPS_ROBBERS_REALTIME_WECHAT_AD_UNIT_ID || '',
    tapAd: process.env.COPS_ROBBERS_REALTIME_TAPTAP_AD_UNIT_ID || '',
    tapNativeApp: process.env.COPS_ROBBERS_REALTIME_TAPTAP_MINIAPP_ID || '',
    tapNativeAd: process.env.COPS_ROBBERS_REALTIME_TAPTAP_NATIVE_AD_UNIT_ID || '',
    tapLogin: process.env.COPS_ROBBERS_REALTIME_TAPTAP_LOGIN === '1',
  },
  'courtyard-chess': {
    wechatApp: process.env.COURTYARD_CHESS_WECHAT_APP_ID || '',
    wechatAd: process.env.COURTYARD_CHESS_WECHAT_AD_UNIT_ID || '',
    tapAd: process.env.COURTYARD_CHESS_TAPTAP_AD_UNIT_ID || '',
    tapLogin: false,
  },
  'xiangqi-five': {
    wechatApp: process.env.XIANGQI_FIVE_WECHAT_APP_ID || '',
    wechatAd: process.env.XIANGQI_FIVE_WECHAT_AD_UNIT_ID || '',
    tapAd: process.env.XIANGQI_FIVE_TAPTAP_AD_UNIT_ID || '',
    tapNativeApp: process.env.XIANGQI_FIVE_TAPTAP_MINIAPP_ID || '',
    tapNativeAd: process.env.XIANGQI_FIVE_TAPTAP_NATIVE_AD_UNIT_ID || '',
    tapLogin: process.env.XIANGQI_FIVE_TAPTAP_LOGIN === '1',
  },
};
function clubProfile(games) {
  const map = (f) => Object.fromEntries(games.map((game) => [game, f(clubChannels[game], game)]));
  return {
    version: 2,
    games,
    outputRoot: nightBuild.outputRoot,
    buildType: 'development',
    localBackend: true,
    apiUrls: {
      test: process.env.CLUB_GAMES_API_URL || localApi,
      ...(process.env.CLUB_GAMES_PRODUCTION_API_URL
        ? { production: process.env.CLUB_GAMES_PRODUCTION_API_URL }
        : {}),
    },
    ads: [false],
    backend: [process.env.CLUB_GAMES_OFFLINE !== '1'],
    targets: [
      {
        platform: 'taptap',
        type: 'h5',
        ads: 'configured',
        adUnits: map((c) => c.tapAd),
        tapServices: map((c, id) =>
          c.tapLogin ? nightBuild.targets[0].tapServices[id] : { enabled: false },
        ),
      },
      {
        platform: 'wechat',
        type: 'minigame',
        ads: 'configured',
        appIds: map((c) => c.wechatApp),
        adUnits: map((c) => c.wechatAd),
      },
      // TapTap 原生小游戏使用本机的官方插件，独立于 H5。
      ...(!games.includes('courtyard-chess') && process.env.CLUB_GAMES_TAPTAP_NATIVE === '1'
        ? [
            {
              platform: 'taptap',
              type: 'minigame',
              ads: 'configured',
              pluginArchive:
                process.env.TAPTAP_PLUGIN_ARCHIVE ||
                process.env.TAPTAP_OFFICIAL_PLUGIN_ARCHIVE ||
                '.scratch/taptap-local/tools/tap-minigame-ts-1.2.2.zip',
              appIds: map((c) => c.tapNativeApp),
              adUnits: map((c) => c.tapNativeAd),
              tapLogin: map((c) => c.tapLogin),
            },
          ]
        : []),
    ],
  };
}
export const clubBuild = clubProfile(clubGames);

// 修改此处即可切换默认项目，也可用 SMALL_GAMES_BUILD_PROFILE 临时选择。
const skybound = 'skybound-odyssey';
const skyChannel = (platform, type = 'minigame') => {
  const name = platform.toUpperCase() + (type === 'h5' ? '_H5' : '');
  return {
    platform,
    type,
    ads: 'configured',
    ...(type === 'minigame'
      ? { appIds: { [skybound]: process.env['SKYBOUND_ODYSSEY_' + name + '_APP_ID'] || '' } }
      : {}),
    adUnits: { [skybound]: process.env['SKYBOUND_ODYSSEY_' + name + '_AD_UNIT_ID'] || '' },
  };
};
const profiles = {
  'bullet-garden': {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: ['bullet-garden'],
    buildType: 'production',
    backend: [false],
    ads: [true],
    targets: [
      {
        platform: 'taptap',
        type: 'h5',
        adUnits: {
          'bullet-garden': nightBuild.targets.find(
            (target) => target.platform === 'taptap' && target.type === 'h5',
          ).adUnits['bullet-garden'],
        },
      },
    ],
  },
  [skybound]: {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: [skybound],
    buildType: 'test',
    apiUrls: {
      test: process.env.SKYBOUND_ODYSSEY_API_URL || localApi,
      ...(process.env.SKYBOUND_ODYSSEY_PRODUCTION_API_URL
        ? { production: process.env.SKYBOUND_ODYSSEY_PRODUCTION_API_URL }
        : {}),
    },
    ads: [false],
    backend: [process.env.SKYBOUND_ODYSSEY_OFFLINE !== '1'],
    targets: [
      skyChannel('wechat'),
      skyChannel('taptap'),
      skyChannel('bilibili'),
      skyChannel('taptap', 'h5'),
    ],
  },
  'club-games': clubBuild,
  'chase-thief': {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: ['chase-thief'],
    buildType: 'test',
    localBackend: true,
    apiUrls: {
      test: process.env.CHASE_THIEF_API_URL || localApi,
      ...(process.env.CHASE_THIEF_PRODUCTION_API_URL
        ? { production: process.env.CHASE_THIEF_PRODUCTION_API_URL }
        : {}),
    },
    ads: [false],
    backend: [process.env.CHASE_THIEF_OFFLINE !== '1'],
    targets: [
      {
        platform: 'wechat',
        type: 'minigame',
        ads: 'configured',
        appIds: { 'chase-thief': process.env.CHASE_THIEF_WECHAT_APP_ID || '' },
        adUnits: { 'chase-thief': process.env.CHASE_THIEF_WECHAT_AD_UNIT_ID || '' },
      },
      {
        platform: 'taptap',
        type: 'h5',
        ads: 'configured',
        adUnits: { 'chase-thief': process.env.CHASE_THIEF_TAPTAP_H5_AD_UNIT_ID || '' },
      },
    ],
  },
  'my-orchard': {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: ['my-orchard'],
    // 在这里切换：test 使用本地测试服，production 使用正式服；两者均关闭开发模式。
    // 需要调试功能时可选 development，同样使用本地测试服。
    buildType: 'test',
    localBackend: true,
    apiUrls: {
      test: process.env.MY_ORCHARD_API_URL || localApi,
      production:
        process.env.MY_ORCHARD_PRODUCTION_API_URL || 'https://api.nenggongzhiren.cn/small-games/v1',
    },
    ads: [false], // 广告位开通后填入对应渠道的 adUnits，再开启广告。
    backend: [process.env.MY_ORCHARD_OFFLINE !== '1'],
    targets: [
      {
        platform: 'taptap',
        type: 'h5',
        adUnits: { 'my-orchard': process.env.MY_ORCHARD_TAPTAP_H5_AD_UNIT_ID || '' },
      },
      {
        platform: 'wechat',
        type: 'minigame',
        appIds: { 'my-orchard': process.env.MY_ORCHARD_WECHAT_APP_ID || '' },
        adUnits: { 'my-orchard': process.env.MY_ORCHARD_WECHAT_AD_UNIT_ID || '' },
      },
      // 需要原生 TapTap 小游戏时才设置 MY_ORCHARD_TAPTAP_NATIVE=1。
      ...(process.env.MY_ORCHARD_TAPTAP_NATIVE === '1'
        ? [
            {
              platform: 'taptap',
              type: 'minigame',
              pluginArchive:
                process.env.TAPTAP_PLUGIN_ARCHIVE ||
                process.env.TAPTAP_OFFICIAL_PLUGIN_ARCHIVE ||
                '.scratch/taptap-local/tools/tap-minigame-ts-1.2.2.zip',
              appIds: { 'my-orchard': process.env.MY_ORCHARD_TAPTAP_APP_ID || '' },
              adUnits: { 'my-orchard': process.env.MY_ORCHARD_TAPTAP_AD_UNIT_ID || '' },
            },
          ]
        : []),
    ],
  },
  tetracube: {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: ['tetracube'],
    buildType: 'test',
    apiUrls: {
      test: process.env.TETRACUBE_API_URL || localApi,
      ...(process.env.TETRACUBE_PRODUCTION_API_URL
        ? { production: process.env.TETRACUBE_PRODUCTION_API_URL }
        : {}),
    },
    ads: [false],
    backend: [process.env.TETRACUBE_OFFLINE !== '1'],
    targets: [
      {
        platform: 'taptap',
        type: 'h5',
        ads: 'configured',
        adUnits: { tetracube: process.env.TETRACUBE_TAPTAP_AD_UNIT_ID || '' },
      },
      {
        platform: 'wechat',
        type: 'minigame',
        ads: 'configured',
        appIds: { tetracube: process.env.TETRACUBE_WECHAT_APP_ID || '' },
        adUnits: { tetracube: process.env.TETRACUBE_WECHAT_AD_UNIT_ID || '' },
      },
    ],
  },
  'travel-bund': {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: ['travel-bund'],
    buildType: 'test',
    apiUrls: {
      test: process.env.TRAVEL_BUND_API_URL || localApi,
      ...(process.env.TRAVEL_BUND_PRODUCTION_API_URL
        ? { production: process.env.TRAVEL_BUND_PRODUCTION_API_URL }
        : {}),
    },
    ads: [false],
    backend: [process.env.TRAVEL_BUND_OFFLINE !== '1'],
    targets: [
      {
        platform: 'wechat',
        type: 'minigame',
        ads: 'configured',
        appIds: { 'travel-bund': process.env.TRAVEL_BUND_WECHAT_APP_ID || '' },
        adUnits: { 'travel-bund': process.env.TRAVEL_BUND_WECHAT_AD_UNIT_ID || '' },
      },
      {
        platform: 'taptap',
        type: 'h5',
        ads: 'configured',
        adUnits: { 'travel-bund': process.env.TRAVEL_BUND_TAPTAP_H5_AD_UNIT_ID || '' },
      },
    ],
  },
  'cage-rescue': {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: ['cage-rescue'],
    buildType: 'test',
    apiUrls: {
      test: process.env.CAGE_RESCUE_API_URL || localApi,
      ...(process.env.CAGE_RESCUE_PRODUCTION_API_URL
        ? { production: process.env.CAGE_RESCUE_PRODUCTION_API_URL }
        : {}),
    },
    ads: [false],
    backend: [process.env.CAGE_RESCUE_OFFLINE !== '1'],
    targets: [
      {
        platform: 'wechat',
        type: 'minigame',
        ads: 'configured',
        appIds: { 'cage-rescue': process.env.CAGE_RESCUE_WECHAT_APP_ID || '' },
        adUnits: { 'cage-rescue': process.env.CAGE_RESCUE_WECHAT_AD_UNIT_ID || '' },
      },
      {
        platform: 'taptap',
        type: 'h5',
        ads: 'configured',
        adUnits: { 'cage-rescue': process.env.CAGE_RESCUE_TAPTAP_H5_AD_UNIT_ID || '' },
      },
    ],
  },
  'tower-brake': {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: ['tower-brake'],
    buildType: 'test',
    apiUrls: {
      test: process.env.TOWER_BRAKE_API_URL || localApi,
      ...(process.env.TOWER_BRAKE_PRODUCTION_API_URL
        ? { production: process.env.TOWER_BRAKE_PRODUCTION_API_URL }
        : {}),
    },
    ads: [false],
    backend: [process.env.TOWER_BRAKE_OFFLINE !== '1'],
    targets: [
      {
        platform: 'wechat',
        type: 'minigame',
        ads: 'configured',
        appIds: { 'tower-brake': process.env.TOWER_BRAKE_WECHAT_APP_ID || '' },
        adUnits: { 'tower-brake': process.env.TOWER_BRAKE_WECHAT_AD_UNIT_ID || '' },
      },
      {
        platform: 'taptap',
        type: 'h5',
        backend: [false],
        ads: 'configured',
        adUnits: { 'tower-brake': process.env.TOWER_BRAKE_TAPTAP_AD_UNIT_ID || '' },
      },
    ],
  },
  'courtyard-chess': clubProfile(['courtyard-chess']),
  ...Object.fromEntries(clubGames.map((game) => [game, clubProfile([game])])),
  ...Object.fromEntries(
    ['carding-car'].map((game) => [
      game,
      {
        version: 2,
        outputRoot: nightBuild.outputRoot,
        games: [game],
        buildType: 'test',
        ads: [false],
        backend: [false],
        targets: [{ platform: 'taptap', type: 'h5' }],
      },
    ]),
  ),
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
export const courtyardBuild = profiles['courtyard-chess'];
export const carromBuild = profiles['carrom-club'];
// 2026-12-22：逐款通过 TapTap MCP 核实 H5 激励视频广告位。
profiles['taptap-h5-rewards'] = {
  version: 2,
  outputRoot: nightBuild.outputRoot,
  games: [
    'carrom-club',
    'tetracube',
    'skybound-odyssey',
    'my-orchard',
    'chase-thief',
    'cage-rescue',
  ],
  buildType: 'production',
  apiUrls: { production: 'https://api.nenggongzhiren.cn/small-games/v1' },
  ads: [true],
  backend: [true],
  targets: [
    {
      platform: 'taptap',
      type: 'h5',
      adUnits: {
        'carrom-club': '1065042', // App 1191890
        tetracube: '1065042', // App 1191893
        'skybound-odyssey': '1065044', // App 1188194
        'my-orchard': '1065042', // App 1182956
        'chase-thief': '1054324', // App 1003107
        'cage-rescue': '1054324', // App 1000885
      },
    },
  ],
  gameOverrides: carromBuild.gameOverrides,
};
// 一行一只兔沿用已核实的竖屏 H5 广告位。本机存档和同题分享无需业务服务器。
profiles['moss-garden'] = {
  version: 2,
  outputRoot: nightBuild.outputRoot,
  games: ['moss-garden'],
  buildType: 'production',
  ads: [true],
  backend: [false],
  targets: [
    {
      platform: 'taptap',
      type: 'h5',
      adUnits: {
        'moss-garden': nightBuild.targets.find(
          (target) => target.platform === 'taptap' && target.type === 'h5',
        ).adUnits['moss-garden'],
      },
    },
  ],
};

for (const [game, key] of [
  ['ashfall-front', 'ASHFALL_FRONT'],
  ['vibeJam-myself-nullrange', 'NULLRANGE'],
]) {
  profiles[game] = {
    version: 2,
    outputRoot: nightBuild.outputRoot,
    games: [game],
    buildType: 'test',
    localBackend: true,
    apiUrls: {
      test: process.env[key + '_API_URL'] || localApi,
      production: 'https://api.nenggongzhiren.cn/small-games/v1',
    },
    ads: [false],
    backend: [process.env[key + '_OFFLINE'] !== '1'],
    targets: [
      {
        platform: 'wechat',
        type: 'minigame',
        ads: 'configured',
        appIds: { [game]: process.env[key + '_WECHAT_APP_ID'] || '' },
        adUnits: { [game]: process.env[key + '_WECHAT_AD_UNIT_ID'] || '' },
      },
      {
        platform: 'taptap',
        type: 'h5',
        ads: 'configured',
        adUnits: { [game]: nightBuild.targets[0].adUnits[game] },
      },
    ],
  };
}
const selected = process.env.SMALL_GAMES_BUILD_PROFILE || 'my-orchard';
if (!Object.hasOwn(profiles, selected)) throw Error('未知打包配置 ' + selected);
export default profiles[selected];
