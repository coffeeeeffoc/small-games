import { writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

// On Windows, a preview or indexer may briefly hold an existing file open.
// Only retry the write. Preserve the exact frame or report that was verified.
export async function saveEvidence(filename, bytes) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await writeFile(filename, bytes);
    } catch (error) {
      if (
        process.platform !== 'win32' ||
        !['EBUSY', 'EPERM', 'UNKNOWN', 'EACCES'].includes(error.code) ||
        attempt === 7
      )
        throw error;
      await delay(100 * 2 ** attempt);
    }
  }
}
