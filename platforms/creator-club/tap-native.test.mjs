import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { clubGames, localApi } from './stage.mjs';
import { gameBuildPlan, parseGameBuildConfig } from '../../scripts/build-games.mjs';
import {
  installTapTapLogin,
  verifyTapTapLogin,
} from '../../apps/shell-minigame/scripts/taptap-login.mjs';

const id = clubGames[0];
const target = {
  platform: 'taptap',
  type: 'minigame',
  pluginArchive: 'official.zip',
  ads: 'configured',
  appIds: {},
  adUnits: {},
};
function jobs(options = {}, buildType = 'development', backend = [true]) {
  const config = {
    version: 2,
    games: clubGames,
    backend,
    ads: [false],
    buildType,
    apiUrls: { test: localApi, production: 'https://games.example/api/competition/v1' },
    targets: [{ ...target, ...options }],
  };
  return gameBuildPlan(parseGameBuildConfig(config));
}
test('native TapTap has separate identities, reward slots and a pinned converter', () => {
  assert(jobs().every((j) => j.apiUrl === localApi && j.devMode && !j.ads && !j.appId));
  assert.throws(() => jobs({ pluginArchive: '' }), /PLUGIN_ARCHIVE/);
  assert.throws(() => jobs({ appSecret: 'canary' }), /BUILD_TARGET/);
  assert.throws(() => jobs({ tapLogin: { [id]: true } }), /MiniApp ID/);
  assert.throws(() => jobs({ ads: [true] }), /AD_UNIT_REQUIRED/);
  assert.throws(() => jobs({}, 'production'), /MiniApp ID/);
  assert.throws(() => jobs({ release: true }), /BUILD_RELEASE/);
  const configured = {
    appIds: Object.fromEntries(clubGames.map((game, i) => [game, 'example' + i])),
    adUnits: { [id]: 'example-unit' },
    tapLogin: { [clubGames[2]]: true },
  };
  const selected = jobs(configured, 'production');
  assert.deepEqual(
    selected.map((j) => j.effectiveAdsEnabled),
    [true, false, false],
  );
  assert.deepEqual(
    selected.map((j) => j.identityProvider),
    [undefined, undefined, 'taptap'],
  );
  assert(
    selected.every((j) => !j.devMode && j.release && j.apiUrl.startsWith('https://games.example/')),
  );
  assert(jobs(configured, 'test', [false]).every((j) => !j.apiUrl && !j.identityProvider));
});

test('native bootstrap keeps tap independent from wx and uses the shared rewarded port', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'tap-club-bootstrap-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const source = path.join(dir, 'game.js');
  await writeFile(source, 'globalThis.gameStarted=true;');
  const config = {
    ...jobs({ adUnits: { [id]: 'fixture-1' } }, 'test', [false])[0],
    preview: true,
    adsEnabled: true,
  };
  await installTapTapLogin(dir, config);
  await installTapTapLogin(dir, config);
  const sourceText = await readFile(source, 'utf8');
  assert.equal(sourceText.split('TapTap login bootstrap').length, 2);
  const sdk = {
    createCanvas() {
      throw Error('unexpected new canvas');
    },
    createRewardedVideoAd({ adUnitId }) {
      assert.equal(adUnitId, 'fixture-1');
      let close;
      return {
        onClose(f) {
          close = f;
        },
        offClose() {},
        onError() {},
        offError() {},
        load: async () => {},
        async show() {
          close({ isEnded: true });
        },
        destroy() {},
      };
    },
  };
  const context = vm.createContext({
    console,
    setTimeout,
    clearTimeout,
    URL,
    TextEncoder,
    TextDecoder,
    GameGlobal: {},
    tap: sdk,
    wx: {
      createRewardedVideoAd() {
        throw Error('wrong SDK');
      },
    },
  });
  const entries = {};
  for (const name of ['tap-login', 'tap-rewarded-ads']) {
    const code = await readFile(path.join(dir, name + '.js'), 'utf8');
    const m = { exports: {} };
    vm.runInContext('(function(module,exports){' + code + '\n})', context)(m, m.exports);
    entries['./' + name + '.js'] = m.exports;
  }
  context.require = (key) => entries[key];
  vm.runInContext(sourceText, context);
  assert.equal(context.__SMALL_GAMES_BUILD__.type, 'test');
  assert.equal(context.__COMPETITION_CONFIG__.enabled, false);
  assert.equal(context.__COMPETITION_CONFIG__.game, id);
  assert.equal(context.SmallGamesPublishingConfig.adsEnabled, true);
  assert.equal(context.__tapTapLogin.status, 'unconfigured');
  assert.equal(context.gameStarted, true);
  assert.equal(
    (await context.SmallGamesRewardAds.offer({ id: 'undo', reward: 'undo' })).status,
    'completed',
  );
  context.SmallGamesRewardAds.dispose();
  await assert.rejects(
    verifyTapTapLogin(dir, { ...config, buildType: 'development' }),
    /bootstrap differs/,
  );
});
