// Editorial notes use the sense in the sentence, not every possible POS for a word.
import { examples, titleOf } from './lexicon.js';
import { verbs } from './verbs.js';
import { sentenceFor } from './sentences.js';
import { schoolParts } from './word-parts.js';

const extra = new Map([
  ['egg', ['I boiled an egg for breakfast.', '把 egg 里的两个 g 想成并排的两枚蛋。']],
  ['milk', ['Would you like some milk?', '一杯牛奶可以说 a glass of milk。']],
  ['bread', ['We shared a slice of bread.', '一片面包是 a slice of bread。']],
  ['island', ['We took a boat to the island.', 'island 里的 s 不发音。']],
  ["can't", ["I can't find my blue pen.", 'can’t 是 cannot 的缩写，撇号要写上。']],
  [
    'ice-cream',
    ['I bought a chocolate ice-cream.', '常见写法还有 ice cream，这里练带连字符的写法。'],
  ],
  ["don't", ["Please don't feed the birds.", 'don’t 是 do not 的缩写，后面接动词原形。']],
]);
const translations = new Map(
  Object.entries({
    egg: '早餐我煮了一个鸡蛋。',
    milk: '你想喝点牛奶吗？',
    bread: '我们分着吃了一片面包。',
    wave: '一个大浪托起了小船。',
    shell: '我在海滩上发现了一枚粉色的贝壳。',
    sand: '我们在沙地上堆了一座城堡。',
    moon: '一轮满月照亮了夜空。',
    star: '我在夜空中看到一颗明亮的星星。',
    space: '宇航员在太空中度过了一年。',
    forest: '森林里生长着许多树。',
    flower: '花园里长着一朵黄花。',
    leaf: '一片绿叶从树上飘落。',
    river: '这条河流入大海。',
    bird: '一只小鸟飞出了巢。',
    sunshine: '我们坐在户外，沐浴着温暖的阳光。',
    ocean: '太平洋是最大的海洋。',
    island: '我们乘船去了那座岛。',
    breeze: '一阵凉爽的微风吹动了树叶。',
    coffee: '你想来杯咖啡吗？',
    apple: '她午餐吃了一个红苹果。',
    book: '我翻开书，读了一个故事。',
    music: '我在公交车上听音乐。',
    "can't": '我找不到我的蓝色钢笔了。',
    smile: '他对我友好地笑了笑。',
    planet: '火星是一颗红色的行星。',
    rocket: '火箭在中午升空。',
    dream: '我昨晚做了一个奇怪的梦。',
    'ice-cream': '我买了一个巧克力冰淇淋。',
    cake: '生日蛋糕上有六根蜡烛。',
    honey: '蜜蜂用花蜜酿蜜。',
    lemon: '我在茶里加了一片柠檬。',
    peach: '这颗熟桃子的表皮柔软，带着绒毛。',
    "don't": '请不要喂鸟。',
    noodles: '用筷子吃这些长面条。',
    dumpling: '我把饺子蘸了蘸醋。',
    soup: '这碗番茄汤太烫了，没法喝。',
    rice: '我们晚餐吃了鱼和米饭。',
    potato: '我用烤箱烤了一个土豆。',
    carrot: '兔子吃了一根橙色的胡萝卜。',
    rain: '雨水打湿了路面。',
    snow: '孩子们团了一个雪球。',
    cloud: '一朵白云遮住了太阳。',
    wind: '大风把我的帽子吹跑了。',
    rainbow: '雨后我们看到了彩虹。',
    thunder: '我们听到一声响雷。',
    panda: '大熊猫吃竹子。',
    rabbit: '一只白兔蹦蹦跳跳地穿过草地。',
    turtle: '海龟游回了海滩。',
    fox: '赤狐有一条蓬松的尾巴。',
    whale: '一头蓝鲸浮上来换气。',
    koala: '考拉在一棵桉树上睡着了。',
  }),
);
const learningTranslations = new Map(
  Object.entries({
    school: '我和朋友们一起走路去上学。',
    street: '绿灯亮时，我们穿过了繁忙的街道。',
    bridge: '一座石桥横跨河面。',
    market: '他们在周日集市上卖水果。',
    station: '火车驶进了车站。',
    harbor: '渔船回到了港口。',
    earth: '我们生活在地球上。',
    sky: '今天的天空晴朗蔚蓝。',
    lightning: '一道闪电照亮了天空。',
    storm: '暴风雨带来了大雨和强风。',
    weather: '今天天气怎么样？',
    tiger: '老虎有橙色的毛和黑色的条纹。',
    rewrite: '请重写最后一句。',
    rebuild: '镇上将重建那座老桥。',
    reuse: '我们可以重复使用这个玻璃罐。',
    replay: '你能再放一遍最后一幕吗？',
    reconsider: '请重新考虑你的决定。',
    reopen: '博物馆将在六月重新开放。',
    unhappy: '他听到那个消息很不开心。',
    unfair: '只给其中一队额外的时间是不公平的。',
    unknown: '起火原因还不清楚。',
    unusual: '这里五月下雪很少见。',
    unlock: '用这把钥匙开门。',
    unable: '我没能打开文件。',
    careful: '过马路时要小心。',
    careless: '我们因为粗心失了一分。',
    useful: '这张地图对规划行程很有用。',
    useless: '没了那把锁，旧钥匙也就没用了。',
    hopeful: '我们对天气好转抱有希望。',
    hopeless: '没有地图，搜索似乎毫无希望。',
    teacher: '英语老师给我们看了一首新诗。',
    driver: '公交车司机把车停在了大门口。',
    writer: '这位作家出版了她的第一部长篇小说。',
    visitor: '每位访客都要到前台登记。',
    actor: '这名演员在电影中扮演一位国王。',
    runner: '跑得最快的选手赢得了比赛。',
    agreement: '双方签署了协议。',
    development: '阅读有助于语言能力的发展。',
    improvement: '你的写作有了明显进步。',
    kindness: '谢谢你的好意。',
    happiness: '她的笑容里满是幸福。',
    darkness: '日落后，小镇一片漆黑。',
    readable: '较大的印刷字体让文章更容易阅读。',
    washable: '这件夹克可以机洗。',
    portable: '这个便携式音箱可以装进我的包里。',
    visible: '从这里可以看到那座岛。',
    possible: '能坐火车去那里吗？',
    valuable: '她给了我一些宝贵的建议。',
    transport: '卡车把新鲜水果运到城里。',
    import: '我们从巴西进口咖啡豆。',
    export: '许多农场向其他国家出口苹果。',
    porter: '一名搬运工帮我把行李送上火车。',
    support: '粗大的柱子支撑着屋顶。',
    report: '如有损坏，请报告办公室。',
    structure: '我们学习了人体心脏的结构。',
    construct: '工人们将建一所新学校。',
    construction: '这座桥正在建设中。',
    reconstruct: '团队计划重建这座老剧院。',
    instruct: '她将教我们急救知识。',
    instruction: '开始之前请逐条阅读说明。',
    borrow: '可以借用一下你的钢笔吗？',
    lend: '你能把自行车借给我吗？',
    bring: '请把你的笔记本带到这里来。',
    take: '请把这个包拿走。',
    later: '我稍后给你回电话。',
    latter: '两个计划中我更喜欢后一个。',
    quiet: '请在图书馆保持安静。',
    quite: '这段路走起来相当长。',
    desert: '骆驼能穿越沙漠。',
    dessert: '我们的餐后甜点是冰淇淋。',
    accept: '我愿意接受你的邀请。',
    except: '除了汤姆，其他人都到场了。',
    classroom: '我们教室里有三十张课桌。',
    notebook: '我把地址写在了笔记本上。',
    bookstore: '我在书店买了一本小说。',
    playground: '我们在操场上踢了足球。',
    raincoat: '雨天出门前穿好雨衣。',
    homework: '我在晚饭前完成了作业。',
    attention: '请注意最后一行。',
    advantage: '身高让她在打篮球时占有优势。',
    decision: '我们今天需要作出决定。',
    effort: '他努力准时到达。',
    effect: '暴风雨对庄稼造成了严重影响。',
    progress: '你的英语正在稳步提高。',
  }),
);
const lessonParts = new Map(
  [
    [
      '名词',
      'school street bridge market station harbor earth sky lightning storm weather tiger teacher driver writer visitor actor runner agreement development improvement kindness happiness darkness porter structure construction instruction desert dessert classroom notebook bookstore playground raincoat homework attention advantage decision effort effect progress',
    ],
    [
      '动词',
      'rewrite rebuild reuse replay reconsider reopen unlock transport import export support report construct reconstruct instruct borrow lend bring take accept',
    ],
    [
      '形容词',
      'unhappy unfair unknown unusual unable careful careless useful useless hopeful hopeless readable washable portable visible possible valuable quiet',
    ],
    ['副词', 'later quite'],
    ['代词', 'latter'],
    ['介词', 'except'],
  ].flatMap(([tag, line]) => line.split(' ').map((word) => [word, tag])),
);
// A verb drill must not show a noun or adjective example for the same spelling.
const verbExamples = new Map([
  ['break', ['Try not to break the glass.', '小心别打破玻璃杯。']],
  [
    'fight',
    ['The two teams fight for the last place in the final.', '两支队伍为最后一个决赛名额而拼搏。'],
  ],
  ['clean', ['We clean the classroom after school.', '我们放学后打扫教室。']],
  ['plan', ['We plan to visit the museum tomorrow.', '我们计划明天去博物馆。']],
  ['rain', ['It may rain this afternoon.', '今天下午可能会下雨。']],
  ['smile', ['You always smile when you see a puppy.', '你看到小狗时总会微笑。']],
  ['set', ['I set my alarm for seven.', '我把闹钟设在七点。']],
]);
const parts = {
  n: '名词',
  noun: '名词',
  abbr: '缩写',
  na: '名词',
  un: '专有名词',
  pl: '名词复数',
  v: '动词',
  vi: '不及物动词',
  vt: '及物动词',
  verb: '动词',
  adj: '形容词',
  a: '形容词',
  adv: '副词',
  ad: '副词',
  prep: '介词',
  pron: '代词',
  num: '数词',
  art: '冠词',
  conj: '连词',
  int: '感叹词',
  interj: '感叹词',
  aux: '助动词',
  det: '限定词',
  modal: '情态动词',
  phr: '短语',
};
export function wordNotes(e) {
  const key = e.word,
    tip = examples.get(key);
  const [example, hint] = extra.get(key) || [];
  const verb = verbs.get(key)?.meaning === e.meaning ? verbExamples.get(key) : null;
  const sample = !tip && !example ? sentenceFor(titleOf(e)) : null;
  const translation =
    verb?.[1] || translations.get(key) || learningTranslations.get(key) || sample?.translation;
  const en =
    verb?.[0] ||
    example ||
    tip?.example?.replace('___', key === 'earth' ? 'Earth' : titleOf(e)) ||
    sample?.example;
  const explicit = Array.from(
    e.meaning.matchAll(/(?:^|[\s;；，、/])([a-z]{1,6})\./gi),
    (m) => parts[m[1].toLowerCase()],
  ).filter(Boolean);
  let pos = [...new Set(explicit)].join('、');
  if (!pos && tip?.meaning === e.meaning) pos = lessonParts.get(key) || '';
  if (!pos && (!translations.has(key) || e.meaning.includes('做梦')))
    pos = schoolParts.get(titleOf(e)) || '';
  if (!pos && translations.has(key))
    pos = key === "can't" ? '情态动词缩写' : key === "don't" ? '助动词缩写' : '名词';
  if (!pos && key.includes(' ')) pos = '短语';
  const gloss =
    explicit.length === 1
      ? e.meaning.replace(/^([a-z]{1,6})\.\s*/i, (m, k) => (parts[k.toLowerCase()] ? '' : m))
      : e.meaning;
  return { pos, gloss, example: en, translation, tip: hint || tip?.tip };
}
