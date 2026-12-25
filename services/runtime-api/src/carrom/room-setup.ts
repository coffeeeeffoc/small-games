import { gameIdleMs, roomExpiry, waitingDeadline } from '../competition/inactivity.js';
import type { Room as CompetitionRoom } from '../competition/types.js';
import { carromModes } from './types.js';
import { publicCarromRoom } from './view.js';
import { randomBytes, randomInt, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { CompetitionError } from '../competition/types.js';
import type { Engine, Level, Repository, Room, Settings } from './types.js';
import { assertGameScope, playerIdOf, type PlayerAuth } from '../competition/auth.js';

export const classicProtocol = (mode: Settings['mode']) =>
  ['singles', 'doubles', 'colors'].includes(mode);
const deriveKey = promisify(scrypt);
// The random, immutable room code salts each key. Derive before taking a row lock.
export async function passwordKey(password: string, code: string) {
  return (await deriveKey(password, 'carrom:' + code, 32)) as Buffer;
}
export const roomMs = gameIdleMs;
export function carromDeadline(room: Room) {
  if (room.status !== 'waiting' && room.status !== 'playing') return room.deadline;
  return Math.min(room.deadline, Math.max(0, ...room.players.map((p) => p.lastSeen)) + roomMs);
}
export function clubRoomClosed(room: Room | CompetitionRoom, at: number) {
  if (room.status === 'expired') return true;
  if ('settings' in room) return carromDeadline(room) <= at;
  return (room.status === 'waiting' ? waitingDeadline(room) : roomExpiry(room)) <= at;
}

export function reject(code: string, status = 409): never {
  throw new CompetitionError(code, status);
}

export function createRoomSetup(
  repository: Repository,
  engine: Engine,
  levels: Level[],
  now = Date.now,
) {
  async function memberName(playerId: string) {
    const profile = await repository.name(playerId);
    return typeof profile === 'string' ? { name: profile } : profile;
  }
  function settings(input: Partial<Settings> = {}): Settings {
    const mode = input.mode ?? 'colors';
    const board = input.board ?? 'ordinary';
    if (!carromModes.includes(mode) || !['ordinary', 'level', 'random'].includes(board))
      reject('INVALID_MODE', 422);
    if (!['colors', 'polarity'].includes(mode) && board !== 'ordinary')
      reject('CLASSIC_BOARD_ONLY', 422);
    const maxPlayers = ['singles', 'classic', 'hikone'].includes(mode)
      ? 2
      : ['doubles', 'classic-doubles'].includes(mode)
        ? 4
        : (input.maxPlayers ?? 4);
    if (![2, 3, 4].includes(maxPlayers)) reject('INVALID_INPUT', 422);
    let levelId = board === 'ordinary' ? null : (input.levelId ?? null);
    if (board === 'random') levelId = levels[randomInt(levels.length)]!.id;
    if (
      board !== 'ordinary' &&
      !levels.some((level) => level.id === levelId && level.playerCounts.includes(maxPlayers))
    )
      reject('INVALID_LEVEL', 422);
    return { mode, board, levelId, maxPlayers };
  }
  function resetSeries(room: Room) {
    room.series = room.players.map((p) => ({ playerId: p.id, points: 0, wins: 0 }));
    // A room keeps a monotonic match number even when its series or roster changes.
    // Delayed unaccepted shots from an earlier match must never become valid again.
    room.settledRound = 0;
    room.reason = 'series-reset';
  }
  const view = (room: Room, playerId: string) => publicCarromRoom(room, playerId, now());
  function newRoom(
    playerId: string,
    profile: Awaited<ReturnType<typeof memberName>>,
    rulesRevision: number,
    options: Partial<Settings>,
  ) {
    const selected = settings(options);
    if (!classicProtocol(selected.mode) && rulesRevision < 2) reject('RULE_VERSION_CHANGED');
    const room: Room = {
      code: randomBytes(6).toString('hex').toUpperCase(),
      game: 'carrom-club',
      version: engine.multiplayerVersion,
      hostId: playerId,
      status: 'waiting',
      players: [
        {
          id: playerId,
          rulesRevision,
          ...profile,
          ready: false,
          seq: 0,
          lastSeen: now(),
        },
      ],
      settings: selected,
      revision: 1,
      readyRevision: 1,
      round: 0,
      deadline: now() + roomMs,
      turnDeadline: 0,
      state: null,
      lastShot: null,
      series: [],
      settledRound: 0,
    };
    resetSeries(room);
    return room;
  }
  async function create(
    auth: PlayerAuth,
    options: Partial<Settings> & { password?: string; inviteOnly?: boolean } = {},
    rulesRevision = 1,
  ) {
    assertGameScope(auth, 'carrom-club');
    const playerId = playerIdOf(auth);
    const room = newRoom(playerId, await memberName(playerId), rulesRevision, options);
    if (options.inviteOnly) room.inviteOnly = true;
    if (options.password)
      room.passwordHash = (await passwordKey(options.password, room.code)).toString('hex');
    await repository.create(room, auth);
    return view(room, playerId);
  }
  return { create, newRoom, settings, memberName, resetSeries, view };
}
