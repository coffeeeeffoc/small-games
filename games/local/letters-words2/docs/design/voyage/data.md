# 词屿的词库、录音和存储

2.3.0 · 2026-12-25 核对。[游戏入口](../../../README.md) · [逐册依据与限制](../../../data/school/README.md) · [验证记录](validation.md)

## 选词与版本

| 学习范围 | 可选内容 | 使用提示 |
| --- | --- | --- |
| 小学 | 22 个版本组，310 册、2,441 个分组 | 用起始年级、版别、上下册区分同名教材 |
| 初中 | 10 个版本组，108 册、946 个分组 | 留意五四学制与六三学制。按单元或模块选择 |
| 高中 | 8 个版本组，114 册、558 个分组 | 现行八套各有三册必修、四册选择性必修。其余 58 册为旧版及另列选修 |
| 中考、高考 | 由 [ECDICT](https://github.com/skywind3000/ECDICT) 的 zk、gk 标记整理 | 单列综合练习，按字母分组。与教材同步分组分别统计 |
| 其他 | 20 个入门词、128 条语境题、113 个动词的四种变化 | 例句与变形只考有资料的词。可从查词、收藏、到期和错词选练，或写入自建词单 |

「首页 → 选词库」可组合教材、版本、年级、学期、单元。对照封面与目录找原单元，或输入「人教 必修一 Teenage Life」「重大必修一 拓展A」。筛选命中同一册的一部分时，默认勾选范围只包括所示单元。可展开全册再选。高中原书没有上下册标注时，书册名保留原册号，学期归属用参考进度，支持逐单元调整。上海两套另按当地用书安排标注。

532 册同步教材和两份综合词表合选，按拼写去重后有 16,465 个词条。10,704 个独立单词都有参考音标，5,761 个词组都有组成词发音提示。部分地名、人名和占位符没有可靠音标，保留原文。听力和音标题按可用材料出题，极小词单可用入门词作干扰项。大小写可能改变读法时区分词条。自建词单每份上限 1,000 行。

[分册索引](../../../data/school/books.jsonl)保存 506 册，另有原始目录中已核验的外研社 26 册。生产构建用 [public-books.mjs](../../../scripts/public-books.mjs) 关联独立词义与音标，排除 16 份无法核验分组的历史词表。教材页面和原版课文、出版社音轨、SQLite 数据库均不打入游戏。[教材与转写来源](../../../assets/english-dict/LICENSE-SCHOOL.txt)及 [ECDICT 许可](../../../assets/english-dict/LICENSE-ECDICT.txt)随包提供。

## 词卡和例句

经典拾词的 51 个不同单词、128 条记忆练习和 113 个动词分别有词类、释义、拼写、音标、读音与双语例句。各组有重复。例句按实际词形索引，用词边界匹配，短语要求连续出现，动词练习另按动词词义给例句。见[例句](../../../voyage/sentences.js)、[词类补充](../../../voyage/word-parts.js)和[词卡取值](../../../voyage/word-notes.js)。

- 717 句新增原创双语例句和既有按词编写的例句在本机查询。合并教材和考试词表后，16,465 项有词类、缩写或短语标注，1,785 项有双语例句。有些单词多义，例句只展示其中一种用法。未覆盖的词条不套用填空模板。自建词保留玩家输入的释义。
- 词典原有标注优先，另补 711 个拼写键，保留 `VCD` 和 `vcd`。核对了 [gall-bladder](https://dictionary.cambridge.org/dictionary/chinese-simplified-english/%E8%83%86%E5%9B%8A)、[humming-bird](https://dictionary.cambridge.org/dictionary/english-chinese-simplified/hummingbird)、[bouldering](https://dictionary.cambridge.org/dictionary/english-chinese-traditional/bouldering)、[rafting](https://dictionary.cambridge.org/zht/%E8%A9%9E%E5%85%B8/%E6%BC%A2%E8%AA%9E-%E7%B0%A1%E9%AB%94-%E8%8B%B1%E8%AA%9E/%E6%BC%82%E6%B5%81) 等词的对应义项。六项词义修正保留原分册与单元。
- 读音参照 [replay](https://dictionary.cambridge.org/pronunciation/english/replay)、[reopen](https://dictionary.cambridge.org/pronunciation/english/reopen)、[washable](https://dictionary.cambridge.org/pronunciation/english/washable)。补入的文件来自 Wikimedia Commons，Vealhurl 录制的 [replay](https://commons.wikimedia.org/wiki/File:LL-Q1860_\(eng\)-Vealhurl-replay.wav)、[reopen](https://commons.wikimedia.org/wiki/File:LL-Q1860_\(eng\)-Vealhurl-reopen.wav) 按 CC BY-SA 4.0 使用，Grendelkhan 录制的 [washable](https://commons.wikimedia.org/wiki/File:LL-Q1860_\(eng\)-Grendelkhan-washable.wav) 按 CC0 使用。逐条听过三段，动词 replay 使用末音节重读。未复制词典的音频和例句。

## 同步教材的读音覆盖

| 选择范围 | 独立单词 | 有参考音标 | 有整词录音 | 整词录音覆盖率 |
| --- | ---: | ---: | ---: | ---: |
| 小学 310 册 | 2,781 | 2,781 | 2,716 | 97.7% |
| 初中 108 册 | 5,416 | 5,416 | 5,232 | 96.6% |
| 高中 114 册 | 8,312 | 8,312 | 7,874 | 94.7% |
| 其中高中现行八套必修和选择性必修 56 册 | 5,480 | 5,480 | 5,256 | 95.9% |
| 全部同步教材 532 册 | 10,633 | 10,633 | 10,022 | 94.3% |

每行单独按游戏内合并规则去重，跨册重复词只记一次。整词录音按游戏实际能匹配的文件统计，包含经核对可通用的不同拼写。参考音标与录音覆盖分别计算。表中不含中考、高考综合词表。另有 5,761 条含空格的词组和表达，其中 1,620 条有整条录音，4,123 条只能播放一个或多个组成词，18 条没有可用录音。逐词试听不能展示连读或句子语调。音标题和听力题会按可用素材筛选。

## 大学、考研及专业方向

候选数据只在本机 `outputs/adult-candidates/`，不注册到选择器、不随包、不随静态导出。以本地 SQLite 的来源标签和领域标注初筛，尚有同形异义、过时词义和学科混分的可能。

| 大学与考试 | 候选数 | 学科标注 | 候选数 |
| --- | ---: | --- | ---: |
| CET4 | 3,849 | 计算机 | 57,266 |
| CET6 | 5,407 | 医学 | 134,026 |
| 考研 | 4,801 | 经济 | 34,868 |
| IELTS | 5,040 | 法律 | 25,972 |
| TOEFL | 6,974 | | |
| GRE | 7,504 | | |

四、六级另用[教育考试院发布的 2016 年修订版大纲](https://cet.neea.edu.cn/res/Home/1704/55b02330ac17274664f06d9d3db8249d.pdf)做离线对照。解析第 21–149 页得到首列 5,377 行，带星标 1,263 行，和大纲所述 5,418 个词的统计口径有差异。四级候选 2,648 项匹配首列、738 项匹配派生词，463 项待核。六级候选对照两级合并范围，分别为 3,498、1,120、789。仅保存索引与计数，不分发参考文档和表格。命中拼写不能证明释义正确或覆盖当前考纲。

## 读音与署名

真人读音来自 Wikimedia Commons。单词详情显示每条录音的口音、作者、来源和许可。「设置 → 资料与许可」说明各项材料。早期美式语音及 57 条基础录音见 [voices.js](../../../voyage/voices.js)，新增录音的文件名、作者、原始摘要、时长及授权见 [spoken.jsonl](../../../data/spoken.jsonl)。按照各自许可转为单声道 MP3，录音的地区口音可能与参考音标不同。词义不同的读法可逐项试听，短语整条录音和逐词发音分开呈现。

H5 优先使用基础录音或已存文件，再按需取同源音频分片。按教材单元与词频分组，每片目标 32 KiB，单个较长录音最多 48 KiB。浏览器核对整片 SHA-256 后只保存需要的声音。支持 50 条一批或所选词单全部可用录音。整份下载前显示预计传输量和需保留的录音大小，包含短语的组成词和异读音，跳过已有文件。离开页面会暂停，下次重新选择下载即可续传。遇到损坏、连续失败或配额不足时保留之前写入的部分。

微信按宿主能力和配置使用基础录音、版本化镜像及已登记的公共录音来源。网络播放会向实际服务发出文件请求，未配置相应域名时可用基础录音及文字题。随身听记住位置，退入后台暂停，不把播放计入答对次数。

## 生成与校验

普通测试和构建只需仓库中的数据及音频分片。在游戏目录执行以下命令。

```sh
pnpm test:vocabulary
node build.mjs
node scripts/static-assets.mjs --bundled-only
```

- 修改教材后先运行 `node scripts/school-pack.mjs`，再用 `python scripts/study-data.py` 更新参考转写与本地候选。词典只读本地精简 SQLite。另用 `python scripts/cet-audit.py <PDF>` 核对大学候选。
- 扩展读音时先核对原页面、说话人、授权和文件名，保留人工确认清单。用 `scripts/verify-readings.py` 检查原件并解码转码，再执行 `node scripts/pack-readings.mjs --refresh`、`node scripts/pack-audio.mjs --pack`、`pnpm test:vocabulary`。重新转码和导出完整对象目录需要本地原音缓存及 FFmpeg，日常编译无需下载录音。
- `node scripts/static-assets.mjs` 把教材、综合词表、音标、许可和完整录音按清单导出到 `outputs/static/ciyu-<清单摘要前16位>/`。清单逐个列出字节数和 SHA-256。`--bundled-only` 仅缩小录音范围到 57 条，仍含所有公开书册。`--include-books-for-review` 含历史核查资料，仅供内部使用。
- 本地使用仓库 `infra/docker/compose.yaml` 的 MinIO 服务。在仓库根目录启动 `docker compose -p small-games-platform -f infra/docker/compose.yaml up -d --wait minio`。回游戏目录执行 `pnpm vocabulary:store:local ciyu-<摘要>`，将已校验的目录写入私有桶 `ciyu-word-assets/releases/`，完整回读到 `outputs/roundtrip/` 并再次逐文件校验。预览网关使用回读通过的版本快照，不公开 MinIO 管理端口或凭据。
- 正式静态目录可复用仓库的 [COS 上传器](../../../../../../infra/tencent/upload.py)。需目标桶、授权、跨域读取和微信下载域名。准备好后把构建环境 `CIYU_ASSET_URL` 指向含版本号的 HTTPS 目录。只有该版本同时包含发行用的分册文件时，才设置 `CIYU_BOOK_MIRROR=1`。不在客户端存放密钥。保留旧版本，切回原地址可回退。未配置地址继续使用包内词库。

## 正式词库镜像

2026-12-25（北京时间）使用 `--bundled-only` 将 532 册教材、2 份综合词表、参考音标、57 条基础录音和授权说明写入腾讯云 COS 的 `small-games/releases/ciyu-494cc3eb5b30d295/`。含清单共 92 个对象、3,071,036 字节。清单 SHA-256 为 `494cc3eb5b30d295479fda0892a4d8ebcd46593c63de8fcf09258235cff1390a`。通过 HTTPS 匿名回读，全部字节数和摘要匹配。

只写入空版本目录，不含内部核查文件。仓库上传器在分块上传时遇到查询权限不足，剩余文件用单对象上传，禁止覆盖，跳过已核对的文件。从 TapTap H5 来源请求时，响应头没有允许跨域读取。2.2 和 2.3 正式包直接读取包内教材和录音分片，镜像用作备份。共享桶的权限和跨域规则保持原样。

2.3.0 另存至 `small-games/releases/ciyu-101204839c0d7e9a/`。清单 SHA-256 为 `101204839c0d7e9a2cc0edb32d62cc2ffeef14c0d0ca2eb82cbbaba6eebc4c67`，含清单 92 个对象、3,071,119 字节。2026-12-25 22:47 北京时间按新路径逐件公开回读校验，旧版保留。532 册含 26 册单独的旧格式书册，合并数据文件 `school.json` 的版本为 `fdaedbccae7a4e048090ca4942063f613e19e3526036f017ade08c2024161a42`。2,379 个额外录音分片随 TapTap H5 提供，未放进这 92 个对象。

## GitHub Pages 开发预览的录音

[开发预览](https://coffeeeeffoc.github.io/small-games/dev/games/letters-words2/)与主站和测试站共用容量。发布时校验全部 2,379 个分片，开发预览保留 57 个独立文件和按词频、单元排列的前 768 个分片（4,380 条录音）。其余 1,611 个分片（7,911 条录音）在首次使用时从同一仓库对应提交的 `raw.githubusercontent.com` 地址读取。网络无法访问该地址时，未缓存的低频录音暂不可用，文字练习和本地录音仍可用。

请求路径只含固定版本和文件摘要，不携带登录凭据或来源页。下载后先核对长度和 SHA-256，按原逻辑缓存需要的录音。主站、测试站、TapTap H5 及独立构建不启用该分流。GitHub 的分支发布快照保留完整分片。

## 缓存和故障处理

- 学习计划、各词所处阶段和本轮独立答对次数随本机档案备份。每个词按天保留最近 24 条有练习进展的记录，时间轴显示最近三条学习记录和最多七个预计日期。日历按当前进度计算，最多前后各翻十二个月。更换词库只改变未学过的新词，已有进度的词继续复习。

- 网页把正在练习的词单、单词级记录与可重下录音放在 IndexedDB 的不同对象仓库中。教材按版本摘要读取，热缓存最多 6 册。多标签页写档检查版本，空间不足优先清可重下的读音并重试。旧 localStorage 仅用于读取迁移。
- 独立浏览器的 `/letters-words2/` 专用路径可另选离线启动包，下载大小随版本显示。仅缓存本游戏静态白名单。逐件验证完整性，失败保留旧包，网络可用时优先访问当前网页。离线进入使用纯单机入口。移除离线包与清理录音、书册分开，不改学习档案。平台嵌入页、其他应用管理的路径和宿主不支持时不注册。
- 原生小游戏按需加载资源分包。学习档案用宿主文件和分块存储，48 个单词记录分组独立写入，成功后再替换清单。存储不可用时保留原档，明确提示仅在本次内存中练习。用户主动导出的学习档案排除身份、钱包、未结算订单。换设备前应备份，浏览器清理站点数据和卸载都有可能移除本机记录。
