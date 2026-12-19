import { cp, mkdir, rm, readFile } from 'node:fs/promises';
import { build, context } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { prepareH5Ads } from '../../../scripts/h5-ad-config.mjs';
const connectedTest = process.argv.includes('--connected-test');
const dist = new URL(connectedTest ? './outputs/connected-test/' : './dist/', import.meta.url);
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
for (const file of ['index.html', 'dev-mode.js', 'creator/art', 'creator/startup.png'])
  await cp(new URL(file, import.meta.url), new URL(file.replace('creator/', ''), dist), {
    recursive: true,
  });
// Static and offline distributions stay local. The dev server uses the same test
// gateway as the native development build unless explicitly disabled.
const api =
  (connectedTest || process.argv.includes('--serve')) && process.env.MY_ORCHARD_OFFLINE !== '1'
    ? process.env.MY_ORCHARD_API_URL ||
      'https://nas.hc2a5c9f0.nyat.app:29549/games-test/api/competition/v1'
    : '';
if (api && new URL(api).protocol !== 'https:') throw Error('HTTPS required');
const config = {
  define: { ORCHARD_API: JSON.stringify(api) },
  ...(api || process.env.COMPETITION_SERVICE_ENABLED !== undefined
    ? {
        banner: {
          js:
            (await readFile(
              new URL('../../../platforms/competition/legacy-polyfills.js', import.meta.url),
              'utf8',
            )) +
            '\n' +
            (await readFile(
              new URL('../../../platforms/competition/client.js', import.meta.url),
              'utf8',
            )),
        },
      }
    : {}),
  entryPoints: ['web.ts'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  outfile: fileURLToPath(new URL('orchard.js', dist)),
  minify: true,
};
await build(config);
if (process.env.H5_ADS_ENABLED || process.argv.includes('--with-ads'))
  await prepareH5Ads('my-orchard', fileURLToPath(dist), { args: process.argv.slice(2) });
if (process.argv.includes('--serve')) {
  const dev = await context({ ...config, minify: false });
  await dev.watch();
  console.log(await dev.serve({ host: '127.0.0.1', port: 4179, servedir: 'dist' }));
}
