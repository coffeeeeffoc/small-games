// Read a committed save through a separate connection, as another game tab would.
export function readCommitted(page) {
  return page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const open = indexedDB.open('moss-garden');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction('saves');
          const request = tx.objectStore('saves').get('moss-garden.save.v1');
          tx.oncomplete = () => {
            db.close();
            resolve(request.result?.value ?? null);
          };
          tx.onabort = () => {
            db.close();
            reject(tx.error);
          };
        };
      }),
  );
}
export const chromiumPath =
  process.env.PLAYWRIGHT_EXECUTABLE_PATH ||
  (process.platform === 'linux' ? '/usr/bin/chromium' : undefined);
