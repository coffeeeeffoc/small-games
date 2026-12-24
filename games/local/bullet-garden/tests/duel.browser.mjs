import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { harness, output, tap, snapshot } from './cocos-harness.mjs';
import { readTicket } from '../src/contest.mjs';

const h = await harness(),
  report = { checks: [], errors: h.errors };
const go = async (p, ...ids) => {
  for (const id of ids) await tap(p, id);
};
const waitScreen = async (p, screen) => {
  await p.waitForFunction(
    (screen) => {
      const s = window.__bulletGarden.snapshot();
      return s.screen === screen && !s.storage.pending && s.buttons.length > 0;
    },
    screen,
    { timeout: 95000 },
  );
  return snapshot(p);
};
const shot = async (p, id) => p.screenshot({ path: path.join(output, id + '-390x844.png') });

try {
  const first = await h.open(),
    a = first.page;
  const old = (await snapshot(a)).profile;
  await go(a, 'contest', 'mode:letter', 'course:1', 'launch', 'pause');
  const paused = await snapshot(a);
  assert(!paused.buttons.some((b) => b.id.startsWith('ad:')));
  await a.waitForTimeout(400);
  assert.equal((await snapshot(a)).state.time, paused.state.time);
  await go(a, 'resume');
  const sender = await waitScreen(a, 'verdict');
  const code = sender.contest.result.ticket;
  assert.equal(readTicket(code).level, 'wetland');
  assert.deepEqual(sender.profile, old);
  await shot(a, 'letter-result');
  await first.close();
  const second = await h.open(),
    b = second.page;
  assert.notEqual((await snapshot(b)).profile.journal.number, old.journal.number);
  await go(b, 'contest', 'mode:letter', 'receive');
  for (const digit of code) await tap(b, 'number:' + digit);
  await shot(b, 'ticket-valid');
  await go(b, 'accept');
  const received = await waitScreen(b, 'verdict');
  assert.equal(received.state.levelId, 'wetland');
  assert.equal(received.contest.result.ticket, code);
  assert.deepEqual(received.contest.result.a, sender.contest.result.a);
  await shot(b, 'ticket-result');
  report.checks.push(
    'Two independent saves, transmitted ticket, identical fixed-step control and result',
  );
  await go(b, 'quit-contest', 'mode:pass', 'launch');
  const hand = await waitScreen(b, 'handoff');
  assert(hand.contest.first);
  await shot(b, 'handoff');
  await go(b, 'handoff');
  const pair = await waitScreen(b, 'verdict');
  assert.equal(pair.contest.result.verdict, 0);
  assert.equal(pair.profile.coins, 0);
  assert(!pair.profile.settledRuns.length);
  await shot(b, 'pass-result');
  report.checks.push('Two local players, explicit handoff, fair draw, no campaign reward');
  await go(b, 'quit-contest', 'mode:ai', 'tier:2', 'launch');
  const duel = await waitScreen(b, 'verdict');
  assert(duel.contest.result.b.kills > 0);
  assert.equal(duel.profile.journal.duels, 1);
  await shot(b, 'verdict');
  await go(b, 'quit-contest', 'mode:daily', 'launch');
  const daily = await waitScreen(b, 'verdict');
  assert.equal(daily.contest.result.best, true);
  await shot(b, 'daily-result');
  await b.reload();
  await b.waitForFunction(() => window.__bulletGarden?.snapshot().art.ready);
  const saved = await snapshot(b);
  assert.deepEqual(saved.profile, daily.profile);
  assert.equal(saved.profile.journal.duels, 1);
  assert.equal(saved.profile.journal.daily.kills, daily.state.kills);
  report.checks.push('AI and daily complete, best saved and loaded, permanent economy unchanged');
  await second.close();
  assert.deepEqual(h.errors, []);
  report.passed = true;
} finally {
  await h.close();
  await writeFile(path.join(output, 'duel-check.json'), JSON.stringify(report, null, 2));
}
