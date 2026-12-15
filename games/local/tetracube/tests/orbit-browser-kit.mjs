import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

export const root = fileURLToPath(new URL('../', import.meta.url));
export const base = process.env.TETRACUBE_QA_URL || 'http://127.0.0.1:4178/';
export const out = root + 'reports/orbit/';
let sourceHash;
export const snap = (p) => p.evaluate(() => globalThis.__tetracube?.snapshot());
export const wait = async (p, test, arg, time = 15000) => {
  try {
    await p.waitForFunction(test, arg, { timeout: time });
  } catch (e) {
    const s = await snap(p);
    throw Error(
      String(e) +
        '  ' +
        (s?.page || s?.screen) +
        ' ' +
        s?.controls?.map((k) => k.id + (k.disabled ? '*' : '')).join(' '),
    );
  }
};
export const phase = (p, key) =>
  wait(p, (name) => globalThis.__tetracube?.snapshot().page === name, key);
export const delay = (p, ms = 350) => p.waitForTimeout(ms);
export async function press(p, id) {
  await wait(
    p,
    (id) => globalThis.__tetracube?.snapshot().controls.some((c) => c.id === id && !c.disabled),
    id,
  );
  const s = await snap(p),
    c = s.controls.find((c) => c.id === id);
  const bounds = await p.locator('#GameCanvas').boundingBox();
  const x = bounds.x + ((c.x + c.w / 2) * bounds.width) / s.viewport.width;
  const y = bounds.y + ((c.y + c.h / 2) * bounds.height) / s.viewport.height;
  await p.touchscreen.tap(x, y);
  await delay(p, 85);
}
export async function capture(p, name, after = 340) {
  await delay(p, after);
  const s = await snap(p);
  if (!s) throw Error('No game diagnostics');
  const problem = verify(s);
  if (problem.length) console.log('Geometry', name, problem);
  await p.screenshot({ path: out + name + '.png' });
  const geometry = {
    sourceHash,
    screen: s.page,
    viewport: s.viewport,
    guide: s.guide,
    issues: problem,
    targets: s.controls.map(({ id, x, y, w, h, disabled }) => [
      id.split(':')[0],
      ...[x, y, w, h].map(Math.round),
      Boolean(disabled),
    ]),
  };
  await writeFile(out + 'geometry/' + name + '.json', JSON.stringify(geometry));
  return problem;
}
export function verify(s) {
  const errors = [];
  const overlap = (a, b) =>
    a.x + 0.05 < b.x + b.w &&
    b.x + 0.05 < a.x + a.w &&
    a.y + 0.05 < b.y + b.h &&
    b.y + 0.05 < a.y + a.h;
  for (const [i, c] of s.controls.entries()) {
    if (c.h < 43.99 || c.w < 43.99) errors.push(c.id + ' small ' + c.w + '×' + c.h);
    if (
      c.x < -0.01 ||
      c.y < -0.01 ||
      c.x + c.w > s.viewport.width + 0.01 ||
      c.y + c.h > s.viewport.height + 0.01
    )
      errors.push(c.id + ' out of bounds');
    if (s.screen === 'playing' && overlap(c, s.scene)) errors.push(c.id + ' on scene');
    for (const d of s.controls.slice(i + 1))
      if (overlap(c, d) || c.id === d.id) errors.push(c.id + ' / ' + d.id);
  }
  return errors;
}
export async function suite(fn) {
  await mkdir(out + 'geometry/', { recursive: true });
  const server = process.env.TETRACUBE_QA_URL
    ? null
    : spawn(process.execPath, ['server.mjs', '--dist', '--host', '127.0.0.1', '--port', '4178'], {
        cwd: root,
        windowsHide: true,
        stdio: ['ignore', 'pipe', 'inherit'],
      });
  const errors = [];
  let browser;
  try {
    if (server)
      await new Promise((ok, no) => {
        server.once('error', no);
        server.once('exit', (code) => no(Error('server ' + code)));
        server.stdout.once('data', ok);
      });
    browser = await chromium.launch({
      headless: true,
      args: [
        '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist',
        '--disable-background-timer-throttling',
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
      ],
      executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
    });
    async function open(width = 390, height = 844, opts = {}) {
      const ctx = await browser.newContext({
        viewport: { width, height },
        deviceScaleFactor: opts.scale || 1,
        isMobile: true,
        hasTouch: true,
        ...(opts.video ? { recordVideo: { dir: out, size: { width, height } } } : {}),
      });
      const p = await ctx.newPage();
      p.on('pageerror', (e) => {
        console.log('Page error', String(e).slice(0, 280));
        errors.push(e.message);
      });
      p.on('console', (msg) => {
        if (msg.type() === 'error' || process.env.TETRA_LOG)
          console.log(msg.type(), msg.text().slice(0, 240));
      });
      p.on('response', (r) => {
        if (r.status() >= 400) console.log('HTTP', r.status(), new URL(r.url()).pathname);
      });
      await p.addInitScript(() => {
        Object.defineProperty(navigator, 'share', {
          configurable: true,
          value: async (data) => {
            globalThis.__qaInvite = data;
          },
        });
      });
      if (opts.init) await opts.init(p);
      await p.goto(opts.url || base, { timeout: 60000, waitUntil: 'domcontentloaded' });
      try {
        await p
          .locator('body[data-tetracube-ready="true"]')
          .waitFor({ state: 'attached', timeout: 45000 });
      } catch (e) {
        await p.screenshot({ path: out + 'boot-error.png' });
        throw e;
      }
      if (!sourceHash) {
        sourceHash = await p.evaluate(
          async (url) =>
            (await (await fetch(new URL('build-info.json', url), { cache: 'no-store' })).json())
              .sourceHash,
          base,
        );
        assert.match(sourceHash, /^[a-f0-9]{64}$/);
      }
      await delay(p, 450);
      return p;
    }
    await fn(open, browser, errors);
    assert.deepEqual(errors, []);
  } finally {
    if (browser) await browser.close();
    server?.kill();
  }
}
