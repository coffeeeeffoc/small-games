import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { carromLocalApi, localClientEnv } from '../network-config.mjs';

export async function localDebugOptions() {
  const env = localClientEnv();
  if (env.COMPETITION_PUBLIC_API_URL === carromLocalApi) {
    const root = fileURLToPath(new URL('../../../../', import.meta.url));
    execFileSync(process.execPath, ['scripts/carrom-local-backend.mjs'], {
      cwd: root,
      stdio: 'inherit',
      windowsHide: true,
    });
  }
  return { env, buildType: 'development' };
}
