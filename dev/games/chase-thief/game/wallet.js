export const STICKERS = [
  { id: 'hello', text: '挥手 · 你好' },
  { id: 'taunt', text: '接招 · 看我的' },
  { id: 'praise', text: '鼓掌 · 好球' },
];
export const GOODS = [
  { id: 'jade', slot: '棋子', name: '青玉镶环', price: 70, detail: '棋面边缘增加一圈玉色嵌线' },
  { id: 'chime', slot: '声音', name: '瓷铃清音', price: 80, detail: '相撞时响起短促瓷铃声' },
  { id: 'bloom', slot: '碰撞', name: '金箔星芒', price: 90, detail: '碰撞与落袋时迸出金色星芒' },
  { id: 'walnut', slot: '棋桌', name: '暮色胡桃', price: 100, detail: '较深的暖木色棋面' },
  {
    id: 'salute',
    slot: '回复',
    name: '抱拳承让',
    price: 60,
    detail: '解锁棋友留言快捷语「承让了！」',
  },
  {
    id: 'tea-stickers',
    slot: '表情',
    name: '茶会表情包',
    price: 25,
    days: 7,
    detail: '七天内可在私信和对战发送「接招」「好球」',
  },
  {
    id: 'west-seat',
    slot: '布局',
    name: '西席棋桌',
    price: 45,
    detail: '将撤杆区移到滑杆左侧，方便左手操作',
  },
  {
    id: 'moon-court',
    slot: '首页',
    name: '月下庭院',
    price: 80,
    detail: '以靛蓝色月夜庭院装扮首页',
  },
  {
    id: 'red-queen',
    slot: '头像',
    name: '红后棋徽',
    price: 45,
    detail: '用绯红棋后徽章替换首页棋手头像',
  },
  { id: 'laurel', slot: '装饰', name: '桂冠金环', price: 40, detail: '金花桂叶与红宝石环绕头像' },
  { id: 'seaglass', slot: '棋桌', name: '青瓷棋面', price: 85, detail: '青釉棋面与原木台边' },
  { id: 'plum-rim', slot: '棋子', name: '梅花嵌边', price: 55, detail: '棋子边缘嵌入五瓣梅花' },
  { id: 'ice-spark', slot: '碰撞', name: '冰晶碎光', price: 65, detail: '相撞时飞出四枚蓝色冰晶' },
  { id: 'amber-court', slot: '首页', name: '夕照庭院', price: 75, detail: '金红夕照落入庭院' },
  {
    id: 'jade-seal',
    slot: '头像',
    name: '碧玉方印',
    price: 50,
    detail: '镶金方印，中央嵌一方青玉',
  },
  {
    id: 'coral-frame',
    slot: '装饰',
    name: '珊瑚珠边',
    price: 35,
    detail: '珊瑚花与珍珠环绕棋手头像',
  },
  {
    id: 'sea-glass',
    slot: '主题色',
    name: '海盐青',
    price: 30,
    detail: '海青底色与薄荷色按钮，保留当前布局与图标',
  },
  {
    id: 'sakura',
    slot: '主题色',
    name: '绯樱红',
    price: 45,
    detail: '绯红底色与樱粉色按钮，保留当前布局与图标',
  },
  {
    id: 'starlight',
    slot: '主题风格',
    name: '星辉剧场',
    price: 100,
    detail: '星芒背景、星徽图标与双排入口，默认星空紫',
  },
  {
    id: 'bamboo',
    slot: '主题风格',
    name: '青竹棋馆',
    price: 120,
    detail: '竹影背景、方印图标与横排菜单，默认松竹绿',
  },
  {
    id: 'instant',
    slot: '转场',
    name: '无转场',
    price: 30,
    detail: '翻页时直接显示下一页，保留转盘、击球等动效',
  },
  {
    id: 'dissolve',
    slot: '转场',
    name: '柔和淡出',
    price: 40,
    detail: '当前页面渐渐淡出，露出下一页',
  },
  {
    id: 'slide',
    slot: '转场',
    name: '横向滑页',
    price: 50,
    detail: '向左滑出当前页，返回时向右滑出',
  },
  {
    id: 'zoom',
    slot: '转场',
    name: '轻盈缩放',
    price: 60,
    detail: '当前页面向中心收拢，返回时轻轻放大',
  },
];
export const LOCAL_GOODS = GOODS.filter((item) => !['tea-stickers', 'salute'].includes(item.id));

// Each game supplies its own art and wording. Pricing, ownership, expiry and draw
// probabilities use the same contract on the client and on the authoritative server.
export function gameGoods(game) {
  if (game === 'ashfall-front' || game === 'vibeJam-myself-nullrange') {
    const flight = game === 'vibeJam-myself-nullrange';
    return [
      {
        id: 'aurora',
        slot: '皮肤',
        name: flight ? '极光掠影' : '寒钢护甲',
        price: 25,
        detail: flight ? '蓝绿合金蒙皮，翠绿识别条与尾焰。' : '冷蓝装甲与冰晶面罩。',
      },
      {
        id: 'ember',
        slot: '皮肤',
        name: flight ? '赤焰战隼' : '熔钢战甲',
        price: 35,
        detail: flight ? '熔岩红涂装与橙色加力尾焰。' : '暗红护甲，熔炉色战术背心。',
      },
      {
        id: 'polar',
        slot: '主题色',
        name: '冰川蓝',
        price: 18,
        detail: '行动按钮与选中标记切换为清蓝色。',
      },
      {
        id: 'copper',
        slot: '主题色',
        name: '烈日金',
        price: 18,
        detail: '行动按钮与选中标记切换为暖金色。',
      },
      {
        id: 'tactical',
        slot: '主题',
        name: flight ? '夜航简报' : '前线战术桌',
        price: 40,
        detail: '基地改为纵向指令栏，重要行动排在上方。',
      },
      {
        id: 'comet',
        slot: '特效',
        name: flight ? '星轨' : '离子曳光',
        price: 30,
        detail: flight ? '蓝紫色翼尖尾迹，开启减弱动态后隐藏。' : '子弹留下高亮的冰蓝色曳光。',
      },
      {
        id: 'shutter',
        slot: '转场',
        name: flight ? '机库舱门' : '合金护闸',
        price: 20,
        detail: '进入基地时钢制闸门短暂开启，可减弱动态。',
      },
      {
        id: 'tea-stickers',
        slot: '表情',
        name: '战友礼',
        price: 20,
        detail: '在大厅与私信中发送纪念贴纸。',
      },
    ];
  }
  if (game === 'carrom-club') return GOODS;
  if (game === 'letters-words2')
    return [
      ['dusk', '主题', '橘子晚霞', 30, '夕阳落在港湾，灯塔亮起暖橙灯火。'],
      ['polar', '主题', '极光夜航', 40, '深色手记、月光海岸和极光灯塔。'],
      ['jade', '主题色', '翡翠绿', 15, '操作按钮与进度标记改为翡翠绿。'],
      ['berry', '主题色', '树莓红', 15, '操作按钮与进度标记改为树莓红。'],
      ['drop', '音效', '水滴', 15, '回答正确时响起清脆的水滴声。'],
      ['ink', '音效', '盖章', 15, '回答正确时响起印章的轻响。'],
      ['spark', '特效', '金色星屑', 20, '回答正确时，金色星屑向两侧散开。'],
      ['bubble', '特效', '海上泡沫', 20, '答对时浮起透明的海洋气泡。'],
      ['sail', '转场', '扬帆', 20, '新一页从右边轻轻滑入。'],
      ['iris', '转场', '望远镜', 25, '圆形视野展开，露出下一页。'],
      ['boat', '头像', '小帆船', 10, '把本机手记头像换成海上帆船。'],
      ['compass', '头像', '罗盘', 10, '把本机手记头像换成黄铜罗盘。'],
    ].map(([id, slot, name, price, detail]) => ({ id, slot, name, price, detail }));
  if (game === 'travel-bund')
    return [
      ['amber', '主题', '琥珀晚霞', 30, '窗光、江面和菜单染成暖铜色。'],
      ['silver', '主题', '江夜银蓝', 40, '低饱和的冷色夜景，配银蓝色按钮。'],
      ['jade', '主题色', '翡翠', 20, '导航标记与菜单主色换成薄荷绿。'],
      ['rose', '主题色', '玫瑰', 20, '导航标记与菜单主色换成胭脂红。'],
      ['range', '皮肤', '航海罗盘', 25, '将顶部方向刻度换成圆形航海罗盘。'],
      ['camera', '头像', '红衣旅人', 15, '红衣旅人的头像显示在个人资料中。'],
      ['jazz', '头像', '街头乐手', 15, '乐手的头像显示在个人资料中。'],
      ['stamp', '装饰', '老邮戳', 25, '头像旁加盖一枚金色邮戳。'],
      ['tea-stickers', '表情', '同行暗号', 20, '七天内可以使用漫游社的专属表情。', 7],
      ['glints', '特效', '碎金', 25, '找到线索或认出目标时洒出金色光点。'],
      ['bell', '音效', '江海关', 20, '找到线索时响起钟声。'],
      ['iris', '转场', '光圈', 15, '切换画面时光圈开启。'],
      ['fade', '转场', '入夜', 15, '切换页面时从夜色中渐显。'],
    ].map(([id, slot, name, price, detail, days]) => ({
      id,
      slot,
      name,
      price,
      detail,
      ...(days ? { days } : {}),
    }));
  if (game === 'courtyard-chess') {
    const pieces = [
      '河滩石子',
      '折枝',
      '土坷垃',
      '枣木',
      '青瓷',
      '岫玉',
      '大理石',
      '玻璃球',
      '塑料扣',
      '核桃仁',
      '珍珠',
      '青金石',
      '琥珀',
      '毛栗子',
      '梧桐叶',
      '小铜钱',
    ];
    // Index zero is always available. Removing a skin brings back the river stones.
    return [
      ...pieces.slice(1).map((name, i) => ({
        id: 'piece-' + (i + 1),
        slot: '皮肤',
        name,
        price: i < 2 ? 10 : 20 + 5 * (i % 5),
        detail: '两边都用' + name + '下棋。看外圈的红色和蓝色，就能分清谁的棋。',
      })),
      ...['院里小伙伴', '雪地小队', '秋游小队'].map((name, i) => ({
        id: 'cast-' + i,
        slot: '皮肤',
        name,
        price: 30 + i * 10,
        detail: '狼羊棋用狼和羊，小猫钓鱼用猫和鱼。',
      })),
      ...['榉木格', '青玉台', '黑板报'].map((name, i) => ({
        id: 'board-' + i,
        slot: '棋盘',
        name,
        price: 15 + i * 10,
        detail: '给棋盘换个样子。棋子的摆法和走法都不变。',
      })),
      {
        id: 'dusk',
        slot: '主题',
        name: '萤火小院',
        price: 35,
        detail: '换上夏夜院落与蓝绿色的萤光。',
      },
      {
        id: 'dawn',
        slot: '主题',
        name: '金秋放学',
        price: 35,
        detail: '树梢洒下金光，落叶缓缓飘过棋桌。',
      },
      {
        id: 'willow',
        slot: '主题',
        name: '溪边柳荫',
        price: 30,
        detail: '绿柳、石桥、小白鸭，树荫下一起下棋。',
      },
      {
        id: 'snow',
        slot: '主题',
        name: '雪后暖灯',
        price: 35,
        detail: '老屋挂起灯笼，在积雪中守住阵脚。',
      },
      {
        id: 'peach',
        slot: '主题',
        name: '桃花校门',
        price: 30,
        detail: '放学铃响，先在校门口下一盘。',
      },
      ...['眼镜同桌', '小棒球队', '橘猫', '大黄', '小白兔', '小青蛙'].map((name, i) => ({
        id: 'face-' + (i === 0 ? 7 : i + 10),
        slot: '头像',
        name,
        price: 15,
        detail: '在棋摊上换一个新头像。',
      })),
      {
        id: 'chime',
        slot: '音效',
        name: '瓷碗叮咚',
        price: 15,
        detail: '落子时响起清脆的瓷器敲击声。',
      },
      ...gameGoods('cops-robbers').filter((item) => !['主题', '皮肤', '头像'].includes(item.slot)),
      { id: 'portrait', slot: '头像', name: '小棋手', price: 15, detail: '换上小棋手头像。' },
    ];
  }
  if (game === 'cage-rescue')
    return [
      ['harbour', '主题', '月光钟楼', 40, '漫天星光下，循着港城灯火返航。'],
      ['sand', '主题', '金砂热气球', 45, '穿越沙丘，寻找橙色气球与绿洲。'],
      ['lagoon', '主题', '秘境瀑布', 55, '穿过常青丛林，从遗迹升空。'],
      ['festival', '主题', '千灯之夜', 55, '繁星与纸灯映亮山城。'],
      ['frost', '主题', '冰晶城堡', 60, '雪山上的冰宫，银白色机翼。'],
      ['harvest', '主题', '麦浪风车', 65, '迎着晚霞飞过云上农庄。'],
      ['sea-glass', '主题色', '海盐青', 20, '按钮和标记换成海风的颜色。'],
      ['sakura', '主题色', '山茶红', 20, '红围巾般的珊瑚色按钮和标记。'],
      ['lilac', '主题色', '鸢尾紫', 25, '为按钮和标记铺上柔和花色。'],
      ['jet', '皮肤', '蓝鲸号', 35, '深蓝色喷射艇，尾部留下白色气泡。'],
      ['sparrow', '皮肤', '红雀号', 45, '红金羽翼与闪亮的尾焰。'],
      ['glider', '皮肤', '萤火号', 50, '薄荷绿机身，翼尖发出萤光。'],
      ['portrait', '头像', '银翼工程师', 15, '首页和个人档案换上蓝盔工程师。'],
      ['medal', '头像', '急救先锋', 15, '首页和个人档案换上白盔医疗员。'],
      ['laurel', '装饰', '金翼星章', 25, '个人头像佩戴双翼星章。'],
      ['tea-stickers', '表情', '飞行手势', 20, '装备后可发「接招」「漂亮」两种表情。', 7],
      ['bloom', '特效', '星星雨', 30, '破笼与接应时迸出更多金色星星。'],
      ['ice-spark', '特效', '泡泡浪', 30, '蓝色泡泡随救援飞溅。'],
      ['chime', '音效', '水晶风铃', 20, '击球与接应时响起清透和弦。'],
      ['slide', '转场', '顺风', 15, '横向滑入，返回沿原路退回。'],
      ['zoom', '转场', '起飞', 15, '视野轻轻靠近新页面。'],
      ['dissolve', '转场', '穿云', 15, '云雾间渐渐显现新页面。'],
    ].map(([id, slot, name, price, detail, days]) => ({
      id,
      slot,
      name,
      price,
      detail,
      ...(days ? { days } : {}),
    }));
  if (game === 'chase-thief')
    return [
      {
        id: 'lagoon',
        slot: '主题',
        name: '薄荷小巷',
        price: 30,
        detail: '青绿百叶与海风，搭配凉爽的薄荷色控件。',
      },
      {
        id: 'citrus',
        slot: '主题',
        name: '橘子码头',
        price: 35,
        detail: '晴日果市，橘黄棚布与海蓝木窗。',
      },
      {
        id: 'dusk',
        slot: '主题',
        name: '星灯夜航',
        price: 60,
        detail: '深蓝街道亮起冷紫灯光，金色金币更显眼。',
      },
      {
        id: 'dawn',
        slot: '主题',
        name: '追光落日',
        price: 45,
        detail: '蜜橘天际线与晚霞下的暖色路面。',
      },
      {
        id: 'blossom',
        slot: '主题',
        name: '花见春风',
        price: 50,
        detail: '樱花色的街巷，搭配柔粉色屋顶与花瓣。',
      },
      { id: 'frost', slot: '皮肤', name: '冰川白', price: 25, detail: '云白运动外套，海蓝饰边。' },
      { id: 'jade', slot: '皮肤', name: '风行绿', price: 30, detail: '翠绿外套，白色竞速条。' },
      { id: 'berry', slot: '皮肤', name: '莓果红', price: 30, detail: '红色运动夹克，明黄挎包。' },
      {
        id: 'violet',
        slot: '皮肤',
        name: '夜巡紫',
        price: 40,
        detail: '紫罗兰运动夹克，浅紫袖口。',
      },
      {
        id: 'sea-glass',
        slot: '主题色',
        name: '海盐青',
        price: 15,
        detail: '独立改变按钮主色，保留街区。',
      },
      {
        id: 'sakura',
        slot: '主题色',
        name: '珊瑚红',
        price: 15,
        detail: '按钮与选中项换上珊瑚红。',
      },
      {
        id: 'bloom',
        slot: '特效',
        name: '金色焰火',
        price: 25,
        detail: '冲刺时身边飞出金色星星。',
      },
      {
        id: 'ice-spark',
        slot: '特效',
        name: '蓝星轨迹',
        price: 25,
        detail: '冲刺释放冰蓝色光环。',
      },
      {
        id: 'chime',
        slot: '音效',
        name: '玻璃风铃',
        price: 20,
        detail: '收集失物时奏响清亮的风铃。',
      },
      {
        id: 'portrait',
        slot: '头像',
        name: '橙衣飞客',
        price: 15,
        detail: '个人名片换成蒙面小贼。',
      },
      { id: 'laurel', slot: '装饰', name: '星光徽章', price: 15, detail: '在头像上佩戴一枚金星。' },
      {
        id: 'tea-stickers',
        slot: '表情',
        name: '赛场应援',
        price: 15,
        days: 7,
        detail: '在聊天中发送「接招」「漂亮」。',
      },
      {
        id: 'slide',
        slot: '转场',
        name: '侧身闪过',
        price: 15,
        detail: '界面沿移动方向滑入，返回方向相反。',
      },
      { id: 'zoom', slot: '转场', name: '弹力跳', price: 15, detail: '切换时新页面轻盈弹入。' },
      {
        id: 'dissolve',
        slot: '转场',
        name: '云雾淡入',
        price: 10,
        detail: '短暂的浅色云雾软化切换。',
      },
    ];
  if (game === 'tetracube')
    return [
      {
        id: 'pulse',
        slot: '补给',
        name: '消层脉冲',
        price: 30,
        detail: '经典每局一次。清掉最高一层，不加分，本局不入榜。',
      },
      {
        id: 'swap',
        slot: '补给',
        name: '量子换块',
        price: 15,
        detail: '经典每局一次。随机换一个不同的方块，本局不入榜。',
      },
      {
        id: 'slow',
        slot: '补给',
        name: '时间沙漏',
        price: 15,
        detail: '经典每局一次。12 秒内自动下落减半，本局不入榜。',
      },
      {
        id: 'prism',
        slot: '皮肤',
        name: '星切晶体',
        price: 55,
        detail: '方块带有透亮的金边与晶面高光。',
      },
      {
        id: 'dawn',
        slot: '主题',
        name: '蜜桃星港',
        price: 45,
        detail: '粉金行星和紫霞，配莓果色控制台。',
      },
      {
        id: 'chime',
        slot: '音效',
        name: '浮空八音盒',
        price: 25,
        detail: '移动与落定变成清亮的八音盒和弦。',
      },
      {
        id: 'dusk',
        slot: '主题',
        name: '极光冰湖',
        price: 45,
        detail: '极光与冰晶相映，配深海青控制台。',
      },
      {
        id: 'sea-glass',
        slot: '主题色',
        name: '海盐青',
        price: 20,
        detail: '主按钮换上薄荷青，不改变星空。',
      },
      {
        id: 'sakura',
        slot: '主题色',
        name: '樱花粉',
        price: 20,
        detail: '主按钮换上珊瑚粉，不改变星空。',
      },
      {
        id: 'sunset',
        slot: '皮肤',
        name: '落日软糖',
        price: 40,
        detail: '蜜桔、粉桃和青柠糖块，保留落影。',
      },
      {
        id: 'bloom',
        slot: '特效',
        name: '星河花火',
        price: 30,
        detail: '消层和命中时绽放一圈金色星星。',
      },
      {
        id: 'ice-spark',
        slot: '特效',
        name: '冰晶涟漪',
        price: 25,
        detail: '落地时泛起冰蓝光环。',
      },
      {
        id: 'tea-stickers',
        slot: '表情',
        name: '喵星应援',
        price: 20,
        days: 7,
        detail: '七天内解锁两张贴纸，聊天和对局都能用。',
      },
      {
        id: 'portrait',
        slot: '头像',
        name: '橘星船长',
        price: 15,
        detail: '用橘猫船长作为个人头像。',
      },
      {
        id: 'laurel',
        slot: '装饰',
        name: '流星轨道',
        price: 20,
        detail: '个人头像外绕着一枚流星。',
      },
      { id: 'slide', slot: '转场', name: '引力滑行', price: 20, detail: '切换页面时平滑滑入。' },
      { id: 'zoom', slot: '转场', name: '轻盈跳跃', price: 20, detail: '切换页面时轻弹入场。' },
      {
        id: 'dissolve',
        slot: '转场',
        name: '星雾渐显',
        price: 15,
        detail: '新页面从薄雾里渐渐显现。',
      },
    ];
  const chess = game === 'xiangqi-five',
    street = game === 'cops-robbers-realtime';
  return [
    {
      id: 'dusk',
      slot: '主题',
      name: chess ? '月下松风' : street ? '极夜港湾' : '深蓝海湾',
      price: 45,
      detail: '夜色背景与星点装饰',
    },
    {
      id: 'dawn',
      slot: '主题',
      name: chess ? '霜林晚照' : street ? '霞光赛道' : '暖阳小镇',
      price: 65,
      detail: '暖色背景与飘落的金叶',
    },
    {
      id: 'sea-glass',
      slot: '主题色',
      name: '海盐青',
      price: 20,
      detail: '切换按钮与选择框的主色',
    },
    { id: 'sakura', slot: '主题色', name: '绯樱红', price: 25, detail: '切换按钮与选择框的主色' },
    {
      id: 'costume',
      slot: '皮肤',
      name: chess ? '玉石棋子' : street ? '夜行搭档' : '金帽巡逻队',
      price: 30,
      detail: chess ? '替换棋盘上的红黑棋子材质' : '替换双方的对局造型',
    },
    { id: 'laurel', slot: '装饰', name: '鎏金桂冠', price: 25, detail: '为头像戴上金色冠饰' },
    {
      id: 'portrait',
      slot: '头像',
      name: chess ? '执扇棋友' : street ? '橙衣飞客' : '橘帽小子',
      price: 15,
      detail: '替换主界面的个人头像',
    },
    {
      id: 'tea-stickers',
      slot: '表情',
      name: '对局表情包',
      price: 20,
      days: 7,
      detail: '解锁聊天室与对局中的「接招」「漂亮」',
    },
    { id: 'bloom', slot: '特效', name: '金色星芒', price: 20, detail: '行动时绽放金色星芒' },
    { id: 'ice-spark', slot: '特效', name: '冰蓝流光', price: 30, detail: '行动时飞出蓝色光环' },
    { id: 'dissolve', slot: '转场', name: '柔和淡入', price: 15, detail: '下一页从暗处渐渐显现' },
    {
      id: 'slide',
      slot: '转场',
      name: '横向滑页',
      price: 15,
      detail: '下一页从右侧滑入，返回时从左侧滑入',
    },
    {
      id: 'zoom',
      slot: '转场',
      name: '轻盈缩放',
      price: 15,
      detail: '下一页从中心放大，返回时轻轻缩回',
    },
  ];
}

export const CLUB_TASKS = [
  { id: 'first', label: '完成首局', target: 1, coins: 20 },
  { id: 'three', label: '完成三局', target: 3, coins: 40 },
  { id: 'ten', label: '完成十局', target: 10, coins: 80 },
];
// Day strings come from the same Shanghai clock as the sign-in / draw ledger.
export function rescueWeek(day) {
  const monday = new Date(day + 'T00:00:00Z');
  monday.setUTCDate(monday.getUTCDate() - ((monday.getUTCDay() + 6) % 7));
  return monday.toISOString().slice(0, 10);
}
export function countRescueGame(wallet, day) {
  wallet.lastPlayed = day;
  const week = rescueWeek(day);
  wallet.weekPlays = wallet.playWeek === week ? wallet.weekPlays + 1 : 1;
  wallet.playWeek = week;
}
export function claimTask(wallet, id) {
  const task = CLUB_TASKS.find((t) => t.id === id);
  const key = 'task:' + id;
  if (!task || wallet.games < task.target) return '还未达成任务';
  if (wallet.receipts.includes(key)) return '这项任务已经领取';
  wallet.balance += task.coins;
  wallet.receipts.push(key);
  return '任务完成 · +' + task.coins + ' 金币';
}

// Calendar days use the same UTC+8 date as the authoritative sign-in and spin.
export function clubPeriods(at) {
  const date = new Date(at + 8 * 3600000);
  const day = date.toISOString().slice(0, 10);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return { day, week: date.toISOString().slice(0, 10) };
}
export function countClubPlay(wallet, at) {
  const { day, week } = clubPeriods(at);
  wallet.dailyCount = wallet.lastPlayed === day ? (wallet.dailyCount || 0) + 1 : 1;
  wallet.weeklyCount = wallet.lastWeek === week ? (wallet.weeklyCount || 0) + 1 : 1;
  wallet.lastPlayed = day;
  wallet.lastWeek = week;
}
export function clubTasks(wallet, at, weeklyLabel = '本周对局') {
  const { day, week } = clubPeriods(at);
  return [
    {
      id: 'day',
      label: '今日出勤',
      target: 1,
      coins: 15,
      progress: wallet.lastPlayed === day ? wallet.dailyCount : 0,
      claimed: wallet.dayClaim >= day,
      period: day,
    },
    {
      id: 'week',
      label: weeklyLabel,
      target: 5,
      coins: 60,
      progress: wallet.lastWeek === week ? wallet.weeklyCount : 0,
      claimed: wallet.weekClaim >= week,
      period: week,
    },
    ...CLUB_TASKS.map((t) => ({
      ...t,
      progress: wallet.games,
      claimed: wallet.receipts.includes('task:' + t.id),
    })),
  ];
}
export function claimClubTask(wallet, id, at) {
  if (id !== 'day' && id !== 'week') return claimTask(wallet, id);
  const task = clubTasks(wallet, at).find((t) => t.id === id);
  if (task.claimed) return '这项任务已经领取';
  if (!(task.progress >= task.target)) return '还未达成任务';
  wallet[id + 'Claim'] = task.period;
  wallet.balance += task.coins;
  return '任务完成 · +' + task.coins + ' 金币';
}

// Compatibility for existing Harbor builds.
export const chasePeriods = clubPeriods;
export const countChaseGame = countClubPlay;
export const claimChaseTask = claimClubTask;
export const chaseTasks = (wallet, at) => clubTasks(wallet, at, '每周追缉');

export function ownsGood(wallet, id, now = Date.now(), catalog = GOODS) {
  const good = catalog.find((item) => item.id === id);
  return !!good && wallet.owned.includes(id) && (!good.days || wallet.expires?.[id] > now);
}
export function equippedGoods(wallet, now = Date.now(), catalog = GOODS) {
  return Object.fromEntries(
    Object.entries(wallet.equipped).filter(([, id]) => ownsGood(wallet, id, now, catalog)),
  );
}
function grant(wallet, item, now) {
  if (!wallet.owned.includes(item.id)) wallet.owned.push(item.id);
  if (item.days) (wallet.expires ??= {})[item.id] = now + item.days * 86400000;
}
export const SPIN_COST = 30;
export const MAX_PAID_SPINS = 3;
export const SPIN_HISTORY_LIMIT = 8;
export function wheelPrizes(wallet, now, catalog = GOODS) {
  const pool = catalog.filter(
    (item) => item.slot !== '转场' && !ownsGood(wallet, item.id, now, catalog),
  );
  // Angular size is decorative. The same integer weights drive the draw and the odds panel.
  return [
    { coins: 5, percent: 22 },
    { coins: 30, percent: 10 },
    { coins: 10, percent: 24 },
    { coins: 100, percent: 1 },
    { coins: 15, percent: 18 },
    { coins: 50, percent: 5 },
    { coins: 20, percent: 12 },
    { coins: pool.length ? 0 : 60, percent: 8, pool },
  ];
}
function spin(wallet, paid, day, random, now, catalog, video = false) {
  if (wallet.lastDraw > day) return '请检查系统日期';
  const used = wallet.lastDraw === day ? wallet.paidSpins || 0 : 0;
  if (video) {
    if (wallet.lastVideoDraw >= day) return '今日视频加转已领取';
  } else if (paid) {
    if (wallet.lastDraw !== day) return '请先使用今日免费次数';
    if (used >= MAX_PAID_SPINS) return '今日金币转盘次数已用完';
    if (wallet.balance < SPIN_COST) return '金币不足，签到或完成对局可获得金币';
  } else if (wallet.lastDraw === day) return '今天的免费次数已用完';
  const prizes = wheelPrizes(wallet, now, catalog);
  let ticket = random() * 100;
  const index = prizes.findIndex((p) => (ticket -= p.percent) < 0);
  const prize = prizes[index];
  const pool = prize.pool;
  const item = !prize.coins && pool?.length ? pool[Math.floor(random() * pool.length)] : null;
  if (paid) wallet.balance -= SPIN_COST;
  if (video) wallet.lastVideoDraw = day;
  else {
    wallet.lastDraw = day;
    wallet.paidSpins = paid ? used + 1 : 0;
  }
  wallet.lastPrize = { index, id: item?.id || '', coins: prize.coins };
  // Record only successful awards, in the same transaction as the debit and grant.
  const record = { day, paid, ...(video ? { video: true } : {}), coins: prize.coins, id: wallet.lastPrize.id };
  wallet.recentDraws = [record, ...(wallet.recentDraws ?? [])].slice(0, SPIN_HISTORY_LIMIT);
  if (item) {
    grant(wallet, item, now);
    return '获得「' + item.name + '」 · 已放入背包';
  }
  wallet.balance += prize.coins;
  return '获得 ' + prize.coins + ' 金币';
}

export function newWallet() {
  return {
    balance: 0,
    games: 0,
    lastSign: '',
    lastDraw: '',
    paidSpins: 0,
    recentDraws: [],
    owned: [],
    equipped: {},
    expires: {},
    receipts: [],
  };
}
export function clubDay(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}
export function transact(
  wallet,
  action,
  value,
  day = clubDay(),
  random = Math.random,
  now = Date.now(),
  catalog = GOODS,
) {
  const item = catalog.find((x) => x.id === value);
  const rescue = catalog.some((g) => g.id === 'harbour');
  if (action === 'weekly' && rescue) {
    const week = rescueWeek(day);
    if (wallet.playWeek !== week || !(wallet.weekPlays >= 5)) return '本周完成五次挑战或计分对战';
    if (wallet.weekClaim === week) return '本周奖励已领取';
    wallet.weekClaim = week;
    wallet.balance += 60;
    return '周常任务 · +60 金币';
  }
  if (action === 'daily' && (rescue || catalog.some((g) => g.id === 'pulse'))) {
    if (wallet.lastPlayed !== day) return '今天先完成一次挑战或计分对战';
    if (wallet.dailyClaim === day) return '今日奖励已领取';
    wallet.dailyClaim = day;
    wallet.balance += 15;
    return '每日任务 · +15 金币';
  }
  if (item?.slot === '补给' && action !== 'purchase') return '补给可在经典局直接使用';
  if (action === 'sign') {
    if (wallet.lastSign >= day) return '今天已经签过到了';
    wallet.lastSign = day;
    wallet.balance += 30;
    return '签到成功 · +30 金币';
  }
  if (action === 'drawVideo') {
    // A delayed retry must not consume the next day's allowance.
    if (value !== day) return '转盘已跨日，请重新打开';
    return spin(wallet, false, day, random, now, catalog, true);
  }
  if (action === 'draw' || action === 'drawPaid')
    return spin(wallet, action === 'drawPaid', day, random, now, catalog);
  if (item && action === 'purchase') {
    if (ownsGood(wallet, value, now, catalog)) return '已拥有「' + item.name + '」';
    if (wallet.balance < item.price) return '金币不足';
    wallet.balance -= item.price;
    grant(wallet, item, now);
    if (wallet.equipped[item.slot] === value) delete wallet.equipped[item.slot];
    return '已购入「' + item.name + '」';
  }
  if (item && (action === 'equip' || action === 'unequip')) {
    if (!ownsGood(wallet, value, now, catalog)) return '请先购入这件装扮';
    if (action === 'equip') {
      wallet.equipped[item.slot] = value;
      return '已装备「' + item.name + '」';
    }
    if (wallet.equipped[item.slot] === value) delete wallet.equipped[item.slot];
    return '已卸下「' + item.name + '」';
  }
  if (action === 'buy' && item) {
    if (!ownsGood(wallet, value, now, catalog)) {
      if (wallet.balance < item.price) return '金币不足 · 签到和完成对局可获得';
      wallet.balance -= item.price;
      grant(wallet, item, now);
      wallet.equipped[item.slot] = value;
      return '已装备「' + item.name + '」';
    }
    if (wallet.equipped[item.slot] === value) {
      delete wallet.equipped[item.slot];
      return '已恢复默认' + item.slot;
    }
    wallet.equipped[item.slot] = value;
    return '已装备「' + item.name + '」';
  }
  if (['finish', 'bonus'].includes(action) && typeof value === 'string' && value.length) {
    const key = action + '/' + value;
    if (wallet.receipts.includes(key)) return '本局奖励已领取';
    if (action === 'bonus' && !wallet.receipts.includes('finish/' + value)) return '请先完成本局';
    wallet.receipts.push(key);
    wallet.balance += 10;
    if (action === 'finish') wallet.games++;
    return '已领取 10 金币';
  }
  return '当前无法领取';
}
