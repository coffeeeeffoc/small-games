// Generate a literal for all other channels and for no-ad builds. Bilibili
// requires SDKVersion >= 4.0.0 before creating a rewarded video. Keep the
// existing shared ad provider in charge of signalled completions and teardown.
export function nativeConfigSource(config) {
  const source = JSON.stringify(config);
  const ads = config.ads ?? config;
  if (ads.platform !== 'bilibili' || !ads.adUnitId || !ads.adsEnabled) return source;
  return `(function(config) {
    var ad = config.ads || config;
    try {
      var version = bl.getSystemInfoSync().SDKVersion;
      if (typeof bl.createRewardedVideoAd === 'function' && /^\\d+\\.\\d+\\.\\d+$/.test(version) &&
          Number(version.split('.')[0]) >= 4) return config;
    } catch (_) {}
    ad.adsEnabled = false;
    ad.adUnitId = '';
    return config;
  })(${source})`;
}

export const bilibiliPlatform = {
  module: '@coffeeeeffoc/platform-bilibili',
  sdk: 'bl',
  start: 'startBilibiliGame',
  appId: /^biligame[A-Za-z0-9]+$/,
  entryArguments: ({ title, adUnitId }) => `${JSON.stringify(title)}, ${JSON.stringify(adUnitId)}`,
  files({ game, appId, version }) {
    return {
      'game.json': {
        deviceOrientation: 'portrait',
        appId,
        version,
        ...(game === 'travel-bund'
          ? {
              androidHighPerformance: true,
              'androidHighPerformance+': true,
              iOSHighPerformance: true,
              'iOSHighPerformance+': true,
            }
          : {}),
      },
      'project.config.json': {
        appid: appId,
        projectname: `${game}-bilibili`,
        compileType: 'game',
        miniprogramRoot: './',
        setting: { es6: true },
      },
    };
  },
};
