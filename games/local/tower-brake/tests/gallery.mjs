// Rebuild the offline comparison from real 390 × 844 Creator screenshots.
import { execFileSync } from 'node:child_process';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { ACTIONS, FRIENDS, actionIds } from '../assets/scripts/Companions.ts';
import { sourceHash } from '../scripts/artifact.mjs';
const dir = 'docs/design/dream/screens';
const report = JSON.parse(await readFile('reports/dream/report.json', 'utf8'));
const browser = JSON.parse(await readFile('reports/touch/browser-report.json', 'utf8'));
assert.equal(report.build, await sourceHash());
assert.deepEqual(report.errors, []);
await mkdir(dir, { recursive: true });
const screens = [
  ['home', '初见栗栗', '01-home', '中间留给宝宝，常用功能放两侧和底部。轻拍可触发表演。'],
  ['map', '选择航线', 'touch/02-chapters-390x844', '保留四章和 30 关，关卡进度沿用旧存档。'],
  [
    'play',
    '转塔下落',
    'touch/04-space-390x844',
    '实战采用俯视的立体塔身。金铃指示缺口中央，右上雷达预测落点。',
  ],
  [
    'pause',
    '休息一下',
    'touch/05-pause-390x844',
    '暂停时进入云枕，保留层数、得分、金铃和继续入口。',
  ],
  [
    'hurt',
    '碰到红刺',
    '31-cry',
    '这里穿戴了小狐柚柚。碰疼后揉眼掉泪，点宝宝可安慰，也能直接重试。',
  ],
  ['friends', '伙伴小屋', '05-bunny', '点下方头像切换。可免费查看所有动作，或进入真实航线试跑。'],
  ['tasks', '心愿清单', '11-tasks', '签到和日常、周常、成长任务合在一页，卡片只显示可执行的操作。'],
  ['wheel', '幸运转盘', '14-wheel', '六个等概率奖格。面板标注余次、刷新、付费加转和记录入口。'],
  ['shop', '星星商店', '19-shop', '六种补给按两列排布。购入放进背包，带上后下次单人开局才消耗。'],
  ['mail', '云朵信箱', '10-mail', '每封本机信件单独领取。未开广告的包没有激励按钮。'],
  [
    'me',
    '我的旅程',
    '17-profile',
    '左上角头像直达。旅程与伙伴等级分开，另可查看加成、行囊、明细。',
  ],
  ['race', '风铃竞速', '29-race', '离线有两档陪练和同机双人。在线另有公开房、邀请和匹配。'],
  [
    'settings',
    '航行设置',
    '24-settings',
    '音效、弱动、主题、重看引导和围巾在第一页，音乐、轻震等在第二页。',
  ],
  ['win', '穿云成功', 'touch/06-result-390x844', '即时展示星级、成绩和收益。主按钮进入下一关。'],
  ['pet', '拍拍手', '02-pet', '轻拍会轮换回应。语音有冷却，并可关掉音效。'],
  ['walk', '蹒跚小步', '03-walk', '首页有安静的呼吸和眨眼，隔一段时间才有大动作。'],
  ['trial', '试跑暂停', '07-trial', '免费试跑保留已选伙伴，暂停或结算均可退出到同一张卡。'],
  ['short', '购买确认', '06-short', '金币不足会显示余额与价格，购买按钮不可用。'],
  ['comfort', '擦掉眼泪', '09-comfort', '试跑中也可以安慰伙伴，原有金钱和装备保留。'],
  ['week', '每周心愿', '12-week', '周一零点刷新。未领取的周期礼物到期作废。'],
  ['growth', '成长详情', '17-growth', '按实际结算公式列出下次加成和升级门槛。'],
  ['ledger', '金币明细', '18-ledger', '查看最近的金币收支，记录只保存在本机。'],
  ['bag', '我的行囊', '21-bag', '准备带入下一局的补给单独标出。'],
  ['equip', '带上补给', '22-equip', '写清使用方式、消耗和限制。可在出发前放回。'],
  ['hint', '第一次出发', '22-first-tip', '第一条引导从转塔开始，玩家可以跳过，再从设置重看。'],
  ['duo', '同机交接', '34-turn', '每位玩家分别控制塔身。交给下一位后，等准备好再计时。'],
  ['relay', '双人小结', '35-relay', '按通关、用时、层数和金铃区分胜负。可原地再玩一局。'],
  [
    'snow',
    '低空雪景',
    'touch/09-low-snow-390x844',
    '低空的雪花和天色只改变画面，侧风和下落速度由玩法规则决定。',
  ],
];
async function sheet(name, ids, columns, filter) {
  const files = [];
  for (const id of ids) {
    const path = id.startsWith('touch/') ? id : 'dream/' + id;
    const bytes = await readFile('reports/' + path + '.png');
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [390, 844], path);
    files.push(bytes);
  }
  const out = dir + '/' + name + '.webp';
  const rows = Math.ceil(files.length / columns);
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-y',
      '-loglevel',
      'error',
      '-f',
      'image2pipe',
      '-vcodec',
      'png',
      '-i',
      '-',
      '-vf',
      filter + 'tile=' + columns + 'x' + rows + ':color=0x26164a:nb_frames=' + ids.length,
      '-frames:v',
      '1',
      '-c:v',
      'libwebp',
      '-quality',
      '93',
      out,
    ],
    { windowsHide: true, input: Buffer.concat(files) },
  );
  console.log(out, ids.length);
}
await sheet(
  'pages',
  screens.map((s) => s[2]),
  4,
  '',
);
for (const f of FRIENDS)
  await sheet(
    f.id,
    actionIds.map((id) => 'gesture-' + f.id + '-' + id),
    6,
    'crop=390:390:0:70,scale=244:244:flags=lanczos,',
  );
await sheet(
  'overview',
  ['01-home', '05-bunny', 'flight-tuantuan', '31-cry', 'touch/06-result-390x844'],
  5,
  'scale=270:584:flags=lanczos,',
);
if (process.argv.includes('--hosts')) {
  const names = [
    'wx-home.jpg',
    'tap-off-home.png',
    'bili-home.png',
    'wx-play.jpg',
    'tap-off-game.png',
    'bili-play.png',
    'wx-lobby.jpg',
    'tap-on-mail.png',
    'online-race.png',
  ];
  const files = names.map((id) =>
    execFileSync(
      'ffmpeg',
      [
        '-hide_banner',
        '-y',
        '-loglevel',
        'error',
        '-i',
        'reports/' + id,
        '-vf',
        'scale=330:714:force_original_aspect_ratio=decrease,pad=330:714:(ow-iw)/2:(oh-ih)/2:color=0x251955',
        '-frames:v',
        '1',
        '-f',
        'image2pipe',
        '-c:v',
        'png',
        '-',
      ],
      { windowsHide: true, maxBuffer: 4 * 1024 * 1024 },
    ),
  );
  execFileSync(
    'ffmpeg',
    [
      '-hide_banner',
      '-y',
      '-loglevel',
      'error',
      '-f',
      'image2pipe',
      '-vcodec',
      'png',
      '-i',
      '-',
      '-vf',
      'tile=3x3:padding=4:color=0x251955',
      '-frames:v',
      '1',
      '-c:v',
      'libwebp',
      '-quality',
      '93',
      dir + '/hosts.webp',
    ],
    { input: Buffer.concat(files), windowsHide: true },
  );
}
const catalogue = {
  pages: screens.map(([id, name, , note]) => ({ id, name, note })),
  characters: FRIENDS.map(({ id, name }) => ({ id, name })),
  actions: Object.entries(ACTIONS),
};
await writeFile(
  dir + '/catalogue.js',
  'globalThis.dreamGallery = ' + JSON.stringify(catalogue, null, 2) + ';\n',
);
await writeFile(
  dir + '/checks.json',
  JSON.stringify(
    {
      sourceHash: report.build,
      engine: browser.engine,
      scenes: screens.map((s) => s[2]),
      checks: [...report.checks, ...browser.checks],
      viewports: report.views,
      actions: actionIds,
      actors: FRIENDS.map((f) => f.id),
    },
    null,
    2,
  ) + '\n',
);
