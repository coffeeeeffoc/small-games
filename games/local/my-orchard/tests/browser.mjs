import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { context } from 'esbuild';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const record = process.argv.includes('--record');
const out = fileURLToPath(new URL('../outputs/check/', import.meta.url));
await mkdir(out, { recursive: true });
const server = await context({});
const { port } = await server.serve({
  servedir: fileURLToPath(new URL('../dist/', import.meta.url)),
  host: '127.0.0.1',
  port: 0,
});
const url = 'http://127.0.0.1:' + port + '/';
const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH || process.env.CHROMIUM_PATH,
  ...(process.env.ORCHARD_CHROME ? { channel: 'chrome' } : {}),
});
const errors = [];
const options = { viewport: { width: 390, height: 844 }, hasTouch: true };
async function open(options, urlStart = url) {
  const p = await (await browser.newContext(options)).newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  p.setDefaultTimeout(5500);
  await p.goto(urlStart);
  return p;
}
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const tap = (p, id) => p.locator('#' + id).tap();
const shot = async (p, name) => {
  await pause(220);
  await p.screenshot({ path: out + name + '.jpg', quality: 92 });
};
const state = (p, expected) => p.locator('body[data-screen="' + expected + '"]').waitFor();
const value = (p, name) => p.locator('body').getAttribute('data-' + name);
const buy = async (p, n) => {
  await tap(p, 'item-' + n);
  await tap(p, 'confirm');
  await state(p, 'play');
};
async function visitPage(p) {
  await state(p, 'arrival');
  await tap(p, 'visit');
  await tap(p, 'pick-1');
  await tap(p, 'pet-0');
  await tap(p, 'prev');
  assert.equal(await p.locator('#basket').count(), 0);
  await tap(p, 'leave');
  assert.equal(await value(p, 'picked'), '0');
}
async function check() {
  const p = await open({ ...options, permissions: ['clipboard-write', 'clipboard-read'] });
  await state(p, 'home');
  await shot(p, 'home');
  await tap(p, 'start');
  if (await p.locator('body.night').count()) await tap(p, 'light');
  await shot(p, 'day');
  const b = await p.locator('#pick-1').boundingBox();
  await p.mouse.move(b.x + 25, b.y + 25);
  await p.mouse.down();
  await p.mouse.move(1, 1);
  await p.mouse.up();
  assert.equal(await value(p, 'picked'), '0');
  const stale = await p.context().newPage();
  await stale.goto(url);
  await state(stale, 'home');
  for (let i = 0; i < 12; i++) await tap(p, 'pick-' + i);
  assert.equal(await value(p, 'picked'), '12');
  await shot(p, 'clear');
  await tap(p, 'basket');
  await shot(p, 'basket');
  await tap(p, 'sell');
  await state(p, 'receipt');
  await shot(p, 'receipt');
  assert.equal(await value(p, 'coins'), '120');
  await tap(p, 'plant');
  await shot(p, 'shop');
  await buy(p, 1);
  await tap(p, 'pets');
  await shot(p, 'pets');
  await buy(p, 8);
  await tap(p, 'tasks');
  await shot(p, 'tasks');
  for (let i = 0; i < 3; i++) {
    await tap(p, 'claim-' + i);
    await p.locator('#claim-' + i).waitFor({ state: 'detached' });
  }
  await tap(p, 'close');
  await tap(p, 'pets');
  await buy(p, 9);
  await tap(p, 'pet-0');
  await tap(p, 'light');
  await shot(p, 'night');
  await tap(p, 'settings');
  await shot(p, 'settings');
  await tap(p, 'help');
  await shot(p, 'help');
  await tap(p, 'learn');
  await tap(p, 'pick-0');
  await tap(p, 'pick-2');
  await tap(p, 'pick-3');
  await tap(p, 'basket');
  await tap(p, 'sell');
  await tap(p, 'continue');
  await tap(p, 'outfit');
  await shot(p, 'outfit');
  await tap(p, 'item-11');
  await shot(p, 'detail');
  await tap(p, 'confirm');
  await p.locator('#confirm[aria-label="换上它"]').waitFor();
  await tap(p, 'confirm');
  await state(p, 'play');
  await tap(p, 'invite');
  await shot(p, 'invite');
  await tap(p, 'share');
  await p.waitForFunction(async () => {
    try {
      return (await navigator.clipboard.readText()).includes('visit=');
    } catch {
      return false;
    }
  });
  const invite = await p.evaluate(() => navigator.clipboard.readText());
  assert(!invite.includes('dev='));
  await tap(p, 'preview');
  await shot(p, 'guest');
  await tap(p, 'return');
  assert.equal(await value(p, 'picked'), '15');
  await tap(stale, 'start');
  await tap(stale, 'light');
  await pause(300);
  await stale.close();
  await p.reload();
  await tap(p, 'start');
  assert.equal(await value(p, 'picked'), '15');
  assert.equal(await value(p, 'coins'), '1');
  await p.locator('#pet-1').waitFor();
  const visitor = await open(options, invite);
  await shot(visitor, 'arrival');
  await visitPage(visitor);
  await tap(visitor, 'invite');
  await tap(visitor, 'read');
  await visitor.locator('#read-code input').fill(invite);
  await visitor.locator('#read-code button[value=ok]').click();
  await visitPage(visitor);
  for (const [width, height] of [
    [320, 568],
    [430, 932],
    [1366, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await pause(170);
    await shot(p, 'size-' + width);
    await tap(p, 'settings');
    await tap(p, 'resume');
    await tap(p, 'trees');
    await tap(p, 'close');
  }
  await p.close();
  await visitor.close();
}
async function capture() {
  const viewport = { width: 720, height: 1280 };
  const p = await open({ ...options, viewport });
  await tap(p, 'start');
  if (await p.locator('body.night').count()) await tap(p, 'light');
  await tap(p, 'tasks');
  await tap(p, 'claim-0');
  await pause(190);
  await tap(p, 'close');
  for (let i = 0; i < 12; i++) await tap(p, 'pick-' + i);
  await tap(p, 'basket');
  await tap(p, 'sell');
  await tap(p, 'plant');
  await buy(p, 1);
  await tap(p, 'pets');
  await buy(p, 8);
  await tap(p, 'tasks');
  for (const i of [1, 2]) {
    await tap(p, 'claim-' + i);
    await pause(230);
  }
  await tap(p, 'close');
  await tap(p, 'pets');
  await buy(p, 9);
  await pause(3100);
  await shot(p, 'peach');
  const storageState = await p.context().storageState({ indexedDB: true });
  await p.close();
  const page = await (await browser.newContext({ ...options, viewport, storageState })).newPage();
  await page.addInitScript(() => {
    // Capture only the game's Web Audio mix. No microphone or system recording.
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (destination, ...args) {
      if (destination === this.context.destination) {
        window.mix ??= this.context.createMediaStreamDestination();
        connect.call(this, window.mix);
      }
      return connect.call(this, destination, ...args);
    };
  });
  await page.goto(url);
  await tap(page, 'start');
  await page.waitForFunction(() => window.mix);
  await page.evaluate(() => {
    const stream = document.querySelector('canvas').captureStream(30);
    stream.addTrack(window.mix.stream.getAudioTracks()[0]);
    const recording = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp8,opus',
      videoBitsPerSecond: 5500000,
    });
    const chunks = [];
    recording.ondataavailable = (e) => chunks.push(e.data);
    window.finishRecording = () =>
      new Promise((resolve) => {
        recording.onstop = () => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result.split(',')[1]);
          reader.readAsDataURL(new Blob(chunks));
        };
        recording.stop();
      });
    recording.start();
  });
  await pause(700);
  for (let i of [1, 2, 4, 7, 3, 0]) {
    await tap(page, 'pick-' + i);
    await pause(880);
  }
  await tap(page, 'pet-0');
  await shot(page, 'cat');
  await pause(1220);
  await tap(page, 'light');
  await pause(760);
  await tap(page, 'pet-1');
  await shot(page, 'stars');
  await pause(1130);
  for (let i of [6, 5, 8, 10, 9, 11]) {
    await tap(page, 'pick-' + i);
    await pause(1040);
  }
  await pause(2200);
  const encoded = await page.evaluate(() => window.finishRecording());
  await writeFile(out + 'harvest-sound.webm', Buffer.from(encoded, 'base64'));
  await page.context().close();
}
try {
  if (record) await capture();
  else await check();
  assert.deepEqual(errors, []);
  console.log(record ? 'ORCHARD_CAPTURE_OK' : 'ORCHARD_BROWSER_OK');
} finally {
  await browser.close();
  await server.dispose();
}
