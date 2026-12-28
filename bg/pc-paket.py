"""Kurulum dosyalarını çalıştırmadan içerik ve sürüm tutarlılığını sına."""
from pathlib import Path
from zipfile import ZipFile
import hashlib, json
root=Path(__file__).resolve().parents[1]
files=json.loads((root/'paket.json').read_text('utf8'))
for name, digest in files.items():
    assert hashlib.sha256((root/name).read_bytes()).hexdigest()==digest, name
if root.name=='canonical':
    changed=0
    for name in files:
        raw=(root/name).read_bytes()
        checkout=(root.parent/name).read_bytes()
        if checkout!=raw:
            assert checkout.replace(b'\r\n',b'\n')==raw, name
            changed+=1
    print('CRLF-only checkout differences',changed)
pc=root/'pc'
with ZipFile(pc/'JARVIS-PC.zip') as z:
    assert z.testzip() is None
    assert sorted(z.namelist())==sorted(['JARVIS-PC/'+n for n in ('jarvis_pc.py','BENIOKU.txt','JARVIS-PC-Kur.bat')])
    raw=z.read('JARVIS-PC/jarvis_pc.py')
    assert raw==(pc/'jarvis_pc.py').read_bytes()
    compile(raw,'jarvis_pc.py','exec')
    version=(pc/'version.txt').read_text().strip()
    assert ("VERSION = '"+version+"'").encode() in raw
    assert b'jarvis_pc.py.eski' in z.read('JARVIS-PC/JARVIS-PC-Kur.bat')
print('PASS ZIP, version, source, backup and',len(files),'files',version,hashlib.sha256(raw).hexdigest())
