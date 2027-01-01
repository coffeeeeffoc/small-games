// Keep the wire format in sync with my-orchard's Invite codec. The game verifies checksums.
const yardChunk = (value: string) => /^(?:[A-Za-z0-9_-]{4}){1,61}$/.test(value);
export const orchardPostcard = {
  fields: {
    visit: (value: string) =>
      /^(?:v1[0-7][0-3][0-3][01][a-z0-9]{24}|v2[A-Za-z0-9_-]{10,248})$/.test(value),
    grove: (value: string) => /^[A-Za-z0-9_-]{1,236}$/.test(value),
    // Two extra bits per plot plus one check byte. Each row of 12 plots adds four characters.
    cultivars: (value: string) => /^[A-Za-z0-9_-]{42}(?:[A-Za-z0-9_-]{4}){0,4}$/.test(value),
    yard: yardChunk,
    yard2: yardChunk,
    yard3: yardChunk,
    yard4: yardChunk,
  },
  required: ['visit'],
};

export function hasValidOrchardChunks(params: URLSearchParams): boolean {
  const visit = params.get('visit');
  let length = 0;
  for (const [i, key] of ['yard', 'yard2', 'yard3', 'yard4'].entries()) {
    const value = params.get(key);
    if (value === null) continue;
    if (length !== i * 244 || !visit?.startsWith('v2')) return false;
    length += value.length;
  }
  if (length > 964 || (length > 0 && length < 8)) return false;
  if (!visit?.startsWith('v2')) return !params.has('grove') && !params.has('cultivars');
  // Only a full first chunk may have a continuation. Short cards can still have new trees.
  return !params.has('grove') || visit.length === 250;
}
