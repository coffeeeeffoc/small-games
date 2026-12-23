import { cp } from 'node:fs/promises';

// Keep both exports on the same mastered clips. The existing summer loop is
// stored as MP3 to leave room for the UI atlases in the WeChat subpackage.
export async function courtyardSounds(directory) {
  await cp(new URL('../creator/audio/', import.meta.url), directory, { recursive: true });
}
