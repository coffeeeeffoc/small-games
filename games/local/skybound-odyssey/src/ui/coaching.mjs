// Match lessons against actual enabled controls. Skip never acknowledges a
// future purchase, claim, password or other action which is not available yet.
const extra = {
  hub: [['records', '查看成绩、分享航线']],
  profile: [
    ['attributes', '对比初始属性与配装加成'],
    ['inventory', '更换头像与装饰'],
  ],
  heroes: [
    ['pose', '轻触英雄切换姿态'],
    ['attributes', '查看英雄属性与配装加成'],
    ['choose', '已拥有可出战，金币可提前解锁'],
  ],
  attributes: [
    ['compare', '切换初始属性对比'],
    ['guide', '查看成长与竞逐规则'],
  ],
  gear: [
    ['helmet', '头盔减轻金门、落石伤害'],
    ['angel', '守护天使每程复活一次'],
  ],
  runes: [
    ['forge', '3 枚同名同阶碎片合成，佩戴同步升阶'],
    ['shop', '集市、委托、升级和转盘可得碎片'],
  ],
  talents: [['reset', '免费重置，返还全部点数']],
  tasks: [
    ['weekly', '周一零点刷新，提前领奖'],
    ['career', '旅途委托长期有效，仅领一次'],
  ],
  wheel: [['odds', '查看抽取概率，零点刷新次数']],
  shop: [
    ['equip', '确认购买才扣金币'],
    ['cat4', '试听铃音、预览特效'],
    ['cat5', '预览主题和转场'],
  ],
  inventory: [['switch', '集市可购装扮及碎片']],
  tune: [
    ['leftHand', '起跳与技能键一同换边'],
    ['sensitivity', '调整转向灵敏度'],
    ['transitions', '关闭转场，减少动态'],
    ['resetGuide', '恢复本旅人的新手提示'],
  ],
  records: [['mode', '公平挑战成绩核验后上榜']],
  race: [
    ['recover', '断线比赛继续，可重接房间'],
    ['sync', '同步旅历，优先核对待确认成绩'],
    ['relay', '同机轮流，自动停下交接'],
  ],
  rooms: [
    ['code', '输入房间码，确认时另填口令'],
    ['join0', '查看邀请，确认后加入'],
  ],
  room: [
    ['share', '仅分享房间码，口令私下告知'],
    ['recruit', '在大厅招募在线旅伴'],
    ['invite', '打开好友名片发邀请'],
    ['leave', '可退出等待中的房间'],
  ],
  rankings: [
    ['route', '切换榜单航线'],
    ['fair', '统一属性，核验成绩后上榜'],
  ],
  people: [
    ['member0', '打开名片私信或邀请'],
    ['outgoing', '打开名片可撤回申请'],
  ],
  inbox: [
    ['invites', '查看同行邀请'],
    ['bulletin', '带奖励的公告在补偿页'],
    ['requests', '查看收到的好友申请'],
  ],
  message: [['join', '查看邀请，确认后入房']],
  lobby: [['stickers', '装备风铃寄语可发表情']],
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
    add('open', '建立房间时设 4–64 位口令', 'create/password');
  if (stage === 'create' && !page.private && page.visitedType)
    add('open', '公开房列入列表，可在大厅招募', 'create/public');
  if (stage === 'room' && club?.seat?.players.length === 1) {
    add('share', '分享链接不会附带口令');
  }
  if (
    stage === 'lobby' &&
    club?.seat?.visibility === 'public' &&
    club.seat.status === 'waiting' &&
    !club.seat.locked &&
    !club.seat.quickMatch
  ) {
    add('invite', '确认后发布至大厅');
  }
  if (stage === 'contact') {
    const kind = active('relation')?.title.split(' · ')[0];
    if (kind)
      add(
        'relation',
        {
          添加好友: '对方同意后成为好友',
          撤回申请: '撤回待回复申请',
          同意申请: '同意或婉拒好友申请',
          解除好友: '确认后解除好友',
        }[kind],
        'contact/' + kind,
      );
    if (club?.seat?.status === 'waiting' && !club.seat.quickMatch)
      add('invite', '邀请不附带房间口令');
    add('write', '双方可见的私信');
    add('stickers', '发送已装备的表情');
  }
  if (stage === 'tasks') {
    const button = hot.find((b) => b.title === '领取');
    if (button) add(button.id, '领取金币及碎片', 'tasks/reward');
  }
  if (stage === 'inventory' && active('equip')?.title === '去镶嵌')
    add('equip', '选择阶级镶嵌符文', 'inventory/socket');
  if (stage === 'wheel' && active('spin')?.title?.includes('金币'))
    add('spin', '免费次数已用完，需确认付费', 'wheel/paid');
  if (stage === 'shop' && active('preview')?.title === '试听')
    add('preview', '开启音效后可试听拾星铃音', 'shop/listen');
  if (stage === 'gear' && active('bracer')?.title === '穿戴')
    add('bracer', '穿戴后下次启程生效', 'gear/wear');
  if (main) add(main[0], main[1], stage);
  for (const [id, text] of extra[stage] ?? []) add(id, text);
  return options;
}
