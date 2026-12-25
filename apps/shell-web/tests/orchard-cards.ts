// Recreate both wire formats without a dependency on the standalone game runtime.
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
  return { query, extended };
}
