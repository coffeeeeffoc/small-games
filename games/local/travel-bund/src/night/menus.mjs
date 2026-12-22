import { paper, ink, quiet, mint, rust } from './paint.mjs';

const help = [
  [
    '寻景与漫游',
    '左手摇杆或 WASD 移动。右手拖动转身，画面上划时镜头抬高。双指捏合或滚轮调焦。',
    '按顺序找齐照片。对准后会有合焦音，按白色快门或空格拍摄。用时越短、构图越准，得分越高。',
    '找不到时点准星开启免费提示，本卷不计排行。拍错三次或超时可重来。进入自由漫游，在地图上选地点，也可以随意拍。',
  ],
  [
    '黄浦江的两岸',
    '东边是浦东天际线，西边是外滩历史建筑。沿江向北，经南京东路口，走到苏州河口的外白渡桥。',
    '在地图上找旅人。靠近后点对话或按 E 解谜。集齐四枚邮戳或完成全部章节，在相册开启烟花。记忆页只留最近 12 张随拍。',
    '场景是艺术化还原，缩短了道路和江岸。人物与故事为虚构，请勿用于实际导航。',
  ],
  [
    '同卷竞拍',
    '人机可选三档难度。同机时第一位拍完交给第二位，交接不计时。联机可创建公开房、密码房，或直接匹配。',
    '同一机位拍六景，先比命中数，再比得分和失误。联机时暂停菜单不会停表。短暂掉线会自动同步，重新进入可返房。',
    '好友邀请只分享房号，请另行告知密码。公开房到齐后双方准备，随机匹配成功自动开局。',
  ],
  [
    '摄影社',
    '点个人名片修改昵称。点在线或好友查看玩家、处理申请、约战和私聊。访客身份保存在当前浏览器或设备。',
    '大厅发言公开。信箱收私信与系统公告，有补偿时可在期限内领取。勿发布个人隐私信息。',
    '不同渠道的账号、金币与排名独立。摄影社不可用时仍可漫游或本机挑战。离线练习成绩不补登排行榜。',
  ],
  [
    '金币与装扮',
    '首次显影每卷可获 10 金币。到任务页签到、领取日常和周常奖励。排行榜可切换进度、分数、用时与对战记录。',
    '转盘每日第一次免费。再转一次花费 30 金币，每天限三次。点奖池查看概率，点记录查看结果。',
    '商店中可免费预览全部装扮，到背包装备或卸下。转场和特效可单独试播。装扮不加分。',
  ],
];
export const tips = {
  levels: '点照片选卷，完成上一卷解锁下一卷。',
  album: '拍新风景解锁图鉴，记忆页保存最近 12 张随拍。',
  map: '点站名直达，切到「找旅人」去收集邮戳。',
  club: '点个人名片改昵称，点在线旅人查看名片。',
  profile: '访客编号可用来区分重名玩家，身份保留在本设备。',
  players: '选名片加好友或约战，切到申请页处理好友请求。',
  lobby: '大厅发言公开，点表情发贴纸，点邀请查看房间。',
  mail: '点私信回复，公告中的补偿要在截止时间前领取。',
  rooms: '密码请另行告知。公开房需准备，匹配成功自动开局。',
  room: '分享只带房号。等待时可退出，联机开局后无法暂停。',
  rewards: '在任务中签到领金币。点背包使用已购装扮。',
  tasks: '按北京时间刷新，完成任务再点右侧领取。',
  wheel: '先看奖池。每天首转免费，再转花费 30 金币。',
  shop: '点卡片可先预览。装扮只改变外观或声音。',
  bag: '点已拥有的物品可装备或卸下，留意限时有效期。',
  item: '在这里试用颜色与转场，不会自动购买。',
  rank: '切换榜单查看成绩，点我的名次可快速定位。',
  duel: '人机选难度，同机轮流，联机按服务器时间判定。',
  settings: '设置会自动保存，帮助里可以重新开启引导。',
};
export function settings(a, u) {
  const pause = a.screen === 'pause',
    online = a.session?.online;
  u.header(
    pause ? (online ? '对局继续中' : '游戏暂停') : '漫游设置',
    () => a.back(),
    online ? '联机不停表' : '',
  );
  const left = u.x - Math.min(u.w * 0.402, 338),
    span = u.x - left,
    dist = span + 32;
  u.line([u.x, 84, u.x, u.h - 107], '#425455', 0.8);
  const options = [
    ['sensitivity', '镜头灵敏度', 'target', ['慢', '标准', '快'], [0.72, 1, 1.34]],
    ['detail', '渲染精度', 'album', ['自动', '清晰', '节能'], ['auto', 'high', 'low']],
    ['grid', '构图辅助线', 'cam'],
    ['steady', '减弱动态', 'wheel'],
    ['music', '背景音乐', 'music'],
    ['sound', '环境与音效', 'sound'],
    ['buzz', '触觉反馈', 'target'],
    ['guide', '新手提示', 'book'],
  ];
  for (const [i, [id, label, icon, choices, vals]] of options.entries()) {
    const x = left + Math.floor(i / 4) * dist,
      y = 95 + (i % 4) * 48,
      z = x + span - 50,
      value = a.settings[id];
    if (
      u.hot(id, label, x - 10, y - 22, span - 19, 44, () =>
        a.setting(id, choices ? vals[(vals.indexOf(value) + 1) % vals.length] : !value),
      )
    )
      u.fill('#253b3d', x - 10, y - 22, span - 19, 44);
    u.icon(icon, x + 10, y, 21);
    u.text(label, x + 36, y, 16, paper, 'left');
    u.line([x, y + 23, z + 14, y + 23], 'rgba(150,175,163,.18)');
    if (choices) {
      u.text(choices[vals.indexOf(value)], z - 25, y, 16, u.gold);
      u.icon('right', z + 11, y, 16);
    } else {
      u.panel(z - 38, y - 10, 50, 20, value ? u.gold : '#314144', null, 9);
      u.circle(z + (value ? 0 : -26), y, 8, paper);
    }
  }
  const bot = u.h - 84;
  u.button('help', '帮助', left, bot, 126, 44, () => a.open('help'), '', 'book');
  if (pause) {
    u.button('resume', '继续漫游', u.x - 105, bot - 1, 210, 48, () => a.resume(), 'gold');
    u.button(
      'exit',
      online ? '退出约战' : '返回首页',
      u.w - left - 145,
      bot,
      145,
      44,
      () => a.leave(),
      'danger',
    );
  } else u.button('ok', '完成', u.x - 100, bot, 200, 46, () => a.back(), 'gold');
}
export function handbook(a, u, v) {
  u.header('漫游指南', () => a.back());
  const [title, ...info] = help[v.page];
  u.text(title, u.x, 94, 21, u.gold, 'center', 360, 'bs');
  info.forEach((body, i) => {
    const yy = 138 + i * 62;
    u.diamond(65, yy, 4);
    u.wrap(body, 85, yy, u.w - 147, 15, paper, 'left', 2);
  });
  u.pager(help.length, v.page, (x) => a.tabPage(x), u.h - 49);
  u.button('reset-tips', '重看提示', u.w - 182, u.h - 69, 143, 40, () => a.replayTips());
}
export function handoff(a, u) {
  u.background();
  u.icon('people', u.x, u.y - 115, 47);
  u.spaced('换手时刻', u.x, u.y - 54, 28, 4, u.gold);
  u.text('第一位拍摄完毕，请将设备交给第二位。', u.x, u.y + 5, 18, paper);
  u.text('按下按钮后开始计时，目标与顺序保持一致。', u.x, u.y + 39, 15, quiet);
  u.button('second', '第二位上场', u.x - 111, u.y + 86, 222, 48, () => a.second(), 'gold');
}
export function modal(a, u) {
  const m = a.modal,
    x = u.x,
    y = u.y;
  u.items = [];
  u.fill('rgba(3,10,15,.75)');
  u.panel(x - 238, y - 132, 476, 264, ink, u.gold, 12);
  u.spaced(m.title, x, y - 85, 22, 3, u.gold, 'bs');
  u.ornament(x, y - 61, 168);
  u.wrap(m.body, x, y - 28, 400, 16, paper, 'center', 3);
  u.button('cancel', m.cancel || '取消', x - 190, y + 61, 179, 45, () => a.closeModal());
  u.button(
    'confirm',
    m.ok || '确定',
    x + 11,
    y + 61,
    179,
    45,
    () => {
      a.closeModal();
      m.yes();
    },
    'gold',
  );
}
export function effects(a, u) {
  const { x, y, w, h } = u;
  if (a.flash > a.clock && !a.settings.steady) {
    const alpha = Math.min(1, (a.flash - a.clock) / 0.15);
    u.fill('rgba(255,242,208,' + alpha * 0.53 + ')');
  }
  if (!a.settings.steady && a.outfit.特效 === 'glints' && a.spark > a.clock) {
    const q = 1 - (a.spark - a.clock) / 0.77;
    for (let i = 0; i < 21; i++) {
      const angle = i * 2.4,
        r = 28 + q * (33 + i * 5);
      u.diamond(
        x + r * Math.cos(angle),
        y + r * Math.sin(angle) + q * q * 31,
        (1 - q) * (3 + (i % 4)),
        u.gold,
      );
    }
  }
  if (a.transition > a.clock && !a.settings.steady) {
    const t = Math.min(1, (a.transition - a.clock) / 0.34);
    if (a.outfit.转场 === 'iris') {
      const rad = Math.hypot(x, y) + 114;
      u.circle(x, y, rad * (1 - t) + rad / 2, ink, rad);
    } else if (a.outfit.转场 === 'fade') u.fill('rgba(3,10,12,' + t + ')');
  }
  if (a.rooms.changing) {
    u.items = [];
    u.panel(x - 106, y - 22, 212, 44, ink, u.gold);
    u.text('正在同步房间…', x, y, 16, paper);
    return;
  }
  if (a.modal) modal(a, u);
  if (a.notice) {
    const err = a.notice.bad;
    const cy = a.screen === 'play' ? h * 0.316 : h - 68;
    const width = Math.min(w - 52, Math.max(175, a.notice.text.length * 16 + 48));
    u.panel(x - width / 2, cy - 22, width, 44, 'rgba(4,17,23,.97)', err ? rust : u.gold);
    u.text(a.notice.text, x, cy, 15, err ? rust : paper, 'center', width - 22);
  } else if (a.tip && !a.modal) {
    const width = Math.min(w - 248, 514),
      ox = Math.min(x, (w - a.size.capsule + 82) / 2);
    u.panel(ox - width / 2, 16, width, 49, 'rgba(14,41,43,.98)', 'rgba(158,223,208,.63)');
    u.text(u.title || '漫游提示', ox - 28, 29, 14, u.gold, 'center', width - 90, 'bs');
    u.text(a.tip.text, ox - 28, 50, 14, paper, 'center', width - 79);
    u.line([ox + width / 2 - 59, 26, ox + width / 2 - 59, 55], '#4e7474');
    u.text('跳过', ox + width / 2 - 30, 40, 14, mint);
    u.hot('tip-dismiss', '跳过提示', ox - width / 2, 16, width, 49, () => a.dismiss());
  }
}
