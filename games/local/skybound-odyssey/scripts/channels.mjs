import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const cwd = fileURLToPath(new URL('../../../../', import.meta.url));
const run = spawnSync(process.execPath, ['scripts/build-games.mjs', ...process.argv.slice(2)], {
  cwd,
  env: { ...process.env, SMALL_GAMES_BUILD_PROFILE: 'skybound-odyssey' },
  windowsHide: true,
  stdio: 'inherit',
});
if (run.error) throw run.error;
process.exitCode = run.status ?? 1;
