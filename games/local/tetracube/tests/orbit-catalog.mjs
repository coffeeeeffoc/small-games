// Use two disposable guests on the connected local build. Only the daily
// sign-in pays for the sticker, with no grant shortcuts or seeded inventory.
import assert from 'node:assert/strict';
import { suite, press, phase, snap, capture, delay, wait, base } from './orbit-browser-kit.mjs';
import { solve, stars, room } from './orbit-team.mjs';
assert.ok(new URL(base).pathname.includes('/games-test/play/tetracube/'));
const expected = [
  'pulse',
  'swap',
  'slow',
  'prism',
  'dawn',
  'chime',
  'dusk',
  'sea-glass',
  'sakura',
  'sunset',
  'bloom',
  'ice-spark',
  'tea-stickers',
  'portrait',
  'laurel',
  'slide',
  'zoom',
  'dissolve',
];
const photo = async (p, name, after = 180) =>
  assert.deepEqual(await capture(p, 'catalog-' + name, after), []);
const idle = (p) => wait(p, () => !globalThis.__tetracube.snapshot().busy);
const ready = (p) => wait(p, () => globalThis.__tetracube?.snapshot().online);
const empty = (p) => wait(p, () => !Object.keys(globalThis.__tetracube.snapshot().equipped).length);
async function previews(p) {
  await ready(p);
  const { balance, owned, viewport } = await snap(p);
  await press(p, 'shop');
  for (let i = 0; i < expected.length; i++) {
    if (i > 0 && i % 6 === 0) await press(p, 'goods-next');
    const id = expected[i];
    await press(p, 'goods:' + i);
    await phase(p, 'detail');
    await press(p, 'preview');
    await wait(
      p,
      (n) => Object.values(globalThis.__tetracube.snapshot().equipped).includes(n),
      id,
      2000,
    );
    await photo(p, viewport.width + '-' + id, i > 14 ? 65 : 210);
    await press(p, 'hub-back');
    await phase(p, 'shop');
    await empty(p);
  }
  for (const category of [1, 2, 3, 0]) {
    await press(p, 'category:' + category);
    await photo(p, viewport.width + '-tab' + category);
  }
  const end = await snap(p);
  assert.equal(end.balance, balance);
  assert.deepEqual(end.owned, owned);
  await press(p, 'hub-back');
  console.log('18 previews and all categories restored with no deductions', end.viewport);
}
await suite(async (open) => {
  const p = await open(390, 844);
  await previews(p);
  const q = await open(568, 320);
  await previews(q);
  await press(p, 'daily');
  await press(p, 'sign');
  await idle(p);
  await wait(p, () => globalThis.__tetracube.snapshot().balance === 30);
  for (const key of ['hub-back', 'shop', 'category:3', 'goods:0', 'preview', 'confirm:purchase'])
    await press(p, key);
  await photo(p, 'confirmation');
  await press(p, 'trade:purchase');
  await wait(p, () => globalThis.__tetracube.snapshot().owned.includes('tea-stickers'));
  await idle(p);
  assert.equal((await snap(p)).balance, 10);
  await photo(p, 'receipt');
  await p.reload({ waitUntil: 'domcontentloaded' });
  await ready(p);
  await wait(p, () => globalThis.__tetracube.snapshot().owned.includes('tea-stickers'));
  await press(p, 'battle');
  await press(p, 'create-room');
  await press(p, 'create');
  await phase(p, 'room');
  await press(p, 'share-room');
  await wait(p, () => !!globalThis.__qaInvite?.url);
  const link = await p.evaluate(() => globalThis.__qaInvite.url);
  await q.goto(link, { waitUntil: 'domcontentloaded' });
  await phase(q, 'join');
  await press(q, 'join');
  await phase(q, 'room');
  assert.equal((await room(p)).code, (await room(q)).code);
  await Promise.all(
    [p, q].map(async (page) => {
      await press(page, 'ready');
      await phase(page, 'playing');
      await wait(page, () => globalThis.__tetracube.snapshot().room.ms >= 2800);
    }),
  );
  await press(q, 'more-open');
  await press(q, 'emote:2');
  assert.ok((await snap(q)).toast.includes('解锁'));
  await photo(q, 'locked');
  await press(p, 'more-open');
  await press(p, 'emote:2');
  await wait(q, () => globalThis.__tetracube.snapshot().room.emote === 2);
  await photo(q, 'received', 75);
  await press(q, 'drop');
  for (let k = 0; k < 5; k++) {
    await solve(p, k);
    await stars(q, 0, k + 1);
    if (k < 4) await delay(p, 580);
  }
  await phase(q, 'result');
  await phase(p, 'result');
  assert.deepEqual((await room(q)).stars, (await room(p)).stars);
  console.log(
    '20-coin pack persisted, unowned sticker was blocked, the partner received an owned sticker, both settled',
  );
});
