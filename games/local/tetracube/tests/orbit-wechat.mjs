import { access, cp, readFile, writeFile, mkdir, mkdtemp } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'node:http';
import { randomBytes } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as pause } from 'node:timers/promises';
import assert from 'node:assert/strict';
import {
  base,
  suite,
  press,
  phase,
  delay,
  wait,
  snap,
  capture,
  root,
  out,
} from './orbit-browser-kit.mjs';
import { crossPlatformTeams } from './orbit-team.mjs';
import { arenaStart, solution } from '../assets/scripts/core/arena.js';
import { localApi } from '../../../../platforms/creator-club/stage.mjs';
const from = path.resolve(process.env.TETRACUBE_WECHAT_PATH || path.join(root, 'build/wechatgame'));
const cli = process.env.WECHAT_DEVTOOLS_CLI || 'D:/微信web开发者工具/cli.bat';
await access(cli);
const manifest = JSON.parse(await readFile(path.join(from, 'wechat-manifest.json'), 'utf8'));
assert.equal(manifest.game, 'tetracube');
const project = JSON.parse(await readFile(path.join(from, 'project.config.json'), 'utf8'));
assert.equal(project.appid, 'wx6ac3f5090a6b99c5');
assert.equal(project.setting.urlCheck, false);
assert.ok(
  manifest.configured === false &&
    manifest.serviceEnabled &&
    !manifest.adsEnabled &&
    manifest.buildType !== 'production',
);
assert.ok((await readFile(path.join(from, 'orbit-host.js'), 'utf8')).includes(localApi));
assert.ok(new URL(base).pathname.includes('/games-test/play/tetracube/'));
const scratch = path.resolve(root, '../../../.scratch/tetracube-ide');
await mkdir(scratch, { recursive: true });
const folder = await mkdtemp(path.join(scratch, 'guest-'));
await cp(from, folder, { recursive: true });
const ide = async (close) =>
  promisify(execFile)(
    'powershell.exe',
    [
      '-NoProfile',
      '-NonInteractive',
      '-Command',
      close
        ? '& $env:ORBIT_CLI close --project $env:ORBIT_PROJECT --lang zh; exit $LASTEXITCODE'
        : '& $env:ORBIT_CLI auto --project $env:ORBIT_PROJECT --auto-port $env:ORBIT_PORT --lang zh; exit $LASTEXITCODE',
    ],
    {
      env: {
        ...process.env,
        ORBIT_CLI: cli,
        ORBIT_PROJECT: folder,
        ORBIT_PORT: process.env.TETRACUBE_IDE_PORT || '9463',
      },
      timeout: 50000,
      windowsHide: true,
    },
  ).catch((e) =>
    console.warn('DevTools', close ? 'close' : 'launch', String(e.stderr || e.code).slice(-300)),
  );
const key = randomBytes(16).toString('hex');
let code,
  failed = '',
  status = new Set(),
  screens = [],
  command;
const teamRun = process.env.ORBIT_WECHAT_TEAMS === '1';
let step,
  sequence = 0,
  received;
async function play(task) {
  const id = ++sequence;
  step = { id, ...task };
  const end = Date.now() + 23000;
  while (Date.now() < end) {
    if (failed) throw Error(failed);
    if (received?.id === id) return received.result;
    await pause(28);
  }
  throw Error('DevTools team timeout ' + task.kind);
}
const controller = createServer(async (req, res) => {
  if (req.url !== '/' + key || req.method !== 'POST') return res.writeHead(404).end();
  try {
    const buffers = [];
    let length = 0;
    for await (const b of req) {
      length += b.length;
      assert(length < 5500000);
      buffers.push(b);
    }
    const { type, jpeg, message, ...data } = JSON.parse(Buffer.concat(buffers).toString('utf8'));
    if (type === 'page') {
      const { name, page, viewport } = data;
      assert.match(name, /^[a-z]{2,15}$/);
      const jpg = Buffer.from(jpeg, 'base64');
      assert(jpg.length > 2500 && jpg[0] === 255 && jpg[1] === 216);
      await writeFile(out + 'wx-' + name + '.jpg', jpg);
      assert.equal(data.ads, false);
      assert.equal(data.save, true);
      if (name !== 'home') assert.equal(data.online, true);
      if (name === 'result') assert.equal(data.record, 'finished');
      const { width, height } = viewport;
      for (const c of data.controls) {
        assert(
          c.w >= 43.99 &&
            c.h >= 43.99 &&
            c.x >= 0 &&
            c.y >= 0 &&
            c.x + c.w <= width + 0.01 &&
            c.y + c.h <= height + 0.01,
          'IDE geometry ' + name + ' ' + c.id,
        );
      }
      for (const [i, c] of data.controls.entries())
        for (const d of data.controls.slice(i + 1)) {
          assert(
            c.x + c.w <= d.x + 0.05 ||
              d.x + d.w <= c.x + 0.05 ||
              c.y + c.h <= d.y + 0.05 ||
              d.y + d.h <= c.y + 0.05,
            'IDE overlap ' + name + ' ' + c.id + ' / ' + d.id,
          );
        }
      console.log('DevTools', name, page, width, height, data.record);
      screens.push(data);
      status.add(name);
    } else if (type === 'ack') {
      if (data.id === step?.id) {
        received = data;
        step = undefined;
      }
    } else if (type === 'poll') {
      res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
      res.end(JSON.stringify(step || {}));
      return;
    } else if (type === 'error' || type === 'fail') {
      console.log('DevTools', type, message);
      failed = message;
    } else if (type !== 'link') {
      status.add(type);
      console.log('DevTools', type);
    }
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify(type === 'link' && code ? { game: 'tetracube', room: code } : {}));
  } catch (e) {
    failed = e.message.slice(0, 150);
    res.writeHead(400).end();
  }
});
async function until(flag, ms) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (failed) throw Error(failed);
    if (status.has(flag)) return;
    await pause(210);
  }
  throw Error('DevTools timeout ' + flag);
}
await suite(async (open) => {
  await new Promise((resolve, reject) => {
    controller.once('error', reject);
    controller.listen(0, '127.0.0.1', resolve);
  });
  const address = 'http://127.0.0.1:' + controller.address().port + '/' + key;
  const probe = await readFile(new URL('./orbit-wechat-probe.js', import.meta.url), 'utf8');
  await writeFile(
    path.join(folder, 'acceptance.js'),
    probe.replace('__CONTROLLER__', address).replace('__TEAM_RUN__', teamRun ? 'yes' : 'no'),
    {
      flag: 'wx',
    },
  );
  await writeFile(
    path.join(folder, 'game.js'),
    "require('./acceptance.js');\n" + (await readFile(path.join(from, 'game.js'), 'utf8')),
  );
  try {
    command = ide(false);
    await until('start', 69000);
    if (teamRun) {
      await until('waiting', 67000);
      const records = await crossPlatformTeams(open, play);
      step = { kind: 'stop', id: ++sequence };
      await until('done', 9000);
      console.log(
        'Simulator and H5 agreed',
        records,
        received.result.polls,
        'room snapshots with jitter',
      );
      await writeFile(
        out + 'simulator-teams.json',
        JSON.stringify(
          { hash: manifest.sourceHash, screens, records, polls: received.result.polls },
          null,
          2,
        ),
      );
      return;
    }
    const p = await open();
    await wait(p, () => globalThis.__tetracube.snapshot().online);
    await until('battle', 184000);
    await press(p, 'battle');
    await press(p, 'create-room');
    await press(p, 'create');
    await phase(p, 'room');
    code = (await snap(p)).room.code;
    await press(p, 'ready');
    await until('sent', 68000);
    await wait(p, () => globalThis.__tetracube.snapshot().room.emote === 0);
    await capture(p, 'web-received', 100);
    await delay(p, 2250);
    await press(p, 'more-open');
    await press(p, 'emote:0');
    await until('reply', 14000);
    const s = (await snap(p)).room;
    for (let k = 0; k < 5; k++) {
      const state = arenaStart(s.seed);
      state.lanes[0].stars = k;
      state.lanes[0].active = null;
      for (const cmd of solution(state, 0)) {
        if (cmd.action === 'move' && (await snap(p)).drawer !== 'nudge')
          await press(p, 'nudge-open');
        await press(
          p,
          cmd.action === 'move'
            ? 'nudge-' + cmd.axis + (cmd.direction > 0 ? '-p' : '-m')
            : cmd.action === 'rotate'
              ? 'rotate-' + cmd.plane + '-plus'
              : 'drop',
        );
      }
      await wait(p, (n) => globalThis.__tetracube.snapshot().room.stars[0] === n, k + 1, 4000);
      if (k !== 4) await delay(p, 610);
    }
    await phase(p, 'result');
    await capture(p, 'web-victory');
    await until('done', 24000);
    assert.equal((await snap(p)).room.winner, 0);
    await writeFile(
      out + 'simulator.json',
      JSON.stringify({ hash: manifest.sourceHash, screens }, null, 2),
    );
    console.log('Simulator and H5 settled the same round');
  } finally {
    if (command) {
      await ide(true);
      await command;
    }
    await new Promise((resolve) => {
      controller.close(resolve);
      controller.closeAllConnections();
    });
  }
});
