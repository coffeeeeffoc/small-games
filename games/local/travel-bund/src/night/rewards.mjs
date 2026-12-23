import { goods } from './club.mjs';
import { paper, quiet, ink, mint, rust } from './paint.mjs';
const tone = { amber: '#f2b668', silver: '#accffa', rose: '#ffb6ad', jade: mint };
const symbol = {
  皮肤: 'target',
  主题: 'album',
  主题色: 'wheel',
  头像: 'user',
  装饰: 'gift',
  表情: 'talk',
  特效: 'target',
  音效: 'music',
  转场: 'cam',
};
const price = (c) => c.owned.balance + ' 金币';
export function tasks(a, u, v) {
  const c = a.club,
    sign = c.owned.lastSign >= c.day;
  u.header('签到与任务', () => a.back(), price(c));
  u.text('北京时零点／周一零点刷新，逾期未领失效', 54, 96, 14, quiet, 'left');
  u.button(
    'sign',
    sign ? '今日已签到' : '签到  +30',
    u.w - 219,
    74,
    166,
    40,
    () => c.pay('sign'),
    sign ? 'off' : 'gold',
    'coin',
  );
  for (const [i, t] of c.tasks.entries()) {
    const y = 126 + 45 * i;
    u.panel(42, y, u.w - 84, 42, '#12292c', null);
    u.text(t.label, 67, y + 21, 16, paper, 'left');
    const count = t.progress || 0;
    u.text(Math.min(count, t.target) + ' / ' + t.target, 231, y + 21, 14, mint);
    u.fill('#304448', 282, y + 18, u.w - 632, 6);
    u.fill(u.gold, 282, y + 18, (u.w - 632) * Math.min(1, count / t.target), 6);
    u.text('+' + t.coins + ' 金币', u.w - 297, y + 21, 15, u.gold, 'left');
    const ready = !t.claimed && count >= t.target;
    u.button(
      'task-' + t.id,
      t.claimed ? '已领取' : ready ? '领取' : '进行中',
      u.w - 176,
      y + 3,
      112,
      36,
      () => c.pay('task', t.id),
      ready ? 'gold' : 'off',
    );
  }
}
function smallArt(a, u, item, x, y, w, h) {
  const { id, slot } = item;
  const scene = {
    amber: 'dome',
    silver: 'pearl',
    rose: 'peace',
    jade: 'bridge',
    bell: 'customs',
    glints: 'water',
    range: 'salon',
    fade: 'tower',
  };
  u.image(scene[id] || 'salon', x, y, w, h, 1.14);
  if (slot === '头像') {
    u.person(id === 'jazz' ? 1 : 0, x + w / 2, y + h / 2, Math.min(w, h) * 0.9);
    return;
  }
  const cx = x + w / 2,
    cy = y + h / 2,
    r = Math.min(h, w) * 0.34;
  if (slot === '主题') {
    const c = u.c;
    // Film rebate and perforations keep colour grading visible in the middle.
    c.save();
    if (id === 'silver') {
      c.globalCompositeOperation = 'saturation';
      u.fill('rgba(138,138,138,.78)', x, y, w, h);
    }
    c.globalCompositeOperation = 'soft-light';
    u.fill(tone[id], x, y, w, h);
    c.restore();
    u.fill(id === 'silver' ? 'rgba(101,173,255,.19)' : 'rgba(243,124,36,.16)', x, y, w, h);
    const n = Math.floor(h / 14),
      gap = h / n;
    for (const ox of [x, x + w - 11]) {
      u.fill('#100f0f', ox, y, 11, h);
      for (let i = 0; i < n; i++) u.fill('#dac8ae', ox + 2.7, y + i * gap + 4, 5.6, 6.6);
    }
    return;
  }
  if (slot === '主题色') {
    // A round glass filter with a milled metal collar and a cool rim highlight.
    const col = tone[id],
      c = u.c;
    u.fill('rgba(5,12,16,.53)', x, y, w, h);
    c.save();
    c.shadowColor = '#000';
    c.shadowBlur = 8;
    c.shadowOffsetY = 6;
    u.circle(cx, cy, r * 1.12, '#161a20');
    c.restore();
    u.circle(cx, cy, r * 1.1, col, 1.1);
    for (let i = 0; i < 48; i++) {
      const angle = (i * Math.PI) / 24,
        dx = r * Math.cos(angle),
        dy = r * Math.sin(angle);
      u.line(
        [cx + dx * 0.99, cy + dy * 0.99, cx + dx * 1.06, cy + dy * 1.06],
        i < 24 ? '#9b825e' : '#d7ccbf',
        0.8,
      );
    }
    c.save();
    c.beginPath();
    c.arc(cx, cy, r * 0.91, 0, Math.PI * 2);
    c.clip();
    u.image(scene[id], x, y, w, h, 1.33);
    u.fade(x, y, w, h, [col, col + 'dc', col + '5a', '#08172566']);
    c.restore();
    u.circle(cx, cy, r * 0.91, col, 1.4);
    u.circle(cx, cy, r * 0.82, paper, 1.1, Math.PI * 1.08, Math.PI * 0.45);
    return;
  }
  if (id === 'stamp') {
    u.circle(cx, cy, r, '#982d26');
    u.circle(cx, cy, r * 0.93, u.gold, 1.4);
    u.text('滬', cx, cy, r * 1.1, paper, 'center', r * 1.4, 'bs');
    return;
  }
  if (id === 'glints') {
    for (let i = 0; i < 25; i++) {
      const d = r * (0.23 + ((i * 81) % 39) / 41);
      u.diamond(cx + Math.cos(i * 2.37) * d, cy + Math.sin(i * 2.37) * d, (i % 3) + 1, paper);
    }
    return;
  }
  if (id === 'range') {
    u.circle(cx, cy, r, paper, 1.3);
    u.circle(cx, cy, r * 0.83, u.gold, 1.2);
    u.diamond(cx, cy, 3.5);
    return;
  }
  u.fade(x, y, w, h, ['#06101500', '#061015bb']);
  u.circle(cx, cy, r * 0.74, 'rgba(9,23,25,.78)');
  u.circle(cx, cy, r * 0.74, u.gold, 1.1);
  u.icon(symbol[slot], cx, cy, r * 0.78, u.gold);
}
export function shop(a, u, v) {
  const c = a.club,
    bag = a.screen === 'bag';
  u.header(bag ? '我的背包' : '收藏商店', () => a.back(), price(c));
  const filters = [
    ['全部'],
    ['色彩', '主题', '主题色'],
    ['漫游', '皮肤', '音效', '特效', '转场'],
    ['名片', '装饰', '头像', '表情'],
  ];
  const list = goods.filter(
    (g) => (!bag || c.owned.owned.includes(g.id)) && (!v.tab || filters[v.tab].includes(g.slot)),
  );
  for (const [i, t] of filters.entries())
    u.button(
      'kind-' + i,
      t[0],
      34,
      94 + i * 53,
      112,
      42,
      () => a.tab(i),
      v.tab === i ? 'gold' : '',
    );
  u.button(
    'switch',
    bag ? '逛商店' : '看背包',
    34,
    u.h - 76,
    112,
    39,
    () => a.swap(bag ? 'shop' : 'bag'),
    'bare',
    bag ? 'shop' : 'gift',
  );
  const width = (u.w - 194) / 4,
    h = Math.min(278, u.h - 150);
  for (const [i, item] of list.slice(v.page * 4, v.page * 4 + 4).entries()) {
    const x = 157 + i * width,
      y = 80,
      have = c.has(item.id),
      on = c.equipment[item.slot] === item.id;
    const down = u.hot(item.id, item.name, x, y, width - 7, h, () => a.open('item', { item }));
    u.panel(x, y, width - 7, h, down ? '#365554' : '#142a2b', on ? mint : '#63533d');
    smallArt(a, u, item, x + 6, y + 7, width - 19, h - 111);
    u.text(item.name, x + (width - 7) / 2, y + h - 84, 16, paper, 'center', width - 14, 'bs');
    u.text(item.slot + (item.days ? ' · 7 天' : ''), x + (width - 7) / 2, y + h - 61, 13, quiet);
    u.panel(x + 10, y + h - 41, width - 27, 30, on ? mint : u.gold, null, 13);
    u.text(
      on ? '已装备' : have ? '已拥有' : bag ? '已过期' : item.price + ' 金币',
      x + (width - 7) / 2,
      y + h - 26,
      14,
      ink,
    );
  }
  if (!list.length) u.text('这里还没有收藏，去商店看看吧', u.x + 53, u.y + 5, 16, quiet);
  u.pager(Math.ceil(list.length / 4), v.page, (i) => a.tabPage(i), u.h - 39, u.x + 48);
}
export function item(a, u, v) {
  const g = v.item,
    c = a.club,
    have = c.has(g.id),
    on = c.equipment[g.slot] === g.id;
  u.header(g.name, () => a.back(), price(c));
  const cx = u.w * 0.69;
  smallArt(a, u, g, 54, 94, u.w * 0.33, u.h - 153);
  u.text(g.slot + (g.days ? '   ·   有效期 7 天' : '   ·   永久'), cx, u.y - 90, 18, u.gold);
  u.wrap(g.detail, cx, u.y - 46, u.w * 0.434, 16, paper, 'center');
  u.text(
    have
      ? g.days
        ? '剩余 ' + Math.ceil((c.owned.expires[g.id] - c.now) / 3600000) + ' 小时'
        : on
          ? '使用中'
          : '已拥有'
      : g.price + ' 金币',
    cx,
    u.y + 18,
    19,
    mint,
  );
  u.button('preview', '免费试用', cx - 155, u.y + 78, 142, 46, () => a.tryOn(g));
  u.button(
    'use',
    have ? (on ? '卸下' : '装备') : '购买',
    cx + 9,
    u.y + 78,
    143,
    46,
    () => {
      if (have) return c.pay(on ? 'unequip' : 'equip', g.id);
      if (c.owned.balance < g.price) return a.toast('金币不足，可到任务页签到');
      a.confirm(
        '确认购买',
        '花费 ' +
          g.price +
          ' 金币购买「' +
          g.name +
          '」' +
          (g.days ? '，有效期 7 天' : '，永久有效') +
          '。',
        () => c.pay('purchase', g.id),
        '购买',
      );
    },
    c.paying ? 'off' : 'gold',
  );
}
export function trial(a, u, v) {
  const g = v.item;
  u.panel(23, 23, 218, 52);
  u.text('试用中 · ' + g.name, 132, 49, 16, u.gold);
  if (g.slot === '头像') u.person(g.id === 'jazz' ? 1 : 0, u.x, u.y, Math.min(193, u.h * 0.5));
  else if (g.slot === '装饰') {
    u.circle(u.x, u.y, 54, '#992d22');
    u.circle(u.x, u.y, 50, u.gold, 1.7);
    u.text('滬', u.x, u.y, 57, paper, 'center', 90, 'bs');
  } else if (g.slot === '表情') {
    u.panel(u.x - 118, u.y - 37, 236, 74);
    u.icon('cup', u.x - 71, u.y, 36);
    u.text('好眼力', u.x + 28, u.y, 21, paper);
  } else {
    const r = 45;
    if (a.outfit.皮肤 === 'range') {
      u.circle(u.x, u.y, r, u.gold, 2);
      u.circle(u.x, u.y, r - 7, paper, 1.2);
    } else
      for (const dx of [-r, r])
        for (const dy of [-r, r])
          u.line(
            [u.x + dx, u.y + dy * 0.63, u.x + dx, u.y + dy, u.x + dx * 0.63, u.y + dy],
            u.gold,
            2.2,
          );
  }
  u.button('test', '试播', u.x - 190, u.h - 78, 169, 46, () => a.preview(g));
  u.button('leave', '结束试用', u.x + 14, u.h - 78, 180, 46, () => a.back(), 'gold');
}
export function wheel(a, u, v) {
  const c = a.club,
    w = c.owned,
    free = w.lastDraw !== c.day,
    remaining = free ? 3 : 3 - (w.paidSpins || 0);
  u.header('幸运转盘', () => a.back(), price(c));
  const cx = u.w * 0.284,
    cy = u.y + 17,
    r = Math.min(140, u.h / 2 - 51),
    turn = Math.PI / 4;
  const spin = a.spin,
    prizes = spin?.prizes || c.prizes;
  const q = spin ? Math.min(1, (a.clock - spin.start) / spin.duration) : 0;
  const angle = spin ? (8 * 3 - spin.index) * turn * (1 - (1 - q) ** 3) : 0;
  for (const [i, reward] of prizes.entries()) {
    const theta = i * turn - Math.PI / 2 + angle;
    const ctx = u.c;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, theta - turn / 2, theta + turn / 2);
    ctx.closePath();
    ctx.fillStyle = i % 2 ? '#264344' : '#e5be84';
    ctx.fill();
    u.text(
      reward.coins || '藏品',
      cx + r * 0.72 * Math.cos(theta),
      cy + r * 0.72 * Math.sin(theta),
      17,
      i % 2 ? paper : ink,
    );
  }
  u.circle(cx, cy, r + 2, u.gold, 3);
  u.circle(cx, cy, 37, ink);
  u.circle(cx, cy, 36, u.gold, 2);
  u.icon('gift', cx, cy, 33);
  u.line([cx - 12, cy - r - 3, cx + 12, cy - r - 3, cx, cy - r + 21], rust, 1, true);
  const x = u.w * 0.716;
  u.text(
    '今日免费 ' + (free ? '1' : '0') + ' 次   ·   付费剩余 ' + remaining + ' 次',
    x,
    u.y - 82,
    16,
    paper,
  );
  u.text(
    spin && q === 1 ? spin.message : '转盘大小不代表中奖概率',
    x,
    u.y - 29,
    16,
    u.gold,
    'center',
    u.w * 0.412,
  );
  u.button(
    'draw',
    free ? '免费抽一次' : '再转 · 30 金币',
    x - 111,
    u.y + 14,
    222,
    46,
    () => {
      if (free) a.spinWheel(false);
      else
        a.confirm(
          '加转一次',
          '本次消耗 30 金币，今日还可付费旋转 ' + remaining + ' 次。',
          () => a.spinWheel(true),
          '加转',
        );
    },
    c.paying || (spin && q < 1) || (!free && (!remaining || w.balance < 30)) ? 'off' : 'gold',
  );
  u.button('odds', '奖池', x - 141, u.y + 93, 132, 39, () => a.open('prizes'));
  u.button('history', '中奖记录', x + 10, u.y + 93, 132, 39, () => a.open('prizes', { tab: 1 }));
}
export function prizes(a, u, v) {
  const c = a.club;
  u.header(v.tab ? '中奖记录' : '奖池与概率', () => a.back(), v.tab ? '最近 8 次' : '按次独立抽取');
  const list = v.tab ? (c.owned.recentDraws || []).slice().reverse() : c.prizes;
  if (!list.length) u.text('暂无抽取记录', u.x, u.y, 18, quiet);
  for (const [i, r] of list.entries()) {
    const x = 44 + ((i % 2) * (u.w - 74)) / 2,
      y = 83 + Math.floor(i / 2) * 55;
    u.panel(x, y, (u.w - 106) / 2, 48, '#142b2e', '#425556');
    const title = r.coins
      ? r.coins + ' 金币'
      : v.tab
        ? goods.find((g) => g.id === r.id)?.name
        : '未拥有的藏品';
    u.text(title, x + 20, y + 24, 16, paper, 'left', 165);
    u.text(
      v.tab ? r.day + (r.paid ? ' · 加转' : ' · 免费') : r.percent + '%',
      x + (u.w - 106) / 2 - 17,
      y + 24,
      14,
      u.gold,
      'right',
    );
  }
  if (!v.tab) {
    const pool = list[7].pool;
    u.wrap(
      pool.length
        ? '藏品等概率获得，每件 ' +
            (8 / pool.length).toFixed(2) +
            '%（约）。含 ' +
            pool.map((g) => g.name).join('、') +
            '。'
        : '可抽藏品已集齐，对应奖励替换为 60 金币。',
      u.x,
      311,
      u.w - 102,
      13,
      quiet,
      'center',
      3,
    );
  }
}
