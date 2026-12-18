# 浪湾卡丁车

[上架资料与当前验证状态](publishing/STATUS.md)

Cocos Creator 3.8.8 + TypeScript 的横屏 3D 卡丁车。微信、B站分别发布一个独立小游戏，另提供官方 Creator 抖音构建入口；Web/H5 使用同一 Cocos 工程、驾驶规则和触控代码。各渠道构建入口与配置检查不代表开发者工具、真机或发布审核已通过。

首页采用卡通赛车乐园：展示真实装备赛车，保留等级、金币及生涯／商店／好友快捷入口。选赛页采用独立的暖色明信片和车库构图；[效果图与实现](docs/design/README.md) 留存了设计和验证方式。完赛获得成长点、金币与成就奖励，可购买并装备赛车、车手服、装饰及飞行跟随宠物，升级零件。选择配置时按需加载预览；机器人数量（0–7）和同款/随机外观放在折叠的高级设置。进入赛道后先装配全部资源，再点击“开始比赛”启动按实际秒数推进的倒计时。存档、奖励与升级规则见 [生涯与比赛准备](docs/career.md)。

## 本地试玩

在仓库根目录运行：

```powershell
git submodule update --init --recursive assets
pnpm install --frozen-lockfile
pnpm --filter @coffeeeeffoc/carding-car run setup
pnpm --filter @coffeeeeffoc/carding-car build
pnpm --filter @coffeeeeffoc/carding-car dev
```

打开 <http://localhost:4198>。手机连接同一局域网，使用电脑的局域网 IP 和端口 4198。`setup` 在 Windows 下载并校验官方 Creator；已有安装可设置 `COCOS_CREATOR` 指向可执行文件。首次构建会编译引擎，需要数分钟。

手机：横屏，自动加速；左侧滑动转向，右侧按住漂移或刹车，点击右侧氮气按钮加速。按住刹车先减速，停稳后继续按住即可倒车，松开后恢复向车头方向加速。过弯时蓄力，松开漂移释放加速。电脑端按住前进键加速，松开后滑行减速。键盘：Enter 开始/继续，W/上键前进，A/D 或左右键转向，空格漂移，左/右 Shift 氮气加速，S/下键刹车及倒车，P/Esc 暂停，M 声音，暂停或完赛后 R 重赛。允许掉头逆行，停车、逆行和近道碰墙不会自动复位；镜头平滑跟随车头。

触屏电脑和手机的桌面网页模式也可直接触控驾驶，首次真实触摸启用自动加速。按驾驶键后切回键盘操作，松开前进键即可滑行；切换输入方式会清空上一种操作的漂移、刹车与氮气按压状态，鼠标点击菜单不会启用自动加速。

首次驾驶会依次指导起步、转向、漂移蓄力、松手加速和氮气；必须真实完成操作才会推进。完成后在本机记忆，H 或左侧“驾驶教学”可随时重新学习/收起。车库显示所选路线的个人纪录目标，完赛显示奖牌与相比开赛前纪录的秒数差。H5 竖屏时提示横过手机。未配置联机服务的发布版本明确显示“好友赛待开放”，保留可直接开跑的单机竞速。

比赛配置提供 **3 圈竞速** 与 **一圈冲刺**：点击赛制按钮切换，进入赛道装配后再点击“开始比赛”。冲刺保留完整路线、所选数量的机器人、检查点、漂移和道具，只需跑完一圈；HUD 显示实际漂移加速与有益补给，结算根据碰撞、漂移和名次给出下一场目标。冲刺最快五场单独保存在 `kart-sprint-records-v1-路线`，不改三圈成绩、旧最佳或路线印章，好友房间仍为三圈。`?mode=sprint` / `?mode=standard` 可直接选赛制等待开跑，不保存覆盖原配置；重复或未知参数不生效。通过公开入口切赛制/路线时同步干净的当前地址，仍有效的同题挑战保留原 seed 与目标，退出挑战后不再分享旧目标。

八条路线各有三枚路线印章，共 24 枚：三圈夺冠、三圈实际释放 4 次漂移加速、三圈拾取 6 个有益补给。可分多场累计，油渍、路障等障碍不算补给；未完赛和好友联机不发印章。路线护照独立保存，不改变旧成绩、驾驶参数或道具效果。车库展示收集进度，结算展示本场达成的目标。

单机完赛后点击右侧“分享挑战”或按 C，分享本路线对应赛制的目标时间和同一随机道具布局。原厂零件使用 `kartChallenge=v2`，有升级时使用 `v3` 并携带三个零件等级；挑战者临时使用相同零件。旧 `v1` 无赛制参数仍严格视为三圈，未知版本、缺失/重复赛制和非法参数不能改挑战规则。好友打开挑战后仍需明确开跑，重试布局保持一致；更换路线或赛制即退出该挑战。主题、车辆、车手均只换外观，零件升级影响单人驾驶参数。分享参数是好友自报挑战，不是服务端排位成绩。原生渠道请求分享界面，Web/H5 使用系统分享或复制链接；复制失败时挑战保留在当前浏览器地址。收到原生热启动挑战会等待进入车库，不中断本场比赛。

H5 右上“全屏”覆盖游戏画面、HUD 与菜单，比赛中可退出；浏览器不支持或拒绝时会说明原因并保持普通页面可玩。微信/B站使用平台显示能力。装配期间重复点击开跑不会提前开赛，资源就绪后需明确点击开始。

氮气每次加速 1.5 秒，冷却 6 秒；按一次触发，长按不会连续消耗。按钮显示剩余冷却时间，冲刺带尾焰、镜头拉伸及音效。首次按键或触摸后启动声音，可用 M 或右上角声音按钮静音。

比赛中常驻显示总用时、本圈用时和最快圈；结算显示全部参赛车辆名次，并保留本机最快五次完赛成绩。旧版本最佳总用时会自动迁入本机榜单。暂停可直接重新开跑；暂停、切后台和触控取消会清空操作及未释放的漂移蓄力。

开跑前可独立选择八套主题与八张路线图，以及十款赛车、十位车手。点击选择行左右侧浏览并预览；未拥有的赛车、车手服需在商店购买后使用，分享挑战允许临时试用指定外观。主题只改变视觉，路线图决定道路、坡度、近道、碰撞与检查点。暂停或完赛后按 G 或点击“更换配置”返回首页。旧场景选择自动迁移为同名主题与原路线，成绩按路线保存并兼容已有纪录；素材加载完成后才能开跑。

每场比赛沿道路随机放置 24 个道具，覆盖加速板、氮气、路障、西瓜皮、油渍、冰冻球、护盾、磁铁、弹簧板、修理箱、金币和随机补给箱。接触后自动生效，带文字、声音和车辆反馈；护盾挡一次障碍，磁铁扩大补给吸取范围，西瓜皮使车身旋转，弹簧板让车跃起。道具有重现间隔，普通重赛重新排列，同题分享挑战重赛保留布局。

## 原生工程

复制 `release-config.example.json` 为 **Git 忽略的** `release-config.local.json`，填写各平台 AppID。也可用 `WECHAT_APP_ID`、`BILIBILI_APP_ID`、`DOUYIN_APP_ID` 环境变量。客户端构建不包含 AppSecret；平台排位登录所需密钥仅配置在共享后端。未提供 ID 时只能生成预览配置，不能据此宣称平台发布通过。抖音实际构建要求该渠道的 `tt` AppID；不能复用微信或 B站 AppID。

```powershell
pnpm --filter @coffeeeeffoc/carding-car build:wechat
node games/local/carding-car/scripts/setup.mjs --bilibili
pnpm --filter @coffeeeeffoc/carding-car build:bilibili
pnpm --filter @coffeeeeffoc/carding-car build:douyin
# 无引擎也可生成并检查渠道配置；不执行 Creator 或下载素材
node games/local/carding-car/scripts/build.mjs douyin --config-only
```

- 微信开发者工具打开 `build/wechatgame`。
- B站开发者工具打开 `build/biligame`。使用官方 `biligame-builder` 1.0.3 插件；适配下载需要访问 B站开发者服务。
- 抖音开发者工具打开 `build/bytedance-mini-game`。构建选择官方 `bytedance-mini-game` 扩展，由 Creator 生成 `tt` 引擎适配，素材沿用本地 `resources` 分包；检查横屏、AppID 及主包 4 MiB / 总包 20 MiB 预算。
- Web 产物位于 `dist`，仓库 Shell 目录中选择“浪湾卡丁车”，独立入口为 `games/carding-car/index.html`。
- CI 使用 Windows Runner 构建 Creator 产物，再交给 Linux/macOS 的检查与打包任务。产物校验源文件哈希；引擎下载缓存有固定版本和 SHA-256 校验。

快手尚缺与 Creator 3.8.8 兼容且已验证的构建扩展；共享 `ks` 能力接入不等于该 3D 工程已生成快手制品。不能将微信输出改名后当作快手产物。官方 Creator 3.8 [抖音构建文档](https://github.com/cocos/cocos-docs/blob/master/versions/3.8/zh/editor/publish/publish-bytedance-mini-game.md)与[命令行文档](https://github.com/cocos/cocos-docs/blob/master/versions/3.8/zh/editor/publish/publish-in-command-line.md)提供当前目标依据。本轮云环境通过控制器与配置回归测试；缺少 Creator 引擎，因此新增抖音制品、渲染、启动、平台账号和真实设备均待验。

## 调整与验证

`assets/scripts/KartConfig.ts` 集中配置加速、转向、抓地、漂移、两档 Boost、碰撞与镜头。纯规则模块无需 Creator 即可测试；渲染、音频、UI 使用引擎原生 API。

```powershell
pnpm --filter @coffeeeeffoc/carding-car test
pnpm --filter @coffeeeeffoc/carding-car typecheck
# 先启动上面的静态服务器
pnpm --filter @coffeeeeffoc/carding-car test:browser
pnpm --filter @coffeeeeffoc/carding-car test:career
node games/local/carding-car/tests/steering.mjs
node games/local/carding-car/tests/walls.mjs
node games/local/carding-car/tests/reverse.mjs
node games/local/carding-car/tests/audio-nitro.mjs
node games/local/carding-car/tests/worlds.mjs
node games/local/carding-car/tests/themes-routes.mjs
node games/local/carding-car/tests/driving-coach.mjs
node games/local/carding-car/tests/loading-start.mjs
node games/local/carding-car/tests/display-modes.mjs
node games/local/carding-car/tests/glacier-browser.mjs
pnpm check:games
```

浏览器检查通过真实键盘和多指触摸跑三圈，检查取消触摸、漂移奖励、暂停、完赛与重赛，记录截图、控制台和 FPS 到忽略目录 `reports`。`KART_URL` 可指定已构建页面；`PLAYWRIGHT_EXECUTABLE_PATH` 可指定系统 Chrome。只读 `__kart.snapshot()` 用于诊断，不提供改圈数、传送或自动完赛入口。

浏览器检查会核对构建源码哈希，修改源码后需先重新构建；同时检查本机榜单重载、损坏存储恢复和 360px/390px 竖屏切换。驾驶线路由诊断快照提供方向建议，通过真实输入执行，不代表人类首次试玩成绩。

赛道是 Catmull-Rom 曲线生成的带状网格；护栏位置和尺寸由 `TrackBarriers` 同时供显示与碰撞使用，岔口按另一条道路的实际范围留出口。车身与护栏使用简单定向矩形的分离轴检测，车车接触使用圆形截面，均不使用复杂视觉网格作为碰撞体。机器人使用原厂驾驶参数，玩家的生涯零件升级用于单人赛，好友联机统一使用服务端参数。AI 根据前方曲率刹车，没有额外速度或隐藏追赶。

Rodin 资产和处理方式见 `art-source/README.md`。实测与剩余验收边界见 `playtest.md`。

冰川整圈约 1.23 公里使用连续冰壁/厚雪、橙白护栏、科考站、环绕雪山与独立冰雪路面，72 米、全程 40% 和 74% 处设三座蓝冰拱桥。冰壁约每 88 米合批，交由引擎剔除视野外几何；闭合道路和护栏沿用物理赛道数据。复用原有冰纹，道路纹理来自素材子仓库 `glacier-sample/road.jpg`（原图保留为 PNG）。有法线的网格使用 Cocos 标准材质、环境反射、太阳阴影和距离雾，切换主题释放临时资源并恢复天空/阴影设置，不使用真实冰体折射。所有主题的 12 类道路道具统一放大 30%，提升手机视角辨识度。

扩展源素材统一放在独立子仓库 [`assets/carding-car/expansion`](../../../assets/carding-car/expansion/README.md)。其 [`runtime-expansion`](../../../assets/carding-car/runtime-expansion/README.md) 提供 10 辆车、10 位坐姿车手、12 个道具与 11 类独立周边模型；原有 7 个整块环境模型保留作素材参考，当前主题不再把它们摆成另一条假道路。新增的高原雪岭、灰岩、红瓦山屋合计 177,592 字节，随素材构建脚本可重建。

主题定义在 `assets/scripts/themes/` 与 `ThemeCatalog.ts`，路线定义在 `RouteCatalog.ts`。布景函数接收当前 `TrackData`，按路宽、高程和主路/近道范围布置；护栏渲染与碰撞继续读取同一份数据。海岸的专用渲染在 `Track.ts`，冰川在 `GlacierSample.ts`。各主题的参考图、改造前差距、实际素材与检查记录见 [主题审计](docs/theme-audits/)。

| 主题 | 已接入的主要布景 |
| --- | --- |
| 浪湾海岸 | 随路线生成的浅水、沙滩与岸坡，悬崖、灯塔、码头、帆船、彩旗棚亭 |
| 城市 | 奶油商铺和彩篷、圆/方蓝玻璃楼群、树池、街灯、绿化高架 |
| 沙漠 | 分层风蚀帽岩、远景台地、白墙橙棚驿站、棕榈绿洲和瀑布 |
| 冰川 | 连续冰壁雪岸、三座自适应冰拱、科考站与雪山 |
| 跨海高速 | 贴合坡度的桥面和支撑、白色斜拉塔与缆索、灯塔礁岛 |
| 七彩丹霞 | 宽厚双峰分层山体、观景亭台与灌木 |
| 高原与高山 | 灰岩路基和石砌挡墙、雪岭、灰岩山口、红瓦山屋 |
| 青藏高原草原 | 草丘、分段溪流、帐篷营地、牦牛、经幡和野花 |

这些是参考效果图制作的移动端低模布景，保留所选路线的原有地形与玩法；帆船、溪水、瀑布等为静态装饰。

构建自动把扩展运行文件复制到 Git 忽略的 `assets/resources/expansion/`；只提交 Creator `.meta`，运行文件仍由子仓库管理。重新导出使用 `python assets/carding-car/build-expansion.py`，仅检查使用 `--check`。车手采用原头盔贴图与独立坐姿部件，封闭车型的运行版做驾驶舱开口；当前车轮未独立拆分、车手没有骨骼动画。

原海湾主题继续使用独立子模块 `assets/carding-car/runtime` 的棕榈树、阔叶树、礁石、灯塔和沥青贴图，赛车改为所选扩展车型。先执行 `git submodule update --init --recursive assets`；三端构建自动同步运行文件到忽略目录 `assets/resources/seaside`，只提交稳定的 Creator `.meta`，无需重复提交模型或安装 Python。源文件哈希包含素材子模块中的运行文件，因此更换素材后必须重新构建。

微信与 B站通过 Creator 的 `seaside-art` 配置将 `resources` 导出为本地小游戏分包；启动时由引擎预加载。构建会检查分包存在、主包不超过 4 MiB、总包不超过 20 MiB。Web 仍使用本地资源目录，不需要素材 CDN。

赛车使用 1024px、重复植物/礁石使用 512px 预着色贴图，共享网格与材质；赛车原始单网格尚不支持车轮独立旋转。弯道保留样条道路，路肩和护栏从素材库几何按 `TrackBarriers` 的实际范围缩放合批，碰撞仍使用原有简单形状。重制运行素材用 `python assets/carding-car/build-mobile.py`（Pillow 仅在重制时需要）。
