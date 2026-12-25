import { componentPhones, titleOf } from './lexicon.js';
import { shortPhone } from './lesson.js';
import { recording, readingPair } from './audio.js';
import { verbs, formLabels } from './verbs.js';
import { wordStatus } from './memory-plan.js';
import { pronunciationNote } from './reading-notes.js';
import { alternateSpelling } from './spellings.js';
import { wordNotes } from './word-notes.js';

export function phone(e) {
  return e.phonetic
    ? '/' + shortPhone(e.phonetic) + '/'
    : componentPhones(e).length
      ? '逐词音标见下方'
      : '暂无音标';
}
export function spokenCard(e) {
  if (!e) return '';
  const { pos, example, translation } = wordNotes(e);
  return [titleOf(e), phone(e), pos, e.meaning, example, translation].filter(Boolean).join('。');
}

export function playControl(v, a, e, x, y) {
  const playing = a.speaking === e.word;
  const fn = () => {
    if (!playing) return a.speak(e);
    a.speechRequest = null;
    a.host.sound.stop();
    a.speaking = '';
    a.paint();
  };
  v.rect(x + 2, y + 2, 40, 40, playing ? v.c.main : v.c.light, 20);
  v.button(
    {
      label: playing ? '停止播放' : '播放读音',
      symbol: playing ? 'pause' : 'audio',
      kind: 'plain',
      color: playing ? '#ffffff' : v.c.main,
      fn,
    },
    x,
    y,
    44,
    44,
  );
}

export function drawWordCard(v, a, e, { picture = false, caption = '', personal = true } = {}) {
  const { c, span: w, pad: x } = v;
  const r = a.records[e.word],
    name = titleOf(e),
    bits = wordNotes(e);
  const readable = Boolean(recording(e)),
    tools = personal && !a.devTry;
  const top = v.y,
    inset = 16,
    width = w - 2 * inset,
    center = v.w / 2;
  const banner = picture ? Math.round(Math.min(v.compact ? 82 : 122, w * 0.338)) : 0;
  const loud = readable ? 56 : 0;
  const size = name.length <= 12 ? 38 : name.length <= 22 ? 27 : 21;
  const lines = v.lines(name, width, size, 750),
    ipa = v.lines(phone(e), width - loud, 17);
  const pos = bits.pos,
    meaning = bits.gloss;
  const concise = !!pos && meaning.length * 18 + pos.length * 14 + 16 < width;
  const gloss = v.lines(meaning, width, 18, 700);
  const spelling = v.lines(
    [...name].map((c) => (c === ' ' ? '·' : c)).join(name.length > 15 ? ' ' : '   '),
    width,
    16,
    700,
  );
  const sample = bits.example ? v.lines(bits.example, width, 17, 650) : [];
  const translation = bits.translation ? v.lines(bits.translation, width, 14) : [];
  const tips = bits.tip ? v.lines(bits.tip, width - 24, 14) : [];
  const tipH = tips.length ? tips.length * 21 + 22 : 0;
  const strip = tools || caption ? 54 : 10;
  const posH = pos && !concise ? 23 : 0;
  const ipaH = Math.max(48, ipa.length * 23 + 8);
  const nameH = lines.length * (size + 6);
  const sampleH = sample.length ? 24 + sample.length * 25 + translation.length * 21 + 9 : 0;
  const height =
    banner +
    strip +
    nameH +
    ipaH +
    8 +
    posH +
    gloss.length * 26 +
    spelling.length * 24 +
    20 +
    sampleH +
    tipH +
    16;
  v.paper(x, top, w, height, c.sheet, 19);
  if (banner) {
    v.artBox(x, top, w, banner + 12, undefined, 19);
    v.rect(x + 1, top + banner, w - 2, 16, c.sheet, 0);
  }
  let y = top + banner;
  if (caption || tools) {
    const stamp = width > 248 ? 32 : 0;
    if (stamp) v.stamp(2, x + inset + 15, y + 26, 30);
    const status = caption || (r?.attempts ? wordStatus(a.p, r, a.clock()) : '待学习');
    v.text(
      status,
      x + inset + stamp,
      y + 27,
      14,
      c.main,
      650,
      'left',
      width - stamp - (tools ? 82 : 0),
    );
  }
  if (tools) {
    v.button(
      {
        label: r?.star ? '已收藏' : '收藏',
        symbol: 'star',
        kind: 'plain',
        color: r?.star ? c.accent : c.ink,
        fill: !!r?.star,
        fn: () => a.star(e),
      },
      x + w - 97,
      y + 5,
      44,
      44,
    );
    v.button(
      {
        label: r?.note ? '改笔记' : '记笔记',
        symbol: 'note',
        kind: 'plain',
        color: r?.note ? c.accent : c.ink,
        fn: () => a.note(e),
      },
      x + w - 52,
      y + 5,
      44,
      44,
    );
  }
  y += strip;
  for (const line of lines) {
    v.text(line, center, y + (size + 6) * 0.46, size, c.ink, 750, 'center', width, true);
    y += size + 6;
  }
  v.font(17);
  const phoneticWidth = Math.min(width - loud, Math.max(...ipa.map((line) => v.measure(line))));
  ipa.forEach((line, i) =>
    v.text(
      line,
      center - loud / 2,
      y + ipaH / 2 + (i - (ipa.length - 1) / 2) * 23,
      17,
      c.soft,
      500,
      'center',
      width - loud,
    ),
  );
  if (readable) playControl(v, a, e, center + (phoneticWidth + loud) / 2 - 44, y + (ipaH - 44) / 2);
  y += ipaH + 8;
  if (posH) {
    v.text(pos, center, y + 10, 14, c.accent, 700, 'center', width);
    y += posH;
  }
  if (concise) {
    v.font(14, 700);
    const pw = v.measure(pos) + 13;
    v.font(18, 700);
    const mw = v.measure(meaning);
    v.text(pos, center - (pw + mw) / 2, y + 13, 14, c.accent, 700, 'left', pw);
    v.text(meaning, center + (pw - mw) / 2, y + 13, 18, c.ink, 700, 'left', mw + 1);
    y += 26;
  } else
    for (const line of gloss) {
      v.text(line, center, y + 13, 18, c.ink, 700, 'center', width);
      y += 26;
    }
  y += 10;
  for (const line of spelling) {
    v.text(line, center, y + 12, 16, c.main, 700, 'center', width);
    y += 24;
  }
  y += 10;
  if (sample.length) {
    v.rect(x + inset, y + 4, width, 1, c.line, 0);
    y += 24;
    for (const line of sample) {
      v.text(line.trim(), x + inset, y + 10, 17, c.ink, 650, 'left', width);
      y += 25;
    }
    for (const line of translation) {
      v.text(line, x + inset, y + 10, 14, c.soft, 500, 'left', width);
      y += 21;
    }
    y += 9;
  }
  if (tipH) {
    v.rect(x + inset, y, width, tipH, c.light, 12);
    tips.forEach((line, i) =>
      v.text(line, x + inset + 12, y + 21 + i * 21, 14, c.ink, 500, 'left', width - 24),
    );
  }
  v.y = top + height + 12;
  if (tools) {
    v.icon('calendar', x + 16, v.y + 24, 19, c.main);
    v.text('查看复习日期', x + 34, v.y + 24, 15, c.ink, 700);
    v.icon('next', x + w - 14, v.y + 24, 17, c.accent);
    v.hit('查看复习日期', x, v.y, w, 48, () => a.scheduleWord(e));
    v.y += 54;
  }
  const other = alternateSpelling(name);
  if (other) v.paragraph('听写也接受 · ' + other, { center: true });
  explain(v, a, e, true);
}

// The sheet advances only on a tap. Add this below all audio, note and date
// targets. A vertical drag continues to scroll the full definition.
export function continueSurface(v, index, fn, id = '继续  →', label = '轻触继续') {
  v.hits.splice(index, 0, {
    id: '轻触词卡继续',
    x: 0,
    y: v.start - v.scroll,
    w: v.w,
    h: v.limit - v.start + v.max,
    fixed: false,
    action: fn,
  });
  const y = v.limit + 4;
  v.text(label, v.w / 2 - 7, y + 22, 15, v.c.main, 650, 'center');
  v.icon('next', v.w / 2 + label.length * 7.6 + 5, y + 22, 16, v.c.main);
  v.hit(id, 0, y, v.w, 44, fn);
}

export function drawCatch(v, a) {
  const { entry, title, progress } = a.caught;
  const advance = () => a.advanceCatch();
  v.head(title);
  v.text(progress, v.w - v.pad, v.top + 22, 15, v.c.soft, 650, 'right');
  v.begin(false, 54);
  const index = v.hits.length;
  drawWordCard(v, a, entry, { picture: true });
  v.end();
  continueSurface(v, index, advance, '轻触继续');
}

export function explain(v, a, e, inCard = false) {
  const tip = wordNotes(e);
  const note = a.records[e.word]?.note;
  if (!inCard && tip.example) {
    v.paragraph(tip.example, { size: 16, bold: 650, color: v.c.ink });
    if (tip.translation) v.paragraph(tip.translation);
  }
  const verb = verbs.get(e.word);
  if (verb && (a.page === 'detail' || (a.page === 'practice' && a.run.type === 'forms'))) {
    v.sub('动词变化');
    for (const [index, t] of verb.forms.entries()) {
      v.paragraph(formLabels[index] + '   ' + t, { color: v.c.ink, after: 3 });
    }
  }
  const variation = pronunciationNote(titleOf(e));
  const pair = readingPair(e);
  if (pair) {
    v.sub('对比读音');
    v.grid(
      pair.map((item) => ({
        id: '听读 ' + item.label,
        label: item.label,
        small: phone(item),
        icon: 5,
        fn: () => a.speak(item),
      })),
      v.span < 310 ? 1 : 2,
      64,
    );
  }
  if (variation && (!pair || ['read', 'lead', 'wound'].includes(titleOf(e)))) {
    v.sub('辨音提示');
    v.paragraph(variation, { color: v.c.ink });
  }
  if (note && (!a.run?.duel || a.page !== 'practice')) v.notice('我的笔记 · ' + note, 6);
  if (!inCard && tip.tip) v.notice(tip.tip, 14);
  if (a.page === 'detail' && e.supplemental)
    v.paragraph(
      e.supplemental === 'editorial'
        ? '参考音标 · 编辑校订'
        : e.supplemental === 'cmu'
          ? '美式参考音标 · CMUdict 转写'
          : '补充音标 · ECDICT 精确词形',
    );
  const parts = !e.phonetic ? componentPhones(e) : [];
  if (parts.length) {
    v.sub('逐词参考');
    v.paragraph('这里只列单词的独立读法，短语连读可能不同。');
    v.grid(
      parts.map((item) => ({
        id: '逐词听读 ' + item.word,
        label: item.word,
        small: phone(item),
        icon: recording(item) ? 5 : undefined,
        fn: recording(item) ? () => a.speak(item) : null,
      })),
      2,
      64,
    );
  }
}
