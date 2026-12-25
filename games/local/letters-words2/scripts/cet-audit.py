"""Offline audit of the candidate CET tags. Never package the PDF or a copy of its table.
Requires pdfplumber and a local copy of the (2016 revision) official reference.
"""
from pathlib import Path
from collections import Counter
import hashlib
import json
import re
import sys
import unicodedata
import pdfplumber

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'outputs/adult-candidates'
SOURCE='https://cet.neea.edu.cn/res/Home/1704/55b02330ac17274664f06d9d3db8249d.pdf'
SHA='9166d3c03b7bc43abd9d9df91bd2ef8085b4419286f1e5ca100dea68f3cfd1f1'
PDF=Path(sys.argv[1]) if len(sys.argv)>1 else ROOT/'outputs/tmp/pdfs/cet.pdf'
if hashlib.sha256(PDF.read_bytes()).hexdigest()!=SHA:
    raise ValueError('Unexpected edition. Check layout before applying the first-column coordinates.')

def spellings(value):
    value=unicodedata.normalize('NFKC',value.replace('Ｇ','-').replace('\U001001b3',"'"))
    value=re.sub(r'[1-3]','',value)
    for variant in value.split('/'):
        if variant.startswith('-'):
            continue  # An abbreviated suffix cannot always be expanded automatically.
        for word in {re.sub(r'\(.+?\)','',variant),variant.replace('(','').replace(')','')}:
            if re.fullmatch("[a-zA-Z'-]+",word):
                yield word.casefold()

groups={'cet4':set(),'cet6':set()}
derivatives={'cet4':set(),'cet6':set()}
counts=Counter()
with pdfplumber.open(PDF) as document:
    for number,page in enumerate(document.pages[20:149],21):
        tokens=page.extract_words()
        words=[r for r in tokens if 79<r['x0']<88 and 65<=r['top']<682 and not r['text'].isdigit()]
        stars=[r for r in tokens if r['text']=='★' and r['x0']<79]
        assert len(words)==(1 if number==149 else 42),number
        marked=0
        for r in words:
            flag=any(1<star['top']-r['top']<10 for star in stars)
            group='cet6' if flag else 'cet4'
            marked+=int(flag)
            counts[group]+=1
            groups[group].update(spellings(r['text']))
            for sibling in tokens:
                if sibling['x0']>157 and abs(sibling['top']-r['top'])<4:
                    derivatives[group].update(spellings(sibling['text']))
        assert marked==len(stars),number
        page.close()
assert counts==Counter(cet4=4114,cet6=1263)
report={'source':SOURCE,'hash':SHA,'edition':'2016 年修订版','pages':[21,149],
        'declaredHeadwords':5418,'firstColumnRows':sum(counts.values()),'markedRows':counts['cet6'],
        'limit':'首列和同行派生词分别自动比对。忽略大小写，区分星号，展开部分并列词形。未验证释义、同形词义项和缩略拼法，不能作为发行词表。',
        'results':{}}
for tag in ['cet4','cet6']:
    data=json.loads((OUT/(tag+'.json')).read_bytes())
    scope=groups['cet4'] if tag=='cet4' else groups['cet4']|groups['cet6']
    more=derivatives['cet4'] if tag=='cet4' else derivatives['cet4']|derivatives['cet6']
    exact=[];associated=[];unmatched=[]
    for i,(word,meaning,phone) in enumerate(data['entries']):
        (exact if word.casefold() in scope else associated if word.casefold() in more else unmatched).append(i)
    report['results'][tag]={'scope':'不带星号' if tag=='cet4' else '两级合并','candidates':len(data['entries']),
      'matched':len(exact),'matchedWithPhone':sum(bool(data['entries'][i][2]) for i in exact),
      'derivedMatches':len(associated),'derivedIndices':associated,'needsReview':len(unmatched),'matchedIndices':exact,'unmatchedIndices':unmatched}
    print(tag,len(exact),'plus',len(associated),'derivatives of',len(data['entries']),'additional review',len(unmatched))
(OUT/'cet-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
