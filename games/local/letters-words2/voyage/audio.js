import voices from './voices.js';
import archive from './speaker-index.js';
import { componentPhones } from './lexicon.js';
import { mirror } from './resources.js';
import { alternateSpelling } from './spellings.js';

// Each key maps to one pre-verified file. Keep proper names and abbreviations
// separate from unrelated common words (US / us, WHO / who, IT / it).
const clips = new Map();
for (const row of archive.table.split('~')) {
  clips.set(row.slice(0, row.indexOf('|')), row);
}
// Expand credits only for clips that are actually requested. This keeps the
// entire speaker and filename index out of the startup object graph.
function clip(word) {
  const row = clips.get(word);
  if (!row) return null;
  const [, n, ref, alias] = row.split('|');
  const [prefix, ext, kind, author, licenseName, licenseURL] =
    archive.groups[parseInt(ref.slice(2), 36)];
  const path = ref[0] + '/' + ref.slice(0, 2);
  const file = prefix + (alias || word.replaceAll(' ', '_')) + ext;
  return { key: 'f' + parseInt(n, 36), path, file, kind, author, licenseName, licenseURL };
}
const senses = new Map(
  (archive.variants || []).map(([word, label, phonetic, other, alt]) => [
    word,
    [
      { word, label, phonetic },
      { word: word + '#2', label: other, phonetic: alt },
    ],
  ]),
);
export function readingPair(entry) {
  return senses.get(entry.displayWord || entry.word);
}
const sensitive = new Set(
  'us uk it am pm pe ok tv id cd pc gps un ai i may march august china job nice turkey polish reading mobile union who led'.split(
    ' ',
  ),
);
export const coverage = clips.size + Object.keys(voices.files).length;
export const bundled = Object.values(voices.files).filter((v) => v[2]).length;
export const license = 'https://creativecommons.org/licenses/by-sa/3.0/';
export const recordingWords = () => [...Object.keys(voices.files), ...clips.keys()];
const recordingId = (word) =>
  word === word.toUpperCase() || sensitive.has(word.toLowerCase()) ? word : word.toLowerCase();
function exactRecording(id) {
  const old = Object.hasOwn(voices.files, id) ? voices.files[id] : null;
  return old
    ? {
        key: id,
        path: old[0],
        file: 'En-us-' + id + '.ogg',
        kind: 'us',
        author: voices.authors[old[1]],
        licenseName: 'CC BY-SA 3.0',
        licenseURL: license,
        local: !!old[2],
      }
    : clip(id);
}
export function recording(entry) {
  const word = (entry.displayWord || entry.word).trim().replaceAll('’', "'").replace(/[!?]$/, '');
  const lower = word.toLowerCase();
  const id = recordingId(word);
  let item = exactRecording(id),
    recordedAs = '';
  if (!item && (id === lower || id === 'OK')) {
    const variant = alternateSpelling(id);
    // A final full stop in a sentence is silent. Preserve abbreviations such as No.
    recordedAs = variant || (id.includes(' ') && /[a-z]\.$/.test(id) ? id.slice(0, -1) : '');
    if (recordedAs) item = exactRecording(recordingId(recordedAs));
  }
  if (!item) return null;
  const { key, path, kind, file, author, licenseName, licenseURL } = item;
  const name = encodeURIComponent(file);
  const common =
    'https://upload.wikimedia.org/wikipedia/commons/transcoded/' +
    path +
    '/' +
    name +
    '/' +
    name +
    '.mp3';
  return {
    key,
    kind,
    author,
    licenseName,
    licenseURL,
    accent:
      {
        us: '美式',
        uk: '英式',
        gb: '英式',
        au: '澳大利亚',
        ca: '加拿大',
        in: '印度',
        nz: '新西兰',
      }[kind] || '英语',
    source: 'https://commons.wikimedia.org/wiki/File:' + name,
    recordedAs,
    local: item.local ? 'assets/voice/' + key + '.mp3' : '',
    urls: mirror ? [mirror + '/voice/' + key + '.mp3', common] : [common],
  };
}

// Keep the offline cache in sync with the actual playback controls and their
// attribution. A phrase may have a complete recording, individual words or both.
export function detailReadings(entry) {
  const readings = [];
  const add = (item, label) => {
    const source = recording(item);
    if (source) readings.push({ label, source });
  };
  for (const item of readingPair(entry) || [entry]) add(item, item.label || '');
  if (!entry.phonetic) {
    for (const part of componentPhones(entry)) add(part, part.word);
  }
  return readings;
}

// A word may also occur in several phrases. Count and cache its recording once.
export function* pendingReadings(deck, stored) {
  const have = new Set(stored);
  for (const entry of deck) {
    for (const { source } of detailReadings(entry)) {
      if (source.local || have.has(source.key)) continue;
      have.add(source.key);
      yield source;
    }
  }
}

export function feedbackPort(create) {
  const sounds = new Map();
  return {
    play(name = 'wood') {
      if (!['wood', 'ink', 'drop'].includes(name)) return;
      try {
        if (!sounds.has(name)) sounds.set(name, create('assets/ui/' + name + '.wav'));
        const sound = sounds.get(name);
        sound.stop();
        sound.play();
      } catch {
        /* Optional host capability. */
      }
    },
    stop() {
      for (const s of sounds.values()) s.stop();
    },
    dispose() {
      for (const s of sounds.values()) s.dispose();
      sounds.clear();
    },
  };
}
