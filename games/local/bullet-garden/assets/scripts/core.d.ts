declare module '*generated/core.js' {
  export const LESSONS: string[];
  export class GardenLesson {
    constructor(index: number, demonstrate: boolean);
    index: number;
    state: any;
    mode: string;
    kind: string;
    active: boolean;
    acted: boolean;
    move: { x: number; y: number };
    target: { x: number; y: number };
    restart(demonstrate: boolean): void;
    act(point?: { x: number; y: number }): boolean;
    tick(dt: number, move: { x: number; y: number }): void;
    summary(): unknown;
  }
  export const LEVELS: Record<string, any>;
  export const LEVEL_ORDER: string[];
  export const BOONS: Record<string, any>;
  export const SKILLS: Record<string, any>;
  export const WEATHER: Record<string, any>;
  export const ENEMIES: Record<string, any>;
  export const UPGRADES: any[];
  export const PERMANENT_UPGRADES: any[];
  export const WEAPONS: any[];
  export const SAVE_KEY: string;
  export const HERO_FRAMES: number[][];
  export function gardenCamera(bounds: any, battle: any): { x: number; y: number; zoom: number };
  export function createHeroMotion(state: any): any;
  export function advanceHeroMotion(motion: any, state: any): any;
  export function createProfile(value?: unknown): any;
  export function levelFromXp(xp: number): { level: number; earned: number; required: number };
  export function isLevelUnlocked(profile: any, id: string): boolean;
  export function upgradeCost(profile: any, id: string): number | null;
  export function purchaseUpgrade(profile: any, id: string): { ok: boolean };
  export function dash(state: any, direction: any): boolean;
  export function castSkill(state: any, target: any, index: number): boolean;
  export function skillTarget(state: any, target: any, index: number): any;
  export function getRunLevel(state: any): any;
  export function createPlatformAdProvider(options: any): any;
  export function creatorRewards(port: unknown): { readonly available: boolean; show(request: unknown): Promise<{ status: string }> };
  export const GOOD: Record<string, any>,
    GOODS: any[],
    GROUPS: Record<string, string>,
    DEFAULTS: Record<string, string>,
    NAMES: string[][];
  export const PRIZES: number[], SPIN_PRICE: number, TRAINERS: string[], COURSES: string[];
  export function nickname(journal: any): string;
  export function refresh(journal: any): void;
  export function dayIndex(): number;
  export function dayLabel(index: number): string;
  export function readTicket(code: string): { level: string; seed: number; kills: number } | null;
  export function courseForDay(day: number): any;
  export type GardenTask = {
    id: string;
    name: string;
    scope: 'day' | 'week' | 'all';
    icon: string;
    prize: number;
    goal: number;
    value: number;
    claimed: boolean;
    available: boolean;
  };
  export function tasks(p: any): GardenTask[];
  export function claim(p: any, id: string): number | false;
  export function equip(p: any, id: string): boolean;
  export function purchaseGood(p: any, id: string): boolean;
  export function spin(p: any, request: any): any;
  export class GardenSession {
    constructor(options?: any);
    profile: any;
    contest: any;
    challenge(mode: string, level: string, tier: number, ticket?: string): void;
    handoff(): void;
    state: any;
    screen: string;
    result: any;
    pending: any;
    used: any;
    adStatus: string;
    hidden: boolean;
    begin(id: string, options?: any): boolean;
    tick(dt: number, input: any): void;
    upgrade(id: string): boolean;
    cancelAd(): void;
    pause(): void;
    resume(): void;
    suspend(options?: { nativeAdTransition: boolean }): void;
    show(): void;
    home(): void;
    finish(): boolean;
    eligible(kind: string): boolean;
    reward(kind: string): Promise<any>;
    dispose(): void;
  }
}
