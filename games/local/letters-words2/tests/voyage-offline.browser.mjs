import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { chromium, browserOptions, savedValue } from './browser-helpers.mjs';
import '../build.mjs';

const folder = '/play/letters-words2/';
const dir = new URL('../dist/', import.meta.url);
const mime = {
  css: 'text/css',
  html: 'text/html',
  js: 'text/javascript',
  mp3: 'audio/mpeg',
  wav: 'audio/wav',
  webp: 'image/webp',
  svg: 'image/svg+xml',
  png: 'image/png',
  json: 'application/json',
};
let unavailable = false,
  corrupt = true,
  down = false;
const server = createServer(async (req, res) => {
  if (down) {
    req.socket.destroy();
    return;
  }
  if (unavailable && req.url === folder) {
    res.writeHead(503);
    res.end('Unavailable');
    return;
  }
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (!path.startsWith(folder)) throw Error();
    const name = path.slice(folder.length) || 'index.html';
    const src = new URL(name, dir);
    if (!src.href.startsWith(dir.href)) throw Error();
    const bytes = await readFile(src);
    if (corrupt && name === 'assets/english-dict/senior.json') bytes[5] ^= 1;
    res.writeHead(200, {
      'Cache-Control': 'no-store',
      'Content-Type': mime[name.split('.').at(-1)] || 'text/plain',
    });
    res.end(bytes);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
server.listen(0, '127.0.0.1');
await once(server, 'listening');
const home = 'http://127.0.0.1:' + server.address().port + folder;
const errors = [];
const browser = await chromium.launch({
  ...browserOptions,
  args: ['--no-proxy-server', '--disable-background-networking'],
});
const context = await browser.newContext({
  viewport: { width: 360, height: 720 },
  isMobile: true,
  hasTouch: true,
  reducedMotion: 'reduce',
});
let p;
const open = async () => {
  p = await context.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.setDefaultTimeout(13000);
  await p.goto(home, { waitUntil: 'domcontentloaded' });
  await p.locator('#voyage[data-page="home"]').waitFor();
};
const key = (label) => p.locator('[data-voyage="' + label + '"]').first();
const tap = async (...items) => {
  for (const label of items) {
    await key(label).tap();
    await p.waitForTimeout(80);
  }
};
const status = (text) =>
  p.waitForFunction((t) => document.querySelector('.voyage-reader')?.textContent.includes(t), text);
try {
  await open();
  await p.evaluate(() => caches.open('neighbour'));
  await tap('我的', '离线缓存', '下载离线练习包');
  await status('下载未完成');
  assert.deepEqual(
    await p.evaluate(() => caches.keys()),
    ['neighbour'],
    'corrupt copy was not published',
  );
  console.log('Interrupted install safely discarded');
  corrupt = false;
  await tap('返回', '离线缓存');
  await tap('下载离线练习包');
  await key('移除离线练习包').waitFor();
  const files = await p.evaluate(async () => {
    const cache = await caches.open((await caches.keys()).find((n) => n.startsWith('ciyu-shell:')));
    return (await cache.keys()).map((req) => req.url);
  });
  assert(files.some((url) => url.endsWith('assets/english-dict/senior.json')));
  assert(
    files.every(
      (url) =>
        url.startsWith(home) &&
        !/[?#]|game-services|competition\/v1|identity-web|dev-mode|static\//.test(url),
    ),
  );
  unavailable = true;
  await p.reload();
  assert.equal(await p.locator('html').getAttribute('data-offline'), 'true');
  unavailable = false;
  await context.setOffline(true);
  await p.reload();
  assert.equal(await p.locator('html').getAttribute('data-offline'), 'true');
  await p.close();
  down = true;
  await open();
  assert.equal(await p.locator('html').getAttribute('data-offline'), 'true');
  await p.evaluate(() => {
    globalThis.played = [];
    const native = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = async function () {
      await native.call(this);
      globalThis.played.push(this.src);
    };
  });
  await tap('学习', '前往英选中', '开始练习', '播放读音');
  await p.waitForFunction(() => globalThis.played.some((url) => url.endsWith('.mp3')));
  await tap('暂时想不起来', '收藏');
  await p.close();
  await open();
  assert.equal((await savedValue(p, 'run')).done, 1);
  await tap('选词库', '高中', '高中综合', '整册 ecdict-gk', '使用所选 1 册  →');
  await p.locator('#voyage[data-page="learn"]').waitFor();
  assert.equal((await savedValue(p, 'activeDeck')).length, 3675);
  console.log(
    'Cold offline restart, bundled audio, progress recovery and senior dictionary passed',
  );
  down = false;
  await context.setOffline(false);
  await p.reload();
  assert.equal(await p.locator('html').getAttribute('data-offline'), null);
  await tap('我的', '离线缓存', '移除离线练习包', '确认');
  await key('下载离线练习包').waitFor();
  assert.deepEqual(await p.evaluate(() => caches.keys()), ['neighbour']);
  assert.equal(
    await p.evaluate(async () => !!(await navigator.serviceWorker.getRegistration())),
    false,
  );
  assert.equal((await savedValue(p, 'activeDeck')).length, 3675);
  assert.deepEqual(errors, []);
  console.log(
    'Current page preferred online, isolated removal preserved user data and unrelated cache',
  );
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
