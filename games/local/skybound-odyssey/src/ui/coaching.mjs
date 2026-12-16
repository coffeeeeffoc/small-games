// Match lessons against actual enabled controls. Skip never acknowledges a
// future purchase, claim, password or other action which is not available yet.
const extra = {
  hub: [['records', '在航程手记里查看最佳成绩，也可以向朋友分享航线。']],
  profile: [
    ['attributes', '可对照英雄的初始属性，查看配装加成。'],
    ['inventory', '点进装扮更换头像和装饰。'],
  ],
  heroes: [
    ['pose', '轻触画中的旅伴，翻看凌空与欢庆等姿态。'],
    ['attributes', '这里能看到英雄的初始能力和本次配装的变化。'],
    ['choose', '已拥有的旅伴可以直接出战，也可以用金币提前解锁。'],
  ],
  attributes: [
    ['compare', '对比初始赤狐，查看不同英雄和配装的差异。'],
    ['guide', '成长指南说明消耗、恢复和公平挑战规则。'],
  ],
  gear: [
    ['helmet', '头盔能减轻碰撞伤害，尤其适合金门和落石。'],
    ['angel', '守护天使每程只能复活一次，记得穿戴。'],
  ],
  runes: [
    ['forge', '合并三枚同名同阶碎片，已佩戴的符文会同步升阶。'],
    ['shop', '集市可直接买碎片，委托、升级与转盘也能获得。'],
  ],
  talents: [['reset', '可以免费洗点，所有已分配的点数都会返还。']],
  tasks: [
    ['weekly', '每周一零点重置，完成委托要在刷新前领取。'],
    ['career', '旅途委托会一直记录，达成目标后领取一次。'],
  ],
  wheel: [['odds', '抽取前可以先看奖品和概率，每天零点刷新次数。']],
  shop: [
    ['equip', '点价格先看确认单，确认后才扣除金币。'],
    ['cat4', '选择声光，可试听铃音和预览滑行特效。'],
    ['cat5', '点主题，再选一幅画或一种转场来预览。'],
  ],
  inventory: [['switch', '可从行囊前往集市，购买更多装扮和碎片。']],
  tune: [
    ['leftHand', '切换操作侧，大圆印和技能键会一起换边。'],
    ['sensitivity', '用灵敏度调整转向幅度。'],
    ['transitions', '可随时关闭翻页转场，减少画面运动。'],
    ['resetGuide', '点重新学习，恢复当前旅人的全部新手提示。'],
  ],
  records: [['mode', '切换到公平挑战，核验后的通关或无尽成绩可以上榜。']],
  race: [
    ['recover', '断线时比赛仍会继续，在这里重新接入原房间。'],
    ['sync', '刷新云端旅历。若有未收回的回执，将先核对结果。'],
    ['relay', '同一设备两人轮流挑战，中途会停下来交接。'],
  ],
  rooms: [
    ['code', '拿到房间码后在这里输入。口令会在确认加入后单独询问。'],
    ['join0', '点加入查看邀请，确认后才进入房间。'],
  ],
  room: [
    ['share', '只分享房间码，口令请私下告知旅伴。'],
    ['recruit', '公开房可到大厅发布邀请，邀请在线旅伴同游。'],
    ['invite', '在旅伴名册里点开好友名片，单独邀请入房。'],
    ['leave', '这里可以退出等待中的房间。'],
  ],
  rankings: [
    ['route', '点航线名，切换要查看的关卡。'],
    ['fair', '公平挑战统一起点，只有经核验的成绩才会上榜。'],
  ],
  people: [
    ['member0', '点开名片就能写私信或邀请同行。'],
    ['outgoing', '在已发出页点名片，可以撤回好友申请。'],
  ],
  inbox: [
    ['invites', '同行邀请会放在这里，打开后可查看房间。'],
    ['bulletin', '在这里读驿站公告，带奖励的公告单独放在补偿页。'],
    ['requests', '点好友申请，查看发来请求的旅人。'],
  ],
  message: [['join', '先查看邀请，确认后才会加入房间。']],
  lobby: [['stickers', '装备风铃寄语后可以发送三种表情。']],
};
export function lessons(page, stage, main, hot, club) {
  const active = (id) => hot.find((control) => control.id === id);
  const options = [];
  function add(id, text, tag = stage + '/' + id) {
    const control = active(id);
    if (control && !options.some((l) => l.control === control))
      options.push({ key: tag, control, text });
  }
  if (stage === 'create' && page.private)
    add('open', '点建立房间，再设置 4 至 64 位口令。', 'create/password');
  if (stage === 'create' && !page.private && page.visitedType)
    add('open', '公开房会出现在房间列表，可在大厅发布邀请。', 'create/public');
  if (stage === 'room' && club?.seat?.players.length === 1) {
    add('share', '可以分享邀请链接，口令不会随链接发出。');
  }
  if (
    stage === 'lobby' &&
    club?.seat?.visibility === 'public' &&
    club.seat.status === 'waiting' &&
    !club.seat.locked &&
    !club.seat.quickMatch
  ) {
    add('invite', '点发布邀请，确认后大厅里的旅人就能看到。');
  }
  if (stage === 'contact') {
    const kind = active('relation')?.title.split(' · ')[0];
    if (kind)
      add(
        'relation',
        {
          添加好友: '发送好友申请，等对方同意后就能在好友页找到。',
          撤回申请: '可以撤回尚未被接受的申请。',
          同意申请: '点同意结为好友，也可以婉拒申请。',
          解除好友: '点这里可解除好友关系，需再确认一次。',
        }[kind],
        'contact/' + kind,
      );
    if (club?.seat?.status === 'waiting' && !club.seat.quickMatch)
      add('invite', '向这位旅人寄出房间邀请，不会附上口令。');
    add('write', '写一封只有你与对方能读到的私信。');
    add('stickers', '已装备的表情也可以通过私信寄出。');
  }
  if (stage === 'tasks') {
    const button = hot.find((b) => b.title === '领取');
    if (button) add(button.id, '完成委托后点领取，金币与碎片会直接放进行囊。', 'tasks/reward');
  }
  if (stage === 'inventory' && active('equip')?.title === '去镶嵌')
    add('equip', '点去镶嵌，选择阶级并佩戴这种符文。', 'inventory/socket');
  if (stage === 'wheel' && active('spin')?.title?.includes('金币'))
    add('spin', '今日免费次数已用完。花金币前会再次确认。', 'wheel/paid');
  if (stage === 'shop' && active('preview')?.title === '试听')
    add('preview', '打开音效，再点试听，听一听拾星时的声音。', 'shop/listen');
  if (stage === 'gear' && active('bracer')?.title === '穿戴')
    add('bracer', '购入后点穿戴，下次启程即可减伤。', 'gear/wear');
  if (main) add(main[0], main[1], stage);
  for (const [id, text] of extra[stage] ?? []) add(id, text);
  return options;
}
