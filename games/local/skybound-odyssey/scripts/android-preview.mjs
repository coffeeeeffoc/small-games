// Optional, local test only. No platform SDK, account, production identity
// or signing configuration. The per-build debug key never enters the project.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { cp, mkdir, mkdtemp, readdir, rmdir, stat, unlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { buildId, sha256 } from './identity.mjs';

const windows = process.platform === 'win32';
const executable = (name) => name + (windows ? '.exe' : '');
const sdk =
  process.env.ANDROID_HOME ||
  process.env.ANDROID_SDK_ROOT ||
  (windows && join(process.env.LOCALAPPDATA, 'Android/Sdk'));
if (!sdk) throw Error('Set ANDROID_HOME to a local SDK with Android 34 and build-tools 34.0.0');
const tools = join(sdk, 'build-tools', '34.0.0');
const android = join(sdk, 'platforms', 'android-34', 'android.jar');
const javaRoot =
  process.env.JAVA_HOME ||
  spawnSync('java', ['-XshowSettings:properties', '-version'], {
    encoding: 'utf8',
    windowsHide: true,
  })
    .stderr?.match(/java\.home = (.+)/)?.[1]
    ?.trim();
if (!javaRoot) throw Error('Set JAVA_HOME to JDK 17');
const jdk = (name) => join(javaRoot, 'bin', executable(name));
const aapt = join(tools, executable('aapt'));
const zipalign = join(tools, executable('zipalign'));
const sign = join(tools, 'lib', 'apksigner.jar');
const d8 = join(tools, 'lib', 'd8.jar');
for (const file of [android, aapt, d8, sign, zipalign, jdk('javac'), jdk('keytool')])
  await stat(file);

const id = await buildId();
const out = resolve('outputs');
await mkdir(out, { recursive: true });
const cwd = await mkdtemp(join(out, 'android-build-'));
const apk = join(out, 'skybound-android-preview.apk');
const keyDir = await mkdtemp(join(tmpdir(), 'skybound-preview-'));
const key = join(keyDir, 'debug.p12');
const secret = randomBytes(24).toString('hex');
function call(tool, args, secure = false) {
  const result = spawnSync(tool, args, {
    cwd,
    encoding: 'utf8',
    windowsHide: true,
    env: secure ? { ...process.env, SKYBOUND_PREVIEW_PASS: secret } : process.env,
  });
  if (result.status !== 0)
    throw Error(result.error?.message || result.stderr + ' ' + result.stdout);
  return result.stdout;
}
const src = resolve('tests/android');
try {
  await mkdir(join(cwd, 'res/drawable-nodpi'), { recursive: true });
  await cp('dist/art/icon.png', join(cwd, 'res/drawable-nodpi/icon.png'));
  await mkdir(join(cwd, 'classes'));
  call(jdk('javac'), [
    '-source',
    '8',
    '-target',
    '8',
    '-bootclasspath',
    android,
    '-encoding',
    'UTF-8',
    '-d',
    'classes',
    join(src, 'FlightActivity.java'),
  ]);
  call(jdk('jar'), ['cf', 'view.jar', '-C', 'classes', '.']);
  call(jdk('java'), [
    '-cp',
    d8,
    'com.android.tools.r8.D8',
    '--min-api',
    '26',
    '--lib',
    android,
    '--output',
    '.',
    'view.jar',
  ]);
  call(aapt, [
    'package',
    '-f',
    '-M',
    join(src, 'AndroidManifest.xml'),
    '-S',
    'res',
    '-A',
    resolve('dist'),
    '-I',
    android,
    '-F',
    'unpacked.apk',
  ]);
  call(aapt, ['add', 'unpacked.apk', 'classes.dex']);
  call(zipalign, ['-f', '4', 'unpacked.apk', 'aligned.apk']);
  call(
    jdk('keytool'),
    [
      '-genkeypair',
      '-keystore',
      key,
      '-storetype',
      'PKCS12',
      '-storepass:env',
      'SKYBOUND_PREVIEW_PASS',
      '-alias',
      'local',
      '-keyalg',
      'RSA',
      '-keysize',
      '2048',
      '-validity',
      '365',
      '-dname',
      'CN=Skybound Local Preview',
    ],
    true,
  );
  call(
    jdk('java'),
    [
      '-jar',
      sign,
      'sign',
      '--ks',
      key,
      '--ks-key-alias',
      'local',
      '--ks-pass',
      'env:SKYBOUND_PREVIEW_PASS',
      '--v4-signing-enabled',
      'false',
      '--out',
      apk,
      'aligned.apk',
    ],
    true,
  );
  const verify = call(jdk('java'), ['-jar', sign, 'verify', '--verbose', apk]);
  assert.match(verify, /Verified using v2 scheme.*true/);
  call(zipalign, ['-c', '4', apk]);
  const metadata = call(aapt, ['dump', 'badging', apk]);
  assert.match(metadata, /package: name='com.coffeeeeffoc.skybound.preview'/);
  assert.doesNotMatch(metadata, /android.permission.INTERNET/);
  const listed = new Set(call(aapt, ['list', apk]).split(/\r?\n/));
  for (const f of await readdir('dist', { recursive: true, withFileTypes: true })) {
    if (!f.isFile()) continue;
    const path = (f.parentPath + '/' + f.name).replaceAll('\\', '/').replace(/^dist\//, 'assets/');
    assert.ok(listed.has(path), 'Missing ' + path);
  }
  assert.equal(id, await buildId());
  const record = {
    runtime: id,
    package: 'com.coffeeeeffoc.skybound.preview',
    file: 'skybound-android-preview.apk',
    debug: true,
    signature: 'local test only, v2 verified',
    internet: false,
    orientation: 'sensorLandscape',
    bytes: (await stat(apk)).size,
    sha256: await sha256(apk),
  };
  await writeFile(join(out, 'android-preview.json'), JSON.stringify(record, null, 2) + '\n');
  console.log(record);
} finally {
  await unlink(key).catch((e) => {
    if (e.code !== 'ENOENT') throw e;
  });
  await rmdir(keyDir);
}
