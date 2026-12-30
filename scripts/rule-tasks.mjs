import { globSync } from 'node:fs';
import path from 'node:path';

// Pure Cocos rules belong to validation policy, outside the Creator build inputs.
// Keep test changes from invalidating unchanged engine artifacts.
export const cocosRuleCommands = {
  'games/local/carding-car':
    'node --test tests/rules.test.ts tests/physics.test.ts tests/career.test.ts tests/track.test.ts tests/route-challenges.test.ts tests/ranked-summary.test.ts',
  'games/local/night-overwatch':
    'node --test tests/core.test.ts tests/balance.test.ts tests/training.test.ts tests/blast.test.ts tests/camera.test.ts',
};

// The standalone chess package also tests its build subprocess. Keep its seven
// pure suites in rule traversal and execute build.test.js in the explicit
// candidate build-contract gate. A changed package test command needs review;
// it cannot silently lose newly added tests through this finite split.
export const xiangqiRulePolicy = Object.freeze({
  source: 'games/submodules/xiangqi-five',
  name: '@coffeeeeffoc/xiangqi-five',
  command:
    'node --test game.test.js rooms.test.js computer.test.js computer-hints.test.js computer-undo.test.js challenges.test.js rewarded-hints.test.js',
  declared:
    'node --test build.test.js game.test.js rooms.test.js computer.test.js computer-hints.test.js computer-undo.test.js challenges.test.js rewarded-hints.test.js',
});

// The Orchard bundle test imports the generated PackagePlan.ts. Only that
// contract runs outside the pure rules graph, even as more test files appear.
function orchardTestTasks(pkg, root) {
  const pack = 'wechat-packs.test.mjs';
  const files = globSync('*.test.mjs', { cwd: path.join(root, pkg.dir, 'tests') });
  if (
    files.length < 2 ||
    !files.includes(pack) ||
    !files.every((file) => /^[\w-]+\.test\.mjs$/.test(file))
  )
    throw Error('Unexpected Orchard test layout');
  const runner = ['tsx', '--test'];
  const rules = files
    .filter((file) => file !== pack)
    .sort()
    .map((file) => 'tests/' + file);
  const prefix = ['--filter', pkg.name, 'exec'];
  return {
    command: [...runner, ...rules].join(' '),
    args: [...prefix, ...runner, ...rules],
    buildArgs: [...prefix, ...runner, 'tests/' + pack],
  };
}

export function ruleTask(pkg, root = process.cwd()) {
  const declared = pkg.scripts?.['test:rules'];
  if (declared) return { command: declared, args: ['--filter', pkg.name, 'test:rules'] };
  if (
    pkg.dir === 'games/local/my-orchard' &&
    pkg.name === '@coffeeeeffoc/my-orchard' &&
    pkg.scripts?.test === 'tsx --test tests/*.test.mjs'
  )
    return orchardTestTasks(pkg, root);
  if (
    pkg.dir === xiangqiRulePolicy.source &&
    pkg.name === xiangqiRulePolicy.name &&
    pkg.scripts?.test === xiangqiRulePolicy.declared
  )
    return {
      command: xiangqiRulePolicy.command,
      args: ['--filter', pkg.name, 'exec', ...xiangqiRulePolicy.command.split(' ')],
    };
  const reviewed = cocosRuleCommands[pkg.dir];
  if (reviewed)
    return { command: reviewed, args: ['--filter', pkg.name, 'exec', ...reviewed.split(' ')] };
  return { command: pkg.scripts?.test, args: ['--filter', pkg.name, 'test'] };
}

// Only this unfiltered aggregate command proves that every workspace test task runs.
// Unknown/custom commands keep the separate rules check instead of guessing coverage.
export function aggregateRunsAllTests(manifest) {
  return (
    (manifest.scripts?.test ?? '').trim().replace(/\s+/g, ' ') ===
    'node --test scripts/platform-process.test.mjs && turbo run test'
  );
}

export function rulesCoveredByAggregate(pkg, manifest, tasks = new Map(), root) {
  const task = tasks.get(pkg.name);
  return (
    aggregateRunsAllTests(manifest) &&
    !!pkg.scripts?.test &&
    ruleTask(pkg, root).command === pkg.scripts.test &&
    task?.command === pkg.scripts.test &&
    task.directory.replaceAll('\\', '/') === pkg.dir
  );
}

export function staticTaskArgs(pkg, task) {
  return ['--filter', pkg.name, task];
}

export function lintExcludedByRepository(pkg, manifest) {
  return (
    pkg.dir.startsWith('games/submodules/') &&
    (manifest.scripts?.lint ?? '').split(/\s+/).includes('--filter=!./games/submodules/*')
  );
}
