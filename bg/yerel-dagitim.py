from pathlib import Path as P
import zipfile,os,hashlib,ast,io,subprocess,sys,tempfile,textwrap
root=P(__file__).resolve().parents[1]/'pc';src=root/'sohbet576'
sha='denetim/57.6.4-baglam'
pc=(root/'jarvis_pc.py').read_text()
assert hashlib.sha256(pc.encode('utf8')).hexdigest()=='076b7ac8c728e5ca6c9b4bd650533e73d2f581b31ef5f1af9962d1bf1098c9ea'
needed={'mem_info','CounterPrompt','local_model'}
parts=[n for n in ast.parse(pc).body if getattr(n,'name',None) in needed];assert len(parts)==3
code="import os,ctypes,json,re\nWIN=os.name=='nt'\n"+'\n'.join(ast.get_source_segment(pc,n) for n in parts)+'\n'
# Include only local model and available memory handling. No PC controller or service.
Y=(src/'yerel.py').read_text()
adapter="""from contextlib import contextmanager
import motor
def require(ok,label):
    if not ok:raise ValueError(label)
def verify_code():
    require(hasattr(motor,'local_model'),'Model bileşeni yüklenemedi')
@contextmanager
def isolated():
    motor.dialogue=lambda role,history,q:dialogue(motor,role,history,q)
    yield motor
"""+Y[Y.index('def exchange('):]
start="""import sys,runpy
if sys.argv[1:]==['--test']:
    for name in ['mantik_test','konum_test','sure_test','ileti_test','gecis_test','iliski_test','durum_test','eslesme_test']:
        runpy.run_module(name,run_name='__main__')
    print('Yerel denetim tamamlandı. Gerçek model hizmeti ve fiziksel cihaz bu denemede sınanmadı.')
elif not sys.argv[1:]:
    from sohbet import cli
    cli()
else:sys.exit('Kullanım: Satürn veya --test')
"""
files={'__main__.py':start,'motor.py':code,'yerel.py':adapter}
for f in ['konum.py','konum_test.py','mantik.py','sohbet.py','mantik_test.py','sure_test.py','ileti_test.py','gecis_test.py','iliski.py','iliski_test.py','durum.py','durum_test.py','eslesme_test.py']:
 files[f]=(src/f).read_text().replace("sys.path.insert(0,str(Path(__file__).resolve().parent))\n","")
for k,s in files.items():
 ast.parse(s)
 assert not any(t in s for t in ['subprocess','powershell','cmd.exe','webbrowser','jarvis_pc.json','urlopen(','https://github.com','Server(','os.system(']),k
def archive(files):
 b=io.BytesIO()
 with zipfile.ZipFile(b,'w',zipfile.ZIP_STORED) as z:
    for name,data in files.items():
        meta=zipfile.ZipInfo(name,(2026,12,29,0,0,0))
        meta.create_system=3
        meta.compress_type=zipfile.ZIP_STORED
        meta.external_attr=0o600<<16
        z.writestr(meta,data)
 return b.getvalue()
pyz=archive(files)
cmd="""@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
set "SATURN_EXE=python"
where py >nul 2>nul && set "SATURN_EXE=py -3"
%SATURN_EXE% -I -B -c "import sys; sys.exit(0 if sys.version_info >= (3,10) else 1)"
if errorlevel 1 (
  echo Python 3.10 veya ustu gerekli. Kurulum yapilmadi.
  pause
  exit /b 1
)
%SATURN_EXE% -I -B -X utf8 Saturn.pyz{args}
if errorlevel 1 (
  echo Yardimci calistirilamadi.
  pause
  exit /b 1
)
{end}
"""
info="""SATÜRN   /   Windows yerel sohbet denemesi   /   57.6.4 • baglam-5764

Bu bağımsız deneme web uygulamasını güncellemez. Bilgisayara hizmet kurmaz,
başlangıç ayarlarını değiştirmez ve açık ölçümlere müdahale etmez.
Python 3.10 veya daha yeni bir sürümün kurulu olması gerekir.

1. ZIP dosyasını yeni bir klasöre çıkarın.
2. KONTROL.cmd ile yerel kontrolleri çalıştırın.
3. SOHBET.cmd ile soru sorun. Tarayıcı gerekmez.
4. /unut komutu geçmişi temizler. /cik ile çıkabilirsiniz.

Kısa sorular için son üç kullanıcı iletisi ve şu anki ileti değerlendirilir.
Desteklenen kalıplar sınırlıdır. Yalnız yerel kuralla çözülen işlemlerde
model gerekmez. Birden fazla soru yerine her adımı ayrı yazın.

/iki ile karşılaştırmada bir model eksik yanıt verirse diğeri de denenir.
Yalnız bir yanıt varsa iki model doğrulamış sayılmaz.

Türkçe harfler ve anlamı değiştiren işaretler karşılaştırmada korunur.
İki model de aynı yanıtı verse bile doğruluk ayrıca değerlendirilmelidir.
Yalnızca iki geçerli ve farklı model kimliğiyle karşılaştırma yapılır.

Kısa yanıt, çok satırlı yanıt ve eksik yanıt ayrı değerlendirilir.
Yerel örnekler yalnızca verdiğiniz öncülleri kullanır. Gerçek tren,
vapur ve otobüs tarifesi sorgulanmaz. Örnekteki seferler varsayımsaldır.

Sohbet geçmişi sınırlıdır. Yerel modele iletilecek metin uzunsa
son kullanıcı sorularını tutmak için önce eski yanıtlar elenebilir.
Soru ve cevaplar kelimenin ortasından kesilmez.
Günlük dildeki her ifade tanınmayabilir. Bir soruyu farklı bir şekilde
ifade etmeniz veya bir konuyu baştan anlatmanız gerekebilir.

/iki ile ikinci yanıt için ilk modelin adı ve kimliği dışlanır.
Tek model varsa yeterli sayılmaz. Aynı modeli farklı adla kurmak
ikinci bağımsız sonuç sağlamaz. Kesilen yanıt konuşmaya eklenmez.
Model yanıtı kişisel bilgi filtresine takılırsa bu yanıt geçmişte
saklanmaz. Yeni kullanıcı iletilerinin denetimi değişmemiştir.

Model isteği sonuçsuz kalır ve yerel hesap da yoksa kısa sohbet
geçmişi temizlenir. Böylece işlenmemiş bir değişiklikten sonra geçmişteki
bir bilgi yeni sonuç gibi sunulmaz. Güncel verilerle yeniden başlayın.
Bu işlem yalnız yardımcının RAM içindeki sohbetini etkiler.

Örnekler
   Sepette üç sarı ve bir mor düğme var. Moru çıkardım. Hangi renk kaldı?
   Moru geri koydum. Kaç farklı renk var?
   /unut
   Kartlarda sırayla ay, yıldız ve kalp var. Ortada hangi şekil var?
   Son kartla ilk kartı yer değiştirdim. Soldan sağa şekilleri yaz.
   /unut
   Banu 20 yaşında ve Mert ondan dört yaş büyük. Mert kaç yaşında?
   On yıl geriye gidersek yaşları toplamı kaç eder?
   /unut
   Bir vapur her 25 dakikada bir kalkar. İlk sefer 23:45. İkinci sefer saat kaçta?
   Üçüncü sefer iptal edildi. İkinci seferden sonraki kalkış saati ne?
   /unut
   Mert 17 yaşında. Selin Mert’ten 4 yaş büyük. Selin şimdi kaç yaşında?
   Beş yıl sonra yaşları toplamı kaç olacak?
   /unut
   Batıya bakıyorum. Sola çeyrek tur döndüm. Yönüm ne?
   Yarım tur döndüm. Hangi yöne bakıyorum?
   /unut
   Deniz defterini Mina’ya ödünç verdi. Defter kimde?
   Mina defteri Efe’ye teslim etti. Defter kime ait?
   /unut
   Ders 18:15'te başlayıp 40 dakika sürer. Kaçta biter?
   Başlangıcı on dakika öne aldım. Bitiş saati kaç?
   /unut
   Üç paket var, her pakette dört boncuk var. Kaç boncuk var?
   Bir paketi verdim. Kaç boncuk kaldı?
   /unut
   İki buçuk günün beşte ikisi kaç saat?
   Bugün cuma. Üç gün sonrası hangi gün?
   Sepette 12 elma var, 5 elma alındı. Kaç elma kaldı?
   Sepete 4 elma eklendi. Şimdi kaç elma var?
   /unut
   Kitap masada, kalem çantada. Kitap nerede?
   Kalemi çantadan alıp kutuya koydum. Kitap nerede?

Desteklenen ek örnekler
   Selim, Ece’den hızlı. Ece, Ali’den hızlı. En yavaş kim?
   Ece bale ve Ali spor kursuna gitti. Spor kursuna kim gitti?
   Ali ile Ece kurslarını takas etti. Ali şimdi hangi kursta?
   Gri kutu boş. Sarı kutuda bir kart var. Hangi kutu boş?
   Kartı sarı kutudan alıp gri kutuya koydum. Kart hangi renk kutuda?

Yanıtlar verdiğiniz örnek durumlar içindir. Belirsiz veya farklı bir
söyleyişte yerel bir kural devreye girmeyebilir. /iki karşılaştırmasında
süre sorularında modellerden sayı ve birimle kısa yanıt istenir.
Eşya takibi yalnızca yazdığınız son üç iletideki bilgileri kullanır.
Gerçek eşyanın yerini algılamaz. Konuşma kapandığında bu kayıtlar silinir.

Sınırlar
Desteklenen miktar, süre, hafta günü, eşya konumu ve sıra ifadeleri yerel hesapla
yanıtlanır. Dil kuralları yalnız sınırlı Türkçe kalıpları destekler.
Yanlış anlaşılabilecek bir soruyu daha açık yazın. Bir soruda tek işlem sorun.

Diğer sorular için zaten kurulu ve çalışan yerel Ollama hizmeti ile belleğe
sığan bir metin modeli gerekir. Bu paket model indirmez. /iki ve ardından soru
yazarsanız iki model denenir. Uygun iki farklı model yoksa çapraz doğrulama
yapılmış sayılmaz. Süre hesabı yereldir. /iki modunda sayısal süre sorusu ayrıca iki modele sorulur. Model yanıtlarının
aynı olması doğru olduklarını kanıtlamaz. Yanıtlar arası fark ekranda gösterilir.

Sohbet süreci kendi dosyasına konuşma kaydetmez. Uygun yerel hizmet
127.0.0.1 üzerindeki 11434 numaralı bağlantı noktasından çağrılır.
Model hizmetinin kendi ayarları, geçmişi ve günlükleri ayrı olabilir.
Gerçek hasta verisi, parola, hesap anahtarı veya özel bilgi yazmayın.

Pencere kapandıktan sonra bu yardımcı çalışmaz. Kamera, e-posta ve
bilgisayar kontrolü veya web otomasyonu içermez. Windows başlatıcıları
bu ortamda fiziksel bilgisayarda denenmedi. Kontrol, Python kodunu ve
benzetilmiş model yanıtlarını sınar. Bağımsız güvenlik denetimi değildir.

Teknik bilgi
Sohbet ve hesap kodu baglam-5764 test sürümünden paketlendi. Paketleme sırasında
tam bilgisayar yardımcısından yalnız bellek ölçümü ile yerel model seçimi
alındı. Kaynak ve paket çalıştırıcıları bu nedenle byte düzeyinde farklıdır.
Kaynak https://github.com/beyhanerden64-rgb/jarvis/tree/"""+sha+"""
Saturn.pyz SHA-256  """+hashlib.sha256(pyz).hexdigest()+'\n'
z=archive({'Saturn.pyz':pyz,'OKU.txt':info.replace('\n','\r\n').encode('utf-8-sig'),
   **{f:cmd.format(args=arg,end=end).replace('\n','\r\n').encode('ascii') for f,arg,end in [('KONTROL.cmd',' --test','pause'),('SOHBET.cmd','','')]}})
with tempfile.TemporaryDirectory() as tmp:
 with zipfile.ZipFile(io.BytesIO(z)) as pack:
    assert pack.testzip() is None
    pack.extractall(tmp)
    for name in ['KONTROL.cmd','SOHBET.cmd']:assert b'\r\n' in pack.read(name)
 tests=['2 saatin yarısı kaç dakika?','Bugün cuma. Üç gün sonrası hangi gün?','Sepette 12 elma var, 5 elma alındı. Kaç elma kaldı?','Sepete 4 elma eklendi. Şimdi kaç elma var?','/unut','Kitap masada, kalem çantada. Kitap nerede?','Kalemi çantadan alıp kutuya koydum. Kitap nerede?','/cik']
 for args in [['--test'],[]]:
    r=subprocess.run([sys.executable,'-I','-B','-X','utf8','Saturn.pyz',*args],input='\n'.join(tests)+'\n',cwd=tmp,capture_output=True,encoding='utf-8',timeout=35)
    print(r.returncode,r.stdout[-450:],r.stderr[:460])
    assert not r.returncode
    if not args:
        for a in ['60 dakika','pazartesi','> 7 ','> 11 ','temizlendi']:assert a in r.stdout
    if not args:assert r.stdout.count('> masada ')==2
 if os.name=='nt':
    for batch in ['KONTROL.cmd','SOHBET.cmd']:
        inp='x\n' if batch=='KONTROL.cmd' else '\n'.join(tests)+'\n'
        r=subprocess.run(['cmd.exe','/d','/c',batch],cwd=tmp,input=inp,encoding='utf-8',errors='replace',capture_output=True,timeout=60)
        print('CMD',batch,r.returncode,r.stdout,r.stderr[:200])
        assert r.returncode==0
        if batch=='KONTROL.cmd':assert '1008' in r.stdout and '1287' in r.stdout
        else:
            assert r.stdout.count('Siz >')==len(tests)
            assert 'Yanıt alınamadı' not in r.stdout and 'Traceback' not in r.stderr
            for text in ['60 dakika','pazartesi','> 7 ','> 11 ','temizlendi']:assert text in r.stdout
            assert r.stdout.count('> masada ')==2
 assert len(list(P(tmp).iterdir()))==4
if len(sys.argv)==2:
 with P(sys.argv[1]).open('xb') as f:f.write(z)
print('package',len(z),hashlib.sha256(z).hexdigest())
