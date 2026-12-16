// All actors use one rig and one performance library. Adding a beat extends every cast member.
export const ACTIONS = {
  idle: '呼吸眨眼',
  hello: '招手欢迎',
  waddle: '蹒跚小步',
  peek: '探头找星',
  wink: '歪头眨眼',
  hop: '踮脚跳',
  clap: '拍手笑',
  stretch: '伸懒腰',
  doze: '打盹',
  point: '指路',
  ready: '准备',
  crouch: '蹲身蓄力',
  leap: '起跳',
  float: '滞空',
  fall: '张臂下落',
  dive: '加速俯冲',
  land: '着地回弹',
  hover: '刹车悬停',
  kick: '踏云再跳',
  bell: '接住金铃',
  guard: '护盾破裂',
  ouch: '碰疼缩手',
  sob: '揉眼掉泪',
  cry: '坐下大哭',
  sigh: '垂头叹气',
  comfort: '擦泪振作',
  rest: '暂停哈欠',
  cheer: '通关欢呼',
  gift: '收到礼物',
} as const;
export type Action = keyof typeof ACTIONS;
export const actionIds = Object.keys(ACTIONS) as Action[];
export const EMOTES = ['笑着挥手', '单眼眨眨', '拍手欢呼', '睁圆眼睛'] as const;
export const STAGES = [
  'home',
  'header',
  'play',
  'pause',
  'result',
  'shop',
  'trial',
  'portrait',
] as const;
export const VOICES = ['greet', 'laugh', 'whimper', 'sigh'] as const;
type Friend = {
  id: string;
  name: string;
  species: string;
  price: number;
  row: number;
  fur: string;
  paw: string;
  scarf: string;
  ears: 'round' | 'flop' | 'bear' | 'point';
  tail: 'curl' | 'tuft' | 'puff' | 'brush';
  voice: number;
  pace: number;
  favorite: Action;
  bio: string;
  greeting: string;
};
export const FRIENDS: readonly Friend[] = [
  {
    id: 'lili',
    name: '栗栗',
    species: '小猴',
    price: 0,
    row: 0,
    fur: '#b96b43',
    paw: '#ffe6ce',
    scarf: '#6fdaca',
    ears: 'round',
    tail: 'curl',
    voice: 1,
    pace: 1,
    favorite: 'waddle',
    bio: '走两步就想蹦，尾巴爱打卷。',
    greeting: '来啦！一起去摘星星。',
  },
  {
    id: 'nuonuo',
    name: '糯糯',
    species: '垂耳兔',
    price: 6800,
    row: 1,
    fur: '#fff0ed',
    paw: '#fff7ef',
    scarf: '#ff868b',
    ears: 'flop',
    tail: 'tuft',
    voice: 1.13,
    pace: 1.09,
    favorite: 'hop',
    bio: '耳朵慢半拍，总想追上自己。',
    greeting: '风吹耳朵，痒痒的！',
  },
  {
    id: 'tuantuan',
    name: '团团',
    species: '熊猫',
    price: 9800,
    row: 2,
    fur: '#65435b',
    paw: '#563549',
    scarf: '#ba88f2',
    ears: 'bear',
    tail: 'puff',
    voice: 0.88,
    pace: 0.88,
    favorite: 'doze',
    bio: '抱着云打个盹，梦里也在飞。',
    greeting: '睡醒啦，轮到我了！',
  },
  {
    id: 'youyou',
    name: '柚柚',
    species: '小狐',
    price: 12800,
    row: 3,
    fur: '#f99548',
    paw: '#fff0d7',
    scarf: '#64d7db',
    ears: 'point',
    tail: 'brush',
    voice: 1.06,
    pace: 1.05,
    favorite: 'wink',
    bio: '尾巴藏不住，一高兴就摇。',
    greeting: '我找到一颗会响的星星！',
  },
];
export const companion = (id: string) => FRIENDS.find((f) => f.id === id) || FRIENDS[0];
export const scarfColor = (id: string, dye: string) =>
  dye === 'amber'
    ? '#ffaf46'
    : dye === 'ice'
      ? '#7abbff'
      : dye === 'mint'
        ? '#43c3a0'
        : companion(id).scarf;

// Values are in model units and degrees. Animation never feeds back into the simulation.
function neutral() {
  return {
    x: 0,
    y: 0,
    twist: 0,
    roll: 0,
    bend: 0,
    nod: 0,
    look: 0,
    lean: 0,
    left: 30,
    right: 32,
    reach: 0,
    fold: 0,
    step: 0,
    sit: 0,
    spread: 12,
    eyes: 1,
    wink: 0,
    gaze: 0,
    brow: 0,
    mouth: 0.45,
    smile: 0.7,
    tears: 0,
    flap: 0,
    tail: 0,
    puff: 0,
    twinkle: 0,
    toy: 0,
    wipe: 0,
    blush: 0,
  };
}
export type Pose = ReturnType<typeof neutral>;
export function samplePose(act: Action, seconds: number, reduced = false, pace = 1): Pose {
  const p = neutral(),
    t = reduced ? 0.24 : seconds,
    beat = Math.sin(t * 7 * pace),
    slow = Math.sin(t * 2.8 * pace);
  const blink = (t * pace + 0.32) % 3.77;
  p.eyes = blink < 0.15 ? Math.abs(blink - 0.075) / 0.075 : 1;
  p.tail = slow * 12;
  p.puff = 0.012 * slow;
  p.lean = 2 * slow;
  p.flap = beat * 3;
  switch (act) {
    case 'idle':
      p.look = 5 * slow;
      p.gaze = Math.sin(t * 1.35) * 0.68;
      p.mouth = 0.32 + 0.12 * slow;
      break;
    case 'hello':
      p.right = 132 + beat * 23;
      p.reach = 0.35;
      p.lean = 11 + slow * 5;
      p.roll = -4;
      p.mouth = 0.95;
      p.left = 40 + slow * 9;
      p.wink = beat < -0.9 ? 1 : 0;
      p.tail += 18;
      break;
    case 'waddle': {
      const a = (t * Math.PI * 2) / 3,
        gait = Math.sin(a * 4),
        stride = Math.sin(a * 4 + 0.75);
      p.x = 0.285 * Math.sin(a);
      p.step = 39 * gait;
      p.y = 0.042 * stride * stride;
      p.twist = 31 * Math.cos(a);
      p.roll = 10 * stride;
      p.left = 59 + gait * 24;
      p.right = 59 - gait * 24;
      p.nod = 4 * Math.sin(a * 8 - 1);
      p.look = 9 * Math.cos(a);
      p.gaze = Math.cos(a);
      p.mouth = 0.63;
      p.lean = -0.42 * p.roll;
      p.flap -= 14 * gait;
      p.tail -= 12 * stride;
      break;
    }
    case 'peek':
      p.look = 21 * slow;
      p.lean = 11 * slow;
      p.gaze = slow;
      p.mouth = 0.52;
      p.smile = 0.05;
      p.nod = -9;
      p.reach = 0.46;
      break;
    case 'wink':
      p.wink = 1;
      p.lean = -13;
      p.left = 97;
      p.right = 64;
      p.reach = 0.7;
      p.smile = 1;
      p.mouth = 0.84;
      p.twinkle = 1;
      break;
    case 'hop':
    case 'cheer': {
      const phase = (t * pace) % (act === 'hop' ? 0.9 : 1.14),
        air = Math.min(1, Math.max(0, (phase - 0.17) / 0.53));
      const spring = 4 * air * (1 - air);
      p.bend =
        Math.max(0, 1 - Math.abs(phase - 0.125) * 8) +
        0.64 * Math.max(0, 1 - Math.abs(phase - 0.72) * 11);
      p.y = 0.21 * spring;
      p.left = 65 + 77 * spring;
      p.right = 85 + 60 * spring;
      p.flap += 20 * beat;
      p.spread = 20 + 12 * spring;
      p.step = 21 * spring;
      p.roll = 6 * slow;
      p.mouth = 0.95;
      p.eyes = act === 'cheer' && phase > 0.28 ? -0.9 : p.eyes;
      p.twinkle = 1;
      if (act === 'cheer') {
        p.toy = 1;
        p.right = 135 + 7 * beat;
        p.reach = 0.15;
      }
      break;
    }
    case 'clap':
      p.left = p.right = 87;
      p.reach = 1;
      p.fold = 0.32 + 0.76 * Math.min(1, 1.18 * Math.abs(Math.sin(t * 7.8)));
      p.eyes = -1;
      p.mouth = 0.99;
      p.nod = 6 * beat;
      p.twinkle = 1;
      p.blush = 0.8;
      p.y = 0.025 * beat * beat;
      break;
    case 'gift':
      p.left = p.right = 85;
      p.fold = 0.65;
      p.reach = 1;
      p.toy = 1;
      p.sit = 0.35;
      p.lean = -9 + slow * 3;
      p.nod = 5 + beat * 3;
      p.eyes = t < 0.4 || t > 1.24 ? 1.08 : -1;
      p.mouth = 0.76;
      p.twinkle = 1;
      p.blush = 0.9;
      break;
    case 'stretch':
      p.left = 146 + 6 * beat;
      p.right = 142 - 6 * beat;
      p.nod = -13;
      p.eyes = -1;
      p.lean = 10 * slow;
      p.mouth = 0.7;
      p.smile = 0.1;
      break;
    case 'rest':
    case 'doze':
      p.nod = 7 + slow * 7;
      p.eyes = -2;
      p.lean = -13;
      p.left = p.right = 52;
      p.fold = 0.82;
      p.reach = 1;
      p.mouth = 0.4 + 0.27 * slow;
      p.smile = 0;
      p.sit = 1;
      p.tail -= 25;
      break;
    case 'point':
      p.lean = -7;
      p.right = 61 + 8 * slow;
      p.look = 9;
      p.gaze = 0.8;
      p.mouth = 0.64;
      p.left = 23;
      break;
    case 'ready':
      p.reach = 0.22;
      p.left = 56;
      p.right = 38;
      p.nod = 6;
      p.gaze = 0.65;
      p.mouth = 0.33;
      p.eyes = 1.06;
      p.step = 16;
      p.tail = 16;
      break;
    case 'crouch':
      p.bend = Math.min(1, t / 0.16);
      p.left = p.right = 47;
      p.mouth = 0.27;
      p.smile = 0.01;
      p.brow = 0.32;
      p.reach = 0.61;
      p.blush = 1;
      p.nod = 8;
      p.eyes = t < 0.125 ? 0.93 : -2;
      p.flap = 18;
      p.tail += 15;
      break;
    case 'leap':
    case 'kick':
      p.left = 135;
      p.right = 109 + 8 * beat;
      p.roll = -8;
      p.nod = -11;
      p.step = act === 'kick' ? 61 : 36;
      p.mouth = 0.93;
      p.flap = -20;
      p.tail -= 19;
      p.twinkle = act === 'kick' ? 1 : 0;
      break;
    case 'float':
      p.left = 95 + beat * 9;
      p.right = 94 - beat * 9;
      p.mouth = 0.65;
      p.spread = 30;
      p.step = beat * 17;
      break;
    case 'fall':
      p.left = 114 + beat * 13;
      p.right = 115 - beat * 10;
      p.mouth = 0.76;
      p.smile = 0.3;
      p.spread = 24;
      p.flap = 19;
      p.tail += 27;
      p.step = beat * 24;
      break;
    case 'dive':
      p.left = p.right = 143;
      p.nod = 7;
      p.lean = beat * 4;
      p.brow = 0.36;
      p.smile = 0.2;
      p.mouth = 0.72;
      p.flap = 34;
      p.tail += 45;
      break;
    case 'land':
      p.bend = 1;
      p.eyes = -2;
      p.mouth = 0.26;
      p.smile = -0.7;
      p.flap = -20;
      p.reach = 0.55;
      p.left = p.right = 62;
      break;
    case 'hover':
      p.left = p.right = 86 + beat * 15;
      p.sit = 0.45;
      p.brow = -0.32;
      p.eyes = 1.08;
      p.mouth = 0.49;
      p.smile = 0.13;
      p.lean = 7 * slow;
      p.y = slow * 0.03;
      break;
    case 'bell':
      p.left = 129;
      p.right = 105;
      p.lean = 8;
      p.eyes = -1;
      p.mouth = 0.93;
      p.flap = 16;
      p.twinkle = 1;
      p.toy = 1;
      break;
    case 'guard':
    case 'ouch':
      p.eyes = -2;
      p.brow = -1;
      p.smile = -0.9;
      p.mouth = 0.61;
      p.reach = 1;
      p.left = p.right = 91;
      p.fold = 0.58;
      p.bend = 0.78;
      p.roll = beat * 6;
      p.flap = -25;
      p.tears = act === 'ouch' ? 0.55 : 0.23;
      break;
    case 'sob':
    case 'cry':
      p.eyes = act === 'cry' ? -2 : 0.65;
      p.brow = -1;
      p.smile = -1;
      p.tears = 1;
      p.mouth = act === 'cry' ? 0.9 + 0.1 * beat : 0.3;
      p.sit = 1;
      p.nod = act === 'cry' ? -8 + beat * 5 : 6 + beat * 4;
      p.lean = 5 * slow;
      p.tail -= 27;
      p.left = act === 'cry' ? 62 + beat * 16 : 112;
      p.right = act === 'cry' ? 62 - beat * 15 : 111;
      p.reach = act === 'cry' ? 0.29 : 1;
      p.eyes = act === 'cry' ? -2 : 0.54 + 0.12 * beat;
      p.fold = act === 'sob' ? 0.74 + 0.13 * beat : 0.03;
      p.flap = -13;
      p.blush = 0.8;
      p.puff = 0.018 * Math.sin(t * 16);
      p.step = act === 'cry' ? beat * 18 : 5;
      break;
    case 'sigh':
      p.sit = 1;
      p.eyes = -2;
      p.brow = -0.6;
      p.smile = -0.25;
      p.mouth = 0.22 + 0.12 * slow;
      p.nod = 10 + 4 * slow;
      p.tail -= 29;
      p.lean = 6;
      break;
    case 'comfort':
      p.wipe = Math.max(0, 1 - Math.max(0, t - 0.26) * 3);
      p.left = 54;
      p.right = 98 + 13 * beat;
      p.reach = 0.52;
      p.lean = -9;
      p.sit = p.wipe;
      p.nod = 5 * p.wipe;
      p.tears = 0.74 * p.wipe;
      p.eyes = t < 0.24 ? -2 : t < 0.52 ? 0.9 : -1;
      p.mouth = 0.34 + 0.38 * (1 - p.wipe);
      p.smile = 1 - 1.5 * p.wipe;
      p.twinkle = t > 0.45 ? 1 : 0;
      break;
    default: {
      const impossible: never = act;
      throw new Error('Missing animation ' + impossible);
    }
  }
  if (reduced) {
    p.x = p.y = p.roll = p.step = p.puff = p.twinkle = 0;
    p.bend *= 0.5;
    p.tears *= 0.62;
    p.wipe = 0;
    p.twist = 0;
  }
  return p;
}
export function homePerformance(seconds: number, id: string) {
  if (seconds < 2.2) return { act: 'hello' as Action, time: seconds };
  const cycle: Action[] = [
    companion(id).favorite,
    'peek',
    'hop',
    'waddle',
    'stretch',
    'wink',
    'doze',
    'clap',
  ];
  const t = seconds - 2.2,
    index = Math.floor(t / 7.6),
    local = t - index * 7.6;
  return local < 4.6
    ? { act: 'idle' as Action, time: t }
    : { act: cycle[index % cycle.length], time: local - 4.6 };
}
export function outcome(seconds: number, won: boolean, soft = false): Action {
  if (won) return seconds < 3 ? 'cheer' : seconds < 5 ? 'clap' : 'idle';
  if (soft) return seconds < 3 ? 'sigh' : 'idle';
  if (seconds < 0.34) return 'ouch';
  if (seconds < 1.1) return 'sob';
  if (seconds < 2.44) return 'cry';
  return seconds < 3.5 ? 'sob' : seconds < 5.2 ? 'sigh' : 'idle';
}
export function flightPerformance(
  s: { status: string; brakeLeft: number; v: number },
  windup: number,
  event: string,
  age: number,
): Action {
  if (s.status !== 'playing') return outcome(age, s.status === 'won');
  if (windup > 0.25) return 'ready';
  if (windup > 0) return 'crouch';
  if (s.brakeLeft > 0) return 'hover';
  if (event === 'shield-hit' && age < 0.48) return 'guard';
  if (event === 'bounce' && age < 0.13) return 'land';
  if (event === 'leap' && age < 0.29) return 'kick';
  if (event === 'perfect' && age < 0.19) return 'bell';
  return s.v < -45 ? 'leap' : s.v < 65 ? 'float' : s.v > 310 ? 'dive' : 'fall';
}
