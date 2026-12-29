"""Aynı web dosyaları ve bağımsız Windows denemesi. Kurulum ve yayın yok."""
import sys,hashlib,json,zipfile,io,subprocess,tempfile
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def sha(b):return hashlib.sha256(b).hexdigest()
def checked(b,h):
    if sha(b)!=h:raise ValueError('Paketin sürüm bilgisi uyuşmuyor')
    return b
web_hash='e6327e7c32d89c72bbb83dfdef2bc550f72b3b75b27a63dd645bc14fea84976d'
win_hash='be78306e917b7e28803f83979c69fd23ae2c29c87f5a1215cd987600e36e278a'
readme="""SATÜRN 57.6.4   •   Paket 262ecaf8a55f   •   Yardımcı 332f794b
Bu kopya GitHub Pages üzerinde çalışan sürümden ayrıdır. Python 3.10 veya
üzeri önceden kurulu olmalıdır. Bu paket program kurmaz.

1. ZIP’i yeni bir klasöre tamamen çıkarın.
2. Dosya bütünlüğünü sınamak için DOGRULA.cmd dosyasını açın.
3. Yerel web denemesi için SATURN.cmd dosyasını açın. Bir tarayıcı sekmesi
   açılır. Mevcut ölçüm sekmelerini ve önceki yardımcıları kapatmayın.
4. Yalnız bu denemeyi sonlandırmak için yeni terminalde Ctrl+C kullanın.
   Mevcut sürümün ayarları aktarılmaz. Deneme her başlatıldığında farklı
   bir bağlantı noktası kullanabilir. Bu nedenle yerel kayıtlar sonraki
   açılışta görünmeyebilir. Kalıcı çalışma ortamı olarak kullanmayın.

Yalnız yapay verilerle deneyin. Önemli kayıt, hasta bilgisi, parola veya
hesap anahtarı girmeyin. Gerçek hesabınızı, kamerayı ya da bilgisayar
denetimini bağlamanız gerekmez. Yerel önizleme sayfası dış veri ve servis
isteklerini kısıtlar. Canlı hava durumu, bulut sohbeti, gerçek uzak eşitleme,
uzak ekran veya harici siteleri bu denemeyle doğrulayamazsınız.

Çalışma masası
Görünür süre kaydını indirme düğmesi panelin üstündedir.
Ölçüm koşulları değişmedi. Kısa bir kayıt 72 saat sayılmaz.

Kurtarma
Tanıtım ve arka plan kartları, bekleyen komutun yanıtı sayılmaz.
Durumu belirsiz kalan bir işlem 9 saniye sonra yeniden gönderilmez.
Gecikme kaydı komut metnini içermez. Yeni soru ve durdurma işlemi
önceki bekleme uyarısını geçersiz kılar.
İptal hatası dönen yerel veya yazılı komut temel yoldan tekrarlanmaz.
Bozuk tanı kayıtları, sağlam satırların okunmasını önlemez.

Ses hazırlığı
Kayıt yolunda Dengeli ve Rahat seçenekleri söz sonu tahmininden önce
gelir. Kısa ve Hızlı seçeneklerinde hızlı bitiş kararı sürebilir.
Ses yakalama başlarken konuşma algılayıcısı ve gürültü filtresi
arka planda yüklenir. İlk yükleme sırasında temel ses düzeyi yöntemi
kullanılır. Bu değişiklik mikrofon izni vermez ve mikrofonu kendi
başına açmaz. Önceden açmak için “konuşma algılayıcı aç” ve
“gürültü temizleyici aç” komutları kullanılabilir.

Tarayıcısız kullanım
Yardimci klasöründeki KONTROL.cmd sohbet denetimini çalıştırır.
SOHBET.cmd yazılı soru alır. Örneğin “Ayla 18 yaşında ve Bora ondan dört
yaş büyük. Bora kaç yaşında?” Ardından “Beş yıl sonra yaşları toplamı kaç?”
Örnek hesaplar için model gerekmez. Serbest sohbet için mevcut Ollama ve
uygun yerel modeller gerekir. Model indirilmez. Ayrıntılar OKU.txt içinde.

Bir ölçüm zaten sürüyorsa yeni ölçüm başlatmayın. Yardimci içindeki
BASLAT.cmd yalnız ayrıca başlatılan 72 saatlik yerel ölçümdür. Web sayfası
onu otomatik başlatmaz. Ölçümün sınırları OKU-72.txt içinde anlatılır.
Bu pakette gerçek bir 72 saat sonucu veya bağımsız denetim raporu yoktur.

Web ve yardımcı https://github.com/beyhanerden64-rgb/jarvis/tree/denetim/57.6.4-mobil-sure
Paket kimliği 262ecaf8a55f99150dc08b8242fd2d52ffb63f3ca953b572b64d3f4ade1744e5
Web dosya listesi SHA-256 """+web_hash+"""
Windows yardımcı ZIP SHA-256 """+win_hash+'\n'
launcher=r'''"""Yalnız yerel deneme. Dosyalar başlamadan önce doğrulanır."""
import argparse,hashlib,json,sys,webbrowser,mimetypes
from pathlib import Path
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parent
def load():
    paths=json.loads((ROOT/'Dosyalar.json').read_text('utf8'))
    if hashlib.sha256((ROOT/'Dosyalar.json').read_bytes()).hexdigest()!='@INDEX@':
        raise ValueError('Dosya listesi farklı')
    files={}
    for name,h in paths.items():
        p=(ROOT/name).resolve()
        if ROOT not in p.parents:raise ValueError(name)
        b=p.read_bytes()
        if hashlib.sha256(b).hexdigest()!=h:raise ValueError('Değişmiş dosya '+name)
        if name.startswith('Web/'):files[name[4:]]=b
    print('Doğrulandı. Web 235 dosya, yardımcı 15 dosya.',flush=True)
    return files
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def do_GET(self):
        try:
            self.serve_local()
        except (ConnectionAbortedError,ConnectionResetError,BrokenPipeError):
            self.close_connection=True
            print('Yerel bağlantı kesildi. Dosya aktarımı yarıda kaldı.',file=sys.stderr,flush=True)
    def serve_local(self):
        if self.headers.get('Host')!='127.0.0.1:'+str(self.server.server_port):
            return self.send_error(403)
        path=urlsplit(self.path).path
        name='index.html' if path=='/' else path[1:]
        if name not in self.server.files:return self.send_error(404)
        b=self.server.files[name]
        typ={'.js':'text/javascript','.mjs':'text/javascript','.wasm':'application/wasm','.json':'application/json','.webmanifest':'application/manifest+json','.html':'text/html;charset=utf-8'}.get(Path(name).suffix)
        self.send_response(200)
        self.send_header('Content-Type',typ or mimetypes.guess_type(name)[0] or 'application/octet-stream')
        self.send_header('Content-Length',str(len(b)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Security-Policy',"default-src 'self' data: blob:; connect-src 'self' data: blob:; script-src 'self' 'unsafe-inline' 'unsafe-eval' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; form-action 'self'")
        self.end_headers()
        self.wfile.write(b)
def run():
    parser=argparse.ArgumentParser()
    parser.add_argument('--kontrol',action='store_true')
    parser.add_argument('--test',action='store_true')
    args=parser.parse_args()
    files=load()
    if args.kontrol:return
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as srv:
        srv.files=files
        url=f'http://127.0.0.1:{srv.server_port}/'
        print(url,flush=True)
        print('Satürn yerel deneme. Örnek veriler kullanın. Kapatmak için Ctrl+C.',flush=True)
        if not args.test:webbrowser.open_new_tab(url)
        try:srv.serve_forever()
        except KeyboardInterrupt:pass
if __name__=='__main__':
    try:run()
    except (ValueError,OSError) as exc:sys.exit('Başlatılamadı. '+str(exc))
'''
def make(dest,zip_path):
    manifest=checked((ROOT/'paket.json').read_bytes(),web_hash)
    index=json.loads(manifest)
    assert len(index)==235
    parts={'Web/paket.json':manifest,'ONCE-OKU.txt':readme.encode('utf8')}
    for name,h in index.items():
        parts['Web/'+name]=checked((ROOT/name).read_bytes(),h)
    with zipfile.ZipFile(io.BytesIO(checked(zip_path.read_bytes(),win_hash))) as z:
        assert len(z.namelist())==15
        for name in z.namelist():
            assert Path(name).name==name
            parts['Yardimci/'+name]=z.read(name)
    for name,opt in [('SATURN',''),('DOGRULA',' --kontrol')]:
        base=parts['Yardimci/KONTROL.cmd'].decode('ascii').split('Saturn.pyz --test')[0]
        parts[name+'.cmd']=(base+'baslat.py'+opt+'\r\nif errorlevel 1 (pause & exit /b 1)\r\npause\r\n').encode('ascii')
    listing=json.dumps({k:sha(v) for k,v in parts.items()},sort_keys=True,indent=2).encode('utf8')
    parts['Dosyalar.json']=listing
    parts['baslat.py']=launcher.replace('@INDEX@',sha(listing)).encode('utf8')
    with zipfile.ZipFile(dest,'x',zipfile.ZIP_STORED) as z:
        for k,b in sorted(parts.items()):
            info=zipfile.ZipInfo(k,(2026,12,29,0,0,0));info.create_system=3;info.external_attr=0o600<<16
            z.writestr(info,b)
    print('PAKET',len(parts),sha(dest.read_bytes()))
if __name__=='__main__':make(Path(sys.argv[1]),Path(sys.argv[2]))
