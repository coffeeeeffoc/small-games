import { GOODS, SPIN_COST, clubDay, equippedGoods, newWallet, transact } from './club-wallet.mjs';

// This wallet lives only in the running developer session. Never hand it to ClubSave or the API.
export function trialWallet(source, now) {
  return {
    ...newWallet(),
    owned: GOODS.map(item => item.id),
    equipped: equippedGoods(source, now),
    expires: Object.fromEntries(GOODS.filter(item => item.days).map(item => [item.id, Number.MAX_SAFE_INTEGER])),
  };
}

// Draw against the ordinary uncollected pool, independently of the all-items trial wardrobe.
export function trialDrawPool(wallet) {
  return { ...wallet, owned: [], expires: {} };
}

export function transactTrial(wallet, action, id, now, random = Math.random) {
  const day = clubDay(new Date(now));
  if (action === 'draw' || action === 'drawPaid') {
    const draw = trialDrawPool(wallet);
    draw.lastDraw = action === 'drawPaid' ? day : '';
    draw.paidSpins = 0;
    draw.balance = SPIN_COST;
    const message = transact(draw, action, id, day, random, now);
    wallet.lastDraw = day;
    wallet.lastPrize = draw.lastPrize;
    wallet.recentDraws = draw.recentDraws;
    wallet.balance += draw.lastPrize.coins;
    return { message, prize: draw.lastPrize };
  }
  return { message: transact(wallet, action, id, day, random, now) };
}
