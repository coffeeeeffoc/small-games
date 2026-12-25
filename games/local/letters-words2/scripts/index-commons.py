"""Build the local (non-shipping) title index for matching freely licensed spoken words.
Run explicitly. This step only collects file names; permissions are checked separately.
"""
import json
import pathlib
import urllib.request
import urllib.parse
import urllib.error
import time
import sys

OUT = pathlib.Path(__file__).resolve().parents[1] / 'outputs' / 'commons'
AGENT = 'CiyuLearningGame/2.1 (https://github.com/coffeeeeffoc/small-games)'
def api(params, cache):
    if cache.exists():
        return json.loads(cache.read_bytes())
    cache.parent.mkdir(parents=True, exist_ok=True)
    query = urllib.parse.urlencode(dict(action='query', format='json', formatversion=2, maxlag=5, **params))
    url = 'https://commons.wikimedia.org/w/api.php?' + query
    for attempt in range(8):
        time.sleep(1.5)
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': AGENT}), timeout=45) as r:
                raw = r.read(6_000_000)
                result = json.loads(raw)
                if 'query' in result:
                    tmp = cache.with_suffix('.part')
                    tmp.write_bytes(raw)
                    tmp.replace(cache)
                    return result
                error = result.get('error', {}).get('code', 'empty')
                if error != 'maxlag':
                    raise RuntimeError(error)
        except urllib.error.HTTPError as exc:
            if exc.code == 429:
                time.sleep(max(60, int(exc.headers.get('Retry-After', '60'))))
            elif exc.code < 500:
                raise
        except (OSError, ValueError):
            pass
        time.sleep(min(90, 5 * 2 ** attempt))
    raise TimeoutError(cache.name)

def members(category):
    if category.startswith('En-'):
        params = dict(list='allpages', apnamespace=6, apprefix=category, apfilterredir='nonredirects', aplimit=500)
        num = 0
        while True:
            page = api(params, OUT / category / ('%04d.json' % num))
            yield from page['query']['allpages']
            if 'continue' not in page:
                return
            params.update(page['continue'])
            num += 1
    params = dict(list='categorymembers', cmtitle='Category:'+category,
                  cmtype='file', cmprop='ids|title', cmlimit=500)
    num = 0
    while True:
        page = api(params, OUT / category / ('%04d.json' % num))
        yield from page['query']['categorymembers']
        if 'continue' not in page:
            break
        params.update(page['continue'])
        num += 1

if __name__ == '__main__':
    for name in sys.argv[1:] or ['British_English_pronunciation','Lingua_Libre_pronunciation-eng','English_pronunciation','En-us-','En-uk-','En-gb-','En-ca-','En-au-','En-in-','En-nz-']:
        count = 0
        for item in members(name):
            count += 1
            if count % 20000 == 0:
                print(name, count, flush=True)
        print(name, count, 'complete', flush=True)
