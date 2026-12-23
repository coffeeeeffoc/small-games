import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { chromiumPath } from './browser-save.mjs';

// The exact same smoke flow can exercise Vite dist or a freshly extracted TapTap package.
export async function withPreview(
  run,
  { dir = process.env.MOON_DIST || fileURLToPath(new URL('../dist/', import.meta.url)) } = {},
) {
  const root = path.resolve(dir);
  const mime = {
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.html': 'text/html; charset=utf-8',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.mp3': 'audio/mpeg',
  };
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const file = path.resolve(root, decodeURIComponent(url.pathname).slice(1) || 'index.html');
      if (!file.startsWith(root + path.sep) || !Object.hasOwn(mime, path.extname(file)))
        throw Error('Unsupported resource');
      const bytes = await readFile(file);
      res
        .writeHead(200, {
          'Content-Type': mime[path.extname(file)],
          'Content-Length': bytes.length,
        })
        .end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(0, '127.0.0.1', resolve),
  );
  let browser;
  try {
    browser = await chromium.launch({ executablePath: chromiumPath });
    return await run(browser, 'http://127.0.0.1:' + server.address().port + '/');
  } finally {
    await browser?.close();
    await new Promise((resolve) => server.close(resolve));
  }
}
