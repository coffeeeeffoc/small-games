import { randomInt } from 'node:crypto';
import { sql } from 'drizzle-orm';
import { z } from 'zod';
import {
  carromAnnouncementSchema,
  type CarromAnnouncement,
  type ClubGame,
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
  lastPlayed?: string;
  lastDraw: string;
  lastVideoDraw?: string;
  lastPrize?: { index: number; id: string; coins: number };
};
const rules = import(
  new URL('../../../../games/local/carrom-club/src/club-wallet.mjs', import.meta.url).href
);
const skyId = 'skybound-odyssey';
const sky = () =>
  import(
    new URL('../../../../games/local/skybound-odyssey/src/progression.mjs', import.meta.url).href
  );
const mutation = z
  .object({
    requestId: z.uuid(),
    action: z.enum([
      'buy',
      'purchase',
      'equip',
      'unequip',
      'sign',
      'daily',
      'weekly',
      'draw',
      'drawPaid',
      'drawVideo',
      'claim',
      'task',
      'socket',
      'forge',
      'learn',
      'reset',
      'bonus',
    ]),
    id: z.string().max(48).default(''),
  })
  .strict();

const hasCalendarTasks = (game: ClubGame) =>
  game === 'ashfall-front' ||
  game === 'vibeJam-myself-nullrange' ||
  game === 'chase-thief' ||
  game === 'travel-bund' ||
  game === 'courtyard-chess' ||
  game === 'letters-words2';
async function lockedWallet(tx: Tx, id: string, game: ClubGame): Promise<Wallet> {
  const initial = game === skyId ? (await sky()).freshWallet() : (await rules).newWallet();
  await tx.execute(sql`insert into runtime.carrom_wallets(game,player_id,wallet) values(${game},${id},${JSON.stringify(initial)}::jsonb)
    on conflict do nothing`);
  const [row] = await tx.execute(
    sql`select wallet from runtime.carrom_wallets where game=${game} and player_id=${id} for update`,
  );
  return row!.wallet as Wallet;
}
async function save(tx: Tx, id: string, value: Wallet, game: ClubGame) {
  await tx.execute(
    sql`update runtime.carrom_wallets set wallet=${JSON.stringify(value)}::jsonb where game=${game} and player_id=${id}`,
  );
}
export async function creditClubGame(
  tx: Tx,
  playerId: string,
  receipt: string,
  game: ClubGame = 'carrom-club',
  matchId?: string,
  at = Date.now(),
) {
  const wallet = await lockedWallet(tx, playerId, game);
  // A verified replay advances the tasks, but only the first clear pays.
  if (matchId) {
    const counted =
      await tx.execute(sql`insert into runtime.carrom_wallet_receipts(game,player_id,receipt,operation,result) values(
      ${game},${playerId},${'play:' + matchId},'complete','0') on conflict do nothing returning receipt`);
    if (!counted.length) return;
  }
  const rows =
    await tx.execute(sql`insert into runtime.carrom_wallet_receipts(game,player_id,receipt,operation,result) values(
    ${game},${playerId},${receipt},'finish','10') on conflict do nothing returning receipt`);
  if (!rows.length && !matchId) return;
  if (rows.length) wallet.balance += 10;
  wallet.games++;
  if (game === 'cage-rescue')
    (await rules).countRescueGame(wallet, new Date(at + 8 * 3600000).toISOString().slice(0, 10));
  if (hasCalendarTasks(game)) (await rules).countClubPlay(wallet, at);
  if (game === 'tetracube')
    wallet.lastPlayed = new Date(at + 8 * 3600000).toISOString().slice(0, 10);
  await save(tx, playerId, wallet, game);
}
export async function assertCarromSticker(
  tx: Tx,
  playerId: string,
  at: number,
  game: ClubGame = 'carrom-club',
) {
  const [row] = await tx.execute(
    sql`select wallet from runtime.carrom_wallets where game=${game} and player_id=${playerId} for share`,
  );
  if (
    !row ||
    !(game === skyId
      ? (await sky()).owns(row.wallet, 'tea-stickers', at) &&
        (row.wallet as Wallet).equipped.表情 === 'tea-stickers'
      : (game !== 'cage-rescue' || (row.wallet as Wallet).equipped.表情 === 'tea-stickers') &&
        (await rules).ownsGood(row.wallet, 'tea-stickers', at, (await rules).gameGoods(game)))
  )
    throw new CompetitionError('STICKER_EXPIRED', 403);
}
export function bulletinCoins(item: CarromAnnouncement, at: number) {
  const parsed = carromAnnouncementSchema.safeParse(item);
  if (!parsed.success) return 0;
  const { enabled, startsAt, endsAt, compensation } = parsed.data;
  if (!enabled || at < startsAt || at >= (endsAt ?? Infinity) || !compensation) return 0;
  return at < compensation.claimUntil ? compensation.coins : 0;
}
async function claimBulletin(tx: Tx, wallet: Wallet, id: string, at: number, game: ClubGame) {
  const receipt = 'bulletin:' + id;
  if (wallet.receipts.includes(receipt)) return '这份补偿已领取';
  const [row] = await tx.execute(
    sql`select announcements from carrom_operations.game_published where game=${game}`,
  );
  const item = ((row?.announcements ?? []) as CarromAnnouncement[]).find((a) => a.id === id);
  const coins = item && bulletinCoins(item, at);
  if (!coins) return '补偿未开放或已结束';
  wallet.receipts.push(receipt);
  wallet.balance += coins;
  return '补偿到账 · +' + coins + ' 金币';
}
export function createCarromWallet(
  db: Database,
  now: () => number,
  control?: CompetitionControl,
  game: ClubGame = 'carrom-club',
) {
  return (auth: PlayerAuth, input?: unknown) =>
    db.transaction(async (tx) => {
      const policy = await gamePolicy(control, tx, game);
      assertGameControl(policy, policy?.killEpoch, true);
      const at = now();
      await assertResourceAuth(tx, auth, game, at);
      const id = playerIdOf(auth),
        wallet = await lockedWallet(tx, id, game);
      // An explicit field also tells updated clients this service supports video spins.
      if (game === 'vibeJam-myself-nullrange') wallet.lastVideoDraw ??= '';
      if (game === skyId) (await sky()).refreshPeriods(wallet, at);
      if (input === undefined) return { wallet, serverNow: at };
      const cmd = mutation.parse(input);
      const { gameGoods, transact, CLUB_TASKS, claimTask, claimClubTask } = await rules;
      const goods = game === skyId ? [] : gameGoods(game);
      if (
        game === skyId
          ? !(cmd.action === 'claim'
              ? !!cmd.id
              : cmd.action === 'bonus'
                ? z.uuid().safeParse(cmd.id).success
                : (await sky()).validOrder(cmd.action, cmd.id))
          : ['socket', 'forge', 'learn', 'reset', 'bonus'].includes(cmd.action)
            ? true
            : cmd.action === 'weekly'
              ? game !== 'cage-rescue' || !!cmd.id
              : cmd.action === 'daily'
                ? (game !== 'tetracube' && game !== 'cage-rescue') || !!cmd.id
                : cmd.action === 'drawVideo'
                  ? game !== 'vibeJam-myself-nullrange' || !/^\d{4}-\d{2}-\d{2}$/.test(cmd.id)
                  : ['sign', 'draw', 'drawPaid'].includes(cmd.action)
                    ? !!cmd.id
                    : cmd.action === 'claim'
                      ? !cmd.id
                      : cmd.action === 'task'
                        ? game === 'carrom-club' ||
                          (!(hasCalendarTasks(game) && ['day', 'week'].includes(cmd.id)) &&
                            !CLUB_TASKS.some((task: { id: string }) => task.id === cmd.id))
                        : !goods.some((g: { id: string }) => g.id === cmd.id)
      )
        throw new CompetitionError('INVALID_ITEM', 422);
      const key = JSON.stringify([cmd.action, cmd.id]);
      const [old] = await tx.execute(sql`select operation,result from runtime.carrom_wallet_receipts
      where game=${game} and player_id=${id} and receipt=${cmd.requestId}`);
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
          ? await claimBulletin(tx, wallet, cmd.id, at, game)
          : game === skyId
            ? cmd.action === 'bonus'
              ? await bonus(tx, id, wallet, cmd.id, at)
              : (await sky()).transact(
                  wallet,
                  cmd.action,
                  cmd.id,
                  at,
                  () => randomInt(0x100000000) / 0x100000000,
                )
            : cmd.action === 'task'
              ? hasCalendarTasks(game)
                ? claimClubTask(wallet, cmd.id, at)
                : claimTask(wallet, cmd.id)
              : transact(
                  wallet,
                  cmd.action,
                  cmd.id,
                  day,
                  () => randomInt(0x100000000) / 0x100000000,
                  at,
                  goods,
                );
      await save(tx, id, wallet, game);
      const prize = previousPrize !== wallet.lastPrize ? wallet.lastPrize : undefined;
      const receipt = prize ? JSON.stringify({ message, prize }) : message;
      await tx.execute(
        sql`insert into runtime.carrom_wallet_receipts(game,player_id,receipt,operation,result) values(${game},${id},${cmd.requestId},${key},${receipt})`,
      );
      return { wallet, message, prize, serverNow: at };
    });
}

type SkyWallet = Wallet & { clears: string[] };
type SkyRun = {
  assisted: boolean;
  run: { route: { unlock: string | null }; stats: Record<string, unknown> };
};

// The seed, route, hero and stats are sealed before the first input frame.
export async function configureSkybound(tx: Tx, owner: string, state: unknown) {
  const { assisted, run } = state as SkyRun;
  const wallet = (await lockedWallet(tx, owner, skyId)) as SkyWallet;
  if (run.route.unlock && !wallet.clears.includes(run.route.unlock))
    throw new CompetitionError('LEVEL_LOCKED', 422);
  if (assisted) {
    const stats = (await sky()).attributes(wallet);
    Object.assign(run, { stats, health: stats.health, energy: stats.energy, angel: stats.angel });
  }
}
export async function creditSkybound(
  tx: Tx,
  owner: string,
  id: string,
  state: unknown,
  at: number,
) {
  const wallet = await lockedWallet(tx, owner, skyId);
  const gain = (await sky()).rewardRun(wallet, (state as SkyRun).run, at);
  if (!gain) return null;
  await tx.execute(sql`insert into runtime.carrom_wallet_receipts(game,player_id,receipt,operation,result)
     values(${skyId},${owner},${'run:' + id},'finish',${JSON.stringify({ at, gain })})`);
  await save(tx, owner, wallet, skyId);
  return gain as unknown;
}
async function bonus(tx: Tx, owner: string, wallet: Wallet, id: string, at: number) {
  const [match] = await tx.execute(sql`select result from runtime.carrom_wallet_receipts
    where game=${skyId} and player_id=${owner} and receipt=${'run:' + id} and operation='finish'`);
  const completed = match && (JSON.parse(String(match.result)) as { at: number }).at;
  if (!completed || at - completed > 900000) throw new CompetitionError('REWARD_EXPIRED', 422);
  const claimed =
    await tx.execute(sql`insert into runtime.carrom_wallet_receipts(game,player_id,receipt,operation,result)
    values(${skyId},${owner},${'bonus:' + id},'bonus','1') on conflict do nothing returning receipt`);
  if (!claimed.length) return '本局已领取';
  return (await sky()).grantBonus(wallet, at) as string;
}
