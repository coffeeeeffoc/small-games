// Opt-in two-browser exercise against the local Docker Runtime or its test tunnel.
// Uses freshly provisioned guests only. Invites and messages are addressed to the second guest.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const url = new URL(
  process.env.RESCUE_PLAY_URL || 'http://127.0.0.1:43003/games-test/play/cage-rescue/',
);
assert(['127.0.0.1', 'localhost', 'nas.hc2a5c9f0.nyat.app'].includes(url.hostname));
assert.equal(url.pathname, '/games-test/play/cage-rescue/');
const out = fileURLToPath(new URL('../outputs/cloud/', import.meta.url));
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  args: ['--disable-background-timer-throttling', '--disable-renderer-backgrounding'],
  ...(process.env.PLAYWRIGHT_EXECUTABLE_PATH
    ? { executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH }
    : {}),
});
const errors = [],
  contexts = [];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(check, label, timeout = 15000) {
  const t = Date.now();
  while (Date.now() - t < timeout) {
    if (await check()) return;
    await wait(100);
  }
  throw Error('Timeout ' + label);
}
async function player(index) {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
  });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  const stats = { actions: 0, gets: 0, errors: [], replies: 0, rooms: [] };
  const s = {
    index,
    page,
    context,
    stats,
    click: async (id) => {
      await page.locator('#' + id).tap();
      await wait(120);
    },
    snap: () => page.evaluate(() => globalThis.__cageRescue.snapshot()),
    shot: async (name) => {
      await wait(300);
      await page.screenshot({ path: out + name + '.jpg', quality: 93 });
    },
  };
  contexts.push(s);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('response', async (r) => {
    const path = new URL(r.url()).pathname;
    if (!path.includes('api/competition')) return;
    try {
      if (r.status() >= 400) {
        const reason = (await r.json()).error;
        stats.errors.push([r.status(), path.split('/').pop(), reason]);
        return;
      }
      if (path.endsWith('/club')) s.lobby = await r.json();
      if (path.endsWith('/club/wallet')) s.wallet = (await r.json()).wallet;
      if (path.endsWith('/messages')) stats.replies++;
      if (path.endsWith('/rooms') && r.request().method() === 'POST') s.created = await r.json();
      if (path.endsWith('/actions')) stats.actions++;
      if (/rooms\/[A-F0-9]{12}$/.test(path)) stats.gets++;
      if (path.includes('/rooms/')) {
        const room = await r.json();
        if (room?.status) s.room = room;
      }
    } catch {}
  });
  await page.goto(url.href, { timeout: 60000 });
  await until(
    async () =>
      !!s.lobby && (await page.evaluate(() => globalThis.__cageRescue?.snapshot().online)),
    'guest login',
    25000,
  );
  return s;
}
async function steering(p, offset) {
  const cdp = await p.context.newCDPSession(p.page);
  const b = await p.page.locator('#paddle-control').boundingBox();
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ id: 1, x: b.x + b.width * 0.5, y: b.y + b.height * 0.5 }],
  });
  await p.page.waitForFunction(() => window.__cageRescue.snapshot().activePointer !== null);
  await p.page.evaluate((offset) => {
    const { targetX: origin, activePointer: id } = window.__cageRescue.snapshot();
    let next = 0;
    const onTick = () => {
      if (!window.__cageRescue) return;
      const s = window.__cageRescue.snapshot(),
        g = s.game;
      if (s.screen === 'result') return;
      if (s.screen === 'play' && g?.mode === 'rush' && g.raceTick >= next) {
        next = g.raceTick + 8;
        const landing = g.people.filter((q) => q.status === 'falling').sort((a, b) => b.y - a.y)[0];
        const aim =
          landing && landing.y > 465 ? landing.x : 195 + Math.sin(g.raceTick / 56 + offset) * 138;
        const ctrl = document.getElementById('paddle-control');
        const b = ctrl.getBoundingClientRect();
        const x = b.x + b.width * (0.5 + (aim - origin) / 390);
        ctrl.dispatchEvent(
          new PointerEvent('pointermove', {
            pointerId: id,
            pointerType: 'touch',
            clientX: x,
            clientY: b.y + b.height * 0.5,
            bubbles: true,
          }),
        );
        if (g.energy === 100) document.getElementById('bolt')?.click();
      }
      requestAnimationFrame(onTick);
    };
    requestAnimationFrame(onTick);
  }, offset);
}
try {
  const [one, two] = await Promise.all([player(1), player(2)]);
  const first = one.lobby.me,
    second = two.lobby.me;
  assert.notEqual(first.id, second.id);
  console.log('Two independent guests ready');
  await one.click('versus');
  await one.shot('versus');
  assert.equal((await one.snap()).screen, 'versus', 'one tap must not descend into the room list');
  await one.click('mode-4');
  assert.equal((await one.snap()).screen, 'rooms');
  await one.click('back');
  assert.equal((await one.snap()).screen, 'versus');
  await one.click('back');
  assert.equal((await one.snap()).screen, 'home');
  await one.click('friends');
  await one.shot('friends');
  await one.click('back');
  await one.click('tasks');
  await one.click('sign');
  await until(() => one.wallet?.balance === 30, 'server sign-in');
  await one.click('back');
  await one.click('store');
  await one.click('tab-2');
  await one.click('item-sea-glass');
  await one.click('apply');
  await one.click('confirm');
  await until(() => one.wallet.owned.includes('sea-glass'), 'purchase');
  await until(
    async () => !(await one.snap()).buttons.find((b) => b.id === 'apply').disabled,
    'buy button ready',
  );
  await one.click('apply');
  await until(() => one.wallet.equipped.主题色 === 'sea-glass', 'equip');
  assert.equal(one.wallet.balance, 10);
  await one.click('back');
  await one.click('back');
  await one.click('wheel');
  await one.click('spin');
  await until(() => one.wallet.recentDraws.length === 1, 'draw');
  await one.click('back');
  console.log('Sign in, buy, equip, draw ok');
  await one.click('online');
  await one.click('person-' + second.publicId);
  await one.click('friend');
  await until(() => one.lobby.outgoing.some((p) => p.id === second.id), 'outgoing');
  await two.click('friends');
  await two.click('tab-2');
  await two.click('person-' + first.publicId);
  await two.click('accept');
  await until(() => two.lobby.friends.some((p) => p.id === first.id), 'friend accepted');
  await two.click('chat');
  await two.click('compose');
  await two.page.locator('#entry').fill('一起飞过云港');
  await two.page.locator('#entry').press('Enter');
  await until(() => two.stats.replies === 1, 'private message');
  await until(() => one.lobby.inbox.some((m) => m.text === '一起飞过云港'), 'inbox');
  await two.click('back');
  await two.click('back');
  await two.click('back');
  console.log('Friend request, accept, private message ok');
  await one.click('challenge');
  await one.click('tab-1');
  await one.click('password');
  await one.page.locator('#entry').fill('2468');
  await one.page.locator('#entry').press('Enter');
  await one.click('create-room');
  await until(() => one.created?.locked, 'private lobby');
  const code = one.created.code;
  await one.shot('waiting');
  await until(() => one.stats.replies === 1, 'private invitation');
  await two.click('mail');
  await until(() => two.lobby.inbox.some((m) => m.roomCode === code), 'receive invitation');
  const invite = two.lobby.inbox.find((m) => m.roomCode === code);
  await two.click('letter-' + invite.id);
  await two.click('open-invite');
  await two.click('join-room');
  for (const value of ['1357', '2468']) {
    await two.page.locator('#entry').fill(value);
    await two.page.locator('#entry').press('Enter');
    await wait(700);
  }
  await until(
    () => two.room?.code === code && one.room?.players.length === 2,
    'wrong password then right',
  );
  await two.shot('seated');
  console.log('Password room, invitation, wrong and correct password ok');
  await one.click('ready');
  await two.click('ready');
  await until(async () => [one, two].every((p) => p.room?.status === 'playing'), 'both ready');
  await Promise.all([steering(one, 0), steering(two, 2)]);
  await wait(6000);
  await one.shot('playing');
  assert((await one.snap()).race.ack > 0, 'input acknowledged');
  console.log('Live, injecting a network gap and a reload');
  await two.context.setOffline(true);
  await wait(3340);
  await two.shot('offline');
  await two.context.setOffline(false);
  await wait(3500);
  await until(async () => !(await two.snap()).race.issue, 'recovery');
  await two.page.reload({ timeout: 45000 });
  await until(
    async () =>
      await two.page.evaluate(() => globalThis.__cageRescue?.snapshot().screen === 'play'),
    'reload old match',
  );
  await steering(two, 2);
  await until(
    async () => [one, two].every((p) => p.room?.status === 'finished'),
    'final server verdict',
    79000,
  );
  await wait(850);
  await one.shot('verdict');
  const states = await Promise.all([one.snap(), two.snap()]);
  assert.equal(states[0].game.score, states[1].race.opponent);
  assert.equal(states[1].game.score, states[0].race.opponent);
  assert(one.room.results[0].rated, 'eligible, confirmed scoring');
  console.log(
    'Two verified results',
    states.map((s) => [s.game.totalRescued, s.game.score]),
  );
  await one.click('retry');
  await until(() => one.room.code !== code && one.room.status === 'waiting', 'new room');
  await two.click('retry');
  await two.page.locator('#entry').fill('2468');
  await two.page.locator('#entry').press('Enter');
  await until(() => one.room.code !== code && two.room.code === one.room.code, 'rematch');
  for (const p of [one, two]) {
    await until(async () => (await p.snap()).screen === 'room', 'rematch lobby');
    assert.equal((await p.snap()).race, null);
  }
  await one.click('leave');
  await until(async () => !(await two.snap()).roomStatus, 'leave');
  assert.deepEqual(errors, []);
  console.log('Rematch and leave ok');
} finally {
  for (const p of contexts) {
    console.log(
      'Guest',
      p.index,
      'stats',
      JSON.stringify({ ...p.stats, errors: p.stats.errors.slice(0, 6) }),
    );
    await p.shot('last-' + p.index).catch(() => {});
    const state = await p.snap().catch(() => null);
    if (state)
      console.log(
        state.screen,
        state.roomStatus,
        state.race,
        state.buttons.map((b) => b.id.slice(0, 9)),
      );
  }
  if (errors.length) console.log('Client errors', errors.slice(0, 4));
  await browser.close();
}
