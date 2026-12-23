import type { Club } from './Club';
import { area, cards, caption, header, list, pager, row, Action } from './Layout';
import { palette, clamp } from './Paint';
import {
  CLUB_TASKS,
  clubTasks,
  wheelPrizes,
  SPIN_COST,
  MAX_PAID_SPINS,
} from '../../../games/local/carrom-club/src/club-wallet.mjs';

export function showGoods(c: Club, slot: string) {
  c.open('shop', slot);
}
const items = {
  dusk: 12,
  dawn: 4,
  'sea-glass': 10,
  sakura: 11,
  costume: 2,
  portrait: 1,
  laurel: 15,
  'tea-stickers': 5,
  bloom: 12,
  'ice-spark': 6,
  slide: 12,
  zoom: 12,
  dissolve: 12,
};
const defaultTypes = ['全部', '主题', '主题色', '皮肤', '头像', '装饰', '转场', '表情', '特效'];
function preview(c: Club, good: any, x: number, y: number, size: number) {
  if (c.g.previewGood?.(good, x, y, size)) return;
  const v = c.v,
    t = v.t;
  if (good.slot === '主题') {
    v.box(x - size * 0.76 - 2, y - size * 0.46 - 2, size * 1.52 + 4, size * 0.92 + 4, t.edge, 6);
    v.image(good.id + '-card', x, y, size * 1.52, size * 0.92);
    v.image(12, x + size * 0.54, y - size * 0.31, size * 0.32);
  } else if (good.slot === '主题色') {
    const p = palette(v.style, good.id, '');
    v.dot(x, y, size * 0.44, p.hot, p.depth, 3);
    v.dot(x + size * 0.2, y + size * 0.17, size * 0.24, p.accent, '#FFF7E4', 2);
  } else if (good.slot === '转场') {
    // Use the game's actual scenes to distinguish slide, fade and zoom.
    const slide = good.id === 'slide',
      zoom = good.id === 'zoom';
    const card = (key: string, cx: number, cy: number, w: number, tint = '#FFFFFF') => {
      v.box(cx - w / 2 - 2, cy - w * 0.3 - 2, w + 4, w * 0.6 + 4, t.edge, 4);
      v.image(key + '-card', cx, cy, w, w * 0.6, tint);
    };
    if (zoom) {
      card('dusk', x, y, size * 1.39, '#BBD0EC');
      card('dawn', x, y, size * 0.77);
      for (const d of [-1, 1])
        for (const f of [-1, 1]) {
          const ax = x + size * 0.59 * d,
            ay = y + size * 0.32 * f,
            sw = Math.max(1.8, size * 0.021);
          v.line(x + size * 0.44 * d, y + size * 0.22 * f, ax, ay, '#FFFFFF', sw);
          v.line(ax - size * 0.11 * d, ay, ax, ay, '#FFFFFF', sw);
          v.line(ax, ay - size * 0.1 * f, ax, ay, '#FFFFFF', sw);
        }
    } else if (slide) {
      card('dusk', x - size * 0.24, y - size * 0.13, size * 1.02, '#BBD0EC');
      card('dawn', x + size * 0.22, y + size * 0.13, size * 1.02);
      v.dot(x - size * 0.35, y + size * 0.14, size * 0.188, t.accent, t.edge, 1.5);
      for (const f of [-1, 1])
        v.line(
          x - size * 0.39,
          y + size * 0.14,
          x - size * 0.31,
          y + size * (0.14 + f * 0.078),
          t.accentInk,
          Math.max(2, size * 0.036),
        );
    } else {
      card('dusk', x, y, size * 1.46);
      const w = size * 1.46;
      // The same alpha blend is used by the visual transition, with no extra asset.
      v.image('dawn-card', x, y, w, w * 0.6, '#FFFFFF95');
      for (let j = -1; j <= 1; j++)
        v.dot(
          x + size * j * 0.18,
          y,
          size * 0.058,
          ['#20394A', '#BDBFB6', '#FFFFEA'][j + 1],
          t.edge,
          1,
        );
    }
  } else if (good.slot === '特效') {
    const ice = good.id === 'ice-spark';
    v.dot(x, y, size * 0.44, '#153853', t.line, 2);
    if (ice) {
      v.dot(x, y, size * 0.36, '#10456B', '#48B6DF', Math.max(1, size * 0.009));
      v.dot(x, y, size * 0.22, '#2588C2', '#87EEFF', 1.4);
      for (let j = 0; j < 6; j++) {
        const a = (Math.PI / 3) * j;
        const point = (r: number, k = 0) => ({
          x: x + Math.sin(a + k) * size * r,
          y: y + Math.cos(a + k) * size * r,
        });
        const line = (p: any, q: any) =>
          v.line(p.x, p.y, q.x, q.y, '#E2FFFF', Math.max(1.5, size * 0.015));
        line(point(0), point(0.173));
        for (const d of [-1, 1]) line(point(0.099), point(0.143, d * 0.43));
      }
    } else v.image(12, x, y, size * 0.47);
    for (let i = 0; i < 7; i++) {
      const dx = 0.31 * size * Math.cos((i * 6.283) / 7),
        dy = 0.31 * size * Math.sin((i * 6.283) / 7);
      if (ice) {
        v.dot(x + dx, y + dy, size * 0.068, '#4DBFF996', '#91F6FF', Math.max(1, size * 0.014));
        if (size > 60) v.dot(x + dx - size * 0.014, y + dy - size * 0.018, size * 0.021, '#FFFFFF');
      } else v.image(12, x + dx, y + dy, size * 0.23);
    }
  } else if (good.slot === '表情') {
    for (let i = 0; i < 3; i++)
      v.image(20 + i, x + size * (i - 1) * 0.41, y + (i === 1 ? -0.08 : 0.11) * size, size * 0.62);
  } else if (good.slot === '皮肤') {
    for (const [i, dir] of [-1, 1].entries()) v.image(2 + i, x + dir * size * 0.26, y, size * 0.78);
  } else v.image(items[good.id] ?? 11, x, y, size);
}
export function drawShop(c: Club) {
  const v = c.v,
    { t, wide } = v,
    n = c.net,
    bag = c.page === 'bag';
  if (c.page === 'item') {
    const item = c.selected;
    if (c.menu === '场景预览') {
      const art = v.scene(item.id),
        ratio = v.frames[art].rect.width / v.frames[art].rect.height;
      const width = Math.min(v.w, v.h * ratio);
      const p = palette(v.style, c.equip['主题色'], item.id);
      v.image(art, v.mid, v.h / 2, width, width / ratio);
      v.box(v.mid - 104, 13, 208, 46, p.panel, v.radius, p.line, 2);
      v.text(item.name, v.mid, 36, 20, p.ink, 188, true);
      v.button(
        '收起预览',
        '收起预览',
        v.mid - 76,
        v.h - 69,
        152,
        55,
        () => {
          c.menu = null;
          c.refresh();
        },
        'hot',
      );
      return;
    }
    const b = header(
      c,
      v.style === 'yard' && item.slot === '皮肤' ? '棋子' : item.slot,
      items[item.id],
    );
    const w = wide ? b.w * 0.42 : b.w;
    const ty = wide ? b.y + 6 : b.y + Math.min(b.h * 0.48, 302, b.h - 190);
    const left = wide ? b.x + w + 8 : b.x;
    const detail = area(left, ty, b.x + b.w - left, b.bottom - ty);
    const h = wide ? b.h : ty - b.y - 9,
      size = Math.min(h * 0.81, w * 0.56, 184);
    v.box(b.x, b.y, w, h, t.soft, v.radius, t.line);
    preview(c, item, b.x + w / 2, b.y + h / 2, size);
    v.text(item.name, detail.cx, ty + 16, 23, t.ink, detail.w, true);
    v.paragraph(item.detail, detail.cx, ty + 51, detail.w - 5, 15, 2, t.sub, true);
    const owned = n.owns(item.id),
      on = c.equip[item.slot] === item.id;
    const price = owned
      ? item.days
        ? '有效至 ' + new Date(n.wallet.expires[item.id] + 8 * 3600000).toISOString().slice(0, 10)
        : '永久拥有'
      : item.price + ' 金币' + (item.days ? '  ·  ' + item.days + ' 天' : '  ·  永久');
    const priceY = Math.min(detail.bottom - 76, ty + 117);
    if (!owned) v.image(8, detail.cx - 76, priceY, 31);
    v.text(
      price,
      detail.cx + (owned ? 0 : 12),
      priceY,
      17,
      t.ink,
      detail.w - (owned ? 0 : 34),
      true,
    );
    if (detail.bottom - priceY > 136) {
      const chips = area(detail.x, priceY + 34, detail.w, 55);
      v.box(chips.x, chips.y, chips.w, chips.h, t.soft, v.radius, t.line);
      v.image(8, chips.x + 32, chips.y + 27, 41);
      v.text(
        '余额  ' + n.balance + ' 金币',
        chips.x + 58,
        chips.y + 27,
        16,
        t.ink,
        chips.w - 166,
        true,
        'left',
      );
      v.button(
        '去做任务',
        '去做任务',
        chips.x + chips.w - 104,
        chips.y + 4,
        96,
        48,
        () => c.open('tasks'),
        'quiet',
        -1,
        15,
      );
    }
    const activate: Action = c.trial
      ? [
          on ? '取消试穿' : '试穿',
          () => {
            if (on) delete c.outfit[item.slot];
            else c.outfit[item.slot] = item.id;
            c.animate(item.slot === '转场' ? item.id : 'rise');
            c.refresh();
          },
          'hot',
        ]
      : owned
        ? [on ? '卸下' : '装备', () => void n.purchase(on ? 'unequip' : 'equip', item.id), 'hot']
        : [
            '购买',
            () =>
              c.confirm(
                '购买' + item.name,
                '花费 ' +
                  item.price +
                  ' 金币，' +
                  (item.days ? '使用期限为 ' + item.days + ' 天。' : '永久放入背包。'),
                '确认购买',
                () => void n.purchase('purchase', item.id),
              ),
            'hot',
            8,
          ];
    const actions: Action[] = [activate];
    if (c.g.previewBoard && ['棋盘', '皮肤'].includes(item.slot))
      actions.unshift(['棋盘预览', () => c.g.previewBoard(item), 'accent', 3, '上盘试试']);
    if (item.slot === '主题')
      actions.unshift([
        '预览场景',
        () => {
          c.menu = '场景预览';
          c.refresh();
        },
        'quiet',
      ]);
    if (item.slot === '转场')
      actions.unshift([
        '预览',
        () => {
          if (c.motion) c.animate(item.id);
          else c.toast('已开启减弱动态，可在设置中关闭');
        },
        'quiet',
      ]);
    if (item.slot === '特效')
      actions.unshift([
        '预览特效',
        () => c.previewEffect(item.id, b.x + w / 2, b.y + h * 0.44, size * 0.58),
        'quiet',
      ]);
    if (item.slot === '音效')
      actions.unshift([
        '试听',
        () => (c.data.sound ? c.sound(item.id) : c.toast('请先在设置中打开音效')),
        'quiet',
      ]);
    if (item.slot === '表情' && owned && !c.trial)
      actions.unshift(['去聊天', () => c.open('chat'), 'quiet']);
    row(v, detail, detail.bottom - 52, actions, 52);
    return;
  }
  const b = header(c, bag ? '我的背包' : '装扮商城', bag ? 13 : 7, [
    bag ? '去商城' : '背包',
    () => c.open(bag ? 'shop' : 'bag'),
    'accent',
  ]);
  const types = c.g.calendarTasks
    ? ['全部', '皮肤', '棋盘', '主题', '主题色', '音效', '头像', '装饰', '转场', '表情', '特效']
    : defaultTypes;
  const group = types.includes(c.tab) ? c.tab : '全部';
  const goods = n.goods.filter(
    (item) => (!bag || n.owns(item.id) || c.trial) && (group === '全部' || item.slot === group),
  );
  const pick = (i: number) => {
    c.tab = types[i];
    c.index = 0;
    c.refresh();
  };
  let offset = 52;
  if (v.controls) {
    const categories: Action[] = types.map((name, i) => [
      name === '皮肤' ? '棋子' : name === '主题色' ? '配色' : name,
      () => pick(i),
      'light',
      -1,
      '分类-' + name,
    ]);
    offset = v.controls.filters(b, categories, types.indexOf(group), wide ? 6 : 4);
  } else {
    const cycle = (dir: number) => () =>
      pick((types.indexOf(group) + dir + types.length) % types.length);
    const bar = area(b.x, b.y, b.w, 46);
    v.button('上个分类', '〈', b.x, b.y, 49, 46, cycle(-1), 'quiet');
    v.button('下个分类', '〉', b.x + b.w - 49, b.y, 49, 46, cycle(1), 'quiet');
    v.text(group + '  ·  ' + goods.length + ' 件', bar.cx, b.y + 20, 17, t.ink, b.w - 109, true);
    v.hit('分类', b.x + 52, b.y, b.w - 104, 46, cycle(1));
  }
  const cols = wide ? 4 : v.style === 'yard' && b.w >= 322 ? 3 : 2,
    rows = clamp(Math.floor((b.h - offset - 53) / (v.controls ? 120 : 131)), 1, wide ? 2 : 4);
  const size = cols * rows;
  const grid = area(
    b.x,
    b.y + offset,
    b.w,
    Math.min(b.h - offset - (size < goods.length ? 51 : 0), rows * 176),
  );
  pager(c, b, goods.length, size);
  if (!goods.length) {
    if (v.controls) {
      const gap = b.h - offset - 59;
      const iw = Math.min(116, gap - 47);
      if (iw > 25) v.image(13, b.cx, b.y + offset + gap * 0.41, iw);
      caption(v, b, b.y + offset + gap * 0.41 + Math.max(0, iw * 0.5 + 17), '这一栏还没有装扮');
    } else {
      v.image(13, b.cx, b.y + b.h * 0.39, Math.min(96, b.h * 0.25));
      caption(v, b, b.y + b.h * 0.61, '这一栏还没有装扮');
    }
    row(v, b, b.bottom - 54, [
      [
        bag ? '去选装扮' : '查看全部',
        () => (bag ? c.open('shop', group) : c.go('shop', '全部')),
        'hot',
      ],
    ]);
  }
  cards(
    v,
    grid,
    size,
    cols,
    (r, i) => {
      const item = goods[i + size * c.index];
      if (!item) return;
      const owned = n.owns(item.id),
        on = c.equip[item.slot] === item.id;
      v.box(r.x, r.y, r.w, r.h, t.card, v.radius, on ? t.accent : t.line, on ? 2.8 : 1.3);
      const compact = r.h < 110;
      const s = Math.min(r.h * 0.49, r.w * 0.49);
      if (compact) {
        preview(c, item, r.x + r.w * 0.24, r.y + r.h / 2, Math.min(s, r.w * 0.29));
        v.text(item.name, r.x + r.w * 0.67, r.y + r.h * 0.36, 16, t.ink, r.w * 0.59, true);
      } else {
        preview(c, item, r.cx, r.y + r.h * 0.35, s);
        v.text(item.name, r.cx, r.y + r.h * 0.68, 16, t.ink, r.w - 9, true);
      }
      const title = on
        ? '使用中'
        : owned
          ? '已拥有'
          : c.trial
            ? '可试穿'
            : item.price + (item.days ? ' / ' + item.days + '天' : '');
      const paid = !c.trial && !owned && !on;
      const px = compact ? r.x + r.w * 0.67 : r.cx,
        py = r.y + r.h * (compact ? 0.68 : 0.87);
      if (paid) v.image(8, px - (item.days ? 32 : 15), py, 23);
      v.text(
        title,
        px + (paid ? 11 : 0),
        py,
        14,
        on ? t.bad : t.sub,
        compact ? r.w * 0.54 : r.w - 9,
        true,
      );
      v.hit('商品-' + item.id, r.x, r.y, r.w, r.h, () => {
        c.open('item', '', item);
      });
    },
    9,
  );
}
export function drawTasks(c: Club) {
  const v = c.v,
    { t } = v,
    n = c.net,
    b = header(c, v.style === 'yard' ? '我的任务' : '每日与成长', 11, [
      '幸运转盘',
      () => c.open('wheel'),
      'accent',
    ]);
  v.image(8, b.x + 22, b.y + 21, 41);
  v.text(n.balance + ' 金币', b.x + 52, b.y + 20, 21, t.ink, b.w - 60, true, 'left');
  const sign = n.wallet.lastSign >= n.day;
  const tasks = [
    { id: 'sign', label: '每日签到', coins: 30, target: 1 },
    ...(c.g.calendarTasks ? clubTasks(n.wallet, n.now) : CLUB_TASKS),
  ];
  const bonus = b.h > 410;
  const b2 = area(b.x, b.y + 51, b.w, bonus ? Math.min(343, b.h - 115) : b.h - 51);
  list(
    c,
    b2,
    tasks,
    '任务准备中',
    (item, r) => {
      const daily = item.id === 'sign',
        done = daily ? sign : (item.claimed ?? n.wallet.receipts.includes('task:' + item.id));
      const num = daily ? (sign ? 1 : 0) : Math.min(item.progress ?? n.wallet.games, item.target);
      const cy = r.y + r.h / 2;
      v.image(
        daily
          ? 25
          : v.style === 'yard'
            ? done
              ? 'stamp'
              : item.target === 1
                ? 'flag'
                : 'rivals'
            : 24,
        r.x + 25,
        cy,
        39,
      );
      v.text(
        v.style === 'yard' && item.id === 'day' ? '今天下一盘' : item.label,
        r.x + 52,
        cy - 11,
        16,
        t.ink,
        r.w - 150,
        true,
        'left',
      );
      v.text(
        '+' + item.coins + ' 金币' + (daily ? '' : '    ' + num + ' / ' + item.target),
        r.x + 52,
        cy + 12,
        14,
        t.sub,
        r.w - 150,
        false,
        'left',
      );
      v.button(
        '任务-' + item.id,
        done ? '已领取' : daily ? '签到' : num < item.target ? '去挑战' : '领取',
        r.x + r.w - 91,
        cy - 22,
        83,
        46,
        done
          ? null
          : () =>
              daily
                ? n.purchase('sign')
                : num < item.target
                  ? c.open('levels')
                  : n.purchase('task', item.id),
        num < item.target && !daily ? 'quiet' : 'hot',
        -1,
        15,
      );
    },
    bonus ? 80 : 65,
  );
  if (bonus) {
    const top = b2.bottom + 8,
      space = b.bottom - top;
    if (space > 124) v.image(18, b.cx, top + (space - 61) * 0.51, Math.min(148, space - 66));
    v.box(b.x, b.bottom - 59, b.w, 59, t.card + 'F7', v.radius, t.line, 1.5);
    v.text(
      '闯关首胜' + (n.enabled ? '或有效联机对战' : '') + '可得 10 金币',
      b.cx,
      b.bottom - 39,
      15,
      t.ink,
      b.w,
      true,
    );
    v.text(
      n.enabled
        ? v.style === 'yard'
          ? '闯关获胜和计分对战都能做任务'
          : '任务按已验证的胜局和计分对战累计'
        : '本地胜局计入任务，奖励保存在本机',
      b.cx,
      b.bottom - 14,
      14,
      t.sub,
      b.w,
    );
  }
}
export function drawWheel(c: Club) {
  const v = c.v,
    { t, wide } = v,
    n = c.net;
  const b = header(c, '幸运转盘', 11, [
    c.tab ? '去转盘' : v.style === 'yard' ? '查看奖品' : '奖池明细',
    () => c.go('wheel', c.tab ? '' : '奖池'),
    'accent',
  ]);
  const prizes = wheelPrizes(n.wallet, n.now, n.goods);
  if (c.tab) {
    row(
      v,
      b,
      b.y,
      ['奖池', '记录'].map((tab) => [
        tab === '奖池' ? '奖品概率' : '转盘记录',
        () => c.go('wheel', tab),
        c.tab === tab ? 'hot' : 'quiet',
      ]),
      46,
    );
    const content = area(b.x, b.y + 54, b.w, b.h - 54);
    if (c.tab === '记录') {
      list(
        c,
        content,
        n.wallet.recentDraws || [],
        '还没有转盘记录',
        (p, r) => {
          const y = r.y + r.h * 0.5;
          v.image(p.coins ? 8 : 11, r.x + 25, y, 38);
          v.text(
            p.coins ? p.coins + ' 金币' : n.goods.find((item) => item.id === p.id)?.name || '装扮',
            r.x + 51,
            y,
            16,
            t.ink,
            r.w - 184,
            true,
            'left',
          );
          v.text(
            p.day + ' · ' + (p.paid ? '金币' : '免费'),
            r.x + r.w - 8,
            y,
            14,
            t.sub,
            127,
            false,
            'right',
          );
        },
        57,
      );
      return;
    }
    list(
      c,
      content,
      prizes,
      '暂无奖品',
      (p, r, i) => {
        v.image(p.coins ? 8 : 11, r.x + 23, r.y + r.h * 0.5, 35);
        v.text(
          p.coins ? p.coins + ' 金币' : '随机未拥有装扮',
          r.x + 46,
          r.y + r.h / 2,
          15,
          t.ink,
          r.w - 120,
          true,
          'left',
        );
        v.text(p.percent + '%', r.x + r.w - 16, r.y + r.h / 2, 16, t.sub, 64, true, 'right');
      },
      50,
    );
    return;
  }
  const radius = Math.min((wide ? b.w * 0.48 : b.w) * 0.47, (b.h - (wide ? 0 : 164)) * 0.46, 192);
  const x = wide ? b.x + b.w * 0.255 : b.cx,
    y = wide ? b.y + b.h * 0.51 : b.y + radius + 13;
  v.dot(x, y + 5, radius, v.ink ? '#693724' : v.street ? '#932A27' : '#7D3F32', t.edge, 2);
  v.dot(x, y, radius, v.ink ? '#19534B' : v.street ? '#942747' : '#FF8544', '#FFDF85', 4);
  v.dot(x, y, radius * 0.921, '#7E3528', '#FFC545', 2.4);
  const sections = v.ink
    ? ['#A13E2C', '#116354', '#A13E2C', '#156C61']
    : v.street
      ? ['#BE2959', '#523585', '#124987', '#CB3F25']
      : ['#116BAE', '#BD315A', '#097865', '#7743A7'];
  for (let i = 0; i < 32; i++) {
    const a = ((i * 11.25 + (v.ink ? c.angle : 0)) * Math.PI) / 180,
      dx = Math.cos(a),
      dy = Math.sin(a);
    const px = x + dx * radius * 0.961,
      py = y + dy * radius * 0.961;
    if (v.ink) {
      const s = radius * 0.024;
      v.path(
        [
          px - dx * s,
          py - dy * s,
          px - dy * s,
          py + dx * s,
          px + dx * s,
          py + dy * s,
          px + dy * s,
          py - dx * s,
        ],
        i % 2 ? '#DEA449' : '#FFF2C0',
      );
    } else {
      const lit = (i + Math.floor(c.angle / 25)) % 2 === 0;
      v.dot(px, py, radius * 0.021, lit ? '#FFFDEA' : '#FFB930', '#FFDA80', 1.4);
    }
  }
  for (let i = 0; i < 8; i++) {
    const angle = ((i * 45 + c.angle - 90) * Math.PI) / 180;
    const pts = [x, y];
    for (let j = -6; j <= 6; j++) {
      const a = angle + (j * Math.PI) / 48;
      pts.push(x + 0.91 * radius * Math.cos(a), y + 0.91 * radius * Math.sin(a));
    }
    const bright = i % 2 === 0;
    v.path(
      pts,
      bright ? (v.street ? '#FFE4B3' : '#FFF4D3') : sections[(i - 1) / 2],
      '#FBCD5E',
      1.4,
    );
    const cx = x + radius * 0.66 * Math.cos(angle),
      cy = y + radius * 0.66 * Math.sin(angle);
    const justWon =
      i === 7 && n.wallet.lastPrize?.id && (c.wheel || c.toastText.startsWith('获得'));
    const coins = justWon ? 0 : prizes[i].coins;
    v.image(coins ? (coins > 25 ? 25 : 8) : 11, cx, cy - radius * 0.08, radius * 0.235);
    v.text(
      coins || '装扮',
      cx,
      cy + radius * 0.11,
      Math.min(18, radius * 0.154),
      bright ? '#562F26' : '#FFF5D5',
      radius * 0.42,
      true,
    );
  }
  v.dot(x, y, radius * 0.233, '#F9AE39', '#A74522', 2.5);
  v.dot(x, y, radius * 0.197, v.ink ? '#9F2923' : v.street ? '#CA2455' : '#D65931', '#FFF3C3', 2);
  v.image(
    v.style === 'yard' ? 'mark14' : 12,
    x,
    y,
    radius * (v.style === 'yard' ? 0.445 : 0.325),
    radius * (v.style === 'yard' ? 0.445 : 0.325),
    '#FFFFFF',
    v.style === 'yard' ? -c.angle : 0,
  );
  v.path(
    [x - 14, y - radius - 6, x + 14, y - radius - 6, x, y - radius + 23],
    '#E34225',
    '#FFF6CD',
    2,
  );
  const u = wide
    ? area(b.x + b.w * 0.53, b.y, b.w * 0.46, b.h)
    : area(b.x, y + radius + 12, b.w, b.bottom - y - radius - 12);
  const free = n.wallet.lastDraw !== n.day,
    remaining = MAX_PAID_SPINS - (free ? 0 : n.wallet.paidSpins);
  const title = free ? '免费转一次' : remaining ? SPIN_COST + ' 金币再转' : '今日次数已用完';
  const center = u.y + u.h * 0.48;
  if (!wide) {
    const a = Math.max(u.y + 3, center - 89),
      end = Math.min(u.bottom, center + 88);
    v.box(u.x, a, u.w, end - a, t.card + 'F5', v.radius, t.line, 1.3);
  }
  v.text('余额  ' + n.balance + ' 金币', u.cx, center - 62, 19, t.ink, u.w, true);
  v.text(
    v.style === 'yard'
      ? '每天免费一次 · 用金币还能转 ' + remaining + ' 次'
      : '每天免费一次  ·  金币次数 ' + remaining + ' / ' + MAX_PAID_SPINS,
    u.cx,
    center - 34,
    14,
    t.sub,
    u.w,
  );
  row(
    v,
    u,
    center - 11,
    [
      [
        title,
        !n.working && (free || remaining) ? () => n.purchase(free ? 'draw' : 'drawPaid') : null,
        'hot',
        8,
        '转动',
      ],
    ],
    54,
  );
  if (u.h > 234)
    row(
      v,
      u,
      Math.min(center + 99, u.bottom - 50),
      [['查看转盘记录', () => c.go('wheel', '记录'), 'light', 24]],
      49,
    );
  const recent = n.wallet.recentDraws?.[0];
  const label = recent?.coins
    ? recent.coins + ' 金币'
    : n.goods.find((item) => item.id === recent?.id)?.name;
  if (label && !c.wheel) v.text('上次获得  ' + label, u.cx, center + 65, 14, t.sub, u.w);
}
