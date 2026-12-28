# 57.2.0 adayının kesintisiz süre testi
Bu araç canlı siteye veya mevcut Windows kurulumuna yazmaz. Ayrı bir test kopyasında, boş tarayıcı profili, dış hesap yok, taklit ses ve dış veri kaynakları ile çalışır. Fiziksel iPhone sesini, Bluetooth'u, Siri'yi veya Windows yardımcısının gerçek kullanıcı donanımını doğrulamaz.

- Ayrı test klasöründe kaynak kodu alın; önce `python bg/derle-572.py` ve `python bg/pc-paket.py` çalıştırın.
- `bg` klasöründe Playwright kurulu olmalı. Tek port 8000 üzerinde, başka bir süreç yoksa test kopyasını `python -m http.server 8000 --bind 127.0.0.1` ile açın.
- Windows PowerShell'de test edilen **tam uygulama commit SHA** değerini `$env:SATURN_BUILD_SHA='<40 karakterli SHA>'` olarak ayarlayın.
- Ayrı konsollarda `node bg/dayaniklilik.cjs 24 ./saturn-24.jsonl` ve `node bg/dayaniklilik.cjs 72 ./saturn-72.jsonl` çalıştırın. Eski kayıtların yolunu kullanmayın.
- Bilgisayarın kapatılması, uykuya geçmesi, tarayıcının kapanması, 105 saniyeden uzun örnek aralığı ya da eksik bitiş sonucu geçersiz kılar. Yeniden başlatılan süreç öncekinin süresine eklenmez.
- Sonuçları ayrı ayrı `node bg/dayaniklilik-kanit.cjs ./saturn-24.jsonl <tam SHA> 24` ve 72 saatlik karşılığıyla doğrulayın. Çıkış kodu 0 ve pass:true gereklidir. Örnek sayısı, gerçek süre, oturum kimliği, zaman aralığı ve son kayıt denetlenir.
- `node bg/dayaniklilik-kanit-test.cjs` yalnız kayıt biçiminin 10 sentetik sınamasını yapar, gerçek süreyi kanıtlamaz.

Kayıtlar kişisel veri veya API anahtarı taşımaz. SHA kimliği operatör tarafından doğru verilmelidir; kayıt biçimi bağımsız kriptografik zaman damgası veya donanım kimliği kanıtı değildir. Gerçek 24/72 saat beklenmelidir.
