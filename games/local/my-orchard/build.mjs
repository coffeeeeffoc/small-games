import { cp, mkdir, rm } from 'node:fs/promises';
import { build, context } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { prepareH5Ads } from '../../../scripts/h5-ad-config.mjs';
const dist = new URL('./dist/', import.meta.url);
await rm(dist, { recursive: true, force: true });
await mkdir(dist);
for (const file of ['index.html', 'dev-mode.js', 'creator/art', 'creator/startup.png'])
  await cp(new URL(file, import.meta.url), new URL(file.replace('creator/', ''), dist), {
    recursive: true,
  });
const config = {
  entryPoints: ['web.ts'],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  outfile: 'dist/orchard.js',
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
