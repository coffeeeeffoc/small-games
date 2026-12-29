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
// Reviewed additions to the shared test proxy and migrations from dev
// 333e4288, independent of the historical Creator integration above.
const skyboundReviews = Object.freeze({
  'infra/docker/carrom-preview.conf': {
    before: '6de6eee827836d1db87d48dc2d37bc803080f9b18ae10e84799de14cbd0bfcb2',
    after: '123d4336fc8d3508af3c1ad54b917653fcbd31bc221e968836c69671e244a531',
    group: 'skyProxy',
  },
  'scripts/club-preview.mjs': {
    before: '7d5f25842b96a14561cb03dcfbd051f1cb3ebb45658393792256124c6af494f0',
    after: 'f763b14ae235b709c088428f1d3aef9af9917043b01345400a659e7e213fb4af',
    group: 'skyProxy',
  },
  'scripts/competition-gateway.mjs': {
    before: '078fb8c87e8a3c1ba39ff2cab0962f2b2b1fadee32ccb0d6333ec3289a760c8c',
    after: 'f5171cbd792e849ddb490038e2e1e7173e3b9f5c6e78eec7b04986be27939a37',
    group: 'skyProxy',
  },
  'scripts/competition.mjs': {
    before: '12a3a19219cd6293ad792ba95621462bc29b7777549d8e4df5ca6f32c998e432',
    after: '1a9c6f30290e14ded2d44ddaa5be2ca827e44805114bbacec25928fdade06ae3',
    group: 'skyServices',
  },
  'scripts/platform.mjs': {
    before: '0ef7b5774be3b7717ba177058d207ee22913abfa7fa07efd054ec8aeb2a1d39f',
    after: '068b45a0948dcc3c6c6ef4d0c1eb1819775423c50b16323ab93ce03c86e7843b',
    group: 'skyServices',
  },
  'scripts/deploy-tencent.mjs': {
    before: 'f214e3c7086165b2bc775464156403c1cee4d7bee00b1f3cbdd9a5ba7ab5f0aa',
    after: 'c118fa9ece01e92aabeb6357972f87356a75b1de583c89eac76bf444f30f4534',
    group: 'skyServices',
  },
  'infra/migrations/025-skybound-club.sql': {
    before: null,
    after: 'f015630025de02598d9023282cb3dc712b30d83cf720a50ca4caa7b34aa89f2d',
    group: 'skyServices',
  },
});
// The rescue migration only appends 027 to the three existing lists.
const rescueServiceReviews = Object.freeze({
  'scripts/competition.mjs': 'e321bbecb12221e97474d4cbf11cef332925b283669d5898561b4a14ea51c93d',
  'scripts/platform.mjs': 'a14ee13a0ae35a25e01d559060fbe2b75e0ba8fb6b784d6cdd291c86178227db',
  'scripts/deploy-tencent.mjs': '1b17ae10e8e4338b0a026fe5a83c4105f888b0852329c2e4c06241f915afc261',
});
const localPreviewReviews = Object.freeze({
  // Adjacent hashes are reviewed preview changes, in chronological order.
  'scripts/competition-gateway.mjs': [
    'f5171cbd792e849ddb490038e2e1e7173e3b9f5c6e78eec7b04986be27939a37',
    'f6530e40513b254dd5e507e66c9600400d17596ad259f44182bd84de0006ed32',
  ],
  'scripts/competition-gateway.test.mjs': [
    '816515c3c22cf5938f9d221031f4272129eeec84539994d8ce89ef5d3f1d9a05',
    'c15863a5b3c325c8d8a2f4b3c532aaa041f3579c14191559f42eecfc3000e4c6',
  ],
  'infra/docker/carrom-preview.conf': [
    '123d4336fc8d3508af3c1ad54b917653fcbd31bc221e968836c69671e244a531',
    '5c9a28e6c5566ec4d2f52595d618251202e47e1f00beff1d906d59a93caba1de',
    '3ced437164e5f070b83b89d8b380858e071ffdea4b6a7a830f3ca29abe596cc7',
    '8105c3321f26386e669d1ef76016dac416be17064e1bcb0b02c879da153cce04',
    '126d00624941893655f42bc9a5e7cf1b88a1354e400b0d799c5893a853c9dd4e',
  ],
  'scripts/carrom-local-backend.mjs': [
    'b650f41ba7d6cc606ce184d0920564d5183c8adca6d45bc6e74edb4b5cffb0ce',
    '0996ab4f0934aea8f68008ad95b190174075ccf4b1697d2908c5a224564812a8',
  ],
  'scripts/club-preview.mjs': [
    'f763b14ae235b709c088428f1d3aef9af9917043b01345400a659e7e213fb4af',
    '47c601c2520f1722c331605160b2066cef598bc5839513fd82b20ac1ed5755bc',
    '3f5f1be1538c95d95416c3e926014ca11318c14307dca4eafb9a26214edaefd6',
  ],
});
// Reviewed chase-thief additions: the 028 migration, its replay inputs, and
// the test routes. CI and Pages may start before the rescue/diary rollouts.
const chaseReviews = Object.freeze({
  'scripts/competition.mjs': '07acb4253a65314728158a3df77fade148003e5691ffd51c32b03a7ae512493b',
  'scripts/platform.mjs': '2a8e39dc51b3984496908ed69fe8e451cbfb6a6f7d62f8cf2c76de29b4516f22',
  'scripts/deploy-tencent.mjs': '1839876f6192a340af546560f7f2f385494082d0dd922dffad28f2b597e0b5de',
  'infra/docker/carrom-preview.conf':
    '47e2dcad03e5f24ffb1e32bbfe880d11aec9844fce79ebe464a7e68706b0446d',
  'scripts/club-preview.mjs': '195f3e3fd035344a0e52cf605aaa3a2112992c4a39df3a9506291c90cf474d7e',
  'scripts/competition-gateway.mjs':
    '72ed1d6b86548a02842353e470102b9bc12c0f9372831ddac6873f602b4af27a',
  'scripts/competition-gateway.test.mjs':
    'cf0784b1d4d2707eedda83de08e7c714e2e263d9128081fb6f8786ac5fd9649b',
});
// The Bund adds 029, its replay rules and rehearsal routes. Keep both
// endpoints exact, including the earlier reviewed cumulative CI baselines.
const bundReviews = Object.freeze({
  'scripts/competition.mjs': 'fb2a46a8e5bf91a1c84ca809ad2ef94d0bb7ccc7b0269d8a516d90e16b214d72',
  'scripts/platform.mjs': 'ff2edb693d30f4d018c26788a77fe06326fae113255a707744f201c1fdfff0e9',
  'scripts/deploy-tencent.mjs': '1cd9496ef584537a2e009e914f2962e286709ebc228d0fc06a8c7ed234132dba',
  'infra/docker/carrom-preview.conf':
    '512d51ec09cb190f75fe77e0e52aec07894beef209934bf6543472c942f8bd03',
  'scripts/club-preview.mjs': '7c609e953ea75ded239600e34624da77412087b876b03f01a33cdc49e78d1a54',
  'scripts/competition-gateway.mjs':
    '99c7b5fdba88436289305f9c64b62b2257f1f4ab6efe691107ad1778abf27f5c',
  'scripts/competition-gateway.test.mjs':
    '40d07ce345d19ce09e5f2d8ce8e5be73bd1ce2bfdca8b5874c7dc31daeb7ed81',
});
// Courtyard Chess expands the club proxy and the two migration lists.
// Each cumulative baseline below must also pass its historical proof.
const courtyardMigrations = Object.freeze({
  'infra/migrations/030-courtyard-chess-club.sql':
    '958766680172424a6a99c151222f5f2e73fec325ef0ee380a624dd0c4611f47d',
  'infra/admin-console/migrations/010-courtyard-chess-control.sql':
    '2b0dcd71784d2e96748ed60caccca7017ac0b0768e7e3aab85adcb49e4958a80',
});
const courtyardRevisions = Object.freeze({
  'scripts/competition.mjs': 'ae3ef90293803ce9833cdf3b984cd481455b39c87220f32722f25029669e53ae',
  'scripts/platform.mjs': 'e785631e8e3cf8bdc9187becfc881de4529c0ce0c48cca2034682a8a66f3b5ea',
  'scripts/deploy-tencent.mjs': 'b44fbe897c39c8428bbbcd783405164d832864fff28d11e3abd1501189316df8',
  'infra/docker/carrom-preview.conf':
    'fb8e67ed5a1d7a2be9f650800f08d31229fe055d4f2186a7257c2bd1ffe1ce0e',
  'scripts/club-preview.mjs': '712cfd401e15b6e2c5e3d2ba7711fdff9e9a5fac1bd56bc5fbbde3ea01efca0d',
});
const lettersAdditions = Object.freeze({
  'infra/migrations/031-letters-words2-club.sql':
    'b3ef9a88920edfd55e9df6e71a06c5c039e0835e8f879cdcfa40bc612fceb89f',
  'infra/builds/letters-words2.mjs':
    '0a4e6bb61761edc68b94b34ebe75674d20039d463368a6461c6d9fb5567809e7',
});
const lettersRevisions = Object.freeze({
  'scripts/competition.mjs': 'b46b6097c348fc2221c3c259319f35a8c96a3317f0f01c9ad63da4f768613756',
  'scripts/platform.mjs': '69abda1c78ca5ae52baf9dda1b05fe356514112d19dd66dbe46268ee0ea4ec5d',
  'scripts/deploy-tencent.mjs': '5cb3bbebe38b0319377717688db7540610b76e86f9056de7df2a4b3b707fcb13',
  'infra/docker/carrom-preview.conf':
    '375afe903ac297f77bb23b2cf0276e523280cae35740cbd98f4b9a0e7297cecc',
  'scripts/club-preview.mjs': 'f655b2ffaa0fd4f393e406c03fb61851a27394d93728625fa09d50be19779880',
});
// The two landscape games share the preview proxy, channel tooling and a
// single control migration. Require the exact before/after pair for each tool.
const sortieInputs = Object.freeze({
  'scripts/platform.mjs': {
    group: 'sortieServices',
    before: '69abda1c78ca5ae52baf9dda1b05fe356514112d19dd66dbe46268ee0ea4ec5d',
    after: 'e0799e424c933af87cf83aafd94e8c3f590f9d2b3dff2e3667960744a5049364',
  },
  'scripts/competition.mjs': {
    group: 'sortieServices',
    before: 'b46b6097c348fc2221c3c259319f35a8c96a3317f0f01c9ad63da4f768613756',
    after: '2cd4674b69da8438aa62505aefd03255b988b6b0caca334bb13df8dbde640be5',
  },
  'scripts/deploy-tencent.mjs': {
    group: 'sortieServices',
    before: '5cb3bbebe38b0319377717688db7540610b76e86f9056de7df2a4b3b707fcb13',
    after: '0283c7271dec668e1a9dad16f95e2cf5f2bccff79a4b8b03ec9b82bd5653ea79',
  },
  'infra/admin-console/migrations/011-sortie-control.sql': {
    group: 'sortieServices',
    before: null,
    after: '7f294a7d3abbae2a2736649a8b612f2116378a4e63932c8327dbbff91b38144b',
  },
  'infra/migrations/032-sortie-club.sql': {
    group: 'sortieServices',
    before: null,
    after: '1cf000333eff3dc2f2c746ebfa123031aeefb817f7c32904ec88e14908ef9d90',
  },
  'infra/docker/carrom-preview.conf': {
    group: 'sortiePreview',
    before: '375afe903ac297f77bb23b2cf0276e523280cae35740cbd98f4b9a0e7297cecc',
    after: '571fef2f1027b6a5ba570f1628d5e535af220dbdc6ddaecaf1839b6616f6b6b7',
    wulong: '5df879f2ffe7f0aa0959b30b9f43922aa57097552a7bcf9b75e7caf19aa62dbb',
  },
  'scripts/club-preview.mjs': {
    group: 'sortiePreview',
    before: 'f655b2ffaa0fd4f393e406c03fb61851a27394d93728625fa09d50be19779880',
    after: 'eca586d3f96f44dc3625792a34b2d1c240e44f1fa614e655ba3b6638821a1b40',
    wulong: '54848c101e71cba477f0986c67e6dd89456fa3b129f06f5edd43be3e1d60fe2a',
  },
  'scripts/competition-gateway.mjs': {
    group: 'sortiePreview',
    before: '99c7b5fdba88436289305f9c64b62b2257f1f4ab6efe691107ad1778abf27f5c',
    after: '169962c7e372476ade305214f607bd1d0f6fc97e2c1011b728336987ef3e94f4',
  },
  'scripts/build-games.mjs': {
    group: 'builder',
    before: '909d258c1f4a4d85696f64d3dafb2a583102b08366e5781ce07dbe1298bbecb2',
    after: 'f951ecb8afa01c65984ea28b356cbc6cdce99034e807fdc15c4d477496a82332',
  },
  'game-build.local.mjs': {
    group: 'builder',
    before: 'ae35db774d283401531570b071562a5e28a39cede214c8d4b1191e1ff4a732df',
    after: '3eff18c6b323e1998c752c99d47d45f839d9ae4491697ca963da0ce1567de3b8',
  },
  'scripts/h5-ad-config.mjs': {
    group: 'h5',
    before: '51bdbf0d2419409c7020e814e383e70e4af71117407ebcb10496388112dc3cda',
    after: '169d5bc7e63c55fbdba51690cfdc0bed1b5b42c98a65d21f5da550d4416ad69d',
  },
  'scripts/h5-game-build.mjs': {
    group: 'h5',
    before: 'dd22d06dd2ed0565f76e595aa933be77d7e6355a57b7ca9a310f6669787ec79e',
    after: '9ef6a0ea98f891e82112c230d9e6d05d20e028e4c081da5ff7a97658da6830d7',
  },
  'scripts/h5-game-services.mjs': {
    group: 'h5',
    before: '7ea6ebeca74f5b8762bd50038bd21f786f9ea3e9c4a88ab69cdfbe16781c5e66',
    after: '3b8678dfd85ffb1db840db0ce74c50dd89055a91eea1df37b8bed663ab99bc17',
  },
  'scripts/h5-taptap-build.mjs': {
    group: 'h5',
    before: '6176545906e20733c63849b7a0a3b7a6336674c84c2ebbe4542efe176d21bf42',
    after: 'e9d2dcf6c6aed68e18ba36a46082afaa484bc3eee9db76dbd5c43d28bff6c0cb',
  },
  'scripts/h5-taptap-matrix.mjs': {
    group: 'h5',
    before: 'c5191b1796273d552a79c42fb5e95a723ab0fe18d5f3b9dceb6a047f3059ff63',
    after: 'ae8599060aab2094e7edb5c3719d452e05dd36bb32bdd2b55233b03d219eee81',
  },
  'turbo.json': {
    group: 'sortie',
    before: '1a0558d102c0b73f0daaef7268c330cddd91fdb8da6fdd66f96f23a39ab64230',
    after: 'eaed945205a469240e2a52897ed2b0faf0b448f547bd160370a3435dfa05fde3',
  },
});
const sortieModules = new Set(
  ['Archive.ts', 'Deck.ts', 'Fight.ts', 'Operations.ts', 'Panels.ts', 'Squadron.ts', 'stage.mjs']
    .map((name) => 'platforms/competition/sortie/' + name)
    .concat('scripts/sortie-browser.mjs'),
);
const sortieSimulation = new Set([
  'platforms/competition/sortie/arena.ts',
  'scripts/sortie-integration.mjs',
]);
const pagesEntry = 'scripts/pages-creator-club.mjs';
export const isClubInput = (file) =>
  Object.hasOwn(sortieInputs, file) ||
  sortieModules.has(file) ||
  sortieSimulation.has(file) ||
  file === 'scripts/sortie-wechat.mjs' ||
  Object.hasOwn(lettersAdditions, file) ||
  Object.hasOwn(courtyardMigrations, file) ||
  Object.hasOwn(courtyardRevisions, file) ||
  file === pagesEntry ||
  projectFiles.has(file) ||
  Object.hasOwn(reviews, file) ||
  Object.hasOwn(skyboundReviews, file) ||
  Object.hasOwn(localPreviewReviews, file);
const digest = (text) => createHash('sha256').update(text.replaceAll('\r\n', '\n')).digest('hex');
export function clubInputGroup(file, { readBase, readHead, readBaseEntry }) {
  if (sortieModules.has(file)) return 'sortie';
  if (sortieSimulation.has(file)) return 'sortieSimulation';
  if (file === 'scripts/sortie-wechat.mjs') return 'sortieWechat';
  if (Object.hasOwn(sortieInputs, file)) {
    const input = sortieInputs[file];
    const head = digest(readHead(file));
    if (
      file === 'scripts/h5-ad-config.mjs' &&
      head === '7c0ef5ff467de32454048773b38635ba664ae3cc20870dc1c7438879cee13236'
    ) {
      // Consent-gated loading can follow the landscape registration or both
      // reviewed changes can arrive together on the saved Pages snapshot.
      return [input.before, input.after].includes(digest(readBase(file))) ? input.group : null;
    }
    // Keep the earlier preview consumers when the local metadata route lands
    // together with the landscape and/or vocabulary release.
    if (head === input.wulong) {
      const base = digest(readBase(file));
      return base === input.after ||
        base === input.before ||
        (input.before === lettersRevisions[file] && base === courtyardRevisions[file])
        ? 'wulongPreview'
        : null;
    }
    if (head === input.after) {
      if (input.before === null) return readBaseEntry?.(file) === '' ? input.group : null;
      const base = digest(readBase(file));
      if (base === input.before) return input.group;
      // The saved Pages snapshot can predate both releases. Only compose the
      // two reviewed edits where the exact intermediate revision agrees.
      return Object.hasOwn(lettersRevisions, file) &&
        input.before === lettersRevisions[file] &&
        base === courtyardRevisions[file]
        ? input.group
        : null;
    }
  }
  if (Object.hasOwn(lettersAdditions, file)) {
    if (readBaseEntry?.(file) !== '' || digest(readHead(file)) !== lettersAdditions[file])
      return null;
    return file.startsWith('infra/builds/') ? 'lettersBuild' : 'lettersServices';
  }
  if (Object.hasOwn(courtyardMigrations, file)) {
    return readBaseEntry?.(file) === '' && digest(readHead(file)) === courtyardMigrations[file]
      ? 'courtyardServices'
      : null;
  }
  const letters =
    Object.hasOwn(lettersRevisions, file) && digest(readHead(file)) === lettersRevisions[file];
  if (
    letters ||
    (Object.hasOwn(courtyardRevisions, file) && digest(readHead(file)) === courtyardRevisions[file])
  ) {
    const base = digest(readBase(file));
    const previousClub = letters && base === courtyardRevisions[file];
    if (Object.hasOwn(rescueServiceReviews, file))
      return previousClub ||
        [
          bundReviews[file],
          chaseReviews[file],
          skyboundReviews[file].after,
          rescueServiceReviews[file],
        ].includes(base)
        ? letters
          ? 'lettersServices'
          : 'courtyardServices'
        : null;
    const index = localPreviewReviews[file].indexOf(base);
    const previous = file === 'infra/docker/carrom-preview.conf' ? [1, 3, 4] : [1, 2];
    return previousClub ||
      base === bundReviews[file] ||
      base === chaseReviews[file] ||
      previous.includes(index)
      ? letters
        ? 'lettersPreview'
        : 'courtyardPreview'
      : null;
  }
  if (file === pagesEntry) {
    const source = readHead(file);
    return source?.includes("from '../platforms/creator-club/stage.mjs'") &&
      source.includes("import('../platforms/creator-club/build.mjs')") &&
      source.includes('for (const id of clubGames)')
      ? 'shell'
      : null;
  }
  if (projectFiles.has(file)) return readHead(file)?.trim() ? 'creator' : null;
  // c292efed5 added a release-only MiniApp ID check to the club converter.
  // Both the original addition and its reviewed amendment have the same callers.
  if (
    file === 'scripts/build-tap-club.mjs' &&
    digest(readHead(file)) === 'c1232706f1889c20211fb4a345d4b5347605879dfbbc242940ce0a614cc5d54d'
  ) {
    return readBaseEntry?.(file) === '' || digest(readBase(file)) === reviews[file].after
      ? 'tap'
      : null;
  }
  const bund = Object.hasOwn(bundReviews, file) && digest(readHead(file)) === bundReviews[file];
  if (
    bund ||
    (Object.hasOwn(chaseReviews, file) && digest(readHead(file)) === chaseReviews[file])
  ) {
    const base = digest(readBase(file));
    const addition = bund && base === chaseReviews[file];
    if (Object.hasOwn(rescueServiceReviews, file))
      return addition || [skyboundReviews[file].after, rescueServiceReviews[file]].includes(base)
        ? bund
          ? 'bundServices'
          : 'chaseServices'
        : null;
    const index = localPreviewReviews[file].indexOf(base);
    const reviewed =
      file === 'infra/docker/carrom-preview.conf'
        ? [1, 3, 4]
        : file === 'scripts/club-preview.mjs'
          ? [1, 2]
          : [0, 1];
    return addition || reviewed.includes(index) ? (bund ? 'bundPreview' : 'chasePreview') : null;
  }
  if (
    Object.hasOwn(rescueServiceReviews, file) &&
    digest(readHead(file)) === rescueServiceReviews[file]
  ) {
    return digest(readBase(file)) === skyboundReviews[file].after ? 'rescueServices' : null;
  }
  if (Object.hasOwn(localPreviewReviews, file)) {
    const reviewed = localPreviewReviews[file];
    const next = reviewed.indexOf(digest(readHead(file)));
    const before = digest(readBase(file));
    if (next > 0 && reviewed[next - 1] === before) return 'localPreview';
    // CI still compares from 438ee87a, before the orchard, its diary and rescue.
    if (
      file === 'infra/docker/carrom-preview.conf' &&
      [3, 4].includes(next) &&
      before === reviewed[1]
    )
      return 'localPreview';
  }
  const match =
    Object.hasOwn(skyboundReviews, file) && digest(readHead(file)) === skyboundReviews[file].after;
  if (!match && !Object.hasOwn(reviews, file)) return null;
  const row = match ? skyboundReviews[file] : reviews[file];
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
