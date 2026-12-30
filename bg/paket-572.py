from pathlib import Path
import json,shutil,subprocess,sys,hashlib
root=Path(__file__).resolve().parent.parent
out=Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=False,parents=True)
files=json.loads((root/'paket.json').read_text('utf-8'))
if len(files)!=236: raise ValueError('Eksik dağıtım')
for f,expected in files.items():
    src=(root/f).resolve()
    if root not in src.parents or hashlib.sha256(src.read_bytes()).hexdigest()!=expected:raise ValueError(f)
    (out/f).parent.mkdir(parents=True,exist_ok=True)
    shutil.copy(src,out/f)
for f in ['paket.json','baslat.py','bg/deneme572.py','deney/takip.py']:
    shutil.copy(root/f,out/Path(f).name)
(out/'BASLA.txt').write_text("""SATURN 58.0.11 · Yerel deneme

Bu paket test içindir. Mevcut kurulumun üzerine kopyalamayın.
Arşivi ayrı bir klasöre çıkarın. Python 3.10 veya üstü ile bu klasörde
python deneme572.py
komutunu çalıştırın. Önizleme yalnız bu bilgisayara açık geçici bir port kullanır.
Mevcut sürümün ayarlarını içe aktarmayın. Boş bir tarayıcı profili kullanın.
Açık bilgi kaynaklarına istek yapılabilir. API anahtarı veya hasta verisi girmeyin.
Kapatmak için Ctrl+C kullanın. Sonraki açılışta port ve yerel tercihler değişebilir.
Yerel ses modelleri, yıldız kataloğu, 3B model, uygulama simgeleri ve komut özeti pakete dahildir.
Kendi başına ücretli bir yapay zekâ sağlayıcısı etkinleştirmez.
"Akıllı söz sonu aç" ek model indirir; bu özellik ilk açılışta kapalıdır.
Kalıcı kullanım için tasarlanmadı. Bilgisayar yardımcısı kurulmaz.

Sistem > Çalışma masası bölümünde ilk olarak Hatalar ve izinler listesini sınayın.
Arka planlar galerisinde Kehribar Satürn, Prizma Akıntısı, Veri Küresi ve Ses Tacı var.
İsteğe bağlı yayın taramasında python takip.py yuruyus komutu iki açık dizine bağlanır.
Arka planda iki konu için: python takip.py ses zeka --izle
Komut açık kaldığı sürece çalışır. Ctrl+C durdurur. Son tam rapor .son-tam.json ile biter.
Sonuçlar kullanıcı klasöründeki .saturn-literatur içinde saklanır.
""",encoding='utf-8-sig')
subprocess.run([sys.executable,'-B','deneme572.py','--test'],cwd=out,check=True)
