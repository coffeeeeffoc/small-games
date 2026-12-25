// A book points into an immutable, shared dictionary. Only expand the book the
// player opens. Never copy the dictionary into a profile, a saved set or a backup.
const rows = new WeakMap();
let phones = new Map();
export const schoolPhone = (word) => phones.get(word);
export const publishers = {
  pep: '人教社',
  fltrp: '外研社',
  yilin: '译林社',
  bnu: '北师大版',
  hebei: '冀教版',
  shanghai: '沪教版',
  sflep: '沪外教版',
  cqu: '重大版',
  beijing: '北京版',
  jieli: '接力版',
  kepu: '科普版',
  lujiao: '鲁教版',
  esph: '教科版',
  tsinghua: '清华大学版',
  fujian: '闽教版',
  shaanxi: '陕旅版',
  hnn: '湘少版',
  sichuan: '川教版',
  liaoning: '辽师大版',
  lun: '鲁教湘教版',
  luke: '鲁科版',
  guangdong: '粤教粤人版',
  datong: '人教大同版',
  yueh: '粤教沪外教版',
  ecdict: '高考综合',
  exam: '综合词表',
};
// Longer publisher names and distribution labels used on the printed covers.
const schoolNames = {
  pep: '人民教育出版社',
  fltrp: '外语教学与研究出版社',
  yilin: '译林出版社',
  bnu: '北京师范大学出版社',
  hebei: '河北教育出版社',
  shanghai: '上海教育出版社',
  sflep: '上海外语教育出版社',
  cqu: '重庆大学出版社',
  tsinghua: '清华大学出版社',
  jieli: '接力出版社',
  liaoning: '辽宁师范大学出版社',
  esph: '教育科学出版社',
  fujian: '福建教育出版社',
  shaanxi: '陕西旅游出版社',
  hnn: '湖南少年儿童出版社',
  sichuan: '四川教育出版社',
  kepu: '科学普及出版社',
  beijing: '北京出版社',
  lujiao: '山东教育出版社',
  luke: '山东科学技术出版社',
};
const phases = ['小学', '初中', '高中'];
export const terms = ['高一上', '高一下', '高二上', '高二下', '高三上', '高三下'];
export const seniorTitles = [
  '必修第一册',
  '必修第二册',
  '必修第三册',
  '选择性必修第一册',
  '选择性必修第二册',
  '选择性必修第三册',
  '选择性必修第四册',
];
export const electiveTitles = ['选修第一册', '选修第二册'];
function validBook(stage, series, grade, volume) {
  if (stage !== '高中')
    return (
      !series &&
      Number.isInteger(grade) &&
      grade > 0 &&
      grade <= 9 &&
      ['上册', '下册', '全册'].includes(volume)
    );
  if (series === 'semester')
    return [10, 11, 12].includes(grade) && ['上册', '下册'].includes(volume);
  if (grade !== null) return false;
  if (series === 'module') return /^(必修[1-5]|选修(?:[6-9]|10|11))$/.test(volume);
  if (series === 'elective') return electiveTitles.includes(volume);
  return !series && seniorTitles.includes(volume);
}
export function openAtlas(data) {
  function check(cond) {
    if (!cond) throw new Error('同步教材数据不完整，请重新加载');
  }
  check(data?.schema === 1 && Array.isArray(data.words) && Array.isArray(data.books));
  const seen = new Set();
  const dictionary = data.words;
  const next = new Map();
  const edited = new Set(data.edited);
  check(
    Array.isArray(data.edited) &&
      data.edited.every((i) => Number.isInteger(i) && dictionary[i]?.[2]),
  );
  for (const [i, row] of dictionary.entries()) {
    check(
      Array.isArray(row) &&
        row.length === 3 &&
        typeof row[0] === 'string' &&
        typeof row[1] === 'string' &&
        typeof row[2] === 'string' &&
        row[0].length > 0 &&
        row[1].length > 0 &&
        !next.has(row[0]),
    );
    next.set(
      row[0],
      row[2] ? { phonetic: row[2], supplemental: edited.has(i) ? 'editorial' : 'cmu' } : null,
    );
  }
  const books = data.books.map((meta) => {
    const { id, publisherId, stage, grade, volume, title, edition, groups, series, topics } = meta;
    check(/^sync-[a-z0-9-]+$/.test(id) && !seen.has(id) && Object.hasOwn(publishers, publisherId));
    seen.add(id);
    check(
      phases.includes(stage) && typeof title === 'string' && title && typeof edition === 'string',
    );
    check(validBook(stage, series, grade, volume));
    check(Array.isArray(groups) && groups.length && groups.length <= 80);
    if (topics !== undefined) {
      check(
        Array.isArray(topics) &&
          topics.length === groups.length &&
          topics.every(
            (t) =>
              Array.isArray(t) &&
              t.length === 2 &&
              t.every((s) => typeof s === 'string' && s.length && s.length <= 80),
          ),
      );
    }
    const units = [],
      sizes = [];
    for (const [label, indexes] of groups) {
      check(
        typeof label === 'string' &&
          label &&
          !units.includes(label) &&
          Array.isArray(indexes) &&
          indexes.length > 0 &&
          new Set(indexes).size === indexes.length,
      );
      for (const i of indexes) check(Number.isInteger(i) && i >= 0 && i < dictionary.length);
      units.push(label);
      sizes.push(indexes.length);
    }
    const book = {
      id,
      publisherId,
      stage,
      grade,
      volume,
      title,
      edition,
      units,
      sizes,
      series,
      topics,
      count: sizes.reduce((a, b) => a + b, 0),
      sync: true,
    };
    rows.set(book, { groups, dictionary, edited });
    return book;
  });
  check(books.length > 0);
  phones = next;
  return books;
}

export function unpackTextbook(book) {
  const raw = rows.get(book);
  if (!raw) throw new Error('书册已更新，请重新打开词库');
  const entries = [];
  for (const [unit, indexes] of raw.groups) {
    for (const i of indexes) {
      const [word, meaning, phonetic] = raw.dictionary[i];
      entries.push({
        word,
        meaning,
        phonetic,
        unit,
        ordinal: entries.length + 1,
        ...(phonetic ? { supplemental: raw.edited.has(i) ? 'editorial' : 'cmu' } : {}),
      });
    }
  }
  return { id: book.id, entries };
}
export const isSenior = (b) => b.sync && b.stage === '高中';
export const stageOf = (book) =>
  book.publisherId === 'exam'
    ? '综合'
    : book.stage ||
      (book.id === 'ecdict-gk' ? '高中' : !book.grade ? '综合' : book.grade < 7 ? '小学' : '初中');
export const gradeLabel = (g) =>
  g === -1 ? '高中综合' : !g ? '综合' : g >= 10 ? ['高一', '高二', '高三'][g - 10] : g + ' 年级';
export const editionOf = (b) =>
  isSenior(b)
    ? !b.series
      ? '高中必修'
      : b.series === 'elective'
        ? '高中选修'
        : '旧版'
    : !b.sync && !b.verification
      ? null
      : b.edition.includes('2022') && !b.edition.includes('2011')
        ? '新课标'
        : '旧版';
export const filterDefaults = () => ({
  stages: [],
  pubs: [],
  grades: [],
  halves: [],
  volumes: [],
  editions: [],
  search: '',
  syncOnly: false,
});

// Shanghai's textbook companion catalog lists semesters, not unit-level timing.
// The other schedules are editable examples. See data/school/README.md.
export const shanghaiSchedule = (b) =>
  isSenior(b) && !b.series && (b.publisherId === 'shanghai' || b.publisherId === 'sflep');
// The printed volume and unit names never change.
// Some schools split a volume across terms. Store overrides per unit and edition.
export function referenceTerm(b, i) {
  if (b.series === 'semester') return (b.grade - 10) * 2 + (b.volume === '下册' ? 1 : 0);
  // A course number in an older syllabus or an elective is not a semester.
  if (b.series === 'module' || b.series === 'elective') return -1;
  const volume = seniorTitles.indexOf(b.volume);
  if (shanghaiSchedule(b)) return [0, 0, 1, 2, 2, 3, 4][volume];
  // CQU inserts one review section after each pair of core units. Keep the
  // original 1–3 / 4–6 reference split and attach each review to its pair.
  if (volume === 1 && b.publisherId === 'cqu') return i < b.units.indexOf('Unit 4') ? 0 : 1;
  if (volume === 1) return i < Math.ceil(b.units.length / 2) ? 0 : 1;
  return [0, 0, 1, 2, 2, 3, 3][volume];
}
export function termFor(b, i, plan) {
  const value = plan?.[b.id]?.[i];
  return Number.isInteger(value) && terms[value] ? value : referenceTerm(b, i);
}
export const termName = (b, i, p) => terms[termFor(b, i, p)] || '未排课';
export function changePlan(plan, book, units, term) {
  if (!isSenior(book) || (term !== null && (!Number.isInteger(term) || !terms[term])))
    throw new Error('学期无效');
  const range = units === 'all' ? book.units : units;
  if (!Array.isArray(range) || !range.length) throw new Error('请先选要调整的单元');
  const next = { ...plan[book.id] };
  for (const unit of range) {
    const i = book.units.indexOf(unit);
    if (i < 0) throw new Error('单元已更新，请重新选择');
    if (term === null) delete next[i];
    else next[i] = term;
  }
  if (Object.keys(next).length) plan[book.id] = next;
  else delete plan[book.id];
}
export function validPlan(plan) {
  return (
    !!plan &&
    typeof plan === 'object' &&
    !Array.isArray(plan) &&
    Object.entries(plan).every(
      ([id, v]) =>
        /^sync-[a-z0-9-]{1,70}$/.test(id) &&
        v &&
        typeof v === 'object' &&
        !Array.isArray(v) &&
        Object.entries(v).every(
          ([i, t]) => /^(0|[1-9]\d?)$/.test(i) && Number.isInteger(t) && !!terms[t],
        ),
    )
  );
}
export function gradesOf(book, plan) {
  if (isSenior(book))
    return [
      ...new Set(
        book.units
          .map((_, i) => termFor(book, i, plan))
          .filter((t) => t >= 0)
          .map((t) => 10 + Math.floor(t / 2)),
      ),
    ];
  return [book.id === 'ecdict-gk' ? -1 : (book.grade ?? 0)];
}

const digits = '零一二三四五六七八九十';
function ordinal(raw) {
  if (/^\d+$/.test(raw)) return Number(raw);
  const [tens, ones] = raw.split('十');
  if (ones === undefined) return digits.indexOf(raw);
  return (tens ? digits.indexOf(tens) : 1) * 10 + (ones ? digits.indexOf(ones) : 0);
}
// Resolve "高一上" against the learner’s unit plan, never against a volume's
// display name. The same parsed query drives the result count and select-all.
function bookQuery(raw) {
  const q = {};
  let s = (raw || '')
    .toLowerCase()
    .replace(/[０-９]/g, (x) => String(x.charCodeAt(0) - 65296))
    .replace(/[’‘]/g, "'")
    .replace(/探索英语|英语|[·，,!?？！—]/g, (part) => (part === '探索英语' ? part : ' '));
  s = s.replace(
    /(选择性必修|选必|必修|选修)\s*(?:第\s*)?(十一|[一二三四五六七八九十]|\d+)\s*册?/,
    (_, kind, n) => {
      q.volume = (kind === '选必' ? '选择性必修' : kind) + ordinal(n);
      return ' ';
    },
  );
  s = s.replace(
    /(初|高|小)(?:中|学)?\s*([一二三1-3])(?:年级)?\s*([上下])?(?:学期|册)?/,
    (_, stage, n, h) => {
      q.stage = stage === '初' ? '初中' : stage === '高' ? '高中' : '小学';
      q.grade = (stage === '初' ? 6 : stage === '高' ? 9 : 0) + ordinal(n);
      if (h) q.half = h + '册';
      return ' ';
    },
  );
  s = s.replace(
    /([一二三四五六七八九1-9])\s*(?:年级\s*([上下])?|([上下]))(?:学期|册)?/,
    (_, n, h, k) => {
      q.grade = ordinal(n);
      if (h || k) q.half = (h || k) + '册';
      return ' ';
    },
  );
  s = s.replace(/([上下])(?:学期|册)/, (_, half) => {
    q.half = half + '册';
    return ' ';
  });
  s = s.replace(/(高中|初中|小学)/, (_, stage) => {
    q.stage = stage;
    return ' ';
  });
  s = s.replace(/全一?册/, () => {
    q.half = '全册';
    return ' ';
  });
  // Some coursebooks number units within modules. A module can be selected
  // by itself, or narrowed to one lesson. Keep the starter sequence separate.
  s = s.replace(/(?:challenging\s*yourself|挑战|拓展)\s*([abc])\b/, (_, letter) => {
    q.unit = 'challengingyourself' + letter;
    return ' ';
  });
  s = s.replace(
    /(?:revision\s*module\s*([ab])|lesson(?!s\b)\s*([a-z])\b)/,
    (_, revision, lesson) => {
      q.unit = revision ? 'revisionmodule' + revision : 'lesson' + lesson;
      return ' ';
    },
  );
  s = s.replace(
    /(?:((?:starter\s*|bridging\s*)?unit|u|module|m|lesson|revision)\s*(\d+)|第?\s*([一二三四五六七八九十]{1,3}|\d+)\s*(单元|模块|课))/g,
    (_, label, n, number, cn) => {
      const kind = cn
        ? { 单元: 'unit', 模块: 'module', 课: 'lesson' }[cn]
        : { u: 'unit', m: 'module' }[label] || label.replace(/\s+/g, '');
      const key = kind === 'module' ? 'module' : 'unit';
      // Multiple different unit numbers belong in the multi-select picker.
      const token = kind + ordinal(n || number);
      if (q[key] && q[key] !== token) q.conflict = true;
      q[key] = token;
      return ' ';
    },
  );
  s = s.replace(/(starter|welcome(?:\s*unit)?)/, (_, section) => {
    q.section = section.startsWith('welcome') ? 'welcome' : 'starter';
    return ' ';
  });
  q.tokens = s
    .replace(/人教(?:版|社)?\s*(pep|精通)/g, '人教 $1')
    .replace(/上外版|上外社|上外英语/g, ' 沪外教 ')
    .replace(/上教版/g, ' 沪教 ')
    .replace(
      /(人教大同|粤教沪外教|人教|外研|译林|北师大|冀教|沪教|沪外教|重大)(?:社版|出版社|版|社)?/g,
      ' $1 ',
    )
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return q;
}
function printedVolume(b) {
  return b.volume?.replace(/第([一二三四])册$/, (_, n) => ordinal(n));
}
function topicTokens(b, q, plan) {
  if (!q.tokens.length) return [];
  const metadata = [
    publishers[b.publisherId],
    schoolNames[b.publisherId],
    b.publisherId === 'fltrp' ? '外研版' : '',
    b.title,
    b.edition,
    stageOf(b),
    b.volume,
    editionOf(b),
    (b.sync && !b.edition.includes('旧版')) || editionOf(b) === '新课标' ? '新版 新课标' : '',
    b.volume?.replace('选择性必修', '选必'),
    ...gradesOf(b, plan).map((g) => gradeLabel(g).replace(' ', '')),
  ]
    .join(' ')
    .toLowerCase()
    .replace(/[ ·]/g, '');
  return q.tokens.filter((part) => !metadata.includes(part));
}
export function unitScope(b, f, plan, q = bookQuery(f.search)) {
  const senior = isSenior(b);
  const byTerm = senior && (q.grade || q.half || f.grades.length || f.halves?.length);
  if (q.conflict) return [];
  const tokens = topicTokens(b, q, plan);
  if (tokens.length && !b.topics) return [];
  if (!tokens.length && !byTerm && !q.unit && !q.module && !q.section) return b.units;
  return b.units.filter((unit, i) => {
    if (tokens.length) {
      // Match all remaining words inside this unit, never across two units.
      const topic = b.topics[i]
        .join(' ')
        .toLowerCase()
        .replace(/[,!?—]/g, ' ');
      if (!tokens.every((token) => topic.includes(token))) return false;
    }
    if (q.unit || q.module || q.section) {
      const parts = unit.toLowerCase().replace(/\s+/g, '').split('·');
      if (q.section && !parts[0].startsWith(q.section)) return false;
      if (!q.section && parts[0] === 'starter' && parts.length > 1) return false;
      if (q.module && !parts.includes(q.module)) return false;
      if (q.unit && !parts.includes(q.unit)) return false;
    }
    if (!byTerm) return true;
    const term = termFor(b, i, plan);
    const grade = 10 + Math.floor(term / 2),
      half = term % 2 ? '下册' : '上册';
    return (
      term >= 0 &&
      (!q.grade || grade === q.grade) &&
      (!q.half || half === q.half) &&
      (!f.grades.length || f.grades.includes(grade)) &&
      (!f.halves?.length || f.halves.includes(half))
    );
  });
}
export function filterBooks(books, f, plan) {
  const q = bookQuery(f.search);
  return books.filter((b) => {
    if (
      (f.stages.length && !f.stages.includes(stageOf(b))) ||
      (f.pubs.length && !f.pubs.includes(b.publisherId)) ||
      (f.syncOnly && !b.sync && !b.verification)
    )
      return false;
    if (f.editions?.length && !f.editions.includes(editionOf(b))) return false;
    if (q.stage && q.stage !== stageOf(b)) return false;
    if (q.volume && q.volume !== printedVolume(b)) return false;
    if (f.volumes?.length && (!isSenior(b) || !f.volumes.includes(b.volume))) return false;
    if (isSenior(b)) return unitScope(b, f, plan, q).length > 0;
    if ((q.grade && q.grade !== b.grade) || (q.half && q.half !== b.volume)) return false;
    if (
      (q.tokens.length || q.unit || q.module || q.section || q.conflict) &&
      !unitScope(b, f, plan, q).length
    )
      return false;
    return (
      (!f.halves?.length || f.halves.includes(b.volume)) &&
      (!f.grades.length || gradesOf(b, plan).some((g) => f.grades.includes(g)))
    );
  });
}
export function scopeSelected(selection, book, scope) {
  const old = selection[book.id];
  return old === 'all' || (scope.length > 0 && scope.every((u) => old?.includes(u)));
}
export function setScope(selection, b, scope, select) {
  if (scope.length === b.units.length) {
    if (select) selection[b.id] = 'all';
    else delete selection[b.id];
    return;
  }
  const old = selection[b.id];
  const next = new Set(old === 'all' ? b.units : old);
  for (const u of scope) {
    if (select) next.add(u);
    else next.delete(u);
  }
  if (!next.size) delete selection[b.id];
  else selection[b.id] = next.size === b.units.length ? 'all' : b.units.filter((u) => next.has(u));
}
