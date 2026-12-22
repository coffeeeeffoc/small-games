import type { Room, Rule } from './types.js';

type TurnClock = NonNullable<Rule['turnClock']>;

// Called with the room row locked. Resolve the *previous* lease before
// accepting a heartbeat, including on the first request after device sleep.
export function syncTurnClock(room: Room, clock: TurnClock, at: number, heartbeat?: string) {
  if (room.status !== 'playing') return false;
  const started = room.startedAt!;
  const state = room.players[0]!.state;
  const turnEnd = started + clock.expires(state);
  const offlineEnds = room.players.map((p) => (p.seenAt ?? started) + clock.graceMs);
  const earliest = Math.min(...offlineEnds);
  if (at >= Math.min(earliest, turnEnd)) {
    const lost =
      earliest < turnEnd ? offlineEnds.flatMap((t, i) => (t === earliest ? [i] : [])) : undefined;
    clock.expire(state, lost);
    delete room.wakeAt;
    return true;
  }
  room.wakeAt = turnEnd;
  for (const player of room.players) {
    if (player.id === heartbeat) player.seenAt = Math.max(started, at);
    const seen = player.seenAt ?? started;
    player.disconnected = at - seen >= clock.warnMs;
    const until = seen + clock.graceMs;
    room.wakeAt = Math.min(room.wakeAt, until);
    if (player.disconnected) player.reconnectUntil = Math.min(turnEnd, until);
    else delete player.reconnectUntil;
  }
  return false;
}
