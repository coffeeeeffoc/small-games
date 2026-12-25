/** Original recall prompts. Each blank has a supplied gloss and one target lemma.
 * A cue is a memorisation aid, not an assertion about a word's historical origin. */
const units = [
  [
    '港口小镇',
    '沿路线联想',
    '想象从学校走到港口。每到一处，用一句话说出眼前的物品。',
    `
school|学校|I walk to ___ with my friends.|放在 go to school 里记，注意 ch 在这里读 /k/。
street|街道|We crossed the busy ___ at the green light.|双写 e，联想路中央的两条线。
bridge|桥|A stone ___ spans the river.|记词组 cross the bridge，过桥。
market|市场|They sell fruit at the Sunday ___.|联系 supermarket，超市。
station|车站|The train pulled into the ___.|一起记 bus station 和 train station。
harbor|港口|The fishing boats returned to the ___.|美式 harbor，英式常写 harbour。`,
  ],
  [
    '夜观星空',
    '沿路线联想',
    '从脚下的地面往上看，依次想象月球、行星和更远的宇宙。',
    `
planet|行星|Mars is a red ___.|把 planet 和 plant 放一起，行星在 t 前多一个 e。
star|星星|I saw a bright ___ in the night sky.|star 也表示明星。
space|太空|The astronauts spent a year in ___.|in space 指在太空中。
rocket|火箭|The ___ lifted off at noon.|与 pocket 对比，换一个首字母。
earth|地球|We live on the planet ___.|表示地球这一专名时写 Earth。
sky|天空|The ___ is clear and blue today.|把 blue sky 当成一幅画记住。`,
  ],
  [
    '咖啡馆',
    '场景串联',
    '用点单、就座、品尝三个动作串起名词。',
    `
coffee|咖啡|Would you like a cup of ___?|双写 f 和 e，a cup of coffee。
music|音乐|I listen to ___ on the bus.|listen 后面要加 to。
cake|蛋糕|The birthday ___ had six candles.|比较 cake 和 make 的韵脚。
honey|蜂蜜|Bees make ___ from nectar.|联想 honeybee，蜜蜂。
lemon|柠檬|I added a slice of ___ to my tea.|a slice of lemon，一片柠檬。
peach|桃子|This ripe ___ has soft, fuzzy skin.|和 beach 对比读，注意 p 和 b。`,
  ],
  [
    '厨房备餐',
    '场景串联',
    '想象锅里、碗里和砧板上的食物。',
    `
noodles|面条|Use chopsticks to eat the long ___.|一碗面是 a bowl of noodles。
dumpling|饺子|I dipped a ___ in vinegar.|复数 dumplings，想象一盘饺子。
soup|汤|This tomato ___ is too hot to drink.|a bowl of soup，一碗汤。
rice|米饭|We had fish and ___ for dinner.|米饭常作不可数名词，记 some rice。
potato|土豆|I baked a ___ in the oven.|复数 potatoes，词尾加 es。
carrot|胡萝卜|The rabbit ate an orange ___.|两个 r，想象两根并排的胡萝卜。`,
  ],
  [
    '听见天气',
    '画面与语音',
    '按先看到闪电、后听到雷声的顺序记忆。',
    `
snow|雪|The children made a ball of ___.|snow + man，雪人。
wind|风|The strong ___ blew my hat away.|表示风读 /wɪnd/，注意和缠绕的读音区分。
thunder|雷声|We heard a loud clap of ___.|a clap of thunder，一声雷。
lightning|闪电|A flash of ___ lit up the sky.|和 thunder 一起记，闪电看得见，雷声听得见。
storm|暴风雨|The ___ brought heavy rain and strong winds.|storm 加 y 构成 stormy。
weather|天气|What is the ___ like today?|对比 weather 天气和 whether 是否。`,
  ],
  [
    '动物朋友',
    '图像联想',
    '想象动物的颜色、动作和住处，用特征代替逐字背诵。',
    `
panda|熊猫|The giant ___ eats bamboo.|两个 a，想象两只黑眼圈。
rabbit|兔子|A white ___ hopped across the grass.|两个 b，想象两只竖起的耳朵。
turtle|龟|The sea ___ swam back to the beach.|一起记 sea turtle，海龟。
fox|狐狸|The red ___ has a bushy tail.|复数 foxes，x 后加 es。
koala|考拉|The ___ slept in a eucalyptus tree.|把连续的 o 和 a 分开记。
tiger|老虎|The ___ has orange fur and black stripes.|把 tiger 和 lion 对照记，前者有条纹。`,
  ],
  [
    '重新做一遍',
    '前缀 re-',
    '这里的 re- 表示再一次。先回忆基本动作，再想重复这个动作。',
    `
rewrite|重写|Please ___ the last sentence.|re + write，再写一次。
rebuild|重建|The town will ___ the old bridge.|re + build，再建起来。
reuse|重复使用|We can ___ this glass jar.|re + use，旧罐子再用。
replay|重放|Can you ___ the final scene?|re + play，把画面再放一遍。
reconsider|重新考虑|Please ___ your decision.|re + consider，再想一次。
reopen|重新开放|The museum will ___ in June.|re + open，想象重新打开的门。`,
  ],
  [
    '相反的状态',
    '前缀 un-',
    '先说出词根的意思，再加上表示否定或逆向动作的 un-。',
    `
unhappy|不快乐的|He was ___ about the news.|un + happy，不高兴。
unfair|不公平的|Giving only one team extra time is ___.|un + fair，不公平。
unknown|未知的|The cause of the fire is still ___.|un + known，还未被知晓。
unusual|不寻常的|It is ___ to see snow here in May.|un + usual，不同于平常。
unlock|开锁|Use this key to ___ the door.|un + lock，解除上锁的状态。
unable|不能的|I was ___ to open the file.|be unable to do，不能做某事。`,
  ],
  [
    '有和没有',
    '后缀 -ful / -less',
    '用同一词根造出意思相反的词。注意词尾 -ful 只有一个 l。',
    `
careful|小心的|Be ___ when you cross the road.|care + ful，小心的。
careless|粗心的|A ___ mistake cost us a point.|care + less，缺少细心。
useful|有用的|This map is ___ for planning our trip.|use + ful，派得上用场。
useless|无用的|The old key is ___ without the lock.|use + less，派不上用场。
hopeful|抱有希望的|We are ___ that the weather will improve.|hope + ful，充满希望。
hopeless|没有希望的|Without a map, the search seemed ___.|hope + less，缺少希望。`,
  ],
  [
    '谁在做',
    '后缀 -er / -or',
    '用动作联想到做这件事的人。以 e 结尾的词注意拼写变化。',
    `
teacher|教师|Our English ___ showed us a new poem.|teach → teacher，教书的人。
driver|司机|The bus ___ stopped at the gate.|drive → driver，开车的人。
writer|作家|The ___ published her first novel.|write → writer，写作的人。
visitor|访客|Every ___ must sign in at the desk.|visit → visitor，来访的人。
actor|演员|The ___ played a king in the film.|act → actor，表演的人。
runner|跑步者|The fastest ___ won the race.|run → runner，双写 n。`,
  ],
  [
    '词尾变名词',
    '后缀 -ment / -ness',
    '观察动作、性质怎样变成抽象名词。',
    `
agreement|协议|Both sides signed the ___.|agree + ment，达成一致。
development|发展|Reading helps language ___.|develop + ment，注意中间没有额外的 e。
improvement|改进|Your writing shows a clear ___.|improve + ment，保留 e。
kindness|善意|Thank you for your ___.|kind + ness，善良这种品质。
happiness|幸福|Her smile was full of ___.|happy → happiness，y 变 i。
darkness|黑暗|The town was in complete ___ after sunset.|dark + ness，天黑后的状态。`,
  ],
  [
    '可以做到',
    '后缀 -able / -ible',
    '把动作与“可以被……”的含义联系起来。',
    `
readable|易读的|The larger print makes the text more ___.|read + able，读起来容易。
washable|可洗的|This jacket is machine ___.|wash + able，可以洗。
portable|便携的|This ___ speaker fits in my bag.|port 在这里有搬运的含义。
visible|看得见的|The island is ___ from here.|对照 invisible，看不见的。
possible|可能的|Is it ___ to travel there by train?|对照 impossible，不可能的。
valuable|有价值的|She gave me some ___ advice.|value → valuable，去掉 e。`,
  ],
  [
    '背着行李',
    '词根 port',
    '这组词里的 port 与携带、运输有关。用进、出、移动的方向记单词。',
    `
transport|运输|Trucks ___ fresh fruit to the city.|trans 表示跨越，联想把东西运过去。
import|进口|We ___ coffee beans from Brazil.|im 向里，把商品运进来。
export|出口|Many farms ___ apples to other countries.|ex 向外，把商品运出去。
porter|搬运工|A ___ carried my bags to the train.|把 porter 和 portable 连在一起。
support|支撑|Thick columns ___ the roof.|想象柱子从下面托住屋顶。
report|报告|Please ___ any damage to the office.|把消息带回来，联想汇报。`,
  ],
  [
    '动手搭建',
    '词根 struct',
    '用建造、搭建的场景归纳同族词。',
    `
structure|结构|We studied the ___ of the human heart.|想象建筑内部支撑的框架。
construct|建造|Workers will ___ a new school.|把材料合在一起，建成学校。
construction|施工|The bridge is under ___.|under construction，正在施工。
reconstruct|重建|The team plans to ___ the old theater.|re + construct，重新建造。
instruct|指导|She will ___ us in first aid.|联想一步步搭起知识框架。
instruction|指示|Read each ___ before you begin.|instruct → instruction，复数也可表示说明书。`,
  ],
  [
    '朋友和时间',
    '易混词辨析',
    '每次只比较一个差别。看清谁借给谁、动作从哪里开始。',
    `
borrow|借入|May I ___ your pen for a minute?|borrow something from somebody，从别人处借来。
lend|借出|Can you ___ me your bike?|lend something to somebody，借给别人。
bring|带来|Please ___ your notebook here.|向说话者靠近，带来。
take|带走|Please ___ this bag away.|离开说话者，带走。
later|稍后|I will call you back ___.|late 的比较级也可表示更晚。
latter|后者|Of the two plans, I prefer the ___.|the former 与 the latter 成对，后者有两个 t。`,
  ],
  [
    '差一个字母',
    '形近词辨析',
    '遮住中文，先比较不同的字母，再用例句确认。',
    `
quiet|安静的|Please be ___ in the library.|quiet 以 et 结尾，想象安静的图书馆。
quite|相当|The walk was ___ long.|quite 以 te 结尾，常修饰形容词。
desert|沙漠|Camels can travel across the ___.|沙漠里只有一个 s。
dessert|甜点|We had ice cream for ___.|两个 s，联想 sweet 和 sugar。
accept|接受|I would like to ___ your invitation.|动词，accept an invitation。
except|除……之外|Everyone was present ___ Tom.|ex 提示排除在外。`,
  ],
  [
    '出门上学',
    '合成词',
    '把两个熟词合成一个画面。',
    `
classroom|教室|There are thirty desks in our ___.|class + room，上课的房间。
notebook|笔记本|I wrote the address in my ___.|note + book，记笔记的本子。
bookstore|书店|I bought a novel at the ___.|book + store，卖书的店。
playground|操场|We played football on the ___.|play + ground，玩耍的场地。
raincoat|雨衣|Put on your ___ before you go out in the rain.|rain + coat，下雨时穿的外套。
homework|家庭作业|I finished my ___ before dinner.|home + work，常作不可数名词。`,
  ],
  [
    '阅读文章',
    '搭配记忆',
    '把词和它常出现的邻居一起记。',
    `
attention|注意力|Please pay ___ to the last line.|pay attention to，注意。
advantage|优势|Her height gives her an ___ in basketball.|have an advantage over，比……有优势。
decision|决定|We need to make a ___ today.|make a decision，作决定。
effort|努力|He made an ___ to arrive on time.|make an effort to do，努力做。
effect|影响|The storm had a serious ___ on the crops.|have an effect on，对……有影响。
progress|进步|You are making steady ___ in English.|make progress，常作不可数名词。`,
  ],
];

export const memoryUnits = units.map(([name, method, description, rows]) => ({
  name,
  method,
  description,
  entries: rows
    .trim()
    .split('\n')
    .map((line) => {
      const [word, meaning, example, tip] = line.split('|');
      return { word, meaning, example, tip };
    }),
}));
