import { createServer, request as httpRequest } from 'node:http';
import { connect } from 'node:net';
import { readFile, stat, realpath } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { competitionIngressPattern } from './competition-ingress.mjs';
import { localClientEnv } from '../games/local/carrom-club/network-config.mjs';
import { competitionService, serviceGames } from './competition-service-config.mjs';
import { h5ServiceConfig, serviceHtml, prepareH5Service } from './competition-h5-service.mjs';
const competitionPaths = new RegExp(competitionIngressPattern);
export function isPublicCompetitionPath(pathname) {
  if (pathname.startsWith('/api/competition/v1/carrom/')) return competitionPaths.test(pathname);
  if (/^\/api\/competition\/v1\/games\/night-overwatch\/(?:presence|social)$/.test(pathname))
    return true;
  if (/^\/api\/competition\/v1\/games\/night-overwatch\/chat(?:\/report)?$/.test(pathname))
    return true;
  if (
    /^\/api\/competition\/v1\/games\/night-overwatch\/(?:assets|runs\/[a-f0-9-]{36}\/cancel)$/.test(
      pathname,
    )
  )
    return true;
  if (
    /^\/api\/competition\/v1\/games\/night-overwatch\/(?:history|rooms\/[0-9]{6}(?:\/(?:ready|leave|rematch|actions|spectate|connect))?)$/.test(
      pathname,
    )
  )
    return true;
  if (
    pathname === '/api/competition/v1/games/my-orchard/diary' ||
    /^\/api\/competition\/v1\/games\/(?:ashfall-front|vibeJam-myself-nullrange)\/history$/.test(
      pathname,
    ) ||
    pathname.includes('/club') ||
    pathname.startsWith('/api/competition/v1/games/skybound-odyssey/runs/') ||
    pathname.startsWith('/api/competition/v1/games/chase-thief/runs/') ||
    pathname.startsWith('/api/competition/v1/games/ashfall-front/runs/') ||
    pathname.startsWith('/api/competition/v1/games/vibeJam-myself-nullrange/runs/') ||
    pathname.startsWith('/api/competition/v1/games/travel-bund/runs/') ||
    pathname.startsWith('/api/competition/v1/runs/cops-robbers-realtime')
  )
    return competitionPaths.test(pathname) && pathname.startsWith('/api/competition/v1/');
  if (
    /^\/api\/competition\/v1\/games\/night-overwatch\/runs\/[a-f0-9-]{36}\/resume$/.test(pathname)
  )
    return true;
  return /^\/api\/competition\/v1\/(?:sessions\/(?:guest|platform|refresh|upgrade|logout)|me|boards\/[^/]+|rooms(?:\/[^/]+)?(?:\/(?:ready|leave|rematch|actions|role|initiative))?|games\/[A-Za-z0-9][A-Za-z0-9-]{0,79}(?:\/match|\/leaderboards\/[A-Za-z0-9][A-Za-z0-9-]{0,79}|\/runs(?:\/[a-f0-9-]{36}(?:\/(?:actions|finish))?)?|\/rooms(?:\/(?:join|[A-F0-9]{12}(?:\/(?:ready|leave|rematch|actions|role|initiative))?))?)?)$/.test(
    pathname,
  );
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('../apps/shell-web/dist/', import.meta.url));
  const rootReal = await realpath(root);
  competitionService({ local: true });
  // Other games may point at this gateway's Runtime. Carrom uses its own test service.
  const carromEnv = localClientEnv({
    CARROM_API_URL: process.env.CARROM_API_URL,
    CARROM_OFFLINE: process.env.CARROM_OFFLINE,
  });
  const carromConfig = competitionService({ env: carromEnv, local: true });
  const carromClient = JSON.stringify({
    game: 'carrom-club',
    platform: 'h5',
    enabled: carromConfig.competitionEnabled,
    apiUrl: carromConfig.apiUrl,
  }).replaceAll('<', '\\u003c');
  for (const game of serviceGames) {
    const directory = path.join(root, 'games', game);
    if (await stat(path.join(directory, 'index.html')).catch(() => false))
      await prepareH5Service(game, directory, { local: true });
  }
  const runtime = Number(process.env.COMPETITION_PORT || 43002),
    kart = Number(process.env.KART_SERVER_PORT || 43003),
    port = Number(process.env.COMPETITION_GATEWAY_PORT || 43010);
  const mime = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.json': 'application/json',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.webp': 'image/webp',
    '.wasm': 'application/wasm',
    '.woff2': 'font/woff2',
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
  };
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    res.setHeader('Permissions-Policy', 'fullscreen=(self)');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (url.pathname.startsWith('/api/competition/v1/')) {
      if (!isPublicCompetitionPath(url.pathname)) {
        res.writeHead(404);
        res.end();
        return;
      }
      const proxy = httpRequest(
        {
          host: '127.0.0.1',
          port: runtime,
          path: req.url,
          method: req.method,
          headers: { ...req.headers, host: `127.0.0.1:${runtime}` },
        },
        (upstream) => {
          res.writeHead(upstream.statusCode, upstream.headers);
          upstream.pipe(res);
        },
      );
      proxy.on('error', () => {
        if (!res.headersSent) res.writeHead(503, { 'content-type': 'application/json' });
        res.end('{"error":"SERVICE_UNAVAILABLE"}');
      });
      req.pipe(proxy);
      return;
    }
    if (!['GET', 'HEAD'].includes(req.method)) {
      res.writeHead(405);
      res.end();
      return;
    }
    if (url.pathname === '/health') {
      const probe = httpRequest(
        { host: '127.0.0.1', port: runtime, path: '/health', timeout: 3000 },
        (upstream) => {
          res.writeHead(upstream.statusCode, { 'content-type': 'application/json' });
          upstream.pipe(res);
        },
      );
      probe.on('timeout', () => probe.destroy());
      probe.on('error', () => {
        if (!res.headersSent) res.writeHead(503, { 'content-type': 'application/json' });
        res.end('{"status":"unavailable"}');
      });
      probe.end();
      return;
    }
    try {
      const decoded = decodeURIComponent(url.pathname);
      if (decoded.split('/').some((part) => part.startsWith('.')) || /[\\\0]/.test(decoded))
        throw new Error('Denied path');
      const filename = path.resolve(
        root,
        '.' + decoded + (decoded.endsWith('/') ? 'index.html' : ''),
      );
      const resolved = await realpath(filename);
      if (!resolved.startsWith(rootReal + path.sep) || !(await stat(resolved)).isFile())
        throw new Error('Denied path');
      let content = await readFile(resolved);
      if (path.extname(resolved) === '.html') {
        const match = content
          .toString()
          .match(
            /<script data-competition-service>globalThis\.__COMPETITION_CONFIG__=(\{.*?\});<\/script>/,
          );
        if (match)
          content = Buffer.from(
            serviceHtml(
              content.toString(),
              h5ServiceConfig(JSON.parse(match[1]).game, { local: true }),
            ),
          );
        const carrom = decoded.split('/').includes('carrom-club');
        const settings = carrom ? carromClient : "{apiUrl:location.origin+'/api/competition/v1'}";
        const competition = match ? '' : 'globalThis.__COMPETITION_CONFIG__=' + settings + ';';
        const injected =
          '<script>' +
          competition +
          "globalThis.__kartServerUrl=(location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/kart';</script>";
        content = Buffer.from(content.toString().replace('<head>', '<head>' + injected));
      }
      res.setHeader('content-type', mime[path.extname(resolved)] || 'application/octet-stream');
      res.setHeader('cache-control', 'no-cache');
      res.end(req.method === 'HEAD' ? undefined : content);
    } catch {
      res.writeHead(404);
      res.end('Not found');
    }
  });
  server.on('upgrade', (req, socket, head) => {
    if (req.url !== '/kart') {
      socket.destroy();
      return;
    }
    const upstream = connect(kart, '127.0.0.1', () => {
      upstream.write(
        `${req.method} /kart HTTP/${req.httpVersion}\r\n` +
          Object.entries(req.headers)
            .map(([key, value]) => `${key}: ${value}`)
            .join('\r\n') +
          '\r\n\r\n',
      );
      if (head.length) upstream.write(head);
      socket.pipe(upstream).pipe(socket);
    });
    upstream.on('error', () => socket.destroy());
    socket.on('error', () => upstream.destroy());
    socket.on('close', () => upstream.destroy());
  });
  server.listen(port, '127.0.0.1', () =>
    console.log(
      `Game test gateway http://127.0.0.1:${port} (static build + public API + /kart only)`,
    ),
  );
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => server.close());
}
