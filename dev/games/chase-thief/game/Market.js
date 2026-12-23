import { Paint, ink, muted, light } from './Paint.js';
                                                
import { heading, empty, plain, tabs, pager } from './Widgets.js';
import { sale, shopTabs } from './Menus.js';
import { goods, outfits, themes } from './Harbor.js';

const slotIcon = { 装饰: 11, 头像: 3, 音效: 15, 表情: 6, 主题色: 11 };
// Special effects and transitions need a visual signature even at list size.
// Use the actual street and character art as the moving part of the preview.
function effectCard(p       , item     , x        , y        , w        , h        , big         ) {
  const c = p.c,
    size = Math.min(w, h) * 0.01;
  c.save();
  p.round(x, y, w, h, 14);
  c.clip();
  const ice = item.id === 'ice-spark';
  const scene = item.slot === '转场';
  const isSlide = item.id === 'slide',
    isZoom = item.id === 'zoom';
  const colors = scene
    ? isSlide
      ? ['#1db4f3ed', '#17368cfa']
      : isZoom
        ? ['#ffab54e8', '#e54c49fa']
        : ['#4fa7f8ed', '#beecff']
    : ice
      ? ['#28258eef', '#188cf5fd']
      : ['#e65422e8', '#ffbf3afd'];
  p.box(x, y, w, h, 14, p.grad(y, h, colors));
  c.translate(x + w / 2, y + h / 2);
  c.scale(size, size);
  const t = big ? p.t : 0;
  if (scene) {
    const pass = big && p.motion ? t % 3.6 : 1;
    // Slow the sample down so the motion is legible on a small card.
    const q = Math.max(0, 1 - (pass % 1.8) / 0.62);
    if (isSlide) {
      for (let j = 0; j < 3; j++)
        p.path([-47, 14 * j - 15, -28 + j * 4, 14 * j - 15], '#a2eeff', 4);
    } else if (isZoom) {
      for (let i = 0; i < 3; i++)
        for (const side of [-1, 1])
          p.path(
            [side * (22 + i * 8), -31 + i * 8, side * (27 + i * 9), -37 + i * 8],
            '#fff2a6',
            3,
          );
    } else {
      p.circle(28, -25, 16, '#ffe274', '#fff8b6', 3);
    }
    c.save();
    c.translate(-37, -30);
    p.entrance(item.id, pass < 1.8 ? 1 : -1, q, 74, 60);
    c.rotate(isSlide ? -0.09 : isZoom ? 0.07 : -0.04);
    p.box(0, 0, 74, 60, 8, '#fff9de', '#153c7866', 1);
    p.image('panels', isSlide ? 1 : isZoom ? 0 : 3, 3, 3, 68, 54, 6);
    c.restore();
    if (isSlide || isZoom) {
      p.circle(22, 24, 17, isSlide ? '#087ae0' : '#f77c18', '#fffdde', 2);
      p.glyph(isSlide ? 'fast' : 'jump', 22, 24, 27);
    } else
      for (const [cx, cy, r] of [
        [-34, 31, 10],
        [-21, 26, 14],
        [-8, 33, 8],
        [18, 35, 9],
        [32, 29, 14],
        [45, 33, 9],
      ])
        p.circle(cx, cy, r, '#fffefa');
  } else {
    const tint = ice ? '#90ffff' : '#fff582';
    if (ice) {
      for (let j = 0; j < 2; j++)
        p.circle(0, 0, 29 + ((t * 15 + j * 9) % 18), '#32bdff24', tint, 2.6 - j);
    }
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5 + t * 0.7;
      const r = 39 + 3 * Math.cos(5 * a);
      const dx = Math.cos(a),
        dy = Math.sin(a);
      if (!ice) p.path([dx * 22, dy * 22, dx * (r - 5), dy * (r - 5)], tint, 2.8);
      p.sparkle(dx * r, dy * r, 4.7 + Math.sin(j + 4 * t) * 1.7, j % 2 ? '#fffef5' : tint);
    }
    p.icon(ice ? 10 : 11, 0, 0, 57 + Math.sin(5 * t) * 3);
  }
  c.restore();
}

function art(
  p       ,
  item     ,
  x        ,
  y        ,
  w        ,
  h        ,
  theme        ,
  big = false,
) {
  const i = themes.indexOf(item.id);
  const outfit = outfits.indexOf(item.id);
  p.image('streets', i >= 0 ? i : theme, x, y, w, h, 14);
  if (i >= 0) return;
  if (item.slot === '特效' || item.slot === '转场') {
    effectCard(p, item, x, y, w, h, big);
    return;
  }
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
  if (item.slot === '主题色')
    for (let j = 0; j < 9; j++) {
      const a = (j * 6.28) / 9 + p.t * 0.55;
      p.sparkle(
        x + w / 2 + Math.cos(a) * w * 0.36,
        y + h / 2 + Math.sin(a) * h * 0.36,
        4 + Math.sin(j + p.t * 2) * 2,
        '#ffea4e',
      );
    }
}
function shop(p       , g           , theme        ) {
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
    if (owned) p.outlined(tag, left + 42, bottom, 16, 60);
    else p.text(tag, left + 50, bottom, 16, '#622607', 48);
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
function detail(p       , g           , theme        ) {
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
function tasks(p       , g           ) {
  const net = g.harbor;
  const goal = net.online ? '通关或有效竞速计次' : '委托通关计次';
  heading(p, g, '任务手册', 4, goal + ' · 零点刷新 · 钱包 ' + net.wallet.balance, true);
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
  net.jobs.forEach((t     , i        ) => {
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
function wheel(p       , g           ) {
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
  p.circle(195, cy + 4, r + 1, '#64391d');
  p.circle(195, cy, r, p.metal(cy - r, r * 2), '#854220', 1.6);
  p.circle(195, cy, r - 5, '#10304b', '#ffe4a6', 1.79);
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
      '#1b5877',
      '#fff4d9',
      '#b5432a',
      '#fff4d9',
      '#137668',
      '#fff4d9',
      '#634978',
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
    p.pin(0, -r + 5, 3.36);
    c.restore();
  }
  c.restore();
  p.path([174, cy - r - 8, 216, cy - r - 8, 195, cy - r + 32], '#e83825', 2, true);
  p.circle(195, cy - r - 5, 9, '#ffde30', '#ad2e11', 3);
  p.disc(195, cy, 92);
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
function records(p       , g           ) {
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
export function market(p       , g           , theme        ) {
  if (g.screen === 'tasks') tasks(p, g);
  else if (g.screen === 'wheel') wheel(p, g);
  else if (g.screen === 'odds' || g.screen === 'history') records(p, g);
  else if (g.screen === 'item') detail(p, g, theme);
  else shop(p, g, theme);
}
