import test from 'node:test';
import assert from 'node:assert/strict';
import { newWallet, transact, GOODS } from '../src/club-wallet.mjs';

test('daily gifts and cosmetics never change competitive parameters', () => {
  const w = newWallet(),
    day = '2026-12-06';
  transact(w, 'sign', '', day);
  transact(w, 'sign', '', day);
  assert.equal(w.balance, 30);
  transact(w, 'buy', 'jade');
  assert.deepEqual(w.owned, []);
  assert.equal(w.balance, 30);
  for (let i = 0; i < GOODS.length; i++) {
    const date = '2026-12-' + (10 + i);
    transact(w, 'draw', '', date, () => 0);
    transact(w, 'draw', '', date, () => 0);
    assert.equal(w.owned.length, i + 1);
  }
  const cash = w.balance;
  transact(w, 'buy', 'jade');
  assert.equal(w.equipped['棋子'], 'jade');
  assert.equal(w.balance, cash);
  transact(w, 'buy', 'jade');
  assert.equal(w.equipped['棋子'], undefined);
  transact(w, 'draw', '', '2026-12-21');
  assert.equal(w.balance, cash + 15);
});
test('a completed table awards once even after many results or duplicate ad receipts', () => {
  const w = newWallet();
  transact(w, 'bonus', 'table0');
  assert.equal(w.balance, 0);
  for (let i = 0; i < 100; i++) transact(w, 'finish', 'table' + i);
  transact(w, 'finish', 'table0');
  assert.equal(w.games, 100);
  assert.equal(w.balance, 1000);
  transact(w, 'bonus', 'table0');
  transact(w, 'bonus', 'table0');
  assert.equal(w.balance, 1010);
});
