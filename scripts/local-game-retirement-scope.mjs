import { createHash } from 'node:crypto';
import {
  registrationFileScopes,
  withoutPorcelainStudioAddition,
} from './pages-registration-scope.mjs';
import { gameRenameRegistrationScopes } from './game-rename-scope.mjs';
import {
  orchardAssetRetirementBlobs,
  deliveryRetirementBase,
  deliveryRetirementTrees,
  deliveryRetirementReviews,
  deliveryRenameRetirementReviews,
  mazeVoiceRetirementBase,
  mazeVoiceRetirementTrees,
  mazeVoiceRetirementReviews,
  catalogCleanupReviews,
  catalogCleanupTrees,
  localRetirementReviews,
  localRetirementTrees,
  portfolioRetirementReviews,
  portfolioRetirementTrees,
  mainIntegrationBase,
  mainRetirementTrees,
  mainRetirementMoves,
  singleGameRetirementTrees,
  singleGameRetirementReviews,
  singleGamePagesRetirementTrees,
  singleGamePagesRetirementReviews,
  singleGamePagesRetirementMoves,
} from './local-game-retirement-reviews.mjs';

const proofs = new WeakMap();
const digest = (value) => createHash('sha256').update(value).digest('hex');
export function localRetirementHeadQueryPaths(changedPaths) {
  return [
    ...new Set([
      ...changedPaths,
      ...Object.keys(deliveryRetirementTrees),
      ...Object.keys(deliveryRetirementReviews),
      ...Object.keys(deliveryRenameRetirementReviews),
      ...Object.keys(mazeVoiceRetirementTrees),
      ...Object.keys(mazeVoiceRetirementReviews),
      ...Object.keys(catalogCleanupTrees),
      ...Object.keys(catalogCleanupReviews),
      ...Object.keys(localRetirementTrees),
      ...Object.keys(localRetirementReviews),
      ...Object.keys(portfolioRetirementTrees),
      ...Object.keys(portfolioRetirementReviews),
      ...Object.keys(singleGameRetirementTrees),
      ...Object.keys(singleGameRetirementReviews),
      ...Object.keys(singleGamePagesRetirementTrees),
      ...Object.keys(singleGamePagesRetirementReviews),
      ...Object.keys(singleGamePagesRetirementMoves),
      ...Object.values(singleGamePagesRetirementMoves).map((move) => move.to),
      ...Object.keys(mainRetirementMoves),
      ...Object.values(mainRetirementMoves).map((move) => move.to),
    ]),
  ];
}

/** A retired tree binds every former source/asset; edits bind both exact file snapshots. */
export function localRetirementScopesForReview(context, trees, reviews, moves) {
  const scopes = new Map();
  const { changedPaths, readBaseEntry, readBase, readHead, readHeadEntry, headHasPath } = context;
  try {
    for (const [root, entry] of Object.entries(trees)) {
      if (readBaseEntry(root) !== entry || headHasPath(root) !== false) return scopes;
    }
    for (const [from, move] of Object.entries(moves ?? {})) {
      if (
        !Object.keys(trees).some((root) => from.startsWith(root + '/')) ||
        readBaseEntry(from) !== move.beforeEntry ||
        readBaseEntry(move.to) !== '' ||
        readHeadEntry(move.to) !== move.afterEntry ||
        headHasPath(from) !== false ||
        headHasPath(move.to) !== true
      )
        return scopes;
    }
    for (const [file, review] of Object.entries(reviews)) {
      if (review.afterEntry && readHeadEntry(file) !== review.afterEntry) return scopes;
      if (
        review.movedFrom &&
        (!Object.keys(trees).some((root) => review.movedFrom.startsWith(root + '/')) ||
          readBaseEntry(review.movedFrom).split('\t')[0] + '\t' + file + '\n' !== review.afterEntry)
      )
        return scopes;
      if (
        review.before === null
          ? readBaseEntry(file) !== ''
          : digest(readBase(file)) !== review.before
      )
        return scopes;
      if (
        review.after === null
          ? headHasPath(file) !== false
          : headHasPath(file) !== true || digest(readHead(file)) !== review.after
      )
        return scopes;
    }
    for (const file of changedPaths) {
      const root = Object.keys(trees).find((dir) => file === dir || file.startsWith(dir + '/'));
      const review = reviews[file];
      if (root) {
        const entry = readBaseEntry(file);
        if (
          !(file === root
            ? /^160000 commit [a-f\d]{40}\t[^\n]+\n$/.test(entry)
            : /^(?:100644|100755) blob [a-f\d]{40}\t[^\n]+\n$/.test(entry)) ||
          headHasPath(file) !== false
        )
          return new Map();
      } else if (!review) continue;
      const value = Object.freeze([...(review?.sources ?? [])]);
      scopes.set(file, value);
      if (
        (trees === deliveryRetirementTrees &&
          (reviews === deliveryRetirementReviews || reviews === deliveryRenameRetirementReviews)) ||
        (trees === mazeVoiceRetirementTrees && reviews === mazeVoiceRetirementReviews) ||
        (trees === catalogCleanupTrees && reviews === catalogCleanupReviews) ||
        (trees === localRetirementTrees && reviews === localRetirementReviews) ||
        (trees === portfolioRetirementTrees && reviews === portfolioRetirementReviews) ||
        (trees === singleGameRetirementTrees && reviews === singleGameRetirementReviews) ||
        (trees === singleGamePagesRetirementTrees &&
          reviews === singleGamePagesRetirementReviews &&
          moves === singleGamePagesRetirementMoves)
      )
        proofs.set(value, {
          file,
          deleted: !!root || review.after === null,
          after: review?.after,
          movedFrom: review?.movedFrom,
          move: moves?.[file],
        });
    }
  } catch {
    return new Map();
  }
  return scopes;
}
export function localRetirementFileScopes(context) {
  return new Map([
    ...orchardAssetRetirementScopes(context),
    ...deliveryRetirementFileScopes(context),
    ...(context.baseCommit === deliveryRetirementBase
      ? localRetirementScopesForReview(
          context,
          deliveryRetirementTrees,
          deliveryRenameRetirementReviews,
        )
      : []),
    ...(context.baseCommit === mazeVoiceRetirementBase
      ? localRetirementScopesForReview(
          context,
          mazeVoiceRetirementTrees,
          mazeVoiceRetirementReviews,
        )
      : []),
    ...localRetirementScopesForReview(context, catalogCleanupTrees, catalogCleanupReviews),
    ...localRetirementScopesForReview(context, localRetirementTrees, localRetirementReviews),
    ...localRetirementScopesForReview(
      context,
      portfolioRetirementTrees,
      portfolioRetirementReviews,
    ),
    ...localRetirementScopesForReview(
      context,
      singleGameRetirementTrees,
      singleGameRetirementReviews,
    ),
    ...localRetirementScopesForReview(
      context,
      singleGamePagesRetirementTrees,
      singleGamePagesRetirementReviews,
      singleGamePagesRetirementMoves,
    ),
    ...mainRetirementDeletionScopes(context),
  ]);
}

// The orchard itself remains active and takes the normal game regression.
// Only exact, absent legacy binary assets can receive a deletion proof.
function orchardAssetRetirementScopes({ changedPaths, readBaseEntry, headHasPath }) {
  const scopes = new Map();
  for (const file of changedPaths) {
    const blob = orchardAssetRetirementBlobs[file];
    if (!blob) continue;
    try {
      if (readBaseEntry(file) !== `100644 blob ${blob}\t${file}\n` || headHasPath(file) !== false)
        continue;
      const consumers = Object.freeze(['games/local/my-orchard']);
      scopes.set(file, consumers);
      proofs.set(consumers, { file, deleted: true });
    } catch {
      // An unavailable tree comparison cannot prove a deletion.
    }
  }
  return scopes;
}

// Later game updates may change a surviving host file without reviving the
// retired source tree. Keep deletion evidence separate from each file's proof.
export function deliveryRetirementFileScopes(context) {
  const scopes = new Map();
  if (context.baseCommit !== deliveryRetirementBase) return scopes;
  try {
    const roots = Object.keys(deliveryRetirementTrees);
    for (const root of roots)
      if (
        context.readBaseEntry(root) !== deliveryRetirementTrees[root] ||
        context.headHasPath(root) !== false
      )
        return scopes;
    const games = JSON.parse(context.readHead('apps/shell-web/src/standalone-games.json'));
    if (
      !Array.isArray(games) ||
      games.some(
        (game) =>
          typeof game.source !== 'string' ||
          roots.some((root) => game.source === root || game.source.startsWith(root + '/')),
      )
    )
      return scopes;
    for (const file of context.changedPaths) {
      if (roots.some((root) => file.startsWith(root + '/'))) {
        if (
          !/^(?:100644|100755) blob [a-f\d]{40}\t[^\n]+\n$/.test(context.readBaseEntry(file)) ||
          context.headHasPath(file) !== false
        )
          return new Map();
        const value = Object.freeze([]);
        scopes.set(file, value);
        proofs.set(value, { file, deleted: true });
      } else {
        const review = deliveryRetirementReviews[file];
        if (
          !review ||
          digest(context.readBase(file)) !== review.before ||
          context.headHasPath(file) !== true ||
          digest(context.readHead(file)) !== review.after
        )
          continue;
        if (file === 'pnpm-lock.yaml') {
          const manifest = 'apps/shell-web/package.json';
          const manifestReview = deliveryRetirementReviews[manifest];
          if (
            digest(context.readBase(manifest)) !== manifestReview.before ||
            digest(context.readHead(manifest)) !== manifestReview.after
          )
            continue;
        }
        const value = Object.freeze([...review.sources]);
        scopes.set(file, value);
        proofs.set(value, { file, deleted: false, after: review.after });
      }
    }

    for (const [file, review] of deliveryRetirementRegistrationProofs(context)) {
      if (!context.changedPaths.includes(file)) continue;
      const value = Object.freeze([...review.sources]);
      scopes.set(file, value);
      proofs.set(value, { file, deleted: false, after: review.after });
    }
    if (context.changedPaths.includes('pnpm-lock.yaml')) {
      const sources = deliveryRetirementStudioLockScope(context, games);
      if (sources) {
        const file = 'pnpm-lock.yaml';
        const value = Object.freeze(sources);
        scopes.set(file, value);
        proofs.set(value, { file, deleted: false, after: digest(context.readHead(file)) });
      }
    }
    const meta = 'apps/shell-web/src/game-meta.json';
    if (context.changedPaths.includes(meta) && !scopes.has(meta)) {
      const projected = deliveryRetirementMetadataScope(context, roots, games, meta);
      if (projected) {
        const value = Object.freeze([...projected]);
        scopes.set(meta, value);
        proofs.set(value, { file: meta, deleted: false, after: digest(context.readHead(meta)) });
      }
    }
  } catch {
    return new Map();
  }
  return scopes;
}

const deliveryRegistrationFiles = [
  'apps/shell-web/package.json',
  'apps/shell-web/src/standalone-games.json',
  'apps/shell-web/src/game-meta.json',
];
function deliveryRenameManifestsMatch(context) {
  const renamedManifests = [
    'apps/shell-minigame/package.json',
    'services/runtime-api/package.json',
  ];
  const scopes = gameRenameRegistrationScopes({
    ...context,
    changedPaths: renamedManifests,
  });
  return renamedManifests.every((file) => scopes.has(file));
}
// Reuse the previously reviewed complete registration transition independently
// of later edits to unrelated validation tools. Called only after retirement gates.
function deliveryRetirementRegistrationProofs(context) {
  try {
    for (const file of deliveryRegistrationFiles) {
      const review = deliveryRenameRetirementReviews[file];
      if (
        context.headHasPath(file) !== true ||
        digest(context.readBase(file)) !== review.before ||
        digest(context.readHead(file)) !== review.after
      )
        return [];
    }
    if (!deliveryRenameManifestsMatch(context)) return [];
    return deliveryRegistrationFiles.map((file) => [file, deliveryRenameRetirementReviews[file]]);
  } catch {
    return [];
  }
}

// This lock is the already reviewed retirement/rename plus one existing dev tuple.
// Do not couple its proof to later, unrelated edits of the validation tool sources.
function deliveryRetirementStudioLockScope(context, games) {
  try {
    const file = 'pnpm-lock.yaml';
    const review = deliveryRenameRetirementReviews[file];
    const base = context.readBase(file);
    const current = context.readHead(file);
    if (digest(base) !== review.before) return null;
    const normalized = withoutPorcelainStudioAddition({
      ...context,
      base,
      current,
      games,
    });
    if (normalized === null || digest(normalized) !== review.after) return null;
    const shell = 'apps/shell-web/package.json';
    const shellReview = deliveryRenameRetirementReviews[shell];
    if (
      digest(context.readBase(shell)) !== shellReview.before ||
      digest(context.readHead(shell)) !== shellReview.after
    )
      return null;
    if (!deliveryRenameManifestsMatch(context)) return null;
    return [...review.sources, 'games/local/porcelain-puzzle'];
  } catch {
    return null;
  }
}

function deliveryRetirementMetadataScope(context, roots, games, meta) {
  try {
    const registry = 'apps/shell-web/src/standalone-games.json';
    const keep = (game) => !roots.includes(game.source);
    const oldGames = JSON.parse(context.readBase(registry)).filter(keep);
    const oldMeta = JSON.parse(context.readBase(meta));
    oldMeta.games = Object.fromEntries(
      Object.entries(oldMeta.games).filter(([, game]) => keep(game)),
    );
    return registrationFileScopes({
      changedPaths: [meta],
      gameSources: games.map((game) => game.source),
      readBase: (file) =>
        file === registry
          ? JSON.stringify(oldGames)
          : file === meta
            ? JSON.stringify(oldMeta)
            : context.readBase(file),
      readHead: context.readHead,
    }).get(meta);
  } catch {
    return undefined;
  }
}

export function mainRetirementTreesMatch(context) {
  try {
    if (context.baseCommit !== mainIntegrationBase) return false;
    for (const [root, entry] of Object.entries(mainRetirementTrees))
      if (context.readBaseEntry(root) !== entry || context.headHasPath(root) !== false)
        return false;
    const games = JSON.parse(context.readHead('apps/shell-web/src/standalone-games.json'));
    return (
      Array.isArray(games) &&
      games.every(
        (game) =>
          typeof game.source === 'string' &&
          !Object.keys(mainRetirementTrees).some(
            (root) => game.source === root || game.source.startsWith(root + '/'),
          ),
      )
    );
  } catch {
    return false;
  }
}

// Cumulative proof covers only removals. Every surviving rename destination goes
// through its ordinary workspace/shared-source checks, including Creator inputs.
export function mainRetirementDeletionScopes(context) {
  const scopes = new Map();
  if (!mainRetirementTreesMatch(context)) return scopes;
  const reviews = { ...localRetirementReviews, ...portfolioRetirementReviews };
  try {
    for (const [from, move] of Object.entries(mainRetirementMoves)) {
      if (
        !Object.keys(mainRetirementTrees).some((root) => from.startsWith(root + '/')) ||
        context.readBaseEntry(from) !== move.beforeEntry ||
        context.readBaseEntry(move.to) !== '' ||
        context.readHeadEntry(move.to) !== move.afterEntry ||
        context.headHasPath(from) !== false ||
        context.headHasPath(move.to) !== true
      )
        return new Map();
    }
    for (const file of context.changedPaths) {
      const root = Object.keys(mainRetirementTrees).find(
        (dir) => file === dir || file.startsWith(dir + '/'),
      );
      const review = reviews[file];
      if (!root && review?.after !== null) continue;
      if (context.headHasPath(file) !== false) return new Map();
      if (root) {
        const entry = context.readBaseEntry(file);
        if (
          !(file === root
            ? /^160000 commit [a-f\d]{40}\t[^\n]+\n$/.test(entry)
            : /^(?:100644|100755) blob [a-f\d]{40}\t[^\n]+\n$/.test(entry))
        )
          return new Map();
      } else if (digest(context.readBase(file)) !== review.before) return new Map();
      const value = Object.freeze([...(root ? [] : review.sources)]);
      scopes.set(file, value);
      proofs.set(value, { file, deleted: true, move: mainRetirementMoves[file] });
    }
  } catch {
    return new Map();
  }
  return scopes;
}
export function hasLocalRetirementDeletionProof(file, value) {
  const proof = proofs.get(value);
  return !!proof && proof.file === file && proof.deleted;
}
export function hasLocalRetirementFileProof(file, value, readSource) {
  const proof = proofs.get(value);
  if (!proof || proof.file !== file || proof.deleted || !readSource) return false;
  try {
    return digest(readSource(file)) === proof.after;
  } catch {
    return false;
  }
}
export function isReviewedLocalRetirementDeletion(change, scopes) {
  if (change.status === 'D' && change.paths.length === 1)
    return hasLocalRetirementDeletionProof(change.paths[0], scopes.get(change.paths[0]));
  if (/^R\d{3}$/.test(change.status) && change.paths.length === 2) {
    const [before, after] = change.paths;
    const proof = proofs.get(scopes.get(before));
    if (
      proof?.file === before &&
      proof.deleted &&
      proof.move?.to === after &&
      proof.move.status === change.status
    )
      return true;
  }
  if (change.status === 'R100' && change.paths.length === 2) {
    const [before, after] = change.paths;
    const destination = proofs.get(scopes.get(after));
    return (
      hasLocalRetirementDeletionProof(before, scopes.get(before)) &&
      !!destination &&
      !destination.deleted &&
      destination.file === after &&
      destination.movedFrom === before
    );
  }
  return false;
}
