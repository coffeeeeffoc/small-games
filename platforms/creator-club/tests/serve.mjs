import assert from 'node:assert/strict';
import { mkdtemp, rm, cp, readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { clubGames, gameRoot, json } from '../stage.mjs';
import { prepareBuildType } from '../../../scripts/h5-build-type.mjs';
import { prepareH5Ads } from '../../../scripts/h5-ad-config.mjs';
import { prepareH5Service } from '../../../scripts/competition-h5-service.mjs';
import { tapServicesVariable } from '../../../scripts/taptap-services-config.mjs';

const mime = {
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.html': 'text/html',
  '.wasm': 'application/wasm',
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
};
// Serve real compiled Creator assets in an isolated temp copy. All plugin
// fixtures live only here. Never copy them into dist or user-visible test links.
export async function localPreview({
  ids = clubGames,
  fixtures = false,
  production = false,
  development = false,
  backend,
} = {}) {
  const root = await mkdtemp(path.join(tmpdir(), 'club-web-'));
  const server = createServer(async (req, res) => {
    try {
      const requestPath = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      const file = path.resolve(
        root,
        '.' + requestPath + (requestPath.endsWith('/') ? 'index.html' : ''),
      );
      assert(file.startsWith(root + path.sep) && req.method === 'GET');
      const body = await readFile(file);
      res.writeHead(200, {
        'content-type': mime[path.extname(file)] || 'application/octet-stream',
        'cache-control': 'no-store',
      });
      res.end(body);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  const close = async () => {
    if (server.listening)
      await new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      });
    await rm(root, { recursive: true, force: true });
  };
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const origin = 'http://127.0.0.1:' + server.address().port;
    const apiUrl = await backend?.(origin);
    if (backend) assert.equal(new URL(apiUrl).hostname, '127.0.0.1');
    for (const game of ids) {
      const source = path.join(gameRoot(game), 'dist');
      const info = await json(path.join(source, 'build-info.json'));
      assert.equal(info.game, game);
      assert.equal(info.creator, '3.8.8');
      const dir = path.join(root, game);
      await cp(source, dir, { recursive: true });
      const env = {
        COMPETITION_SERVICE_ENABLED: apiUrl ? '1' : '0',
        COMPETITION_PUBLIC_API_URL: apiUrl,
        H5_ADS_ENABLED: fixtures ? '1' : '0',
      };
      if (fixtures) {
        env['TAPTAP_' + game.toUpperCase().replaceAll('-', '_') + '_AD_UNIT_ID'] = '7654321';
        env[tapServicesVariable(game)] = JSON.stringify({
          enabled: true,
          appId: 'tapfixture01',
          appConsoleId: '123456',
          leaderboardId: 'fixtureboard',
        });
      }
      await prepareH5Service(game, dir, { env, local: !!apiUrl, identityMode: 'persistent' });
      await prepareH5Ads(game, dir, { env });
      await prepareBuildType(dir, production ? 'production' : development ? 'development' : 'test');
    }

    return { base: origin + '/', close, apiUrl };
  } catch (error) {
    await close();
    throw error;
  }
}
