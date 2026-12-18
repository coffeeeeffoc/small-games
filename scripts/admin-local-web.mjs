import { createServer, request } from 'node:http';
import { adminCspPlugin } from './admin-csp.mjs';
import { managementIngressPattern } from './competition-ingress.mjs';

// Docker publishes this listener on loopback only. Keep the browser's original
// Host, Origin, session and CSRF checks when forwarding to the selected stack.
const host = '127.0.0.1:5182';
const routes = new RegExp(managementIngressPattern);
const stack = process.env.ADMIN_STACK ?? 'carrom-local-test';
if (!['carrom-local-test', 'night-overwatch-taptap-test'].includes(stack))
  throw new Error('Unknown local management stack');
// Both OAuth apps use the same loopback callback. Only forward the active
// stack's two cookies. Keep the original shared console cookie names intact.
const prefix = stack === 'carrom-local-test' ? '' : 'night_';
const cookieNames = ['sg_admin_flow', 'sg_admin_session'];
const forwarded = [
  'origin',
  'content-type',
  'content-length',
  'x-csrf-token',
  'access-control-request-method',
  'access-control-request-headers',
];

function proxy(req, res) {
  const maintenance = stack === 'carrom-local-test' && req.url === '/api/local-games';
  if (maintenance && req.method === 'HEAD') {
    res.writeHead(204, { 'x-local-games': '1', 'cache-control': 'no-store' }).end();
    return;
  }
  if (
    !(maintenance || routes.test(req.url.split('?')[0])) ||
    !['GET', 'POST', 'OPTIONS'].includes(req.method)
  ) {
    res.writeHead(404).end();
    return;
  }
  const headers = { host };
  const cookies = (req.headers.cookie ?? '')
    .split(';')
    .map((item) => item.trim())
    .filter((item) => cookieNames.some((name) => item.startsWith(prefix + name + '=')))
    .map((item) => item.slice(prefix.length));
  if (cookies.length) headers.cookie = cookies.join('; ');
  for (const name of forwarded) {
    if (req.headers[name] !== undefined) headers[name] = req.headers[name];
  }
  const upstream = request(
    {
      hostname: maintenance ? 'game-maintenance' : 'management',
      port: maintenance ? 43005 : 43001,
      method: req.method,
      path: req.url,
      headers,
      timeout: 75000,
    },
    (response) => {
      const setCookies = response.headers['set-cookie'];
      if (setCookies) {
        response.headers['set-cookie'] = setCookies
          .filter((item) => cookieNames.some((name) => item.startsWith(name + '=')))
          .map((item) => prefix + item);
      }
      res.writeHead(response.statusCode, response.headers);
      response.on('error', () => res.destroy());
      response.pipe(res);
    },
  );
  upstream.on('timeout', () => upstream.destroy());
  upstream.on('error', () => {
    if (res.headersSent) res.destroy();
    else res.writeHead(502).end();
  });
  req.on('error', () => upstream.destroy());
  req.pipe(upstream);
}

// Use the same finite document/asset routes and per-response nonce as preview.
let serve;
adminCspPlugin().configurePreviewServer({
  config: { root: process.cwd(), build: { outDir: 'dist' } },
  middlewares: {
    use: (handler) => {
      serve = handler;
    },
  },
});
createServer((req, res) => {
  if (req.headers.host !== host || !req.url.startsWith('/') || req.url.startsWith('//')) {
    res.writeHead(403).end();
    return;
  }
  serve(req, res, () => proxy(req, res)).catch(() => res.destroy());
}).listen(5182, process.argv.includes('--container') ? '0.0.0.0' : '127.0.0.1');
