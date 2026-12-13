import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { clubBuild } from '../../game-build.local.mjs';
import { gameBuildPlan, parseGameBuildConfig } from '../../scripts/build-games.mjs';
import { prepareH5Service } from '../../scripts/competition-h5-service.mjs';
import { prepareH5Ads } from '../../scripts/h5-ad-config.mjs';
import { tapServicesVariable } from '../../scripts/taptap-services-config.mjs';
import { wechatHost } from '../../games/local/carrom-club/scripts/build-platform.mjs';
import { clubGames, localApi } from './stage.mjs';

const blank = () => ({
  ...clubBuild,
  apiUrls: { test: localApi },
  backend: [true],
  targets: clubBuild.targets
    .filter((t) => t.type === 'h5' || t.platform === 'wechat')
    .map((t) => ({
      ...t,
      adUnits: {},
      ...(t.platform === 'wechat' ? { appIds: {} } : { tapServices: {} }),
    })),
});
const plan = (conf, type) => gameBuildPlan(parseGameBuildConfig(conf), type);

test('Creator club profile isolates each channel and game, and fails closed for releases', () => {
  const profile = blank();
  const jobs = plan(profile);
  assert.equal(jobs.length, 6);
  for (const game of clubGames) {
    assert.deepEqual(
      jobs.filter((j) => j.game === game).map((j) => j.delivery),
      ['upload-zip', 'minigame-directory'],
    );
  }
  assert(jobs.every((j) => j.apiUrl === localApi && j.devMode && !j.ads && !j.effectiveAdsEnabled));
  const [h5, wx] = profile.targets;
  wx.adUnits[clubGames[0]] = 'adunit-123abc';
  h5.adUnits[clubGames[1]] = '1234567';
  const testJobs = plan(profile, 'test');
  assert(testJobs.every((j) => j.backend && !j.devMode));
  assert.deepEqual(
    testJobs.filter((j) => j.effectiveAdsEnabled).map((j) => [j.game, j.platform]),
    [
      [clubGames[1], 'taptap'],
      [clubGames[0], 'wechat'],
    ],
  );
  assert.throws(() => plan(profile, 'production'), /BUILD_API_URL_REQUIRED/);
  profile.apiUrls.production = 'https://games.example/api/competition/v1';
  assert.throws(() => plan(profile, 'production'), /WeChat release requires/);
  wx.appIds = Object.fromEntries(clubGames.map((game, i) => [game, 'wx0123456789abcde' + i]));
  assert(
    plan(profile, 'production').every((j) => j.apiUrl === profile.apiUrls.production && !j.devMode),
  );
  wx.adUnits[clubGames[0]] = '1234567';
  assert.throws(() => plan(profile), /adunit/);
  const offline = blank();
  offline.backend = [false];
  assert(plan(offline).every((j) => !j.apiUrl && !j.backend));
});

test('web service and ad setup reconfigures a Creator canvas without adding legacy DOM games', async (t) => {
  const dir = await mkdtemp(path.join(tmpdir(), 'creator-club-'));
  t.after(() => rm(dir, { force: true, recursive: true }));
  const entry = path.join(dir, 'index.html');
  const game = 'xiangqi-five';
  await writeFile(
    entry,
    '<html><head><meta name="creator-club" content="xiangqi-five"><script src="./competition-client.js"></script></head><body><canvas></canvas></body></html>',
  );
  const env = {
    COMPETITION_SERVICE_ENABLED: '1',
    COMPETITION_PUBLIC_API_URL: localApi,
    H5_ADS_ENABLED: '1',
    TAPTAP_XIANGQI_FIVE_AD_UNIT_ID: '7654321',
    [tapServicesVariable(game)]: JSON.stringify({
      enabled: true,
      appConsoleId: '123456',
      appId: 'tapsample123',
      leaderboardId: 'sampleboard1234',
    }),
  };
  for (let i = 0; i < 2; i++) {
    await prepareH5Service(game, dir, { env, identityMode: 'persistent' });
    assert((await prepareH5Ads(game, dir, { env })).adsEnabled);
  }
  const html = await readFile(entry, 'utf8');
  assert(!html.includes('src="./competition.js"'));
  assert.equal((html.match(/data-competition-service/g) || []).length, 1);
  for (const name of ['tap-services', 'game-rewards', 'competition-client', 'platform-config'])
    assert.equal(html.split(name + '.js').length, 2);
  assert(html.includes('"identityProvider":"taptap"'));
  assert(
    (await readFile(path.join(dir, 'tap-services.js'), 'utf8')).includes('__createClubTapServices'),
  );
  await prepareH5Service(game, dir, { env: {} });
  await prepareH5Ads(game, dir, { env: {} });
  const off = await readFile(entry, 'utf8');
  assert(
    !off.includes(localApi) &&
      !off.includes('tap-services.js') &&
      off.includes('"competitionEnabled":false'),
  );
  assert(!(await readFile(path.join(dir, 'platform-config.js'), 'utf8')).includes('7654321'));
});

test('built WeChat bridge accepts only complete views and denies overlapping offers', async () => {
  const game = 'cops-robbers-realtime';
  let close,
    unit,
    shown = 0;
  const wx = {
    createRewardedVideoAd({ adUnitId }) {
      unit = adUnitId;
      return {
        onClose(fn) {
          close = fn;
        },
        offClose() {},
        onError() {},
        offError() {},
        async show() {
          shown++;
        },
        async load() {},
        destroy() {},
      };
    },
  };
  const input = { apiUrl: localApi, appId: 'wx0000000000000000', adUnitId: 'adunit-aa1234' };
  for (const enabled of [false, true]) {
    const sandbox = vm.createContext({
      wx,
      setTimeout,
      clearTimeout,
      console,
      URL,
      TextEncoder,
      TextDecoder,
    });
    vm.runInContext(
      await wechatHost(
        { ...input, adUnitId: enabled ? input.adUnitId : '' },
        { buildType: 'test' },
        game,
      ),
      sandbox,
    );
    assert.equal(sandbox.__COMPETITION_CONFIG__.game, game);
    assert.equal(sandbox.__SMALL_GAMES_BUILD__.type, 'test');
    const ads = sandbox.SmallGamesRewardAds;
    const reward = { id: game + '-sprint', reward: 'sprint' };
    assert.equal(ads.available, enabled);
    if (!enabled) {
      assert.equal((await ads.offer(reward)).status, 'unavailable');
      assert.equal(shown, 0);
      continue;
    }
    for (const done of [false, true]) {
      const task = ads.offer(reward);
      assert.equal((await ads.offer(reward)).status, 'unavailable');
      await new Promise((resolve) => setImmediate(resolve));
      assert.equal(unit, input.adUnitId);
      close({ isEnded: done });
      assert.equal((await task).status, done ? 'completed' : 'dismissed');
    }
    assert.equal(shown, 2);
    ads.dispose();
  }
});
