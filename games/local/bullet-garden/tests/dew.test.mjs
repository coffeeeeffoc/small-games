import test from 'node:test';
import assert from 'node:assert/strict';
import { createProfile, purchaseUpgrade } from '../src/progression.mjs';
import { GardenLesson, LESSONS } from '../src/lesson.mjs';
import { GardenSession } from '../src/session.mjs';
import {
  dayIndex,
  dayLabel,
  refresh,
  tasks,
  claim,
  record,
  spin,
  PRIZES,
  purchaseGood,
  equip,
  nickname,
  createJournal,
  DEFAULTS,
} from '../src/journal.mjs';
import {
  Contest,
  COURSES,
  ROUND_FRAMES,
  compare,
  courseForDay,
  makeRound,
  ticketFor,
  readTicket,
} from '../src/contest.mjs';

const now = Date.parse('2026-12-20T15:59:59.000Z'),
  day = dayIndex(now);
const json = (x) => JSON.parse(JSON.stringify(x));
const again = (p) => createProfile(json(p));
const request = (p, price = 0) => ({ index: p.journal.spins, day: p.journal.day.index, price });
const run = (overrides = {}) => ({
  levelId: 'ruins',
  phase: 'won',
  stats: { plantsGrown: 2, damageTaken: 0 },
  player: { hp: 100, maxHp: 100 },
  kills: 15,
  time: 62.342,
  ...overrides,
});

test('v1 progress, unclaimed milestones and local ownership survive migration', () => {
  const p = createProfile({
    coins: 100,
    completed: ['ruins', 'meadow'],
    xp: 155,
    upgrades: { armor: 1 },
    selectedLevelId: 'meadow',
  });
  assert.equal(nickname(p.journal), '晨露园丁');
  assert.deepEqual(p.journal.equipped, DEFAULTS);
  assert.equal(claim(p, 'first', now), 40);
  assert.equal(p.coins, 140);
  assert.equal(claim(again(p), 'first', now), false);
  assert.deepEqual(again(p), p);
  assert.equal(p.upgrades.armor, 1);
  assert.equal(p.selectedLevelId, 'meadow');
});

test('invalid ownership, wrong category, corrupt claims and currency are rejected', () => {
  const j = createJournal({
    owned: ['not-an-item', 'ocean', 'ocean'],
    equipped: { portrait: 'moon', trail: 'ground', scene: 'ocean' },
    name: [-1, {}],
    history: [{}, { prize: 999 }],
    day: { claimed: ['sign', null, 'sign', {}] },
    daily: { kills: NaN },
  });
  assert.deepEqual(j.equipped, DEFAULTS);
  assert.equal(j.owned.length, 4);
  assert.equal(j.history.length, 0);
  assert.deepEqual(j.day.claimed, ['sign']);
  assert.equal(j.daily.kills, 0);
  assert.doesNotThrow(() => createJournal(null));
  assert.equal(createProfile({ coins: Infinity }).coins, 0);
});

test('Beijing midnight resets free turns and daily best once, Monday starts a new week', () => {
  const p = createProfile();
  assert.equal(dayLabel(day), '12-20');
  assert.equal(claim(p, 'sign', now), 30);
  assert.equal(claim(p, 'sign', now), false);
  assert.equal(claim(p, 'bogus', now), false);
  record(p, run(), false, now);
  assert.equal(claim(p, 'kills', now), 20);
  assert.equal(claim(p, 'wins', now), 25);
  assert.equal(p.journal.week.wins, 1);
  p.journal.daily = { kills: 9 };
  spin(p, request(p), now, () => 0);
  assert.equal(claim(p, 'sign', now + 1000), 30);
  assert.equal(p.journal.spins, 0);
  assert.equal(p.journal.daily, null);
  assert.equal(p.journal.week.wins, 0);
  assert.equal(p.journal.all.wins, 1);
  assert.equal(claim(p, 'sign', now), false);
  assert.equal(claim(p, 'kills', now + 1000), false);
  assert.equal(p.journal.history.length, 1);
});

test('weekly tasks survive daily rollover and claim at most once', () => {
  const p = createProfile();
  for (let i = 1; i <= 5; i++) record(p, run(), false, now + i * 86400000);
  assert.equal(claim(p, 'weekly', now + 5 * 86400000), 90);
  assert.equal(claim(p, 'garden', now + 5 * 86400000), 60);
  assert.equal(tasks(again(p), now + 6 * 86400000).find((t) => t.id === 'weekly').available, false);
  assert.equal(p.journal.week.plants, 10);
});

test('spin validates price, funds, displayed day, duplicate request and daily cap', () => {
  const p = createProfile();
  refresh(p.journal, now);
  const first = request(p);
  assert.equal(
    spin(p, first, now, () => 1),
    false,
  );
  assert.equal(spin(p, first, now, () => 0).prize, 10);
  assert.equal(spin(p, first, now), false);
  assert.equal(spin(p, request(p, 25), now), false);
  p.coins = 100;
  assert.equal(spin(p, request(p), now), false);
  const second = request(p, 25);
  assert.equal(spin(p, second, now, () => 0.99999).prize, 80);
  assert.equal(spin(p, second, now), false);
  assert.equal(p.coins, 155);
  assert.equal(spin(p, request(p, 25), now, () => 0.5).prize, 10);
  assert.equal(spin(p, request(p, 25), now), false);
  assert.equal(p.journal.spins, 3);
  assert.equal(spin(p, second, now + 1000), false);
  assert.equal(p.journal.spins, 0);
  assert.equal(again(p).journal.history.length, 3);
  assert.deepEqual(
    PRIZES.slice().sort((a, b) => a - b),
    [10, 10, 10, 10, 20, 20, 40, 80],
  );
});

test('cosmetic purchase, equip and permanent upgrades use one balance without resetting either', () => {
  const p = createProfile({ coins: 215 });
  assert(!equip(p, 'rose'));
  assert(!purchaseGood(p, '__proto__'));
  assert(purchaseGood(p, 'moon'));
  assert(!purchaseGood(p, 'moon'));
  assert(!purchaseGood(p, 'rose'));
  assert(purchaseGood(p, 'ocean'));
  assert(equip(p, 'moon') && equip(p, 'ocean'));
  assert(purchaseUpgrade(p, 'attack').ok);
  assert.equal(p.coins, 0);
  assert.equal(p.upgrades.attack, 1);
  assert.deepEqual(p, again(p));
  assert(equip(p, 'ground'));
  assert.equal(p.journal.equipped.scene, 'ground');
});

test('only accepted settlements update stats and unassisted victories update bests', () => {
  const p = createProfile();
  assert.equal(record(p, run(), false, now).stars, 3);
  assert.equal(record(p, run({ stats: { plantsGrown: 1, damageTaken: 10 } }), false, now).stars, 2);
  assert.equal(record(p, run({ player: { hp: 55, maxHp: 100 } }), false, now).stars, 1);
  record(p, run({ time: 10, kills: 40 }), true, now);
  record(p, run({ time: 30, kills: 30, phase: 'lost' }), false, now);
  assert.deepEqual(p.journal.best.ruins, { stars: 3, time: 62342, hp: 100, kills: 15 });
  const s = new GardenSession();
  s.begin('ruins', { dev: true });
  s.state.phase = 'won';
  s.finish();
  assert.equal(s.profile.journal.all.games, 0);
  s.begin('ruins');
  s.state.phase = 'won';
  s.finish();
  s.finish();
  assert.equal(s.profile.journal.all.games, 1);
  assert.equal(s.profile.journal.all.wins, 1);
  const fresh = new GardenSession({ profile: s.profile });
  fresh.begin('ruins');
  fresh.state.phase = 'lost';
  fresh.finish();
  assert.equal(fresh.profile.journal.all.games, 2);
  assert.equal(fresh.profile.journal.all.wins, 1);
});

const idle = { moveX: 0, moveY: 0 };
function play(c, dt = 1 / 30) {
  for (let i = 0; i <= ROUND_FRAMES + 1; i++) {
    const next = c.tick(dt, idle);
    if (next) return next;
  }
  throw Error('Round did not terminate');
}
test('trainer plays a complete independent round and never earns campaign progression', () => {
  for (const level of COURSES) {
    const c = new Contest('ai', level, 2, now);
    assert.notEqual(c.player, c.rival);
    assert.equal(c.player.initialSeed, c.rival.initialSeed);
    assert.deepEqual(c.player.skillSlots, c.rival.skillSlots);
    assert.equal(play(c), 'verdict');
    assert(c.rival.frame <= ROUND_FRAMES);
    assert(c.rival.stats.skillCasts > 0);
    assert(c.rival.kills > 0);
    const p = createProfile();
    assert(c.save(p, now));
    assert(!c.save(p, now));
    assert.equal(p.journal.duels, 1);
    assert.equal(p.coins, 0);
    assert.deepEqual(p.completed, []);
  }
});

test('same-device handoff cannot advance before confirmation, seeds and equipment are identical', () => {
  const c = new Contest('pass', 'meadow', 1, now),
    initial = json(c.player.skillSlots);
  assert(!c.next());
  assert.equal(play(c), 'handoff');
  const seed = c.player.initialSeed;
  const saved = json(c.first);
  c.tick(0.1, idle);
  assert.deepEqual(c.first, saved);
  assert(c.next());
  assert(!c.next());
  assert.equal(c.player.initialSeed, seed);
  assert.deepEqual(c.player.skillSlots, initial);
  assert.equal(c.player.frame, 0);
  assert.equal(play(c, 1 / 60), 'verdict');
  assert.equal(c.result.verdict, 0);
  assert.deepEqual(c.result.a, c.result.b);
  assert(!c.next());
});

test('daily course is fixed across local accounts and refuses to write yesterday into today', () => {
  const a = new Contest('daily', 'wetland', 1, now),
    b = new Contest('daily', 'meadow', 2, now + 100);
  assert.equal(a.level, b.level);
  assert.equal(a.seed, b.seed);
  assert.notDeepEqual(courseForDay(day), courseForDay(day + 1));
  assert.equal(play(a, 1 / 60), 'verdict');
  assert.equal(play(b, 0.1), 'verdict');
  assert.deepEqual(a.result, b.result);
  const p = createProfile();
  a.save(p, now);
  assert(a.result.best);
  assert.deepEqual(p.journal.daily, a.result.a);
  b.save(p, now + 1000);
  assert.equal(p.journal.daily, null);
  assert(!b.result.best);
  assert.throws(() => makeRound('bogus', 1));
});

test('score prioritizes kills, survival and health, ties are not counted as victories', () => {
  const a = { kills: 4, time: 28000, hp: 50 };
  assert.equal(compare(a, { kills: 3, time: 30000, hp: 100 }), 1);
  assert.equal(compare(a, { ...a, time: 28001, hp: 1 }), -1);
  assert.equal(compare(a, { ...a, hp: 49 }), 1);
  assert.equal(compare(a, a), 0);
});

test('contest pause/blur and handoff cannot trigger rewards or advance either player', async () => {
  let saves = 0;
  const s = new GardenSession({ adAvailable: () => true, save: () => saves++ });
  s.challenge('ai', 'meadow', 1);
  s.tick(0.1, idle);
  const t = s.state.frame;
  s.state.player.hp = 40;
  s.suspend();
  s.tick(0.1, idle);
  s.show();
  assert.equal(s.screen, 'paused');
  assert.equal(s.contest.rival.frame, t);
  assert.equal(s.state.frame, t);
  assert.equal((await s.reward('supply')).status, 'unavailable');
  assert(!s.finish());
  s.resume();
  for (let i = 0; i < 320; i++) s.tick(0.1, idle);
  assert.equal(s.screen, 'verdict');
  assert.equal(saves, 1);
  s.home();
  assert.equal(s.contest, null);
  s.challenge('pass', 'wetland', 0);
  for (let i = 0; i < 320; i++) s.tick(0.1, idle);
  assert.equal(s.screen, 'handoff');
  s.handoff();
  assert.equal(s.state.frame, 0);
  assert.equal(saves, 1);
});

test('flower tickets expose only the course, arena seed and claimed target, and reject mistyped digits', () => {
  for (const level of COURSES) {
    const a = new Contest('letter', level, 0, 7654321);
    assert.equal(play(a), 'verdict');
    const value = a.result.ticket;
    assert.match(value, /^[0-9]{8}$/);
    assert.deepEqual(readTicket(value), { level, seed: a.seed, kills: a.player.kills });
    for (let i = 0; i < value.length; i++) {
      const typo = value.slice(0, i) + String((Number(value[i]) + 1) % 10) + value.slice(i + 1);
      assert.equal(readTicket(typo), null);
    }
    const b = new Contest('letter', 'meadow', 2, now, value);
    assert.equal(play(b, 0.1), 'verdict');
    assert.equal(b.result.ticket, value);
    assert.deepEqual(b.result.a, a.result.a);
    const p = createProfile();
    assert(!b.save(p));
    assert.equal(p.coins, 0);
    assert.equal(p.journal.duels, 0);
  }
  assert.equal(ticketFor('meadow', 111, 100), '');
  assert.equal(ticketFor('bogus', 111, 10), '');
  assert.equal(readTicket('1234'), null);
  const s = new GardenSession();
  s.challenge('letter', 'meadow', 1, 'abcdefgh');
  assert.equal(s.screen, 'home');
  s.challenge('letter', 'meadow', 1, ticketFor('wetland', 0, 0));
  assert.equal(s.state.levelId, 'wetland');
});

test('Seven rehearsal examples apply actual movement, cooldown or skill mechanics and reset cleanly', () => {
  assert.equal(LESSONS.length, 7);
  for (const [i, kind] of LESSONS.entries()) {
    const lesson = new GardenLesson(i);
    const initial = lesson.state;
    assert(!initial.dev);
    const origin = initial.player.x;
    for (let n = 0; n < 170; n++) lesson.tick(1 / 60);
    if (kind === 'walk') assert(initial.stats.shots && initial.player.x > origin);
    else if (kind === 'dash') assert(initial.player.x > origin && initial.player.dashCooldown > 0);
    else assert.equal(initial.stats.skillCasts, 1);
    for (let n = 0; n < 80; n++) lesson.tick(1 / 60);
    assert.equal(lesson.mode, 'ready');
    assert.notStrictEqual(initial, lesson.state);
    assert.equal(lesson.state.time, 0);
    const target = lesson.target;
    assert(lesson.act(target));
    assert(!lesson.act(target));
    for (let n = 0; n < 200; n++) lesson.tick(1 / 60, { x: 0, y: 1 });
    assert.equal(lesson.mode, 'done');
    assert(!lesson.act(target));
    lesson.restart(true);
    assert.equal(lesson.state.kills, 0);
    assert.equal(lesson.state.stats.skillCasts, 0);
  }
});
