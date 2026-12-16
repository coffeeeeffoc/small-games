import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build } from 'esbuild';

const preview = process.argv.includes('--dist');
const root = fileURLToPath(new URL(preview ? './dist/' : './', import.meta.url));
function option(name, fallback) {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
}
const port = Number(option('--port', process.env.PORT || 4477));
const host = option('--host', process.env.HOST || '127.0.0.1');
const types = {
  html: 'text/html; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
  css: 'text/css; charset=utf-8',
  svg: 'image/svg+xml',
  webp: 'image/webp',
  png: 'image/png',
  jpg: 'image/jpeg',
  woff2: 'font/woff2',
  txt: 'text/plain; charset=utf-8',
};
const server = createServer(async (request, response) => {
  try {
    if (!['GET', 'HEAD'].includes(request.method)) return response.writeHead(405).end();
    const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    const name = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (
      !['index.html', 'style.css', 'flight.js', 'dev-mode.js', 'THREE-LICENSE.txt'].includes(
        name,
      ) &&
      !(
        preview &&
        /^(?:game-service-config|game-rewards|platform-config|platform-ads|interstitial)\.js$/.test(
          name,
        )
      ) &&
      !/^art\/[a-z0-9_\/-]+\.(png|svg|webp|jpg|woff2)$/i.test(name)
    )
      return response.writeHead(404).end();
    const data =
      !preview && name === 'flight.js'
        ? (
            await build({
              entryPoints: [path.join(root, 'src/main.mjs')],
              bundle: true,
              format: 'esm',
              target: 'es2020',
              write: false,
            })
          ).outputFiles[0].contents
        : await readFile(path.join(root, name));
    response.writeHead(200, {
      'Content-Type': types[path.extname(name).slice(1)],
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff',
    });
    response.end(request.method === 'GET' ? data : undefined);
  } catch (error) {
    if (error.errors) console.error(error.errors);
    response.writeHead(error.errors ? 500 : 404).end();
  }
});
server.listen(port, host, () =>
  console.log('无界滑行 http://' + host + ':' + server.address().port + '/'),
);
