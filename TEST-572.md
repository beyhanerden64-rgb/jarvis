# Satürn 57.6.0 · Bağlantı ve yerel denetim

Bu adayın Windows yardımcısı 9.8.4 sürümüdür. Yeni bir yardımcı kurmak veya çalışan uygulamayı yenilemek önceki süre ölçümünü kesebilir. Eski çalışmanın kanıtlarını ayrı tutun.

- Sistem → Çalışma masası, öneri durumunu ve bu tarayıcıdaki arşiv sınırını gösterir. Bağlama göre öner ile otomatik sıra seçilirse iki ayrı günde öğrenilen sıranın sadece sistem sağlığı veya tarayıcı adımı açık panelde bir kez denenir. Özel kayıt, kamera ve mikrofon görevleri bu yolla başlatılmaz.
- Cihazı ve önbelleği denetle seçeneği, açık sekmede 30 saniyelik aralıklarla alınan örnekleri gösterir. Gizleme, kilit, 90 saniye üzeri duraklama veya saat sıçraması seriyi keser. Yenilemede ölçüm başa döner.
- Windows nöbetçisinin son ölçümünü göster düğmesi bağlı yerel yardımcıya sorar. Süre, aynı süreçteki nöbetçi turlarını kapsar. Örnekler arasında 90 saniyeyi aşan fark veya saat sıçraması seriyi keser. Yardımcı yeniden başlarsa seri sıfırdan başlar. Bu sayaç telefon, ses veya model kalitesi hakkında sonuç vermez.
- Windows yardımcısı çalıştığı sürece tarayıcı kapalıyken de nöbetçi çalışır. İsteğe bağlı yerel sayaç incelemesi için yardımcı kapalıyken kendi klasöründe `python jarvis_pc.py --yerel-inceleme ac` komutu kullanılır. Kapatmak için aynı komutun sonunda `kapat` yazılır. Sonraki açılışta etkinleşir. Yalnız önceden kurulu ve belleğe sığan Ollama modelleri kullanılır. En fazla yarım saatte bir dört toplam sayı değerlendirilir. Model yanıtlarıyla işlem yapılmaz. İki ayrı model kimliği ve kural ile aynı sınıflandırma aranır. Bu dar test genel bilgi doğruluğunu ölçmez.
- `node bg/oturum-576.cjs` ağ geri dönüşü, oturum iptali ve mikrofon sınırlarını simüle eder. `python bg/pc-test.py` geçici klasörde çalışır. Süre testi sentetik saat, model testi taklit yanıt kullanır.

## Çalışma masası ve yayın takibi

- Sistem → Çalışma masası → Sıradaki kontrolü öner. Öncelik sırası: yarım kontrol, 15 dakikada art arda 3 hata, aynı zaman diliminde 2 ayrı gün kullanılan araçlar. Otomatik sıra ayrı tercihtir.
- Ağ geri geldiğinde devam, yalnız kutu işaretlenmişse ve masa görünüyorsa 30 dakika içinde bir kez denenir. Kişisel görevler ve bilgisayar işlemleri otomatik tekrarlanmaz.
- Yerel model bölümünde Windows yardımcısı ve Ollama ile plan, sınama ve risk için ayrı yanıtlar alınır. Yanıt tekrarı tespiti yazı karşılaştırmasıdır; anlamsal veya bilimsel doğrulama değildir.
- Cihaz denetimi kamerayı veya mikrofonu açmadan izin durumunu ve bu sürümün önbellek kapsamını sorgular. Gerçek telefonda ayrıca uçak modunda yeniden açılış ve konuşmayı deneyin.

Bu dalda otomatik üretim dağıtımı yok. Geliştirme sunucusunu doğrudan kaynak şablonuyla başlatmayın.

1. Temiz bir test kopyasında Python 3 ile `python bg/derle-572.py` çalıştırın. Kaynak HTML sürümünü ve paket bütünlüğünü doğrular. Bilinmeyen şablonun üzerine yazmaz.
2. `python baslat.py --kontrol` ile 235 dosyanın özetini sınayın. `node bg/desk-test.cjs`, `node bg/sayim-test.cjs` ve `python deney/test_takip.py` dış hesap kullanmaz.
3. Ayrı bir tarayıcı profiliyle yerel önizlemeyi açın. Sistem panelinden Çalışma masası bölümüne gidin. “Sistem sağlığı ve hata analizi” komutunu söyleyin veya yazın. İptal ve sürdürme işlemlerini sınayın. “Kontrolüm pusula” gibi adlar yalnız seçili dört listeye atanabilir.
4. Görünüm seçenekleri isteğe bağlıdır. Hareket azaltma, düşük güç ve ses odağını tek tek sınayın. Ses göstergesi açık olan girişe bağlıdır. Kendi başına dinlemeyi başlatmaz.

## 57.5.0 · bağlama göre denetim

- Sistem → Çalışma masası → Bağlama göre öner. Görünür panel, açık hafıza ve kilitsiz oturum gerekir. Yarım kalan adım, 15 dakikada aynı araçta üç hata, iki farklı günde görülen sıra, çevrimdışı durum ve saat dilimi değerlendirilir. Otomatik denetim yalnızca sistem ve tarayıcı özetini okur; erteleme bir saattir.
- Geniş arşiv ayrı tercihtir; depolama kotası geçerlidir. Son 400 konuşma eşitleme sınırı korunur. İki test cihazında 400'den fazla sentetik kayıt ve bağlantı kesintisi ile ayrıca kontrol edin.
- Windows 9.8.3: yeterli boş bellek ve farklı yerel modeller varsa taslak, sınama ve risk görevleri için sırayla seçer. Tek model farklı uzmanlar sayılmaz. Gerçek kurulumda model adlarını ve gecikmeyi ayrıca doğrulayın.
- Canlı kamerada son üç karede iki eşleşme aranır. İzin istemi sırasında kapatmayı, sekme gizlemeyi ve hareketli nesneleri fiziksel cihazda sınayın.

## Matrix ve yayın radarı

![Altı Matrix sahnesinin örnek kareleri](bg/matrix-573-preview.webp)

- İlk kurulumda 10 dakikalık döngü; eski tercihler korunur. “Matrix modunu aç”, “Matrix modunu kapat”. Hareket azaltma ve güç tasarrufu geçişleri bekletir. Sekme yeniden görünür olduğunda geçen zaman hesaba katılır.
- “Yayın radarını aç” → konu seç → Şimdi tara veya Saatlik otomatik tarama. Dış bağlantı isteğe bağlıdır. Açık ve görünür kullanıcı oturumunda, beş sabit konudan biriyle arar. Tarama çalışması erişim izinlerine ve sağlayıcıya bağlıdır. Kaynaklar hata verirse bağımsız 5/15/30/60 dakika aralıklarıyla yeniden dener. Otomatik tarama ve hafıza açıksa son konu için en fazla 24 saatlik sekme künyeleri geri yüklenebilir. Durdurmak kaydedilen sekme kopyasını kaldırır. İnternetten kod çalıştırmaz ve kendi sürümünü yayımlamaz.
- 'node bg/matrix-573.cjs' ile zaman ve ayrıştırma; 'node bg/kesif-573-e2e.cjs' ile yerel test sunucusunda tarayıcı benzetimi. Gerçek ağ, telefon, mikrofon doğrulaması değildir.

## Bağımsız bileşenler

- Araştırma için `python deney/takip.py yuruyus` komutu iki yayın dizininde sabit bir konu arar. Diğer konular egzersiz, ses, zeka ve astronomi. Birden çok konu örneği: python deney/takip.py ses zeka --izle. Son tam rapor, kısmi sonuçlardan ayrı tutulur. Bir saatlik önbellek ve yarım iş durumu kullanıcı klasöründeki .saturn-literatur içinde saklanır. Aynı konu için tek örnek açın. Sürekli yerel kullanımda `--izle` seçeneği gerekir. Ctrl+C ile durur. Otomatik başlangıç kurulmaz. Raporu Çalışma masası içindeki Günlük durum ve yayınlar bölümünde açabilirsiniz. DOI eşleşmesi ve sözcük örtüşmesi bilimsel doğrulama sağlamaz.
- Yerel iOS prototipinde `python3 ios/project.py` Xcode projesini oluşturur. Saat, cihaz durumu, 25 dakika odak, iptal ve dur komutları vardır. Uygulama açıkken kullanıcının başlattığı dinleme en fazla 20 saniyedir. Türkçe cihaz içi tanıma hazır olmadığında yazıya geçer. Site bağlantısı ayrı açılır. Eşitleme veya arka planda sürekli ses kaydı yoktur. Simülatör derlemesi cihaz dağıtım imzası içermez.

## Yayın kararı

Tarayıcıda yerel komut tanıma, izin ön koşulları, gerçek dış işlem ve fiziksel cihaz başarısını ayrı değerlendirin. Adayı otomatik yayınlamayın. Eski sürümde toplanan süre ve ölçümler bu sürümün cihaz kabulü yerine geçmez. Yayın için mevcut yayın prosedürünü koruyun.
