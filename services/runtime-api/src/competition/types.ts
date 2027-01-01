export type Result = {
  participated?: boolean;
  finished: boolean;
  eligible: boolean;
  score: number;
  secondary: number;
  outcome?: 'win' | 'loss' | 'draw';
};
export type Rule = {
  previous?: Rule;
  rankedVersion?: string;
  progression?: import('./night-assets.js').ProgressionRules;
  configure?(state: unknown, snapshots: import('./night-assets.js').BattleLoadout[]): unknown;
  id: string;
  title: string;
  version: string;
  durationMs: number;
  description?: string;
  duel?: boolean;
  /** Optional shared-clock two-seat games. Expiry is measured from startedAt. */
  pickMatchMode?(): string;
  turnClock?: {
    revealMs: number;
    tutorialMs: number;
    warnMs: number;
    graceMs: number;
    expires(state: unknown): number;
    expire(state: unknown, offlineSeats?: number[]): void;
  };
  lobby?: boolean;
  noTimeLimit?: boolean;
  takeover?(state: unknown, seat: number): unknown;
  /** Shared friend rooms can have more than two seats without entering ranked duels. */
  roomSize?(mode?: string): number;
  unrated?: boolean;
  roles?: readonly string[];
  modes?: readonly { id: string; title: string }[];
  pollMs?: number;
  advance?(state: unknown, elapsedMs: number): unknown;
  /** Return true to close just this lane and let the other rider finish. */
  withdraw?(state: unknown, elapsedMs: number, seat: number): boolean;
  initial(seed: number, mode?: string, firstRole?: string): unknown;
  view(state: unknown, seat?: number): unknown;
  action(state: unknown, action: unknown, elapsedMs: number, seat?: number): unknown;
  result(state: unknown, seat?: number): Result;
  runBoard?(config: Record<string, unknown>): string;
  verifyRun?(config: Record<string, unknown>, input: unknown): { board: string; elapsedMs: number };
};
export type Member = {
  buildId?: string;
  id: string;
  role?: string;
  ready: boolean;
  seq: number;
  state: unknown;
  result?: Result;
  before?: unknown;
  leaseId?: string;
  previousLeaseId?: string;
  seenAt?: number;
  disconnected?: boolean;
  reconnectUntil?: number;
  takenOver?: boolean;
  left?: boolean;
  settlement?: {
    coins?: number;
    xp?: number;
    totalCoins?: number;
    totalXp?: number;
    level?: number;
    status?: string;
    points: number;
    totalPoints: number;
    wins: number;
    games: number;
    outcome: 'win' | 'loss' | 'draw';
    reason: string;
    durationMs?: number;
    rewardReason?: string;
  };
};
export type Room = {
  loadoutBattle?: string;
  loadouts?: import('./night-assets.js').BattleLoadout[];
  id?: string;
  killEpoch?: number;
  code: string;
  game: string;
  version: string;
  status: 'waiting' | 'playing' | 'finished' | 'abandoned' | 'expired';
  seed: number;
  mode?: string;
  initiative?: string;
  firstRole?: string;
  players: Member[];
  createdAt: number;
  startedAt?: number;
  lastActivityAt?: number;
  wakeAt?: number;
  deadline: number;
  results?: unknown;
  rematch?: string;
  quickMatch?: boolean;
  previousRoom?: string;
  rematchMembers?: string[];
  visibility?: 'public' | 'private';
  passwordSalt?: string;
  passwordHash?: string;
  spectators?: string[];
  spectatorSeenAt?: Record<string, number>;
  settledAt?: number;
};
export class CompetitionError extends Error {
  constructor(
    public code: string,
    public status = 409,
  ) {
    super(code);
  }
}
