# Saturn 57.2.0 · Deneme sürümü

Bu dalda otomatik üretim dağıtımı yok. Geliştirme sunucusunu doğrudan kaynak şablonuyla başlatmayın.

1. Temiz bir test kopyasında Python 3 ile `python bg/derle-572.py` çalıştırın. Bu işlem mevcut şablonda yalnızca sürümü günceller ve yerel desk.js etiketini ekler. Bilinmeyen şablonun üzerine yazmaz.
2. `python baslat.py --kontrol` ile 207 dosyanın özetini sınayın. `node bg/desk-test.cjs`, `node bg/sayim-test.cjs` ve `python deney/test_takip.py` dış hesap kullanmaz.
3. Ayrı bir tarayıcı profiliyle yerel önizlemeyi açın. Sistem panelinden Çalışma masası bölümüne gidin. “Sistem sağlığı ve hata analizi” komutunu söyleyin veya yazın. İptal ve sürdürme işlemlerini sınayın. “Kontrolüm pusula” gibi adlar yalnız seçili dört listeye atanabilir.
4. Görünüm seçenekleri isteğe bağlıdır. Hareket azaltma, düşük güç ve ses odağını tek tek sınayın. Ses göstergesi açık olan girişe bağlıdır. Kendi başına dinlemeyi başlatmaz.

## Bağımsız bileşenler

- Araştırma için `python deney/takip.py yuruyus` komutu iki yayın dizininde sabit bir konu arar. Diğer konular egzersiz, ses ve astronomi. Bir saatlik önbellek ve yarım iş durumu kullanıcı klasöründeki .saturn-literatur içinde saklanır. Aynı konu için tek örnek açın. Sürekli yerel kullanımda `--izle` seçeneği gerekir. Ctrl+C ile durur. Otomatik başlangıç kurulmaz. Raporu Çalışma masası içindeki Günlük durum ve yayınlar bölümünde açabilirsiniz. DOI eşleşmesi ve sözcük örtüşmesi bilimsel doğrulama sağlamaz.
- Yerel iOS prototipinde `python3 ios/project.py` Xcode projesini oluşturur. Saat, cihaz durumu, 25 dakika odak, iptal ve dur komutları vardır. Uygulama açıkken kullanıcının başlattığı dinleme en fazla 20 saniyedir. Türkçe cihaz içi tanıma hazır olmadığında yazıya geçer. Site bağlantısı ayrı açılır. Eşitleme veya arka planda sürekli ses kaydı yoktur. Simülatör derlemesi cihaz dağıtım imzası içermez.

## Yayın kararı

Tarayıcıda yerel komut tanıma, izin ön koşulları, gerçek dış işlem ve fiziksel cihaz başarısını ayrı değerlendirin. Adayı otomatik yayınlamayın. Eski sürümde toplanan süre ve ölçümler bu sürümün cihaz kabulü yerine geçmez. Yayın için mevcut yayın prosedürünü koruyun.
