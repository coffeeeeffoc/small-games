import { createServer, request } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createHash, randomBytes } from 'node:crypto';
import { readFile, realpath, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { extname, resolve, sep } from 'node:path/posix';
import { games, byId, admission, validInvite } from './catalog.mjs';

const admin = 'http://127.0.0.1:5182';
export function createMaintenance(origin, db, sessionFor = fetchSession) {
  if (new URL(origin).origin !== origin || !origin.startsWith('https://'))
    throw Error('Expected HTTPS origin');
  db.exec(
    'CREATE TABLE IF NOT EXISTS events (revision INTEGER PRIMARY KEY, game TEXT NOT NULL, open INTEGER NOT NULL, notice TEXT NOT NULL, actor TEXT NOT NULL, at INTEGER NOT NULL);' +
      'CREATE INDEX IF NOT EXISTS latest ON events(game, revision);' +
      'CREATE TABLE IF NOT EXISTS invites (id TEXT PRIMARY KEY, game TEXT NOT NULL, value TEXT NOT NULL, expires INTEGER NOT NULL);' +
      'CREATE TABLE IF NOT EXISTS visits (game TEXT PRIMARY KEY, count INTEGER NOT NULL,last INTEGER NOT NULL);',
  );
  const latest = db.prepare('SELECT * FROM events WHERE game=? ORDER BY revision DESC LIMIT 1');
  const visits = db.prepare('SELECT count,last FROM visits WHERE game=?');
  const visit = db.prepare(
    'INSERT INTO visits VALUES(?,1,?) ON CONFLICT(game) DO UPDATE SET count=count+1,last=excluded.last',
  );
  const clean = db.prepare('DELETE FROM invites WHERE expires<=?');
  clean.run(Date.now());
  function state(id) {
    const row = latest.get(id);
    return { revision: row?.revision ?? 0, open: row?.open !== 0, notice: row?.notice ?? '' };
  }
  const send = (res, status, data) => {
    res.writeHead(status, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    });
    res.end(data === undefined ? undefined : JSON.stringify(data));
  };
  async function body(req) {
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return;
    const parts = [];
    let n = 0;
    for await (const chunk of req) {
      if ((n += chunk.length) > 2048) return;
      parts.push(chunk);
    }
    try {
      return JSON.parse(Buffer.concat(parts).toString());
    } catch {
      return;
    }
  }
  function listener(handle) {
    const server = createServer((req, res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      handle(req, res).catch(() => {
        if (res.headersSent) res.destroy();
        else send(res, 503, { error: 'unavailable' });
      });
    });
    server.requestTimeout = 15000;
    return server;
  }
  async function list() {
    return games.map(({ id, title, feature, service, path }) => ({
      id,
      title,
      feature,
      service,
      path,
      ...state(id),
    }));
  }
  async function health(host) {
    try {
      return (
        await fetch('http://' + host + '/health', {
          signal: AbortSignal.timeout(2500),
          redirect: 'error',
        })
      ).ok;
    } catch {
      return false;
    }
  }
  async function artifact(game) {
    try {
      const hash = createHash('sha256');
      for (const filename of [
        'index.html',
        'game-service-config.js',
        'build-info.json',
        'carrom-service.js',
        'orchard.js',
      ]) {
        const data = await readFile(game.directory + '/' + filename).catch(() => null);
        if (filename === 'index.html' && !data?.length) return null;
        if (data) hash.update(data);
      }
      return hash.digest('hex').slice(0, 12);
    } catch {
      return null;
    }
  }
  // Separate listener, no published port or gateway route. Recheck the live
  // shared Management session and its permissions on every single operation.
  const management = listener(async (req, res) => {
    const write = req.method === 'POST';
    if (req.url !== '/api/local-games' || (req.method !== 'GET' && !write)) return send(res, 404);
    if (req.headers.host !== new URL(admin).host || (write && req.headers.origin !== admin))
      return send(res, 403);
    const cookie = (req.headers.cookie ?? '')
      .split(';')
      .map((c) => c.trim())
      .find((c) => c.startsWith('sg_admin_session='));
    if (!cookie) return send(res, 401);
    const auth = await sessionFor(cookie);
    if (!auth) return send(res, 401);
    if (!auth.permissions?.includes('control.read')) return send(res, 403);
    if (write) {
      if (
        !auth.permissions.includes('control.publish') ||
        !auth.csrfToken ||
        auth.csrfToken !== req.headers['x-csrf-token']
      )
        return send(res, 403);
      const input = await body(req);
      if (
        !byId.has(input?.id) ||
        typeof input.open !== 'boolean' ||
        typeof input.notice !== 'string' ||
        input.notice.length > 120 ||
        /[\x00-\x1f]/.test(input.notice)
      )
        return send(res, 400);
      if (state(input.id).revision !== input.revision) return send(res, 409);
      db.prepare('INSERT INTO events(game,open,notice,actor,at) VALUES(?,?,?,?,?)').run(
        input.id,
        +input.open,
        input.notice.trim(),
        auth.user.login,
        Date.now(),
      );
      return send(res, 200, state(input.id));
    }
    // Kart shares the Runtime container's network namespace.
    const [runtime, night, kart] = await Promise.all(
      [
        'carrom-local-test-runtime-1:43002',
        'night-overwatch-taptap-test-runtime-1:43002',
        'carrom-local-test-runtime-1:43003',
      ].map(health),
    );
    const healthy = { runtime, carrom: runtime, night, kart: kart && runtime, invite: true };
    const rows = await Promise.all(
      (await list()).map(async (row) => {
        const game = byId.get(row.id);
        return {
          ...row,
          ...visits.get(row.id),
          artifact: await artifact(game),
          healthy: healthy[game.service],
        };
      }),
    );
    send(res, 200, {
      origin,
      rows,
      events: db.prepare('SELECT * FROM events ORDER BY revision DESC LIMIT 20').all(),
    });
  });

  const types = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
    '.svg': 'image/svg+xml',
    '.mp3': 'audio/mpeg',
    '.ogg': 'audio/ogg',
    '.wav': 'audio/wav',
    '.woff2': 'font/woff2',
    '.wasm': 'application/wasm',
    '.bin': 'application/octet-stream',
  };
  async function serveFile(req, res, root, relative) {
    const mime = types[extname(relative)];
    if (
      !mime ||
      !/^[a-zA-Z0-9_/-][a-zA-Z0-9_.\/-]*$/.test(relative) ||
      relative.split('/').some((s) => s.startsWith('.'))
    )
      return send(res, 404);
    const file = await realpath(resolve(root, relative)).catch(() => null);
    if (!file || !file.startsWith(root + sep)) return send(res, 404);
    const info = await stat(file);
    if (!info.isFile()) return send(res, 404);
    res.writeHead(200, {
      'content-type': mime,
      'content-length': info.size,
      'cache-control': 'no-cache',
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file)
      .on('error', () => res.destroy())
      .pipe(res);
  }
  const preview = listener(async (req, res) => {
    const path = req.url.split('?')[0];
    const read = ['GET', 'HEAD'].includes(req.method);
    if (read && path === '/health') return send(res, 200, { games: games.length, ok: db.isOpen });
    if (read && path === '/check') {
      const raw = (req.headers['x-game-path'] ?? '').split('?')[0];
      let pathname;
      try {
        pathname = resolve('/', decodeURIComponent(raw));
      } catch {
        return send(res, 403);
      }
      const id = admission(pathname, req.headers['x-game-method']);
      if (id && !state(id).open) return send(res, 403);
      if (id && req.headers['x-game-method'] === 'GET') visit.run(id, Date.now());
      return send(res, 204);
    }
    if (read && path === '/games-test/local/catalog') return send(res, 200, await list());
    if (read && (path === '/games-test/' || path === '/games-test/local/lobby.js')) {
      res.setHeader(
        'Content-Security-Policy',
        "default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
      );
      return serveFile(req, res, '/app', path.endsWith('/') ? 'lobby.html' : 'lobby.js');
    }
    if (req.method === 'POST' && path === '/games-test/local/invite') {
      if (
        ![origin, 'http://127.0.0.1:43003', 'http://localhost:43003'].includes(req.headers.origin)
      )
        return send(res, 403);
      const input = await body(req);
      if (!validInvite(input?.id, input?.value)) return send(res, 400);
      if (!state(input.id).open) return send(res, 503);
      clean.run(Date.now());
      if (db.prepare('SELECT COUNT(*) n FROM invites').get().n >= 10000) return send(res, 429);
      const code = randomBytes(16).toString('hex');
      db.prepare('INSERT INTO invites VALUES(?,?,?,?)').run(
        code,
        input.id,
        input.value,
        Date.now() + 86400000,
      );
      return send(res, 201, { code });
    }
    const token = path.match(/^\/games-test\/local\/invite\/([a-f0-9]{32})$/);
    if (read && token) {
      const row = db
        .prepare('SELECT game,value FROM invites WHERE id=? AND expires>?')
        .get(token[1], Date.now());
      if (!row) return send(res, 404);
      if (!state(row.game).open) return send(res, 503);
      return send(res, 200, row);
    }
    const game = games.find((g) => g.service === 'invite' && path.startsWith(g.path));
    if (game && read) {
      const name = path.slice(game.path.length) || 'index.html';
      if (name === 'index.html') {
        if (!state(game.id).open) {
          res.writeHead(503, {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'no-store',
            'retry-after': '60',
          });
          return res.end(
            '<!doctype html><meta name=viewport content=width=device-width><h2>游戏维护中</h2><a href=/games-test/>查看维护公告与其他游戏</a>',
          );
        }
        if (req.method === 'GET') visit.run(game.id, Date.now());
      }
      return serveFile(req, res, game.directory, name);
    }
    send(res, 404);
  });
  const expiry = setInterval(() => clean.run(Date.now()), 3600000).unref();
  preview.on('close', () => clearInterval(expiry));
  return { preview, management };
}
async function fetchSession(cookie) {
  // Management checks the original loopback Host. Node fetch rewrites Host.
  return new Promise((ok, fail) => {
    const upstream = request(
      {
        host: 'carrom-local-test-management-1',
        port: 43001,
        path: '/api/session',
        headers: { host: new URL(admin).host, cookie },
        timeout: 4000,
      },
      (response) => {
        if (response.statusCode !== 200) {
          response.resume();
          return response.statusCode === 401 || response.statusCode === 403
            ? ok(null)
            : fail(Error('session'));
        }
        let data = '';
        response
          .setEncoding('utf8')
          .on('data', (part) => {
            data += part;
          })
          .on('error', fail)
          .on('end', () => {
            try {
              ok(JSON.parse(data));
            } catch (e) {
              fail(e);
            }
          });
      },
    );
    upstream
      .on('error', fail)
      .on('timeout', () => upstream.destroy())
      .end();
  });
}
if (import.meta.main) {
  const { preview, management } = createMaintenance(
    process.env.PUBLIC_ORIGIN,
    new DatabaseSync('/state/games.db'),
  );
  management.listen(43005, '0.0.0.0');
  preview.listen(43004, '0.0.0.0');
}
