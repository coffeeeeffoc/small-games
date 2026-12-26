import { goods, dayOf, dress } from './progress.js';
import { ownsGood, clubTasks, wheelPrizes, SPIN_COST, MAX_PAID_SPINS } from './wallet.js';
import { guide } from './screens.js';

const icons = { 主题: 8, 主题色: 0, 音效: 5, 特效: 3, 转场: 14, 头像: 15 };
function money(v, a) {
  const { balance } = a.wallet;
  const label = a.club.useWallet ? '在线金币' : '本机金币';
  v.rect(v.pad, v.y, v.span, 48, v.c.peach, 14);
  v.stamp(12, v.pad + 26, v.y + 24, 37);
  v.text(label + '  ' + balance, v.pad + 51, v.y + 24, 16, v.c.ink, 750);
  if (a.club.social || a.club.optIn) {
    v.text(
      a.club.useWallet ? '切回本机 ›' : a.club.optIn ? '启用在线钱包 ›' : '切换在线 ›',
      v.w - v.pad - 12,
      v.y + 24,
      13,
      v.c.accent,
      600,
      'right',
    );
    v.hit('切换钱包', v.w - v.pad - 114, v.y, 114, 48, () =>
      a.club.optIn ? a.host.privacy.request() : a.club.switchWallet(),
    );
  }
  v.y += 60;
}
function drawWheel(v, a, prizes) {
  const g = v.ctx,
    r = Math.min(142, v.span * 0.42),
    cx = v.w / 2,
    cy = v.y + r + 20;
  const t = a.animation?.kind === 'spin' ? Math.min(1, (a.clock() - a.animation.start) / 1400) : 1;
  const k = a.prize ?? a.wallet.lastPrize?.index ?? 0;
  const angle = (Math.PI * 8 - (k * Math.PI) / 4) * (1 - (1 - t) ** 4);
  g.save();
  g.translate(cx, cy);
  g.rotate(angle);
  g.beginPath();
  g.arc(0, 0, r + 8, 0, Math.PI * 2);
  g.fillStyle = '#ad642d';
  g.fill();
  for (let i = 0; i < 8; i++) {
    const p = prizes[i];
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, r, (-Math.PI * 5) / 8, (-Math.PI * 3) / 8);
    g.closePath();
    g.fillStyle = ['#ffe6ac', '#126c6c', '#f19348', '#fff6d9'][i % 4];
    g.fill();
    g.strokeStyle = '#d8a04e';
    g.lineWidth = 2;
    g.stroke();
    v.text(
      p.coins ? p.coins + ' 币' : '装扮',
      0,
      -r * 0.7,
      14,
      i % 4 === 1 ? '#fffdf5' : '#203e43',
      800,
      'center',
    );
    v.rect(-3, -r - 7, 6, 6, '#ffe398', 3);
    g.rotate(Math.PI / 4);
  }
  g.restore();
  v.rect(cx - 28, cy - 28, 56, 56, '#ffe9b0', 28, '#af641d');
  v.stamp(2, cx, cy, 49);
  g.fillStyle = '#bc3c24';
  g.beginPath();
  g.moveTo(cx - 12, v.y);
  g.lineTo(cx + 12, v.y);
  g.lineTo(cx, v.y + 42);
  g.closePath();
  g.fill();
  v.y += 2 * r + 43;
}
export function drawMarket(v, a) {
  const page = a.page,
    now = a.clock(),
    wallet = a.wallet,
    equipped = dress(wallet, now);
  const day = dayOf(now);
  if (page === 'tasks') {
    v.head('签到与任务', '去小铺', () => a.go('shop'));
    v.begin();
    money(v, a);
    guide(v, a, 'tasks', '每天签到领 30 金币。完成练习或对战后，在这里点亮已达成的任务。');
    const signed = wallet.lastSign >= day;
    v.action(
      signed ? '今日已签到' : '签到 +30 金币',
      signed ? null : () => a.trade('sign'),
      signed ? 'yes' : 'main',
    );
    v.paragraph(
      a.club.useWallet
        ? '过关首通 +10 金币。同一对手每天首次有效对战 +10，计一次任务。后续对战仍可刷新个人最佳。'
        : '本机练习结算每组 +10。' +
            (a.club.social ? '在线资产单独保存。' : '金币与装扮保存在本机。'),
    );
    for (const [i, t] of clubTasks(wallet, now, '本周练习').entries()) {
      if (i === 0) v.sub('日常与周常');
      if (i === 2) v.sub('成长里程碑');
      const ready = t.progress >= t.target && !t.claimed;
      v.grid(
        [
          {
            label: t.label + '   ' + Math.min(t.progress, t.target) + ' / ' + t.target,
            small: t.claimed
              ? '已领取'
              : (ready ? '点击领取' : '完成奖励') + ' · ' + t.coins + ' 金币',
            icon: t.claimed ? 3 : ready ? 10 : 6,
            kind: t.claimed ? 'yes' : ready ? 'hot' : '',
            fn: ready ? () => a.trade('task', t.id) : null,
          },
        ],
        1,
        65,
      );
    }
    v.paragraph('北京时间每日零点、每周一零点刷新，未领的周期奖励过期。成长任务永久保留。');
    v.action('幸运转盘', () => a.go('wheel'), 'hot');
    v.end();
    return;
  }
  if (page === 'wheel') {
    v.head('幸运转盘', '转盘记录', () => a.go('prizes'));
    v.begin();
    money(v, a);
    guide(
      v,
      a,
      'wheel',
      '每日先免费转一次。之后每转 30 金币，最多三次。扇区为示意，实际概率见下表。',
    );
    const prizes = wheelPrizes(wallet, now, goods),
      free = wallet.lastDraw !== day,
      paid = free ? 0 : wallet.paidSpins;
    drawWheel(v, a, prizes);
    v.action(
      free
        ? '免费转一次'
        : paid < MAX_PAID_SPINS
          ? '再转一次 · ' + SPIN_COST + ' 金币'
          : '今日已用完',
      paid < MAX_PAID_SPINS
        ? () => {
            if (a.animation?.kind === 'spin') return;
            if (free) a.trade('draw');
            else
              a.confirm(
                '花费 30 金币',
                '今日还可加转 ' + (MAX_PAID_SPINS - paid) + ' 次。确认后扣除金币并领取结果。',
                () => a.trade('drawPaid'),
              );
          }
        : null,
      paid < MAX_PAID_SPINS ? 'main' : 'plain',
    );
    v.paragraph(
      '免费 ' + Number(free) + ' 次 · 可加转 ' + (MAX_PAID_SPINS - paid) + ' 次 · 明日零点刷新',
      { center: true },
    );
    v.sub('每次中奖概率', '我的背包', () => a.go('bag'));
    for (let i = 0; i < prizes.length; i += 2)
      v.paragraph(
        prizes
          .slice(i, i + 2)
          .map((p) => (p.coins ? p.coins + ' 金币' : '新装扮') + '  ' + p.percent + '%')
          .join('      '),
        { center: true, after: 3 },
      );
    const pool = prizes.at(-1).pool;
    if (pool?.length) v.paragraph('装扮等概率抽取 · ' + pool.map((g) => g.name).join('、'));
    v.end();
    return;
  }
  if (page === 'prizes') {
    v.head('转盘记录');
    v.begin();
    money(v, a);
    if (!wallet.recentDraws?.length) v.notice('这里保留最近 8 次转盘收获。', 13);
    for (const r of wallet.recentDraws || [])
      v.notice(
        r.day +
          '   ' +
          (r.paid ? '金币加转' : '免费') +
          ' · ' +
          (r.coins ? r.coins + ' 金币' : goods.find((g) => g.id === r.id)?.name),
        10,
      );
    v.end();
    return;
  }
  if (['shop', 'bag'].includes(page)) {
    const bag = page === 'bag';
    v.head(bag ? '我的背包' : '海岛小铺', bag ? '去小铺' : '我的背包', () =>
      a.stack.at(-1)?.page === (bag ? 'shop' : 'bag') ? a.back() : a.go(bag ? 'shop' : 'bag'),
    );
    v.begin();
    money(v, a);
    guide(
      v,
      a,
      bag ? 'bag' : 'shop',
      bag
        ? '点开装扮可切换或还原。主题、音效、转场分别保存。'
        : '装扮只影响表现。点开预览或试听，购买后再选择是否使用。',
    );
    v.grid(
      Object.keys(icons).map((slot) => ({
        label: slot,
        kind: a.shopCategory === slot ? 'yes' : '',
        fn: () => {
          a.shopCategory = slot;
          a.paint();
        },
      })),
      3,
      45,
      7,
    );
    const entries = goods.filter(
      (g) => g.slot === a.shopCategory && (!bag || ownsGood(wallet, g.id, now, goods)),
    );
    if (!entries.length) v.notice('这一类还没有装扮，去小铺看看。', 12);
    for (const g of entries) {
      const owned = ownsGood(wallet, g.id, now, goods);
      if (g.slot === '主题') {
        v.artBox(v.pad, v.y, v.span, v.span * 0.39, g.id);
        v.hit('预览 ' + g.name, v.pad, v.y, v.span, v.span * 0.39, () => a.previewItem(g));
        v.y += v.span * 0.39 + 7;
      }
      v.grid(
        [
          {
            label: g.name,
            small:
              (equipped[g.slot] === g.id ? '使用中' : owned ? '已拥有' : g.price + ' 金币') +
              ' · 永久 · ' +
              (g.slot === '音效' ? '试听' : '预览') +
              ' ›',
            icon: icons[g.slot],
            fn: () => a.previewItem(g),
          },
        ],
        1,
        68,
      );
    }
    if (equipped[a.shopCategory])
      v.action(
        '还原默认' + a.shopCategory,
        () => a.trade('unequip', equipped[a.shopCategory]),
        'plain',
      );
    v.end();
    return;
  }
  if (page === 'preview') {
    const g = a.item,
      owned = ownsGood(wallet, g.id, now, goods),
      wearing = equipped[g.slot] === g.id;
    v.head('预览 · ' + g.slot);
    v.begin();
    v.artBox(v.pad, v.y, v.span, v.span / 2);
    v.y += v.span / 2 + 13;
    v.grid(
      [
        {
          label: g.name,
          small: (owned ? '已拥有' : g.price + ' 金币') + ' · 永久',
          icon: g.slot === '头像' ? (g.id === 'compass' ? 2 : 8) : icons[g.slot],
          kind: wearing ? 'yes' : '',
        },
      ],
      1,
      74,
    );
    v.paragraph(g.detail);
    v.action(g.slot === '音效' ? '再试听' : '重新预览', () => a.previewItem(g, false), 'hot');
    if (!a.motion && ['转场', '特效'].includes(g.slot))
      v.notice('已开启减少动态。关闭后可查看动画。');
    if (!owned)
      v.action('购买 · ' + g.price + ' 金币', () =>
        a.confirm(
          '购买「' + g.name + '」',
          '使用' +
            (a.club.useWallet ? '在线' : '本机') +
            '金币 ' +
            g.price +
            ' 枚，永久拥有。购买后可在此装备。',
          () => a.trade('purchase', g.id),
        ),
      );
    else
      v.action(wearing ? '还原默认' : '立即装备', async () => {
        await a.trade(wearing ? 'unequip' : 'equip', g.id);
        if (a.page === 'preview') a.preview = { ...dress(a.wallet) };
        a.paint();
      });
    v.action('结束预览', () => a.back(), 'plain');
    v.end();
    return;
  }
  return false;
}
