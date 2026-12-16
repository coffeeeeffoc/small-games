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
const batch = path.resolve(process.argv[2]);
const json = async (f) => JSON.parse(await readFile(f, 'utf8'));
const group = (await json(path.join(batch, 'builds.json'))).targets.find(
  (g) => g.platform === 'wechat',
);
const online = process.argv.includes('--online');
const job = group.variants.find(
  (j) =>
    j.buildType === (online ? 'test' : 'development') &&
    !j.configured &&
    !j.ads &&
    j.backend === online,
);
assert(
  job,
  'Requires a guest development build or the network-enabled guest test build with --online',
);
if (online)
  assert.match(job.apiUrl, /^https:\/\/[a-z0-9.-]+(?::\d+)?\/games-test\/api\/competition\/v1$/);
const dir = path.join(batch, group.directory, job.directory);
const output = path.join(root, 'outputs', online ? 'wx-online' : 'wx');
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
        ? '& $env:SKY_CLI close --project $env:SKY_COPY --lang zh;exit $LASTEXITCODE'
        : '& $env:SKY_CLI auto --project $env:SKY_COPY --auto-port 9493 --lang zh;exit $LASTEXITCODE',
    ],
    { windowsHide: true, timeout: 43000, env: { ...process.env, SKY_CLI: cli, SKY_COPY: scratch } },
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
      assert(
        [
          'home',
          'hub',
          'gear',
          'runes',
          'talents',
          'tasks',
          'wheel',
          'inventory',
          'shop',
          'hero',
          'trial',
          'fall',
          'jump',
          'pause',
          'inbox',
          'race',
          'rooms',
        ].includes(p.key),
      );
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
  await writeFile(
    path.join(scratch, 'probe.js'),
    (await readFile(new URL('wechat-probe.js', import.meta.url), 'utf8'))
      .replace('__CONTROLLER__', controller)
      .replace('__ONLINE__', String(online)),
  );
  let code = await readFile(path.join(dir, 'game.js'), 'utf8');
  if (online) {
    // Expose the existing startup promise to the controller only in this
    // temporary guest copy. Never enable the lab or rebuild the release.
    assert(!code.includes('__skyboundDebug'));
    const token =
      /;([$\w]+)\.catch\((?=[^;]{0,96}(?:;[^;]{0,64})?console\.error\("Skybound startup")/;
    assert(token.test(code));
    code = code.replace(token, ';globalThis.__skyboundDebug=$1;$1.catch(');
  }
  await writeFile(path.join(scratch, 'game.js'), "require('./probe.js');\n" + code);
  const opened = invoke();
  const end = Date.now() + 95000;
  while (!done && !failure && Date.now() < end) await delay(500);
  await opened;
  assert.ok(!failure, failure);
  assert.ok(
    done && stages.size === (online ? 17 : 14),
    'Developer Tools did not complete the expected screens.',
  );
  console.log('WeChat guest project completed', stages.size, 'screen captures.');
} finally {
  server.close();
  await invoke(true);
}
