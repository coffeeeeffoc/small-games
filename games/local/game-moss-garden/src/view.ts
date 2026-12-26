import type { Level } from './content.ts';
import type { Completion } from './progress.ts';
import type { PuzzleState } from './rules.ts';
import type { Meadow, Race, Good } from './meadow.ts';

export const artwork = {
  meadow: 'meadow.webp',
  night: 'night.webp',
  scenes: 'scenes.webp',
  tiles: 'tiles.webp',
  title: 'title.png',
  rabbits: 'rabbits.png',
  tools: 'tools.png',
} as const;
export type Art = Partial<Record<keyof typeof artwork, CanvasImageSource>>;
export async function loadArt(loader?: (url: string) => Promise<CanvasImageSource>) {
  const art: Art = {};
  if (loader)
    await Promise.all(
      (Object.keys(artwork) as (keyof Art)[]).map(async (key) => {
        try {
          art[key] = await loader('moon/' + artwork[key]);
        } catch {
          /* Skin and controls remain available without images. */
        }
      }),
    );
  return art;
}
export type Page =
  | 'home'
  | 'levels'
  | 'play'
  | 'pause'
  | 'help'
  | 'settings'
  | 'result'
  | 'hint'
  | 'dev-levels'
  | 'daily'
  | 'race'
  | 'choose'
  | 'handoff'
  | 'tasks'
  | 'wheel'
  | 'history'
  | 'shop'
  | 'bag'
  | 'preview'
  | 'buy'
  | 'profile'
  | 'badges'
  | 'nickname'
  | 'odds'
  | 'confirm-spin'
  | 'jump'
  | 'study'
  | 'style'
  | 'replay';
export type Pulse = {
  kind: 'place' | 'mark' | 'conflict' | 'finish' | 'spin' | 'page' | 'demo';
  index: number;
  other?: number;
  start: number;
};
export type HitArea = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
};
export type View = {
  width: number;
  height: number;
  page: Page;
  level: Level;
  levels: Level[];
  puzzle: PuzzleState;
  completed: Record<string, Completion>;
  unlocked: number;
  elapsedMs: number;
  mode: 'seed' | 'mark';
  sound: boolean;
  vibration: boolean;
  hasActive: boolean;
  activeLevelId?: string;
  continueLevel: Level;
  levelChapter: number;
  dev: boolean;
  practice: boolean;
  hintBusy: boolean;
  jumpNumber: string;
  notice: string;
  native: boolean;
  challenge: boolean;
  challengeGoal?: { hints: number; mistakes: number; elapsedMs: number };
  invitationNumber?: number;
  canShare: boolean;
  minimumTouchSize?: number;
  menu?: { left: number; right: number; top: number; bottom: number; safeTop: number };
  meadow: Meadow;
  now: number;
  daily: string;
  race?: Race;
  raceKind: Race['kind'];
  gain: number;
  art: Art;
  busy: boolean;
  item?: Good;
  category: Good['slot'];
  itemPage: number;
  bag: boolean;
  guide?: string;
  pulse?: Pulse;
  pressed?: string;
  drag?: Set<number>;
  canReward: boolean;
  readOnly: boolean;
  reduced: boolean;
  lessonStep: number;
  replayStep: number;
};
export function resultTitle(v: Pick<View, 'level' | 'challenge' | 'race' | 'daily'>) {
  if (v.race) return '竞速结果';
  if (v.daily) return '每日一题 · 已完成';
  return '第 ' + v.level.number + ' 关 · ' + (v.challenge ? '挑战完成' : '已通关');
}
export const tips: Partial<Record<Page, string>> = {
  levels: '点金色关卡继续，点章节号可快速跳页。',
  play: '先点金框。那片草场只有这一格。',
  result: '点下一关继续，也可重试刷新个人纪录。',
  daily: '点开始解今日题。每天首解另得 25 星光。',
  race: '选陪练，或把手机交给朋友轮流玩。',
  choose: '先选一种难度。高手也可从小棋盘开始。',
  handoff: '交接后点准备，才会开始新一轮计时。',
  tasks: '点右边领取星光，到小铺换新装。',
  wheel: '点免费转一次，先看奖池也可以。',
  history: '上面是最近一次抽取，奖励已计入余额。',
  shop: '点商品试穿，确认后才会花费星光。',
  bag: '点已拥有的外观可装备，再点可还原。',
  preview: '在这里看真实棋盘效果。预览不会扣星光。',
  profile: '点名片改称呼，点勋章看收集进度。',
  settings: '点击各行就能切换，重看指引保留进度。',
  badges: '解出更多谜题，点亮你的牧场勋章。',
  nickname: '选个喜欢的称呼，只改本机名片。',
  help: '点下方「四步带练」跟着小兔学推理。',
  style: '点色块更换面板，点转场立即试播。',
  replay: '点上一步或下一步，回顾你刚才的解法。',
  pause: '点继续回到原局。重新开始会清空棋盘。',
  hint: '只有看完才会提示，也可直接返回棋盘。',
};
