export function mirrorConfig(env = process.env) {
  const value = env.CIYU_ASSET_URL?.trim();
  if (!value) return { url: '', books: false };
  const url = new URL(value);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash)
    throw new Error('CIYU_ASSET_URL must be a public HTTPS directory');
  return { url: url.href.replace(/\/+$/, ''), books: env.CIYU_BOOK_MIRROR === '1' };
}
