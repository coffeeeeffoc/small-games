import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';

// This worker is installed on demand by a standalone game. The entry document is
// captured before the platform injects account, ad and competition integrations.
export async function writeKit(output) {
  const files = [
    'app.js',
    'challenge.js',
    'competition-renderer.js',
    'engine.js',
    'library.js',
    'mobile-ui.js',
    'styles.css',
    'word-flow.js',
  ];
  for (const [dir, pattern] of [
    ['voyage', /^(?!native|identity-web)[\w-]+\.(?:js|css)$/],
    ['assets/ui', /^[\w-]+\.(?:webp|wav|svg|png)$/],
    ['assets/english-dict', /^(?:catalog|senior|school|publishers)\.json$|^LICENSE-[\w-]+\.txt$/],
    ['assets/english-dict/books', /^[\w-]+\.json$/],
    ['assets/voice', /^[a-z]+\.mp3$/],
  ]) {
    for (const file of (await readdir(new URL(dir + '/', output))).sort())
      if (pattern.test(file)) files.push(dir + '/' + file);
  }
  const page = (await readFile(new URL('index.html', output), 'utf8'))
    .replace('<script src="./dev-mode.js"></script>', '')
    .replace('<script src="./voyage/identity-web.js"></script>', '')
    .replace('<script src="./voyage/privacy-web.js"></script>', '')
    .replace('<html lang="zh-CN">', '<html lang="zh-CN" data-offline="true">');
  if (
    !page.includes('data-offline="true"') ||
    /game-services\/|dev-mode\.js|identity-web\.js/.test(page)
  )
    throw Error('Invalid offline entry');
  const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
  const entries = [];
  let bytes = Buffer.byteLength(page);
  const client = 'voyage/offline-web.js';
  for (const file of files) {
    const data = await readFile(new URL(file, output));
    bytes += data.length;
    if (file !== client) entries.push([file, hash(data)]);
  }
  // Replace a fixed-width value before signing, so the displayed size includes
  // the client itself without changing the number of bytes in the kit.
  const url = new URL(client, output);
  const body = await readFile(url, 'utf8');
  const marked = body.replace(
    /Number\(['"]\d{10}['"]\)/,
    "Number('" + String(bytes).padStart(10, '0') + "')",
  );
  if (!files.includes(client) || !marked.includes(String(bytes)))
    throw Error('Missing offline size');
  await writeFile(url, marked);
  entries.push([client, hash(marked)]);
  const version = hash(JSON.stringify([page, entries, install.toString()])).slice(0, 20);
  await writeFile(
    new URL('ciyu-offline.js', output),
    '(' + install.toString() + ')(' + JSON.stringify({ entries, version, page }) + ');\n',
  );
  console.log(
    'CIYU_OFFLINE_KIT version=' + version + ' files=' + entries.length + ' bytes=' + bytes,
  );
}

// No network API responses, ad resources, identity, query strings or remote URLs
// are cached. Each install has its own namespace and only activates after a full
// byte-for-byte check. Online requests always see the current site first.
function install({ entries, version, page }) {
  const base = new URL(self.registration.scope);
  if (!base.pathname.endsWith('/letters-words2/')) throw Error('Expected isolated game scope');
  const prefix = 'ciyu-shell:' + base.pathname + ':';
  const name = prefix + version;
  const paths = new Set(entries.map(([path]) => new URL(path, base).href));
  const home = new URL('index.html', base).href;
  async function warm() {
    const cache = await caches.open(name);
    async function add([path, sha]) {
      const url = new URL(path, base).href;
      const response = await fetch(url, {
        cache: 'no-store',
        redirect: 'error',
        credentials: 'omit',
      });
      if (response.status !== 200) throw Error('Unavailable static file');
      const data = await response.arrayBuffer();
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
      if (Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('') !== sha)
        throw Error('Offline file version mismatch');
      await cache.put(
        url,
        new Response(data, {
          headers: {
            'content-type': response.headers.get('content-type') || 'application/octet-stream',
          },
        }),
      );
    }
    try {
      for (let start = 0; start < entries.length; start += 6) {
        const result = await Promise.allSettled(entries.slice(start, start + 6).map(add));
        if (result.some((item) => item.status === 'rejected'))
          throw Error('Incomplete offline kit');
      }
      await cache.put(
        home,
        new Response(page, { headers: { 'content-type': 'text/html; charset=utf-8' } }),
      );
      await self.skipWaiting();
    } catch (e) {
      await caches.delete(name);
      throw e;
    }
  }
  self.addEventListener('install', (ev) => ev.waitUntil(warm()));
  self.addEventListener('activate', (ev) =>
    ev.waitUntil(
      (async () => {
        for (const id of await caches.keys())
          if (id.startsWith(prefix) && id !== name) await caches.delete(id);
        await self.clients.claim();
      })(),
    ),
  );
  async function cached(request, url) {
    const match = await caches.match(url, { cacheName: name });
    if (!match) return Response.error();
    const range = /^bytes=(\d+)-(\d*)$/.exec(request.headers.get('Range') || '');
    if (!range || !url.endsWith('.mp3')) return match;
    const data = await match.blob(),
      start = Number(range[1]);
    const end = range[2] ? Math.min(Number(range[2]), data.size - 1) : data.size - 1;
    if (start > end)
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': 'bytes */' + data.size },
      });
    return new Response(data.slice(start, end + 1), {
      status: 206,
      headers: {
        'Content-Type': 'audio/mpeg',
        'Content-Length': String(end + 1 - start),
        'Content-Range': 'bytes ' + start + '-' + end + '/' + data.size,
        'Accept-Ranges': 'bytes',
      },
    });
  }
  self.addEventListener('fetch', (ev) => {
    const req = ev.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== base.origin) return;
    const entry =
      req.mode === 'navigate' &&
      (url.pathname === base.pathname || url.pathname === base.pathname + 'index.html');
    if (!entry && !paths.has(url.href)) return;
    const fallback = () => cached(req, entry ? home : url.href);
    ev.respondWith(
      self.navigator.onLine === false
        ? fallback()
        : fetch(req).then((res) => (res.status >= 500 ? fallback() : res), fallback),
    );
  });
}
