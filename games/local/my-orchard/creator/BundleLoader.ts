// Concurrent requests for different assets in one package share a single load.
// A failed download must not poison later attempts (including the title retry).
export function bundleLoader<T>(load: (name: string) => Promise<T>) {
  const cached = new Map<string, Promise<T>>();
  return (name: string) => {
    let request = cached.get(name);
    if (!request) {
      request = load(name).catch((error) => {
        cached.delete(name);
        throw error;
      });
      cached.set(name, request);
    }
    return request;
  };
}
