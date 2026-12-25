import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { publicBooks } from '../scripts/public-books.mjs';
import atlas from '../voyage/atlas-id.js';
import {
  openAtlas,
  unpackTextbook,
  changePlan,
  termFor,
  gradesOf,
  gradeLabel,
  scopeSelected,
  setScope,
  isSenior,
  unitScope,
  filterDefaults,
  filterBooks,
  seniorTitles,
  editionOf,
  stageOf,
} from '../voyage/school.js';
import {
  catalogWithSenior,
  unpackSenior,
  assemble,
  entriesOf,
  componentPhones,
  titleOf,
} from '../voyage/lexicon.js';
import { wordNotes } from '../voyage/word-notes.js';
import { pronunciationNote } from '../voyage/reading-notes.js';
import { readingPair, recording, recordingWords } from '../voyage/audio.js';
import { blankProfile, restoreProfile } from '../voyage/progress.js';
import { makeArchive, readArchive } from '../voyage/backup.js';

const asset = (file) => readFile(new URL('../assets/english-dict/' + file, import.meta.url));
const bytes = await asset('school.json');
const raw = JSON.parse(bytes);
// Simulate reopening a saved list before the optional atlas was fetched.
const coldParts = componentPhones({ word: 'eat mooncakes' });
const offlineParts = new Map(
  raw.words
    .filter(([word]) => word.includes(' '))
    .map(([word]) => [word, componentPhones({ word })]),
);
const school = openAtlas(raw);
const { catalog, files } = await publicBooks();
const all = catalogWithSenior({ ...catalog, school });
const find = (id) => {
  const b = all.find((b) => b.id === id);
  assert(b, id);
  return b;
};
const load = async (b) =>
  b.sync
    ? unpackTextbook(b)
    : b.id === 'ecdict-gk'
      ? unpackSenior(JSON.parse(await asset(b.url)))
      : JSON.parse(files.get(b.url));
const filtered = (f, p = {}) => filterBooks(all, { ...filterDefaults(), ...f }, p);
const deck = await assemble(Object.fromEntries(all.map((b) => [b.id, 'all'])), all, load);
const byName = new Map(deck.map((e) => [titleOf(e), e]));
const sha = (values) => createHash('sha256').update(values).digest('hex');

test('public release selects reviewed units, never raw legacy word definitions or exam lists as textbooks', async () => {
  assert.equal(sha(bytes), atlas.revision);
  assert.equal(bytes.length, atlas.bytes);
  assert.equal(school.length, atlas.books);
  assert.equal(new Set(all.map((b) => b.id)).size, all.length);
  const books = filtered({ syncOnly: true });
  assert.equal(books.length, school.length + 26);
  assert.equal(filtered({ syncOnly: true, stages: ['综合'] }).length, 0);
  assert.equal(find('ecdict-gk').count, 3675);
  assert.equal(find('ecdict-zk').count, 1603);
  assert.equal(stageOf(find('ecdict-zk')), '综合');
  assert.equal(
    filtered({ grades: [10] }).some((b) => b.id === 'ecdict-gk'),
    false,
  );
  for (const b of books) {
    if (!b.sync) {
      assert.equal(b.verification.status, 'unit-index');
      assert.equal(sha(files.get(b.url)), b.revision);
      assert.equal(files.get(b.url).length, b.bytes);
      assert(b.verification.evidence.length > 0);
    }
    const { entries } = await load(b);
    assert.equal(entries.length, b.count, b.id);
    assert.deepEqual([...new Set(entries.map((e) => e.unit))], b.units, b.id);
    const seen = new Set();
    for (const e of entries) {
      const key = e.unit + '|' + e.word;
      assert(!seen.has(key), b.id + ' / ' + key);
      seen.add(key);
      assert(!e.word.includes('\uFFFD') && /[\u4e00-\u9fff]/u.test(e.meaning), key);
      if (!e.word.includes(' ')) assert(e.phonetic, b.id + ' / ' + e.word);
    }
  }
  for (const [stage, min] of [
    ['小学', 20],
    ['初中', 10],
    ['高中', 8],
  ])
    assert(
      new Set(filtered({ stages: [stage], syncOnly: true }).map((b) => b.publisherId)).size >= min,
    );
  assert(deck.length > 11000);
  for (const e of deck) if (!e.word.includes(' ')) assert(e.phonetic, e.word);
});

test('individual books and merged exam lists retain word classes with the displayed spelling', async () => {
  for (const b of all) {
    const entries = entriesOf((await load(b)).entries);
    for (const e of entries) {
      const { pos, gloss } = wordNotes(e);
      assert.ok(pos && gloss, b.id + ' / ' + titleOf(e));
    }
  }
  assert.equal(wordNotes(byName.get('VCD')).pos, '缩写');
  for (const e of deck) assert.ok(wordNotes(e).pos, titleOf(e));
});

test('the eight senior series retain printed volumes, starter sections and continuous unit numbering', () => {
  const high = school.filter((b) => isSenior(b) && !b.series);
  assert.equal(high.length, 56);
  assert.equal(
    high.flatMap((b) => b.units).filter((u) => !u.startsWith('Challenging Yourself')).length,
    260,
  );
  assert.equal(
    high.flatMap((b) => b.units).filter((u) => /^Challenging Yourself [ABC]$/.test(u)).length,
    21,
  );
  for (const pub of new Set(high.map((b) => b.publisherId))) {
    const series = high.filter((b) => b.publisherId === pub);
    assert.deepEqual(
      series.map((b) => b.volume),
      seniorTitles,
    );
    for (const b of series) {
      assert.equal(b.grade, null);
      assert(b.sizes.every((n) => n > 0));
    }
  }
  const has = (id, unit, word) =>
    unpackTextbook(find('sync-' + id)).entries.some((e) => e.unit === unit && e.word === word);
  assert(has('pep-hs-b1', 'Welcome Unit', 'exchange'));
  assert(has('pep-hs-b1', 'Unit 1', 'teenage'));
  assert(has('pep-hs-b1', 'Unit 4', 'gas'));
  assert(has('pep-hs-b3', 'Unit 4', 'microwave oven'));
  assert(has('sflep-hs-b1', 'Unit 1', 'behaviour'));
  assert(has('sflep-hs-b1', 'Unit 2', 'pizza'));
  assert(!has('sflep-hs-b1', 'Unit 3', 'pizza'));
  assert(has('shanghai-hs-b1', 'Unit 3', 'carbon footprint'));
  assert(has('shanghai-hs-o4', 'Unit 2', 'shelf life'));
  assert(has('cqu-hs-b1', 'Challenging Yourself A', 'average'));
  assert(!has('cqu-hs-b1', 'Unit 2', 'average'));
  assert(has('cqu-hs-o2', 'Unit 2', 'treat'));
  assert(has('cqu-hs-o2', 'Challenging Yourself A', 'treat'));
  assert.deepEqual(
    unitScope(find('sync-cqu-hs-b2'), { ...filterDefaults(), search: '高一上' }, {}),
    ['Unit 1', 'Unit 2', 'Challenging Yourself A', 'Unit 3'],
  );
  assert(has('fltrp-hs-b1', 'Unit 3', 'positive'));
  assert(!has('fltrp-hs-b1', 'Unit 2', 'positive'));
  assert(has('fltrp-hs-o1', 'Unit 4', 'animation'));
  assert.deepEqual(find('sync-bnu-hs-b2').units, ['Unit 4', 'Unit 5', 'Unit 6']);
  assert.deepEqual(find('sync-bnu-hs-b3').units, ['Unit 7', 'Unit 8', 'Unit 9']);
  assert.deepEqual(find('sync-bnu-hs-o4').units, ['Unit 10', 'Unit 11', 'Unit 12']);
  assert(has('shanghai-p1a-54-22', 'Unit 8', 'flap wings'));
  assert(has('esph-p4a-gz-22', 'Unit 7', 'taxi driver'));
  assert(has('liaoning-p3b-22', 'Unit 1', 'hot'));
  assert(has('liaoning-p3b-22', 'Unit 4', 'before bed'));
  assert(has('bnu-p3a-22', 'Unit 2', 'art room'));
  assert(has('kepu-j8a-22', 'Unit 6', 'Mercury'));
  assert(has('hebei-j9a-22', 'Unit 1', 'account'));
  assert(has('esph-p4a-gz-22', 'Unit 8', 'eat mooncakes'));
});

test('school system and revision stay separate for overlapping junior grades', async () => {
  const revised = filtered({
    grades: [8],
    pubs: ['shanghai'],
    halves: ['下册'],
    stages: ['初中'],
    editions: ['新课标'],
  });
  const regular = find('sync-shanghai-j8b-22'),
    shorter = find('sync-shanghai-j8b-54-22');
  assert(revised.includes(regular) && revised.includes(shorter));
  assert.equal(regular.units.length, 8);
  assert.equal(shorter.units.length, 6);
  const pick = async (b) => (await assemble({ [b.id]: ['Unit 1'] }, all, load)).map(titleOf);
  const a = await pick(regular),
    b = await pick(shorter);
  assert(a.includes('ache') && !a.includes('acting'));
  assert(b.includes('acting') && !b.includes('ache'));
  assert.deepEqual(find('sync-lujiao-j6a-54-22').units.slice(0, 4), [
    'Bridging Unit 1',
    'Bridging Unit 2',
    'Bridging Unit 3',
    'Unit 1',
  ]);
  assert.equal(find('sync-kepu-p3a-22').units[9], 'Unit 10');
});

test('phrase readings after offline startup match the ones after opening the atlas', () => {
  assert.deepEqual(
    coldParts.map((p) => p.word),
    ['eat', 'mooncakes'],
  );
  for (const [word, expected] of offlineParts) {
    assert(expected.length > 0, word);
    assert.deepEqual(componentPhones({ word }), expected, word);
  }
});

test('natural book searches intersect the same dates and unit numbers as the checkboxes', () => {
  const findBy = (search) => filtered({ search }).map((b) => b.id);
  assert.deepEqual(findBy('人教版高一上必修第二册'), ['sync-pep-hs-b2']);
  assert.deepEqual(findBy('人教 高一上 必修二 U1'), ['sync-pep-hs-b2']);
  assert.deepEqual(findBy('北师大 选必四 第十一单元'), ['sync-bnu-hs-o4']);
  assert.deepEqual(findBy('北师大 选必四 Unit 1'), []);
  assert.deepEqual(findBy('北师大 选必４ Unit １１'), ['sync-bnu-hs-o4']);
  assert.deepEqual(findBy('沪教 初二下 五四制'), ['sync-shanghai-j8b-54-22']);
  assert.deepEqual(findBy('人教PEP三上 新课标'), ['sync-pep-p3a-pep-22']);
  assert(!findBy('人教 必修二').includes('sync-pep-hs-o2'));
  const b = find('sync-pep-hs-b2'),
    plan = {};
  const f = { ...filterDefaults(), search: '人教 高一上 必修二' };
  assert.deepEqual(unitScope(b, f, plan), b.units.slice(0, 3));
  changePlan(plan, b, ['Unit 2'], 5);
  assert.deepEqual(unitScope(b, f, plan), ['Unit 1', 'Unit 3']);
  const moved = { ...f, search: '人教 高三下 必修二 U2' };
  assert.deepEqual(
    filterBooks(all, moved, plan).map((b) => b.id),
    [b.id],
  );
  assert.deepEqual(unitScope(b, moved, plan), ['Unit 2']);
  assert.deepEqual(filterBooks(all, { ...moved, grades: [10] }, plan), []);
  const sel = {};
  setScope(sel, b, unitScope(b, moved, plan), true);
  assert.deepEqual(sel, { [b.id]: ['Unit 2'] });
});

test('printed semester, elective and legacy module books keep their own schedules', () => {
  for (const publisher of ['sflep', 'shanghai']) {
    for (const grade of [10, 11, 12])
      for (const half of ['上册', '下册']) {
        const books = filtered({
          stages: ['高中'],
          editions: ['旧版'],
          pubs: [publisher],
          grades: [grade],
          halves: [half],
        });
        assert.equal(books.length, 1);
        const [b] = books;
        assert.equal(b.series, 'semester');
        assert.equal(b.grade, grade);
        assert.equal(b.volume, half);
        assert.equal(termFor(b, 0, {}), (grade - 10) * 2 + Number(half === '下册'));
      }
  }
  const elective = find('sync-yilin-hs-e1');
  assert.equal(editionOf(elective), '高中选修');
  assert.equal(termFor(elective, 0, {}), -1);
  assert.deepEqual(gradesOf(elective, {}), []);
  const modules = find('sync-bnu-hs-m11'),
    plan = {};
  assert.deepEqual(modules.units, ['Unit 31', 'Unit 32', 'Unit 33']);
  assert.deepEqual(gradesOf(modules, plan), []);
  changePlan(plan, modules, ['Unit 32'], 4);
  assert.deepEqual(gradesOf(modules, plan), [12]);
  assert.deepEqual(unitScope(modules, { ...filterDefaults(), grades: [12] }, plan), ['Unit 32']);
  assert.equal(editionOf(modules), '旧版');
});

test('several publishers, grades, editions and halves can be selected without merging distinct units', async () => {
  const f = {
    pubs: ['pep', 'shanghai'],
    grades: [1, 3, 7],
    editions: ['新课标'],
    halves: ['上册'],
    stages: ['小学', '初中'],
  };
  const books = filtered(f);
  assert(books.length >= 3);
  assert(
    books.every(
      (b) =>
        f.pubs.includes(b.publisherId) &&
        f.grades.includes(b.grade) &&
        b.volume === '上册' &&
        editionOf(b) === '新课标',
    ),
  );
  assert(!books.includes(find('sync-pep-p3a-pep-old')));
  assert(filtered({ grades: [6], stages: ['初中'] }).every((b) => b.stage === '初中'));
  const selection = { 'sync-shanghai-p1a-54-22': ['Unit 8'], 'sync-pep-hs-b1': ['Unit 1'] };
  const words = (await assemble(selection, all, load)).map(titleOf);
  assert(words.includes('teenage') && words.includes('flap wings') && !words.includes('welcome'));
  await assert.rejects(assemble({ 'sync-pep-hs-b1': ['Unit 20'] }, all, load), /重新选择/);
});

test('a school timetable may split one book, including year 3, then restore the reference plan', () => {
  const b = find('sync-pep-hs-b2'),
    other = find('sync-bnu-hs-b2');
  const p = blankProfile(),
    plan = p.timetable;
  const range = (grade, half) => ({ ...filterDefaults(), grades: [grade], halves: [half] });
  const first = range(10, '上册'),
    next = range(10, '下册'),
    last = range(12, '下册');
  const one = unitScope(b, first, plan),
    two = unitScope(b, next, plan);
  assert(one.length && two.length);
  assert.deepEqual([...one, ...two], b.units);
  const selection = {};
  setScope(selection, b, one, true);
  assert(scopeSelected(selection, b, one));
  assert(!scopeSelected(selection, b, two));
  setScope(selection, b, two, true);
  assert.equal(selection[b.id], 'all');
  setScope(selection, b, one, false);
  assert.deepEqual(selection[b.id], two);
  changePlan(plan, b, [one[0]], 5);
  assert.deepEqual(unitScope(b, last, plan), [one[0]]);
  assert(!unitScope(b, first, plan).includes(one[0]));
  assert(filtered({ ...last, volumes: [b.volume] }, plan).includes(b));
  assert.deepEqual(gradesOf(other, plan), [10]);
  assert.equal(gradeLabel(12), '高三');
  assert.equal(termFor(b, 0, restoreProfile(structuredClone(p)).timetable), 5);
  const archive = makeArchive({ p, deck, records: {}, custom: [] });
  const restored = readArchive(JSON.stringify(archive), {});
  assert.deepEqual(restored.preferences.timetable, plan);
  assert.equal(restored.deck.length, deck.length);
  archive.preferences.timetable[b.id][0] = 6;
  assert.throws(() => readArchive(JSON.stringify(archive), {}));
  changePlan(plan, b, 'all', null);
  assert.deepEqual(plan, {});
  assert.deepEqual(unitScope(b, first, plan), one);
  assert.throws(() => changePlan(plan, b, ['unknown'], 1));
  assert.throws(() => changePlan(plan, find('ecdict-gk'), 'all', 1));
});

test('Chinese definitions, US reference IPA and acronym-aware playback survive deck restoration', () => {
  const words = [
    'AD',
    'ad',
    'Mercury',
    'China',
    'china',
    'US',
    'us',
    'IT',
    'it',
    'WHO',
    'who',
    'May',
    'may',
    'Polish',
    'polish',
    'LED',
    'led',
  ];
  const restored = entriesOf(JSON.parse(JSON.stringify(words.map((w) => byName.get(w)))));
  assert.deepEqual(
    restored.map((e) => e.word),
    words,
  );
  assert.equal(byName.get('AD').phonetic, 'ˌeɪˈdiː');
  assert.notEqual(byName.get('AD').phonetic, byName.get('ad').phonetic);
  assert.match(byName.get('Mercury').meaning, /水星/);
  const science = entriesOf([byName.get('Mercury'), { word: 'mercury', meaning: '汞' }]);
  assert.deepEqual(
    science.map((e) => e.word),
    ['Mercury', 'mercury'],
  );
  assert.match(byName.get('goose').meaning, /鹅/);
  assert.match(byName.get('cheesecake').meaning, /蛋糕/);
  assert.equal(byName.get('Polish').phonetic, 'ˈpoʊlɪʃ');
  assert.notEqual(byName.get('Polish').phonetic, byName.get('polish').phonetic);
  assert.equal(byName.get('subject').phonetic, 'ˈsʌbdʒɪkt');
  assert.match(pronunciationNote('read'), /过去式.+rɛd/);
  assert.match(pronunciationNote('live'), /现场.+laɪv/);
  assert.match(pronunciationNote('record'), /唱片/);
  assert.deepEqual(
    componentPhones({ word: 'eat mooncakes' })
      .map((e) => e.word)
      .slice(0, 1),
    ['eat'],
  );
  const main = recording({ word: 'China' });
  assert(main?.source.includes('China'));
  for (const name of ['US', 'IT', 'WHO', 'AD', 'AM', 'LED', 'UK', 'UN', 'PE']) {
    const one = recording({ word: name });
    if (one) assert(decodeURIComponent(one.source).includes('-' + name + '.'), name);
    if (one) assert.notEqual(one.key, recording({ word: name.toLowerCase() })?.key);
  }
  const records = recordingWords().map((word) => recording({ word }));
  assert(
    records.every(
      (r) =>
        r?.author &&
        r.licenseName &&
        r.source.startsWith('https://commons.wikimedia.org/wiki/File:') &&
        r.licenseURL.startsWith('https://'),
    ),
  );
  assert.equal(new Set(records.map((r) => r.key)).size, records.length);
});

test('reviewed alternative spellings share a speaker, credit and cache key only for the same reading', () => {
  for (const [w, other] of [
    ['litre', 'liter'],
    ['OK', 'okay'],
    ['hard-working', 'hardworking'],
    ['stomach ache', 'stomachache'],
    ['Viet Nam', 'Vietnam'],
    ['Here you are.', 'here you are'],
  ]) {
    const r = recording({ word: w }),
      original = recording({ word: other });
    assert(r && original, w);
    assert.equal(r.key, original.key, w);
    assert.equal(r.source, original.source);
    assert.equal(r.licenseURL, original.licenseURL);
    assert.equal(r.author, original.author);
    assert.equal(r.recordedAs, other);
  }
  for (const [w, other] of [
    ['LED', 'led'],
    ['in sight', 'insight'],
    ['some time', 'sometime'],
    ['No.', 'no'],
  ]) {
    const active = recording({ word: w });
    if (active) assert.notEqual(active.key, recording({ word: other })?.key);
  }
});

test('module and lesson searches select real groups without mixing a starter with the regular sequence', () => {
  for (const [search, id, scope] of [
    ['外研初一上 M1U2', 'fltrp-chenlin-2011-grade7-upper', ['Module 1 · Unit 2']],
    ['外研初一上 第十模块 第2单元', 'fltrp-chenlin-2011-grade7-upper', ['Module 10 · Unit 2']],
    [
      '外研初一上 Starter M1 U2',
      'fltrp-chenlin-2011-grade7-upper',
      ['Starter · Module 1 · Unit 2'],
    ],
    [
      '外研初一上 Module 1',
      'fltrp-chenlin-2011-grade7-upper',
      ['Module 1 · Unit 1', 'Module 1 · Unit 2'],
    ],
    ['外研初一上 Revision module B', 'fltrp-chenlin-2011-grade7-upper', ['Revision module B']],
    ['川教三上 Lesson A', 'sync-sichuan-p3a-old', ['Lesson A']],
    ['高中译林 旧版 必修5 Unit 2', 'sync-yilin-hs-m5', ['Unit 2']],
    ['人教九年级全一册', 'sync-pep-j9c-old', find('sync-pep-j9c-old').units],
  ]) {
    const f = { ...filterDefaults(), search };
    assert.deepEqual(
      filtered(f).map((b) => b.id),
      [id],
      search,
    );
    assert.deepEqual(unitScope(find(id), f, {}), scope);
  }
  assert.deepEqual(filtered({ search: 'M1 U1 U2' }), []);
});

test('the printed English header and the Chinese topic each retrieve their own high-school unit', () => {
  let count = 0;
  for (const b of school.filter((b) => isSenior(b) && !b.series)) {
    assert.equal(b.units.length, b.topics.length, b.id);
    for (const [i, pair] of b.topics.entries()) {
      count++;
      for (const search of pair) {
        assert(
          unitScope(b, { ...filterDefaults(), search }, {}).includes(b.units[i]),
          b.id + ' / ' + search,
        );
      }
    }
  }
  assert.equal(count, 281);
  for (const [search, id, unit] of [
    ['上教版 高三上 Food', 'sync-shanghai-hs-o4', 'Unit 3'],
    ['上海外语教育出版社 高三上 历史', 'sync-sflep-hs-o4', 'Unit 3'],
    ['人教 Teenage life', 'sync-pep-hs-b1', 'Unit 1'],
    ['北师大高一信息技术', 'sync-bnu-hs-b2', 'Unit 4'],
    ['外研社版 选必四 Lessons in life', 'sync-fltrp-hs-o4', 'Unit 2'],
    ['译林出版社 必修第一册 Let’s talk teens', 'sync-yilin-hs-b1', 'Unit 2'],
    ['重大 必修一 拓展 A', 'sync-cqu-hs-b1', 'Challenging Yourself A'],
    ['重大 选必四 Challenging Yourself B', 'sync-cqu-hs-o4', 'Challenging Yourself B'],
    ['重大 选必三 高科技创新', 'sync-cqu-hs-o3', 'Challenging Yourself C'],
    ['重庆大学版 高一上 策略', 'sync-cqu-hs-b1', 'Unit 1'],
    ['冀教高二上 音乐', 'sync-hebei-hs-o2', 'Unit 2'],
  ]) {
    assert.deepEqual(
      filtered({ search }).map((b) => b.id),
      [id],
      search,
    );
    assert.deepEqual(unitScope(find(id), { ...filterDefaults(), search }, {}), [unit]);
  }
  assert.deepEqual(filtered({ search: '人教必修一 Teenage fitness' }), []);
  assert.deepEqual(filtered({ search: '人教 U2 Teenage life' }), []);
  for (const id of ['shanghai', 'sflep']) {
    for (const [i, volume] of ['b1', 'b2', 'b3', 'o1', 'o2', 'o3', 'o4'].entries()) {
      const b = find('sync-' + id + '-hs-' + volume);
      assert(b.units.every((_, j) => termFor(b, j, {}) === [0, 0, 1, 2, 2, 3, 4][i]));
    }
  }
});

test('Yilin experimental syllabus retains three real units per compulsory volume, not ten artificial chunks', () => {
  const edges = [
    ['composition', 'act', 'challenge', 'work out'],
    ['survive', 'adventure', 'mild', 'curse'],
    ['unlike', 'be made up of', 'version', 'civilization'],
    ['die from', 'committee', 'precious', 'virtual'],
    ['apology', 'economy', "do one's part", 'clone'],
  ];
  for (let n = 1; n <= 11; n++) {
    const book = find('sync-yilin-hs-m' + n);
    assert.equal(book.units.length, n <= 5 ? 3 : 4);
    if (n > 5) continue;
    const rows = unpackTextbook(book).entries;
    for (const [j, term] of edges[n - 1].entries()) {
      const actual = rows.find((e) => e.word === term);
      assert.equal(actual?.unit, 'Unit ' + [1, 2, 2, 3][j], term);
    }
  }
});

test('school definitions use classroom meanings in elementary, junior and senior lists', async () => {
  const examples = new Map([
    ['cola', /可乐/],
    ['clock', /时钟/],
    ['exercise', /练习.*锻炼/],
    ['film', /电影/],
    ['still', /仍然/],
    ['come on', /加油/],
    ['make a wish', /许愿/],
    ['steal', /偷/],
    ['express', /表达/],
    ['play games', /玩游戏/],
    ['have a stomachache', /胃痛/],
    ['sticker', /贴纸/],
    ['sat', /坐.*sit/],
    ['found', /找到.*建立/],
    ['spoke', /说.*speak/],
    ['fastest', /fast /],
    ['make a promise', /承诺/],
    ['out of the question', /不可能/],
    ['banyan tree', /榕树/],
    ['hold onto', /抓住/],
    ['hold on to', /抓紧/],
    ['greenhouse gas', /温室气体/],
    ['commitment', /承诺/],
    ['put forward', /提出/],
    ['if only', /要是/],
    ['regardless of', /不管/],
  ]);
  for (const [w, meaning] of examples) {
    assert.match(byName.get(w).meaning, meaning, w);
  }
  for (const book of all.filter((b) => !b.sync)) {
    for (const entry of (await load(book)).entries) {
      const expected = examples.get(titleOf(entry));
      if (expected) assert.match(entry.meaning, expected, book.id + ' / ' + entry.word);
    }
  }
});

test('a phrasal verb does not inherit the noun from a joined scan or another unit', () => {
  for (const [id, unit, included, excluded] of [
    ['sync-pep-j8b-old', 'Unit 4', 'work out', 'workout'],
    ['sync-bnu-hs-o1', 'Unit 2', 'workout', 'work out'],
    ['sync-shanghai-p5a-old', 'Unit 6', 'turn off', 'turnoff'],
    ['sync-shanghai-p6b-old', 'Unit 8', 'some time', 'sometime'],
    ['sync-shanghai-p6b-old', 'Unit 9', 'can', 'con'],
    ['sync-shanghai-p4b-old', 'Unit 3', 'go down', 'godown'],
    ['sync-esph-j6a-54-old', 'Unit 7', 'living room', 'livingroom'],
  ]) {
    const entries = unpackTextbook(find(id))
      .entries.filter((e) => e.unit === unit)
      .map((e) => e.word);
    assert(entries.includes(included), id + ' / ' + unit + ' / ' + included);
    assert(!entries.includes(excluded), id + ' / ' + unit + ' / ' + excluded);
  }
});

test('paired meanings have two separate credited recordings, in the order shown to the learner', async () => {
  const text = await readFile(new URL('../data/school/variants.tsv', import.meta.url), 'utf8');
  const rows = text.trimEnd().split(/\r?\n/);
  assert(rows.length >= 58);
  const words = new Map(raw.words.map(([w, , p]) => [w, p]));
  for (const line of rows) {
    const [word, label, id, file, other, ipa, second, alt] = line.split('\t');
    const [one, two] = readingPair({ word });
    assert.deepEqual(
      [one.label, one.phonetic, two.label, two.phonetic],
      [label, words.get(word), other, ipa],
    );
    assert.notEqual(one.phonetic, two.phonetic);
    const first = recording(one),
      next = recording(two);
    assert.equal(first.key, 'f' + id);
    assert.equal(next.key, 'f' + second);
    assert.notEqual(first.key, next.key);
    assert.equal(decodeURIComponent(first.source.split('File:')[1]), file);
    assert.equal(decodeURIComponent(next.source.split('File:')[1]), alt);
    assert.equal(recording({ word }).key, first.key);
    assert(first.author && next.author && first.licenseName && next.licenseName);
  }
  assert.equal(readingPair({ word: 'read' })[1].phonetic, 'rɛd');
  assert.equal(readingPair({ word: 'live' })[1].phonetic, 'laɪv');
  assert.equal(readingPair({ word: 'wind' })[1].phonetic, 'waɪnd');
  assert.equal(readingPair({ word: 'row' }), undefined);
});

test('invalid references, repeated members, bad grades and duplicate IDs cannot silently shift the atlas', () => {
  const example = {
    schema: 1,
    words: [['tea', '茶', 'tiː']],
    edited: [],
    books: [{ ...raw.books[0], groups: [['Unit 1', [0]]] }],
  };
  const bad = (fn) => {
    const data = structuredClone(example);
    fn(data);
    assert.throws(() => openAtlas(data), /教材数据不完整/);
  };
  bad((x) => x.books.push(x.books[0]));
  bad((x) => (x.books[0].grade = 13));
  bad((x) => (x.books[0].groups[0][1] = [0, 0]));
  bad((x) => (x.books[0].groups[0][1] = [1]));
  bad((x) => x.words.push(x.words[0]));
});
