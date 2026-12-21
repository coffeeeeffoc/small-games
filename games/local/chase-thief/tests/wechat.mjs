// Exercise registered touch callbacks in a temporary guest project, never in the deliverable.
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

function probe(url) {
  const send = (data) =>
    new Promise((resolve) => wx.request({ url, method: 'POST', data, complete: resolve }));
  const delay = (t) => new Promise((resolve) => setTimeout(resolve, t));
  const get = () => globalThis.__chase?.snapshot();
  const hooks = {};
  // The guest app ID is shared. Keep test progress in a dedicated namespace.
  const namespace = 'harbor-sim-' + Date.now() + '-';
  const keys = new Set();
  for (const method of ['getStorageSync', 'setStorageSync', 'removeStorageSync']) {
    const native = wx[method].bind(wx);
    wx[method] = (k, ...rest) => {
      if (!/chase-thief|harbor:|competition|port-local/.test(k)) return native(k, ...rest);
      keys.add(k);
      return native(namespace + k, ...rest);
    };
  }
  wx.onUnhandledRejection?.(({ reason }) =>
    send({ error: String(reason?.stack || reason).slice(0, 720) }),
  );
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
      distance: get().distance,
      online: get().online,
    });
  }
  async function until(fn) {
    for (let i = 0; i < 460; i++) {
      if (fn(get())) return;
      await delay(100);
    }
    throw Error('Timeout on ' + get()?.screen + ' ' + get()?.controls?.map((c) => c.id));
  }
  async function tap(id) {
    const find = (s) => s?.controls.find((c) => c.id === id && !c.disabled);
    await until(find);
    await delay(270);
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
    await until((s) => s?.ready);
    await capture('home');
    await tap('shop');
    await capture('shop');
    await tap('item:lagoon');
    await tap('try');
    await until((s) => s.screen === 'running' && s.practice && s.distance > 10);
    await capture('trial');
    await tap('pause');
    await tap('return');
    await until((s) => s.screen === 'item');
    await tap('back');
    await tap('back');
    await tap('districts');
    await tap('start');
    await until((s) => s.screen === 'running' && s.distance > 13);
    await capture('play');
    await tap('pause');
    await capture('paused');
    if (get().controls.some((c) => c.id === 'reward-protection'))
      throw Error('Disabled ad was visible');
    await tap('settings');
    await tap('toggle:touchButtons');
    await capture('settings');
    await tap('back');
    await tap('home');
    await tap('race');
    await capture('lobby');
    await tap('local:coach');
    await until((s) => s.rival > 3);
    await capture('training');
    for (const k of keys) wx.removeStorageSync(k);
    await send({ name: 'done' });
  }
  setTimeout(() => run().catch((e) => send({ error: String(e.message) })), 540);
}

const src = path.resolve('outputs/platform-packages/wechat-minigame/game');
const manifest = JSON.parse(await readFile(path.join(src, 'wechat-manifest.json')));
assert.ok(
  !manifest.configured &&
    !manifest.adsEnabled &&
    manifest.buildType === 'test' &&
    manifest.serviceEnabled,
);
await mkdir('outputs/reports', { recursive: true });
const folder = await mkdtemp(path.resolve('outputs/reports/simulator-'));
await cp(src, folder, { recursive: true });
const config = JSON.parse(await readFile(path.join(folder, 'project.config.json')));
config.setting.urlCheck = false;
await writeFile(path.join(folder, 'project.config.json'), JSON.stringify(config));
if (process.env.CHASE_THIEF_TEST_RUNTIME) {
  const local = new URL(process.env.CHASE_THIEF_TEST_RUNTIME);
  assert.equal(local.hostname, '127.0.0.1');
  const hostFile = path.join(folder, 'club-host.js');
  const build = JSON.parse(await readFile(path.join(src, '../build.json')));
  await writeFile(hostFile, (await readFile(hostFile, 'utf8')).replace(build.apiUrl, local.href));
}
const key = '/' + randomUUID();
let finish;
const done = new Promise((r) => (finish = r));
const server = createServer(async (req, res) => {
  if (req.url !== key || req.method !== 'POST') return res.writeHead(404).end();
  let body = '';
  for await (const chunk of req) body += chunk;
  const { name, jpeg, error, screen, distance, online } = JSON.parse(body);
  console.log(name, screen, distance, online, error || '');
  if (
    jpeg &&
    [
      'home',
      'shop',
      'trial',
      'purchase',
      'settings',
      'play',
      'paused',
      'lobby',
      'training',
    ].includes(name)
  )
    await writeFile('outputs/reports/wx-' + name + '.jpg', Buffer.from(jpeg, 'base64'));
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
      '& $env:CHASE_CLI ' + action + ' --project $env:CHASE_IDE --lang zh',
    ],
    {
      env: {
        ...process.env,
        CHASE_IDE: folder,
        CHASE_CLI: process.env.WECHAT_CLI || 'D:/微信web开发者工具/cli.bat',
      },
      timeout: 45000,
      windowsHide: true,
    },
  )
    .then(({ stderr }) => console.log(stderr.slice(-300)))
    .catch((e) => console.warn(e.message.slice(-180)));
try {
  const command = cli('auto --auto-port 9478');
  const timeout = setTimeout(() => finish(false), 146000);
  const ok = await done;
  clearTimeout(timeout);
  await command;
  assert.ok(ok, 'WeChat guest simulator incomplete');
} finally {
  await cli('close');
  server.close();
  server.closeAllConnections();
}
