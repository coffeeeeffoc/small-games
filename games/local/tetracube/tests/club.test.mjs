import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as wallet from '../../carrom-club/src/club-wallet.mjs';
import { OrbitClub } from '../assets/scripts/core/club.js';

const store = () => {
  const map = new Map();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, value),
    async flush() {},
  };
};
const events = { receipt() {} };
test('replaying a challenge counts toward progress but pays the clear bonus only once', async () => {
  const c = new OrbitClub(null, store(), wallet, events);
  for (const attempt of ['a', 'a', 'b', 'c'])
    await c.grant('finish', 'level-space-01', null, attempt);
  assert.equal(c.wallet.games, 3);
  assert.equal(c.wallet.balance, 10);
  await c.grant('daily');
  await c.grant('daily');
  assert.equal(c.wallet.balance, 25);
});
test('mail tabs keep unrelated invitations, gifts and direct letters unread', () => {
  const c = new OrbitClub({}, store(), wallet, events);
  c.online = true;
  c.owner = 'me';
  c.lobby.inbox = [
    { id: '5', recipientId: 'me' },
    { id: '4', recipientId: 'me', roomCode: 'AB0123456789' },
  ];
  c.lobby.announcements = [{ id: 'ad' }, { id: 'gift', compensation: {} }];
  for (const kind of ['mail', 'bonus', 'inbox', 'invite']) {
    assert.ok(c.unread);
    assert.ok(c.unreadTab(kind));
    c.readMail(kind);
    assert.equal(c.unreadTab(kind), false);
  }
  assert.equal(c.unread, false);
});
test('local save never pretends to be a signed-in account or grants on a failed commit', async () => {
  const storage = store();
  const c = new OrbitClub(null, storage, wallet, events);
  assert.equal(c.catalog.length, 17);
  await c.grant('sign');
  await c.grant('sign');
  await c.grant('purchase', 'swap');
  assert.equal(c.wallet.balance, 15);
  await c.grant('equip', 'swap');
  assert.deepEqual(c.equipped, {});
  await c.grant('finish', 'run-a');
  await c.grant('finish', 'run-a');
  await c.grant('task', 'first');
  await c.grant('daily');
  assert.equal(c.wallet.balance, 60);
  const other = new OrbitClub(null, storage, wallet, events);
  assert.ok(other.owns('swap'));
  assert.equal(other.wallet.games, 1);
  storage.flush = async () => {
    throw Error('insufficient quota');
  };
  await assert.rejects(other.grant('purchase', 'slow'), { code: 'NO_STORAGE' });
  assert.equal(other.wallet.balance, 60);
  assert.ok(!other.owns('slow'));
  await assert.rejects(c.ensure(), { code: 'OFFLINE' });
});
test('the original owner recovers a single server receipt after a lost response', async () => {
  const storage = store();
  let owner = 'user-a';
  const writes = [];
  const api = {
    session: async () => ({ playerId: owner }),
    async club(op, input, expected) {
      assert.equal(expected, owner);
      if (op === 'lobby') return { me: { id: owner } };
      const w = wallet.newWallet();
      if (!input) return { wallet: w };
      writes.push(input);
      if (writes.length === 1) throw Error('socket');
      w.balance = 30;
      return { wallet: w, message: '+30' };
    },
  };
  const c = new OrbitClub(api, storage, wallet, events);
  await c.connect();
  assert.equal(c.catalog.length, 18);
  c.mark('bag');
  c.remember('AB0000000000');
  const first = c.grant('sign');
  await assert.rejects(c.grant('sign'), { code: 'BUSY' });
  await assert.rejects(first);
  assert.ok(c.debt);
  await assert.rejects(c.grant('draw'), { code: 'CHECK_BALANCE' });
  owner = 'user-b';
  await c.connect();
  assert.equal(c.wallet.balance, 0);
  assert.equal(c.guide.bag, undefined);
  assert.equal(c.recover, '');
  assert.equal(writes.length, 1);
  owner = 'user-a';
  const again = new OrbitClub(api, storage, wallet, events);
  await again.connect();
  assert.equal(again.guide.bag, true);
  assert.equal(again.recover, 'AB0000000000');
  assert.equal(again.wallet.balance, 30);
  assert.equal(again.debt, false);
  assert.deepEqual(writes[0], writes[1]);
});
test('draw history, sticker expiry, gear slots and replacement rewards', async () => {
  const w = wallet.newWallet(),
    catalog = wallet.gameGoods('tetracube');
  const now = 100000;
  const action = (a, k) => wallet.transact(w, a, k, '2026-12-15', () => 0, now, catalog);
  w.balance = 500;
  action('draw');
  for (let i = 0; i < 5; i++) action('drawPaid');
  assert.equal(w.recentDraws.length, 4);
  for (const g of ['prism', 'sunset', 'dusk', 'sea-glass', 'tea-stickers']) {
    action('purchase', g);
    action('equip', g);
  }
  assert.equal(w.equipped['皮肤'], 'sunset');
  assert.equal(w.equipped['主题'], 'dusk');
  assert.equal(w.equipped['主题色'], 'sea-glass');
  assert.equal(wallet.ownsGood(w, 'tea-stickers', now + 7 * 86400000, catalog), false);
  w.owned = catalog.map((g) => g.id);
  const odds = wallet.wheelPrizes(w, now, catalog);
  assert.equal(odds.at(-1).coins, 60);
  assert.equal(
    odds.reduce((n, o) => n + o.percent, 0),
    100,
  );
});
