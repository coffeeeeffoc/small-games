# 词屿的分册选词索引

2.1.0 在 2026-12-24 复核。这里保存学习所需的单词、词组、归属、参考音标、独立释义和可回查的出处。教材页面、课文、练习答案和出版社音频不进包。对应的是指定版本的选词，印次、地区与学校的教学顺序可能不同。

| 学段 | 出版社或版本组 | 同步册 | 可选分组 | 词条归属 |
| --- | ---: | ---: | ---: | ---: |
| 小学 | 22 | 310 | 2,441 | 33,648 |
| 初中 | 10 | 108 | 946 | 35,720 |
| 高中 | 8 | 114 | 558 | 36,785 |
| 合计（跨学段合并同名版本组） | 24 | 532 | 3,945 | 106,153 |

小学 75 册、初中 48 册按 2022 课标修订。其余小学和初中书册标为旧版。同一单词在多册、多单元出现时按归属多次计数，合并练习后按词条去重。中考、高考两份 ECDICT 综合词表单列，不计入同步册数。全部 534 个书目合并得 16,465 个可练词条。

## 如何复查

- [books.jsonl](books.jsonl) 有 506 条记录。每行一册，`groups` 使用原单元编号和可练词形。书册 ID 区分出版社、课程、学制、年级、册次和版别。按字母排序，顺序不参与单元推断。
- 另有外研社的 26 册、313 组，复用[逐册核验目录](../../assets/english-dict/catalog.json)中的 `pdf-reviewed`。构建前逐册检查摘要，[打包器](../../scripts/public-books.mjs)只用已核验词形和所属单元，另配释义与读音。历史词表仅作本地校对。
- [words.tsv](words.tsv) 和 [extra.tsv](extra.tsv) 依次为词形、释义、参考音标、释义标记和音标标记。`D` 代表 ECDICT 词义经筛选精简，`C` 代表 CMUdict 的美式读音转写，`E` 代表编辑整理，`-` 表示无独立整词音标。短语可拆开看组成词，[parts.tsv](parts.tsv) 补充独立词库以外的词形。占位符及没有把握的专名不编造音标。
- [topics.tsv](topics.tsv) 按书册 ID、印刷单元名索引英文目录主题及编辑概括的中文提示。检索时要求同一单元满足全部关键词。例子有「人教必修一 Teenage life」「北师大 选必四 第十一单元」「重大 拓展 A」「沪教 高三上 Food」。
- [variants.tsv](variants.tsv) 将两个读法、两项释义、第二读音的 IPA 和各自 Commons 页面 ID、文件名绑定。主读音沿用词表的音标。录音的文件名、作者、授权、原件和转码摘要见 [spoken.jsonl](../spoken.jsonl)。早期美式录音来源另见 [voices.js](../../voyage/voices.js)。
- [异体拼写表](../../voyage/spellings.js)列出 89 组个人听写可以双向接受的拼写。发音按原词形优先，缺少录音时可复用同一个词的另一种拼法，单词详情标注原始录音词形。示例可查剑桥词典的 [litre](https://dictionary.cambridge.org/dictionary/english/litre)、[OK](https://dictionary.cambridge.org/dictionary/english/ok)、[hard-working](https://dictionary.cambridge.org/dictionary/english/hard-working)、[organized](https://dictionary.cambridge.org/dictionary/english/organized)。没有用去掉连字符或空格的方式批量猜词。音近而词义不同的词不互认。
- [单元测试](../../tests/school.test.mjs) 会检查书目唯一性、册序与学期、罕见学制、新旧版、原单元边界、词性和大小写、多音词录音及离线重载等。正常构建不依赖采集环境。修改索引后运行 `pnpm vocabulary:school`，涉及补充音标时运行 `pnpm vocabulary:prepare`。校验命令为 `pnpm test:vocabulary`。

## 资料和边界

每册的 `ref` 记录核对方法。国家平台的目录入口为[中小学国家智慧教育平台](https://basic.smartedu.cn/tchMaterial)。`catalogId` 可回查目录，`title-and-volume` 表示比对书名、版别、学制和册次，`md5` 表示对照目录文件标识。原件另存 SHA-256 和页码范围。没有校对到的版本不按相近教材推算。

| ref.source | 册数 | 核对依据 |
| --- | ---: | --- |
| T | 332 | [ChinaTextbook 固定快照](https://github.com/TapXWorld/ChinaTextbook/tree/5a80345f2043ba6f8db8d7be9cf3db82725ff1f7)中的原书词表、目录、章节页和词旁编号。另含 [沪教五四制一上](https://github.com/TapXWorld/ChinaTextbook/pull/261)、[广州四上](https://github.com/TapXWorld/ChinaTextbook/pull/197)、[译林二下](https://github.com/TapXWorld/ChinaTextbook/pull/210)三份补充。6 组重复扫描合并，另一本的证据保留在 `also` |
| N | 35 | [新课标教材快照](https://github.com/NBrangerF/China-Textbook-New/tree/51cfcdb80106f321c1e85d9905315735d305bafd)的分册词表，记录文件路径和页码 |
| S | 1 | 接力版三下。按国家平台目录及本地同一版本核对 |
| visible | 2 | [沪教选择性必修第四册](https://www.yeyulingfeng.com/wendang/91706170.html)第 91–98 页、[辽师大版三下](https://www.yeyulingfeng.com/wendang/91894006.html)第 86–91 页的可见词汇索引与国家平台同版目录 |
| H | 58 | [抗遗忘单词表高中数据](https://github.com/Three-Hoo/cn-high-school-english-vocabulary/tree/8361ddd07ce62ff7f0b3b370a5ff4e3cdb44a360)，按 CC BY 4.0 署名。核对目录并校正词形、拆分和单元号，重编释义及音标。目录链接在 `catalogURL` |
| units | 78 | 国家平台目录及两份公开分单元索引。逐册记录 `link`、`crossCheck` 和交集计数 `matched`。从[抗遗忘单词表](https://word.threeher.cn/books/)、[捕卡](https://arlolab.cn/wordbooks/)及[教师盒子](https://teachbox.cn/morning-read/bnu/3s)中两两对照，只保留同一单元一致的词形，另行核对大小写与分词 |

高中现行七册系列包括人教、外研、译林、北师大、冀教、重大、沪教和沪外教。共 56 册、260 个基础分组和 21 个重大版 Challenging Yourself 拓展分组。保留人教 Welcome Unit、北师大跨册连续编号及各版本的独立册序。译林普通选修第一、二册单列，不和选择性必修合并。另收 44 册旧课标模块及 12 册上海旧版原学期教材。译林牛津旧版模块 1–5 按目录各三单元重新核对，未使用十个练习分段替代课本单元。

- [上海市秋季练习册目录](https://edu.sh.gov.cn/cmsres/2d/2dc160ca4658483e8eaaf76e8f945637/28a7fabd94b936378d6dd4c271c12ad8.pdf#page=10)和[春季练习册目录](https://www.pudong.gov.cn/zwgk/14524.gkml_ywl_dyjy/2025/364/349212/b8259ad9634849d2b0f2a01e4772aa4c.pdf#page=13)给出沪教、沪外教七册的学期参考。高一上必修一、二，高一下必修三，高二上选必一、二，高二下选必三，高三上选必四。
- 其余六套高中教材的学期示例参考[学校教材目录](https://www.yantai.gov.cn/col/col94288/art/2026/art_1f07c2d1730d44f6b9c2406690b2126c.html)和[当地教学进度](https://www.yantai.gov.cn/cms_files/jcms1/web1/site/attach/0/0a2d9d80f17e4f1f9a5fe1275f789910.pdf)。默认示例将必修二在两学期间拆分，具体教学进度由使用者按校调整。原书明确写学期的沿用原学期。旧模块和普通选修只按册号，未设计划时不强行映射。
- [教材用书目录示例](https://jyt.fujian.gov.cn/xxgk/zywj/201906/P020190624387398295209.pdf#page=46)、[上海原学期目录](https://edu.sh.gov.cn/attach/xxgk/9884.pdf#page=24)和[译林教材沿革](https://historymuseum.nju.edu.cn/info/2991/47771.htm)用于核对旧版教材。

美式参考音标从 [CMUdict](https://github.com/cmusphinx/cmudict/tree/74790861f652b15e4ac49015a90074ad62a27690) 的 ARPABET 转为宽式 IPA。释义参考 [ECDICT](https://github.com/skywind3000/ECDICT/tree/bc015ed2e24a7abef49fc6dbbb7fe32c1dadaf8b) 并按课堂常用义校正。真人读音来自 [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Lingua_Libre_pronunciation-eng)，逐文件检查作者、授权、原始摘要、时长、解码和输出摘要。音标和录音可能来自不同口音。许可声明见 [LICENSE-SCHOOL](../../assets/english-dict/LICENSE-SCHOOL.txt) 与 [LICENSE-ECDICT](../../assets/english-dict/LICENSE-ECDICT.txt)。
