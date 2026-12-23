import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const source = new URL('../assets/resources/art/', import.meta.url);

// H5 and Creator only need two Blender props. The original meshes remain in the
// source project for silhouette checks against the new procedural models.
export async function packArt(output, { web = false } = {}) {
  await mkdir(output, { recursive: true });
  for (const name of await readdir(source)) {
    if (name.endsWith('.meta') || name === 'facades.png' || name === 'icon.png') continue;
    const file = new URL(name, source);
    if (name === 'city-models.json') {
      const model = JSON.parse(await readFile(file, 'utf8'));
      delete model.rig;
      const { stall, bench } = model.meshes;
      if (!stall || !bench) throw new Error('Missing harbor scenery');
      model.meshes = { stall, bench };
      await writeFile(join(output, name), JSON.stringify(model));
    } else {
      await cp(file, join(output, name));
    }
  }
  if (web) {
    const png = await readFile(new URL('icon.png', source));
    if (
      createHash('sha256').update(png).digest('hex') !==
      'ecc01cebfba692a3c05017875f7568c7b9b72fea3a83160b419d27b804264ef4'
    )
      throw new Error('Regenerate the lossless WebP for icon.png (see assets/ASSETS.md)');
    await cp(new URL('../web-art/icon.webp', import.meta.url), join(output, 'icon.webp'));
  }
}
