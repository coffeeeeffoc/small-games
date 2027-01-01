export type BoardDefinition = {
  id: string;
  title: string;
  description: string;
  guestAllowed: boolean;
  scoreUnit: string;
  secondaryUnit: 'milliseconds' | 'steps';
};
export type Frame = { ticks: number; input: Record<string, unknown> };
export type RankedResult = {
  participated?: boolean;
  cleared?: boolean;
  fastestEligible?: boolean;
  assisted?: boolean;
  complete: boolean;
  eligible: boolean;
  score: number;
  secondary: number;
};
export type RankedRule = {
  previous?: RankedRule;
  progression?: import('./night-assets.js').ProgressionRules;
  configure?(state: unknown, snapshot: import('./night-assets.js').BattleLoadout): unknown;
  boardKey?(board: string): string;
  id: string;
  title: string;
  version: string;
  boardVersion?: string;
  boards: readonly BoardDefinition[];
  create(board: string, seed: number, levelId?: string): unknown;
  apply(state: unknown, frames: Frame[]): unknown;
  result(state: unknown): RankedResult;
};
export type Settlement = RankedResult & {
  offline?: boolean;
  firstClear?: boolean;
  fragments?: Record<string, number>;
  coins?: number;
  xp?: number;
  totalCoins?: number;
  totalXp?: number;
  level?: number;
  status?: string;
  accepted: boolean;
  reason: string | null;
  runId: string;
  points?: number;
  totalPoints?: number;
  clears?: number;
  wins?: number;
  games?: number;
};
export type RankedRun = {
  loadout?: import('./night-assets.js').BattleLoadout;
  loadoutStarted?: boolean;
  /** Played while the service was unreachable: no wall-clock pacing, never a fastest time. */
  offline?: boolean;
  killEpoch?: number;
  kind: 'ranked-run-v1';
  id: string;
  game: string;
  board: string;
  boardKey: string;
  version: string;
  playerId: string;
  seed: number;
  levelId?: string;
  seq: number;
  ticks: number;
  state: unknown;
  createdAt: number;
  /** Last newly accepted input on the server clock. Reads and retries never renew a run. */
  lastActionAt?: number;
  expiresAt: number;
  status: 'active' | 'finished';
  settlement?: Settlement;
};
export type RunView = {
  stats?: Record<string, unknown>;
  loadout?: import('./night-assets.js').BattleLoadout;
  id: string;
  game: string;
  board: string;
  version: string;
  seed: number;
  levelId?: string;
  seq: number;
  status: RankedRun['status'];
  stepHz: 120;
  expiresAt: number;
};
export type Receipt = { hash: string; response: RunView };
export type RunTransaction = {
  idle?(): Promise<boolean>;
  consumeLoadout?(): Promise<void>;
  releaseLoadout?(): Promise<void>;
  reward?(result: Settlement): Promise<void>;
  assertControl?(): void | Promise<void>;
  run: RankedRun;
  receipt(seq: number): Promise<Receipt | undefined>;
  saveReceipt(seq: number, receipt: Receipt): Promise<void>;
  record(result: Settlement): Promise<void>;
};
export type RunRepository = {
  create(
    run: RankedRun,
    auth?: PlayerAuth,
    initialize?: (release?: import('./night-release.js').NightRelease) => Promise<void>,
  ): Promise<RankedRun>;
  mutate<T>(
    id: string,
    change: (tx: RunTransaction) => Promise<T>,
    auth?: PlayerAuth,
    maintenance?: 'idle',
  ): Promise<T>;
};
import type { PlayerAuth } from './auth.js';
