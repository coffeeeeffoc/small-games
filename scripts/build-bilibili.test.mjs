import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { Script } from 'node:vm';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { catalog, testAppId } from '../platforms/bilibili/catalog.mjs';
import { creatorGames } from '../platforms/bilibili/creator.mjs';
import { nativeConfigSource } from '../platforms/bilibili/build.mjs';
import {
  batchJobs,
  creatorHost,
  jobFor,
  kartBridge,
  packageSizes,
  previewEngine,
} from './build-bilibili.mjs';

test('the live TapTap roster maps to separate native Bilibili projects, including H5 sources', () => {
  assert.equal(catalog.length, 17);
  for (const key of ['id', 'tap', 'title'])
    assert.equal(new Set(catalog.map((item) => item[key])).size, 17);
  assert.equal(creatorGames.length, 12);
  assert.deepEqual(
    catalog
      .filter((item) => !creatorGames.includes(item.id))
      .map((item) => item.id)
      .sort(),
    ['cage-rescue', 'game-moss-garden', 'letters-words2', 'skybound-odyssey', 'wulong-city'],
  );
  for (const job of batchJobs(catalog)) {
    assert.equal(job.appId, testAppId);
    assert.equal(job.platform, 'bilibili');
    assert(!job.configured && !job.release && !job.ads && !job.backend);
  }
});

test('release preflight blocks test identity, placeholders, duplicates, private keys and development endpoints', () => {
  const [first, second] = catalog;
  const config = { appId: 'biligameabc12345', version: '1.2.3' };
  const release = (input) => jobFor(first, input, true);
  for (const appId of [
    '',
    testAppId,
    testAppId.toUpperCase(),
    'wx123',
    'biligamepreview',
    'biligame0000000000000000',
    'biligameTEST123',
    'biligameXXX',
    null,
  ])
    assert.throws(() => release({ appId }));
  assert.throws(() => release({ ...config, appSecret: 'must-not-be-in-package' }));
  for (const version of ['1', '1.2.3-beta', 123])
    assert.throws(() => release({ ...config, version }));
  for (const apiUrl of [
    'http://example.com',
    'https://127.0.0.1/',
    'https://user@host/',
    'https://host/?query=1',
    'https://host/games-test/',
    'https://[::1]/',
  ])
    assert.throws(() => release({ ...config, apiUrl }));
  assert.throws(
    () => batchJobs([first, second], { [first.id]: config, [second.id]: config }, true),
    /Repeated AppID/,
  );
  assert.throws(
    () => batchJobs([first], { [first.id]: config, [second.id]: config }, true),
    /Repeated AppID/,
  );
  assert.throws(() => batchJobs([first, second], { [first.id]: config }, true), /app ID/);
  assert.throws(() => jobFor(first, { adUnitId: 'slot' }, false), /Preview/);
  assert.throws(() => release({ ...config, adUnitId: 'adunit-1234' }));
  for (const item of catalog) assert(jobFor(item, { ...config, adUnitId: 'slot' }, true).ads);
  const valid = release({
    ...config,
    apiUrl: 'https://example.com/api/competition/v1',
    adUnitId: 'slot',
  });
  assert(valid.configured && valid.release && valid.ads && valid.backend);
  assert.equal(valid.adUnitId, 'slot');
});

test('Night receives the Bilibili SDK guard from the batch launcher, even without wx', async () => {
  const night = catalog.find((item) => item.id === 'night-overwatch');
  const job = jobFor(night, { appId: 'biligameabc12345', adUnitId: 'night-slot' }, true);
  const script = new Script(await creatorHost(job));
  for (const [SDKVersion, enabled] of [
    ['3.9.9', false],
    ['4.0.0', true],
  ]) {
    const context = {
      setTimeout,
      clearTimeout,
      bl: {
        getSystemInfoSync: () => ({ SDKVersion }),
        createRewardedVideoAd() {
          assert.fail('no startup ad');
        },
        request() {
          assert.fail('offline build');
        },
      },
    };
    script.runInNewContext(context);
    assert.equal(context.SmallGamesServices, undefined);
    assert.equal(context.__nightStorage.source, 'bilibili');
    assert.equal(context.SmallGamesPublishingConfig.adsEnabled, enabled);
    assert.equal(context.SmallGamesPublishingConfig.adUnitId, enabled ? 'night-slot' : '');
  }
});

test('only Kart can opt into a room endpoint and the Bilibili SDK receives the exact URL', async () => {
  const kart = catalog.find((item) => item.id === 'carding-car');
  const multiplayerServerUrl = 'wss://game.example.com/kart';
  const apiUrl = 'https://game.example.com/api/competition/v1';
  const config = { appId: 'biligameabc12345', apiUrl, multiplayerServerUrl };
  assert.throws(() => jobFor(kart, { multiplayerServerUrl }, false), /identity API/);
  for (const url of [
    'ws://game.example.com/kart',
    'wss://game.example.com/',
    'wss://game.example.com/else/kart',
    'wss://game.example.com/kart?token=x',
    'wss://user:pw@game.example.com/kart',
    'wss://127.1/kart',
    'wss://192.168.1.4/kart',
    'wss://host.local/kart',
    'wss://example.nyat.app:3000/kart',
  ])
    assert.throws(() => jobFor(kart, { ...config, multiplayerServerUrl: url }, true));
  assert.throws(() => jobFor(catalog[0], config, true));
  const preview = jobFor(
    kart,
    { apiUrl, multiplayerServerUrl: 'wss://demo.nyat.app:3000/kart' },
    false,
  );
  assert.equal(preview.multiplayerServerUrl, 'wss://demo.nyat.app:3000/kart');
  for (const job of [jobFor(kart, config, true), preview, jobFor(kart, {}, false)]) {
    const sdk = { getLaunchOptionsSync: () => ({ query: { room: 'ABCDEF01' } }) };
    let installs = 0;
    const context = {
      bl: sdk,
      __COMPETITION_CONFIG__: { platform: 'bilibili' },
      __installCompetition(config, host) {
        assert.equal(config.platform, 'bilibili');
        assert.equal(host, sdk);
        installs += 1;
      },
    };
    new Script(await kartBridge(job)).runInNewContext(context);
    assert.equal(installs, 1);
    assert.equal(context.__kartPlatform.query.room, 'ABCDEF01');
    assert.equal(context.__kartPlatform.serverUrl, job.multiplayerServerUrl);
  }
});

test('cached engine origins are restricted to the selected project and never accepted for release', async () => {
  for (const path of [
    '../private',
    'games/local/cops-robbers',
    'outputs/root',
    '.scratch/creator-club/chase-thief/wechatgame/build/wechatgame',
  ])
    await assert.rejects(previewEngine('cops-robbers', path), /isolated Creator/);
  const result = spawnSync(
    process.execPath,
    [
      fileURLToPath(new URL('./build-bilibili.mjs', import.meta.url)),
      '--batch',
      'negative-test',
      '--release',
      '--engines',
      'does-not-exist',
    ],
    { encoding: 'utf8', windowsHide: true },
  );
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Release must compile fresh sources/);
});

test('nested subpackages count each file once and enforce both size limits', () => {
  const bytes = (length) => ({ length });
  const mb = 1024 * 1024;
  const child = { name: 'child', root: 'a/native/aa/' },
    parent = { name: 'art', root: 'a/' };
  const files = {
    'game.js': bytes(4 * mb),
    'a/game.js': bytes(2),
    'a/native/aa/game.js': bytes(3),
    'a/native/aa/file': bytes(4),
  };
  assert.deepEqual(packageSizes(files, [child, parent]), {
    total: 4 * mb + 9,
    main: 4 * mb,
    child: 7,
    art: 2,
  });
  assert.throws(() => packageSizes(files, [parent, child]), /Child package/);
  assert.throws(() => packageSizes(files, [child, child]), /Invalid subpackage/);
  assert.throws(() => packageSizes(files, [{ ...parent, name: 'total' }]), /Invalid subpackage/);
  assert.throws(
    () => packageSizes(files, [{ ...parent, name: '__proto__' }]),
    /Invalid subpackage/,
  );
  for (const root of ['/', '../escape/', 'a\\b/', 'a//', 'a/./b/', 'C:/stage/'])
    assert.throws(() => packageSizes(files, [{ ...parent, root }]), /Invalid subpackage root/);
  assert.throws(() => packageSizes(files, [{ name: 'empty', root: 'empty/' }]), /Missing/);
  assert.throws(() => packageSizes({ 'game.js': bytes(4 * mb + 1) }, []), /4 MiB/);
  const many = Array.from({ length: 8 }, (_, i) => ({ name: 'art' + i, root: 'art' + i + '/' }));
  assert.throws(
    () =>
      packageSizes(Object.fromEntries(many.map((p) => [p.root + 'game.js', bytes(4 * mb)])), many),
    /30 MiB/,
  );
});

test('release accepts a configured rewarded unit only when the Bilibili SDK supports it', () => {
  const unit = { platform: 'bilibili', adUnitId: 'slot', adsEnabled: true };
  for (const config of [unit, { ads: unit }]) {
    const script = new Script(nativeConfigSource(config));
    for (const version of ['3.9.9', undefined, 'bad', '4.0.0', '4.1.0', '10.0.1']) {
      const enabled = ['4.0.0', '4.1.0', '10.0.1'].includes(version);
      const result = script.runInNewContext({
        bl: {
          getSystemInfoSync: () => ({ SDKVersion: version }),
          createRewardedVideoAd() {
            assert.fail('no ad on startup');
          },
        },
      });
      assert.equal((result.ads ?? result).adsEnabled, enabled);
      assert.equal((result.ads ?? result).adUnitId, enabled ? 'slot' : '');
    }
    const missing = script.runInNewContext({ bl: {} });
    assert.equal((missing.ads ?? missing).adsEnabled, false);
  }
  for (const config of [
    { ...unit, platform: 'wechat' },
    { ...unit, adsEnabled: false },
  ])
    assert.equal(nativeConfigSource(config), JSON.stringify(config));
});
