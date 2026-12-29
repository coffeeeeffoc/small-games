import { drawCalendar } from './calendar.js';
import { todayPlan, pendingLabel } from './memory-plan.js';
import { Paper } from './paper.js';
import { modes, chapters, tileModes } from './lesson.js';
import { drawStudy } from './study-pages.js';
import { drawCollection } from './collection-pages.js';
import { drawMemory } from './memory-pages.js';
import { drawMarket } from './market-pages.js';
import { drawCommunity } from './community-pages.js';
import { goods, purposes, defaultTools } from './progress.js';

const tools = {
  cards: [modes.cards[0], 'cards'],
  en: [modes.en[0], 'en'],
  zh: [modes.zh[0], 'zh'],
  spell: [modes.spell[0], 'keyboard'],
  listen: [modes.listen[0], 'audio'],
  meaning: [modes.meaning[0], 'meaning'],
  dictate: [modes.dictate[0], 'dictate'],
  pair: [modes.pair[0], 'pair'],
  mix: [modes.mix[0], 'shuffle'],
  cloze: [modes.cloze[0], 'cloze'],
  forms: [modes.forms[0], 'forms'],
  gap: [modes.gap[0], 'gap'],
  soundmark: [modes.soundmark[0], 'soundwave'],
  flat: [modes.flat[0], 'grid'],
  free: [modes.free[0], 'free'],
  stack: [modes.stack[0], 'layers'],
  loose: [modes.loose[0], 'loose'],
  radio: ['随身听', 'headphones'],
  cache: ['离线缓存', 'download'],
  methods: ['记忆方法', 'hint'],
  calendar: ['学习日历', 'calendar'],
  lookup: ['词库概览', 'lookup'],
  library: ['选词库', 'shelves'],
  duel: ['对战码头', 'group'],
  levels: ['闯关', 'route'],
  errors: ['错词本', 'errors'],
  due: ['到期复习', 'retry'],
  stars: ['收藏夹', 'star'],
  notes: ['记忆笔记', 'note'],
  shop: ['海岛小铺', 'shop'],
  tasks: ['签到任务', 'tasks'],
  wheel: ['幸运转盘', 'wheel'],
  records: ['学习记录', 'chart'],
  rank: ['排行榜', 'rank'],
  letters: ['开始拾词', 'edit'],
  community: ['海岛社区', 'user'],
  mail: ['信箱', 'mail'],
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
export function section(v, a, id, title, items) {
  const hidden = a.p.fold.includes(id);
  v.sub(title);
  v.icon(hidden ? 'down' : 'up', v.w - v.pad - 21, v.y - 23, 18, v.c.main);
  v.hit((hidden ? '展开' : '收起') + title, v.pad, v.y - 45, v.span, 44, () => a.fold(id));
  if (!hidden) v.menu(items, items.length === 6 ? 3 : Math.min(4, items.length));
}

function tour(v, a) {
  const first = !a.p.guides.includes('purpose');
  if (!first && a.p.guides.includes('customize')) return;
  const title = first ? '切换学习用途' : '常用功能可以自己排',
    desc = first ? '可以直接练习，也能切换到课前预习或快速复习。' : '选最多 6 项，用上下箭头换顺序。',
    x = v.pad,
    y = v.y,
    c = v.c;
  const lines = v.lines(desc, v.span - 32, 14);
  const h = 53 + lines.length * 21;
  v.rect(x, y, v.span, h, c.light, 12);
  v.text(title + '  ›', x + 16, y + 23, 16, c.ink, 550);
  v.hit(title, x, y, v.span - 64, h, () => (first ? a.go('purpose') : a.go('shortcuts')));
  v.button(
    {
      label: '跳过',
      kind: 'plain',
      fn: () => {
        a.seen('purpose');
        a.seen('customize');
      },
    },
    x + v.span - 64,
    y,
    64,
    44,
  );
  lines.forEach((line, i) => v.text(line, x + 16, y + 51 + i * 21, 14, c.soft, 400));
  v.spoken = title + '。' + desc;
  v.y += h + 12;
}
function home(v, a) {
  const { p, host } = a,
    c = v.c,
    x = v.pad,
    w = v.span;
  const y = v.top;
  const compactTitle = v.edge < 228;
  if (!compactTitle) v.icon('book', x + 13, y + 22, 26, c.main);
  const titleX = compactTitle ? x : x + 36;
  v.text('词屿', titleX, y + 21, 24, c.ink, 750);
  if (host.privacy) v.text('12+', titleX + 52, y + 22, 13, c.soft, 600);
  v.button(
    { ...legacy(a, '帮助', 'home-help-button'), symbol: 'help', kind: 'plain' },
    v.edge - 92,
    y,
    44,
    44,
  );
  v.button(
    { ...legacy(a, '设置', 'settings-button'), symbol: 'settings', kind: 'plain' },
    v.edge - 46,
    y,
    44,
    44,
  );
  v.y += 52;
  v.begin(true);
  if (a.store.notice) v.notice(a.store.notice, 12);
  else if (host.offline) v.notice('离线练习中 · 进度保存在本机', 8);
  tour(v, a);
  const plan = todayPlan(a),
    count = plan.tasks.length,
    done = plan.done.length;
  const quick = p.purpose === 'quick',
    preview = p.purpose === 'preview';
  const focus = quick || preview ? a.focusWords() : [];
  const top = v.y;
  v.paper(x, top, w, 222);
  v.text(p.source.name, x + 16, top + 26, 18, c.ink, 700, 'left', w - 114);
  v.button(
    { label: '选词库', fn: () => a.library(), kind: 'plain', size: 14 },
    x + w - 86,
    top + 4,
    82,
    44,
  );
  v.text(
    a.deck.length + ' 词  ·  ' + purposes[p.purpose][0] + '  ›',
    x + 16,
    top + 66,
    14,
    c.accent,
    450,
    'left',
    w - 134,
  );
  v.hit('学习用途', x, top + 48, w - 116, 44, () => a.go('purpose'));
  v.icon('calendar', x + w - 93, top + 66, 21, v.iconColor());
  v.text('学习日历', x + w - 76, top + 66, 13, c.caption, 400);
  v.hit('学习日历', x + w - 116, top + 48, 116, 44, () => a.calendar());
  v.rect(x + 16, top + 91, w - 32, 1, c.line, 0);
  const stats = quick
    ? '错词和到期词 ' + focus.length + ' 个  ·  每组最多 5 词'
    : preview
      ? '未学 ' + focus.length + ' 词  ·  先听读，再选练'
      : '待复习 ' + plan.review + '     新学 ' + plan.learn + '     已达标 ' + done;
  v.text(stats, x + 16, top + 116, 14, c.soft, 400, 'left', w - 30);
  const total = quick
    ? a.deck.filter((e) => a.records[e.word]?.attempts).length
    : preview
      ? a.deck.length
      : done + count + plan.waiting + plan.backlog;
  v.bar(
    x + 16,
    top + 138,
    w - 32,
    total ? (quick || preview ? total - focus.length : done) / total : 0,
  );
  const launch = quick
    ? focus.length
      ? '快速复习'
      : '选词复习'
    : preview
      ? focus.length
        ? '预习新词'
        : '浏览全库'
      : count
        ? '开始学习'
        : '自由练习';
  const resume = a.canResume && !a.run.detached && (a.run.purpose || 'daily') === p.purpose;
  const start = () =>
    quick && focus.length
      ? a.plan('en', { deck: focus, name: '快速复习', quick: true })
      : quick || preview
        ? a.lookup(null, '', preview && focus.length ? 'fresh' : 'all')
        : count
          ? a.startDay()
          : a.tab('learn');
  const primary = resume ? '继续练习' : launch;
  v.button(
    {
      label: primary,
      id: primary,
      icon: !resume && (preview || (quick && !focus.length)) ? 'book' : 'play',
      centered: true,
      fn: resume ? () => a.resume() : start,
      kind: 'main',
    },
    x + 15,
    top + 161,
    (w - 40) * 0.55,
    46,
  );
  v.button(
    { label: '词库概览', icon: 'lookup', centered: true, fn: () => a.lookup() },
    x + 25 + (w - 40) * 0.55,
    top + 161,
    (w - 40) * 0.45,
    46,
  );
  v.y = top + 231;
  v.spoken = (v.spoken || '') + p.source.name + '，' + purposes[p.purpose][0] + '。' + stats;
  if (a.canResume) {
    const line = a.run.name + ' · ' + a.run.done + ' / ' + a.run.total;
    v.action(
      resume ? '选择其他练习' : '继续练习 · ' + line,
      resume ? () => a.tab('learn') : () => a.resume(),
      'plain',
    );
  }
  if (!quick && !preview) {
    const status = pendingLabel(plan, a.clock());
    if (status) v.notice(status, 13);
  }
  v.sub('常用功能', '编辑常用', () => a.go('shortcuts'));
  if (p.favorite.length)
    v.menu(
      p.favorite.map((id) => tool(a, id)),
      p.favorite.length > 4 ? 3 : Math.min(4, p.favorite.length),
      96,
    );
  else v.action('添加常用入口', () => a.go('shortcuts'), 'plain');
  if (a.club.invite) v.action('查看好友邀请  ›', () => a.club.open('invite'));
  if (a.club.roomCode) v.action('回到在线对局', () => a.club.reconnect());
  if (!p.quiet) {
    v.sub('拼写拓展');
    const cells = [
      legacy(a, host.classicLabel(), 'focus-button', 'edit'),
      legacy(a, '单册练习', 'learn-button', 'book', '学习入口'),
      legacy(a, '主题词岛', 'islands-button', 'topic'),
      legacy(a, '每日词岛', 'daily-start', 'calendar'),
    ];
    v.menu(
      cells.map((it, i) => ({
        ...it,
        label: ['自由拼写', '单册练习', '主题练习', '每日练习'][i],
      })),
      4,
    );
    if (host.hasFriend())
      v.grid([legacy(a, '好友同题', 'friend-button', 'group'), tool(a, 'rank')], 2, 46);
  }
  v.end();
  v.tabs('home');
}
function mainTab(v, a) {
  const { page, p } = a,
    c = v.c;
  v.button({ label: '返回', symbol: 'back', kind: 'plain', fn: () => a.back() }, 4, v.y, 46, 44);
  v.text({ learn: '学习', games: '拓展', me: '我的' }[page], 54, v.y + 22, 22, c.ink, 700);
  v.button(
    {
      label: page === 'learn' ? '换词库 ›' : page === 'games' ? '排行榜 ›' : '学习日历',
      symbol: page === 'me' ? 'calendar' : undefined,
      fn: () =>
        page === 'learn' ? a.library() : page === 'games' ? a.club.open('rank') : a.calendar(),
      kind: 'plain',
      size: 14,
    },
    v.edge - 107,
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
          icon: 'shelves',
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
    guide(v, a, 'learn', '在词库概览里查词、听读或勾选练习。点词库名调数量和顺序。');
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
    section(v, a, 'memory', '复习与笔记', [
      ...['pair', 'due', 'errors', 'stars', 'notes'].map((i) => tool(a, i)),
      cfg(a, 'plan', '记忆计划', 'calendar'),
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
      legacy(a, '主题词岛', 'islands-button', 'topic'),
      legacy(a, '每日词岛', 'daily-start', 'calendar'),
      legacy(a, '单册拼字', 'learn-button', 'book'),
    ]);
    section(
      v,
      a,
      'break',
      '更多功能',
      ['pair', 'wheel', 'tasks', 'shop'].map((id) => tool(a, id)),
    );
  } else {
    const { streak, today } = a.today;
    const nick = a.club.name || '本机学习者';
    v.grid(
      [
        {
          label: nick,
          small: '连续学习 ' + streak + ' 天 · 个人资料',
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
      '练过 ' +
        today.words +
        ' 词   ·   作答 ' +
        today.answers +
        ' 次   ·   完成 ' +
        today.sessions +
        ' 组',
    );
    section(v, a, 'journal', '学习手记', [
      cfg(a, 'purpose', '学习用途', 'target'),
      cfg(a, 'plan', '我的计划', 'calendar'),
      tool(a, 'records'),
      tool(a, 'errors'),
      tool(a, 'stars'),
      tool(a, 'notes'),
      { label: '编辑词单', icon: 'edit', fn: () => a.editWords() },
      cfg(a, 'shortcuts', '编辑常用', 'sliders'),
    ]);
    v.grid([
      { label: '离线缓存', icon: 'download', fn: () => a.cache() },
      cfg(a, 'credits', '资料来源', 'sources'),
    ]);
    section(v, a, 'growth', '奖励与外观', [
      tool(a, 'tasks'),
      tool(a, 'wheel'),
      tool(a, 'shop'),
      cfg(a, 'bag', '我的背包', 'bag'),
    ]);
    section(v, a, 'soc', a.club.social ? '海岛社区' : '对战与排行', [
      ...(a.club.social || !a.club.available ? [tool(a, 'community'), tool(a, 'mail')] : []),
      tool(a, 'duel'),
      tool(a, 'rank'),
    ]);
  }
  v.end();
  v.tabs(page);
}
function extra(v, a) {
  const p = a.p,
    c = v.c;
  switch (a.page) {
    case 'purpose': {
      v.head('学习用途');
      v.begin();
      v.sub('你想怎样学？');
      v.paragraph('选一次，之后自动沿用。可以在首页或设置里更改，不会重置学习记录。');
      for (const [id, [label, small]] of Object.entries(purposes)) {
        v.grid(
          [
            {
              label,
              small,
              icon: { course: 'book', quick: 'retry', preview: 'cards', daily: 'calendar' }[id],
              kind: p.purpose === id ? 'yes' : '',
              fn: () => a.choosePurpose(id),
            },
          ],
          1,
          74,
        );
      }
      v.action('调整每日计划', () => a.go('plan'), 'plain');
      v.action('编辑常用', () => a.go('shortcuts'), 'plain');
      v.end();
      return;
    }
    case 'shortcuts': {
      v.head('编辑常用', '完成', () => {
        a.seen('customize');
        a.back();
      });
      v.begin();

      v.notice('最多选 6 项。点名称移除，用箭头调整顺序。');
      const swap = (i, j) => {
        const next = [...p.favorite];
        [next[i], next[j]] = [next[j], next[i]];
        a.change('favorite', next);
      };
      p.favorite.forEach((id, i) => {
        const label = tools[id][0];
        v.button(
          {
            label: i + 1 + '　' + label,
            id: '移除' + label,
            icon: tools[id][1],
            small: '点此移除',
            fn: () =>
              a.change(
                'favorite',
                p.favorite.filter((x) => x !== id),
              ),
          },
          v.pad,
          v.y,
          v.span - 98,
          54,
        );
        for (const d of [-1, 1])
          v.button(
            {
              label: (d < 0 ? '上移' : '下移') + label,
              symbol: d < 0 ? 'up' : 'down',
              fn: p.favorite[i + d] ? () => swap(i, i + d) : null,
            },
            v.w - v.pad - (d < 0 ? 92 : 44),
            v.y,
            44,
            54,
          );
        v.y += 61;
      });
      v.action(
        p.quiet ? '显示拼写拓展' : '收起拼写拓展',
        () => a.change('quiet', !p.quiet),
        'plain',
      );
      for (const [title, keys] of [
        [
          '词库与复习',
          [
            'lookup',
            'library',
            'calendar',
            'methods',
            'errors',
            'due',
            'stars',
            'notes',
            'records',
            'cache',
          ],
        ],
        [
          '单词与听写',
          [
            'cards',
            'en',
            'zh',
            'mix',
            'spell',
            'gap',
            'cloze',
            'forms',
            'listen',
            'meaning',
            'dictate',
            'soundmark',
            'radio',
            'pair',
          ],
        ],
        [
          '拓展',
          [
            ...tileModes,
            'letters',
            'levels',
            'duel',
            'community',
            'mail',
            'rank',
            'tasks',
            'wheel',
            'shop',
          ],
        ],
      ]) {
        v.sub(title);
        v.grid(
          keys.map((key) => {
            const [label, icon] = tools[key];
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
      }
      v.action(
        '还原默认入口',
        () => {
          p.quiet = false;
          a.change('favorite', [...defaultTools]);
        },
        'plain',
      );
      v.end();
      return;
    }
    case 'handbook': {
      v.head('学习指南');
      v.begin();
      v.notice('点首页「编辑常用」安排常用功能。在「设置」里能更改学习用途或重看引导。', 15);
      v.action('学习用途', () => a.go('purpose'));
      v.action('词库概览', () => a.lookup(), 'plain');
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
          '去拓展',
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
          '点首页「编辑常用」，选择最多六项。用上下箭头调整顺序。',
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
      v.y += 12;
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
