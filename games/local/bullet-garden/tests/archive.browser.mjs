import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { harness, snapshot, tap, output } from './cocos-harness.mjs';

const h = await harness(),
  report = { checks: [], errors: h.errors };
const go = async (p, ...ids) => {
  for (const id of ids) await tap(p, id);
};
const ready = async (p) => {
  await p.waitForFunction(
    () =>
      window.__bulletGarden?.snapshot().art.ready &&
      !window.__bulletGarden.snapshot().storage.pending,
  );
  return snapshot(p);
};
const legacy = (p) =>
  p.evaluate(() =>
    ['profile.v1', 'settings.v1', 'sound'].map((k) => localStorage.getItem('bullet-garden.' + k)),
  );
const input = {
  xp: 450,
  coins: 220,
  upgrades: { attack: 2 },
  selectedLevelId: 'wetland',
  completed: ['ruins', 'meadow'],
  settledRuns: ['old-game'],
};
try {
  const first = await h.open({
    profile: input,
    sdk: () => localStorage.setItem('bullet-garden.sound', 'false'),
  });
  const a = first.page;
  const initial = await ready(a);
  assert.equal(initial.profile.selectedLevelId, input.selectedLevelId);
  assert.equal(initial.profile.coins, input.coins);
  assert.equal(initial.profile.upgrades.attack, 2);
  assert.deepEqual(initial.profile.settledRuns, input.settledRuns);
  assert.equal(initial.settings.sound, false);
  assert.equal(initial.storage.warning, '');
  const old = await legacy(a);
  assert.deepEqual(old, [JSON.stringify(input), null, 'false']);
  await go(
    a,
    'settings',
    'skip-hint',
    'setting:reduced',
    'setting:leftHanded',
    'back',
    'quests',
    'skip-hint',
    'back',
    'camp',
    'skip-hint',
    'back',
  );
  await a.reload();
  const restored = await ready(a);
  assert.equal(restored.profile.journal.number, initial.profile.journal.number);
  assert.equal(restored.settings.leftHanded, true);
  assert.equal(restored.settings.reduced, true);
  assert.equal(restored.settings.sound, false);
  assert(restored.guide.includes('camp'));
  await go(a, 'camp');
  assert(!(await snapshot(a)).buttons.some((b) => b.id === 'skip-hint'));
  await go(a, 'back', 'settings', 'reset-hints', 'back', 'camp');
  assert((await snapshot(a)).buttons.some((b) => b.id === 'skip-hint'));
  await go(a, 'back', 'quests', 'skip-hint', 'back');
  assert.deepEqual(await legacy(a), old);
  report.checks.push(
    'Legacy migration preserves the original keys, nickname id, upgrades, progress and settings. Dismissed help persists and can be restored.',
  );
  // Both windows have exactly the same initial view of the wallet.
  const b = await first.context.newPage();
  b.on('pageerror', (e) => h.errors.push(e.message));
  await b.goto(h.url);
  const other = await ready(b);
  assert.equal(other.profile.journal.number, initial.profile.journal.number);
  await a.bringToFront();
  await go(a, 'quests', 'claim:sign', 'back');
  const claimed = await ready(a);
  assert.equal(claimed.profile.coins, input.coins + 30);
  await b.bringToFront();
  await go(b, 'camp', 'buy:attack', 'grow');
  await b.waitForFunction(() => window.__bulletGarden.snapshot().storage.warning);
  const stale = await ready(b);
  assert.match(stale.storage.warning, /其他窗口/);
  await b.reload();
  const latest = await ready(b);
  assert.deepEqual(latest.profile, claimed.profile);
  await go(b, 'quests');
  assert(!(await snapshot(b)).buttons.some((b) => b.id === 'claim:sign' && !b.disabled));
  assert.deepEqual(await legacy(b), old);
  report.checks.push(
    'Stale tab cannot overwrite a new claim. Reload preserves the first transaction exactly once.',
  );
  await first.close();
  const shared = await h.open({ profile: input });
  const left = shared.page;
  await ready(left);
  const right = await shared.context.newPage();
  right.on('pageerror', (e) => h.errors.push(e.message));
  await right.goto(h.url);
  await ready(right);
  for (const page of [left, right]) {
    await page.bringToFront();
    await go(page, 'camp', 'skip-hint', 'back');
    assert.equal((await ready(page)).storage.warning, '');
  }
  for (const page of [left, right]) {
    await page.bringToFront();
    await go(page, 'settings', 'skip-hint');
    const data = await ready(page);
    assert.equal(data.storage.warning, '');
    assert(data.guide.includes('camp') && data.guide.includes('settings'));
  }
  await left.bringToFront();
  await go(left, 'setting:reduced', 'back');
  await ready(left);
  await right.bringToFront();
  await go(right, 'setting:leftHanded', 'back');
  assert.match((await ready(right)).storage.warning, /其他窗口已更新设置/);
  await go(right, 'quests', 'claim:sign', 'back');
  const afterClaim = await ready(right);
  assert.equal(afterClaim.profile.coins, input.coins + 30);
  await right.reload();
  const afterReload = await ready(right);
  assert.equal(afterReload.storage.warning, '');
  assert.deepEqual(afterReload.profile, afterClaim.profile);
  assert.equal(afterReload.settings.reduced, true);
  assert.equal(afterReload.settings.leftHanded, false);
  assert(afterReload.guide.includes('task-day'));
  report.checks.push(
    'Identical hint writes converge. A settings conflict cannot suppress a later wallet or guide save.',
  );
  await shared.close();
  const blocked = await h.open({
    profile: input,
    sdk: () => {
      Object.defineProperty(window, 'indexedDB', {
        get() {
          throw new DOMException('Blocked', 'SecurityError');
        },
      });
    },
  });
  const p = blocked.page;
  assert.match((await snapshot(p)).storage.warning, /内存/);
  await go(p, 'quests', 'claim:sign', 'back', 'start');
  const running = await snapshot(p);
  assert.equal(running.profile.coins, input.coins + 30);
  assert.equal(running.state.levelId, 'wetland');
  assert.equal(running.screen, 'playing');
  await p.reload();
  assert.equal((await ready(p)).profile.coins, input.coins);
  await blocked.close();
  report.checks.push(
    'Blocked IndexedDB clearly degrades to a playable, volatile session and leaves legacy save untouched.',
  );
  assert.deepEqual(h.errors, []);
  report.passed = true;
} finally {
  await h.close();
  await writeFile(path.join(output, 'archive-check.json'), JSON.stringify(report, null, 2));
}
