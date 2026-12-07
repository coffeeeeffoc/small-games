export const GOODS = [
  { id: 'jade', slot: '棋子', name: '青玉镶环', price: 70, detail: '棋面边缘增加一圈玉色嵌线' },
  { id: 'chime', slot: '声音', name: '瓷铃清音', price: 80, detail: '相撞时响起短促瓷铃声' },
  { id: 'bloom', slot: '碰撞', name: '金箔星芒', price: 90, detail: '碰撞与落袋时迸出金色星芒' },
  { id: 'walnut', slot: '棋桌', name: '暮色胡桃', price: 100, detail: '较深的暖木色棋面' },
  {
    id: 'salute',
    slot: '回复',
    name: '抱拳承让',
    price: 60,
    detail: '解锁棋友留言快捷语「承让了！」',
  },
];
export function newWallet() {
  return {
    balance: 0,
    games: 0,
    lastSign: '',
    lastDraw: '',
    owned: [],
    equipped: {},
    receipts: [],
  };
}
export function clubDay(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function transact(wallet, action, value, day = clubDay(), random = Math.random) {
  const item = GOODS.find((x) => x.id === value);
  if (action === 'sign') {
    if (wallet.lastSign >= day) return '今天已经签过到了';
    wallet.lastSign = day;
    wallet.balance += 30;
    return '签到成功 · +30 棋票';
  }
  if (action === 'draw') {
    if (wallet.lastDraw >= day) return '今天的礼物已领取';
    wallet.lastDraw = day;
    const pool = GOODS.filter((x) => !wallet.owned.includes(x.id));
    if (!pool.length) {
      wallet.balance += 15;
      return '全套收藏奖励 · +15 棋票';
    }
    const prize = pool[Math.min(pool.length - 1, Math.floor(random() * pool.length))];
    wallet.owned.push(prize.id);
    return '抽中「' + prize.name + '」 · 可到商城装备';
  }
  if (action === 'buy' && item) {
    if (!wallet.owned.includes(value)) {
      if (wallet.balance < item.price) return '棋票不足 · 签到和完成棋局可获得';
      wallet.balance -= item.price;
      wallet.owned.push(value);
    }
    if (wallet.equipped[item.slot] === value) {
      delete wallet.equipped[item.slot];
      return '已恢复默认' + item.slot;
    }
    wallet.equipped[item.slot] = value;
    return '已装备「' + item.name + '」';
  }
  if (['finish', 'bonus'].includes(action) && typeof value === 'string' && value.length) {
    const key = action + '/' + value;
    if (wallet.receipts.includes(key)) return '本局奖励已领取';
    if (action === 'bonus' && !wallet.receipts.includes('finish/' + value)) return '请先完成本局';
    wallet.receipts.push(key);
    wallet.balance += 10;
    if (action === 'finish') wallet.games++;
    return '已领取 10 棋票';
  }
  return '当前无法领取';
}
