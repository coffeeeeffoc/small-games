// Run against built Creator games with local-only host fixtures. Never write
// a mock ID or an SDK into the public preview or a package.
import assert from 'node:assert/strict';
import { setTimeout as delay } from 'node:timers/promises';
import { clubGames } from '../stage.mjs';
import { phone, startBrowser } from './phone.mjs';
import { localPreview } from './serve.mjs';

function installFixture() {
  const rows = [],
    files = new Map();
  const fixture = (window.__hostTest = {
    video: 0,
    login: 0,
    upload: 0,
    score: 0,
    board: 0,
    restore: 0,
  });
  window.tap = {
    createRewardedVideoAd({ adUnitId }) {
      if (adUnitId !== '7654321') throw Error('Incorrect fixture ID');
      let close, fail;
      return {
        onClose(fn) {
          close = fn;
        },
        onError(fn) {
          fail = fn;
        },
        destroy() {},
        offClose() {
          close = null;
        },
        offError() {
          fail = null;
        },
        load: async () => {},
        async show() {
          fixture.video++;
          // Keep a copy of the callback to simulate a host delivering two events.
          const callback = close;
          window.__finishFixture = (result) => {
            if (result === 'error') fail({ errCode: 42 });
            else callback(result === null ? undefined : { isEnded: result });
            callback({ isEnded: true });
          };
        },
      };
    },
    login(o) {
      fixture.login++;
      o.success({ code: 'guest-fixture' });
    },
    env: { USER_DATA_PATH: '/fixture' },
    getFileSystemManager: () => ({
      writeFile(o) {
        files.set(o.filePath, o.data);
        o.success();
      },
      readFile(o) {
        o.success({ data: files.get(o.filePath) });
      },
    }),
    getCloudSaveManager: () => ({
      getArchiveList(o) {
        o.success({ saves: rows.slice() });
      },
      createArchive(o) {
        fixture.upload++;
        rows.push({ ...o.archiveMetaData, uuid: 'fixture', fileId: 'one', modifiedTime: 100 });
        const data = files.get(o.archiveFilePath);
        fixture.cloud = JSON.parse(data);
        files.set('cloud', data);
        o.success({ uuid: 'fixture', fileId: 'one' });
      },
      getArchiveData(o) {
        fixture.restore++;
        o.success({ filePath: 'cloud' });
      },
    }),
    getLeaderboardManager: () => ({
      openLeaderboard(o) {
        fixture.board++;
        o.callback.onSuccess({});
      },
      submitScores(o) {
        fixture.score++;
        fixture.scores = o.scores;
        o.callback.onSuccess({});
      },
    }),
  };
}
const said = (word) => (s) => s.text.some((t) => t.includes(word));
async function video(p, i) {
  await p.tap('关卡挑战');
  if (i !== 2) await p.tap('试炼');
  await p.tap(i === 2 ? '关卡7' : '关卡1');
  await p.screen('play');
  if (i === 1) {
    for (let count = 0; count < 6; count++) {
      const state = (await p.state()).game;
      assert.equal(state.started || 0, count);
      assert.equal(state.ticks, 0);
      await p.tap('出发');
      const after = (await p.state()).game;
      assert.equal(after.started, count + 1);
      if (count === 5) {
        assert.equal(after.support, 0);
        break;
      }
      assert.equal(after.support, 1);
      await p.steps('暂停', '重新开始');
    }
  }
  let number = 0;
  for (const result of [null, false, 'error', true]) {
    await p.tap(i === 1 ? '冲刺' : '提示');
    await p.until(said('观看视频'), 'ad consent');
    await p.capture('offer');
    await p.tap('确认');
    const frozen = await p.until(said('等待激励视频'), 'ad playback', 3400);
    assert.equal(frozen.hits.length, 0);
    assert.equal(await p.page.evaluate(() => window.__hostTest.video), ++number);
    await delay(240);
    if (i === 1)
      assert.equal(
        (await p.state()).game.ticks,
        frozen.game.ticks,
        'street must stop during an ad',
      );
    await p.page.evaluate((result) => window.__finishFixture(result), result);
    await p.until((s) => s.hits.length > 0 && !said('等待激励视频')(s), 'resume after ad');
    const a = await p.state();
    if (i === 0) assert.equal(a.game.hint >= 0, result === true);
    if (i === 1) assert.equal(!!a.game.assisted, result === true);
    if (i === 2) assert.equal(said('H5')(a), result === true);
  }
  await p.capture('reward');
  if (i === 0) {
    await p.tap('提示');
    assert((await p.state()).game.hint >= 0);
    assert.equal(
      await p.page.evaluate(() => window.__hostTest.video),
      number,
      'the same move is not charged twice',
    );
  }
  if (i === 2) {
    await p.steps('棋位-43', '棋位-40');
    await p.until((s) => s.game.ply === 2, 'tactics reply');
    await p.tap('提示');
    assert(said('F6')(await p.state()));
    assert.equal(
      await p.page.evaluate(() => window.__hostTest.video),
      number,
      'one hint unlock per puzzle',
    );
    await p.capture('reply');
  }
  await p.steps('暂停', '返回首页');
}
async function courtyardVideo(p) {
  await p.steps('人机对战', '跳过引导', 'wolf', '开始下棋', '收起教学');
  await p.until((s) => s.game.input, 'turn');
  await p.steps('提示', '提示');
  const first = (await p.state()).game.advice;
  assert(first && first.from >= 0);
  assert.equal(await p.page.evaluate(() => window.__hostTest.video), 0);
  await p.point(first.to);
  await p.until((s) => s.game.ply >= 2 && s.game.input, 'reply');
  await p.tap('视频提示');
  await p.tap('取消');
  assert.equal(await p.page.evaluate(() => window.__hostTest.video), 0);
  let count = 0;
  for (const result of [null, false, 'error', true]) {
    await p.tap('视频提示');
    await p.until(said('观看视频'), 'ad consent');
    await p.tap('确认');
    const frozen = await p.until(said('等待激励视频'), 'playback');
    assert.equal(frozen.hits.length, 0);
    await delay(320);
    assert.equal((await p.state()).game.remaining, frozen.game.remaining);
    assert.equal(await p.page.evaluate(() => window.__hostTest.video), ++count);
    await p.page.evaluate((value) => window.__finishFixture(value), result);
    const state = await p.until(
      (s) => s.game.input && !said('等待激励视频')(s),
      'post-video input',
    );
    assert.equal(!!state.game.advice, result === true);
  }
  await p.tap('提示');
  assert((await p.state()).game.advice);
  await p.steps('悔棋', '提示');
  assert.deepEqual((await p.state()).game.advice, first);
  assert.equal(await p.page.evaluate(() => window.__hostTest.video), count);
  await p.steps('暂停', '返回首页');
}
async function cloud(p, id) {
  await p.steps('个人资料', 'TapTap 小站');
  await p.screen('tap');
  await p.capture('tap');
  await p.tap('备份进度');
  await p.until(said('已备份'), 'cloud saved', 3200);
  await p.tap('备份进度');
  await p.until(said('每分钟'), 'upload limit', 2500);
  await p.steps('查看云档', '恢复-', '确认');
  await p.until(said('已合并'), 'restored and backed up');
  await p.steps('同步进度榜', '打开平台榜');
  const f = await p.page.evaluate(() => window.__hostTest);
  for (const key of ['login', 'board', 'score', 'upload', 'restore']) assert.equal(f[key], 1, key);
  assert.equal(f.cloud.game, id);
  assert.equal(f.cloud.app, '123456');
  assert(
    !/wallet|pendingWallet|accessToken|password|requestId|coinBalance/i.test(
      JSON.stringify(f.cloud),
    ),
  );
  assert.equal(f.scores[0].leaderboardId, 'fixtureboard');
}
async function run(browser, id, server) {
  const p = await phone(browser, id, {
    label: 'host',
    offline: true,
    url: server.base + id + '/?dev=1',
  });
  try {
    await p.page.addInitScript(installFixture);
    await p.enter();
    const initial = await p.state();
    assert.equal(initial.dev, false);
    assert.equal(initial.ads, true);
    if (id === 'courtyard-chess') await courtyardVideo(p);
    else await video(p, clubGames.indexOf(id));
    await cloud(p, id);
    assert.deepEqual(p.errors, []);
    assert.equal(p.actions.length, 0);
    console.log('CLUB_HOST_OK', id);
  } catch (e) {
    await p.capture('error').catch(() => {});
    console.error(
      'CLUB_HOST_FAILED',
      id,
      p.errors,
      await p.page.evaluate(() => [
        window.__hostTest?.video,
        window.SmallGamesRewardAds?.available,
        window.SmallGamesRewardAds?.pending,
      ]),
      (await p.state())?.text?.slice(-13),
    );
    throw e;
  } finally {
    await p.clean();
  }
}
async function production(browser, id, server) {
  const p = await phone(browser, id, {
    label: 'production',
    offline: true,
    url: server.base + id + '/?dev=1',
  });
  try {
    await p.page.goto(p.url);
    await p.page.waitForFunction(
      () =>
        window.cc?.director?.getScene?.()?.name === 'Club' ||
        document.querySelector('#GameCanvas')?.width > 1,
    );
    await delay(2200);
    await p.capture('home');
    const flags = await p.page.evaluate(() => [
      window.__SMALL_GAMES_BUILD__?.type,
      !!window.__clubSnapshot,
      !!window.SmallGamesDev?.isEnabled?.(),
    ]);
    assert.deepEqual(flags, ['production', false, false]);
    assert.deepEqual(p.errors, []);
    console.log('CLUB_PRODUCTION_OK', id);
  } finally {
    await p.clean();
  }
}
const args = process.argv.slice(2),
  ids = args.length ? args : clubGames;
const browser = await startBrowser();
try {
  for (const fixtures of [true, false]) {
    const server = await localPreview({ ids, fixtures, production: !fixtures });
    try {
      for (const id of ids) await (fixtures ? run : production)(browser, id, server);
    } finally {
      await server.close();
    }
  }
} finally {
  await browser.close();
}
