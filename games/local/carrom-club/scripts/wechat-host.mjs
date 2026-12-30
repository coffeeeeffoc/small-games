import '../../../../platforms/competition/legacy-polyfills.js';
import '../../../../platforms/competition/client.js';
import { installCreatorAdBridge } from '../../../../packages/native-game-shell/src/creator-ads.ts';

export function install(config) {
  Object.defineProperty(globalThis, '__SMALL_GAMES_BUILD__', {
    value: Object.freeze(config.build),
  });
  globalThis.__COMPETITION_CONFIG__ = Object.freeze(config.service);
  globalThis.SmallGamesPublishingConfig = Object.freeze(config.ads);
  installCreatorAdBridge(config.ads);
  const sdk = config.service.platform === 'bilibili' ? globalThis.bl : globalThis.wx;
  sdk?.showShareMenu?.({ menus: ['shareAppMessage'] });
}
