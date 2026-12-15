import assert from 'node:assert/strict';
import { LEVELS } from '../assets/scripts/core/campaign.js';
import { arenaStart, solution, START_MS } from '../assets/scripts/core/arena.js';
import { rotateCells } from '../assets/scripts/core/engine.js';
import { suite, press, phase, snap, capture, delay, wait, base } from './orbit-browser-kit.mjs';

// These scenarios only tap visible controls. In particular no run, wallet, or
// match state is written by the driver.
assert(!process.env.TETRACUBE_QA_URL, 'Use the unconnected web-mobile build');
const selected = (process.env.ORBIT_LOCAL || 'solo,bot,pass,dev,tablet,links').split(',');
const tap = async (p, ...ids) => {
  for (const id of ids) await press(p, id);
};
const screen = async (p, name, ms = 260) =>
  assert.deepEqual(await capture(p, 'local-' + name, ms), []);
const settled = (p) => wait(p, () => !globalThis.__tetracube.snapshot().animating);
const finish = (p) => wait(p, () => globalThis.__tetracube.snapshot().page === 'result');
const unlocked = (p) => wait(p, () => !globalThis.__tetracube.snapshot().busy);
const dropReady = (p) =>
  wait(p, () =>
    globalThis.__tetracube.snapshot().controls.some((c) => c.id === 'drop' && !c.disabled),
  );
const nudge = async (p, axis, sign) => {
  if ((await snap(p)).drawer !== 'nudge') await press(p, 'nudge-open');
  await press(p, 'nudge-' + axis + (sign > 0 ? '-p' : '-m'));
};
async function campaign(p) {
  await tap(p, 'levels', 'level-space-01');
  for (const lvl of LEVELS) {
    await phase(p, 'playing');
    assert.equal((await snap(p)).levelId, lvl.id);
    for (let i = 0; i < lvl.layers; i++) {
      await settled(p);
      for (const plane of lvl.turns) await press(p, 'rotate-' + plane + '-plus');
      const piece = (await snap(p)).game.active;
      for (const axis of [0, 1]) {
        const diff =
          Math.min(...lvl.target.map((c) => c[axis])) -
          piece.pos[axis] -
          Math.min(...piece.cells.map((c) => c[axis]));
        for (let k = 0; k < Math.abs(diff); k++) await nudge(p, axis, diff);
      }
      await wait(p, () => globalThis.__tetracube.snapshot().onTarget, undefined, 1800);
      if (i === 0 && [6, 13, 16, 18].includes(lvl.index + 1)) await screen(p, lvl.id);
      await press(p, 'drop');
    }
    await finish(p);
    const result = await snap(p);
    assert.equal(result.runStatus, 'won', lvl.id);
    assert.equal(result.progress[lvl.id].stars, 3, lvl.id);
    if (lvl.index === 17) await screen(p, 'all-clear');
    await press(p, lvl.index === 17 ? 'home-result' : 'next-level');
  }
  await phase(p, 'home');
  assert.equal(Object.keys((await snap(p)).progress).length, 18);
  console.log('18 three-star clears via the real rotation, nudge and drop controls');
}
async function guide(p) {
  await tap(p, 'help', 'help-next');
  const s = await snap(p);
  for (const plane of ['XY', 'XZ', 'YZ']) {
    await press(p, 'rotate-' + plane + '-plus');
    assert.deepEqual((await snap(p)).demo, rotateCells(s.demo, plane));
    if (plane === 'XZ') await screen(p, 'guide-turn', 45);
    await press(p, 'reverse');
    await press(p, 'rotate-' + plane + '-minus');
    assert.deepEqual((await snap(p)).demo, s.demo);
    await press(p, 'reverse');
  }
  assert.deepEqual((await snap(p)).game, s.game);
  await tap(p, 'back-help', 'settings');
  assert.equal((await snap(p)).guide, 'settings');
  await press(p, 'tip');
  await tap(p, 'back', 'settings');
  assert.equal((await snap(p)).guide, '');
  await press(p, 'reset-hints');
  const notification = await snap(p);
  assert.ok(notification.toast);
  assert.ok(!notification.controls.find((c) => c.id === 'tip'));
  await screen(p, 'tip-notice');
  await press(p, 'dismiss-notice');
  assert.ok((await snap(p)).controls.find((c) => c.id === 'tip'));
  await tap(p, 'back', 'settings');
  assert.equal((await snap(p)).guide, 'settings');
  await tap(p, 'motion', 'back');
  await p.reload();
  await phase(p, 'home');
  await delay(p);
  assert.equal((await snap(p)).settings.reducedMotion, true);
  await tap(p, 'settings', 'motion', 'back');
  console.log('Interactive rotation guide, dismissal, reset, reduced motion and storage checked');
}
async function purchase(p, n, id) {
  await tap(p, 'goods:' + n, 'preview');
  await screen(p, 'try-' + id, 500);
  await tap(p, 'confirm:purchase', 'trade:purchase');
  await unlocked(p);
  assert.ok((await snap(p)).owned.includes(id));
  await press(p, 'hub-back');
}
async function wallet(p) {
  await tap(p, 'profile', 'daily', 'sign', 'daily-claim', 'task:first');
  await unlocked(p);
  const start = (await snap(p)).balance;
  assert.ok(start >= 135);
  await tap(p, 'hub-back', 'hub-back', 'shop');
  for (const [i, id] of ['pulse', 'swap', 'slow'].entries()) await purchase(p, i, id);
  await purchase(p, 4, 'dawn');
  await tap(p, 'goods:4', 'trade:equip');
  await unlocked(p);
  assert.equal((await snap(p)).equipped['主题'], 'dawn');
  await screen(p, 'theme');
  await tap(p, 'hub-back', 'hub-back', 'start');
  await phase(p, 'playing');
  const old = (await snap(p)).game.active.id;
  await tap(p, 'more-open', 'supply:swap');
  assert.notEqual((await snap(p)).game.active.id, old);
  await tap(p, 'more-open', 'supply:slow');
  const slow = (await snap(p)).slow;
  assert.ok(slow > 1200 && slow <= 1440);
  await tap(p, 'drop');
  await settled(p);
  const size = (await snap(p)).game.board.length;
  await tap(p, 'more-open', 'supply:pulse');
  await settled(p);
  const assisted = await snap(p);
  assert.ok(assisted.game.board.length < size);
  assert.ok(assisted.assisted);
  await screen(p, 'equipped');
  await tap(p, 'pause', 'home');
  await p.reload();
  await phase(p, 'home');
  await delay(p, 520);
  const saved = await snap(p);
  assert.equal(saved.balance, start - 105);
  assert.equal(saved.equipped['主题'], 'dawn');
  assert.ok(saved.assisted);
  assert.equal(Object.keys(saved.progress).length, 18);
  assert.deepEqual(saved.supplies, ['swap', 'slow', 'pulse']);
  assert.ok(saved.slow > 0 && saved.slow < slow);
  await tap(p, 'continue', 'more-open');
  const disabled = (await snap(p)).controls.filter((c) => c.id.startsWith('supply:'));
  assert.equal(disabled.length, 3);
  assert.ok(disabled.every((c) => c.disabled));
  await screen(p, 'supplies-used');
  await tap(p, 'pause', 'home', 'profile', 'daily', 'wheel', 'draw');
  await delay(p, 3350);
  await tap(p, 'confirm:spin');
  await screen(p, 'paid-confirm');
  await press(p, 'drawPaid');
  await delay(p, 3350);
  await tap(p, 'page:history');
  await screen(p, 'paid-history');
  console.log(
    'Earned',
    start,
    'coins, previewed and bought three supplies + theme, persisted usage, free + paid spins',
  );
}
async function runStars(p, mode, player = 1) {
  await phase(p, 'playing');
  await wait(p, () => globalThis.__tetracube.snapshot().room.ms >= 2700);
  for (let k = 0; k < 5; k++) {
    const r = (await snap(p)).room;
    assert.equal(r.stars[0], k);
    if (mode === 'relay' && k % 2 === 1) {
      assert.equal(r.role, 'wait');
      assert.ok((await snap(p)).controls.find((c) => c.id === 'drop')?.disabled);
      if (k === 1) await screen(p, 'relay-handoff');
    } else {
      await dropReady(p);
      const state = arenaStart(r.seed, mode);
      state.lanes[0].stars = k;
      state.lanes[0].active = null;
      const commands = solution(state, 0);
      if (mode === 'pair') {
        assert.equal(r.role, k % 2 ? 'rotate' : 'move');
        if (r.role === 'move')
          await delay(p, 600 + commands.filter((c) => c.action === 'rotate').length * 450);
      }
      for (const a of commands) {
        if (mode === 'pair' && a.action !== 'drop' && a.action !== r.role) continue;
        if (a.action === 'move') await nudge(p, a.axis, a.direction);
        else if (a.action === 'rotate') await press(p, 'rotate-' + a.plane + '-plus');
        else {
          await wait(p, () => globalThis.__tetracube.snapshot().onTarget, undefined, 4500);
          if (mode === 'pair' && k < 2) await screen(p, 'pair-' + r.role);
          await press(p, 'drop');
        }
      }
    }
    await wait(p, (k) => globalThis.__tetracube.snapshot().room.stars[0] === k + 1, k, 9500);
  }
  if (mode === 'race' && player === 1) await phase(p, 'pass');
  else await finish(p);
}
async function localBattle(p) {
  await tap(p, 'battle', 'difficulty', 'mode:pair', 'local-bot');
  await runStars(p, 'pair');
  assert.equal((await snap(p)).room.harmony, 5);
  await screen(p, 'pair-score');
  await tap(p, 'quit', 'mode:relay', 'difficulty', 'local-bot');
  await runStars(p, 'relay');
  assert.equal((await snap(p)).room.winner, 0);
  await screen(p, 'relay-score');
  console.log('Won local co-op and relay with computer teammates');
}
async function handOff(p) {
  await tap(p, 'battle', 'local-pass');
  const initial = (await snap(p)).room;
  await runStars(p, 'race', 1);
  const time = (await snap(p)).room.ms;
  await screen(p, 'pass');
  assert.equal((await snap(p)).room.ms, time);
  await press(p, 'pass-next');
  const second = (await snap(p)).room;
  assert.equal(second.seed, initial.seed);
  assert.ok(second.ms < START_MS);
  assert.equal(second.stars[0], 0);
  await runStars(p, 'race', 2);
  assert.deepEqual((await snap(p)).room.stars, [5, 5]);
  await screen(p, 'pass-score');
  console.log('Hand-off, independent clocks and same-seed tiebreak checked');
}
async function dev(p) {
  assert.ok((await snap(p)).dev);
  await tap(p, 'start', 'drop');
  await settled(p);
  await tap(p, 'pause', 'home');
  const formal = await snap(p);
  await tap(p, 'settings', 'dev:panel');
  await screen(p, 'dev');
  await tap(
    p,
    'dev:style',
    'dev:speed',
    'dev:select',
    'chapter-next',
    'chapter-next',
    'level-space-18',
  );
  await phase(p, 'playing');
  assert.ok((await snap(p)).practice);
  await screen(p, 'trial');
  await tap(p, 'pause', 'home');
  const after = await snap(p);
  assert.equal(after.practice, false);
  assert.deepEqual(after.game, formal.game);
  assert.equal(after.balance, formal.balance);
  assert.deepEqual(after.progress, formal.progress);
  assert.deepEqual(after.equipped, formal.equipped);
  console.log('Temporary chapter bypass, outfit and speed discarded on return home');
}
async function tablet(p) {
  await p.setViewportSize({ width: 1280, height: 800 });
  await wait(p, () => globalThis.__tetracube.snapshot().viewport.width === 1280);
  await screen(p, 'tablet-home');
  await tap(p, 'levels', 'level-space-01', 'drop');
  await finish(p);
  await press(p, 'next-level');
  await screen(p, 'tablet-pad');
  for (const [axis, view] of [
    [0, 'top'],
    [1, 'side'],
  ]) {
    await tap(p, 'view-open', 'view-' + view, 'view-open');
    const start = await snap(p);
    assert.equal(start.drawer, '');
    assert.equal(start.controls.filter((c) => /^nudge-[01]/.test(c.id)).length, 4);
    await press(p, 'nudge-' + axis + '-p');
    const end = await snap(p);
    assert.equal(end.game.active.pos[axis], start.game.active.pos[axis] + 1);
    await screen(p, 'pad-' + view);
  }
  assert.ok((await snap(p)).onTarget);
  await tap(p, 'view-open', 'view-iso', 'view-open');
  await screen(p, 'pad-gold');
  await press(p, 'drop');
  await finish(p);
  assert.equal((await snap(p)).progress['space-02'].stars, 3);
  console.log(
    'Tablet controls moved by the requested world axis in two camera views, landed and cleared',
  );
}
async function links(p) {
  async function go(q, page) {
    await p.goto(base + '?' + q, { waitUntil: 'domcontentloaded' });
    await phase(p, page);
    await delay(p, 360);
    assert.equal((await snap(p)).page, page, q);
  }
  for (const query of [
    'game=other&room=111122223333',
    'room=111122223333&level=1',
    'level=4&level=3',
    'game=tetracube&level=19',
    'level=2.0',
  ])
    await go(query, 'home');
  await go('game=tetracube&level=18', 'invite-level');
  await screen(p, 'locked-level');
  assert.ok(!(await snap(p)).controls.some((c) => c.id === 'level-space-18'));
  await go('game=tetracube&level=1&token=hidden', 'invite-level');
  await tap(p, 'level-space-01', 'drop');
  await finish(p);
  await press(p, 'share-level');
  assert.equal(
    new URL(await p.evaluate(() => globalThis.__qaInvite.url)).search,
    '?game=tetracube&level=1',
  );
  console.log(
    'Invitation routes refused foreign, duplicated or locked challenges; sharing kept only public data',
  );
}
await suite(async (open) => {
  for (const test of selected) {
    const p = await open(390, 844, { url: base + (test === 'dev' ? '?dev=1' : '') });
    try {
      if (test === 'solo') {
        await guide(p);
        await campaign(p);
        await wallet(p);
      } else if (test === 'bot') await localBattle(p);
      else if (test === 'pass') await handOff(p);
      else if (test === 'dev') await dev(p);
      else if (test === 'tablet') await tablet(p);
      else if (test === 'links') await links(p);
      else throw Error('Unknown scenario');
    } catch (error) {
      await capture(p, 'failure-' + test);
      console.log(
        'Failed',
        test,
        (await snap(p)).controls.map((c) => c.id + (c.disabled ? '*' : '')),
      );
      throw error;
    } finally {
      await p.context().close();
    }
  }
});
