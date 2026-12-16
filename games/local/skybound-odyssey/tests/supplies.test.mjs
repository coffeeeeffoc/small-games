import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createSupplies } from '../src/supplies.mjs';
import { freshWallet } from '../src/progression.mjs';
import { advanceTicks, newRun } from '../src/flight.mjs';
import { invitationFromSearch } from '../src/invites.mjs';

test('a missed takeoff is different from a premature jump or low energy', () => {
  const idle = newRun('snowline', 1049),
    early = newRun('snowline', 1049),
    short = newRun('snowline', 1049);
  adv(idle, 0);
  adv(early, 65);
  adv(short, 77, true);
  function adv(r, at, low = false) {
    while (r.d < at) advanceTicks(r, {}, 1);
    if (low) {
      r.energy = 1;
      r.rest = 1;
    }
    advanceTicks(r, { jump: !!at }, 600);
    assert.equal(r.status, 'failed');
    assert.ok(r.d < 100);
  }
  assert.match(idle.reason, /坠入云隙/);
  assert.match(early.reason, /起跳太早/);
  assert.match(short.reason, /能量不足/);
});
test('only clean room and route invitation subjects route to a preview', () => {
  const qs = '?game=skybound-odyssey&room=112233445566';
  assert.deepEqual(invitationFromSearch(qs + '&password=0000&token=secret'), {
    room: '112233445566',
  });
  for (const suffix of ['&room=112233445566', '&game=other', '&route=dream', '&room='])
    assert.equal(invitationFromSearch(qs + suffix), null);
});
function harness() {
  const prefs = { wallet: freshWallet() };
  let run = { gain: {} },
    resolve,
    visible = true;
  const port = {
    available: true,
    offer: () =>
      new Promise((r) => {
        resolve = (status) => r({ status });
      }),
  };
  const box = createSupplies({
    prefs,
    trip: {},
    save: async () => true,
    current: () => run,
    visible: () => visible,
    port: () => port,
  });
  return {
    box,
    port,
    prefs,
    play: () => box.watch(run),
    complete: (status) => resolve(status),
    newRun: () => (run = { gain: {} }),
    visible: (v) => {
      visible = v;
    },
    run,
  };
}
test('cancel, stale, hidden and overlapping ad callbacks never grant a second time', async () => {
  const h = harness(),
    { box, prefs, port, run } = h;
  assert.ok(box.available(run));
  assert.ok(!box.available({ ...run, practice: true }) && !box.available({ ...run, race: {} }));
  port.available = false;
  assert.ok(!box.available(run));
  port.available = true;
  const dismiss = h.play();
  h.complete('dismissed');
  await dismiss;
  const stale = h.play();
  h.newRun();
  h.complete('completed');
  await stale;
  const failed = h.play();
  h.complete('failed');
  await failed;
  const pending = h.play();
  assert.equal(await h.play(), '');
  h.visible(false);
  h.complete('completed');
  await Promise.resolve();
  assert.equal(prefs.wallet.balance, 60);
  h.visible(true);
  box.show();
  await pending;
  assert.equal(prefs.wallet.balance, 80);
  assert.equal(await h.play(), '');
  for (let i = 0; i < 2; i++) {
    h.newRun();
    const p = h.play();
    h.complete('completed');
    await p;
  }
  assert.equal(prefs.wallet.balance, 120);
  assert.equal(prefs.wallet.fragments['spring-0'], 3);
  assert.ok(!box.available(h.newRun()));
  const again = harness(),
    last = again.play();
  again.box.dispose();
  again.complete('completed');
  await last;
  assert.equal(again.prefs.wallet.balance, 60);
});

test('server deadline and confirmed refusals cannot be shown as unprocessed video receipts', async () => {
  let now = 1000,
    count = 0;
  const club = {
    wallet: freshWallet(),
    now: () => now,
    order() {
      throw Object.assign(Error('补给已截止'), { code: 'REWARD_EXPIRED' });
    },
  };
  const run = { attempt: { runId: 'a' }, gain: { bonusUntil: 901000 } };
  const port = {
    available: true,
    async offer() {
      count++;
      return { status: 'completed' };
    },
  };
  const box = createSupplies({
    port: () => port,
    trip: { club },
    current: () => run,
    visible: () => true,
  });
  assert.equal(box.available(run), true);
  now = 841001;
  assert.equal(await box.watch(run), '');
  assert.equal(count, 0);
  now = 1111;
  assert.match(await box.watch(run), /截止/);
  assert.equal(box.available(run), false);
  assert.equal(count, 1);
});
