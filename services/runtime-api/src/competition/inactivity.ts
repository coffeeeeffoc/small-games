import { sql } from 'drizzle-orm';
import type { openDatabase } from '@coffeeeeffoc/service-kit';
import type { Room, Rule } from './types.js';

// Default for existing and new games. A shorter match or reconnect window still wins.
export const gameIdleMs = 5 * 60_000;

export function waitingDeadline(room: Room) {
  if (room.status !== 'waiting') return room.deadline;
  // Older builds stored MAX_SAFE_INTEGER. Only a valid seat or spectator
  // heartbeat counts. Reading the lobby or a stale tab must not renew a room.
  let last = room.lastActivityAt ?? room.createdAt;
  for (const member of room.players)
    if (!member.takenOver && !member.left && member.seenAt !== undefined)
      last = Math.max(last, member.seenAt);
  for (const id of room.spectators ?? [])
    last = Math.max(last, room.spectatorSeenAt?.[id] ?? room.createdAt);
  // A quick-match ticket is absolute, including its 90-second queue timeout.
  return room.quickMatch || room.deadline < room.createdAt + gameIdleMs
    ? Math.min(room.deadline, last + gameIdleMs)
    : last + gameIdleMs;
}

export function expireWaiting(room: Room, at: number) {
  if (room.status !== 'waiting') return false;
  room.deadline = waitingDeadline(room);
  if (room.deadline > at) return false;
  room.status = 'expired';
  return true;
}

type DB = ReturnType<typeof openDatabase>['db'];

// Only rooms without their own stricter seat clock use the sliding play limit.
// The HUD's deadline is always the natural end, not the disconnection cutoff.
export function roomExpiry(room: Room) {
  if (room.status === 'playing' && room.lastActivityAt !== undefined)
    return Math.min(room.deadline, room.lastActivityAt + gameIdleMs);
  return room.deadline;
}

export function touchRoom(room: Room, rule: Rule, at: number) {
  if (rule.lobby) return;
  if (room.status === 'waiting' && !room.quickMatch) {
    room.lastActivityAt = at;
    room.deadline = at + gameIdleMs;
  } else if (room.status === 'playing' && !rule.turnClock) {
    room.lastActivityAt = at;
  }
}

export async function expireRoom(tx: Pick<DB, 'execute'>, room: Room, rule: Rule, at: number) {
  if (room.status === 'expired' || expireWaiting(room, at)) return true;
  if (room.status !== 'playing' || rule.lobby || rule.turnClock || room.startedAt === undefined)
    return false;
  if (room.lastActivityAt === undefined) {
    // Legacy rooms stored only confirmed actions, not membership heartbeats.
    const [row] = await tx.execute(
      sql`select max(created_at) as last from runtime.competition_actions where room_code=${room.code}`,
    );
    room.lastActivityAt = Math.max(room.startedAt, Number(row?.last ?? 0));
  }
  const due = roomExpiry(room);
  if (due >= room.deadline || due > at) return false;
  room.status = 'expired';
  room.deadline = due;
  return true;
}

// No game simulation or asset writes here. Lobby games and turn timers retain
// their own shorter, rule-specific settlement / handover paths.
export async function sweepIdleRooms(db: DB, rules: Map<string, Rule>, at: number) {
  const versions = Object.fromEntries(
    [...rules.values()]
      .filter((rule) => !rule.lobby)
      .map((rule) => [
        rule.id,
        rule.previous ? [rule.version, rule.previous.version] : [rule.version],
      ]),
  );
  const clocks = [...rules.values()].filter((rule) => rule.turnClock).map((rule) => rule.id);
  await db.transaction(async (tx) => {
    const rows = await tx.execute(sql`select data from runtime.competition_rooms
      where (${JSON.stringify(versions)}::jsonb->(data->>'game')) ? (data->>'version')
      and ((data->>'status'='waiting' and
        (expires_at<=${at} or (not (data ? 'lastActivityAt') and (data->>'createdAt')::bigint<=${at - gameIdleMs})))
        or (data->>'status'='playing' and not (${JSON.stringify(clocks)}::jsonb ? (data->>'game'))
          and coalesce((data->>'lastActivityAt')::bigint,(data->>'startedAt')::bigint)<=${at - gameIdleMs}
          and coalesce((data->>'lastActivityAt')::bigint,(data->>'startedAt')::bigint)+${gameIdleMs}<(data->>'deadline')::bigint))
      order by expires_at, code limit 32 for update skip locked`);
    for (const row of rows) {
      const room = row.data as Room;
      const current = rules.get(room.game);
      const rule = current?.version === room.version ? current : current?.previous;
      if (!rule || rule.version !== room.version) continue;
      await expireRoom(tx, room, rule, at);
      await tx.execute(sql`update runtime.competition_rooms set data=${JSON.stringify(room)}::jsonb,
        expires_at=${roomExpiry(room)} where code=${room.code}`);
    }
  });
}
