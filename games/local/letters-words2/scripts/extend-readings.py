"""Supplement the original voices with exact, pre-checked Commons recordings.
Only metadata is queried here. Shared output contains file-specific attribution.
Run index-commons.py first. A build with --check needs no network.
"""
import argparse
import hashlib
import html
import json
from pathlib import Path
import re
import runpy
import unicodedata
import urllib.parse

ROOT = Path(__file__).resolve().parents[1]
commons = runpy.run_path(str(ROOT / 'scripts/index-commons.py'))
OUT = commons['OUT']
api = commons['api']
D = ROOT / 'assets/english-dict'
baseline = json.loads((ROOT / 'voyage/voices.js').read_text('utf8').split('export default ')[1].strip(';\n '))
# Ambiguous titles need manual review. Polish/polish stay case-sensitive.
ambiguous = set("""absent abstract abuse accent address advocate alternate associate attribute axes bass bow buffet close compact compound conduct conflict console construct content contest contract contrast convert convict coordinate decrease defect deliberate desert digest discount disuse does dove elaborate entrance escort estimate excuse exploit export extract finance frequent graduate house import increase insert insult intimate invalid invite lead learned live minute moderate number object outrage patent perfect permit present produce progress project protest read rebel recall record recount refund refuse reject relay research resume retail row separate sow subject survey suspect tear transfer transform transport upgrade upset use used wind wound""".split())
# Common words whose pronunciation differs when capitalised are never case-folded into a name.
case_sensitive = {'us','uk','it','am','pm','pe','ok','tv','id','cd','pc','gps','un','ai','i','may','march','august','china','job','nice','turkey','polish','reading','mobile','union','who','led'}
def canonical(word):
    word = unicodedata.normalize('NFC', word).strip().replace('’',"'")
    word = re.sub(r'[!?]$','',word)
    if len(word)>55 or not re.fullmatch(r"[a-zA-Z]+(?:[ '-][a-zA-Z]+)*",word):
        return ''
    lo=word.lower()
    if lo in {'sb','sth',"sb's","sth's"} or lo in ambiguous or (len(word)==1 and word not in ['a','I']):
        return ''
    if lo in case_sensitive or word.isupper():
        return word
    return lo

def decks():
    words=[]
    for b in json.loads((D/'catalog.json').read_bytes())['books']:
        if not b.get('verification'):
            continue
        words.extend(e['word'] for e in json.loads((D/b['url']).read_bytes())['entries'])
    words.extend(row[0] for row in json.loads((D/'senior.json').read_bytes()))
    for filename in ['words.tsv','extra.tsv']:
        words.extend(line.split('\t')[0] for line in (ROOT/'data/school'/filename).read_text('utf8').splitlines())
    # Individual playback in phrase details, never concatenated speech.
    parts=[p for w in words if ' ' in w for p in re.findall("[A-Za-z]+(?:'[A-Za-z]+)?", w) if p.lower() not in ('sb','sth',"sb's","sth's")]
    return words+parts

def candidates(wanted):
    rows={}
    for cache in sorted(OUT.glob('*/*.json')):
        if not cache.parent.name.startswith(('En-','British_','English_','Lingua_')):
            continue
        data=json.loads(cache.read_bytes())['query']
        for item in data.get('allpages', data.get('categorymembers',[])):
            # Exclude a hash mismatch and an overlong clip. Try the next candidate.
            if item['pageid'] in (138400623, 4261830):continue
            title=item['title'][5:]
            m=re.fullmatch(r"En-(us|uk|gb|au|ca|nz|in)-([A-Za-z '-]+)\.(ogg|oga|wav)",title)
            if m:
                kind=m[1]
                base=m[2]
                score=['us','uk','gb','au','ca','nz','in'].index(kind)*3
            else:
                m=re.fullmatch(r"LL-Q1860 \(eng\)-([^-]{1,80})-([A-Za-z '-]+)\.wav",title)
                if not m:continue
                kind='en'
                base=m[2]
                score=25+({'Grendelkhan':0,'Vealhurl':1,'Wodencafe':2,'Flame, not lame':3}.get(m[1],6))
            word=canonical(base)
            if not word or word not in wanted or word in baseline['files']:continue
            if word!=base:score+=1
            if title.endswith('.oga'):score+=1
            rows.setdefault(word,{})[item['pageid']]=(score,kind,title)
    return {w:sorted((score,kind,title,pid) for pid,(score,kind,title) in ids.items()) for w,ids in rows.items()}

def plain(value):
    return ' '.join(html.unescape(re.sub('<[^>]*>','',value)).split())

reviewed_credits={
    **dict.fromkeys([179391,266996,185326,189577,192091,241856,268467],
                    ('Dvortygirl','recorded by [[User:Dvortygirl|Dvortygirl]]')),
    **dict.fromkeys([179368,179372],('Dvortygirl','recorded by Dvortygirl, 6 June 2005')),
    **dict.fromkeys([11646,11647],('Muke Tever',"[[User:Muke|Muke Tever]]'s pronunciation of")),
    877651:('Celestianpower','{{User:Celestianpower/audio|watercolour|&mdash;[[User:Celestianpower|Celestianpower]]'),
    1408016:('Celestianpower','{{User:Celestianpower/audio|lichen}} &mdash;[[User:Celestianpower|Celestianpower]]'),
}

def verify(page, word, kind, title, sense=False):
    if page.get('title')!='File:'+title:return
    info=page.get('imageinfo',[{}])[0]
    if info.get('mime') not in ['application/ogg','audio/ogg','audio/wav','audio/x-wav','audio/vnd.wave'] or not 1000<info.get('size',0)<=600000:return
    meta={k:plain(v.get('value','')) for k,v in info.get('extmetadata',{}).items()}
    license=meta.get('LicenseShortName','')
    author=meta.get('Artist','')
    # Some early uploads have no Artist field, but the recording description
    # explicitly credits a named speaker. Never rely on an inferred uploader.
    if not author or 'No machine-readable' in author:
        named=re.search(r'\brecorded by ([A-Za-z0-9_]{3,42})(?:[,. ]|$)',meta.get('ImageDescription',''),re.I)
        if named:
            author=named[1]
        elif page.get('pageid') in reviewed_credits:
            # Verify the speaker's own credit, never assume the uploader is the speaker.
            raw=page.get('revisions',[{}])[0].get('slots',{}).get('main',{}).get('content','')
            author,credit=reviewed_credits[page['pageid']]
            if credit not in ' '.join(raw.split()):return
        else:return
    if not author or len(author)>115 or re.search(r'[<>]|https?://|unknown|anonymous',author,re.I):return
    license_url=meta.get('LicenseUrl','').replace('http://','https://').split('/deed.')[0].rstrip('/')+'/'
    if license=='Public domain':
        if not any(m['title']=='Template:PD-self' for m in page.get('templates',[])):return
        license_url='https://commons.wikimedia.org/wiki/Template:PD-self'
    elif license=='CC0':
        if license_url!='https://creativecommons.org/publicdomain/zero/1.0/':return
    else:
        pattern=re.fullmatch(r'CC (BY|BY-SA) ([234]\.0)( us)?',license)
        if not pattern or license_url!='https://creativecommons.org/licenses/'+pattern[1].lower()+'/'+pattern[2]+('/us/' if pattern[3] else '/'):return
    if kind=='en':
        if not author.startswith('Speaker: ') or 'Recorder:' not in author:return
        speaker=author.split('Recorder:')[0][9:].strip()
        recorder=author.split('Recorder:')[1].strip()
        prefixes=['LL-Q1860 (eng)-'+speaker+'-', 'LL-Q1860 (eng)-'+speaker+' ('+recorder+')-']
        prefix=next((p for p in prefixes if title.startswith(p)),None)
        if not prefix:return
        name=title[len(prefix):-4]
        if not sense and canonical(name)!=word:return
    else:
        desc=meta.get('ImageDescription','')
        if desc:
            if re.search(r'non.native|incorrect|wrong pronunciation',desc,re.I):return
            citation=re.search(r'pronunciation(?: in English)? of ["“]([^"”]+)["”]',desc,re.I)
            if citation and (citation[1].lower()!=word.split('#')[0] if sense else canonical(citation[1])!=word):return
    url=urllib.parse.urlparse(info.get('url',''))
    if url.scheme!='https' or url.netloc!='upload.wikimedia.org':return
    path=urllib.parse.unquote(url.path)
    match=re.fullmatch('/wikipedia/commons/([a-f0-9]/[a-f0-9]{2})/([^/]+)',path)
    if not match or match[2].replace('_',' ')!=title:return
    return dict(id=page['pageid'],file=match[2],path=match[1],kind=kind,word=word,author=author,
                license=license,licenseUrl=license_url,sha1=info['sha1'],size=info['size'])

def variant_readings():
    """Keep both senses tied to their reviewed Commons page ID and exact title."""
    entries = {}
    for line in (ROOT/'data/school/variants.tsv').read_text('utf8').splitlines():
        word, _, first, normal, _, _, second, alternate = line.split('\t')
        assert word not in baseline['files'] and word not in entries
        for key, number, file in [(word, first, normal), (word+'#2', second, alternate)]:
            assert re.fullmatch('[a-z]+', word)
            assert re.match(r'(?:En-us-|LL-Q1860_\(eng\)-[^-]+-)'+word+r'(?:[-_]|\.(?:ogg|wav)$)', file)
            entries[key] = (int(number), file.replace('_',' '))
    pages = {}
    ids = sorted(i for i, _ in entries.values())
    assert len(ids)==len(set(ids))
    for i in range(0,len(ids),36):
        batch = '|'.join(map(str,ids[i:i+36]))
        key = hashlib.sha256(batch.encode()).hexdigest()+'.json'
        params = dict(prop='imageinfo|templates|revisions', pageids=batch,
                      iiprop='url|extmetadata|sha1|size|mime',
                      iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|ImageDescription',
                      tlnamespace=10, tltemplates='Template:PD-self', tllimit=500,
                      rvprop='content', rvslots='main')
        for page in api(params, OUT/'variant-credits'/key)['query']['pages']:
            if 'pageid' in page:
                pages[page['pageid']]=page
    for key,(number,title) in entries.items():
        page=pages.get(number,{})
        kind='en' if title.startswith('LL-') else 'us'
        entry=verify(page,key,kind,title,sense=True)
        if not entry:
            raise ValueError('Missing reviewed pronunciation or licence: '+title)
        yield key, entry

def collect(words, target='approved.json'):
    items=candidates(set(filter(None,map(canonical,words))))
    print('words with additional candidates',len(items),flush=True)
    by_id={pid:(word,kind,title) for word,values in items.items() for _,kind,title,pid in values}
    known={}
    for old in sorted((OUT/'permissions').glob('*.json')):
        known.update({p['pageid']:p for p in json.loads(old.read_bytes())['query']['pages'] if 'pageid' in p})
    for pid in sorted(reviewed_credits.keys() & by_id.keys()):
        params=dict(prop='imageinfo|templates|revisions',pageids=pid,
                    iiprop='url|extmetadata|sha1|size|mime',
                    iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|ImageDescription',
                    tlnamespace=10,tltemplates='Template:PD-self',tllimit=500,
                    rvprop='content',rvslots='main')
        for page in api(params,OUT/'speaker-credits'/(str(pid)+'.json'))['query']['pages']:
            if page.get('pageid')==pid:known[pid]=page
    out={}
    for stage in range(5):
        current=[v[stage][-1] for w,v in sorted(items.items()) if w not in out and len(v)>stage]
        ids=[pid for pid in current if pid not in known]
        print('pass',stage+1,'lookup',len(ids),'remaining',len(current),flush=True)
        for i in range(0,len(ids),44):
            batch='|'.join(map(str,ids[i:i+44]))
            key=hashlib.sha256(batch.encode()).hexdigest()+'.json'
            params=dict(prop='imageinfo',pageids=batch,iiprop='url|extmetadata|sha1|size|mime',
                        iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|ImageDescription')
            for page in api(params,OUT/'permissions'/key)['query']['pages']:
                if 'pageid' in page:known[page['pageid']]=page
        pd=[pid for pid in current if known.get(pid,{}).get('imageinfo',[{}])[0].get('extmetadata',{}).get('LicenseShortName',{}).get('value')=='Public domain']
        for i in range(0,len(pd),44):
            batch='|'.join(map(str,pd[i:i+44]))
            key=hashlib.sha256(batch.encode()).hexdigest()+'.json'
            params=dict(prop='templates',pageids=batch,tlnamespace=10,tltemplates='Template:PD-self',tllimit=500)
            for page in api(params,OUT/'self-releases'/key)['query']['pages']:
                if page['pageid']in known and page['title']==known[page['pageid']]['title']:
                    known[page['pageid']]['templates']=page.get('templates',[])
        for pid in current:
            entry=verify(known.get(pid,{}),*by_id[pid])
            if entry:out[entry['word']]=entry
    out.update(variant_readings())
    result=OUT/target
    temp=result.with_suffix('.tmp')
    temp.write_text(json.dumps(dict(sorted(out.items())),ensure_ascii=False,indent=1),'utf8')
    temp.replace(result)
    print('approved',len(out),flush=True)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--words',type=Path)
    parser.add_argument('--preview',action='store_true')
    args=parser.parse_args()
    collect(decks()+(json.loads(args.words.read_bytes()) if args.words else []),'approved-next.json' if args.preview else 'approved.json')
