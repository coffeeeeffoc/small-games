import {
  titleOf,
  stageOf,
  pubName,
  shortBook,
  filterBooks,
  toggleUnit,
  starter,
} from './lexicon.js';
import { studyDay, windowFor } from './memory-plan.js';
import { purposes, shelves, dayOf, dayMs } from './progress.js';
import { modes } from './lesson.js';
import { drawWordCard } from './word-card.js';
import { detailReadings, coverage, bundled } from './audio.js';
import { guide } from './screens.js';
import {
  filterDefaults,
  gradeLabel,
  gradesOf,
  isSenior,
  unitScope,
  scopeSelected,
  setScope,
  changePlan,
  terms,
  termName,
  seniorTitles,
  electiveTitles,
  editionOf,
  shanghaiSchedule,
} from './school.js';

const unitTitle = (unit) => unit.replace(/^Challenging Yourself /, '拓展 ');

function tick(a, label, key, value) {
  const group = a.filter[key];
  return {
    label,
    kind: group.includes(value) ? 'yes' : '',
    fn: () => {
      a.toggle(group, value);
      a.onlySelected = false;
      a.index = 0;
      if (key === 'stages' && group.length) {
        const inStage = a.books.filter((b) => group.includes(stageOf(b)));
        a.filter.grades = a.filter.grades.filter(
          (grade) =>
            inStage.some((b) => gradesOf(b, a.p.timetable).includes(grade)) ||
            (grade === 12 && group.includes('高中')),
        );
        a.filter.pubs = a.filter.pubs.filter((id) => inStage.some((b) => b.publisherId === id));
        a.filter.editions = a.filter.editions.filter((e) =>
          inStage.some((b) => editionOf(b) === e),
        );
        if (!inStage.some((b) => b.sync || b.verification)) a.filter.syncOnly = false;
        if (!group.includes('高中')) a.filter.volumes = [];
        if (group.length === 1 && group[0] === '综合') a.filter.halves = [];
        else if (!inStage.some((b) => b.volume === '全册'))
          a.filter.halves = a.filter.halves.filter((h) => h !== '全册');
      }
      a.paint();
    },
  };
}
function paging(v, a, length, count = 10) {
  if (length <= count) return;
  const page = Math.floor(a.index / count) + 1;
  v.grid(
    [
      ['上一页', -count],
      [page + ' / ' + Math.ceil(length / count), 0],
      ['下一页', count],
    ].map(([label, d]) => ({
      label,
      kind: d ? '' : 'plain',
      fn:
        d && a.index + d >= 0 && a.index + d < length
          ? () => {
              a.index += d;
              a.scroll = 0;
              a.paint();
            }
          : null,
    })),
    3,
    44,
  );
}
function multi(v, a) {
  const total = Object.keys(a.selection).length;
  const results = a.page === 'matchedBooks';
  const reset = () => {
    a.filter = filterDefaults();
    a.pubOpen = false;
    a.volumeOpen = false;
    a.index = 0;
    a.scroll = 0;
    a.paint();
  };
  const toggleSelected = () => {
    a.onlySelected = !a.onlySelected;
    a.index = 0;
    a.scroll = 0;
    a.paint();
  };
  let emptyAction;
  if (results) v.head('挑选书册', total ? '保存勾选' : '', total ? () => a.saveSet() : null);
  else v.head('选词库', '已选 ' + total, toggleSelected);
  v.begin(false, 64);
  if (!a.books) {
    v.notice(a.problem || '正在载入本机目录…');
    if (!a.wait) v.action('重试', () => a.loadBooks());
  } else {
    const f = a.filter;
    const shown = a.onlySelected
      ? a.books.filter((b) => a.selection[b.id])
      : filterBooks(a.books, f, a.p.timetable);
    const scope = (book) => (a.onlySelected ? book.units : unitScope(book, f, a.p.timetable));
    if (a.schoolIssue) {
      v.notice(a.schoolIssue);
      v.action('重试加载', () => a.loadBooks());
    }
    if (!results)
      v.grid(
        [
          { label: '词库与组合', icon: 0, fn: () => a.go('sources') },
          {
            label: total ? '保存勾选' : '导入词单',
            icon: 6,
            fn: () => (total ? a.saveSet() : a.editWords()),
          },
        ],
        2,
        48,
      );
    if (a.index >= shown.length) a.index = 0;
    if (results) {
      v.notice('点方框选择筛选范围，点书名挑单元。返回调整筛选时保留勾选。');
      emptyAction = { label: '返回调整筛选', fn: () => a.back() };
    } else if (a.onlySelected) {
      emptyAction = { label: '去挑选词库', fn: toggleSelected };
      v.action(
        '返回全部词库',
        () => {
          a.onlySelected = false;
          a.index = 0;
          a.paint();
        },
        'plain',
      );
      if (!shown.length) v.notice('暂无已选词库。');
    } else {
      guide(v, a, 'multi', '先多选条件筛书，再勾整册或点单元。跨年级、跨出版社的选择会一直保留。');
      emptyAction = shown.length
        ? { label: '挑选书册与单元 · ' + shown.length + ' 册  →', fn: () => a.go('matchedBooks') }
        : { label: '暂无匹配 · 清除筛选', fn: reset };
      v.sub('学段', '重置筛选', reset);
      v.grid(
        ['小学', '初中', '高中', '综合'].map((s) => tick(a, s, 'stages', s)),
        4,
        44,
        6,
      );
      const inStage = a.books.filter((b) => !f.stages.length || f.stages.includes(stageOf(b)));
      const pubs = Object.entries(pubName).filter(([key]) =>
        inStage.some((b) => b.publisherId === key),
      );
      const shownPubs = pubs.filter(
        ([k], i) => a.pubOpen || pubs.length <= 9 || i < 5 || f.pubs.includes(k),
      );
      v.sub(
        '出版社与来源',
        pubs.length > 9 ? (a.pubOpen ? '收起' : '全部 ' + pubs.length + ' 家') : '',
        () => {
          a.pubOpen = !a.pubOpen;
          a.paint();
        },
      );
      v.grid(
        [
          ...shownPubs.map(([key, name]) => tick(a, name, 'pubs', key)),
          ...(pubs.length > shownPubs.length
            ? [
                {
                  label: '更多版本',
                  fn: () => {
                    a.pubOpen = true;
                    a.paint();
                  },
                },
              ]
            : []),
        ],
        3,
        44,
        8,
      );
      const hasSenior = inStage.some(isSenior);
      const grades = [
        ...new Set([
          ...inStage.flatMap((b) => gradesOf(b, a.p.timetable)),
          ...(hasSenior ? [10, 11, 12] : []),
        ]),
      ].sort((x, y) => (x <= 0 ? 20 - x : x) - (y <= 0 ? 20 - y : y));
      v.sub('年级', f.search ? '清除搜索' : '搜索书册', () => {
        if (f.search) {
          f.search = '';
          a.index = 0;
          a.paint();
          return;
        }
        a.input(
          '搜书册或主题，如北师大 高一 信息技术',
          '',
          (q) => {
            f.search = q.trim();
            a.index = 0;
            a.paint();
          },
          80,
        );
      });
      if (f.search) v.notice('搜索 · ' + f.search);
      v.grid(
        grades.map((g) => tick(a, gradeLabel(g), 'grades', g)),
        grades.length > 8 ? 4 : 3,
        44,
        7,
      );
      if (inStage.some((b) => b.volume)) {
        v.sub(
          hasSenior && f.stages.length === 1 ? '学期 · 可按校调整' : '册次与学期',
          f.syncOnly ? '显示全部' : '只看分单元',
          () => {
            f.syncOnly = !f.syncOnly;
            a.index = 0;
            a.paint();
          },
        );
        const sides = [
          '上册',
          '下册',
          ...(inStage.some((b) => b.volume === '全册') ? ['全册'] : []),
        ];
        v.grid(
          sides.map((h, i) =>
            tick(
              a,
              hasSenior && f.stages.length === 1 ? (i ? '下学期' : '上学期') : h,
              'halves',
              h,
            ),
          ),
          sides.length,
          44,
        );
      }
      if (
        inStage.some(editionOf) &&
        (f.stages.length || f.pubs.length || f.grades.length || f.editions.length)
      ) {
        v.sub('教材版本 · 可多选');
        const groups = ['新课标', '高中必修', '高中选修', '旧版'].filter((e) =>
          inStage.some((b) => editionOf(b) === e),
        );
        const labels = {
          新课标: '2022 课标修订',
          高中必修: '必修与选必',
          高中选修: '高中选修',
          旧版: '旧版',
        };
        v.grid(
          groups.map((e) => tick(a, labels[e], 'editions', e)),
          groups.length === 3 ? 3 : 2,
          44,
        );
      }
      if (
        hasSenior &&
        (f.stages.includes('高中') || f.grades.some((g) => g >= 10) || f.volumes.length)
      ) {
        v.sub('高中教材', a.volumeOpen ? '收起册名' : '选必修册次', () => {
          a.volumeOpen = !a.volumeOpen;
          a.paint();
        });
        if (a.volumeOpen || f.volumes.length) {
          const titles = [...seniorTitles, ...electiveTitles];
          if (f.editions.includes('旧版') || f.volumes.some((s) => !titles.includes(s)))
            titles.push(
              ...Array.from({ length: 11 }, (_, i) => (i < 5 ? '必修' : '选修') + (i + 1)),
            );
          v.grid(
            titles.map((s) => tick(a, s.replace('选择性必修', '选必'), 'volumes', s)),
            3,
            44,
          );
        }
        v.paragraph(
          '沪教、沪外教按上海用书目录参考学期，其他必修与选必用示例进度。旧版按原册，模块和选修可自行排课。',
        );
        if (f.grades.includes(12) && !shown.length)
          v.action('先选教材，再安排高三', () => {
            f.grades = [];
            f.halves = [];
            a.index = 0;
            a.paint();
          });
      }
    }
    const all = shown.length && shown.every((b) => scopeSelected(a.selection, b, scope(b)));
    v.sub(
      '符合 ' + shown.length + ' 册',
      shown.length ? (all ? '取消整组选中' : '全选筛选结果') : '',
      () => {
        for (const b of shown) {
          setScope(a.selection, b, scope(b), !all);
        }
        a.paint();
      },
    );
    if (!shown.length && !a.onlySelected) v.notice('当前条件没有匹配的书，可以重置筛选。');
    for (const book of shown.slice(a.index, a.index + 10)) {
      const x = v.pad,
        y = v.y,
        units = book.units,
        selected = a.selection[book.id],
        activeUnits = scope(book),
        full = scopeSelected(a.selection, book, activeUnits);
      const info =
        book.id === 'ecdict-gk' || book.id === 'ecdict-zk'
          ? '词典' + (book.id === 'ecdict-gk' ? '高考' : '中考') + '标签 · 非同步教材'
          : book.sync
            ? activeUnits.length === 1 && book.topics
              ? unitTitle(activeUnits[0]) + ' · ' + book.topics[units.indexOf(activeUnits[0])][1]
              : activeUnits.length < units.length
                ? '符合条件 ' + activeUnits.length + ' 单元'
                : book.edition + ' · ' + units.length + ' 组'
            : book.verification
              ? editionOf(book) + ' · 已核验单元'
              : '历史词表 · 仅整册';
      const count =
        book.sizes && activeUnits.length < units.length
          ? activeUnits.reduce((sum, u) => sum + book.sizes[units.indexOf(u)], 0)
          : book.count;
      const lines = v.lines(shortBook(book), v.span - 82, 15, 700);
      const h = lines.length * 21 + 43;
      v.paper(x, y, v.span, h, selected ? v.c.light : v.c.sheet);
      v.rect(
        x + 15,
        y + h / 2 - 12,
        24,
        24,
        full ? v.c.main : v.c.bg,
        7,
        selected ? v.c.main : v.c.line,
      );
      v.text(
        full ? '✓' : selected ? '–' : '',
        x + 27,
        y + h / 2,
        18,
        full ? 'white' : v.c.ink,
        800,
        'center',
      );
      v.hit(
        (activeUnits.length < units.length ? (f.search ? '范围 ' : '学期 ') : '整册 ') + book.id,
        x,
        y,
        54,
        h,
        () => {
          setScope(a.selection, book, activeUnits, !full);
          a.paint();
        },
      );
      lines.forEach((line, i) => v.text(line, x + 54, y + 19 + i * 21, 15, v.c.ink, 700));
      v.text(
        (selected === 'all'
          ? '全册'
          : selected
            ? selected.length + '/' + units.length + ' 单元'
            : count + ' 词') +
          ' · ' +
          info,
        x + 54,
        y + h - 18,
        12,
        v.c.soft,
        500,
        'left',
        v.span - 76,
      );
      v.text('›', x + v.span - 16, y + h / 2, 24, v.c.main, 700, 'center');
      v.hit('单元 ' + book.id, x + 54, y, v.span - 54, h, () => {
        a.book = book;
        a.unitScope = activeUnits;
        a.showAllUnits = false;
        a.go('units');
      });
      v.y += h + 11;
    }
    paging(v, a, shown.length);
    if (total)
      v.action(
        '清空已选',
        () => {
          a.selection = {};
          a.index = 0;
          a.paint();
        },
        'plain',
      );
    if (a.problem) v.notice(a.problem);
  }
  v.end();
  const action = a.wait
    ? { label: '取消加载', fn: () => a.back() }
    : !a.books
      ? { label: '重新读取目录', fn: () => a.loadBooks() }
      : total
        ? { label: '使用所选 ' + total + ' 册  →', fn: () => a.selectBooks() }
        : emptyAction;
  v.button({ ...action, kind: 'main' }, v.pad, v.limit + 5, v.span, 48);
}

function records(v, a) {
  const labels = {
    all: '全部',
    due: '到期',
    errors: '错词',
    stars: '收藏',
    notes: '笔记',
    mastered: '已初步掌握',
    confused: '易混词',
  };
  const kind = a.logsKind,
    now = a.clock();
  const list = shelves(a.records, kind, now).filter(
    (e) =>
      !a.search ||
      (e.word + ' ' + e.meaning + ' ' + (a.records[e.word].note || ''))
        .toLowerCase()
        .includes(a.search.toLowerCase()),
  );
  v.head('学习手记', '本周 ›', () => a.go('journal'));
  v.begin();
  const filters = Object.entries(labels).map(([id, label]) => ({
    id: label,
    label: id === 'mastered' ? '初步掌握' : label,
    kind: kind === id ? 'yes' : '',
    fn: () => {
      a.logsKind = id;
      a.index = 0;
      a.paint();
    },
  }));
  v.grid(filters.slice(0, 4), 4, 44, 6);
  v.grid(filters.slice(4), 3, 44, 6);
  v.grid(
    [
      {
        label: a.search || '搜单词、释义、笔记',
        fn: () =>
          a.input('搜索学习记录', a.search, (t) => {
            a.search = t.trim();
            a.index = 0;
          }),
      },
      {
        label: '清除搜索',
        fn: () => {
          a.search = '';
          a.index = 0;
          a.paint();
        },
      },
    ],
    2,
    44,
  );
  if (!list.length) v.notice('这里还没有符合条件的单词。可先练习或切换分组。');
  else {
    v.sub(labels[kind] + ' · ' + list.length + ' 词');
    v.grid(
      [
        ['翻卡复习', 'cards'],
        ['综合练习', 'mix'],
      ].map(([label, mode]) => ({
        label,
        fn: () => a.plan(mode, { deck: list, name: labels[kind] + '复习' }),
        kind: 'main',
      })),
    );
    v.action('挑词练习', () => a.lookup(list, labels[kind] + ' · 学习记录'), 'plain');
    a.index = Math.min(a.index, Math.floor((list.length - 1) / 10) * 10);
    for (const e of list.slice(a.index, a.index + 10)) {
      const r = a.records[e.word];
      v.grid(
        [
          {
            label: titleOf(e),
            icon: r.star ? 3 : r.mistake ? 6 : 0,
            small: kind === 'notes' ? r.note : e.meaning,
            fn: () => a.detail(e),
          },
        ],
        1,
        65,
      );
    }
    paging(v, a, list.length);
  }
  const rule =
    '新词独立答对 ' + a.p.learnHits + ' 次算初步掌握。每轮复习独立答对 ' + a.p.reviewHits + ' 次。';
  const help = kind === 'errors' ? '连续独立答对 2 次会移出错词本。' + rule : rule;
  v.paragraph(help);
  v.spoken = labels[kind] + '，共 ' + list.length + ' 词。' + help;
  v.end();
}
export function drawCollection(v, a) {
  const { p, page } = a,
    c = v.c;
  if (page === 'library' || page === 'matchedBooks') {
    multi(v, a);
    return;
  }
  if (page === 'timetable') {
    const b = a.book;
    v.head('调整学期', '完成', () => a.back());
    v.begin();
    v.paragraph(b.title, { size: 18, bold: 750, color: c.ink });
    v.paragraph(
      (shanghaiSchedule(b) ? '参考上海市教委配套练习用书目录。' : '') +
        '勾选单元，再点本校安排的学期。只改变筛选范围，保留原编号和练习记录。',
    );
    const range = a.assignUnits;
    v.sub(
      '待调整 ' + range.length + ' / ' + b.units.length,
      range.length === b.units.length ? '清空' : '全选本册',
      () => {
        a.assignUnits = range.length === b.units.length ? [] : [...b.units];
        a.paint();
      },
    );
    v.grid(
      b.units.map((u, i) => ({
        label: unitTitle(u),
        small:
          termName(b, i, p.timetable) +
          (p.timetable[b.id]?.[i] != null
            ? ' · 已设'
            : b.series === 'semester'
              ? ' · 原册'
              : b.series
                ? ''
                : ' · 参考'),
        kind: range.includes(u) ? 'yes' : '',
        fn: () => {
          a.toggle(range, u);
          a.paint();
        },
      })),
      2,
      56,
    );
    const assign = (term) => {
      if (!range.length) return a.message('请先勾选单元');
      changePlan(p.timetable, b, range, term);
      a.unitScope = unitScope(b, a.filter, p.timetable);
      a.showAllUnits = true;
      a.save();
      a.assignUnits = [];
      a.message(term === null ? '已恢复参考进度' : '已安排到' + terms[term]);
    };
    v.sub('选中单元安排到');
    v.grid(
      terms.map((t, i) => ({ label: t, fn: () => assign(i) })),
      3,
      46,
    );
    v.action('选中单元恢复参考进度', () => assign(null), 'plain');
    v.end();
    return;
  }
  if (page === 'units') {
    const b = a.book,
      sel = a.selection[b.id];
    v.head('选单元', '完成', () => a.back());
    v.begin();
    v.paragraph(b.title, { size: 18, bold: 750, color: c.ink });
    v.paragraph(
      b.id === 'ecdict-gk' || b.id === 'ecdict-zk'
        ? '来源 ECDICT ' +
            (b.id === 'ecdict-gk' ? '高考' : '中考') +
            '标签。按字母顺序每 50 词分组，不对应年级、教材或考纲。'
        : b.sync
          ? b.edition + ' · 同步选词 ' + b.count + ' 条'
          : b.verification
            ? '根据核验版教材分组 · ' + b.count + ' 词'
            : '未核验教材单元与当前版次，只提供整册。',
    );
    const senior = isSenior(b);
    const scope = a.unitScope || b.units;
    const limited = scope.length > 0 && scope.length < b.units.length;
    const range = limited && !a.showAllUnits ? scope : b.units;
    const searched = !!a.filter.search;
    if (senior) {
      v.sub(
        p.timetable[b.id]
          ? '我的进度'
          : b.series === 'semester'
            ? '原书学期'
            : b.series
              ? '按校安排学期'
              : shanghaiSchedule(b)
                ? '上海目录参考学期'
                : '学期为参考安排',
        '调整学期',
        () => {
          a.assignUnits = sel && sel !== 'all' ? [...sel] : [...range];
          a.go('timetable');
        },
      );
    }
    if (limited)
      v.action(
        a.showAllUnits
          ? searched
            ? '只看筛选结果'
            : '只看所选学期'
          : '查看全册 ' + b.units.length + ' 个单元',
        () => {
          a.showAllUnits = !a.showAllUnits;
          a.paint();
        },
        'plain',
      );
    v.grid(
      [
        {
          label: range.length === b.units.length ? '整册' : searched ? '选中范围' : '本学期',
          fn: () => {
            setScope(a.selection, b, range, !scopeSelected(a.selection, b, range));
            a.paint();
          },
          kind: scopeSelected(a.selection, b, range) ? 'yes' : '',
        },
        {
          label: '清空本册',
          fn: () => {
            delete a.selection[b.id];
            a.paint();
          },
        },
      ],
      2,
      46,
    );
    for (const unit of range) {
      const chosen = sel === 'all' || sel?.includes(unit);
      const index = b.units.indexOf(unit);
      const topic = b.topics?.[index];
      const details = topic ? v.lines(topic.join(' · '), v.span - 56, 13, 550) : [];
      if (details.length > 1) {
        // Keep the Chinese cue together on a narrow screen.
        details.splice(0, details.length, ...v.lines(topic.join('\n'), v.span - 56, 13, 550));
      }
      const lines = v.lines(unitTitle(unit), v.span - (b.sync ? 154 : 57), 15, 650),
        height = Math.max(46, lines.length * 20 + details.length * 19 + 20);
      const lineY = v.y + (height - details.length * 19) / 2;
      v.paper(v.pad, v.y, v.span, height, chosen ? c.light : c.sheet);
      v.text(chosen ? '✓' : '○', v.pad + 22, v.y + height / 2, 16, c.ink, 700, 'center');
      lines.forEach((line, i) =>
        v.text(line, v.pad + 40, lineY + (i - (lines.length - 1) / 2) * 20, 15, c.ink, 650),
      );
      if (b.sync)
        v.text(
          (senior ? termName(b, index, p.timetable) + ' · ' : '') + b.sizes[index] + ' 词',
          v.pad + v.span - 14,
          lineY,
          12,
          c.soft,
          600,
          'right',
          101,
        );
      details.forEach((line, i) =>
        v.text(line, v.pad + 40, lineY + (lines.length - 1) * 10 + 20 + i * 19, 13, c.soft, 550),
      );
      v.hit(unit, v.pad, v.y, v.span, height, () => {
        toggleUnit(a.selection, b, unit);
        a.paint();
      });
      v.y += height + 9;
    }
    v.action('完成选择', () => a.back());
    v.end();
    return;
  }
  if (page === 'amount') {
    v.head('词量与顺序', '完成', () => a.back());
    v.begin();
    v.sub('每组数量');
    v.grid(
      [5, 10, 20, 30, 50, 'all'].map((n) => ({
        label: n === 'all' ? '全部' : n + ' 词',
        kind: p.amount === n ? 'yes' : '',
        fn: () => a.change('amount', n),
      })),
      3,
      46,
    );
    v.action(
      '自定数量 · ' + (p.amount === 'all' ? '全部' : p.amount),
      () =>
        a.input(
          '每组单词数 1–10000',
          String(p.amount),
          (text) => {
            if (!/^\d+$/.test(text) || Number(text) < 1 || Number(text) > 10000)
              throw new Error('请输入 1 到 10000 的整数');
            a.change('amount', Number(text));
          },
          5,
        ),
      'plain',
    );
    v.sub('练习顺序');
    v.grid(
      [
        ['smart', '优先复习', '到期优先，然后学习新词'],
        ['random', '随机抽取', '不重复抽样，全部也会打乱'],
        ['serial', '按词表顺序', '完成一组后从下一词继续'],
      ].map(([id, label, small]) => ({
        label,
        small,
        kind: p.sequence === id ? 'yes' : '',
        fn: () => {
          p.offset = 0;
          a.change('sequence', id);
        },
      })),
      1,
      68,
    );
    v.paragraph('所选数量超过可用词数时会自动缩小本组。');
    v.action('完成', () => a.back());
    v.end();
    return;
  }
  if (page === 'records') {
    records(v, a);
    return;
  }
  if (page === 'journal') {
    v.head('学习周报');
    v.begin();
    v.sub('最近七天');
    v.paragraph('练过按本机作答统计，含答错的词。达标包含导入记录，点日期看明细。');
    const end = studyDay(a.clock()),
      days = windowFor(a, end - 6, end);
    if (p.purpose === 'course') v.notice('跟课模式仅统计当前词库的达标情况。');
    for (let i = 6; i >= 0; i--) {
      const d = dayOf(a.clock() - i * dayMs),
        done = days.get(end - i)?.done || [];
      const label =
        d.slice(5) + '   本机练过 ' + (p.days[d]?.words || 0) + ' 词   达标 ' + done.length + ' 词';
      v.text(label, v.pad, v.y + 23, 15, c.ink, 550, 'left', v.span - 28);
      v.icon('next', v.w - v.pad - 11, v.y + 23, 16, c.main);
      v.hit(label, v.pad, v.y, v.span, 46, () => a.calendar(end - i));
      v.y += 46;
    }
    v.sub('最近练习 · 本机');
    if (a.run?.settled && !a.run.preview) v.action('查看上次收获', () => a.resume());
    for (const r of p.history.slice(0, 30)) {
      v.paragraph(
        dayOf(r.at).slice(5) +
          '   ' +
          modes[r.mode][0] +
          '    ' +
          r.correct +
          ' / ' +
          r.total +
          (r.assisted ? ' · 辅助' : '') +
          (r.duel ? ' · 对战' : ''),
        { size: 15 },
      );
    }
    if (!p.history.length) v.notice('完成第一组练习后会在这里留下记录。');
    v.end();
    return;
  }
  if (page === 'detail') {
    const e = a.entry,
      r = a.records[e.word],
      readings = detailReadings(e);
    v.head('单词详情');
    v.begin();
    drawWordCard(v, a, e, { picture: true });
    v.action(
      '单独练这个词',
      () => a.plan('mix', { deck: [e], name: titleOf(e), all: true }),
      'plain',
    );
    if (r?.attempts) {
      v.paragraph('练习 ' + r.attempts + ' 次 · 错 ' + r.lapses + ' 次 · 连对 ' + r.streak + ' 次');
      if (r.confusion) v.notice('上次易混词 · ' + r.confusion, 1);
    }
    if (readings.length) {
      v.sub('读音来源');
      v.paragraph('Wikimedia Commons · 已转为 MP3');
      for (const { label, source } of readings) {
        if (source.recordedAs) v.paragraph('录音词形 · ' + source.recordedAs);
        v.paragraph(
          (label ? label + ' · ' : '') +
            source.accent +
            ' · ' +
            source.author +
            ' · ' +
            source.licenseName,
        );
        v.paragraph(source.source + '\n' + source.licenseURL, { size: 12 });
      }
    }
    v.end();
    return;
  }
  if (page === 'prefs') {
    v.head('设置');
    v.begin();
    const group = (title, rows) => {
      v.sub(title);
      v.paper(v.pad, v.y, v.span, rows.length * 54 + 4);
      v.y += 2;
      rows.forEach(([key, name], i) => {
        const game = key === 'sound';
        const on = game ? a.host.gameSound() : p[key];
        v.text(name, v.pad + 16, v.y + 27, 16, c.ink, 650, 'left', v.span - 98);
        const x = v.w - v.pad - 60;
        v.rect(x, v.y + 14, 46, 26, on ? c.main : c.line, 14);
        v.rect(x + (on ? 23 : 3), v.y + 17, 20, 20, '#fff', 10);
        v.hit(
          game ? name : name + (on ? ' · 开' : ' · 关'),
          v.pad,
          v.y,
          v.span,
          54,
          game
            ? a.host.toggleSound
            : () => {
                a.change(key, !p[key]);
                if (key === 'fx') {
                  if (p.fx) a.fx();
                  else a.host.sound.fx.stop();
                }
                if (key === 'haptic' && p.haptic) a.host.vibrate?.();
              },
          { legacy: game ? 'sound-button' : undefined, pressed: on },
        );
        v.y += 54;
        if (i < rows.length - 1) v.rect(v.pad + 16, v.y, v.span - 32, 1, c.line, 0);
      });
      v.y += 12;
    };
    group('声音与反馈', [
      ...(a.host.gameSound ? [['sound', '游戏音效']] : []),
      ['fx', '界面音效'],
      ['haptic', '轻触震动'],
      ['reduce', '减少动态'],
    ]);
    group('学习与显示', [
      ['autoRead', '自动播放读音'],
      ['slow', '慢速读音'],
      ['quiet', '收起拼写拓展'],
    ]);
    const links = [
      ['学习用途', () => a.go('purpose'), purposes[p.purpose][0]],
      ['常用入口', () => a.go('shortcuts'), '编辑'],
      ['离线缓存', () => a.cache(), '管理'],
      ...(a.host.privacy ? [['隐私政策与联网选择', a.host.privacy.open]] : []),
      ['资料与许可', () => a.go('credits')],
      ['玩法与学习指南', () => a.go('handbook')],
      ...(a.host.channelSettings ? [['B站入口', a.host.channelSettings]] : []),
    ];
    v.paper(v.pad, v.y, v.span, links.length * 50 + 4);
    v.y += 2;
    links.forEach(([name, act, action], i) => {
      v.text(name, v.pad + 16, v.y + 25, 15, c.ink, 650);
      if (action) v.text(action, v.w - v.pad - 42, v.y + 25, 13, c.soft, 500, 'right');
      v.icon('next', v.w - v.pad - 22, v.y + 25, 16, c.soft);
      v.hit(name, v.pad, v.y, v.span, 50, act);
      v.y += 50;
      if (i < links.length - 1) v.rect(v.pad + 16, v.y, v.span - 32, 1, c.line, 0);
    });
    v.y += 14;
    if (a.host.development) v.action('开发试玩', () => a.go('development'), 'hot');
    v.action(
      '重看引导',
      () => {
        a.change('guides', []);
        a.tab('home');
      },
      'plain',
    );
    v.end();
    return;
  }
  if (page === 'cache') {
    const info = a.cacheInfo;
    v.head('离线缓存');
    v.begin();
    v.notice(a.store.notice || '学习记录和已选词单独立保存，清理下载不会删除它们。');
    if (!info && a.wait) {
      v.end();
      return;
    }
    if (!info) v.action('重新检查存储', () => a.refreshCache());
    if (info) {
      if (info.size)
        v.paragraph(
          '此站点已用 ' +
            Math.round(info.size.usage / 1048576) +
            ' MB · 浏览器估计配额 ' +
            Math.floor(info.size.quota / 1048576) +
            ' MB',
        );
      if (info.host)
        v.paragraph(
          '宿主存储已用 ' + info.host.currentSize + ' KB / ' + info.host.limitSize + ' KB',
        );
      v.paragraph(
        '随包录音 ' + bundled + ' 条 · 学习档案 ' + Object.keys(a.records).length + ' 词',
      );
      if (info.kit) {
        v.sub('离线启动');
        v.paragraph(
          info.kit.installed
            ? '已保存网页、随包词库和基础录音。联网时优先打开最新页面。'
            : '下载后可断网重开此网址。包含网页、随包词库和基础录音' +
                (info.kit.bytes ? '，约 ' + Math.ceil(info.kit.bytes / 1048576) + ' MB' : '') +
                '。联网时可自动更新。',
        );
        if (a.kitJob || a.downloadingVoices)
          v.action(a.kitJob ? '正在处理离线包…' : '请先完成或取消读音下载', null, 'plain');
        else if (info.kit.installed)
          v.action(
            '移除离线练习包',
            () =>
              a.confirm(
                '移除离线练习包',
                '下次打开网页需要联网，单词、笔记和另存的读音都会保留。',
                () => {
                  a.back();
                  a.setKit(false);
                },
              ),
            'plain',
          );
        else v.action('下载离线练习包', () => a.setKit(true));
      }
      if (a.host.sound.preload) {
        const bulk = a.host.sound.plan && a.deck.length > 16;
        v.sub('离线读音');
        v.paragraph(
          bulk
            ? '每批最多 50 条，也可一次缓存当前词单的全部读音。自动跳过已存内容。'
            : '按词单顺序缓存单词、短语和多音词录音。每次最多新增 50 条，可随时取消。',
        );
        if (!a.kitJob)
          v.action(
            a.downloadingVoices ? '取消下载' : '缓存本词库读音',
            () => a.cacheVoices(),
            'hot',
          );
        if (a.kitJob || a.downloadingVoices) {
          v.end();
          return;
        }
        if (bulk) v.action('缓存全部可用读音', () => a.previewVoices(), 'plain');
        if (!info.books && info.count)
          v.action(
            '清理 ' + info.count + ' 条网络录音',
            () => a.confirm('清理下载的读音', '保留练习记录和随包资源。', () => a.clearCache()),
            'plain',
          );
      }
      if (info.books) {
        v.paragraph('缓存书册 ' + info.books.length + ' 册 · 网络读音 ' + info.count + ' 条');
        v.action(
          '申请浏览器持久存储',
          async () =>
            a.message(
              (await a.store.persist()) ? '浏览器已保留此站点数据' : '由浏览器管理，可导出词单备份',
            ),
          'plain',
        );
        if (info.books.length || info.count)
          v.action(
            info.kit?.installed ? '清理书册与网络读音' : '清理全部下载缓存',
            () =>
              a.confirm('清理下载缓存', '下次使用需要重新加载，已选练习和学习记录不受影响。', () =>
                a.clearCache(),
              ),
            'hot',
          );
        for (const b of info.books)
          v.grid(
            [
              {
                label: shortBook(b),
                small: '移除下载 · ' + Math.ceil(b.bytes / 1024) + ' KB',
                fn: () => a.confirm('移除下载', b.title, () => a.clearCache(b.id)),
              },
            ],
            1,
            64,
          );
      } else
        v.paragraph(
          info.file
            ? '优先使用宿主文件目录，空间不足时分块保存。词库随包提供。'
            : '使用宿主分块存储。已打包的词库无需再次下载。',
        );
    }
    v.sub('迁移学习资料');
    v.paragraph('备份包含练习词库、自建词单、记忆计划、笔记、收藏和单词复习进度。请妥善保管。');
    v.grid(
      [
        { label: '备份学习档案', fn: () => a.exportArchive() },
        { label: '导入备份', fn: a.host.pickArchive ? () => a.importArchive() : null },
      ],
      2,
      48,
    );
    v.action('词库管理', () => a.library());
    v.end();
    return;
  }
  if (page === 'credits') {
    v.head('资料与许可');
    v.begin();
    v.sub('英语词库');
    v.paragraph(
      '同步选词按所标版本和单元整理，未覆盖每个词或每次修订。高中实际进度以学校安排为准。部分释义、音标和考试综合词表来自 ECDICT（MIT）。音标与录音口音可能不同。',
    );
    v.paragraph('github.com/skywind3000/ECDICT');
    v.paragraph(
      '高中英文主题按原书目录标识，中文提示为编辑概括。沪教、沪外教的必修和选择性必修参考上海市教委春秋季配套练习目录，学期可按校调整。',
    );
    if (a.books?.some((b) => b.source === 'kajweb'))
      v.paragraph('本机历史词表来源 github.com/kajweb/dict');
    v.paragraph(
      '部分高中词项参考抗遗忘单词表（Three-Hoo），已筛选、合并和校正分组，重编释义与音标。\nhttps://word.threeher.cn/\nhttps://creativecommons.org/licenses/by/4.0/',
      { size: 13 },
    );
    v.paragraph(
      '美式参考音标转写自 CMUdict，© 1993–2015 Carnegie Mellon University。完整声明见资源包内 LICENSE-SCHOOL.txt。\nhttps://github.com/cmusphinx/cmudict',
      { size: 13 },
    );
    v.sub('真人英语录音');
    v.paragraph(
      'Wikimedia Commons · 收录 ' +
        coverage +
        ' 条，基础离线包 ' +
        bundled +
        ' 条。录音转为 MP3，来源为公有领域、CC0、CC BY 或 CC BY-SA。每条的作者、授权及原文件链接见单词详情。',
    );
    v.paragraph('联网播放只请求已收录的公共文件，不上传笔记或整份词单。网络失败可改用文字练习。');
    v.action('使用离线入门词', () => a.useDeck(starter, { name: '海风来信', type: 'starter' }));
    v.end();
    return;
  }
  return false;
}
