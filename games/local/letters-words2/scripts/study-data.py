"""Derive supplementary local data. Never alter a reviewed unit or infer a textbook."""
from collections import Counter
from pathlib import Path
import hashlib
import json
import re
import sqlite3

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT.parents[2] / "assets/english-dict/精简词库/英语词库.sqlite"
DB = sqlite3.connect(SOURCE.as_uri()+"?mode=ro", uri=True)
DICT = ROOT / "assets/english-dict"
OUTPUT = ROOT / "outputs/adult-candidates"
REF = "ECDICT bc015ed2e24a7abef49fc6dbbb7fe32c1dadaf8b"
CORRECTIONS = {
    "a": "art. 一个", "I": "pron. 我", "AM": "上午", "CD": "n. 光盘",
    "FAX": "n. 传真", "Dr": "博士，医生", "download": "v. 下载", "dvd": "n. 数字影碟",
    "mm": "毫米", "vcd": "视频光盘", "website": "n. 网站", "TV": "n. 电视",
    "apple": "n. 苹果", "computer": "n. 计算机", "mouse": "n. 老鼠，鼠标",
    "cloud": "n. 云", "internet": "n. 互联网", "email": "n. 电子邮件",
    "conversation": "n. 谈话，交谈", "bored": "adj. 感到厌倦的", "puzzled": "adj. 困惑的",
    "workplace": "n. 工作场所", "sunglasses": "n. 太阳镜", "grandparents": "n. 祖父母，外祖父母",
    "the": "art. 这，那（定冠词）", "read": "v. 阅读", "live": "v. 居住，生活",
    "book": "n. 书，书籍", "friend": "n. 朋友", "student": "n. 学生", "OK": "好的，同意",
    "customs": "n. 海关，习俗", "orange": "n. 橙子，橙色", "walkman": "n. 随身听",
    "works": "n. 作品，工厂", "repairs": "n. 修理，修补", "regards": "n. 问候，致意",
    "workmate": "n. 工友，同事", "workforce": "n. 劳动力，员工总数", "ballpoint": "n. 圆珠笔",
    "willingness": "n. 意愿", "refreshments": "n. 茶点", "crossroads": "n. 十字路口",
    "can": "aux. 能，可以；n. 罐头", "could": "aux. 能，可以（can 的过去式）",
    "may": "aux. 可能，可以；May 五月", "might": "aux. 也许，可能", "must": "aux. 必须，一定",
    "will": "aux. 将，会；n. 意志", "would": "aux. 愿意，将会", "shall": "aux. 将，会",
    "should": "aux. 应该", "need": "v. 需要；n. 需求", "mean": "v. 意味着，打算；adj. 吝啬的",
    "like": "v. 喜欢；prep. 像", "look": "v. 看，看起来；n. 外表", "meet": "v. 遇见，会面",
    "fine": "adj. 很好的，晴朗的；n. 罚款", "set": "v. 放置，设置；n. 一套",
    "well": "adv. 好地；adj. 健康的；n. 井", "fly": "v. 飞，放飞；n. 苍蝇",
    "play": "v. 玩，演奏；n. 戏剧", "watch": "v. 观看；n. 手表",
    "show": "v. 展示；n. 演出", "take": "v. 拿，带走", "get": "v. 得到，变得",
    "put": "v. 放，安置", "run": "v. 跑，运转；n. 跑步", "do": "v. 做；aux. 用于疑问或否定",
    "have": "v. 有，吃；aux. 构成完成时", "be": "v. 是，存在", "use": "v. 使用；n. 用途",
    "bring": "v. 带来", "study": "v. 学习，研究；n. 书房", "work": "n. 工作，作品；v. 工作，奏效",
    "love": "v. 爱，喜爱；n. 爱", "pour": "v. 倒，倾泻", "walk": "v. 步行；n. 散步",
    "face": "n. 脸；v. 面对", "light": "n. 光，灯；adj. 轻的；v. 点燃",
    "sound": "n. 声音；v. 听起来；adj. 健全的", "bear": "n. 熊；v. 忍受，承担",
    "interest": "n. 兴趣，利息；v. 使感兴趣", "close": "v. 关闭；adj. 近的，亲密的",
    "by": "prep. 在……旁边，通过，被", "as": "prep. 作为；conj. 当……时；adv. 同样地",
    "or": "conj. 或者，否则", "if": "conj. 如果，是否", "so": "adv. 如此；conj. 所以",
    "but": "conj. 但是；prep. 除……以外", "for": "prep. 为了，给，持续",
    "with": "prep. 和……一起，带有，用", "from": "prep. 从，来自", "to": "prep. 向，到",
    "in": "prep. 在……里，在……期间", "on": "prep. 在……上，在某一天", "of": "prep. ……的",
    "off": "adv. 离开，关掉", "at": "prep. 在（某地或某时）", "over": "prep. 在……上方，超过",
    "once": "adv. 一次，曾经；conj. 一旦", "since": "prep. 自从；conj. 既然，自从",
    "which": "pron. 哪一个；det. 哪一个", "that": "pron. 那，那个；conj. 引导从句",
    "last": "adj. 最后的，上一次的；v. 持续", "right": "adj. 正确的，右边的；n. 权利",
    "left": "adj. 左边的；leave 的过去式和过去分词", "fair": "adj. 公平的；n. 集市",
    "present": "n. 礼物，现在；adj. 在场的；v. 展示", "firm": "n. 公司；adj. 坚定的，牢固的",
    "hamburger": "n. 汉堡包", "headmaster": "n. 校长", "headmistress": "n. 女校长",
    "bingo": "n. 宾果游戏；int. 答对了", "club": "n. 俱乐部，社团", "bowl": "n. 碗",
    "corporation": "n. 公司，法人团体", "saw": "see 的过去式；n. 锯子",
    "better": "adj. 更好的；adv. 更好地", "best": "adj. 最好的；adv. 最好地",
    "fall": "v. 落下，跌倒；n. 秋天", "spring": "n. 春天，弹簧，泉水",
    "furnished": "adj. 配有家具的", "order": "n. 顺序，订单；v. 命令，点餐",
    "match": "n. 比赛，火柴；v. 匹配", "plant": "n. 植物，工厂；v. 种植",
    "kind": "adj. 友善的；n. 种类", "miss": "v. 错过，想念；Miss 小姐",
    "founding":"n. 创立，建立", "organiser":"n. 组织者，筹办人", "skipping":"n. 跳绳，跳跃",
    "father":"n. 父亲", "mother":"n. 母亲", "brother":"n. 兄弟", "sister":"n. 姐妹",
    "good":"adj. 好的，优秀的；n. 好处", "bad":"adj. 坏的，糟糕的", "old":"adj. 年老的，旧的",
    "young":"adj. 年轻的，幼小的", "new":"adj. 新的", "long":"adj. 长的；v. 渴望",
    "see":"v. 看见，明白", "want":"v. 想要，需要", "dress":"n. 连衣裙，服装；v. 穿衣",
    "shop":"n. 商店；v. 购物", "drive":"v. 驾驶，驱动；n. 驾车出行", "shirt":"n. 衬衫",
    "drink":"v. 喝；n. 饮料", "eat":"v. 吃", "buy":"v. 买，购买", "ask":"v. 询问，请求",
    "call":"v. 呼叫，打电话；n. 通话", "come":"v. 来，到达", "say":"v. 说",
    "think":"v. 想，认为", "give":"v. 给，提供", "hide":"v. 躲藏，隐藏",
    "hold":"v. 拿着，举行", "hit":"v. 击打，撞击", "throw":"v. 投，扔", "find":"v. 找到，发现",
    "sleep":"v. 睡觉；n. 睡眠", "feed":"v. 喂养", "leave":"v. 离开，留下；n. 假期",
    "hear":"v. 听见，听说", "write":"v. 书写，写作", "sing":"v. 唱歌", "talk":"v. 交谈；n. 谈话",
    "tell":"v. 告诉，分辨", "teach":"v. 教，教授", "stand":"v. 站立，忍受", "carry":"v. 携带，搬运",
    "know":"v. 知道，认识", "let":"v. 让，允许", "ride":"v. 骑，乘；n. 乘车，骑行",
    "make":"v. 制作，使得", "build":"v. 建造，建立", "home":"n. 家；adv. 在家，回家",
    "one":"num. 一；pron. 一个", "first":"num. 第一；adv. 首先", "second":"num. 第二；n. 秒",
    "thank":"v. 感谢", "thanks":"n. 感谢；int. 谢谢", "action":"n. 行动，活动",
    "dear":"adj. 亲爱的，昂贵的", "person":"n. 人，个人", "people":"n. 人们，人民，民族",
    "workday": "n. 工作日", "westerner": "n. 西方人", "firework": "n. 烟花",
}
def encode(data):
    return (json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n').encode()

def write(path, data):
    raw = encode(data)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(raw)
    return dict(revision=hashlib.sha256(raw).hexdigest(), bytes=len(raw))

def dump_module(name, data):
    path = ROOT / "voyage" / (name+'.js')
    path.parent.mkdir(exist_ok=True)
    path.write_bytes(b'// ECDICT, see assets/english-dict/LICENSE-ECDICT.txt. Generated by scripts/study-data.py.\nexport default '+encode(data).rstrip()+b';\n')

def clean(word, meaning):
    if word in CORRECTIONS:
        return CORRECTIONS[word]
    if word in {'F','cance'}:
        return None
    senses,seen=[],set()
    for line in meaning.replace('\\r', '').splitlines():
        if line.lstrip().startswith('[') or re.search('人名|音译|网络释义|见词条',line):
            continue
        parts=[s.strip() for s in re.split('[,;；，]',line) if re.search(r'[\u4e00-\u9fff]',s)]
        if not parts:
            continue
        label=re.match(r'^([a-z]+)\. ',parts[0])
        pos=label[1] if label else ''
        if senses and (pos not in {'a','adj','adv','vt','vi','v','n','prep','conj','aux'} or pos in seen):
            continue
        gloss='，'.join(parts[:1 if senses else 2])
        if not senses or len(senses[0])+len(gloss)<=29:
            gloss=gloss.replace('...', '……')
            senses.append(gloss)
        seen.update({'vt','vi','v'} if pos in {'vt','vi','v'} else {pos})
        if len(senses)>=2:
            break
    return '；'.join(senses) or None

def exam(tag):
    return DB.execute("select word, meaning, phonetic from words where source='ecdict' and ' '||tags||' ' like ? order by word collate nocase", ('% '+tag+' %',))

def school_words():
    rows = {}
    for name in ('words.tsv','extra.tsv'):
        for line in (ROOT/'data/school'/name).read_text('utf8').splitlines():
            word, meaning, phonetic, _, provenance = line.split('\t')
            assert word not in rows
            rows[word] = (meaning, phonetic, provenance)
    return rows

def senior():
    entries, excluded = [], []
    school = school_words()
    for word, meaning, phonetic in exam('gk'):
        gloss = clean(word,meaning)
        if gloss and re.fullmatch(r"[A-Za-z .'-]+",word):
            # Use the tag as a scope only. Do not reintroduce raw dictionary
            # senses or legacy phonetic encoding into a merged school deck.
            entries.append([word, *school[word]])
        else:
            excluded.append(word)
    assert len({row[0].lower() for row in entries}) == len(entries)
    units = ['第 %d 组 · %s – %s' % (i//50+1,entries[i][0],entries[min(i+49,len(entries)-1)][0])
             for i in range(0,len(entries),50)]
    meta = write(DICT/'senior.json',entries)
    print("gk",len(entries),"excluded",excluded)
    return dict(id='ecdict-gk', title='高中 · 高考综合词汇', publisherId='ecdict', grade=10,
                url='senior.json', source=REF, count=len(entries), units=units, **meta)

def supplement():
    data = {}
    books = json.loads((DICT/'catalog.json').read_bytes())['books']
    # Custom lists do not have the source book's phonetic field. Include every
    # headword in the school decks, even if the textbook supplies its own IPA.
    words = Counter(entry['word'] for b in books for entry in json.loads((DICT/b['url']).read_bytes())['entries'])
    for word, *_ in json.loads((DICT/'senior.json').read_bytes()):
        words.setdefault(word, 0)
    for w in re.findall(r"(?:'|\\n)([a-z][a-z'-]*) [\u4e00-\u9fff]",(ROOT/'challenge.js').read_text('utf-8')):
        words.setdefault(w,0)
    # Restored decks can be opened before school.json. Keep only the
    # individual readings used in phrases, never a stitched transcription.
    school = school_words()
    for phrase in set(words) | school.keys():
        if ' ' in phrase:
            for part in re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?",phrase):
                if part not in {'sb','sth'}:
                    words.setdefault(part,0)
    for file in ['notebook', 'verbs']:
        for word in re.findall(r"^([a-z]+)(?:\|| )[\u4e00-\u9fff]", (ROOT/f"voyage/{file}.js").read_text('utf-8'), re.M):
            words.setdefault("Earth" if word=="earth" else word, 0)
    for word in sorted(words):
        row = DB.execute("SELECT phonetic FROM words WHERE source='ecdict' and word=? COLLATE BINARY", (word,)).fetchone()
        if row and row[0] and row[0].strip():
            data[word] = row[0].strip()
    for line in (ROOT/'data/school/parts.tsv').read_text('utf8').splitlines():
        word, phonetic, kind = line.split('\t')
        assert word in words and word not in school and kind in {'C','E'} and phonetic, word
        data[word] = phonetic
    for word, (_, phonetic, _) in school.items():
        if word in words and phonetic:
            data[word] = phonetic
    print('pronunciation supplements',len(data),'matching textbook records',sum(words[w] for w in data))
    return data

def candidates():
    report = {}
    for key in ['cet4','cet6','ky','ielts','toefl','gre','计','医','经','法']:
        if len(key)>1:
            rows = list(exam(key))
        else:
            tag = '['+key+']'
            rows = [(w, next(s for s in m.splitlines() if tag in s).strip(),p)
                    for w,m,p in DB.execute("select word,meaning,phonetic from words where source='ecdict' and instr(meaning,?) order by word collate nocase",(tag,))
                    if re.fullmatch(r"[a-zA-Z][a-zA-Z '-]{1,40}",w) and any(tag in s for s in m.splitlines())]
        meta = write(OUTPUT/(key+'.json'),dict(source=REF,tag=key,status='需逐条核验，不随游戏发行',entries=rows))
        report[key] = dict(count=len(rows), withPhonetic=sum(bool(p and p.strip()) for _,_,p in rows),**meta)
        print(key,len(rows))
    write(OUTPUT/'catalog.json',report)

if __name__=='__main__':
    dump_module('supplement',{'senior':senior(), 'phones':supplement()})
    candidates()
