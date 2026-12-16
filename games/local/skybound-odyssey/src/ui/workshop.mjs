import {
  HEROES,
  GEAR,
  RUNES,
  GRADES,
  TREES,
  NODES,
  STATS,
  TASKS,
  attributes,
  heroFor,
  levelOf,
  availablePoints,
  owns,
  statLabel,
  unlockedNode,
  dayKey,
  runeKey,
  xpFor,
  freshWallet,
} from '../progression.mjs';
import { gold, ink, light } from './painting.mjs';

function hub(p, j, s, w) {
  const today = dayKey(j.now());
  const ready =
    w.lastSign !== today ||
    TASKS.some((t) => w[t.period][t.stat] >= t.target && !w[t.period].claims.includes(t.id));
  const destinations = [
    ['heroes', '英雄', 0],
    ['gear', '装备', 1],
    ['runes', '符文', 2],
    ['talents', '天赋', 3, availablePoints(w) > 0],
    ['tasks', '委托', 4, ready],
    ['wheel', '转盘', 11, w.lastDraw !== today],
    ['inventory', '行囊', 12],
    ['shop', '集市', 5],
  ];
  destinations.forEach(([id, title, icon, dot], i) => {
    p.button(id, title, 414 + (i % 2) * 271, 99 + Math.floor(i / 2) * 66, 248, () => j.go(id), {
      height: 55,
      size: 26,
      icon,
      dot,
    });
  });
  p.button('records', '航程手记', 132, 297, 196, () => j.go('records'), { icon: 13, small: true });
  s.note = j.host.playerId
    ? '云端旅历 · 奖励与装备随旅人编号保存'
    : '本机旅历 · 通过第一道断崖后结算成长奖励';
}
function portrait(p, s) {
  const labels = ['旅伴图鉴', '凌空', '欢庆', '惜别'];
  const x = 211,
    y = 193,
    index = s.index;
  s.pose ??= 0;
  if (!s.pose) p.hero(index, x, y, 253, 24);
  else {
    const color = ['#ffad63', '#93daff', '#8effc9', '#d6a7ff'][index];
    p.panel(85, 67, 253, 253, 0.82, 24);
    const { c } = p;
    c.save();
    p.rect(85, 67, 253, 253, 24);
    c.clip();
    c.globalAlpha *= 0.21;
    p.hero(index, x, y, 253, 24);
    c.restore();
    for (let i = 0; i < 2; i++) p.circle(x, y - 9, 95 + i * 8, null, color + '70', 1);
    for (let i = 0; i < 14; i++) {
      const a = (i * Math.PI) / 7 + 0.35 * p.t;
      const r = i % 2 ? 95 : 103;
      p.star(x + r * Math.cos(a), y - 9 + r * Math.sin(a), i % 3 ? 2 : 6, color);
    }
    const f = p.t * 2;
    const travel = [0, 5, 4, 1][s.pose] * Math.sin(f);
    p.pose(index, x, y - 13 + travel, 206, s.pose - 1);
  }
  p.panel(128, 274, 166, 35, 0.85, 16);
  p.label('‹  ' + labels[s.pose] + '  ›', x, 291, 18, ink, 146);
  p.hit('pose', '切换动作 · ' + labels[s.pose], x, y, 244, 248, () => {
    s.pose = (s.pose + 1) % 4;
  });
}
function heroes(p, j, s, w) {
  const current = heroFor(w);
  s.index ??= HEROES.indexOf(current);
  const h = HEROES[s.index],
    own = owns(w, h.id, j.now()),
    equipped = h.id === current.id;
  const stats = attributes({ ...w, equipped: { ...w.equipped, 英雄: h.id } });
  p.button('trial', '免费试玩', 527, 33, 185, () => j.host.trial(h.id), {
    height: 44,
    icon: 15,
    small: true,
  });
  portrait(p, s);
  for (const [i, hero] of HEROES.entries()) {
    const x = 45;
    const y = 99 + i * 66;
    p.hero(i, x, y, 52, 12, i === s.index ? light : gold);
    if (i === s.index) p.star(x + 24, y - 22, 8);
    p.hit(hero.id, hero.name + ' · ' + hero.skill, x, y, 70, 64, () => {
      s.index = i;
    });
  }
  p.panel(361, 68, 460, 187, 0.89);
  p.label(h.name, 397, 105, 32, gold, 100, 'left');
  p.label(h.role, 484, 106, 20, ink, 150, 'left');
  p.label(
    equipped ? '出战中' : own ? '已解锁' : '等级 ' + h.level + ' 解锁',
    723,
    104,
    19,
    light,
    145,
  );
  p.rule(592, 130, 405);
  p.icon(h.icon, 409, 172, 71, true);
  p.label(
    h.skill +
      '  ·  ' +
      h.cost +
      ' 能量  ·  ' +
      Number((h.cd * (1 - stats.cooldown)).toFixed(1)) +
      ' 秒冷却',
    456,
    159,
    20,
    gold,
    344,
    'left',
  );
  p.wrap(h.detail, 456, 190, 18, 340, 2, ink);
  p.button('attributes', '属性', 433, 297, 143, () => j.go('attributes', { hero: h.id }), {
    icon: 13,
    small: true,
  });
  const action = () =>
    own ? j.tx(h.id === 'fox' ? 'unequip' : 'equip', h.id === 'fox' ? current.id : h.id) : j.buy(h);
  p.button(
    'choose',
    equipped ? '正在同行' : own ? '出战' : '提前解锁 · ' + h.price,
    676,
    297,
    278,
    action,
    { primary: true, disabled: equipped },
  );
  s.note =
    '生命 ' +
    stats.health +
    '　能量 ' +
    stats.energy +
    '　起跳消耗 ' +
    stats.jumpCost +
    '　' +
    statLabel('airTime', stats.airTime);
}
function gear(p, j, s, w) {
  GEAR.forEach((item, i) => {
    const x = 154 + i * 268,
      own = owns(w, item.id, j.now()),
      worn = w.equipped[item.slot] === item.id;
    p.panel(x - 124, 72, 248, 251, 0.89);
    p.icon(item.icon, x, 118, 102, true);
    p.label(item.name, x, 174, 22, gold);
    p.wrap(item.detail, x, 204, 17, 211, 3, ink, 'center');
    p.button(
      item.id,
      !own ? item.price + ' 金币' : worn ? '卸下' : '穿戴',
      x,
      286,
      187,
      () => (own ? j.tx(worn ? 'unequip' : 'equip', item.id) : j.buy(item)),
      { primary: !worn, size: 20 },
    );
    if (worn) {
      p.star(x + 90, 103, 9);
      p.label('已穿戴', x + 80, 135, 16, light);
    }
  });
  p.button('attributes', '查看属性', 529, 33, 166, () => j.go('attributes'), {
    small: true,
    height: 42,
  });
  s.note = '每次出发前穿戴，仅单人旅历生效。公平挑战、竞逐不使用这些加成。';
}
function attributesPage(p, j, s, w) {
  const hero = s.hero ?? heroFor(w).id;
  p.button('guide', '成长指南', 414, 33, 134, () => j.go('guide'), { height: 43, small: true });
  const stats = attributes({ ...w, equipped: { ...w.equipped, 英雄: hero } });
  const index = HEROES.findIndex((h) => h.id === hero);
  const start = attributes({ ...freshWallet(), equipped: { 英雄: hero } });
  const compare = s.compare ? attributes() : start;
  p.hero(index, 149, 165, 185, 20);
  p.button(
    'compare',
    s.compare ? '对比初始赤狐' : '对比初始' + HEROES[index].name,
    149,
    294,
    215,
    () => {
      s.compare = !s.compare;
    },
    { small: true, selected: !!s.compare },
  );
  p.panel(281, 72, 530, 247, 0.91);
  const keys = Object.keys(STATS).slice(s.extended ? 6 : 0, s.extended ? 12 : 6);
  keys.forEach((k, i) => {
    const x = 305 + (i % 2) * 250,
      y = 101 + Math.floor(i / 2) * 80;
    const number = (n, plus) => statLabel(k, n, plus).slice(STATS[k].length + 1);
    const delta = stats[k] - compare[k];
    p.label(STATS[k], x, y, 18, ink, 118, 'left');
    p.label(number(stats[k]), x + 221, y, 22, light, 100, 'right');
    p.label('初始 ' + number(compare[k]), x, y + 27, 17, '#d0dcfa', 132, 'left');
    p.label(
      delta ? number(delta, true) : '—',
      x + 221,
      y + 27,
      17,
      delta ? gold : '#96a4c3',
      94,
      'right',
    );
    if (i < 4) p.rule(x + 111, y + 47, 225);
  });
  p.button(
    'more',
    s.extended ? '基础属性' : '扩展属性',
    566,
    33,
    144,
    () => {
      s.extended = !s.extended;
    },
    { small: true, height: 42 },
  );
  s.note =
    '赤晶减伤 ' +
    Math.round((stats.armor + Number(stats.bracer) * 0.08) * 100) +
    '%　落星与金门减伤 ' +
    Math.round((stats.armor + Number(stats.helmet) * 0.1) * 100) +
    '%　守护 ' +
    Number(stats.angel) +
    ' 次';
}
function runes(p, j, s, w) {
  s.rune ??= 0;
  s.rank ??= 0;
  const r = RUNES[s.rune],
    id = runeKey(r, s.rank),
    n = w.fragments[id] || 0,
    worn = w.sockets.includes(id);
  RUNES.forEach((item, i) => {
    const x = 99 + Math.floor(i / 3) * 174,
      y = 100 + (i % 3) * 67;
    const on = w.sockets.some((k) => k.startsWith(item.id + '-'));
    p.button(
      item.id,
      item.name,
      x,
      y,
      156,
      () => {
        s.rune = i;
        s.rank = Number(w.sockets.find((k) => k.startsWith(item.id + '-'))?.split('-')[1] || 0);
      },
      { selected: i === s.rune, icon: item.icon, dot: on, small: true },
    );
  });
  p.button('shop', '购入碎片', 186, 297, 232, () => j.go('shop', { category: 2 }), {
    icon: 11,
    small: true,
  });
  p.panel(366, 68, 455, 255, 0.92);
  GRADES.forEach((name, i) => {
    const k = runeKey(r, i);
    p.button(
      'grade' + i,
      name,
      419 + i * 87,
      109,
      78,
      () => {
        s.rank = i;
      },
      { selected: s.rank === i, size: 17, height: 58, detail: '× ' + (w.fragments[k] || 0) },
    );
  });
  p.icon(r.icon, 460, 205, 106, true);
  p.label(GRADES[s.rank] + ' · ' + r.name + (worn ? '   已镶嵌' : ''), 648, 181, 24, gold, 275);
  p.label(statLabel(r.stat, r.gain * (s.rank + 1), true), 648, 222, 22, light);
  p.button('socket', worn ? '卸下' : '镶嵌', 487, 283, 182, () => j.tx('socket', id), {
    primary: true,
    disabled: !n,
  });
  p.button(
    'forge',
    '合成升阶',
    697,
    283,
    185,
    () =>
      j.confirm(
        '合成' + GRADES[s.rank + 1] + ' · ' + r.name,
        '消耗 3 枚' + GRADES[s.rank] + '碎片' + (worn ? '，同时替换已镶嵌的符文。' : '。'),
        async () => {
          await j.tx('forge', id);
          if (j.wallet().fragments[runeKey(r, s.rank + 1)]) s.rank++;
        },
        '合成',
        r.icon,
      ),
    { disabled: n < 3 || s.rank === GRADES.length - 1, size: 20 },
  );
  p.label('已镶嵌 ' + w.sockets.length + ' / 3', 522, 33, 21, gold);
  s.note = '同种符文只佩戴一枚　·　升阶需要 3 枚同名同阶碎片';
}
function talents(p, j, s, w) {
  s.node ??= 0;
  const { c } = p;
  p.rect(6, 70, 550, 257, 42);
  p.paint(p.grad(0, 70, 0, 327, '#05153216', '#05153282', '#0719326b'));
  const active = NODES[s.node],
    points = availablePoints(w);
  p.label('天赋点 ' + points, 349, 33, 21, gold);
  p.button(
    'reset',
    '免费重置',
    535,
    33,
    153,
    () => j.confirm('重置天赋', '返还所有已分配的天赋点。', () => j.tx('reset'), '重置', 3),
    { height: 42, small: true },
  );
  p.panel(565, 75, 253, 246, 0.9);
  const pos = (n) => ({
    x: 110 + n.tier * 126,
    y: 115 + n.tree * 83 + Math.sin(n.tier * 5.2 + n.tree * 2) * 11,
  });
  c.save();
  for (const [i, tree] of TREES.entries()) {
    const list = NODES.filter((n) => n.tree === i);
    p.label(tree.name, 40, 115 + i * 83, 20, tree.color, 56);
    for (const node of list.slice(1)) {
      const prev = pos(list[node.tier - 1]),
        next = pos(node),
        on = unlockedNode(w, node);
      p.shade(tree.color, on ? 12 : 2);
      c.beginPath();
      c.moveTo(prev.x, prev.y);
      c.bezierCurveTo(prev.x + 42, prev.y - 35, next.x - 40, next.y + 29, next.x, next.y);
      p.paint(null, on ? '#fff2c0' : '#ffe8afd9', on ? 2.7 : 1.7);
      p.star((prev.x + next.x) / 2, (prev.y + next.y) / 2 - 2, on ? 6 : 3, on ? gold : '#b6b7bd');
    }
  }
  c.restore();
  for (const [i, node] of NODES.entries()) {
    const { x, y } = pos(node);
    const color = TREES[node.tree].color,
      chosen = s.node === i,
      rank = w.talents[node.id] || 0;
    c.save();
    p.shade(color, rank || chosen ? 18 : 2);
    p.circle(x, y, 27, '#102040ec', rank ? color : chosen ? gold : '#aaabbe', 2);
    if (chosen) {
      p.circle(x, y, 32, null, gold);
      p.star(x + 32 * Math.cos(p.t), y + 32 * Math.sin(p.t), 6);
    }
    c.restore();
    p.icon(node.icon, x, y - 3, 42, chosen);
    p.label(node.name + ' ' + rank, x, y + 21, 15, rank ? light : ink, 78);
    p.hit(node.id, node.name + ' · ' + rank + ' 级', x, y, 89, 66, () => {
      s.node = i;
    });
  }
  const rank = w.talents[active.id] || 0;
  p.icon(active.icon, 690, 118, 82, true);
  p.label(active.name + '  ' + rank + ' / ' + active.max, 690, 171, 25, gold);
  p.label(statLabel(active.stat, attributes(w)[active.stat]), 690, 201, 18, ink, 230);
  p.label(
    rank >= active.max
      ? '已达上限'
      : '升级后 ' + statLabel(active.stat, attributes(w)[active.stat] + active.gain),
    690,
    228,
    17,
    light,
    231,
  );
  p.button(
    'learn',
    rank >= active.max ? '已满级' : rank ? '提升' : '点亮',
    690,
    273,
    203,
    () => j.tx('learn', active.id),
    { primary: true, disabled: rank >= active.max },
  );
  s.note = !unlockedNode(w, active)
    ? '前置星点 · ' + NODES[s.node - 1].name + ' 需要达到 1 级'
    : points
      ? '点亮或提升消耗 1 点，重置将返还所有天赋点。'
      : '提升等级可获得天赋点，最多同时分配 24 点。';
}
function profile(p, j, s, w) {
  const hero = heroFor(w);
  const level = levelOf(w),
    base = xpFor(level),
    top = xpFor(level + 1);
  p.panel(37, 73, 770, 248, 0.88);
  p.hero(HEROES.indexOf(hero), 157, 197, 205, 20);
  if (w.equipped.头像) {
    p.circle(88, 122, 31, '#0d2748', gold, 2);
    p.icon(0, 88, 122, 61);
  }
  if (w.equipped.装饰) p.icon(3, 227, 121, 76, true);
  p.label(j.host.nickname || j.prefs.nickname, 290, 111, 26, ink, 265, 'left');
  p.button('rename', '改名', 710, 107, 134, () => j.host.rename(), { small: true, height: 46 });
  p.label('编号  ' + j.host.number, 290, 153, 18, light, 466, 'left');
  p.label('Lv.' + level, 290, 194, 21, gold, 96, 'left');
  p.gauge(369, 187, 233, 14, level === 40 ? 1 : (w.xp - base) / (top - base), '#3cd1cb', '#ffe189');
  p.label(level === 40 ? '满级' : w.xp - base + ' / ' + (top - base), 690, 196, 18, gold, 139);
  p.label(
    '累计 ' + w.games + ' 程　　拾星 ' + w.career.stars + '　　里程 ' + w.career.metres + ' m',
    289,
    229,
    18,
    ink,
    470,
    'left',
  );
  p.button('attributes', '查看属性', 396, 279, 211, () => j.go('attributes'), { size: 20 });
  p.button('inventory', '更换装扮', 662, 279, 211, () => j.go('inventory'), { size: 20, icon: 1 });
  const next = HEROES.find((h) => level < h.level && !owns(w, h.id, j.now()));
  s.note =
    (next ? next.level + ' 级解锁 ' + next.name + '　·　' : '') + '每次升级获得金币和符文碎片';
}
function guide(p, j, s) {
  const chapters = [
    [
      '在云上滑行',
      '左右拖动或按住画面两侧转向。上滑冲刺，下滑减速，松手巡航。',
      '崖前双铃响起，点大圆印起跳。小圆印施放当前旅伴的技能。',
      '绕开赤晶、晶壁和落星红圈。穿过金门要降到 90 km/h 以下。',
      '观赏时轻触可接管，这一局不记成绩。竞逐菜单里可看双方规则。',
    ],
    [
      '每次启程',
      '基础生命和能量为 100。每级增加 2 点生命，每两级增加 1 点能量。最高 40 级。',
      '受伤后 4 秒开始回血，生命耗尽、冲出航线或坠落都会结束。',
      '起跳消耗 18 点，持续冲刺每秒最多消耗 24 点。松手巡航回能最快。',
      '连收六星或穿环可短暂提速。保护、追风和技能冷却在下一程重置。',
    ],
    [
      '收集与成长',
      '通过第一道断崖后结算金币和经验。升级得碎片，首通有额外金币。',
      '每种符文选一阶镶嵌。签到、委托、转盘、升级、滑行和集市都能得碎片。',
      '初始有 2 点天赋，每升一级增加 1 点，最多分配 24 点。可免费重置。',
      '集市可提前解锁旅伴。英雄技能和护具从下次启程生效。',
    ],
    [
      '公平竞逐',
      '单人旅历使用当前旅伴和成长配装，可解锁后续挑战。',
      '公平挑战采用赤狐初始属性。仅服务端核验的公平成绩进正式榜。',
      '人机、双人轮流、好友房与匹配也用统一属性，装扮不改变规则。',
      '观赏、角色试玩、开发试装不计入旅历和排名。看广告并非成长条件。',
    ],
  ];
  const i = j.paginate(p, chapters.length);
  const [title, ...lines] = chapters[i];
  p.panel(56, 72, 732, 190, 0.91);
  p.label(title, 422, 100, 23, gold);
  lines.forEach((text, k) => p.label(text, 422, 140 + k * 31, 18, ink, 674));
}
export const workshop = {
  guide,
  hub,
  heroes,
  gear,
  runes,
  talents,
  attributes: attributesPage,
  profile,
};
