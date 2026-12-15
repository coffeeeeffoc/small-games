// Condense the existing screenshots of actual Creator builds. No replacement
// of design references. Only captions and test coordinates in the record.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { root, out } from './orbit-browser-kit.mjs';
import { sourceHash, runtimeManifest } from '../scripts/artifact.mjs';

const design = root + 'docs/design/orbit/';
const actual = design + 'actual/';
const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
const id = await sourceHash();
const digest = (data) => createHash('sha256').update(data).digest('hex');
const screens = {
  home: '390x844-home',
  play: '390x844-playing',
  battle: 'wx-battle',
  shop: '390x844-shop',
  levels: '390x844-levels',
  duel: '390x844-duel',
  pause: '390x844-paused',
  win: '390x844-result',
  settings: '390x844-settings',
  help: '390x844-rotation',
  room: 'online-relay-room',
  match: 'online-queue',
  friends: 'online-friends',
  mail: 'wx-mail',
  tasks: '390x844-daily',
  wheel: '390x844-wheel',
};
const extras = {
  classic: '390x844-classic',
  tiny: '320x568-playing',
  phone: '568x320-duel',
  tablet: 'local-pad-gold',
  'pair-move': 'online-move',
  'pair-rotate': 'online-rotate',
  'pair-clear': 'online-pair-result',
  'relay-wait': 'online-relay-watch',
  'race-win': 'online-race-result',
  storm: 'online-storm',
  emote: 'online-emote',
  loss: 'online-disconnected',
  detach: 'online-detach',
  reopen: 'online-online-menu',
  arrival: 'online-invite-tab',
  preview: 'local-try-dawn',
  supply: 'local-equipped',
  receipt: 'local-paid-history',
  dev: 'local-dev',
  'hand-off': 'local-pass',
  'pass-score': 'local-pass-score',
  styles: 'catalog-390-tab2',
  transitions: 'catalog-390-tab3',
  effect: 'catalog-390-ice-spark',
  sakura: 'catalog-568-sakura',
  pack: 'catalog-confirmation',
  'paid-emote': 'catalog-received',
  gear: 'online-equipped',
  dual: 'online-dm',
  'wx-shop': 'wx-shop',
  'wx-progress': 'wx-progress',
  'wx-gear': 'wx-equipped',
  'wx-draw': 'wx-history',
  'wx-queue': 'wx-queue',
  'wx-theme': 'wx-theme',
  'wx-rewards': 'wx-signed',
  'wx-chat': 'wx-chat',
  'wx-time': 'wx-times',
  'wx-board': 'wx-points',
  'wx-wait': 'wx-lobby',
  'wx-invite': 'wx-invite',
  'wx-pair': 'wx-pairrotate',
  'wx-sync': 'wx-bothready',
  'wx-paired': 'wx-pairwin',
  'wx-loss': 'wx-relayloss',
  'wx-watch': 'wx-relaywait',
  'wx-pilot': 'wx-relaypilot',
  'wx-relay-end': 'wx-relaywin',
  'wx-start': 'wx-home',
  'wx-core': 'wx-challenge',
  'wx-room': 'wx-room',
  'wx-end': 'wx-defeat',
  'web-end': 'web-victory',
  'wx-emote': 'wx-reply',
  'wx-rotation': 'wx-rotate',
};
const simulator = await json(out + 'simulator.json');
const teams = await json(out + 'simulator-teams.json');
assert.equal(teams.hash, id);
assert.ok(teams.polls >= 5);
simulator.screens.push(...teams.screens);
assert.equal(simulator.hash, id);
assert.equal((await json(root + 'dist/build-info.json')).sourceHash, id);
assert.equal((await json(root + 'publishing/media-manifest.json')).sourceHash, id);
const folder = process.env.TETRACUBE_BATCH;
assert.ok(folder, 'Point TETRACUBE_BATCH at the completed build:games output');
const jobs = (await json(path.join(folder, 'builds.json'))).targets;
const h5 = jobs.find((t) => t.type === 'h5').variants.find((v) => v.game === 'tetracube');
const wx = jobs.find((t) => t.type === 'minigame').variants.find((v) => v.game === 'tetracube');
assert.equal(wx.apiUrl, h5.apiUrl);
const archive = await readFile(path.join(folder, 'taptap-h5', h5.zip));
assert.equal(digest(archive), h5.sha256);
const web = path.join(folder, 'taptap-h5', h5.name, 'dist');
assert.equal((await json(path.join(web, 'build-info.json'))).sourceHash, id);
for (const file of h5.files)
  assert.equal(digest(await readFile(path.join(web, file.path))), file.sha256);
const gamePath = path.join(folder, 'wechat-minigame', wx.directory);
const native = await json(path.join(gamePath, 'wechat-manifest.json'));
assert.equal(native.sourceHash, id);
const nativeFiles = await runtimeManifest(gamePath);
const batch = {
  name: path.basename(folder),
  game: h5.game,
  gameVersion: wx.version,
  sourceHash: id,
  commit: h5.sourceSHA,
  uncommitted: h5.sourceDirty,
  environment: h5.buildType,
  api: h5.apiUrl,
  h5: {
    archive: h5.zip,
    entry: h5.entry,
    bytes: h5.bytes,
    sha256: h5.sha256,
    files: h5.files.length,
    ads: h5.effectiveAdsEnabled,
    dev: h5.devMode,
  },
  wechat: {
    directory: wx.directory,
    preview: native.previewOnly,
    mainBytes: native.mainBytes,
    totalBytes: native.totalBytes,
    files: Object.keys(nativeFiles).length,
    inventorySha256: digest(JSON.stringify(nativeFiles)),
    ads: wx.effectiveAdsEnabled,
    dev: wx.devMode,
  },
};
const sizes = [
  '390x844',
  '320x568',
  '640x360',
  '568x320',
  '844x390',
  '1280x800',
  '1280x720',
  '720x1280',
  '320x640',
];
const summary = {};
const dir = out + 'geometry/';
const checks = (await readdir(dir)).filter((name) => name.endsWith('.json'));
async function geometry(prefix, expected) {
  const pages = checks.filter(
    (name) => name.startsWith(prefix + '-') && !name.startsWith(prefix + '-error-'),
  );
  const all = await Promise.all(pages.map((name) => json(dir + name)));
  const targets = all.flatMap((s) => s.targets);
  assert.equal(pages.length, expected, prefix);
  assert.ok(
    all.every((s) => s.issues.length === 0 && s.sourceHash === id),
    prefix,
  );
  return {
    pages: pages.length,
    controls: targets.length,
    minimumPx: Math.min(...targets.flatMap((v) => [v[3], v[4]])),
  };
}
for (const size of sizes) summary[size] = await geometry(size, 34);
const flows = {};
for (const [name, count] of Object.entries({ catalog: 48, local: 31, online: 45, web: 2 })) {
  flows[name] = await geometry(name, count);
}
const nativeCheck = simulator.screens.map((s) => [s.name, s.page, s.guide, s.controls.length]);
const selected = {};
const guide = await json(out + 'capture/guide.json');
assert.equal(guide.sourceHash, id);
const touchTargets = await json(out + 'capture/guide-targets.json');
const guideClip = await readFile(actual + 'guide.mp4');
await mkdir(actual, { recursive: true });
for (const [key, name] of Object.entries({ ...screens, ...extras })) {
  const isWx = name.startsWith('wx-');
  const shot = isWx
    ? simulator.screens.find((s) => s.name === name.slice(3))
    : await json(dir + name + '.json');
  if (!isWx) {
    assert.equal(shot.sourceHash, id, name);
    assert.deepEqual(shot.issues, [], name);
  }
  const { width, height } = shot.viewport;
  if (key in screens) assert.deepEqual([width, height], [390, 844]);
  const src = out + name + (isWx ? '.jpg' : '.png');
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-y',
      '-loglevel',
      'error',
      '-i',
      src,
      '-vf',
      'scale=' + width + ':' + height + ':flags=lanczos',
      '-pix_fmt',
      'yuvj444p',
      '-q:v',
      '2',
      '-frames:v',
      '1',
      '-update',
      '1',
      actual + key + '.jpg',
    ],
    { windowsHide: true },
  );
  selected[key] = [
    name,
    width,
    height,
    shot.guide || '',
    isWx ? shot.controls.length : shot.targets.length,
  ];
}
const url = pathToFileURL(design + 'atlas.html').href;
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
});
const errors = [];
try {
  const page = await browser.newPage({ viewport: { width: 1460, height: 990 } });
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url);
  const entries = await page
    .locator('nav a')
    .evaluateAll((els) => els.map((x) => x.getAttribute('href').slice(1)));
  assert.deepEqual(entries, Object.keys(screens));
  const ok = async (key) => {
    await page.goto(url + '#' + key);
    await page.locator('main a[href="?compare=1#' + key + '"]').waitFor();
    const routes = await page
      .locator('main a')
      .evaluateAll((els) => els.map((x) => x.getAttribute('href')));
    assert.ok(
      routes.length > 1 && routes.every((h) => h === '#' || entries.includes(h.split('#')[1])),
      key,
    );
    await page.locator('#skip').click();
    assert.equal(await page.locator('#skip').innerText(), '重看');
  };
  for (const key of entries) await ok(key);
  await page.goto(url + '?compare=1#home');
  for (const key of entries) {
    await page.locator('img[src="actual/' + key + '.jpg"]').waitFor();
    await page.locator('.twins img').evaluate((img) => img.decode());
    const sizes = await page
      .locator('.twins .phone,.twins img')
      .evaluateAll((els) => els.map((el) => [el.clientWidth, el.clientHeight]));
    assert.deepEqual(
      sizes,
      [
        [390, 844],
        [390, 844],
      ],
      key,
    );
    await page.locator('.twins').screenshot({ path: out + 'compare-' + key + '.jpg', quality: 94 });
    await page.keyboard.press('ArrowRight');
  }
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForSelector('img[src="actual/home.jpg"]');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  for (const [width, height] of [
    [1340, 928],
    [375, 812],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(url + '#live-0');
    for (let i = 0; i < 8; i++) {
      await page.locator('#reel [href="#live-' + i + '"][aria-current]').waitFor();
      const names = await page.locator('.strip img').evaluateAll(async (images) =>
        Promise.all(
          images.map(async (img) => {
            await img.decode();
            return img.getAttribute('src').split('/').pop().split('.')[0];
          }),
        ),
      );
      assert.ok(names.length >= 3 && names.every((key) => key in selected));
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      if (i === 0) {
        const clips = await page
          .locator('#reel .media a')
          .evaluateAll((els) => els.map((el) => el.href));
        for (const clip of clips) assert.ok((await readFile(new URL(clip))).byteLength > 1024);
      }
      await page.keyboard.press('ArrowRight');
    }
    await page.locator('#reel [href="#live-0"][aria-current]').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('nav').waitFor();
  }
  assert.deepEqual(errors, []);
  const data = {
    checked: new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(new Date()),
    batch,
    browser: 'Chromium ' + browser.version(),
    simulatedTouch: true,
    physicalDevices: false,
    browserVisual: summary,
    browserFlows: flows,
    gestureDemo: {
      file: 'guide.mp4',
      sha256: digest(guideClip),
      bytes: guideClip.length,
      columns: ['target', 't', 'x', 'y', 'width', 'height'],
      targets: touchTargets.map(([key, time, ...rect]) => [key, time, ...rect.map(Math.round)]),
    },
    simulator: {
      teams: teams.records,
      delayedPolls: teams.polls,
      viewport: simulator.screens[0].viewport,
      columns: ['capture', 'page', 'guide', 'controls'],
      pages: nativeCheck,
    },
    fields: ['capture', 'width', 'height', 'guide', 'controls'],
    selected,
    atlas: { pages: entries.length, reels: 8, frames: [390, 844], brokenRoutes: 0 },
  };
  await writeFile(actual + 'verification.json', JSON.stringify(data, null, 2) + '\n');
  console.log(
    'Compared',
    entries.length,
    'reference/actual pairs across',
    Object.keys(summary).length,
    'browser sizes and',
    nativeCheck.length,
    'simulator states',
  );
} finally {
  await browser.close();
}
