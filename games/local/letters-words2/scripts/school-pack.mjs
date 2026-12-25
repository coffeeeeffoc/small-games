// Build entirely from the checked study index. Raw textbook pages and external
// recordings are never inputs to a normal game build.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { validateEntries } from '../engine.js';
import { openAtlas, seniorTitles } from '../voyage/school.js';

const root = new URL('../', import.meta.url);
const source = (file) => new URL('data/school/' + file, root);
const checked = process.argv.includes('--check');
const enc = (value) => Buffer.from(JSON.stringify(value) + '\n');
async function output(file, bytes) {
  const path = new URL(file, root);
  if (checked) {
    const current = await readFile(path);
    assert(current.equals(bytes), file + ' 与学习索引不同步，请运行 node scripts/school-pack.mjs');
  } else await writeFile(path, bytes);
}
const words = [],
  edited = [],
  byHead = new Map(),
  used = new Set();
for (const line of (await readFile(source('words.tsv'), 'utf8')).trimEnd().split(/\r?\n/)) {
  const [word, meaning, phonetic, gloss, ipa, extra] = line.split('\t');
  assert(!byHead.has(word) && !extra && gloss && ipa, word);
  validateEntries([{ word, meaning, phonetic }]);
  assert(['D', 'E'].includes(gloss) && ['C', 'E', '-'].includes(ipa), word);
  assert(
    phonetic ? ipa !== '-' && !/[\d?\[\]\/]/u.test(phonetic) : ipa === '-' && word.includes(' '),
    word,
  );
  assert(!/[\uFFFD\uE000-\uF8FF]/u.test(line), word);
  byHead.set(word, words.length);
  if (ipa === 'E') edited.push(words.length);
  words.push([word, meaning, phonetic]);
}
const topics = new Map();
for (const line of (await readFile(source('topics.tsv'), 'utf8')).trim().split(/\r?\n/)) {
  const [id, unit, title, hint, ...rest] = line.split('\t');
  const key = id + '/' + unit;
  assert(!rest.length && !topics.has(key) && /^[A-Z]/.test(title) && /^[一-鿿]+$/u.test(hint), key);
  topics.set(key, [title, hint]);
}
const books = [],
  high = new Map();
let count = 0,
  units = 0;
for (const line of (await readFile(source('books.jsonl'), 'utf8')).trim().split(/\r?\n/)) {
  const { ref, groups, ...meta } = JSON.parse(line);
  const { id, stage, publisherId, volume } = meta;
  // Keep the evidence for textbook pages, open vocabulary data and dual
  // public unit lookups distinct. A web index does not have printed pages.
  if (ref.source === 'H') {
    assert(stage === '高中' && meta.series && /^data\/high-school\/[a-z0-9]+$/.test(ref.path), id);
    assert(
      ref.indexName &&
        ref.link.startsWith('https://word.threeher.cn/books/') &&
        ref.method &&
        ref.catalogURL.startsWith('https://') &&
        /^[a-f0-9]{64}$/.test(ref.sha256),
      id,
    );
  } else if (ref.source === 'units') {
    assert(
      stage !== '高中' &&
        /^[a-z0-9-]{36}$/.test(ref.catalogId) &&
        ref.catalogCheck === 'title-and-volume',
      id,
    );
    const sources = [ref.link, ref.crossCheck];
    assert(
      ref.method &&
        new Set(sources.map((url) => new URL(url).host)).size === 2 &&
        sources.every((url) =>
          /^(?:https:\/\/word\.threeher\.cn\/books\/[\da-f]+\/|https:\/\/arlolab\.cn\/wordbooks\/unit-detail\.html\?id=english-[^\s&]+|https:\/\/teachbox\.cn\/morning-read\/[a-z-]+\/[3-9][sx])$/.test(
            url,
          ),
        ),
      id,
    );
    assert(
      ref.matched.length === groups.length &&
        groups.every(
          ([unit, terms], i) => ref.matched[i][0] === unit && ref.matched[i][1] >= terms.length,
        ),
      id,
    );
  } else {
    assert(
      Array.isArray(ref.pages) &&
        ref.pages.length === 2 &&
        ref.pages.every(Number.isSafeInteger) &&
        ref.pages[0] > 0 &&
        ref.pages[1] >= ref.pages[0],
      id,
    );
    assert(
      ref.source === 'visible'
        ? ref.link?.startsWith('https://')
        : ['T', 'N', 'S'].includes(ref.source) && /^[\da-f]{64}$/.test(ref.sha256) && ref.path,
      id,
    );
  }
  if (stage === '高中' && !meta.series) {
    assert(ref.catalogId && ref.catalogCheck === 'title-and-volume', id);
    if (!high.has(publisherId)) high.set(publisherId, []);
    high.get(publisherId).push(volume);
    meta.topics = groups.map(([unit]) => {
      const key = id + '/' + unit;
      const topic = topics.get(key);
      assert(topic, '缺少教材单元主题 ' + key);
      topics.delete(key);
      return topic;
    });
  }
  const pack = groups.map(([label, entries]) => {
    assert(entries.length && label, id);
    const members = entries.map((word) => {
      assert(byHead.has(word), id + ' / ' + label + ' / ' + word);
      used.add(word);
      return byHead.get(word);
    });
    count += members.length;
    units++;
    return [label, members.sort((a, b) => a - b)];
  });
  books.push({ ...meta, groups: pack });
}
assert.equal(used.size, words.length, '词表包含未使用的词条');
assert.equal(topics.size, 0, '存在未对应到书册的主题');
assert(high.size >= 8);
for (const [publisher, volumes] of high) assert.deepEqual(volumes, seniorTitles, publisher);
const atlas = { schema: 1, words, edited, books };
openAtlas(atlas);
const bytes = enc(atlas);
const revision = createHash('sha256').update(bytes).digest('hex');
await output('assets/english-dict/school.json', bytes);
const meta = {
  id: 'school',
  title: '分册学习词库',
  url: 'school.json',
  bytes: bytes.length,
  revision,
  count,
  books: books.length,
  units,
  words: words.length,
};
await output(
  'voyage/atlas-id.js',
  Buffer.from(
    '// Generated by scripts/school-pack.mjs\nexport default ' + JSON.stringify(meta) + ';\n',
  ),
);
console.log(
  JSON.stringify({ ...meta, ipa: words.filter(([, , p]) => p).length, edited: edited.length }),
);
