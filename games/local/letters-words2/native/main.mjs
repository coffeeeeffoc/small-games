import { createGameServices } from '../../../../platforms/competition/game-services.js';
import { startNativeLettersGame } from '../native.js';
import { campaignVersion } from '../voyage/campaign.js';

const config = globalThis.__COMPETITION_CONFIG__;
const sdk = config.platform === 'bilibili' ? globalThis.bl : globalThis.wx;
const api = config.competitionEnabled
  ? createGameServices({
      gameId: 'letters-words2',
      ruleVersion: campaignVersion,
      multiplayerVersion: 'basic-18-v1',
    })
  : undefined;

// The shared client signs in even for metadata. A local practice screen may probe
// capabilities, but only a player entering an online feature should create a guest.
const services = api && {
  ...api,
  get metadata() {
    return api.savedOwner() ? api.metadata : undefined;
  },
};

let books;
function loadBooks() {
  if (!sdk.loadSubpackage) return Promise.resolve();
  if (!books)
    books = new Promise((resolve, reject) => {
      sdk.loadSubpackage({ name: 'resources', success: resolve, fail: reject });
    }).catch(() => {
      books = null;
      throw new Error('教材分包暂时不可用，请重试或练习随包主题词');
    });
  return books;
}
export const instance = startNativeLettersGame(sdk, {
  ...config,
  canvas: config.platform === 'bilibili' ? globalThis.__biliGameCanvas : undefined,
  services,
  assetBase: 'resources/english-dict/',
  loadBooks,
  development: globalThis.__SMALL_GAMES_BUILD__?.type === 'development',
});
