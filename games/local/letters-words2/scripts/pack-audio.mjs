// Store verified complete MP3s in bounded, content-addressed resources. The
// browser checks and slices a single clip. WeChat keeps its small separate set.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, readdir, unlink } from 'node:fs/promises';
import { pendingReadings, recording, recordingWords } from '../voyage/audio.js';
import { openAtlas, unpackTextbook } from '../voyage/school.js';
import { publicBooks } from './public-books.mjs';

const root = new URL('../', import.meta.url);
const source = (file) => new URL(file, root);
const folder = source('assets/voice-banks/');
const moduleFile = source('voyage/web-banks.js');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const checking = process.argv.includes('--check');
assert(process.argv.length === 3 && (checking || process.argv[2] === '--pack'));
const list = recordingWords()
  .sort()
  .map((word) => recording({ word }))
  .filter((r) => !r.local);
const byKey = new Map(list.map((r) => [r.key, r]));
assert.equal(byKey.size, list.length);
const extras = new Map(
  (await readFile(source('data/spoken.jsonl'), 'utf8'))
    .trimEnd()
    .split(/\r?\n/)
    .map((line) => {
      const row = JSON.parse(line);
      return ['f' + row.id, row];
    }),
);
for (const [key, row] of extras) {
  const r = byKey.get(key);
  assert(
    r &&
      r.author === row.author &&
      r.kind === row.kind &&
      r.licenseName === row.license &&
      r.licenseURL === row.licenseUrl,
  );
  assert.equal(decodeURIComponent(r.source.split('/wiki/File:')[1]), row.file);
  assert(r.urls.at(-1).includes('/transcoded/' + row.path + '/'));
}
// Older single-word recordings may exceed the target. Never split a clip.
const target = 32 * 1024;
const limit = 48 * 1024;
// A typical selection is a school unit, not an alphabetical range. Co-locate
// similarly common words by their first shared unit (current senior books
// first). A frequent article should not force downloads of many rare words.
async function orderForStudy(records) {
  const books = openAtlas(JSON.parse(await readFile(source('assets/english-dict/school.json'))));
  const { files, catalog } = await publicBooks();
  const rank = (b) => (b.stage === '高中' && !b.series ? 0 : 1);
  const usage = new Map();
  let index = 0;
  for (const book of [...books]
    .sort((a, b) => rank(a) - rank(b))
    .concat(catalog.books.filter((b) => b.verification))) {
    const { entries } = book.sync ? unpackTextbook(book) : JSON.parse(files.get(book.url));
    const units = new Map();
    for (const entry of entries) {
      if (!units.has(entry.unit)) units.set(entry.unit, []);
      units.get(entry.unit).push(entry);
    }
    for (const deck of units.values()) {
      for (const { key } of pendingReadings(deck, [])) {
        if (!usage.has(key)) usage.set(key, { first: index, count: 0 });
        usage.get(key).count++;
      }
      index++;
    }
  }
  const band = (key) => Math.ceil(Math.log2((usage.get(key)?.count || 0) + 1));
  const first = (key) => usage.get(key)?.first ?? index;
  return [...records].sort((a, b) => band(b.key) - band(a.key) || first(a.key) - first(b.key));
}
const chunks = [];
let total = 0;
const validMP3 = (x, k) => {
  assert(x.length >= 460 && x.length < 50000 && x.toString('ascii', 0, 3) === 'ID3', k);
  if (extras.has(k)) assert.equal(sha(x), extras.get(k).mp3, k);
};
if (checking) {
  const data = (await import('../voyage/web-banks.js')).default;
  for (const [id, index] of data) {
    assert(/^[a-f0-9]{64}$/.test(id));
    const payload = await readFile(new URL(id + '.bin', folder));
    assert(
      payload.length <= limit &&
        (payload.length <= target || index.length === 1) &&
        sha(payload) === id,
      id,
    );
    let offset = 0;
    for (const [key, length] of index) {
      assert(byKey.delete(key), key);
      assert(Number.isSafeInteger(length) && length > 0);
      validMP3(payload.subarray(offset, offset + length), key);
      offset += length;
    }
    assert.equal(offset, payload.length);
    total += offset;
    chunks.push([id, index]);
  }
  assert.equal(byKey.size, 0);
  assert.equal((await readdir(folder)).filter((f) => f.endsWith('.bin')).length, chunks.length);
} else {
  await mkdir(folder, { recursive: true });
  let entries = [],
    buffers = [],
    size = 0;
  async function flush() {
    if (!size) return;
    const payload = Buffer.concat(buffers);
    const id = sha(payload);
    await writeFile(new URL(id + '.bin', folder), payload);
    chunks.push([id, entries]);
    entries = [];
    buffers = [];
    size = 0;
  }
  for (const { key } of await orderForStudy(list)) {
    const dir = extras.has(key) ? 'voice' : 'compact';
    assert(/^(?:[a-z]+|f[1-9]\d+)$/.test(key));
    const bytes = await readFile(source('outputs/' + dir + '/' + key + '.mp3'));
    validMP3(bytes, key);
    assert(bytes.length <= limit, key);
    if (size + bytes.length > target) await flush();
    entries.push([key, bytes.length]);
    buffers.push(bytes);
    total += bytes.length;
    size += bytes.length;
  }
  await flush();
  const text =
    '// Generated by scripts/pack-audio.mjs. Original filenames and licenses in audio.js.\nexport default ' +
    JSON.stringify(chunks) +
    ';\n';
  await writeFile(moduleFile, text);
  // Remove only superseded, hash-identified outputs of this generator.
  const keep = new Set(chunks.map(([hash]) => hash + '.bin'));
  for (const name of await readdir(folder)) {
    if (!keep.has(name) && /^[a-f0-9]{64}\.bin$/.test(name)) {
      const f = new URL(name, folder);
      assert.equal(sha(await readFile(f)) + '.bin', name);
      await unlink(f);
    }
  }
}
console.log(JSON.stringify({ chunks: chunks.length, clips: list.length, bytes: total }));
