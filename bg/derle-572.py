"""Test dalı. Kullanım: python bg/derle-572.py. Yerel şablonun yalnız sürümünü ve bir betik etiketini değiştirir."""
import hashlib,sys,json
if hasattr(sys.stdout,"reconfigure"):sys.stdout.reconfigure(encoding="utf-8",errors="replace")
from pathlib import Path
root=Path(__file__).resolve().parents[1]
page=root/'index.html'
raw=page.read_bytes().replace(b'\r\n',b'\n')
sha=lambda b:hashlib.sha256(b).hexdigest()
src='e801422e393a4f85172727c0bef74d19eafd3ebf09aa6537448bd6ead8a415d3'
dst='b22900970d5470a62a408e8bdf42d49fd5f22f6d39eeef7f9df3242ff84e515f'
if sha(raw)==dst:
    if page.read_bytes()!=raw: page.write_bytes(raw)
    print('57.2.1 hazır')
elif sha(raw)==src:
    tag=b'<script src="pusula.js?v=57.2.1"></script>'
    html=raw.replace(b'57.1.0',b'57.2.1').replace(tag,tag+b'\n<script src="desk.js?v=57.2.1"></script>')
    if sha(html)!=dst: raise SystemExit('Derleme uyuşmadı')
    page.write_bytes(html)
    print('57.2.1 doğrulandı',sha(html))
else:
    raise SystemExit('Beklenmedik şablon, değişiklik yapılmadı')

# Windows checkout yalnız satır sonlarını dönüştürdüyse ve beklenen özet eşleşiyorsa düzelt.
for name,want in json.loads((root/'paket.json').read_text(encoding='utf8')).items():
    f=(root/name).resolve()
    if root not in f.parents:raise ValueError('Paket yolu hatalı')
    original=f.read_bytes()
    if sha(original)==want:continue
    fixed=original.replace(b'\r\n',b'\n')
    if sha(fixed)!=want or f.suffix.lower() not in ('.js','.html','.py','.txt','.webmanifest'):
        raise ValueError('Dosya doğrulanamadı '+name)
    f.write_bytes(fixed)
