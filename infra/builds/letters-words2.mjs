import { localApi } from '../../platforms/creator-club/stage.mjs';

const game = 'letters-words2';
const offline = process.env.CIYU_OFFLINE === '1';
export default {
  version: 2,
  outputRoot: '../small-games-artifacts/outputs',
  games: [game],
  buildType: 'test',
  localBackend: true,
  apiUrls: {
    test: process.env.CIYU_API_URL || localApi,
    ...(process.env.CIYU_PRODUCTION_API_URL
      ? { production: process.env.CIYU_PRODUCTION_API_URL }
      : {}),
  },
  ads: [false],
  backend: [!offline],
  targets: [
    {
      platform: 'wechat',
      type: 'minigame',
      ads: 'configured',
      appIds: { [game]: process.env.CIYU_WECHAT_APP_ID || '' },
      adUnits: { [game]: process.env.CIYU_WECHAT_AD_UNIT_ID || '' },
    },
    {
      platform: 'taptap',
      type: 'h5',
      ads: 'configured',
      adUnits: { [game]: process.env.CIYU_TAPTAP_H5_AD_UNIT_ID || '' },
    },
  ],
};
