"""Transcode existing Commons MP3 copies for the optional H5 reading bundles.
No recording is generated and no audio is trimmed. Starter MP3s stay as-is.
"""
from pathlib import Path
import hashlib
import json
import re
import subprocess

ROOT = Path(__file__).resolve().parents[1]
index = json.loads((ROOT / 'voyage/voices.js').read_text('utf8').split('export default ')[1].strip(';\n '))
output = ROOT / 'outputs/compact'
output.mkdir(parents=True, exist_ok=True)

def convert():
    for i, (word, item) in enumerate(index['files'].items()):
        if len(item) > 2 and item[2]:
            continue
        assert re.fullmatch('[a-z]+', word)
        source = ROOT / 'outputs/voice' / (word + '.mp3')
        target = output / (word + '.mp3')
        receipt = target.with_suffix('.json')
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        if receipt.exists() and target.exists():
            proof = json.loads(receipt.read_bytes())
            if proof['original'] == digest and proof['mp3'] == hashlib.sha256(target.read_bytes()).hexdigest():
                continue
        data = subprocess.run(['ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-i', str(source),
                               '-map_metadata', '-1', '-vn', '-ac', '1', '-ar', '24000',
                               '-codec:a', 'libmp3lame', '-b:a', '40k', '-f', 'mp3', 'pipe:1'],
                              check=True, capture_output=True, timeout=20).stdout
        assert 500 <= len(data) <= 50000 and data.startswith(b'ID3'), word
        target.write_bytes(data)
        receipt.write_text(json.dumps(dict(original=digest,mp3=hashlib.sha256(data).hexdigest())), 'utf8')
        if i % 500 == 0:
            print('converted',i,flush=True)
    print('base compacted',len(list(output.glob('*.mp3'))),flush=True)

if __name__ == '__main__':
    convert()
