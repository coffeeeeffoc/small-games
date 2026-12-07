import '../../../../platforms/competition/legacy-polyfills.js';
import '../../../../platforms/competition/client.js';
import { installCreatorAdBridge } from '../../../../packages/native-game-shell/src/creator-ads.ts';

export function install(config) {
  globalThis.__COMPETITION_CONFIG__ = Object.freeze(config.service);
  globalThis.SmallGamesPublishingConfig = Object.freeze(config.ads);
  installCreatorAdBridge(config.ads);
  globalThis.wx?.showShareMenu?.({ menus: ['shareAppMessage'] });
}
