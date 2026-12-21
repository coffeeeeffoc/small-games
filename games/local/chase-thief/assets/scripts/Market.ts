import { Paint, ink, muted, light } from './Paint.ts';
import type { ChaseGame } from './ChaseGame.ts';
import { heading, empty, plain, tabs, pager } from './Widgets.ts';
import { sale, shopTabs } from './Menus.ts';
import { goods, outfits, themes } from './Harbor.ts';

const slotIcon = { 装饰: 11, 头像: 3, 特效: 10, 转场: 12, 音效: 15, 表情: 6, 主题色: 11 };
function art(
  p: Paint,
  item: any,
  x: number,
  y: number,
  w: number,
  h: number,
  theme: number,
  big = false,
) {
  const i = themes.indexOf(item.id);
  const outfit = outfits.indexOf(item.id);
  p.image('streets', i >= 0 ? i : theme, x, y, w, h, 14);
  if (i >= 0) return;
  p.box(
    x,
    y,
    w,
    h,
    14,
    item.id === 'sakura'
      ? '#fb7179e8'
      : item.id === 'sea-glass'
        ? '#28cebadb'
        : 'rgba(18,62,118,.28)',
  );
  if (outfit >= 0 || item.slot === '头像') {
    p.image(
      'outfits',
      outfit >= 0 ? outfit : 5,
      x,
      y + Math.sin(p.t * 3) * 1.5,
      w,
      h,
      14,
      !big,
      0.5,
      0.08,
    );
    return;
  }
  p.icon(slotIcon[item.slot] || 14, x + w / 2, y + h / 2, Math.min(h * 0.95, w * 0.89, 104));
  if (item.slot === '特效' || item.slot === '主题色')
    for (let j = 0; j < 9; j++) {
      const a = (j * 6.28) / 9 + p.t * 0.55;
      p.sparkle(
        x + w / 2 + Math.cos(a) * w * 0.36,
        y + h / 2 + Math.sin(a) * h * 0.36,
        4 + Math.sin(j + p.t * 2) * 2,
        item.id === 'ice-spark' ? '#9bf6ff' : '#ffea4e',
      );
    }
}
function shop(p: Paint, g: ChaseGame, theme: number) {
  const h = p.h,
    w = g.harbor;
  const bag = g.screen === 'bag';
  heading(p, g, bag ? '我的背包' : '晴港商店', bag ? 1 : 0, '先看效果，喜欢再带走', true);
  p.panel(14, 149, 362, h - 172);
  const c = p.c;
  // Striped canvas awning, with a scalloped lip and alternating fabric highlights.
  for (let i = 0; i < 10; i++) {
    const x = 12 + i * 36.6,
      shade = i % 2 ? ['#fff6da', '#f9d9aa'] : ['#ff8462', '#da4231'];
    p.box(x, 131, 36.6, 36, 11, '#924a2d');
    p.box(x, 127, 36.6, 37, 11, p.grad(127, 36, shade), '#fff0ce', 1.4);
    c.save();
    c.globalAlpha = 0.5;
    p.box(x + 2, 132, 32, 5, 3, '#fffde5');
    c.restore();
  }
  tabs(p, g, shopTabs, 177);
  const items = sale(g),
    size = 3,
    count = Math.ceil(items.length / size);
  const low = h - 70,
    step = (h - 356) / 3;
  const which = pager(p, g.page, count, low - 4, 189, 54);
  if (!items.length) {
    empty(p, 239 + step * 1.35, '还没收集到这类装扮', '到商店挑选，或去转盘试试手气。', 1);
  }
  items.slice(which * size, which * size + size).forEach((item, i) => {
    const y = 237 + i * step;
    const on = w.gear[item.slot] === item.id,
      owned = w.owned(item.id);
    p.row(29, y, 332, step - 12, on);
    const aw = Math.max(82, Math.min(118, step - 4));
    art(p, item, 35, y + 5, aw, step - 22, theme);
    const left = aw + 46;
    p.text(item.name, left, y + step * 0.25, 19, ink, 330 - left, 'left');
    const tag = on ? '穿戴中' : owned ? '已拥有' : item.price + '';
    const fill = on ? 'mint' : owned ? 'blue' : 'gold';
    const bottom = y + (step - 12) * 0.68;
    p.bevel(left, bottom - 15, 84, 30, fill, 15);
    if (!owned) p.icon(8, left + 16, bottom, 28);
    p.outlined(tag, left + (owned ? 42 : 50), bottom, 16, 60);
    p.text(
      item.slot + (item.days ? ' · 7天' : ''),
      345,
      bottom,
      14,
      muted,
      330 - left - 80,
      'right',
    );
    p.hit('item:' + item.id, item.name, 29, y, 332, step - 12);
  });
  p.icon(8, 43, low - 4, 32);
  p.text(w.wallet.balance, 63, low - 4, 17, ink, 45, 'left');
  p.button(
    bag ? 'shop' : 'bag',
    bag ? '商店' : '背包',
    273,
    low - 26,
    86,
    44,
    'blue',
    bag ? 0 : 1,
    16,
  );
  if (count <= 1 && items.length) plain(p, '点装扮查看详情', low, 14);
}
function detail(p: Paint, g: ChaseGame, theme: number) {
  const x = g.page.item,
    w = g.harbor;
  const on = w.gear[x.slot] === x.id,
    own = w.owned(x.id);
  heading(
    p,
    g,
    x.name,
    0,
    '钱包 ' +
      w.wallet.balance +
      ' 金币 · ' +
      x.slot +
      (x.days ? ' · 限时 ' + x.days + ' 天' : ' · 永久'),
  );
  p.panel(16, 129, 358, p.h - 150);
  const bottom = p.h - 257;
  art(p, x, 34, 147, 322, bottom - 147, theme, true);
  p.text(x.name, 195, bottom + 28, 23, ink, 300);
  p.paragraph(x.detail, 195, bottom + 65, 300, 15, 21, 3);
  const hint = own
    ? x.days
      ? '剩余 ' + Math.max(1, Math.ceil((w.wallet.expires[x.id] - w.time) / 3600000)) + ' 小时'
      : on
        ? '正在使用'
        : '已在背包中'
    : '售价 ' + x.price + ' 金币';
  p.text(hint, 195, p.h - 130, 16, '#a85418');
  const canTest = ['主题色', '皮肤', '音效', '特效', '主题', '转场'].includes(x.slot);
  if (canTest) p.button('try', '免费试跑', 31, p.h - 101, 143, 50, 'blue', 'play');
  const action = own ? (on ? 'unequip' : 'equip') : 'purchase';
  const short = !own && x.price > w.wallet.balance;
  p.button(
    short ? 'tasks' : 'trade:' + action + ':' + x.id,
    short ? '赚金币' : own ? (on ? '卸下' : '穿戴') : '购买',
    canTest ? 187 : 88,
    p.h - 101,
    canTest ? 169 : 210,
    50,
    own ? 'mint' : 'gold',
    short ? 4 : own ? 1 : 8,
    20,
  );
}
function tasks(p: Paint, g: ChaseGame) {
  const net = g.harbor;
  heading(p, g, '任务手册', 4, '通关或有效竞速计次 · 零点刷新 · 钱包 ' + net.wallet.balance, true);
  const h = p.h;
  p.panel(14, 127, 362, h - 150);
  const signed = net.wallet.lastSign >= net.day;
  p.bevel(32, 148, 326, 77, 'navy');
  p.icon(14, 72, 182, 71);
  p.text('每日签到', 116, 173, 19, light, 110, 'left');
  p.icon(8, 128, 201, 24);
  p.text('+30', 148, 201, 17, '#fff084', 69, 'left');
  p.button('trade:sign', signed ? '已签到' : '签到', 233, 162, 106, 45, 'gold', null, 17, signed);
  const step = (h - 278) / 5;
  net.jobs.forEach((t: any, i: number) => {
    const y = 242 + step * i,
      done = t.progress >= t.target;
    p.row(31, y, 328, step - 8, done && !t.claimed);
    p.text(t.label, 43, y + (step - 8) * 0.31, 17, ink, 139, 'left');
    p.meter(44, y + (step - 8) * 0.68 - 5, 83, 10, t.progress / t.target, ['#96f5df', '#18c298']);
    p.text(
      Math.min(t.target, t.progress) + '/' + t.target,
      135,
      y + (step - 8) * 0.67,
      13,
      muted,
      46,
      'left',
    );
    p.icon(8, 194, y + (step - 8) / 2, 27);
    p.text('+' + t.coins, 211, y + (step - 8) / 2, 15, '#984905', 41, 'left');
    p.button(
      'trade:task:' + t.id,
      t.claimed ? '已领' : done ? '领取' : '进行中',
      261,
      y + (step - 8) / 2 - 23,
      87,
      44,
      done ? 'mint' : 'off',
      null,
      15,
      t.claimed || !done,
    );
  });
}
function wheel(p: Paint, g: ChaseGame) {
  const c = p.c,
    h = p.h,
    w = g.harbor,
    W = w.wallet,
    free = W.lastDraw < w.day,
    spins = free ? 3 : Math.max(0, 3 - W.paidSpins);
  heading(
    p,
    g,
    '幸运转盘',
    5,
    '每日免费 1 次 · 金币次数 ' + spins + '/3 · 钱包 ' + W.balance,
    true,
  );
  const center = Math.min((h - 121) * 0.5 + 29, 460),
    r = Math.min(162, (h - 334) * 0.5);
  p.panel(15, 128, 360, h - 152);
  const cy = Math.max(153 + r, center);
  p.circle(195, cy + 5, r + 1, '#a33920');
  p.circle(195, cy, r, '#e56917', '#ffe187', 5);
  const spin = g.spin,
    pool = spin?.pool || w.prizes;
  const turn = spin ? 1 - ((spin.end - g.ambient) / (spin.end - spin.begin)) ** 4 : 0;
  c.save();
  c.translate(195, cy);
  c.rotate(spin ? spin.from + (spin.angle - spin.from) * turn : g.page.angle || 0);
  for (let i = 0; i < 8; i++) {
    c.save();
    c.rotate((i * Math.PI) / 4);
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r - 10, (-Math.PI * 5) / 8, (-Math.PI * 3) / 8);
    c.closePath();
    c.fillStyle = [
      '#fff5cc',
      '#3ea6ef',
      '#fff4d9',
      '#ff9953',
      '#fff4d9',
      '#33beab',
      '#fff4d9',
      '#a67bf4',
    ][i];
    c.fill();
    c.lineWidth = 2.5;
    c.strokeStyle = '#fff2bb';
    c.stroke();
    p.icon(pool[i].coins ? 8 : 14, 0, -r * 0.49, 33);
    p.text(
      pool[i].coins ? '+' + pool[i].coins : '装扮',
      0,
      -r * 0.75,
      18,
      i % 2 ? light : ink,
      r * 0.44,
    );
    p.circle(0, -r + 5, 3.6, '#fff5ba');
    c.restore();
  }
  c.restore();
  p.path([174, cy - r - 8, 216, cy - r - 8, 195, cy - r + 32], '#e83825', 2, true);
  p.circle(195, cy - r - 5, 9, '#ffde30', '#ad2e11', 3);
  p.circle(195, cy, 43, '#1455b4', '#ffc746', 4);
  p.icon(11, 195, cy, 72);
  const disabled = !!spin || (!free && (!spins || W.balance < 30));
  const label =
    g.page.prize ||
    (!spins
      ? '明天再来吧'
      : free
        ? '今天还有一次免费机会'
        : W.balance < 30
          ? '金币不足，去完成任务吧'
          : '再转一次消耗 30 金币');
  p.text(spin ? '看看会抽到什么…' : label, 195, Math.min(h - 149, cy + r + 33), 16, ink, 320);
  p.button('odds', '奖池', 29, h - 96, 84, 46, 'blue', null, 16);
  p.button(
    'trade:' + (free ? 'draw' : 'drawPaid'),
    free ? '免费转' : '再转一次',
    123,
    h - 101,
    144,
    54,
    'gold',
    5,
    18,
    disabled,
  );
  p.button('history', '记录', 277, h - 96, 84, 46, 'blue', null, 16);
}
function records(p: Paint, g: ChaseGame) {
  const odds = g.screen === 'odds',
    w = g.harbor;
  heading(
    p,
    g,
    odds ? '奖池概率' : '最近记录',
    5,
    odds ? '扇区等大，实际按标明概率抽取' : '保留最近 8 次抽奖记录',
  );
  p.panel(15, 128, 360, p.h - 150);
  const rows = odds ? w.prizes : w.wallet.recentDraws;
  const step = (p.h - 233) / 8;
  if (!rows.length) {
    empty(p, p.h * 0.5, '暂无记录', '抽到的装扮会自动放进背包。', 5);
    return;
  }
  rows.forEach((row, i) => {
    const y = 149 + i * step;
    p.row(32, y, 326, step - 7);
    p.icon(row.coins ? 8 : 14, 59, y + (step - 7) / 2, 33);
    p.text(
      row.coins
        ? row.coins + ' 金币'
        : goods.find((x) => x.id === row.id)?.name || '随机未拥有装扮',
      85,
      y + (step - 7) / 2,
      16,
      ink,
      125,
      'left',
    );
    p.text(
      odds ? row.percent + '%' : row.day + ' · ' + (row.paid ? '金币' : '免费'),
      342,
      y + (step - 7) / 2,
      15,
      muted,
      127,
      'right',
    );
  });
  if (odds) plain(p, '装扮等概率，不含转场。全收集后改为 60 金币。', p.h - 56, 13);
}
export function market(p: Paint, g: ChaseGame, theme: number) {
  if (g.screen === 'tasks') tasks(p, g);
  else if (g.screen === 'wheel') wheel(p, g);
  else if (g.screen === 'odds' || g.screen === 'history') records(p, g);
  else if (g.screen === 'item') detail(p, g, theme);
  else shop(p, g, theme);
}
