import assert from 'node:assert/strict';
import path from 'node:path';
import { chromium } from '@playwright/test';
import { createOwnedRuntime } from './h5-taptap-runtime.mjs';
import { serveGame, pilotPage } from './sortie-browser.mjs';
const games = ['ashfall-front', 'vibeJam-myself-nullrange'];
async function exercise(fixture, game) {
  const browser = await chromium.launch({ headless: true, args: ['--enable-unsafe-swiftshader'] });
  const server = await serveGame(game, { api: fixture.descriptor.api });
  const dir = path.resolve('outputs/sortie/network', game);
  try {
    const open = (who) =>
      pilotPage(browser, game, server.url, path.join(dir, who), { connected: true });
    async function select(p, prefix, target) {
      const choice = (s) => s.controls.find((c) => c.id.startsWith(prefix));
      await p.wait((s) => choice(s) && !s.operations.notice.includes('同步'));
      await p.tap(choice(await p.read()).id, target);
    }
    const a = await open('one');
    await a.snap('home');
    await a.tap('station', 'station');
    await a.tap('page:orders', 'orders');
    await a.tap('trade:sign');
    await a.wait((s) => s.operations.balance === 30);
    await a.tap('back', 'station');
    await a.tap('back', 'home');
    await a.tap('online', 'online');
    await a.snap('connected');
    const b = await open('two');
    await b.tap('online', 'online');
    await a.tap('page:friends', 'friends');
    await select(a, 'person:', 'peer');
    await a.tap('friend:request');
    await a.wait((s) => s.controls.some((c) => c.id === 'friend:withdraw'));
    await b.tap('page:friends', 'friends');
    await b.tap('tab:2');
    await select(b, 'person:', 'peer');
    await b.tap('friend:accept');
    await b.wait((s) => s.controls.some((c) => c.id === 'friend:remove'));
    await b.snap('friends');
    for (const p of [a, b]) {
      await p.tap('back', 'friends');
      await p.tap('back', 'online');
    }
    await a.tap('room:create', 'room');
    const code = (await a.read()).operations.room.code;
    await b.tap('page:rooms', 'rooms');
    await b.wait((s) => s.controls.some((c) => c.id === 'room:join:' + code));
    await b.snap('public');
    await b.tap('back', 'online');
    await a.tap('page:friends', 'friends');
    await a.tap('tab:1');
    await select(a, 'person:', 'peer');
    await a.snap('invite');
    await a.tap('invite');
    await a.wait((s) => s.operations.notice === '约战已送达', 5000);
    await a.tap('back', 'friends');
    await a.tap('back', 'room');
    await b.tap('page:mail', 'mail');
    await b.tap('tab:1');
    await select(b, 'letter:', 'detail');
    await b.snap('invitation');
    await b.tap('room:join:' + code, 'room');
    await a.wait((s) => s.operations.room?.ready?.length === 2);
    await a.snap('lobby');
    await a.tap('room:ready');
    await b.tap('room:ready');
    for (const p of [a, b]) {
      await p.wait((s) => s.operations?.tick > 1);
      await p.snap('match');
    }
    const tick = (await a.read()).operations.tick;
    await a.page.reload();
    await a.wait((s) => s?.operations?.connected && (s.ready || s.world?.ready), 45000);
    await a.tap('online', 'online');
    await a.tap('room:recover', 'playing');
    await a.wait((s) => s.operations.tick > tick && s.operations.room?.code === code);
    assert.equal((await a.read()).operations.balance, 30);
    await a.snap('recovered');
    await a.tap('pause', 'pause-match');
    await a.tap('leave', 'confirm');
    await a.tap('confirm');
    await b.wait((s) => s.operations?.page === 'duel-end');
    await b.snap('won');
    console.log('result', game, (await b.read()).operations.outcome);
    assert.equal((await b.read()).operations.outcome, '作战胜利');
    await b.tap('page:ranks', 'ranks');
    for (let i = 0; i < 5; i++) {
      if (i) await b.tap('tab:' + i);
      await b.wait((s) => s.operations.tab === i && !s.operations.notice);
      await b.snap('rank-' + i);
    }
    await b.tap('back', 'duel-end');
    await b.tap('home', 'home');
    await b.tap('online', 'online');
    await b.tap('page:records', 'records');
    await b.tap('tab:1');
    await b.wait((s) => s.operations.tab === 1 && !s.operations.notice);
    await b.snap('history');
    await b.tap('back', 'online');
    for (const p of [a, b]) {
      assert.deepEqual(p.errors, []);
      assert.deepEqual(p.checks, []);
    }
    console.log(game, 'PASS authenticated multiplayer');
  } finally {
    await browser.close();
    server.close();
  }
}
let fixture;
try {
  fixture = await createOwnedRuntime({});
  for (const game of games) {
    if (process.argv[2] && process.argv[2] !== game) continue;
    try {
      await exercise(fixture, game);
    } catch (e) {
      console.error(
        game,
        e.message.slice(0, 400),
        e.stack
          ?.split('\n')
          .filter((l) => l.includes('sortie-'))
          .slice(0, 3),
      );
      process.exitCode = 1;
    }
  }
} catch (e) {
  if (e.fixtureEvidence)
    console.error('Fixture stage', e.fixtureEvidence.stage, e.fixtureEvidence.failure);
  console.error(e.message, e.stack?.split('\n').slice(1, 6).join('\n'));
  process.exitCode = 1;
} finally {
  await fixture?.close();
}
