import { createHash } from 'node:crypto';

// Shared build tools, proxy and database changes were reviewed for the exact
// f751b1f2..8556af88 delta. A wider diff must account for its earlier changes.
const shell = 'apps/shell-web/package.json';
const reviews = Object.freeze({
  [shell]: {
    group: 'shell',
    before: '1392db8b79b32033767a6da492dab37bdc9b6cb1abedb876f22b48ff41ae7d5d',
    after: '150f1c71ebc3c3e4dd93d440d5f4cdc9367aa109bd0d21bc8a5a7b5dddee92de',
  },
  'game-build.local.mjs': {
    group: 'presets',
    before: '8209b2a322c9575f1fbcee30482007932482de043917ba0dae9921b0a4b7d31e',
    after: 'fe0c6ef44fba7bd60f6c52b89e7887b0474e6ea7c9d2fcd1c04469603f296fe7',
  },
  'infra/docker/carrom-preview.conf': {
    group: 'proxy',
    before: '6b956ff7c1e5c0eb410bfd4584f79ecf32d09f8ae45fbfa19ca479036dad6d15',
    after: '31d721b27fc35a5e9b65619d2d23d253422c5a801c9afea9db1c62882829dff2',
  },
  'infra/migrations/023-game-clubs.sql': {
    group: 'services',
    before: null,
    after: 'ce14da4047bec1baa53e3425532b52b73233a2efc5be4657b713cdf01f8e45a6',
  },
  'scripts/build-games.mjs': {
    group: 'builder',
    before: '206031d73f5f872415ba735ae96defdb93b2b74ddd6e454c1a10fb9a9534f628',
    after: 'ab3494e207b38451b5f127331635c7641f43d5f72608c8e36f8f927d1e1bb5f6',
  },
  'scripts/build-tap-club.mjs': {
    group: 'tap',
    before: null,
    after: 'fd48c234a362ce44cca56e3c4152c186af38c8def22dd453e7fd9b24b00f0edd',
  },
  'scripts/carrom-local-backend.mjs': {
    group: 'proxy',
    before: 'd9765ca9bc80bb2af49b9663dd1a9f63c2cfdd4dc6055da491fb522638504795',
    after: 'daeb92501d191381b849308530be9214dffa646b438d6e35cbf9daa762e8dd7c',
  },
  'scripts/club-preview.mjs': {
    group: 'proxy',
    before: null,
    after: '87418b5c4dafa9bee06998a6f544a9af128a3f9c4dfaa493b5a752529e1a058d',
  },
  'scripts/competition-gateway.mjs': {
    group: 'proxy',
    before: '2c4a0b31cb7703d798ef970d1f6f6a65a90ed1471a6de6bc3983ca76a26f7352',
    after: '078fb8c87e8a3c1ba39ff2cab0962f2b2b1fadee32ccb0d6333ec3289a760c8c',
  },
  'scripts/competition.mjs': {
    group: 'services',
    before: '018b6b7b70d26e0fac48bb82b50bdc30b984148c266fcc0493440f791979e730',
    after: 'b3ce1d0e3507aa7ac74a56856c6105d06028e0c9969a92b9c2c26acda768c550',
  },
  'scripts/deploy-tencent.mjs': {
    group: 'services',
    before: 'e403d793c93293df9e4a8a7558224cdca23df2b46beb72dbb420fbb0e80ec10a',
    after: 'a284df8fb1010443d54a8d226b3ae773cac4f1d29550e399578746d82ef5c8dd',
  },
  'scripts/h5-ad-config.mjs': {
    group: 'h5',
    before: 'a39af0a9a189aa943da3eb12e0dd39ca74119cbe2505cc05d0ff126ca19acc11',
    after: 'fd70b6d960ef78938d5c94b837fdd3b71530b065ce18bb8e384bbbb6a3486ef9',
  },
  'scripts/h5-taptap-build.mjs': {
    group: 'h5',
    before: '11070faad5c85589b6d2d5abda6473072e3e447161ca669c867d998223e463b4',
    after: '4fa9f8a988ebd39a43e111cba3bf3869855ac308eebd9198cb176ea635995778',
  },
  'scripts/platform.mjs': {
    group: 'services',
    before: '78ce191c8bb0da2b3b9b5a8cc2f51c89c344e1c1744dd06fd4f19c8d640a3a58',
    after: 'af8523e706d89c82e08f1e5e3211e6366eddb49630fc5cd2b71178cd2b3d5934',
  },
});

// New files in this non-package Creator project need to be classified before
// publication. Its own source edits select all three consumers, never just
// the game opened most recently in the local configuration.
const projectFiles = new Set(
  [
    'build.mjs',
    'build.test.mjs',
    'project/assets/resources.meta',
    'project/assets/scenes/Club.scene',
    'project/assets/scenes/Club.scene.meta',
    'project/assets/scripts/Club.ts.meta',
    'project/settings/v2/packages/builder.json',
    'project/settings/v2/packages/engine.json',
    'project/settings/v2/packages/project.json',
    'project/tsconfig.json',
    'safe-area.js',
    'sounds.mjs',
    'src/Attempt.ts',
    'src/Club.ts',
    'src/Home.ts',
    'src/Host.ts',
    'src/Layout.ts',
    'src/Online.ts',
    'src/Pages.ts',
    'src/Paint.ts',
    'src/Shop.ts',
    'src/Social.ts',
    'src/Tap.ts',
    'stage.mjs',
    'tap-native.test.mjs',
    'tests/atlas.browser.mjs',
    'tests/atlas.mjs',
    'tests/atlas.template.html',
    'tests/challenges.test.mjs',
    'tests/disconnect.browser.mjs',
    'tests/duel.browser.mjs',
    'tests/fixture.mjs',
    'tests/host.browser.mjs',
    'tests/links.browser.mjs',
    'tests/phone.mjs',
    'tests/publish-stills.mjs',
    'tests/publish-video.mjs',
    'tests/publishing.mjs',
    'tests/record.browser.mjs',
    'tests/review.mjs',
    'tests/safe-area.browser.mjs',
    'tests/save.browser.mjs',
    'tests/serve.mjs',
    'tests/shell.browser.mjs',
    'tests/social.browser.mjs',
    'tests/solo.browser.mjs',
    'tests/wallet.browser.mjs',
    'tests/wechat-probe.js',
    'tests/wechat.mjs',
    'typecheck.mjs',
  ].map((path) => 'platforms/creator-club/' + path),
);
const pagesEntry = 'scripts/pages-creator-club.mjs';
export const isClubInput = (file) =>
  file === pagesEntry || projectFiles.has(file) || Object.hasOwn(reviews, file);
const digest = (text) => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
export function clubInputGroup(file, { readBase, readHead, readBaseEntry }) {
  if (file === pagesEntry) {
    const source = readHead(file);
    return source?.includes("from '../platforms/creator-club/stage.mjs'") &&
      source.includes("import('../platforms/creator-club/build.mjs')") &&
      source.includes('for (const id of clubGames)')
      ? 'shell'
      : null;
  }
  if (projectFiles.has(file)) return readHead(file)?.trim() ? 'creator' : null;
  if (!Object.hasOwn(reviews, file)) return null;
  const row = reviews[file];
  if (digest(readHead(file)) !== row.after) return null;
  if (row.before === null) {
    if (readBaseEntry?.(file) !== '') return null;
  } else if (digest(readBase(file)) !== row.before) return null;
  if (file === shell) {
    // Only the loopback Vite alias. Dependency changes need a registration proof.
    if (
      readBase('pnpm-lock.yaml') !== readHead('pnpm-lock.yaml') ||
      digest(readHead('apps/shell-web/vite.config.ts')) !==
        'f97deb01d47ccc4cff6b516463f216ef9a4a7b23eb5ca0e5cccdea513498cca2'
    )
      return null;
  }
  return row.group;
}
