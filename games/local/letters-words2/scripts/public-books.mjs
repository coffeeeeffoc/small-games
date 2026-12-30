// Preserve the old file IDs and the verified unit references. A distributable
// build never copies old textbook glosses, transcription order or unverified
// legacy lists into its assets. No network or PDF is required.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { validateEntries } from '../engine.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const materials = join(root, 'assets', 'english-dict');
const source = (name) => readFile(join(root, 'data/school', name), 'utf8');
const sha = (buffer) => createHash('sha256').update(buffer).digest('hex');
const encode = (data) => Buffer.from(JSON.stringify(data) + '\n');
const display = new Map(
  Object.entries({
    august: 'August',
    vcd: 'VCD',
    dvd: 'DVD',
    pacific: 'Pacific',
    internet: 'Internet',
  }),
);

export async function publicBooks() {
  const dictionary = new Map(),
    files = new Map();
  for (const name of ['words.tsv', 'extra.tsv']) {
    for (const row of (await source(name)).trimEnd().split(/\r?\n/)) {
      const [word, meaning, phonetic, gloss, kind] = row.split('\t');
      assert(!dictionary.has(word), word);
      assert(
        ['E', 'D'].includes(gloss) &&
          (phonetic ? ['C', 'E'].includes(kind) : kind === '-' && word.includes(' ')),
        word,
      );
      validateEntries([{ word, meaning, phonetic }]);
      dictionary.set(word, {
        word,
        meaning,
        phonetic,
        ...(phonetic ? { supplemental: kind === 'C' ? 'cmu' : 'editorial' } : {}),
      });
    }
  }
  const catalog = JSON.parse(await readFile(join(materials, 'catalog.json')));
  const books = [];
  function add(meta, groups, exam = false) {
    const entries = [];
    for (const [unit, items] of groups) {
      const heads = [...new Set(items)];
      assert(unit && heads.length > 0, meta.id);
      heads.sort((a, b) =>
        a.toLowerCase() < b.toLowerCase()
          ? -1
          : a.toLowerCase() > b.toLowerCase()
            ? 1
            : a < b
              ? -1
              : a > b
                ? 1
                : 0,
      );
      for (const word of heads) {
        const row = dictionary.get(word);
        assert(row, meta.id + ' / ' + word);
        const name = (exam ? display.get(word) : null) || word;
        const entry = { ...row, word: name, unit, ordinal: entries.length + 1 };
        validateEntries([entry]);
        entries.push(entry);
      }
    }
    const data = encode({ id: meta.id, entries });
    const url = 'books/' + meta.id + '.json';
    assert(!files.has(url) && /^[a-z\d-]+$/.test(meta.id));
    files.set(url, data);
    books.push({
      ...meta,
      count: entries.length,
      units: [...groups.keys()],
      unitCount: groups.size,
      url,
      revision: sha(data),
      bytes: data.length,
    });
  }
  for (const b of catalog.books) {
    if (!b.verification) continue;
    assert(b.publisherId === 'fltrp' && b.verification.status === 'pdf-reviewed');
    const raw = await readFile(join(materials, b.url));
    assert.equal(sha(raw), b.revision, b.id);
    const groups = new Map(b.units.map((unit) => [unit, []]));
    for (const { unit, word } of JSON.parse(raw).entries) groups.get(unit).push(word);
    const { id, title, publisherId, publisher, grade, volume, edition } = b;
    add(
      {
        id,
        title,
        publisherId,
        publisher,
        grade,
        volume,
        edition,
        stage: grade < 7 ? '小学' : '初中',
        source: '按教材单元选词，独立释义与参考音标',
        verification: {
          status: 'unit-index',
          unitGranularity: b.verification.unitGranularity,
          notes: '按核验版册名和分组定位，单元内按字母排序，释义和音标独立编写或来自开放词典。',
          evidence: b.verification.evidence.map(({ pageUrl, pages, sha256 }) => ({
            pageUrl,
            pages,
            sha256,
          })),
        },
      },
      groups,
    );
  }
  const sourceBooks = books.length;
  assert.equal(sourceBooks, 26);
  const words = (await source('junior.txt')).trim().split(/\r?\n/);
  assert.equal(new Set(words).size, words.length);
  const groups = new Map();
  for (let i = 0; i < words.length; i += 50)
    groups.set('第 ' + (i / 50 + 1) + ' 组', words.slice(i, i + 50));
  add(
    {
      id: 'ecdict-zk',
      title: '初中 · 中考综合词汇',
      stage: '综合',
      publisherId: 'exam',
      publisher: '综合词表',
      grade: null,
      volume: null,
      kind: 'exam',
      source: 'ECDICT · zk 标签',
    },
    groups,
    true,
  );
  const publishers = catalog.publishers.filter((p) => p.id === 'fltrp' || p.id === 'exam');
  const value = {
    schema: catalog.schema,
    note: '分册选词，释义和音标独立于教材。中考综合按词典标签筛选。',
    sources: catalog.sources.filter((s) => s.id !== 'kajweb'),
    books,
    publishers,
  };
  files.set('catalog.json', encode(value));
  files.set('publishers.json', encode(publishers));
  return { files, catalog: value };
}
export async function writePublicBooks(dir) {
  // dir is a script-owned build destination, never the source vocabulary.
  assert(
    [
      join(root, 'dist', 'assets', 'english-dict'),
      join(root, 'build', 'wechatgame', 'resources', 'english-dict'),
      join(root, 'build', 'biligame', 'resources', 'english-dict'),
    ].includes(dir),
  );
  const { files } = await publicBooks();
  await mkdir(join(dir, 'books'), { recursive: true });
  for (const [name, data] of files) await writeFile(join(dir, name), data);
}
