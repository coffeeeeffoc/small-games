import type { Game } from './Game';
import { yardMarkers } from './Construction';
import {
  stock,
  availableStock,
  unlocked,
  treeItem,
  plantCount,
  total,
  expansionPrice,
  expand,
  sowingRow,
  dryRow,
} from './Orchard';
import {
  species,
  fruitArt,
  grades,
  columns,
  maxRows,
  phase,
  phases,
  rowName,
  count,
  available,
  occupiedPlots,
} from './Crops';
import { clamp } from './Geometry';
import { brown, leaf, mid } from './Board';

export function mapPage(g: Game) {
  const { garden: s, p, visitor } = g;
  const rows = s.plots.length / columns,
    n = plantCount(s);
  const y = g.panel('果园地图', 580, () => {
    if (g.mapBack === 'shop') g.openPreviousShop();
    else g.go(g.mapBack);
  });
  const item = s.plots[g.plot];
  const blocked = occupiedPlots(s);
  const buildings = yardMarkers(s);
  const row = visitor ? [] : sowingRow(s, g.seed, g.plot, g.grade);
  const dry = visitor ? [] : dryRow(s, g.plot);
  const preview = g.rowPreview && row.length > 0;
  const big = g.region && !preview;
  const w = big ? 6 : columns,
    h = big ? 5 : rows;
  const d = big ? 50 : Math.min(25.7, 319 / rows);
  const cellX = g.mapStart % columns,
    cellY = Math.floor(g.mapStart / columns);
  const start = big ? g.mapStart : 0;
  const locked = !!visitor;
  const zone = (index: number) => {
    const x = clamp((index % columns) - 2, 0, columns - 6),
      z = clamp(Math.floor(index / columns) - 2, 0, rows - 5);
    g.mapStart = z * columns + x;
    g.region = true;
  };
  g.text(n + ' / ' + s.plots.length + ' 棵', 89, y + 60, 16);
  if (!locked && rows < maxRows)
    g.button('expand', '扩建', 190, y + 60, 76, () => g.go('expand'), 'milk', 34, 14);
  g.button(
    'map-zoom',
    big ? '看全园' : '放大选地',
    289,
    y + 60,
    101,
    () => {
      if (big) g.region = false;
      else {
        g.rowPreview = false;
        zone(g.plot);
      }
    },
    'green',
    34,
    14,
  );
  const gx = mid - (w * d) / 2,
    gy = y + 247 - (h * d) / 2;
  g.rect(mid, y + 248, d * w + 5, d * h + 5, '#6f853d', 8, '#91723c', 2);
  for (let r = 0; r < h; r++)
    for (let c = 0; c < w; c++) {
      const index = start + c + r * columns,
        x = gx + (c + 0.5) * d,
        v = gy + (r + 0.5) * d,
        plot = s.plots[index],
        marked = preview && row.includes(index),
        selected = index === g.plot || marked;
      g.rect(
        x,
        v,
        d - 1,
        d - 1,
        selected ? '#ffdc7e' : plot ? '#95b663' : (c + r) % 2 ? '#b0ca73' : '#a9c96c',
        3,
      );
      const drift = Math.sin(index * 31);
      if (!marked) {
        // Grass footpaths between irregular tilled patches.
        g.rect(x, v + 0.85, d * 0.81, d * 0.73, plot ? '#705337' : '#87633f', d * 0.19);
        g.rect(
          x,
          v - 0.4,
          d * 0.79,
          d * 0.68,
          plot ? '#976838' : drift > 0.28 ? '#c08a52' : '#b37e4b',
          d * 0.18,
        );
        if (!plot && !selected)
          for (const offset of [-0.17, 0, 0.17]) {
            g.rect(
              x + drift * 0.035 * d,
              v + d * offset,
              d * (0.51 + offset * 0.3),
              d * 0.078,
              '#75442968',
              2,
            );
            g.rect(x + drift * 0.035 * d, v + d * offset - 1, d * 0.53, d * 0.035, '#f6c378a6', 1);
          }
        if (index % 3 === 1) g.rect(x - d * 0.37, v + d * 0.35, d * 0.12, d * 0.13, '#ddea91', 2);
      }
      if (marked) g.rect(x, v, d - 1, d - 1, '#ffe694', 3, '#a96513', 1.5);
      if (plot) {
        const stage = phase(plot, s.now);
        p.image(
          dry.includes(index) ? 'watercan' : stage <= 2 ? 'art10' : fruitArt(plot.kind),
          x,
          v - (big ? 6 : 0),
          d * (big ? 0.64 : 0.91),
        );
        if (big)
          g.text(
            stage === 6
              ? available(plot, s.now)
                ? (visitor ? '成熟 ' : '可摘 ') + count(available(plot, s.now))
                : '本批摘完'
              : phases[stage],
            x,
            v + 16,
            11,
            brown,
            d - 1,
          );
      } else if (blocked.has(index)) p.image('hut', x, v, d * 0.91);
      else if (selected) p.image('spade', x, v, d * 0.8);
      else if (big) g.text(rowName(index), x, v, 12, '#fff4d1', d - 1, '#614029');
      const badge = buildings.get(index);
      if (badge && (!blocked.has(index) || badge.work)) {
        const icon = badge.work ? 'spade' : 'hut';
        if (plot || selected || blocked.has(index)) {
          const size = big ? 19 : 14;
          g.rect(x + d * 0.21, v - d * 0.21, size, size, '#fff5ca', 5);
          p.image(icon, x + d * 0.21, v - d * 0.21, size - 1);
        } else p.image(icon, x, v, d * 0.84);
      }
      g.hit(
        'plot-' + index,
        rowName(index) +
          ' ' +
          (plot
            ? species[plot.kind] + phases[phase(plot, s.now)]
            : blocked.has(index)
              ? '院子'
              : '空地') +
          (badge?.work ? ' · 工地' : badge && !blocked.has(index) ? ' · 附近有院子' : ''),
        x,
        v,
        d,
        d,
        () => {
          g.plot = index;
          if (plot) g.rowPreview = false;
        },
        'plot',
      );
    }
  const cx = (g.plot % columns) - (big ? cellX : 0),
    cz = Math.floor(g.plot / columns) - (big ? cellY : 0);
  if (cx >= 0 && cx < w && cz >= 0 && cz < h)
    g.rect(gx + (cx + 0.5) * d, gy + (cz + 0.5) * d, d, d, '#fcde630d', 4, '#844726', 2.5);
  if (big) {
    for (const [j, [label, dx, dz]] of (
      [
        ['向左', -4, 0],
        ['向右', 4, 0],
        ['向上', 0, -4],
        ['向下', 0, 4],
      ] as const
    ).entries()) {
      const c = clamp(cellX + dx, 0, columns - w),
        r = clamp(cellY + dz, 0, rows - h);
      g.button(
        'map-pan-' + j,
        label,
        mid + (j - 1.5) * 77,
        y + 400,
        71,
        () => {
          g.mapStart = r * columns + c;
          g.plot = g.mapStart + 2 * columns + 2;
        },
        c === cellX && r === cellY ? 'off' : 'milk',
        35,
        13,
      );
    }
  }
  const value = item
    ? species[item.kind] +
      '树 · ' +
      (phase(item, s.now) === 6 && !available(item, s.now)
        ? '本批已摘完'
        : phases[phase(item, s.now)])
    : g.seed >= 0
      ? '准备种' + species[g.seed] + grades[g.grade]
      : '空地';
  const marker = buildings.get(g.plot);
  const covered = blocked.has(g.plot);
  const shortcut = marker && (!covered || (marker.work && marker.piece >= 0));
  const selection = covered
    ? marker?.work
      ? '施工中'
      : '已搭建 · 收起后可栽树'
    : preview
      ? '准备种 ' + row.length + ' 棵' + species[g.seed]
      : value;
  g.text(
    rowName(g.plot) + '  ' + selection,
    shortcut ? 139 : mid,
    y + 446,
    shortcut ? 15 : 17,
    brown,
    shortcut ? 202 : 312,
  );
  if (shortcut) {
    const work = marker.work && !covered;
    g.button(
      'map-nearby',
      work ? '去工地' : '看院子',
      296,
      y + 446,
      95,
      () => g.builder.locate(g, g.plot, work),
      'milk',
      40,
      15,
    );
  }
  if (!locked) {
    g.button(
      'select-seed',
      '背包 ' + (s.wildSeeds + total(s.seeds) + total(s.saplings) + total(s.adults)),
      88,
      y + 507,
      101,
      () => g.openBag(),
      'milk',
      43,
      15,
    );
    if (row.length > 1 || preview)
      g.button(
        'row',
        preview ? '改单棵' : '选一排',
        301,
        y + 507,
        90,
        () => {
          g.rowPreview = !preview;
          g.region = false;
        },
        preview ? 'green' : 'milk',
        43,
        15,
      );
    else if (dry.length > 1)
      g.button(
        'water-row',
        '浇水 ×' + dry.length,
        301,
        y + 507,
        94,
        () => g.waterRow(),
        'green',
        43,
        14,
      );
    else g.button('map-shop', '商店', 301, y + 507, 87, () => g.shop(), 'milk', 43, 15);
  }
  const sow = !item && !locked && g.seed >= 0 && availableStock(s, g.grade, g.seed) > 0;
  g.button(
    covered ? 'map-build' : item ? 'locate' : sow ? 'sow' : 'choose',
    covered
      ? marker?.work
        ? '去工地'
        : '看院子'
      : item
        ? '去树下'
        : sow
          ? preview
            ? '种植 ×' + row.length
            : g.grade
              ? '栽种'
              : '播种'
          : locked
            ? '空地'
            : '选树种',
    mid,
    y + 507,
    99,
    () => {
      if (covered) g.builder.locate(g, g.plot, marker?.work);
      else if (item) g.inspect(g.plot, true);
      else if (sow) g.sow();
      else if (!locked) g.openBag();
    },
    !item && locked && !covered ? 'off' : 'green',
    47,
    16,
  );
  g.text(
    preview
      ? '从所选格向右，跳过果树，只种金色空地'
      : dry.length > 1
        ? '只浇本排的 ' + dry.length + ' 株，不消耗肥料'
        : n + blocked.size === s.plots.length && blocked.size
          ? '收起院里构件可腾出树位'
          : n === s.plots.length
            ? '所有地块都种好了'
            : locked
              ? '选择果树，去朋友的树下看看'
              : g.seed >= 0
                ? '点空地确认种植，关闭后保留在背包'
                : '点地块选位置，放大后可以精确选择',
    mid,
    y + 553,
    13,
    brown,
    303,
  );
}
export function seedsPage(g: Game) {
  const { save: s } = g,
    y = g.panel('种植背包', 570, () => g.go(g.bagBack));
  grades.forEach((label, i) =>
    g.button(
      'bag-' + i,
      label + ' ' + (total(stock(s, i)) + (i ? 0 : s.wildSeeds)),
      mid + (i - 1) * 105,
      y + 62,
      96,
      () => {
        g.grade = i;
        g.bagPage = 0;
        g.seed = -1;
      },
      g.grade === i ? 'green' : 'milk',
      42,
      15,
    ),
  );
  // Keep owned items on the first pages even for late cultivars.
  const list = species
    .map((_, i) => i)
    .sort((a, b) => Number(!!stock(s, g.grade)[b]) - Number(!!stock(s, g.grade)[a]));
  g.pager('bag', g.bagPage, Math.ceil(list.length / 8), y + 415, (page) => {
    g.bagPage = page;
  });
  for (const [slot, j] of list.slice(g.bagPage * 8, g.bagPage * 8 + 8).entries()) {
    const x = mid + (slot % 2 ? 81 : -81),
      cy = y + 129 + 74 * Math.floor(slot / 2),
      n = availableStock(s, g.grade, j);
    const hide = !unlocked(s, j);
    g.rect(x, cy, 151, 67, n ? '#fffbef' : '#e7d9ba', 15, n ? '#93ad5a' : '#cbaf7a');
    if (!hide) g.p.image(fruitArt(j), x - 42, cy, 49);
    g.text(hide ? '隐藏树' : species[j], x + 25, cy - 12, 15, brown, 85);
    g.text(
      n
        ? !g.grade && s.wildSeeds
          ? '专属 ' + s.seeds[j] + ' 袋'
          : '还剩 ' + n + (g.grade ? ' 棵' : ' 袋')
        : hide
          ? '未发现'
          : '去商店',
      x + 25,
      cy + 12,
      14,
      n ? leaf : '#8c6343',
    );
    g.hit('seed-' + j, (hide ? '隐藏树' : species[j]) + grades[g.grade] + n, x, cy, 151, 67, () => {
      if (n) {
        if (g.bagBack === 'map') {
          g.seed = j;
          g.go('map');
        } else g.map(j);
      } else if (!hide) {
        g.shopBack = 'seeds';
        g.formerGrade = g.grade;
        g.tab = 0;
        g.quantity = 1;
        g.selected = treeItem(j);
        g.shopPage = Math.floor(j / 8);
        g.go('detail');
      } else g.message('再摘一些果子就有机会发现');
    });
  }
  g.text(
    !g.grade && s.wildSeeds
      ? '通用种子 ' + s.wildSeeds + ' 袋 · 专属用完后自动使用'
      : '选品种后点地图上的空地',
    mid,
    y + 464,
    15,
    leaf,
  );
  g.button('buy-seed', '去商店买' + grades[g.grade], mid, y + 514, 214, () => g.shop());
}
export function extension(g: Game) {
  const s = g.save,
    y = g.panel('扩建果园', 348, () => g.go('map'));
  g.p.image('map', mid, y + 100, 108);
  g.text('向南再加一排，增加 ' + columns + ' 块空地', mid, y + 183, 17);
  g.text(
    '可种 ' + s.plots.length + ' 棵  →  ' + (s.plots.length + columns) + ' 棵',
    mid,
    y + 219,
    15,
  );
  g.button(
    'confirm-expand',
    s.coins < expansionPrice ? '金币不足' : '扩建 · ' + expansionPrice + ' 金币',
    mid,
    y + 289,
    220,
    () => {
      void g.trade(expand, () => {
        g.map();
        g.plot = s.plots.length - columns;
        g.audio('magic');
        g.message('南边新辟了 ' + columns + ' 块空地');
      });
    },
    s.coins >= expansionPrice ? 'green' : 'off',
  );
}
