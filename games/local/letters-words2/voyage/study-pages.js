import {
  modes,
  listening,
  spelling,
  isBoard,
  chapters,
  questionText,
  labelFor,
  keyFor,
} from './lesson.js';
import { titleOf, starter } from './lexicon.js';
import { ratingText } from './progress.js';
import { formLabels } from './verbs.js';
import { recording } from './audio.js';
import { alternateSpelling } from './spellings.js';
import {
  drawWordCard,
  drawCatch,
  continueSurface,
  explain,
  phone,
  playControl,
} from './word-card.js';
import { todayPlan, studyDay, wordStatus } from './memory-plan.js';
import * as tiles from './tiles.js';

function card(v, a, entry, label, detail, readable = false, front = false) {
  const c = v.c,
    w = v.span,
    x = v.pad,
    y = v.y;
  const serif = /^[A-Za-z].*/.test(label) && label.length < 20;
  const size = serif
    ? Math.min(40, Math.floor(((w - 26) / Math.max(1, label.length)) * 1.6))
    : label.length <= 12
      ? 26
      : 18;
  const lines = v.lines(label, w - 32, size, 700);
  const extras = detail ? v.lines(detail, w - 26, 16) : [];
  // Short pronunciations and both listening speeds fit on the same line.
  // Keep the full text width for multi-line IPA and long expressions.
  const center = v.w / 2;
  const inline = readable && extras.length === 1 && v.measure(detail) + 120 <= w - 24;
  const detailWidth = inline ? v.measure(detail) : 0;
  const shelf = readable ? 48 : 0;
  const content = lines.length * (size + 10) + (inline ? 0 : extras.length * 24) + shelf;
  const art =
    front && !a.p.quiet ? Math.min(140, Math.round(w * 0.4), Math.floor((v.limit - y) / 3)) : 0;
  const height = Math.max(
    front ? (v.compact ? 152 : 200) : v.compact ? 92 : 125,
    content + (readable ? 26 : 38),
  );
  v.paper(x, y, w, height + art, c.sheet, 18);
  if (art > 0) {
    v.artBox(x, y, w, art + 14, undefined, 18);
    v.rect(x + 1, y + art, w - 2, 16, c.sheet, 0);
  }
  const mid = y + art + (height - content) / 2;
  lines.forEach((line, i) =>
    v.text(line, v.w / 2, mid + (size + 10) * (i + 0.5), size, c.ink, 700, 'center', w - 32, serif),
  );
  if (readable) {
    const left = center + (inline ? (detailWidth + 12) / 2 : 0) - 50;
    const by = mid + content - 44;
    if (inline) v.text(detail, left - 12, by + 22, 16, c.soft, 500, 'right');
    playControl(v, a, entry, left, by);
    v.rect(left + 48, by + 2, 56, 40, c.light, 20);
    v.button(
      { id: '慢速播放', label: '慢速', kind: 'plain', size: 14, fn: () => a.speak(entry, true) },
      left + 48,
      by,
      56,
      44,
    );
  }
  if (!inline)
    extras.forEach((line, i) =>
      v.text(
        line,
        v.w / 2,
        mid + (size + 10) * lines.length + 17 + i * 24,
        16,
        c.soft,
        500,
        'center',
        w - 24,
      ),
    );
  v.y += height + art + 14;
}
function choices(v, a, s, e) {
  const c = v.c;
  const labels = s.choices.map((item) => labelFor(s.type, item));
  for (const [i, t] of labels.entries()) {
    const lines = v.lines(t, v.span - 65, 16, 600);
    const h = Math.max(v.compact ? 49 : 60, lines.length * 23 + 22),
      y = v.y;
    v.paper(v.pad, y, v.span, h);
    v.rect(v.pad + 12, y + h / 2 - 15, 30, 30, c.light, 10);
    v.text('ABCD'[i], v.pad + 27, y + h / 2, 16, c.ink, 800, 'center');
    lines.forEach((l, j) =>
      v.text(l, v.pad + 53, y + h / 2 + (j - (lines.length - 1) / 2) * 23, 16, c.ink, 600),
    );
    v.hit('ABCD'[i] + ' ' + t, v.pad, y, v.span, h, () => a.submit(i), { choice: i });
    v.y += h + (v.compact ? 9 : 12);
  }
}
// Use the drawable height after capsule and safe-area insets, not screen height.
const tightKeyboard = (v, s) =>
  !s.result && spelling.includes(s.type) && v.h - v.top - v.bottom < 550;
function keyboard(v, a, s, e) {
  const answer = keyFor(s, e);
  const other = s.type === 'dictate' && !s.online && !s.duel ? alternateSpelling(answer) : '';
  const forms = answer + (other || '').toLowerCase();
  const extra = [...new Set(forms.split('').filter((ch) => !/[a-z]/.test(ch)))];
  const keys = [...'abcdefghijklmnopqrstuvwxyz', ...extra];
  const y = v.y,
    tight = tightKeyboard(v, s),
    height = tight ? 44 : 50;
  v.paper(v.pad, y, v.span, height, v.c.light, 13);
  const typed = s.input || '输入英文';
  v.text(
    typed,
    v.w / 2,
    y + height / 2,
    19,
    s.input ? v.c.ink : v.c.soft,
    650,
    'center',
    v.span - 18,
  );
  v.hit('使用系统键盘', v.pad, y, v.span, height, () =>
    a.input(
      '输入拼写',
      s.input,
      (t) => {
        s.input = t.toLowerCase();
        a.save();
      },
      100,
    ),
  );
  v.y += height + (tight ? 5 : 9);
  v.grid(
    keys.map((ch) => ({
      label: ch === ' ' ? '空格' : ch.toUpperCase(),
      id: '输入 ' + ch,
      fn: () => a.enter(ch),
      size: 17,
    })),
    Math.min(7, Math.floor((v.span + 5) / 49)),
    44,
    tight ? 4 : 5,
  );
  if (s.hint)
    v.notice(
      '答案以 ' +
        answer.slice(0, Math.max(1, Math.min(answer.length, s.input.length + 1))) +
        ' 开头 · 本题按辅助记忆',
    );
}
function pair(v, a, s) {
  const state = s.pairs;
  v.paragraph('点选一对中英文 · 配对 ' + state.done.length + ' / ' + state.left.length, {
    center: true,
  });
  const width = (v.span - 10) / 2,
    c = v.c;
  for (let i = 0; i < state.left.length; i++) {
    const labels = [state.left[i], state.right[i]].map((index, j) => {
      const e = a.bag[s.order[s.batchStart + index]];
      return { index, lines: v.lines(j ? e.meaning : titleOf(e), width - 22, 15, 650) };
    });
    const h = Math.max(72, Math.max(...labels.map((item) => item.lines.length)) * 21 + 28);
    labels.forEach(({ index, lines }, j) => {
      const side = j ? 'b' : 'a',
        done = state.done.includes(index),
        selected = state[side] === index;
      const x = v.pad + j * (width + 10),
        y = v.y;
      v.paper(
        x,
        y,
        width,
        h,
        done ? c.shade : selected ? c.light : c.sheet,
        14,
        selected ? c.main : c.line,
      );
      if (done) v.text('✓', x + width / 2, y + h / 2, 23, c.soft, 700, 'center');
      else {
        lines.forEach((l, k) =>
          v.text(
            l,
            x + width / 2,
            y + h / 2 + (k - (lines.length - 1) / 2) * 21,
            15,
            c.ink,
            650,
            'center',
            width - 18,
          ),
        );
        if (selected) v.text('✓', x + width - 12, y + 12, 12, c.main, 700, 'center');
        v.hit(
          (j ? '释义 ' : '英文 ') + lines.join(''),
          x,
          y,
          width,
          h,
          () => a.submit({ side, i: index }),
          { pair: side, index },
        );
      }
    });
    v.y += h + 10;
  }
}
function board(v, a, s) {
  const b = s.board,
    c = v.c,
    w = v.span;
  const current = b.entries[b.target];
  if (b.ordered)
    v.paragraph(current.meaning + '  ·  ' + current.word.replace(/\s/g, '').length + ' 格', {
      center: true,
      size: 17,
      color: c.ink,
      bold: 700,
    });
  else v.paragraph('先按顺序拼词，再点下方对应释义。', { center: true });
  if (!b.draft.length) v.notice('按顺序选字母。点已填的字母可以修改。', 4);
  else
    v.grid(
      tiles.draftSlots(b).map((i, slot) =>
        i === null
          ? { label: '＿', kind: 'yes' }
          : {
              label: b.draft[i].toUpperCase(),
              id: '退回 ' + (slot + 1),
              fn: () => {
                tiles.removeDraft(b, i);
                a.paint();
              },
              kind: 'hot',
            },
      ),
      Math.floor((w + 6) / 50),
      44,
      6,
    );
  if (b.overlap) {
    const scale = w / 354;
    v.rect(v.pad, v.y, w, b.boardHeight * scale, c.light, 17);
    for (const t of b.tiles.filter((t) => !t.removed).sort((a, b) => a.z - b.z)) {
      const x = v.pad + t.x * scale,
        y = v.y + t.y * scale,
        size = scale * t.size;
      const blocked = tiles.isBlocked(t, b.tiles),
        selected = b.selected.includes(t.id);
      v.paper(
        x,
        y,
        size,
        size,
        blocked ? c.shade : selected ? c.peach : c.sheet,
        9,
        selected ? c.accent : c.line,
      );
      v.text(
        t.char.toUpperCase(),
        x + size / 2,
        y + size / 2,
        21,
        blocked ? c.soft : c.ink,
        800,
        'center',
      );
      if (!blocked && !selected)
        v.hit('拾取 ' + t.char + ' ' + t.id, x, y, size, size, () => a.pick(t.char, t.id), {
          tile: t.id,
        });
      if (selected) {
        const at = b.selected.indexOf(t.id);
        v.text(
          tiles.draftSlots(b).indexOf(at) + 1,
          x + size - 9,
          y + 10,
          12,
          c.accent,
          700,
          'center',
        );
        v.hit('放回 ' + t.char + ' ' + t.id, x, y, size, size, () => {
          tiles.removeDraft(b, at);
          a.paint();
        });
      }
    }
    v.y += b.boardHeight * scale + 6;
  } else {
    const keys = [...b.remaining.keys()].sort().filter((k) => b.remaining.get(k) > 0);
    v.grid(
      keys.map((ch) => {
        const n = tiles.available(b, ch);
        return {
          label: ch.toUpperCase() + '·' + n,
          id: '拾取 ' + ch,
          fn: n ? () => a.pick(ch) : null,
        };
      }),
      5,
      47,
      6,
    );
  }
  if (!b.ordered) {
    const options = b.entries
      .map((e, i) =>
        b.completed.has(i)
          ? null
          : { label: e.meaning, id: '匹配 ' + e.meaning, fn: () => a.submit(i) },
      )
      .filter(Boolean);
    options.forEach((o) => {
      const lines = v.lines(o.label, w - 26, 14);
      const h = Math.max(48, lines.length * 20 + 18);
      v.paper(v.pad, v.y, w, h);
      lines.forEach((line, i) =>
        v.text(
          line,
          v.w / 2,
          v.y + h / 2 + (i - (lines.length - 1) / 2) * 20,
          14,
          c.ink,
          600,
          'center',
          w - 20,
        ),
      );
      v.hit(o.id, v.pad, v.y, w, h, o.fn);
      v.y += h + 9;
    });
  }
}
function fixedTools(v, a, s) {
  if (s.result) return;
  if (spelling.includes(s.type)) {
    const helpers = [
      { label: '撤回', symbol: 'remove', fn: () => a.enter('undo') },
      { label: '清空', symbol: 'clear', fn: () => a.enter('clear') },
    ];
    if (!s.online) helpers.push({ label: '提示', symbol: 'hint', fn: () => a.help() });
    const forget = !s.online && !s.duel;
    if (forget && s.input) helpers.push({ label: '忘了', fn: () => a.submit('') });
    helpers.push(
      s.input
        ? { label: '检查拼写', symbol: 'check', kind: 'main', fn: () => a.enter('submit') }
        : { label: forget ? '忘了' : '跳过', kind: 'main', fn: () => a.enter('submit') },
    );
    const w = (v.span + 6) / helpers.length;
    helpers.forEach((item, i) => v.button(item, v.pad + i * w, v.limit + 5, w - 6, 48));
  } else if (s.board) {
    const b = s.board;
    const buttons = [
      {
        label: '撤回',
        symbol: 'remove',
        fn: () => {
          tiles.undo(b);
          a.paint();
        },
      },
      {
        label: '清空',
        symbol: 'clear',
        fn: () => {
          tiles.clearDraft(b);
          a.paint();
        },
      },
    ];
    if (b.ordered) buttons.push({ label: '提示', symbol: 'hint', fn: () => a.help() });
    if (b.overlap)
      buttons.push({
        label: '重排',
        symbol: 'shuffle',
        fn: () => {
          tiles.reshuffle(b);
          s.assisted = true;
          a.scroll = 0;
          a.paint();
        },
      });
    if (!s.online && !s.duel)
      buttons.push({ label: '忘了', kind: 'main', fn: () => a.submit('skip') });
    const w = (v.span - 8 * (buttons.length - 1)) / buttons.length;
    buttons.forEach((o, i) => v.button(o, v.pad + i * (w + 8), v.limit + 5, w, 46));
  }
}
function review(v, a, s) {
  const { entry: e, rating, repeat, typed, selected } = s.result,
    c = v.c;
  const ok = rating >= 2;
  let copy = ok
    ? '答对了'
    : rating === 1
      ? '再巩固一下'
      : s.daily
        ? '稍后再练一次'
        : '已加入错词本';
  if (s.type === 'cards') copy = ratingText[rating];
  if (s.result.forgot) copy = '一起记住它';
  if (repeat) copy = '这组没有配对，再试一次';
  else if (s.result.spelled) copy = ok ? '拼写正确' : '完成拼写，稍后再巩固';
  else if (s.result.matched) copy = ok ? '配对完成' : '已经改对，稍后再巩固';
  if (s.duel)
    copy = '你 ' + s.duel.a + '  :  ' + s.duel.b + ' ' + (s.duel.kind === 'pass' ? '乙方' : '对手');
  v.rect(v.pad, v.y, v.span, 46, ok ? c.light : c.peach, 14);
  v.text(
    (ok ? '✓ ' : '↻ ') + copy,
    v.w / 2,
    v.y + 23,
    16,
    ok ? c.ink : c.accent,
    700,
    'center',
    v.span - 24,
  );
  v.y += 58;
  if (s.result.alternative)
    v.paragraph('另一种正确拼写 · ' + s.result.alternative, { color: c.ink, center: true });
  else if (!ok && typed) v.paragraph('你的拼写 · ' + typed, { color: c.bad, center: true });
  if (!ok && selected && !s.duel)
    v.paragraph(
      '你选了 · ' +
        labelFor(
          s.type,
          s.choices.find((e) => e.word === selected),
        ),
      { color: c.bad, center: true },
    );
  if (s.type === 'forms')
    v.paragraph(formLabels[s.form] + '  ' + keyFor(s, e), {
      size: 22,
      color: c.ink,
      bold: 750,
      center: true,
    });
  if (repeat && s.result.confusion)
    v.paragraph('刚才选中了 ' + s.result.confusion + ' 的意思', { center: true });
  drawWordCard(v, a, e, { personal: !s.duel && !s.preview, picture: !!s.board });
  if (s.duel)
    v.paragraph(
      '甲方' +
        (s.duel.first ? '正确' : '失误') +
        '   ·   ' +
        (s.duel.kind === 'pass' ? '乙方' : '对手') +
        (s.duel.second ? '正确' : '失误'),
      { center: true },
    );
}
function question(v, a, s) {
  const e = a.current,
    c = v.c;
  if (s.result) return review(v, a, s);
  if (s.type === 'pair') return pair(v, a, s);
  if (s.board) return board(v, a, s);
  if (s.duel)
    v.paragraph(
      (s.duel.kind === 'pass' ? (s.duel.turn ? '乙方' : '甲方') + '作答' : '人机练习') +
        '   ·   ' +
        s.duel.a +
        ' : ' +
        s.duel.b,
      { center: true },
    );
  if (listening.includes(s.type)) {
    const compact = v.compact && s.type === 'dictate';
    const play = {
      id: '播放读音',
      label: a.speaking ? '正在播放' : '播放读音',
      symbol: 'audio',
      size: compact ? 25 : 30,
      kind: a.speaking ? 'main' : 'yes',
      fn: () => a.speak(e),
    };
    const controls = [
      { id: '慢速播放', label: '慢速', fn: () => a.speak(e, true) },
      {
        id: '改为文字题',
        label: compact ? '换文字题' : '改为文字题',
        fn: () => {
          s.type = s.type === 'meaning' ? 'en' : s.type === 'listen' ? 'zh' : 'spell';
          s.assisted = true;
          a.host.sound.stop();
          a.save();
          a.paint();
        },
      },
    ];
    const tight = tightKeyboard(v, s);
    if (compact) v.grid([play, ...controls], 3, tight ? 44 : 50, tight ? 6 : 7);
    else {
      v.grid([play, ...controls], 3, 56);
    }
    if (s.meaningClue)
      v.paragraph('辨义提示 · ' + e.meaning, { color: c.ink, after: tight ? 4 : 10 });
    if (a.speechError) v.paragraph('加载失败 · 可切换文字题继续本组', { color: c.bad });
  } else if (tightKeyboard(v, s)) {
    const detail = s.type === 'forms' || s.type === 'gap';
    v.paragraph(questionText(s, e), {
      center: true,
      size: 21,
      bold: 700,
      color: c.ink,
      after: detail ? 2 : 8,
    });
    if (detail) v.paragraph(e.meaning, { center: true, after: 6 });
  } else {
    card(
      v,
      a,
      e,
      questionText(s, e),
      s.type === 'en' || (s.type === 'cards' && !s.reverse)
        ? phone(e)
        : ['gap', 'cloze', 'forms'].includes(s.type)
          ? e.meaning
          : '',
      ((s.type === 'en' && !s.duel) || (s.type === 'cards' && (!s.reverse || s.flipped))) &&
        !!recording(e),
      s.type === 'cards' && !s.flipped,
    );
  }
  if (s.type === 'cards') {
    if (!s.flipped) return;
    v.paragraph(s.reverse ? titleOf(e) + '  ' + phone(e) : e.meaning, {
      size: 20,
      color: c.ink,
      bold: 750,
      center: true,
    });
    explain(v, a, e);
    v.sub('回想起来了吗？');
    v.grid(
      ratingText.map((label, i) => ({
        label,
        fn: () => a.submit(i),
        kind: i >= 2 ? 'main' : 'hot',
      })),
      2,
      49,
    );
  } else if (spelling.includes(s.type)) keyboard(v, a, s, e);
  else {
    choices(v, a, s, e);
    if (!s.online && !s.duel) v.action('忘了', () => a.submit('skip'), 'plain');
  }
}

// A quiet route fills leftover space on tall screens. Never displace an answer.
function wake(v, a, s) {
  const room = v.limit - v.y;
  if (room < 125 || a.p.quiet || s.duel) return;
  const x = v.pad,
    y = v.limit - Math.min(116, room * 0.7),
    w = v.span,
    c = v.c;
  const ratio = s.done / s.total;
  const point = (t) => [x + 17 + (w - 60) * t, y + 16 + Math.sin(t * 8 + 1) * 10];
  const color = c.main;
  const g = v.ctx;
  g.save();
  for (let row = 0; row < 3; row++) {
    g.globalAlpha = 0.09 - row * 0.018;
    g.fillStyle = color;
    g.beginPath();
    for (let i = 0; i <= 60; i++) {
      const dx = x + (w * i) / 60,
        dy = y + 29 + 9 * row + Math.cos(i * 0.29 + row) * 5;
      if (i) g.lineTo(dx, dy);
      else g.moveTo(dx, dy);
    }
    for (let i = 60; i >= 0; i--)
      g.lineTo(x + (w * i) / 60, y + 35 + 9 * row + Math.cos(i * 0.29 + row) * 5);
    g.closePath();
    g.fill();
  }
  g.globalAlpha = 0.5;
  for (let i = 0; i < 36; i++) {
    const [dx, dy] = point(i / 35);
    v.rect(dx, dy, 3.3, 3.3, i / 35 <= ratio ? color : c.soft, 2);
  }
  g.restore();
  const [dx, dy] = point(ratio);
  v.stamp(14, x + w - 22, y + 15, 41);
  v.stamp(8, dx, dy - 14, 54);
  if (y + 85 < v.limit)
    v.text(
      s.name + '   ·   ' + s.done + ' / ' + s.total + (s.daily ? ' 次' : ' 词'),
      v.w / 2,
      y + 78,
      13,
      c.soft,
      550,
      'center',
      v.span - 18,
    );
}

function demo(v, a, mode) {
  const prompt =
    {
      cards: a.p.reverse ? ['风筝', 'kite'] : ['kite', '风筝'],
      en: ['kite', '风筝'],
      zh: ['风筝', 'kite'],
      mix: ['风筝', 'kite'],
      spell: ['风筝', 'k i t e'],
      listen: ['听到读音', 'kite'],
      meaning: ['听到读音', '风筝'],
      dictate: ['听到读音', 'k i t e'],
      pair: ['kite', '风筝'],
      cloze: ['fly a ___  风筝', 'kite'],
      gap: ['k _ t _', 'i  e'],
      soundmark: ['/kaɪt/', 'kite'],
      forms: ['go', ['went', 'gone', 'going', 'goes'][a.p.formChoice ?? 0]],
    }[mode] || (['loose', 'free'].includes(mode) ? ['c + a + t', '猫'] : ['猫', 'c → a → t']);
  const c = v.c,
    x = v.pad,
    y = v.y,
    w = v.span;
  const t = a.motion ? Math.min(Math.max((a.clock() - a.demoStart) / 900, 0), 1) : 1;
  v.showDemo = t < 1;
  v.paper(x, y, w, 84, c.sheet);
  v.text(
    '示范' + (mode === 'forms' ? ' · ' + formLabels[a.p.formChoice ?? 0] : ''),
    x + 15,
    y + 18,
    12,
    c.soft,
    600,
  );
  v.text(prompt[0], x + w * 0.24, y + 51, 18, c.ink, 700, 'center', w * 0.43);
  v.text('→', x + w * (0.46 + 0.04 * t), y + 51, 19, c.soft, 700, 'center');
  const g = v.ctx;
  g.save();
  g.globalAlpha *= Math.min(1, Math.max(0.1, 2 * t - 0.75));
  v.rect(x + w * 0.57, y + 32, w * 0.38, 38, c.light, 11);
  v.text(prompt[1], x + w * 0.76, y + 51, 17, c.ink, 700, 'center', w * 0.36);
  g.restore();
  v.y += 96;
}

export function drawStudy(v, a) {
  if (a.page === 'catch') return drawCatch(v, a);
  const { p, run: s } = a,
    c = v.c;
  if (a.page === 'radio') {
    const r = a.radio,
      e = r.entry;
    v.head('随身听', '离线缓存', () => a.cache());
    v.begin(false, e ? 64 : 0);
    v.grid(
      [
        {
          label: '全部录音 · ' + r.all.length,
          kind: !r.local ? 'yes' : '',
          fn: () => r.select(false),
        },
        {
          label: '已存 · ' + r.cached.length,
          kind: r.local ? 'yes' : '',
          fn: () => r.select(true),
        },
      ],
      2,
      46,
    );
    v.paragraph(p.source.name + '   ·   ' + (a.deck.length - r.all.length) + ' 词暂无录音', {
      center: true,
    });
    if (!e) {
      v.notice(
        r.all.length
          ? '暂无已存录音，可先下载当前词库读音。'
          : '当前词库没有匹配的录音，试试海风来信或其他词库。',
        5,
      );
      v.action(r.all.length ? '前往缓存' : '选择词库', () =>
        r.all.length ? a.cache() : a.library(),
      );
      v.end();
      return;
    }
    const reveal = !r.mask || r.reveal;
    v.sub(
      r.error
        ? '播放失败，点播放重试'
        : r.finished
          ? '本组听完了'
          : r.rest
            ? '留一点时间，跟着读'
            : r.playing
              ? '正在播放'
              : '听词跟读',
      r.index + 1 + ' / ' + r.queue.length,
    );
    v.rect(v.pad, v.y, v.span, 5, c.line, 3);
    v.rect(v.pad, v.y, Math.max(6, ((r.index + 1) / r.queue.length) * v.span), 5, c.main, 3);
    v.y += 18;
    card(v, a, e, reveal ? titleOf(e) : '听一听', reveal ? phone(e) : '回想单词的拼写和意思');
    if (reveal) v.paragraph(e.meaning, { size: 19, color: c.ink, bold: 700, center: true });
    else
      v.action(
        '揭晓本词',
        () => {
          r.reveal = true;
          a.paint();
        },
        'hot',
      );
    v.grid(
      [
        {
          label: a.records[e.word]?.star ? '已收藏' : '收藏',
          kind: a.records[e.word]?.star ? 'yes' : '',
          icon: 3,
          fn: () => a.star(e),
        },
        {
          label: r.mask ? '显示答案' : '遮住答案',
          fn: () => {
            r.reveal = false;
            r.setting('mask', !r.mask);
          },
        },
      ],
      2,
      46,
    );
    v.sub('跟读设置');
    v.grid(
      [
        {
          label: r.slow ? '慢速' : '原速',
          kind: r.slow ? 'yes' : '',
          fn: () => r.setting('slow', !r.slow),
        },
        { label: '间隔 ' + r.gap + ' 秒', fn: () => r.setting('gap', r.gap === 6 ? 2 : r.gap + 2) },
        {
          label: { none: '顺序播放', one: '单词循环', all: '列表循环' }[r.repeat],
          fn: () => r.setting('repeat', { none: 'one', one: 'all', all: 'none' }[r.repeat]),
        },
      ],
      3,
      48,
      6,
    );
    v.paragraph('每词播完后留出跟读时间。切到后台会暂停，听读不计入答题或复习成绩。');
    v.end();
    v.y = v.limit + 6;
    v.grid(
      [
        { label: '上一个', fn: () => r.skip(-1) },
        {
          label: r.playing ? '暂停' : r.finished ? '再听一遍' : '播放',
          kind: 'main',
          fn: () => {
            if (r.playing) {
              r.pause();
              a.paint();
            } else r.start();
          },
        },
        { label: '下一个', fn: () => r.skip(1) },
      ],
      3,
      50,
      7,
    );
    return;
  }
  if (a.page === 'prepare') {
    const q = a.request,
      [label, icon, description] = modes[q.mode],
      n = a.nextScope.length;
    v.head(label);
    v.begin(false, 64);
    v.notice(description, icon);
    demo(v, a, q.mode);
    v.sub('练习范围', q.deck ? '' : '换词库 ›', () => a.library());
    v.paragraph(q.name || p.source.name, { size: 18, bold: 700, color: c.ink });
    let count = q.all || q.level || p.amount === 'all' ? n : Math.min(n, p.amount);
    if (q.duel) count = Math.min(10, n);
    else if (p.sequence === 'serial' && !q.deck && n === a.deck.length)
      count = Math.min(count, n - p.offset || n);
    v.paragraph('本组 ' + count + ' 词 · 可用 ' + n + ' / ' + a.nextDeck.length + ' 词');
    if (q.reference) {
      const ref = q.reference;
      v.action(
        '切换到' + ref.name + ' · ' + ref.deck.length + ' 词',
        () => {
          a.back();
          a.plan(q.mode, ref);
        },
        'plain',
      );
    }
    if (q.mode === 'forms') {
      v.grid(
        ['混合', '过去式', '过去分词', '现在分词', '三单'].map((label, i) => {
          const value = i ? i - 1 : null;
          return {
            label,
            kind: p.formChoice === value ? 'yes' : '',
            fn: () => a.change('formChoice', value),
          };
        }),
        3,
        44,
        6,
      );
    }
    if (q.mode === 'cards') {
      v.grid(
        ['英文在前', '中文在前'].map((label, i) => ({
          label,
          kind: p.reverse === !!i ? 'yes' : '',
          fn: () => a.change('reverse', !!i),
        })),
        2,
        44,
      );
    }
    if (listening.includes(q.mode)) {
      v.paragraph('仅使用有真人录音的词。部分读音需联网，资源来自 Wikimedia Commons。');
      if (n < a.nextDeck.length)
        v.action(
          '改用 20 个离线入门词',
          () => {
            a.back();
            a.plan(q.mode, { deck: starter, name: '海风来信' });
          },
          'hot',
        );
    }
    if (!q.level && !q.all && !q.duel) v.action('词量与顺序  ›', () => a.go('amount'), 'plain');
    if (q.preview) v.notice('开发试玩，不写入档案，不参加排名。');
    if (q.level && a.club.canRankLevel && !q.preview) {
      v.grid(
        [false, true].map((on) => ({
          label: on ? '在线冲榜' : '本机闯关',
          kind: !!q.online === on ? 'yes' : '',
          fn: () => {
            q.online = on;
            a.paint();
          },
        })),
      );
      if (q.online)
        v.notice('从第一站依次挑战。限用本关题目，禁止提示，暂停期间服务器继续计时。', 10);
    }
    if (!q.preview && a.canResume)
      v.notice('开始新组会替换未完成的「' + modes[a.run.mode][0] + '」。已答词的记录会保留。', 3);
    const canBegin = n && (q.mode !== 'pair' || count >= 2);
    if (q.mode === 'pair' && count < 2) v.notice('配对需要至少两个词，请调整词量或词库。');
    else if (!n) v.notice('暂无可用词条，请换一个词库。');
    if (a.canResume) v.action('继续之前的练习', () => a.resume(), 'plain');
    if (isBoard(q.mode))
      v.notice(
        '点字母填入拼写，点已填的任意字母可退回。顺序模式填满自动检查，自由模式需点中文确认。',
        4,
      );
    else if (q.mode === 'cards') v.notice('先遮住答案回想。忘记会提前复习，熟悉的词会延长间隔。');
    else if (q.duel)
      v.notice(
        q.duel.kind === 'pass'
          ? '甲方作答后将手机交给乙方。双方作答后才揭晓答案。'
          : '比一比谁答对得多。人机和同机练习均不进入正式排行榜。',
        9,
      );
    else if (n < 4 && !spelling.includes(q.mode) && q.mode !== 'pair')
      v.paragraph('可选词较少时，干扰项会从入门词中补充。');
    if (v.limit - v.y > 170 && !p.quiet) {
      const h = Math.min(v.span / 2, v.limit - v.y - 24);
      v.artBox(v.pad, v.limit - h - 14, v.span, h);
    }
    v.end();
    v.button(
      {
        label: canBegin ? (a.canResume && !q.preview ? '替换并开始' : '开始练习') : '换词库',
        fn: canBegin ? () => a.begin() : () => a.library(),
        kind: 'main',
      },
      v.pad,
      v.limit + 5,
      v.span,
      48,
    );
    return;
  }
  if (a.page === 'practice') {
    if (a.introducing) {
      const { initial, intro } = s.daily;
      v.head('认识新词', '跳过预习', () => a.nextIntro(true));
      v.begin(false, 54);
      const under = v.hits.length;
      drawWordCard(v, a, a.current, {
        picture: true,
        caption: '先看一遍  ' + (initial - intro.length + 1) + ' / ' + initial,
      });
      v.end();
      continueSurface(
        v,
        under,
        () => a.nextIntro(),
        '下一张',
        intro.length > 1 ? '轻触下一张' : '轻触开始练习',
      );
      return;
    }
    const title = s.daily ? '今日学习' : modes[s.type][0];
    v.button(
      { label: '暂停', symbol: 'pause', fn: () => a.pause(), kind: 'plain' },
      v.w - v.pad - 42,
      v.top,
      44,
      44,
    );
    v.text(title, v.pad, v.top + 21, 19, c.ink, 750, 'left', v.span - 166);
    v.button(
      {
        label: '本题玩法',
        symbol: 'help',
        fn: () => {
          a.pause();
          a.go('how');
        },
        kind: 'plain',
        size: 20,
      },
      v.w - v.pad - 160,
      v.top,
      44,
      44,
    );
    v.text(s.done + ' / ' + s.total, v.w - v.pad - 55, v.top + 21, 15, c.soft, 650, 'right');
    v.bar(v.pad, v.top + 46, v.span, s.done / s.total);
    const margin = tightKeyboard(v, s) ? 58 : 64;
    v.y += margin;
    const front = !s.result && s.type === 'cards' && !s.flipped;
    const footer = front || s.result || s.board || spelling.includes(s.type) ? margin : 0;
    v.begin(false, footer);
    const under = v.hits.length;
    question(v, a, s);
    wake(v, a, s);
    v.end();
    if (s.result)
      continueSurface(
        v,
        under,
        () => a.next(),
        s.settled ? '查看收获  →' : s.result.repeat ? '重新配对' : '继续  →',
        s.settled ? '轻触查看收获' : s.result.repeat ? '轻触重新配对' : '轻触继续',
      );
    else if (front) {
      const side = s.reverse ? '英文' : '释义';
      continueSurface(
        v,
        under,
        () => {
          s.flipped = true;
          a.scroll = 0;
          a.animate('sail');
          if (s.reverse) a.autoRead();
        },
        '想好了，翻看' + side,
        '轻触翻看' + side,
      );
    } else fixedTools(v, a, s);
    return;
  }
  if (a.page === 'pass') {
    v.head('轮到乙方');
    v.begin();
    v.notice('请把设备交给乙方。两人答完后一起查看结果。', 9);
    v.action('我是乙方，开始', () => {
      s.duel.passing = false;
      a.resume();
    });
    v.end();
    return;
  }
  if (a.page === 'how') {
    v.head('玩法示范');
    v.begin();
    v.sub(modes[s.type][0]);
    v.notice(modes[s.type][2], modes[s.type][1]);
    demo(v, a, s.type);
    v.action(
      '重播示范',
      () => {
        a.demoStart = a.clock();
        a.paint();
      },
      'plain',
    );
    if (isBoard(s.type))
      v.paragraph(
        '点已填字母可以放回原处。叠放时，先取最上面的牌。自由模式需要再点一下对应的中文。',
      );
    if (s.type === 'gap') v.paragraph('只输入横线位置缺少的字母，顺序从左到右。');
    if (s.type === 'pair') v.paragraph('两列各选一项。选错后可以看解释，再试一次。');
    if (s.online) v.notice('服务器继续计时，不影响本机暂停。');
    v.action('回到本题', () => {
      a.stack.pop();
      a.resume();
    });
    v.end();
    return;
  }
  if (a.page === 'paused') {
    v.head('已暂停');
    v.begin();
    v.artBox(v.pad, v.y, v.span, v.span / 2);
    v.y += v.span / 2 + 20;
    v.paragraph(s.name + ' · ' + s.done + ' / ' + s.total + (s.daily ? ' 次' : ' 词'), {
      size: 17,
      color: c.ink,
      bold: 700,
    });
    v.notice(modes[s.type][2], modes[s.type][1]);
    v.action(s.settled ? '查看收获' : '继续练习', () => a.resume());
    if (s.online) v.notice('在线挑战暂停期间，服务器继续计时。');
    v.action('再看玩法示范', () => a.go('how'), 'plain');
    if (!s.preview) v.action('设置', () => a.settings(), 'plain');
    v.action('返回首页', () => a.tab('home'), 'plain');
    v.end();
    return;
  }
  if (a.page === 'summary') {
    const duel = s.duel,
      passed = s.correct >= Math.ceil(s.total * 0.8) && !s.assisted;
    const name = duel
      ? duel.a === duel.b
        ? '平局'
        : duel.a > duel.b
          ? duel.kind === 'pass'
            ? '甲方获胜'
            : '你赢了'
          : duel.kind === 'pass'
            ? '乙方获胜'
            : '对手获胜'
      : s.level
        ? passed
          ? '挑战成功'
          : '再试一次'
        : '本次收获';
    v.head(name);
    v.begin();
    v.artBox(v.pad, v.y, v.span, Math.min(v.span / 2, 158));
    v.y += Math.min(158, v.span / 2) + 13;
    v.sub(
      duel
        ? '甲方 ' + duel.a + ' : ' + duel.b + (duel.kind === 'pass' ? ' 乙方' : ' 对手')
        : '独立答对 ' + s.correct + ' / ' + s.total + (s.daily ? ' 次' : ' 词'),
    );
    v.paragraph(
      (s.ms / 1000).toFixed(1) + ' 秒  ·  ' + (s.preview ? '开发试玩，无奖励' : '获得 10 金币'),
    );
    if (s.online) {
      v.notice(
        s.online.receipt ||
          (a.club.submitting ? '正在验证闯关记录…' : a.club.report || '待提交在线验证'),
        10,
      );
      if (!s.online.receipt && !a.club.submitting)
        v.action('重试提交', () => a.club.submitLevel(s), 'hot');
      if (s.online.receipt)
        v.action(
          '查看闯关榜',
          () => {
            a.club.board = 'progress';
            a.club.open('rank');
          },
          'plain',
        );
    }
    if (s.daily) {
      const now = a.clock(),
        day = studyDay(now);
      const ready = a.bag.filter((e) => {
        const row = a.records[e.word]?.memory?.history.at(-1);
        return row?.[0] === day && row[4];
      }).length;
      const plan = todayPlan(a);
      v.paragraph(
        ready === a.bag.length
          ? '这组 ' + ready + ' 个词都达标了。'
          : '这组有 ' + ready + ' 个词达标，还要再练 ' + (a.bag.length - ready) + ' 个。',
      );
      if (plan.tasks.length)
        v.action('继续学习 · 还剩 ' + plan.tasks.length + ' 词', () => a.startDay());
      else v.notice('今天的计划完成了！明天再来复习。', 2);
      v.action('学习日历', () => a.calendar(), 'plain');
      v.grid(
        a.bag.map((e) => ({
          label: titleOf(e),
          small: wordStatus(a.p, a.records[e.word], now),
          fn: () => a.detail(e),
        })),
        1,
        58,
      );
      v.action('返回首页', () => a.tab('home'), 'plain');
      v.end();
      return;
    }
    if (s.level && !passed)
      v.notice(s.assisted ? '本轮使用了提示，未解锁下一站。' : '独立答对至少 5 词才能过关。');
    if (s.level && passed && chapters[s.level] && !s.preview) {
      const level = chapters[s.level];
      v.action('前往下一站', () =>
        a.plan(level.mode, {
          deck: level.entries,
          name: level.name,
          level: level.id,
          online: !!s.online,
        }),
      );
    } else if (!duel && s.wrong.length && !s.preview)
      v.action('再练 ' + s.wrong.length + ' 个待巩固词', () => a.replay(true));
    else if (!duel && !s.level && !s.preview) v.action('下一组', () => a.plan(s.mode));
    if (!s.preview)
      v.grid([
        { label: '同题再练', fn: () => a.replay() },
        { label: '查看词单', fn: () => a.go('report') },
      ]);
    if (a.rewardAllowed()) v.action('额外领取 10 金币', () => a.reward(), 'hot');
    v.action('返回首页', () => a.tab('home'), 'plain');
    v.end();
    return;
  }
  if (a.page === 'report') {
    v.head('本次词单');
    v.begin();
    const offset = a.reportOffset || 0;
    v.grid(
      s.order.slice(offset, offset + 20).map((i) => {
        const e = a.bag[i];
        return {
          label: titleOf(e),
          small: e.meaning,
          kind: s.wrong.includes(e.word) ? 'hot' : 'yes',
          fn: () => a.detail(e),
        };
      }),
      1,
      65,
    );
    if (s.total > 20)
      v.grid(
        [
          ['上一页', -20],
          ['下一页', 20],
        ].map(([label, d]) => ({
          label,
          fn:
            offset + d >= 0 && offset + d < s.total
              ? () => {
                  a.reportOffset = offset + d;
                  a.scroll = 0;
                  a.paint();
                }
              : null,
        })),
      );
    v.end();
    return;
  }
  return false;
}
