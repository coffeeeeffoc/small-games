"""Cache licensed spoken English, checking Commons' source hash and decoding every file.
The media is existing speech only. Conversion preserves the entire utterance.
"""
from pathlib import Path
import hashlib
import json
import re
import subprocess
import time
from http.client import HTTPSConnection, HTTPException
from urllib.parse import quote

root=Path(__file__).resolve().parents[1]
folder=root / 'outputs/commons'
audio=root / 'outputs/voice'
audio.mkdir(exist_ok=True,parents=True)
raw=folder / 'originals'
raw.mkdir(exist_ok=True)
def download(paths):
    conn=HTTPSConnection('upload.wikimedia.org',timeout=23)
    pause=1.45
    fetched=0
    for item in paths:
        target=raw / str(item['id'])
        if target.exists() and hashlib.sha1(target.read_bytes()).hexdigest()==item['sha1']:continue
        assert re.fullmatch('[a-f0-9]/[a-f0-9]{2}',item['path'])
        assert re.fullmatch(r'[^/\\]{3,180}\.(?:wav|ogg|oga)',item['file'])
        path='/wikipedia/commons/'+item['path']+'/'+quote(item['file'],safe="(),'.-")
        for attempt in range(3):
            try:
                time.sleep(pause)
                conn.request('GET',path,headers={'User-Agent':'CiyuLearningGame/2.1 (https://github.com/coffeeeeffoc/small-games)'})
                with conn.getresponse() as r:
                    data=r.read(600_001)
                    if r.status==200 and len(data)==item['size'] and hashlib.sha1(data).hexdigest()==item['sha1']:
                        tmp=target.with_suffix('.part')
                        tmp.write_bytes(data)
                        tmp.replace(target)
                        fetched+=1
                        if fetched%50==0:print('new downloads',fetched,flush=True)
                        break
                    if r.status in (403,429,503):
                        conn.close()
                        if r.status==403 or attempt>=2:raise SystemExit('Paused by upstream HTTP '+str(r.status))
                        pause *= 1.3
                        delay=max(120,int(r.headers.get('Retry-After','120')))
                        print('upstream',r.status,'suspend for',delay,'seconds',flush=True)
                        time.sleep(delay)
                    elif r.status==404:
                        print('removed',item['id'],flush=True)
                        break
                    else:
                        print('mismatch',item['id'],r.status,flush=True)
                        break
            except (HTTPException,OSError) as e:
                conn.close()
                time.sleep(4*(1+attempt))
    print('downloaded',fetched,'of',len(paths),'requested (excluding existing files)',flush=True)
    conn.close()

def convert(entries):
    available={}
    for i,item in enumerate(entries):
        filename='f'+str(item['id'])+'.mp3'
        src=raw/str(item['id'])
        if not src.exists() or hashlib.sha1(src.read_bytes()).hexdigest()!=item['sha1']:continue
        target=audio / filename
        receipt=raw / (str(item['id'])+'.json')
        if receipt.exists() and target.exists():
            prior=json.loads(receipt.read_bytes())
            if prior['sha1']==item['sha1'] and prior['sha256']==hashlib.sha256(target.read_bytes()).hexdigest():
                available[item['word']]=item
                continue
        try:
            def media(*args):
                return subprocess.run(['ffmpeg','-nostdin','-v','error','-xerror','-i',str(src),'-map_metadata','-1','-vn','-ac','1','-ar','24000',*args,'pipe:1'],check=True,capture_output=True,timeout=20).stdout
            pcm=media('-f','s16le')
            if not 0.18<len(pcm)/48000<5 or sum(v*v for v in memoryview(pcm).cast('h')) < (len(pcm)//2)*70**2:
                print('check duration or level',item['id'],flush=True)
                continue
            data=media('-codec:a','libmp3lame','-b:a','40k','-f','mp3')
            if not 500<=len(data)<45000 or not data.startswith(b'ID3'):continue
            target.write_bytes(data)
            receipt.write_text(json.dumps(dict(sha1=item['sha1'],sha256=hashlib.sha256(data).hexdigest(),length=len(pcm)/48000)),encoding='utf8')
            available[item['word']]=item
        except subprocess.SubprocessError:
            print('decode failed',item['id'],flush=True)
        if i%300==0:print('decode',i,len(entries),flush=True)
    tmp=folder/'playable-next.json'
    tmp.write_text(json.dumps(dict(sorted(available.items())),ensure_ascii=False,indent=1),'utf8')
    tmp.replace(folder/'playable.json')
    print('verified',len(available),flush=True)
if __name__=='__main__':
    import sys
    data=json.loads((folder/'approved.json').read_bytes())
    variants={word.split('#')[0] for word in data if word.endswith('#2')}
    pairs=[r for w,r in data.items() if w.split('#')[0] in variants]
    assert len(pairs)==2*len(variants)
    other=[r for w,r in data.items() if w.split('#')[0] not in variants]
    if '--local' not in sys.argv:
        download(pairs)
        print('pronunciation pairs cached',len(pairs),flush=True)
        download(other)
    convert(pairs+other)
