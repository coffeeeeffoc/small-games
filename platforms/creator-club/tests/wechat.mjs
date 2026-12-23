// Developer Tools smoke test for the *unconfigured guest* build only. The
// project opened in the IDE lives outside the deliverable. The app sends no
// credentials, private messages or account data to this test controller.
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { access, cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { clubGames, gameRoot, localApi, json, repo } from '../stage.mjs';
import { phone, startBrowser, eventually, tunnel } from './phone.mjs';

const cli = process.env.WECHAT_DEVTOOLS_CLI || 'D:/微信web开发者工具/cli.bat';
await access(cli);
assert.equal(process.platform, 'win32');
const scratch = path.join(repo, '.scratch', 'club-simulator');
await mkdir(scratch, { recursive: true });
const selected = process.argv.slice(2);
const browser = await startBrowser();
const hostCommand = (folder, port, close = false) =>
  promisify(execFile)(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      close
        ? '& $env:CLUB_IDE close --project $env:CLUB_STAGE --lang zh;exit $LASTEXITCODE'
        : '& $env:CLUB_IDE auto --project $env:CLUB_STAGE --auto-port $env:CLUB_PORT --lang zh;exit $LASTEXITCODE',
    ],
    {
      env: { ...process.env, CLUB_IDE: cli, CLUB_STAGE: folder, CLUB_PORT: String(port) },
      timeout: 45000,
      windowsHide: true,
    },
  ).catch((e) => {
    console.warn(
      'IDE CLI',
      close ? 'close' : 'auto',
      /APPID_ERROR/.test(String(e.stderr) + e.stdout) ? 'APPID_ERROR (guest)' : e.code,
    );
  });
async function run(id) {
  const yard = id === 'courtyard-chess';
  const src = path.join(
    gameRoot(id),
    yard ? 'outputs/platform-packages/wechat-minigame/game' : 'build/wechatgame',
  );
  const manifest = await json(path.join(src, 'wechat-manifest.json'));
  assert.equal(manifest.game, id);
  assert(
    !manifest.configured &&
      manifest.previewOnly &&
      manifest.buildType === (yard ? 'test' : 'development'),
  );
  assert(manifest.serviceEnabled && !manifest.adsEnabled);
  assert((await readFile(path.join(src, 'club-host.js'), 'utf8')).includes(localApi));
  const project = await json(path.join(src, 'project.config.json'));
  assert.equal(project.setting.urlCheck, false);
  const folder = await mkdtemp(path.join(scratch, id + '-'));
  await cp(src, folder, { recursive: true });
  const dir = path.join(repo, 'outputs/creator-club', id, 'simulator');
  await mkdir(dir, { recursive: true });
  const peer = await phone(browser, id, { label: 'simulator', url: tunnel + id + '/' });
  const port = 9478 + (yard ? clubGames.length : clubGames.indexOf(id));
  const key = randomBytes(16).toString('hex');
  const stages = new Set();
  let room,
    done = false,
    error = '',
    ready = false;
  const server = createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/' + key) return res.writeHead(404).end();
    try {
      const chunks = [];
      let size = 0;
      for await (const part of req) {
        size += part.length;
        assert(size < 6000000);
        chunks.push(part);
      }
      const data = JSON.parse(Buffer.concat(chunks).toString('utf8'));
      if (data.type === 'stage') {
        const { name, screen, jpeg, verified, art, online, saveFailed, ads } = data;
        assert(/^[a-z]{2,14}$/.test(name) && typeof jpeg === 'string');
        const bytes = Buffer.from(jpeg, 'base64');
        assert(bytes.length > 2500 && bytes[0] === 255 && bytes[1] === 216);
        assert.equal(art, yard ? 189 : id === 'cops-robbers' ? 70 : 61);
        assert(online && !saveFailed && !ads);
        if (name === 'result') assert(verified);
        await writeFile(path.join(dir, 'wx-' + name + '.jpg'), bytes);
        stages.add(name);
        console.log('IDE_STAGE', id, name, screen, verified ? 'verified' : '');
      } else if (data.type === 'fail') {
        error = String(data.error).slice(0, 100);
      } else if (data.type === 'done') done = true;
      else if (data.type === 'start') ready = true;
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end(JSON.stringify(data.type === 'link' && room ? { game: id, room } : {}));
    } catch (e) {
      error = e.message.slice(0, 90);
      res.writeHead(400).end();
    }
  });
  let command;
  try {
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(0, '127.0.0.1', resolve);
    });
    const origin = 'http://127.0.0.1:' + server.address().port + '/' + key;
    const source = await readFile(new URL('./wechat-probe.js', import.meta.url), 'utf8');
    await writeFile(path.join(folder, 'acceptance.js'), source.replace('__CONTROLLER__', origin), {
      flag: 'wx',
    });
    await writeFile(
      path.join(folder, 'game.js'),
      "require('./acceptance.js');\n" + (await readFile(path.join(src, 'game.js'), 'utf8')),
    );
    await peer.enter();
    assert(peer.id);
    await peer.tap('个人资料');
    if (yard) await peer.tap('跳过引导');
    await peer.tap('改昵称');
    await peer.fill('云帆');
    await peer.until((s) => s.text.includes('云帆'), 'peer name');
    command = hostCommand(folder, port);
    const until = (predicate, name, ms) =>
      eventually(
        async () => {
          if (error) throw Error('DevTools ' + error);
          return predicate();
        },
        name,
        ms,
      );
    await until(() => ready, 'Developer Tools launch', 62000);
    await until(() => stages.has('ranking'), 'Developer Tools verified challenge', 68000);
    // An unlisted room, with no posts to the public feed or to existing players.
    const code = await peer.page.evaluate(async () => {
      const api = window.__competition;
      return (await api.request('/games/' + api.config.game + '/rooms', { body: '{}' })).code;
    });
    assert.match(code, /^[A-F0-9]{12}$/);
    await peer.enter(peer.url + '?game=' + id + '&room=' + code);
    await peer.tap('确认');
    await peer.screen('room');
    await peer.tap('准备');
    room = code;
    await until(
      async () => (await peer.state()).screen === 'play',
      'simulator joined and readied',
      30000,
    );
    await until(
      async () => (await peer.state()).text.some((t) => t.includes('你好')),
      'greeting from simulator',
      14000,
    );
    await peer.capture('web-received');
    await peer.steps('表情', '你好');
    if (yard) {
      const s = await peer.until((s) => s.game.input, 'web first turn');
      const move = s.game.legal[0];
      await peer.point(move.from);
      await peer.point(move.to);
      await peer.until((s) => s.game.ply === 2, 'moves exchanged', 20000);
    }
    await until(() => done, 'greeting received by simulator', 19000);
    if (yard) {
      await peer.steps('暂停', '退出房间', '确认');
      await peer.screen('result');
      assert(stages.has('moved'));
    }
    for (const key of [
      'home',
      'settings',
      'levels',
      'challenge',
      'result',
      'rooms',
      'shop',
      'ranking',
      'invitation',
      'joined',
      'play',
      'reply',
    ])
      assert(stages.has(key), key);
    assert.deepEqual(peer.errors, []);
    console.log('CLUB_IDE_WEB_DUEL_OK', id);
  } finally {
    await peer.clean();
    await delay(250);
    if (command) {
      await hostCommand(folder, port, true);
      await command;
    }
    await new Promise((resolve) => {
      server.close(resolve);
      server.closeAllConnections();
    });
  }
}
try {
  for (const id of selected.length ? selected : clubGames) await run(id);
} finally {
  await browser.close();
}
