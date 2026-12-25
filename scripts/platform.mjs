import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { managementEnvironment } from './platform-config.mjs';
import { developmentEntries } from './platform-apps.mjs';
import { runProcessGroup, runCommand } from './platform-process.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const compose = ['compose', '-f', 'infra/docker/compose.yaml'];
const run = (command, args, input) => runCommand(command, args, { cwd: root, input });
const mode = process.argv[2] ?? 'dev';
if (!['dev', 'up', 'stop', 'test'].includes(mode)) throw new Error('Use dev, up, stop or test');
if (mode === 'stop') {
  // No -v: keep both named volumes, and touch only this Compose project.
  await run('docker', [...compose, 'stop']);
} else {
  await run('docker', [...compose, 'up', '-d', '--wait', '--wait-timeout', '120']);
  for (const migration of [
    '002-management-auth.sql',
    '003-content-drafts.sql',
    '004-release-channels.sql',
    '005-runtime-sessions.sql',
    '006-cloud-saves.sql',
    '007-managed-ad-drafts.sql',
    '008-generation-jobs.sql',
    '009-content-protection.sql',
    '010-competition.sql',
    '011-competition-profiles.sql',
    '012-three-choose-two.sql',
    '013-competition-identities.sql',
    '014-player-sessions.sql',
    '015-generic-content-drafts.sql',
    '016-night-chat.sql',
    '017-night-presence.sql',
    '018-night-direct-messages.sql',
    '019-carrom-club.sql',
    '020-carrom-community.sql',
    '021-carrom-rankings.sql',
    '022-carrom-wallet.sql',
    '023-game-clubs.sql',
    '024-tetracube-club.sql',
    '025-skybound-club.sql',
    '027-cage-rescue-club.sql',
    '028-chase-thief-club.sql',
    '029-travel-bund-club.sql',
    '030-courtyard-chess-club.sql',
    '031-letters-words2-club.sql',
    '032-sortie-club.sql',
  ])
    await run(
      'docker',
      [
        ...compose,
        'exec',
        '-T',
        'postgres',
        'psql',
        '-U',
        'platform_owner',
        '-d',
        'small_games',
        '-v',
        'ON_ERROR_STOP=1',
      ],
      await readFile(new URL(`../infra/migrations/${migration}`, import.meta.url)),
    );
  if (mode !== 'up') {
    await run(process.execPath, [
      'node_modules/turbo/bin/turbo',
      'run',
      'build',
      '--filter=@coffeeeeffoc/management-api...',
      '--filter=@coffeeeeffoc/runtime-api...',
    ]);
    const { createObjectStore } = await import('@coffeeeeffoc/management-api');
    const objects = createObjectStore({
      endpoint: managementEnvironment.S3_ENDPOINT,
      region: managementEnvironment.S3_REGION,
      bucket: managementEnvironment.S3_BUCKET,
      accessKeyId: managementEnvironment.S3_ACCESS_KEY_ID,
      secretAccessKey: managementEnvironment.S3_SECRET_ACCESS_KEY,
    });
    try {
      await objects.initialize();
    } finally {
      objects.close();
    }
    if (mode === 'test') {
      await run(process.execPath, ['scripts/platform.integration.mjs']);
      await run(process.execPath, ['scripts/auth.integration.mjs']);
      await run(process.execPath, ['scripts/artifact.integration.mjs']);
      await run(process.execPath, ['scripts/releases.integration.mjs']);
    } else {
      const controller = new AbortController();
      const stop = () => controller.abort();
      process.once('SIGINT', stop);
      process.once('SIGTERM', stop);
      try {
        await runProcessGroup(developmentEntries(process.execPath, root), {
          cwd: root,
          signal: controller.signal,
        });
      } finally {
        process.removeListener('SIGINT', stop);
        process.removeListener('SIGTERM', stop);
      }
    }
  }
}
