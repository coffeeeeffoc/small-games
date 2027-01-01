import type { Game } from './Game';
import { sign, supplies } from './Signs';
import { brown, leaf, mid, cream } from './Board';
import { localRegion } from './Climate';
import { amount } from './Orchard';
import { groups, plans } from './Builder';
import {
  productBase,
  partBase,
  designs,
  paints,
  methods,
  quote,
  stages,
  stockItems,
  capacity,
  type Method,
  type Piece,
} from './Joinery';
import { driedValue } from './Construction';
import { fruitArt, species } from './Crops';
import { add, project, rad } from './Geometry';
import { baseOf, pinAt } from './BuildView';
import { boxOutline, boxTools, library, sketchMenu } from './PlansMenu';

const red = '#9d4126';
const num = (i: number) => stockItems[i].name;
function swatch(g: Game, id: number, x: number, y: number, scale = 1) {
  const key = id >= productBase ? 'kit' + (id - productBase) : sign(supplies[id]);
  g.p.image(key, x, y, 59 * scale);
}
function card(
  g: Game,
  id: string,
  title: string,
  subtitle: string,
  i: number,
  y: number,
  art: (x: number, y: number) => void,
  go: () => void,
) {
  const x = mid + (i % 2 ? 81 : -81),
    cy = y + Math.floor(i / 2) * 99;
  const active = g.pressed === id;
  g.rect(x, cy + 3, 155, 90, '#bb8c50', 15);
  g.rect(x, cy + Number(active) * 2, 155, 90, active ? '#ffdfa6' : '#fff9e9', 15, '#dcb777', 1.5);
  art(x - 45, cy - 10);
  g.caption(title, x + 27, cy - 11, 15, 81);
  const price = /(\d+) 金币/.exec(subtitle);
  if (price) {
    const info = subtitle.replace(/自制补料 |(\d+) 金币( · )?/g, '').replace(/ · $/, '');
    const dx = info ? 33 : 0;
    g.p.image('art9', x - 18 - dx, cy + 24, 19);
    g.text(price[1], x + 12 - dx, cy + 24, 14, leaf, 39);
    if (info) g.caption(info, x + 35, cy + 24, 13, 70);
  } else g.caption(subtitle, x, cy + 25, 14, 143);
  g.hit(id, title + ' ' + subtitle, x, cy, 154, 91, go);
}
function heading(g: Game, y: number) {
  const s = g.save;
  g.text(
    localRegion(s).name + ' · 已建 ' + s.lot.pieces.length + '/' + capacity,
    127,
    y,
    15,
    leaf,
    177,
  );
  g.p.image('art9', 245, y, 23);
  g.text(s.coins, 294, y, 16, brown, 85);
}
function guide(g: Game) {
  const b = g.builder;
  const y = g.panel('从一块地板开始', 505, () => b.guide(g, false));
  g.p.image('@wood', 82, y + 66, 34);
  g.text('× 2', 116, y + 66, 16, leaf);
  g.p.image('@nails', 166, y + 66, 31);
  g.text('× 1', 199, y + 66, 16, leaf);
  g.caption('每园免费送', 272, y + 66, 14, 87);
  const tips = [
    ['@plan', '先在院里试摆', '点地选位 · 拖动平移 · 双指缩放'],
    ['@bill', '自己做最省钱', '也能买半成品，或直接买成品'],
    ['@layers', '先铺地、立架，再盖顶', '滑动工作台，离开后能接着搭'],
    ['@shift', '整理院子', '选中构件，换层、改色或搬家'],
  ];
  tips.forEach(([icon, title, detail], i) => {
    const cy = y + 127 + i * 78;
    g.rect(mid, cy, 308, 70, '#fff9e9', 15, '#dcb777');
    g.p.image(icon, 72, cy, 46);
    g.text(title, 217, cy - 13, 15, leaf, 226);
    g.caption(detail, 217, cy + 13, 13, 226);
  });
  g.button('skip-build', '看图册', 109, y + 449, 126, () => b.guide(g, false), 'milk');
  g.button('try-deck', '试铺木地板', 262, y + 449, 158, () => b.guide(g, true));
}
// The H5 developer toggle can move independently of the safe area. Keep
// the row tappable on a compact phone even when it starts over the last tab.
function tabRow(g: Game, y: number, n: number) {
  const t = g.overlay?.();
  const left =
    t && t.right - g.pad < 98 && t.bottom > y - 25 && t.top < y + 25
      ? Math.max(33, t.right - g.pad + 4)
      : 33;
  const right =
    t && t.left - g.pad > 292 && t.bottom > y - 25 && t.top < y + 25
      ? Math.min(357, t.left - g.pad - 4)
      : 357;
  const step = (right - left) / n;
  return { at: (i: number) => left + (i + 0.5) * step, width: step - 5 };
}
function book(g: Game) {
  const b = g.builder,
    s = g.save;
  const y = g.panel('搭建图册', 601, () => b.close(g));
  g.p.image('@plan', 57, y + 60, 29);
  g.caption(groups[b.tab].name + ' · 试摆免费', 139, y + 60, 15, 131);
  g.p.image('art9', 244, y + 60, 23);
  g.text(s.coins, 296, y + 60, 16, brown, 87);
  const row = tabRow(g, y + 108, groups.length);
  groups.forEach(({ name }, i) =>
    g.button(
      'plans-' + i,
      name,
      row.at(i),
      y + 108,
      row.width,
      () => {
        b.tab = i;
        b.page = 0;
      },
      b.tab === i ? 'green' : 'milk',
      39,
      15,
    ),
  );
  const list = groups[b.tab].ids;
  if (b.tab === 5) library(g, y + 189);
  list.slice(b.page * 6, b.page * 6 + 6).forEach((id, i) => {
    const plan = plans[id],
      keys = plan.cells.map((cell) => cell[2]);
    const amt = quote(keys, s.lot.stock, 0);
    const use = (
      {
        17: '坐看果园',
        19: '夜间照明',
        20: '摆摊卖果',
        21: '整排浇水',
        23: '伙伴小憩',
        24: '晾晒增收',
        27: '围坐取暖',
        29: '晒果摆摊',
      } as Record<number, string>
    )[id];
    const text = amt.ready
      ? '仓库有成品'
      : amt.cost
        ? (use ? use + ' · ' : '自制补料 ') + amt.cost + ' 金币'
        : '自制 · 材料齐全';
    card(
      g,
      'plan-' + id,
      plan.name,
      text,
      i,
      y + 189,
      (x, y) => {
        swatch(g, id + productBase, x, y);
      },
      () => b.choose(g, id),
    );
  });
  if (list.length > 6)
    g.pager('plans', b.page, Math.ceil(list.length / 6), y + 467, (n) => (b.page = n));
  else
    g.text(
      b.tab === 5
        ? '各园共用图纸 · 备料用本园的库存'
        : [
            '拼成一排，也可以一次铺一片',
            '点格子，转向选择围哪一边',
            '先立屋架，再把屋顶放到同一格',
          ][b.tab],
      mid,
      y + 466,
      15,
      leaf,
      315,
    );
  g.button('build-guide', '指引', 72, y + 539, 64, () => b.show(g, 'guide'), 'milk', 46, 15);
  g.button('supplies', '建材铺', 163, y + 539, 96, () => b.market(g), 'milk');
  const ready = s.lot.drying.find((d) => d.until <= s.now);
  g.button('arrange', '整理院子', 282, y + 539, 126, () =>
    b.edit(g, ready?.rack ?? s.lot.pieces.length - 1),
  );
}
function supply(g: Game) {
  const b = g.builder,
    s = g.save;
  const y = g.panel('建材铺', 601, () => b.back(g));
  heading(g, y + 60);
  const row = tabRow(g, y + 109, 4);
  ['原料', '半成品', '成品', '仓库'].forEach((t, i) =>
    g.button(
      'shelf-' + i,
      t,
      row.at(i),
      y + 109,
      row.width,
      () => {
        b.shelf = i;
        b.supplyPage = 0;
      },
      i === b.shelf ? 'green' : 'milk',
      38,
      15,
    ),
  );
  const list = stockItems
    .map((_, id) => id)
    .filter((i) => (b.shelf === 3 ? s.lot.stock[i] : Math.min(Math.floor(i / 10), 2) === b.shelf));
  if (!list.length) {
    g.p.image('satchel', mid, y + 246, 97);
    g.text('仓库空了，先去采买些木板吧', mid, y + 339, 16);
  }
  if (b.supplyPage * 6 >= list.length) b.supplyPage = 0;
  list.slice(6 * b.supplyPage, 6 * b.supplyPage + 6).forEach((id, i) => {
    const a = stockItems[id];
    card(
      g,
      'supply-' + id,
      a.name,
      a.price + ' 金币 · 存 ' + s.lot.stock[id],
      i,
      y + 189,
      (x, y) => swatch(g, id, x, y),
      () => {
        b.item = id;
        b.qty = 1;
        b.show(g, 'item');
      },
    );
  });
  g.pager('supply', b.supplyPage, Math.ceil(list.length / 6), y + 463, (n) => (b.supplyPage = n));
  if (list.length < 7) g.text('仓库只供本园使用，金币各园共用', mid, y + 460, 15, leaf, 312);
  g.button('supply-return', '返回', 108, y + 537, 120, () => b.back(g), 'milk');
  g.button('supply-build', s.lot.job ? '继续施工' : '去搭建', 254, y + 537, 156, () =>
    s.lot.job ? b.enter(g) : b.show(g, 'catalog'),
  );
}
function item(g: Game) {
  const b = g.builder,
    id = b.item,
    a = stockItems[id],
    s = g.save;
  const y = g.panel(a.name, 548, () => b.back(g));
  const stock = s.lot.stock,
    cost = a.price * b.qty;
  const craft = id >= partBase && id < productBase;
  swatch(g, id, mid - 89, y + 100, 1.8);
  g.text('单价 ' + a.price + ' 金币', mid + 49, y + 78, 19);
  g.text('本园库存 ' + stock[id], mid + 49, y + 113, 17, leaf, 165);
  g.text(a.note, mid, y + 170, 16, brown, 306);
  g.rect(mid, y + 247, 302, 94, '#fef8e7', 14, '#dab371');
  if (a.recipe.length) {
    g.text(craft ? '自己加工所需' : '每件装配所需', mid, y + 222, 15, leaf);
    g.text(
      a.recipe.map(([i, n]) => num(i) + '×' + n * (craft ? b.qty : 1)).join('  '),
      mid,
      y + 254,
      17,
      brown,
      279,
    );
    if (craft)
      g.text(
        '现有 ' + a.recipe.map(([i]) => num(i) + '×' + stock[i]).join('  '),
        mid,
        y + 278,
        13,
        leaf,
      );
  } else {
    g.text('可加工成', mid, y + 226, 15, leaf);
    g.text(
      stockItems
        .slice(partBase, productBase)
        .filter((t) => t.recipe.some(([i]) => i === id))
        .map((v) => v.name)
        .join('、'),
      mid,
      y + 263,
      17,
      brown,
      286,
    );
  }
  g.button('less', '−', 71, y + 337, 54, () => b.qty--, b.qty > 1 ? 'milk' : 'off');
  g.text(b.qty + ' 件', 140, y + 337, 17);
  g.button('more', '＋', 207, y + 337, 54, () => b.qty++, b.qty < 99 ? 'milk' : 'off');
  g.button('five-more', '＋5', 292, y + 337, 78, () => (b.qty += 5), b.qty <= 94 ? 'milk' : 'off');
  g.text(
    '共用金币 ' + s.coins + '　·　合计 ' + cost,
    mid,
    y + 393,
    16,
    s.coins < cost ? red : leaf,
  );
  const full = stock[id] + b.qty + (s.lot.job?.held[id] ?? 0) > 9999;
  g.button(
    'buy-supply',
    full ? '仓库放不下' : s.coins < cost ? '还差 ' + (cost - s.coins) + ' 金币' : '买入 −' + cost,
    mid,
    y + 439,
    262,
    () => b.buy(g),
    full || s.coins < cost ? 'off' : 'green',
  );
  const enough = a.recipe.every(([i, n]) => stock[i] >= n * b.qty);
  if (craft)
    g.button(
      'craft',
      enough ? '用原料加工 × ' + b.qty : '原料不够，先去备料',
      mid,
      y + 494,
      238,
      () => b.buy(g, true),
      enough && !full ? 'milk' : 'off',
      40,
      16,
    );
  else if (id >= productBase && !s.lot.job)
    g.button(
      'place-supply',
      stock[id] ? '放到院里' : '先去试摆',
      mid,
      y + 494,
      202,
      () => b.choose(g, id - productBase),
      'milk',
      40,
      16,
    );
  else g.button('continue-buy', '继续选购', mid, y + 494, 176, () => b.back(g), 'milk', 40, 16);
}
function bill(g: Game) {
  const s = g.save,
    b = g.builder;
  const y = g.panel('备料清单', 595, () => b.back(g));
  const bill = b.bill(s);
  g.text(
    b.name + ' · ' + b.view.preview.length + ' 件　余额 ' + s.coins,
    mid,
    y + 61,
    17,
    leaf,
    312,
  );
  methods.forEach((label, i) => {
    const x = mid + (i - 1) * 105,
      cy = y + 129;
    const active = i === b.method;
    g.paper(x, cy, 97, 70, active ? 'green' : 'milk', 16);
    g.p.image(['@work', '@stack', 'kit18'][i], x - 24, cy - 14, 32);
    g.caption(label, x + 15, cy - 13, 14, 49, active);
    const value = b.bill(s, i as Method).cost;
    if (value) g.p.image('art9', x - 19, cy + 14, 20);
    g.text(
      value || '无需补款',
      x + (value ? 11 : 0),
      cy + 14,
      15,
      active ? cream : leaf,
      value ? 50 : 86,
    );
    g.hit('method-' + i, label + ' ' + value + ' 金币', x, cy, 97, 70, () => {
      b.method = i as Method;
      b.billPage = 0;
    });
  });
  const list = stockItems.map((_, i) => i).filter((i) => bill.buy[i] + bill.take[i] > 0);
  const rows = 5;
  g.caption('用料', 94, y + 193, 14);
  g.p.image('@bag', 179, y + 191, 28);
  g.p.image('@cart', 238, y + 191, 28);
  g.p.image('art9', 307, y + 192, 24);
  list.slice(b.billPage * rows, (b.billPage + 1) * rows).forEach((i, j) => {
    const cy = y + 222 + 34 * j;
    g.rect(mid, cy, 308, 32, j % 2 ? '#f2e1bb' : '#fff9ea', 8);
    swatch(g, i, 61, cy, 0.46);
    g.caption(num(i), 109, cy, 14, 63);
    g.text(bill.take[i] || '–', 179, cy, 15, leaf);
    g.text(bill.buy[i] || '–', 238, cy, 15);
    g.text(bill.buy[i] * stockItems[i].price, 307, cy, 15, red);
  });
  if (list.length > rows)
    g.pager('bill', b.billPage, Math.ceil(list.length / rows), y + 410, (n) => (b.billPage = n));
  else g.caption('先用库存，只买缺的材料', mid, y + 410, 14, 306);
  const sequence = stages({
    pieces: b.view.preview,
    held: bill.take.map((n, i) => n + bill.buy[i]),
    step: 0,
    built: [],
    method: b.method === 0 ? 0 : 1,
  });
  const prep = sequence.filter((t) => !t.items.length).length;
  const steps = bill.ready
    ? '到货即安放，可单件移动和收起'
    : sequence.length > 4
      ? (prep ? prep + ' 道加工 · ' : '') + (sequence.length - prep) + ' 层安装 · 中途离开自动保存'
      : sequence.map((t) => t.label).join(' › ');
  g.p.image('@layers', 62, y + 454, 27);
  g.caption(steps, 213, y + 454, 14, 268);
  const enough = bill.cost <= s.coins;
  g.text(
    enough
      ? '付款后还剩 ' + (s.coins - bill.cost) + ' 金币'
      : '还差 ' + (bill.cost - s.coins) + ' 金币，可以先去卖果',
    mid,
    y + 483,
    15,
    enough ? leaf : red,
    302,
  );
  g.button('adjust-build', '调整', 89, y + 538, 93, () => b.back(g), 'milk');
  if (!enough) {
    const value = amount(s);
    g.button(
      'earn-build',
      value ? '查看果篮 · 可卖 ' + value : '留好方案去采摘',
      247,
      y + 538,
      193,
      () => b.earn(g),
      'green',
      46,
      16,
    );
  } else
    g.button(
      'confirm-build',
      (bill.ready ? '确认放置' : '备料开工') + (bill.cost ? ' −' + bill.cost : ''),
      247,
      y + 538,
      193,
      () => b.confirm(g, bill.cost),
    );
}
function bench(g: Game, action: string) {
  const tool = g.builder.bench;
  tool.action = action;
  const { effort, hand, lift, pressed } = tool;
  const y = g.h - 130;
  const cement = action === '拌砂浆',
    straw = action === '扎束编草',
    saw = action === '锯木下料';
  g.rect(mid, y, 303, 51, '#91613c', 12, '#6d3d21');
  if (cement) {
    g.rect(mid, y, 287, 39, '#a29781', 8);
    for (let i = 0; i < 48; i++) {
      const x = mid + Math.sin(i * 77 + effort * 7) * 130,
        h = Math.cos(i * 39 + effort * 7) * 13;
      g.rect(
        x,
        y + h,
        (1 - effort) * 7 + 1,
        (1 - effort) * 6 + 1,
        i % 2 ? '#e1d3bc' : '#746f62',
        4,
      );
    }
    g.p.image(sign('trowel'), hand, y - 4 + lift * 0.74, 51);
  } else if (action === '制坯烧瓦') {
    g.rect(mid, y, 287, 39, '#75412a', 8);
    for (let i = 0; i < 9; i++) {
      const x = mid - 119 + 30 * i;
      const shaped = pressed.has(i);
      g.rect(x, y, 25, shaped ? 32 : 22, shaped ? '#47637a' : '#c67547', shaped ? 4 : 11);
      if (shaped) {
        g.rect(x - 6, y, 5, 32, '#7290a3', 3);
        g.rect(x + 7, y, 3, 32, '#314558', 2);
      }
    }
    g.rect(hand, y, 27, 45, '#c7955b', 5, '#663617', 2);
    g.rect(hand, y, 9, 35, '#efc588', 4);
  } else if (action === '缝制篷布') {
    g.rect(mid, y, 287, 39, '#56877f', 8);
    for (let i = 0; i < 19; i++) {
      const x = mid - 120 + (240 * i) / 18;
      g.rect(x, y, 8, 3, pressed.has(i) ? '#ffdc94' : '#375958', 2);
    }
    g.rect(hand, y - 9, 5, 31, '#e8f5ee', 3, '#555c5e');
  } else {
    for (let j = 0; j < (straw ? 7 : 3); j++) {
      const row = straw ? 6 : 13;
      const yy = y + (j - (straw ? 3 : 1)) * row;
      g.rect(
        mid,
        yy,
        279 + Math.sin(j * 5) * 6,
        row - 1,
        straw ? (j % 2 ? '#eab24f' : '#ffdb71') : j % 2 ? '#c18646' : '#e9b36a',
        2,
      );
      g.rect(mid + Math.sin(j * 3) * 33, yy - 1, 129 + j * 4, 1.4, '#8a4e21a0', 1);
    }
    if (saw) {
      g.rect(hand, y - 3, 92, 15, '#c3cbca', 3, '#58656a');
      for (let i = -5; i < 6; i++) g.text('▼', hand + i * 8, y + 6, 10, '#797f78');
      g.rect(hand + 43, y - 5, 23, 25, '#9b3c1d', 6, '#603627');
      g.rect(hand + 43, y - 5, 10, 10, '#472316', 3);
    } else {
      for (let i = 0; i < 6; i++)
        g.rect(
          mid - 120 + 48 * i,
          y,
          pressed.has(i) ? 7 : 3,
          46,
          pressed.has(i) ? '#b2723d' : '#fff1b9',
          4,
          '#704328',
        );
      swatch(g, straw ? 6 : 7, hand, y, 0.92);
    }
  }
  g.progress(mid, y + 35, 293, effort);
}
function pegs(g: Game, items: Piece[], built: number[], step: number) {
  const v = g.builder.view;
  const marks: { x: number; y: number }[] = [];
  for (const [i, p] of items.entries()) {
    if (built.includes(i)) continue;
    const pin = pinAt(p),
      layer = designs[p.k].layer;
    if (layer === 'edge' || layer === 'frame') pin[1] *= 0.63;
    const pt = project(v.view, pin);
    const x = pt.x - g.pad,
      y = pt.y;
    if (
      pt.z < 0 ||
      x < g.left + 32 ||
      x > g.right - 32 ||
      y < 94 ||
      y > g.h - 267 ||
      marks.some((m) => Math.hypot(m.x - x, m.y - y) < 51) ||
      g.hits.some((h) => Math.abs(h.x - x) < h.w / 2 + 25 && Math.abs(h.y - y) < h.h / 2 + 25)
    )
      continue;
    g.rect(x, y + 3, 36, 36, '#5b3c248f');
    g.rect(x, y, 35, 35, '#f5ba45', 18, '#fff8c0', 2);
    g.text('＋', x, y, 24, brown);
    g.hit('fit-' + i, '安放' + designs[p.k].name, x, y, 50, 50, () => g.builder.work(g, step, i));
    marks.push({ x, y });
  }
}
function site(g: Game) {
  const b = g.builder,
    v = b.view,
    s = g.save,
    j = s.lot.job;
  const top = g.belowMenu(mid, g.safeY(39), 365, 54);
  const x = g.left + 36;
  if (v.framing) boxOutline(g);
  g.button(
    'close',
    b.mode === 'work' ? '稍后再建' : b.mode === 'move' || v.framing ? '返回整理' : '图册',
    g.left + 57,
    top,
    94,
    () => b.back(g),
    'milk',
    41,
    15,
  );
  g.rect(mid, top, 166, 34, '#2d261bdb', 17, '#fff3b590');
  g.caption(localRegion(s).name, mid - 42, top, 13, 71, true);
  g.p.image('art9', mid + 2, top, 21);
  g.text(s.coins, mid + 46, top, 14, cream, 62);
  if (b.mode === 'work' && b.backPage === 'play') {
    const status = g.trial ? '试搭中' : g.saving ? '保存中' : g.store.failed ? '未保存' : '已保存';
    g.rect(g.right - 53, top, 87, 34, '#2d261bc9', 17);
    g.p.image(
      g.trial ? '@work' : g.saving ? '@time' : g.store.failed ? '@close' : '@check',
      g.right - 77,
      top,
      27,
    );
    g.caption(status, g.right - 36, top, 13, 46, true);
  } else
    g.button(
      'leave-site',
      '回园',
      g.right - 52,
      top,
      84,
      () => {
        b.backPage = 'play';
        b.close(g);
      },
      'green',
      41,
      15,
    );
  if (!v.bench) {
    g.button('site-in', '＋', x, top + 68, 45, () => v.magnify(1.28), 'milk', 42, 22);
    g.button('site-out', '−', x, top + 124, 45, () => v.magnify(1 / 1.28), 'milk', 42, 22);
  }
  const overlay = g.overlay?.();
  const rightTop =
    overlay && overlay.right > g.w - 91 && overlay.top < top + 210 && overlay.bottom > top + 41
      ? Math.max(top, Math.min(overlay.bottom - 38, g.h - 475))
      : top;
  const y = g.h - 106;
  g.rect(mid, y, 366, 178, '#fff2d4f7', 22, '#a66a32', 2);
  if (v.framing) return boxTools(g, y);
  if (b.mode === 'edit' && s.lot.pieces.length)
    g.button('frame-box', '框选', x + 7, top + 180, 62, () => b.frame(g), 'green', 42, 15);
  if (!v.bench)
    g.button(
      'turn-view',
      '转视角',
      g.right - 46,
      rightTop + 68,
      72,
      () => {
        v.yaw += Math.PI / 2;
      },
      'milk',
      41,
      14,
    );
  if (!v.bench)
    g.button(
      'overhead',
      v.overhead ? '斜看' : '俯视',
      g.right - 46,
      rightTop + 124,
      72,
      () => {
        v.overhead = !v.overhead;
      },
      'milk',
      41,
      14,
    );
  if (
    s.lot.pieces.some((p) => designs[p.k].layer === 'roof') &&
    b.mode !== 'work' &&
    b.mode !== 'finish'
  )
    g.button(
      'hide-roof',
      v.layersHidden ? '看顶' : '揭顶',
      g.right - 46,
      rightTop + 180,
      72,
      () => {
        v.layersHidden = !v.layersHidden;
      },
      'milk',
      41,
      14,
    );
  const title = (t: string) => g.text(t, mid, y - 62, 18, brown, 312);
  const caption = (t: string) =>
    g.tag(t, mid, y - 114, Math.min(355, Math.max(189, t.length * 15 + 30)), 14);
  const k = g.clock - b.pulse;
  if (!s.reduced && k < 0.65) {
    for (let i = 0; i < 11; i++) {
      const t = i * 2.4;
      g.p.image(
        'spark',
        mid + Math.sin(t) * (18 + 98 * k),
        g.h * 0.413 + Math.cos(t) * 57 - 111 * k,
        27 * (1 - k / 0.65),
      );
    }
  }
  if (b.mode === 'work' && j) {
    const seq = stages(j),
      step = seq[j.step];
    const stepId = j.step;
    const action = () => b.work(g, stepId);
    title(
      (step.batch ? step.label : '施工中') + ' · 第 ' + (j.step + 1) + ' / ' + seq.length + ' 步',
    );
    if (!step.items.length) {
      const parts = step.batch ?? [];
      const n = parts.length;
      for (const [i, { id, count }] of parts.entries()) {
        const length = Math.min(135, 351 / n);
        const x = mid + (i - (n - 1) / 2) * length;
        g.rect(x, top + 61, length - 6, 45, '#2d261bcd', 16, '#fff3b590');
        swatch(g, id, x - length / 2 + 23, top + 61, 0.52);
        g.caption(num(id), x + 16, top + 52, 12, length - 47, true);
        g.text('×' + count, x + 16, top + 70, 14, cream, length - 47);
      }
      bench(g, step.label);
    } else {
      pegs(g, step.items, j.built, j.step);
      g.progress(mid, y - 24, 299, (j.step + j.built.length / step.items.length) / seq.length);
      const next = j.step === seq.length - 1 ? '最后一道工序' : '接下来 · ' + seq[j.step + 1].label;
      g.text(
        '本层 ' + j.built.length + '/' + step.items.length + '　' + next,
        mid,
        y + 4,
        15,
        leaf,
      );
    }
    g.button('stop-work', '撤工', 94, y + 46, 98, () => b.show(g, 'stop'), 'milk');
    g.button(
      'work-step',
      (step.batch ? '自动完成 · ' : step.items.length > 1 ? '整层 · ' : '') + step.label,
      244,
      y + 46,
      181,
      action,
      step.batch ? 'milk' : 'green',
    );
    caption(step.items.length ? '点 ＋ 逐件安装 · 每次完工自动保存' : '在桌面或下方' + b.bench.cue);
  } else if (b.mode === 'finish') {
    title('完工了 · ' + b.last.length + ' 件');
    if (s.lot.pieces.length === 1 && b.last[0]?.k === 0) {
      g.button(
        'try-dryer',
        '试搭晾果架 · 3 颗果晾 90 秒卖 5 颗价',
        mid,
        y - 13,
        319,
        () => b.choose(g, 24),
        'milk',
        42,
        15,
      );
    } else {
      g.p.image('@shift', mid - 112, y - 19, 30);
      g.caption('收回仓库、改色、换位置', mid + 13, y - 19, 15, 228);
    }
    if (b.canRepeat)
      g.button(
        'repeat-build',
        b.recipe < 12 ? '接着铺' : '再做一件',
        85,
        y + 41,
        97,
        () => b.again(g),
        'milk',
        46,
        15,
      );
    else g.button('build-more', '继续搭', 85, y + 41, 97, () => b.show(g, 'catalog'), 'milk');
    g.button(
      'edit-built',
      '整理',
      189,
      y + 41,
      88,
      () => b.edit(g, s.lot.pieces.length - 1),
      'milk',
    );
    g.button('walk-to', '去看看', 296, y + 41, 109, () => b.look(g));
  } else if (b.mode === 'edit') {
    const index = v.selected,
      p = s.lot.pieces[index];
    const batch = s.lot.drying.find((d) => d.rack === index);
    title(
      batch
        ? species[batch.kind] + (batch.until <= s.now ? '干可收 · 去看看' : ' · 晾晒中')
        : p
          ? designs[p.k].name + ' · ' + paints[p.c]
          : '整理院子 · ' + s.lot.pieces.length + ' 件',
    );
    caption(s.lot.pieces.length ? '点已建构件选中 · 同格可换层' : '还没有构件，去图册选一种吧');
    const btn = (id: string, t: string, n: number, f: () => void, enabled = true) =>
      g.button(id, t, mid + (n - 1.5) * 82, y - 9, 75, f, enabled ? 'milk' : 'off', 40, 15);
    const next = (dir: number) =>
      b.edit(g, (index < 0 ? 0 : index + dir + s.lot.pieces.length) % s.lot.pieces.length);
    btn('prev-built', '上一件', 0, () => next(-1), !!s.lot.pieces.length);
    btn('next-built', '下一件', 1, () => next(1), !!s.lot.pieces.length);
    btn('cycle-layer', '换层', 2, () => b.edit(g, b.nextLayer(g)), !!p && b.nextLayer(g) !== index);
    btn('undo-edit', '撤销', 3, () => b.undo(g), b.canUndo);
    if (p) {
      const pt = project(v.view, pinAt(p));
      if (pt.z > 0 && pt.x > 80 && pt.x < g.w - 84 && pt.y > 110 && pt.y < g.h - 243) {
        g.p.image('halo', pt.x - g.pad, pt.y, 54, 22);
        g.tag('▼ ' + designs[p.k].name, pt.x - g.pad, pt.y - 33, 112, 14);
      }
      g.button('pack', '收回仓库', 84, y + 49, 100, () => b.applyEdit(g, true), 'milk', 43, 15);
      g.button('edit-piece', '移动改色', 194, y + 49, 103, () => b.move(g), 'milk', 43, 15);
      g.button('walk-piece', '去看看', 305, y + 49, 99, () => b.look(g, [p]));
    } else g.button('new-plan', '选一张图纸', mid, y + 49, 208, () => b.show(g, 'catalog'));
  } else {
    const quantity = v.preview.length;
    // Show which side opens to the garden after rotating a house, even
    // when its roof hides the doorway. This marker has no touch target.
    if (quantity > 1 && !v.error) {
      const entrances: { x: number; y: number }[] = [];
      for (const gate of v.preview) {
        if (gate.k !== 10) continue;
        const point = add(baseOf(gate), rad((gate.r * Math.PI) / 2, 1.13));
        const at = project(v.view, point),
          x = at.x - g.pad;
        if (
          at.z <= 0 ||
          x < g.left + 23 ||
          x > g.right - 23 ||
          at.y < top + 50 ||
          at.y > y - 151 ||
          entrances.some((other) => Math.hypot(x - other.x, at.y - other.y) < 43) ||
          g.hits.some(
            (h) => Math.abs(h.x - x) < h.w / 2 + 19 && Math.abs(h.y - at.y) < h.h / 2 + 19,
          )
        )
          continue;
        g.rect(x, at.y + 2, 35, 35, '#43260c88');
        g.rect(x, at.y, 34, 34, '#ffe197', 17, '#fff8d3', 2);
        g.p.image('@steps', x, at.y, 26);
        entrances.push({ x, y: at.y });
      }
    }
    title(b.name + ' · ' + quantity + ' 件');
    if (v.error) {
      g.rect(mid, y - 115, 338, 34, '#88341eef', 16, '#ffd5b1');
      g.text('×  ' + v.error, mid, y - 115, 15, cream, 315);
    } else caption(b.mode === 'move' ? '移动和换色免费' : '点地选位 · 拖动平移 · 双指缩放');
    const tool = (id: string, label: string, x: number, w: number, f: () => void) => {
      g.button(
        id,
        label,
        x,
        y - 11,
        w,
        () => {
          f();
          b.update(g, id !== 'paint' && quantity > 0);
        },
        'milk',
        40,
        15,
      );
    };
    const floor = b.repeat && b.recipe < 6;
    tool('orientation', '转向', floor ? 51 : 67, floor ? 53 : 62, () => (b.r = (b.r + 1) % 4));
    tool(
      'paint',
      (b.c < 0 ? '原配色' : paints[b.c]) + ' ›',
      floor ? 112 : 145,
      floor ? 61 : 78,
      () => (b.c = b.sketch && b.c === 3 ? -1 : (b.c + 1) % 4),
    );
    if (b.c >= 0)
      g.rect(
        floor ? 127 : 161,
        y - 3,
        14,
        14,
        ['#dfa366', '#bd5542', '#45988b', '#ffeed1'][b.c],
        7,
        '#704124',
        1.5,
      );
    if (b.repeat) {
      tool(
        'shorten',
        '−',
        floor ? 169 : 226,
        floor ? 43 : 59,
        () => (b.count = Math.max(1, b.count - 1)),
      );
      tool(
        'line-length',
        (floor ? '长' : '连') + b.count + '＋',
        floor ? 224 : 303,
        floor ? 59 : 81,
        () => (b.count = (b.count % 8) + 1),
      );
      if (floor) {
        tool('narrow', '−', 279, 43, () => (b.width = Math.max(1, b.width - 1)));
        tool('line-width', '宽' + b.width + '＋', 334, 59, () => (b.width = (b.width % 4) + 1));
      }
    } else {
      g.text(
        b.mode === 'move'
          ? '点空地重新定位'
          : b.sketch
            ? '材料按本园库存结算'
            : b.recipe < designs.length
              ? designs[b.recipe].note
              : '完工后可逐件调整',
        272,
        y - 11,
        14,
        leaf,
        151,
      );
    }
    g.button('cancel-preview', '取消', 91, y + 48, 100, () => b.back(g), 'milk', 44);
    const moving = b.mode === 'move';
    const price = b.bill(s, 0).cost;
    g.button(
      'plan-check',
      moving ? '确认调整' : '备料清单' + (price ? ' · ' + price + ' 起' : ''),
      247,
      y + 48,
      190,
      () => {
        if (moving) b.applyEdit(g);
        else {
          b.billPage = 0;
          b.show(g, 'bill');
        }
      },
      v.error ? 'off' : 'green',
      44,
      16,
    );
  }
}
function dryer(g: Game) {
  const s = g.save,
    b = g.builder,
    d = s.lot.drying.find((batch) => batch.rack === b.rack);
  const y = g.panel('晾果架', 428, () => b.back(g));
  const list = s.basket.map((_, i) => i).filter((i) => s.basket[i] >= 3);
  const kind = d?.kind ?? b.fruit;
  const ready = !!d && d.until <= s.now;
  const has = !!d || list.length > 0;
  g.p.image(has ? fruitArt(kind) : 'art8', mid, y + 127, 109);
  if (!d && list.length > 1)
    for (const dir of [-1, 1])
      g.button(
        dir < 0 ? 'fruit-prev' : 'fruit-next',
        dir < 0 ? '‹' : '›',
        mid + dir * 111,
        y + 123,
        49,
        () => (b.fruit = list[(list.indexOf(kind) + dir + list.length) % list.length]),
        'milk',
        46,
        23,
      );
  g.text(has ? species[kind] + ' × 3' : '同一种水果要摘够 3 颗', mid, y + 212, 20);
  g.text(
    has ? '果干可卖 ' + driedValue(kind) + ' 金币' : '采摘后带到这里晾晒',
    mid,
    y + 251,
    17,
    leaf,
  );
  g.text(
    d
      ? ready
        ? '晒好了，收下货款吧'
        : '还要 ' + Math.ceil((d.until - s.now) / 1000) + ' 秒'
      : '每架可晒一批 · 现实时间 90 秒',
    mid,
    y + 294,
    15,
    brown,
    317,
  );
  g.button(
    'dry-action',
    d ? (ready ? '收取货款' : '正在晾晒') : has ? '放上晾架' : '回果园',
    mid,
    y + 363,
    194,
    () => (has ? b.dry(g, !!d) : g.play()),
    d && !ready ? 'off' : 'green',
  );
}
export function buildingMenu(g: Game) {
  const b = g.builder;
  switch (b.screen) {
    case 'slots':
    case 'erase':
    case 'replace':
    case 'sketch':
      return sketchMenu(g);
    case 'guide':
      return guide(g);
    case 'catalog':
      return book(g);
    case 'site':
      return site(g);
    case 'supply':
      return supply(g);
    case 'item':
      return item(g);
    case 'bill':
      return bill(g);
    case 'dryer':
      return dryer(g);
    case 'stop': {
      const y = g.panel('撤下工地', 281, () => b.back(g));
      g.text('所有用料回到本园仓库', mid, y + 90, 18);
      g.text('已买的材料保留，金币不退还', mid, y + 138, 16, leaf, 307);
      g.button('keep-work', '继续搭建', 114, y + 212, 142, () => b.back(g));
      g.button('return-stock', '撤工回收', 273, y + 212, 139, () => b.stop(g), 'milk');
    }
  }
}
