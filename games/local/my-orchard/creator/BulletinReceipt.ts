export type BulletinReceipt = { id: string; coins: number };
type Ledger = { coins: number; bulletinReceipts: string[]; bulletinPending: string[] };

const player = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const bulletin = /^[A-Za-z0-9][A-Za-z0-9._-]{0,47}$/;
const maxReceipts = 10_000;
const maxPending = 50;

export function receiptKey(me: string, id: string) {
  return typeof me === 'string' && typeof id === 'string' && player.test(me) && bulletin.test(id)
    ? `${me.toLowerCase()}:${id}`
    : '';
}

export function validBulletinLedger(receipts: unknown, pending: unknown) {
  const keys = (value: unknown, limit: number): value is string[] =>
    Array.isArray(value) &&
    value.length <= limit &&
    new Set(value).size === value.length &&
    value.every((key) => {
      if (typeof key !== 'string') return false;
      const [me, id, extra] = key.split(':');
      return extra === undefined && receiptKey(me, id) === key;
    });
  return (
    keys(receipts, maxReceipts) &&
    keys(pending, maxPending) &&
    pending.every((key) => !receipts.includes(key))
  );
}

export function validBulletinReceipt(value: unknown): value is BulletinReceipt {
  const r = value as BulletinReceipt;
  return (
    !!r &&
    typeof r.id === 'string' &&
    bulletin.test(r.id) &&
    Number.isSafeInteger(r.coins) &&
    r.coins > 0 &&
    r.coins <= 1_000_000
  );
}

// Persist the intent before calling the server. Even after a lost response or
// an expired announcement the same player can retrieve their original receipt.
export function startBulletinClaim(save: Ledger, me: string, id: string) {
  const key = receiptKey(me, id);
  if (!key || save.bulletinReceipts.includes(key) || save.bulletinReceipts.length >= maxReceipts)
    return false;
  if (save.bulletinPending.includes(key)) return true;
  if (save.bulletinPending.length >= maxPending) return false;
  save.bulletinPending.push(key);
  return true;
}

export function clearBulletinPending(save: Ledger, me: string, id: string) {
  const key = receiptKey(me, id);
  save.bulletinPending = save.bulletinPending.filter((item) => item !== key);
}

export function applyBulletinReceipt(save: Ledger, me: string, receipt: BulletinReceipt) {
  if (!validBulletinReceipt(receipt)) return false;
  const key = receiptKey(me, receipt.id);
  if (
    !key ||
    save.bulletinReceipts.includes(key) ||
    !save.bulletinPending.includes(key) ||
    save.bulletinReceipts.length >= maxReceipts ||
    !Number.isSafeInteger(save.coins) ||
    save.coins < 0 ||
    save.coins + receipt.coins > 1e9
  )
    return false;
  save.coins += receipt.coins;
  save.bulletinReceipts.push(key);
  clearBulletinPending(save, me, receipt.id);
  return true;
}
