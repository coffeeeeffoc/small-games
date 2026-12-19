import type { Game } from './Game';
import { brown, leaf, mid } from './Board';
import {
  catalog,
  canExpand,
  plantCount,
  seedRoom,
  returnSeed,
  currentTree,
  equip,
  icon,
  names,
  owned,
  petNames,
  prices,
  purchase,
  tabs,
  unlocked,
  values,
} from './Orchard';
import { canFeed, columns, duration, varieties } from './Crops';

export function market(g: Game) {
  const { save: s, p } = g;
  const y = g.panel('果园商店', 598, () => g.play());
  g.button(
    'gallery',
    '花园图鉴 · 装饰 / 天气 / 时光',
    mid,
    y + 551,
    298,
    () => g.go('gallery'),
    'green',
    43,
    16,
  );
  p.image('art9', 66, y + 61, 22);
  g.text(s.coins, 111, y + 61, 16, brown, 66);
  if (g.host.debug)
    g.button('dev-coins', '试用金币 +1000', 249, y + 59, 156, () => g.addCoins(), 'milk', 36, 15);
  else
    g.text(
      [
        seedRoom(s)
          ? '挑一袋种子，在地图选地'
          : canExpand(s)
            ? '地块已分配，可以扩建'
            : '地块已分配，可退回余种',
        '浇过水才能施肥',
        '挑一只猫来陪你',
        '带一只狗来看园',
        '先试穿，再决定',
      ][g.tab],
      237,
      y + 61,
      14,
      brown,
      210,
    );
  tabs.forEach((name, i) =>
    g.button(
      'tab-' + i,
      name,
      mid + (i - 2) * 65,
      y + 109,
      59,
      () => {
        g.tab = i;
        g.quantity = 1;
      },
      i === g.tab ? 'green' : 'milk',
      40,
      15,
    ),
  );
  const list = catalog[g.tab];
  list.forEach((n, j) => {
    const x = mid + (j % 2 ? 83 : -83);
    const seed = n < 8,
      pet = n >= 8 && n < 16;
    const secret = seed && !unlocked(s, n);
    const id = 'item-' + n,
      cy = y + (seed ? 189 : 231) + Math.floor(j / 2) * (seed ? 92 : 184);
    const has = owned(s, n);
    const active = pet ? has : n === 16 + s.outfit;
    const label = secret ? '隐藏树' : names[n] + (seed ? '种子' : '');
    const size = seed ? 86 : 174;
    g.rect(x, cy + 2, 155, size, '#bd8a56', 16);
    g.rect(
      x,
      cy,
      155,
      size,
      g.pressed === id ? '#ffe1a5' : active ? '#ebf2c3' : '#fff8e9',
      16,
      active ? '#678647' : '#d7af70',
      1.4,
    );
    if (secret) g.text('?', x - 43, cy, 34, '#ad8343');
    else if (pet) p.image(icon(n), x, cy - 24, 142, 108);
    else p.image(icon(n), seed ? x - 43 : x, cy - (seed ? 0 : 29), seed ? 57 : 111);
    const cx = seed ? x + 29 : x,
      ty = cy + (seed ? -16 : 46);
    g.text(label, cx, ty, seed ? 14 : 16, brown, seed ? 94 : 138);
    if (has || secret)
      g.text(
        secret
          ? '摘 ' + (n === 6 ? 36 : 72) + ' 颗'
          : active
            ? pet
              ? '在园里'
              : '穿戴中'
            : '已拥有',
        cx,
        ty + 25,
        14,
        active ? leaf : '#9b5921',
        96,
      );
    else {
      p.image('art9', cx - 19, ty + 24, 19);
      g.text(prices[n], cx + 10, ty + 24, 15, '#8c5019', 44);
    }
    if (seed && !secret && s.seeds[n]) g.text('已有 ' + s.seeds[n], cx, ty + 47, 12, leaf, 88);
    g.hit(
      id,
      label + (has ? '，已拥有' : secret ? '' : '，' + prices[n] + '金币'),
      x,
      cy,
      154,
      size,
      () => {
        g.selected = n;
        g.quantity = 1;
        g.go('detail');
      },
    );
  });
  if (g.tab === 1) {
    for (const i of [0, 1]) {
      const y1 = y + 355 + i * 62;
      g.rect(mid, y1, 309, 57, '#f3dfbcd0', 15);
      g.text(names[20 + i] + ' × ' + s.feed[i], 111, y1, 15);
      g.text(i ? '剩余时间缩短 80%' : '剩余时间缩短 50%', 247, y1, 15, leaf);
    }
    g.text('每轮生长可施一次，肥料不会过期', mid, y + 462, 14);
    if (canFeed(currentTree(s), s.now) && g.camera.mode === 'tree')
      g.button('use-feed', '回树下施肥', mid, y + 497, 177, () => g.go('feed'), 'green', 39, 15);
  }
}
export function detail(g: Game) {
  const n = g.selected,
    s = g.save,
    seed = n < 8,
    secret = seed && !unlocked(s, n),
    pet = n >= 8 && n < 16,
    feed = n >= 20;
  const has = owned(s, n),
    room = seed ? seedRoom(s) : 99,
    packed = seed && !secret && !room,
    empty = s.plots.length - plantCount(s),
    canBuy = s.coins >= prices[n] * g.quantity && g.quantity <= room;
  const label = secret
    ? '神秘种子'
    : pet
      ? names[n] + ' · ' + petNames[n - 8]
      : names[n] + (seed ? '种子' : '');
  const close = () => g.shop(g.tab);
  let y = 0;
  if (pet) {
    y = g.h - 192;
    g.p.image('paper', mid, y + 86, 367, 196);
    g.text(label, mid, y + 33, 22, brown);
    g.text('拖动旋转，左右看看它', mid, y + 65, 14);
    g.button('close', '×', g.right - 37, 43, 43, close, 'milk', 43, 26);
    g.tag('我的金币 ' + s.coins, g.left + 87, 43, 139);
  } else {
    const top = g.panel(label, 482, close);
    if (secret) g.text('?', mid, top + 144, 105, '#af8044');
    else if (seed && s.seeds[n]) g.p.image(icon(n), mid - 57, top + 143, 158);
    else g.p.image(icon(n), mid, top + 141, 172);
    const desc = secret
      ? '累计摘 ' + (n === 6 ? 36 : 72) + ' 颗果子，送一袋种子'
      : seed
        ? '首批果约 ' + duration(varieties[n].grow) + ' · 每颗卖 ' + values[n] + ' 金币'
        : feed
          ? '施肥后，剩余时间缩短 ' + (n === 20 ? '50%' : '80%')
          : '永久装扮 · 挑好后可以随时换回';
    g.text(desc, mid, top + 249, 16, brown, 314);
    g.text(
      secret
        ? '已摘 ' + s.picked + ' 颗' + (n === 6 ? '，有机会提前发现' : '')
        : seed
          ? '自动果期 ' + varieties[n].period / 3600000 + ' 小时 · 每轮分三批成熟'
          : feed
            ? '每轮施一次 · 已有 ' + s.feed[n - 20] + ' 袋'
            : has
              ? '已经拥有'
              : '我的金币 ' + s.coins,
      mid,
      top + 281,
      15,
    );
    if (seed && !secret && s.seeds[n]) {
      g.text('未播种 ' + s.seeds[n] + ' 袋', mid + 90, top + 109, 14, brown, 122);
      g.button(
        'return-seed',
        '退 1 袋 · +' + prices[n],
        mid + 90,
        top + 159,
        119,
        () => {
          void g.trade(
            (next) => returnSeed(next, n),
            () => {
              g.audio('coin');
              g.message('已退回 1 袋，收回 ' + prices[n] + ' 金币');
            },
          );
        },
        'milk',
        37,
        13,
      );
    }
    if (packed) {
      g.text(
        empty ? '背包里的种子够种完空地了' : '每块地都种上了果树',
        mid,
        top + 334,
        17,
        brown,
        312,
      );
      g.text(
        canExpand(s)
          ? '扩建后可以继续买种子'
          : empty
            ? '想换品种，可先退回未播种的种子'
            : '果园已经扩建到上限了',
        mid,
        top + 371,
        14,
        leaf,
        314,
      );
    } else if (!secret && (seed || feed)) {
      const have = Math.floor(s.coins / prices[n]);
      const row = seed && Math.min(have, room) >= columns;
      const center = row ? mid - 48 : mid;
      g.button(
        'less',
        '−',
        center - (row ? 77 : 95),
        top + 338,
        45,
        () => g.quantity--,
        g.quantity > 1 ? 'milk' : 'off',
        39,
        22,
      );
      g.text(g.quantity + ' 袋', center, top + 338, 18);
      g.button(
        'more',
        '＋',
        center + (row ? 77 : 95),
        top + 338,
        45,
        () => g.quantity++,
        g.quantity < Math.min(99, have, room) ? 'milk' : 'off',
        39,
        18,
      );
      if (row)
        g.button(
          'row-quantity',
          g.quantity === columns ? '选 1 袋' : '选 ' + columns + ' 袋',
          mid + 108,
          top + 338,
          87,
          () => {
            g.quantity = g.quantity === columns ? 1 : columns;
          },
          'milk',
          39,
          14,
        );
      g.text(
        '我的金币 ' + s.coins + (seed && room < 99 ? ' · 还可买 ' + room + ' 袋' : ''),
        mid,
        top + 379,
        14,
        brown,
        308,
      );
    }
    y = top + 302;
  }
  const price = prices[n] * g.quantity;
  const text = packed
    ? canExpand(s)
      ? '去扩建果园'
      : empty
        ? '去地图播种'
        : '回到商店'
    : secret
      ? '回去采摘'
      : has
        ? pet
          ? '去看看它'
          : s.outfit === n - 16
            ? '已经穿上'
            : '换上它'
        : !canBuy
          ? '还差 ' + (price - s.coins) + ' 金币'
          : pet
            ? '领养 · ' + price + ' 金币'
            : (seed || feed ? '购买 ' + g.quantity + ' 袋' : '买下装扮') + ' · ' + price + ' 金币';
  g.button(
    'confirm',
    text,
    mid,
    y + 125,
    246,
    () => {
      if (secret) return g.play();
      if (packed) {
        if (canExpand(s)) {
          g.map();
          return g.go('expand');
        }
        if (empty) return g.map();
        return close();
      }
      void g.trade(
        (next) => {
          if (has) return equip(next, n);
          for (let i = 0; i < g.quantity; i++) if (!purchase(next, n)) return false;
          return true;
        },
        () => {
          g.audio('magic');
          if (seed) {
            g.map(n);
            g.message('种子已收好，选空地后点播种');
          } else if (feed) {
            if (g.camera.mode === 'tree' && canFeed(currentTree(s), s.now)) g.go('feed');
            else g.shop(1);
            g.message('已装进背包，生长时可在树下施肥');
          } else if (pet) {
            g.watchPet(n - 8);
            g.message('点一下' + petNames[n - 8] + '，摸摸头');
          } else if (has) {
            g.play();
            g.message('已换上' + names[n]);
          } else g.message('装扮已收好，点下方换上它');
        },
      );
    },
    (!has && !canBuy && !secret && !packed) || (has && !pet && s.outfit === n - 16)
      ? 'off'
      : 'green',
    50,
    18,
  );
}
export function feedPage(g: Game) {
  const s = g.save,
    t = currentTree(s);
  const y = g.panel('给' + names[t.kind] + '树施肥', 353, () => g.play());
  g.text(
    canFeed(t, s.now) ? '选一种肥料，每轮只用一次' : '本轮无需施肥，肥料可留到下次',
    mid,
    y + 66,
    15,
  );
  for (const i of [0, 1]) {
    const cy = y + 137 + 87 * i;
    g.rect(mid, cy, 311, 74, '#fff9e7', 18, '#cfad79');
    g.p.image(icon(20 + i), 76, cy, 55);
    g.text(names[20 + i] + ' × ' + s.feed[i], 165, cy - 13, 16);
    g.text('缩短 ' + (i ? '80%' : '50%') + ' 等待', 165, cy + 14, 14, leaf);
    g.button(
      'apply-' + i,
      s.feed[i] ? '施肥' : '去商店',
      295,
      cy,
      87,
      () => (s.feed[i] ? g.careTree(i) : g.shop(1)),
      !canFeed(t, s.now) && s.feed[i] ? 'off' : 'green',
      42,
      15,
    );
  }
  g.button('shop-feed', '购买肥料', mid, y + 303, 171, () => g.shop(1), 'milk', 41);
}
export function petPage(g: Game) {
  const { garden: s, p } = g;
  const ids = petNames.map((_, i) => i).filter((id) => s.pets & (1 << id));
  const rows = Math.ceil(ids.length / 2);
  const height = rows * 100 + 177;
  const y = g.panel(g.visitor ? '园中伙伴' : '我的伙伴', height, () => g.play());
  g.text('在园 ' + ids.length + ' 只 · 选一只和它玩', mid, y + 68, 15);
  ids.forEach((id, i) => {
    const x = mid + (i % 2 ? 82 : -82),
      cy = y + 137 + Math.floor(i / 2) * 100;
    const selected = g.camera.watching === id;
    const action = 'see-' + i;
    g.rect(x, cy + 2, 156, 91, '#c69458', 16);
    g.rect(
      x,
      cy,
      156,
      91,
      selected ? '#e3f0b8' : g.pressed === action ? '#ffe0a0' : '#fff9e8',
      16,
      selected ? '#638541' : '#d4ab75',
      2,
    );
    p.image(icon(id + 8), x - 31, cy - 7, 84, 64);
    g.text(petNames[id], x + 39, cy - 13, 17, brown, 66);
    g.text(names[id + 8], x + 39, cy + 10, 12, brown, 66);
    if (selected) g.text('正在看', x - 30, cy + 31, 11, leaf);
    g.hit(action, '选择' + petNames[id] + ' · ' + names[id + 8], x, cy, 156, 91, () =>
      g.watchPet(id),
    );
  });
  if (g.visitor) g.text('可以摸摸、招呼它过来或绕圈', mid, y + height - 43, 15, leaf);
  else g.button('all-pets', '去商店领养伙伴', mid, y + height - 43, 221, () => g.shop(2), 'milk');
}
