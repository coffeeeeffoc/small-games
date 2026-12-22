// Opt-in only. Creates two isolated test guests on the local rehearsal server.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium, expect } from '@playwright/test';
import { photographer } from './photographer.mjs';

const url = process.env.GAME_URL;
assert(
  url && new URL(url).pathname === '/games-test/play/travel-bund/',
  'Set GAME_URL to the local rehearsal entrance',
);
const dir = fileURLToPath(new URL('../../../../.scratch/bund-qa/linked/', import.meta.url));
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
  p.setDefaultTimeout(13500);
  const { state, button, waitScreen, take, story, aim, frame } = photographer(p);
  const shot = (name) => p.screenshot({ path: dir + name + '.jpg', quality: 91 });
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
  const user = { p, state, click, room, input, shot, connect, waitScreen, take, story, frame, aim };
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
    if (i === 1) {
      await b.p.reload();
      await b.connect();
      await b.click('confirm');
      await b.waitScreen('play');
      assert.equal((await b.state()).count, 1);
      console.log('BUND_LINKED recovered second seat');
    }
    await a.p.waitForTimeout(530);
    const [left, right] = await Promise.all([a.state(), b.state()]);
    assert.equal(left.goal, right.goal);
    await Promise.all([a.take(), b.take()]);
  }
  await Promise.all([a.waitScreen('finish'), b.waitScreen('finish')]);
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
async function help(a) {
  await a.click('start');
  await a.click('roll-1');
  await a.click('begin');
  await a.click('hint');
  await a.click('confirm');
  await a.p.waitForTimeout(600);
  await a.take();
  await a.waitScreen('result');
  assert.equal((await a.state()).verified, 0);
  await a.click('continue');
  await a.click('makeup');
  await a.click('begin');
  await a.p.waitForFunction(() => window.__bund.snapshot().rank === 'recording');
  await a.p.waitForTimeout(560);
  await a.take();
  await a.click('continue');
  await a.click('begin');
  await a.p.waitForFunction(() => window.__bund.snapshot().rank === 'recording');
  assert.equal((await a.state()).verified, 1);
  await a.click('pause');
  await a.click('exit');
  await a.click('confirm');
  await a.waitScreen('home');
  console.log('BUND_LINKED assist, make-up and immediate next roll');
}
try {
  const mode = process.argv[2] || 'all';
  const a = await guest(1024, 560);
  if (mode === 'offline') await lostConnection(a);
  else if (mode === 'campaign') {
    await a.story({ online: true });
    await a.p.waitForFunction(() => window.__bund.snapshot().balance === 120);
    await a.click('home');
    await a.click('rewards');
    await a.click('rank');
    await expect(a.p.locator('#mine')).toContainText('12 卷');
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
    console.log(index, JSON.stringify(s));
    await u.shot('failure' + index).catch(() => {});
  }
  throw e;
} finally {
  for (const u of users) await quit(u).catch(() => {});
  await browser.close();
}
