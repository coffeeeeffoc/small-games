// Produce an immutable, allow-listed object tree. Nothing is uploaded here.
// Invocation from this game's directory: node scripts/static-assets.mjs [--include-books-for-review]
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { publicBooks } from './public-books.mjs';
import supplement from '../voyage/supplement.js';
import atlas from '../voyage/atlas-id.js';
import { recordingWords, recording } from '../voyage/audio.js';
import { safeBookPath } from '../voyage/resources.js';

const args = process.argv.slice(2);
const includeBooks = args.includes('--include-books-for-review');
const bundledOnly = args.includes('--bundled-only');
assert(
  args.every((a) => ['--include-books-for-review', '--bundled-only'].includes(a)),
  'Unknown static export option',
);
const root = new URL('../', import.meta.url);
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex');
const json = (v) => Buffer.from(JSON.stringify(v) + '\n', 'utf8');
const files = new Map();
async function file(name) {
  const src = new URL(name, root);
  assert(src.href.startsWith(root.href));
  const s = await stat(src);
  assert(
    s.isFile() && s.size > 0 && s.size <= 1_500_000,
    'File size outside release range: ' + name,
  );
  return readFile(src);
}
const ready = await publicBooks();
const catalog = includeBooks
  ? JSON.parse(await file('assets/english-dict/catalog.json'))
  : ready.catalog;
const books = [atlas, supplement.senior, ...catalog.books];
for (const book of books) {
  assert(safeBookPath(book.url));
  const path = 'english-dict/' + book.url;
  const raw = (!includeBooks && ready.files.get(book.url)) || (await file('assets/' + path));
  assert.equal(raw.length, book.bytes);
  assert.equal(hash(raw), book.revision, path + ' changed. Rebuild and review the catalog.');
  files.set(path, raw);
}
files.set('english-dict/catalog.json', json(catalog));
files.set('english-dict/LICENSE-ECDICT.txt', await file('assets/english-dict/LICENSE-ECDICT.txt'));
files.set('english-dict/LICENSE-SCHOOL.txt', await file('assets/english-dict/LICENSE-SCHOOL.txt'));
files.set('english-dict/phonetics.json', json(supplement.phones));
const sources = {};
for (const word of recordingWords().sort()) {
  const r = recording({ word });
  if (bundledOnly && !r.local) continue;
  assert(
    r.author &&
      r.source.startsWith('https://commons.wikimedia.org/wiki/File:') &&
      /^(?:[a-z]+|f\d+)$/.test(r.key),
  );
  const key = 'voice/' + r.key + '.mp3';
  assert(!files.has(key));
  const blob = await file(r.local || 'outputs/' + key);
  assert(
    blob.length > 100 &&
      blob.length <= 500000 &&
      (blob.toString('ascii', 0, 3) === 'ID3' ||
        (blob[0] === 255 && [251, 243, 242].includes(blob[1]))),
    'Invalid MP3 ' + word,
  );
  files.set(key, blob);
  sources[key] = {
    author: r.author,
    source: r.source,
    license: r.licenseName,
    licenseURL: r.licenseURL,
    conversion:
      r.local || r.key.match(/^f\d+/) ? 'Converted to MP3, mono 24 kHz' : 'Wikimedia MP3 transcode',
  };
}
files.set(
  'voice/credits.json',
  json({ attribution: 'Wikimedia Commons, license per file', sources }),
);
const bookCount = catalog.books.length + atlas.books + 1;
const manifest = json({
  schema: 1,
  books: bookCount,
  recordings: Object.keys(sources).length,
  reviewOnly: includeBooks,
  files: Object.fromEntries(
    [...files].map(([name, data]) => [name, { bytes: data.length, sha256: hash(data) }]),
  ),
});
const release = 'ciyu-' + hash(manifest).slice(0, 16);
files.set('manifest.json', manifest);
const output = new URL('outputs/static/' + release + '/', root);
for (const name of ['english-dict/books/', 'voice/'])
  await mkdir(new URL(name, output), { recursive: true });
let bytes = 0;
for (const [name, data] of files) {
  const url = new URL(name, output);
  assert(url.href.startsWith(output.href));
  await writeFile(url, data);
  assert.equal(hash(await readFile(url)), hash(data));
  bytes += data.length;
}
console.log(
  JSON.stringify({
    release,
    path: fileURLToPath(output),
    books: bookCount,
    recordings: Object.keys(sources).length,
    reviewOnly: includeBooks,
    files: files.size,
    bytes,
  }),
);
