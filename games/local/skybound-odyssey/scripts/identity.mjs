import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readdir } from 'node:fs/promises';

export async function sha256(file) {
  const digest = createHash('sha256');
  for await (const chunk of createReadStream(file)) digest.update(chunk);
  return digest.digest('hex');
}

export async function tree(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  const files = entries
    .filter((e) => e.isFile())
    .map((e) => e.parentPath.replaceAll('\\', '/') + '/' + e.name)
    .sort();
  const result = {};
  for (const name of files) result[name] = await sha256(name);
  return result;
}

export const digest = (object) => createHash('sha256').update(JSON.stringify(object)).digest('hex');
export async function buildId() {
  return digest(await tree('dist'));
}
