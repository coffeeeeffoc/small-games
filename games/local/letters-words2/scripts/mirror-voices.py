"""Optional offline mirror of verified Commons pronunciations. No synthesis or runtime lookup."""
from pathlib import Path
import json
import re
import time
from http.client import HTTPSConnection, HTTPException

ROOT = Path(__file__).resolve().parents[1]
INDEX = json.loads((ROOT/'voyage/voices.js').read_text('utf-8').split('export default ')[1].strip(';\n '))
OUT = ROOT / 'outputs/voice'
OUT.mkdir(exist_ok=True, parents=True)

def valid(data):
    return 100 < len(data) <= 500_000 and (data.startswith(b'ID3') or data[:2] in [b'\xff\xfb',b'\xff\xf3',b'\xff\xf2'])

def fetch():
    failed = []
    client = HTTPSConnection('upload.wikimedia.org', timeout=15)
    headers={'User-Agent': 'CiyuLearningGame/2.0 (https://github.com/coffeeeeffoc/small-games)'}
    try:
        for i,(word,values) in enumerate(INDEX['files'].items()):
            if len(values)>2:
                continue
            key,author = values
            if not re.fullmatch('[a-z]+',word) or not re.fullmatch('[0-9a-f]/[0-9a-f]{2}',key):
                raise ValueError('Bad filename')
            path = OUT / (word+'.mp3')
            if path.exists() and valid(path.read_bytes()):
                continue
            time.sleep(1.05)
            name='En-us-'+word+'.ogg'
            url='/wikipedia/commons/transcoded/'+key+'/'+name+'/'+name+'.mp3'
            try:
                client.request('GET',url,headers=headers)
                with client.getresponse() as r:
                    if r.status in [429,403,503]:
                        raise SystemExit('Stopped by upstream, HTTP '+str(r.status))
                    data=r.read(500_001)
                    if r.status==200 and r.headers.get('content-type','').startswith('audio/mpeg') and valid(data):
                        path.write_bytes(data)
                        if not i%50:
                            print('progress',i+1,'/',len(INDEX['files']),flush=True)
                        continue
            except (HTTPException,OSError) as error:
                client.close()
                print(word,type(error).__name__,flush=True)
            failed.append(word)
    finally:
        client.close()
    print('Missing recordings',len(failed),failed,flush=True)

if __name__ == '__main__':
    fetch()
