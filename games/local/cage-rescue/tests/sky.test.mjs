import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGame,
  FIXED_STEP,
  guidePath,
  stepGame,
  launchBall,
  boltTarget,
  fireBolt,
  LEVELS,
  newRush,
  RUSH_TICKS,
  rushClock,
  rushCompare,
  rushStep,
  setPaused,
} from '../src/core.mjs';
import { Race, pack } from '../src/race.mjs';
import { identityCache, nativeArchive, Logbook } from '../src/archive.mjs';
import { RescueApp } from '../src/app.mjs';
import { dayAt, goods } from '../src/club.mjs';
import {
  countRescueGame,
  rescueWeek,
  newWallet,
  transact,
  wheelPrizes,
  equippedGoods,
} from '../wallet.mjs';

const tick = (s, n = 1) => {
  for (let t = 0; t < n; t++) stepGame(s, FIXED_STEP);
};
test('the dotted guide predicts the actual first impact on all 30 routes without mutation', () => {
  for (let i = 0; i < LEVELS.length; i++)
    for (const angle of [-0.87, undefined, 0, 0.43, 1.02]) {
      const s = createGame(i),
        begin = structuredClone(s);
      const path = guidePath(s, angle);
      assert.deepEqual(s, begin);
      assert(path.length >= 2);
      assert(launchBall(s, angle));
      for (let f = 0; f < 365; f++) {
        tick(s);
        if (s.events.length) break;
      }
      assert.deepEqual(path[1], { x: s.ball.x, y: s.ball.y }, s.levelId);
    }
});
test('a bolt is a single charged recall with a forecast target, armor pierce and one new parachutist', () => {
  const s = createGame(0);
  s.energy = 100;
  assert.equal(fireBolt(s), false);
  assert(launchBall(s, 0.16));
  const c = boltTarget(s);
  assert.equal(c.x + c.w * 0.5, 195);
  c.hp = c.maxHp = 3;
  s.ball.y = 648;
  s.ball.vy = 320;
  setPaused(s);
  assert(!fireBolt(s));
  setPaused(s, false);
  assert(fireBolt(s));
  assert(!fireBolt(s));
  assert.equal(s.ball.x, s.paddle.x);
  assert(s.ball.vy < 0);
  assert.equal(s.energy, 0);
  assert.equal(s.strikes, 1);
  for (let i = 0; i < 225 && c.hp; i++) tick(s);
  assert.equal(c.hp, 0);
  assert.equal(s.people.filter((p) => p.id === c.person).length, 1);
  assert(s.score >= 180);
  assert(s.energy >= 57);
  assert(s.ball.vy < 0);
  s.cages.forEach((c) => (c.hp = 0));
  s.energy = 100;
  assert(!fireBolt(s));
  assert.equal(s.energy, 100);
});
test('a closed bulkhead reflects the bolt and a centered catch builds more energy', () => {
  const s = createGame(0);
  s.barriers = [{ id: 'test', x: 130, y: 505, w: 140, h: 12, open: false, material: 'steel' }];
  s.energy = 100;
  launchBall(s);
  fireBolt(s);
  tick(s, 47);
  assert(s.ball.vy > 0);
  assert.equal(s.people.length, 0);
  const bounced = (offset) => {
    const s = createGame(0);
    launchBall(s);
    Object.assign(s.ball, { x: s.paddle.x + offset, y: 615, vx: 0, vy: 340 });
    tick(s);
    return s;
  };
  assert(bounced(0).energy > bounced(38).energy);
  assert.equal(bounced(0).events.find((e) => e.type === 'bounce').center, true);
});
test('RLE controls never coalesce a bolt into a held command or exceed the packet bounds', () => {
  assert.deepEqual(
    pack(2, [{ x: 105 }, { x: 105 }, { x: 105, bolt: true }, { x: 105 }, { x: 201 }]),
    {
      start: 2,
      frames: [
        { ticks: 2, x: 105 },
        { ticks: 2, x: 105, bolt: true },
        { ticks: 1, x: 201 },
      ],
    },
  );
  assert.equal(pack(0, Array(260).fill({ x: 35 })).frames[0].ticks, 240);
  assert.equal(
    pack(
      0,
      Array.from({ length: 300 }, (_, i) => ({ x: i })),
    ).frames.length,
    120,
  );
});
test('sprint and mechanism courses share the countdown, fixed duration and exact replay across both players', () => {
  assert.equal(rushClock(2999), 0);
  assert.equal(rushClock(4000), 120);
  assert.equal(rushClock(65000), RUSH_TICKS);
  for (const mode of ['sprint', 'split']) {
    const d = new Race({ seed: 175, mode, handoff: true });
    const reference = newRush(175, mode);
    d.tick(3, 195, () => {});
    assert.equal(d.game.raceTick, 0);
    for (let i = 0; i < 60; i++) {
      const x = [121, 332, 195, 63][i % 4],
        bolt = i % 3 === 0;
      d.nextBolt = bolt;
      d.tick(1, x, () => {});
      for (let n = 0; n < 120; n++) rushStep(reference, { targetX: x, bolt: bolt && !n });
    }
    assert.deepEqual(d.game, reference);
    assert.equal(d.remaining, 0);
    assert.equal(rushCompare(reference, d.game), 0);
    assert.equal(reference.phase, 'won');
    assert.equal(reference.raceTick, 7200);
    const before = structuredClone(reference);
    rushStep(reference, { targetX: 0 });
    assert.deepEqual(reference, before);
    assert(rushCompare(reference, { ...reference, withdrawn: true, score: 999999 }) > 0);
  }
});
test('a reconnect replays only unacknowledged local controls, drops stale snapshots and bounds prediction', () => {
  const s = newRush(13),
    rival = newRush(13);
  const room = {
    version: 'sky-rescue-1',
    code: 'AB',
    mode: 'sprint',
    status: 'playing',
    seq: 0,
    serverNow: 4000,
    startedAt: 1000,
    you: 0,
    state: { seed: 13, lanes: [s, rival] },
  };
  const race = new Race({ room }, 4000);
  race.tick(1, 315, () => {}, 5000);
  const predicted = structuredClone(race.game);
  for (let i = 0; i < 72; i++) rushStep(s, { targetX: 315 });
  assert(race.receive({ ...room, seq: 1, serverNow: 5000 }, 5010));
  assert.equal(race.pending.length, 48);
  assert.equal(race.ack, 72);
  assert.deepEqual(race.game, predicted);
  assert(!race.receive(room));
  assert(!race.receive({ ...room, code: 'AC' }));
  race.tick(3, 175, () => {}, 8400);
  assert.equal(race.pending.length, 240);
  assert.equal(s.raceTick, 72);
});
test('Shanghai sign-in and bonuses reset on the correct dates, repeat claims are free of side effects', () => {
  assert.equal(dayAt(Date.parse('2026-12-20T15:59:59Z')), '2026-12-20');
  assert.equal(dayAt(Date.parse('2026-12-20T16:00:00Z')), '2026-12-21');
  const w = newWallet(),
    day = '2026-12-20',
    reward = (a, d = day) => transact(w, a, '', d, () => 0, 0, goods);
  assert.equal(rescueWeek(day), '2026-12-14');
  for (let i = 0; i < 4; i++) countRescueGame(w, day);
  reward('weekly');
  assert.equal(w.balance, 0);
  countRescueGame(w, day);
  for (const a of ['daily', 'sign', 'weekly']) {
    reward(a);
    reward(a);
  }
  assert.equal(w.balance, 105);
  countRescueGame(w, '2026-12-21');
  assert.equal(w.weekPlays, 1);
  reward('weekly', '2026-12-21');
  reward('daily', '2026-12-21');
  assert.equal(w.balance, 120);
});
test('theme goods, real draw weights, paid limit, player choice and seven-day sticker rental', () => {
  const w = newWallet(),
    day = '2026-12-21',
    now = Date.parse(day);
  assert.equal(goods.filter((g) => g.slot === '主题').length, 6);
  assert.equal(
    wheelPrizes(w, now, goods).reduce((sum, g) => sum + g.percent, 0),
    100,
  );
  const buy = (action, id = '') => transact(w, action, id, day, () => 0, now, goods);
  w.balance = 200;
  buy('draw');
  buy('draw');
  for (let i = 0; i < 4; i++) buy('drawPaid');
  assert.equal(w.recentDraws.length, 4);
  assert.equal(w.balance, 130);
  buy('purchase', 'tea-stickers');
  assert.equal(equippedGoods(w, now, goods).表情, undefined);
  buy('equip', 'tea-stickers');
  assert.equal(equippedGoods(w, now, goods).表情, 'tea-stickers');
  assert.equal(equippedGoods(w, now + 7 * 86400000, goods).表情, undefined);
});

const storage = () => {
  const rows = new Map();
  return nativeArchive({
    getStorageSync: (k) => structuredClone(rows.get(k)),
    setStorageSync: (k, v) => rows.set(k, structuredClone(v)),
  });
};
test('one-time migration, owner separation, conflicts and replacing an identity require the expected revision', async () => {
  const db = storage();
  const legacy = {
    version: 1,
    completed: { 'rescue-01': { rescued: 4, lives: 2, seconds: 15 } },
    theme: 'mint',
  };
  const [a, b] = [1, 2].map(() => new Logbook({ storage: db, legacy }, () => {}));
  await a.open('a', true);
  await b.open('a', true);
  assert.equal(a.data.progress.completed['rescue-01'].rescued, 4);
  a.data.settings.guide = false;
  await a.save();
  b.data.name = '冲突';
  await b.save();
  assert(b.warned);
  await b.open('b', true);
  assert.deepEqual(b.data.progress.completed, {});
  await b.open('a');
  assert.equal(b.data.settings.guide, false);
  assert.notEqual(b.data.name, '冲突');
  const session = identityCache(db);
  assert.equal(session.getItem('user'), null);
  assert(await session.compareAndSet('user', null, 'a'));
  assert(!(await session.compareAndSet('user', null, 'b')));
  assert.equal(session.getItem('user'), 'a');
});
const testApp = () =>
  new RescueApp({
    ctx: {},
    art: {},
    audio: { play() {}, unlock() {}, music() {}, dispose() {} },
    storage: storage(),
  });
test('offline play keeps a recoverable room; terminal replies release stale rooms without losing solo progress', async () => {
  for (const code of ['INVITATION_NOT_FOUND', 'GAME_DISABLED', 'ROOM_NOT_FOUND', 'NOT_A_MEMBER']) {
    const app = testApp();
    await app.init();
    app.club.online = true;
    app.club.ready = false;
    app.data.room = 'A123456789BC';
    app.data.progress.endlessBest = 15;
    await app.start(0);
    assert.equal(app.game.phase, 'ready');
    assert.equal(app.data.room, 'A123456789BC');
    app.home();
    app.club.ready = true;
    app.rooms.api = {
      async getRoom() {
        throw { code };
      },
    };
    await app.rooms.restore();
    assert.equal(app.rooms.blocked, false);
    assert.equal(app.data.room, '');
    assert.equal(app.data.progress.endlessBest, 15);
    await app.dispose();
  }
});
test('a slow poll cannot swallow ready, regress to waiting, or reopen a room after leave', async () => {
  const app = testApp();
  await app.init();
  let release;
  const room = {
    code: 'A123456789BC',
    game: 'cage-rescue',
    version: 'sky-rescue-1',
    you: 0,
    players: [{ id: 'a' }],
    status: 'waiting',
    serverNow: 1,
  };
  app.club.owner = 'a';
  app.club.ready = true;
  app.rooms.api = {
    getRoom: () =>
      new Promise((ok) => {
        release = ok;
      }),
    roomAction: async ({ operation }) =>
      operation === 'ready' ? { ...room, serverNow: 2, players: [{ id: 'a', ready: true }] } : {},
  };
  app.rooms.accept(room);
  app.rooms.next = 0;
  app.rooms.tick();
  await app.rooms.op('ready', { ready: true });
  assert.equal(app.rooms.room.players[0].ready, true);
  await app.rooms.op('leave');
  release(room);
  await Promise.resolve();
  assert.equal(app.rooms.blocked, false);
  assert.equal(app.screen, 'home');
  await app.dispose();
});
test('two contacts can steer and fire once, with no stranded pointer on pause or cancelled release', async () => {
  const a = testApp();
  await a.init();
  await a.start();
  a.u.buttons = [
    { role: 'slider', x: 9, y: 762, w: 298, h: 74, id: 'paddle-control', act() {} },
    { id: 'launch', x: 309, y: 765, w: 61, h: 60, act: () => a.launch() },
  ];
  a.pointerDown(1, 158, 781);
  a.pointerDown(2, 341, 789);
  a.pointerUp(2, 341, 789, true);
  assert.equal(a.game.phase, 'ready');
  a.pointerDown(3, 341, 789);
  a.pointerUp(3, 341, 789);
  assert.equal(a.game.phase, 'playing');
  assert.equal(a.pointer.id, 1);
  a.pointerMove(1, 250, 781);
  a.tick(0.1);
  assert(a.game.paddle.x > 255);
  a.pause();
  assert.equal(a.pointer, null);
  assert.equal(a.secondary, null);
  await a.dispose();
});
test('a second handoff flight uses the same route without changing player one; the difficulty tabs retain their context', async () => {
  const app = testApp();
  await app.init();
  app.open('versus');
  app.open('practice', { handoff: true, tab: 1 });
  app.startRace({ mode: 'split', handoff: true, seed: 329 });
  for (let i = 0; i < 630; i++) app.tick(0.1);
  app.tick(0.01);
  assert.equal(app.screen, 'handoff');
  const first = app.game,
    before = structuredClone(first);
  app.startRace({ handoff: true, first, seed: app.duel.seed, mode: app.duel.mode });
  assert.equal(app.duel.seed, 329);
  assert.equal(app.game.raceTick, 0);
  for (let i = 0; i < 631; i++) app.tick(0.1);
  assert.deepEqual(first, before);
  assert.equal(app.raceVerdict, 0);
  app.exitGame();
  assert.equal(app.screen, 'practice');
  assert.equal(app.view.tab, 1);
  await app.dispose();
});
