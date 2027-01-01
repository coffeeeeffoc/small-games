// Exercise legacy and extended layouts without importing the game runtime.
export function fullOrchardCards() {
  // 168 mature trees, the last tree selected. Two bytes per tree plus header and checksum.
  const bytes = [169, 167, 0, 0];
  const check = (values: number[]) => values.reduce((n, b) => (n * 31 + b) & 255, 0);
  for (let i = 0; i < 168; i++) bytes.push(i % 8 << 5, 6);
  bytes.push(...Array(16).fill(1), 101, 124, 138, 142);
  bytes.push(check(bytes));
  const code = 'v2' + Buffer.from(bytes).toString('base64url');
  const query = 'visit=' + code.slice(0, 250) + '&grove=' + code.slice(250);
  const bits = Array(42).fill(1);
  bits.push(check([...bytes, ...bits]));
  const extended = query + '&cultivars=' + Buffer.from(bits).toString('base64url');
  // The Shell only checks URL chunk boundaries. The recipient checks the
  // embedded layout and checksum against its decoded orchard.
  const suffix = (base: string, n: number) => {
    const body = [1, n];
    for (let i = 0; i < n; i++) {
      const x = (i % 40) + 3;
      body.push(2, x >> 2, (x & 3) * 64 + 27 + 2 * Math.floor(i / 40));
    }
    body.push(check([...Buffer.from(base), ...body]));
    const value = Buffer.from(body).toString('base64url');
    return value
      .match(/.{1,244}/g)!
      .map((chunk, i) => '&yard' + (i ? i + 1 : '') + '=' + chunk)
      .join('');
  };
  const yard = suffix(code + '~' + Buffer.from(bits).toString('base64url'), 240);
  const snapshots = [query, extended, query + suffix(code, 1), extended + yard];
  const brokenYards = [
    extended + yard + 'AAAA',
    extended + yard + '&yard=AAAAAAAA',
    query + '&yard=AAAA',
    query + '&yard2=AAAAAAAA',
    query + '&yard=AAAAAAAA&yard2=AAAA',
    query + '&yard=' + 'A'.repeat(244) + '&yard3=AAAA',
    query + '&yard=ABCDEF.G',
    'visit=v1000035s' + '000'.repeat(7) + yard,
  ];
  return { query, extended, snapshots, brokenYards };
}
