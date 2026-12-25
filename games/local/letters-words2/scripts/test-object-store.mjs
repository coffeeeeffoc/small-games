// Local MinIO only. No public policy, no deletion, no credentials in the command line.
// A complete read-back can be used as the static cache of the Docker HTTPS preview.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, readdir, lstat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const release = process.argv[2];
assert(/^ciyu-[a-f0-9]{16}$/.test(release), 'Supply an exported release name');
const game = fileURLToPath(new URL('../', import.meta.url));
const root = path.resolve(game, '../../..');
const input = path.join(game, 'outputs/static', release);
const raw = await readFile(path.join(input, 'manifest.json'));
const sha = (b) => createHash('sha256').update(b).digest('hex');
assert.equal(release, 'ciyu-' + sha(raw).slice(0, 16));
const manifest = JSON.parse(raw);
assert.equal(manifest.schema, 1);
async function verify(dir) {
  assert((await lstat(dir)).isDirectory());
  const expected = new Set([...Object.keys(manifest.files), 'manifest.json']);
  for (const name of await readdir(dir, { recursive: true })) {
    const key = name.replaceAll('\\', '/');
    const info = await lstat(path.join(dir, name));
    if (info.isDirectory()) continue;
    assert(info.isFile() && expected.delete(key), 'Unexpected file: ' + key);
    const data = await readFile(path.join(dir, name));
    if (key === 'manifest.json') assert(data.equals(raw));
    else {
      assert.equal(data.length, manifest.files[key].bytes);
      assert.equal(sha(data), manifest.files[key].sha256, key);
    }
  }
  assert.equal(expected.size, 0, 'Incomplete object set');
}
await verify(input);
const compose = (...args) =>
  execFileSync(
    'docker',
    ['compose', '-p', 'small-games-platform', '-f', 'infra/docker/compose.yaml', ...args],
    { cwd: root, encoding: 'utf8' },
  );
const id = compose('ps', '-q', 'minio').trim();
assert(/^[\da-f]{12,64}$/.test(id), 'Start the local MinIO service');
const { image, environment } = JSON.parse(compose('config', '--format', 'json')).services.minio;
assert(image.startsWith('minio/minio:'));
const host = new URL('http://127.0.0.1:9000');
host.username = environment.MINIO_ROOT_USER;
host.password = environment.MINIO_ROOT_PASSWORD;
const bucket = 'ciyu/ciyu-word-assets';
const target = bucket + '/releases/' + release + '/';
const base = path.join(game, 'outputs/roundtrip');
await mkdir(base, { recursive: true });
const out = await mkdtemp(path.join(base, release + '-'));
const transfer = (...args) =>
  execFileSync(
    'docker',
    [
      'run',
      '--rm',
      '--network',
      'container:' + id,
      '--mount',
      'type=bind,source=' + input + ',target=/input,readonly',
      '--mount',
      'type=bind,source=' + out + ',target=/check',
      '--env',
      'MC_HOST_ciyu',
      '--entrypoint',
      'mc',
      image,
      '--no-color',
      '--quiet',
      ...args,
    ],
    {
      env: { ...process.env, MC_HOST_ciyu: host.href },
      stdio: ['ignore', 'ignore', 'inherit'],
    },
  );
transfer('mb', '--ignore-existing', bucket);
transfer('cp', '--recursive', '/input/', target);
transfer('cp', '--recursive', target, '/check/');
await verify(out);
console.log(
  JSON.stringify({
    release,
    reviewOnly: manifest.reviewOnly,
    objects: Object.keys(manifest.files).length + 1,
    key: target,
    verified: out,
  }),
);
