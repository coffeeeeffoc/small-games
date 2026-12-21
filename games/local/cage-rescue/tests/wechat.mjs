import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { setTimeout as delay } from 'node:timers/promises';
import { mkdir, readFile, writeFile, mkdtemp, cp, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = process.env.WECHAT_DEVTOOLS_CLI || 'D:/微信web开发者工具/cli.bat';
await access(cli);
// Instrument ONLY a copy of the guest test package.
const json = async (f) => JSON.parse(await readFile(f, 'utf8'));
const dir = path.join(root, 'outputs', 'platform-packages', 'wechat-minigame', 'game');
const config = await json(path.join(dir, 'project.config.json'));
assert.equal(config.appid, 'wx6ac3f5090a6b99c5', 'Use a guest package');
const rewards = process.argv.includes('--rewards');
let code = await readFile(path.join(dir, 'game.js'), 'utf8');
assert(code.includes('/games-test/api/competition/v1'));
if (rewards) {
  // Exercise the packaged bridge in DevTools, changing only its guest copy's public settings.
  const disabled = JSON.stringify({ platform: 'wechat', adsEnabled: false, adUnitId: '' });
  assert.equal(code.split(disabled).length, 2, 'Use a guest build with advertising off');
  code = code.replace(
    disabled,
    JSON.stringify({
      platform: 'wechat',
      adsEnabled: true,
      adUnitId: 'adunit-rescuefixture01',
    }),
  );
}
const expected = rewards
  ? ['empty', 'credited', 'resumed']
  : [
      'home',
      'levels',
      'leaderboard',
      'store',
      'tasks',
      'wheel',
      'bag',
      'friends',
      'mail',
      'versus',
      'rooms',
      'aim',
      'play',
      'pause',
      'settings',
      'endless',
    ];
const output = path.join(root, 'outputs', rewards ? 'wx-rewards' : 'wx');
await mkdir(output, { recursive: true });
const scratch = await mkdtemp(path.join(output, 'review-'));
await cp(dir, scratch, { recursive: true });
console.log('Review copy', scratch);
const invoke = (close = false) =>
  promisify(execFile)(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      close
        ? '& $env:RESCUE_CLI close --project $env:RESCUE_COPY --lang zh;exit $LASTEXITCODE'
        : '& $env:RESCUE_CLI auto --project $env:RESCUE_COPY --auto-port 9497 --lang zh;exit $LASTEXITCODE',
    ],
    {
      windowsHide: true,
      timeout: 43000,
      env: { ...process.env, RESCUE_CLI: cli, RESCUE_COPY: scratch },
    },
  ).catch((e) => {
    console.log(
      'DevTools CLI',
      close ? 'close' : 'open',
      e.code,
      ('' + e.stdout + e.stderr)
        .split('\n')
        .filter((x) => /error|failed|端口|错误|失败/i.test(x))
        .slice(-2)
        .join(' ')
        .slice(0, 150),
    );
  });
const key = '/' + randomBytes(20).toString('hex'),
  stages = new Set();
let done = false,
  failure = '';
const server = createServer(async (req, res) => {
  if (req.method !== 'POST' || req.url !== key) return res.writeHead(404).end();
  try {
    const parts = [];
    let bytes = 0;
    for await (const buf of req) {
      bytes += buf.length;
      assert.ok(bytes < 6500000);
      parts.push(buf);
    }
    const { jpeg, ...p } = JSON.parse(Buffer.concat(parts).toString('utf8'));
    if (p.failure) failure = String(p.failure).slice(0, 355);
    if (p.key) {
      assert(expected.includes(p.key));
      const data = Buffer.from(jpeg, 'base64');
      assert.ok(data[0] === 255 && data[1] === 216 && data.length > 3500, 'empty screen ' + p.key);
      await writeFile(path.join(output, p.key + '.jpg'), data);
      stages.add(p.key);
    }
    console.log(JSON.stringify(p));
    done = p.step === 'done';
    res.writeHead(200, { 'content-type': 'application/json' }).end('{}');
  } catch (e) {
    failure = e.message;
    res.writeHead(400).end();
  }
});
try {
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const controller = 'http://127.0.0.1:' + server.address().port + key;
  await writeFile(
    path.join(scratch, 'project.private.config.json'),
    JSON.stringify({ setting: { urlCheck: false } }),
  );
  const prj = await json(path.join(scratch, 'project.config.json'));
  prj.setting.urlCheck = false;
  await writeFile(path.join(scratch, 'project.config.json'), JSON.stringify(prj));
  if (rewards)
    await cp(
      new URL('wechat-rewards.js', import.meta.url),
      path.join(scratch, 'wechat-rewards.js'),
    );
  const probe = (await readFile(new URL('wechat-probe.js', import.meta.url), 'utf8'))
    .replace('__CONTROLLER__', controller)
    .replace('__REWARD_PROBE__', rewards ? "require('./wechat-rewards.js')" : 'null');
  await writeFile(path.join(scratch, 'probe.js'), probe);
  await writeFile(path.join(scratch, 'game.js'), "require('./probe.js');\n" + code);
  const opened = invoke();
  const end = Date.now() + 95000;
  while (!done && !failure && Date.now() < end) await delay(500);
  await opened;
  assert.ok(!failure, failure);
  assert.ok(
    done && stages.size === expected.length,
    'Developer Tools did not complete the expected screens.',
  );
  console.log('WeChat guest project completed', stages.size, 'screen captures.');
} finally {
  server.close();
  await invoke(true);
}
