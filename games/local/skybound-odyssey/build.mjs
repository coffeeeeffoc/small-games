import { cp, mkdir, rm } from 'node:fs/promises';
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { prepareH5Ads } from '../../../scripts/h5-ad-config.mjs';
import { prepareGameServices } from '../../../scripts/h5-game-services.mjs';
import { serviceEnvironment } from '../../../scripts/competition-service-config.mjs';

const dist = new URL('./dist/', import.meta.url);
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const entry of [
  'index.html',
  'style.css',
  'dev-mode.js',
  'art',
  'node_modules/three/LICENSE',
]) {
  await cp(
    new URL(entry, import.meta.url),
    new URL(entry.endsWith('LICENSE') ? 'THREE-LICENSE.txt' : entry, dist),
    { recursive: true },
  );
}
await build({
  entryPoints: ['src/main.mjs'],
  bundle: true,
  minify: true,
  legalComments: 'eof',
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  outfile: 'dist/flight.js',
  logLevel: 'info',
});
const args = process.argv.slice(2),
  env = serviceEnvironment(args);
// A direct H5 build accepts the same per-game slot as build:channels.
env.TAPTAP_SKYBOUND_ODYSSEY_AD_UNIT_ID ??= env.SKYBOUND_ODYSSEY_TAPTAP_H5_AD_UNIT_ID;
if (env.H5_ADS_ENABLED || args.includes('--with-ads'))
  await prepareH5Ads('skybound-odyssey', fileURLToPath(dist), { env, args });
if (env.COMPETITION_SERVICE_ENABLED === '1')
  await prepareGameServices('skybound-odyssey', fileURLToPath(dist), {
    env,
    local: env.COMPETITION_LOCAL_BACKEND === '1' || args.includes('--local'),
  });
console.log('无界滑行 · 静态资源已写入 dist/');
