import { titleOf, examples, notebooks, starter, memoryDeck, verbDeck } from './lexicon.js';
import { shortPhone } from './lesson.js';
import { recording } from './audio.js';
import { guide } from './screens.js';

function practiceSet(v, a, deck, name, extra = 'cards') {
  const ids = [
    ['翻卡', 'cards'],
    ['英选中', 'en'],
    ['中选英', 'zh'],
    ['语境填空', 'cloze'],
    ['看中拼写', 'spell'],
    ['综合练习', 'mix'],
    ['听音默写', 'dictate'],
  ];
  if (extra === 'cloze') ids.splice(1, 2);
  if (extra !== 'cloze') ids.splice(3, 1);
  v.grid(
    ids.map(([label, mode], i) => ({
      label,
      kind: i === 0 ? 'main' : '',
      fn: () => a.plan(mode, { deck, name }),
    })),
    2,
    46,
    8,
  );
}

function lookup(v, a) {
  const deck = a.lookupScope || a.deck;
  const query = a.lookupText.toLowerCase();

  const match = (e) => !query || (e.word + ' ' + e.meaning).toLowerCase().includes(query);
  const now = a.clock();
  const fresh = (e) => !a.records[e.word]?.attempts;
  const weak = (e) => (a.scopeWrong ? a.scopeWrong.has(e.word) : !!a.records[e.word]?.mistake);
  const needs = (e) => !fresh(e) && a.records[e.word].due <= now;
  const filters = [
    ['all', '全部', () => true],
    ['fresh', '未学', fresh],
    ['weak', '待巩固', weak],
    ['due', '到期', needs],
  ];
  const accept = filters.find(([id]) => id === a.lookupFilter)?.[2] || filters[0][2];
  const list = deck.filter((e) => match(e) && accept(e));
  const picked = a.shortlist;
  v.head(a.scopeWrong ? '本组词单' : '词库概览', '清空已选', () => {
    a.shortlist = [];
    a.paint();
  });
  v.begin(false, 62);

  const name = a.scopeName || a.p.source.name;
  v.sub(name, a.masked ? '显示释义' : '遮住释义', () => {
    a.masked = !a.masked;
    a.paint();
  });
  if (!a.lookupScope && a.p.source.type === 'books') {
    const range = Object.values(a.p.selection)
      .map((s) => (s === 'all' ? '整册' : s.join('、')))
      .join(' · ');
    v.paragraph(range);
  }
  const summary =
    '共 ' +
    deck.length +
    ' 词   ·   未学 ' +
    deck.filter(fresh).length +
    '   ·   待巩固 ' +
    deck.filter(weak).length;
  v.paragraph(summary);
  v.spoken = name + '。' + summary + (a.masked ? '。释义已遮住' : '');
  guide(v, a, 'lookup', '点词查详情，勾选后可练习。浏览和听读不计成绩。');
  v.grid(
    filters.map(([key, label]) => ({
      label,
      kind: a.lookupFilter === key ? 'yes' : '',
      fn: () => {
        a.lookupFilter = key;
        a.lookupIndex = a.scroll = 0;
        a.paint();
      },
    })),
    4,
    44,
    6,
  );
  v.grid(
    [
      {
        label: a.lookupText || '输入单词或中文',
        id: '搜索当前词库',
        fn: () =>
          a.input('在词库中查找', a.lookupText, (t) => {
            a.lookupText = t.trim();
            a.lookupIndex = 0;
            a.scroll = 0;
          }),
      },
      {
        label: '清除搜索',
        fn: () => {
          a.lookupText = '';
          a.lookupIndex = 0;
          a.scroll = 0;
          a.paint();
        },
      },
    ],
    2,
    46,
  );
  v.sub('找到 ' + list.length + ' 词', list.length ? '全选结果' : '', () => {
    a.shortlist = [...new Set([...picked, ...list])];
    a.paint();
  });
  const start = (a.lookupIndex = Math.min(
    a.lookupIndex,
    Math.max(0, Math.floor((list.length - 1) / 12) * 12),
  ));
  const selected = new Set(picked);
  const c = v.c;
  for (const e of list.slice(start, start + 12)) {
    const x = v.pad,
      y = v.y,
      w = v.span,
      h = 72,
      chosen = selected.has(e);
    v.paper(x, y, w, h, chosen ? c.light : c.sheet, 14);
    v.rect(x + 14, y + 24, 24, 24, chosen ? c.main : c.bg, 7, chosen ? c.main : c.line);
    if (chosen) v.text('✓', x + 26, y + 36, 16, 'white', 700, 'center');
    v.text(titleOf(e), x + 53, y + 23, 18, c.ink, 700, 'left', w - 114, true);
    const status = weak(e)
      ? '待巩固'
      : a.scopeWrong
        ? '已练'
        : needs(e)
          ? '到期'
          : fresh(e)
            ? '未学'
            : '已练';
    v.text(status, x + 53, y + 49, 12, weak(e) ? c.bad : c.main, 600);
    v.text(a.masked ? '••••••' : e.meaning, x + 100, y + 49, 14, c.soft, 500, 'left', w - 155);
    if (recording(e)) {
      v.stamp(5, x + w - 28, y + 26, 30);
      v.hit('读音 ' + e.word, x + w - 54, y, 54, h, () => a.speak(e));
    }
    v.hit('选中 ' + e.word, x, y, 49, h, () => a.toggle(picked, e), { pressed: chosen });
    v.hit('查看 ' + e.word, x + 49, y, w - 103, h, () => a.detail(e));
    v.y += h + 9;
  }
  if (!list.length) v.notice('没有符合条件的词。切到「全部」或清除搜索试试。');
  if (list.length > 12)
    v.grid(
      [
        ['上一页', -12],
        [start / 12 + 1 + ' / ' + Math.ceil(list.length / 12), 0],
        ['下一页', 12],
      ].map(([label, d]) => ({
        label,
        fn:
          d && start + d >= 0 && start + d < list.length
            ? () => {
                a.lookupIndex = start + d;
                a.scroll = 0;
                a.paint();
              }
            : null,
      })),
      3,
      44,
    );
  v.end();
  v.button(
    {
      label: picked.length
        ? '练已选 ' + picked.length + ' 词  →'
        : '练搜索结果 ' + list.length + ' 词  →',
      fn:
        picked.length || list.length
          ? () => {
              a.picked = picked.length ? [...picked] : list;
              a.go('picked');
            }
          : null,
      kind: 'main',
    },
    v.pad,
    v.limit + 5,
    v.span,
    48,
  );
}

export function drawMemory(v, a) {
  const { p, page } = a,
    c = v.c;
  if (page === 'lookup') {
    lookup(v, a);
    return;
  }
  if (page === 'picked') {
    v.head('选词练习');
    v.begin();
    v.sub('本次自选 · ' + a.picked.length + ' 词');
    practiceSet(v, a, a.picked, a.scopeName || '本次自选');
    v.paragraph('本次练习沿用词量与顺序设置，原词库不变。');
    v.action('调整词量与顺序', () => a.go('amount'), 'plain');
    v.action(
      '将选择设为当前词库',
      () => a.useDeck(a.picked, { name: '自选 ' + a.picked.length + ' 词', type: 'picked' }),
      'hot',
    );
    v.end();
    return;
  }
  if (page === 'sources') {
    v.head('词库与组合');
    v.begin();
    v.sub('当前词库 · ' + a.deck.length + ' 词');
    v.paragraph(p.source.name);
    v.grid([
      { label: '查词与选练', icon: 0, fn: () => a.lookup() },
      { label: '导入词单', icon: 6, fn: () => a.editWords() },
    ]);
    if (a.custom.length)
      v.action(
        '我的词单 · ' + a.custom.length + ' 词',
        () => a.useDeck(a.custom, { name: '我的词单', type: 'custom' }),
        'plain',
      );
    v.sub('我的选词组合', p.savedSets.length + ' / 12');
    v.action('保存当前勾选', () => a.saveSet(), 'hot');
    if (!p.savedSets.length)
      v.paragraph('在选词库页勾选书册或单元后，来这里保存。下次可以快速选回这组书。');
    for (const set of p.savedSets) {
      const x = v.pad,
        y = v.y,
        w = v.span;
      v.button(
        {
          label: set.name,
          small: Object.keys(set.selection).length + ' 册 · 载入勾选',
          fn: () => a.applySet(set),
        },
        x,
        y,
        w - 74,
        60,
      );
      v.button(
        {
          label: '移除',
          fn: () =>
            a.confirm(
              '移除「' + set.name + '」',
              '只删除这份选词组合，已学单词和下载内容会保留。',
              () => {
                p.savedSets.splice(p.savedSets.indexOf(set), 1);
                a.save();
                a.back();
              },
            ),
          kind: 'plain',
        },
        x + w - 70,
        y,
        70,
        60,
      );
      v.y += 70;
    }
    v.sub('专题词集');
    for (const [name, deck] of [
      ['海风来信', starter],
      ['海岛例句集', memoryDeck],
      ['常用动词集', verbDeck],
    ]) {
      v.grid(
        [
          {
            label: name,
            small: deck.length + ' 词 · 设为当前词库',
            icon: 14,
            fn: () => a.useDeck(deck, { name, type: 'theme' }),
          },
        ],
        1,
        62,
      );
    }
    v.end();
    return;
  }
  if (page === 'methods') {
    v.head('记忆方法', '复习计划', () => a.go('plan'));
    v.begin();
    guide(v, a, 'methods', '先理解词和词之间的联系，再盖住解释试着回忆。每个主题都能单独练。');
    v.grid(
      [
        {
          label: '例句集',
          small: memoryDeck.length + ' 个语境',
          icon: 0,
          fn: () => a.plan('cloze', { deck: memoryDeck, name: '海岛例句集' }),
        },
        {
          label: '动词集',
          small: verbDeck.length + ' 个动词',
          icon: 6,
          fn: () => a.plan('forms', { deck: verbDeck, name: '常用动词集' }),
        },
      ],
      2,
      70,
    );
    for (const [i, u] of notebooks.entries()) {
      if (i === 0) v.sub('场景与联想');
      if (i === 6) v.sub('词根与词缀');
      if (i === 14) v.sub('易混词与搭配');
      v.grid(
        [
          {
            label: u.name,
            small: u.method + ' · ' + u.entries.length + ' 词',
            icon: i < 6 ? 14 : i < 14 ? 0 : 2,
            fn: () => {
              a.unit = u;
              a.go('method');
            },
          },
        ],
        1,
        64,
      );
    }
    v.end();
    return;
  }
  if (page === 'method') {
    const u = a.unit;
    v.head(u.name);
    v.begin();
    v.sub(u.method);
    v.notice(u.description, 14);
    practiceSet(v, a, u.entries, u.name, 'cloze');
    v.sub('拆开记，再连起来读');
    for (const e of u.entries) {
      v.grid(
        [
          {
            label: titleOf(e),
            small: e.meaning + (e.phonetic ? '  /' + shortPhone(e.phonetic) + '/' : ''),
            icon: 0,
            fn: () => a.detail(e),
          },
        ],
        1,
        62,
      );
      v.paragraph(examples.get(e.word).tip, { color: c.ink, inset: 5 });
    }
    v.end();
    return;
  }
  return false;
}
