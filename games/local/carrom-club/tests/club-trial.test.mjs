import assert from 'node:assert/strict';
import test from 'node:test';
import { GOODS, MAX_PAID_SPINS, SPIN_HISTORY_LIMIT, clubDay, newWallet, ownsGood, transact, wheelPrizes } from '../src/club-wallet.mjs';
import { trialDrawPool, trialWallet, transactTrial } from '../src/club-trial.mjs';

const now = Date.UTC(2026, 11, 14);

test('试玩可独立切换全部装备，真实持有、金币、有效期和当前装备保持不变', () => {
  const account = {
    ...newWallet(), balance: 3, owned: ['sea-glass', 'tea-stickers'],
    equipped: { 主题色: 'sea-glass' }, expires: { 'tea-stickers': now - 1 },
  };
  const original = structuredClone(account);
  const trial = trialWallet(account, now);
  assert.deepEqual(trial.equipped, account.equipped);
  for (const item of GOODS) {
    assert.equal(ownsGood(trial, item.id, now), true);
    if (['表情', '回复'].includes(item.slot)) continue;
    transactTrial(trial, 'equip', item.id, now);
    assert.equal(trial.equipped[item.slot], item.id);
  }
  const combination = { ...trial.equipped };
  for (const slot of ['主题色', '主题风格', '转场']) {
    transactTrial(trial, 'unequip', combination[slot], now);
    delete combination[slot];
    assert.deepEqual(trial.equipped, combination);
  }
  assert.equal(trial.balance, 0);
  assert.deepEqual(account, original);
  assert.equal(transact(account, 'equip', 'slide'), '请先购入这件装扮');
  assert.equal(ownsGood(account, 'tea-stickers', now), false);
});

test('零金币可直接试玩两种转盘，不受真实次数限制，也能抽到藏品', () => {
  const account = { ...newWallet(), lastDraw: clubDay(new Date(now)), paidSpins: MAX_PAID_SPINS };
  const original = structuredClone(account);
  const trial = trialWallet(account, now);
  const count = SPIN_HISTORY_LIMIT + 1;
  for (let i = 0; i < count; i++) {
    const { prize } = transactTrial(trial, 'drawPaid', '', now, () => 0);
    assert.equal(prize.coins, 5);
  }
  assert.equal(trial.balance, count * 5);
  const expires = { ...trial.expires };
  assert.deepEqual(trialDrawPool(trial).owned, []);
  const pool = wheelPrizes(trialDrawPool(trial), now).at(-1).pool;
  for (let i = 0; i < 2; i++) {
    const randoms = [0.999, (pool.findIndex(item => item.id === 'tea-stickers') + 0.5) / pool.length];
    const { prize } = transactTrial(trial, 'draw', '', now, () => randoms.shift());
    assert.equal(prize.id, 'tea-stickers');
  }
  assert.equal(trial.lastDraw, clubDay(new Date(now)));
  assert.deepEqual(trial.expires, expires);
  assert.equal(trial.recentDraws.length, SPIN_HISTORY_LIMIT);
  transactTrial(trial, 'sign', '', now);
  assert.equal(trial.balance, count * 5 + 30);
  assert.deepEqual(account, original);
});
