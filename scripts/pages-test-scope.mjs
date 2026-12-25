import { gameRenameFileScopes, isReviewedGameRename } from './game-rename-scope.mjs';
import {
  nightRetirementHeadQueryPaths,
  isReviewedNightRetirement,
} from './night-retirement-scope.mjs';
import {
  fullscreenRemovalReviews,
  fullscreenRemovalFileScopes,
  isFullscreenRemovalDeletion,
} from './fullscreen-removal-scope.mjs';
import {
  localRetirementFileScopes,
  localRetirementHeadQueryPaths,
  isReviewedLocalRetirementDeletion,
  hasLocalRetirementFileProof,
  hasLocalRetirementDeletionProof,
} from './local-game-retirement-scope.mjs';
import { appendFile, readFile, readdir, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  riskPlan,
  requiresCocos,
  affectedPackages,
  staticBuildTargets,
  workspacePackages,
  isDocumentation as isValidationDocumentation,
} from './validation-plan.mjs';
import { registrationFileScopes } from './pages-registration-scope.mjs';
import {
  retirementFileScopes,
  retirementHeadQueryPaths,
  isReviewedRetirementDeletion,
} from './game-retirement-scope.mjs';
import { nineNativeFileScopes } from './nine-native-scope.mjs';
import { nineLockFileScopes } from './nine-lock-scope.mjs';
import {
  incrementalPlan,
  entryAdapterFileScopes,
  developerModeFileScopes,
  nativeWorkspaceFileScopes,
  h5AdapterFileScopes,
  reviewedSharedFileScopes,
} from './incremental-validation.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const GAME_SOURCE = /^games\/(?:local|submodules)\/[A-Za-z0-9][A-Za-z0-9._-]*$/;
const NON_PAGES_APPS = new Set([
  'admin-web',
  'company-web',
  'shell-android',
  'shell-ios',
  'shell-minigame',
  'studio-web',
  'workspace-agent',
]);
const NON_PAGES_SERVICES = new Set(['kart-server', 'management-api', 'runtime-api']);
const NON_PAGES_PLATFORMS = new Set(['bilibili', 'douyin', 'kuaishou', 'wechat', 'taptap']);
const SHARED_COCOS_SCRIPTS = new Set(
  ['toolchain.mjs', 'native-targets.mjs', 'clear-output.mjs'].map(
    (name) => `games/local/carding-car/scripts/${name}`,
  ),
);

// Reviewed removal of obsolete diagnostics/generators and duplicate npm locks.
// The file bytes are identical at the successful Pages base ba88e46 and dev
// 457bc63. Keep the deleted paths in normal game regression selection; this
// proof only permits those exact D records through the global deletion guard.
const reviewedCleanupDeletions = Object.freeze({
  // The retained Bund game replaces its photography mode and publication assets.
  // Keep the game and shared consumers in the plan. Hash the original binary bytes.
  'games/local/travel-bund/public/roll/figures.png':
    '53e419a3d43667a1d34d9c6e3be7fc871ee1e7d36d4a4119c6515dc9b6e37cef',
  'games/local/travel-bund/public/roll/south.jpg':
    '1ddd763b82dc43dfdc66c48b4095ae40f62cba983671a0da9dea43d95efe1ad0',
  'games/local/travel-bund/public/sound/print.mp3':
    '529df2f49677362e08e765ed91b8fc8a70ee446730d7b7c55d8afbae2d3e92bf',
  'games/local/travel-bund/public/sound/snap.mp3':
    '22f5b6437d01a4ae6a7aa7173cdbe4ebf91013883dd17c1ea79c997706dcd321',
  'games/local/travel-bund/public/sound/walk.mp3':
    '1dce77ce6926eb4e980d3e9ccc1e1c72650e98e719c1494507b570724300ad3c',
  'games/local/travel-bund/publishing/gameplay/screenshots/02-red-1280x720.jpg':
    'f02923dfaf85494805a2ad3543744fb0528939b4d8c2014996246e3359c0eab4',
  'games/local/travel-bund/publishing/gameplay/screenshots/03-bridge-1280x720.jpg':
    'da4b66306d1e848027266e0bc1f1a40cf3c40ef892f622e9469302687e9dca28',
  'games/local/travel-bund/publishing/gameplay/screenshots/05-keys-1280x720.jpg':
    '78f74d07aea2d31ae7ebc5e7cecabf5f1b88e661a21e93e597e5d7f3b5e2f405',
  'games/local/travel-bund/publishing/gameplay/screenshots/06-fireworks-1280x720.jpg':
    '68f95cb7f22796c1b69bbf846746590d9c54b2c1767584e6080719c9682e05c6',
  'games/local/travel-bund/publishing/gameplay/screenshots/07-result-1280x720.jpg':
    'b04e25b7a774021e611f90b4e50818886c8c309795ba3a7852cc6addda8a3e69',
  'games/local/travel-bund/publishing/gameplay/screenshots/08-sight-1280x720.jpg':
    'a9b2d3214b478c6eb1401a8df911e7d57149436ce316b47b3affdd0af9075fea',
  'games/local/travel-bund/publishing/gameplay/screenshots/09-tower-1280x720.jpg':
    '3e2a2fdf8f60360be0d5acc10b1ab01ef8d21e3d973c24a602849ca140a9e012',
  'games/local/travel-bund/publishing/gameplay/videos/roll03-1280x720.mp4':
    '7125e2389aabb48d02a03523cb05682b19361321e4b00ed95a517595d48c015a',
  'games/local/travel-bund/publishing/icon/lens.png':
    'e6965429a25aaab4c22a4472a440aee8b4a5e1481e3d7e58b5987f1e970890d4',
  'games/local/travel-bund/src/night/encounters.mjs':
    '955cb85568696895b6ce9aa77d5aa38239c701ce1d98c6100561668513ab4c92',
  'games/local/travel-bund/src/night/landmarks.mjs':
    '0b614cde396a2526c2f037a586fe028ab7d44816be8fbe862484143d08720b70',
  'games/local/travel-bund/src/night/lens.mjs':
    '8e858dd782dc13f3e034b3818863bdd88f27ba83fc5488c92ac9ab765bc8ff61',
  'games/local/travel-bund/src/night/roofs.ts':
    'e7337168984c6fc09e62b4c7961ca28d20011528fc189259e7c2f2272d2d4b35',
  'games/local/travel-bund/tests/photographer.mjs':
    '29d8eb3e9d8a05c8ef70ec4cc7e1429d27813bd668b68081c2875eaed9831b2f',
  // Nullrange B1 replaces these exact B0 Web files; retained Creator gameplay still runs.
  'games/local/vibeJam-myself-nullrange/dev-mode.d.ts':
    'b72515b11a1a65cf101125ce3bc23bf2aa3236cdb2331e0b018a962571f7a195',
  'games/local/vibeJam-myself-nullrange/dev-mode.js':
    'fcc49bdcc071a234df52081bbb6f09ce0a002e4c633403cb460724c921cb4b39',
  'games/local/vibeJam-myself-nullrange/index.html':
    '5e7934246b06b54826e1fd0579f0094dc60ab50281ec52ef006a112d5488d560',
  'games/local/vibeJam-myself-nullrange/pnpm-lock.yaml':
    '0345ed7e8a2dfaeee24edfa659e2200c140a1e53792b854582406785d1238c96',
  'games/local/vibeJam-myself-nullrange/src/input.js':
    'a336fe6322e748e2aa06e5ace8f9287e7898142f1f4b801cd63d082c5b2cf66c',
  'games/local/vibeJam-myself-nullrange/src/main.js':
    'a6dd848c2b458a81cfa9e5475e113d3c6061f62eab8125eed647a4b6f6982bb7',
  'games/local/vibeJam-myself-nullrange/src/sim.js':
    '700904c331fee10be6b37d68e2a0df87cb4a81627882ad99800048640426fc92',
  'games/local/vibeJam-myself-nullrange/src/style.css':
    '5fc2d0e16a56ff2d882928a5a187d4a0a0a51657df9154d8f0261f2a217e0706',
  'games/local/vibeJam-myself-nullrange/src/view.js':
    'be50fe240f2f96907023a5e419a8a33af2aa27f4738e149911b5300758d4153c',
  'games/local/vibeJam-myself-nullrange/tests/browser.js':
    '1510453178c2d731354216780ea90158811146c9398f0d210c7b542435d791ec',
  'games/local/vibeJam-myself-nullrange/tests/input.test.js':
    'b151a80574d3ad2e6fc224e70186e7f5f0d7c8d25fe2af303cc0449ec71d9de7',
  'games/local/vibeJam-myself-nullrange/tests/sim.test.js':
    'b81e969b3d7014e357649588f8da2a8dfadbb0d814336783334827c7772b7ad6',
  // Former Canvas renderer and superseded browser suites; Cocos owns the full flow.
  'games/local/tower-brake/leaderboard.mjs':
    '6e6b2688c126ef77d5e3411ae14f7d29bc9c4a1d78c75f58dd494c98c40e1606',
  'games/local/tower-brake/main.mjs':
    '411b88700d8df3a802c0af7a959e1983abdb987fc16bccd35c2f79fd6c7c94e5',
  'games/local/tower-brake/render.mjs':
    'f75b8dbb792d48e4724141a504ce87f11db66fd2b83baae3e2658b572df32694',
  'games/local/tower-brake/style.css':
    '5d3de377848db7eccb0befbb199255b443198c71ebb2040d9ee02ccf3c2edc54',
  'games/local/tower-brake/tests/expansion-browser.mjs':
    '33adbbae1fae87ea455ef3dbbcf17a6d2c2d1483e1a9f28c28f6847faeaa7af3',
  'games/local/tower-brake/tests/publishing-browser.mjs':
    '131a8ee029294dabd9301cb3340312fc23bca881074e668470e2e0459084372f',

  'games/local/tetracube/index.html':
    '475d14a286a3ab5d46307c2ba39aa02a413d5433b9459b68538f8e68f95e4b4a',
  'games/local/tetracube/src/app.mjs':
    '5a626c3d81ef0761a697cbeef35dc961ed2645b867c3f4fe5fdd9c90f9c754c7',
  'games/local/tetracube/style.css':
    '77b284ea1bbda998b56654d3bf9f5491fcc083f1e87b1116e6d53b69bb1eefb9',
  // f0f2576 replaces these exact legacy Chase sources/tests with the city-chase runtime.
  // Only their deletion is exempted; the retained game still receives normal regression.
  'games/local/chase-thief/audio.mjs':
    'fce36f9f6e5fc88f65da5502ba75d67e51e6d5db1f2540b02b3c59e902a56f31',
  'games/local/chase-thief/challenge.mjs':
    'fbe97d6ee077a05eddf8fdb5f67ec03e62c0507401ab066382db1c3df60ce07a',
  'games/local/chase-thief/engine.mjs':
    '1f0255495d6e35bcb8695af4848172a5e7d13110377f4673fb63dc3c19ed9bd1',
  'games/local/chase-thief/levels.mjs':
    '5c429d2e20c5efe70ef880c2020ed3a419aac84bf628251ae8833bcb1bc73522',
  'games/local/chase-thief/main.mjs':
    'ee23f8ef447c352356a8b56013179116f8e0db340c4454163a9564259bfda3a2',
  'games/local/chase-thief/progress.mjs':
    '905387335974263b61b05e3b8d7bda9184df2d51e5cf5a4c93a23745a3618bce',
  'games/local/chase-thief/scene.mjs':
    'b3c8702e46d43365bf1d219135efe4df19d701cde539b250dd441c168601104f',
  'games/local/chase-thief/tests/challenge.test.mjs':
    'cd8432b00000e986406a2ccf2096acc4fd822e47a4064078ef08fb065657e3e7',
  'games/local/chase-thief/tests/core.test.mjs':
    '5d3c486804dd6249fe75c0ce760545da25725a7ae3946670d9be5c3cbf167fbb',
  'games/local/chase-thief/tests/progress.test.mjs':
    '4b081ba561934d6897d78bc9415473be4714bf0d3dd5d404b892582029802d9f',
  'games/local/merge-front/favicon.svg':
    'c17665fab3504b77fce9b6b107f46e4250ed704deb5848f5c07088194cad4489',
  'games/local/merge-front/index.html':
    '7f0df17ce765c5cc9c0a183c9b3dd5bc59c7e1fec45a98b3f3a3933d15fce9a2',
  'games/local/merge-front/src/content.mjs':
    '88b4fbd04a117f0dd7524d1ac0800cd8dbdd6d9d543159eaf53f4dc9bcb11bde',
  'games/local/merge-front/src/engine.mjs':
    'ab26fb6bbc566dc87c2e36aa2ddf69805caafe95f63f1b4a2b24c9082c7708af',
  'games/local/merge-front/src/main.mjs':
    '8aa1f05e6f0602d573633d45f377d9c44b1c7b41d09f8d603594e96bc0935f0e',
  'games/local/merge-front/src/render.mjs':
    'adf178ac883ffdac5bf5baadb8f8246e68f9abee9319c21cb37f3aee0c8e9197',
  'games/local/merge-front/src/style.css':
    '117a098bc15458c2358fd66205dfa10983333a492f314b1429d75ac6fb402903',
  'games/local/merge-front/tests/browser.mjs':
    '19eaeccd918551943a841021bb1790ea0820c68c45d5661e58aa86bdec914da7',
  'games/local/merge-front/tests/engine.test.mjs':
    'b6a2263662449b2a894e174d71f1579923afc31d4fb5359aebe020661110facb',
  'games/local/merge-front/vite.config.mjs':
    'e93f7ca0ec71b277ef4b6826d6ab00abd43ab23c68213457e13e7e95aec7864d',
  // Cocos replaces the Canvas renderer/build and its source-string feedback test at ba3f396.
  'games/local/tianxia-chalu/build.mjs':
    '76cc094e11d696453d5cecd705b47983b7d6de746e7750915f2a03ecbe000f81',
  'games/local/tianxia-chalu/render.mjs':
    'b399ea8683fa6176ca29a143a3069c5852c64120cba6aa5611ef027e8a74501c',
  'games/local/tianxia-chalu/tests/route-feedback.test.mjs':
    '41ab1335014b2801cf4dcd1ddde5fc65487d21c377b97f3b8b788cce1ae6e363',
  'games/local/cops-robbers-realtime/package-lock.json':
    'b2db36b4a1adac540aed69833bfb66ae1dcab19c507ff51606ccc8d28bc1a017',
  'games/local/cops-robbers-realtime/scripts/cartoon-playtest.mjs':
    '59f313e430030ec0f36c5e20ee05962fb894973225f164a068fbf466cf67d6f1',
  'games/local/cops-robbers-realtime/scripts/guided-playtest.mjs':
    '3ab6cfe7314c65f334372339489c103e47a618012968b37a67817446a62cd6c4',
  'games/local/cops-robbers-realtime/scripts/home-playtest.mjs':
    '434c3b2271e3d51eaed37733df9fb8106d541c0813451372fa8497e488b69b0c',
  'games/local/cops-robbers-realtime/scripts/input-playtest.mjs':
    'f1efdc07d84140f6e19953a7c56217273563027def3dec617b90c72e8b7b204a',
  'games/local/cops-robbers-realtime/scripts/lifecycle-playtest.mjs':
    '9642b462bd8da03ac69f099b49d00b9df66dac87a17f2c0973c8b15aaa78aa39',
  'games/local/cops-robbers-realtime/scripts/mobile-pages-playtest.mjs':
    'c3067fbe80b2d98eadb68e8195b19f22a1ad75ec197bb331fcd720ca727b2add',
  'games/local/cops-robbers-realtime/scripts/mobile-roster-playtest.mjs':
    '3af45c8f190945b14ea9f61292dc2e0c07db251a344fb490745ad463e4e41319',
  'games/local/cops-robbers-realtime/scripts/playtest.mjs':
    'c876f84b0f61d4e4b971bb3eacf602f58a8a4e95a82848a1db9e450c8553573f',
  'games/local/cops-robbers-realtime/scripts/quick-playtest.mjs':
    '49af35cf3e0e45ba5cfc1b38114f704bcac70515c9ec6c39be9b98060a9e271c',
  'games/local/cops-robbers-realtime/scripts/relay-playtest.mjs':
    '7b344791f66d0cd8df0a2691ca37f78d7e5ac3c5148937260f3aec6f48ea3f79',
  'games/local/cops-robbers-realtime/scripts/review-repro.mjs':
    'e9170221f69268d281106abc15d39b6f9f93bd97201506686ce0fd017dd214d6',
  'games/local/cops-robbers/package-lock.json':
    '3ccfb3796e945ff8dc0caba75c0e2891b8bfa1098f77e10fcf0ab4ad447c53bd',
  'games/local/cops-robbers/scripts/extend-levels.mjs':
    '45e6d964d670bd9f621d2de58027c915711c8e2bbfbf8dcd266e82af3f8246a1',
  'games/local/cops-robbers/scripts/generate-levels.mjs':
    '5792406bf617165e74a34887cb045b582416c657c03b402bd942b00f4e758bc7',
});
// Only the original seven PNGs and their Creator sidecars moved out of resources.
// Their Git blobs and modes are invariant. Both games still run their full checks.
const creatorScriptMoves = Object.freeze({
  'games/local/ashfall-front/assets/resources/art/far.png': {
    to: 'games/local/ashfall-front/art/source/far.png',
    blob: '87be94642da9ba68a41ed1f5e9569f8e4dbf0594',
  },
  'games/local/ashfall-front/assets/resources/art/far.png.meta': {
    to: 'games/local/ashfall-front/art/source/far.png.meta',
    blob: '84c665dc29d198e0baef1bc487b2f6ce5e123fda',
  },
  'games/local/ashfall-front/assets/resources/art/mid-0.png': {
    to: 'games/local/ashfall-front/art/source/mid-0.png',
    blob: 'c60ad9ab975bf6d4772b95a3aa94ce15ed559b3f',
  },
  'games/local/ashfall-front/assets/resources/art/mid-0.png.meta': {
    to: 'games/local/ashfall-front/art/source/mid-0.png.meta',
    blob: 'e30e203a8dd5c780636ff5958c8dbfa74a6471eb',
  },
  'games/local/ashfall-front/assets/resources/art/mid-1.png': {
    to: 'games/local/ashfall-front/art/source/mid-1.png',
    blob: 'a63e61135cc920c19f7b3f9f5125e2dbaa84abdd',
  },
  'games/local/ashfall-front/assets/resources/art/mid-1.png.meta': {
    to: 'games/local/ashfall-front/art/source/mid-1.png.meta',
    blob: '11cb2aaeacaf5de8273c8629ae7f6719a177f7f3',
  },
  'games/local/ashfall-front/assets/resources/art/mid-2.png': {
    to: 'games/local/ashfall-front/art/source/mid-2.png',
    blob: '43589657b95c6ddc811a8cba4575bf866012b72a',
  },
  'games/local/ashfall-front/assets/resources/art/mid-2.png.meta': {
    to: 'games/local/ashfall-front/art/source/mid-2.png.meta',
    blob: 'd47231955ec12969512503aa25bed88008799073',
  },
  'games/local/vibeJam-myself-nullrange/assets/resources/textures/alpine-panorama.png': {
    to: 'games/local/vibeJam-myself-nullrange/art/source/alpine-panorama.png',
    blob: '302b39f480327f991dbbf53b1ae619b12fc62b7a',
  },
  'games/local/vibeJam-myself-nullrange/assets/resources/textures/alpine-panorama.png.meta': {
    to: 'games/local/vibeJam-myself-nullrange/art/source/alpine-panorama.png.meta',
    blob: '5676a681943e06bd11fca5a921df9b8cd93b39ae',
  },
  'games/local/vibeJam-myself-nullrange/assets/resources/textures/granite-albedo.png': {
    to: 'games/local/vibeJam-myself-nullrange/art/source/granite-albedo.png',
    blob: '700bbffe05ca161aa96d2aaac366ef309285d6b5',
  },
  'games/local/vibeJam-myself-nullrange/assets/resources/textures/granite-albedo.png.meta': {
    to: 'games/local/vibeJam-myself-nullrange/art/source/granite-albedo.png.meta',
    blob: '60a64b90a99bacbd2be057a059c0dc24982a4f45',
  },
  'games/local/vibeJam-myself-nullrange/assets/resources/textures/mission-atlas.png': {
    to: 'games/local/vibeJam-myself-nullrange/art/source/mission-atlas.png',
    blob: 'c652e645ca8a27021f9ffa0797ed699315aefd8c',
  },
  'games/local/vibeJam-myself-nullrange/assets/resources/textures/mission-atlas.png.meta': {
    to: 'games/local/vibeJam-myself-nullrange/art/source/mission-atlas.png.meta',
    blob: '851ec56099f470931942e5bbdcfe783b6fed82fb',
  },
  'games/local/vibeJam-myself-nullrange/dev-mode.js': {
    to: 'games/local/vibeJam-myself-nullrange/scripts/dev-mode.js',
    hash: 'fcc49bdcc071a234df52081bbb6f09ce0a002e4c633403cb460724c921cb4b39',
  },
  'games/local/vibeJam-myself-nullrange/dev-mode.d.ts': {
    to: 'games/local/vibeJam-myself-nullrange/scripts/dev-mode.d.ts',
    hash: 'b72515b11a1a65cf101125ce3bc23bf2aa3236cdb2331e0b018a962571f7a195',
  },
  'games/local/tetracube/dev-mode.js': {
    to: 'games/local/tetracube/scripts/dev-mode.js',
    hash: '986844491337ac0bb53394d44917356a820f346f0d2b0d63b2ab34e36a7a4a2f',
  },
  'games/local/tetracube/dev-mode.d.ts': {
    to: 'games/local/tetracube/scripts/dev-mode.d.ts',
    hash: 'b72515b11a1a65cf101125ce3bc23bf2aa3236cdb2331e0b018a962571f7a195',
  },
  'games/local/tetracube/fullscreen.js': {
    to: 'games/local/tetracube/scripts/fullscreen.js',
    hash: '72acd28e8258e9e49b91288dc67b9af8f857c9eda6eaa5b80a4dfaa4009bedc7',
  },
});
export function isReviewedCreatorScriptMove({
  change,
  readBaseEntry,
  readHeadEntry,
  readBase,
  readHead,
  headHasPath,
  standaloneGames,
  gameSources,
}) {
  const [from, to] = change.paths,
    review = creatorScriptMoves[from],
    source = typeof from === 'string' ? from.split('/').slice(0, 3).join('/') : '',
    id = source.split('/').at(-1);
  if (change.status !== 'R100' || change.paths.length !== 2 || !review || to !== review.to)
    return false;
  try {
    const entries = standaloneGames.filter((g) => g.id === id || g.source === source);
    if (
      entries.length !== 1 ||
      entries[0].id !== id ||
      entries[0].source !== source ||
      gameSources.filter((s) => s === source).length !== 1
    )
      return false;
    if (review.blob) {
      const entry = (file) => '100644 blob ' + review.blob + '\t' + file + '\n';
      return (
        headHasPath(from) === false &&
        headHasPath(to) === true &&
        readBaseEntry(from) === entry(from) &&
        readBaseEntry(to) === '' &&
        readHeadEntry(from) === '' &&
        readHeadEntry(to) === entry(to)
      );
    }
    const hash = (value) => createHash('sha256').update(value).digest('hex');
    return (
      headHasPath(from) === false &&
      headHasPath(to) === true &&
      hash(readBase(from)) === review.hash &&
      hash(readHead(to)) === review.hash
    );
  } catch {
    return false;
  }
}

export { isReviewedCreatorScriptMove as isReviewedTetracubeMove };

export function isReviewedCleanupDeletion({
  change,
  readBase,
  headHasPath,
  standaloneGames,
  gameSources,
}) {
  if (change.status !== 'D' || change.paths.length !== 1) return false;
  const [file] = change.paths,
    expected = reviewedCleanupDeletions[file];
  if (!expected) return false;
  try {
    const source = file.split('/').slice(0, 3).join('/'),
      id = source.split('/').at(-1);
    if (
      standaloneGames.filter((game) => game.id === id).length !== 1 ||
      standaloneGames.filter((game) => game.source === source).length !== 1 ||
      standaloneGames.filter((game) => game.id === id && game.source === source).length !== 1 ||
      gameSources.filter((value) => value === source).length !== 1
    )
      return false;
    return (
      headHasPath(file) === false &&
      createHash('sha256').update(readBase(file)).digest('hex') === expected
    );
  } catch {
    return false;
  }
}

// 38607c9 replaces this publishing-only SVG with the reviewed opaque 1024px PNG.
// Bind the exact old asset and the replacement plus its two publication records.
// This proves only this D record; all changed game files keep their real consumers.
const mossIconSource = 'games/local/game-moss-garden';
const mossIconDeletion = `${mossIconSource}/publishing/icon/leaf.svg`;
const mossIconReplacementEntries = Object.freeze({
  [`${mossIconSource}/publishing/icon/moss-garden-completed-1024.png`]:
    '391589a7b564559dc629a14b71fae781720322fc',
  [`${mossIconSource}/publishing/media-manifest.json`]: 'e37772f6f3b6edfac8a653cc9f0116fc30d23916',
  [`${mossIconSource}/publishing/STATUS.md`]: '8e249306744e02da17d217b622f3229dcda8b8a5',
});
export function isReviewedMossIconReplacement({
  change,
  readBase,
  readHeadEntry,
  headHasPath,
  standaloneGames,
  gameSources,
}) {
  if (change.status !== 'D' || change.paths.length !== 1 || change.paths[0] !== mossIconDeletion)
    return false;
  try {
    const entries = standaloneGames.filter(
      (game) => game.id === 'moss-garden' || game.source === mossIconSource,
    );
    return (
      entries.length === 1 &&
      entries[0].id === 'moss-garden' &&
      entries[0].source === mossIconSource &&
      gameSources.filter((source) => source === mossIconSource).length === 1 &&
      headHasPath(mossIconDeletion) === false &&
      createHash('sha256').update(readBase(mossIconDeletion)).digest('hex') ===
        '9ce21471198798ff9a77969cb2163ac189c92f56d7d8885917ba3332b647b295' &&
      Object.entries(mossIconReplacementEntries).every(
        ([file, blob]) => readHeadEntry(file).trim() === `100644 blob ${blob}\t${file}`,
      )
    );
  } catch {
    return false;
  }
}

// The 2.3 audio repack is four partial renames plus a new bank. The ten
// retired store assets are replaced together. Pin both complete directories
// and their indexes; leave all paths in ordinary consumer selection.
export function reviewedCiyuReplacements(removed, catalog, tree) {
  const source = 'games/local/letters-words2';
  const changes = removed.filter(({ paths }) => paths.some((p) => p.startsWith(source + '/')));
  if (changes.length !== 14) return new Set();
  const games = catalog.standaloneGames.filter(
    (g) => g.id === 'letters-words2' || g.source === source,
  );
  if (
    games.length !== 1 ||
    games[0].id !== 'letters-words2' ||
    games[0].source !== source ||
    catalog.gameSources.filter((s) => s === source).length !== 1
  )
    return new Set();
  // Exact git diff --find-renames --diff-filter=DR, including scores and both paths.
  const rows = changes.map(({ status, paths }) => JSON.stringify([status, ...paths])).sort();
  if (
    createHash('sha256').update(JSON.stringify(rows)).digest('hex') !==
    'dbf8eada447c5b1c7e5cfbfc2033c0e0974ea79c60c09b7ed98898878ab47d0d'
  )
    return new Set();
  const entries = [
    [
      'assets/voice-banks',
      '040000 tree',
      '5fe38b9ae4c09dd3c4dbe4934c1fac1e6355ca27',
      'fca7f51014f8d500bde8e2057e8b3ef5aa8e4c9d',
    ],
    [
      'voyage/web-banks.js',
      '100644 blob',
      '1b81e4b8f45d91d55bbf29818814e82dcd853165',
      'df0e79f1eeaad467894c676cdd1ada9b8c9cb5c4',
    ],
    [
      'publishing/gameplay',
      '040000 tree',
      '72dab3aca15840dd781713651224f5e1af599a15',
      '92d638ab2276259d5262252dfc3a625f5205755d',
    ],
    [
      'publishing/SHA256SUMS',
      '100644 blob',
      '1248c7c67b9d4f3d66c618e02d310fff5ead5e1a',
      'f469c67837113c683322b12d654b532c9116a7f8',
    ],
  ];
  try {
    for (const [name, mode, before, after] of entries) {
      const file = source + '/' + name;
      if (
        tree.readBaseEntry(file) !== mode + ' ' + before + '\t' + file + '\n' ||
        tree.readHeadEntry(file) !== mode + ' ' + after + '\t' + file + '\n'
      )
        return new Set();
    }
    return new Set(changes);
  } catch {
    return new Set();
  }
}

export function isGameSource(value) {
  return typeof value === 'string' && GAME_SOURCE.test(value);
}

/** Read the same catalog that Pages uses; built-in games also need package tests. */
export async function loadGameCatalog(root = ROOT) {
  const standaloneGames = JSON.parse(
    await readFile(path.join(root, 'apps/shell-web/src/standalone-games.json'), 'utf8'),
  );
  if (
    !Array.isArray(standaloneGames) ||
    standaloneGames.some(
      (game) =>
        !game ||
        typeof game.id !== 'string' ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(game.id) ||
        !isGameSource(game.source),
    )
  ) {
    throw new Error('Invalid standalone game catalog');
  }
  if (
    new Set(standaloneGames.map((game) => game.id)).size !== standaloneGames.length ||
    new Set(standaloneGames.map((game) => game.source)).size !== standaloneGames.length
  ) {
    throw new Error('Duplicate standalone game ID or source');
  }

  const gameSources = new Set();
  for (const parent of ['games/local', 'games/submodules']) {
    let entries;
    try {
      entries = await readdir(path.join(root, parent), { withFileTypes: true });
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    for (const entry of entries) {
      const source = `${parent}/${entry.name}`;
      if (!entry.isDirectory() || !isGameSource(source)) continue;
      try {
        const packageFile = await stat(path.join(root, source, 'package.json'));
        if (packageFile.isFile()) gameSources.add(source);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        // The scope job can run before recursive submodule checkout. Their registered
        // sources still select tests, which run after the package has been checked out.
        if (
          parent === 'games/submodules' &&
          standaloneGames.some((game) => game.source === source)
        ) {
          gameSources.add(source);
        }
      }
    }
  }
  return { standaloneGames, gameSources: [...gameSources].sort() };
}

function isDocumentation(file) {
  return (
    /(?:^|\/)(?:docs|reports)(?:\/|$)/.test(file) ||
    /\.(?:md|rst)$/i.test(file) ||
    /^(?:LICENSE(?:\.[^/]+)?|NOTICE(?:\.[^/]+)?)$/i.test(file) ||
    /^(?:\.agents|\.codex|\.vscode)\//.test(file)
  );
}

function isKnownNonPagesPath(file) {
  // Several game test suites import these shared competition rules directly.
  if (file.startsWith('services/runtime-api/rules/')) return false;
  const [group, name] = file.split('/');
  return (
    (group === 'apps' && NON_PAGES_APPS.has(name)) ||
    (group === 'services' && NON_PAGES_SERVICES.has(name)) ||
    (group === 'platforms' && NON_PAGES_PLATFORMS.has(name))
  );
}

/** Unknown paths expand coverage rather than silently dropping a deployment check. */
export function selectPagesScope({
  eventName = 'push',
  refName = '',
  changedPaths = [],
  diffAvailable = true,
  standaloneGames = [],
  gameSources = [],
  fileScopes = new Map(),
}) {
  const sources = new Set(gameSources);
  const fullScope = () => ({
    required: true,
    full: true,
    game_ids: [...new Set(standaloneGames.map((game) => game.id))].sort(),
    game_sources: [...sources].sort(),
  });
  if (eventName === 'schedule' || eventName === 'workflow_dispatch' || !diffAvailable) {
    return fullScope();
  }

  let needsFull = false;
  let needsHost = false;
  const selected = new Set();
  for (const file of changedPaths) {
    if (isDocumentation(file) || isKnownNonPagesPath(file)) continue;
    if (fileScopes.has(file)) {
      needsHost = true;
      for (const source of fileScopes.get(file)) {
        if (sources.has(source)) selected.add(source);
        else needsFull = true;
      }
      continue;
    }
    // Night Overwatch imports and hashes these files from the Carding Car package.
    if (SHARED_COCOS_SCRIPTS.has(file)) {
      needsFull = true;
      continue;
    }
    const source = file.match(/^(games\/(?:local|submodules)\/[^/]+)(?:\/|$)/)?.[1];
    if (source && sources.has(source)) selected.add(source);
    else needsFull = true;
  }
  if (!needsFull && !needsHost && selected.size === 0) {
    return { required: false, full: false, game_ids: [], game_sources: [] };
  }
  if (needsFull || (eventName === 'push' && ['main', 'test'].includes(refName))) {
    return fullScope();
  }
  return {
    required: true,
    full: false,
    game_ids: standaloneGames
      .filter((game) => selected.has(game.source))
      .map((game) => game.id)
      .sort(),
    game_sources: [...selected].sort(),
  };
}

/** --name-status -z represents renames as status, old path, new path. Keep both. */
function parseChangedEntries(output) {
  const fields = output.split('\0');
  if (fields.at(-1) === '') fields.pop();
  const changes = [];
  for (let index = 0; index < fields.length; ) {
    const status = fields[index++];
    if (!/^(?:[ACDMRTUXB]|[RC]\d+)$/.test(status)) {
      throw new Error(`Unexpected git diff status: ${status}`);
    }
    const count = /^[RC]/.test(status) ? 2 : 1,
      paths = [];
    for (let item = 0; item < count; item++) {
      const file = fields[index++];
      if (!file) throw new Error('Incomplete git diff path');
      paths.push(file);
    }
    changes.push({ status, paths });
  }
  return changes;
}
export function parseChangedPaths(output) {
  return [...new Set(parseChangedEntries(output).flatMap((change) => change.paths))].sort();
}

function git(root, args, encoding = 'utf8') {
  const result = spawnSync('git', args, {
    cwd: root,
    encoding,
    maxBuffer: 16 * 1024 * 1024,
    shell: false,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(result.stderr.trim() || 'git command failed');
  return result.stdout;
}

function comparison({ root = ROOT, base, head = 'HEAD', eventName = 'push' }) {
  if (!base || /^0+$/.test(base)) throw new Error('No usable diff base');
  const baseCommit = git(root, [
    'rev-parse',
    '--verify',
    '--end-of-options',
    `${base}^{commit}`,
  ]).trim();
  const headCommit = git(root, [
    'rev-parse',
    '--verify',
    '--end-of-options',
    `${head}^{commit}`,
  ]).trim();
  const diffBase =
    eventName === 'pull_request'
      ? git(root, ['merge-base', baseCommit, headCommit]).trim()
      : baseCommit;
  return { diffBase, headCommit };
}

export function collectChangedPaths(options) {
  const root = options.root || ROOT;
  const { diffBase, headCommit } = comparison(options);
  return parseChangedPaths(
    git(root, [
      'diff',
      '--no-ext-diff',
      '--name-status',
      '-z',
      '--find-renames',
      diffBase,
      headCommit,
      '--',
    ]),
  );
}

/** Reviewed shared files can reach Creator games without changing their package paths. */
export function requiresIncrementalCocos({
  packages,
  games,
  changedPaths,
  scope,
  risk,
  fileScopes = new Map(),
  readSource,
}) {
  const creatorSources = new Set(packages.filter((pkg) => pkg.creator).map((pkg) => pkg.dir));
  // Navigation samples also typecheck Shell. Its emitted workspace dependencies
  // are built by validateTree even when the changed files are validation tools.
  const browserPrerequisites = (() => {
    if (!scope.browser) return [];
    const affected = affectedPackages(packages, [
      ...changedPaths,
      ...(scope.consumer_sources || []).map((source) => source + '/package.json'),
    ]);
    const shell = packages.find((pkg) => pkg.dir === 'apps/shell-web');
    if (shell && !affected.includes(shell)) affected.push(shell);
    const direct = packages.filter((pkg) =>
      games.some((game) => scope.browser_ids.includes(game.id) && game.source === pkg.dir),
    );
    return staticBuildTargets(packages, direct, affected);
  })();
  return (
    browserPrerequisites.some((pkg) => pkg.creator) ||
    requiresCocos(
      packages,
      changedPaths.filter(
        (file) =>
          !hasLocalRetirementFileProof(file, fileScopes.get(file), readSource) &&
          !hasLocalRetirementDeletionProof(file, fileScopes.get(file)),
      ),
      { ...scope, risk },
    ) ||
    scope.game_sources.some((source) => creatorSources.has(source)) ||
    scope.nine_native_targets.some((target) => Boolean(target.requiresCreator)) ||
    scope.nine_native_blocked.some((blocked) =>
      games.some((game) => game.id === blocked.game && creatorSources.has(game.source)),
    )
  );
}

/** Saved dev artifacts have already passed every selected release check. */
export async function readSavedDevBaseline(env = process.env, fetchFn = fetch) {
  const override = env.PAGES_VALIDATED_BASE;
  if (override !== undefined) {
    if (!/^[a-f\d]{40}$/i.test(override)) throw new Error('Invalid PAGES_VALIDATED_BASE SHA');
    return override.toLowerCase();
  }
  if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(env.GITHUB_REPOSITORY || '')) {
    throw new Error('Missing or invalid GITHUB_REPOSITORY');
  }
  const headers = {
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (env.GH_TOKEN) headers.Authorization = `Bearer ${env.GH_TOKEN}`;
  const api = (env.GITHUB_API_URL || 'https://api.github.com').replace(/\/$/, '');
  const response = await fetchFn(
    `${api}/repos/${env.GITHUB_REPOSITORY}/contents/dev/deployment.json?ref=gh-pages`,
    { headers, signal: AbortSignal.timeout(10_000) },
  );
  if (!response.ok) throw new Error(`Saved dev baseline unavailable (HTTP ${response.status})`);
  const payload = await response.json();
  if (
    payload.encoding !== 'base64' ||
    typeof payload.content !== 'string' ||
    !payload.content ||
    !/^[A-Za-z\d+/=\s]+$/.test(payload.content)
  ) {
    throw new Error('Invalid saved dev deployment content');
  }
  const deployment = JSON.parse(Buffer.from(payload.content, 'base64').toString('utf8'));
  if (deployment.branch !== 'dev' || !/^[a-f\d]{40}$/i.test(deployment.sha || '')) {
    throw new Error('Invalid saved dev deployment branch or SHA');
  }
  return deployment.sha.toLowerCase();
}

// These two successful dev baselines predate the Creator migrations. Validate
// the accumulated release in full, retaining both SHAs in the frozen plan.
// Once a workflow succeeds its own baseline advances and normal selection resumes.
const recoveryAnchor = '14b38c3be6723ee37b6b192ae3b758aa1e395eb5';
const recoveryBases = new Set([
  '6dfea874ca08978e65dce6edec43b0f5b581e95d', // Pages
  'baaae8d717559610df529aff43a0cb2a31961393', // CI
]);
export function isDevRecovery(env, base, head, root = ROOT) {
  if (
    env.GITHUB_EVENT_NAME !== 'push' ||
    env.GITHUB_REF_NAME !== 'dev' ||
    !recoveryBases.has(base) ||
    !/^[0-9a-f]{40}$/.test(head)
  )
    return false;
  git(root, ['merge-base', '--is-ancestor', base, recoveryAnchor]);
  git(root, ['merge-base', '--is-ancestor', recoveryAnchor, head]);
  return true;
}

export async function main(env = process.env, root = ROOT, fetchFn = fetch) {
  const catalog = await loadGameCatalog(root);
  const eventName = env.GITHUB_EVENT_NAME || 'push';
  let changedPaths = [];
  let diffAvailable = true;
  let fileScopes = new Map();
  let headCommitForRisk;
  let diffBaseForRisk;
  let treeContextForRisk;
  if (!['schedule', 'workflow_dispatch'].includes(eventName)) {
    try {
      // A newer dev push can cancel earlier validation. Diff from the last successful
      // saved artifact so its unvalidated changes remain covered, including on docs pushes.
      const base =
        eventName === 'push' && env.GITHUB_REF_NAME === 'dev'
          ? await readSavedDevBaseline(env, fetchFn)
          : env.PAGES_DIFF_BASE;
      changedPaths = collectChangedPaths({
        root,
        base,
        head: env.PAGES_DIFF_HEAD || 'HEAD',
        eventName,
      });
      const { diffBase, headCommit } = comparison({
        root,
        base,
        head: env.PAGES_DIFF_HEAD || 'HEAD',
        eventName,
      });
      headCommitForRisk = headCommit;
      diffBaseForRisk = diffBase;
      console.log(`Pages comparison: ${diffBase}..${headCommit}`);
      if (env.VALIDATION_RISK_PLAN === 'true' && isDevRecovery(env, diffBase, headCommit, root)) {
        const scope = selectPagesScope({ ...catalog, eventName: 'workflow_dispatch' });
        return outputPlan(env, {
          ...riskPlan({ changedPaths, scope }),
          recovery: true,
          reason: 'Full regression of accumulated dev Creator migrations',
          browser: true,
          cocos: true,
          diff_base: diffBase,
          diff_head: headCommit,
        });
      }
      const removed = parseChangedEntries(
        git(root, [
          'diff',
          '--no-ext-diff',
          '--name-status',
          '-z',
          '--find-renames',
          '--diff-filter=DR',
          diffBase,
          headCommit,
          '--',
        ]),
      );
      // A successful exact-tree query proves absence. Read failures never count
      // as absence, and no rename (including a reviewed source) uses this proof.
      const headQueries = [
        ...new Set([
          ...changedPaths.filter((file) => Object.hasOwn(reviewedCleanupDeletions, file)),
          ...changedPaths.filter((file) => Object.hasOwn(fullscreenRemovalReviews, file)),
          mossIconDeletion,
          ...Object.keys(creatorScriptMoves),
          ...Object.values(creatorScriptMoves).map((move) => move.to),
          ...retirementHeadQueryPaths(changedPaths),
          ...localRetirementHeadQueryPaths(changedPaths),
          ...nightRetirementHeadQueryPaths(),
        ]),
      ];
      const headPaths = new Set(
        headQueries.length
          ? // Read directories, files and gitlinks once without a path-sized command line.
            git(root, ['ls-tree', '-r', '-t', '--name-only', '-z', headCommit])
              .split('\0')
              .filter(Boolean)
          : [],
      );
      const headHasPath = (file) => {
        assert(headQueries.includes(file), 'Unqueried candidate path');
        return headPaths.has(file);
      };
      const retirementContext = {
        baseCommit: diffBase,
        changedPaths,
        readBase: (file) => git(root, ['show', `${diffBase}:${file}`]),
        readBaseEntry: (file) =>
          git(root, ['--literal-pathspecs', 'ls-tree', diffBase, '--', file]),
        readHead: (file) => git(root, ['show', `${headCommit}:${file}`]),
        readHeadEntry: (file) =>
          git(root, ['--literal-pathspecs', 'ls-tree', headCommit, '--', file]),
        headHasPath,
      };
      treeContextForRisk = retirementContext;
      const retiredScopes = new Map([
        ...retirementFileScopes(retirementContext),
        ...localRetirementFileScopes(retirementContext),
        ...gameRenameFileScopes(retirementContext),
      ]);
      const ciyuReplacements = reviewedCiyuReplacements(removed, catalog, retirementContext);
      if (
        removed.some(
          (change) =>
            change.paths.some((file) => !isDocumentation(file) && !isKnownNonPagesPath(file)) &&
            !ciyuReplacements.has(change) &&
            !isReviewedCleanupDeletion({
              change,
              ...catalog,
              readBase: (file) => git(root, ['show', `${diffBase}:${file}`], null),
              headHasPath,
            }) &&
            !isFullscreenRemovalDeletion({ change, ...catalog, ...retirementContext }) &&
            !isReviewedCreatorScriptMove({ change, ...catalog, ...retirementContext }) &&
            !isReviewedMossIconReplacement({ change, ...catalog, ...retirementContext }) &&
            !isReviewedNightRetirement({ change, ...catalog, ...retirementContext }) &&
            !isReviewedRetirementDeletion(change, retiredScopes) &&
            !isReviewedGameRename(change, retiredScopes) &&
            !isReviewedLocalRetirementDeletion(change, retiredScopes),
        )
      )
        throw new Error('Relevant deletion or rename requires full regression');
      fileScopes = new Map([
        ...registrationFileScopes({
          changedPaths,
          gameSources: catalog.gameSources,
          readBase: (file) => git(root, ['show', `${diffBase}:${file}`]),
          readHead: (file) => git(root, ['show', `${headCommit}:${file}`]),
        }),
        ...retiredScopes,
      ]);
      for (const [file, sources] of fileScopes) {
        console.log(
          `Pages scoped registration: ${file} -> ${sources.length ? sources.join(', ') : 'host checks'}`,
        );
      }
    } catch (error) {
      if (env.VALIDATION_RISK_PLAN === 'true' && diffBaseForRisk) throw error;
      diffAvailable = false;
      console.warn(`Pages scope: falling back to full regression (${error.message})`);
    }
  }
  const scope = selectPagesScope({
    ...catalog,
    eventName,
    refName: env.GITHUB_REF_NAME,
    changedPaths,
    diffAvailable,
    fileScopes,
  });
  let result = riskPlan({
    changedPaths,
    scope,
    diffAvailable,
    readSource: (file) => git(root, ['show', `${headCommitForRisk}:${file}`]),
  });
  if (result.full && !scope.full) {
    result = {
      ...result,
      game_ids: catalog.standaloneGames.map((game) => game.id).sort(),
      game_sources: catalog.gameSources,
      browser_ids: catalog.standaloneGames.map((game) => game.id).sort(),
    };
  }
  // Preserve the existing scope API for callers that only need logical test selection.
  if (env.VALIDATION_RISK_PLAN !== 'true') result = scope;
  else if (diffAvailable && diffBaseForRisk) {
    const packages = await workspacePackages(root);
    const sourcePaths = changedPaths.filter((file) => !isValidationDocumentation(file));
    const context = {
      ...treeContextForRisk,
      changedPaths: sourcePaths,
      games: catalog.standaloneGames,
      packages,
      readBase: (file) => git(root, ['show', `${diffBaseForRisk}:${file}`]),
      readHead: (file) => git(root, ['show', `${headCommitForRisk}:${file}`]),
    };
    for (const classify of [
      entryAdapterFileScopes,
      h5AdapterFileScopes,
      developerModeFileScopes,
      nativeWorkspaceFileScopes,
      reviewedSharedFileScopes,
      fullscreenRemovalFileScopes,
      nineNativeFileScopes,
      nineLockFileScopes,
      gameRenameFileScopes,
    ])
      for (const [file, sources] of classify(context)) {
        const existing = fileScopes.get(file);
        if (
          !hasLocalRetirementFileProof(file, existing, context.readHead) &&
          !hasLocalRetirementDeletionProof(file, existing)
        )
          fileScopes.set(file, sources);
      }
    const incremental = incrementalPlan({
      packages,
      games: catalog.standaloneGames,
      fileScopes,
      changedPaths: sourcePaths,
      readSource: (file) => git(root, ['show', `${headCommitForRisk}:${file}`]),
    });
    result = {
      ...result,
      ...incremental,
      risk: result.full ? 'incremental' : result.risk,
      reason: result.full ? 'Reviewed source graph from an exact comparison' : result.reason,
      required: scope.required || sourcePaths.length > 0,
      game_ids: incremental.game_sources
        .flatMap((source) => catalog.standaloneGames.filter((game) => game.source === source))
        .map((game) => game.id)
        .sort(),
      cocos: requiresIncrementalCocos({
        fileScopes,
        readSource: context.readHead,
        packages,
        games: catalog.standaloneGames,
        changedPaths: sourcePaths,
        scope: incremental,
        risk: result.risk,
      }),
      diff_base: diffBaseForRisk,
      diff_head: headCommitForRisk,
    };
  } else
    result = {
      ...result,
      cocos: requiresCocos(await workspacePackages(root), changedPaths, result),
      browser: result.full || result.risk === 'interaction' || result.browser_ids.length > 0,
      diff_base: diffBaseForRisk || '',
      diff_head: headCommitForRisk || env.PAGES_DIFF_HEAD || 'HEAD',
    };
  return outputPlan(env, result);
}

async function outputPlan(env, result) {
  const output = Object.entries(result)
    .map(([key, value]) => `${key}=${JSON.stringify(value)}\n`)
    .join('');
  if (env.GITHUB_OUTPUT)
    await appendFile(
      env.GITHUB_OUTPUT,
      output + (env.VALIDATION_RISK_PLAN === 'true' ? `plan=${JSON.stringify(result)}\n` : ''),
    );
  console.log(`Pages scope: ${JSON.stringify(result)}`);
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
