import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  unlinkSync,
  utimesSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { addWorktree, cleanBatches, dependencyLinks } from './workspace-space.mjs';

function fixture(t) {
  const parent = mkdtempSync(path.join(tmpdir(), 'sg-space-'));
  t.after(() => rmSync(parent, { recursive: true, force: true }));
  const root = path.join(parent, 'main');
  mkdirSync(root);
  return { parent, root };
}

function put(parent, relative, text = 'fixture') {
  const file = path.join(parent, relative);
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

test('稀疏检出保留构建输入和指定游戏资料，不影响主工作区', (t) => {
  const { root, parent } = fixture(t);
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('config', 'core.fsmonitor', 'false');
  const keep = [
    'games/local/one/package.json',
    'games/local/one/publishing/versions.json',
    'games/local/one/publishing/icon/icon.png',
    'games/local/one/assets/atlas.png',
    'games/local/porcelain-puzzle/docs/design/textures/test.png',
    'games/local/two/publishing/gameplay/clips/film.mp4',
    'games/local/two/docs/page.jpg',
  ];
  const skip = [
    'reports/a.png',
    'games/local/one/docs/scene.webp',
    'games/local/one/publishing/gameplay/clips/film.mp4',
    'games/local/one/publishing/promo/a.jpg',
  ];
  put(root, '.gitignore', 'node_modules/\n');
  for (const name of [...keep, ...skip]) put(root, name);
  git('add', '.');
  git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=test@example.invalid',
    'commit',
    '-qm',
    '测试工作树',
  );
  const dest = path.join(parent, 'light');
  assert.throws(() => addWorktree(root, dest, 'HEAD', ['../one']));
  assert(!existsSync(dest));
  addWorktree(root, dest, 'HEAD', ['two']);
  for (const name of keep) assert(existsSync(path.join(dest, name)), name);
  for (const name of skip) {
    assert(!existsSync(path.join(dest, name)), name);
    assert(existsSync(path.join(root, name)));
  }
  assert.equal(git('-C', dest, 'status', '--porcelain'), '');
  assert.equal(git('status', '--porcelain'), '');
  assert.throws(() => dependencyLinks(root, root, true), /附属工作树/);
  const internal = path.join(dest, 'node_modules/local');
  const external = path.join(dest, 'node_modules/external');
  mkdirSync(path.dirname(internal));
  symlinkSync(path.join(dest, 'games/local/one'), internal, 'junction');
  symlinkSync(root, external, 'junction');
  assert.equal(dependencyLinks(root, dest), 1);
  assert(existsSync(internal));
  assert.equal(dependencyLinks(root, dest, true), 1);
  assert(!existsSync(internal));
  assert(existsSync(external));
  assert(existsSync(path.join(dest, keep[0])));
  unlinkSync(external);
  git('worktree', 'remove', dest);
});

test('只清理七天前的普通批次，保留最近三批、链接、资料、异常目录和清单', (t) => {
  const { root, parent } = fixture(t);
  const outputs = path.join(parent, 'small-games-artifacts/outputs');
  const store = path.join(outputs, 'game-builds');
  const name = (n) => '20260101T00000000' + n + 'Z-abc123';
  const dir = (n) => path.join(store, name(n));
  const old = new Date(Date.now() - 10 * 86400000);
  const manifest = JSON.stringify({
    version: 2,
    buildOnly: true,
    targets: [
      { platform: 'taptap', type: 'h5', directory: 'taptap-h5', variants: [{ game: 'one' }] },
    ],
  });
  put(dir(9), 'builds.json', '{}');
  put(root, 'source.txt');
  for (let n = 0; n < 9; n++) {
    put(dir(n), 'builds.json', n === 4 ? '{}' : manifest);
    put(dir(n), 'taptap-h5/game.zip');
    if (n === 1) symlinkSync(root, path.join(dir(n), 'taptap-h5/link'), 'junction');
    if (n === 2) {
      put(dir(n), 'taptap-h5/备案.pdf');
      utimesSync(path.join(dir(n), 'taptap-h5/备案.pdf'), old, old);
    }
    if (n === 3) put(dir(n), 'other.txt');
    for (const rel of ['builds.json', 'taptap-h5/game.zip', 'taptap-h5', '']) {
      utimesSync(path.join(dir(n), rel), old, old);
    }
  }
  put(dir(5), 'taptap-h5/game.zip', 'new');
  const expected = cleanBatches(root);
  assert(expected > 0);
  assert(existsSync(dir(0)));
  assert(!existsSync(path.join(outputs, 'build-records')));
  assert.equal(cleanBatches(root, true), expected);
  assert(!existsSync(dir(0)));
  assert.equal(
    readFileSync(path.join(outputs, 'build-records', name(0) + '.json'), 'utf8'),
    manifest,
  );
  for (let n = 1; n < 9; n++) assert(existsSync(dir(n)));
  assert(existsSync(path.join(root, 'source.txt')));
});

test('外部产物库自身是目录链接时拒绝删除', (t) => {
  const { root, parent } = fixture(t);
  mkdirSync(path.join(root, 'outputs/game-builds'), { recursive: true });
  symlinkSync(root, path.join(parent, 'small-games-artifacts'), 'junction');
  assert.throws(() => cleanBatches(root, true), /普通目录/);
});
