import { OrbitPanel, type Layout } from './OrbitPanel';
import { C } from './TetracubeView';
import type { Good } from './OrbitHub';
import { SHAPES } from './core/config.js';

const badge: Record<string, number> = {
  pulse: 8,
  swap: 9,
  slow: 10,
  prism: 11,
  dawn: 12,
  chime: 13,
  sunset: 14,
};
const collectibles: Record<string, number> = {
  dusk: 0,
  'sea-glass': 1,
  sakura: 2,
  bloom: 3,
  'ice-spark': 4,
  laurel: 5,
  slide: 6,
  zoom: 7,
  dissolve: 8,
};

export class OrbitStore extends OrbitPanel {
  draw(l: Layout) {
    const h = this.hub,
      c = this.club;
    if (!c.local && !c.online) {
      const b = this.head(l, '星辰补给', 'hub-back', 'network');
      this.account(b);
      return;
    }
    if (c.debt && !c.busy) {
      const b = this.head(l, '核对到账');
      this.empty(b, '上笔交易待确认', 'recover-wallet', '重新核对');
      return;
    }
    switch (h.page) {
      case 'detail':
        this.detail(l, h.item!);
        return;
      case 'daily':
        this.daily(l);
        return;
      case 'odds':
      case 'history':
        this.records(l);
        return;
      case 'wheel':
        this.wheel(l);
        return;
      default:
        this.shelf(l);
    }
  }
  item(item: Good, key: string, x: number, y: number, size: number) {
    const u = this.u;
    const tile = collectibles[item.id];
    if (tile !== undefined) {
      u.art(key, 'collectibles', x, y, size, size, tile);
      if (item.slot === '特效') {
        const tint = item.id === 'ice-spark' ? '#b3faff' : C.amber;
        for (let k = 0; k < 3; k++) {
          const angle = (k * Math.PI * 2) / 3 + u.clock * 0.65;
          u.star(
            x + Math.cos(angle) * size * 0.412,
            y + Math.sin(angle) * size * 0.399,
            size * (0.034 + 0.016 * Math.cos(angle + u.clock * 2)),
            tint,
            4,
            4,
          );
        }
      }
    } else if (item.id === 'portrait') u.cat(key, 6, x, y, size);
    else if (item.id === 'tea-stickers') u.cat(key, 2, x, y, size);
    else u.badge(key, badge[item.id] ?? 3, x, y, size);
  }
  shelf(l: Layout) {
    const h = this.hub,
      c = this.club,
      u = this.u,
      bag = h.bag;
    const b = this.head(
      l,
      bag ? '我的背包' : '星辰商店',
      'hub-back',
      'coins',
      bag
        ? ['bag', '点物品装备或卸下，补给在经典局使用', 'goods:']
        : ['shop', '点商品查看价格和期限，可免费预览', 'goods:'],
    );
    const tabH = bag ? 0 : 49;
    if (!bag) {
      const labels = ['精选', '补给', '装扮', '更多'];
      const w = (b.w - 18) / 4;
      labels.forEach((name, i) =>
        u.button(
          'category:' + i,
          name,
          b.x + (w + 6) * i,
          b.y,
          w,
          44,
          h.category === i ? 'amber' : 'quiet',
          false,
          3,
          ['star', 'bag', 'b:12', 'more'][i],
          w > 86 ? name : '',
        ),
      );
    }
    const cols = b.land ? 3 : 2,
      rows = 6 / cols;
    const gap = b.land ? 7 : 10,
      top = b.y + tabH;
    const th = Math.min(196, (b.bottom - top - 52) / rows - gap);
    const tw = (b.w - (cols - 1) * gap) / cols;
    const items = h.goods;
    h.index = Math.max(0, Math.min(h.index, Math.ceil(items.length / 6) - 1));
    const offset = h.index * 6;
    const first = top + (b.bottom - top - 52 - rows * (th + gap)) / 2;
    if (!items.length)
      this.empty(
        { x: b.x, y: top, w: b.w, h: b.bottom - top - 54 },
        '背包还空着，先去领签到礼',
        'daily',
        '领取签到礼',
      );
    items.slice(offset, offset + 6).forEach((item, i) => {
      const x = b.x + (i % cols) * (tw + gap),
        y = first + Math.floor(i / cols) * (th + gap);
      const cy = y + th / 2,
        cx = x + tw * 0.5;
      const down = u.hit('goods:' + (i + offset), item.name, x, y, tw, th);
      const owned = c.owns(item.id),
        active = c.equipped[item.slot] === item.id;
      const compact = th < 110;
      u.sheet(x, y + down, tw, th, 15, 3, !!down || active);
      const size = compact ? Math.min(tw * 0.4, th - 7) : Math.min(tw * 0.67, th - 47);
      const ax = compact ? x + tw * 0.231 : cx,
        ay = compact ? cy : y + th * 0.432;
      u.dot(ax, ay, size * 0.39, '#474cbb42');
      this.item(item, 'item' + i, ax, ay + down, size);
      const tx = compact ? x + tw * 0.684 : cx;
      u.text(
        'good' + i,
        item.name,
        tx,
        (compact ? cy - 13 : y + 14) + down,
        Math.min(16, tw * 0.096),
        tw * (compact ? 0.56 : 0.92),
        C.text,
      );
      const caption = active
        ? '已装备'
        : owned && item.days
          ? Math.ceil((c.wallet.expires[item.id] - c.now) / 86400000) + ' 天'
          : owned
            ? bag
              ? '永久 ×1'
              : '已拥有'
            : bag
              ? '已到期'
              : String(item.price);
      const ty = (compact ? cy + 13 : y + th - 18) + down;
      const tagW = Math.min(88, tw * 0.5);
      u.panel(tx - tagW * 0.5, ty - 12, tagW, 24, '#0a123aeb', owned ? '#419aba' : '#475eaa', 12);
      if (!owned && !bag) u.badge('price' + i, 6, tx - tagW * 0.22, ty, 23);
      u.text(
        'price' + i,
        caption,
        tx + (owned || bag ? 0 : 10),
        ty,
        14,
        tagW - 10,
        owned ? C.mint : C.amber,
      );
    });
    const y = b.bottom - 46;
    const pages = Math.ceil(items.length / 6);
    const pad = pages > 1 ? 52 : 0;
    if (pages > 1) {
      u.key('goods-prev', '上一页', 'back', b.x, y, 46, 44, 'quiet', offset === 0);
      u.key(
        'goods-next',
        '下一页',
        'forward',
        b.x + b.w - 46,
        y,
        46,
        44,
        'quiet',
        offset + 6 >= items.length,
      );
    }
    const w = (b.w - 2 * pad - 7) / 2;
    u.button('shop', '商店', b.x + pad, y, w, 44, bag ? 'quiet' : 'amber', false, 3, 'b:4');
    u.button('bag', '背包', b.x + pad + w + 7, y, w, 44, bag ? 'amber' : 'quiet', false, 3, 'b:5');
  }
  supplyDemo(id: string, x: number, y: number, size: number) {
    const u = this.u,
      t = this.g.reducedMotion ? 0.7 : ((this.g.time - this.hub.previewAt) % 2.6) / 2.6;
    const k = Math.min(1, Math.max(0, (t - 0.32) * 3.2));
    const pad = size * 0.24;
    if (id === 'pulse') {
      const floor = Array.from({ length: 9 }, (_, i) => [i % 3, Math.floor(i / 3), 0]);
      u.mini('floor', floor, '#528cff', x, y + size * 0.14, size * 0.17);
      if (k < 1)
        u.mini('erase', floor, '#ff86ba', x, y - size * (0.035 + k * 0.18), size * 0.17 * (1 - k));
      if (k > 0) {
        for (let j = 0; j < 8; j++) {
          const a = (j * Math.PI) / 4;
          u.star(
            x + Math.cos(a) * pad * 1.53,
            y + Math.sin(a) * pad * 0.81 - pad * k,
            3 + Math.sin(k * Math.PI) * 6,
            C.amber,
            4,
            4,
          );
        }
      }
    } else if (id === 'swap') {
      const a = SHAPES[0],
        b = SHAPES[3];
      u.mini('before', a.cells, a.color, x - pad, y - pad * 0.35, size * 0.119);
      u.icon('reverse', x, y, size * 0.17, C.mint);
      u.mini(
        'after',
        b.cells,
        b.color,
        x + pad,
        y + pad * 0.38,
        size * (0.093 + 0.062 * Math.sin(k * Math.PI * 0.67)),
      );
    } else {
      for (let j = 0; j < 2; j++) {
        const cx = x + (j ? 1 : -1) * pad;
        const shift = (j ? 0.5 : 1) * t;
        const a = SHAPES[1];
        u.mini(
          'pace' + j,
          a.cells,
          j ? a.color : '#528cff',
          cx,
          y + size * (shift * 0.58 - 0.33),
          size * 0.119,
        );
        u.text(
          'speed' + j,
          j ? '× ½' : '× 1',
          cx,
          y + size * 0.409,
          18,
          pad * 1.7,
          j ? C.mint : C.text,
        );
      }
    }
  }
  detail(l: Layout, item: Good) {
    const c = this.club,
      u = this.u,
      h = this.hub;
    const owned = c.owns(item.id),
      active = c.equipped[item.slot] === item.id;
    const b = this.head(l, item.name, 'hub-back', 'coins', [
      'try-' + item.slot,
      item.slot === '转场'
        ? '点试播看转场，减弱动态时不播放'
        : item.slot === '主题色'
          ? '单独更改主题色，保留背景'
          : item.slot === '补给'
            ? '补给永久解锁，每局可用一次'
            : '点预览试用，返回自动还原',
      'preview',
    ]);
    const w = b.land ? b.w * 0.49 : b.w,
      x = b.land ? b.x + b.w - w : b.x,
      cx = x + w * 0.5;
    const shape = SHAPES[2];
    const cy = b.y + (b.land ? b.h * 0.48 : (b.h - 115) * 0.36);
    const size = Math.min(235, b.land ? b.h * 0.73 : (b.h - 110) * 0.48);
    const ax = b.land ? b.x + b.w * 0.24 : b.cx;
    if (h.trial && item.slot === '补给') this.supplyDemo(item.id, ax, cy, size);
    else if (h.trial && item.slot === '表情') {
      for (let i = 0; i < 3; i++)
        u.cat(
          'sticker-' + i,
          i,
          ax + (i - 1) * size * 0.428,
          cy + Math.sin(u.clock * 3 + i) * 7,
          size * 0.42,
        );
    } else if (h.trial && item.slot === '皮肤')
      u.mini('try', shape.cells, shape.color, ax, cy + this.float * 5, size * 0.32);
    else if (h.trial && ['头像', '装饰'].includes(item.slot))
      this.avatar('try', ax, cy, size * 0.67, true);
    else this.item(item, 'try', ax, cy + this.float * 5, size);
    const y = b.land ? b.y + (b.h - 108) * 0.2 : b.y + (b.h - 115) * 0.73;
    const short = !owned && c.wallet.balance < item.price;
    const expiry = item.days
      ? owned
        ? '剩 ' + Math.ceil((c.wallet.expires[item.id] - c.now) / 86400000) + ' 天'
        : '有效期 7 天'
      : '永久';
    u.text(
      'detail-status',
      item.slot + '   ·   ' + expiry + (short ? '   ·   ' + item.price + ' 金币' : ''),
      cx,
      y,
      16,
      w - 5,
      C.amber,
    );
    u.text('detail-copy', item.detail, cx, y + 31, 15, w - 7, C.text);
    const preview =
      item.slot === '音效'
        ? '试听'
        : item.slot === '转场' || item.slot === '特效'
          ? '试播'
          : h.trial
            ? '还原'
            : '预览';
    u.button('preview', preview, x, b.bottom - 104, w, 46, 'quiet', false, 3, 'eye');
    const equip = owned && !['补给', '表情'].includes(item.slot);
    const caption = owned
      ? equip
        ? active
          ? '卸下'
          : '装备'
        : '已解锁'
      : short
        ? '还差 ' + (item.price - c.wallet.balance) + ' · 去领金币'
        : '购买   ' + item.price;
    u.button(
      short ? 'daily' : owned ? 'trade:' + (active ? 'unequip' : 'equip') : 'confirm:purchase',
      caption,
      x,
      b.bottom - 53,
      w,
      52,
      active ? 'violet' : 'amber',
      owned && !equip,
      3,
      owned ? 'check' : 'b:6',
    );
  }
  daily(l: Layout) {
    const c = this.club,
      wallet = c.wallet,
      u = this.u;
    const b = this.head(l, '每日任务', 'hub-back', 'coins', [
      'daily',
      '先签到，再点亮完成的任务领取金币',
      'sign|task:|daily-claim',
    ]);
    const w = b.land ? b.w * 0.63 : b.w,
      x = b.land ? b.x + b.w - w : b.x;
    const free = wallet.lastSign !== c.day;
    const rows = [
      {
        id: 'sign',
        label: '每日签到',
        coins: 30,
        progress: free ? 0 : 1,
        target: 1,
        claimed: !free,
        ready: true,
      },
      {
        id: 'daily-claim',
        label: '今天完成一局',
        target: 1,
        progress: wallet.lastPlayed === c.day ? 1 : 0,
        claimed: wallet.dailyClaim === c.day,
        coins: 15,
        ready: wallet.lastPlayed === c.day,
      },
      ...c.tasks.map((t: any) => ({
        ...t,
        id: 'task:' + t.id,
        progress: Math.min(t.target, wallet.games),
        ready: wallet.games >= t.target,
        claimed: wallet.receipts.includes('task:' + t.id),
      })),
    ];
    const h = Math.min(74, Math.max(44, (b.h - (b.land ? 0 : 179)) / 5 - 5));
    const sy = b.bottom - (h + 5) * rows.length;
    const cx = b.land ? b.x + b.w * 0.18 : b.cx,
      heroH = b.land ? b.h : sy - b.y;
    const size = Math.min(161, heroH - 52);
    if (size > 30) u.badge('daily-gift', 3, cx, b.y + (heroH - 54) * 0.48 + this.float * 4, size);
    u.button('wheel', '幸运转盘', cx - 79, b.y + heroH - 51, 158, 44, 'violet', false, 3, 'star');
    rows.forEach((r, i) => {
      const yy = sy + i * (h + 5);
      u.sheet(x, yy, w, h, 14, 3);
      u.badge(
        'task-' + i,
        i === 0 ? 6 : i === 1 ? 14 : 2,
        x + 26,
        yy + h / 2,
        Math.min(44, h * 0.8),
      );
      u.text('task-name' + i, r.label, x + w * 0.37, yy + h * 0.32, 15, w * 0.4, C.text);
      u.text(
        'progress' + i,
        (i === 0 ? '每日' : r.progress + '/' + r.target) + '    +' + r.coins,
        x + w * 0.37,
        yy + h * 0.69,
        13,
        w * 0.41,
        C.amber,
      );
      if (r.progress > 0)
        u.panel(
          x + 56,
          yy + h - 4,
          (w - 158) * Math.min(1, r.progress / r.target),
          3,
          C.mint,
          '',
          2,
        );
      u.button(
        r.id,
        r.claimed ? '已领' : !i ? '签到' : r.ready ? '领取' : '进行中',
        x + w - 93,
        yy + (h - 44) / 2,
        88,
        44,
        i ? 'mint' : 'amber',
        r.claimed || !r.ready,
      );
    });
  }
  wheel(l: Layout) {
    const u = this.u,
      h = this.hub,
      c = this.club,
      w = c.wallet;
    const b = this.head(l, '幸运转盘', 'hub-back', 'coins', [
      'wheel',
      '先看奖池和概率，每天第一次免费',
      'page:odds|draw',
    ]);
    const r = Math.min(b.land ? b.w * 0.265 : b.w * 0.45, (b.h - (b.land ? 0 : 190)) * 0.46, 210);
    const x = b.land ? b.x + b.w * 0.28 : b.cx,
      y = b.y + (b.land ? b.h : b.h - 176) * 0.5;
    const unit = (2 * Math.PI) / 8;
    u.dot(x, y + r * 0.035, r * 1.065, '#372184', '#463599', 2);
    u.dot(x, y, r * 1.062, '#7c5fd4', '#bed3ff', 2);
    u.dot(x, y, r * 1.042, '#45328e', '#bd91ff', 2);
    u.dot(x, y, r * 0.978, '#211243', '#fed778', 3);
    const odds = c.odds;
    for (let i = 0; i < 8; i++) {
      const a = h.angle + i * unit - Math.PI / 2;
      const p = (angle: number, rad: number) => ({
        x: x + Math.cos(angle) * r * rad,
        y: y + Math.sin(angle) * r * rad,
      });
      const points = Array.from({ length: 10 }, (_, j) => p(a + unit * (j / 9 - 0.5), 0.97));
      const fill = [
        '#354ea6',
        '#7e48b0',
        '#364a99',
        '#c85c7f',
        '#4e50a6',
        '#6642a5',
        '#3f52ac',
        '#9a5acc',
      ][i];
      u.polygon([{ x, y }, ...points], fill, '#c8c9ff', 1.45, 3);
      const arc = (d: number) =>
        Array.from({ length: 10 }, (_, j) => p(a + unit * (j / 9 - 0.5), d));
      u.path(arc(0.945), '#f5d7ff52', Math.max(1, r * 0.032), 3);
      u.polygon([...arc(0.39), ...arc(0.93).reverse()], '#9987ff24', '', 0, 3);
      const inner = p(a, 0.595),
        edge = p(a, 0.789);
      u.badge('prize' + i, odds[i].coins ? 6 : 3, inner.x, inner.y, r * 0.25);
      u.text(
        'number' + i,
        String(odds[i].coins || '物品'),
        edge.x,
        edge.y,
        Math.min(19, r * 0.133),
        r * 0.37,
        '#fff5cf',
        4,
        30,
        '#352457',
        1,
      );
      for (let j = 0; j < 3; j++) {
        const t = i * 3 + j;
        const lamp = p((t * unit) / 3, 1.012);
        const lit = Math.sin(u.clock * (h.spinning ? 7 : 2) - t * 0.785) > 0.38;
        if (lit) u.dot(lamp.x, lamp.y, r * 0.044, '#ffb23462');
        u.dot(lamp.x, lamp.y, r * 0.021, lit ? '#ffffeb' : '#ffc455', '#ffae42', 1);
      }
    }
    u.dot(x, y + 2, r * 0.273, '#592376', '#342259', 2);
    u.dot(x, y, r * 0.26, '#f1942b', '#ffdf79', 3);
    u.dot(x, y, r * 0.235, '#b75127', '#ffeaa0', 1.6);
    u.medal('wheel-medal', 1, x, y, r * (0.475 + this.float * 0.016));
    u.polygon(
      [
        { x: x - 14, y: y - r * 1.08 },
        { x: x + 14, y: y - r * 1.08 },
        { x, y: y - r * 0.9 },
      ],
      '#ffae23',
      '#fff2ae',
      2,
      3,
    );
    u.dot(x, y - r * 1.047, Math.max(3.2, r * 0.037), '#fff7ca', '#ff830e', 1.25);
    const width = b.land ? b.w * 0.411 : b.w,
      x0 = b.x + b.w - width;
    const free = w.lastDraw !== c.day,
      left = free ? 3 : Math.max(0, 3 - (w.paidSpins || 0));
    const yy = b.land ? b.y + b.h / 2 - 78 : b.bottom - 162;
    u.text(
      'spinStatus',
      free ? '今日免费  1 / 1' : '金币加转剩余  ' + left + ' / 3',
      x0 + width / 2,
      yy + 12,
      16,
      width - 4,
      C.mint,
    );
    const prize = !free && left && w.balance < 30;
    u.button(
      free ? 'draw' : prize ? 'daily' : 'confirm:spin',
      h.spinning
        ? '抽取中…'
        : free
          ? '免费抽奖'
          : prize
            ? '金币不足 · 去领'
            : left
              ? '加转   30 金币'
              : '明天再来',
      x0,
      yy + 39,
      width,
      56,
      'amber',
      h.spinning || (!free && !left),
      3,
      'play',
    );
    this.row({ x: x0, y: yy + 106, w: width, h: 46 }, [
      ['page:odds', '奖池概率', 'quiet'],
      ['page:history', '中奖记录', 'quiet'],
    ]);
  }
  records(l: Layout) {
    const c = this.club,
      h = this.hub,
      u = this.u,
      history = h.page === 'history';
    const b = this.head(l, history ? '中奖记录' : '奖池概率');
    const pick = c.odds[7];
    const pool = (pick.pool || []) as Good[];
    const labels: string[] = history
      ? (c.wallet.recentDraws || []).map(
          (r: any) =>
            r.day +
            '    ' +
            (r.paid ? '金币' : '免费') +
            '    ' +
            (r.coins ? r.coins + ' 金币' : c.item(r.id)?.name || '物品'),
        )
      : c.odds.map(
          (p: any) =>
            String(p.coins ? p.coins + ' 金币' : '随机未拥有物品') + '       ' + p.percent + '%',
        );
    if (!history && pool.length)
      labels.push(
        '以下 ' + pool.length + ' 件等概率，领完改为 60 金币',
        ...pool.map(
          (p) => p.name + (p.days ? '（7 天）' : '') + '    ' + (8 / pool.length).toFixed(3) + '%',
        ),
      );
    if (!labels.length) {
      this.empty(b, '暂无中奖记录');
      return;
    }
    const per = Math.max(3, Math.min(10, Math.floor((b.h - 52) / 42)));
    labels.slice(h.cursor * per, h.cursor * per + per).forEach((label, i) => {
      u.sheet(b.x, b.y + i * 42, b.w, 37, 12);
      u.text('record' + i, label, b.cx, b.y + i * 42 + 18, 16, b.w - 18, C.text);
    });
    this.pages(b, labels.length, per, h.cursor, b.bottom - 45);
  }
}
