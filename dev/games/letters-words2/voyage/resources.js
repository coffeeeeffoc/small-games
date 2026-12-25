// Replaced by the packaging script only when a verified immutable mirror is configured.
const config = typeof __CIYU_ASSETS__ === 'object' ? __CIYU_ASSETS__ : {};
export const mirror = config.url || '';

export const safeBookPath = (path) => /^(?:books\/[A-Za-z0-9_-]+|senior|school)\.json$/.test(path);
export async function fromMirror(path, signal, decode) {
  if (!mirror || !safeBookPath(path) || (path.startsWith('books/') && !config.books)) return null;
  const task = new AbortController();
  const stop = () => task.abort();
  const timer = setTimeout(stop, 4500);
  signal?.addEventListener('abort', stop);
  try {
    if (signal?.aborted) return null;
    const result = await fetch(mirror + '/english-dict/' + path, {
      signal: task.signal,
      credentials: 'omit',
      redirect: 'error',
    });
    if (result.ok) return await decode(await result.arrayBuffer());
  } catch {
    /* A stale mirror must never displace the bundled or cached copy. */
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', stop);
  }
  return null;
}
