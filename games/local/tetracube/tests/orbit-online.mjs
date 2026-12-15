import assert from 'node:assert/strict';
import { room, plan, action, stars, solve } from './orbit-team.mjs';
import { START_MS } from '../assets/scripts/core/arena.js';
import { suite, press, phase, snap, capture, delay, wait, base } from './orbit-browser-kit.mjs';

// Only run against the local connected test deployment with disposable guest contexts.
assert.ok(new URL(base).pathname.includes('/games-test/play/tetracube/'));
const runs = (process.env.ORBIT_ONLINE || 'pair,race,relay,club').split(',');
const together = (players, fn) => Promise.all(players.map((p, i) => fn(p, i)));
const ready = (p) => wait(p, () => globalThis.__tetracube?.snapshot().online, undefined, 23000);
const idle = (p) => wait(p, () => !globalThis.__tetracube.snapshot().busy);
const live = (p) =>
  wait(p, () => {
    const s = globalThis.__tetracube.snapshot();
    return s.screen === 'playing' && s.room?.ms >= 2700 && s.room.synced;
  });
const defects = [];
async function photo(p, name, after = 260) {
  const problems = await capture(p, 'online-' + name, after);
  defects.push(...problems.map((d) => name + ' ' + d));
}
async function fill(p, id, value) {
  if (id) await press(p, id);
  const field = p.locator('#orbit-field');
  await field.fill(value, { timeout: 4500 });
  await field.press('Enter');
  await delay(p, 180);
  await idle(p);
}
async function create(p, mode, access = 'friends') {
  await press(p, 'battle');
  await press(p, 'create-room');
  await phase(p, 'create');
  await press(p, 'mode:' + mode);
  if (access !== 'friends') await press(p, 'access');
  if (access === 'locked') {
    await press(p, 'access');
    await fill(p, 'password', 't3tra-test');
  }
  await photo(p, mode + '-form');
  await press(p, 'create');
  await phase(p, 'room');
  await idle(p);
  const r = await room(p);
  assert.equal(r.mode, mode);
  await press(p, 'share-room');
  await idle(p);
  const url = await p.evaluate(() => globalThis.__qaInvite?.url);
  assert.equal(new URL(url).searchParams.get('room'), r.code);
  assert.equal(new URL(url).searchParams.has('password'), false);
  return { url, code: r.code };
}
async function join(p, code, locked = false, byLink = false) {
  if (!byLink) {
    await press(p, 'battle');
    await press(p, 'join-code:empty');
    await fill(p, 'room-code', code);
  }
  await phase(p, 'join');
  await press(p, 'join');
  if (locked) {
    await fill(p, 'password', 'wrong-test');
    await press(p, 'join');
    await idle(p);
    await phase(p, 'join');
    assert.equal(await room(p), null);
    await photo(p, 'wrong-password', 40);
    await fill(p, 'password', 't3tra-test');
    await photo(p, 'locked');
    await press(p, 'join');
  }
  await phase(p, 'room');
  assert.equal((await room(p)).code, code);
}
async function start(players, mode) {
  await wait(
    players[0],
    (n) => globalThis.__tetracube.snapshot().room?.players === n,
    players.length,
  );
  await photo(players[0], mode + '-room');
  await together(players, (p) => press(p, 'ready'));
  await together(players, (p) => phase(p, 'playing'));
  await photo(players[0], mode + '-countdown', 150);
  await together(players, live);
  const start = await together(players, snap);
  assert.ok(start.every((s) => s.room.mode === mode && s.room.seed === start[0].room.seed));
  assert.deepEqual(start[0].game.board, start.at(-1).game.board);
  assert.equal(new Set(start.map((s) => s.room.seat)).size, players.length);
  console.log(
    'Joined',
    mode,
    start.map((s) => s.room.role),
  );
}
async function finish(players, mode) {
  await together(players, (p) => phase(p, 'result'));
  await photo(players[0], mode + '-result');
  const results = await together(players, room);
  for (const r of results) {
    assert.equal(r.status, 'finished');
    assert.equal(r.winner, 0);
    assert.equal(r.stars[0], 5);
    assert.deepEqual(r.stars, results[0].stars);
  }
  console.log(
    'Finished',
    mode,
    results[0].stars,
    results[0].harmony,
    'in',
    Math.round((results[0].ms - START_MS) / 100) / 10,
    's',
  );
}
async function pair(players) {
  const [p, q] = players;
  const { url, code } = await create(p, 'pair', 'locked');
  await q.goto(url, { waitUntil: 'domcontentloaded' });
  await ready(q);
  await join(q, code, true, true);
  await start(players, 'pair');
  for (let k = 0; k < 5; k++) {
    const [move, rotate] = k % 2 ? [q, p] : [p, q];
    const r = await room(move);
    assert.equal(r.role, 'move');
    assert.equal((await room(rotate)).role, 'rotate');
    const commands = plan(r);
    if (k === 0) await Promise.all([photo(move, 'move'), photo(rotate, 'rotate')]);
    for (const cmd of commands.slice(0, -1)) {
      const actor = cmd.action === 'move' ? move : rotate;
      await action(actor, cmd, true);
      if (actor === rotate) {
        // An edge move that becomes legal only after a partner's rotation
        // must be made after seeing the new pose on the moving device.
        const shape = (await snap(rotate)).game.active.cells;
        await wait(
          move,
          (v) => JSON.stringify(globalThis.__tetracube.snapshot().game.active.cells) === v,
          JSON.stringify(shape),
          3500,
        );
      }
    }
    await together(players, (p) =>
      wait(p, () => globalThis.__tetracube.snapshot().onTarget, undefined, 3500),
    );
    if (k === 0) await photo(move, 'aligned', 100);
    await together(players, (p) => press(p, 'drop'));
    await together(players, (p) => stars(p, 0, k + 1));
    if (k !== 4) await delay(p, 575);
    console.log('Pair clear', k + 1, (await room(p)).harmony);
  }
  await finish(players, 'pair');
  assert.ok((await room(q)).harmony >= 3);
  await together(players, async (page) => {
    await press(page, 'again');
    await fill(page, null, 't3tra-test');
    await phase(page, 'room');
  });
  const a = await room(p),
    b = await room(q);
  assert.notEqual(a.code, code);
  assert.equal(a.code, b.code);
  assert.equal(a.mode, 'pair');
  await press(p, 'hub-back');
  await press(p, 'quit');
  await phase(p, 'battle');
  assert.equal(await room(p), null);
  console.log('Password rematch and leave verified');
}

async function race(players) {
  const [a, b] = players;
  await together(players, (p) => press(p, 'battle'));
  await press(a, 'match');
  await phase(a, 'room');
  assert.ok((await room(a)).code);
  await photo(a, 'queue');
  await press(a, 'quit');
  await phase(a, 'battle');
  await press(a, 'match');
  await phase(a, 'room');
  await press(b, 'match');
  await together(players, live);
  const [ra, rb] = await together(players, room);
  assert.equal(ra.seed, rb.seed);
  assert.equal(ra.mode, 'race');
  assert.equal(ra.seat, 0);
  assert.deepEqual((await snap(a)).game.board, (await snap(b)).game.board);
  console.log('Quick match same-seed', ra.mode);
  // Losing a response after commit must not replay the tap on a new turn.
  let lost = false;
  await a.route('**/rooms/*/actions', async (route) => {
    if (lost) return route.continue();
    const response = await route.fetch();
    assert.equal(response.status(), 200);
    lost = true;
    await route.abort('failed');
  });
  await action(a, plan(ra)[0], true);
  assert.equal(lost, true);
  await wait(a, () => globalThis.__tetracube.snapshot().room.synced);
  assert.equal((await room(a)).seq, 1);
  for (const cmd of plan(ra).slice(1)) await action(a, cmd);
  await stars(b, 0, 1);
  assert.equal((await room(a)).charge, true);
  await press(a, 'storm');
  await wait(b, () => globalThis.__tetracube.snapshot().room.storm);
  await photo(b, 'storm', 130);
  await press(b, 'more-open');
  await press(b, 'emote:0');
  await wait(a, () => globalThis.__tetracube.snapshot().room.emote === 0);
  await photo(a, 'emote', 70);
  await press(b, 'drop');
  await wait(b, () => globalThis.__tetracube.snapshot().room.seq > 0);
  console.log('Lost post, storm, emote verified');
  await b.reload({ waitUntil: 'domcontentloaded' });
  await ready(b);
  await press(b, 'recover');
  await live(b);
  assert.equal((await room(b)).code, ra.code);
  assert.equal((await room(b)).stars[0], 1);
  console.log('Reload restored live room');
  const before = await room(b);
  await b.context().setOffline(true);
  try {
    await wait(b, () => !globalThis.__tetracube.snapshot().room.synced);
    await photo(b, 'disconnected');
    const stalled = await room(b);
    const continuing = (await room(a)).ms;
    await press(a, 'pause');
    await phase(a, 'paused');
    await photo(a, 'online-menu', 460);
    await delay(b, 3170);
    assert.ok((await room(a)).ms > continuing + 2700);
    await press(a, 'resume');
    await live(a);
    const s = await snap(b);
    assert.equal(s.room.ms, stalled.ms);
    assert.ok(s.controls.find((c) => c.id === 'drop')?.disabled);
    assert.ok(s.controls.some((c) => c.id === 'reconnect'));
    await press(b, 'pause');
    await phase(b, 'paused');
    await press(b, 'confirm:leave');
    await photo(b, 'detach', 240);
    await press(b, 'detach');
    await phase(b, 'battle');
    assert.equal(await room(b), null);
    assert.ok((await snap(b)).controls.some((c) => c.id === 'recover'));
    console.log('Offline exit retained room recovery');
  } finally {
    await b.context().setOffline(false);
  }
  await press(b, 'recover');
  await live(b);
  const restored = await room(b);
  for (const k of ['seed', 'code', 'seat', 'seq']) assert.equal(restored[k], before[k]);
  assert.deepEqual(restored.stars, before.stars);
  assert.ok(restored.ms >= before.ms + 2950);
  console.log('Long loss paused prediction, preserved seat and caught up on reconnect');
  let reads = 0;
  await b.route(
    (url) => url.pathname.endsWith('/rooms/' + ra.code),
    async (route) => {
      const response = await route.fetch();
      await delay(b, [130, 315, 50][reads++ % 3]);
      await route.fulfill({ response });
    },
  );
  for (let k = 1; k < 5; k++) {
    await solve(a, k);
    await stars(b, 0, k + 1);
    if (k < 4) await delay(a, 560);
  }
  await finish(players, 'race');
  assert.ok(reads >= 3);
  console.log('Live menu continued and varying snapshot delays converged', reads);
  await wait(a, () => globalThis.__tetracube.snapshot().balance >= 10);
  await press(a, 'hub-back');
  await press(a, 'hub-back');
  await phase(a, 'home');
  await press(a, 'ranking');
  await press(a, 'rank-points');
  await wait(a, () => globalThis.__tetracube.snapshot().rankState === 'ready');
  await photo(a, 'points');
}
async function relay(players) {
  const [a, b, c, d] = players;
  const { code } = await create(a, 'relay', 'public');
  await press(b, 'battle');
  await press(b, 'lobby');
  await press(b, 'join-code:' + code);
  await press(b, 'join');
  await phase(b, 'room');
  await join(c, code);
  await join(d, code);
  await start(players, 'relay');
  assert.equal((await room(b)).role, 'wait');
  assert.equal((await snap(b)).controls.find((c) => c.id === 'drop').disabled, true);
  await Promise.all([photo(b, 'relay-watch'), photo(c, 'relay-pink')]);
  await Promise.all([solve(a, 0), solve(c, 0)]);
  await together(players, (p) => Promise.all([stars(p, 0, 1), stars(p, 1, 1)]));
  await delay(b, 560);
  assert.equal((await room(a)).role, 'wait');
  assert.equal((await room(b)).role, 'pilot');
  assert.equal((await room(d)).role, 'pilot');
  await press(d, 'drop');
  await wait(c, () => globalThis.__tetracube.snapshot().room.role === 'pilot');
  await photo(b, 'relay-active', 90);
  for (let k = 1; k < 5; k++) {
    await solve(k % 2 ? b : a, k);
    await together(players, (p) => stars(p, 0, k + 1));
    if (k < 4) await delay(a, 560);
  }
  await finish(players, 'relay');
  await photo(c, 'relay-result-pink');
}

async function club([p, q, third]) {
  const suffix = String(Date.now()).slice(-6);
  const name = ['星桥' + suffix, '星桥' + suffix];
  const lobby = (p) =>
    p.evaluate(async () => {
      const c = globalThis.SmallGamesServices.services;
      const result = await c.club('lobby', undefined, (await c.session()).playerId);
      return {
        name: result.me.name,
        publicId: result.me.publicId,
        inbox: result.inbox.map((v) => v.text),
        invites: result.inbox.filter((v) => v.roomCode).map((v) => v.roomCode),
        friends: result.friends.map((v) => v.publicId),
      };
    });
  const clickPeer = async (page, person) => {
    for (let i = 0; i < 6; i++) {
      const s = await snap(page);
      const target = s.controls.find(
        (c) =>
          c.id.startsWith('peer:') &&
          c.label.includes(person.name) &&
          c.label.endsWith('#' + person.publicId),
      );
      if (target) {
        await press(page, target.id);
        await phase(page, 'peer');
        return;
      }
      if (s.controls.some((c) => c.id === 'next' && !c.disabled)) await press(page, 'next');
      else {
        await press(page, 'network');
        await idle(page);
        await delay(page, 300);
      }
    }
    throw Error('Test peer unavailable');
  };
  await together([p, q], async (page, i) => {
    await press(page, 'profile');
    await fill(page, 'rename', name[i]);
    await press(page, 'hub-back');
  });
  const [me, friend] = await together([p, q], lobby);
  assert.equal(me.name, name[0]);
  assert.equal(friend.name, name[1]);
  assert.notEqual(me.publicId, friend.publicId);
  await press(p, 'social');
  await press(p, 'network');
  await idle(p);
  await photo(p, 'social', 2030);
  await clickPeer(p, friend);
  await press(p, 'friend:request');
  await idle(p);
  await photo(p, 'requested');
  await press(q, 'social');
  await press(q, 'social-tab:incoming');
  await clickPeer(q, me);
  await photo(q, 'incoming');
  await press(q, 'friend:accept');
  await idle(q);
  assert.ok((await lobby(p)).friends.includes(friend.publicId));
  await press(q, 'chat-private');
  await fill(q, 'chat-edit', '一起试试合拍吧');
  await photo(q, 'chat');
  assert.ok((await lobby(p)).inbox.includes('一起试试合拍吧'));
  await press(p, 'chat-private');
  await press(p, 'sticker:0');
  await idle(p);
  assert.ok((await lobby(q)).inbox.length >= 2);
  await photo(p, 'dm');
  await press(p, 'hub-back');
  await press(p, 'hub-back');
  await phase(p, 'social');
  await press(p, 'network');
  await idle(p);
  await press(p, 'social-tab:friends');
  await photo(p, 'friends');
  await clickPeer(p, friend);
  await delay(p, 3100);
  await press(p, 'challenge');
  await phase(p, 'create');
  await press(p, 'mode:pair');
  await press(p, 'create');
  await phase(p, 'room');
  await idle(p);
  await press(q, 'network');
  await idle(q);
  const stranger = await lobby(third);
  assert.ok(!stranger.inbox.includes('一起试试合拍吧'));
  assert.ok(!stranger.invites.includes((await room(p)).code));
  assert.ok((await lobby(q)).invites.includes((await room(p)).code));
  for (let i = 0; i < 3; i++) await press(q, 'hub-back');
  await phase(q, 'home');
  await press(q, 'mail');
  await photo(q, 'letters');
  await press(q, 'mail-inbox');
  await photo(q, 'inbox');
  await press(q, 'hub-back');
  await press(q, 'mail-tab:bonus');
  await photo(q, 'mail-bonus');
  await press(q, 'mail-tab:invite');
  await photo(q, 'invite-tab');
  await press(q, 'mail-join:0');
  await phase(q, 'join');
  await press(q, 'join');
  await phase(q, 'room');
  assert.equal((await room(p)).code, (await room(q)).code);
  await press(p, 'hub-back');
  await press(p, 'quit');
  await phase(p, 'battle');
  await press(p, 'hub-back');
  await phase(p, 'home');
  console.log(
    'Same name, different numbers, friends, private chat, sticker, mail and invitation isolation verified',
  );
  await press(p, 'levels');
  await press(p, 'level-space-01');
  await phase(p, 'playing');
  await press(p, 'drop');
  await phase(p, 'result');
  await wait(p, () => globalThis.__tetracube.snapshot().recordStatus === 'finished');
  await photo(p, 'verified-result', 750);
  await press(p, 'share-level');
  await idle(p);
  const url = await p.evaluate(() => globalThis.__qaInvite.url);
  assert.equal(new URL(url).searchParams.get('level'), '1');
  await press(p, 'home-result');
  const boards = [];
  p.on('response', (response) => {
    const url = new URL(response.url());
    if (response.status() !== 200) return;
    if (url.pathname.includes('/leaderboards/')) boards.push(url.pathname.split('/').at(-1));
    if (url.pathname.endsWith('/club/rankings'))
      boards.push('club:' + url.searchParams.get('board'));
  });
  await press(p, 'ranking');
  for (const tab of ['campaign', 'level-score', 'level-time', 'win-rate', 'endless']) {
    await press(p, 'rank-' + tab);
    await wait(p, () => globalThis.__tetracube.snapshot().rankState === 'ready');
    if (tab !== 'win-rate' && tab !== 'endless') {
      await press(p, 'rank-me');
      await photo(p, tab);
    }
  }
  for (const board of [
    'campaign',
    'endless',
    'club:level-score',
    'club:level-time',
    'club:win-rate',
  ])
    assert.ok(boards.includes(board), 'rank sources ' + JSON.stringify(boards));
  assert.ok(!boards.includes('club:progress'));
  await press(p, 'home');
  await press(p, 'daily');
  await wait(p, () => globalThis.__tetracube.snapshot().balance === 10);
  await press(p, 'sign');
  await idle(p);
  await press(p, 'daily-claim');
  await idle(p);
  await press(p, 'task:first');
  await idle(p);
  await photo(p, 'rewards');
  assert.equal((await snap(p)).balance, 75);
  await press(p, 'hub-back');
  await press(p, 'shop');
  await press(p, 'goods:4');
  await press(p, 'preview');
  await photo(p, 'preview');
  await press(p, 'preview');
  await wait(p, () => !globalThis.__tetracube.snapshot().equipped['主题']);
  await press(p, 'confirm:purchase');
  await press(p, 'trade:purchase');
  await idle(p);
  assert.equal((await snap(p)).balance, 30);
  await press(p, 'trade:equip');
  await idle(p);
  // The wallet may commit between two Cocos frames. Check the next rendered
  // controls as well as the persisted item, never the previous preview frame.
  await wait(p, () =>
    globalThis.__tetracube.snapshot().controls.some((c) => c.id === 'trade:unequip'),
  );
  assert.equal((await snap(p)).equipped['主题'], 'dawn');
  await photo(p, 'equipped-detail');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await ready(p);
  await wait(p, () => globalThis.__tetracube.snapshot().equipped['主题'] === 'dawn');
  assert.equal((await snap(p)).balance, 30);
  await photo(p, 'equipped');
  await press(p, 'wheel');
  await press(p, 'draw');
  await idle(p);
  await delay(p, 3300);
  await photo(p, 'draw');
  await press(p, 'page:history');
  await photo(p, 'history');
  console.log('Score verification, rankings, rewards, purchase, equip, reload and draw verified');
}

await suite(async (open) => {
  for (const name of runs) {
    const players = [];
    try {
      for (let i = 0; i < (name === 'relay' ? 4 : name === 'club' ? 3 : 2); i++) {
        const [w, h] = [
          [390, 844],
          [640, 360],
          [320, 640],
          [844, 390],
        ][i];
        const p = await open(w, h);
        players.push(p);
        await ready(p);
      }
      await { pair, race, relay, club }[name](players);
    } catch (e) {
      await together(players, async (p, i) => {
        const s = await snap(p);
        if (!s) return;
        console.log(
          'Error',
          name,
          i,
          s.page,
          JSON.stringify(s.room),
          s.game?.active?.pos,
          s.onTarget,
          s.controls.map((c) => c.id + (c.disabled ? '*' : '')).join(' '),
        );
        await photo(p, 'error-' + name + '-' + i, 0);
      });
      throw e;
    } finally {
      await together(players, (p) => p.context().close());
    }
  }
});
assert.deepEqual(defects, []);
