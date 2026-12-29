import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  constants,
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  rmSync,
  unlinkSync,
} from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

const git = (cwd, args, input) =>
  execFileSync('git', ['-c', 'submodule.recurse=false', ...args], {
    cwd,
    input,
    encoding: 'utf8',
    stdio: ['pipe', 'pipe', 'inherit'],
  }).trimEnd();

// Keep workspace manifests, build inputs, version records and source assets.
export function addWorktree(root, destination, ref, games) {
  assert(
    !process.env.GIT_DIR && !process.env.GIT_INDEX_FILE && !process.env.GIT_WORK_TREE,
    '请在普通终端创建工作树',
  );
  const head = git(root, ['rev-parse', '--verify', '--end-of-options', ref + '^{commit}']);
  const patterns = ['/*'];
  for (const dir of [
    'reports',
    'games/local/*/reports',
    'games/local/*/docs',
    'games/local/*/publishing/gameplay',
    'games/local/*/publishing/promo',
  ]) {
    for (const ext of ['png', 'jpg', 'webp', 'webm', 'mp4'])
      patterns.push('!/' + dir + '/**/*.' + ext);
  }
  patterns.push('/games/local/porcelain-puzzle/docs/design/textures/**');
  for (const game of games) {
    assert(/^[a-z0-9][a-z0-9_-]*$/i.test(game), '游戏目录名无效');
    const dir = 'games/local/' + game;
    assert.equal(git(root, ['cat-file', '-t', head + ':' + dir]), 'tree');
    patterns.push('/' + dir + '/**');
  }
  assert(!lstatSync(destination, { throwIfNoEntry: false }), '请指定尚不存在的工作树目录');
  git(root, ['worktree', 'add', '--no-checkout', '--detach', destination, head]);
  assert.equal(
    path.relative(
      realpathSync(git(destination, ['rev-parse', '--show-toplevel'])),
      realpathSync(destination),
    ),
    '',
  );
  // Set patterns before populating the index, including on the first checkout.
  git(destination, ['sparse-checkout', 'set', '--no-cone', '--stdin'], patterns.join('\n') + '\n');
  git(destination, ['checkout', '--detach', head]);
}

const mib = (bytes) => (bytes / 2 ** 20).toFixed(1) + ' MiB';
const day = 86400000;
const batchName = /^\d{8}T\d{9}Z-[a-f0-9]{6}$/;

function measure(file, check = false) {
  const stat = lstatSync(file);
  if (stat.isSymbolicLink()) {
    assert(!check, '含链接');
    return 0;
  }
  if (check) {
    assert(stat.mtimeMs < Date.now() - 7 * day, '近七天有写入');
    assert(
      !/^(\.git|\.env.*|project\.private\.config\.json)$|软著|备案|\.(pdf|docx?|pem|pfx|jks|keystore|psd|blend|dump)$/i.test(
        path.basename(file),
      ),
      '含保留资料',
    );
  }
  if (stat.isFile()) return stat.size;
  assert(stat.isDirectory(), '特殊文件');
  return readdirSync(file).reduce(
    (bytes, name) => bytes + measure(path.join(file, name), check),
    0,
  );
}

function worktrees(root) {
  return git(root, ['worktree', 'list', '--porcelain', '-z'])
    .split('\0')
    .filter((s) => s.startsWith('worktree '))
    .map((s) => s.slice(9));
}

// Git for Windows can unregister a tree and then fail to delete dangling junctions.
// Only unlink dependency links pointing within that checkout. Never delete their targets.
export function dependencyLinks(root, destination, apply = false) {
  ordinary(destination);
  const tree = realpathSync(destination);
  assert(
    worktrees(root)
      .slice(1)
      .some((p) => !path.relative(p, tree)) && lstatSync(path.join(tree, '.git')).isFile(),
    '只能选择已登记的附属工作树',
  );
  assert.equal(
    git(tree, ['status', '--porcelain', '--ignore-submodules=none']),
    '',
    '工作树有未提交改动',
  );
  const links = [];
  function visit(dir, deps) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === '.git') continue;
      const file = path.join(dir, entry.name);
      if (entry.isSymbolicLink()) {
        if (!deps) continue;
        const rel = path.relative(tree, path.resolve(dir, readlinkSync(file)));
        if (!path.isAbsolute(rel) && !rel.startsWith('..')) links.push(file);
      } else if (entry.isDirectory()) visit(file, deps || entry.name === 'node_modules');
    }
  }
  visit(tree, false);
  if (apply)
    for (const file of links) {
      assert(lstatSync(file).isSymbolicLink());
      unlinkSync(file);
    }
  return links.length;
}

function report(root) {
  const trees = worktrees(root);
  const paths = [
    root,
    ...trees.filter((p) => path.relative(root, p)),
    '.git',
    '.scratch',
    'node_modules',
    '../small-games-artifacts/outputs',
    ...readdirSync(path.join(root, 'games/local')).map(
      (game) => 'games/local/' + game + '/outputs',
    ),
  ];
  for (const item of paths) {
    const file = path.resolve(root, item);
    if (existsSync(file)) console.log(mib(measure(file)), file);
  }
}

function ordinary(dir) {
  const stat = lstatSync(dir);
  assert(stat.isDirectory() && !stat.isSymbolicLink(), '需要普通目录 ' + dir);
}

// Only the project's configured, external, timestamped batch store is eligible.
export function cleanBatches(root, apply = false) {
  const parent = path.dirname(realpathSync(root));
  const outputs = path.join(parent, 'small-games-artifacts', 'outputs');
  const store = path.join(outputs, 'game-builds');
  if (!existsSync(store)) return 0;
  for (const dir of [path.dirname(outputs), outputs, store]) ordinary(dir);
  const records = path.join(outputs, 'build-records');
  let total = 0;
  const batches = readdirSync(store)
    .filter((name) => batchName.test(name))
    .sort()
    .reverse();
  let complete = 0;
  for (const name of batches) {
    const dir = path.join(store, name);
    const manifest = path.join(dir, 'builds.json');
    let bytes;
    try {
      ordinary(dir);
      assert(lstatSync(manifest).isFile(), '缺少构建清单');
      const data = JSON.parse(readFileSync(manifest, 'utf8'));
      assert(
        data.version === 2 &&
          data.buildOnly === true &&
          !data.localCollection &&
          Array.isArray(data.targets) &&
          data.targets.length,
        '非标准构建',
      );
      const targets = data.targets.map((t) => {
        assert(
          ['wechat-minigame', 'taptap-minigame', 'taptap-h5', 'bilibili-minigame'].includes(
            t.directory,
          ) &&
            t.directory === t.platform + '-' + t.type &&
            Array.isArray(t.variants) &&
            t.variants.length,
          '未知构建目标',
        );
        ordinary(path.join(dir, t.directory));
        return t.directory;
      });
      assert(
        readdirSync(dir).every((entry) => entry === 'builds.json' || targets.includes(entry)),
        '含额外文件',
      );
      if (++complete <= 3) continue;
      bytes = measure(dir, true);
    } catch (error) {
      console.warn('保留', name, error.message);
      continue;
    }
    console.log(apply ? '清理' : '可清理', mib(bytes), dir);
    if (apply) {
      mkdirSync(records, { recursive: true });
      ordinary(records);
      const copy = path.join(records, name + '.json');
      if (!existsSync(copy)) copyFileSync(manifest, copy, constants.COPYFILE_EXCL);
      assert(
        lstatSync(copy).isFile() && readFileSync(copy).equals(readFileSync(manifest)),
        '归档清单不一致',
      );
      rmSync(dir, { recursive: true });
    }
    total += bytes;
  }
  return total;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const root = path.dirname(import.meta.dirname);
  const { values, positionals: args } = parseArgs({
    allowPositionals: true,
    options: {
      ref: { type: 'string' },
      game: { type: 'string', multiple: true },
      apply: { type: 'boolean' },
    },
  });
  if (args[0] === 'add' && args.length === 2 && !values.apply) {
    const dest = path.resolve(args[1]);
    addWorktree(root, dest, values.ref ?? 'HEAD', values.game ?? []);
    console.log('轻量工作树', dest);
  } else if (args[0] === 'batches' && args.length === 1 && !values.ref && !values.game) {
    console.log(values.apply ? '已清理' : '预计可清理', mib(cleanBatches(root, values.apply)));
  } else if (args[0] === 'links' && args.length === 2 && !values.ref && !values.game) {
    console.log(
      values.apply ? '已解除依赖链接' : '可解除依赖链接',
      dependencyLinks(root, path.resolve(args[1]), values.apply),
    );
  } else if (args.length === 0 && !Object.keys(values).length) report(root);
  else
    throw new Error(
      'node scripts/workspace-space.mjs [add <路径> [--ref <版本>] [--game <目录名>] | batches [--apply] | links <路径> [--apply]]',
    );
}
