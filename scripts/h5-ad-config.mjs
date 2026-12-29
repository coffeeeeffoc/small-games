import { readFile, writeFile, copyFile } from 'node:fs/promises';
import path from 'node:path';

export const h5AdGames = [
  'cops-robbers',
  'cops-robbers-realtime',
  'xiangqi-five',
  'courtyard-chess',
];
export const publishingInterstitialGames = [
  'ember-bounce',
  'fold-the-world',
  'out-of-frame',
  'surprise-kept',
  'two-sided-box',
];
// Only these legacy games use one TapTap H5 placement for both rewards and breaks.
const sharedBreakGames = [
  'carding-car',
  'vibeJam-myself-history-guess',
  'wulong-city',
  'night-overwatch',
  'letters-words2',
];
export const additionalH5Games = [
  'porcelain-puzzle',
  'ashfall-front',
  'vibeJam-myself-nullrange',
  'carding-car',
  'carrom-club',
  'merge-front',
  'tetracube',
  'place-and-clear',
  'bullet-garden',
  'tower-brake',
  'tianxia-chalu',
  'ball-roguelite',
  'flick-arena',
  'chase-thief',
  'moss-garden',
  'cage-rescue',
  'vibeJam-myself-history-guess',
  'wulong-city',
  'night-overwatch',
  'homebound-station',
  'travel-bund',
  'letters-words2',
  'ember-bounce',
  'fold-the-world',
  'out-of-frame',
  'surprise-kept',
  'two-sided-box',
  'skybound-odyssey',
  'my-orchard',
];
export const h5PackageGames = [...h5AdGames, ...additionalH5Games];
export function h5AdConfig(game, { env = process.env, args = [] } = {}) {
  if (!h5PackageGames.includes(game)) throw new Error('Unknown H5 advertising game');
  const on = args.includes('--with-ads'),
    off = args.includes('--without-ads');
  if (on && off) throw new Error('Choose --with-ads or --without-ads');
  const value = on ? '1' : off ? '0' : (env.H5_ADS_ENABLED ?? '0');
  if (!['0', '1'].includes(value)) throw new Error('H5_ADS_ENABLED must be 0 or 1');
  if (value === '0') return { adMode: 'off', adsEnabled: false };
  const key = `TAPTAP_${game.toUpperCase().replaceAll('-', '_')}_AD_UNIT_ID`;
  const adUnitId = (
    env[key] ??
    (game === 'place-and-clear' ? env.TAPTAP_THREE_CHOOSE_TWO_AD_UNIT_ID : undefined) ??
    ''
  ).trim();
  if (adUnitId && (!/^[\w-]{1,160}$/.test(adUnitId) || /^(YOUR_|REPLACE_|TODO)/i.test(adUnitId)))
    throw new Error(`${key} must contain a real advertisement unit ID`);
  if (publishingInterstitialGames.includes(game)) {
    const rewarded = game === 'two-sided-box' ? adUnitId : '';
    const interstitial =
      game === 'two-sided-box'
        ? (env.TAPTAP_TWO_SIDED_BOX_INTERSTITIAL_AD_UNIT_ID ?? '').trim()
        : adUnitId;
    if (
      interstitial &&
      (!/^[\w-]{1,160}$/.test(interstitial) || /^(YOUR_|REPLACE_|TODO)/i.test(interstitial))
    )
      throw new Error('A real game-specific TapTap H5 interstitial unit is required');
    return {
      adMode: rewarded || interstitial ? 'host' : 'off',
      adsEnabled: Boolean(rewarded || interstitial),
      platform: 'taptap-h5',
      adUnitId: rewarded,
      rewardedAdUnitId: rewarded,
      interstitialAdUnitId: interstitial,
      publishingInterstitials: true,
    };
  }
  return {
    adMode: adUnitId ? 'host' : 'off',
    adsEnabled: Boolean(adUnitId),
    platform: 'taptap-h5',
    adUnitId,
    rewardedAdUnitId: adUnitId,
    ...(sharedBreakGames.includes(game) ? { interstitialAdUnitId: adUnitId } : {}),
  };
}

export async function prepareH5Ads(game, directory, options = {}) {
  const config = h5AdConfig(game, options);
  // Creator asks for a network choice before the H5 provider may preload a video.
  // Reading the policy and playing locally must not contact the ad SDK.
  const gated = config.adsEnabled && ['ashfall-front', 'vibeJam-myself-nullrange'].includes(game);
  const enableRewards = 'globalThis.SmallGamesEnableRewards = () => import("./game-rewards.js");\n';
  // Older packages use this flag to suppress a second, built-in client.
  // These games still need their own gameplay client when the service is enabled.
  // In particular, the injected guest session does not open the kart room socket.
  const offline =
    ![
      'carding-car',
      'skybound-odyssey',
      'my-orchard',
      'cage-rescue',
      'chase-thief',
      'travel-bund',
      'ashfall-front',
      'vibeJam-myself-nullrange',
    ].includes(game) || (options.env ?? process.env).COMPETITION_SERVICE_ENABLED !== '1';
  await writeFile(
    path.join(directory, 'platform-config.js'),
    (gated ? enableRewards : '') +
      `globalThis.SmallGamesPublishingConfig ??= Object.freeze(${JSON.stringify(config)});\n${additionalH5Games.includes(game) ? `globalThis.SmallGamesH5Package = Object.freeze(${JSON.stringify({ game, offline })});\n` : ''}`,
  );
  const index = path.join(directory, 'index.html');
  let html = await readFile(index, 'utf8');
  if (!html.includes('src="./platform-config.js"'))
    html = html.replace('</head>', '<script src="./platform-config.js"></script></head>');
  const club = html.includes('name="creator-club"');
  if (!club && (game === 'xiangqi-five' || game === 'cops-robbers-realtime')) {
    await copyFile(
      new URL('../platforms/h5/platform-ads.js', import.meta.url),
      path.join(directory, 'platform-ads.js'),
    );
  }
  if (!club && game === 'cops-robbers-realtime') {
    const adapter = path.join(directory, 'src/taptap-h5-ads.js');
    await writeFile(
      adapter,
      (await readFile(adapter, 'utf8')).replace(
        "'../../../../platforms/h5/platform-ads.js'",
        "'../platform-ads.js'",
      ),
    );
  }
  if (!club && game === 'xiangqi-five') {
    await copyFile(
      new URL('../platforms/h5/rewarded-host.js', import.meta.url),
      path.join(directory, 'rewarded-host.js'),
    );
    if (!html.includes('src="./rewarded-host.js"'))
      html = html.replace(
        '</head>',
        '<script type="module" src="./rewarded-host.js"></script></head>',
      );
  }
  if (
    (club || additionalH5Games.includes(game)) &&
    (!publishingInterstitialGames.includes(game) || game === 'two-sided-box')
  ) {
    for (const name of ['platform-ads.js', 'game-rewards.js', 'interstitial.js'])
      await copyFile(
        new URL(`../platforms/h5/${name}`, import.meta.url),
        path.join(directory, name),
      );
    // Run before entry modules, including Vite's module entry and Cocos boot scripts.
    html = html.replace(/<script[^>]*src=["']\.\/game-rewards\.js["'][^>]*><\/script>/g, '');
    if (!gated)
      html = html.replace(
        /<head(?:\s[^>]*)?>/i,
        (head) => `${head}<script type="module" src="./game-rewards.js"></script>`,
      );
  }
  if (publishingInterstitialGames.includes(game)) {
    for (const name of ['interstitial.js', 'publishing-host.js'])
      await copyFile(
        new URL(`../platforms/h5/${name}`, import.meta.url),
        path.join(directory, name),
      );
    html = html.replace(/<script[^>]*src=["']\.\/publishing-host\.js["'][^>]*><\/script>/g, '');
    html = html.replace(
      /<head(?:\s[^>]*)?>/i,
      (head) => `${head}<script type="module" src="./publishing-host.js"></script>`,
    );
  }
  await writeFile(index, html);
  return config;
}
