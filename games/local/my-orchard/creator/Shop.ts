import type { Game } from './Game';
import { brown, leaf, mid } from './Board';
import {
  stock,
  treeKind,
  companionItem,
  petItem,
  petId,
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
import { species, grades, plantPrice, canFeed, columns, varieties, occupiedPlots } from './Crops';

export function market(g: Game) {
  const { save: s, p } = g;
  const y = g.panel('果园商店', 598, () => g.closeShop());
  g.button(
    'gallery',
    '花园图鉴',
    114,
    y + 555,
    145,
    () => g.planner.gallery(g, 0),
    'green',
    43,
    16,
  );
  g.button('building-shop', '建材铺', 276, y + 555, 145, () => g.builder.market(g), 'milk', 43, 16);
  p.image('art9', 66, y + 61, 22);
  g.text(s.coins, 111, y + 61, 16, brown, 66);
  if (g.host.debug)
    g.button('dev-coins', '试用金币 +1000', 249, y + 59, 156, () => g.addCoins(), 'milk', 36, 15);
  else
    g.text(
      [
        seedRoom(s)
          ? '点品种看周期，选地栽种'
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
  if (!g.tab)
    grades.forEach((title, i) =>
      g.button(
        'grade-' + i,
        title,
        mid + (i - 1) * 104,
        y + 158,
        96,
        () => {
          g.grade = i;
          g.quantity = 1;
        },
        g.grade === i ? 'green' : 'milk',
        40,
        15,
      ),
    );
  const all = catalog[g.tab];
  const list = g.tab ? all : all.slice(g.shopPage * 8, g.shopPage * 8 + 8);
  if (!g.tab)
    g.pager('shop', g.shopPage, Math.ceil(all.length / 8), y + 501, (page) => {
      g.shopPage = page;
      g.quantity = 1;
    });
  list.forEach((n, j) => {
    const x = mid + (j % 2 ? 83 : -83);
    const kind = treeKind(n),
      seed = kind >= 0,
      pet = companionItem(n);
    const secret = seed && !unlocked(s, kind);
    const id = 'item-' + n,
      cy = y + (seed ? 218 : pet ? 203 : 231) + Math.floor(j / 2) * (seed ? 74 : pet ? 121 : 184);
    const has = owned(s, n);
    const active = pet ? has : n === 16 + s.outfit;
    const label = secret ? '隐藏树' : names[n] + (seed ? grades[g.grade] : '');
    const cost = seed ? plantPrice(kind, g.grade) : prices[n];
    const have = seed ? stock(s, g.grade)[kind] : 0;
    const size = seed ? 70 : pet ? 114 : 174;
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
    if (secret) p.image('@lock', x - 43, cy, 35);
    else if (pet) p.image(icon(n), x, cy - 21, 90, 64);
    else p.image(icon(n), seed ? x - 43 : x, cy - (seed ? 0 : 29), seed ? 57 : 111);
    const cx = seed ? x + 29 : x,
      ty = cy + (seed ? -18 : pet ? 14 : 46);
    g.caption(label, cx, ty, seed ? 14 : 15, seed ? 94 : 138);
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
      g.text(cost, cx + 10, ty + 24, 15, '#8c5019', 44);
    }
    if (seed && !secret && have) g.text('已有 ' + have, cx, ty + 41, 12, leaf, 88);
    g.hit(
      id,
      label + (has ? '，已拥有' : secret ? '' : '，' + cost + '金币'),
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
      const y1 = y + 348 + i * 52;
      g.rect(mid, y1, 309, 49, '#f3dfbcd0', 15);
      g.text(names[20 + i] + ' × ' + s.feed[i], 111, y1, 15);
      g.text(i ? '30% · 最多省 24 小时' : '15% · 最多省 6 小时', 247, y1, 15, leaf);
    }
    g.button(
      'boost',
      '果园时钟 · 全园加速',
      mid,
      y + 452,
      221,
      () => {
        g.planner.steps = 1;
        g.go('accelerate');
      },
      'green',
      42,
      16,
    );
    if (canFeed(currentTree(s), s.now) && g.camera.mode === 'tree')
      g.button('use-feed', '回树下施肥', mid, y + 502, 177, () => g.go('feed'), 'green', 39, 15);
  }
}
export function detail(g: Game) {
  const n = g.selected,
    s = g.save,
    kind = treeKind(n),
    seed = kind >= 0,
    secret = seed && !unlocked(s, kind),
    pet = companionItem(n),
    feed = n === 20 || n === 21;
  const has = owned(s, n),
    room = seed ? seedRoom(s) : 99,
    packed = seed && !secret && !room,
    covered = occupiedPlots(s).size,
    empty = s.plots.length - plantCount(s) - covered,
    unit = seed ? plantPrice(kind, g.grade) : prices[n],
    inventory = stock(s, g.grade),
    unitName = seed && g.grade ? ' 棵' : ' 袋',
    canBuy = s.coins >= unit * g.quantity && g.quantity <= room;
  const label = secret
    ? '神秘种子'
    : pet
      ? names[n] + ' · ' + petNames[petId(n)]
      : names[n] + (seed ? grades[g.grade] : '');
  const close = () => g.shop(g.tab);
  let y = 0;
  if (pet) {
    y = g.h - 192;
    g.p.image('paper', mid, y + 86, 367, 196);
    g.text(label, mid, y + 33, 22, brown);
    g.text('拖动旋转，左右看看它', mid, y + 65, 14);
    g.button(
      'close',
      '×',
      g.right - 37,
      g.belowMenu(g.right - 37, 43, 43, 43),
      43,
      close,
      'milk',
      43,
      26,
    );
    g.tag('我的金币 ' + s.coins, g.left + 87, g.safeY(43), 139);
  } else {
    const top = g.panel(label, 482, close);
    if (secret) g.text('?', mid, top + 144, 105, '#af8044');
    else if (seed && inventory[kind]) g.p.image(icon(n), mid - 57, top + 143, 158);
    else g.p.image(icon(n), mid, top + 141, 172);
    const desc = secret
      ? '累计摘 ' + (n === 6 ? 36 : 72) + ' 颗果子，送一袋种子'
      : seed
        ? g.grade === 2
          ? '立即结果 · 查看成长日历'
          : '成熟 ' +
            (varieties[kind].days - (g.grade === 1 ? varieties[kind].sapling : 0)) +
            ' 天  ›'
        : feed
          ? n === 20
            ? '缩短 15% 等待，最多省 6 小时'
            : '缩短 30% 等待，最多省 24 小时'
          : '永久装扮 · 挑好后可以随时换回';
    if (seed && !secret)
      g.button(
        'growth-info',
        desc,
        mid,
        top + 237,
        239,
        () => g.planner.calendar(g, kind),
        'milk',
        42,
        16,
      );
    else g.text(desc, mid, top + 249, 16, brown, 314);
    g.text(
      secret
        ? '已摘 ' + s.picked + ' 颗' + (n === 6 ? '，有机会提前发现' : '')
        : seed
          ? '每颗 ' +
            values[kind] +
            ' 金币 · 盛果期每 ' +
            varieties[kind].period / 3600000 +
            ' 小时一轮'
          : feed
            ? '每轮施一次 · 已有 ' + s.feed[n - 20] + ' 袋'
            : has
              ? '已经拥有'
              : '我的金币 ' + s.coins,
      mid,
      top + 281,
      15,
    );
    if (seed && !secret && inventory[kind]) {
      g.text('背包 ' + inventory[kind] + unitName, mid + 90, top + 109, 14, brown, 122);
      if (!g.grade)
        g.button(
          'return-seed',
          '退 1 袋 · +' + prices[n],
          mid + 90,
          top + 159,
          119,
          () => {
            void g.trade(
              (next) => returnSeed(next, kind),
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
        empty
          ? '背包里的树种够种完空地了'
          : covered
            ? '院子占了 ' + covered + ' 块地，可收起构件'
            : '每块地都种上了果树',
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
            ? '可以先在地图种下背包里的树种'
            : '果园已经扩建到上限了',
        mid,
        top + 371,
        14,
        leaf,
        314,
      );
    } else if (!secret && (seed || feed)) {
      const have = Math.floor(s.coins / unit);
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
      g.text(g.quantity + unitName, center, top + 338, 18);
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
          g.quantity === columns ? '选 1' + unitName : '选 ' + columns + unitName,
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
        '我的金币 ' + s.coins + (seed && room < 99 ? ' · 还可买 ' + room + unitName : ''),
        mid,
        top + 379,
        14,
        brown,
        308,
      );
    }
    y = top + 302;
  }
  const price = unit * g.quantity;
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
            : (seed || feed ? '购买 ' + g.quantity + unitName : '买下装扮') +
              ' · ' +
              price +
              ' 金币';
  g.button(
    'confirm',
    text,
    mid,
    y + 125,
    246,
    () => {
      if (secret) return close();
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
          for (let i = 0; i < g.quantity; i++) if (!purchase(next, n, g.grade)) return false;
          return true;
        },
        () => {
          g.audio('magic');
          if (seed) {
            g.map(kind);
            g.message(grades[g.grade] + '已收好，请在地图选择空地');
          } else if (feed) {
            if (g.camera.mode === 'tree' && canFeed(currentTree(s), s.now)) g.go('feed');
            else g.shop(1);
            g.message('已装进背包，生长时可在树下施肥');
          } else if (pet) {
            g.watchPet(petId(n));
            g.message('点一下' + petNames[petId(n)] + '，摸摸头');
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
  const y = g.panel('给' + species[t.kind] + '树施肥', 353, () => g.play());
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
    g.text(i ? '30% · 最多 24 时' : '15% · 最多 6 时', 165, cy + 14, 14, leaf);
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
  const dy = rows > 4 ? 73 : 100;
  const height = rows * dy + 177;
  const y = g.panel(g.visitor ? '园中伙伴' : '我的伙伴', height, () => g.play());
  g.text('在园 ' + ids.length + ' 只 · 选一只和它玩', mid, y + 68, 15);
  ids.forEach((id, i) => {
    const x = mid + (i % 2 ? 82 : -82),
      cy = y + 90 + (Math.floor(i / 2) + 0.5) * dy;
    const selected = g.camera.watching === id;
    const action = 'see-' + i;
    g.rect(x, cy + 2, 156, dy - 9, '#c69458', 16);
    g.rect(
      x,
      cy,
      156,
      dy - 9,
      selected ? '#e3f0b8' : g.pressed === action ? '#ffe0a0' : '#fff9e8',
      16,
      selected ? '#638541' : '#d4ab75',
      2,
    );
    p.image(icon(petItem(id)), x - 35, cy - 3, 72, 52);
    g.text(petNames[id], x + 39, cy - 13, 17, brown, 66);
    g.text(names[petItem(id)], x + 39, cy + 10, 12, brown, 66);
    if (selected) g.text('正在看', x - 30, cy + dy * 0.31, 11, leaf);
    g.hit(action, '选择' + petNames[id] + ' · ' + names[petItem(id)], x, cy, 156, dy - 9, () =>
      g.watchPet(id),
    );
  });
  if (g.visitor) g.text('可以摸摸、招呼它过来或绕圈', mid, y + height - 43, 15, leaf);
  else g.button('all-pets', '去商店领养伙伴', mid, y + height - 43, 221, () => g.shop(2), 'milk');
}
