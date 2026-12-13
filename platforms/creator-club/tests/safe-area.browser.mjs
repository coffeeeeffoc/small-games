// Simulate device insets and rotation in WebGL, and tap the resulting controls.
// Actual device and host checks are separate from geometry regressions.
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { clubGames } from '../stage.mjs';
import { localPreview } from './serve.mjs';
import { phone, startBrowser } from './phone.mjs';

const sizes = [
  ['compact', 320, 568, 0, 0, 0, 0],
  ['cutout', 393, 852, 0, 63, 0, 34],
  ['tablet', 1024, 768, 12, 24, 12, 24],
  ['wide', 844, 390, 47, 44, 47, 21],
  ['short', 568, 320, 0, 21, 0, 12],
];
async function run(browser, server, id) {
  const p = await phone(browser, id, {
    label: 'edges',
    offline: true,
    url: server.base + id + '/',
  });
  try {
    await p.enter();
    for (const [label, width, height, left, top, right, bottom] of sizes) {
      await p.page.evaluate(
        (inset) => {
          window.__clubInsets = () => inset;
        },
        { left, top, right, bottom },
      );
      await p.page.setViewportSize({ width, height });
      await p.until(
        (s) => Math.abs(s.screenW / s.screenH - width / height) < 0.012,
        'window resize ' + label,
      );
      await delay(420);
      async function bounds(name) {
        const s = await p.screen(name);
        const cells = s.hits.filter(
          (h) =>
            !h.id.startsWith('地图-') && !h.id.startsWith('棋位-') && !h.id.startsWith('队员-'),
        );
        assert(cells.length);
        for (const hit of cells) {
          const tag = [id, label, name, hit.id].join(' ');
          const x = ((s.left + hit.x) * width) / s.screenW,
            y = ((s.top + hit.y) * height) / s.screenH;
          const w = (hit.w * width) / s.screenW,
            h = (hit.h * height) / s.screenH;
          assert(
            w > 0 &&
              h > 0 &&
              x >= left - 1 &&
              x + w <= width - right + 1 &&
              y >= top - 1 &&
              y + h <= height - bottom + 1,
            tag + ' exceeds safe area ' + JSON.stringify({ x, y, w, h }),
          );
          for (const other of cells) {
            if (other === hit) continue;
            const x0 = hit.x + hit.w / 2,
              y0 = hit.y + hit.h / 2;
            assert(
              x0 <= other.x || x0 >= other.x + other.w || y0 <= other.y || y0 >= other.y + other.h,
              tag + ' overlaps ' + other.id,
            );
          }
        }
        await p.capture(label + '-' + name);
      }
      await bounds('home');
      await p.tap('设置');
      await bounds('settings');
      await p.steps('返回', '商城');
      await bounds('shop');
      await p.tap('商品-dusk');
      await bounds('item');
      await p.steps('返回', '返回', '本地对战');
      await bounds('setup');
      await p.steps('返回', '关卡挑战');
      await bounds('levels');
      await p.tap('关卡1');
      await bounds('play');
      await p.tap('暂停');
      await bounds('pause');
      await p.tap('返回首页');
      await p.screen('home');
      console.log('CLUB_SAFE_AREA_OK', id, label);
    }
    assert.deepEqual(p.errors, []);
  } catch (e) {
    await p.capture('failure').catch(() => {});
    throw e;
  } finally {
    await p.clean();
  }
}
const args = process.argv.slice(2),
  ids = args.length ? args : clubGames;
const server = await localPreview({ ids });
let browser;
try {
  browser = await startBrowser();
  for (const id of ids) await run(browser, server, id);
} finally {
  await browser?.close();
  await server.close();
}
