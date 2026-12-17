// A self-contained, offline handoff. Keep the standard dist/ and the Shell's
// relative URLs unchanged. Neither this wrapper nor its test ships to the site.
import { readFile, readdir, mkdir, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { ROUTES } from '../src/content.mjs';

const read = (n) => readFile('dist/' + n, 'utf8');
const assetUrls = {};
for (const item of await readdir('dist/art', { recursive: true, withFileTypes: true })) {
  if (!item.isFile()) continue;
  const file = item.parentPath.replaceAll('\\', '/') + '/' + item.name;
  const extension = item.name.split('.').pop();
  const mime = extension === 'svg' ? 'svg+xml' : extension;
  assetUrls[file.replace(/^dist\//, './')] =
    'data:image/' + mime + ';base64,' + (await readFile(file)).toString('base64');
}
const { outputFiles } = await build({
  stdin: {
    contents: `
    import {DefaultLoadingManager} from 'three';
    DefaultLoadingManager.setURLModifier(key=>window.skyboundImages[key]||key);
    import('./src/main.mjs');
  `,
    resolveDir: process.cwd(),
  },
  bundle: true,
  minify: true,
  format: 'iife',
  target: 'es2020',
  legalComments: 'eof',
  write: false,
});
const script = outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const escape = (s) => JSON.stringify(s).replaceAll('<', '\\u003c');
const bootstrap = '<script>window.skyboundImages=' + escape(assetUrls) + ';</script>';
const variables = Object.keys(assetUrls).map((k, i) => [k, '--image-' + i]);
const cssVars = Object.fromEntries(variables);
let css = (await read('style.css')).replace(
  /url\(["']?(\.\/art\/[a-z0-9./-]+)["']?\)/gi,
  (_, file) => {
    if (!cssVars[file]) throw Error('Missing ' + file);
    return 'var(' + cssVars[file] + ')';
  },
);
for (const r of ROUTES.slice(1)) {
  css +=
    '\n#game [data-route="' +
    r.id +
    '"]{--view:var(' +
    cssVars['./art/vistas/' + r.cover + '.webp'] +
    ')!important}';
}
// Keep the embedded bytes out of inherited style declarations. Updating the HUD
// otherwise causes megabytes of CSS to be reprocessed on every frame. These
// object URLs belong to the document and live until the file is closed.
function mountImages(variables) {
  for (const [key, name] of variables) {
    const source = window.skyboundImages[key];
    const type = source.slice(5, source.indexOf(';'));
    const raw = atob(source.slice(source.indexOf(',') + 1));
    const bytes = new Uint8Array(raw.length);
    for (let i = 0; i < bytes.length; i++) bytes[i] = raw.charCodeAt(i);
    const url = URL.createObjectURL(new Blob([bytes], { type }));
    window.skyboundImages[key] = url;
    document.documentElement.style.setProperty(name, 'url(' + url + ')');
  }
}
const preload =
  '<script>(' +
  mountImages.toString().replaceAll('\r\n', '\n') +
  ')(' +
  escape(variables) +
  ');</script>';
const dev = await read('dev-mode.js');
const doc = (await read('index.html'))
  .replace(
    /<script[^>]+src="\.\/(?:game-service-config|game-rewards|platform-config)\.js"><\/script>/g,
    '',
  )
  .replace(/<link rel="(?:module)?preload"[^>]*\/>/g, '')
  .replace(
    '<link rel="stylesheet" href="./style.css" />',
    () => bootstrap + preload + '<style>' + css + '</style>',
  )
  .replace('<script src="./dev-mode.js"></script>', () => '<script>' + dev + '</script>')
  .replace('href="./art/icon.png"', () => 'href="' + assetUrls['./art/icon.png'] + '"')
  .replace('src="./art/title.webp"', () => 'src="' + assetUrls['./art/title.webp'] + '"')
  .replace(
    '<script type="module" src="./flight.js"></script>',
    () => '<script>' + script + '</script>',
  );
if (doc.includes('src="./') || doc.includes('href="./') || !doc.includes(bootstrap))
  throw Error('Expected self-contained output');
await mkdir('outputs', { recursive: true });
await writeFile(
  'outputs/无界滑行.html',
  doc + '\n<!-- ' + (await read('THREE-LICENSE.txt')) + ' -->\n',
);
console.log('Offline file: outputs/无界滑行.html');
