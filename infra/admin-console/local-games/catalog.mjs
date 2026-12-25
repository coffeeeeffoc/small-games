// The public gateway and the authenticated console use this same finite registry.
// Native Runtime policies remain authoritative, including for in-flight games.
export const games = [
  ['skybound-odyssey', '无界滑行', '双人竞逐 · 排名'],
  ['cops-robbers', '围捕小队', '好友房 · 对战'],
  ['cops-robbers-realtime', '别跑！街区围捕', '实时对战'],
  ['xiangqi-five', '象五子棋', '棋局 · 重赛'],
  ['tetracube', '空间俄罗斯方块', '竞速 · 接力'],
  ['carrom-club', '克朗棋', '会所 · 好友房', 'carrom'],
  ['tower-brake', '穿云落星', '竞速 · 匹配'],
  ['night-overwatch', '夜航守望', '双人对战 · 独立服', 'night'],
  ['cage-rescue', '打破笼子接住人', '云海竞速 · 好友约战'],
  ['carding-car', '浪湾卡丁车', '实时排位', 'kart'],
  ['my-orchard', '我的果园', '在线邀请 · 快照串门', 'invite'],
  ['travel-bund', '外滩漫游', '街区查案 · 人群追踪 · 记忆对决'],
  ['courtyard-chess', '童年石子棋', '14 种童年棋 · 31 种玩法 · 好友约战'],
  ['ashfall-front', '灰烬防线', '双人阻击 · 中继争夺 · 战团军需'],
  ['vibeJam-myself-nullrange', '零域', '山谷决斗 · 好友组房 · 中队基地'],
  ['chase-thief', '小贼哪里跑', '晴港追捕 · 在线约战 · 好友距离挑战'],
].map(([id, title, feature, service = 'runtime']) => ({
  id,
  title,
  feature,
  service,
  path: service === 'carrom' ? '/carrom-test/play/' : '/games-test/play/' + id + '/',
  directory: service === 'carrom' ? '/carrom' : '/play/' + id,
}));

export const byId = new Map(games.map((game) => [game.id, game]));
export function admission(path, method) {
  if (path === '/kart') return 'carding-car';
  if (method === 'GET' || method === 'HEAD') {
    return games.find((g) => [g.path, g.path + 'index.html', g.path.slice(0, -1)].includes(path))
      ?.id;
  }
  if (method !== 'POST') return;
  // Preserve gameplay, exit, settlement, account recovery and current room traffic.
  const resource = path.replace(/^\/(?:games-test\/|carrom-test\/)?api\/competition\/v1\//, '');
  if (/^carrom\/rooms(?:\/join)?$/.test(resource)) return 'carrom-club';
  const match =
    resource.match(/^games\/([\w-]+)\/(?:rooms(?:\/join)?|runs|match)$/) ??
    resource.match(/^runs\/([\w-]+)\/start$/);
  if (match && byId.has(match[1])) return match[1];
}

export function validInvite(id, value) {
  if (typeof value !== 'string') return false;
  if (id === 'chase-thief') return /^(old-town|alley|market):[1-9]\d{0,6}$/.test(value);
  if (id !== 'my-orchard' || !/^v1[0-7][0-3][0-3][01][a-z0-9]{24}$/.test(value)) return false;
  const trees = value
    .slice(6)
    .match(/.../g)
    .map((v) => parseInt(v, 36));
  return trees.every((n) => n <= 4096) && trees[0] > 0 && trees[Number(value[2])] > 0;
}
