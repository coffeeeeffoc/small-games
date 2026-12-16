import { nightStorageSourceFiles } from '../../../../platforms/competition/night-storage/manifest.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import os from 'node:os';
import path from 'node:path';
import { sourceHash } from '../scripts/artifact.mjs';
import { wechatSourceInputs } from '../scripts/wechat-source-inputs.mjs';

test('restores matching web artifacts without Creator and rejects stale or incomplete artifacts before replacing output', async () => {
  const temp = await mkdtemp(path.join(os.tmpdir(), 'night-artifact-'));
  try {
    const game = path.join(temp, 'games/local/night-overwatch');
    const prebuilt = path.join(temp, 'prebuilt');
    for (const dir of ['assets', 'scripts', 'settings/v2/packages', 'dist'])
      await mkdir(path.join(game, dir), { recursive: true });
    await mkdir(path.join(game, 'assets/scripts/core'), { recursive: true });
    for (const name of ['Replay', 'Duel'])
      await cp(new URL(`../assets/scripts/core/${name}.ts`, import.meta.url), path.join(game, `assets/scripts/core/${name}.ts`));
    await mkdir(path.join(temp, 'games/local/carding-car/scripts'), { recursive: true });
    for (const name of ['build.mjs', 'artifact.mjs', 'write-report.mjs', 'wechat-source-inputs.mjs'])
      await cp(new URL(`../scripts/${name}`, import.meta.url), path.join(game, 'scripts', name));
    for (const name of ['toolchain.mjs', 'native-targets.mjs', 'clear-output.mjs', 'cocos-branding.mjs'])
      await cp(new URL('../../carding-car/scripts/' + name, import.meta.url),
        path.join(temp, 'games/local/carding-car/scripts', name));
    for (const file of ['scripts/h5-game-services.mjs', 'scripts/night-build-version.mjs', 'scripts/competition-service-config.mjs',
      'platforms/competition/client.js', 'platforms/competition/game-services.js', 'platforms/competition/game-bootstrap.js',
      'platforms/competition/legacy-polyfills.js',
      ...nightStorageSourceFiles,
      ...wechatSourceInputs,
      'platforms/taptap/competition-identity.mjs', 'platforms/taptap/calls.mjs']) {
      await mkdir(path.dirname(path.join(temp, file)), { recursive: true });
      await cp(new URL('../../../../' + file, import.meta.url), path.join(temp, file));
    }
    // Service packaging lowers syntax with the workspace Vite, resolved as in a real checkout.
    await symlink(fileURLToPath(new URL('../../../../node_modules', import.meta.url)), path.join(temp, 'node_modules'), 'junction');
    // The H5 service step allocates the next front-end build number from the game's register.
    await mkdir(path.join(game, 'publishing'), { recursive: true });
    await cp(new URL('../publishing/versions.json', import.meta.url), path.join(game, 'publishing/versions.json'));
    await writeFile(path.join(game, 'package.json'), '{"type":"module"}\n');
    for (const name of ['engine', 'project'])
      await writeFile(path.join(game, `settings/v2/packages/${name}.json`), '{}\n');
    const script = path.join(game, 'assets/example.js');
    const modelScript = path.join(game, 'scripts/model-aircraft.py');
    const radioScript = path.join(game, 'scripts/generate-radio.ps1');
    const surfaceEffect = path.join(game, 'assets/terrain-surface.effect');
    const fontLicense = path.join(game, 'assets/OFL.txt');
    await writeFile(fontLicense, 'SIL OPEN FONT LICENSE\nVersion 1.1\n');
    await writeFile(surfaceEffect, 'CCEffect %{\n  techniques: []\n}%\n');
    await writeFile(modelScript, 'print("aircraft")\n');
    await writeFile(radioScript, 'Write-Output "radio"\n');
    await writeFile(script, 'const active = true;\n');
    const hash = await sourceHash(game);
    await writeFile(fontLicense, 'SIL OPEN FONT LICENSE\r\nVersion 1.1\r\n');
    assert.equal(await sourceHash(game), hash, 'Font licenses must hash identically across Windows producer and Linux consumer');
    await writeFile(fontLicense, 'Changed license\n');
    assert.notEqual(await sourceHash(game), hash, 'License content changes must invalidate the artifact');
    await writeFile(fontLicense, 'SIL OPEN FONT LICENSE\nVersion 1.1\n');
    await writeFile(surfaceEffect, 'CCEffect %{\r\n  techniques: []\r\n}%\r\n');
    assert.equal(await sourceHash(game), hash, 'Creator effect text must hash identically on Windows and Unix');
    await writeFile(surfaceEffect, 'CCEffect %{\n  techniques: [changed]\n}%\n');
    assert.notEqual(await sourceHash(game), hash, 'Shader changes must invalidate the artifact');
    await writeFile(surfaceEffect, 'CCEffect %{\n  techniques: []\n}%\n');
    const bundleSettings = path.join(game, 'settings/v2/packages/builder.json');
    await writeFile(bundleSettings, '{"bundleConfig":{}}\n');
    assert.notEqual(await sourceHash(game), hash, 'Native resource-bundle settings invalidate artifacts');
    await rm(bundleSettings);
    await writeFile(script, 'const active = true;\r\n');
    assert.equal(await sourceHash(game), hash, 'Windows and Unix text must hash identically');
    await writeFile(modelScript, 'print("aircraft")\r\n');
    assert.equal(await sourceHash(game), hash, 'Python model scripts must hash identically across CI runners');
    await writeFile(modelScript, 'print("changed aircraft")\n');
    assert.notEqual(await sourceHash(game), hash, 'Model script changes must invalidate the artifact');
    await writeFile(modelScript, 'print("aircraft")\n');
    await writeFile(radioScript, 'Write-Output "radio"\r\n');
    assert.equal(await sourceHash(game), hash, 'PowerShell radio scripts must hash identically across CI runners');
    await writeFile(radioScript, 'Write-Output "changed radio"\n');
    assert.notEqual(await sourceHash(game), hash, 'Radio script changes must invalidate the artifact');
    await writeFile(radioScript, 'Write-Output "radio"\n');
    await writeFile(script, 'const active = false;\n');
    assert.notEqual(await sourceHash(game), hash);
    await writeFile(script, 'const active = true;\n');
    await mkdir(path.join(prebuilt, 'dist'), { recursive: true });
    await writeFile(path.join(prebuilt, 'dist/index.html'), '<html><head><title>Verified build</title></head></html>');
    await writeFile(path.join(prebuilt, 'cc.d.ts'), '// engine types');
    const manifest = { creator: '3.8.8', target: 'web-mobile', sourceHash: hash };
    const info = path.join(prebuilt, 'dist/build-info.json');
    await writeFile(info, JSON.stringify(manifest));
    const build = (overrides = {}) => spawnSync(process.execPath, [path.join(game, 'scripts/build.mjs')], {
      encoding: 'utf8',
      env: { ...process.env, COMPETITION_SERVICE_ENABLED: '0', COCOS_CREATOR: path.join(temp, 'missing-Creator.exe'), NIGHT_OVERWATCH_PREBUILT_DIR: prebuilt, ...overrides },
    });
    const accepted = build();
    assert.equal(accepted.status, 0, accepted.stderr);
    assert.match(accepted.stdout, /Restored verified/);
    const configFile = path.join(game, 'dist/game-service-config.js');
    assert.match(await readFile(configFile, 'utf8'), /"competitionEnabled":false,"apiUrl":""/);
    const enabled = { COMPETITION_SERVICE_ENABLED: '1', COMPETITION_PUBLIC_API_URL: 'https://api.nenggongzhiren.cn/small-games/v1' };
    await writeFile(path.join(prebuilt, 'dist/game-service-config.js'), 'globalThis.__COMPETITION_CONFIG__={apiUrl:"https://old.example.test"};');
    assert.equal(build(enabled).status, 0);
    assert.match(await readFile(configFile, 'utf8'), /"competitionEnabled":true/);
    assert((await readFile(configFile, 'utf8')).includes(enabled.COMPETITION_PUBLIC_API_URL));
    await cp(path.join(prebuilt, 'cc.d.ts'), path.join(game, 'cc.d.ts'));
    assert.equal(build({ NIGHT_OVERWATCH_PREBUILT_DIR: game }).status, 0);
    assert.match(await readFile(configFile, 'utf8'), /"competitionEnabled":false,"apiUrl":""/);
    const restoredHtml = await readFile(path.join(game, 'dist/index.html'), 'utf8');
    assert.equal(restoredHtml.match(/src="\.\/game-service-config.js"/g)?.length, 1);
    assert(restoredHtml.includes('<title>Verified build</title>'));
    for (const override of [{ sourceHash: 'stale' }, { creator: '3.8.7' }, { target: 'web-desktop' }]) {
      await writeFile(info, JSON.stringify({ ...manifest, ...override }));
      const rejected = build();
      assert.notEqual(rejected.status, 0);
      assert.match(rejected.stderr, /does not match/);
      assert.equal(await readFile(path.join(game, 'dist/index.html'), 'utf8'), restoredHtml);
    }
    await writeFile(info, JSON.stringify(manifest));
    await rm(path.join(prebuilt, 'cc.d.ts'));
    assert.notEqual(build().status, 0, 'Engine declarations must accompany the artifact');
  } finally {
    if (path.dirname(temp) !== path.resolve(os.tmpdir()) || !path.basename(temp).startsWith('night-artifact-'))
      throw Error('Invalid test cleanup directory');
    await rm(temp, { recursive: true, force: true });
  }
});
