import assert from 'node:assert/strict';
import { cp, readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { clearOutput } from '../games/local/carding-car/scripts/clear-output.mjs';
import { clubGames, gameRoot, json, repo, save } from '../platforms/creator-club/stage.mjs';

const bundle = path.join(repo, '.scratch/pages-club');
const apiUrl = 'https://api.nenggongzhiren.cn/small-games/v1';

async function build(sha) {
  const { compileCreator, installWeb } = await import('../platforms/creator-club/build.mjs');
  await clearOutput(bundle);
  for (const id of clubGames) {
    const { out, game } = await compileCreator(id, 'web-mobile');
    await installWeb(
      out,
      game,
      {
        COMPETITION_SERVICE_ENABLED: '1',
        COMPETITION_PUBLIC_API_URL: apiUrl,
        H5_ADS_ENABLED: '0',
      },
      'test',
    );
    await cp(out, path.join(bundle, id), { recursive: true });
  }
  await save(path.join(bundle, 'revision.json'), { sha });
}

export async function verifyClubBundle(directory, sha) {
  assert.equal(
    (await json(path.join(directory, 'revision.json'))).sha,
    sha,
    'Wrong Pages revision',
  );
  for (const id of clubGames) {
    const source = path.join(directory, id);
    const info = await json(path.join(source, 'build-info.json'));
    const project = await json(path.join(gameRoot(id), 'creator/project.json'));
    assert.deepEqual(info, {
      game: id,
      version: project.version,
      creator: project.creator,
      buildType: 'test',
      serviceEnabled: true,
    });
    const html = await readFile(path.join(source, 'index.html'), 'utf8');
    assert(html.includes(`<meta name="creator-club" content="${id}">`), id);
    const config = JSON.parse(
      html.match(/globalThis\.__COMPETITION_CONFIG__=(.*?);<\/script>/)?.[1],
    );
    assert.equal(config.game, id);
    assert.equal(config.enabled, true);
    assert.equal(config.apiUrl, apiUrl);
  }
}

// The ordinary workspace build regenerates legacy dist folders. Replace both
// copies before check:games --artifacts compares them, only on the dev runner.
async function install(sha) {
  await verifyClubBundle(bundle, sha);
  for (const id of clubGames) {
    for (const dest of [
      path.join(gameRoot(id), 'dist'),
      path.join(repo, 'apps/shell-web/dist/games', id),
    ]) {
      await clearOutput(dest);
      await cp(path.join(bundle, id), dest, { recursive: true });
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const sha = process.env.GITHUB_SHA;
  assert.match(sha, /^[a-f0-9]{40}$/);
  if (process.argv[2] === 'build') await build(sha);
  else if (process.argv[2] === 'install') await install(sha);
  else throw new Error('Expected build or install');
}
