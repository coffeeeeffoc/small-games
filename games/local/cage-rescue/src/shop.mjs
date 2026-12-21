import { ink, brown, clamp, skins } from './paint.mjs';
import { goods } from './club.mjs';
import { landscape, ship, airman, sparkle, ambient } from './render.mjs';
import { CLUB_TASKS, SPIN_COST, MAX_PAID_SPINS, wheelPrizes } from '../wallet.mjs';

const routes = [
  { id: 'rescue', name: '晴空灯塔', need: 0, detail: '晨光、灯塔和海港。最初的救援航线。' },
  { id: 'mint', name: '极光海湾', need: 2, detail: '绿色极光掠过雪山与渔村。' },
  { id: 'rose', name: '樱花晚霞', need: 4, detail: '花瓣飘落，樱粉晚霞染亮海面。' },
].map((r) => ({ ...r, slot: '主题' }));
const groups = [
  ['主题'],
  ['皮肤'],
  ['主题色'],
  ['头像', '装饰', '表情'],
  ['特效', '音效'],
  ['转场'],
];
const tabs = ['场景', '机身', '配色', '个人', '特效', '转场'];
const items = [...routes, ...goods];
const tints = { 'sea-glass': 'teal', sakura: 'rose', lilac: 'lilac' };
const describe = (item) =>
  item?.days ? '限时 ' + item.days + ' 天 · 到期自动卸下' : '永久持有 · 不改变计分与判定';
const owned = (a, g) =>
  g.need != null ? Object.keys(a.progress.completed).length >= g.need : a.club.available(g.id);
const equipped = (a, g) => (g.slot === '主题' ? a.scene === g.id : a.outfit[g.slot] === g.id);
const { PI, cos, sin } = Math;

function balance(u, a, amount = a.club.wallet.balance) {
  const y = 72;
  u.rect(14, y, 142, 36, 18, '#124267', '#f8d398', 1.4);
  u.icon(7, 32, y + 18, 35);
  const value = a.club.legacyService ? '本机 ' + amount : amount;
  u.text(a.club.walletKnown ? value : '—', 99, y + 19, 18, '#fffbe1', 'center', 90);
  if (a.club.online && !a.club.ready) {
    u.btn('reconnect', '重新连接', [234, y - 2, 140, 38], () => a.club.refresh(), {
      symbol: 'retry',
      text: a.club.refreshing ? '连接中…' : '重新连接',
      sz: 15,
    });
  }
}
export function goodsPicture(u, item, x, y, w, h) {
  const { id, slot } = item;
  if (slot === '主题') {
    const c = u.c;
    c.save();
    u.round(x - w / 2, y - h / 2, w, h, 11);
    c.clip();
    landscape(u, id, x - w / 2, y - h * 1.84, w, h * 2.45);
    c.restore();
    u.rect(x - w / 2, y - h / 2, w, h, 11, null, '#996439', 1);
  } else if (slot === '皮肤') {
    ship(u, id, x, y - 6, Math.min(w, h * 1.16));
    ship(u, id, x, y + h * 0.4, w * 0.83, true, Math.min(25, h * 0.25));
  } else if (slot === '主题色') {
    const color = tints[id];
    for (let i = -1; i <= 1; i++)
      u.dot(x + i * 29, y - i * 6, Math.min(h * 0.36, 26), skins[color][i + 1], '#fffef1', 3);
    u.icon(14, x, y, Math.min(32, h * 0.6));
  } else if (slot === '头像' || slot === '装饰')
    u.avatar(
      x,
      y,
      Math.min(82, h),
      id === 'portrait' ? 2 : id === 'medal' ? 3 : 0,
      slot === '装饰',
    );
  else if (slot === '特效') {
    for (let i = 0; i < 9; i++) {
      const t = u.t + (i * 6.28) / 9,
        px = x + sin(t) * h * 0.43,
        py = y + cos(t) * h * 0.34;
      if (id === 'bloom') u.icon(14, px, py, 16);
      else u.dot(px, py, 7, '#5de2fa', '#148ac4', 2);
    }
    u.icon(id === 'bloom' ? 14 : 13, x, y, h * 0.45);
  } else if (slot === '音效') {
    u.icon('volume', x - 9, y, 47);
    u.text('♪', x + 24, y - 13, 25, '#e97010');
  } else if (slot === '转场') {
    const k = (u.t % 2) / 2;
    const zoom = id === 'zoom' ? 0.65 + k * 0.38 : 1;
    u.alpha(id === 'dissolve' ? 0.15 + 0.85 * sin(PI * k) : 1, () =>
      ship(
        u,
        '',
        x + (id === 'slide' ? (k - 0.5) * w * 0.48 : 0),
        y,
        Math.min(w * 0.72, h * 1.34) * zoom,
      ),
    );
  } else u.icon(2, x, y, Math.min(h, 78));
}
function store(u, a, v) {
  const bag = v.id === 'bag',
    p = a.club;
  u.header(bag ? '我的背包' : '机库商店');
  u.btn(
    bag ? 'store' : 'bag',
    bag ? '前往商店' : '查看背包',
    [328, 9, 48, 43],
    () => a.open(bag ? 'store' : 'bag', { tab: v.tab }),
    { symbol: bag ? 3 : 9, icon: 36 },
  );
  balance(u, a);
  if (!p.online || p.ready)
    u.btn('collect', '金币与任务', [234, 70, 140, 39], () => a.open('tasks'), {
      symbol: 4,
      text: '赚金币',
      sz: 16,
      tone: 'lemon',
    });
  u.tabs(
    tabs,
    v.tab,
    (i) => {
      v.tab = i;
      v.page = 0;
    },
    125,
    12,
    366,
  );
  const list = items.filter(
    (g) =>
      groups[v.tab].includes(g.slot) && (!bag || owned(a, g)) && (p.online || g.slot !== '表情'),
  );
  const per = 6,
    pages = list.length > per;
  const start = u.pages(v, list.length, per, u.h - 105);
  const area = u.h - (pages ? 118 : 62) - 180;
  const row = Math.min(189, area / 3);
  for (const [i, g] of list.slice(start, start + per).entries()) {
    const x = 13 + (i % 2) * 185,
      y = 181 + Math.floor(i / 2) * row,
      h = row - 10;
    const isWorn = equipped(a, g),
      have = owned(a, g),
      disabled = g.need != null && !have;
    const cost = isWorn
      ? '使用中'
      : have
        ? '已拥有'
        : disabled
          ? '通关 ' + g.need + ' 关'
          : String(g.price);
    u.hit('item-' + g.id, g.name + ' · ' + cost, x, y, 178, h, () => a.open('item', { item: g }));
    u.panel(
      x,
      y,
      178,
      h,
      16,
      isWorn ? 'lemon' : a.pressed === 'item-' + g.id ? 'cream' : 'paper',
      3,
    );
    const ph = h - 66;
    goodsPicture(u, g, x + 89, y + ph / 2 + 8, 158, ph);
    u.text(g.name, x + 89, y + h - 42, 17, ink, 'center', 160, '#fff7db', 2);
    const tone = have ? 'mint' : disabled ? 'metal' : 'lemon';
    u.rect(
      x + 36,
      y + h - 29,
      106,
      24,
      12,
      u.grad(y + h - 29, 24, ...skins[tone].slice(0, 3)),
      skins[tone][4],
      1.3,
    );
    u.icon(have ? 'check' : disabled ? 'lock' : 7, x + 54, y + h - 17, 20, have ? 'white' : brown);
    u.text(cost, x + 98, y + h - 16, 14, have ? 'white' : ink);
  }
  if (!list.length) {
    u.face(0, 173, 370, 194);
    u.panel(36, 365, 318, 147);
    u.text('还没有这类装扮', 195, 408, 19);
    u.btn('shop-now', '去商店', [119, 438, 152, 46], () => a.open('store', { tab: v.tab }), {
      tone: 'accent',
    });
  }
  const hint = bag
    ? '选中物品装备，再点一次可卸下'
    : v.tab === 2
      ? '配色改变按钮，场景可以单独搭配'
      : v.tab === 5
        ? '先点转场试播，减弱动态优先于转场'
        : '点装扮免费预览，确认购买后才扣金币';
  a.teach((bag ? 'bag-' : 'shop-') + v.tab, /^item-|^shop-now$/, hint);
}
function itemPage(u, a, v) {
  const g = v.item,
    p = a.club,
    have = owned(a, g),
    worn = equipped(a, g);
  const free = g.need != null,
    locked = free && !have,
    insufficient = !free && !have && p.walletKnown && p.wallet.balance < g.price;
  u.header(g.name);
  balance(u, a);
  const top = clamp((u.h - 521) / 2, 128, 169),
    height = Math.min(u.h - 185, 561);
  u.panel(18, top, 354, height, 28, 'paper', 5);
  const ph = height - 259;
  goodsPicture(u, g, 195, top + ph / 2 + 20, 300, ph);
  u.text(g.slot + '   ·   ' + g.name, 195, top + ph + 52, 23);
  u.text(g.detail, 195, top + ph + 91, 16, brown, 'center', 312, '', 0, false);
  u.text(
    locked
      ? '完成第 ' + g.need + ' 关免费解锁'
      : have && g.days
        ? '剩余 ' + Math.ceil((p.wallet.expires[g.id] - p.now) / 86400000) + ' 天'
        : describe(g),
    195,
    top + ph + 124,
    14,
    '#326581',
    'center',
    311,
  );
  const y = top + height - 91;
  const cta = locked
    ? '去闯关'
    : worn
      ? free
        ? '当前场景'
        : '卸下'
      : have
        ? '装备'
        : insufficient
          ? '赚金币'
          : g.price + ' 金币';
  const apply = async () => {
    if (locked)
      return a.open('levels', { selected: a.current, chapter: Math.floor(a.current / 6) });
    if (insufficient) return a.open('tasks');
    if (free) {
      if (a.outfit['主题']) {
        await p.pay('unequip', a.outfit['主题']);
        if (p.outfit['主题']) return;
      }
      a.progress.theme = g.id;
      void a.save();
      a.toast('已切换到' + g.name);
      return;
    }
    if (!have)
      return a.confirm(
        '购买' + g.name,
        '花费 ' + g.price + ' 金币购买「' + g.name + '」。' + describe(g) + '。',
        () => void p.pay('purchase', g.id),
        '确认购买',
      );
    await p.pay(worn ? 'unequip' : 'equip', g.id);
  };
  u.btn(
    'try',
    '免费预览',
    [39, y, 130, 52],
    () => {
      const outfit = { ...a.club.outfit, [g.slot]: g.id };
      a.preview = outfit;
      a.open('preview', { item: g, outfit });
      if (g.slot === '音效') a.sound('chime');
    },
    { tone: 'teal', sz: 17 },
  );
  u.btn('apply', cta, [180, y, 170, 52], apply, {
    tone: 'accent',
    disabled: (worn && free) || p.paying || (!p.walletKnown && !free),
    symbol: have ? 'check' : locked ? 0 : 7,
    text: cta,
    sz: 18,
  });
  a.teach(
    'item-' + (have ? 'equip' : 'buy'),
    /^(apply|try)$/,
    have ? '点装备后立即生效，背包里可以切换' : '先免费试用，购买前再核对价格',
  );
}
function preview(u, a, v) {
  const g = v.item,
    t = u.t;
  u.header('装扮预览');
  const y = u.h * 0.45;
  ship(u, a.outfit['皮肤'], 195 + sin(t * 1.4) * 36, y - 38, 170);
  ship(u, a.outfit['皮肤'], 195 + sin(t * 1.8) * 90, y + 90, 139, true);
  airman(u, 86 + sin(t * 1.4) * 21, y + 23, 0, t, 1);
  if (['特效', '头像', '装饰', '表情', '音效', '主题色'].includes(g.slot)) {
    u.panel(97, 96, 196, 114, 23, 'paper', 4);
    goodsPicture(u, g, 195, 152, 160, 92);
  }
  u.panel(19, u.h - 216, 352, 152, 24, 'paper', 4);
  u.text(g.name + ' · 预览中', 195, u.h - 179, 21);
  u.text('不会扣费、入榜或修改进度', 195, u.h - 150, 14, brown);
  u.btn('return', '返回详情', [38, u.h - 125, 139, 44], () => a.back(), { sz: 17 });
  u.btn('try-level', '试玩一关', [191, u.h - 125, 159, 44], () => a.start(0, { practice: true }), {
    tone: 'accent',
    symbol: 'go',
    text: '试玩一关',
    sz: 17,
  });
  if (g.slot === '转场' || g.slot === '音效')
    u.btn(
      'replay',
      '再次试播',
      [126, u.h - 284, 138, 43],
      () => {
        if (g.slot === '音效') a.sound('chime');
        else if (a.settings.reduce) a.toast('已开启减弱动态');
        else a.since = a.time;
      },
      { symbol: 'retry', text: '试播', tone: 'lemon' },
    );
}

function tasks(u, a, v) {
  const p = a.club,
    w = p.wallet,
    d = p.day,
    week = p.week;
  u.header('飞行任务');
  balance(u, a);
  if (!p.online || p.ready)
    u.btn('wheel', '幸运转盘', [233, 70, 143, 39], () => a.open('wheel'), {
      tone: 'lemon',
      symbol: 10,
      text: '幸运转盘',
      sz: 16,
    });
  u.tabs(
    ['每日', '每周', '成长'],
    v.tab,
    (i) => {
      v.tab = i;
    },
    128,
  );
  const sign = w.lastSign >= d;
  const rows = [
    [
      ['到港签到', 1, 1, 30, sign, 'sign', ''],
      ['完成一次救援', Number(w.lastPlayed === d), 1, 15, w.dailyClaim === d, 'daily', ''],
    ],
    [
      [
        '完成五次救援',
        w.playWeek === week ? w.weekPlays : 0,
        5,
        60,
        w.weekClaim === week,
        'weekly',
        '',
      ],
    ],
    CLUB_TASKS.map((g) => [
      g.label,
      w.games,
      g.target,
      g.coins,
      w.receipts.includes('task:' + g.id),
      'task',
      g.id,
    ]),
  ][v.tab];
  const y = 195,
    dy = Math.min(114, (u.h - 318) / 3);
  rows.forEach(([label, value, goal, coins, claimed, action, id], i) => {
    const top = y + i * dy,
      cy = top + dy / 2 - 6;
    u.panel(14, top, 362, dy - 11, 20, 'paper', 4);
    u.icon([15, 14, 1][i], 49, cy, 47);
    u.text(label, 82, cy - 15, 16, ink, 'left', 150);
    u.bar(82, cy + 6, 124, 15, value / goal, 'mint');
    u.text(
      Math.min(value, goal) + '/' + goal,
      145,
      cy + 14,
      12,
      'white',
      'center',
      98,
      '#28534c',
      2,
    );
    u.icon(7, 227, cy - 15, 23);
    u.text(coins, 244, cy - 14, 14, brown, 'left');
    const can = value >= goal;
    u.btn(
      action + (id ? '-' + id : ''),
      claimed ? '已领取' : can ? '领取' : '前往',
      [278, cy - 20, 84, 40],
      () => {
        if (can) return p.pay(action, id);
        a.open('levels', { selected: a.current, chapter: Math.floor(a.current / 6) });
      },
      { tone: can ? 'lemon' : 'teal', disabled: !p.walletKnown || claimed || p.paying, sz: 16 },
    );
  });
  if (rows.length < 3)
    u.face(0, 180, u.h - 143, Math.min(226, (u.h - 154 - y - rows.length * dy) * 1.43));
  u.panel(19, u.h - 145, 352, 78, 21, 'paper', 3);
  u.text(
    ['每日 0 时刷新', '每周一 0 时刷新', '累计任务永久保留'][v.tab] + ' · 北京时间',
    195,
    u.h - 119,
    16,
  );
  u.text(
    p.online ? '完成已验证的关卡或计分竞速才计次数' : '本地通关计次数，首通另送 10 金币',
    195,
    u.h - 90,
    14,
    brown,
  );
  a.teach('tasks-' + v.tab, /^(sign|daily|weekly|task-|wheel)/, '达成后点领取，金币会存入当前档案');
}

// Keep labels upright while each wedge turns beneath the pointer.
function wheelFace(u, x, y, r, rotation, pool, selected) {
  const c = u.c;
  u.dot(x, y + 7, r + 2, '#a85425', '#613411', 3);
  u.dot(x, y, r + 1, u.grad(y - r, 2 * r, '#fff7aa', '#f7a32d', '#ffef80'), '#fff8e3', 3);
  const step = PI / 4;
  for (let i = 0; i < 32; i++) {
    const t = (i * step) / 4;
    const lit = (i + Math.floor(u.t * 5)) % 4 === 0;
    const px = x + cos(t) * (r - 7),
      py = y + sin(t) * (r - 7);
    if (lit) u.dot(px, py, 6, '#fffa9a');
    u.dot(px, py, 3.8, lit ? '#fffef1' : '#ffcf3a', '#aa550c', 1.1);
    u.dot(px - 1, py - 1, 1.65, '#fffbdf');
  }
  u.dot(x, y, r - 14, '#7a381b', '#8a4b1f', 2);
  pool.forEach((item, i) => {
    const mid = i * step + rotation - PI / 2;
    const shade = i % 2 ? ['#fff9cb', '#ffdb6b', '#fba52d'] : ['#9ef6fa', '#46d7dd', '#188acc'];
    const lit = i === selected;
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, r - 15, mid - step / 2, mid + step / 2);
    c.closePath();
    u.paint(lit ? '#fff299' : u.grad(y - r, 2 * r, ...shade), '#965214', 2);
    c.beginPath();
    c.arc(x, y, r - 18, mid - step / 2 + 0.03, mid + step / 2 - 0.03);
    u.paint(null, lit ? '#ffffff' : '#fff6d7ab', lit ? 5 : 2);
    const cx = x + cos(mid) * r * 0.62,
      cy = y + sin(mid) * r * 0.62;
    const s = r * 0.24;
    const count = item.coins >= 50 ? 3 : item.coins >= 20 ? 2 : 1;
    const height = cy - s * 0.29;
    if (lit) {
      for (const dx of [-0.82, 0.82]) sparkle(u, cx + s * dx, cy - 4, 8 + cos(u.t * 6) * 3, '#fff');
    }
    if (count > 1) {
      for (const dx of count === 3 ? [-0.33, 0.33] : [-0.3])
        u.icon(7, cx + s * dx, height + 2, s * 0.75);
    }
    u.icon(item.coins ? 7 : 15, cx + (count === 2 ? 5 : 0), height - (count > 1 ? 5 : 0), s);
    u.text(
      item.coins || '装扮',
      cx,
      cy + s * 0.48,
      Math.min(20, r * 0.124),
      brown,
      'center',
      55,
      '#fffdee',
      3.5,
    );
  });
  u.dot(x, y + 4, 34, '#8c4319');
  u.dot(x, y, 34, u.grad(y - 34, 68, '#fff89b', '#ffaa22', '#ca641b'), brown, 2.2);
  u.dot(x, y, 27, '#fa8619', '#fffbc4', 2);
  u.icon(14, x, y, 48);
  u.line(
    [
      [x - 15, y - r - 6],
      [x + 15, y - r - 6],
      [x, y - r + 24],
    ],
    brown,
    3.5,
    '#ed4e25',
  );
  u.dot(x, y - r - 6, 11, '#ff7936', brown, 1.7);
  u.dot(x - 2, y - r - 9, 4, '#fff3a9');
  for (const t of [0.44, 2.24, 3.79, 5.61]) {
    sparkle(u, x + cos(t) * (r - 5), y + sin(t) * (r - 5), 7 + 5 * cos(u.t * 3 + t * 3));
  }
}
function wheelStand(u, x, start, end) {
  const base = end - 16;
  u.line(
    [
      [x - 34, start - 32],
      [x + 34, start - 32],
      [x + 60, base],
      [x - 60, base],
    ],
    brown,
    3,
    u.grad(start - 20, base - start + 25, '#cc6425', '#ffaf46', '#fff7aa'),
  );
  u.line(
    [
      [x - 24, start - 30],
      [x + 24, start - 30],
      [x + 40, base],
      [x - 40, base],
    ],
    '#a56910',
    2,
    u.grad(start, base - start, '#1f617e', '#3fc5d2'),
  );
  u.panel(x - 89, base - 13, 178, 17, 8, 'lemon', 3);
  if (base - start > 40) {
    u.part('wing', x, base - 29, 167, 41);
    u.icon(14, x, base - 29, 48);
  }
}
function wheelResponse(u, a, draw, rotation, rolling, x, y, r) {
  if (!draw) return;
  if (rolling) {
    const sector = Math.round((rotation * 4) / PI);
    if (sector !== draw.sector) {
      draw.sector = sector;
      if (!a.settings.reduce && a.time - draw.at > 0.65) a.sound('wall');
    }
    return;
  }
  if (!draw.chimed) {
    draw.chimed = true;
    a.sound('win');
  }
  const k = (a.time - draw.at - draw.duration) / 1.1;
  if (a.settings.reduce || k >= 1) return;
  u.alpha(1 - k * k, () => {
    for (let i = 0; i < 32; i++) {
      const t = i * 2.4;
      const d = (r * 0.76 + 16 * (i % 5)) * (1 - (1 - k) ** 3);
      const px = x + cos(t) * d,
        py = y + sin(t) * d - 34 * k + 88 * k * k;
      if (i % 3 === 0) sparkle(u, px, py, 7);
      else
        u.transform(px, py, t + k * 6, 1, 1, () =>
          u.rect(-2, -5, 5, 11, 2, ['#fff3ae', '#ff7159', '#ffde35', '#3ee2f3'][i % 4]),
        );
    }
  });
}

function wheel(u, a, v) {
  const p = a.club,
    w = p.wallet,
    used = w.lastDraw === p.day,
    paid = used ? w.paidSpins || 0 : 0;
  const x = 195,
    bottom = u.h - 194,
    r = Math.min(176, (u.h - 379) / 2),
    y = (143 + bottom) / 2 - Math.min(35, (bottom - 143 - 2 * r) * 0.35);
  const draw = a.drawResult?.day === p.day && a.drawResult.owner === p.owner ? a.drawResult : null;
  const progress = draw ? clamp((a.time - draw.at) / draw.duration, 0, 1) : 1;
  const rolling = progress < 1;
  const landing = draw?.prize.index ?? w.lastPrize?.index ?? 0;
  const rotation = rolling
    ? draw.from + (draw.to - draw.from) * (1 - (1 - progress) ** 4)
    : (-landing * PI) / 4;
  const pool = draw?.pool ?? wheelPrizes(w, p.now, goods);
  u.header('幸运转盘');
  // The receipt is already durable. Reveal the win with the pointer, not before.
  balance(u, a, rolling ? draw.beforePrize : w.balance);
  if (!p.online || p.ready)
    u.btn('prizes', '奖池概率', [232, 71, 144, 38], () => a.open('prizes'), {
      text: '奖池概率',
      symbol: 15,
      sz: 16,
    });
  wheelStand(u, x, y + r, bottom);
  wheelFace(u, x, y, r, rotation, pool, draw && !rolling ? landing : -1);
  wheelResponse(u, a, draw, rotation, rolling, x, y, r);
  u.panel(14, bottom - 1, 362, 137, 26, 'paper', 4);
  const result =
    draw && !rolling
      ? draw.message
      : rolling
        ? '正在转动…'
        : used
          ? '今日免费次数已用 · 还可加转 ' + (MAX_PAID_SPINS - paid) + ' 次'
          : '每日免费 1 次 · 北京时间 0 时刷新';
  u.text(result, 195, bottom + 27, 16, brown, 'center', 333);
  const spin = async () => {
    if (rolling || p.paying) return;
    const from = (-(w.lastPrize?.index || 0) * PI) / 4;
    const data = await p.pay(used ? 'drawPaid' : 'draw');
    if (!data?.prize) return;
    a.drawResult = {
      day: p.day,
      prize: data.prize,
      owner: p.owner,
      beforePrize: data.wallet.balance - data.prize.coins,
      at: a.time,
      from,
      to: PI * 10 - (data.prize.index * PI) / 4,
      message: data.message,
      duration: a.settings.reduce ? 0.12 : 2.76,
      pool: wheelPrizes(w, p.now, goods),
    };
  };
  const exhausted = paid >= MAX_PAID_SPINS;
  const text = exhausted ? '次数已用完' : used ? SPIN_COST + ' 金币加转' : '免费抽一次';
  u.btn(
    'spin',
    text,
    [36, bottom + 55, 203, 56],
    () => {
      if (!used) return spin();
      if (w.balance < SPIN_COST) return a.toast('金币不足，去任务页领取奖励');
      a.confirm(
        '金币加转',
        '本次花费 ' + SPIN_COST + ' 金币。今天还可以加转 ' + (MAX_PAID_SPINS - paid) + ' 次。',
        spin,
        '确认加转',
      );
    },
    {
      tone: 'orange',
      symbol: used ? 7 : 10,
      text,
      sz: 19,
      icon: 32,
      disabled: !p.walletKnown || rolling || p.paying || exhausted,
    },
  );
  u.btn('history', '中奖记录', [249, bottom + 55, 104, 56], () => a.open('history'), {
    text: '记录',
    symbol: 4,
    sz: 16,
  });
  if (!rolling)
    a.teach(
      used ? 'extra' : 'wheel',
      /^spin|^prizes|^history/,
      used ? '加转消耗金币，奖品可在记录中查看' : '先查看奖池概率，再用今天的免费次数',
    );
}
function prizes(u, a, v) {
  const p = a.club,
    history = v.id === 'history';
  const pool = history ? p.wallet.recentDraws : wheelPrizes(p.wallet, p.now, goods);
  u.header(history ? '中奖记录' : '奖池概率');
  const h = Math.min(530, u.h - 197),
    y = 86;
  u.panel(18, y, 354, h, 24, 'paper', 4);
  if (!pool.length) {
    u.icon(10, 195, y + 140, 104);
    u.text('还没抽过奖，先去转一圈吧', 195, y + 240, 17);
  }
  const delta = (h - 28) / 8;
  pool.forEach((item, i) => {
    const cy = y + 14 + (i + 0.5) * delta;
    if (i > 0)
      u.line(
        [
          [36, cy - delta / 2],
          [355, cy - delta / 2],
        ],
        '#d4aa74',
        1,
      );
    u.icon(item.coins ? 7 : 15, 53, cy, 30);
    const label = item.coins
      ? item.coins + ' 金币'
      : history
        ? goods.find((g) => g.id === item.id)?.name
        : '随机装扮（未拥有）';
    u.text(label, 82, cy, 16, ink, 'left', 172);
    const meta = history
      ? item.day.slice(5) + ' ' + (item.paid ? '加转' : '免费')
      : item.percent + '%';
    u.text(meta, 345, cy, 16, brown, 'right', 96);
  });
  u.text(
    history ? '保留最近 8 次中奖记录' : '格子等大，实际概率以表中数值为准。',
    195,
    y + h + 35,
    14,
    'white',
    'center',
    344,
    ink,
    3,
  );
  if (!history) {
    const available = pool[7].pool.length;
    u.text(
      available
        ? '装扮池 ' + available + ' 件等概率，不含转场，集齐后改为 60 金币'
        : '装扮已集齐，当前奖池改发 60 金币',
      195,
      y + h + 65,
      14,
      'white',
      'center',
      352,
      ink,
      3,
    );
  }
}
export function shopPage(u, a, v) {
  if (v.id === 'store' || v.id === 'bag') return store(u, a, v);
  if (v.id === 'item') return itemPage(u, a, v);
  if (v.id === 'preview') return preview(u, a, v);
  if (v.id === 'tasks') return tasks(u, a, v);
  if (v.id === 'wheel') return wheel(u, a, v);
  return prizes(u, a, v);
}
