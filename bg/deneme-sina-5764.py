from pathlib import Path
import hashlib,http.client,subprocess,sys,zipfile,os
from urllib.parse import urlsplit
dest=Path('demo').resolve()
with zipfile.ZipFile(sys.argv[1]) as z:
    assert z.testzip() is None and len(z.namelist())==256
    z.extractall(dest)
args=[sys.executable,'-I','-B','-X','utf8','baslat.py']
def check(accept):
    r=subprocess.run(args+['--kontrol'],cwd=dest,timeout=20,capture_output=True)
    assert (r.returncode==0)==accept
check(True)
for name in ['Web/plus.js','Dosyalar.json','Yardimci/Saturn.pyz']:
    p=dest/name;raw=p.read_bytes()
    try:
        p.write_bytes(raw+b' ');check(False)
    finally:p.write_bytes(raw)
check(True)
print('PASS üç değişiklik reddedildi')
with subprocess.Popen(args+['--test'],cwd=dest,stdout=subprocess.PIPE,encoding='utf8') as server:
    try:
        print(server.stdout.readline().strip())
        url=server.stdout.readline().strip()
        u=urlsplit(url)
        assert u.hostname=='127.0.0.1' and u.port
        def read(path,expected,host=None):
            with_http=http.client.HTTPConnection(u.hostname,u.port,timeout=10)
            try:
                with_http.request('GET',path,headers={'Host':host} if host else {})
                r=with_http.getresponse()
                assert r.status==expected,(r.status,path)
                return r.read()
            finally:with_http.close()
        for p in (dest/'Web').rglob('*'):
            if not p.is_file():continue
            key=p.relative_to(dest/'Web').as_posix()
            assert read('/'+key+'?v=57.6.4',200)==p.read_bytes()
        assert read('/',200)==(dest/'Web/index.html').read_bytes()
        read('/Yardimci/Saturn.pyz',404);read('/Dosyalar.json',404);read('/baslat.py',404)
        print('PASS 235 dosya ve paket listesi aynı, yardımcı web listesinin dışında')
        if '--tarayici' in sys.argv:
            subprocess.run(['node','ekran-kiyas-5764.cjs'],cwd=Path(__file__).resolve().parent,check=True,timeout=120,env={**os.environ,'SATURN_URL':url})
    finally:server.terminate()
