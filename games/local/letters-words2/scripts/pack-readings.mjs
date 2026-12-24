// Compress repeated attribution fields without dropping the exact file name,
// speaker, URL or license. --refresh only after verify-readings.py completed.
// A normal build/test is local and uses the reviewed, versioned metadata.
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import voices from '../voyage/voices.js';

const root = new URL('../', import.meta.url);
const path = (name) => new URL(name, root);
const load = async (name) => JSON.parse(await readFile(path(name)));
const src = 'data/spoken.jsonl',
  target = 'voyage/speaker-index.js';
const args = process.argv.slice(2);
assert(args.every((a) => ['--refresh', '--check'].includes(a)) && args.length <= 1);
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const items = [];
if (args.includes('--refresh')) {
  const verified = await load('outputs/commons/playable.json');
  for (const word of Object.keys(verified).sort()) {
    const r = verified[word],
      proof = await load('outputs/commons/originals/' + r.id + '.json');
    assert.equal(r.word, word);
    assert.equal(r.sha1, proof.sha1);
    assert(proof.length > 0.18 && proof.length < 5);
    const raw = await readFile(path('outputs/voice/f' + r.id + '.mp3'));
    assert.equal(sha(raw), proof.sha256);
    items.push({ ...r, mp3: proof.sha256, ms: Math.round(1000 * proof.length) });
  }
} else {
  for (const line of (await readFile(path(src), 'utf8')).trimEnd().split(/\r?\n/))
    items.push(JSON.parse(line));
}
// Only these exact page and title pairs may play as two senses of a headword.
// Keep the main IPA in sync with the school dictionary used for practice.
const mainPhones = new Map(
  (await readFile(path('data/school/words.tsv'), 'utf8'))
    .trimEnd()
    .split(/\r?\n/)
    .map((line) => {
      const [word, , ipa] = line.split('\t');
      return [word, ipa];
    }),
);
const variants = [];
const expected = new Map();
for (const line of (await readFile(path('data/school/variants.tsv'), 'utf8'))
  .trimEnd()
  .split(/\r?\n/)) {
  const [word, primary, first, name, other, ipa, second, alt, extra] = line.split('\t');
  assert(
    !extra && /^[a-z]+$/.test(word) && mainPhones.get(word) && ipa && ipa !== mainPhones.get(word),
    word,
  );
  assert(primary && other && primary !== other && !expected.has(word));
  variants.push([word, primary, mainPhones.get(word), other, ipa]);
  for (const [label, number, filename] of [
    [word, first, name],
    [word + '#2', second, alt],
  ]) {
    assert(filename.split('-').at(-1) && filename.includes('-' + word) && filename.match(/[-_]/));
    const tail = filename.slice(filename.indexOf('-' + word) + word.length + 1);
    assert(/^(?:[-_][a-z0-9()_-]+)?\.(?:ogg|oga|wav)$/.test(tail), filename);
    expected.set(label, [Number(number), filename]);
  }
}
const keys = new Set(),
  ids = new Set(),
  labels = new Map();
const groups = [],
  table = [];
for (const row of items) {
  const { word, id, kind, file, author, license, licenseUrl } = row;
  assert(
    (expected.has(word) || /^[a-zA-Z]+(?:[ '-][a-zA-Z]+)*$/.test(word)) &&
      word.length <= 55 &&
      !keys.has(word),
    word,
  );
  assert(!Object.hasOwn(voices.files, word));
  assert(Number.isSafeInteger(id) && id > 0 && !ids.has(id));
  keys.add(word);
  ids.add(id);
  assert(['us', 'uk', 'gb', 'au', 'ca', 'nz', 'in', 'en'].includes(kind));
  const match = /^CC (BY(?:-SA)?) ([234]\.0)( us)?$/.exec(license);
  assert(match || license === 'CC0' || license === 'Public domain');
  const terms = match
    ? 'licenses/' + match[1].toLowerCase() + '/' + match[2] + (match[3] ? '/us/' : '/')
    : 'publicdomain/zero/1.0/';
  assert.equal(
    licenseUrl,
    license === 'Public domain'
      ? 'https://commons.wikimedia.org/wiki/Template:PD-self'
      : 'https://creativecommons.org/' + terms,
  );
  assert(author && !/[<>]/.test(author) && author.length < 116);
  assert(/^[a-f0-9]{40}$/.test(row.sha1) && /^[a-f0-9]{64}$/.test(row.mp3));
  assert(row.ms >= 180 && row.ms <= 5000 && row.size > 0 && row.size <= 600000);
  let prefix = 'En-' + kind + '-';
  if (kind === 'en') {
    const [speaker, recorder] = author.split('Recorder:').map((x) => x.trim().replaceAll(' ', '_'));
    assert(speaker.startsWith('Speaker:_') && recorder);
    const head = 'LL-Q1860_(eng)-' + speaker.slice(9);
    prefix = file.startsWith(head + '-') ? head + '-' : head + '_(' + recorder + ')-';
  }
  const suffix = file.slice(file.lastIndexOf('.'));
  assert(
    !file.includes('/') &&
      !file.includes('\\') &&
      file.startsWith(prefix) &&
      ['.wav', '.oga', '.ogg'].includes(suffix),
  );
  const name = file.slice(prefix.length, -suffix.length);
  if (expected.has(word)) {
    assert.deepEqual([id, file], expected.get(word), word);
    assert(name.startsWith(word.split('#')[0]));
    expected.delete(word);
  } else {
    assert.equal(name.replaceAll('_', ' ').toLowerCase(), word.toLowerCase());
    if (
      word.toUpperCase() === word ||
      /^(?:us|uk|it|am|pm|pe|ok|tv|id|cd|pc|gps|un|ai|i|may|march|august|china|job|nice|turkey|polish|reading|mobile|union|who|led)$/i.test(
        word,
      )
    )
      assert.equal(name, word);
  }
  const label = [prefix, suffix, kind, author, license, licenseUrl];
  const signature = JSON.stringify(label);
  if (!labels.has(signature)) labels.set(signature, groups.push(label) - 1);
  const hash = row.path.slice(-2);
  assert(/^[a-f0-9]{2}$/.test(hash) && row.path === hash[0] + '/' + hash);
  const fixed = name === word.replaceAll(' ', '_') ? '' : '|' + name;
  table.push(
    word + '|' + id.toString(36) + '|' + hash + labels.get(signature).toString(36) + fixed,
  );
}
assert.equal(expected.size, 0, 'Missing recordings for ' + [...expected.keys()].join(', '));
const moduleText =
  '// Generated by scripts/pack-readings.mjs. Per-clip attribution in data/spoken.jsonl.\nexport default ' +
  JSON.stringify({ groups, variants, table: table.join('~') }) +
  ';\n';
if (args.includes('--check'))
  assert.equal((await readFile(path(target), 'utf8')).replaceAll('\r\n', '\n'), moduleText);
else {
  if (args.includes('--refresh'))
    await writeFile(path(src), items.map((r) => JSON.stringify(r) + '\n').join(''));
  await writeFile(path(target), moduleText);
}
console.log(
  JSON.stringify({
    additional: items.length,
    variants: variants.length,
    phrases: items.filter((r) => r.word.includes(' ')).length,
    groups: groups.length,
    bytes: Buffer.byteLength(moduleText),
  }),
);
