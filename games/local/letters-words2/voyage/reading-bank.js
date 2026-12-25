import segments from './web-banks.js';

// Only the assembled Pages dev preview can move the less frequent banks to
// this repository's immutable source revision. Never accept a host from HTML.
const preview = import.meta.url.startsWith(
  'https://coffeeeeffoc.github.io/small-games/dev/games/letters-words2/',
)
  ? document.querySelector('meta[name="ciyu-dev-banks"]')?.content.match(/^([0-9a-f]{40}):(\d+)$/)
  : null;
const local = new URL('../assets/voice-banks/', import.meta.url);
const archive = preview
  ? new URL(
      'https://raw.githubusercontent.com/coffeeeeffoc/small-games/' +
        preview[1] +
        '/games/local/letters-words2/assets/voice-banks/',
    )
  : null;

// At most four recent segments in RAM. Persist just the requested clips in
// IndexedDB. No word, note, school selection or profile is sent in requests.
const lookup = new Map();
const sizes = new Map();
for (const [index, [id, items]] of segments.entries()) {
  const base = archive && index >= Number(preview[2]) ? archive : local;
  let start = 0;
  for (const [key, len] of items) {
    lookup.set(key, { id, base, start, end: start + len });
    start += len;
  }
  sizes.set(id, start);
}
export const hasBank = (key) => lookup.has(key);
export const bankEnabled = !!lookup.size;
export const bankOrder = (r) => lookup.get(r.key)?.id || '';
const recent = new Map();

// A bank is transferred once, but only selected clips consume persistent space.
// Keep the plan small even for a selection covering all grades.
export function bankPlan(keys) {
  let bytes = 0,
    transfer = 0;
  const groups = new Map();
  for (const key of keys) {
    const slot = lookup.get(key);
    if (!slot) throw Error('部分读音缺少文件，请刷新后重试');
    const { id, start, end } = slot;
    if (!groups.has(id)) {
      groups.set(id, []);
      transfer += sizes.get(id);
    }
    groups.get(id).push(key);
    bytes += end - start;
  }
  return { groups, bytes, transfer };
}
export async function clipFromBank(key, signal) {
  const slot = lookup.get(key);
  if (!slot) return;
  const { id, base, start, end } = slot;
  let bytes = recent.get(id);
  if (!bytes) {
    const res = await fetch(new URL(id + '.bin', base), {
      signal,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
      redirect: 'error',
    });
    if (!res.ok) throw Error('读音文件暂不可用');
    bytes = await res.arrayBuffer();
    if (bytes.byteLength !== sizes.get(id) || bytes.byteLength > 48 * 1024)
      throw Error('读音文件不完整');
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const actual = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join(
      '',
    );
    if (actual !== id) throw Error('录音校验失败');
    if (signal.aborted) return;
    if (recent.size >= 4) recent.delete(recent.keys().next().value);
    recent.set(id, bytes);
  }
  return new Blob([bytes.slice(start, end)], { type: 'audio/mpeg' });
}
