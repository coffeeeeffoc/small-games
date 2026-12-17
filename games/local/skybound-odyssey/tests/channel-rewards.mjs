// Offline test batches only. Keep both the game and the bundled
// channel adapters intact. Only the SDK's video surface is simulated.
import assert from 'node:assert/strict';

export function installRewardSDK(name) {
  const sdk = (globalThis[name] ??= {});
  const shows = (globalThis.channelShows = []);
  sdk.createRewardedVideoAd = ({ adUnitId }) => {
    let close, error;
    return {
      onClose(fn) {
        close = fn;
      },
      onError(fn) {
        error = fn;
      },
      offClose() {
        close = null;
      },
      offError() {
        error = null;
      },
      async load() {},
      destroy() {
        // An SDK with async destruction confirms that it released its
        // singleton. Without that confirmation, the port must stay locked.
        if (!globalThis.unconfirmedClose) return Promise.resolve();
      },
      async show() {
        shows.push(adUnitId);
        const attempt = shows.length,
          end = close,
          fail = error;
        setTimeout(() => {
          if (attempt === 2 || globalThis.unconfirmedClose) return fail({ errCode: 1004 });
          end({ isEnded: attempt === 3 });
          // Some SDK versions repeat the last close when their surface exits.
          end({ isEnded: true });
        }, 40);
      },
    };
  };
}

// Read the labels actually painted to the native HUD and tap their logical
// centers. The non-development entry deliberately has no state or debug API.
export function trackNativeText() {
  const drawn = (globalThis.channelText = new Map());
  const proto = CanvasRenderingContext2D.prototype;
  const original = proto.fillText;
  proto.fillText = function (text, x, y, ...args) {
    const point = this.getTransform().transformPoint({ x, y });
    const w = Math.max(innerWidth, innerHeight),
      h = Math.min(innerWidth, innerHeight);
    drawn.set(text, {
      x: (point.x * w) / this.canvas.width,
      y: (point.y * h) / this.canvas.height,
    });
    return original.call(this, text, x, y, ...args);
  };
}

export async function checkNativeEntry(page, platform, ads) {
  assert.equal(await page.evaluate(() => typeof globalThis.__skyboundDebug), 'undefined');
  const wait = async (label) =>
    page.waitForFunction(
      (label) => Array.from(channelText.keys()).some((k) => k.includes(label)),
      label,
    );
  const tap = async (label) => {
    await wait(label);
    await page.evaluate((label) => {
      const { x, y } = channelText.get(label);
      const rotate = innerHeight > innerWidth;
      const event = {
        changedTouches: [
          { identifier: 3, clientX: rotate ? innerWidth - y : x, clientY: rotate ? x : y },
        ],
      };
      channelText.clear();
      nativeCheck.calls.TouchStart(event);
      nativeCheck.calls.TouchEnd(event);
    }, label);
  };
  const wallet = () =>
    page.evaluate(
      () => JSON.parse(sessionStorage.getItem('skybound-odyssey:progress')).value.wallet,
    );
  await tap('开始滑行');
  if (!ads) {
    await wait('里程 94 m');
    await tap('再飞一次');
  }
  await wait('现在起跳');
  await tap('起跳');
  if (!ads) {
    await wait('里程 200 m');
    assert.equal(await page.evaluate(() => channelText.has('看广告领补给')), false);
    assert.ok((await wallet()).balance > 60);
    console.log(
      platform,
      'offline phone preview, idle fall at 94 m, retry, jump and reward passed.',
    );
    return;
  }
  await wait('看广告领补给');
  const before = await wallet();
  assert.ok(before.balance > 60);
  await tap('看广告领补给');
  await wait('每日最多 3 次');
  await tap('暂不观看');
  assert.deepEqual(await page.evaluate(() => channelShows), []);
  for (const message of ['未看完', '暂时没有', '补给到账']) {
    await tap('看广告领补给');
    await tap('观看广告');
    await wait(message);
    if (message !== '补给到账') assert.deepEqual(await wallet(), before);
  }
  const after = await wallet();
  assert.equal(after.balance, before.balance + 20);
  assert.equal(after.fragments['spring-0'], (before.fragments['spring-0'] || 0) + 1);
  assert.equal(after.bonusCount, 1);
  assert.deepEqual(
    await page.evaluate(() => channelShows),
    Array(3).fill(platform === 'wechat' ? 'adunit-123abc' : 'adunit-sky-' + platform),
  );
  await page.evaluate(() => channelText.clear());
  await wait('再飞一次');
  assert.equal(await page.evaluate(() => channelText.has('看广告领补给')), false);
  if (platform === 'wechat') {
    // Also check an ambiguous post-open error on a second eligible result.
    // No extra grant, no overlapping ad and the retry button still works.
    await page.evaluate(() => {
      globalThis.unconfirmedClose = true;
    });
    await tap('再飞一次');
    await wait('现在起跳');
    await tap('起跳');
    await wait('看广告领补给');
    const snapshot = await wallet();
    await tap('看广告领补给');
    await tap('观看广告');
    await wait('暂时没有');
    assert.deepEqual(await wallet(), snapshot);
    assert.equal(await page.evaluate(() => channelText.has('看广告领补给')), false);
    await tap('再飞一次');
    await wait('起跳');
    assert.equal(await page.evaluate(() => channelShows.length), 4);
  }
  console.log(
    platform,
    'native reward: decline, incomplete, SDK error, repeated completion and one saved grant passed.',
  );
}

export async function checkH5Rewards(page, tap) {
  await tap('#supplies');
  assert.match(await page.textContent('#gains'), /20 金币.*青泉.*3 次/);
  await tap('#bonus-cancel');
  assert.deepEqual(await page.evaluate(() => channelShows), []);
  for (const text of ['未看完', '暂时没有', '补给到账']) {
    await tap('#supplies');
    await tap('#bonus-watch');
    await page.waitForFunction(
      (text) => document.querySelector('#notice').textContent.includes(text),
      text,
    );
    assert.equal(await page.locator('#supplies').isHidden(), text === '补给到账');
  }
  assert.deepEqual(await page.evaluate(() => channelShows), Array(3).fill('adunit-sky-h5'));
  console.log('TapTap H5 reward: decline, incomplete, SDK error and repeated completion passed.');
}
