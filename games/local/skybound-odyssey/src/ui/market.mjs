import {
  TASKS,
  HEROES,
  RUNES,
  PRIZES,
  GOODS,
  MAX_PAID_SPINS,
  SPIN_COST,
  owns,
  dayKey,
  shardName,
} from '../progression.mjs';
import { ink, gold, light, TAU } from './painting.mjs';
const periods = { daily: '每日', weekly: '每周', career: '旅途' };
const measures = {
  plays: '滑行',
  jumps: '起跳',
  stars: '拾星',
  metres: '里程',
  skills: '使用技能',
  clears: '完成航线',
};
function tasks(p, j, s, w) {
  s.period ??= 'daily';
  const signed = w.lastSign === dayKey(j.now());
  p.button('sign', signed ? '已签到' : '签到 +30', 532, 33, 192, () => j.tx('sign'), {
    icon: 11,
    small: true,
    height: 44,
    disabled: signed,
  });
  Object.entries(periods).forEach(([id, title], i) => {
    p.button(
      id,
      title + '委托',
      109,
      106 + i * 88,
      172,
      () => {
        s.period = id;
      },
      {
        icon: [4, 13, 3][i],
        size: 19,
        selected: s.period === id,
        dot: TASKS.some(
          (t) => t.period === id && w[id][t.stat] >= t.target && !w[id].claims.includes(t.id),
        ),
      },
    );
  });
  TASKS.filter((t) => t.period === s.period).forEach((task, i) => {
    const y = 99 + i * (s.period === 'career' ? 66 : 83) + (s.period === 'career' ? 0 : 15);
    const log = w[s.period],
      claimed = log.claims.includes(task.id),
      value = Math.min(log[task.stat], task.target);
    const complete = value >= task.target;
    p.panel(210, y - 30, 613, 60, 0.91, 15);
    p.label(task.name, 231, y - 10, 20, gold, 142, 'left');
    p.label(
      measures[task.stat] + ' ' + value + ' / ' + task.target,
      231,
      y + 12,
      16,
      light,
      183,
      'left',
    );
    p.icon(11, 437, y, 43);
    p.label('+' + task.coins, 459, y, 19, gold, 61, 'left');
    p.label(shardName(task.fragment), 581, y, 17, ink, 136);
    p.button(
      task.id,
      claimed ? '已领取' : complete ? '领取' : '未达成',
      741,
      y,
      136,
      () => j.tx('task', task.id),
      { primary: complete && !claimed, disabled: claimed || !complete, small: true, height: 45 },
    );
  });
  s.note = '北京时间每日、周一零点刷新，未领失效。旅途委托长期有效。';
}
function wheel(p, j, s, w, at) {
  const x = 227,
    y = 197,
    r = 123;
  const { c } = p;
  const free = w.lastDraw !== dayKey(j.now()),
    left = free ? MAX_PAID_SPINS : Math.max(0, MAX_PAID_SPINS - w.paidSpins);
  const state = j.spin;
  const busy = state?.end > at;
  const theta = busy ? 1 - (state.end - at) / state.duration : 1;
  const start = state?.index ?? w.recentDraws[0]?.index ?? 0;
  const rot = (TAU * 4 - (start * TAU) / 8) * (1 - (1 - theta) ** 3);
  c.save();
  p.shade('#ffc05b', 17);
  p.circle(x, y, r + 5, '#171e40', gold, 2);
  c.shadowBlur = 0;
  p.circle(x, y, r, null, '#b37844', 2);
  for (let i = 0; i < 8; i++) {
    const a = rot + (i * TAU) / 8 - Math.PI / 2;
    c.beginPath();
    c.moveTo(x, y);
    c.arc(x, y, r - 4, a - TAU / 16, a + TAU / 16);
    c.closePath();
    p.paint(i % 2 ? '#3c2b4d' : '#203759', '#e5b271', 1.2);
    const dx = x + Math.cos(a) * 79,
      dy = y + Math.sin(a) * 79;
    const prize = PRIZES[i];
    p.icon(prize.icon, dx, dy - 3, 54, i === start && !busy);
    p.label(prize.name.split(' ')[0], dx, dy + 20, 15, ink, 55);
    const ray = a + TAU / 16;
    p.star(x + Math.cos(ray) * (r + 2), y + Math.sin(ray) * (r + 2), 5);
  }
  p.circle(x, y, 36, '#1d2853', gold, 2);
  p.circle(x, y, 30, null, gold, 1);
  p.star(x, y, 26, '#fff1be');
  c.beginPath();
  c.moveTo(x, y - r + 20);
  c.lineTo(x - 10, y - r - 4);
  c.lineTo(x + 10, y - r - 4);
  c.closePath();
  p.paint('#fff5b4', '#c37937', 2);
  c.restore();
  p.panel(437, 75, 359, 243, 0.89);
  p.label('许下一颗心愿', 616, 111, 26, ink);
  p.rule(616, 142, 293);
  p.label(
    busy
      ? '愿望正在飞来'
      : w.recentDraws.length
        ? '上次获得 ' + PRIZES[w.recentDraws[0].index].name
        : '金币 · 符文碎片',
    616,
    175,
    20,
    gold,
    310,
  );
  p.label('今日免费 ' + Number(free) + ' 次　金币 ' + left + ' 次', 616, 211, 18, light);
  const spin = async () => {
    const prev = w.recentDraws[0];
    const msg = await j.tx(free ? 'draw' : 'drawPaid');
    const prize = j.host.club?.prize ?? j.wallet().recentDraws[0];
    if (prize && prize !== prev && msg.startsWith('获得')) j.wheel(prize.index, msg);
  };
  p.button(
    'spin',
    free ? '免费转动' : left ? '转动 · ' + SPIN_COST + ' 金币' : '明日再来',
    616,
    272,
    265,
    () =>
      free
        ? spin()
        : j.confirm(
            '再转一次',
            '本次消耗 ' + SPIN_COST + ' 金币。\n今天还可用金币转 ' + left + ' 次。',
            spin,
            '转动',
            11,
          ),
    { primary: true, disabled: busy || (!free && !left) },
  );
  p.button('odds', '图鉴与概率', 537, 33, 180, () => j.go('odds'), { height: 43, small: true });
  s.note = '北京时间零点重置。之后每次 ' + SPIN_COST + ' 金币，最多 ' + MAX_PAID_SPINS + ' 次。';
}
function odds(p, j, s) {
  p.button('history', '抽取记录', 536, 33, 169, () => j.go('history'), { height: 43, small: true });
  PRIZES.forEach((item, i) => {
    const x = 26 + (i % 2) * 403,
      y = 99 + Math.floor(i / 2) * 66;
    p.panel(x, y - 29, 386, 58, 0.91);
    p.icon(item.icon, x + 46, y, 58);
    p.label(item.name, x + 95, y, 21, ink, 185, 'left');
    p.label(item.percent + '%', x + 329, y, 22, light);
  });
  s.note = '每次独立抽取，免费和金币次数的概率相同。碎片每份 1 枚。';
}
function history(p, j, s, w) {
  const page = j.paginate(p, Math.ceil(w.recentDraws.length / 6));
  if (!w.recentDraws.length) p.label('转动星盘，写下第一份心愿', 422, 194, 28);
  w.recentDraws.slice(page * 6, page * 6 + 6).forEach((item, i) => {
    const prize = PRIZES[item.index],
      x = 26 + (i % 2) * 403,
      y = 99 + Math.floor(i / 2) * 66;
    p.panel(x, y - 29, 385, 58, 0.9);
    p.icon(prize.icon, x + 43, y, 60);
    p.label(prize.name, x + 156, y, 20, gold, 151);
    p.label(item.day.slice(5) + '  ' + (item.paid ? '金币' : '免费'), x + 302, y, 17, ink, 145);
  });
  s.note = '最近十二次星愿';
}

const categories = [
  ['英雄', ['英雄']],
  ['护具', ['护臂', '头盔', '守护']],
  ['碎片', ['碎片']],
  ['装扮', ['皮肤', '装饰', '头像', '表情']],
  ['声光', ['特效', '音效']],
  ['主题', ['主题', '转场']],
];
function preview(p, j, item, w) {
  const x = 636,
    y = 155,
    h = HEROES.findIndex((v) => v.id === item.id);
  const visible = j.preview === item.id;
  if (h > 0) p.hero(h, x, y, 107, 21);
  else if (visible && item.slot === '主题') {
    p.c.save();
    p.rect(x - 104, y - 48, 208, 96, 12);
    p.c.clip();
    p.picture(item.id, x - 104, y - 48, 208, 96);
    p.c.restore();
  } else if (visible && ['皮肤', '特效'].includes(item.slot)) {
    p.c.save();
    p.shade('#8beaff', 15);
    p.line(x - 84, y + 28, x + 42, y - 18, light, 7);
    p.line(x - 72, y + 36, x + 54, y - 10, '#629df1', 3);
    p.c.restore();
    for (let i = 0; i < 14; i++)
      p.star(x + 69 - ((p.t * 68 + i * 37) % 143), y + 23 * Math.sin(i * 1.93), 2 + (i % 5), light);
    p.icon(item.icon, x + 39, y - 9, 62, true);
  } else if (visible && item.slot === '表情') {
    p.label('漂亮！', x - 48, y - 11, 25, light);
    p.label('接招！', x + 44, y + 15, 26, gold);
  } else if (visible && item.slot === '装饰') {
    p.hero(0, x, y, 90, 45);
    p.icon(3, x + 39, y - 25, 65, true);
  } else p.icon(item.icon, x, y, 110, visible);
}
function marketPage(p, j, s, w) {
  const bag = s.id === 'inventory',
    at = j.now();
  function entries(slots) {
    return GOODS.filter(
      (item) =>
        slots.includes(item.slot) &&
        (!bag ||
          (item.slot === '碎片'
            ? Object.keys(w.fragments).some(
                (k) => k.startsWith(item.id + '-') && w.fragments[k] > 0,
              )
            : owns(w, item.id, at) || w.owned.includes(item.id))),
    );
  }
  const categoriesVisible = categories
    .map(([label, slots], i) => ({ label, i, items: entries(slots) }))
    .filter((g) => g.items.length);
  if (!categoriesVisible.length) {
    p.label('空空的行囊', 422, 168, 29);
    p.button('switch', '前往集市', 422, 252, 216, () => j.go('shop'), { primary: true });
    return;
  }
  const category = categoriesVisible.find((t) => t.i === s.category) ?? categoriesVisible[0];
  const items = category.items;
  const item = items.find((v) => v.id === s.pick) ?? items[0];
  if (!s.pick) s.pick = item.id;
  const count = (it) =>
    Object.entries(w.fragments)
      .filter(([k]) => k.startsWith(it.id + '-'))
      .reduce((n, [, v]) => n + v, 0);
  p.button(
    'switch',
    bag ? '前往集市' : '我的行囊',
    525,
    33,
    172,
    () => j.go(bag ? 'shop' : 'inventory', { category: category.i, pick: item.id }),
    { icon: bag ? 5 : 1, height: 44, small: true },
  );
  categoriesVisible.forEach(({ label, i }, index) => {
    const width = Math.min(170, 810 / categoriesVisible.length);
    p.button(
      'cat' + i,
      label,
      422 + (index - (categoriesVisible.length - 1) * 0.5) * width,
      99,
      width - 12,
      () => {
        s.category = i;
        s.pick = null;
        s.index = 0;
        j.previewStyle('');
      },
      { selected: i === category.i, small: true, height: 45 },
    );
  });
  const first = Math.floor(items.indexOf(item) / 3) * 3;
  items.slice(first, first + 3).forEach((it, i) => {
    const worn = w.equipped[it.slot] === it.id,
      owned = owns(w, it.id, at);
    const expires = it.days && !owned && w.owned.includes(it.id);
    p.button(
      it.id,
      it.name,
      157,
      165 + i * 66,
      262,
      () => {
        s.pick = it.id;
        j.previewStyle('');
      },
      {
        icon: it.icon,
        selected: it.id === item.id,
        size: 20,
        height: 56,
        detail: expires
          ? '已到期'
          : worn
            ? '已装备'
            : owned
              ? '已拥有'
              : it.slot === '碎片' && bag
                ? '共 ' + count(it) + ' 枚'
                : it.price + ' 金币',
      },
    );
  });
  if (items.length > 3) {
    p.button(
      'page',
      first ? '上页' : '下页',
      346,
      233,
      91,
      () => {
        s.pick = items[first ? 0 : 3].id;
        j.previewStyle('');
      },
      { small: true },
    );
  }
  const owned = owns(w, item.id, at),
    worn = w.equipped[item.slot] === item.id;
  const expiry = item.days
    ? owned
      ? '还剩 ' + Math.ceil((w.expires[item.id] - at) / 86400000) + ' 天'
      : '有效 ' + item.days + ' 天'
    : item.level
      ? item.level + ' 级免费'
      : '';
  p.panel(408, 136, 410, 189, 0.92);
  p.label(item.name, 431, 163, 23, gold, 215, 'left');
  p.label(expiry || item.slot, 790, 163, 17, light, 118, 'right');
  p.wrap(
    bag && item.slot === '碎片'
      ? '各阶共 ' + count(item) + ' 枚，去镶嵌可查看各阶数量和加成。'
      : item.detail,
    431,
    200,
    17,
    363,
    3,
  );
  p.button(
    'preview',
    j.preview === item.id ? '收起' : item.slot === '音效' ? '试听' : '预览',
    504,
    285,
    140,
    () => {
      if (item.slot === '音效') {
        if (!j.prefs.sound) return j.notify('请在设置中开启音效后试听');
        j.host.play('star');
      }
      j.previewStyle(item.id);
    },
    { small: true, selected: j.preview === item.id },
  );
  const fragments = item.slot === '碎片';
  const title = owned
    ? worn
      ? '恢复默认'
      : '装备'
    : fragments && bag
      ? '去镶嵌'
      : '购买 · ' + item.price;
  const action = () => {
    if (owned) return j.tx(worn ? 'unequip' : 'equip', item.id);
    if (fragments && bag) return j.go('runes', { rune: RUNES.findIndex((r) => r.id === item.id) });
    return j.buy(item);
  };
  p.button('equip', title, 692, 285, 188, action, { primary: true, size: 19 });
  if (j.preview === item.id) {
    p.c.fillStyle = '#041228aa';
    p.c.fillRect(p.xmin, p.ymin + 66, p.W, 190 - p.ymin);
    p.panel(191, 77, 466, 174, 0.99);
    p.c.save();
    p.c.translate(-203, 0);
    preview(p, j, item, w);
    p.c.restore();
    p.label('预览 · ' + item.name, 421, 228, 21, gold, 339);
    p.hot.splice(
      0,
      p.hot.length,
      ...p.hot.filter((b) => ['back', 'preview', 'equip'].includes(b.id)),
    );
  }
  s.note = owned
    ? worn
      ? '已装备，恢复默认后仍在行囊中。'
      : '已拥有，点击装备后下一程生效。'
    : bag
      ? '到期的装扮可以在这里重新购买。'
      : '确认后才会扣除金币，装扮和护具需要手动装备。';
}
function tune(p, j, s) {
  const { prefs, set } = j;
  const cycle = (k, values) => () => set(k, values[(values.indexOf(prefs[k]) + 1) % values.length]);
  const settings = [
    ['leftHand', '操作侧', prefs.leftHand ? '左手' : '右手', cycle('leftHand', [true, false]), 7],
    [
      'sensitivity',
      '转向灵敏度',
      { 0.75: '柔和', 1: '标准', 1.3: '灵敏' }[prefs.sensitivity],
      cycle('sensitivity', [0.75, 1, 1.3]),
      13,
    ],
    [
      'tint',
      '色调',
      { gold: '鎏金', sea: '海蓝', rose: '樱粉' }[prefs.tint],
      cycle('tint', ['gold', 'sea', 'rose']),
      9,
    ],
    [
      'transitions',
      '转场',
      prefs.transitions ? '开' : '关',
      cycle('transitions', [true, false]),
      15,
    ],
    ['shop', '主题与转场', '前往集市', () => j.go('shop', { category: 5 }), 14],
    [
      'resetGuide',
      '新手提示',
      '重新学习',
      () => {
        const prefix = (j.host.playerId || 'local') + '/';
        set(
          'guides',
          prefs.guides.filter((v) => !v.startsWith(prefix)),
        );
        j.host.resetTutorial();
        j.notify('下次进入相应页面和滑行时重新引导');
      },
      4,
    ],
  ];
  settings.forEach(([id, title, value, act, icon], i) =>
    p.button(id, title, 248 + (i % 2) * 347, 110 + Math.floor(i / 2) * 89, 305, act, {
      icon,
      height: 62,
      detail: value,
      size: 21,
    }),
  );
  s.note = '切换操作侧将起跳和技能键移到另一边。';
}
export const market = {
  tasks,
  wheel,
  odds,
  history,
  shop: marketPage,
  inventory: marketPage,
  tune,
};
