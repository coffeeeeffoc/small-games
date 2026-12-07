// Supply the public endpoint and ad unit for this game when building a connected channel variant.
const game = 'carrom-club';
const apiUrl = process.env.CARROM_API_URL || '';
const tapUnit = process.env.CARROM_TAPTAP_AD_UNIT_ID || '';
const wxUnit = process.env.CARROM_WECHAT_AD_UNIT_ID || '';
const wxApp = process.env.CARROM_WECHAT_APP_ID || '';
const wxTestApp = process.env.CARROM_WECHAT_TEST_APP_ID || '';
export default {
  version: 2,
  outputRoot: '../small-games-artifacts/outputs',
  games: [game],
  targets: [
    { platform: 'taptap', type: 'h5', ads: [Boolean(tapUnit)], adUnits: { [game]: tapUnit } },
    {
      platform: 'wechat',
      type: 'minigame',
      release: Boolean(wxApp),
      appIds: { [game]: wxApp || wxTestApp },
      ads: [Boolean(wxUnit)],
      adUnits: { [game]: wxUnit },
    },
  ],
  ads: [false],
  backend: [Boolean(apiUrl)],
  apiUrl,
};
