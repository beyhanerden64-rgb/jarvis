"""58.0.13: Ana sayfa depoda yayına hazır olarak yer alır. Yalnız doğrulanmış satır sonlarını normalleştir."""
import hashlib,sys,json
if hasattr(sys.stdout,"reconfigure"):sys.stdout.reconfigure(encoding="utf-8",errors="replace")
from pathlib import Path
root=Path(__file__).resolve().parents[1]
page=root/'index.html'
raw=page.read_bytes().replace(b'\r\n',b'\n')
sha=lambda b:hashlib.sha256(b).hexdigest()
dst='90e39edfdbc8089c88ecc2eb38fda271ce6e7498293a4f8204f4859fd5469443'
if sha(raw)!=dst:
    raise SystemExit('58.0.13 kaynak sayfası değişti. Otomatik olarak üzerine yazılmadı.')
if page.read_bytes()!=raw: page.write_bytes(raw)
print('58.0.13 doğrulandı')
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
