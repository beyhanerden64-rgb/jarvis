"""Paket karşılaştırması. Cihaz veya günlük özgünlüğü denetimi değildir."""
import hashlib,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SOURCES=['desk.js','pc/alan5764/izle.py','pc/alan5764/sure_kontrol.py','pc/alan5764/karsilastir.py','pc/alan5764/nobet.py']
def sha(b):return hashlib.sha256(b).hexdigest()
def compute(root,release):
    # Kendi kimliğimizi hesaplamaya katmamak için üç etiket yerini sabitle.
    manifest=json.loads((root/'paket.json').read_bytes())
    assert len(manifest)==236 and 'desk.js' in manifest and 'merkez58.js' in manifest
    files={}
    for name in SOURCES:
        b=(root/name).read_text('utf8').encode('utf8')
        if name in SOURCES[:3]:
            mark=(("release:'" if name=='desk.js' else "RELEASE='")+release+"'").encode()
            assert b.count(mark)==1,name
            b=b.replace(mark,mark.replace(release.encode(),b'@PAIR@'))
        files[name]=sha(b)
    manifest.update(files)
    return sha(json.dumps(manifest,sort_keys=True,separators=(',',':')).encode())
def verify():
    manifest=json.loads((ROOT/'paket.json').read_bytes())
    for f,h in manifest.items():
        assert sha((ROOT/f).read_bytes())==h,f
    release=re.search(r"release:'([a-f0-9]{64})'",(ROOT/'desk.js').read_text('utf8'))[1]
    assert release==compute(ROOT,release),'Paket etiketi kaynak koduyla tutarsız'
    print('ORTAK',release)
if __name__=='__main__':verify()
