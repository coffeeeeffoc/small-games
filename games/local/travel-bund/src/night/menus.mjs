import { paper, ink, quiet, mint, rust } from './paint.mjs';

const help = [
  [
    '沿江行走',
    '拖动任意空白处或按左下摇杆行走。拖「环顾」转身，走动时可用另一指转身。双指捏合缩放。电脑用 WASD 行走，拖动环顾，按 Shift 冲刺。',
    '穿过车道请走斑马线。点地图或按 M 查看步行线。街区图可以拖动、切换缩放，漫游时可步行导航或直达。',
    '点旗帜或按 G 选玩法。足迹手册自动记录到访地点，集齐四处可看江上烟花。',
  ],
  [
    '听声辨位',
    '在自由漫游中点听声辨位。听钟声、江鸥或汽笛，左右转身，判断声音传来的方向。',
    '看方向提示，等声源来到正前方后点确认方向。键盘可按 E 或空格。静音时同样能用方向文字完成。',
    '每次三处声音，不限时间。点停止辨位可继续漫游。',
  ],
  [
    '侦探破案',
    '靠近物证箱，点检查或按 E。翻过物证，记住颜色和正反面的信息。',
    '拖动回放时间条，留意换包、时钟、脚印或旗语。选择左或右，键盘可按 1 或 2。',
    '跟随路面箭头找到寄存箱。结合笔记拨动三个转轮，再按转动锁扣。',
  ],
  [
    '人群追踪',
    '三人中只有一人同时符合外套和背包两条线索。点选目标，或按 1 至 3。',
    '保持 4 至 24 米。距离过近会暴露，离得太远会跟丢。目标回头时按住隐蔽或 Q。',
    '最后一段屏幕会提示冲刺，追到三米左右点截停，键盘可按空格。',
  ],
  [
    '异常搜寻',
    '走进现场，查看沿途的雨伞、路锥、座钟和皮箱。留意方向、浮空和不合常理的运动。',
    '走近并点击异常，或按空格标记。按提示查看额外线索后，本次不计入排行榜。',
    '三次判断失误结束。可免费重试。支持激励视频的平台可看完一次继续练习。',
  ],
  [
    '瞬间记忆',
    '每轮先记住四件物品。三秒后，有一件会被换掉，点对应位置或按 1 至 4。共六轮，限时 75 秒。',
    '先比答对的轮数，再比得分、失误和时间。人机可选三档难度，同机轮流玩。',
    '联网可建公开房或密码房，支持分享邀请、随机匹配和断线返回。对战开始后服务器一直计时。',
  ],
  [
    '漫游社',
    '点个人名片修改昵称。点在线或好友查看玩家、处理申请、约战和私聊。访客身份保存在当前浏览器或设备。',
    '大厅发言公开。信箱收私信与系统公告，有补偿时可在期限内领取。勿发布个人隐私信息。',
    '不同渠道的账号、金币与排名独立。漫游社不可用时仍可漫游或本机挑战。离线练习成绩不补登排行榜。',
  ],
  [
    '金币与装扮',
    '每项挑战首次完成可获 10 金币。到任务页签到、领取日常和周常奖励。排行榜可切换进度、分数、用时与对战记录。',
    '转盘每日第一次免费。再转一次花费 30 金币，每天限三次。点奖池查看概率，点记录查看结果。',
    '商店中可免费预览全部装扮，到背包装备或卸下。转场和特效可单独试播。装扮不加分。',
  ],
];
export const tips = {
  levels: '每种玩法有四个现场，都可以直接挑战。',
  album: '漫游时自动记录足迹，发现四处地点可看烟花。',
  map: '拖动街区图，点图中地标或右侧地名规划路线。',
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
    ['directions', '地面引路箭头', 'map'],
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
  u.text('第一位完成了挑战，请将设备交给第二位。', u.x, u.y + 5, 18, paper);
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
