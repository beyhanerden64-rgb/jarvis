# SATÜRN — bu depoda çalışan her Claude oturumu için kurallar

- **Canlıya yalnız `bg/yayinla.sh` ile çıkılır.** `jarvis-gemini` dalına doğrudan `git push` YASAK: o dal anında Beyhan'ın telefonuna gider. Betik testleri koşar, yeşilse yayınlar. Aynı depoda başka oturumlar da çalışır; betik uzakta yeni sürüm varsa durur.
- Hata düzeltirken önce hatayı yakalayan testi yaz, kırmızı gör, sonra düzelt. Testi `saturn-kapi.yml` listesine ekle.
- Testi susturma. `bg/komut-katalog-bilinen.json` yalnız davranışı gereği eşleşmeyen sözler içindir.
- Sürümü `index.html` ve `sw.js` içinde birlikte yükselt. Yeni betik: `index.html` + `sw.js` + `BAKIM-ENVANTER.md`; yeni komut: `komutlar.js` KAT + `komut-kaydi.json`.

## Bozulmaması gereken davranışlar
1. Sesli soru asla sessiz bitmez: cevap ya da kısa bir neden söylenir (`bg/cevap-ariza-e2e.cjs`).
2. Doğal ses → CANLI hat → telefon sesi → yerel ses. Kota doluyken ilk ses en geç 4 sn (`bg/ses-gecikme-e2e.cjs`).
3. “Dinliyorum” yalnız gerçekten dinlerken yazılır; tanıma açılmazsa ses kaydına geçilir (`bg/ses-acilma-e2e.cjs`).
4. Katalogdaki her komut yalın, “Satürn, …” ve “… lütfen” ile aynı işi yapar (`bg/komut-katalog-e2e.cjs`).

`yerelCoz(t)` metin değil `{ metin, local }` döndürür; komut sonucu `.local`'dadır. Gerçek cihaz kanıtı yoksa “çalışıyor” deme; önce Beyhan'dan “sorun günlüğü” çıktısını iste.
