import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { createNativeSDKFixture, flushNative } from './native-sdk-fixture.mjs';

const root =
  process.env.CIYU_WECHAT_DIR ||
  fileURLToPath(new URL('../outputs/platform-packages/wechat-minigame/game/', import.meta.url));
const read = (name) => readFileSync(path.join(root, name), 'utf8');
const main = read('game.js');
const cfg = JSON.parse(read('game.json'));
assert.equal(cfg.deviceOrientation, 'portrait');
assert.deepEqual(cfg.subpackages, [{ name: 'resources', root: 'resources/' }]);
assert(existsSync(path.join(root, 'resources/game.js')));
let subpackages = 0;
function launch(storage, width = 390, height = 844) {
  const reads = [];
  const f = createNativeSDKFixture({
    width,
    height,
    storage,
    readFile(name) {
      assert.match(
        name,
        /^resources\/english-dict\/(catalog|senior|school|books\/[A-Za-z0-9_-]+)\.json$/,
      );
      reads.push(name);
      return read(name);
    },
  });
  const sdk = f.sdk;
  sdk.loadSubpackage = ({ name, success }) => {
    assert.equal(name, 'resources');
    subpackages++;
    success();
  };
  const realm = vm.createContext({
    wx: sdk,
    console,
    Date,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    queueMicrotask,
  });
  vm.runInContext(main, realm, { timeout: 20000 });
  const app = realm.CiyuVoyage.instance;
  async function tap(id) {
    for (let i = 0; i < 65; i++) {
      const l = app.getLayout(),
        hit = l.targets.find((t) => t.id === id);
      assert(
        hit,
        l.voyagePage +
          ' missing ' +
          id +
          ' available: ' +
          l.targets
            .slice(0, 20)
            .map((t) => t.id)
            .join(),
      );
      const y = hit.y + hit.h / 2,
        x = hit.x + hit.w / 2;
      if (hit.fixed || (y >= l.start && y < l.limit)) {
        f.tap(x, y);
        for (let n = 0; n < 5; n++) await flushNative();
        return;
      }
      const mid = (l.start + l.limit) / 2;
      const amount = Math.max(-mid + 20, Math.min(mid - 20, y - mid));
      f.touchStart(x, mid);
      f.touchMove(x, mid - amount);
      f.touchEnd(x, mid - amount);
    }
    assert.fail('Inaccessible control ' + id);
  }
  return { app, f, tap, reads, enabled: realm.__COMPETITION_CONFIG__.competitionEnabled };
}
let a = launch();
try {
  const { f, app, tap, reads } = a;
  await flushNative();
  assert.equal(app.state.voyagePage, 'home');
  assert.equal(subpackages, 0);
  await tap('选词库');
  assert.equal(subpackages, 1);
  await tap('高中');
  await tap('高中综合');
  await tap('挑选书册与单元 · 1 册  →');
  assert.equal(app.state.voyagePage, 'matchedBooks');
  await tap('整册 ecdict-gk');
  await tap('使用所选 1 册  →');
  assert.equal(app.state.voyagePage, 'learn');
  assert(f.labels.some((label) => label.text.includes('3675')));
  assert.equal(reads.length, 3);
  await tap('前往中选英');
  await tap('开始练习');
  const choice = app.getLayout().targets.find((t) => t.choice === 0);
  await tap(choice.id);
  await tap('继续  →');
  f.hide();
  f.show();
  assert.equal(app.state.voyagePage, 'paused');
  await tap('返回首页');
  assert(app.getLayout().targets.some((t) => t.id === '继续练习'));
  assert(f.storage.has('ciyu.v2.manifest'));
  assert.equal(f.requests.length, 0);
  assert.equal(f.stack.length, 0);
} finally {
  a.app.stop();
}
const next = launch(a.f.storage, 320, 568);
try {
  await flushNative();
  const { app, f, tap } = next;
  await tap('继续练习');
  assert.equal(app.state.voyagePage, 'practice');
  assert(f.labels.some((label) => label.text === '1 / 10'));
  assert.equal(subpackages, 1);
  await tap('暂停');
  await tap('返回首页');
  await tap('我的');
  await tap('编辑词单');
  assert(f.sdk.keyboard);
  f.emit('KeyboardConfirm', { value: 'forest 森林\nriver 河流' });
  await flushNative();
  assert.equal(app.state.voyagePage, 'learn');
  await tap('前往随身听');
  await tap('播放');
  assert(f.audio.some((s) => s.src.endsWith('/forest.mp3') && s.playing));
  await tap('下一个');
  assert(f.audio.some((s) => s.src.endsWith('/river.mp3') && s.playing));
  assert(!f.audio.some((s) => s.src.endsWith('/forest.mp3') && s.playing));
  await tap('返回');
  assert(!f.audio.some((s) => s.src.endsWith('/river.mp3') && s.playing));
  await tap('前往单词卡');
  await tap('替换并开始');
  await tap('播放读音');
  assert(
    f.audio.some(
      (sound) =>
        /voice\/(forest|river)\.mp3$/.test(sound.src) &&
        sound.playing &&
        existsSync(path.join(root, sound.src)),
    ),
  );
  await tap('想好了，翻看释义');
  await tap('记得');
  assert.equal(f.stack.length, 0);
  assert.equal(f.requests.length, 0);
} finally {
  next.app.stop();
}
assert(next.f.audio.every((s) => s.destroyed));
const senior = launch(new Map(), 375, 812);
try {
  const { app, tap, f, reads } = senior;
  await flushNative();
  for (const id of [
    '选词库',
    '高中',
    '人教社',
    '高一',
    '上学期',
    '选必修册次',
    '必修第一册',
    '单元 sync-pep-hs-b1',
    'Unit 1',
    '完成',
    '使用所选 1 册  →',
  ])
    await tap(id);
  assert.equal(app.state.voyagePage, 'learn');
  assert(reads.includes('resources/english-dict/school.json'));
  assert(!reads.includes('resources/english-dict/senior.json'));
  await tap('前往中选英');
  await tap('开始练习');
  assert(app.getLayout().targets.some((t) => t.choice === 0));
  assert.equal(f.requests.length, 0);
  assert.equal(f.stack.length, 0);
} finally {
  senior.app.stop();
}
const compact = launch(new Map(), 320, 568);
try {
  const { app, tap, f } = compact;
  await flushNative();
  await tap('我的');
  await tap('编辑词单');
  f.emit('KeyboardConfirm', { value: 'sea 大海\nsee 看见' });
  await flushNative();
  await tap('前往听音默写');
  await tap('开始练习');
  const layout = app.getLayout();
  const z = layout.targets.find((t) => t.id === '输入 z');
  assert(
    z.h >= 44 && z.y + z.h <= layout.limit,
    JSON.stringify({
      z,
      start: layout.start,
      limit: layout.limit,
      top: layout.top,
      bottom: layout.bottom,
    }),
  );
  assert(f.labels.some((l) => l.text.includes('辨义提示')));
  await tap('输入 z');
  await tap('撤回');
  await tap('改为文字题');
  const textLayout = app.getLayout();
  const keys = textLayout.targets.filter((t) => t.id.startsWith('输入 '));
  assert.equal(keys.length, 26);
  assert(
    keys.every(
      (t) => t.y >= textLayout.start && t.y + t.h <= textLayout.limit && t.w >= 44 && t.h >= 44,
    ),
  );
  assert.equal(f.requests.length, 0);
} finally {
  compact.app.stop();
}
const online = launch();
try {
  const { f, tap, enabled } = online;
  await flushNative();
  await tap('我的');
  await tap('前往对战码头');
  assert.equal(f.requests.length, 0);
  if (enabled) {
    await tap('同题榜');
    assert.equal(f.requests.length, 1);
    const [first] = f.requests;
    assert.equal(first.method, 'POST');
    assert(new URL(first.url).pathname.endsWith('/sessions/guest'));
    assert.deepEqual({ ...first.data }, { game: 'letters-words2' });
    const request = f.sdk.request;
    const paths = [];
    f.sdk.request = (input) => {
      const route = new URL(input.url).pathname.split('/v1/').pop();
      paths.push(route);
      const game = 'letters-words2';
      const responses = {
        'sessions/guest': {
          game,
          identityKind: 'guest',
          playerId: 'test-learner',
          sessionId: '00000000-0000-0000-0000-000000000001',
          token: '1'.repeat(64),
          refreshToken: '2'.repeat(64),
          expiresAt: Date.now() + 3600000,
          refreshExpiresAt: Date.now() + 7200000,
        },
        'games/letters-words2': {
          game,
          capabilities: { multiplayer: true },
          boards: [{ id: 'versus' }],
        },
        'games/letters-words2/leaderboards/versus': { top: [] },
      };
      if (!responses[route]) return request(input);
      input.success({ statusCode: 200, data: responses[route] });
    };
    await tap('返回');
    await tap('同题榜');
    assert.deepEqual(paths, [
      'sessions/guest',
      'games/letters-words2',
      'games/letters-words2/leaderboards/versus',
    ]);
  } else {
    assert(!online.app.getLayout().targets.some((target) => target.id === '同题榜'));
  }
} finally {
  online.app.stop();
}
console.log(
  'WeChat bundle: subpackage, local practice without requests, pause, keyboard, compact dictation, audio and cleanup passed.',
  online.enabled
    ? 'Explicit guest login, retry and leaderboard passed.'
    : 'Offline controls passed.',
);
