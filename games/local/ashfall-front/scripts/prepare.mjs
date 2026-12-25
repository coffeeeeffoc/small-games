import { stageSortie } from '../../../../platforms/competition/sortie/stage.mjs';
import { mkdir, readFile, writeFile, readdir, access } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
export const sceneUuid = 'c9ff103a-e8df-4f68-b86a-9519187e0211';
export const componentUuid = 'e4cdf35c-7151-4a87-a524-419a369bde0d';
export function compressedUuid(uuid) {
  const hex = uuid.replaceAll('-', '');
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = hex.slice(0, 5);
  for (let i = 5; i < 32; i += 3) {
    const value = parseInt(hex.slice(i, i + 3), 16);
    result += chars[value >> 6] + chars[value & 63];
  }
  return result;
}
export async function prepare() {
  await stageSortie(root);
  await mkdir(path.join(root, 'assets/scenes'), { recursive: true });
  await mkdir(path.join(root, 'assets/resources'), { recursive: true });
  const scene = [
    { __type__: 'cc.SceneAsset', _name: 'main', scene: { __id__: 1 } },
    {
      __type__: 'cc.Scene',
      _name: 'main',
      _children: [{ __id__: 2 }],
      _active: true,
      _components: [],
      _prefab: null,
      _id: sceneUuid,
    },
    {
      __type__: 'cc.Node',
      _name: 'Ashfall',
      _parent: { __id__: 1 },
      _children: [],
      _active: true,
      _components: [{ __id__: 3 }],
      _prefab: null,
      _lpos: { __type__: 'cc.Vec3', x: 0, y: 0, z: 0 },
      _lrot: { __type__: 'cc.Quat', x: 0, y: 0, z: 0, w: 1 },
      _lscale: { __type__: 'cc.Vec3', x: 1, y: 1, z: 1 },
      _layer: 1073741824,
    },
    {
      __type__: compressedUuid(componentUuid),
      node: { __id__: 2 },
      _enabled: true,
    },
  ];
  await writeFile(
    path.join(root, 'assets/scenes/main.scene'),
    JSON.stringify(scene, null, 2) + '\n',
  );
  await mkdir(path.join(root, 'assets/scripts/core'), { recursive: true });
  for (const name of ['core', 'duel', 'levels', 'progress', 'host', 'rewards', 'weapons']) {
    const source = await readFile(path.join(root, 'src', name + '.mjs'), 'utf8');
    await writeFile(
      path.join(root, 'assets/scripts/core', name + '.js'),
      source.replaceAll(".mjs'", ".js'"),
    );
  }
  const entries = await readdir(path.join(root, 'assets'), {
    recursive: true,
    withFileTypes: true,
  });
  for (const entry of entries) {
    if (entry.name.endsWith('.meta')) continue;
    const file = path.join(entry.parentPath, entry.name);
    try {
      await access(file + '.meta');
      continue;
    } catch {}
    const relative = path.relative(root, file).replaceAll('\\', '/');
    const hash = createHash('md5')
      .update('ashfall-front:' + relative)
      .digest('hex');
    const uuid = relative.endsWith('Ashfall.ts')
      ? componentUuid
      : relative.endsWith('main.scene')
        ? sceneUuid
        : `${hash.slice(0, 8)}-${hash.slice(8, 12)}-${hash.slice(12, 16)}-${hash.slice(16, 20)}-${hash.slice(20)}`;
    const ext = path.extname(file);
    const importer = entry.isDirectory()
      ? 'directory'
      : {
          '.ts': 'typescript',
          '.js': 'javascript',
          '.png': 'image',
          '.jpg': 'image',
          '.scene': 'scene',
          '.wav': 'audio-clip',
        }[ext];
    if (!importer) continue;
    const ver = {
      directory: '1.2.0',
      typescript: '4.0.24',
      javascript: '4.0.24',
      image: '1.0.27',
      scene: '1.1.50',
      'audio-clip': '1.0.12',
    }[importer];
    const meta = { ver, importer, imported: true, uuid, files: [], subMetas: {}, userData: {} };
    if (ext === '.png' || ext === '.jpg') {
      meta.files = ['.json', ext];
      meta.userData = { type: 'texture', hasAlpha: ext === '.png', redirect: uuid + '@6c48a' };
      meta.subMetas['6c48a'] = {
        ver: '1.0.22',
        importer: 'texture',
        imported: true,
        uuid: uuid + '@6c48a',
        files: ['.json'],
        subMetas: {},
        id: '6c48a',
        name: 'texture',
        displayName: entry.name.slice(0, -4),
        userData: {
          wrapModeS: 'clamp-to-edge',
          wrapModeT: 'clamp-to-edge',
          minfilter: 'linear',
          magfilter: 'linear',
          mipfilter: 'none',
          anisotropy: 0,
          isUuid: true,
          imageUuidOrDatabaseUri: uuid,
          visible: false,
        },
      };
    }
    await writeFile(file + '.meta', JSON.stringify(meta, null, 2) + '\n');
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  await prepare();
