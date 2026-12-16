// Pass the dist folders extracted from a no-ad ZIP and, optionally, an ad-enabled test ZIP.
import { strict as assert } from 'node:assert';
import { readFile, mkdir } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from '@playwright/test';
import { VIDEO_COINS } from '../assets/scripts/Journal.ts';
import { sourceHash } from '../scripts/artifact.mjs';

const folders = process.argv.slice(2);
assert.ok(
  folders.length >= 1 && folders.length <= 2,
  'node tests/taptap.mjs path/to/off/dist [path/to/on/dist]',
);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.wav': 'audio/wav',
  '.wasm': 'application/wasm',
};
const browser = await chromium.launch();
await mkdir('reports', { recursive: true });
try {
  for (const [index, folder] of folders.entries()) {
    const enabled = index === 1,
      root = resolve(folder),
      name = enabled ? 'tap-on' : 'tap-off',
      url = 'https://tower.example/';
    const p = await browser.newPage({
      viewport: { width: 375, height: 812 },
      deviceScaleFactor: 1,
      hasTouch: true,
      isMobile: true,
    });
    const errors = [];
    const hash = JSON.parse(await readFile(resolve(root, 'build-info.json'), 'utf8')).sourceHash;
    assert.equal(hash, await sourceHash(), 'stale TapTap artifact');
    p.on('pageerror', (e) => errors.push(e.message));
    await p.route('**/*', async (route) => {
      const address = route.request().url();
      if (!address.startsWith(url)) {
        errors.push('unexpected external request');
        return route.abort();
      }
      const file = resolve(
        root,
        decodeURIComponent(new URL(address).pathname.slice(1)) || 'index.html',
      );
      if (!file.startsWith(root + sep)) return route.abort();
      try {
        const body = await readFile(file);
        await route.fulfill({
          body,
          contentType: types[extname(file)] || 'application/octet-stream',
        });
      } catch {
        errors.push(file);
        await route.fulfill({ status: 404, body: 'missing' });
      }
    });
    await p.addInitScript(() => {
      globalThis.adEvents = [];
      globalThis.wx = {
        createRewardedVideoAd() {
          throw Error('wrong SDK');
        },
      };
      globalThis.tap = {
        createRewardedVideoAd({ adUnitId }) {
          globalThis.adEvents.push(
            adUnitId === globalThis.SmallGamesPublishingConfig.adUnitId ? 'create' : 'wrong-id',
          );
          return {
            onError(fn) {
              this.error = fn;
            },
            offError() {},
            onClose(fn) {
              this.close = fn;
            },
            offClose() {},
            destroy() {},
            async load() {},
            async show() {
              globalThis.adEvents.push('show');
              globalThis.endMovie = (mode) =>
                mode === 'empty' ? this.error({ code: 'empty' }) : this.close({ isEnded: mode });
            },
          };
        },
      };
    });
    const snapshot = () => p.evaluate(() => globalThis.__tower?.snapshot());
    const tap = async (id, wait = true) => {
      const s = await snapshot(),
        c = s.controls.find((c) => c.id === id && !c.disabled);
      assert.ok(c, s.screen + ' missing ' + id);
      const scale = Math.min(375 / s.width, 812 / s.height);
      await p.touchscreen.tap(
        187.5 + (c.x + c.w / 2 - 180) * scale,
        406 + (c.y + c.h / 2 - s.height / 2) * scale,
      );
      if (wait)
        await p.waitForFunction(
          () =>
            !globalThis.__tower.snapshot().busy &&
            globalThis.__tower.snapshot().screen !== 'connecting',
        );
      await p.waitForTimeout(86);
      return snapshot();
    };
    const finish = async (mode) => {
      await p.evaluate((mode) => globalThis.endMovie(mode), mode);
      await p.waitForFunction(() => !globalThis.__tower.snapshot().busy);
      await p.waitForTimeout(65);
      return snapshot();
    };
    await p.goto(url);
    await p.waitForFunction(() => globalThis.__tower?.snapshot().assetReady);
    assert.ok(await p.evaluate(() => globalThis.SmallGamesH5Package?.offline));
    assert.equal((await snapshot()).ads, enabled);
    assert.equal((await snapshot()).screen, 'home');
    await p.waitForTimeout(240);
    await p.screenshot({ path: 'reports/' + name + '-home.png' });
    const mail = await tap('mail');
    assert.equal(
      mail.controls.some((c) => c.id === 'ad-gift'),
      enabled,
    );
    assert.equal((await p.evaluate(() => globalThis.adEvents)).includes('show'), false);
    await p.screenshot({ path: 'reports/' + name + '-mail.png' });
    if (enabled) {
      for (const mode of [false, 'empty', 'cancel', true]) {
        await tap('ad-gift', false);
        if (mode === 'cancel') await tap('reward-cancel');
        const result = await finish(mode === 'cancel' ? true : mode);
        assert.equal(result.journal.coins, mode === true ? VIDEO_COINS : 0);
      }
      assert.ok((await snapshot()).controls.find((c) => c.id === 'ad-gift').disabled);
    }
    await tap('console-back');
    await tap('friends');
    await tap('pick-3');
    assert.equal((await tap('trial')).actor, 'youyou');
    await tap('pause');
    assert.equal((await tap('trial-back')).screen, 'friends');
    await tap('console-back');
    await tap('start');
    await tap('brake');
    const paused = await tap('pause');
    assert.equal(
      paused.controls.some((c) => c.id === 'reward-refill'),
      enabled,
    );
    if (enabled) {
      await tap('reward-refill', false);
      const result = await finish(true);
      assert.equal(result.state.charge, 1);
      assert.ok(result.state.paused && result.state.rewardRefillUsed);
    }
    assert.equal((await tap('resume')).screen, 'playing');
    await p.screenshot({ path: 'reports/' + name + '-game.png' });
    const events = await p.evaluate(() => globalThis.adEvents);
    if (!enabled) assert.deepEqual(events, []);
    else {
      assert.equal(events.filter((e) => e === 'show').length, 5);
      assert.equal(events.includes('wrong-id'), false);
    }
    assert.deepEqual(errors, []);
    console.log(
      'PASS',
      name,
      hash,
      'Touch, cold start, in-game trial, pause and ads',
      events.join(' ') || 'no SDK requests',
    );
    await p.close();
  }
} finally {
  await browser.close();
}
