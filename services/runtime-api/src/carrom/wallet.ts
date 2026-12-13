import { randomInt } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  carromAnnouncementSchema,
  type CarromAnnouncement,
  type openDatabase,
} from '@coffeeeeffoc/service-kit';
import { assertResourceAuth, playerIdOf, type PlayerAuth } from '../competition/auth.js';
import { assertGameControl, gamePolicy, type CompetitionControl } from '../competition/control.js';
import { CompetitionError } from '../competition/types.js';

type Database = ReturnType<typeof openDatabase>['db'];
type Tx = Parameters<Parameters<Database['transaction']>[0]>[0];
type Wallet = {
  balance: number;
  games: number;
  owned: string[];
  equipped: Record<string, string>;
  expires: Record<string, number>;
  receipts: string[];
  lastSign: string;
  lastDraw: string;
  lastPrize?: { index: number; id: string; coins: number };
};
const rules = import(
  new URL('../../../../games/local/carrom-club/src/club-wallet.mjs', import.meta.url).href
);
const mutation = z
  .object({
    requestId: z.uuid(),
    action: z.enum(['buy', 'purchase', 'equip', 'unequip', 'sign', 'draw', 'drawPaid', 'claim']),
    id: z.string().max(48).default(''),
  })
  .strict();

async function lockedWallet(tx: Tx, id: string): Promise<Wallet> {
  await tx.execute(sql`insert into runtime.carrom_wallets values(${id},${JSON.stringify((await rules).newWallet())}::jsonb)
    on conflict do nothing`);
  const [row] = await tx.execute(
    sql`select wallet from runtime.carrom_wallets where player_id=${id} for update`,
  );
  return row!.wallet as Wallet;
}
async function save(tx: Tx, id: string, value: Wallet) {
  await tx.execute(
    sql`update runtime.carrom_wallets set wallet=${JSON.stringify(value)}::jsonb where player_id=${id}`,
  );
}
export async function creditClubGame(tx: Tx, playerId: string, receipt: string) {
  const wallet = await lockedWallet(tx, playerId);
  const rows = await tx.execute(sql`insert into runtime.carrom_wallet_receipts values(
    ${playerId},${receipt},'finish','10') on conflict do nothing returning receipt`);
  if (!rows.length) return;
  wallet.balance += 10;
  wallet.games++;
  await save(tx, playerId, wallet);
}
export async function assertCarromSticker(tx: Tx, playerId: string, at: number) {
  const [row] = await tx.execute(
    sql`select wallet from runtime.carrom_wallets where player_id=${playerId} for share`,
  );
  if (!row || !(await rules).ownsGood(row.wallet, 'tea-stickers', at))
    throw new CompetitionError('STICKER_EXPIRED', 403);
}
export function bulletinCoins(item: CarromAnnouncement, at: number) {
  const parsed = carromAnnouncementSchema.safeParse(item);
  if (!parsed.success) return 0;
  const { enabled, startsAt, endsAt, compensation } = parsed.data;
  if (!enabled || at < startsAt || at >= (endsAt ?? Infinity) || !compensation) return 0;
  return at < compensation.claimUntil ? compensation.coins : 0;
}
async function claimBulletin(tx: Tx, wallet: Wallet, id: string, at: number) {
  const receipt = 'bulletin:' + id;
  if (wallet.receipts.includes(receipt)) return '这份补偿已领取';
  const [row] = await tx.execute(sql`select announcements from carrom_operations.published`);
  const item = ((row?.announcements ?? []) as CarromAnnouncement[]).find((a) => a.id === id);
  const coins = item && bulletinCoins(item, at);
  if (!coins) return '补偿未开放或已结束';
  wallet.receipts.push(receipt);
  wallet.balance += coins;
  return '补偿到账 · +' + coins + ' 金币';
}
export function createCarromWallet(db: Database, now: () => number, control?: CompetitionControl) {
  return (auth: PlayerAuth, input?: unknown) =>
    db.transaction(async (tx) => {
      const policy = await gamePolicy(control, tx, 'carrom-club');
      assertGameControl(policy, policy?.killEpoch, true);
      const at = now();
      await assertResourceAuth(tx, auth, 'carrom-club', at);
      const id = playerIdOf(auth),
        wallet = await lockedWallet(tx, id);
      if (input === undefined) return { wallet, serverNow: at };
      const cmd = mutation.parse(input);
      const { GOODS, transact } = await rules;
      if (
        ['sign', 'draw', 'drawPaid'].includes(cmd.action)
          ? !!cmd.id
          : cmd.action === 'claim'
            ? !cmd.id
            : !GOODS.some((g: { id: string }) => g.id === cmd.id)
      )
        throw new CompetitionError('INVALID_ITEM', 422);
      const key = JSON.stringify([cmd.action, cmd.id]);
      const [old] = await tx.execute(sql`select operation,result from runtime.carrom_wallet_receipts
      where player_id=${id} and receipt=${cmd.requestId}`);
      if (old) {
        if (old.operation !== key) throw new CompetitionError('SEQUENCE_CONFLICT');
        // A newer spin on another device may have changed wallet.lastPrize.
        const result = String(old.result);
        if (result.startsWith('{"message":')) {
          const { message, prize } = JSON.parse(result);
          return { wallet, message, prize, serverNow: at };
        }
        return { wallet, message: result, serverNow: at };
      }
      const previousPrize = wallet.lastPrize;
      // Calendar rewards use Shanghai midnight in every deployment.
      const day = new Date(at + 8 * 3600000).toISOString().slice(0, 10);
      const message: string =
        cmd.action === 'claim'
          ? await claimBulletin(tx, wallet, cmd.id, at)
          : transact(
              wallet,
              cmd.action,
              cmd.id,
              day,
              () => randomInt(0x100000000) / 0x100000000,
              at,
            );
      await save(tx, id, wallet);
      const prize = previousPrize !== wallet.lastPrize ? wallet.lastPrize : undefined;
      const receipt = prize ? JSON.stringify({ message, prize }) : message;
      await tx.execute(
        sql`insert into runtime.carrom_wallet_receipts values(${id},${cmd.requestId},${key},${receipt})`,
      );
      return { wallet, message, prize, serverNow: at };
    });
}
