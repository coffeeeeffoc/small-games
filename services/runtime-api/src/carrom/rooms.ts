import { createHash, randomInt, timingSafeEqual } from 'node:crypto';
import type { Engine, Input, Level, Repository, Room } from './types.js';
import { assertGameScope, playerIdOf, type PlayerAuth } from '../competition/auth.js';
import {
  carromDeadline,
  classicProtocol,
  createRoomSetup,
  passwordKey,
  reject,
  roomMs,
} from './room-setup.js';

export const offlineMs = 15_000;
const hostGraceMs = 45_000;
const turnMs = 45_000;
export function createCarromRooms(
  repository: Repository,
  engine: Engine,
  levels: Level[],
  now = Date.now,
) {
  const { create, newRoom, settings, memberName, resetSeries, view } = createRoomSetup(
    repository,
    engine,
    levels,
    now,
  );
  function settle(room: Room) {
    if (room.state?.phase !== 'over' || room.settledRound === room.round) return;
    room.status = 'finished';
    room.settledRound = room.round;
    for (const result of room.state.ranking ?? []) {
      const total = room.series.find((p) => p.playerId === result.playerId);
      if (!total) continue;
      total.points += result.points;
      if (result.rank === 1) total.wins++;
    }
  }
  function advance(room: Room) {
    const host = room.players.find((p) => p.id === room.hostId);
    if (host && now() - host.lastSeen >= hostGraceMs) {
      const replacement = room.players.find((p) => now() - p.lastSeen < offlineMs);
      if (replacement && replacement.id !== room.hostId) {
        room.hostId = replacement.id;
        room.reason = 'host-transferred';
        room.revision++;
      }
    }
    if (room.status === 'playing' && room.state && now() >= room.turnDeadline) {
      room.state = engine.skipMultiplayerTurn(room.state);
      room.turnDeadline = now() + turnMs;
      room.lastShot = null;
      room.reason = 'turn-timeout';
      room.revision++;
      settle(room);
    }
  }
  function start(room: Room, automatic: boolean) {
    if (room.status !== 'waiting') reject('MATCH_STARTED');
    const count = room.players.length;
    if (
      count < 2 ||
      (['doubles', 'classic-doubles'].includes(room.settings.mode) && count !== 4) ||
      (['singles', 'classic', 'hikone'].includes(room.settings.mode) && count !== 2)
    )
      reject('PLAYER_COUNT');
    if (room.players.some((p) => (!automatic && !p.ready) || now() - p.lastSeen >= offlineMs))
      reject('NOT_READY');
    if (
      room.settings.levelId &&
      !levels.find((l) => l.id === room.settings.levelId)?.playerCounts.includes(count)
    )
      reject('INVALID_LEVEL');
    room.round++;
    room.state = engine.createMultiplayerMatch({
      ...room.settings,
      legacyGeometry:
        classicProtocol(room.settings.mode) && room.players.some((p) => (p.rulesRevision ?? 1) < 2),
      players: room.players.map(({ id, name }) => ({ id, name })),
      round: room.round,
      seed: randomInt(0x7fffffff),
      firstPlayer: (room.round - 1) % count,
    });
    room.status = 'playing';
    room.lastShot = null;
    room.reason = undefined;
    room.turnDeadline = now() + turnMs;
    room.deadline = now() + roomMs;
  }
  async function action(
    auth: PlayerAuth,
    code: string | null,
    operation: string,
    input: Input = {},
  ) {
    assertGameScope(auth, 'carrom-club');
    if (code === null && operation !== 'join') reject('INVALID_INPUT', 422);
    const playerId = playerIdOf(auth);
    const profile = operation === 'join' ? await memberName(playerId) : undefined;
    const key = code && input.password ? await passwordKey(input.password, code) : null;
    return repository.mutate(
      code,
      (room) => {
        if (room.game !== 'carrom-club') reject('WRONG_GAME');
        let member = room.players.find((p) => p.id === playerId);
        if (!member && operation === 'leave') return { left: true };
        if (!member && operation !== 'join') reject('NOT_A_MEMBER', 403);
        const rulesRevision = input.rulesRevision ?? 1;
        // Check before replaying an already accepted shot or returning a finished board.
        // Legacy-named modes can still use new pocket geometry when all seats support it.
        const modernBoard = room.state?.pocketRadius != null && !room.state.legacyGeometry;
        if (
          operation !== 'leave' &&
          (room.version !== engine.multiplayerVersion ||
            (rulesRevision < 2 && (!classicProtocol(room.settings.mode) || modernBoard)))
        )
          reject('RULE_VERSION_CHANGED');
        if (operation === 'get' && room.status === 'finished') return view(room, playerId);
        if (operation !== 'leave' && (room.status === 'expired' || now() >= carromDeadline(room))) {
          if (operation !== 'get') reject('MATCH_CLOSED');
          if (room.status !== 'expired') {
            room.deadline = carromDeadline(room);
            room.status = 'expired';
            room.reason = 'room-expired';
            room.revision++;
          }
          return view(room, playerId);
        }
        if (
          operation === 'shoot' &&
          member &&
          input.seq === member.seq &&
          member.lastHash ===
            createHash('sha256')
              .update(
                JSON.stringify({
                  round: input.round,
                  expectedTurnNumber: input.expectedTurnNumber,
                  shot: input.shot,
                }),
              )
              .digest('hex')
        )
          return view(room, playerId);
        // A returning host receives their heartbeat only after stale ownership is resolved.
        // Leaving is always available and cannot run timeouts, settlement or host progression first.
        if (operation !== 'leave') advance(room);
        if (!member && operation === 'join') {
          if (room.status !== 'waiting') reject('MATCH_STARTED');
          if (room.players.length >= room.settings.maxPlayers) reject('ROOM_FULL');
          if (room.quickMatch && code !== null) reject('INVITATION_NOT_FOUND', 404);
          if (room.passwordHash) {
            if (!key) reject('PASSWORD_REQUIRED', 403);
            if (!timingSafeEqual(key, Buffer.from(room.passwordHash, 'hex')))
              reject('INVALID_PASSWORD', 403);
          }
          member = {
            id: playerId,
            ...(code === null ? { matched: true } : {}),
            ...profile!,
            ready: false,
            seq: 0,
            lastSeen: now(),
            rulesRevision: input.rulesRevision ?? 1,
          };
          room.players.push(member);
          room.players.forEach((p) => {
            p.ready = false;
          });
          room.revision++;
          resetSeries(room);
          room.readyRevision = room.revision;
          if (room.quickMatch) start(room, true);
        }
        if (!member) reject('NOT_A_MEMBER', 403);
        // A player may resume from a different build while waiting. Choose the next
        // board using the build that is actually present at each seat.
        if (room.status === 'waiting' && operation !== 'leave')
          member.rulesRevision = rulesRevision;
        if (operation !== 'leave') {
          member.lastSeen = now();
          if (room.status === 'waiting' || room.status === 'playing')
            room.deadline = member.lastSeen + roomMs;
        }
        if (operation === 'get' || operation === 'join') return view(room, playerId);
        if (operation === 'leave') {
          if (room.status === 'playing') {
            room.status = 'abandoned';
            room.reason = 'player-left';
          }
          room.players = room.players.filter((p) => p.id !== playerId);
          if (room.hostId === playerId) room.hostId = room.players[0]?.id ?? '';
          room.players.forEach((p) => {
            p.ready = false;
          });
          if (room.status === 'waiting') resetSeries(room);
          if (!room.players.length) room.status = 'abandoned';
          room.revision++;
          room.readyRevision = room.revision;
          return { left: true };
        }
        if (['settings', 'start', 'rematch'].includes(operation) && room.hostId !== playerId)
          reject('HOST_ONLY');
        if (
          ['settings', 'start', 'rematch'].includes(operation) &&
          input.revision !== room.revision
        )
          reject('ROOM_CHANGED');
        if (room.quickMatch && ['ready', 'settings', 'start'].includes(operation))
          reject('INVALID_INPUT', 422);
        if (operation === 'settings') {
          if (room.status !== 'waiting') reject('MATCH_STARTED');
          const next = settings(input.settings);
          if (!classicProtocol(next.mode) && room.players.some((p) => (p.rulesRevision ?? 1) < 2))
            reject('RULE_VERSION_CHANGED');
          if (room.players.length > next.maxPlayers) reject('TOO_MANY_PLAYERS');
          if (next.mode !== room.settings.mode) resetSeries(room);
          room.settings = next;
          room.players.forEach((p) => {
            p.ready = false;
          });
        } else if (operation === 'ready') {
          // Other players can ready concurrently against the same settings/roster.
          if (
            !Number.isInteger(input.revision) ||
            input.revision! < (room.readyRevision ?? room.revision) ||
            input.revision! > room.revision
          )
            reject('ROOM_CHANGED');
          if (room.status !== 'waiting') reject('MATCH_STARTED');
          member.ready = input.ready === true;
        } else if (operation === 'start') {
          start(room, false);
        } else if (operation === 'shoot') {
          const hash = createHash('sha256')
            .update(
              JSON.stringify({
                round: input.round,
                expectedTurnNumber: input.expectedTurnNumber,
                shot: input.shot,
              }),
            )
            .digest('hex');
          if (input.seq === member.seq && hash === member.lastHash) return view(room, playerId);
          if (input.seq !== member.seq + 1) reject('SEQUENCE_CONFLICT');
          if (room.status !== 'playing' || !room.state) reject('MATCH_CLOSED');
          if (input.round !== room.round || input.expectedTurnNumber !== room.state.turnNumber)
            reject('ROOM_CHANGED');
          if (room.state.players[room.state.turn]?.id !== playerId) reject('NOT_YOUR_TURN');
          if (room.lastShot && now() < room.lastShot.startedAt + room.lastShot.durationMs)
            reject('SHOT_MOVING');
          if (!input.shot) reject('INVALID_INPUT', 422);
          try {
            const result = engine.applyMultiplayerShot(room.state, { ...input.shot, playerId });
            room.state = result.state;
            room.lastShot = {
              id: room.revision + 1,
              playerId,
              input: input.shot,
              initialState: result.initialState,
              steps: result.steps,
              durationMs: result.durationMs,
              startedAt: now(),
            };
            room.turnDeadline = now() + result.durationMs + turnMs;
          } catch {
            reject('ILLEGAL_ACTION');
          }
          member.seq = input.seq!;
          member.lastHash = hash;
          room.reason = undefined;
          settle(room);
        } else if (operation === 'rematch') {
          if (!['finished', 'abandoned'].includes(room.status)) reject('MATCH_NOT_FINISHED');
          delete room.quickMatch;
          room.status = 'waiting';
          room.state = null;
          room.lastShot = null;
          room.players.forEach((p) => {
            p.ready = false;
          });
          if (room.series.length !== room.players.length) resetSeries(room);
          if (room.settings.board === 'random') room.settings = settings(room.settings);
          room.deadline = now() + roomMs;
        } else reject('INVALID_INPUT', 422);
        room.revision++;
        if (['settings', 'rematch'].includes(operation)) room.readyRevision = room.revision;
        return view(room, playerId);
      },
      operation,
      input,
      playerId,
      auth,
      code === null
        ? () => {
            const revision = input.rulesRevision ?? 1;
            const room = newRoom(playerId, profile!, revision, {
              mode: revision >= 2 ? 'classic' : 'singles',
            });
            room.quickMatch = true;
            room.players[0]!.matched = true;
            return room;
          }
        : undefined,
    );
  }
  return { create, action };
}
