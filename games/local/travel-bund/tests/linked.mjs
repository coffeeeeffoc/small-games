// Opt-in only. Creates two isolated test guests on the local rehearsal server.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { walker } from './walker.mjs';
import { missions } from '../src/night/trail.mjs';

const url = process.env.GAME_URL;
assert(
  url && new URL(url).pathname === '/games-test/play/travel-bund/',
  'Set GAME_URL to the local rehearsal entrance',
);
const dir = fileURLToPath(new URL('../../../../.scratch/bund-route/linked/', import.meta.url));
await mkdir(dir, { recursive: true });
const executablePath = [
  process.env.PLAYWRIGHT_EXECUTABLE_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find((p) => p && existsSync(p));
const browser = await chromium.launch({
  executablePath,
  args: ['--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'],
});
const users = [],
  errors = [];
async function guest(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const p = await context.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('response', (r) => {
    if (r.status() >= 400 && r.url().includes('competition'))
      console.log(
        'HTTP',
        r.status(),
        new URL(r.url()).pathname
          .split('/')
          .at(-1)
          .replace(/[A-F0-9]{12}/g, 'room'),
      );
  });
  p.setDefaultTimeout(23000);
  const shot = (name) => p.screenshot({ path: dir + name + '.jpg', quality: 91 });
  const { state, button, waitScreen, select, solve, memory } = walker(p);
  const click = async (id) => {
    await button(id);
    await p.waitForTimeout(120);
  };
  const input = async (value) => {
    await p.locator('form input').fill(value);
    await p.locator('form [type=submit]').click();
  };
  const room = async () => {
    await click('club');
    await click('rooms');
    await waitScreen('rooms');
  };
  const connect = async () => {
    await p.waitForFunction(() => window.__bund?.snapshot().online);
  };
  const user = { p, state, click, room, input, shot, connect, waitScreen, select, solve, memory };
  users.push(user);
  await p.goto(url);
  await connect();
  return user;
}
async function wardrobe(a) {
  await a.click('rewards');
  await a.click('tasks');
  await a.click('sign');
  await expect.poll(async () => (await a.state()).balance).toBe(30);
  await a.click('back');
  await a.click('shop');
  await a.click('amber');
  await a.click('preview');
  await a.click('test');
  await a.click('leave');
  await a.click('use');
  await a.click('confirm');
  await expect.poll(async () => (await a.state()).balance).toBe(0);
  if ((await a.p.locator('#use').innerText()) === '装备') await a.click('use');
  await expect(a.p.locator('#use')).toHaveText('卸下');
  await a.p.reload();
  await a.connect();
  await a.click('rewards');
  await a.click('bag');
  await a.click('amber');
  await expect(a.p.locator('#use')).toHaveText('卸下');
  await a.click('back');
  await a.click('back');
  await a.click('back');
  console.log('BUND_LINKED wallet sign, buy, equip, reload');
}
async function prepare(a, b) {
  await Promise.all([a.waitScreen('room'), b.waitScreen('room')]);
  assert.equal((await a.state()).room, (await b.state()).room);
  await Promise.all([a.click('ready'), b.click('ready')]);
  await Promise.all([a.waitScreen('play'), b.waitScreen('play')]);
  await Promise.all(
    [a, b].map((u) => u.p.waitForFunction(() => window.__bund.snapshot().tick >= 65)),
  );
}
async function quit(u) {
  const s = await u.state();
  if (s.screen === 'finish') return u.click('leave');
  if (s.screen === 'room') return u.click('leave');
  if (s.duel === 'playing') {
    if (s.screen === 'play') await u.click('pause');
    await u.click('exit');
    await u.click('confirm');
  }
}
async function seek(a, b) {
  const secret = 'river79';
  await Promise.all([a.room(), b.room()]);
  await a.click('private');
  await a.input(secret);
  await a.waitScreen('room');
  const code = (await a.state()).room;
  assert.match(code, /^[A-F0-9]{12}$/);
  await b.click('join');
  await b.input(code);
  await b.click('confirm');
  await b.input(secret);
  await prepare(a, b);
  await a.shot('race');
  for (let i = 0; i < 6; i++) {
    const [left, right] = await Promise.all([a.state(), b.state()]);
    assert.equal(left.round, i);
    assert.equal(right.round, i);
    assert.deepEqual(left.objects, right.objects);
    if (i === 1) {
      await b.p.reload();
      await b.connect();
      await b.click('confirm');
      await b.waitScreen('play');
      assert.equal((await b.state()).count, 1);
      console.log('BUND_LINKED recovered second seat');
    }
    await Promise.all([a.memory(left.objects), b.memory(right.objects)]);
  }
  await Promise.all([a.waitScreen('finish'), b.waitScreen('finish')]);
  assert.equal((await a.state()).count, 6);
  assert.equal((await b.state()).count, 6);
  await a.shot('versus');
  console.log('BUND_LINKED first match', (await a.state()).count, (await b.state()).count);
  await a.click('rematch');
  await a.waitScreen('room');
  await b.click('rematch');
  await b.input(secret);
  await prepare(a, b);
  assert.notEqual((await a.state()).room, code);
  assert.equal((await b.state()).count, 0);
  console.log('BUND_LINKED password rematch');
  await quit(a);
  await b.waitScreen('finish');
  await quit(b);
  await Promise.all([a.waitScreen('home'), b.waitScreen('home')]);
}
async function lostConnection(a) {
  await a.room();
  await a.click('private');
  await a.input('test-bridge');
  await a.waitScreen('room');
  const code = (await a.state()).room;
  const context = a.p.context();
  await context.setOffline(true);
  try {
    await a.click('leave');
    await expect(a.p.locator('#confirm')).toHaveText('先回首页');
    await a.click('confirm');
    await a.waitScreen('home');
    await a.click('enter-world');
    await a.waitScreen('play');
    await a.click('pause');
    await a.click('exit');
    await a.waitScreen('home');
  } finally {
    await context.setOffline(false);
  }
  await a.p.reload();
  await a.connect();
  await a.click('confirm');
  await a.waitScreen('room');
  assert.equal((await a.state()).room, code);
  await a.click('leave');
  await a.waitScreen('home');
  console.log('BUND_LINKED offline detach, local roam, reconnect, confirmed leave');
}
async function queue(a, b) {
  await a.room();
  await a.click('match');
  await a.waitScreen('room');
  await a.click('leave');
  await a.waitScreen('home');
  console.log('BUND_LINKED cancelled quick match');
  await Promise.all([a.room(), b.room()]);
  await Promise.all([a.click('match'), b.click('match')]);
  await Promise.all([a.waitScreen('play'), b.waitScreen('play')]);
  assert.equal((await a.state()).room, (await b.state()).room);
  await a.p.waitForTimeout(3700);
  await quit(b);
  await a.waitScreen('finish');
  await expect(a.p.locator('#rematch')).toHaveText('重新匹配');
  await a.click('rematch');
  await a.waitScreen('room');
  await quit(a);
  await a.waitScreen('home');
  console.log('BUND_LINKED quick match and requeue');
}
async function linkedRun(a, def, { retry = false, practice = false, expected = 0 } = {}) {
  const run = a.p.waitForResponse(
    (r) =>
      r.request().method() === 'POST' &&
      new URL(r.url()).pathname.endsWith('/travel-bund/runs') &&
      r.ok(),
  );
  if (retry) await a.click('retry');
  else await a.select(def);
  const { seed } = await (await run).json();
  assert(Number.isInteger(seed));
  await a.p.waitForFunction(() => window.__bund.snapshot().rank === 'recording');
  if (practice) {
    await a.click('hint');
    await a.click('confirm');
    assert.equal((await a.state()).rank, 'practice');
  }
  await a.solve(def, seed);
  if (!practice) {
    await a.p.waitForFunction((n) => {
      const s = window.__bund.snapshot();
      return s.rank === 'finished' && s.verified === n;
    }, expected);
  }
  const { rank, verified } = await a.state();
  assert.equal(verified, expected);
  console.log('BUND_LINKED campaign', def.id, rank, verified);
}
async function help(a) {
  const def = missions[8];
  const before = (await a.state()).balance;
  await linkedRun(a, def, { practice: true });
  assert.equal((await a.state()).balance, before);
  await linkedRun(a, def, { retry: true, expected: 1 });
  await a.p.waitForFunction((n) => window.__bund.snapshot().balance === n, before + 10);
  await linkedRun(a, def, { retry: true, expected: 1 });
  assert.equal((await a.state()).balance, before + 10);
  await a.click('next');
  await a.click('begin');
  await a.p.waitForFunction(() => window.__bund.snapshot().rank === 'recording');
  await a.click('pause');
  await a.click('exit');
  await a.click('confirm');
  await a.waitScreen('home');
  console.log('BUND_LINKED assist, retry, idempotent first clear, immediate next challenge');
}
try {
  const mode = process.argv[2] || 'all';
  const a = await guest(1024, 560);
  if (mode === 'recovery') {
    // Intercept only our own client. No restart or tunnel interruption
    // for anyone sharing the rehearsal server.
    const reports = [];
    let finishes = 0;
    await a.p.route('**/runs/*/actions', async (r) => {
      const body = r.request().postDataJSON();
      if (reports.length < 4) {
        reports.push(body);
        if (reports.length <= 3)
          return r.fulfill({ status: 502, json: { error: 'SERVICE_UNAVAILABLE' } });
      }
      await r.continue();
    });
    await a.p.route('**/runs/*/finish', async (r) => {
      if (++finishes === 1) {
        const server = await r.fetch();
        assert(server.ok());
        return r.fulfill({ status: 502, json: { error: 'SERVICE_UNAVAILABLE' } });
      }
      await r.continue();
    });
    const before = (await a.state()).balance;
    await linkedRun(a, missions[8], { expected: 1 });
    await a.p.waitForFunction((n) => window.__bund.snapshot().balance === n, before + 10);
    assert.equal(reports.length, 4);
    for (const frame of reports) assert.deepEqual(frame, reports[0]);
    assert.equal(finishes, 2);
    console.log(
      'BUND_LINKED recovered three unavailable actions, lost settlement reply, single credit',
    );
  } else if (mode === 'offline') await lostConnection(a);
  else if (mode === 'campaign') {
    for (const [i, def] of missions.entries()) await linkedRun(a, def, { expected: i + 1 });
    await a.p.waitForFunction(() => window.__bund.snapshot().balance === 120);
    await a.click('back');
    await a.click('rewards');
    await a.click('rank');
    await expect(a.p.locator('#mine')).toContainText('12 关');
    await a.shot('rank');
    await a.click('tab-1');
    await expect(a.p.locator('#mine')).toContainText('分');
    await a.click('tab-2');
    await expect(a.p.locator('#mine')).toContainText('秒');
  } else {
    if (mode === 'all' || mode === 'wallet') await wardrobe(a);
    if (mode !== 'wallet') {
      const b = await guest(960, 450);
      if (mode !== 'match') await seek(a, b);
      if (mode !== 'private') await queue(a, b);
    }
    if (mode === 'all' || mode === 'wallet') await help(a);
    if (mode === 'all') await lostConnection(a);
  }
  assert.deepEqual(errors, []);
  console.log('BUND_LINKED PASS', mode);
} catch (e) {
  for (const [index, u] of users.entries()) {
    const s = await u.state().catch(() => ({}));
    delete s.room;
    delete s.buttons;
    console.log(index, JSON.stringify(s));
    await u.shot('failure' + index).catch(() => {});
  }
  throw e;
} finally {
  for (const u of users) await quit(u).catch(() => {});
  await browser.close();
}
