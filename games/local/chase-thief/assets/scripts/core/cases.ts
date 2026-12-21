import type { District } from './route.ts';

export const VERSION = 'harbor-1';
export const RACE_LENGTH = 620;

export type Case = {
  id: string;
  name: string;
  order: number;
  district: District;
  limit: number;
  lead: number;
  pace: number;
  target: number;
  seed: number;
};

// Route geometry, thief lead, departure speed, and optional recovered item quota.
// Six cases per chapter. The fork first appears in the fifth pursuit.
const briefs: [string, number, number, number, number, number][] = [
  ['飞走的船票', 252, 15, 12, 0, 421],
  ['画廊失窃', 290, 21, 13, 6, 7908],
  ['钟楼来信', 318, 24, 13, 0, 1983],
  ['屋檐下的猫', 342, 30, 14, 10, 69],
  ['岔路伏击', 428, 33, 14, 12, 2871],
  ['灯塔快线', 455, 40, 15, 0, 549],
  ['穿堂风', 380, 33, 14, 12, 4738],
  ['追上邮差', 435, 38, 15, 15, 934],
  ['错过的电车', 469, 40, 16, 0, 502],
  ['旧巷双影', 535, 46, 16, 17, 977],
  ['迷路的信鸽', 555, 51, 16, 20, 81],
  ['蓝窗急弯', 580, 56, 17, 0, 968],
  ['橘子大街', 520, 50, 16, 19, 836],
  ['消失的相机', 565, 55, 17, 16, 627],
  ['码头钟声', 615, 60, 17, 22, 201],
  ['落日来客', 690, 64, 18, 28, 310],
  ['海风夜市', 795, 74, 18, 26, 407],
  ['全城追缉', 900, 83, 19, 35, 816],
];
export const CASES: Case[] = briefs.map(([name, limit, lead, pace, target, seed], i) => ({
  id: 'port-' + (i + 1),
  order: i + 1,
  name,
  limit,
  lead,
  pace,
  target,
  seed,
  district: (['old-town', 'alley', 'market'] as const)[Math.floor(i / 6)],
}));
export function caseAt(order: number) {
  const entry = CASES[order - 1];
  if (!entry || entry.order !== order) throw new Error('未知委托');
  return entry;
}
export function validateCases() {
  if (new Set(CASES.map((c) => c.seed)).size !== CASES.length) throw Error('重复路线');
  CASES.forEach((c, i) => {
    if (
      !c.name ||
      c.order !== i + 1 ||
      !(c.pace >= 12 && c.pace <= 21) ||
      !(c.lead > 0 && c.limit >= 200 && c.limit <= 1500) ||
      !(c.target >= 0 && c.target < c.limit / 10)
    )
      throw Error('无效委托 ' + c.id);
  });
}
