import test from 'node:test';
import { createClubCommunity } from '../src/community.mjs';
import assert from 'node:assert/strict';
import { gameGoods, newWallet, transact, GOODS, ownsGood, equippedGoods, wheelPrizes, MAX_PAID_SPINS, SPIN_COST } from '../src/club-wallet.mjs';

test('daily gifts and cosmetics never change competitive parameters', () => {
  const w = newWallet(),
    day = '2026-12-06';
  transact(w, 'sign', '', day);
  transact(w, 'sign', '', day);
  assert.equal(w.balance, 30);
  transact(w, 'buy', 'jade');
  assert.deepEqual(w.owned, []);
  assert.equal(w.balance, 30);
  const pool=wheelPrizes(w, Date.now())[7].pool;
  assert.equal(pool.length, GOODS.filter(g => g.slot !== '转场').length);
  for (let i = 0; i < pool.length; i++) {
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
test('color and full theme are independent permanent items and can be restored separately', () => {
  const w = { ...newWallet(), balance: 300 };
  for (const id of ['sea-glass', 'starlight', 'sakura']) {
    transact(w, 'purchase', id);
    assert.ok(ownsGood(w, id));
    assert.ok(!Object.values(equippedGoods(w)).includes(id));
    transact(w, 'equip', id);
  }
  assert.deepEqual(equippedGoods(w), { 主题色: 'sakura', 主题风格: 'starlight' });
  transact(w, 'purchase', 'sakura');
  transact(w, 'equip', 'bamboo');
  assert.equal(w.balance, 125);
  assert.equal(w.equipped['主题风格'], 'starlight');
  transact(w, 'unequip', 'sakura');
  assert.deepEqual(equippedGoods(w), { 主题风格: 'starlight' });
  transact(w, 'unequip', 'starlight');
  assert.deepEqual(equippedGoods(w), {});
});
test('paid transitions require ownership, switch independently and cannot be won', () => {
  const w = { ...newWallet(), balance: 180 };
  transact(w, 'equip', 'instant');
  assert.deepEqual(equippedGoods(w), {});
  const pool = wheelPrizes(w, Date.now())[7].pool;
  for (const item of GOODS.filter(g => g.slot === '转场')) {
    assert.ok(!pool.includes(item));
    transact(w, 'purchase', item.id);
    transact(w, 'equip', item.id);
    assert.equal(equippedGoods(w)['转场'], item.id);
  }
  assert.equal(w.balance, 0);
  transact(w, 'equip', 'instant');
  assert.equal(equippedGoods(w)['转场'], 'instant');
  transact(w, 'unequip', 'instant');
  assert.deepEqual(equippedGoods(w), {});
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

test('displayed odds, daily free draw, coin cost and limit agree', () => {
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
  assert.deepEqual(w.recentDraws.map(r => r.paid), [false, true, true, true, false]);
});

test('old wallets retain the latest eight awards, including the last unowned item and its replacement', () => {
  const w = { ...newWallet(), balance: 300, owned: GOODS.slice(1).map(g => g.id), expires: { 'tea-stickers': 1 } };
  delete w.recentDraws;
  const roll = (day, action = 'draw') => transact(w, action, '', day, () => .99, 0);
  roll('2026-12-01');
  roll('2026-12-01', 'drawPaid');
  assert.deepEqual(w.recentDraws, [
    { day: '2026-12-01', paid: true, coins: 60, id: '' },
    { day: '2026-12-01', paid: false, coins: 0, id: GOODS[0].id },
  ]);
  for (let d = 2; d <= 9; d++) roll('2026-12-0' + d);
  assert.equal(w.recentDraws.length, 8);
  assert.equal(w.recentDraws[0].day, '2026-12-09');
  assert.equal(w.recentDraws.at(-1).day, '2026-12-02');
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

test('Null Range video uses identical tickets without spending the free or paid spins', () => {
  const day='2026-12-26', next='2026-12-27', goods=gameGoods('vibeJam-myself-nullrange');
  for(let ticket=0;ticket<100;ticket++) {
    const w=newWallet(), free=newWallet(), paid=newWallet();
    const act=(w,a,date=day,requestDay=date)=>transact(w,a,requestDay,date,()=>ticket/100,123,goods);
    paid.lastDraw=day;paid.balance=SPIN_COST;paid.paidSpins=2;
    act(free,'draw');act(paid,'drawPaid');act(w,'drawVideo');
    assert.deepEqual(w.lastPrize,free.lastPrize);
    assert.deepEqual(w.lastPrize,paid.lastPrize);
    assert.equal(w.balance,free.balance);
    assert.equal(w.lastDraw,'');
    const first=structuredClone(w);
    act(w,'drawVideo');act(w,'drawVideo',next,day);
    assert.deepEqual(w,first);
    act(w,'draw');assert.equal(w.lastDraw,day);
    act(paid,'drawVideo');assert.equal(paid.paidSpins,3);
    act(w,'drawVideo',next);assert.equal(w.lastVideoDraw,next);
  }
});
