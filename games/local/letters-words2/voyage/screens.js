import { drawCalendar } from './calendar.js';
import { todayPlan } from './memory-plan.js';
import { Paper } from './paper.js';
import { modes, chapters, tileModes, listening, shortPhone } from './lesson.js';
import { drawStudy } from './study-pages.js';
import { drawCollection } from './collection-pages.js';
import { drawMemory } from './memory-pages.js';
import { drawMarket } from './market-pages.js';
import { drawCommunity } from './community-pages.js';
import { goods, activity, dayOf } from './progress.js';
import { titleOf } from './lexicon.js';

const tools = {
  ...modes,
  radio: ['随身听', 5],
  cache: ['离线缓存', 0],
  methods: ['记忆方法', 14],
  calendar: ['学习日历', 6],
  lookup: ['查词与选练', 0],
  library: ['选词库', 0],
  duel: ['对战码头', 9],
  levels: ['闯关', 14],
  errors: ['错词本', 6],
  due: ['到期复习', 2],
  stars: ['收藏夹', 3],
  notes: ['记忆笔记', 6],
  shop: ['海岛小铺', 11],
  tasks: ['签到任务', 6],
  wheel: ['幸运转盘', 13],
  records: ['学习记录', 0],
  rank: ['排行榜', 10],
  letters: ['开始拾词', 4],
  community: ['海岛社区', 15],
  mail: ['信箱', 3],
};
export const validShortcut = (id) => Object.hasOwn(tools, id);
function tool(a, id) {
  const [label, icon] = tools[id];
  const fn = () => {
    if (Object.hasOwn(modes, id)) a.plan(id);
    else if (['errors', 'due', 'stars', 'notes', 'records'].includes(id))
      a.log(id === 'records' ? 'all' : id);
    else if (id === 'lookup') a.lookup();
    else if (id === 'calendar') a.calendar();
    else if (id === 'radio') a.radio.open();
    else if (id === 'cache') a.cache();
    else if (id === 'library') a.library();
    else if (id === 'letters') a.legacy('focus-button');
    else if (['community', 'rank', 'mail'].includes(id)) a.club.open(id);
    else a.go(id);
  };
  return {
    label: id === 'mail' && a.club.unread ? '信箱 · ' + a.club.unread : label,
    icon,
    fn,
    id: '前往' + label,
  };
}
const cfg = (a, key, label, icon) => ({ label, icon, fn: () => a.go(key) });
const legacy = (a, label, id, icon, target = label) => ({
  label,
  icon,
  legacy: id,
  id: target,
  fn: () => a.legacy(id),
});
export function guide(v, a, key, note) {
  if (!a.p.guides.includes(key)) v.notice(note + '  ·  点此收起', 15, () => a.seen(key));
}
export function section(v, a, id, title, items, h = 62) {
  const hidden = a.p.fold.includes(id);
  v.sub(title);
  v.icon(hidden ? 'down' : 'up', v.w - v.pad - 21, v.y - 23, 18, v.c.main);
  v.hit((hidden ? '展开' : '收起') + title, v.pad, v.y - 45, v.span, 44, () => a.fold(id));
  if (!hidden) v.grid(items, 2, h);
}
function home(v, a) {
  const { p, host } = a,
    c = v.c,
    x = v.pad,
    w = v.span;
  const y = v.top,
    avatar = a.look['头像'];
  v.stamp(avatar === 'boat' ? 8 : avatar === 'compass' ? 2 : 15, x + 20, y + 22, 42);
  v.text('词屿', x + 48, y + 21, 25, c.ink, 800);
  if (host.privacy) {
    v.rect(x + 108, y + 9, 38, 26, c.light, 7, c.main);
    v.text('12+', x + 127, y + 22, 15, c.ink, 800, 'center');
  } else if (a.today.streak)
    v.text('连续 ' + a.today.streak + ' 天', x + 108, y + 23, 13, c.soft, 600, 'left', w - 210);
  v.button(
    { ...legacy(a, '帮助', 'home-help-button'), symbol: 'help', kind: 'plain' },
    v.w - x - 90,
    y,
    44,
    44,
  );
  v.button(
    { ...legacy(a, '设置', 'settings-button'), symbol: 'settings', kind: 'plain' },
    v.w - x - 44,
    y,
    44,
    44,
  );
  v.y += v.compact ? 48 : 54;
  v.begin(true);
  const plan = todayPlan(a),
    finished = plan.done.length,
    count = plan.tasks.length;
  const pic = Math.max(89, Math.min(w * 0.47, v.limit - v.start - (v.compact ? 345 : 470)));
  const top = v.y,
    extra = v.compact ? 133 : 152;
  v.paper(x, top, w, pic + extra, c.sheet, 20);
  v.ctx.save();
  v.path(x, top, w, pic + extra, 20);
  v.ctx.clip();
  v.artBox(x, top, w, pic, undefined, 0);
  v.ctx.restore();
  const y1 = top + pic + 22;
  v.text('今日学习', x + 16, y1, 18, c.ink, 750);
  v.icon('calendar', x + w - 95, y1, 18, c.main);
  v.text('学习日历', x + w - 77, y1, 14, c.main, 700);
  v.icon('next', x + w - 15, y1, 13, c.main);
  v.hit('学习日历', x + w - 116, y1 - 22, 116, 44, () => a.calendar());
  const metrics = [
    ['复习', plan.review],
    ['新学', plan.learn],
    ['已完成', finished],
  ];
  metrics.forEach(([l, n], i) =>
    v.text(
      l + ' ' + n + ' 词',
      x + 16 + (i * (w - 21)) / 3,
      y1 + (v.compact ? 22 : 27),
      14,
      c.soft,
      600,
      'left',
      (w - 29) / 3,
    ),
  );
  v.bar(
    x + 16,
    y1 + (v.compact ? 37 : 45),
    w - 32,
    finished / Math.max(1, finished + count + plan.waiting),
  );
  const by = top + pic + extra - 60,
    bw = Math.min(112, w * 0.33);
  v.button({ label: '选词库', fn: () => a.library(), size: 15 }, x + 13, by, bw, 46);
  const launch = a.canResume ? '继续练习' : count ? '开始学习' : '自由练习';
  v.button(
    {
      label: launch + (a.canResume ? '  ' + a.run.done + '/' + a.run.total : '  →'),
      id: launch,
      fn: () => (a.canResume ? a.resume() : count ? a.startDay() : a.tab('learn')),
      kind: 'main',
    },
    x + 23 + bw,
    by,
    w - bw - 36,
    46,
  );
  v.y = top + pic + extra + (v.compact ? 11 : 16);
  if (a.store.notice) v.notice(a.store.notice, 12);
  if (host.offline) v.notice('离线练习中 · 进度会保存在本机', 8);
  if (!p.quiet) {
    const main = host.classicLabel();
    const cells = [
      legacy(a, main, 'focus-button', 4),
      legacy(a, '单册练习', 'learn-button', 0, '学习入口'),
      legacy(a, '主题词岛', 'islands-button', 14),
      legacy(a, '每日词岛', 'daily-start', 8),
    ];
    const bh = v.compact ? 68 : 82;
    v.paper(x, v.y, w, bh);
    cells.forEach((it, i) => {
      const cx = x + (w * (i + 0.5)) / 4;
      v.stamp(it.icon, cx, v.y + bh * 0.36, bh * 0.57);
      v.text(it.label.replace(/ →$/, ''), cx, v.y + bh - 16, 13, c.ink, 650, 'center', w / 4 - 4);
      v.hit(it.id, x + (i * w) / 4, v.y, w / 4, bh, it.fn, { legacy: it.legacy });
    });
    v.y += bh + 5;
  }
  v.sub('常用');
  v.button(
    {
      id: '编辑常用',
      symbol: 'edit',
      fn: () => a.go('shortcuts'),
      kind: 'plain',
      color: c.accent,
      size: 19,
    },
    v.w - x - 44,
    v.y - 45,
    44,
    44,
  );
  if (p.favorite.length)
    v.grid(
      p.favorite.map((id) => tool(a, id)),
      2,
      v.compact ? 52 : 66,
    );
  else v.action('添加常用入口', () => a.go('shortcuts'), 'plain');
  if (!p.quiet && host.hasFriend())
    v.grid([legacy(a, '好友同题', 'friend-button', 9), tool(a, 'rank')], 2, 50);
  if (a.club.invite) v.action('查看好友邀请  ›', () => a.club.open('invite'));
  if (a.club.roomCode) v.action('回到在线对局', () => a.club.reconnect());
  if (!p.quiet && !p.favorite.includes('tasks')) {
    const signed = a.wallet.lastSign === dayOf(a.clock());
    const label = signed ? '查看任务' : '去签到';
    v.paper(x, v.y + 6, w, 60);
    v.stamp(6, x + 28, v.y + 36, 40);
    v.text('每日任务', x + 55, v.y + 36, 16, c.ink, 720);
    v.text(
      signed ? '已签到' : '签到领 30 金币',
      x + w - 34,
      v.y + 36,
      14,
      signed ? c.soft : c.accent,
      650,
      'right',
      w - 162,
    );
    v.icon('next', x + w - 16, v.y + 36, 16, c.main);
    v.hit(label, x, v.y + 6, w, 60, () => a.go('tasks'));
    v.y += 76;
  }
  v.end();
  v.tabs('home');
}
function mainTab(v, a) {
  const { page, p } = a,
    c = v.c;
  v.stamp({ learn: 0, games: 2, me: 12 }[page], v.pad + 20, v.y + 21, 40);
  v.text({ learn: '学习', games: '游乐', me: '我的' }[page], v.pad + 48, v.y + 23, 24, c.ink, 750);
  v.button(
    {
      label: page === 'learn' ? '换词库 ›' : page === 'games' ? '排行榜 ›' : '学习日历',
      symbol: page === 'me' ? 'calendar' : undefined,
      fn: () =>
        page === 'learn' ? a.library() : page === 'games' ? a.club.open('rank') : a.calendar(),
      kind: 'plain',
      size: 14,
    },
    v.w - 107,
    v.y,
    95,
    44,
  );
  v.y += 53;
  v.begin(true);
  if (page === 'learn') {
    v.grid(
      [
        {
          label: p.source.name,
          small: a.deck.length + ' 词 · 词量与顺序  ›',
          icon: 14,
          fn: () => a.go('amount'),
          id: '词量与顺序',
        },
      ],
      1,
      70,
    );
    if (a.canResume)
      v.action('继续 · ' + modes[a.run.mode][0] + '  ' + a.run.done + '/' + a.run.total, () =>
        a.resume(),
      );
    guide(v, a, 'learn', '先换词库，再选练习。数量与顺序会沿用到下一组。');
    v.grid([tool(a, 'lookup'), tool(a, 'methods')], 2, 54);
    section(
      v,
      a,
      'recall',
      '词义练习',
      ['cards', 'en', 'zh', 'mix'].map((id) => tool(a, id)),
    );
    section(
      v,
      a,
      'type',
      '拼写与语境',
      ['spell', 'gap', 'cloze', 'forms'].map((id) => tool(a, id)),
    );
    section(
      v,
      a,
      'hear',
      '听力与音标',
      ['listen', 'meaning', 'dictate', 'soundmark', 'radio', 'cache'].map((id) => tool(a, id)),
    );
    section(v, a, 'memory', '记忆工坊', [
      ...['pair', 'due', 'errors', 'stars', 'notes'].map((i) => tool(a, i)),
      cfg(a, 'plan', '记忆计划', 2),
    ]);
    v.action('经典单册练习', () => a.legacy('learn-button'), 'plain');
  } else if (page === 'games') {
    v.grid(
      [
        { ...tool(a, 'levels'), label: '航线闯关', small: '8 个主题 · 24 站' },
        { ...tool(a, 'duel'), small: '人机 / 同机 / 在线' },
      ],
      2,
      82,
    );
    guide(v, a, 'games', '个人挑战随时可停。在线同题赛用服务器计时，离开不暂停。');
    section(
      v,
      a,
      'tiles',
      '字母拼盘',
      tileModes.map((id) => tool(a, id)),
    );
    section(v, a, 'classic', '经典拾词', [
      tool(a, 'letters'),
      legacy(a, '主题词岛', 'islands-button', 14),
      legacy(a, '每日词岛', 'daily-start', 8),
      legacy(a, '单册拼字', 'learn-button', 0),
    ]);
    section(
      v,
      a,
      'break',
      '海岛小憩',
      ['pair', 'wheel', 'tasks', 'shop'].map((id) => tool(a, id)),
    );
  } else {
    const { streak, today } = a.today;
    const nick = a.club.name || '本机学习者';
    v.grid(
      [
        {
          label: nick,
          small:
            '连续 ' +
            streak +
            ' 天 · ' +
            (a.club.useWallet ? '在线' : '本机') +
            '金币 ' +
            a.wallet.balance,
          icon: a.look['头像'] === 'boat' ? 8 : a.look['头像'] === 'compass' ? 2 : 15,
          fn: () => a.club.open('profile'),
          id: '个人资料',
        },
      ],
      1,
      75,
    );
    v.sub('今日记录', '学习日志 ›', () => a.log('all'));
    v.paragraph(
      '已学 ' +
        today.words +
        ' 词   ·   作答 ' +
        today.answers +
        ' 次   ·   完成 ' +
        today.sessions +
        ' 组',
    );
    section(v, a, 'journal', '学习手记', [
      cfg(a, 'plan', '我的计划', 14),
      tool(a, 'records'),
      tool(a, 'errors'),
      tool(a, 'stars'),
      { label: '编辑词单', icon: 6, fn: () => a.editWords() },
      cfg(a, 'shortcuts', '编辑常用', 1),
    ]);
    section(v, a, 'growth', '成长与装扮', [
      tool(a, 'tasks'),
      tool(a, 'wheel'),
      tool(a, 'shop'),
      cfg(a, 'bag', '我的背包', 12),
    ]);
    section(v, a, 'soc', a.club.social ? '海岛社区' : '对战与排行', [
      ...(a.club.social || !a.club.available ? [tool(a, 'community'), tool(a, 'mail')] : []),
      tool(a, 'duel'),
      tool(a, 'rank'),
    ]);
    v.grid([{ label: '离线缓存', icon: 0, fn: () => a.cache() }, cfg(a, 'credits', '资料来源', 3)]);
  }
  v.end();
  v.tabs(page);
}
function extra(v, a) {
  const p = a.p,
    c = v.c;
  switch (a.page) {
    case 'shortcuts': {
      v.head('编辑常用', '完成', () => a.back());
      v.begin();
      v.notice('最多选 6 个。按点击顺序排在首页，再点可移除。');
      v.action(
        p.quiet ? '显示首页游戏区' : '收起首页游戏区',
        () => a.change('quiet', !p.quiet),
        'hot',
      );
      v.grid(
        Object.entries(tools).map(([key, [label, icon]]) => {
          const index = p.favorite.indexOf(key);
          return {
            label,
            icon,
            kind: index < 0 ? '' : 'yes',
            mark: index >= 0 ? index + 1 + ' · ' : '',
            fn: () => {
              if (index < 0 && p.favorite.length >= 6) return a.message('请先移除一个入口');
              a.toggle(p.favorite, key);
              a.save();
            },
          };
        }),
        2,
        56,
      );
      v.action(
        '还原默认入口',
        () => {
          p.quiet = false;
          a.change('favorite', ['cards', 'pair', 'errors', 'duel']);
        },
        'plain',
      );
      v.end();
      return;
    }
    case 'handbook': {
      v.head('玩法与学习指南');
      v.begin();
      v.notice('先选想练的词，再选记忆方法。学习可以随时暂停，只有在线挑战由服务器计时。', 15);
      const sections = [
        [
          '挑选词库',
          '多选出版社、年级、册和单元。左边方框勾整册，点书名选单元。可保存组合，也能导入自己的词单。',
          '选词库',
          () => a.library(),
        ],
        [
          '认、听、写',
          '先用单词卡回想，再选英选中或中选英。听力题只用有录音的词。每道题右上角的问号可以重看示范。',
          '选择练习',
          () => a.tab('learn'),
        ],
        [
          '复习与记忆',
          '感觉模糊就如实自评。去记忆方法看场景、词根词缀和易混词。错词独立答对两次后会自动移出。',
          '记忆方法',
          () => a.go('methods'),
        ],
        [
          '闯关和对战',
          '拼盘可选平铺或叠放、顺序或自由。个人闯关每站六词。同机轮答不计入个人学习结果。',
          '去游乐',
          () => a.tab('games'),
        ],
        [
          '装扮与奖励',
          '签到、练习结算和任务会发金币。小铺内分别选择主题、特效、音效与转场。本机与在线钱包分开。',
          '查看任务',
          () => a.go('tasks'),
        ],
        [
          '把常用入口放在首页',
          '点首页「常用」旁的铅笔，按顺序选最多六项。游戏区和不常用的分组都可以收起。',
          '编辑常用',
          () => a.go('shortcuts'),
        ],
        [
          '学习资料保存在本机',
          '换设备前先导出备份。清理下载缓存会保留学习笔记，清除整个应用数据可能丢失进度。',
          '离线缓存',
          () => a.cache(),
        ],
      ];
      for (const [title, text, label, fn] of sections) {
        v.sub(title);
        v.paragraph(text);
        v.action(label, fn, 'plain');
      }
      v.end();
      return;
    }
    case 'development': {
      if (!a.host.development) return;
      v.head('开发试玩');
      v.begin();
      v.notice('设置仅本次生效。试玩跳关、预览装扮不写成绩、货币和背包。');
      v.sub('可用状态');
      v.paragraph(
        '服务 ' +
          (a.club.available ? '已接入' : '离线') +
          ' · 词库 ' +
          a.deck.length +
          ' 词 · 记录 ' +
          Object.keys(a.records).length +
          ' 词',
      );
      v.paragraph(a.store.notice || a.club.state || '暂无存储或联机异常');
      v.sub('答题参数');
      v.grid(
        [1, 3, 6].map((n) => ({
          label: n + ' 词',
          kind: (a.devCount || 6) === n ? 'yes' : '',
          fn: () => {
            a.devCount = n;
            a.paint();
          },
        })),
        3,
        44,
      );
      v.sub('试玩装备');
      v.grid(
        goods.map((g) => ({
          label: g.name,
          kind: a.trial?.[g.slot] === g.id ? 'yes' : '',
          fn: () => {
            a.trial = { ...a.trial, [g.slot]: g.id };
            if (g.slot === '音效') a.fx(g.id, true);
            a.paint();
          },
        })),
      );
      v.sub('跳到指定站点');
      v.grid(
        chapters.map((t) => ({
          label: '第 ' + t.id + ' 站',
          fn: () =>
            a.plan(t.mode, {
              name: '开发试玩 · ' + t.name,
              deck: t.entries.slice(0, a.devCount || 6),
              level: t.id,
              preview: true,
            }),
        })),
        3,
        46,
      );
      v.end();
      return;
    }
    case 'levels':
      v.head('航线闯关', a.club.canRankLevel ? '闯关榜' : '个人最佳', () => {
        a.club.board = a.club.canRankLevel ? 'progress' : 'local';
        a.club.open('rank');
      });
      v.begin();
      guide(
        v,
        a,
        'levels',
        '每站 6 词，独立答对 5 词解锁下一站。本机保存个人最佳，使用提示只计练习。',
      );
      for (const level of chapters) {
        if (level.id % 3 === 1) v.sub(level.name);
        const best = p.levels[level.id],
          unlocked = level.id === 1 || p.levels[level.id - 1];
        v.grid(
          [
            {
              label: '第 ' + level.id + ' 站 · ' + modes[level.mode][0],
              icon: best ? 10 : unlocked ? 8 : 14,
              small: best
                ? '最佳 ' + best.best + ' / 6 · ' + (best.fast / 1000).toFixed(1) + ' 秒'
                : unlocked
                  ? '开始挑战 ›'
                  : '需通过第 ' + (level.id - 1) + ' 站',
              fn: unlocked
                ? () =>
                    a.plan(level.mode, { name: level.name, level: level.id, deck: level.entries })
                : null,
            },
          ],
          1,
          68,
        );
      }
      v.end();
      return;
    case 'confirm': {
      const { label, detail, fn } = a.confirming;
      v.head('确认操作');
      v.begin();
      v.artBox(v.pad, v.y, v.span, v.span / 2);
      v.y += v.span / 2 + 24;
      v.paragraph(label, { size: 21, bold: 750, color: c.ink });
      v.paragraph(detail);
      v.action('确认', () => {
        if (!a.busy) fn();
      });
      v.action('取消', () => a.back(), 'plain');
      v.end();
      return;
    }
    case 'rewarding':
      v.head('正在准备视频');
      v.begin();
      v.notice('完整观看后获得 10 枚额外金币，中断不影响正常结算。');
      v.action('取消领取', () => a.cancelReward(), 'plain');
      v.end();
      return;
  }
  if (
    drawCalendar(v, a) === false &&
    drawStudy(v, a) === false &&
    drawCollection(v, a) === false &&
    drawMemory(v, a) === false &&
    drawMarket(v, a) === false
  )
    drawCommunity(v, a);
}
function effect(v, a) {
  const anim = a.animation;
  if (!anim) return;
  const elapsed = a.clock() - anim.start;
  if (anim.kind === 'spin' && elapsed < 1450) return;
  const t = Math.max(0, elapsed / 620);
  if (t > 1) {
    a.animation = null;
    return;
  }
  if (!['bubble', 'spark', 'tick', 'miss'].includes(anim.kind)) return;
  const g = v.ctx;
  g.save();
  g.globalAlpha = 1 - t;
  if (anim.kind === 'tick' || anim.kind === 'miss') {
    if (anim.kind === 'tick') v.stamp(15, v.w - 76 + 19 * t, 112 - t * 35, 38 + 16 * t);
    v.text(
      anim.kind === 'tick' ? '✓' : '×',
      v.w - 46,
      100 - t * 30,
      38,
      anim.kind === 'tick' ? v.c.main : v.c.bad,
      800,
      'center',
    );
  } else
    for (let i = 0; i < 20; i++) {
      const theta = i * 2.4,
        dist = 62 + 160 * t;
      const x = v.w / 2 + Math.cos(theta) * dist,
        y = v.h * 0.36 + Math.sin(theta) * dist * 0.75 - t * 60;
      if (anim.kind === 'spark') v.text('✦', x, y, 14 + (i % 5) * 3, '#e9a638', 800, 'center');
      else v.rect(x, y, 11 + (i % 8), 11 + (i % 8), '#73dddf88', 12, '#459799');
    }
  g.restore();
}
export function drawVoyage(ctx, area, a) {
  const v = new Paper(ctx, { ...area, scroll: a.scroll }, a);
  const anim = a.animation;
  const t = anim ? (a.clock() - anim.start) / 235 : 2;
  ctx.save();
  ctx.fillStyle = v.c.bg;
  ctx.fillRect(0, 0, v.w, v.h);
  if (t >= 0 && t < 1) {
    if (anim.kind === 'sail') ctx.translate(44 * (1 - t) ** 3, 0);
    if (anim.kind === 'iris') {
      ctx.beginPath();
      ctx.arc(v.w / 2, v.h / 2, Math.hypot(v.w, v.h) * (0.07 + t * 0.52), 0, Math.PI * 2);
      ctx.clip();
    }
    if (anim.kind === 'fade') ctx.globalAlpha = 0.72 + t * 0.28;
  }
  if (a.page === 'home') home(v, a);
  else if (['learn', 'games', 'me'].includes(a.page)) mainTab(v, a);
  else extra(v, a);
  effect(v, a);
  ctx.restore();
  if (a.scroll > v.max) {
    a.scroll = v.max;
    return drawVoyage(ctx, area, a);
  }
  const message = a.wait || a.toast;
  if (message) {
    const lines = v.lines(message, v.span - 24, 14, 600);
    const h = lines.length * 21 + 19,
      y = Math.max(v.top + 50, v.limit - h - 12);
    v.rect(v.pad, y, v.span, h, '#133a46f5', 14);
    lines.forEach((l, i) => v.text(l, v.w / 2, y + 20 + 21 * i, 14, '#fffef1', 600, 'center'));
  }
  return {
    hits: v.hits,
    spoken: v.spoken,
    start: v.start,
    limit: v.limit,
    max: v.max,
    animated: !!a.animation || !!v.showDemo,
  };
}
