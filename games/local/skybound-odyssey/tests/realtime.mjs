// Sample the actual requestAnimationFrame clock. Unlike the media recorder,
// this test never overrides the sensor, RAF, RNG, timers or audio contexts.
import assert from 'node:assert/strict';
import { saveEvidence } from '../scripts/evidence.mjs';
import { runBrowser, checkBrowser, screen } from '../scripts/browser-tools.mjs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildId, sha256 } from '../scripts/identity.mjs';
import { JOURNEY, SCENES, LENGTH } from '../src/content.mjs';

const portable = process.argv.includes('--portable');
const file = 'outputs/无界滑行.html';
const report = {
  runtime: await buildId(),
  clock: 'Desktop Chromium requestAnimationFrame, unmodified, tour mode',
  viewport: [1920, 1080],
  errors: [],
};
await runBrowser(async (browser, url) => {
  report.browser = browser.version();
  const page = await browser.newPage({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 1,
    offline: portable,
  });
  checkBrowser(page, report.errors);
  if (portable) {
    report.file = await sha256(file);
    page.on('request', (request) => {
      if (/^https?:/.test(request.url())) report.errors.push('Unexpected network request');
    });
    await page.goto(pathToFileURL(resolve(file)).href);
  } else await page.goto(url + '?dev=0');
  await screen(page, 'home');
  report.gpu = await page.evaluate(() => {
    const gl = document.getElementById('world').getContext('webgl2');
    const debug = gl.getExtension('WEBGL_debug_renderer_info');
    return debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  });
  await page.locator('#watch').click();
  await screen(page, 'play');
  report.trip = await page.evaluate(async () => {
    const game = document.getElementById('game');
    const canvas = document.getElementById('world');
    const stage = document.getElementById('stage');
    const groups = new Map();
    const start = performance.now();
    let last;
    const timeout = start + 240000;
    while (game.dataset.screen === 'play') {
      const time = await new Promise(requestAnimationFrame);
      if (time > timeout) throw Error('Realtime tour timed out');
      if (time > last) {
        const name = stage.textContent;
        if (!groups.has(name))
          groups.set(name, { name, samples: [], pixels: [canvas.width, canvas.height] });
        groups.get(name).samples.push(time - last);
      }
      last = time;
    }
    const summarize = (periods) => {
      const sorted = periods.slice().sort((a, b) => a - b);
      const round = (n) => Math.round(n * 100) / 100;
      return {
        frames: periods.length,
        meanFPS: round((1000 * periods.length) / periods.reduce((a, b) => a + b, 0)),
        p95ms: round(sorted[Math.floor(periods.length * 0.95)]),
        longestMs: round(sorted.at(-1)),
        over50ms: periods.filter((dt) => dt > 50).length,
      };
    };
    const areas = Array.from(groups.values());
    return {
      result: game.dataset.screen,
      distance: Number(game.dataset.distance),
      elapsedSeconds: Math.round((performance.now() - start) / 10) / 100,
      total: summarize(areas.flatMap((g) => g.samples)),
      stages: areas.map(({ name, pixels, samples }) => ({ name, pixels, ...summarize(samples) })),
    };
  });
  console.table(report.trip.stages);
  console.log(report.trip.elapsedSeconds, report.trip.total);
  assert.equal(report.trip.result, 'result');
  assert.equal(report.trip.distance, JOURNEY.length * LENGTH);
  assert.deepEqual(
    report.trip.stages.map((g) => g.name),
    JOURNEY.map((id) => SCENES[id].name),
  );
  assert.deepEqual(report.errors, []);
});
assert.equal(report.runtime, await buildId());
const dir = process.argv.includes('--evidence') ? 'docs/qa' : 'outputs';
if (portable) assert.equal(report.file, await sha256(file));
const output = portable ? '/realtime-portable.json' : '/realtime.json';
await saveEvidence(dir + output, JSON.stringify(report, null, 2) + '\n');
