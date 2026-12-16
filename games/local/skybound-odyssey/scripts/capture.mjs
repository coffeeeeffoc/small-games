import assert from 'node:assert/strict';
import { open, mkdir } from 'node:fs/promises';
import { saveEvidence } from './evidence.mjs';
import {
  runBrowser,
  checkBrowser,
  installClock,
  screen,
  click,
  calibrate,
  driver,
  frame,
  seed,
} from './browser-tools.mjs';
import { buildId } from './identity.mjs';

if (!['tour', 'tilt'].includes(process.argv[2])) throw Error('Expected tilt or tour');
const watch = process.argv[2] === 'tour';
const mode = watch ? 'tour' : 'tilt';
const dest = 'outputs/' + mode;
const fps = 60,
  width = 1920,
  height = 1080;
const screens = [
  ['snow', 87],
  ['bough', 418],
  ['falls', 749],
  ['cloud', 1123],
  ['meadow', 1475],
  ['rail', 1748],
  ['city', 2102],
  ['tide', 2527],
  ['rift', 2861],
  ['orbit', 3194],
];
const initial = await buildId();
const report = {
  mode,
  seed,
  width,
  height,
  fps,
  build: initial,
  frames: 0,
  checkpoints: [],
  screenshots: [],
};
const errors = [];
const startTime = Date.now();
await mkdir(dest + '/frames', { recursive: true });
await mkdir('publishing/gameplay/screenshots', { recursive: true });
const pcm = await open(dest + '/score.pcm', 'w');
try {
  await runBrowser(async (b, url) => {
    const page = await b.newPage({
      viewport: { width, height },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 1,
    });
    report.browser = b.version();
    checkBrowser(page, errors);
    await page.exposeFunction('appendSamples', (s) => pcm.writeFile(Buffer.from(s, 'base64')));
    await installClock(page, { audioSeconds: 128 });
    await page.goto(url + '?dev=0');
    await screen(page, 'home');
    await page.evaluate(() => document.fonts.ready);
    const session = await page.context().newCDPSession(page);
    if (!watch) await calibrate(page);
    await page.evaluate(() => window.sessionDriver.arm());
    await click(page, watch ? '#watch' : '#start-game');
    await screen(page, 'play');
    const sensor = driver();
    let finished = -1;
    const capture = async (filename) => {
      const { data } = await session.send('Page.captureScreenshot', {
        format: 'jpeg',
        quality: 96,
        fromSurface: true,
        captureBeyondViewport: false,
      });
      const bytes = Buffer.from(data, 'base64');
      await saveEvidence(filename, bytes);
      return bytes;
    };
    for (let i = 0; i < 120 * fps; i++) {
      const pose = watch ? null : sensor.next(1 / fps);
      const [state, d, x, stars] = await frame(page, 1 / fps, pose);
      if (errors.length) throw Error(errors.join('\n'));
      if (state === 'result' && finished < 0) {
        finished = i;
        report.finish = { frames: i + 1, stars, d, screen: await page.textContent('#ending') };
        assert.equal(d, 3360);
        assert.equal(report.finish.screen, '飞越星海');
      }
      if (!watch && Math.abs(d - sensor.run.d) > 2.5) throw Error('Unexpected input drift at ' + d);
      if (i % 60 === 0) report.checkpoints.push({ i, d, x, stars });
      if (i % 300 === 0)
        console.log(
          mode,
          i / fps + 's',
          d + 'm',
          stars + ' stars',
          ((Date.now() - startTime) / 1000).toFixed(1) + 's wall',
        );
      const bytes = await capture(dest + '/frames/' + String(i).padStart(5, '0') + '.jpg');
      if (!watch && screens.length && d >= screens[0][1]) {
        const [key] = screens.shift();
        const path =
          'gameplay/screenshots/' +
          String(report.screenshots.length + 1).padStart(2, '0') +
          '-' +
          key +
          '-1920x1080.jpg';
        await saveEvidence('publishing/' + path, bytes);
        report.screenshots.push({ path, d, frame: i });
      }
      report.frames = i + 1;
      if (finished >= 0 && i - finished >= Math.round(fps * 2.5)) break;
    }
    assert.ok(finished > 0);
    assert.deepEqual(errors, []);
    if (!watch) assert.equal(screens.length, 0);
    await page.evaluate(
      (duration) => window.sessionDriver.renderAudio(duration),
      report.frames / fps,
    );
    console.log(report.finish);
    await session.detach();
  });
} finally {
  await pcm.close();
}
assert.equal(await buildId(), initial, 'Runtime changed during recording');
await saveEvidence(dest + '/record.json', JSON.stringify(report, null, 2) + '\n');
console.log('Captured', report.frames, mode, 'frames from', initial);
