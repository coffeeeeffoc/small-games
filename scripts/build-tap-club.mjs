import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { compileCreator } from '../platforms/creator-club/build.mjs';
import { verifyNativeOutput } from '../games/local/carding-car/scripts/native-targets.mjs';
import {
  publicTapTapLoginConfig,
  publicTapTapAdConfig,
} from '../apps/shell-minigame/scripts/taptap-login.mjs';
import {
  officialPluginSha256,
  replayOfficialConversion,
} from '../apps/shell-minigame/scripts/taptap-conversion.mjs';
import { digest, verifyOfficialPackage } from '../apps/shell-minigame/scripts/taptap-package.mjs';

// Do not fall back to an H5 game number, ads ID or WeChat AppID.
export function planTapClub(job, target, settings, config) {
  const { game, release, backend, ads } = job;
  const buildType = settings.buildType || (release ? 'production' : 'test');
  assert.equal(
    release,
    buildType === 'production',
    'BUILD_RELEASE: TapTap uses production for a release',
  );
  const apiUrl = backend ? (settings.apiUrl ?? config.apiUrl) : '';
  if (backend) assert(apiUrl, 'BUILD_API_URL_REQUIRED: backend=true requires apiUrl');
  const appId = target.appIds[game] || '';
  if (release)
    assert(appId, `BUILD_APP_IDS: ${game}/taptap/minigame release requires a MiniApp ID`);
  const adUnitId = ads ? target.adUnits[game] : '';
  if (ads) assert(adUnitId, `BUILD_AD_UNIT_REQUIRED: ${game}/taptap/minigame`);
  const identityProvider = backend && target.tapLogin?.[game] ? 'taptap' : undefined;
  const options = {
    ...job,
    preview: !release,
    appId,
    apiUrl,
    competitionEnabled: backend,
    identityProvider,
    adUnitId,
    adsEnabled: ads,
  };
  const login = publicTapTapLoginConfig(options);
  const ad = publicTapTapAdConfig(options);
  return {
    ...job,
    appId,
    apiUrl: login.apiUrl,
    adUnitId,
    ...(identityProvider ? { identityProvider } : {}),
    buildType,
    devMode: buildType === 'development',
    effectiveAdsEnabled: ad.adsEnabled,
    delivery: 'official-minigame-zip',
  };
}

export async function buildTapClubs(jobs, output, { workspace, target }) {
  const pluginArchive = path.resolve(workspace, target.pluginArchive);
  assert.equal(
    digest(await readFile(pluginArchive)),
    officialPluginSha256,
    'Official TapTap plugin archive SHA-256 mismatch.',
  );
  const variants = [];
  for (const job of jobs) {
    const directory =
      job.game + (job.ads ? '-ads' : '-no-ads') + (job.backend ? '-online' : '-offline');
    const destination = path.join(output, directory);
    // Rebuild a clean local Creator source, without the WeChat startup bridge,
    // SDK identifiers, ads, account cache or distribution files.
    const preview = 'touristappid';
    const { out, game } = await compileCreator(job.game, 'wechatgame', preview);
    const { orientation, version } = game;
    await verifyNativeOutput(out, {
      outputAppId: preview,
      orientation,
      configured: false,
      variable: 'TapTap conversion input',
    });
    const config = {
      ...job,
      preview: !job.release,
      competitionEnabled: job.backend,
      adsEnabled: job.ads,
    };
    const stage = await replayOfficialConversion({
      sourceDirectory: out,
      pluginArchive,
      config,
      gameVersion: version,
      outputDirectory: path.join(destination, 'game'),
    });
    const receipt = stage.receipt,
      mode = job.release ? 'release' : 'preview';
    const verified = await verifyOfficialPackage({
      ...config,
      mode,
      orientation,
      projectDirectory: stage.directory,
      packageFile: stage.packageFile,
      verifiedProjectInventory: stage.files,
      currentSourceHash: receipt.sourceInventorySha256,
      officialConversionProof: stage.proof,
      officialToolPath: pluginArchive,
    });
    assert.equal(receipt.configuredInventorySha256, verified.sourceInventorySha256);
    const info = {
      ...job,
      directory: directory + '/game',
      package: directory + '/game.zip',
      mode,
      version,
      orientation,
      sha256: verified.sha256,
      bytes: verified.bytes,
      realDeviceVerified: false,
    };
    await writeFile(
      path.join(destination, 'conversion.json'),
      JSON.stringify({ ...info, receipt, files: stage.files }, null, 2) + '\n',
      { flag: 'wx' },
    );
    console.log('CLUB_TAPTAP_VERIFIED', job.game, verified.sha256, verified.bytes);
    variants.push(info);
  }
  return variants;
}
