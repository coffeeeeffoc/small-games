import assert from 'node:assert/strict';
import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { clearOutput } from '../../games/local/carding-car/scripts/clear-output.mjs';
import { createSounds } from './sounds.mjs';

export const repo = fileURLToPath(new URL('../../', import.meta.url));
export const shared = path.join(repo, 'platforms/creator-club');
export const clubGames = ['cops-robbers', 'cops-robbers-realtime', 'xiangqi-five'];
export const creatorClubAdapters = [...clubGames, 'courtyard-chess'];
export const creatorGames = [...creatorClubAdapters, 'my-orchard'];
export const wechatCreatorGames = [...creatorGames, 'chase-thief'];
export const localApi = 'https://nas.hc2a5c9f0.nyat.app:29549/games-test/api/competition/v1';
export function gameRoot(id) {
  assert(wechatCreatorGames.includes(id), 'Unknown Creator game');
  return path.join(repo, 'games', id === 'xiangqi-five' ? 'submodules' : 'local', id);
}
export const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
export const save = (file, data) => writeFile(file, JSON.stringify(data, null, 2) + '\n');

const dependencies = /((?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"])(\.[^'"]+?)(['"])/g;
// Stage just the transitive graph. Creator resolves these modules through its asset
// database. The Node verification server imports the original files from the games.
export async function stageProject(id, target) {
  assert(['web-mobile', 'wechatgame'].includes(target));
  const root = gameRoot(id),
    game = await json(path.join(root, 'creator/project.json'));
  assert.equal(game.id, id);
  const stage = path.join(repo, '.scratch/creator-club', id, target);
  const assets = path.join(stage, 'assets'),
    scripts = path.join(assets, 'scripts');
  await clearOutput(assets);
  await cp(path.join(shared, 'project'), stage, { recursive: true });
  await save(path.join(stage, 'package.json'), {
    name: id,
    uuid: game.uuid,
    version: game.version,
    creator: { version: game.creator },
    private: true,
  });
  if (game.orientation === 'landscape') {
    const file = path.join(stage, 'settings/v2/packages/project.json');
    const settings = await json(file);
    Object.assign(settings.general.designResolution, {
      width: 844,
      height: 390,
      fitWidth: false,
      fitHeight: true,
    });
    await save(file, settings);
  }
  const resources = path.join(assets, 'resources');
  const chase = id === 'chase-thief';
  if (chase) {
    assert.equal(target, 'wechatgame');
    const { packArt } = await import('../../games/local/chase-thief/scripts/pack-art.mjs');
    await packArt(path.join(resources, 'art'));
  } else await cp(path.join(root, 'creator/art'), resources, { recursive: true });
  if (id === 'my-orchard') {
    // The orchard shares the Creator scene, renderer and channel adapters only.
    await cp(path.join(shared, 'src/Paint.ts'), path.join(scripts, 'Paint.ts'));
    for (const name of (await readdir(path.join(root, 'creator'))).filter((file) =>
      file.endsWith('.ts'),
    ))
      await cp(path.join(root, 'creator', name), path.join(scripts, name));
    return { stage, game, root };
  }
  if (id === 'courtyard-chess') {
    const { courtyardSounds } = await import(
      '../../games/local/courtyard-chess/scripts/sounds.mjs'
    );
    await courtyardSounds(resources);
  } else if (!chase) await createSounds(resources, id);
  const roots = new Map([
    [path.join(repo, 'platforms/competition'), 'shared/competition'],
    [path.join(shared, 'src'), ''],
    [path.join(root, 'creator'), 'game'],
    [path.join(repo, 'games/local/carrom-club/src/club-wallet.mjs'), 'shared/wallet'],
    [path.join(repo, 'platforms/dev-tools/session.mjs'), 'shared/dev'],
    [root, 'rules'],
  ]);
  const seen = new Set();
  function destination(file) {
    if (chase && file === path.join(root, 'assets/scripts/Entry.ts'))
      return path.join(scripts, 'Club.ts');
    for (const [dir, prefix] of roots) {
      if (file === dir) return path.join(scripts, prefix + '.ts');
      if (!file.startsWith(dir + path.sep)) continue;
      return path.join(scripts, prefix, path.relative(dir, file)).replace(/\.m?js$/, '.ts');
    }
    throw new Error('Unexpected Creator dependency: ' + file);
  }
  async function stageScript(file) {
    const to = destination(file);
    if (seen.has(file)) return to;
    seen.add(file);
    const src = (await readFile(file, 'utf8')).replace('__CREATOR_PROJECT_VERSION__', game.version);
    let offset = 0,
      result = '';
    for (const m of src.matchAll(dependencies)) {
      let next =
        m[2] === './game/Game'
          ? path.join(root, 'creator/Game.ts')
          : path.resolve(path.dirname(file), m[2]);
      if (!path.extname(next)) next += '.ts';
      const output = await stageScript(next);
      const rel = path
        .relative(path.dirname(to), output)
        .replaceAll('\\', '/')
        .replace(/\.ts$/, '');
      result += src.slice(offset, m.index) + m[1] + (rel.startsWith('.') ? rel : './' + rel) + m[3];
      offset = m.index + m[0].length;
    }
    await mkdir(path.dirname(to), { recursive: true });
    await writeFile(to, result + src.slice(offset));
    return to;
  }
  if (chase) {
    await stageScript(path.join(root, 'assets/scripts/Entry.ts'));
    return { stage, game, root };
  }
  await stageScript(path.join(shared, 'src/Club.ts'));
  assert((await readdir(scripts)).includes('game'), 'Missing selected game adapter');
  return { stage, game, root };
}
