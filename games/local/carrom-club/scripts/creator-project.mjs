import assert from 'node:assert/strict';
import { cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const dependencies = /((?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)['"])([^'"]+\.mjs)(['"])/g;

// Creator imports scripts from its asset database. Materialize only the source graph
// actually used by the scene. Server-side physics and Creator then share one implementation.
export async function stageProject(root, stage) {
  await mkdir(stage, { recursive: true });
  const assets = path.join(stage, 'assets');
  // This is the private compiler staging directory, never the editable assets.
  assert(path.resolve(stage).startsWith(path.join(root, 'reports', 'creator-')));
  await rm(assets, { recursive: true, force: true });
  for (const entry of ['package.json', 'settings', 'assets', 'tsconfig.json'])
    await cp(path.join(root, entry), path.join(stage, entry), { recursive: true });
  // Original Web renderer atlas lives beside the Creator resources.
  await rm(path.join(assets, 'wood.webp'), { force: true });
  const modules = path.join(assets, 'scripts', 'rules');
  await mkdir(modules, { recursive: true });
  const sourceRoot = path.join(root, 'src');
  const devSession = path.resolve(root, '../../../platforms/dev-tools/session.mjs');
  const visited = new Set();
  async function materialize(file, dest) {
    if (visited.has(file)) return;
    visited.add(file);
    const text = await readFile(file, 'utf8');
    let offset = 0,
      result = '';
    for (const match of text.matchAll(dependencies)) {
      const dependency = path.resolve(path.dirname(file), match[2]);
      assert(
        dependency === devSession || dependency.startsWith(sourceRoot + path.sep),
        'Unsupported Creator rule dependency: ' + dependency,
      );
      const output = path
        .join(
          modules,
          dependency === devSession ? 'dev-session.mjs' : path.relative(sourceRoot, dependency),
        )
        .replace(/\.mjs$/, '.ts');
      await materialize(dependency, output);
      const relative = path
        .relative(path.dirname(dest), output)
        .replaceAll('\\', '/')
        .replace(/\.ts$/, '');
      result +=
        text.slice(offset, match.index) +
        match[1] +
        (relative.startsWith('.') ? relative : './' + relative) +
        match[3];
      offset = match.index + match[0].length;
    }
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, result + text.slice(offset));
  }
  const scripts = path.join(root, 'assets/scripts');
  for (const entry of await readdir(scripts, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.ts')) continue;
    const file = path.join(entry.parentPath, entry.name);
    await materialize(file, path.join(assets, 'scripts', path.relative(scripts, file)));
  }
}
