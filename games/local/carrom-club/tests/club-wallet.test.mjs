import test from 'node:test';
import { createClubCommunity } from '../src/community.mjs';
import assert from 'node:assert/strict';
import { newWallet, transact, GOODS, ownsGood, equippedGoods, wheelPrizes, MAX_PAID_SPINS, SPIN_COST } from '../src/club-wallet.mjs';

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
    transact(w, 'draw', '', date, () => .95);
    transact(w, 'draw', '', date, () => 0);
    assert.equal(w.owned.length, i + 1);
  }
  const cash = w.balance;
  transact(w, 'buy', 'jade');
  assert.equal(w.equipped['棋子'], 'jade');
  assert.equal(w.balance, cash);
  transact(w, 'buy', 'jade');
  assert.equal(w.equipped['棋子'], undefined);
  transact(w, 'draw', '', '2027-01-01', () => .95);
  assert.equal(w.balance, cash + 60);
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

test('a seven-day pack expires at its boundary and renewal charges once', () => {
  const wallet = { ...newWallet(), balance: 60 };
  const start = 1_800_000_000_000;
  const buy = (at) => transact(wallet, 'buy', 'tea-stickers', clubDayForTest, Math.random, at);
  const clubDayForTest = '2026-12-10';
  buy(start);
  const end = start + 7 * 86400000;
  assert.equal(wallet.balance, 35);
  assert.equal(ownsGood(wallet, 'tea-stickers', end - 1), true);
  assert.deepEqual(equippedGoods(wallet, end), {});
  buy(end);
  assert.equal(wallet.balance, 10);
  assert.deepEqual(wallet.owned, ['tea-stickers']);
  assert.equal(ownsGood(wallet, 'tea-stickers', end + 1), true);
  assert.equal(equippedGoods(wallet, end + 1)['表情'], 'tea-stickers');
});

test('preview purchase, equip and take-off are independent and safe to repeat', () => {
  const wallet = { ...newWallet(), balance: 100 };
  for (const action of ['purchase', 'purchase']) transact(wallet, action, 'seaglass');
  assert.equal(wallet.balance, 15);
  assert.deepEqual(wallet.equipped, {});
  for (const action of ['equip', 'equip']) transact(wallet, action, 'seaglass');
  assert.equal(wallet.equipped['棋桌'], 'seaglass');
  for (const action of ['unequip', 'unequip']) transact(wallet, action, 'seaglass');
  assert.deepEqual(wallet.equipped, {});
  assert.equal(wallet.balance, 15);
});

test('displayed odds, daily free draw, confirmed coin cost and limit agree', () => {
  const day='2026-12-13';
  const prizes=wheelPrizes(newWallet(),0);
  assert.equal(prizes.length,8);
  const counts=prizes.map(()=>0);
  for(let i=0;i<100;i++){
    const w=newWallet();
    transact(w,'draw','',day,()=> (i+.5)/100);
    counts[w.lastPrize.index]++;
  }
  assert.deepEqual(counts,prizes.map(p=>p.percent));
  const w={...newWallet(),balance:200};
  const roll=(type,d=day)=>transact(w,type,'',d,()=>0);
  roll('drawPaid');assert.equal(w.balance,200);
  roll('draw');roll('draw');assert.equal(w.balance,205);
  for(let i=0;i<MAX_PAID_SPINS+1;i++)roll('drawPaid');
  assert.equal(w.balance,205-MAX_PAID_SPINS*(SPIN_COST-5));
  roll('draw','2026-12-14');assert.equal(w.paidSpins,0);
  w.balance=SPIN_COST-1;roll('drawPaid','2026-12-14');
  assert.equal(w.balance,SPIN_COST-1);assert.equal(w.paidSpins,0);
});

test('a lost spin receipt retries on the same day, but expires at Shanghai midnight', async () => {
  const requests = [];
  const host = {
    __installCompetition() {},
    __competition: {
      async request(path, init) {
        requests.push(JSON.parse(init.body).requestId);
        throw new Error('lost receipt');
      },
    },
  };
  const data = new Map();
  const storage = { getItem: k => data.get(k), setItem: (k, v) => data.set(k, v) };
  const midnight = Date.parse('2026-12-13T16:00:00Z');
  for (const at of [midnight - 1000, midnight - 1, midnight]) {
    const club = createClubCommunity({ host, storage });
    await assert.rejects(club.wallet('drawPaid', '', at), /lost receipt/);
  }
  assert.equal(requests[0], requests[1]);
  assert.notEqual(requests[1], requests[2]);
});
