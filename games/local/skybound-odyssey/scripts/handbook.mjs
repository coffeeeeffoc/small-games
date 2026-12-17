// Build a small, offline-first companion to the game. Use a fresh directory:
// never pick up previous APKs, credentials, local saves or unlisted outputs.
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, copyFile, readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { buildId, sha256 } from './identity.mjs';
import { JOURNEY, SCENES } from '../src/content.mjs';

const { values } = parseArgs({
  options: { android: { type: 'boolean' }, tour: { type: 'boolean' } },
});
const json = async (path) => JSON.parse(await readFile(path, 'utf8'));
const { version } = await json('package.json');
const runtime = await buildId();
const { files } = await json('publishing/media-validation.json');
const trailer = 'promo/videos/skybound-1920x1080.mp4';
const captions = [
  '从石桥下起跳，雪林上方浮现一头发光的鲸',
  '沿红枫树枝随弯道转向',
  '迎着彩虹展翼，越过悬瀑间的逆风',
  '落在鹰背，看清前方升起的赤晶',
  '跟着溪水滑过草甸，与老虎同向奔跑',
  '列车迎面驶来，前方铁轨出现缺口',
  '车流之间，高架断口的双弧亮起',
  '贴着浪壁滑行，鲸尾轻掠海面',
  '穿过岩柱，借风飞越熔岩',
  '越过空间站的太阳翼，穿向星门',
];

await mkdir('outputs', { recursive: true });
const kit = await mkdtemp('outputs/无界滑行-星海之旅-');
await mkdir(kit + '/画页');
const ledger = {};
async function include(name, src, expected) {
  assert.match(expected, /^[a-f0-9]{64}$/);
  const file = kit + '/' + name;
  await copyFile(src, file);
  ledger[name] = await sha256(file);
  assert.equal(ledger[name], expected, 'Check the source for ' + src);
}
async function media(name, path) {
  await include(name, 'publishing/' + path, files[path].sha256);
}

await include('无界滑行.html', 'outputs/无界滑行.html', await sha256('outputs/无界滑行.html'));
for (const name of ['couriers.webp', 'skyport.webp', 'compass.svg', 'icon.png']) {
  await include('画页/' + name, 'art/' + name, await sha256('art/' + name));
}
await media('十境实录.mp4', 'gameplay/videos/tilt-journey-1920x1080.mp4');
await media('穿越十境.mp4', trailer);
await media('画页/title.jpg', 'promo/images/skybound-1920x1080.jpg');

const gallery = [];
assert.equal(captions.length, JOURNEY.length);
for (const [i, key] of JOURNEY.entries()) {
  const number = String(i + 1).padStart(2, '0');
  const path = `gameplay/screenshots/${number}-${key}-1920x1080.jpg`;
  const target = `画页/${number}.jpg`;
  await media(target, path);
  const { width, height, distance } = files[path];
  gallery.push(`<a href="${target}"><figure>
    <img src="${target}" alt="${captions[i]}" width="${width}" height="${height}" loading="lazy" style="height:auto">
    <figcaption>${SCENES[key].name}<small>${distance.toLocaleString('en-US')} m</small></figcaption>
  </figure></a>`);
}

if (values.android) {
  const apk = await json('outputs/android-preview.json');
  assert.equal(apk.runtime, runtime, 'Run pnpm preview:android with the same offline build');
  assert.equal(apk.debug, true);
  assert.equal(apk.internet, false);
  assert.equal(apk.package, 'com.coffeeeeffoc.skybound.preview');
  await include('无界滑行-安卓试玩.apk', 'outputs/skybound-android-preview.apk', apk.sha256);
}
if (values.tour) {
  const tour = await json('outputs/mobile.json');
  assert.equal(tour.runtime, runtime, 'Verify the tour video from the same offline build');
  const path = 'outputs/tour-mobile-1080p60.mp4';
  await include('观赏.mp4', path, tour.files[path].sha256);
}
async function render(name, path, bom = '') {
  const source = await readFile('scripts/' + path, 'utf8');
  const content = source
    .replace(/<!-- (android|tour) -->([\s\S]*?)<!-- \/\1 -->/g, (_, feature, extra) =>
      values[feature] ? extra : '',
    )
    .replace('<!-- Gallery -->', gallery.join('\n'))
    .replaceAll('{{VERSION}}', version)
    .replaceAll('{{DURATION}}', String(Math.round(files[trailer].seconds)));
  assert.doesNotMatch(content, /{{[A-Z]+}}|<!-- \/?(android|tour|Gallery) -->/);
  await writeFile(kit + '/' + name, bom + content, { flag: 'wx' });
  ledger[name] = await sha256(kit + '/' + name);
}
await render('星海手册.html', 'handbook.template.html');
await render('试玩说明.txt', 'handbook.txt', '\uFEFF');
assert.equal(await buildId(), runtime);
await writeFile('outputs/handbook.json', JSON.stringify({ kit, runtime, ledger }, null, 2) + '\n');
console.log('离线试玩手册', kit + '/星海手册.html');
