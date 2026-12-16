// Exercise registered touch callbacks in a temporary guest project, never in the deliverable.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

function probe(url) {
  const send = (data) =>
    new Promise((resolve) => wx.request({ url, method: 'POST', data, complete: resolve }));
  const delay = (t) => new Promise((resolve) => setTimeout(resolve, t));
  const get = () => globalThis.__tower?.snapshot();
  const hooks = {};
  // Isolate the probe's two saves from any manually played game in the shared guest application.
  const namespace = 'tower-simulator-' + Date.now() + '-';
  const keys = ['tower-brake-v1', 'tower-dream-v1'];
  for (const method of ['getStorageSync', 'setStorageSync']) {
    const native = wx[method].bind(wx);
    wx[method] = (k, ...rest) => native(keys.includes(k) ? namespace + k : k, ...rest);
  }
  for (const key of ['onTouchStart', 'onTouchEnd']) {
    const original = wx[key],
      list = (hooks[key] = []);
    wx[key] = (fn) => {
      list.push(fn);
      return original.call(wx, fn);
    };
  }
  wx.onError((message) => send({ error: message.slice(0, 160) }));
  async function capture(name) {
    await delay(290);
    const file = GameGlobal.canvas.toTempFilePathSync({ fileType: 'jpg', quality: 0.92 });
    const jpeg = wx.getFileSystemManager().readFileSync(file, 'base64');
    await send({
      name,
      jpeg,
      screen: get().screen,
      pose: get().pose,
      rankStatus: get().rankStatus,
    });
  }
  async function until(fn) {
    for (let i = 0; i < 250; i++) {
      if (fn(get())) return;
      await delay(100);
    }
    throw Error('Timeout on ' + get()?.screen);
  }
  async function tap(id) {
    const find = (s) => s?.controls.find((c) => c.id === id && !c.disabled);
    await until(find);
    const s = get(),
      c = find(s),
      info = wx.getSystemInfoSync();
    const scale = Math.min(info.windowWidth / s.width, info.windowHeight / s.height);
    const x = info.windowWidth / 2 + (c.x + c.w / 2 - s.width / 2) * scale;
    const y = info.windowHeight / 2 + (c.y + c.h / 2 - s.height / 2) * scale;
    const a = { identifier: 1, clientX: x, clientY: y, pageX: x, pageY: y };
    for (const key of ['onTouchStart', 'onTouchEnd']) {
      for (const cb of hooks[key])
        cb({
          timeStamp: Date.now(),
          changedTouches: [a],
          touches: key === 'onTouchEnd' ? [] : [a],
        });
      await delay(95);
    }
  }
  async function run() {
    await send({ name: 'boot' });
    await until((s) => s?.assetReady);
    await capture('home');
    if (get().temporary || get().ads) throw Error('Unexpected guest save or ad configuration');
    await tap('friends');
    await tap('pick-2');
    await until((s) => s.actor === 'tuantuan');
    await capture('friends');
    await tap('trial');
    await until((s) => s.screen === 'playing' && s.trial === 'tuantuan' && s.practice);
    await capture('trial');
    await tap('pause');
    await tap('trial-back');
    await until((s) => s.screen === 'friends' && s.actor === 'tuantuan' && !s.trial);
    await tap('console-back');
    await tap('mail');
    await tap('read-cloud-v4');
    await until((s) => !s.busy && s.journal.coins === 500 && s.journal.items.shield === 1);
    await tap('console-back');
    await tap('shop');
    await tap('item-feather');
    await capture('purchase');
    await tap('accept');
    await until((s) => !s.busy && s.journal.coins === 420 && s.journal.items.feather === 1);
    await tap('console-back');
    await tap('start');
    await until((s) => s.screen === 'playing');
    await capture('play');
    await tap('brake');
    await until((s) => s.state.charge === 0);
    await tap('pause');
    await until((s) => s.screen === 'paused');
    await capture('paused');
    if (get().controls.some((c) => c.id === 'reward-refill'))
      throw Error('Unavailable reward must be hidden');
    await tap('settings');
    await capture('settings');
    await tap('close-settings');
    await tap('home');
    await tap('race');
    await tap('race-list');
    await until((s) =>
      s.labels.some((l) => l.id === 'lobby-info' && /暂无公开房|点房号/.test(l.text)),
    );
    await capture('lobby');
    await tap('race-bot1');
    await until((s) => s.race?.peer > 0);
    await capture('training');
    await tap('home');
    for (const k of keys) wx.removeStorageSync(namespace + k);
    await send({ name: 'done' });
  }
  setTimeout(() => run().catch((e) => send({ error: String(e.message) })), 540);
}

const src = path.resolve('build/wechatgame');
const manifest = JSON.parse(await readFile(path.join(src, 'wechat-manifest.json')));
assert.ok(
  !manifest.configured &&
    !manifest.adsEnabled &&
    manifest.buildType === 'test' &&
    manifest.serviceEnabled,
);
const folder = await mkdtemp(path.resolve('reports/simulator-'));
await cp(src, folder, { recursive: true });
const key = '/' + randomUUID();
let finish;
const done = new Promise((r) => (finish = r));
const server = createServer(async (req, res) => {
  if (req.url !== key || req.method !== 'POST') return res.writeHead(404).end();
  let body = '';
  for await (const chunk of req) body += chunk;
  const { name, jpeg, error, screen, pose, rankStatus } = JSON.parse(body);
  console.log(name, screen, pose, rankStatus, error || '');
  if (
    jpeg &&
    [
      'home',
      'friends',
      'trial',
      'purchase',
      'settings',
      'play',
      'paused',
      'lobby',
      'training',
    ].includes(name)
  )
    await writeFile('reports/wx-' + name + '.jpg', Buffer.from(jpeg, 'base64'));
  res.writeHead(200, { 'content-type': 'application/json' }).end('{}');
  if (name === 'done' || error) finish(name === 'done');
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const url = 'http://127.0.0.1:' + server.address().port + key;
await writeFile(
  path.join(folder, 'probe.js'),
  '(' + probe.toString() + ')(' + JSON.stringify(url) + ');',
);
await writeFile(
  path.join(folder, 'game.js'),
  "require('./probe.js');\n" + (await readFile(path.join(src, 'game.js'), 'utf8')),
);
const cli = (action) =>
  promisify(execFile)(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      '& $env:TOWER_CLI ' + action + ' --project $env:TOWER_IDE --lang zh',
    ],
    {
      env: { ...process.env, TOWER_IDE: folder, TOWER_CLI: 'D:/微信web开发者工具/cli.bat' },
      timeout: 45000,
      windowsHide: true,
    },
  )
    .then(({ stderr }) => console.log(stderr.slice(-300)))
    .catch((e) => console.warn(e.message.slice(-180)));
try {
  const command = cli('auto --auto-port 9473');
  const timeout = setTimeout(() => finish(false), 85000);
  const ok = await done;
  clearTimeout(timeout);
  await command;
  assert.ok(ok, 'WeChat guest simulator incomplete');
} finally {
  await cli('close');
  server.close();
  server.closeAllConnections();
}
