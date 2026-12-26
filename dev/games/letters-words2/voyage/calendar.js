import {
  studyDay,
  dayMs,
  dueTime,
  dateLabel,
  dayKey,
  windowFor,
  forWord,
  targetHits,
} from './memory-plan.js';
import { plans } from './progress.js';
import { titleOf } from './lexicon.js';
import { shortPhone } from './lesson.js';
import { recording } from './audio.js';

function footer(v, label, fn, id = label) {
  v.end();
  v.button({ label, id, kind: 'main', fn }, v.pad, v.limit + 5, v.span, 48);
}
function plan(v, a) {
  const { p } = a;
  v.head('学习计划');
  v.begin(false, 64);
  v.action('学习用途', () => a.go('purpose'), 'plain');
  const [title, copy] = plans[p.plan];
  v.spoken =
    [
      title,
      '每天新学 ' + p.goal + ' 词',
      p.reviewLimit ? '每天最多复习 ' + p.reviewLimit + ' 词' : '每天复习不限量',
      '新学独立答对 ' + p.learnHits + ' 次',
      '每轮复习独立答对 ' + p.reviewHits + ' 次',
    ].join('，') +
    '。' +
    copy;
  v.paper(v.pad, v.y, v.span, 110);
  v.stamp(2, v.pad + 32, v.y + 29, 40);
  v.text(title, v.pad + 59, v.y + 28, 17, v.c.ink, 750, 'left', v.span - 102);
  v.icon(a.choosingPlan ? 'up' : 'down', v.w - v.pad - 23, v.y + 28, 18);
  v.hit('选择复习方法', v.pad, v.y, v.span, 52, () => {
    a.choosingPlan = !a.choosingPlan;
    a.paint();
  });
  const top = v.y;
  v.y += 52;
  v.paragraph(copy, { size: 13, inset: 15, after: 0 });
  v.y = Math.max(v.y, top + 120);
  if (a.choosingPlan) {
    v.grid(
      Object.entries(plans).map(([key, [label]]) => ({
        label,
        kind: key === p.plan ? 'yes' : '',
        fn: () => {
          a.choosingPlan = false;
          a.change('plan', key);
        },
      })),
      1,
      46,
      8,
    );
    v.paragraph('保留现有进度，下次达到次数时使用新间隔。', { size: 13 });
  }
  const choose = (nums, key, cols) =>
    v.grid(
      nums.map((n) => ({
        id: (key === 'goal' ? '' : '复习上限 ') + (n ? n + ' 词' : '不限'),
        label: n ? n + ' 词' : '不限',
        kind: p[key] === n ? 'yes' : '',
        fn: () => a.change(key, n),
      })),
      cols,
      46,
      8,
    );
  v.sub('每天新学');
  choose([5, 10, 20, 30, 50, 100], 'goal', 3);
  v.sub('每日复习上限');
  choose([20, 40, 80, 0], 'reviewLimit', v.span < 320 ? 2 : 4);
  v.sub('每个词要独立答对几次');
  v.paper(v.pad, v.y, v.span, 112);
  for (const [key, name] of [
    ['learnHits', '新学'],
    ['reviewHits', '复习'],
  ]) {
    const x = v.w - v.pad,
      y = v.y + 6;
    v.text(name, v.pad + 16, y + 22, 16, v.c.ink, 700);
    for (const delta of [-1, 1]) {
      const next = p[key] + delta;
      v.button(
        {
          id: (delta < 0 ? '减少' : '增加') + name + '次数',
          symbol: delta < 0 ? 'minus' : 'plus',
          size: 17,
          kind: 'plain',
          color: next < 2 || next > 5 ? v.c.line : v.c.main,
          fn: next >= 2 && next <= 5 ? () => a.change(key, next) : null,
        },
        x + (delta < 0 ? -160 : -51),
        y,
        44,
        44,
      );
    }
    v.text(p[key] + ' 次', x - 83, y + 22, 17, v.c.ink, 750, 'center');
    v.y += 56;
    if (key === 'learnHits') v.rect(v.pad + 16, v.y, v.span - 32, 1, v.c.line, 0);
  }
  v.y += 16;
  v.paragraph('答错、忘了或看过提示，会重新累计本轮次数。先复习，再学新词。', { size: 14 });
  v.paragraph('计划保存在本机。已答对的次数会保留，下次答对时按新目标计算。', { size: 13 });
  footer(v, '查看学习日历', () => a.calendar());
}
function month(day, delta = 0) {
  const d = new Date(day * dayMs);
  return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + delta, 1) / dayMs;
}
function monthGrid(v, a, selected, today) {
  const first = month(selected),
    last = month(first, 1) - 1;
  const begin = (new Date(first * dayMs).getUTCDay() + 6) % 7;
  const end = last - first;
  const rows = Math.ceil((begin + end + 1) / 7);
  const days = windowFor(a, first, last);
  const { c } = v,
    w = Math.min(v.w - 6, Math.max(316, v.span)),
    x = (v.w - w) / 2,
    y = v.y;
  const cw = Math.min((w - 6) / 7, 49),
    ch = 46;
  const left = (v.w - cw * 7) / 2;
  const height = 89 + rows * ch + 34;
  const date = new Date(first * dayMs);
  v.paper(x, y, w, height);
  for (const delta of [-1, 1]) {
    const d = month(first, delta);
    const possible = d >= month(today, -12) && d <= month(today, 12);
    v.button(
      {
        id: delta < 0 ? '上个月' : '下个月',
        symbol: delta < 0 ? 'back' : 'next',
        size: 18,
        kind: 'plain',
        color: possible ? c.ink : c.line,
        fn: possible ? () => choose(d === month(today) ? today : d) : null,
      },
      delta < 0 ? x + 8 : x + w - 52,
      y + 6,
      44,
      44,
    );
  }
  v.text(
    date.getUTCFullYear() + ' 年 ' + (date.getUTCMonth() + 1) + ' 月',
    v.w / 2,
    y + 28,
    18,
    c.ink,
    750,
    'center',
    w - 110,
  );
  for (let i = 0; i < 7; i++)
    v.text('一二三四五六日'[i], left + (i + 0.5) * cw, y + 65, 13, c.soft, 600, 'center');
  function choose(day) {
    a.selectedDay = day;
    a.calendarOffset = 0;
    a.paint();
  }
  for (let i = 0; i <= end; i++) {
    const d = first + i,
      cell = days.get(d),
      active = selected === d;
    const xx = left + ((begin + i) % 7) * cw,
      yy = y + 82 + Math.floor((begin + i) / 7) * ch;
    if (active || today === d)
      v.rect(
        xx + 2,
        yy + 1,
        cw - 4,
        ch - 2,
        active ? c.main : c.light,
        13,
        active ? c.main : c.gold,
      );
    const hasNew = !!cell?.learn || cell?.later.some((t) => !t.stage),
      hasReview = !!cell?.review || cell?.later.some((t) => t.stage > 0);
    const color = active ? '#fffef6' : d < today && !cell?.done.length ? c.soft : c.ink;
    v.text(
      String(i + 1),
      xx + cw / 2,
      yy + 17,
      16,
      color,
      active || today === d ? 800 : 600,
      'center',
    );
    const marks = [];
    if (hasNew) marks.push('learn');
    if (hasReview) marks.push('review');
    if (cell?.done.length) marks.push('done');
    if (cell?.started.length) marks.push('partial');
    marks.forEach((m, k) => {
      const cx = xx + cw / 2 + 10 * (k - (marks.length - 1) / 2),
        cy = yy + 34;
      if (m === 'done') v.icon('check', cx, cy, 11, active ? '#fff' : c.ink);
      else if (m === 'partial') v.rect(cx - 3, cy - 3, 6, 6, c.sheet, 3, c.gold);
      else
        v.rect(
          cx - 3,
          cy - 3,
          6,
          6,
          m === 'learn' ? (active ? '#ffd292' : c.gold) : active ? '#90f3d4' : c.main,
          3,
        );
    });
    v.hit('日期 ' + dayKey(d), xx, yy, cw, ch, () => choose(d));
  }
  const legends = [
    ['新学', c.gold],
    ['复习', c.main],
    ['完成', c.ink],
    ['未完', c.gold],
  ];
  legends.forEach(([name, color], i) => {
    const cx = x + ((i + 0.5) * w) / 4 - 18,
      cy = y + height - 19;
    if (i === 2) v.icon('check', cx, cy, 13, color);
    else v.rect(cx - 3, cy - 3, 7, 7, i === 3 ? c.sheet : color, 4, i === 3 ? color : null);
    v.text(name, cx + 9, cy, 12, c.soft, 600);
  });
  v.y = y + height + 10;
  return days.get(selected);
}
function calendar(v, a) {
  const today = studyDay(a.clock()),
    selected = a.selectedDay ?? today;
  v.head('学习日历', '调整计划', () => a.go('plan'));
  v.begin(false, 64);
  v.paragraph(a.p.purpose === 'course' ? '日常跟课 · 仅当前词库' : '每日计划 · 复习包含其他词库');
  const b = monthGrid(v, a, selected, today);
  const past = selected < today;
  const name = (selected === today ? '今天 · ' : '') + dateLabel(selected);
  v.sub(name, today !== selected ? '回到今天' : '', () => {
    a.selectedDay = today;
    a.calendarOffset = 0;
    a.paint();
  });
  const tasks = b?.tasks || [],
    done = b?.done || [],
    started = b?.started || [];
  const caption = past
    ? '已完成 ' + done.length + ' 词　未完成 ' + started.length + ' 词'
    : (selected > today ? '预计 ' : '') +
      '复习 ' +
      (b?.review || 0) +
      '　新学 ' +
      (b?.learn || 0) +
      (done.length ? '　已完成 ' + done.length : '');
  v.paragraph(caption, { size: 15, color: v.c.ink, bold: 650, after: 12 });
  if (b?.backlog)
    v.paragraph('还有 ' + b.backlog + ' 个词按复习上限顺延，新词会等你复习完。', { size: 13 });
  if (b?.waiting)
    v.paragraph('还有 ' + b.waiting + ' 个词，今天 ' + dueTime(b.later[0].at) + ' 起可以再练。', {
      size: 13,
    });
  const entries = [...tasks, ...(b?.later || []), ...started, ...done],
    offset = Math.min(a.calendarOffset || 0, Math.max(0, Math.ceil(entries.length / 8) - 1) * 8);
  const visible = entries.slice(offset, offset + 8);
  v.spoken = name + '。' + caption + '。';
  if (visible.length) {
    v.paper(v.pad, v.y, v.span, visible.length * 58 + 4);
    v.y += 2;
    for (const [i, item] of visible.entries()) {
      const { entry, stage } = item;
      const label = item.done ? '完成' : past ? '未完成' : stage ? '复习' : '新学';
      const count =
        item.done || past ? item.hits + ' 次' : item.hits + '/' + targetHits(a.p, stage, item.hits);
      const tag =
        selected === today && item.at > a.clock()
          ? dueTime(item.at) + ' 再练'
          : (!past && item.due < selected ? '补学' : label) + ' · ' + count;
      v.spoken += titleOf(entry) + '，' + tag + '。';
      const width = v.span - 146;
      v.text(titleOf(entry), v.pad + 14, v.y + 18, 16, v.c.ink, 750, 'left', width);
      v.text(entry.meaning, v.pad + 14, v.y + 40, 12, v.c.soft, 500, 'left', width);
      v.text(
        tag,
        v.w - v.pad - 33,
        v.y + 28,
        13,
        item.done ? v.c.main : v.c.soft,
        600,
        'right',
        111,
      );
      v.icon('next', v.w - v.pad - 18, v.y + 28, 15, v.c.soft);
      v.hit('安排 ' + titleOf(entry), v.pad, v.y, v.span, 58, () => a.scheduleWord(entry));
      v.y += 58;
      if (i < visible.length - 1) v.rect(v.pad + 14, v.y, v.span - 28, 1, v.c.line, 0);
    }
    v.y += 14;
    if (entries.length > 8) {
      const turn = (n) => {
        a.calendarOffset = offset + n;
        a.paint();
      };
      v.grid(
        [
          { label: '上一页', symbol: 'back', fn: offset ? () => turn(-8) : null },
          { label: offset / 8 + 1 + ' / ' + Math.ceil(entries.length / 8), kind: 'plain' },
          {
            label: '下一页',
            symbol: 'next',
            fn: offset + 8 < entries.length ? () => turn(8) : null,
          },
        ],
        3,
        44,
      );
    }
    v.paragraph('点词看复习日期。以北京时间为准，后续日期会随实际学习进度调整。', { size: 13 });
  } else
    v.notice(
      past ? '这一天没有学习记录。' : '这一天没有安排。可以更换词库，或选择喜欢的练习方式。',
      8,
    );
  let label, act;
  if (today !== selected) {
    label = '查看今天的任务';
    act = () => {
      a.selectedDay = today;
      a.calendarOffset = 0;
      a.scroll = 0;
      a.paint();
    };
  } else if (tasks.length) {
    label = a.canResume && a.run.daily ? '继续今日学习' : '开始今日学习';
    act = () => a.startDay();
  } else {
    label = '自由练习';
    act = () => a.tab('learn');
  }
  footer(v, label, act);
}
function timeline(v, a) {
  const e = a.scheduledWord,
    now = studyDay(a.clock()),
    c = v.c;
  v.head('复习安排');
  v.begin(false, 64);
  const { past, dates, deferred } = forWord(a, e);
  v.paper(v.pad, v.y, v.span, 135);
  v.text(titleOf(e), v.w / 2, v.y + 36, 31, c.ink, 800, 'center', v.span - 36, true);
  const audio = recording(e);
  v.text(
    e.phonetic ? '/' + shortPhone(e.phonetic) + '/' : '暂无音标',
    v.w / 2 - (audio ? 16 : 0),
    v.y + 76,
    16,
    c.soft,
    550,
    'center',
    v.span - 100,
  );
  if (audio)
    v.button(
      {
        id: '播放读音',
        symbol: a.speaking === e.word ? 'pause' : 'audio',
        kind: 'plain',
        fn: () => a.speak(e),
      },
      v.w - v.pad - 56,
      v.y + 54,
      44,
      44,
    );
  v.text(e.meaning, v.w / 2, v.y + 109, 16, c.ink, 650, 'center', v.span - 28);
  v.y += 146;
  v.sub('学习轨迹');
  const history = past.filter(
    (row) => row.date !== now || row.done || !dates.some((t) => t.date === now),
  );
  const nodes = [...history.slice(-3), ...dates];
  v.spoken = titleOf(e) + '，' + e.meaning + '。复习安排。';
  const next = dates[0];
  if (next && next.due < next.date) {
    const reason = next.hits
      ? dateLabel(next.due) + '还没练完'
      : '原定 ' + dateLabel(next.due) + (next.stage ? '复习' : '学习');
    const shift =
      reason +
      '，' +
      (next.date === now ? '今天接着练。' : '已顺延到 ' + dateLabel(next.date) + '。');
    v.paragraph(shift, { size: 14, color: c.accent, after: 10 });
    v.spoken += shift;
  }
  if (deferred || !nodes.length) {
    const reason = deferred
      ? '按当前的学习量，未来一年暂时排不到这个词。可调整计划，或先单独练习。'
      : '还未加入当前计划。先选入词库，或练习一次这个词。';
    v.notice(reason);
    v.spoken += reason;
  }
  if (nodes.length) {
    const h = 52;
    v.paper(v.pad, v.y, v.span, nodes.length * h + 14);
    v.y += 7;
    nodes.forEach((row, i) => {
      const x = v.pad + 22,
        y = v.y + h / 2;
      const active = row.date === now,
        done = row.done;
      const stage = row.stage ? '复习 ' + row.stage : '初学';
      const suffix = done
        ? '完成'
        : row.attempts
          ? '未完成'
          : active
            ? row.at > a.clock()
              ? dueTime(row.at)
              : row.hits + '/' + targetHits(a.p, row.stage, row.hits)
            : '预计';
      const status = stage + ' · ' + suffix;
      if (i !== nodes.length - 1) v.rect(x - 1, y, 2, h, c.line, 1);
      v.rect(
        x - 8,
        y - 8,
        16,
        16,
        done ? c.main : active ? c.gold : c.sheet,
        8,
        active ? c.gold : c.main,
      );
      if (done) v.icon('check', x, y, 11, '#fff');
      const date = active ? '今天' : dayKey(row.date).replaceAll('-', '.');
      v.spoken += (active ? '今天' : dateLabel(row.date)) + '，' + status + '。';
      v.text(
        date,
        x + 18,
        y,
        15,
        active ? c.accent : c.ink,
        active ? 750 : 650,
        'left',
        v.span - 179,
      );
      v.text(status, v.w - v.pad - 14, y, 14, c.soft, 600, 'right', 118);
      v.y += h;
    });
    v.y += 20;
  }
  v.paragraph('这是按时完成练习的预计日期。忘了、漏学或没练够次数，后续日期会自动调整。', {
    size: 13,
  });
  if (past.length > 3)
    v.paragraph('显示最近的学习记录。共练习 ' + a.records[e.word].attempts + ' 次。');
  footer(v, '查看单词', () =>
    ['detail', 'catch', 'practice'].includes(a.stack.at(-1)?.page) ? a.back() : a.detail(e),
  );
}
export function drawCalendar(v, a) {
  if (a.page === 'plan') return plan(v, a);
  if (a.page === 'calendar') return calendar(v, a);
  if (a.page === 'timeline') return timeline(v, a);
  return false;
}
