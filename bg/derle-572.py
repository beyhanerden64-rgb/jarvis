"""Test dalı. Kullanım: python bg/derle-572.py. Yerel şablonun yalnız sürümünü ve bir betik etiketini değiştirir."""
import hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
page=root/'index.html'
raw=page.read_bytes()
sha=lambda b:hashlib.sha256(b).hexdigest()
src='e801422e393a4f85172727c0bef74d19eafd3ebf09aa6537448bd6ead8a415d3'
dst='04bc7098b538b675217bca8604265fec97396f57ea8e03e75143938501922cff'
if sha(raw)==dst:
    print('57.2.0 hazır')
elif sha(raw)==src:
    tag=b'<script src="pusula.js?v=57.2.0"></script>'
    html=raw.replace(b'57.1.0',b'57.2.0').replace(tag,tag+b'\n<script src="desk.js?v=57.2.0"></script>')
    if sha(html)!=dst: raise SystemExit('Derleme uyuşmadı')
    page.write_bytes(html)
    print('57.2.0 doğrulandı',sha(html))
else:
    raise SystemExit('Beklenmedik şablon, değişiklik yapılmadı')
