import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { clubGames, creatorClubAdapters, repo, localApi } from '../stage.mjs';
export { chromium };
export const preview = 'http://127.0.0.1:43003/games-test/play/';
export const tunnel = new URL('/games-test/play/', localApi).href;
export const base = process.env.CLUB_BROWSER_EDGE === '1' ? tunnel : preview;
export const profile = (id) =>
  id === clubGames[1] ? { width: 844, height: 390 } : { width: 390, height: 844 };
export const startBrowser = () =>
  chromium.launch({
    headless: true,
    args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });
export async function eventually(predicate, description = 'game condition', timeout = 13000) {
  const until = Date.now() + timeout;
  while (Date.now() < until) {
    const value = await predicate();
    if (value) return value;
    await delay(130);
  }
  throw Error('Timed out waiting for ' + description);
}
export async function phone(browser, id, options = {}) {
  assert(creatorClubAdapters.includes(id));
  const viewport = options.viewport ?? profile(id);
  const context = await browser.newContext({
    viewport,
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: options.scale || 1,
  });
  const page = await context.newPage(),
    errors = [],
    actions = [];
  const directory = path.join(repo, 'outputs/creator-club', id, options.label || 'solo');
  await mkdir(directory, { recursive: true });
  // Only collect links in this browser. Nothing is sent to another app.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'share', {
      configurable: true,
      value: async (value) => {
        window.__capturedShare = value;
      },
    });
  });
  let owner = '';
  page.on('pageerror', (error) => errors.push(error.message.slice(0, 104)));
  page.on('response', async (res) => {
    const url = new URL(res.url()),
      endpoint = url.pathname.split('/v1/')[1];
    if (!endpoint) return;
    if (res.request().method() === 'POST')
      actions.push({ endpoint: endpoint.split('?')[0], status: res.status() });
    if (!res.ok() && !(endpoint.endsWith('/rooms/join') && res.status() === 403))
      errors.push(endpoint.split('?')[0] + ' ' + res.status());
    if (endpoint === 'games/' + id + '/club' && res.ok()) {
      try {
        owner = (await res.json()).me.id;
      } catch {}
    }
  });
  let surface = page;
  const state = () => surface.evaluate(() => window.__clubSnapshot?.());
  const until = (predicate, name, time) =>
    eventually(
      async () => {
        const s = await state();
        return s && predicate(s) && s;
      },
      name,
      time,
    );
  const screen = (name) => until((s) => s.screen === name, name);
  const url = options.url || base + id + '/';
  const enter = async (target = url) => {
    await page.goto(target, { waitUntil: 'load', timeout: 40000 });
    if (options.shell) {
      const iframe = await page.waitForSelector('main[data-game-id="' + id + '"] iframe');
      surface = await iframe.contentFrame();
      assert(surface);
    }
    const s = await until(
      (s) => s.ready && s.screen === 'home' && (options.offline || s.online),
      'ready ' + id,
      39000,
    );
    assert.equal(s.id, id);
    assert.equal(s.engine, 'Creator');
    assert.equal(s.art, id === 'courtyard-chess' ? 134 : id === 'cops-robbers' ? 70 : 61);
    assert.equal(s.saveFailed, false);
    if (!options.offline)
      assert.equal(
        await surface.evaluate(() => window.__COMPETITION_CONFIG__.apiUrl),
        options.apiUrl || localApi,
      );
    await delay(380);
  };
  const tapAt = async (x, y, s, ms = 350) => {
    const { width, height } = page.viewportSize();
    const frame = options.shell
      ? await page.locator('main iframe').boundingBox()
      : { x: 0, y: 0, width, height };
    const px = frame.x + ((x + s.left) * frame.width) / s.screenW,
      py = frame.y + ((y + s.top) * frame.height) / s.screenH;
    assert(px >= 0 && px <= width && py >= 0 && py <= height, 'point outside screen');
    await page.touchscreen.tap(px, py);
    await delay(ms);
  };
  const tap = async (key, ms) => {
    const pick = (s) =>
      s.hits.find((a) => a.id === key) || s.hits.find((a) => a.id.startsWith(key));
    // The server can change the scene one animation frame before the canvas
    // draws the new hit list. Wait for that draw before starting a gesture.
    const s = await until(pick, key, 3200).catch(() => state()),
      hit = pick(s);
    if (!hit)
      throw Error(
        'Missing ' +
          key +
          ' in ' +
          s.screen +
          ' [' +
          s.hits
            .slice(0, 21)
            .map((a) => a.id.split('-')[0])
            .join(',') +
          ']',
      );
    await tapAt(hit.x + hit.w / 2, hit.y + hit.h / 2, s, ms);
  };
  const point = async (index, ms) => {
    const s = await state(),
      p = (s.game.points ?? s.game.nodes)[index];
    await tapAt(p.x, p.y, s, ms);
  };
  const fill = async (text, secret = false) => {
    const s = await until((s) => s.hits.some((a) => a.id === '输入'), 'keyboard');
    if (secret) assert.deepEqual(s.text, []);
    await page.keyboard.press('Control+a');
    await page.keyboard.insertText(text);
    if (secret) assert(!JSON.stringify(await state()).includes(text));
    await tap('确认', 540);
  };
  const capture = async (name) => {
    assert(/^[a-z0-9-]+$/i.test(name));
    await page.screenshot({ path: path.join(directory, name + '.png') });
  };
  const steps = async (...keys) => {
    for (const k of keys) await tap(k);
  };
  const clean = async () => {
    const s = await state().catch(() => null);
    if (s && ['waiting', 'playing'].includes(s.roomState)) {
      await surface
        .evaluate(async (code) => {
          const api = window.__competition;
          await api.request('/games/' + api.config.game + '/rooms/' + code + '/leave', {
            body: '{}',
          });
        }, s.room)
        .catch(() => {});
    }
    await context.close();
  };
  return {
    page,
    get surface() {
      return surface;
    },
    context,
    state,
    screen,
    until,
    tap,
    tapAt,
    fill,
    point,
    steps,
    enter,
    errors,
    actions,
    capture,
    clean,
    get id() {
      return owner;
    },
    get url() {
      return url;
    },
  };
}
