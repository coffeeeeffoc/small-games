// Capture from the same first-person renderer as play. Run after moving a
// landmark or altering the art direction, not on every package build.
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const server = await createServer({
  root,
  server: { host: '127.0.0.1', port: 0 },
  logLevel: 'error',
});
let browser;
try {
  await server.listen();
  const executablePath = [
    process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ].find((p) => p && existsSync(p));
  browser = await chromium.launch({
    executablePath,
    args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
  });
  const page = await browser.newPage();
  await page.route('**/capture.html', (r) =>
    r.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><canvas width="1080" height="840"></canvas>',
    }),
  );
  await page.goto(new URL('capture.html', server.resolvedUrls.local[0]).href);
  const data = await page.evaluate(async () => {
    const { createRenderer, assets } = await import('/src/night/renderer.ts');
    const { cards, across } = await import('/src/night/postcards.mjs');
    const { arrive } = await import('/src/night/trail.mjs');
    const { signage } = await import('/src/night/furniture.ts');
    const surface = document.querySelector('canvas');
    const gl = surface.getContext('webgl', {
      alpha: false,
      antialias: true,
      preserveDrawingBuffer: true,
    });
    const art = { signs: signage(document.createElement('canvas')) };
    await Promise.all(
      Object.entries(assets)
        .filter(([key]) => key !== 'postcards')
        .map(async ([key, file]) => {
          const img = new Image();
          img.src = '/roll/' + file;
          await img.decode();
          art[key] = img;
        }),
    );
    const renderer = createRenderer(gl, art);
    // These are small journal thumbnails. Keep their 9:7 crop and spend
    // the saved startup bytes on the extra faces in the live 3D scene.
    const atlas = document.createElement('canvas'),
      w = 252,
      h = 196;
    atlas.width = w * across;
    atlas.height = h * Math.ceil(cards.length / across);
    const ctx = atlas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    for (const [i, key] of cards.entries()) {
      const cam = arrive(key);
      cam.zoom = ['mast', 'clock', 'gateNorth', 'statueN', 'copper'].includes(key) ? 1.1 : 1.18;
      renderer.scene(cam, 12.5, 0, 0, { clearStage: true });
      if (gl.getError() !== 0) throw Error('Unable to draw ' + key);
      ctx.drawImage(surface, (i % across) * w, Math.floor(i / across) * h, w, h);
    }
    renderer.dispose();
    return atlas.toDataURL('image/jpeg', 0.747).split(',')[1];
  });
  const bytes = Buffer.from(data, 'base64');
  if (bytes.length > 325000 || bytes.length < 55000)
    throw Error('Check the journal atlas, bytes = ' + bytes.length);
  await writeFile(new URL('../public/roll/postcards.jpg', import.meta.url), bytes);
  console.log('BUND_CARDS', bytes.length);
} finally {
  await browser?.close();
  await server.close();
}
