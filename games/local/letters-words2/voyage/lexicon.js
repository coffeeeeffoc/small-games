import { validateEntries } from '../engine.js';
import { collections, miniIslands } from '../challenge.js';
import supplement from './supplement.js';
import { memoryUnits } from './notebook.js';
import { verbs } from './verbs.js';
import { shuffled } from './tiles.js';
import { schoolPhone } from './school.js';
export { publishers as pubName, stageOf, filterBooks } from './school.js';

// Editorial reference transcriptions for frequent inflected forms and modern terms.
// These are separate from the textbook and ECDICT fields. Never assemble phrase IPA.
const referencePhones = new Map(
  Object.entries({
    flies: 'flaɪz',
    oats: 'əʊts',
    fries: 'fraɪz',
    firework: 'ˈfaɪəwɜːk',
    droppings: 'ˈdrɒpɪŋz',
    surprisingly: 'səˈpraɪzɪŋli',
    stressed: 'strest',
    download: 'ˌdaʊnˈləʊd',
    smartphone: 'ˈsmɑːtfəʊn',
    app: 'æp',
    offline: 'ˌɒfˈlaɪn',
    cyberbullying: 'ˈsaɪbəˌbʊliɪŋ',
    laptop: 'ˈlæptɒp',
    upcycle: 'ˈʌpˌsaɪkəl',
    stayed: 'steɪd',
    ballpoint: 'ˈbɔːlpɔɪnt',
    barbershop: 'ˈbɑːbəʃɒp',
    cosy: 'ˈkəʊzi',
    crossroads: 'ˈkrɒsrəʊdz',
    customs: 'ˈkʌstəmz',
    furnished: 'ˈfɜːnɪʃt',
    grandparents: 'ˈɡrænpeərənts',
    organiser: 'ˈɔːɡənaɪzə',
    puzzled: 'ˈpʌzəld',
    refreshments: 'rɪˈfreʃmənts',
    regards: 'rɪˈɡɑːdz',
    repairs: 'rɪˈpeəz',
    skillfully: 'ˈskɪlfəli',
    walkman: 'ˈwɔːkmən',
    willingness: 'ˈwɪlɪŋnəs',
    workday: 'ˈwɜːkdeɪ',
    workforce: 'ˈwɜːkfɔːs',
    workmate: 'ˈwɜːkmeɪt',
    workplace: 'ˈwɜːkpleɪs',
    works: 'wɜːks',
    ID: 'ˌaɪˈdiː',
    GPS: 'ˌdʒiː piː ˈes',
    DVD: 'ˌdiː viː ˈdiː',
    VCD: 'ˌviː siː ˈdiː',
    pm: 'ˌpiːˈem',
    RSVP: 'ˌɑːr es viː ˈpiː',
    WWF: 'ˌdʌbəljuː dʌbəljuː ˈef',
    CBA: 'ˌsiː biː ˈeɪ',
    Earth: 'ɜːθ',
    noodles: 'ˈnuːdəlz',
  }),
);
export function componentPhones(entry) {
  const text = titleOf(entry);
  if (!text.includes(' ')) return [];
  const words = text.match(/[A-Za-z]+(?:'[A-Za-z]+)?/g) || [];
  return [...new Set(words)]
    .filter((w) => w !== 'sb' && w !== 'sth' && w !== "sb's" && w !== "sth's")
    .map((word) => ({
      word,
      phonetic:
        schoolPhone(word)?.phonetic ||
        (Object.hasOwn(supplement.phones, word)
          ? supplement.phones[word]
          : referencePhones.get(word)),
    }))
    .filter((e) => e.phonetic);
}
export const titleOf = (e) => e.displayWord || e.word;
export const shortBook = (b) =>
  b.sync
    ? b.title
    : b.id === 'ecdict-gk'
      ? '高中 · 高考综合'
      : b.title
          .replace(/（.+?）/g, '')
          .replace('外研版·', '外研 ')
          .replace('小学', '')
          .replace('初中', '');
export function catalogWithSenior(catalog) {
  return [...(catalog.school || []), ...catalog.books, supplement.senior];
}
export function unpackSenior(rows) {
  if (!Array.isArray(rows) || rows.length !== supplement.senior.count)
    throw new Error('高中词表不完整，请重新下载');
  return {
    id: supplement.senior.id,
    entries: rows.map(([word, meaning, phonetic, source], i) => ({
      word,
      meaning,
      phonetic,
      ...(phonetic && source ? { supplemental: source === 'C' ? 'cmu' : 'editorial' } : {}),
      ordinal: i + 1,
      unit: supplement.senior.units[Math.floor(i / 50)],
    })),
  };
}

export function toggleUnit(selection, book, unit) {
  const old = selection[book.id];
  if (!unit) {
    if (old === 'all') delete selection[book.id];
    else selection[book.id] = 'all';
    return;
  }
  if (!book.units.includes(unit)) throw new Error('单元已更新，请重新选择');
  const set = new Set(old === 'all' ? book.units : old);
  if (set.has(unit)) set.delete(unit);
  else set.add(unit);
  if (!set.size) delete selection[book.id];
  else
    selection[book.id] =
      set.size === book.units.length ? 'all' : book.units.filter((x) => set.has(x));
}

// These headwords have both a proper/acronym reading and a separate lowercase
// entry. Keep their record and audio keys distinct. Tile input stays lowercase.
const distinct = new Set(
  'AD AM Arctic China IT LED March May Mercury Miss NeXT Pole Polish Thanksgiving Turkey US WHO'.split(
    ' ',
  ),
);
const provenance = (value) => (['cmu', 'editorial'].includes(value) ? value : true);
export function entriesOf(entryList) {
  const map = new Map();
  for (const raw of entryList) {
    const [e] = validateEntries([raw]);
    if (distinct.has(e.displayWord)) e.word = e.displayWord;
    const prior = map.get(e.word);
    if (prior) {
      if (!prior.meaning.includes(e.meaning) && prior.meaning.length + e.meaning.length < 512)
        prior.meaning += '；' + e.meaning;
      if (e.phonetic && (!prior.phonetic || (prior.supplemental && !raw.supplemental))) {
        prior.phonetic = e.phonetic;
        if (raw.supplemental) prior.supplemental = provenance(raw.supplemental);
        else delete prior.supplemental;
      }
    } else {
      const key = titleOf(e);
      if (!e.phonetic && schoolPhone(key)) {
        Object.assign(e, schoolPhone(key));
      } else if (!e.phonetic && Object.hasOwn(supplement.phones, key)) {
        e.phonetic = supplement.phones[key];
        e.supplemental = true;
      } else if (!e.phonetic && referencePhones.has(key)) {
        e.phonetic = referencePhones.get(key);
        e.supplemental = 'editorial';
      } else if (raw.supplemental && e.phonetic) e.supplemental = provenance(raw.supplemental);
      map.set(e.word, e);
    }
  }
  return [...map.values()];
}

export async function assemble(selection, books, read, onProgress = () => {}) {
  const chosen = Object.keys(selection);
  if (!chosen.length) throw new Error('请勾选至少一册或一个单元');
  const entries = [];
  for (const [i, id] of chosen.entries()) {
    const b = books.find((item) => item.id === id);
    const units = selection[id];
    if (
      !b ||
      (units !== 'all' &&
        (!Array.isArray(units) || !units.length || units.some((u) => !b.units.includes(u))))
    )
      throw new Error('已选教材有变动，请重新选择');
    onProgress(i + 1, chosen.length, shortBook(b));
    const data = await read(b);
    entries.push(...data.entries.filter((e) => units === 'all' || units.includes(e.unit)));
  }
  const deck = entriesOf(entries);
  if (!deck.length) throw new Error('所选范围没有可用词条');
  return deck;
}

export function customEntries(text) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!lines.length || lines.length > 1000) throw new Error('请填写 1–1000 行英文和释义');
  return entriesOf(
    lines.map((line, i) => {
      const parts = /^(.+?)(?:[,，\t]|\s+(?=[^\x00-\x7F]))\s*(.+)$/.exec(line);
      if (!parts) throw new Error('第 ' + (i + 1) + ' 行请用空格或制表符分开单词和中文');
      try {
        return validateEntries([{ word: parts[1], meaning: parts[2] }])[0];
      } catch {
        throw new Error('请检查第 ' + (i + 1) + ' 行拼写和中文释义');
      }
    }),
  );
}
const coast = [
  ['wave', '海浪', 'weɪv', 'A big ___ lifted the boat.', '想象一个大写 W，像海面两道波峰。'],
  ['shell', '贝壳', 'ʃel', 'I found a pink ___ on the beach.', 'sh 发 /ʃ/，像贝壳贴在耳边的海声。'],
  [
    'sand',
    '沙子',
    'sænd',
    'We built a castle in the ___.',
    '把 hand 的 h 换成 s，想象手里捧着沙。',
  ],
  [
    'breeze',
    '微风',
    'briːz',
    'A cool ___ moved the leaves.',
    '中间两个 e，联想风里飘着的两条丝带。',
  ],
  [
    'ocean',
    '海洋',
    'ˈəʊʃən',
    'The Pacific is the largest ___.',
    '放在搭配 the Pacific Ocean 里记。',
  ],
  ['whale', '鲸鱼', 'weɪl', 'A blue ___ came up for air.', '连着记 blue whale，蓝鲸。'],
  ['cloud', '云朵', 'klaʊd', 'A white ___ hid the sun.', 'cloud 加 y 变成 cloudy，多云的。'],
  ['rain', '雨', 'reɪn', 'The ___ made the road wet.', 'rain + coat → raincoat，雨衣。'],
  ['rainbow', '彩虹', 'ˈreɪnbəʊ', 'We saw a ___ after the rain.', 'rain 雨 + bow 弓，雨后的弧线。'],
  ['moon', '月亮', 'muːn', 'The full ___ shone at night.', '两个 o，想象月亮和水中的倒影。'],
  [
    'forest',
    '森林',
    'ˈfɒrɪst',
    'Many trees grow in a ___.',
    '放到场景里记，walk through a forest。',
  ],
  ['river', '河流', 'ˈrɪvə', 'The ___ flows into the sea.', '把 river 和 sea 串成一句话。'],
  [
    'flower',
    '花朵',
    'ˈflaʊə',
    'A yellow ___ grows in the garden.',
    'flow + er 方便拆拼，想象花瓣顺水漂流。',
  ],
  ['leaf', '叶子', 'liːf', 'A green ___ fell from the tree.', '一片是 leaf，多片变 leaves。'],
  ['bird', '鸟', 'bɜːd', 'A small ___ flew out of the nest.', '把 b 和 d 看成两边的翅膀。'],
  ['sunshine', '阳光', 'ˈsʌnʃaɪn', 'We sat outside in the warm ___.', 'sun 太阳 + shine 照耀。'],
  ['book', '书本', 'bʊk', 'I opened the ___ and read a story.', 'book → bookshelf → bookstore。'],
  ['apple', '苹果', 'ˈæpl', 'She ate a red ___ for lunch.', '默写时注意双写 p。'],
  ['smile', '微笑', 'smaɪl', 'He gave me a friendly ___.', '边微笑边读，注意末尾不发音的 e。'],
  [
    'dream',
    '梦',
    'driːm',
    'I had a strange ___ last night.',
    '把 dream 和 cream 一起读，注意首字母。',
  ],
];
export const examples = new Map(
  coast.map(([word, meaning, , example, tip]) => [word, { meaning, example, tip }]),
);
// These notebook entries have no textbook field. Use the pronunciation for
// the meaning practised here, including the final stress in the verb replay.
const notebookPhones = new Map([
  ['replay', 'ˌriːˈpleɪ'],
  ['reopen', 'ˌriːˈəʊpən'],
  ['washable', 'ˈwɒʃəbəl'],
]);
export const notebooks = memoryUnits.map((unit) => {
  for (const entry of unit.entries) examples.set(entry.word, entry);
  return {
    ...unit,
    entries: entriesOf(
      unit.entries.map((e) => {
        if (e.word === 'earth') return { ...e, displayWord: 'Earth' };
        if (notebookPhones.has(e.word))
          return { ...e, phonetic: notebookPhones.get(e.word), supplemental: 'editorial' };
        return e;
      }),
    ),
  };
});
export const starter = entriesOf(
  coast.map(([word, meaning, phonetic]) => ({ word, meaning, phonetic })),
);
export const memoryDeck = entriesOf([...starter, ...notebooks.flatMap((u) => u.entries)]);
export const verbDeck = entriesOf(verbs.values());
export const themes = [...miniIslands, ...collections].map(({ name, text }) => ({
  name,
  entries: customEntries(text),
}));

export function drawOrder(deck, settings, records, random = Math.random, now = Date.now()) {
  let pool = deck.map((_, i) => i);
  const count = settings.amount === 'all' ? pool.length : Math.min(pool.length, settings.amount);
  if (!Number.isSafeInteger(count) || count <= 0) throw new Error('请选择有效的练习数量');
  if (settings.sequence === 'random') pool = shuffled(pool, random);
  if (settings.sequence === 'smart') {
    const score = (i) => {
      const r = records[deck[i].word];
      if (!r?.attempts) return 1;
      if (r.due <= now) return 0;
      return r.lapses && r.streak < 2 ? 2 : 3;
    };
    pool.sort(
      (a, b) =>
        score(a) - score(b) ||
        (records[deck[a].word]?.due || 0) - (records[deck[b].word]?.due || 0),
    );
  }
  if (settings.sequence === 'serial') {
    const from = (settings.offset || 0) % pool.length;
    pool = pool.slice(from);
  }
  return pool.slice(0, count);
}
