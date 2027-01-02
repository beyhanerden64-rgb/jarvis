"""58.0.20: Ana sayfa depoda yayına hazır olarak yer alır. Yalnız doğrulanmış satır sonlarını normalleştir."""
import hashlib,sys,json
if hasattr(sys.stdout,"reconfigure"):sys.stdout.reconfigure(encoding="utf-8",errors="replace")
from pathlib import Path
root=Path(__file__).resolve().parents[1]
page=root/'index.html'
raw=page.read_bytes().replace(b'\r\n',b'\n')
sha=lambda b:hashlib.sha256(b).hexdigest()
dst='6c98d51a5f5e2ee63603d9818938497552c413b95c2a22e346f6a2a3a4eb730b'
if sha(raw)!=dst:
    raise SystemExit('58.0.20 kaynak sayfası değişti. Otomatik olarak üzerine yazılmadı.')
if page.read_bytes()!=raw: page.write_bytes(raw)
print('58.0.20 doğrulandı')
# Windows checkout yalnız satır sonlarını dönüştürdüyse ve beklenen özet eşleşiyorsa düzelt.
for name,want in json.loads((root/'paket.json').read_text(encoding='utf8')).items():
    f=(root/name).resolve()
    if root not in f.parents:raise ValueError('Paket yolu hatalı')
    original=f.read_bytes()
    if sha(original)==want:continue
    fixed=original.replace(b'\r\n',b'\n')
    if sha(fixed)!=want or f.suffix.lower() not in ('.js','.html','.py','.txt','.webmanifest','.mjs','.json',''):
        raise ValueError('Dosya doğrulanamadı '+name)
    f.write_bytes(fixed)
