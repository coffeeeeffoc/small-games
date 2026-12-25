// Curated verbs with one standard form for each prompt. Avoid irregular variants
// that would require accepting multiple answers (e.g. got / gotten).
export const formLabels = ['过去式', '过去分词', '现在分词', '第三人称单数'];
const rows = `
begin 开始 began begun beginning begins
break 打破 broke broken breaking breaks
bring 带来 brought brought bringing brings
build 建造 built built building builds
buy 购买 bought bought buying buys
catch 接住 caught caught catching catches
choose 选择 chose chosen choosing chooses
come 来 came come coming comes
cost 花费 cost cost costing costs
cut 切 cut cut cutting cuts
do 做 did done doing does
draw 画 drew drawn drawing draws
drink 喝 drank drunk drinking drinks
drive 驾驶 drove driven driving drives
eat 吃 ate eaten eating eats
fall 落下 fell fallen falling falls
feel 感觉 felt felt feeling feels
fight 战斗 fought fought fighting fights
find 找到 found found finding finds
fly 飞 flew flown flying flies
forget 忘记 forgot forgotten forgetting forgets
forgive 原谅 forgave forgiven forgiving forgives
freeze 结冰 froze frozen freezing freezes
give 给 gave given giving gives
go 去 went gone going goes
grow 生长 grew grown growing grows
have 有 had had having has
hear 听见 heard heard hearing hears
hide 躲藏 hid hidden hiding hides
hit 击中 hit hit hitting hits
hold 握住 held held holding holds
hurt 伤害 hurt hurt hurting hurts
keep 保持 kept kept keeping keeps
know 知道 knew known knowing knows
leave 离开 left left leaving leaves
lend 借出 lent lent lending lends
let 允许 let let letting lets
lose 丢失 lost lost losing loses
make 制作 made made making makes
mean 意思是 meant meant meaning means
meet 遇见 met met meeting meets
pay 支付 paid paid paying pays
put 放置 put put putting puts
read 阅读 read read reading reads
ride 骑 rode ridden riding rides
ring 鸣响 rang rung ringing rings
rise 上升 rose risen rising rises
run 跑 ran run running runs
say 说 said said saying says
see 看见 saw seen seeing sees
sell 卖 sold sold selling sells
send 发送 sent sent sending sends
set 设置 set set setting sets
shake 摇动 shook shaken shaking shakes
show 展示 showed shown showing shows
shut 关闭 shut shut shutting shuts
sing 唱歌 sang sung singing sings
sit 坐 sat sat sitting sits
sleep 睡觉 slept slept sleeping sleeps
speak 说话 spoke spoken speaking speaks
spend 花费 spent spent spending spends
stand 站立 stood stood standing stands
steal 偷 stole stolen stealing steals
swim 游泳 swam swum swimming swims
take 拿走 took taken taking takes
teach 教 taught taught teaching teaches
tell 告诉 told told telling tells
think 思考 thought thought thinking thinks
throw 扔 threw thrown throwing throws
understand 理解 understood understood understanding understands
wake 醒来 woke woken waking wakes
wear 穿着 wore worn wearing wears
win 获胜 won won winning wins
write 写 wrote written writing writes
ask 询问 asked asked asking asks
call 打电话 called called calling calls
carry 携带 carried carried carrying carries
change 改变 changed changed changing changes
clean 打扫 cleaned cleaned cleaning cleans
close 关闭 closed closed closing closes
cook 烹饪 cooked cooked cooking cooks
cry 哭 cried cried crying cries
dance 跳舞 danced danced dancing dances
enjoy 享受 enjoyed enjoyed enjoying enjoys
finish 完成 finished finished finishing finishes
help 帮助 helped helped helping helps
hope 希望 hoped hoped hoping hopes
like 喜欢 liked liked liking likes
listen 听 listened listened listening listens
live 居住 lived lived living lives
look 看 looked looked looking looks
love 喜爱 loved loved loving loves
move 移动 moved moved moving moves
need 需要 needed needed needing needs
open 打开 opened opened opening opens
plan 计划 planned planned planning plans
play 玩 played played playing plays
rain 下雨 rained rained raining rains
smile 微笑 smiled smiled smiling smiles
start 开始 started started starting starts
stay 停留 stayed stayed staying stays
stop 停止 stopped stopped stopping stops
study 学习 studied studied studying studies
talk 交谈 talked talked talking talks
try 尝试 tried tried trying tries
use 使用 used used using uses
visit 参观 visited visited visiting visits
wait 等待 waited waited waiting waits
walk 步行 walked walked walking walks
want 想要 wanted wanted wanting wants
wash 洗 washed washed washing washes
watch 观看 watched watched watching watches
work 工作 worked worked working works
`;
export const verbs = new Map(
  rows
    .trim()
    .split('\n')
    .map((row) => {
      const [word, meaning, ...forms] = row.trim().split(' ');
      return [word, { word, meaning: 'v. ' + meaning, forms }];
    }),
);
