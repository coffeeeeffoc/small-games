import { WEAPONS, MISSION, text, type Language } from './Data.ts';
type Group = 'basic' | 'advanced' | 'rules';
export const ACTIONS = [
  {
    id: 'aim',
    group: 'basic',
    name: ['瞄准', 'Aim'],
    keys: [],
    binding: 'Mouse',
    touch: ['战场内相对拖动', 'Drag battlefield'],
    description: ['先放大看清目标：固定炮台瞄中心，车辆瞄行进方向前方；根据开火键旁的弹着秒数调整提前量。', 'Zoom in first. Aim at the centre of stationary turrets; lead moving vehicles using the flight time beside FIRE.'],
    event: 'aim',
  },
  {
    id: 'fire',
    group: 'basic',
    name: ['开火', 'Fire'],
    keys: [32],
    binding: 'LMB / Space',
    hold: ['按住左键开火', 'Hold left mouse to fire'],
    tap: ['单击左键开火', 'Click left mouse to fire'],
    touchHold: ['按住开火', 'Hold to fire'],
    touchTap: ['点按开火', 'Tap to fire'],
    touch: ['按住开火键', 'Hold FIRE'],
    description: [
      '速射与榴弹炮按住连射；重型榴弹炮和燃烧弹每次按下只发一发。',
      'Hold Rapid/HE Cannon. Heavy Howitzer and Incendiary fire once per press.',
    ],
    event: 'fire',
  },
  {
    id: 'buttonControls',
    group: 'basic',
    name: ['按钮大小与位置', 'Button size & position'],
    keys: [],
    binding: '',
    touch: ['设置 → 按钮 / 布局', 'Settings → Controls'],
    description: [
      '在设置的「按钮 / 布局」分别调整开火、武器/技能大小（80–150%）。战斗中可直接拖动各按钮，也可暂停后调整；大小会保存，位置仅本局有效。',
      'Settings → Controls adjusts FIRE and weapon/skill sizes (80–150%). Drag buttons in battle or move them while paused. Sizes are saved; positions last for this battle only.',
    ],
  },
  {
    id: 'weapon0',
    group: 'basic',
    name: ['速射炮', 'Rapid'],
    keys: [49],
    binding: '1',
    touch: ['点击速射炮', 'Tap Rapid'],
    description: [
      '适合轻车，但命中范围小：瞄车辆前方短点射，观察弹着再修正。先在火控热身练固定炮台；持续开火会过热。',
      'Best against light vehicles, with a small hit radius. Lead with short bursts and correct after impact. Practise on fixed turrets in Fire Control first; sustained fire overheats.',
    ],
    event: 'weapon',
  },
  {
    id: 'weapon1',
    group: 'basic',
    name: ['榴弹炮', 'HE Cannon'],
    keys: [50],
    binding: '2',
    touch: ['点击榴弹炮', 'Tap HE Cannon'],
    description: [
      `固定威胁与集群：范围攻击，每关 ${WEAPONS[1].ammo} 发。`,
      `Emplacements and groups: area damage, ${WEAPONS[1].ammo} rounds.`,
    ],
    event: 'weapon',
  },
  {
    id: 'weapon2',
    group: 'basic',
    name: ['重型榴弹炮', 'Heavy Howitzer'],
    keys: [51],
    binding: '3',
    touch: ['点按重型榴弹炮，再点开火', 'Tap Heavy Howitzer, then FIRE'],
    description: [
      `重甲：${WEAPONS[2].ammo} 发弹药，${WEAPONS[2].interval} 秒装填；弹着时间随斜距与高度变化。`,
      `Armor: ${WEAPONS[2].ammo} rounds, ${WEAPONS[2].interval}s reload. Flight varies with range and altitude.`,
    ],
    event: 'weapon',
  },
  {
    id: 'weapon3',
    group: 'basic',
    name: ['燃烧弹', 'Incendiary'],
    keys: [53],
    binding: '5',
    touch: ['点击燃烧弹，再点开火', 'Tap Incendiary, then FIRE'],
    description: ['12 发，5 秒装填；半径 8 的火区燃烧 25 秒，阻挡双方车辆，区内车辆可向外退出。', '12 rounds, 5s reload. An 8-unit fire zone lasts 25s, blocking vehicles on both sides while allowing escape.'],
    event: 'weapon',
  },
  {
    id: 'homing',
    group: 'basic',
    name: ['追踪弹', 'Homing'],
    keys: [52],
    binding: '4 / Space',
    touch: ['选追踪 → 点敌人 → 发射', 'Homing → enemy → Launch'],
    description: ['手动锁定敌人后点发射，每次消耗一发。通过战斗补给选择追踪弹 +2 发。', 'Lock an enemy manually, then launch one round. Choose +2 homing rounds from Combat Supply.'],
    event: 'fire',
  },
  {
    id: 'supply',
    group: 'basic',
    name: ['战斗补给', 'Combat Supply'],
    keys: [],
    binding: '',
    touch: ['点击战斗补给或暂停页入口', 'Tap Combat Supply or its pause entry'],
    description: [
      '暂停观看广告，完成后四选一：普通弹追踪60秒、手动追踪弹+2发、射速×1.3持续60秒、弹药补给（榴弹炮+60、重型榴弹炮+24、燃烧弹+6）。领取后倒计时3秒继续；稍后选择保留资格。计时增益期间所有广告暂停，其他时候不限次数。',
      'Pause for an ad, then choose guided regular rounds for 60s, +2 manually fired homing rounds, ×1.3 fire rate for 60s, or +60 HE / +24 Heavy / +6 Incendiary rounds. Claim starts a 3s countdown; Choose Later keeps the reward. Timed buffs block all ads; otherwise ads are unlimited.',
    ],
  },
  {
    id: 'previous',
    group: 'advanced',
    name: ['上一武器', 'Previous'],
    keys: [81],
    binding: 'Q',
    touch: ['直接点击武器', 'Tap a weapon'],
    description: [
      '切换保留各武器热量；重新按下开火。',
      'Switching preserves heat; press FIRE again.',
    ],
    event: 'weapon',
  },
  {
    id: 'next',
    group: 'advanced',
    name: ['下一武器', 'Next'],
    keys: [69],
    binding: 'E',
    touch: ['直接点击武器', 'Tap a weapon'],
    description: ['也可按 1 / 2 / 3 / 5 直接选枪；滚轮用于缩放。', 'Use 1 / 2 / 3 / 5 to select a weapon; wheel zooms.'],
    event: 'weapon',
  },
  {
    "id": "rotateLeft",
    "group": "advanced",
    "name": [
      "视角左转",
      "View left"
    ],
    "keys": [
      37
    ],
    "binding": "←",
    "touch": [
      "点击视角左转（小屏先展开飞行面板）",
      "Tap View left (open FLIGHT on small screens)"
    ],
    "description": [
      "向左旋转查看方位，不改变飞机盘旋方向。",
      "Rotate the view left without changing orbit direction."
    ]
  },
  {
    "id": "rotateRight",
    "group": "advanced",
    "name": [
      "视角右转",
      "View right"
    ],
    "keys": [
      39
    ],
    "binding": "→",
    "touch": [
      "点击视角右转（小屏先展开飞行面板）",
      "Tap View right (open FLIGHT on small screens)"
    ],
    "description": [
      "向右旋转查看方位，小地图保持北向固定。",
      "Rotate the view right. The minimap stays north-up."
    ]
  },
  {
    "id": "orbitLeft",
    "group": "advanced",
    "name": [
      "逆时针",
      "Counterclockwise"
    ],
    "keys": [
      219
    ],
    "binding": "[",
    "touch": [
      "点击逆时针（小屏先展开飞行面板）",
      "Tap Counterclockwise (open FLIGHT on small screens)"
    ],
    "description": [
      "飞机逆时针盘旋；发射位置持续随飞机移动。",
      "Orbit counterclockwise; the firing position moves with the aircraft."
    ]
  },
  {
    "id": "orbitRight",
    "group": "advanced",
    "name": [
      "顺时针",
      "Clockwise"
    ],
    "keys": [
      221
    ],
    "binding": "]",
    "touch": [
      "点击顺时针（小屏先展开飞行面板）",
      "Tap Clockwise (open FLIGHT on small screens)"
    ],
    "description": [
      "飞机顺时针盘旋；已发射炮弹保持原有弹道。",
      "Orbit clockwise; airborne rounds keep their trajectories."
    ]
  },
  {
    "id": "altitudeUp",
    "group": "advanced",
    "name": [
      "升高 +",
      "Climb +"
    ],
    "keys": [
      33
    ],
    "binding": "PageUp",
    "touch": [
      "点击升高 +（小屏先展开飞行面板）",
      "Tap Climb + (open FLIGHT on small screens)"
    ],
    "description": [
      "升高飞机，视野、斜距与弹着时间随之变化。",
      "Climb, changing the view, slant range and flight time."
    ]
  },
  {
    "id": "altitudeDown",
    "group": "advanced",
    "name": [
      "降低 −",
      "Descend −"
    ],
    "keys": [
      34
    ],
    "binding": "PageDown",
    "touch": [
      "点击降低 −（小屏先展开飞行面板）",
      "Tap Descend − (open FLIGHT on small screens)"
    ],
    "description": [
      "降低飞机，重新检查目标与友军的位置。",
      "Descend and check target and friendly positions again."
    ]
  },
  {
    "id": "radiusIn",
    "group": "advanced",
    "name": [
      "靠近 −",
      "Closer −"
    ],
    "keys": [
      188
    ],
    "binding": ",",
    "touch": [
      "点击靠近 −（小屏先展开飞行面板）",
      "Tap Closer − (open FLIGHT on small screens)"
    ],
    "description": [
      "缩小盘旋半径，改变实际距离；与镜头放大不同。",
      "Reduce orbit radius and physical range, independently of optical zoom."
    ]
  },
  {
    "id": "radiusOut",
    "group": "advanced",
    "name": [
      "远离 +",
      "Farther +"
    ],
    "keys": [
      190
    ],
    "binding": ".",
    "touch": [
      "点击远离 +（小屏先展开飞行面板）",
      "Tap Farther + (open FLIGHT on small screens)"
    ],
    "description": [
      "扩大盘旋半径，结合实时弹着时间预留提前量。",
      "Increase orbit radius; use live flight time to judge your lead."
    ]
  },
  {
    id: 'zoomOut',
    group: 'advanced',
    name: ['缩小', 'Zoom −'],
    keys: [189, 109, 90],
    binding: '− / Wheel ↓ / Z',
    touch: ['双指合拢或点击 −', 'Pinch inward or tap −'],
    description: [
      '缩小观察整条路线，最低 0.65×；已经发射的炮弹不随镜头移动。',
      'Zoom out to 0.65× for the route. Airborne shells keep their aim.',
    ],
    event: 'zoom',
  },
  {
    id: 'zoomIn',
    group: 'advanced',
    name: ['放大', 'Zoom +'],
    keys: [187, 107, 88],
    binding: '+ / Wheel ↑ / X',
    touch: ['双指缩放、平移；也可点 +', 'Pinch and drag with two fingers, or tap +'],
    description: [
      '每次点击放大1.5倍；默认上限10×，倍率面板看广告逐档解锁至160×。拖到边缘巡视，定位回到车队。',
      'Each tap zooms in 1.5×; default limit 10×, ads unlock up to 160×. Pan at edges; LOCATE returns to convoy.',
    ],
    event: 'zoom',
  },
  {
    id: 'focus',
    group: 'advanced',
    name: ['临时放大', 'Focus'],
    keys: [],
    binding: 'RMB hold',
    touch: ['使用 + / −', 'Use + / −'],
    description: ['按住右键临时放大3倍，不超过已解锁上限；松开恢复原倍率。', 'Hold RMB for 3× zoom within the unlocked limit; release to restore.'],
    event: 'zoom',
  },
  {
    id: 'sensor',
    group: 'advanced',
    name: ['成像视图', 'View mode'],
    keys: [86],
    binding: 'V',
    touch: ['点击右上视图', 'Tap the top-right view'],
    description: [
      '夜景 / 增强 / 热像循环切换，只改变显示。增强更易辨认地形；方框为友军，菱形为敌军。',
      'Cycle Night / Enhanced / Thermal without changing combat. Enhanced reveals terrain clearly; squares are allies, diamonds are enemies.',
    ],
    event: 'sensor',
  },
  {
    id: 'convoy',
    group: 'advanced',
    name: ['车队指令', 'Convoy'],
    keys: [84],
    binding: 'T',
    touch: ['点击等待 / 继续', 'Tap HOLD / GO'],
    description: [
      '只在下一个待命点停车；等待期间敌人、弹药冷却和倒计时继续。',
      'Stop at the next hold point. Enemies and mission clock keep running.',
    ],
    event: 'hold',
  },
  {
    id: 'locate',
    group: 'advanced',
    name: ['定位车队', 'Locate'],
    keys: [82],
    binding: 'R',
    touch: ['点击定位', 'Tap LOCATE'],
    description: [
      '把视野与准星移回救援车附近，不会重开关卡。',
      'Center the view near the rescue vehicle. Does not restart.',
    ],
    event: 'locate',
  },
  {
    id: 'mission',
    group: 'basic',
    name: ['关卡', 'Level'],
    keys: [77],
    binding: 'M',
    touch: ['点击关卡', 'Tap LEVEL'],
    description: [
      `护送并清除全部威胁：12 辆友军分守车队与 3 处据点，装甲可抵御 80% 敌方地面火力，护卫会弱火力反击。每处至少一辆存活；救援车被毁或任一据点全灭则失败；作战计时显示已用时间，不设超时判负。`,
      `Escort and clear every threat. 12 allies guard the convoy and 3 outposts; armor resists 80% of ground fire and escorts return light fire. Keep a survivor at each post. Losing rescue or a post fails. The clock tracks elapsed time without a time limit.`,
    ],
  },
  {
    id: 'settings',
    group: 'basic',
    name: ['设置', 'Settings'],
    keys: [],
    binding: '',
    touch: ['点击顶部设置', 'Tap top Settings'],
    description: [
      '声音、效果与帮助集中在设置中；打开时暂停关卡。',
      'Sound, effects and help live here. Settings pauses the level.',
    ],
  },
  {
    id: 'help',
    group: 'basic',
    name: ['帮助', 'Help'],
    keys: [72, 191],
    binding: 'H / ?',
    touch: ['设置 → 帮助', 'Settings → Help'],
    description: [
      '打开指南暂停关卡，正文可滚动。从设置进入时，关闭指南返回设置。',
      'Guide pauses the level; scroll to read. When opened from Settings, closing returns there.',
    ],
  },
  {
    id: 'pause',
    group: 'basic',
    name: ['暂停', 'Pause'],
    keys: [80, 27],
    binding: 'P / Esc',
    touch: ['点击暂停', 'Tap PAUSE'],
    description: [
      '暂停冻结世界、炮弹、热量和时间。回来必须重新按下开火。',
      'Pauses world, shells, heat and clock. Press FIRE again on return.',
    ],
  },
  { id: 'priority', group: 'basic', name: ['紧急目标', 'Priority threat'], keys: [], binding: '',
    touch: ['点击红色提示定位', 'Tap red alert to locate'],
    description: ['红框标出即将攻击友军的敌人，数字是开火倒计时。设置中可分别开关语音提示和优先标注；友伤警告始终保留。', 'Red brackets show imminent threats and their firing timer. Settings separately control voice prompts and auto marks; friendly-fire warnings remain.'] },
  {
    id: 'protection',
    group: 'rules',
    name: ['保护区', 'Protected zone'],
    keys: [],
    binding: '',
    touch: ['斜线区域禁止开火', 'Hatched zone: no fire'],
    description: [
      '爆炸范围触及保护区就禁止开火；普通友军只警告，标准模式仍会造成友伤。',
      'Any blast overlap with shelter blocks fire. Other friendlies only warn and can take damage.',
    ],
  },
  {
    id: 'heat',
    group: 'rules',
    name: ['积热与冷却', 'Heat & reload'],
    keys: [],
    binding: '',
    touch: ['看温度条和装填数字', 'Watch heat/reload'],
    description: [
      '热量到 100 过热，冷却到 40 恢复。切枪不会清空热量。',
      'Overheat at 100; resume at 40. Switching does not reset heat.',
    ],
  },
  {
    id: 'flight',
    group: 'rules',
    name: ['弹着提前量', 'Flight time'],
    keys: [],
    binding: '',
    touch: ['瞄准运动方向前方', 'Lead the target'],
    description: [
      '从飞机实际位置发射，斜距与高度影响弹道和时间。瞄准目标未来位置；重炮友伤半径最大。',
      'Rounds launch from the aircraft. Range and altitude affect trajectory and time. Lead moving targets; Heavy has the largest friendly-fire radius.',
    ],
  },
  {
    id: 'rating',
    group: 'rules',
    name: ['撤离评价', 'Debrief'],
    keys: [],
    binding: '',
    touch: ['保护救援车', 'Protect rescue'],
    description: [
      '成功撤离后，评价取决于救援车状况、误伤与友军损失。保护救援车，避免误伤与损失，争取 S。',
      'A successful escort is rated by rescue condition, friendly fire and allied losses. Protect rescue and avoid damage or losses to aim for S.',
    ],
  },
] as const;
export type ActionId = (typeof ACTIONS)[number]['id'];
export function action(id: string) {
  return ACTIONS.find((a) => a.id === id)!;
}
export function bindingLabel(id: string, lang: Language) {
  const binding = action(id).binding;
  return lang === 'en'
    ? binding.replace('LMB', 'Left mouse').replace('RMB hold', 'Hold right mouse')
    : binding
        .replace('LMB', '鼠标左键')
        .replace('Space', '空格')
        .replace('RMB hold', '按住鼠标右键')
        .replace('Mouse', '移动鼠标')
        .replace('Wheel', '滚轮');
}
export function actionLabel(id: string, lang: Language, touch = false, automatic = true) {
  const a = action(id);
  if (a.id === 'fire')
    return text(touch ? (automatic ? a.touchHold : a.touchTap) : automatic ? a.hold : a.tap, lang);
  return `${!touch && a.binding ? bindingLabel(id, lang).split(' / ')[0] + ' · ' : ''}${text(a.name, lang)}`;
}
export const TUTORIAL = ['aim', 'fire', 'hit', 'weapon'] as const;
export function tutorialText(event: string, lang: Language, touch: boolean) {
  if (event === 'weapon')
    return text(
      touch
        ? [
            '点「榴弹炮」对付炮台；重甲出现时用重型榴弹炮。',
            'Tap HE Cannon for turrets. Use Heavy when armor arrives.',
          ]
        : [
            '按 2 切榴弹炮对付炮台；重甲出现时按 3。',
            'Press 2 for turrets. Press 3 when armor arrives.',
          ],
      lang,
    );
  if (event === 'aim')
    return text(
      touch
        ? [
            '双指张开放大，单指把准星拖到菱形敌人前方。',
            'Spread to zoom. Drag to aim ahead of a diamond.',
          ]
        : ['移动鼠标，把准星移到菱形敌人前方。', 'Move the mouse. Aim ahead of a diamond.'],
      lang,
    );
  if (event === 'fire')
    return text(
      touch
        ? ['右手按住开火；左手可以继续瞄准。', 'Hold FIRE with your other thumb. Keep aiming.']
        : ['按住左键开火，松开即停。', 'Hold the left mouse button. Release to stop.'],
      lang,
    );
  if (event === 'hit')
    return text(
      [
        '瞄准目标前方，命中一次。菱形是敌人，方框是友军。',
        'Lead a diamond target and land a hit. Squares are friendly.',
      ],
      lang,
    );
  if (event === 'continue')
    return text(
      [
        '到待命点停稳后，清理前路，再点击车队继续。',
        'Clear the road at the hold point, then tell the convoy to GO.',
      ],
      lang,
    );
  const id =
    event === 'weapon'
      ? 'weapon2'
      : event === 'zoom'
        ? 'zoomIn'
        : event === 'hold'
          ? 'convoy'
          : event;
  const a = action(id);
  return `${text(a.name, lang)} · ${touch ? text(a.touch, lang) : bindingLabel(a.id, lang)} — ${text(a.description, lang)}`;
}
