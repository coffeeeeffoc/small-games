// Metres. East is +x, south is +z. The promenade is compressed for a short walk.
export const VERSION = 'bund-photo-v1',
  DUEL = 'bund-race-v1',
  HZ = 120,
  LIMIT = 75;
export const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const eye = 1.68;
export const people = [
  [-2, -16, 0, '燕子', '你也在找那卷底片？去听听南边的萨克斯。'],
  [-12, 28, 1, '老周', '从穹顶一直走到绿尖顶，灯亮时，乐曲才有了结尾。'],
  [-11, -104, 2, '阿申', '给你一张没写地址的明信片。桥下这条河，就是寄件人的名字。'],
  [-1.65, -153, 5, '雨桐', '江边最亮的一把伞，是我们约好碰头的暗号。'],
  [-1.1, 14, 3],
  [-1.4, 16, 4],
  [-1.2, -43, 3],
  [-1.3, -76, 4],
  [-2, -78, 3],
  [-1.4, 65, 4],
  [-1.3, -183, 3],
  [-13, -52, 4],
  [-1, -128, 4],
  [-1.5, 48, 3],
];
export const lights = Array.from({ length: 23 }, (_, i) => 96 - i * 14);
export const benches = lights.filter((_, i) => i % 2 === 0 && i < 22).map((z) => z - 7);
export const riverEnd = -209;
export const ferry = (t) => [87, 2.12, 12 + Math.sin(t * 0.056 - 0.72) * 104];
export const gull = (t) => [
  21 + 4 * Math.cos(0.37 * t),
  13 + 3.2 * Math.sin(0.57 * t),
  -3 + Math.sin(t * 0.26) * 20,
];
const east = (u, v) => {
  const a = (u - 0.5) * 2.02 - 0.055;
  return [640 * Math.cos(a), 640 * (0.779 - v) * 0.783 - 3, 640 * Math.sin(a)];
};
const west = (block, u, v) => [-106, (0.975 - v) * 69 - 2, 118 - (block + u) * 174];
const north = (u, v) => [-120 + u * 288, (0.744 - v) * 115.2 - 3, -347];
const person = (i) => [people[i][0], 1.3, people[i][1]];
// The texture coordinates are measured on the individual source plates, never screen pixels.
export const places = {
  pearl: [
    '东方明珠',
    '隔江找粉红的双球塔',
    '东方明珠在浦东，隔黄浦江与外滩相望。',
    east(0.329, 0.435),
    0.129,
  ],
  customs: [
    '江海关',
    '拍下外滩最响的钟面',
    '中山东一路 13 号。外滩的报时声从这座钟楼传出。',
    west(0, 0.68, 0.32),
    0.069,
  ],
  dome: [
    '原汇丰银行大楼',
    '找钟楼南边的圆穹顶',
    '外滩 12 号。沿江看去，穹顶与柱廊都在钟楼南边。',
    west(0, 0.329, 0.352),
    0.094,
  ],
  peace: [
    '和平饭店北楼',
    '寻找铜绿色的金字塔尖',
    '在南京东路口，外滩 20 号的沙逊大厦如今是和平饭店北楼。',
    west(1, 0.527, 0.2),
    0.079,
    115,
  ],
  bridge: [
    '外白渡桥',
    '找苏州河口的金色钢桁架',
    '外白渡桥跨过苏州河，桥东就是黄浦江。',
    north(0.41, 0.642),
    0.095,
    181,
  ],
  hotel: [
    '上海大厦',
    '拍下桥后阶梯状的老楼',
    '站在苏州河南岸望向外白渡桥，在北岸能看到上海大厦。',
    north(0.105, 0.26),
    0.083,
    182,
  ],
  financial: [
    '上海环球金融中心',
    '找楼顶那扇透天的窗',
    '浦东这座高楼的顶部开口呈梯形。',
    east(0.584, 0.28),
    0.047,
  ],
  tower: [
    '上海中心',
    '谁的玻璃外衣在扭转？',
    '上海中心大厦的外立面盘旋上升。',
    east(0.648, 0.19),
    0.058,
  ],
  jinmao: [
    '金茂大厦',
    '找一座像宝塔的摩天楼',
    '金茂大厦上部层层收进，轮廓像一座塔。',
    east(0.534, 0.36),
    0.044,
  ],
  red: [
    '红衣摄影师',
    '找到戴贝雷帽的红衣人',
    '燕子给你看了一张照片。背面只写着「等钟声响起」。',
    person(0),
    0.097,
    13,
  ],
  sax: [
    '夜曲',
    '循着乐声找萨克斯手',
    '老周吹起四个音。那是信封上画的四颗星。',
    person(1),
    0.105,
    12,
  ],
  mail: [
    '送信人',
    '拍下背皮包的绿衣人',
    '没有邮戳的信。收件人住在「两条河相遇的地方」。',
    person(2),
    0.09,
    13,
  ],
  umbrella: [
    '金伞',
    '在江边找一把金色的伞',
    '雨桐认出了旧底片。相约的人在桥边等你。',
    person(3),
    0.1,
    12,
  ],
  boat: [
    '灯船',
    '追上江面移动的三层灯船',
    '汽笛响起，游船在黄浦江上划开金色的倒影。',
    ferry,
    0.114,
  ],
  bird: [
    '风的方向',
    '抓拍掠过水面的白鸥',
    '鸥鸟顺着江风滑翔。以后听见它，试试把镜头稍稍抬高。',
    gull,
    0.095,
    58,
  ],
};
export const routes = {
  architecture: ['customs', 'dome', 'peace'],
  bridges: ['bridge', 'hotel', 'umbrella'],
  skyline: ['tower', 'jinmao', 'financial'],
};
export const stops = [
  ['外滩观景台', -6, -8, -0.075, 0.18],
  ['海关钟楼', -8, 2, Math.PI, 0.32],
  ['十二号柱廊', -7, 59, Math.PI, 0.24],
  ['南京东路口', -8, -115, Math.PI, 0.32],
  ['黄浦公园北端', -6, -204, -Math.PI / 2, 0.12],
  ['江畔乐声', -6, 20, 2.05, 0],
];
// Goals are ordered. An offset station and a separate camera bearing leave the search to the player.
export const rolls = [
  ['第一束光', 0, ['pearl'], 70, '江面漂来一只空胶卷盒，盒底刻着两颗圆珠。'],
  ['钟声入镜', 1, ['customs', 'dome'], 75, '底片的背面有两个门牌号，先是十三，再是十二。'],
  ['红色暗号', 0, ['red', 'customs'], 75, '谁在给钟楼拍照？找到靠江的红衣人，再还原她的照片。'],
  ['绿顶来信', 3, ['peace', 'mail'], 80, '绿尖顶下的信差，有一封迟到的信。'],
  [
    '一江三塔',
    0,
    ['jinmao', 'financial', 'tower'],
    60,
    '宝塔、开窗与旋转的玻璃，按明信片的顺序拍。',
  ],
  ['水上剧场', 0, ['boat', 'bird'], 65, '这次，主角不会停下等你。'],
  ['失约的伞', 3, ['mail', 'umbrella'], 75, '往北走，把没有邮戳的信送给撑伞的人。'],
  ['两河相遇', 4, ['bridge', 'hotel'], 60, '在外白渡桥与上海大厦之间听两条河汇流。'],
  ['爵士夜归人', 5, ['sax', 'dome', 'red'], 95, '南边传来一段夜曲。找乐手，沿穹顶走回约定的地方。'],
  [
    '逆流而上',
    0,
    ['bird', 'pearl', 'boat', 'financial'],
    70,
    '鸥鸟升空，霓虹初亮，灯船穿过楼顶的天窗。',
  ],
  ['报时以后', 1, ['customs', 'red', 'mail', 'peace'], 100, '循着钟声向北，把两张人像送回绿顶。'],
  [
    '最后的底片',
    5,
    ['sax', 'red', 'peace', 'umbrella', 'bridge', 'hotel'],
    120,
    '从夜曲出发，走到苏州河口。你拍的这一卷，就是他们等的信。',
  ],
].map(([title, start, goals, seconds, story], i) => ({
  id: String(i + 1),
  title,
  start,
  goals,
  seconds,
  story,
}));
export function race(seed = 1) {
  const queue = ['pearl', 'dome', 'jinmao', 'customs', 'tower', 'financial'];
  let n = Number(seed) >>> 0;
  for (let i = queue.length - 1; i > 0; i--) {
    n = (Math.imul(n, 1664525) + 1013904223) >>> 0;
    const j = n % (i + 1);
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  return { id: 'duel', start: 0, title: '同卷竞拍', seconds: LIMIT, goals: queue };
}
export function spawn(stop = 0) {
  const [, x, z, yaw, pitch] = stops[stop];
  return { x, z, yaw, pitch, zoom: 1 };
}
export function start(def) {
  return {
    def,
    cam: spawn(def.start),
    tick: 0,
    count: 0,
    misses: 0,
    score: 0,
    last: -999,
    state: 'playing',
  };
}
export const goalOf = (s) => s.def.goals[s.count];
export function target(id, time) {
  const p = places[id][3];
  return typeof p === 'function' ? p(time) : p;
}
export function bearing(cam, id, time = 0) {
  const [x, y, z] = target(id, time),
    dx = x - cam.x,
    dz = z - cam.z,
    d = Math.hypot(dx, dz);
  const yaw = Math.atan2(dz, dx),
    pitch = Math.atan2(y - eye, d);
  const turn = wrap(yaw - cam.yaw),
    lift = pitch - cam.pitch;
  return { yaw, pitch, turn, lift, d, error: Math.hypot(turn * Math.cos(pitch), lift) };
}
export function obstructed(cam, id, time = 0) {
  const [x, y, z] = target(id, time);
  // Test finite sight lines against the two lamp rows and other visitors.
  const dx = x - cam.x,
    dz = z - cam.z;
  function occludes(px, pz, r, h) {
    const t = ((px - cam.x) * dx + (pz - cam.z) * dz) / (dx * dx + dz * dz);
    return (
      t > 0 &&
      t < 0.999 &&
      eye + (y - eye) * t < h &&
      Math.hypot(cam.x + dx * t - px, cam.z + dz * t - pz) < r
    );
  }
  return (
    lights.some((p) => occludes(-0.57, p, 0.13, 4.3) || occludes(-14, p + 7, 0.13, 4.3)) ||
    people.some(([px, pz]) => occludes(px, pz, 0.23, 1.76))
  );
}
export function focus(cam, id, time) {
  const b = bearing(cam, id, time),
    radius = places[id][4],
    far = b.d > (places[id][5] || Infinity);
  const blocked = !far && b.error < radius && obstructed(cam, id, time);
  return {
    ...b,
    far,
    blocked,
    hit: !far && !blocked && b.error < radius,
    quality: Math.round(100 * clamp(1 - b.error / radius, 0, 1)),
  };
}
export function walk(cam, vx, vz, seconds) {
  if (!seconds || (!vx && !vz)) return;
  const n = Math.max(1, Math.hypot(vx, vz)),
    steps = Math.round(seconds * HZ);
  for (let i = 0; i < steps; i++) {
    const dist = 7.5 / n / HZ;
    let x = clamp(cam.x + dist * vx, -13.65, -0.62),
      z = clamp(cam.z + dist * vz, riverEnd + 0.75, 94);
    function avoid(px, pz, r) {
      const dx = x - px,
        dz = z - pz,
        d = Math.hypot(dx, dz);
      if (d < r && d > 0) {
        x = px + (dx * r) / d;
        z = pz + (dz * r) / d;
      }
    }
    for (const p of people) avoid(p[0], p[1], 0.68);
    for (const k of lights) {
      avoid(-0.57, k, 0.5);
      avoid(-14, k + 7, 0.5);
    }
    for (const k of benches) avoid(-12.9, clamp(z, k - 1.2, k + 1.2), 0.75);
    cam.x = clamp(x, -13.65, -0.62);
    cam.z = clamp(z, riverEnd + 0.75, 94);
  }
}
export function inputOK(input) {
  return (
    input &&
    typeof input === 'object' &&
    !Array.isArray(input) &&
    Object.keys(input).every((k) => ['x', 'z', 'yaw', 'pitch', 'zoom', 'shot'].includes(k)) &&
    ['x', 'z', 'yaw', 'pitch', 'zoom'].every((k) => Number.isFinite(input[k])) &&
    Math.abs(input.x) <= 1 &&
    Math.abs(input.z) <= 1 &&
    Math.abs(input.yaw) <= Math.PI &&
    input.pitch >= -0.77 &&
    input.pitch <= 1.18 &&
    input.zoom >= 1 &&
    input.zoom <= 3 &&
    (input.shot === undefined || input.shot === true)
  );
}
export function run(s, input, ticks) {
  if (s.state !== 'playing') throw Error('Run ended');
  if (
    !inputOK(input) ||
    !Number.isInteger(ticks) ||
    ticks < 0 ||
    ticks > 600 ||
    (!ticks && !input.shot)
  )
    throw Error('Invalid camera movement');
  const c = s.cam;
  c.yaw = input.yaw;
  c.pitch = input.pitch;
  c.zoom = input.zoom;
  walk(c, input.x, input.z, ticks / HZ);
  s.tick += ticks;
  if (s.tick >= s.def.seconds * HZ) {
    s.state = 'time';
    return;
  }
  if (!input.shot) return;
  if (s.tick - s.last < 48) throw Error('Shutter busy');
  s.last = s.tick;
  const id = goalOf(s),
    check = focus(c, id, s.tick / HZ);
  if (check.hit) {
    s.count++;
    s.score += 500 + check.quality * 3 + Math.ceil((s.def.seconds - s.tick / HZ) * 2);
    if (!goalOf(s)) s.state = 'won';
  } else {
    s.misses++;
    s.score = Math.max(0, s.score - 80);
    if (s.misses >= 3 && s.def.id !== 'duel') s.state = 'film';
  }
  return check;
}
export function compare(a, b) {
  if (!!a.withdrawn !== !!b.withdrawn) return a.withdrawn ? -1 : 1;
  return a.count - b.count || a.score - b.score || b.misses - a.misses;
}
export function validate() {
  for (const [i, def] of rolls.entries()) {
    if (
      def.id !== String(i + 1) ||
      !stops[def.start] ||
      !(def.seconds > 0) ||
      !def.goals.length ||
      def.goals.some((id) => !places[id])
    )
      throw Error('Invalid roll');
  }
  if (new Set(rolls.map((d) => d.goals.join(','))).size !== rolls.length)
    throw Error('Duplicate roll');
}
