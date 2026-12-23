import { Paint, MILK, FOAM, GOLD } from './paint.ts';
import { drawBoard, modal } from './board.ts';
import { LEVELS } from './content.ts';
import { lesson, lessonPuzzle, trainingLevel } from './lesson.ts';
import {
  aliases,
  badges,
  clock,
  dailyLevel,
  GOODS,
  good,
  goodsArt,
  PACES,
  periods,
  prizes,
  slots,
  spinCost,
  spinLimit,
  tasks,
} from './meadow.ts';

function panelPage(
  u: Paint,
  title: string,
  sub: string,
  rows: [string, number, string, string, string, boolean?][],
  foot?: [string, string],
  below = '',
) {
  const { v, h } = u;
  u.header(title);
  const feature = rows.length === 3;
  const start = Math.max(
    u.top + 140,
    Math.min(h * 0.251, h - rows.length * 67 - (foot ? 102 : 20)),
  );
  const bottom = h - (foot ? 102 : 42) - (below ? 19 : 0);
  const step = Math.min(feature ? 88 : 97, (bottom - start) / rows.length);
  const artSpace = feature ? Math.max(0, Math.min(152, h - start - rows.length * 83 - 172)) : 0;
  if (artSpace > 40) {
    const half = artSpace / 2,
      cy = start + half - 15;
    if (v.page === 'race') {
      u.bun(0, 132, cy, artSpace);
      u.bun(1, 254, cy, artSpace);
      u.sprite(10, 195, cy + 11, 67);
    } else if (v.page === 'choose') {
      u.bun(4, 195, cy, artSpace);
      u.sprite(0, 106, cy, 39);
      u.sprite(0, 282, cy, 39);
    } else {
      u.bun(0, 178, cy, artSpace);
      u.sprite(11, 238, cy + 13, 77);
    }
  }
  const extra = artSpace > 40 ? artSpace : 0;
  if (!v.guide || start - 39 > u.top + 128) u.text(sub, 195, start - 39, 21, GOLD, 340);
  rows.forEach(([id, n, label, desc, value, hot], i) =>
    u.card(id, n, label, desc, value, start + extra + step * i, hot, Math.min(78, step - 9)),
  );
  const end = start + extra + rows.length * step;
  if (below) u.text(below, 195, end + 6, 13, FOAM, 335);
  if (v.page === 'settings') {
    const y = Math.min(h - 79, end + 16);
    u.button('settings:style', '配色与转场', 22, y, 168, 54, 'blue');
    u.button('settings:guide', '重看新手指引', 200, y, 168, 54, 'gold');
  } else if (foot)
    u.button(foot[0], foot[1], 67, Math.min(h - 79, end + (below ? 36 : 16)), 256, 54, 'gold', {
      size: 18,
      radius: 26,
    });
  if (v.notice) u.toast(v.notice, u.top + 84);
}
function price(u: Paint) {
  return u.v.meadow.wallet.balance + ' 星光';
}
function tasksPage(u: Paint) {
  const { v } = u,
    w = v.meadow.wallet,
    today = periods(v.now).day,
    signed = w.lastSign >= today;
  const list = tasks(w, v.now);
  const growth = list.slice(2).find((t) => !t.claimed) ?? list.at(-1)!;
  panelPage(
    u,
    '星光任务',
    '我的星光　' + w.balance,
    [
      [
        signed ? '' : 'task:sign',
        4,
        '每日签到',
        '每天一次，领取 30 星光',
        signed ? '已签到' : '领取 +30',
        !signed,
      ],
      ...[list[0], list[1], growth].map(
        (task, i): [string, number, string, string, string, boolean] => {
          const ready = !task.claimed && task.progress >= task.target;
          return [
            task.claimed ? '' : ready ? 'task:' + task.id : 'tasks:play:' + task.id,
            [3, 5, 8][i],
            ['每日解题', '本周挑战', '成长 · ' + task.label][i],
            '解题 ' +
              Math.min(task.progress, task.target) +
              ' / ' +
              task.target +
              '　奖励 ' +
              task.coins +
              ' 星光',
            task.claimed ? '已领取' : ready ? '领取' : '去解题',
            ready,
          ];
        },
      ),
    ],
    ['tasks:wheel', '转盘领好礼'],
    '北京时间每日 / 周一零点更新，过期未领不补发',
  );
}
function wheel(u: Paint) {
  const { v, h, c } = u,
    w = v.meadow.wallet,
    today = periods(v.now).day,
    free = today > w.lastDraw;
  const options = prizes(w, v.now),
    left = free ? spinLimit : Math.max(0, spinLimit - w.paidSpins);
  const block = Math.min(280, h - u.top - 365),
    r = block / 2,
    cy = u.top + 125 + r;
  u.header('幸运转盘');
  u.text('★ ' + w.balance, 325, u.top + 26, 16, GOLD, 90);
  const last = w.lastPrize;
  const t =
    v.pulse?.kind === 'spin' && !v.reduced ? Math.min(1, (v.now - v.pulse.start) / 1400) : 1;
  const angle =
    -Math.PI / 2 - ((last?.index ?? 0) * Math.PI) / 4 + Math.PI * 6 * (1 - Math.pow(1 - t, 3));
  c.save();
  c.translate(195, cy);
  u.dot(0, 5, r + 8, '#061834');
  u.dot(0, 0, r + 8, '#bd7337');
  u.dot(0, 0, r + 5, '#ffdf87');
  for (let i = 0; i < 8; i++) {
    const a = angle + (i * Math.PI) / 4;
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, r, a - Math.PI / 8, a + Math.PI / 8);
    c.closePath();
    c.fillStyle = ['#cf5757', '#168080', '#705098', '#a05435'][i % 4];
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = '#ffd991';
    c.stroke();
    const x = Math.cos(a) * r * 0.69,
      y = Math.sin(a) * r * 0.69;
    u.text(i === 7 ? '珍品' : options[i].coins, x, y - 7, 18, MILK, 48);
    u.text(options[i].percent + '%', x, y + 12, 12, MILK);
  }
  u.dot(0, 0, 37, '#ffde83');
  u.dot(0, 0, 32, '#74402b');
  u.sprite(0, 0, 0, 55);
  c.beginPath();
  c.moveTo(-14, -r - 15);
  c.lineTo(14, -r - 15);
  c.lineTo(0, -r + 13);
  c.closePath();
  c.fillStyle = '#ffe497';
  c.fill();
  c.strokeStyle = '#703d2f';
  c.stroke();
  c.restore();
  const y = cy + r;
  const status = last ? (last.id ? (good(last.id)?.name ?? '新装扮') : last.coins + ' 星光') : '';
  u.note(
    t < 1
      ? '星光转动中…'
      : v.notice || (last ? '上次抽到 · ' + status : '转盘上标明每项的中奖概率'),
    y + 41,
  );
  u.text(
    '免费 ' + (free ? 1 : 0) + ' / 1　加转剩 ' + left + ' 次　·　北京时间零点刷新',
    195,
    y + 73,
    13,
    FOAM,
  );
  const enabled = !v.busy && t >= 1 && (free || (left > 0 && w.lastDraw === today));
  u.button(
    enabled ? 'wheel:draw' : '',
    free ? '免费转一次' : left ? '加转一次 · ' + spinCost + ' 星光' : '今日次数已用完',
    63,
    y + 95,
    264,
    54,
    enabled ? 'gold' : 'dim',
    { size: 18, radius: 26 },
  );
  u.button('wheel:odds', '奖池与概率', 37, y + 166, 152);
  u.button('wheel:history', '中奖记录', 201, y + 166, 152);
}
function records(u: Paint, odds: boolean) {
  const { v, h } = u,
    w = v.meadow.wallet;
  u.header(odds ? '奖池与概率' : '中奖记录');
  const start = u.top + 124,
    step = Math.min(63, (h - start - 101) / 8);
  if (!v.guide) u.box(58, start - 50, 274, 36, 17, '#071a39cc');
  if (!v.guide)
    u.text(
      odds ? '按标示概率抽取 · 共 100%' : '最近 8 次　·　奖励已入账',
      195,
      start - 32,
      18,
      GOLD,
    );
  const list = odds
    ? prizes(w, v.now).map((p) => [p.coins ? p.coins + ' 星光' : '随机未拥有装扮', p.percent + '%'])
    : w.recentDraws.map((d) => [
        d.day + '　' + (d.paid ? '加转' : '免费'),
        good(d.id)?.name || d.coins + ' 星光',
      ]);
  if (!list.length) {
    u.bun(7, 195, 300, 144);
    u.note('还没有记录，去转一转吧。', 420);
  }
  list.forEach(([left, right], i) => {
    const y = start + step * i;
    u.panel(33, y, 324, step - 7, 'blue', 12);
    u.text(left, 55, y + (step - 7) / 2, 15, MILK, 180, 'left');
    u.text(right, 334, y + (step - 7) / 2, 15, GOLD, 100, 'right');
  });
  if (odds) {
    u.text(
      '珍品等概率抽取未拥有的装扮，集齐后换为 60 星光。',
      195,
      start + step * 8 + 17,
      13,
      FOAM,
      345,
    );
    u.text(
      '每日免费 1 次，之后每次 ' + spinCost + ' 星光，每天最多加转 ' + spinLimit + ' 次。',
      195,
      start + step * 8 + 41,
      13,
      FOAM,
      345,
    );
  } else u.button('nav:back-bottom', '回到转盘', 75, h - 83, 240, 54, 'gold');
}
function shop(u: Paint) {
  const { v, h } = u,
    w = v.meadow.wallet,
    bag = v.page === 'bag',
    cat = v.category;
  u.header(bag ? '我的装扮' : '星光小铺');
  const y = u.top + 90,
    list = GOODS.filter((g) => g.slot === cat && (!bag || w.owned.includes(g.id)));
  u.text('★ ' + w.balance, 325, u.top + 26, 16, GOLD, 90);
  if (!v.guide) u.box(73, y - 19, 244, 38, 18, '#071a39cc');
  if (!v.guide) u.text(bag ? '选择装扮，随时可还原' : '点击款式免费试穿', 195, y, 16, FOAM);
  slots.forEach((name, i) =>
    u.button(
      'category:' + name,
      name,
      22 + i * 119,
      y + 35,
      108,
      46,
      name === cat ? 'gold' : 'blue',
    ),
  );
  const start = y + 112;
  const step = Math.min(93, (h - start - 146) / 4),
    items = list.slice(v.itemPage * 4, v.itemPage * 4 + 4);
  items.forEach((g, i) => {
    const own = w.owned.includes(g.id),
      equipped = w.equipped[g.slot] === g.id;
    u.card(
      'item:' + g.id,
      g.slot === '兔子' ? -1 - g.art : g.slot === '草场' ? 2 : 1,
      g.name,
      (own ? '已拥有' : '可试穿') + ' · 永久外观',
      equipped ? '已装备' : own ? '试穿' : g.price + ' 星光',
      start + step * i,
      equipped,
      step - 12,
    );
  });
  if (!items.length) {
    u.bun(8, 195, start + step * 1.4, 112);
    u.note('还没收集到这类装扮，去小铺看看吧。', start + step * 2.6);
  }
  if (list.length > 4)
    u.button('shop:page', v.itemPage ? '上一页' : '下一页', 234, h - 142, 134, 46);
  if (bag && w.equipped[cat]) u.button('shop:reset', '还原' + cat, 23, h - 142, 156, 46);
  u.button('shop:switch', bag ? '去星光小铺' : '查看已拥有', 67, h - 81, 256, 53, 'gold', {
    icon: bag ? 7 : 9,
  });
  if (v.notice) u.toast(v.notice, y);
}
function preview(u: Paint) {
  const { v, h } = u,
    w = v.meadow.wallet,
    g = v.item!;
  const owned = w.owned.includes(g.id),
    equipped = w.equipped[g.slot] === g.id;
  u.header(g.name);
  if (!v.guide) u.box(73, u.top + 72, 244, 38, 18, '#071a39cc');
  if (!v.guide) u.note(g.slot + ' · 永久外观　' + (owned ? '已拥有' : '试穿中'), u.top + 91);
  const side = Math.min(300, h - 342);
  const cy = (h - side) / 2 - 22;
  const demo = {
    ...v,
    level: LEVELS[0],
    puzzle: { ...v.puzzle, placed: [1, 7, 8, 14], excluded: [] },
    pulse: undefined,
    pressed: undefined,
    drag: undefined,
  };
  const previous = u.v;
  u.v = demo;
  drawBoard(u, (390 - side) / 2, cy, side, true);
  u.v = previous;
  const y = cy + side;
  u.text('只改变外观，不影响推理规则。', 195, y + 50, 15, FOAM);
  u.text('持有 ' + price(u), 195, y + 80, 16, GOLD);
  u.button(
    'preview:apply',
    equipped ? '还原默认' : owned ? '装备' : '兑换 · ' + g.price + ' 星光',
    69,
    y + 102,
    252,
    54,
    'gold',
    { size: 18, radius: 25 },
  );
  if (v.page === 'buy')
    modal(
      u,
      '确认兑换',
      '花 ' + g.price + ' 星光永久拥有「' + g.name + '」？',
      [
        [v.busy ? '' : 'buy:yes', '确认购买'],
        ['nav:back', '取消'],
      ],
      g.slot === '兔子' ? g.art : 0,
      '当前有 ' + price(u) + '，购买后再点装备',
    );
  else if (v.notice) u.toast(v.notice, y + 44);
}
function study(u: Paint) {
  const { v, h } = u;
  const step = lesson[v.lessonStep],
    y = u.top + Math.max(128, h * 0.193),
    side = Math.min(316, h - y - 218);
  u.header('四步带练');
  u.box(27, y - 58, 336, 38, 18, '#04152fcb');
  u.text(
    step ? '第 ' + (v.lessonStep + 1) + ' 步　·　' + step.title : '四只小兔都回家了！',
    195,
    y - 39,
    19,
    GOLD,
    340,
  );
  u.v = { ...v, level: trainingLevel, puzzle: lessonPuzzle(v.lessonStep) };
  drawBoard(u, (390 - side) / 2, y, side, true);
  u.v = v;
  const bottom = y + side;
  u.bun(step ? 0 : 6, 48, bottom + 56, 58);
  u.text(
    v.notice || step?.reason || '每行、每列、每块草场都有一只兔。',
    84,
    bottom + 56,
    15,
    MILK,
    282,
    'left',
  );
  u.text('练习不计时，不用提示，不改变闯关进度。', 195, bottom + 99, 14, FOAM, 340);
  const by = Math.min(h - 88, bottom + 140);
  u.button('study:reset', '重新练习', 26, by, 157, 54);
  u.button('nav:back-bottom', '返回手册', 204, by, 160, 54, 'gold');
}
function style(u: Paint) {
  const { v, h } = u;
  u.header('配色与转场');
  const start = u.top + Math.min(160, h * 0.207);
  const step = Math.min(82, (h - start - 260) / 3);
  u.box(124, start - 12, 142, 38, 18, '#04152fcb');
  u.text('按钮颜色', 195, start + 7, 19, GOLD);
  const colors = ['#ffcf75', '#286197', '#8d6abe', '#238683'];
  ['跟随场景', '夜蓝', '葡萄', '松绿'].forEach((name, i) => {
    const x = 23 + 88 * i,
      y = start + 36;
    u.panel(x, y, 80, 75, v.meadow.accent === i ? 'gold' : 'blue', 17, 'accent:' + i);
    u.dot(x + 40, y + 22, 13, '#fce6bc');
    u.dot(x + 40, y + 22, 11, colors[i]);
    u.text(name, x + 40, y + 53, 15, v.meadow.accent === i ? '#643321' : MILK, 68);
    u.hit('accent:' + i, name + (v.meadow.accent === i ? '，已选' : ''), x, y, 80, 75);
  });
  u.text('切页效果', 195, start + 149, 19, GOLD);
  ['柔光', '星帘', '无转场'].forEach((name, i) => {
    const selected = v.meadow.transition === i;
    u.card(
      'transition:' + i,
      [1, 0, 13][i],
      name,
      ['轻轻淡入下一页', '星光跟着你翻页', '直接切换画面'][i],
      selected ? '已选' : i === 2 ? '选择' : '试播',
      start + 178 + i * step,
      selected,
      step - 8,
    );
  });
  u.note(
    v.reduced ? '减少动态已生效，切页动画暂停' : '按钮配色不会改变棋盘上的区域颜色。',
    start + 178 + step * 3 + 22,
  );
}
function help(u: Paint) {
  const { h } = u;
  u.header('玩法手册');
  const start = u.top + 93;
  u.button('help:demo', '重播', 310, u.top + 3, 62, 46, 'blue', { size: 15 });
  if (!u.v.guide) u.text('把小兔送回各自的草场', 195, start, 20, GOLD);
  const side = Math.min(202, h - 451),
    top = start + 36;
  const old = u.v;
  const stepShown =
    !old.reduced && old.pulse?.kind === 'demo'
      ? Math.min(4, Math.max(0, Math.floor((old.now - old.pulse.start) / 900)))
      : 4;
  u.v = {
    ...old,
    level: trainingLevel,
    puzzle: lessonPuzzle(stepShown),
    pulse: undefined,
    drag: undefined,
    pressed: undefined,
  };
  drawBoard(u, 195 - side / 2, top, side, true);
  u.v = old;
  const y = top + side + 44;
  const steps = [
    [0, '点空格放兔，点小兔取回。', '每行、每列、每块同色草场各一只。'],
    [14, '小兔不能挨在一起，斜角也不行。', '切到排除，滑过空格打叉，点叉擦掉。'],
    [12, '撤回不限次数，闯关首次提示免费。', '竞速与每日题独立推理，不用提示。'],
  ] as const;
  const step = Math.min(72, (h - y - 91) / 3);
  steps.forEach(([icon, line, desc], i) => {
    const cy = y + step * i;
    u.sprite(icon === 0 ? 0 : icon, 48, cy, 43, icon === 0);
    u.text(line, 80, cy - 8, 15, MILK, 283, 'left');
    u.text(desc, 80, cy + 13, 13, FOAM, 283, 'left', false);
  });
  u.button('help:back', '返回草场', 26, h - 77, 155, 53, 'blue', { radius: 25 });
  u.button('help:study', '四步带练', 195, h - 77, 170, 53, 'gold', { radius: 25, icon: 12 });
}
export function otherPage(u: Paint) {
  const { v } = u,
    m = v.meadow,
    w = m.wallet;
  switch (v.page) {
    case 'settings': {
      const toggle = (enabled: boolean) => (enabled ? '开启' : '关闭');
      panelPage(
        u,
        '设置',
        '声音与操作',
        [
          ['settings:music', 1, '背景音乐', '月夜牧场', toggle(m.music)],
          ['settings:sound', 3, '操作音效', '放兔、排除与过关', toggle(v.sound)],
          ['settings:vibration', 15, '轻震反馈', '需设备支持', toggle(v.vibration)],
          ['settings:motion', 0, '减少动态', '关闭弹跳与星芒', toggle(!m.motion)],
          ['settings:symbols', 2, '草场字母', '给同色草场加相同字母', toggle(m.symbols)],
          ['settings:assist', 12, '自动排除', '仅闯关 · 圆点标出禁放格', toggle(m.assist)],
        ],
        ['settings:guide', '重新开启新手指引'],
      );
      break;
    }
    case 'help':
      help(u);
      break;
    case 'study':
      study(u);
      break;
    case 'style':
      style(u);
      break;
    case 'daily': {
      const day = periods(v.now).day,
        size = dailyLevel(day).size,
        done = m.dailyDate === day;
      panelPage(
        u,
        '每日一题',
        day + '　·　月光信笺',
        [
          [
            'daily:play',
            4,
            '今日草场 · ' + size + ' × ' + size,
            '每天零点换题 · 北京时间',
            done ? '已完成' : '+25 星光',
          ],
          ['home:help', 12, '独立推理', '无提示，不影响主线解锁', '看规则'],
          [
            '',
            8,
            '累计完成 ' + m.dailyCount + ' 天',
            done ? '今日最快 ' + clock(m.dailyTime, true) : '今天还没有完成',
            '',
          ],
        ],
        ['daily:play-bottom', done ? '重玩今日谜题' : '开始今日谜题'],
      );
      break;
    }
    case 'race':
      panelPage(
        u,
        '月下竞速',
        '和谁比一比？',
        [
          ['race:bot', 3, '兔子陪练', '抢在陪练前解完棋盘', '选难度'],
          ['race:duo', 10, '同机双人', '轮流解同一题，用时短的赢', '选棋盘'],
          v.canShare
            ? ['race:invite', 11, '好友同题', '主线通关后分享挑战链接', '选一关']
            : ['home:help', 1, '解题技巧', '先做四步带练再来挑战', '去练习'],
        ],
        ['nav:back-bottom', '返回'],
        '陪练和双人竞速不使用提示，不会覆盖主线进度。',
      );
      break;
    case 'choose':
      panelPage(
        u,
        v.raceKind === 'bot' ? '陪练速度' : '同机双人',
        '选一块草场',
        PACES.map((p, i) => [
          'pace:' + i,
          -2 - i,
          p.name + '　' + p.size + ' × ' + p.size,
          v.raceKind === 'bot' ? '限时解题，先完成就赢' : '一号先解，交接后独立计时',
          v.raceKind === 'bot' ? p.seconds + ' 秒' : '各 3 分钟',
        ]),
        ['nav:back-bottom', '返回竞速'],
      );
      break;
    case 'handoff':
      modal(
        u,
        v.race?.player === 1 ? '一号玩家准备' : '交给第二位玩家',
        '接过手机再点开始，各有三分钟。',
        [
          ['handoff:play', '我准备好了'],
          ['result:race', '结束竞速'],
        ],
        v.race?.player === 1 ? 0 : 1,
        '同题独立计时，交接时不显示答案',
      );
      break;
    case 'tasks':
      tasksPage(u);
      break;
    case 'wheel':
    case 'confirm-spin':
      wheel(u);
      if (v.page === 'confirm-spin')
        modal(
          u,
          '再转一次？',
          '花 ' + spinCost + ' 星光再转一次，当前有 ' + price(u),
          [
            [v.busy ? '' : 'wheel:confirm', '确认加转'],
            ['nav:back', '取消'],
          ],
          0,
        );
      break;
    case 'history':
    case 'odds':
      records(u, v.page === 'odds');
      break;
    case 'shop':
    case 'bag':
      shop(u);
      break;
    case 'preview':
    case 'buy':
      preview(u);
      break;
    case 'profile':
      panelPage(
        u,
        '我的足迹',
        '本机纪录　·　' + price(u),
        [
          ['profile:name', -1 - goodsArt(w, '兔子'), m.nickname, '只显示在当前设备', '改称呼'],
          [
            'home:levels',
            2,
            '旅程 · ' + Object.keys(v.completed).length + ' / 1000',
            '查看每关的个人最佳',
            '关卡册',
          ],
          [
            'profile:badges',
            8,
            '完美解谜 · ' + badges(m, v.completed)[1].value,
            '无提示且零失误',
            '勋章册',
          ],
          ['home:daily', 4, '每日解题 · ' + m.dailyCount + ' 天', '新的一天，新的一题', '每日题'],
          ['home:race', 10, '陪练胜场 · ' + m.wins + ' / ' + m.races, '向更高难度进发', '去竞速'],
        ],
        ['home:bag', '我的装扮'],
      );
      break;
    case 'badges':
      panelPage(
        u,
        '勋章册',
        '牧场纪念章',
        badges(m, v.completed).map((b) => [
          '',
          b.icon,
          b.name,
          b.detail + ' · ' + Math.min(b.goal, b.value) + ' / ' + b.goal,
          b.value >= b.goal ? '已点亮' : '未达成',
          b.value >= b.goal,
        ]),
        ['nav:back-bottom', '返回足迹'],
      );
      break;
    case 'nickname':
      u.header('更换称呼');
      u.bun(goodsArt(w, '兔子'), 195, u.top + 158, 98);
      aliases.forEach((name, i) =>
        u.button(
          'alias:' + i,
          name,
          29 + (i % 2) * 172,
          u.top + 214 + Math.floor(i / 2) * 74,
          160,
          56,
          name === m.nickname ? 'gold' : 'blue',
        ),
      );
      break;
  }
}
