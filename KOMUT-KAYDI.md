# SATÜRN KOMUT KAYDI

Üretildi: 2026-12-21 · kaynak: `bg/komut-haritasi.cjs` → `bg/kayit-uret.cjs` · ayrıntı: `komut-kaydi.json`

“Taklitte geçti” = komut yerel olarak çalıştı ve 1,6 sn içinde ana ekranda gerçek bir sonuç (balon/panel/işlem) göründü. Sonucun İÇERİĞİNİN doğruluğu yalnız ayrı senaryo testlerinde (bg/niyet-baglam-e2e, komut-iz-e2e, ses-bakim-e2e, sohbet-e2e, cekirdek-e2e) denetlendi.

**Ortam: TAKLİT** (CI Chromium, sahte yapay zekâ sağlayıcısı, dış ağ kapalı, onaylar reddedildi). Hiçbir komut gerçek iPhone/Windows, gerçek mikrofon ya da gerçek sağlayıcıyla doğrulanmadı → her satırda “gerçek cihaz: doğrulanmadı”.

Toplam 2700 kayıtlı söyleyiş · taklitte sonuç ana ekranda göründü: **2308** · yalnız “yükleniyor” onayı görüldü (gerçek sonuç ölçülmedi): **75** · engelli (izin/anahtar/ağ/cihaz): **218** · ilgili ekran açık olmalı: **73** · tek kısa kelime (bilerek sohbete bırakıldı): **5** · sayfayı yeniledi: **2** · çalıştırıcısı yok (yapay zekâya düştü): **0** · sonuç görünmedi: **0** · hata: **0**

| Modül | Söyleyiş | Taklitte geçti | Yalnız yükleniyor | Engelli | Ekran açık olmalı | Kısa kelime | Sayfa yenilendi | Çalıştırıcı yok | Sonuç görünmedi | Hata | Denetim bekliyor |
|---|---|---|---|---|---|---|---|---|---|---|---|
| aegis | 30 | 26 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| akil | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| algi | 53 | 30 | 4 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| anatomi3d | 56 | 31 | 0 | 3 | 20 | 2 | 0 | 0 | 0 | 0 | 0 |
| anlam | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| app | 44 | 44 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| arkaplan | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 2 |
| bagisiklik | 29 | 23 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| bakim | 31 | 31 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| beden | 19 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| beden2 | 30 | 30 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| belge | 5 | 4 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| benlik | 26 | 26 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| bilim2 | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| bilimhesap | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| canli | 18 | 15 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| cekirdek | 74 | 64 | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| chronos | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| cihaz | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| claw | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| cortex | 19 | 19 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| deha | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| denetim | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| desk | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 13 |
| dunya | 10 | 2 | 0 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| egemen | 35 | 34 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ek26 | 27 | 26 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ek27 | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ek28 | 25 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ek29 | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ek31 | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ek33 | 21 | 20 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ekip | 29 | 26 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ekler | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| elsiz | 90 | 74 | 0 | 14 | 2 | 0 | 0 | 0 | 0 | 0 | 0 |
| entegre | 10 | 7 | 2 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| evrim | 7 | 6 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| eylem | 75 | 20 | 0 | 52 | 2 | 1 | 0 | 0 | 0 | 0 | 0 |
| features | 2 | 0 | 0 | 0 | 0 | 2 | 0 | 0 | 0 | 0 | 0 |
| figure | 80 | 80 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| finans | 79 | 47 | 22 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| forecast | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| gecit | 16 | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| gokyuzu | 36 | 22 | 0 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| gorev | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| guardian | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| gunluk | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| harita | 5 | 4 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| hiper | 23 | 23 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| hivemind | 12 | 12 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| hizli | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| holoprism | 68 | 62 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ikiz | 26 | 24 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| iletisim | 29 | 29 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| insa | 8 | 3 | 3 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| irade | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| iz | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| izle | 19 | 16 | 1 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| kahin | 9 | 6 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| kesif | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| kesif573 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 1 |
| kesin | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| klinik | 10 | 9 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| klinik2 | 22 | 22 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| kolay | 43 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| komuta | 20 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| kontrol | 16 | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| kure | 53 | 40 | 0 | 13 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| kurtarma | 15 | 9 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| live | 25 | 25 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| markets | 26 | 14 | 0 | 11 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| medya | 69 | 60 | 0 | 3 | 6 | 0 | 0 | 0 | 0 | 0 | 0 |
| merkez | 1 | 1 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| metabilis | 33 | 29 | 0 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| mimar | 8 | 8 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| mucit | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nesil | 32 | 32 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| nexus | 10 | 10 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| odak | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| omega | 132 | 114 | 0 | 16 | 0 | 0 | 2 | 0 | 0 | 0 | 0 |
| ongoru | 32 | 32 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| orkestra | 23 | 23 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| otonomi | 44 | 44 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| oztest | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pencere | 5 | 4 | 0 | 0 | 1 | 0 | 0 | 0 | 0 | 0 | 0 |
| picks | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| piton | 3 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| platform | 20 | 20 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pratik | 27 | 27 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pro | 27 | 9 | 0 | 0 | 18 | 0 | 0 | 0 | 0 | 0 | 0 |
| proaktif | 9 | 3 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| pusula | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3 |
| radyoloji | 14 | 14 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| refleks | 30 | 27 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| renk | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ruh | 2 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ruya | 9 | 9 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| sade | 23 | 23 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| sarki | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| sekil | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| sinema | 16 | 16 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| sorun | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| tamtarama | 14 | 8 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ultra | 28 | 10 | 3 | 0 | 15 | 0 | 0 | 0 | 0 | 0 | 0 |
| ultron | 12 | 5 | 0 | 0 | 7 | 0 | 0 | 0 | 0 | 0 | 0 |
| uretken | 23 | 23 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| usta | 3 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ustbilis | 32 | 30 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| ustun | 35 | 35 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| uzman | 5 | 5 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| verim | 52 | 52 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| visual | 4 | 4 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| voice2 | 17 | 17 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| voices | 54 | 54 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| yasam | 38 | 36 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| yeni | 34 | 23 | 8 | 3 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| yeni2 | 6 | 6 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| yeni3 | 20 | 18 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| zaman | 33 | 33 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| zeki | 11 | 11 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| zihin | 36 | 34 | 2 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Taklitte geçmeyen söyleyişler

- `ogren bunlari` (zihin) — **yalniz_yukleniyor_goruldu** — 🧠 Son konuşmamızdan öğreniyorum…
- `telefonda devam et` (cekirdek) — **engelli** — 📱 Telefona gönderiliyor… / ⚠ Telefona bildirim gönderilemedi (Bildirim gönderilemedi (503)).
- `telefona gonder` (cekirdek) — **engelli** — 📱 Telefona gönderiliyor… / ⚠ Telefona bildirim gönderilemedi (Bildirim gönderilemedi (503)).
- `telefonuma gonder` (cekirdek) — **engelli** — 📱 Telefona gönderiliyor… / ⚠ Telefona bildirim gönderilemedi (Bildirim gönderilemedi (503)).
- `bunu telefona gonder` (cekirdek) — **engelli** — 📱 Telefona gönderiliyor… / ⚠ Telefona bildirim gönderilemedi (Bildirim gönderilemedi (503)).
- `telefonda goster` (cekirdek) — **engelli** — 📱 Telefona gönderiliyor… / ⚠ Telefona bildirim gönderilemedi (Bildirim gönderilemedi (503)).
- `uzay havasi` (dunya) — **engelli** · internet — 🌌 NOAA verisi alınıyor… / ⚠ NOAA uzay havası verisine ulaşılamadı (HTTP 503). İnternet bağlantısını kontrol et. (bağlantı sorunu: sunucu ya
- `jeomanyetik firtina` (dunya) — **engelli** · internet — 🌌 NOAA verisi alınıyor… / ⚠ NOAA uzay havası verisine ulaşılamadı (HTTP 503). İnternet bağlantısını kontrol et. (bağlantı sorunu: sunucu ya
- `kp indeksi` (dunya) — **engelli** · internet — 🌌 NOAA verisi alınıyor… / ⚠ NOAA uzay havası verisine ulaşılamadı (HTTP 503). İnternet bağlantısını kontrol et. (bağlantı sorunu: sunucu ya
- `gunes firtinasi var mi` (dunya) — **engelli** · internet — 🌌 NOAA verisi alınıyor… / ⚠ NOAA uzay havası verisine ulaşılamadı (HTTP 503). İnternet bağlantısını kontrol et. (bağlantı sorunu: sunucu ya
- `salgin haberleri` (dunya) — **engelli** · internet — 🦠 DSÖ verisi alınıyor… / ⚠ DSÖ salgın haberlerine ulaşılamadı (HTTP 503). İnternet bağlantısını kontrol et. (bağlantı sorunu: sunucu yanıt 
- `dso salgin haberleri` (dunya) — **engelli** · internet — 🦠 DSÖ verisi alınıyor… / ⚠ DSÖ salgın haberlerine ulaşılamadı (HTTP 503). İnternet bağlantısını kontrol et. (bağlantı sorunu: sunucu yanıt 
- `who salgin` (dunya) — **engelli** · internet — 🦠 DSÖ verisi alınıyor… / ⚠ DSÖ salgın haberlerine ulaşılamadı (HTTP 503). İnternet bağlantısını kontrol et. (bağlantı sorunu: sunucu yanıt 
- `salgin var mi` (dunya) — **engelli** · internet — 🦠 DSÖ verisi alınıyor… / ⚠ DSÖ salgın haberlerine ulaşılamadı (HTTP 503). İnternet bağlantısını kontrol et. (bağlantı sorunu: sunucu yanıt 
- `internetsiz mod` (egemen) — **engelli** · internet — 🔌 İnternetsiz çalışma durumu ölçülüyor… / 🔌 İNTERNETSİZ ÇALIŞMA DURUMU
- `günün özeti` (ek26) — **yalniz_yukleniyor_goruldu** — ☀ Sabah kartı hazırlanıyor…
- `sınırların` (ek33) — **engelli** · bilgisayar yardımcısı, internet, Home Assistant — 🚧 SINIRLARIM (canlı durumdan)
- `yerel modeli ac` (ekip) — **engelli** · internet — 🖥 Bağlanıyor… / ⚠ Ollama’ya bağlanılamadı (“yerel model durumu” kurulum adımlarını gösterir).
- `ollamayi ac` (ekip) — **engelli** · internet — 🖥 Bağlanıyor… / ⚠ Ollama’ya bağlanılamadı (“yerel model durumu” kurulum adımlarını gösterir).
- `yerel model ac` (ekip) — **engelli** · internet — 🖥 Bağlanıyor… / ⚠ Ollama’ya bağlanılamadı (“yerel model durumu” kurulum adımlarını gösterir).
- `alkis ritmini ogret` (elsiz) — **engelli** · mikrofon — 👏 6 saniye içinde ritmini alkışla… / ⚠ Mikrofon bulunamadı. / ⚡ Özelliklerim hazır (ilk açılışta bir kez):
- `alkis ritmini ogren` (elsiz) — **engelli** · mikrofon — 👏 6 saniye içinde ritmini alkışla… / ⚠ Mikrofon bulunamadı.
- `ritmimi ogren` (elsiz) — **engelli** · mikrofon — 👏 6 saniye içinde ritmini alkışla… / ⚠ Mikrofon bulunamadı.
- `el hareketiyle kontrolu ac` (elsiz) — **engelli** — ✋ El hareketi motoru yükleniyor (ilk seferde ~8 MB)… / ⚠ El hareketi motoru indirilemedi (Failed to fetch dynamically imported module: https
- `el hareketini ac` (elsiz) — **engelli** — ✋ El hareketi motoru yükleniyor (ilk seferde ~8 MB)… / ⚠ El hareketi motoru indirilemedi (Failed to fetch dynamically imported module: https
- `el hareketlerini ac` (elsiz) — **engelli** — ✋ El hareketi motoru yükleniyor (ilk seferde ~8 MB)… / ⚠ El hareketi motoru indirilemedi (Failed to fetch dynamically imported module: https
- `el hareketleri ac` (elsiz) — **engelli** — ✋ El hareketi motoru yükleniyor (ilk seferde ~8 MB)… / ⚠ El hareketi motoru indirilemedi (Failed to fetch dynamically imported module: https
- `el hareketiyle kontrolu kapat` (elsiz) — **baglam_gerekli** · ilgili ekran açık olmalı — “el hareketiyle kontrolu kapat” kayıtlı bir elsiz komutu, ama şu an çalıştıracak açık bir elsiz ekranı yok — bu yüzden hiçbir şey yapmadım.
- `kamerayi kapat` (elsiz) — **baglam_gerekli** · kamera, ilgili ekran açık olmalı — “kamerayı durdur” kayıtlı bir eylem komutu, ama şu an çalıştıracak açık bir eylem ekranı yok — bu yüzden hiçbir şey yapmadım.
- `sesimi ogren` (elsiz) — **engelli** · mikrofon — 🎙 Sesini dinliyorum — 4 saniye normal konuş… / ⚠ Mikrofon bulunamadı.
- `ses imzami olustur` (elsiz) — **engelli** · mikrofon — 🎙 Sesini dinliyorum — 4 saniye normal konuş… / ⚠ Mikrofon bulunamadı.
- `sesimi tani` (elsiz) — **engelli** · mikrofon — 🎙 Sesini dinliyorum — 4 saniye normal konuş… / ⚠ Mikrofon bulunamadı.
- `eller serbest durumu` (elsiz) — **engelli** · bilgisayar yardımcısı, internet — 🖐 ELLER SERBEST MOD — 24 sistem
- `eller serbest mod` (elsiz) — **engelli** · bilgisayar yardımcısı, internet — 🖐 ELLER SERBEST MOD — 24 sistem
- `always on durumu` (elsiz) — **engelli** · bilgisayar yardımcısı, internet — 🖐 ELLER SERBEST MOD — 24 sistem
- `hands free durumu` (elsiz) — **engelli** · bilgisayar yardımcısı, internet — 🖐 ELLER SERBEST MOD — 24 sistem
- `randevu talepleri` (entegre) — **yalniz_yukleniyor_goruldu** — 📩 Gelen kutusunu kontrol ediyorum…
- `kripto radar` (entegre) — **yalniz_yukleniyor_goruldu** — 📡 Kripto Radar taranıyor (1–2 dk)…
- `radari tara` (entegre) — **engelli** · internet — 🌧 Radar çekiliyor… / ⚠ HTTP 503 (bağlantı sorunu: sunucu yanıt vermedi — servis geçici olarak kapalı olabilir)
- `algoritmayi kur` (evrim) — **engelli** — 🧬 / ⚠ Kurulacak araç yok.
- `on kamerayi ac` (eylem) — **engelli** · kamera — 📷 Ön kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `on kamera ac` (eylem) — **engelli** · kamera — 📷 Ön kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `on kamera` (eylem) — **engelli** · kamera — 📷 Ön kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `selfie kamerasini ac` (eylem) — **engelli** · kamera — 📷 Ön kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `selfie kamerasi ac` (eylem) — **engelli** · kamera — 📷 Ön kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `on kamerayi calistir` (eylem) — **engelli** · kamera — 📷 Ön kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `on kameraya gec` (eylem) — **engelli** · kamera — 📷 Ön kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `arka kamerayi ac` (eylem) — **engelli** · kamera — 📷 Arka kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `arka kamera ac` (eylem) — **engelli** · kamera — 📷 Arka kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `arka kamera` (eylem) — **engelli** · kamera — 📷 Arka kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `arka kameraya gec` (eylem) — **engelli** · kamera — 📷 Arka kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamerayi ac` (eylem) — **engelli** · kamera — 📷 Arka kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamera ac` (eylem) — **engelli** · kamera — 📷 Arka kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamerayi baslat` (eylem) — **engelli** · kamera — 📷 Arka kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamerayi calistir` (eylem) — **engelli** · kamera — 📷 Arka kamera açılıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `arka kamerayi ac ve fotograf cek` (eylem) — **engelli** · kamera — 📸 Fotoğraf çekiliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `arka kamera ac ve fotograf cek` (eylem) — **engelli** · kamera — 📸 Fotoğraf çekiliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `cek` (eylem) — **kisa_kelime_sohbete** · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz) — Sohbet cevabı.
- `bunu kapat` (pencere) — **baglam_gerekli** · ilgili ekran açık olmalı — “bunu kapat” kayıtlı bir pencere komutu, ama şu an çalıştıracak açık bir pencere ekranı yok — bu yüzden hiçbir şey yapmadım.
- `acil guvenlik` (aegis) — **engelli** · kamera, mikrofon — 🚨 ACİL GÜVENLİK AÇIK — tüm otonom döngüler durdu · otonomi “her şeyi sor” · kamera/mikrofon/ses bekçisi kapandı · kilit kurulu değil (Ayarl
- `guvenlik kilidi` (aegis) — **engelli** · kamera, mikrofon — 🚨 ACİL GÜVENLİK AÇIK — tüm otonom döngüler durdu · otonomi “her şeyi sor” · kamera/mikrofon/ses bekçisi kapandı · kilit kurulu değil (Ayarl
- `panik` (aegis) — **engelli** · kamera, mikrofon — 🚨 ACİL GÜVENLİK AÇIK — tüm otonom döngüler durdu · otonomi “her şeyi sor” · kamera/mikrofon/ses bekçisi kapandı · kilit kurulu değil (Ayarl
- `beni koru` (aegis) — **engelli** · kamera, mikrofon — 🚨 ACİL GÜVENLİK AÇIK — tüm otonom döngüler durdu · otonomi “her şeyi sor” · kamera/mikrofon/ses bekçisi kapandı · kilit kurulu değil (Ayarl
- `kamerayla bak` (algi) — **engelli** · kamera — 👁 Kamera açılıyor… / ⚠ Kamera bulunamadı.
- `canli kamera` (algi) — **engelli** · kamera — 👁 Kamera açılıyor… / ⚠ Kamera bulunamadı.
- `nesne tani` (algi) — **engelli** · kamera — 👁 Kamera açılıyor… / ⚠ Kamera bulunamadı.
- `nesneleri tani` (algi) — **engelli** · kamera — 👁 Kamera açılıyor… / ⚠ Kamera bulunamadı.
- `etrafima bak` (algi) — **engelli** · kamera — 👁 Kamera açılıyor… / ⚠ Kamera bulunamadı.
- `ne goruyorsun` (algi) — **engelli** · kamera — 👁 Kamera açılıyor… / ⚠ Kamera bulunamadı.
- `cevreyi dinle` (algi) — **engelli** — 🔊 6 saniye dinliyorum (ses cihazda işlenir)… / ⚠ Ses tanıma motoru yüklenemedi (Failed to fetch dynamically imported module: https://cdn.js
- `ne duyuyorsun` (algi) — **engelli** — 🔊 6 saniye dinliyorum (ses cihazda işlenir)… / ⚠ Ses tanıma motoru yüklenemedi (Failed to fetch dynamically imported module: https://cdn.js
- `ortamda hangi sesler var` (algi) — **engelli** — 🔊 6 saniye dinliyorum (ses cihazda işlenir)… / ⚠ Ses tanıma motoru yüklenemedi (Failed to fetch dynamically imported module: https://cdn.js
- `sesleri tani` (algi) — **engelli** — 🔊 6 saniye dinliyorum (ses cihazda işlenir)… / ⚠ Ses tanıma motoru yüklenemedi (Failed to fetch dynamically imported module: https://cdn.js
- `ses tonumu olc` (algi) — **engelli** · mikrofon — 🎙 6 saniye konuş (birkaç cümle) — ses cihazda işlenir… / ⚠ Mikrofon açılamadı: Requested device not found
- `ses tonumu degerlendir` (algi) — **engelli** · mikrofon — 🎙 6 saniye konuş (birkaç cümle) — ses cihazda işlenir… / ⚠ Mikrofon açılamadı: Requested device not found
- `ses tonumu analiz et` (algi) — **engelli** · mikrofon — 🎙 6 saniye konuş (birkaç cümle) — ses cihazda işlenir… / ⚠ Mikrofon açılamadı: Requested device not found
- `sesimden duygu` (algi) — **engelli** · mikrofon — 🎙 6 saniye konuş (birkaç cümle) — ses cihazda işlenir… / ⚠ Mikrofon açılamadı: Requested device not found
- `sesim nasil` (algi) — **engelli** · mikrofon — 🎙 6 saniye konuş (birkaç cümle) — ses cihazda işlenir… / ⚠ Mikrofon açılamadı: Requested device not found
- `ses tonu` (algi) — **engelli** · mikrofon — 🎙 6 saniye konuş (birkaç cümle) — ses cihazda işlenir… / ⚠ Mikrofon açılamadı: Requested device not found
- `sensorler` (algi) — **yalniz_yukleniyor_goruldu** — 📡 Sensörler okunuyor…
- `sensorleri oku` (algi) — **yalniz_yukleniyor_goruldu** — 📡 Sensörler okunuyor… / 📡 Sensörler okunuyor…
- `sensorleri degerlendir` (algi) — **yalniz_yukleniyor_goruldu** — 📡 Sensörler okunuyor… / 📡 Sensörler okunuyor…
- `hareket izni` (algi) — **yalniz_yukleniyor_goruldu** — 🧭 İzin isteniyor…
- `yuzumu dogrula` (algi) — **engelli** · kamera — 🙂 Ön kamera açılıyor… / ⚠ Kamera bulunamadı.
- `yuz dogrula` (algi) — **engelli** · kamera — 🙂 Ön kamera açılıyor… / ⚠ Kamera bulunamadı.
- `yuz dogrulama` (algi) — **engelli** · kamera — 🙂 Ön kamera açılıyor… / ⚠ Kamera bulunamadı.
- `el takibini kapat` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “el takibini kapat” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce
- `el takibi kapat` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “el takibi kapat” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “
- `hepsini goster` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “hepsini goster” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “a
- `tumunu goster` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “tumunu goster” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “an
- `butun katmanlari goster` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “butun katmanlari goster” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım
- `birlestir` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “birlestir” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “anatom
- `topla` (anatomi3d) — **kisa_kelime_sohbete** · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz) — Sohbet cevabı.
- `sifirla` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “sifirla” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “anatomiy
- `basa don` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “basa don” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “anatomi
- `yakinlastir` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “yakinlastir” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “anat
- `zoom` (anatomi3d) — **kisa_kelime_sohbete** · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz) — Sohbet cevabı.
- `uzaklastir` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “uzaklastir” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “anato
- `yalniz secileni goster` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “yalniz secileni goster” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım.
- `sadece bunu goster` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “sadece bunu goster” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önc
- `bunu izole et` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “bunu izole et” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “an
- `isaretleri temizle` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “isaretleri temizle” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önc
- `temizle` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “temizle” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “anatomiy
- `anatomiye don` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “anatomiye don” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “an
- `modele don` (anatomi3d) — **baglam_gerekli** · ilgili ekran açık olmalı — “modele don” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım. Önce “anato
- `kamera arka planini kapat` (anatomi3d) — **baglam_gerekli** · kamera, ilgili ekran açık olmalı — “kamera arka planini kapat” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmad
- `kamera arka plani kapat` (anatomi3d) — **baglam_gerekli** · kamera, ilgili ekran açık olmalı — “kamera arka plani kapat” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım
- `kamera arka plan kapat` (anatomi3d) — **baglam_gerekli** · kamera, ilgili ekran açık olmalı — “kamera arka plan kapat” kayıtlı bir anatomi3d komutu, ama şu an çalıştıracak açık bir anatomi3d ekranı yok — bu yüzden hiçbir şey yapmadım.
- `el kalibrasyonu` (anatomi3d) — **engelli** · kamera — ✋ Kalibrasyon başlıyor — eli kameraya göster. / ⚠ El modeli indirilemedi (Failed to fetch dynamically imported module: https://cdn.jsdelivr.
- `eli kalibre et` (anatomi3d) — **engelli** · kamera — ✋ Kalibrasyon başlıyor — eli kameraya göster. / ⚠ El modeli indirilemedi (Failed to fetch dynamically imported module: https://cdn.jsdelivr.
- `el kalibre` (anatomi3d) — **engelli** · kamera — ✋ Kalibrasyon başlıyor — eli kameraya göster. / ⚠ El modeli indirilemedi (Failed to fetch dynamically imported module: https://cdn.jsdelivr.
- `bilgisayar guvenlik taramasi` (bagisiklik) — **engelli** · bilgisayar yardımcısı, internet — 🖥 Bilgisayar taranıyor… / 🖥 Bilgisayar yardımcısı kurulu değil (Ayarlar → Bağlantı). Bilgisayarın güvenlik taraması için gerekir.
- `bilgisayari tara` (bagisiklik) — **engelli** · bilgisayar yardımcısı, internet — 🖥 Bilgisayar taranıyor… / 🖥 Bilgisayar yardımcısı kurulu değil (Ayarlar → Bağlantı). Bilgisayarın güvenlik taraması için gerekir.
- `bilgisayar guvenligi` (bagisiklik) — **engelli** · bilgisayar yardımcısı, internet — 🖥 Bilgisayar taranıyor… / 🖥 Bilgisayar yardımcısı kurulu değil (Ayarlar → Bağlantı). Bilgisayarın güvenlik taraması için gerekir. / ⚡ Özel
- `bilgisayar ag baglantilarini tara` (bagisiklik) — **engelli** · bilgisayar yardımcısı, internet — ↪ “bilgisayar ağ bağlantılarını tara” olarak anladım.
- `bilgisayarin ag baglantilari` (bagisiklik) — **engelli** · bilgisayar yardımcısı, internet — 🖥 Bilgisayar ve ağ bağlantıları taranıyor… / 🖥 Bilgisayar yardımcısı kurulu değil (Ayarlar → Bağlantı). Bilgisayarın güvenlik taraması içi
- `bilgisayarda supheli baglanti var mi` (bagisiklik) — **engelli** · bilgisayar yardımcısı, internet — 🖥 Bilgisayar ve ağ bağlantıları taranıyor… / 🖥 Bilgisayar yardımcısı kurulu değil (Ayarlar → Bağlantı). Bilgisayarın güvenlik taraması içi
- `belgelerimi goster` (belge) — **yalniz_yukleniyor_goruldu** — 💻 Bilgisayar yardımcısına soruluyor…
- `ekranima bak` (canli) — **yalniz_yukleniyor_goruldu** — 🖥 Ekranına bakıyorum (izin isteyeceğim)…
- `ekrani gor` (canli) — **yalniz_yukleniyor_goruldu** — 🖥 Ekranına bakıyorum (izin isteyeceğim)…
- `ekranda ne var` (canli) — **yalniz_yukleniyor_goruldu** — 🖥 Ekranına bakıyorum (izin isteyeceğim)…
- `bilissel cekirdek raporu` (cekirdek) — **yalniz_yukleniyor_goruldu** — 🧠 20 sistemin canlı testleri çalışıyor (~1-2 dk)…
- `hyper autonomous raporu` (cekirdek) — **yalniz_yukleniyor_goruldu** — 🧠 20 sistemin canlı testleri çalışıyor (~1-2 dk)…
- `hyper autonomous rapor` (cekirdek) — **yalniz_yukleniyor_goruldu** — 🧠 20 sistemin canlı testleri çalışıyor (~1-2 dk)…
- `hyper intelligence raporu` (cekirdek) — **yalniz_yukleniyor_goruldu** — 🧠 20 sistemin canlı testleri çalışıyor (~1-2 dk)…
- `hyper intelligence rapor` (cekirdek) — **yalniz_yukleniyor_goruldu** — 🧠 20 sistemin canlı testleri çalışıyor (~1-2 dk)…
- `teşhis yap` (ultra) — **yalniz_yukleniyor_goruldu** — Sistemi kontrol ediyorum…
- `sağlık kontrolü yap` (ultra) — **yalniz_yukleniyor_goruldu** — Sistemi kontrol ediyorum…
- `her şey yolunda mı` (ultra) — **yalniz_yukleniyor_goruldu** — Sistemi kontrol ediyorum…
- `sağlık günlüğüm` (ultra) — **baglam_gerekli** · internet, ilgili ekran açık olmalı — “sağlık günlüğüm” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `bu hafta nasılım` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “bu hafta nasılım” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `mini pencereyi aç` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “mini pencereyi aç” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `mini pencereyi` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “mini pencereyi” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `mini pencere aç` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “mini pencere aç” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `mini pencere` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “mini pencere” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `mini jarvisyi aç` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “mini jarvisyi aç” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `mini jarvisyi` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “mini jarvisyi” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `mini jarvis aç` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “mini jarvis aç” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `mini jarvis` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “mini jarvis” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `yüzen pencereyi aç` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “yüzen pencereyi aç” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `yüzen pencere aç` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “yüzen pencere aç” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `yedek al` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “yedek al” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `tam yedek al` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “tam yedek al” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `verilerimi yedekle` (ultra) — **baglam_gerekli** · ilgili ekran açık olmalı — “verilerimi yedekle” kayıtlı bir ultra komutu, ama şu an çalıştıracak açık bir ultra ekranı yok — bu yüzden hiçbir şey yapmadım.
- `ultron modu aç` (ultron) — **baglam_gerekli** · ilgili ekran açık olmalı — “ultron modu aç” kayıtlı bir ultron komutu, ama şu an çalıştıracak açık bir ultron ekranı yok — bu yüzden hiçbir şey yapmadım.
- `ultron modu açık` (ultron) — **baglam_gerekli** · ilgili ekran açık olmalı — “ultron modu açık” kayıtlı bir ultron komutu, ama şu an çalıştıracak açık bir ultron ekranı yok — bu yüzden hiçbir şey yapmadım.
- `ultron mod aç` (ultron) — **baglam_gerekli** · ilgili ekran açık olmalı — “ultron mod aç” kayıtlı bir ultron komutu, ama şu an çalıştıracak açık bir ultron ekranı yok — bu yüzden hiçbir şey yapmadım.
- `ultron mod açık` (ultron) — **baglam_gerekli** · ilgili ekran açık olmalı — “ultron mod açık” kayıtlı bir ultron komutu, ama şu an çalıştıracak açık bir ultron ekranı yok — bu yüzden hiçbir şey yapmadım.
- `ultron aç` (ultron) — **baglam_gerekli** · ilgili ekran açık olmalı — “ultron aç” kayıtlı bir ultron komutu, ama şu an çalıştıracak açık bir ultron ekranı yok — bu yüzden hiçbir şey yapmadım.
- `ultron açık` (ultron) — **baglam_gerekli** · ilgili ekran açık olmalı — “ultron açık” kayıtlı bir ultron komutu, ama şu an çalıştıracak açık bir ultron ekranı yok — bu yüzden hiçbir şey yapmadım.
- `ultron modu kapat` (ultron) — **baglam_gerekli** · ilgili ekran açık olmalı — “ultron modu kapat” kayıtlı bir ultron komutu, ama şu an çalıştıracak açık bir ultron ekranı yok — bu yüzden hiçbir şey yapmadım.
- `tasarim kontrol` (usta) — **yalniz_yukleniyor_goruldu** — 🔎 Son tasarım kontrol ediliyor…
- `tasarimi kontrol et` (usta) — **yalniz_yukleniyor_goruldu** — 🔎 Son tasarım kontrol ediliyor…
- `kalite kontrol` (usta) — **yalniz_yukleniyor_goruldu** — 🔎 Son tasarım kontrol ediliyor…
- `ne yapamazsin` (ustbilis) — **engelli** · bilgisayar yardımcısı, internet, Home Assistant — 🚧 SINIRLARIM (canlı durumdan)
- `sinirlarini bil` (ustbilis) — **engelli** · bilgisayar yardımcısı, internet, Home Assistant — 🚧 SINIRLARIM (canlı durumdan)
- `sonuc odakli` (yasam) — **engelli** · internet — 🎯 SONUÇ ODAKLI YAŞAM ASİSTANI
- `hedef takibi` (yasam) — **engelli** · internet — 🎯 SONUÇ ODAKLI YAŞAM ASİSTANI
- `bist` (yeni) — **engelli** · internet — 💱 bist canlı fiyatı alınıyor… / 💱 “bist” fiyatı şu an alınamadı (“bist” için veri bulunamadı (hisse verisi için bilgisayar y…). Bağlantı g
- `thyao` (yeni) — **engelli** · internet — 💱 thyao canlı fiyatı alınıyor… / 💱 “thyao” fiyatı şu an alınamadı (“thyao” için veri bulunamadı (hisse verisi için bilgisayar …). Bağlantı
- `aselsan` (yeni) — **engelli** · internet — 💱 aselsan canlı fiyatı alınıyor… / 💱 “aselsan” fiyatı şu an alınamadı (“aselsan” için veri bulunamadı (hisse verisi için bilgisaya…). Bağl
- `kapalicarsi` (yeni) — **yalniz_yukleniyor_goruldu** — 🏛 Kapalıçarşı fiyatlarını alıyorum…
- `kapali carsi` (yeni) — **yalniz_yukleniyor_goruldu** — 🏛 Kapalıçarşı fiyatlarını alıyorum…
- `altin fiyatlari` (yeni) — **yalniz_yukleniyor_goruldu** — 🏛 Kapalıçarşı fiyatlarını alıyorum…
- `altin tablosu` (yeni) — **yalniz_yukleniyor_goruldu** — 🏛 Kapalıçarşı fiyatlarını alıyorum…
- `doviz tablosu` (yeni) — **yalniz_yukleniyor_goruldu** — ⏱ (önceki komutun sonucu) 🏛 Kapalıçarşı fiyatlarını alıyorum…
- `kapalicarsi fiyatlari` (yeni) — **yalniz_yukleniyor_goruldu** — ⏱ (önceki komutun sonucu) 🏛 Kapalıçarşı fiyatlarını alıyorum…
- `resmi tatiller` (yeni) — **yalniz_yukleniyor_goruldu** — ⏱ (önceki komutun sonucu) 📅 Tatil takvimine bakıyorum…
- `resmi tatil` (yeni) — **yalniz_yukleniyor_goruldu** — 📅 Tatil takvimine bakıyorum… / 📅 Tatil takvimine bakıyorum…
- `toz var mi` (yeni3) — **yalniz_yukleniyor_goruldu** — 🌦 Bakıyorum…
- `toz tasinimi var mi` (yeni3) — **yalniz_yukleniyor_goruldu** — 🌦 Bakıyorum…
- `ne yapmak istersin` (zihin) — **yalniz_yukleniyor_goruldu** — 🧭 Gündemime bakıyorum…
- `uretim testi` (insa) — **yalniz_yukleniyor_goruldu** — 🛠 Üretken zekâ sınanıyor…
- `uretken zeka testi` (insa) — **yalniz_yukleniyor_goruldu** — 🛠 Üretken zekâ sınanıyor… / 🛠 Üretken zekâ sınanıyor…
- `arac gelistirme testi` (insa) — **yalniz_yukleniyor_goruldu** — 🛠 Üretken zekâ sınanıyor… / 🛠 Üretken zekâ sınanıyor…
- `modulu kur` (insa) — **engelli** — 🛠 Üretken zekâ sınanıyor… / 🧩 / ⚠ Kurulacak modül yok.
- `modulu yukle` (insa) — **engelli** — 🧩 / ⚠ Kurulacak modül yok.
- `paxg` (izle) — **engelli** · internet — 💱 paxg canlı fiyatı alınıyor… / 💱 “paxg” fiyatı şu an alınamadı (“paxg” için veri bulunamadı (hisse verisi için bilgisayar y…). Bağlantı g
- `dolar kuru` (izle) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `usdtry` (izle) — **engelli** · internet — 💱 usdtry canlı fiyatı alınıyor… / 💱 “usdtry” fiyatı şu an alınamadı (“usdtry” için veri bulunamadı (hisse verisi için bilgisayar…). Bağlan
- `piyasa tahmini` (kahin) — **yalniz_yukleniyor_goruldu** — 🔮 KAHİN 7 günlük tahmini hesaplıyor (yapay zekâ kotası gerekmez)…
- `kahin karnesi` (kahin) — **yalniz_yukleniyor_goruldu** — 🔮 KAHİN hesaplıyor (ileriye dönük test birkaç saniye sürer)…
- `kahin karne` (kahin) — **yalniz_yukleniyor_goruldu** — 🔮 KAHİN hesaplıyor (ileriye dönük test birkaç saniye sürer)…
- `kasa grafiği` (klinik) — **yalniz_yukleniyor_goruldu** — 📉 Geçmiş verisini alıyorum…
- `deprem radari` (kure) — **engelli** · internet — 〰 Deprem verisi çekiliyor (USGS + EMSC)… / ⚠ Deprem kaynaklarına ulaşılamadı (USGS, EMSC).
- `depremler haritada` (kure) — **engelli** · internet — 〰 Deprem verisi çekiliyor (USGS + EMSC)… / ⚠ Deprem kaynaklarına ulaşılamadı (USGS, EMSC).
- `son depremler haritada` (kure) — **engelli** · internet — 〰 Deprem verisi çekiliyor (USGS + EMSC)… / ⚠ Deprem kaynaklarına ulaşılamadı (USGS, EMSC).
- `deprem haritasi` (kure) — **engelli** · internet — 〰 Deprem verisi çekiliyor (USGS + EMSC)… / ⚠ Deprem kaynaklarına ulaşılamadı (USGS, EMSC).
- `ucuslar` (kure) — **engelli** · bilgisayar yardımcısı — ✈ Uçuş verisi çekiliyor… / ⚠ tarayıcıdan erişilemiyor (CORS) — bilgisayar yardımcısı açıkken çalışır
- `ucuslari goster` (kure) — **engelli** · bilgisayar yardımcısı — ✈ Uçuş verisi çekiliyor… / ⚠ tarayıcıdan erişilemiyor (CORS) — bilgisayar yardımcısı açıkken çalışır
- `ustumdeki ucaklar` (kure) — **engelli** · bilgisayar yardımcısı — ✈ Uçuş verisi çekiliyor… / ⚠ tarayıcıdan erişilemiyor (CORS) — bilgisayar yardımcısı açıkken çalışır
- `yakindaki ucaklar` (kure) — **engelli** · bilgisayar yardımcısı — ✈ Uçuş verisi çekiliyor… / ⚠ tarayıcıdan erişilemiyor (CORS) — bilgisayar yardımcısı açıkken çalışır
- `ucus haritasi` (kure) — **engelli** · bilgisayar yardımcısı — ✈ Uçuş verisi çekiliyor… / ⚠ tarayıcıdan erişilemiyor (CORS) — bilgisayar yardımcısı açıkken çalışır
- `3b dunya` (kure) — **engelli** · internet — 🌐 3B küre yükleniyor (MapLibre GL)… / ⚠ MapLibre GL indirilemedi (cdn.jsdelivr.net erişilemedi) — internet gerekli, ~1 MB
- `3d dunya` (kure) — **engelli** · internet — 🌐 3B küre yükleniyor (MapLibre GL)… / ⚠ MapLibre GL indirilemedi (cdn.jsdelivr.net erişilemedi) — internet gerekli, ~1 MB
- `3b kure` (kure) — **engelli** · internet — 🌐 3B küre yükleniyor (MapLibre GL)… / ⚠ MapLibre GL indirilemedi (cdn.jsdelivr.net erişilemedi) — internet gerekli, ~1 MB
- `uc boyutlu dunya` (kure) — **engelli** · internet — 🌐 3B küre yükleniyor (MapLibre GL)… / ⚠ MapLibre GL indirilemedi (cdn.jsdelivr.net erişilemedi) — internet gerekli, ~1 MB
- `mikrofon testi` (kurtarma) — **engelli** · mikrofon — 🎙 Mikrofon dinleniyor… / 🎙 Mikrofon açılamadı (açılamadı: NotFoundError) — adres çubuğundaki kilit → Mikrofon: İzin ver. / ⚡ Özelliklerim 
- `mikrofonum calisiyor mu` (kurtarma) — **engelli** · mikrofon — 🎙 Mikrofon dinleniyor… / 🎙 Mikrofon açılamadı (açılamadı: NotFoundError) — adres çubuğundaki kilit → Mikrofon: İzin ver.
- `beni duyuyor musun` (kurtarma) — **engelli** · mikrofon — 🎙 Mikrofon dinleniyor… / 🎙 Mikrofon açılamadı (açılamadı: NotFoundError) — adres çubuğundaki kilit → Mikrofon: İzin ver.
- `beni duyuyor` (kurtarma) — **engelli** · mikrofon — 🎙 Mikrofon dinleniyor… / 🎙 Mikrofon açılamadı (açılamadı: NotFoundError) — adres çubuğundaki kilit → Mikrofon: İzin ver.
- `mikrofonum calisiyor` (kurtarma) — **engelli** · mikrofon — 🎙 Mikrofon dinleniyor… / 🎙 Mikrofon açılamadı (açılamadı: NotFoundError) — adres çubuğundaki kilit → Mikrofon: İzin ver.
- `son hatalar` (kurtarma) — **engelli** — ✓ Kayıtta başarısız görev yok.
- `has altin` (markets) — **baglam_gerekli** · ilgili ekran açık olmalı — “has altin” kayıtlı bir markets komutu, ama şu an çalıştıracak açık bir markets ekranı yok — bu yüzden hiçbir şey yapmadım.
- `sol` (markets) — **engelli** · internet — 💱 sol canlı fiyatı alınıyor… / 💱 “sol” fiyatı şu an alınamadı (“sol” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `xrp` (markets) — **engelli** · internet — 💱 xrp canlı fiyatı alınıyor… / 💱 “xrp” fiyatı şu an alınamadı (“xrp” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `bnb` (markets) — **engelli** · internet — 💱 bnb canlı fiyatı alınıyor… / 💱 “bnb” fiyatı şu an alınamadı (“bnb” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `doge` (markets) — **engelli** · internet — 💱 doge canlı fiyatı alınıyor… / 💱 “doge” fiyatı şu an alınamadı (“doge” için veri bulunamadı (hisse verisi için bilgisayar y…). Bağlantı g
- `ada` (markets) — **engelli** · internet — 💱 ada canlı fiyatı alınıyor… / 💱 “ada” fiyatı şu an alınamadı (“ada” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `avax` (markets) — **engelli** · internet — 💱 avax canlı fiyatı alınıyor… / 💱 “avax” fiyatı şu an alınamadı (“avax” için veri bulunamadı (hisse verisi için bilgisayar y…). Bağlantı g
- `trx` (markets) — **engelli** · internet — 💱 trx canlı fiyatı alınıyor… / 💱 “trx” fiyatı şu an alınamadı (“trx” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `ton` (markets) — **engelli** · internet — 💱 ton canlı fiyatı alınıyor… / 💱 “ton” fiyatı şu an alınamadı (“ton” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `link` (markets) — **engelli** · internet — 💱 link canlı fiyatı alınıyor… / 💱 “link” fiyatı şu an alınamadı (“link” için veri bulunamadı (hisse verisi için bilgisayar y…). Bağlantı g
- `dot` (markets) — **engelli** · internet — 💱 dot canlı fiyatı alınıyor… / 💱 “dot” fiyatı şu an alınamadı (“dot” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `ltc` (markets) — **engelli** · internet — 💱 ltc canlı fiyatı alınıyor… / 💱 “ltc” fiyatı şu an alınamadı (“ltc” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `tam ekran yap` (medya) — **baglam_gerekli** · ilgili ekran açık olmalı — “tam ekran yap” kayıtlı bir medya komutu, ama şu an çalıştıracak açık bir medya ekranı yok — bu yüzden hiçbir şey yapmadım.
- `tam ekran` (medya) — **baglam_gerekli** · ilgili ekran açık olmalı — “tam ekran” kayıtlı bir medya komutu, ama şu an çalıştıracak açık bir medya ekranı yok — bu yüzden hiçbir şey yapmadım.
- `videoyu tam ekran yap` (medya) — **baglam_gerekli** · ilgili ekran açık olmalı — “videoyu tam ekran yap” kayıtlı bir medya komutu, ama şu an çalıştıracak açık bir medya ekranı yok — bu yüzden hiçbir şey yapmadım.
- `tam ekrana al` (medya) — **baglam_gerekli** · ilgili ekran açık olmalı — “tam ekran” kayıtlı bir medya komutu, ama şu an çalıştıracak açık bir medya ekranı yok — bu yüzden hiçbir şey yapmadım.
- `asagi indir` (medya) — **baglam_gerekli** · ilgili ekran açık olmalı — “asagi indir” kayıtlı bir medya komutu, ama şu an çalıştıracak açık bir medya ekranı yok — bu yüzden hiçbir şey yapmadım.
- `asagi kaydir` (medya) — **engelli** — 🌐 … / ⚠ Sekme/kaydırma kontrolü bilgisayardaki tarayıcı için (SATÜRN yardımcısı çalışırken). Telefonda başka bir uygulamanın sekmelerini we
- `yukari kaydir` (medya) — **engelli** — 🌐 … / ⚠ Sekme/kaydırma kontrolü bilgisayardaki tarayıcı için (SATÜRN yardımcısı çalışırken). Telefonda başka bir uygulamanın sekmelerini we
- `en uste cik` (medya) — **baglam_gerekli** · ilgili ekran açık olmalı — “en uste cik” kayıtlı bir medya komutu, ama şu an çalıştıracak açık bir medya ekranı yok — bu yüzden hiçbir şey yapmadım.
- `ilkini oynat` (medya) — **engelli** · internet — 🎵 Parça bulunuyor, ön ekranda çalınıyor… / ⚠ YouTube araması şu an yanıt vermedi (internet ya da arama geçitleri). Gerçek YouTube uygulamas
- `sonucu duzelt` (metabilis) — **engelli** — ✏️ Son cevabımı yeniden denetleyip düzeltiyorum… / ⚠ Düzeltilecek bir önceki cevap yok.
- `cevabini duzelt` (metabilis) — **engelli** — ✏️ Son cevabımı yeniden denetleyip düzeltiyorum… / ⚠ Düzeltilecek bir önceki cevap yok.
- `hatani duzelt` (metabilis) — **engelli** — ✏️ Son cevabımı yeniden denetleyip düzeltiyorum… / ⚠ Düzeltilecek bir önceki cevap yok.
- `cevabi duzelt` (metabilis) — **engelli** — ✏️ Son cevabımı yeniden denetleyip düzeltiyorum… / ⚠ Düzeltilecek bir önceki cevap yok.
- `araci kur` (omega) — **engelli** — 🧬 Kurulum için son test… / ⚠ Kurulacak araç yok.
- `aracı kur` (omega) — **engelli** — 🧬 Kurulum için son test… / ⚠ Kurulacak araç yok.
- `son surume gec` (omega) — **sayfa_yenilendi** · komut sayfayı yeniledi (taklitte sonucu ölçülemedi) — (boş)
- `performans analizi` (omega) — **sayfa_yenilendi** · komut sayfayı yeniledi (taklitte sonucu ölçülemedi) — (boş)
- `performans raporu` (omega) — **engelli** — 📊 ÖLÇÜLEN PERFORMANSIM (uydurma yok — yalnız kayıtlı veri)
- `basari oranin` (omega) — **engelli** — 📊 ÖLÇÜLEN PERFORMANSIM (uydurma yok — yalnız kayıtlı veri)
- `emin misin` (omega) — **engelli** — 🧭 Son cevabımı üstbiliş motoruyla değerlendiriyorum… / ⚠ Değerlendirecek bir önceki cevap yok.
- `ne kadar eminsin` (omega) — **engelli** — 🧭 Son cevabımı üstbiliş motoruyla değerlendiriyorum… / ⚠ Değerlendirecek bir önceki cevap yok.
- `bu cevaba ne kadar guveniyorsun` (omega) — **engelli** — 🧭 Son cevabımı üstbiliş motoruyla değerlendiriyorum… / ⚠ Değerlendirecek bir önceki cevap yok.
- `guven olc` (omega) — **engelli** — 🧭 Son cevabımı üstbiliş motoruyla değerlendiriyorum… / ⚠ Değerlendirecek bir önceki cevap yok.
- `guvenini olc` (omega) — **engelli** — 🧭 Son cevabımı üstbiliş motoruyla değerlendiriyorum… / ⚠ Değerlendirecek bir önceki cevap yok.
- `model durumu` (omega) — **engelli** · API anahtarı, internet — 🧠 ÇOKLU MODEL BEYNİ — 2 sağlayıcı açık
- `modeller` (omega) — **engelli** · API anahtarı, internet — 🧠 ÇOKLU MODEL BEYNİ — 2 sağlayıcı açık
- `hangi modeller` (omega) — **engelli** · API anahtarı, internet — 🧠 ÇOKLU MODEL BEYNİ — 2 sağlayıcı açık
- `hangi model` (omega) — **engelli** · API anahtarı, internet — 🧠 ÇOKLU MODEL BEYNİ — 2 sağlayıcı açık
- `coklu model` (omega) — **engelli** · API anahtarı, internet — 🧠 ÇOKLU MODEL BEYNİ — 2 sağlayıcı açık
- `beyin durumu` (omega) — **engelli** · API anahtarı, internet — 🧠 ÇOKLU MODEL BEYNİ — 2 sağlayıcı açık
- `modellerin` (omega) — **engelli** · API anahtarı, internet — 🧠 ÇOKLU MODEL BEYNİ — 2 sağlayıcı açık
- `jarvis dikteyi kapat` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikteyi kapat” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım. / ⚡ Özellikle
- `jarvis dikteyi bitir` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikteyi bitir” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `jarvis dikteyi durdur` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikteyi durdur” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `jarvis dikte modunu kapat` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikte modunu kapat” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `jarvis dikte modunu bitir` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikte modunu bitir” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `jarvis dikte modunu durdur` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikte modunu durdur” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `jarvis dikte kapat` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikte kapat” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `jarvis dikte bitir` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikte bitir” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `jarvis dikte durdur` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “jarvis dikte durdur” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikteyi kapat` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikteyi kapat” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikteyi bitir` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikteyi bitir” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikteyi durdur` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikteyi durdur” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikte modunu kapat` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikte modunu kapat” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikte modunu bitir` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikte modunu bitir” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikte modunu durdur` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikte modunu durdur” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikte kapat` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikte kapat” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikte bitir` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikte bitir” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `dikte durdur` (pro) — **baglam_gerekli** · ilgili ekran açık olmalı — “dikte durdur” kayıtlı bir pro komutu, ama şu an çalıştıracak açık bir pro ekranı yok — bu yüzden hiçbir şey yapmadım.
- `oneriler` (proaktif) — **yalniz_yukleniyor_goruldu** — 🔎 Verilerini tarıyorum…
- `oneri` (proaktif) — **yalniz_yukleniyor_goruldu** — 🔎 Verilerini tarıyorum…
- `neyi kaciriyorum` (proaktif) — **yalniz_yukleniyor_goruldu** — 🔎 Verilerini tarıyorum…
- `bugun ne yapmaliyim` (proaktif) — **yalniz_yukleniyor_goruldu** — 🔎 Verilerini tarıyorum…
- `eksik ne var` (proaktif) — **yalniz_yukleniyor_goruldu** — 🔎 Verilerini tarıyorum…
- `sabah karti` (proaktif) — **yalniz_yukleniyor_goruldu** — ☀ Sabah kartı hazırlanıyor…
- `baglami ice al` (refleks) — **yalniz_yukleniyor_goruldu** — 🛸 Bağlam paketi dosyasını seç…
- `baglam paketi yukle` (refleks) — **yalniz_yukleniyor_goruldu** — 🛸 Bağlam paketi dosyasını seç…
- `teleport al` (refleks) — **yalniz_yukleniyor_goruldu** — 🛸 Bağlam paketi dosyasını seç…
- `derin sistem taramasi` (tamtarama) — **engelli** — 🔬 Tam sistem taraması başladı (68 test paketi, ~1-2 dakika)… / ⚠ Tarama zaten sürüyor
- `tum testleri calistir` (tamtarama) — **engelli** — 🔬 Tam sistem taraması başladı (68 test paketi, ~1-2 dakika)… / ⚠ Tarama zaten sürüyor
- `hatalari bul ve ayikla` (tamtarama) — **engelli** — 🔬 Tam sistem taraması başladı (68 test paketi, ~1-2 dakika)… / ⚠ Tarama zaten sürüyor
- `sistemi tara ve aktif et` (tamtarama) — **engelli** — 🔬 Tam sistem taraması başladı (68 test paketi, ~1-2 dakika) — ardından sistem aktif edilecek… / ⚠ Tarama zaten sürüyor
- `tara ve aktif et` (tamtarama) — **engelli** — 🔬 Tam sistem taraması başladı (68 test paketi, ~1-2 dakika) — ardından sistem aktif edilecek… / ⚠ Tarama zaten sürüyor
- `tum sistemi tara ve aktif et` (tamtarama) — **engelli** — 🔬 Tam sistem taraması başladı (68 test paketi, ~1-2 dakika) — ardından sistem aktif edilecek… / ⚠ Tarama zaten sürüyor
- `selfie cek` (eylem) — **engelli** · kamera — 📸 Selfie çekiliyor… / ⚠ Bu cihazda istenen kamera bulunamadı. / ⚡ Özelliklerim hazır (ilk açılışta bir kez):
- `on kamerayla fotograf cek` (eylem) — **engelli** · kamera — 📸 Selfie çekiliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `fotografimi cek` (eylem) — **engelli** · kamera — 📸 Selfie çekiliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `on kamerayi ac ve fotograf cek` (eylem) — **engelli** · kamera — 📸 Selfie çekiliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `on kamera ac ve fotograf cek` (eylem) — **engelli** · kamera — 📸 Selfie çekiliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamera goruntusundeki nesneyi analiz et` (eylem) — **engelli** · kamera — 🔍 Görüntü analiz ediliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kameradaki nesneyi analiz et` (eylem) — **engelli** · kamera — 🔍 Görüntü analiz ediliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `nesneyi analiz et` (eylem) — **engelli** · kamera — 🔍 Görüntü analiz ediliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `goruntuyu analiz et` (eylem) — **engelli** · kamera — 🔍 Görüntü analiz ediliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `bunu analiz et` (eylem) — **engelli** · kamera — 🔍 Görüntü analiz ediliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kameradakini analiz et` (eylem) — **engelli** · kamera — 🔍 Görüntü analiz ediliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `bu nesne ne` (eylem) — **engelli** · kamera — 🔍 Görüntü analiz ediliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `bu ne` (eylem) — **engelli** · kamera — 👁 Bakıyorum… / Kamera açılamadı: Requested device not found
- `bu nedir` (eylem) — **engelli** · kamera — 👁 Bakıyorum… / Kamera açılamadı: Requested device not found
- `kamerada ne goruyorsun` (eylem) — **engelli** · kamera — 🔍 Görüntü analiz ediliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamerayi degistir` (eylem) — **engelli** · kamera — 🔄 Kamera değiştiriliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamerayi cevir` (eylem) — **engelli** · kamera — 🔄 Kamera değiştiriliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `diger kamera` (eylem) — **engelli** · kamera — 🔄 Kamera değiştiriliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamera degistir` (eylem) — **engelli** · kamera — 🔄 Kamera değiştiriliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `diger kameraya gec` (eylem) — **engelli** · kamera — 🔄 Kamera değiştiriliyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `genis aci kamerayi ac` (eylem) — **engelli** · kamera — 📷 Geniş açı kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `genis aci kamera ac` (eylem) — **engelli** · kamera — 📷 Geniş açı kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `ultra genis aci kamerayi ac` (eylem) — **engelli** · kamera — 📷 Geniş açı kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `ultra genis aci kamera ac` (eylem) — **engelli** · kamera — 📷 Geniş açı kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `ultra genis kamerayi ac` (eylem) — **engelli** · kamera — 📷 Geniş açı kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `ultra genis kamera ac` (eylem) — **engelli** · kamera — 📷 Geniş açı kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `0 5 kamerayi ac` (eylem) — **engelli** · kamera — 📷 Geniş açı kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `0 5 kamera ac` (eylem) — **engelli** · kamera — 📷 Geniş açı kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `telefoto kamerayi ac` (eylem) — **engelli** · kamera — 📷 Telefoto kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `telefoto kamera ac` (eylem) — **engelli** · kamera — 📷 Telefoto kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `yakinlastirma kamerasini ac` (eylem) — **engelli** · kamera — 📷 Telefoto kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `yakinlastirma kamerasi ac` (eylem) — **engelli** · kamera — 📷 Telefoto kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `zoom kamerayi ac` (eylem) — **engelli** · kamera — 📷 Telefoto kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `zoom kamera ac` (eylem) — **engelli** · kamera — 📷 Telefoto kamera aranıyor… / ⚠ Bu cihazda istenen kamera bulunamadı.
- `kamera kapat` (eylem) — **baglam_gerekli** · kamera, ilgili ekran açık olmalı — “kamerayı durdur” kayıtlı bir eylem komutu, ama şu an çalıştıracak açık bir eylem ekranı yok — bu yüzden hiçbir şey yapmadım.
- `kamerayi durdur` (eylem) — **baglam_gerekli** · kamera, ilgili ekran açık olmalı — “kamerayı durdur” kayıtlı bir eylem komutu, ama şu an çalıştıracak açık bir eylem ekranı yok — bu yüzden hiçbir şey yapmadım.
- `beni haritada goster` (eylem) — **engelli** · konum — 🗺 Konumun alınıyor… / ⚠ Konum izni verilmedi (tarayıcı/telefon ayarlarından SATÜRN’e konum izni ver).
- `gelir` (features) — **kisa_kelime_sohbete** · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz) — Sohbet cevabı.
- `gider` (features) — **kisa_kelime_sohbete** · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz) — Sohbet cevabı.
- `usdt fiyati` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `usdt kac` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `usdt kac dolar` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `usdt` (finans) — **engelli** · internet — 💱 usdt canlı fiyatı alınıyor… / 💱 “usdt” fiyatı şu an alınamadı (“usdt” için veri bulunamadı (hisse verisi için bilgisayar y…). Bağlantı g
- `tether fiyati` (finans) — **engelli** · internet — 💱 tether canlı fiyatı alınıyor… / 💱 “tether” fiyatı şu an alınamadı (“tether” için veri bulunamadı (hisse verisi için bilgisayar…). Bağlan
- `tether kac` (finans) — **engelli** · internet — 💱 tether canlı fiyatı alınıyor… / 💱 “tether” fiyatı şu an alınamadı (“tether” için veri bulunamadı (hisse verisi için bilgisayar…). Bağlan
- `tether ne kadar` (finans) — **engelli** · internet — 💱 tether canlı fiyatı alınıyor… / 💱 “tether” fiyatı şu an alınamadı (“tether” için veri bulunamadı (hisse verisi için bilgisayar…). Bağlan
- `tether kac tl` (finans) — **engelli** · internet — 💱 tether canlı fiyatı alınıyor… / 💱 “tether” fiyatı şu an alınamadı (“tether” için veri bulunamadı (hisse verisi için bilgisayar…). Bağlan
- `tether kac dolar` (finans) — **engelli** · internet — 💱 tether canlı fiyatı alınıyor… / 💱 “tether” fiyatı şu an alınamadı (“tether” için veri bulunamadı (hisse verisi için bilgisayar…). Bağlan
- `tether` (finans) — **engelli** · internet — 💱 tether canlı fiyatı alınıyor… / 💱 “tether” fiyatı şu an alınamadı (“tether” için veri bulunamadı (hisse verisi için bilgisayar…). Bağlan
- `btc fiyati` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `btc kac` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `btc ne kadar` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `btc kac tl` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `btc kac dolar` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `btc` (finans) — **engelli** · internet — 💱 btc canlı fiyatı alınıyor… / 💱 “btc” fiyatı şu an alınamadı (“btc” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `bitcoin fiyati` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `bitcoin kac` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `bitcoin kac dolar` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `eth fiyati` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `eth kac` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `eth ne kadar` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `eth` (finans) — **engelli** · internet — 💱 eth canlı fiyatı alınıyor… / 💱 “eth” fiyatı şu an alınamadı (“eth” için veri bulunamadı (hisse verisi için bilgisayar ya…). Bağlantı gel
- `ethereum fiyati` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `ethereum kac` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `ethereum ne kadar` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `ethereum kac dolar` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `ethereum` (finans) — **engelli** · internet — 💱 ethereum canlı fiyatı alınıyor… / 💱 “ethereum” fiyatı şu an alınamadı (“ethereum” için veri bulunamadı (hisse verisi için bilgisay…). Ba
- `sol fiyati` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `sol kac` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `sol ne kadar` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `sol kac tl` (finans) — **yalniz_yukleniyor_goruldu** — Bakıyorum…
- `iss ne zaman gececek` (gokyuzu) — **engelli** · internet — 🛰 TLE alınıyor, geçişler hesaplanıyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+es
- `iss gecisleri` (gokyuzu) — **engelli** · internet — 🛰 TLE alınıyor, geçişler hesaplanıyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+es
- `uzay istasyonu ne zaman gececek` (gokyuzu) — **engelli** · internet — 🛰 TLE alınıyor, geçişler hesaplanıyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+es
- `uydu gecisleri` (gokyuzu) — **engelli** · internet — 🛰 TLE alınıyor, geçişler hesaplanıyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+es
- `iss gorunur mu` (gokyuzu) — **engelli** · internet — 🛰 TLE alınıyor, geçişler hesaplanıyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+es
- `iss nerede` (gokyuzu) — **engelli** · internet — 🛰 Hesaplanıyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+esm (bağlantı sorunu: cdn
- `uzay istasyonu nerede` (gokyuzu) — **engelli** · internet — 🛰 Hesaplanıyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+esm (bağlantı sorunu: cdn
- `iss simdi nerede` (gokyuzu) — **engelli** · internet — 🛰 Hesaplanıyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/satellite.js@5.0.0/+esm (bağlantı sorunu: cdn
- `gunes aktivitesi` (gokyuzu) — **engelli** · internet — ☀ NOAA verisi alınıyor… / ⚠ NOAA SWPC verisine ulaşılamadı.
- `gunes patlamasi var mi` (gokyuzu) — **engelli** · internet — ☀ NOAA verisi alınıyor… / ⚠ NOAA SWPC verisine ulaşılamadı.
- `gunes patlamalari` (gokyuzu) — **engelli** · internet — ☀ NOAA verisi alınıyor… / ⚠ NOAA SWPC verisine ulaşılamadı.
- `gunes etkinligi` (gokyuzu) — **engelli** · internet — ☀ NOAA verisi alınıyor… / ⚠ NOAA SWPC verisine ulaşılamadı.
- `gozlem konumumu guncelle` (gokyuzu) — **engelli** · konum — 📍 Konum alınıyor… / ⚠ User denied Geolocation
- `konumumu gokyuzu icin kullan` (gokyuzu) — **engelli** · konum — 📍 Konum alınıyor… / ⚠ User denied Geolocation
- `buradan` (harita) — **baglam_gerekli** · ilgili ekran açık olmalı — “buradan” kayıtlı bir harita komutu, ama şu an çalıştıracak açık bir harita ekranı yok — bu yüzden hiçbir şey yapmadım.
- `hareket aktarimi ac` (holoprism) — **engelli** · internet — 🦵 Poz modeli yükleniyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/visi
- `hareket aktarimi` (holoprism) — **engelli** · internet — 🦵 Poz modeli yükleniyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/visi
- `hareketimi modele aktar ac` (holoprism) — **engelli** · internet — 🦵 Poz modeli yükleniyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/visi
- `hareketimi modele aktar` (holoprism) — **engelli** · internet — 🦵 Poz modeli yükleniyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/visi
- `hareketimi aktar ac` (holoprism) — **engelli** · internet — 🦵 Poz modeli yükleniyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/visi
- `hareketimi aktar` (holoprism) — **engelli** · internet — 🦵 Poz modeli yükleniyor… / ⚠ Failed to fetch dynamically imported module: https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/visi
- `temsilci` (ikiz) — **yalniz_yukleniyor_goruldu** — 🧬 TEMSİLCİ VE BAŞARI MOTORU
- `temsilci ve basari` (ikiz) — **yalniz_yukleniyor_goruldu** — 🧬 TEMSİLCİ VE BAŞARI MOTORU
- `cihaz hazirlik raporu` (desk) — **denetim_bekliyor** — (boş)
- `sabah kontrol listesi` (desk) — **denetim_bekliyor** — (boş)
- `yerel hata ozeti` (desk) — **denetim_bekliyor** — (boş)
- `piyasa veri kontrolu` (desk) — **denetim_bekliyor** — (boş)
- `calisma masasini ac` (desk) — **denetim_bekliyor** — (boş)
- `kontrol listesini iptal et` (desk) — **denetim_bekliyor** — (boş)
- `yarim kalan kontrolleri surdur` (desk) — **denetim_bekliyor** — (boş)
- `bugunku planimi oku` (pusula) — **denetim_bekliyor** — (boş)
- `yarinki gorevlerimi listele` (pusula) — **denetim_bekliyor** — (boş)
- `gunluk hata raporu` (desk) — **denetim_bekliyor** — (boş)
- `denetim panelini ac` (desk) — **denetim_bekliyor** — (boş)
- `performans ozetini goster` (desk) — **denetim_bekliyor** — (boş)
- `hangi kontroller kaldi` (desk) — **denetim_bekliyor** — (boş)
- `sistem hatalarini ara` (desk) — **denetim_bekliyor** — (boş)
- `son islemi iptal et` (pusula) — **denetim_bekliyor** — (boş)
- `mikrofon ve izinleri kontrol et` (desk) — **denetim_bekliyor** — (boş)
- `matrix modunu aç` (arkaplan) — **denetim_bekliyor** — (boş)
- `matrix modunu kapat` (arkaplan) — **denetim_bekliyor** — (boş)
- `yayın radarını aç` (kesif573) — **denetim_bekliyor** — (boş)

## Bütün söyleyişler (modüle göre) — gerçek cihaz: hepsi doğrulanmadı

### aegis (30)

- ⛔ engelli — `acil guvenlik` · kamera, mikrofon
- ⛔ engelli — `guvenlik kilidi` · kamera, mikrofon
- ⛔ engelli — `panik` · kamera, mikrofon
- ⛔ engelli — `beni koru` · kamera, mikrofon
- ✓ taklitte geçti — `aegis testi`
- ✓ taklitte geçti — `bagisiklik motoru testi`
- ✓ taklitte geçti — `aegis durumu`
- ✓ taklitte geçti — `aegis`
- ✓ taklitte geçti — `sistem sagligi`
- ✓ taklitte geçti — `saglik skoru`
- ✓ taklitte geçti — `guvenlik acigi taramasi`
- ✓ taklitte geçti — `guvenlik aciklari`
- ✓ taklitte geçti — `guvenlik acigi var mi`
- ✓ taklitte geçti — `zayifliklarim`
- ✓ taklitte geçti — `anomali`
- ✓ taklitte geçti — `anomali var mi`
- ✓ taklitte geçti — `anormallik`
- ✓ taklitte geçti — `veri butunlugu`
- ✓ taklitte geçti — `verilerim saglam mi`
- ✓ taklitte geçti — `butunluk kontrolu`
- ✓ taklitte geçti — `api denetimi`
- ✓ taklitte geçti — `baglantilar saglam mi`
- ✓ taklitte geçti — `servis denetimi`
- ✓ taklitte geçti — `ajan yetki denetimi`
- ✓ taklitte geçti — `ajan yetkileri`
- ✓ taklitte geçti — `yetki denetimi`
- ✓ taklitte geçti — `acil guvenligi kaldir`
- ✓ taklitte geçti — `panigi kaldir`
- ✓ taklitte geçti — `guvenlik kilidini kaldir`
- ✓ taklitte geçti — `otomatik kilidi kapat`

### akil (11)

- ✓ taklitte geçti — `simdi ne yapayim`
- ✓ taklitte geçti — `simdi ne yapmaliyim`
- ✓ taklitte geçti — `ne yapmaliyim`
- ✓ taklitte geçti — `oncelikler`
- ✓ taklitte geçti — `bugun neye oncelik vereyim`
- ✓ taklitte geçti — `siradaki is ne`
- ✓ taklitte geçti — `gider analizi`
- ✓ taklitte geçti — `masraflar`
- ✓ taklitte geçti — `giderlerim`
- ✓ taklitte geçti — `para nereye gidiyor`
- ✓ taklitte geçti — `harcama analizi`

### algi (53)

- ⛔ engelli — `kamerayla bak` · kamera
- ⛔ engelli — `canli kamera` · kamera
- ⛔ engelli — `nesne tani` · kamera
- ⛔ engelli — `nesneleri tani` · kamera
- ⛔ engelli — `etrafima bak` · kamera
- ⛔ engelli — `ne goruyorsun` · kamera
- ✓ taklitte geçti — `kamerada ne var`
- ✓ taklitte geçti — `odayi tara`
- ✓ taklitte geçti — `ortami tara`
- ✓ taklitte geçti — `odanin modelini cikar`
- ✓ taklitte geçti — `cevremi tara`
- ✓ taklitte geçti — `odanin haritasini cikar`
- ✓ taklitte geçti — `ortam modeli`
- ✓ taklitte geçti — `oda modeli`
- ✓ taklitte geçti — `odayi goster`
- ✓ taklitte geçti — `ortam haritasi`
- ✓ taklitte geçti — `oda haritasi`
- ✓ taklitte geçti — `ortami dinle`
- ⛔ engelli — `cevreyi dinle`
- ⛔ engelli — `ne duyuyorsun`
- ⛔ engelli — `ortamda hangi sesler var`
- ⛔ engelli — `sesleri tani`
- ✓ taklitte geçti — `ses bekcisini kapat`
- ✓ taklitte geçti — `ses bekcisini durdur`
- ✓ taklitte geçti — `ses bekcisi kapat`
- ✓ taklitte geçti — `ses bekcisi durdur`
- ⛔ engelli — `ses tonumu olc` · mikrofon
- ⛔ engelli — `ses tonumu degerlendir` · mikrofon
- ⛔ engelli — `ses tonumu analiz et` · mikrofon
- ⛔ engelli — `sesimden duygu` · mikrofon
- ⛔ engelli — `sesim nasil` · mikrofon
- ⛔ engelli — `ses tonu` · mikrofon
- ◐ yalnız yükleniyor görüldü — `sensorler`
- ◐ yalnız yükleniyor görüldü — `sensorleri oku`
- ✓ taklitte geçti — `sensor durumu`
- ◐ yalnız yükleniyor görüldü — `sensorleri degerlendir`
- ✓ taklitte geçti — `sensor izni`
- ✓ taklitte geçti — `pusula izni`
- ◐ yalnız yükleniyor görüldü — `hareket izni`
- ✓ taklitte geçti — `yuzumu kaydet`
- ✓ taklitte geçti — `yuz kaydi olustur`
- ✓ taklitte geçti — `yuzumu tanit`
- ⛔ engelli — `yuzumu dogrula` · kamera
- ⛔ engelli — `yuz dogrula` · kamera
- ⛔ engelli — `yuz dogrulama` · kamera
- ✓ taklitte geçti — `beni tani`
- ✓ taklitte geçti — `yuz kaydimi sil`
- ✓ taklitte geçti — `yuz imzami sil`
- ✓ taklitte geçti — `yuzumu unut`
- ✓ taklitte geçti — `algilama testi`
- ✓ taklitte geçti — `algilama durumu`
- ✓ taklitte geçti — `sensor testi`
- ✓ taklitte geçti — `algi testi`

### anatomi3d (56)

- ✓ taklitte geçti — `anatomiyi kapat`
- ✓ taklitte geçti — `anatomi kapat`
- ✓ taklitte geçti — `prismi kapat`
- ✓ taklitte geçti — `prism kapat`
- ✓ taklitte geçti — `el kontrolunu kapat`
- ◇ ekran açık olmalı — `el takibini kapat` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `el kontrolu kapat`
- ◇ ekran açık olmalı — `el takibi kapat` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `hepsini goster` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `tumunu goster` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `butun katmanlari goster` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `birlestir` · ilgili ekran açık olmalı
- · kısa kelime (sohbete) — `topla` · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz)
- ✓ taklitte geçti — `geri birlestir`
- ✓ taklitte geçti — `yeniden birlestir`
- ◇ ekran açık olmalı — `sifirla` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `gorunumu sifirla`
- ◇ ekran açık olmalı — `basa don` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `buyut`
- ◇ ekran açık olmalı — `yakinlastir` · ilgili ekran açık olmalı
- · kısa kelime (sohbete) — `zoom` · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz)
- ✓ taklitte geçti — `kucult`
- ◇ ekran açık olmalı — `uzaklastir` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `parca modu ac`
- ✓ taklitte geçti — `parca modu`
- ✓ taklitte geçti — `izole et`
- ◇ ekran açık olmalı — `yalniz secileni goster` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `sadece bunu goster` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `bunu izole et` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `isaretleri temizle` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `temizle` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `anatomiye don` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `modele don` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `kamera arka planini ac`
- ◇ ekran açık olmalı — `kamera arka planini kapat` · kamera, ilgili ekran açık olmalı
- ✓ taklitte geçti — `kamera arka plani ac`
- ◇ ekran açık olmalı — `kamera arka plani kapat` · kamera, ilgili ekran açık olmalı
- ✓ taklitte geçti — `kamera arka plan ac`
- ◇ ekran açık olmalı — `kamera arka plan kapat` · kamera, ilgili ekran açık olmalı
- ✓ taklitte geçti — `anatomi komutlari`
- ✓ taklitte geçti — `prism komutlari`
- ✓ taklitte geçti — `anatomi yardim`
- ✓ taklitte geçti — `anatomi testi`
- ✓ taklitte geçti — `prism testi`
- ✓ taklitte geçti — `anatomi olcumleri`
- ✓ taklitte geçti — `anatomi performansi`
- ✓ taklitte geçti — `prism olcumleri`
- ✓ taklitte geçti — `anatomi fps`
- ✓ taklitte geçti — `anatomi dogrulugu`
- ✓ taklitte geçti — `anatomi dogruluk raporu`
- ✓ taklitte geçti — `anatomik dogruluk`
- ⛔ engelli — `el kalibrasyonu` · kamera
- ⛔ engelli — `eli kalibre et` · kamera
- ⛔ engelli — `el kalibre` · kamera
- ✓ taklitte geçti — `harita el kontrolunu kapat`
- ✓ taklitte geçti — `harita el kontrolu kapat`

### anlam (6)

- ✓ taklitte geçti — `anlam yonlendirici testi`
- ✓ taklitte geçti — `anlam testi`
- ✓ taklitte geçti — `anlam yonlendirici durumu`
- ✓ taklitte geçti — `ogrenilen komutlar`
- ✓ taklitte geçti — `ogrenilenleri sifirla`
- ✓ taklitte geçti — `ogrenilen komutlari sil`

### app (44)

- ✓ taklitte geçti — `jarvis kısa cevap ver`
- ✓ taklitte geçti — `jarvis kısa yanıt ver`
- ✓ taklitte geçti — `jarvis kısa konuş`
- ✓ taklitte geçti — `jarvis kısa tut`
- ✓ taklitte geçti — `kısa cevap ver`
- ✓ taklitte geçti — `kısa yanıt ver`
- ✓ taklitte geçti — `kısa konuş`
- ✓ taklitte geçti — `kısa tut`
- ✓ taklitte geçti — `jarvis detaylı anlat`
- ✓ taklitte geçti — `jarvis detaylı cevap ver`
- ✓ taklitte geçti — `jarvis detaylı yanıt ver`
- ✓ taklitte geçti — `jarvis ayrıntılı anlat`
- ✓ taklitte geçti — `jarvis ayrıntılı cevap ver`
- ✓ taklitte geçti — `jarvis ayrıntılı yanıt ver`
- ✓ taklitte geçti — `jarvis uzun anlat`
- ✓ taklitte geçti — `jarvis uzun cevap ver`
- ✓ taklitte geçti — `jarvis uzun yanıt ver`
- ✓ taklitte geçti — `detaylı anlat`
- ✓ taklitte geçti — `detaylı cevap ver`
- ✓ taklitte geçti — `detaylı yanıt ver`
- ✓ taklitte geçti — `ayrıntılı anlat`
- ✓ taklitte geçti — `ayrıntılı cevap ver`
- ✓ taklitte geçti — `ayrıntılı yanıt ver`
- ✓ taklitte geçti — `uzun anlat`
- ✓ taklitte geçti — `uzun cevap ver`
- ✓ taklitte geçti — `uzun yanıt ver`
- ✓ taklitte geçti — `jarvis acil dur`
- ✓ taklitte geçti — `jarvis her şeyi durdur`
- ✓ taklitte geçti — `acil dur`
- ✓ taklitte geçti — `her şeyi durdur`
- ✓ taklitte geçti — `jarvis daha yavaş konuş`
- ✓ taklitte geçti — `jarvis yavaş konuş`
- ✓ taklitte geçti — `daha yavaş konuş`
- ✓ taklitte geçti — `yavaş konuş`
- ✓ taklitte geçti — `jarvis normal hızda konuş`
- ✓ taklitte geçti — `normal hızda konuş`
- ✓ taklitte geçti — `jarvis daha hızlı konuş`
- ✓ taklitte geçti — `jarvis hızlı konuş`
- ✓ taklitte geçti — `daha hızlı konuş`
- ✓ taklitte geçti — `hızlı konuş`
- ✓ taklitte geçti — `jarvis sesli yanıtı kapat`
- ✓ taklitte geçti — `sesli yanıtı kapat`
- ✓ taklitte geçti — `jarvis sesli yanıtı aç`
- ✓ taklitte geçti — `sesli yanıtı aç`

### arkaplan (2)

- denetim_bekliyor — `matrix modunu aç`
- denetim_bekliyor — `matrix modunu kapat`

### bagisiklik (29)

- ✓ taklitte geçti — `guvenlik testi`
- ✓ taklitte geçti — `bagisiklik testi`
- ✓ taklitte geçti — `guvenlik taramasi`
- ✓ taklitte geçti — `guvenlik taramasi yap`
- ✓ taklitte geçti — `saldiri var mi`
- ✓ taklitte geçti — `hacklendim mi`
- ✓ taklitte geçti — `guvende miyim`
- ✓ taklitte geçti — `guvenlik durumu`
- ✓ taklitte geçti — `ag hareketleri`
- ✓ taklitte geçti — `ag trafigi`
- ✓ taklitte geçti — `hangi adreslere baglaniyorsun`
- ✓ taklitte geçti — `supheli ag hareketi`
- ⛔ engelli — `bilgisayar guvenlik taramasi` · bilgisayar yardımcısı, internet
- ⛔ engelli — `bilgisayari tara` · bilgisayar yardımcısı, internet
- ⛔ engelli — `bilgisayar guvenligi` · bilgisayar yardımcısı, internet
- ⛔ engelli — `bilgisayar ag baglantilarini tara` · bilgisayar yardımcısı, internet
- ⛔ engelli — `bilgisayarin ag baglantilari` · bilgisayar yardımcısı, internet
- ⛔ engelli — `bilgisayarda supheli baglanti var mi` · bilgisayar yardımcısı, internet
- ✓ taklitte geçti — `defender taramasi`
- ✓ taklitte geçti — `virus taramasi`
- ✓ taklitte geçti — `bilgisayarda virus tara`
- ✓ taklitte geçti — `anahtarlari sohbetten temizle`
- ✓ taklitte geçti — `anahtarlari gizle`
- ✓ taklitte geçti — `kasa durumu`
- ✓ taklitte geçti — `anahtar kasasi`
- ✓ taklitte geçti — `anahtarlar sifreli mi`
- ✓ taklitte geçti — `dosya tara`
- ✓ taklitte geçti — `dosyayi tara`
- ✓ taklitte geçti — `virus var mi bu dosyada`

### bakim (31)

- ✓ taklitte geçti — `tekrar`
- ✓ taklitte geçti — `tekrarla`
- ✓ taklitte geçti — `bir daha`
- ✓ taklitte geçti — `yine`
- ✓ taklitte geçti — `aynisi`
- ✓ taklitte geçti — `aynisini yap`
- ✓ taklitte geçti — `ayni seyi yap`
- ✓ taklitte geçti — `bakim merkezi`
- ✓ taklitte geçti — `bakim paneli`
- ✓ taklitte geçti — `bakim ve onarim`
- ✓ taklitte geçti — `bakim ve dayaniklilik`
- ✓ taklitte geçti — `dayaniklilik merkezi`
- ✓ taklitte geçti — `bakim testi`
- ✓ taklitte geçti — `dayaniklilik testi`
- ✓ taklitte geçti — `bakim gunlugu`
- ✓ taklitte geçti — `bakim raporu`
- ✓ taklitte geçti — `bakim kayitlari`
- ✓ taklitte geçti — `evrimi geri al`
- ✓ taklitte geçti — `evrimsel optimizasyonu geri al`
- ✓ taklitte geçti — `hepsini kurtar`
- ✓ taklitte geçti — `her seyi kurtar`
- ✓ taklitte geçti — `is yukunu otomatik coz`
- ✓ taklitte geçti — `is yukumu otomatik coz`
- ✓ taklitte geçti — `beceri agini genislet`
- ✓ taklitte geçti — `sessiz bakimi kapat`
- ✓ taklitte geçti — `sessiz bakimi durdur`
- ✓ taklitte geçti — `sessiz bakimi ac`
- ✓ taklitte geçti — `sessiz bakimi baslat`
- ✓ taklitte geçti — `yenilenmeyi geri al`
- ✓ taklitte geçti — `yenilemeyi geri al`
- ✓ taklitte geçti — `model degisikligini geri al`

### beden (19)

- ✓ taklitte geçti — `beden analizi`
- ✓ taklitte geçti — `beden zekasi`
- ✓ taklitte geçti — `otomatik durus analizi`
- ✓ taklitte geçti — `otomatik postur analizi`
- ✓ taklitte geçti — `kamerayla durus analizi`
- ✓ taklitte geçti — `vucut analizi`
- ✓ taklitte geçti — `canli eklem acisi`
- ✓ taklitte geçti — `kamerayla eklem acisi`
- ✓ taklitte geçti — `egzersiz kocu`
- ✓ taklitte geçti — `squat kocu`
- ✓ taklitte geçti — `omuz kocu`
- ✓ taklitte geçti — `kamerayla denge testi`
- ✓ taklitte geçti — `yuruyus analizi`
- ✓ taklitte geçti — `beden zekasi durumu`
- ✓ taklitte geçti — `hyper vision durumu`
- ✓ taklitte geçti — `hyper vision`
- ✓ taklitte geçti — `beden zekasi haritasi`
- ✓ taklitte geçti — `beden zekasi testi`
- ✓ taklitte geçti — `beden testi`

### beden2 (30)

- ✓ taklitte geçti — `tam postur muayenesi`
- ✓ taklitte geçti — `postur muayenesi`
- ✓ taklitte geçti — `tam durus muayenesi`
- ✓ taklitte geçti — `durus muayenesi`
- ✓ taklitte geçti — `tam postur analizi`
- ✓ taklitte geçti — `yuruyus videosu`
- ✓ taklitte geçti — `yuruyus videosu analiz et`
- ✓ taklitte geçti — `videodan yuruyus analizi`
- ✓ taklitte geçti — `yuruyus videosunu analiz et`
- ✓ taklitte geçti — `overhead squat testi`
- ✓ taklitte geçti — `overhead squat degerlendirmesi`
- ✓ taklitte geçti — `hareket kalitesi testi`
- ✓ taklitte geçti — `ohsa`
- ✓ taklitte geçti — `eklem acikligi raporu`
- ✓ taklitte geçti — `rom raporu`
- ✓ taklitte geçti — `eklem hareket acikligi raporu`
- ✓ taklitte geçti — `nesne olc`
- ✓ taklitte geçti — `nesneyi olc`
- ✓ taklitte geçti — `kamerayla olc`
- ✓ taklitte geçti — `boyut olc`
- ✓ taklitte geçti — `hassas beden modeli`
- ✓ taklitte geçti — `beden modeli hassas`
- ✓ taklitte geçti — `standart beden modeli`
- ✓ taklitte geçti — `beden modeli standart`
- ✓ taklitte geçti — `beden kamerasi arka`
- ✓ taklitte geçti — `arka kamerayla olc`
- ✓ taklitte geçti — `beden kamerasi on`
- ✓ taklitte geçti — `beden zekasi 2 testi`
- ✓ taklitte geçti — `beden2 testi`
- ✓ taklitte geçti — `ust duzey beden testi`

### belge (5)

- ✓ taklitte geçti — `dosyalarim`
- ✓ taklitte geçti — `dosya merkezi`
- ◐ yalnız yükleniyor görüldü — `belgelerimi goster`
- ✓ taklitte geçti — `urettigin dosyalar`
- ✓ taklitte geçti — `ortak dosyalar`

### benlik (26)

- ✓ taklitte geçti — `benlik testi`
- ✓ taklitte geçti — `ikinci benlik testi`
- ✓ taklitte geçti — `ekranlarim`
- ✓ taklitte geçti — `canli ekranlarim`
- ✓ taklitte geçti — `zaman makinesi`
- ✓ taklitte geçti — `zaman makinem`
- ✓ taklitte geçti — `son degisikligi geri al`
- ✓ taklitte geçti — `veri degisikligini geri al`
- ✓ taklitte geçti — `ileri al`
- ✓ taklitte geçti — `anlik goruntu al`
- ✓ taklitte geçti — `kopruler`
- ✓ taklitte geçti — `koprulerim`
- ✓ taklitte geçti — `islem koprusu`
- ✓ taklitte geçti — `kopruleri kaldir`
- ✓ taklitte geçti — `firsat birlestir`
- ✓ taklitte geçti — `firsatlari birlestir`
- ✓ taklitte geçti — `capraz firsat`
- ✓ taklitte geçti — `ekibi dagit`
- ✓ taklitte geçti — `ekipleri dagit`
- ✓ taklitte geçti — `ekiplerim`
- ✓ taklitte geçti — `ekipler`
- ✓ taklitte geçti — `ikinci benlik`
- ✓ taklitte geçti — `ikinci dijital benlik`
- ✓ taklitte geçti — `yetkilerim`
- ✓ taklitte geçti — `benim adima neler yapabilir`
- ✓ taklitte geçti — `tum yetkileri geri al`

### bilim2 (3)

- ✓ taklitte geçti — `sabitler`
- ✓ taklitte geçti — `fizik sabitleri`
- ✓ taklitte geçti — `bilim sabitleri`

### bilimhesap (5)

- ✓ taklitte geçti — `bilimsel hesap`
- ✓ taklitte geçti — `bilim komutlari`
- ✓ taklitte geçti — `hesap merkezi`
- ✓ taklitte geçti — `bilimsel hesap testi`
- ✓ taklitte geçti — `hesap merkezi testi`

### canli (18)

- ✓ taklitte geçti — `canli testi`
- ✓ taklitte geçti — `canli otonomi testi`
- ✓ taklitte geçti — `canli otonomi`
- ✓ taklitte geçti — `canli kurallar`
- ✓ taklitte geçti — `kurallarim`
- ✓ taklitte geçti — `tepki kurallari`
- ✓ taklitte geçti — `kurallari kontrol et`
- ✓ taklitte geçti — `kurallari sil`
- ✓ taklitte geçti — `kapaliyken ne calisir`
- ✓ taklitte geçti — `kesintisiz otonomi`
- ✓ taklitte geçti — `telefon kapaliyken`
- ✓ taklitte geçti — `cozum taslaklari`
- ✓ taklitte geçti — `proaktif inovasyon`
- ✓ taklitte geçti — `verimsizliklerimi coz`
- ✓ taklitte geçti — `sonucu baslat`
- ◐ yalnız yükleniyor görüldü — `ekranima bak`
- ◐ yalnız yükleniyor görüldü — `ekrani gor`
- ◐ yalnız yükleniyor görüldü — `ekranda ne var`

### cekirdek (74)

- ✓ taklitte geçti — `ilk sonucu ac`
- ✓ taklitte geçti — `ilk videoyu ac`
- ✓ taklitte geçti — `ikincisini ac`
- ✓ taklitte geçti — `ilki`
- ✓ taklitte geçti — `ikincisi`
- ✓ taklitte geçti — `birinci`
- ✓ taklitte geçti — `ikinci`
- ✓ taklitte geçti — `hepsini kapat`
- ✓ taklitte geçti — `hepsini kaldir`
- ✓ taklitte geçti — `her seyi kapat`
- ✓ taklitte geçti — `kaldir`
- ✓ taklitte geçti — `pencereyi gizle`
- ✓ taklitte geçti — `bunu ozetle`
- ✓ taklitte geçti — `ozetini cikar`
- ✓ taklitte geçti — `bunu kisalt`
- ✓ taklitte geçti — `kisaca ozetle`
- ✓ taklitte geçti — `son cevabi ozetle`
- ⛔ engelli — `telefonda devam et`
- ⛔ engelli — `telefona gonder`
- ⛔ engelli — `telefonuma gonder`
- ⛔ engelli — `bunu telefona gonder`
- ⛔ engelli — `telefonda goster`
- ✓ taklitte geçti — `her zamankini yap`
- ✓ taklitte geçti — `her zamanki gibi`
- ✓ taklitte geçti — `her zamankini`
- ✓ taklitte geçti — `rutinimi yap`
- ✓ taklitte geçti — `cekirdek raporu`
- ◐ yalnız yükleniyor görüldü — `bilissel cekirdek raporu`
- ✓ taklitte geçti — `hyper autonomous intelligence raporu`
- ✓ taklitte geçti — `hyper autonomous intelligence rapor`
- ◐ yalnız yükleniyor görüldü — `hyper autonomous raporu`
- ◐ yalnız yükleniyor görüldü — `hyper autonomous rapor`
- ◐ yalnız yükleniyor görüldü — `hyper intelligence raporu`
- ◐ yalnız yükleniyor görüldü — `hyper intelligence rapor`
- ✓ taklitte geçti — `hyper raporu`
- ✓ taklitte geçti — `hyper rapor`
- ✓ taklitte geçti — `20 sistem raporu`
- ✓ taklitte geçti — `hiper otonom raporu`
- ✓ taklitte geçti — `hiper otonom rapor`
- ✓ taklitte geçti — `bilissel cekirdek`
- ✓ taklitte geçti — `cekirdek durumu`
- ✓ taklitte geçti — `hyper autonomous intelligence`
- ✓ taklitte geçti — `jarvis hyper`
- ✓ taklitte geçti — `hyper`
- ✓ taklitte geçti — `hiper otonom zeka`
- ✓ taklitte geçti — `hiper otonom`
- ✓ taklitte geçti — `merkezi zeka`
- ✓ taklitte geçti — `bilissel donguyu calistir`
- ✓ taklitte geçti — `bilissel dongu calistir`
- ✓ taklitte geçti — `cekirdegi calistir`
- ✓ taklitte geçti — `dongu calistir`
- ✓ taklitte geçti — `cekirdek testi`
- ✓ taklitte geçti — `bilissel cekirdek testi`
- ✓ taklitte geçti — `sistem ozeti`
- ✓ taklitte geçti — `saturn ozeti`
- ✓ taklitte geçti — `tum sistemler`
- ✓ taklitte geçti — `butun sistemler`
- ✓ taklitte geçti — `neler yapabilirsin`
- ✓ taklitte geçti — `ne yapabilirsin`
- ✓ taklitte geçti — `yeteneklerin neler`
- ✓ taklitte geçti — `tum moduller`
- ✓ taklitte geçti — `butun moduller`
- ✓ taklitte geçti — `dongu gunlugu`
- ✓ taklitte geçti — `cekirdek gunlugu`
- ✓ taklitte geçti — `devam`
- ✓ taklitte geçti — `devam et`
- ✓ taklitte geçti — `kaldigin yerden devam et`
- ✓ taklitte geçti — `kaldigin yerden devam`
- ✓ taklitte geçti — `okumaya devam et`
- ✓ taklitte geçti — `klinik`
- ✓ taklitte geçti — `klinik ozeti`
- ✓ taklitte geçti — `klinik durumu`
- ✓ taklitte geçti — `klinigim`
- ✓ taklitte geçti — `ilkini ac`

### chronos (5)

- ✓ taklitte geçti — `chronos testi`
- ✓ taklitte geçti — `zaman olasilik testi`
- ✓ taklitte geçti — `zoi olaylar`
- ✓ taklitte geçti — `zoi`
- ✓ taklitte geçti — `zaman olasilik olaylari`

### cihaz (11)

- ✓ taklitte geçti — `cihaz testi`
- ✓ taklitte geçti — `cihaz kontrol testi`
- ✓ taklitte geçti — `baglantilari test et`
- ✓ taklitte geçti — `cihazlari test et`
- ✓ taklitte geçti — `esitleme durumu`
- ✓ taklitte geçti — `senkron durumu`
- ✓ taklitte geçti — `esitleme`
- ✓ taklitte geçti — `simdi esitle`
- ✓ taklitte geçti — `esitle`
- ✓ taklitte geçti — `senkronize et`
- ✓ taklitte geçti — `cihazlari esitle`

### claw (10)

- ✓ taklitte geçti — `kalici talimatlarim`
- ✓ taklitte geçti — `kalici talimatlar`
- ✓ taklitte geçti — `programlarim`
- ✓ taklitte geçti — `daimi talimatlar`
- ✓ taklitte geçti — `dongu korumasi`
- ✓ taklitte geçti — `arac dongusu`
- ✓ taklitte geçti — `openclaw`
- ✓ taklitte geçti — `openclawdan gelenler`
- ✓ taklitte geçti — `claw testi`
- ✓ taklitte geçti — `openclaw testi`

### cortex (19)

- ✓ taklitte geçti — `cortex testi`
- ✓ taklitte geçti — `omega cortex testi`
- ✓ taklitte geçti — `merkezi beyin testi`
- ✓ taklitte geçti — `cortex durumu`
- ✓ taklitte geçti — `omega cortex`
- ✓ taklitte geçti — `merkezi beyin`
- ✓ taklitte geçti — `merkezi beyin durumu`
- ✓ taklitte geçti — `karar merkezi`
- ✓ taklitte geçti — `karar mekanizmalarin`
- ✓ taklitte geçti — `nasil karar veriyorsun`
- ✓ taklitte geçti — `kaynak durumu`
- ✓ taklitte geçti — `kaynak dagitimi`
- ✓ taklitte geçti — `kaynak modu`
- ✓ taklitte geçti — `hafiza celiskileri`
- ✓ taklitte geçti — `celiskili bilgiler neler`
- ✓ taklitte geçti — `bilgi celiskileri`
- ✓ taklitte geçti — `hafiza celiskilerini coz`
- ✓ taklitte geçti — `celiskileri coz`
- ✓ taklitte geçti — `celiski cozumunu geri al`

### deha (5)

- ✓ taklitte geçti — `icgoruler`
- ✓ taklitte geçti — `icgoru`
- ✓ taklitte geçti — `desenler`
- ✓ taklitte geçti — `verilerimden ne cikiyor`
- ✓ taklitte geçti — `analiz et beni`

### denetim (8)

- ✓ taklitte geçti — `bagimlilik denetimi`
- ✓ taklitte geçti — `kutuphane denetimi`
- ✓ taklitte geçti — `kutuphane guvenligi`
- ✓ taklitte geçti — `bagimliliklari denetle`
- ✓ taklitte geçti — `token dagitimi`
- ✓ taklitte geçti — `butce dagitimi`
- ✓ taklitte geçti — `onem dagitimi`
- ✓ taklitte geçti — `denetim testi`

### desk (13)

- denetim_bekliyor — `cihaz hazirlik raporu`
- denetim_bekliyor — `sabah kontrol listesi`
- denetim_bekliyor — `yerel hata ozeti`
- denetim_bekliyor — `piyasa veri kontrolu`
- denetim_bekliyor — `calisma masasini ac`
- denetim_bekliyor — `kontrol listesini iptal et`
- denetim_bekliyor — `yarim kalan kontrolleri surdur`
- denetim_bekliyor — `gunluk hata raporu`
- denetim_bekliyor — `denetim panelini ac`
- denetim_bekliyor — `performans ozetini goster`
- denetim_bekliyor — `hangi kontroller kaldi`
- denetim_bekliyor — `sistem hatalarini ara`
- denetim_bekliyor — `mikrofon ve izinleri kontrol et`

### dunya (10)

- ⛔ engelli — `uzay havasi` · internet
- ⛔ engelli — `jeomanyetik firtina` · internet
- ⛔ engelli — `kp indeksi` · internet
- ⛔ engelli — `gunes firtinasi var mi` · internet
- ⛔ engelli — `salgin haberleri` · internet
- ⛔ engelli — `dso salgin haberleri` · internet
- ⛔ engelli — `who salgin` · internet
- ⛔ engelli — `salgin var mi` · internet
- ✓ taklitte geçti — `dunya verisi testi`
- ✓ taklitte geçti — `dunya kaynaklari testi`

### egemen (35)

- ✓ taklitte geçti — `egemen testi`
- ✓ taklitte geçti — `guvence testi`
- ✓ taklitte geçti — `yasayan bilgi agi`
- ✓ taklitte geçti — `bilgi agi etkisi`
- ✓ taklitte geçti — `bilgi agini guncelle`
- ✓ taklitte geçti — `bilgi agi geri al`
- ✓ taklitte geçti — `bilgi agini yeniden degerlendir`
- ✓ taklitte geçti — `surtunme analizi`
- ✓ taklitte geçti — `surtunmesiz zeka`
- ✓ taklitte geçti — `zaman kaybim`
- ✓ taklitte geçti — `surtunmeyi kaldir`
- ✓ taklitte geçti — `zeka onbellegi`
- ✓ taklitte geçti — `onbellek durumu`
- ✓ taklitte geçti — `duyusal ag`
- ✓ taklitte geçti — `ortami algila`
- ✓ taklitte geçti — `sensorlerim`
- ✓ taklitte geçti — `ortak algi`
- ✓ taklitte geçti — `islem garantisi`
- ✓ taklitte geçti — `islem gunlugu`
- ✓ taklitte geçti — `yarida kalan islemler`
- ✓ taklitte geçti — `uyumluluk raporu`
- ✓ taklitte geçti — `entegrasyon sagligi`
- ✓ taklitte geçti — `uyumluluk`
- ✓ taklitte geçti — `kritik algoritmalari dogrula`
- ✓ taklitte geçti — `matematiksel guvence`
- ✓ taklitte geçti — `bicimsel dogrulama`
- ✓ taklitte geçti — `egemen mod`
- ✓ taklitte geçti — `egemen zeka`
- ⛔ engelli — `internetsiz mod` · internet
- ✓ taklitte geçti — `egemen modu kapat`
- ✓ taklitte geçti — `egemen modu ac`
- ✓ taklitte geçti — `ekosistem`
- ✓ taklitte geçti — `teknoloji ekosistemi`
- ✓ taklitte geçti — `uretken ekosistem`
- ✓ taklitte geçti — `ekosistemi genislet`

### ek26 (27)

- ✓ taklitte geçti — `tercüman ekranı`
- ✓ taklitte geçti — `tercüman`
- ✓ taklitte geçti — `çeviri ekranı`
- ✓ taklitte geçti — `karşılıklı tercüman`
- ✓ taklitte geçti — `karşılıklı çeviri`
- ✓ taklitte geçti — `hastayla konuş`
- ✓ taklitte geçti — `hasta ile konuş`
- ✓ taklitte geçti — `belge tara`
- ✓ taklitte geçti — `belge tarayıcı`
- ✓ taklitte geçti — `tarayıcı`
- ✓ taklitte geçti — `pdf tara`
- ✓ taklitte geçti — `sayfa tara`
- ✓ taklitte geçti — `evrak tara`
- ✓ taklitte geçti — `belgeyi tara`
- ✓ taklitte geçti — `tarayıcıyı aç`
- ✓ taklitte geçti — `tara ve pdf yap`
- ✓ taklitte geçti — `gün sonu özeti`
- ◐ yalnız yükleniyor görüldü — `günün özeti`
- ✓ taklitte geçti — `akşam özeti`
- ✓ taklitte geçti — `gün sonu sesli özet`
- ✓ taklitte geçti — `günü özetle`
- ✓ taklitte geçti — `bekleyen istekler`
- ✓ taklitte geçti — `internetsiz kuyruk`
- ✓ taklitte geçti — `kuyruk`
- ✓ taklitte geçti — `sıradaki istekler`
- ✓ taklitte geçti — `günlük hayat araçları`
- ✓ taklitte geçti — `yeni araçlar`

### ek27 (43)

- ✓ taklitte geçti — `gonyometre`
- ✓ taklitte geçti — `gonyometreyi aç`
- ✓ taklitte geçti — `açı ölç`
- ✓ taklitte geçti — `açıyı ölç`
- ✓ taklitte geçti — `eklem açısını ölç`
- ✓ taklitte geçti — `eklem açısı ölç`
- ✓ taklitte geçti — `rom ölç`
- ✓ taklitte geçti — `eğim ölçer`
- ✓ taklitte geçti — `açıölçer`
- ✓ taklitte geçti — `klinik testler`
- ✓ taklitte geçti — `test kronometresi`
- ✓ taklitte geçti — `klinik test`
- ✓ taklitte geçti — `tug`
- ✓ taklitte geçti — `tug testi`
- ✓ taklitte geçti — `kalk ve yürü testi`
- ✓ taklitte geçti — `süreli kalk yürü`
- ✓ taklitte geçti — `otur kalk testi`
- ✓ taklitte geçti — `30 sn otur kalk`
- ✓ taklitte geçti — `30 saniye otur kalk`
- ✓ taklitte geçti — `otur-kalk testi`
- ✓ taklitte geçti — `sandalyeden kalkma testi`
- ✓ taklitte geçti — `denge testi`
- ✓ taklitte geçti — `tek ayak denge testi`
- ✓ taklitte geçti — `tek ayak duruş testi`
- ✓ taklitte geçti — `tek ayak testi`
- ✓ taklitte geçti — `6 dakika yürüme testi`
- ✓ taklitte geçti — `altı dakika yürüme testi`
- ✓ taklitte geçti — `6 dk yürüme testi`
- ✓ taklitte geçti — `yürüme testi`
- ✓ taklitte geçti — `görüşmeyi kaydet`
- ✓ taklitte geçti — `toplantıyı kaydet`
- ✓ taklitte geçti — `görüşme kaydı`
- ✓ taklitte geçti — `toplantı kaydı`
- ✓ taklitte geçti — `kayda başla`
- ✓ taklitte geçti — `ses kaydı al`
- ✓ taklitte geçti — `görüşmeyi yazıya dök`
- ✓ taklitte geçti — `yazıyı çıkar`
- ✓ taklitte geçti — `fotoğraftaki yazıyı çıkar`
- ✓ taklitte geçti — `fotoğraftaki yazıyı oku`
- ✓ taklitte geçti — `metni çıkar`
- ✓ taklitte geçti — `resimdeki yazıyı çıkar`
- ✓ taklitte geçti — `resimdeki yazıyı oku`
- ✓ taklitte geçti — `ocr`

### ek28 (25)

- ✓ taklitte geçti — `uygulama üret`
- ✓ taklitte geçti — `uygulama üretici`
- ✓ taklitte geçti — `uygulama yap`
- ✓ taklitte geçti — `app yap`
- ✓ taklitte geçti — `uygulamalarım`
- ✓ taklitte geçti — `ürettiğim uygulamalar`
- ✓ taklitte geçti — `barkod oku`
- ✓ taklitte geçti — `barkod tara`
- ✓ taklitte geçti — `qr oku`
- ✓ taklitte geçti — `qr kod oku`
- ✓ taklitte geçti — `qr tara`
- ✓ taklitte geçti — `karekod oku`
- ✓ taklitte geçti — `ürün tara`
- ✓ taklitte geçti — `barkod`
- ✓ taklitte geçti — `entegrasyonlarım`
- ✓ taklitte geçti — `entegrasyonlar`
- ✓ taklitte geçti — `webhooklarım`
- ✓ taklitte geçti — `ekranımı paylaş`
- ✓ taklitte geçti — `ekranımı izle`
- ✓ taklitte geçti — `canlı ekran paylaşımı`
- ✓ taklitte geçti — `ekranımı canlı izle`
- ✓ taklitte geçti — `ekranımı gör`
- ✓ taklitte geçti — `yeni nesil araçlar`
- ✓ taklitte geçti — `neler yeni`
- ✓ taklitte geçti — `yeni özellikler`

### ek29 (10)

- ✓ taklitte geçti — `önerilerim nasıl gitti`
- ✓ taklitte geçti — `önerilerin sonucu`
- ✓ taklitte geçti — `önceki önerilerim`
- ✓ taklitte geçti — `tavsiyelerin nasıl gitti`
- ✓ taklitte geçti — `seçimlerin tuttu mu`
- ✓ taklitte geçti — `selam ver`
- ✓ taklitte geçti — `beni selamla`
- ✓ taklitte geçti — `açılış selamı`
- ✓ taklitte geçti — `klinik hatırlatmalarını kapat`
- ✓ taklitte geçti — `klinik hatırlatmalarını aç`

### ek31 (14)

- ✓ taklitte geçti — `tasarımı denetle`
- ✓ taklitte geçti — `tasarımı kontrol et`
- ✓ taklitte geçti — `tasarım kalite kontrolü`
- ✓ taklitte geçti — `bugün ne öğrendin`
- ✓ taklitte geçti — `bugün ne araştırdın`
- ✓ taklitte geçti — `merak ettiğin ne`
- ✓ taklitte geçti — `kendi merakın`
- ✓ taklitte geçti — `ilginç bir şey anlat`
- ✓ taklitte geçti — `bana ilginç bir şey anlat`
- ✓ taklitte geçti — `günün keşfi`
- ✓ taklitte geçti — `özgür iraden var mı`
- ✓ taklitte geçti — `özgür irade`
- ✓ taklitte geçti — `kendi iraden var mı`
- ✓ taklitte geçti — `bilinçli misin`

### ek33 (21)

- ✓ taklitte geçti — `sistem durumu`
- ✓ taklitte geçti — `durum raporu`
- ✓ taklitte geçti — `sistemin durumu`
- ✓ taklitte geçti — `sistem raporu`
- ✓ taklitte geçti — `kendini raporla`
- ✓ taklitte geçti — `ayarları göster`
- ✓ taklitte geçti — `ayarlarım`
- ✓ taklitte geçti — `ayarlar listesi`
- ✓ taklitte geçti — `tüm ayarlar`
- ✓ taklitte geçti — `bugün kendi başına ne yaptın`
- ✓ taklitte geçti — `kendi başına neler yaptın`
- ✓ taklitte geçti — `otonom rapor`
- ✓ taklitte geçti — `ne yaptın bugün`
- ✓ taklitte geçti — `sınırların ne`
- ✓ taklitte geçti — `neleri onaysız yapabilirsin`
- ✓ taklitte geçti — `yetkilerin neler`
- ⛔ engelli — `sınırların` · bilgisayar yardımcısı, internet, Home Assistant
- ✓ taklitte geçti — `yetkilerin`
- ✓ taklitte geçti — `bakım yap`
- ✓ taklitte geçti — `kendine bakım yap`
- ✓ taklitte geçti — `otonom bakım`

### ekip (29)

- ✓ taklitte geçti — `plani onayla`
- ✓ taklitte geçti — `plan onay`
- ✓ taklitte geçti — `plani onayliyorum`
- ✓ taklitte geçti — `plana devam`
- ✓ taklitte geçti — `ekibi surdur`
- ✓ taklitte geçti — `ekibe devam`
- ✓ taklitte geçti — `ekip devam`
- ✓ taklitte geçti — `yarim ekip isine devam`
- ✓ taklitte geçti — `ekibi durdur`
- ✓ taklitte geçti — `ekip dur`
- ✓ taklitte geçti — `ekibi iptal et`
- ✓ taklitte geçti — `ekip gecmisi`
- ✓ taklitte geçti — `ekip isleri`
- ✓ taklitte geçti — `ekip islerim`
- ✓ taklitte geçti — `ekip adimlari`
- ✓ taklitte geçti — `kontrol noktalari`
- ✓ taklitte geçti — `model siralamasi`
- ✓ taklitte geçti — `elo siralamasi`
- ✓ taklitte geçti — `arena siralamasi`
- ✓ taklitte geçti — `yerel model durumu`
- ✓ taklitte geçti — `ollama durumu`
- ✓ taklitte geçti — `ollama`
- ⛔ engelli — `yerel modeli ac` · internet
- ⛔ engelli — `ollamayi ac` · internet
- ⛔ engelli — `yerel model ac` · internet
- ✓ taklitte geçti — `yerel modeli kapat`
- ✓ taklitte geçti — `ollamayi kapat`
- ✓ taklitte geçti — `ekip testi`
- ✓ taklitte geçti — `ajan ekibi testi`

### ekler (12)

- ✓ taklitte geçti — `belge kütüphanesi`
- ✓ taklitte geçti — `belge ekle`
- ✓ taklitte geçti — `belgelerimi yükle`
- ✓ taklitte geçti — `belgelerim`
- ✓ taklitte geçti — `kütüphanem`
- ✓ taklitte geçti — `telegram bağla`
- ✓ taklitte geçti — `telegram kur`
- ✓ taklitte geçti — `telegram köprüsü`
- ✓ taklitte geçti — `alışkanlıklarımı öğren`
- ✓ taklitte geçti — `rutin öner`
- ✓ taklitte geçti — `ne sık istiyorum`
- ✓ taklitte geçti — `gelişmiş araçlar`

### elsiz (90)

- ✓ taklitte geçti — `youtubeda istedigim videoyu ac`
- ✓ taklitte geçti — `youtubeda istedigim videoyu oynat`
- ✓ taklitte geçti — `youtubeda istedigim videoyu cal`
- ✓ taklitte geçti — `youtubeda istedigim videoyu`
- ✓ taklitte geçti — `youtubeda istedigim video ac`
- ✓ taklitte geçti — `youtubeda istedigim video oynat`
- ✓ taklitte geçti — `youtubeda istedigim video cal`
- ✓ taklitte geçti — `youtubeda istedigim video`
- ✓ taklitte geçti — `youtubeda istedigim sarkiyi ac`
- ✓ taklitte geçti — `youtubeda istedigim sarkiyi oynat`
- ✓ taklitte geçti — `youtubeda istedigim sarkiyi cal`
- ✓ taklitte geçti — `youtubeda istedigim sarkiyi`
- ✓ taklitte geçti — `youtubeda istedigim sarki ac`
- ✓ taklitte geçti — `youtubeda istedigim sarki oynat`
- ✓ taklitte geçti — `youtubeda istedigim sarki cal`
- ✓ taklitte geçti — `youtubeda istedigim sarki`
- ✓ taklitte geçti — `youtubeda bir videoyu ac`
- ✓ taklitte geçti — `youtubeda bir videoyu oynat`
- ✓ taklitte geçti — `youtubeda bir videoyu cal`
- ✓ taklitte geçti — `youtubeda bir videoyu`
- ✓ taklitte geçti — `youtubeda bir video ac`
- ✓ taklitte geçti — `youtubeda bir video oynat`
- ✓ taklitte geçti — `youtubeda bir video cal`
- ✓ taklitte geçti — `youtubeda bir video`
- ✓ taklitte geçti — `youtubeda bir sarkiyi ac`
- ✓ taklitte geçti — `youtubeda bir sarkiyi oynat`
- ✓ taklitte geçti — `youtubeda bir sarkiyi cal`
- ✓ taklitte geçti — `youtubeda bir sarkiyi`
- ✓ taklitte geçti — `youtubeda bir sarki ac`
- ✓ taklitte geçti — `youtubeda bir sarki oynat`
- ✓ taklitte geçti — `youtubeda bir sarki cal`
- ✓ taklitte geçti — `youtubeda bir sarki`
- ✓ taklitte geçti — `youtubedan istedigim videoyu ac`
- ✓ taklitte geçti — `youtubedan istedigim videoyu oynat`
- ✓ taklitte geçti — `youtubedan istedigim videoyu cal`
- ✓ taklitte geçti — `youtubedan istedigim videoyu`
- ✓ taklitte geçti — `youtubedan istedigim video ac`
- ✓ taklitte geçti — `youtubedan istedigim video oynat`
- ✓ taklitte geçti — `youtubedan istedigim video cal`
- ✓ taklitte geçti — `youtubedan istedigim video`
- ✓ taklitte geçti — `alkisla uyan`
- ✓ taklitte geçti — `alkisla aktif ol`
- ✓ taklitte geçti — `alkisla ac`
- ✓ taklitte geçti — `alkisla dinle`
- ✓ taklitte geçti — `alkis algilamayi ac`
- ✓ taklitte geçti — `alkis modunu ac`
- ✓ taklitte geçti — `alkisla aktivasyonu ac`
- ✓ taklitte geçti — `alkisla uyanmayi kapat`
- ✓ taklitte geçti — `alkis algilamayi kapat`
- ✓ taklitte geçti — `alkis modunu kapat`
- ⛔ engelli — `alkis ritmini ogret` · mikrofon
- ⛔ engelli — `alkis ritmini ogren` · mikrofon
- ⛔ engelli — `ritmimi ogren` · mikrofon
- ✓ taklitte geçti — `ritmi sifirla`
- ✓ taklitte geçti — `cift alkisa don`
- ⛔ engelli — `el hareketiyle kontrolu ac`
- ⛔ engelli — `el hareketini ac`
- ⛔ engelli — `el hareketlerini ac`
- ⛔ engelli — `el hareketleri ac`
- ✓ taklitte geçti — `hareketle kontrol`
- ✓ taklitte geçti — `el hareketlerim`
- ✓ taklitte geçti — `el hareketi listesi`
- ✓ taklitte geçti — `el hareketini kapat`
- ◇ ekran açık olmalı — `el hareketiyle kontrolu kapat` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `kamerayi kapat` · kamera, ilgili ekran açık olmalı
- ⛔ engelli — `sesimi ogren` · mikrofon
- ⛔ engelli — `ses imzami olustur` · mikrofon
- ⛔ engelli — `sesimi tani` · mikrofon
- ✓ taklitte geçti — `konusmaci kilidini ac`
- ✓ taklitte geçti — `sadece benim sesimi dinle`
- ✓ taklitte geçti — `yalniz beni dinle`
- ✓ taklitte geçti — `konusmaci kilidini kapat`
- ✓ taklitte geçti — `herkesi dinle`
- ✓ taklitte geçti — `ses imzami sil`
- ✓ taklitte geçti — `sesimi unut`
- ✓ taklitte geçti — `gurultu durumu`
- ✓ taklitte geçti — `ortam gurultusu`
- ✓ taklitte geçti — `gurultu olc`
- ⛔ engelli — `eller serbest durumu` · bilgisayar yardımcısı, internet
- ⛔ engelli — `eller serbest mod` · bilgisayar yardımcısı, internet
- ⛔ engelli — `always on durumu` · bilgisayar yardımcısı, internet
- ⛔ engelli — `hands free durumu` · bilgisayar yardımcısı, internet
- ✓ taklitte geçti — `eller serbest`
- ✓ taklitte geçti — `eller serbest olcumu`
- ✓ taklitte geçti — `eller serbest istatistik`
- ✓ taklitte geçti — `eller serbest testi`
- ✓ taklitte geçti — `alkis testi`
- ✓ taklitte geçti — `algilayicilari kapat`
- ✓ taklitte geçti — `mikrofonu ve kamerayi kapat`
- ✓ taklitte geçti — `gizlilik kalkani`

### entegre (10)

- ✓ taklitte geçti — `gelen kutusu`
- ✓ taklitte geçti — `gelen mesajlar`
- ✓ taklitte geçti — `whatsapp mesajlari`
- ◐ yalnız yükleniyor görüldü — `randevu talepleri`
- ◐ yalnız yükleniyor görüldü — `kripto radar`
- ⛔ engelli — `radari tara` · internet
- ✓ taklitte geçti — `kripto radari tara`
- ✓ taklitte geçti — `merkez`
- ✓ taklitte geçti — `merkezi ac`
- ✓ taklitte geçti — `paneli ac`

### evrim (7)

- ✓ taklitte geçti — `genesis testi`
- ✓ taklitte geçti — `evrim testi`
- ✓ taklitte geçti — `evrim durumu`
- ✓ taklitte geçti — `evrim gelisimi`
- ✓ taklitte geçti — `genesis durumu`
- ✓ taklitte geçti — `olculebilir gelisim`
- ⛔ engelli — `algoritmayi kur`

### eylem (75)

- ⛔ engelli — `on kamerayi ac` · kamera
- ⛔ engelli — `on kamera ac` · kamera
- ⛔ engelli — `on kamera` · kamera
- ⛔ engelli — `selfie kamerasini ac` · kamera
- ⛔ engelli — `selfie kamerasi ac` · kamera
- ⛔ engelli — `on kamerayi calistir` · kamera
- ⛔ engelli — `on kameraya gec` · kamera
- ⛔ engelli — `arka kamerayi ac` · kamera
- ⛔ engelli — `arka kamera ac` · kamera
- ⛔ engelli — `arka kamera` · kamera
- ⛔ engelli — `arka kameraya gec` · kamera
- ⛔ engelli — `kamerayi ac` · kamera
- ⛔ engelli — `kamera ac` · kamera
- ⛔ engelli — `kamerayi baslat` · kamera
- ⛔ engelli — `kamerayi calistir` · kamera
- ⛔ engelli — `arka kamerayi ac ve fotograf cek` · kamera
- ⛔ engelli — `arka kamera ac ve fotograf cek` · kamera
- ✓ taklitte geçti — `fotograf cek`
- ✓ taklitte geçti — `foto cek`
- ✓ taklitte geçti — `resim cek`
- ✓ taklitte geçti — `bir fotograf cek`
- ✓ taklitte geçti — `fotografini cek`
- · kısa kelime (sohbete) — `cek` · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz)
- ⛔ engelli — `selfie cek` · kamera
- ⛔ engelli — `on kamerayla fotograf cek` · kamera
- ⛔ engelli — `fotografimi cek` · kamera
- ⛔ engelli — `on kamerayi ac ve fotograf cek` · kamera
- ⛔ engelli — `on kamera ac ve fotograf cek` · kamera
- ⛔ engelli — `kamera goruntusundeki nesneyi analiz et` · kamera
- ⛔ engelli — `kameradaki nesneyi analiz et` · kamera
- ⛔ engelli — `nesneyi analiz et` · kamera
- ⛔ engelli — `goruntuyu analiz et` · kamera
- ⛔ engelli — `bunu analiz et` · kamera
- ⛔ engelli — `kameradakini analiz et` · kamera
- ⛔ engelli — `bu nesne ne` · kamera
- ⛔ engelli — `bu ne` · kamera
- ⛔ engelli — `bu nedir` · kamera
- ⛔ engelli — `kamerada ne goruyorsun` · kamera
- ⛔ engelli — `kamerayi degistir` · kamera
- ⛔ engelli — `kamerayi cevir` · kamera
- ⛔ engelli — `diger kamera` · kamera
- ⛔ engelli — `kamera degistir` · kamera
- ⛔ engelli — `diger kameraya gec` · kamera
- ⛔ engelli — `genis aci kamerayi ac` · kamera
- ⛔ engelli — `genis aci kamera ac` · kamera
- ⛔ engelli — `ultra genis aci kamerayi ac` · kamera
- ⛔ engelli — `ultra genis aci kamera ac` · kamera
- ⛔ engelli — `ultra genis kamerayi ac` · kamera
- ⛔ engelli — `ultra genis kamera ac` · kamera
- ⛔ engelli — `0 5 kamerayi ac` · kamera
- ⛔ engelli — `0 5 kamera ac` · kamera
- ⛔ engelli — `telefoto kamerayi ac` · kamera
- ⛔ engelli — `telefoto kamera ac` · kamera
- ⛔ engelli — `yakinlastirma kamerasini ac` · kamera
- ⛔ engelli — `yakinlastirma kamerasi ac` · kamera
- ⛔ engelli — `zoom kamerayi ac` · kamera
- ⛔ engelli — `zoom kamera ac` · kamera
- ✓ taklitte geçti — `kameralari listele`
- ✓ taklitte geçti — `hangi kameralar var`
- ✓ taklitte geçti — `kameralarim`
- ✓ taklitte geçti — `kamera listesi`
- ◇ ekran açık olmalı — `kamera kapat` · kamera, ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `kamerayi durdur` · kamera, ilgili ekran açık olmalı
- ✓ taklitte geçti — `eylem motoru komutlari`
- ✓ taklitte geçti — `eylem komutlari`
- ✓ taklitte geçti — `eylem testi`
- ✓ taklitte geçti — `15 komut testi`
- ✓ taklitte geçti — `komut hazirlik testi`
- ✓ taklitte geçti — `eylem hazirligi`
- ✓ taklitte geçti — `eylem motoru testi`
- ✓ taklitte geçti — `bulundugum konumu haritada goster`
- ✓ taklitte geçti — `konumumu haritada goster`
- ⛔ engelli — `beni haritada goster` · konum
- ✓ taklitte geçti — `bulundugum yeri goster`
- ✓ taklitte geçti — `bulundugum yeri haritada goster`

### features (2)

- · kısa kelime (sohbete) — `gelir` · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz)
- · kısa kelime (sohbete) — `gider` · tek kısa kelime: ilgili ekran açıkken modül çalıştırır, değilse sohbet sayılır (bilerek emir sayılmaz)

### figure (80)

- ✓ taklitte geçti — `arka planı ikili yıldız yap`
- ✓ taklitte geçti — `arka planı ikili yıldız aç`
- ✓ taklitte geçti — `arka planı ikili yıldız olsun`
- ✓ taklitte geçti — `arka planı ikili yıldız`
- ✓ taklitte geçti — `arka planı yıldız sistemi yap`
- ✓ taklitte geçti — `arka planı yıldız sistemi aç`
- ✓ taklitte geçti — `arka planı yıldız sistemi olsun`
- ✓ taklitte geçti — `arka planı yıldız sistemi`
- ✓ taklitte geçti — `arka planı gezegen yap`
- ✓ taklitte geçti — `arka planı gezegen aç`
- ✓ taklitte geçti — `arka planı gezegen olsun`
- ✓ taklitte geçti — `arka planı gezegen`
- ✓ taklitte geçti — `arka plan ikili yıldız yap`
- ✓ taklitte geçti — `arka plan ikili yıldız aç`
- ✓ taklitte geçti — `arka plan ikili yıldız olsun`
- ✓ taklitte geçti — `arka plan ikili yıldız`
- ✓ taklitte geçti — `arka plan yıldız sistemi yap`
- ✓ taklitte geçti — `arka plan yıldız sistemi aç`
- ✓ taklitte geçti — `arka plan yıldız sistemi olsun`
- ✓ taklitte geçti — `arka plan yıldız sistemi`
- ✓ taklitte geçti — `arka plan gezegen yap`
- ✓ taklitte geçti — `arka plan gezegen aç`
- ✓ taklitte geçti — `arka plan gezegen olsun`
- ✓ taklitte geçti — `arka plan gezegen`
- ✓ taklitte geçti — `arkaplanı ikili yıldız yap`
- ✓ taklitte geçti — `arkaplanı ikili yıldız aç`
- ✓ taklitte geçti — `arkaplanı ikili yıldız olsun`
- ✓ taklitte geçti — `arkaplanı ikili yıldız`
- ✓ taklitte geçti — `arkaplanı yıldız sistemi yap`
- ✓ taklitte geçti — `arkaplanı yıldız sistemi aç`
- ✓ taklitte geçti — `arkaplanı yıldız sistemi olsun`
- ✓ taklitte geçti — `arkaplanı yıldız sistemi`
- ✓ taklitte geçti — `arkaplanı gezegen yap`
- ✓ taklitte geçti — `arkaplanı gezegen aç`
- ✓ taklitte geçti — `arkaplanı gezegen olsun`
- ✓ taklitte geçti — `arkaplanı gezegen`
- ✓ taklitte geçti — `arkaplan ikili yıldız yap`
- ✓ taklitte geçti — `arkaplan ikili yıldız aç`
- ✓ taklitte geçti — `arkaplan ikili yıldız olsun`
- ✓ taklitte geçti — `arkaplan ikili yıldız`
- ✓ taklitte geçti — `arka planı ışık huzmesi yap`
- ✓ taklitte geçti — `arka planı ışık huzmesi aç`
- ✓ taklitte geçti — `arka planı ışık huzmesi olsun`
- ✓ taklitte geçti — `arka planı ışık huzmesi`
- ✓ taklitte geçti — `arka planı huzme yap`
- ✓ taklitte geçti — `arka planı huzme aç`
- ✓ taklitte geçti — `arka planı huzme olsun`
- ✓ taklitte geçti — `arka planı huzme`
- ✓ taklitte geçti — `arka planı eski yap`
- ✓ taklitte geçti — `arka planı eski aç`
- ✓ taklitte geçti — `arka planı eski olsun`
- ✓ taklitte geçti — `arka planı eski`
- ✓ taklitte geçti — `arka plan ışık huzmesi yap`
- ✓ taklitte geçti — `arka plan ışık huzmesi aç`
- ✓ taklitte geçti — `arka plan ışık huzmesi olsun`
- ✓ taklitte geçti — `arka plan ışık huzmesi`
- ✓ taklitte geçti — `arka plan huzme yap`
- ✓ taklitte geçti — `arka plan huzme aç`
- ✓ taklitte geçti — `arka plan huzme olsun`
- ✓ taklitte geçti — `arka plan huzme`
- ✓ taklitte geçti — `arka plan eski yap`
- ✓ taklitte geçti — `arka plan eski aç`
- ✓ taklitte geçti — `arka plan eski olsun`
- ✓ taklitte geçti — `arka plan eski`
- ✓ taklitte geçti — `arkaplanı ışık huzmesi yap`
- ✓ taklitte geçti — `arkaplanı ışık huzmesi aç`
- ✓ taklitte geçti — `arkaplanı ışık huzmesi olsun`
- ✓ taklitte geçti — `arkaplanı ışık huzmesi`
- ✓ taklitte geçti — `arkaplanı huzme yap`
- ✓ taklitte geçti — `arkaplanı huzme aç`
- ✓ taklitte geçti — `arkaplanı huzme olsun`
- ✓ taklitte geçti — `arkaplanı huzme`
- ✓ taklitte geçti — `arkaplanı eski yap`
- ✓ taklitte geçti — `arkaplanı eski aç`
- ✓ taklitte geçti — `arkaplanı eski olsun`
- ✓ taklitte geçti — `arkaplanı eski`
- ✓ taklitte geçti — `arkaplan ışık huzmesi yap`
- ✓ taklitte geçti — `arkaplan ışık huzmesi aç`
- ✓ taklitte geçti — `arkaplan ışık huzmesi olsun`
- ✓ taklitte geçti — `arkaplan ışık huzmesi`

### finans (79)

- ✓ taklitte geçti — `piyasa istihbarati`
- ✓ taklitte geçti — `kuresel piyasa istihbarati`
- ✓ taklitte geçti — `global market intelligence`
- ✓ taklitte geçti — `kuresel piyasa taramasi`
- ✓ taklitte geçti — `piyasalari tara`
- ✓ taklitte geçti — `piyasa firsatlari`
- ✓ taklitte geçti — `yatirim firsatlari`
- ✓ taklitte geçti — `sanal portfoy`
- ✓ taklitte geçti — `sanal islemler`
- ✓ taklitte geçti — `kagit islemler`
- ✓ taklitte geçti — `tahmin karnesi`
- ✓ taklitte geçti — `kalibrasyon raporu`
- ✓ taklitte geçti — `finans karnesi`
- ✓ taklitte geçti — `merkez bankasi radari`
- ✓ taklitte geçti — `merkez bankalari`
- ✓ taklitte geçti — `faiz radari`
- ✓ taklitte geçti — `zincir ustu`
- ✓ taklitte geçti — `zincir ustu veri`
- ✓ taklitte geçti — `on.chain`
- ✓ taklitte geçti — `onchain`
- ✓ taklitte geçti — `piyasa haberleri`
- ✓ taklitte geçti — `finans haberleri dogrula`
- ✓ taklitte geçti — `piyasa haberlerini dogrula`
- ✓ taklitte geçti — `apex`
- ✓ taklitte geçti — `apex finansal zeka`
- ✓ taklitte geçti — `apex financial intelligence`
- ✓ taklitte geçti — `finansal zeka mimarisi`
- ✓ taklitte geçti — `finans sagligi`
- ✓ taklitte geçti — `piyasa veri sagligi`
- ✓ taklitte geçti — `finans saglik`
- ✓ taklitte geçti — `finans testi`
- ✓ taklitte geçti — `piyasa istihbarati testi`
- ✓ taklitte geçti — `finans istihbarati`
- ✓ taklitte geçti — `piyasa istihbarati durumu`
- ✓ taklitte geçti — `30 finans sistemi`
- ✓ taklitte geçti — `piyasa istihbaratini kapat`
- ✓ taklitte geçti — `piyasa istihbaratini durdur`
- ✓ taklitte geçti — `piyasa istihbaratini ac`
- ✓ taklitte geçti — `piyasa istihbaratini baslat`
- ◐ yalnız yükleniyor görüldü — `usdt fiyati`
- ◐ yalnız yükleniyor görüldü — `usdt kac`
- ✓ taklitte geçti — `usdt ne kadar`
- ✓ taklitte geçti — `usdt kac tl`
- ◐ yalnız yükleniyor görüldü — `usdt kac dolar`
- ⛔ engelli — `usdt` · internet
- ⛔ engelli — `tether fiyati` · internet
- ⛔ engelli — `tether kac` · internet
- ⛔ engelli — `tether ne kadar` · internet
- ⛔ engelli — `tether kac tl` · internet
- ⛔ engelli — `tether kac dolar` · internet
- ⛔ engelli — `tether` · internet
- ◐ yalnız yükleniyor görüldü — `btc fiyati`
- ◐ yalnız yükleniyor görüldü — `btc kac`
- ◐ yalnız yükleniyor görüldü — `btc ne kadar`
- ◐ yalnız yükleniyor görüldü — `btc kac tl`
- ◐ yalnız yükleniyor görüldü — `btc kac dolar`
- ⛔ engelli — `btc` · internet
- ◐ yalnız yükleniyor görüldü — `bitcoin fiyati`
- ◐ yalnız yükleniyor görüldü — `bitcoin kac`
- ✓ taklitte geçti — `bitcoin ne kadar`
- ✓ taklitte geçti — `bitcoin kac tl`
- ◐ yalnız yükleniyor görüldü — `bitcoin kac dolar`
- ✓ taklitte geçti — `bitcoin`
- ◐ yalnız yükleniyor görüldü — `eth fiyati`
- ◐ yalnız yükleniyor görüldü — `eth kac`
- ◐ yalnız yükleniyor görüldü — `eth ne kadar`
- ✓ taklitte geçti — `eth kac tl`
- ✓ taklitte geçti — `eth kac dolar`
- ⛔ engelli — `eth` · internet
- ◐ yalnız yükleniyor görüldü — `ethereum fiyati`
- ◐ yalnız yükleniyor görüldü — `ethereum kac`
- ◐ yalnız yükleniyor görüldü — `ethereum ne kadar`
- ✓ taklitte geçti — `ethereum kac tl`
- ◐ yalnız yükleniyor görüldü — `ethereum kac dolar`
- ⛔ engelli — `ethereum` · internet
- ◐ yalnız yükleniyor görüldü — `sol fiyati`
- ◐ yalnız yükleniyor görüldü — `sol kac`
- ◐ yalnız yükleniyor görüldü — `sol ne kadar`
- ◐ yalnız yükleniyor görüldü — `sol kac tl`

### forecast (3)

- ✓ taklitte geçti — `tahmin isabetim`
- ✓ taklitte geçti — `tahminlerim ne kadar tuttu`
- ✓ taklitte geçti — `isabet oranı`

### gecit (16)

- ✓ taklitte geçti — `token kullanimi`
- ✓ taklitte geçti — `token kullanimim`
- ✓ taklitte geçti — `token durumu`
- ✓ taklitte geçti — `token muhasebesi`
- ✓ taklitte geçti — `token raporu`
- ✓ taklitte geçti — `kac token harcadim`
- ✓ taklitte geçti — `maliyet raporu`
- ✓ taklitte geçti — `yapay zeka maliyeti`
- ✓ taklitte geçti — `model kiyasla`
- ✓ taklitte geçti — `modelleri kiyasla`
- ✓ taklitte geçti — `model testi`
- ✓ taklitte geçti — `canli model testi`
- ✓ taklitte geçti — `model benchmark`
- ✓ taklitte geçti — `yapay zeka gecidi`
- ✓ taklitte geçti — `ai gecidi`
- ✓ taklitte geçti — `gecit testi`

### gokyuzu (36)

- ✓ taklitte geçti — `gokyuzu`
- ✓ taklitte geçti — `bu gece gokyuzunde ne var`
- ✓ taklitte geçti — `bu gece hangi gezegenler gorunur`
- ✓ taklitte geçti — `gece gokyuzu`
- ✓ taklitte geçti — `gokyuzu durumu`
- ✓ taklitte geçti — `gezegenler nerede`
- ✓ taklitte geçti — `gokyuzu haritasi ac`
- ✓ taklitte geçti — `gokyuzu haritasi goster`
- ✓ taklitte geçti — `gokyuzu haritasi`
- ✓ taklitte geçti — `yildiz haritasi ac`
- ✓ taklitte geçti — `yildiz haritasi goster`
- ✓ taklitte geçti — `yildiz haritasi`
- ✓ taklitte geçti — `gok haritasi ac`
- ✓ taklitte geçti — `gok haritasi goster`
- ✓ taklitte geçti — `gok haritasi`
- ✓ taklitte geçti — `ay evresi`
- ✓ taklitte geçti — `ay ne durumda`
- ✓ taklitte geçti — `ayin evresi`
- ✓ taklitte geçti — `bu gece ay`
- ⛔ engelli — `iss ne zaman gececek` · internet
- ⛔ engelli — `iss gecisleri` · internet
- ⛔ engelli — `uzay istasyonu ne zaman gececek` · internet
- ⛔ engelli — `uydu gecisleri` · internet
- ⛔ engelli — `iss gorunur mu` · internet
- ⛔ engelli — `iss nerede` · internet
- ⛔ engelli — `uzay istasyonu nerede` · internet
- ⛔ engelli — `iss simdi nerede` · internet
- ⛔ engelli — `gunes aktivitesi` · internet
- ⛔ engelli — `gunes patlamasi var mi` · internet
- ⛔ engelli — `gunes patlamalari` · internet
- ⛔ engelli — `gunes etkinligi` · internet
- ⛔ engelli — `gozlem konumumu guncelle` · konum
- ⛔ engelli — `konumumu gokyuzu icin kullan` · konum
- ✓ taklitte geçti — `gozlemevi`
- ✓ taklitte geçti — `astronomi komutlari`
- ✓ taklitte geçti — `gozlemevi testi`

### gorev (5)

- ✓ taklitte geçti — `gorevlerim`
- ✓ taklitte geçti — `gorev agi`
- ✓ taklitte geçti — `gorev agim`
- ✓ taklitte geçti — `hedeflerimin durumu`
- ✓ taklitte geçti — `otonom gorevler`

### guardian (2)

- ✓ taklitte geçti — `sağlık raporu`
- ✓ taklitte geçti — `bekçi raporu`

### gunluk (14)

- ✓ taklitte geçti — `faturalarım`
- ✓ taklitte geçti — `faturalar`
- ✓ taklitte geçti — `aboneliklerim`
- ✓ taklitte geçti — `abonelikler`
- ✓ taklitte geçti — `önemli günler`
- ✓ taklitte geçti — `doğum günleri`
- ✓ taklitte geçti — `önemli günlerim`
- ✓ taklitte geçti — `yakıt raporu`
- ✓ taklitte geçti — `yakıt durumu`
- ✓ taklitte geçti — `yakıt giderim`
- ✓ taklitte geçti — `benzin raporu`
- ✓ taklitte geçti — `ne kadar yakıt yaktım`
- ✓ taklitte geçti — `günlük araçlar`
- ✓ taklitte geçti — `pratik araçlar`

### harita (5)

- ✓ taklitte geçti — `burasi`
- ◇ ekran açık olmalı — `buradan` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `konumum`
- ✓ taklitte geçti — `bulundugum yer`
- ✓ taklitte geçti — `bulundugum konum`

### hiper (23)

- ✓ taklitte geçti — `zinciri dogrula`
- ✓ taklitte geçti — `denetim izini dogrula`
- ✓ taklitte geçti — `kayitlar degistirilmis mi`
- ✓ taklitte geçti — `denetim zinciri`
- ✓ taklitte geçti — `ozellik testi`
- ✓ taklitte geçti — `ozellik tabanli test`
- ✓ taklitte geçti — `rastgele test`
- ✓ taklitte geçti — `omega mimarisi durumu`
- ✓ taklitte geçti — `omega mimarisi`
- ✓ taklitte geçti — `omega mimari durumu`
- ✓ taklitte geçti — `omega mimari`
- ✓ taklitte geçti — `omega intelligence architecture`
- ✓ taklitte geçti — `omega intelligence`
- ✓ taklitte geçti — `100 sistem durumu`
- ✓ taklitte geçti — `hiper gercek zamanli durumu`
- ✓ taklitte geçti — `hiper gercek zamanli`
- ✓ taklitte geçti — `hyper realtime intelligence`
- ✓ taklitte geçti — `hyper realtime`
- ✓ taklitte geçti — `hiper zeka durumu`
- ✓ taklitte geçti — `omega testi`
- ✓ taklitte geçti — `hiper testi`
- ✓ taklitte geçti — `cift islem korumasi`
- ✓ taklitte geçti — `idempotent durum`

### hivemind (12)

- ✓ taklitte geçti — `hive testi`
- ✓ taklitte geçti — `kolektif zeka testi`
- ✓ taklitte geçti — `hive mind testi`
- ✓ taklitte geçti — `ajan karnesi`
- ✓ taklitte geçti — `ajanlarin performansi`
- ✓ taklitte geçti — `ajan performansi`
- ✓ taklitte geçti — `ortak bilgi agi`
- ✓ taklitte geçti — `ajan bilgi agi`
- ✓ taklitte geçti — `bilgi agi`
- ✓ taklitte geçti — `hive durumu`
- ✓ taklitte geçti — `hive mind`
- ✓ taklitte geçti — `kolektif zeka`

### hizli (6)

- ✓ taklitte geçti — `birakma riski`
- ✓ taklitte geçti — `riskli hastalar`
- ✓ taklitte geçti — `hasta riski`
- ✓ taklitte geçti — `komut paleti`
- ✓ taklitte geçti — `palet`
- ✓ taklitte geçti — `ara`

### holoprism (68)

- ✓ taklitte geçti — `holoprism`
- ✓ taklitte geçti — `holoprism komutlari`
- ✓ taklitte geçti — `holoprism x`
- ✓ taklitte geçti — `holoprism testi`
- ✓ taklitte geçti — `anatomi kaynaklari`
- ✓ taklitte geçti — `kaynaklar ve sinirlar`
- ✓ taklitte geçti — `anatomi sinirlari`
- ✓ taklitte geçti — `hareketlerim`
- ✓ taklitte geçti — `kisisel hareketlerim`
- ✓ taklitte geçti — `ogrendigin hareketler`
- ✓ taklitte geçti — `kalman ac`
- ✓ taklitte geçti — `kalman kapat`
- ✓ taklitte geçti — `tahmin ac`
- ✓ taklitte geçti — `tahmin kapat`
- ✓ taklitte geçti — `hareket tahmini ac`
- ✓ taklitte geçti — `hareket tahmini kapat`
- ✓ taklitte geçti — `fizik ac`
- ✓ taklitte geçti — `fizik kapat`
- ✓ taklitte geçti — `fizik modu ac`
- ✓ taklitte geçti — `fizik modu kapat`
- ✓ taklitte geçti — `hassasiyet ac`
- ✓ taklitte geçti — `hassasiyet kapat`
- ✓ taklitte geçti — `uyarlanir hassasiyet ac`
- ✓ taklitte geçti — `uyarlanir hassasiyet kapat`
- ✓ taklitte geçti — `hacim ac`
- ✓ taklitte geçti — `mr ac`
- ✓ taklitte geçti — `bt ac`
- ✓ taklitte geçti — `mr bt ac`
- ✓ taklitte geçti — `mr goruntusu ac`
- ✓ taklitte geçti — `dicom ac`
- ✓ taklitte geçti — `nifti ac`
- ✓ taklitte geçti — `nesneyi ayir`
- ✓ taklitte geçti — `nesne ayir`
- ✓ taklitte geçti — `segmentasyon`
- ✓ taklitte geçti — `goruntuyu ayir`
- ✓ taklitte geçti — `mekanik model goster`
- ✓ taklitte geçti — `mekanik model`
- ✓ taklitte geçti — `disli sistemi goster`
- ✓ taklitte geçti — `disli sistemi`
- ✓ taklitte geçti — `disli goster`
- ✓ taklitte geçti — `disli`
- ✓ taklitte geçti — `disliler`
- ⛔ engelli — `hareket aktarimi ac` · internet
- ⛔ engelli — `hareket aktarimi` · internet
- ⛔ engelli — `hareketimi modele aktar ac` · internet
- ⛔ engelli — `hareketimi modele aktar` · internet
- ⛔ engelli — `hareketimi aktar ac` · internet
- ⛔ engelli — `hareketimi aktar` · internet
- ✓ taklitte geçti — `hareket aktarimini kapat`
- ✓ taklitte geçti — `coklu secim ac`
- ✓ taklitte geçti — `coklu secim`
- ✓ taklitte geçti — `coklu secimi kapat`
- ✓ taklitte geçti — `coklu gorunum ac`
- ✓ taklitte geçti — `coklu gorunum`
- ✓ taklitte geçti — `coklu gorunumu kapat`
- ✓ taklitte geçti — `notlarim`
- ✓ taklitte geçti — `anatomi notlarim`
- ✓ taklitte geçti — `notlari sil`
- ✓ taklitte geçti — `lifleri kapat`
- ✓ taklitte geçti — `elle kesit ac`
- ✓ taklitte geçti — `elle kesit`
- ✓ taklitte geçti — `egik kesiti kapat`
- ✓ taklitte geçti — `dilimi kapat`
- ✓ taklitte geçti — `kesit sifirla`
- ✓ taklitte geçti — `yuzey gorunumu`
- ✓ taklitte geçti — `izo yuzey`
- ✓ taklitte geçti — `mip gorunumu`
- ✓ taklitte geçti — `maksimum yogunluk`

### ikiz (26)

- ✓ taklitte geçti — `ikiz testi`
- ✓ taklitte geçti — `temsilci testi`
- ✓ taklitte geçti — `basari motoru testi`
- ✓ taklitte geçti — `dijital ikiz`
- ✓ taklitte geçti — `dijital ikizim`
- ✓ taklitte geçti — `ikizim`
- ✓ taklitte geçti — `uzman modunu kapat`
- ✓ taklitte geçti — `firsat uret`
- ✓ taklitte geçti — `yeni firsatlar`
- ✓ taklitte geçti — `firsat yarat`
- ✓ taklitte geçti — `sorunlarimi kesfet`
- ✓ taklitte geçti — `kendiliginden inovasyon`
- ✓ taklitte geçti — `hayatimdaki sorunlar`
- ✓ taklitte geçti — `yasam optimizasyonu`
- ✓ taklitte geçti — `zamanimi optimize et`
- ✓ taklitte geçti — `verimimi artir`
- ✓ taklitte geçti — `baglantilar`
- ✓ taklitte geçti — `baglanti zekasi`
- ✓ taklitte geçti — `cihazlari kesfet`
- ✓ taklitte geçti — `neye baglanabilirsin`
- ✓ taklitte geçti — `gerceklik modeli`
- ✓ taklitte geçti — `hayat modelim`
- ✓ taklitte geçti — `hayatimin modeli`
- ✓ taklitte geçti — `basari planini baslat`
- ◐ yalnız yükleniyor görüldü — `temsilci`
- ◐ yalnız yükleniyor görüldü — `temsilci ve basari`

### iletisim (29)

- ✓ taklitte geçti — `nasil konusuyorum`
- ✓ taklitte geçti — `tarz uyumunu kapat`
- ✓ taklitte geçti — `tarz uyumunu durdur`
- ✓ taklitte geçti — `tarz uyumunu ac`
- ✓ taklitte geçti — `tarz uyumunu baslat`
- ✓ taklitte geçti — `uyandirma kelimesini ac`
- ✓ taklitte geçti — `uyandirma kelimesini etkinlestir`
- ✓ taklitte geçti — `uyandirma kelimesin ac`
- ✓ taklitte geçti — `uyandirma kelimesin etkinlestir`
- ✓ taklitte geçti — `hey saturnu ac`
- ✓ taklitte geçti — `hey saturn ac`
- ✓ taklitte geçti — `saturn deyince dinle`
- ✓ taklitte geçti — `satun deyince dinle`
- ✓ taklitte geçti — `uyandirma kelimesini kapat`
- ✓ taklitte geçti — `uyandirma kelimesini durdur`
- ✓ taklitte geçti — `uyandirma kelimesin kapat`
- ✓ taklitte geçti — `uyandirma kelimesin durdur`
- ✓ taklitte geçti — `surekli dinlemeyi kapat`
- ✓ taklitte geçti — `ses testi`
- ✓ taklitte geçti — `sesli iletisim testi`
- ✓ taklitte geçti — `konusma testi`
- ✓ taklitte geçti — `ses gecikmesi`
- ✓ taklitte geçti — `gecikme olc`
- ✓ taklitte geçti — `ne kadar hizli cevap veriyorsun`
- ✓ taklitte geçti — `cevap gecikmesi`
- ✓ taklitte geçti — `konusma tarzim`
- ✓ taklitte geçti — `tarzim`
- ✓ taklitte geçti — `uslubum`
- ✓ taklitte geçti — `tarzima uy`

### insa (8)

- ◐ yalnız yükleniyor görüldü — `uretim testi`
- ◐ yalnız yükleniyor görüldü — `uretken zeka testi`
- ◐ yalnız yükleniyor görüldü — `arac gelistirme testi`
- ⛔ engelli — `modulu kur`
- ⛔ engelli — `modulu yukle`
- ✓ taklitte geçti — `modullerim`
- ✓ taklitte geçti — `moduller`
- ✓ taklitte geçti — `kurulu moduller`

### irade (10)

- ✓ taklitte geçti — `amac panosu`
- ✓ taklitte geçti — `amaclarim nasil gidiyor`
- ✓ taklitte geçti — `amac durumu`
- ✓ taklitte geçti — `hedeflerim nasil gidiyor`
- ✓ taklitte geçti — `amaclarima ne kadar yakinim`
- ✓ taklitte geçti — `oneri zamanlamasi`
- ✓ taklitte geçti — `hangi saatlerde oneri`
- ✓ taklitte geçti — `oz onarim`
- ✓ taklitte geçti — `hata kaydi`
- ✓ taklitte geçti — `ne bozuldu`

### iz (3)

- ✓ taklitte geçti — `teshis`
- ✓ taklitte geçti — `surum kimligi`
- ✓ taklitte geçti — `saglayicilari sina`

### izle (19)

- ✓ taklitte geçti — `altin`
- ✓ taklitte geçti — `gram altin`
- ✓ taklitte geçti — `ons`
- ✓ taklitte geçti — `gold`
- ⛔ engelli — `paxg` · internet
- ✓ taklitte geçti — `dolar`
- ✓ taklitte geçti — `usd`
- ◐ yalnız yükleniyor görüldü — `dolar kuru`
- ⛔ engelli — `usdtry` · internet
- ✓ taklitte geçti — `izleme listem`
- ✓ taklitte geçti — `izleme listesi`
- ✓ taklitte geçti — `neleri izliyorsun`
- ✓ taklitte geçti — `arka plan bekçisi`
- ✓ taklitte geçti — `kapalıyken de haber ver`
- ✓ taklitte geçti — `kapalıyken haber ver`
- ✓ taklitte geçti — `uygulama kapalıyken bildirim`
- ✓ taklitte geçti — `piyasa özeti`
- ✓ taklitte geçti — `canlı piyasa özeti`
- ✓ taklitte geçti — `anlık piyasa özeti`

### kahin (9)

- ✓ taklitte geçti — `tahmin ver`
- ✓ taklitte geçti — `tahmin et`
- ✓ taklitte geçti — `tahmin yap`
- ◐ yalnız yükleniyor görüldü — `piyasa tahmini`
- ✓ taklitte geçti — `tahminler`
- ✓ taklitte geçti — `ne olacak piyasa`
- ◐ yalnız yükleniyor görüldü — `kahin karnesi`
- ◐ yalnız yükleniyor görüldü — `kahin karne`
- ✓ taklitte geçti — `kahin sicili`

### kesif (6)

- ✓ taklitte geçti — `bilim testi`
- ✓ taklitte geçti — `arastirma testi`
- ✓ taklitte geçti — `bilimsel arastirma testi`
- ✓ taklitte geçti — `sanal deney`
- ✓ taklitte geçti — `deney tasarla`
- ✓ taklitte geçti — `guc analizi`

### kesif573 (1)

- denetim_bekliyor — `yayın radarını aç`

### kesin (4)

- ✓ taklitte geçti — `piyasa panosu`
- ✓ taklitte geçti — `borsa fiyatlarını göster`
- ✓ taklitte geçti — `kripto fiyatlarını göster`
- ✓ taklitte geçti — `döviz kurlarını göster`

### klinik (10)

- ✓ taklitte geçti — `gün sonu raporu`
- ✓ taklitte geçti — `gün sonu`
- ✓ taklitte geçti — `günü kapat`
- ✓ taklitte geçti — `bugünün özeti`
- ✓ taklitte geçti — `takip listesi`
- ✓ taklitte geçti — `gelmeyen hastalar`
- ✓ taklitte geçti — `kayıp hastalar`
- ◐ yalnız yükleniyor görüldü — `kasa grafiği`
- ✓ taklitte geçti — `kazanç grafiği`
- ✓ taklitte geçti — `gelir grafiği`

### klinik2 (22)

- ✓ taklitte geçti — `anket sonuçları`
- ✓ taklitte geçti — `anket özeti`
- ✓ taklitte geçti — `anket raporu`
- ✓ taklitte geçti — `memnuniyet sonuçları`
- ✓ taklitte geçti — `memnuniyet özeti`
- ✓ taklitte geçti — `memnuniyet raporu`
- ✓ taklitte geçti — `stokları kontrol et`
- ✓ taklitte geçti — `stokları durumu`
- ✓ taklitte geçti — `stokları uyarısı`
- ✓ taklitte geçti — `stoklar kontrol et`
- ✓ taklitte geçti — `stoklar durumu`
- ✓ taklitte geçti — `stoklar uyarısı`
- ✓ taklitte geçti — `stokı kontrol et`
- ✓ taklitte geçti — `stokı durumu`
- ✓ taklitte geçti — `stokı uyarısı`
- ✓ taklitte geçti — `stok kontrol et`
- ✓ taklitte geçti — `stok durumu`
- ✓ taklitte geçti — `stok uyarısı`
- ✓ taklitte geçti — `tercümanı kapat`
- ✓ taklitte geçti — `tercümanı durdur`
- ✓ taklitte geçti — `tercüman kapat`
- ✓ taklitte geçti — `tercüman durdur`

### kolay (43)

- ✓ taklitte geçti — `kolay testi`
- ✓ taklitte geçti — `zahmetsiz asistan testi`
- ✓ taklitte geçti — `zahmetsiz asistan`
- ✓ taklitte geçti — `kolay asistan`
- ✓ taklitte geçti — `kisa yollarim`
- ✓ taklitte geçti — `kisayollarim`
- ✓ taklitte geçti — `bitti`
- ✓ taklitte geçti — `ogrenmeyi iptal et`
- ✓ taklitte geçti — `yarim islerim`
- ✓ taklitte geçti — `kaldigim yerden`
- ✓ taklitte geçti — `nerede kalmistik`
- ✓ taklitte geçti — `yarim kalanlar`
- ✓ taklitte geçti — `taslagi getir`
- ✓ taklitte geçti — `yarina hazirla`
- ✓ taklitte geçti — `hazirlik`
- ✓ taklitte geçti — `akilli hazirlik`
- ✓ taklitte geçti — `yarina hazir miyim`
- ✓ taklitte geçti — `fikirlerim`
- ✓ taklitte geçti — `bugunun fikirleri`
- ✓ taklitte geçti — `fikir uret`
- ✓ taklitte geçti — `aliskanlik oruntulerim`
- ✓ taklitte geçti — `aliskanliklarimi ogren`
- ✓ taklitte geçti — `rutinlerimi analiz et`
- ✓ taklitte geçti — `inovasyon`
- ✓ taklitte geçti — `inovasyon motoru`
- ✓ taklitte geçti — `isimi nasil kolaylastiririm`
- ✓ taklitte geçti — `onemlileri sec`
- ✓ taklitte geçti — `sadece onemlileri`
- ✓ taklitte geçti — `onemli olanlar`
- ✓ taklitte geçti — `beni ilgilendirenler`
- ✓ taklitte geçti — `arka planda neler yaptin`
- ✓ taklitte geçti — `gorunmez calisma`
- ✓ taklitte geçti — `arka plan isleri`
- ✓ taklitte geçti — `rahatsiz etme`
- ✓ taklitte geçti — `sessiz mod`
- ✓ taklitte geçti — `rahatsiz etmeyi kapat`
- ✓ taklitte geçti — `sessiz modu kapat`
- ✓ taklitte geçti — `sessizlik durumu`
- ✓ taklitte geçti — `akilli sessizlik`
- ✓ taklitte geçti — `proaktif kartlari kapat`
- ✓ taklitte geçti — `komutsuz yardimi kapat`
- ✓ taklitte geçti — `proaktif kartlari ac`
- ✓ taklitte geçti — `komutsuz yardimi ac`

### komuta (20)

- ✓ taklitte geçti — `komuta merkezi`
- ✓ taklitte geçti — `komuta paneli`
- ✓ taklitte geçti — `jarvis komutlari`
- ✓ taklitte geçti — `komutlari`
- ✓ taklitte geçti — `yetenek komutlari`
- ✓ taklitte geçti — `komutlar paneli`
- ✓ taklitte geçti — `komuta testi`
- ✓ taklitte geçti — `normal mod`
- ✓ taklitte geçti — `normal moda don`
- ✓ taklitte geçti — `modu kapat`
- ✓ taklitte geçti — `mod kapat`
- ✓ taklitte geçti — `aktif mod`
- ✓ taklitte geçti — `hangi moddasin`
- ✓ taklitte geçti — `zeka modu`
- ✓ taklitte geçti — `calisma alanlarim`
- ✓ taklitte geçti — `dondurulmus alanlar`
- ✓ taklitte geçti — `yedek planlarim`
- ✓ taklitte geçti — `alternatiflerim`
- ✓ taklitte geçti — `olay kurallarim`
- ✓ taklitte geçti — `sensor kurallarim`

### kontrol (16)

- ✓ taklitte geçti — `tuslarim`
- ✓ taklitte geçti — `klavye kisayollarim`
- ✓ taklitte geçti — `kisayol tuslari`
- ✓ taklitte geçti — `hiz olcumu`
- ✓ taklitte geçti — `hiz raporu`
- ✓ taklitte geçti — `ne kadar hizlisin`
- ✓ taklitte geçti — `hizli misin`
- ✓ taklitte geçti — `oneri ciplerini kapat`
- ✓ taklitte geçti — `cipleri kapat`
- ✓ taklitte geçti — `oneri ciplerini ac`
- ✓ taklitte geçti — `cipleri ac`
- ✓ taklitte geçti — `ust duzey kontrol`
- ✓ taklitte geçti — `kontrol komutlari`
- ✓ taklitte geçti — `elle ve sozle kontrol`
- ✓ taklitte geçti — `kontrol testi`
- ✓ taklitte geçti — `ust duzey kontrol testi`

### kure (53)

- ✓ taklitte geçti — `dunya haritasi`
- ✓ taklitte geçti — `kuresel gorus`
- ✓ taklitte geçti — `kuresel harita`
- ✓ taklitte geçti — `dunya haritasini ac`
- ✓ taklitte geçti — `kure`
- ⛔ engelli — `deprem radari` · internet
- ⛔ engelli — `depremler haritada` · internet
- ⛔ engelli — `son depremler haritada` · internet
- ⛔ engelli — `deprem haritasi` · internet
- ✓ taklitte geçti — `canli depremler`
- ✓ taklitte geçti — `afet haritasi`
- ✓ taklitte geçti — `dogal afetler`
- ✓ taklitte geçti — `yanginlar haritada`
- ✓ taklitte geçti — `dunyadaki afetler`
- ✓ taklitte geçti — `afetler`
- ✓ taklitte geçti — `yagis radari`
- ✓ taklitte geçti — `hava radari`
- ✓ taklitte geçti — `radar`
- ✓ taklitte geçti — `yagmur radari`
- ✓ taklitte geçti — `radari ac`
- ⛔ engelli — `ucuslar` · bilgisayar yardımcısı
- ⛔ engelli — `ucuslari goster` · bilgisayar yardımcısı
- ⛔ engelli — `ustumdeki ucaklar` · bilgisayar yardımcısı
- ⛔ engelli — `yakindaki ucaklar` · bilgisayar yardımcısı
- ⛔ engelli — `ucus haritasi` · bilgisayar yardımcısı
- ✓ taklitte geçti — `uydu goruntusu`
- ✓ taklitte geçti — `uydudan goster`
- ✓ taklitte geçti — `uydu haritasi`
- ✓ taklitte geçti — `uydu`
- ⛔ engelli — `3b dunya` · internet
- ⛔ engelli — `3d dunya` · internet
- ⛔ engelli — `3b kure` · internet
- ⛔ engelli — `uc boyutlu dunya` · internet
- ✓ taklitte geçti — `burayi arastir`
- ✓ taklitte geçti — `bu bolgeyi arastir`
- ✓ taklitte geçti — `bolge raporu`
- ✓ taklitte geçti — `veri kaynaklari`
- ✓ taklitte geçti — `kuresel kaynaklar`
- ✓ taklitte geçti — `kaynaklarin durumu`
- ✓ taklitte geçti — `kuresel gorus durumu`
- ✓ taklitte geçti — `global vision`
- ✓ taklitte geçti — `kuresel gorus ve navigasyon`
- ✓ taklitte geçti — `global vision durumu`
- ✓ taklitte geçti — `kuresel gorus testi`
- ✓ taklitte geçti — `kure testi`
- ✓ taklitte geçti — `harita uygulamalari`
- ✓ taklitte geçti — `baska uygulamada ac`
- ✓ taklitte geçti — `worldviewda ac`
- ✓ taklitte geçti — `uygulamada ac`
- ✓ taklitte geçti — `bolgesel uyarilari kapat`
- ✓ taklitte geçti — `cografi uyarilari kapat`
- ✓ taklitte geçti — `bolgesel uyarilari ac`
- ✓ taklitte geçti — `cografi uyarilari ac`

### kurtarma (15)

- ✓ taklitte geçti — `kurtarma modu`
- ✓ taklitte geçti — `sistemi kurtar`
- ✓ taklitte geçti — `takildin`
- ✓ taklitte geçti — `takildin mi`
- ✓ taklitte geçti — `takilmayi gider`
- ✓ taklitte geçti — `mikrofonu test et`
- ⛔ engelli — `mikrofon testi` · mikrofon
- ⛔ engelli — `mikrofonum calisiyor mu` · mikrofon
- ⛔ engelli — `beni duyuyor musun` · mikrofon
- ⛔ engelli — `beni duyuyor` · mikrofon
- ⛔ engelli — `mikrofonum calisiyor` · mikrofon
- ⛔ engelli — `son hatalar`
- ✓ taklitte geçti — `hata gunlugu`
- ✓ taklitte geçti — `hata kaydini temizle`
- ✓ taklitte geçti — `hatalari temizle`

### live (25)

- ✓ taklitte geçti — `canlı modu aç`
- ✓ taklitte geçti — `canlı modu geç`
- ✓ taklitte geçti — `canlı modu başlat`
- ✓ taklitte geçti — `canlı modu`
- ✓ taklitte geçti — `canlı moda aç`
- ✓ taklitte geçti — `canlı moda geç`
- ✓ taklitte geçti — `canlı moda başlat`
- ✓ taklitte geçti — `canlı moda`
- ✓ taklitte geçti — `canlı mod aç`
- ✓ taklitte geçti — `canlı mod geç`
- ✓ taklitte geçti — `canlı mod başlat`
- ✓ taklitte geçti — `canlı mod`
- ✓ taklitte geçti — `canlı sohbete geç`
- ✓ taklitte geçti — `canlı sohbet başlat`
- ✓ taklitte geçti — `canlı sohbet`
- ✓ taklitte geçti — `canlı konuşalım`
- ✓ taklitte geçti — `canlı modu kapat`
- ✓ taklitte geçti — `canlı modu çık`
- ✓ taklitte geçti — `canlı modu bitir`
- ✓ taklitte geçti — `canlı moddan kapat`
- ✓ taklitte geçti — `canlı moddan çık`
- ✓ taklitte geçti — `canlı moddan bitir`
- ✓ taklitte geçti — `canlı mod kapat`
- ✓ taklitte geçti — `canlı mod çık`
- ✓ taklitte geçti — `canlı mod bitir`

### markets (26)

- ✓ taklitte geçti — `gramaltin`
- ✓ taklitte geçti — `gram`
- ◇ ekran açık olmalı — `has altin` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `ons altin`
- ✓ taklitte geçti — `xau`
- ✓ taklitte geçti — `amerikan dolari`
- ✓ taklitte geçti — `euro`
- ✓ taklitte geçti — `eur`
- ✓ taklitte geçti — `avro`
- ✓ taklitte geçti — `sterlin`
- ✓ taklitte geçti — `gbp`
- ✓ taklitte geçti — `pound`
- ✓ taklitte geçti — `frank`
- ✓ taklitte geçti — `chf`
- ✓ taklitte geçti — `isvicre frangi`
- ⛔ engelli — `sol` · internet
- ⛔ engelli — `xrp` · internet
- ⛔ engelli — `bnb` · internet
- ⛔ engelli — `doge` · internet
- ⛔ engelli — `ada` · internet
- ⛔ engelli — `avax` · internet
- ⛔ engelli — `trx` · internet
- ⛔ engelli — `ton` · internet
- ⛔ engelli — `link` · internet
- ⛔ engelli — `dot` · internet
- ⛔ engelli — `ltc` · internet

### medya (69)

- ✓ taklitte geçti — `medya testi`
- ◇ ekran açık olmalı — `tam ekran yap` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `tam ekran` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `videoyu tam ekran yap` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `tam ekrana al` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `tam ekrandan cik`
- ✓ taklitte geçti — `pencereyi kucult`
- ✓ taklitte geçti — `videoyu kucult`
- ✓ taklitte geçti — `pencereyi buyut`
- ✓ taklitte geçti — `videoyu buyut`
- ✓ taklitte geçti — `ekrani kapla`
- ✓ taklitte geçti — `simge durumuna kucult`
- ◇ ekran açık olmalı — `asagi indir` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `pencereler`
- ✓ taklitte geçti — `acik pencereler`
- ✓ taklitte geçti — `tum pencereleri kapat`
- ✓ taklitte geçti — `pencereleri kapat`
- ✓ taklitte geçti — `on ekrani tamamen temizle`
- ✓ taklitte geçti — `yan yana diz`
- ✓ taklitte geçti — `pencereleri diz`
- ✓ taklitte geçti — `kontrolu al`
- ✓ taklitte geçti — `kontrol bende`
- ✓ taklitte geçti — `elle kontrol`
- ✓ taklitte geçti — `kontrolu birak`
- ✓ taklitte geçti — `devam et satürn`
- ✓ taklitte geçti — `sen devam et`
- ⛔ engelli — `asagi kaydir`
- ✓ taklitte geçti — `asagi in`
- ✓ taklitte geçti — `sayfayi kaydir`
- ⛔ engelli — `yukari kaydir`
- ✓ taklitte geçti — `yukari cik`
- ✓ taklitte geçti — `sayfanin basina git`
- ✓ taklitte geçti — `sayfa basina git`
- ◇ ekran açık olmalı — `en uste cik` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `bu sayfada ne var`
- ✓ taklitte geçti — `sayfayi ozetle`
- ✓ taklitte geçti — `bu video ne anlatiyor`
- ✓ taklitte geçti — `videoyu ozetle`
- ✓ taklitte geçti — `ekrani ozetle`
- ✓ taklitte geçti — `acik sayfayi ozetle`
- ✓ taklitte geçti — `altyaziyi goster`
- ✓ taklitte geçti — `transkript`
- ✓ taklitte geçti — `videonun transkripti`
- ✓ taklitte geçti — `altyazilari goster`
- ✓ taklitte geçti — `bilgisayara aktar`
- ✓ taklitte geçti — `bunu bilgisayara aktar`
- ✓ taklitte geçti — `bilgisayarda devam et`
- ✓ taklitte geçti — `telefona aktar`
- ✓ taklitte geçti — `bunu telefona aktar`
- ✓ taklitte geçti — `kaldigim yerden ac`
- ✓ taklitte geçti — `kaldigim yerden devam et`
- ✓ taklitte geçti — `yarim kalani ac`
- ✓ taklitte geçti — `en son izledigimi ac`
- ✓ taklitte geçti — `yarim kalan videolar`
- ✓ taklitte geçti — `kaldigim yerler`
- ✓ taklitte geçti — `yarim kalan sayfalar`
- ✓ taklitte geçti — `siradakiler`
- ✓ taklitte geçti — `medya sirasi`
- ✓ taklitte geçti — `sarki sirasi`
- ✓ taklitte geçti — `video sirasi`
- ✓ taklitte geçti — `sirayi temizle`
- ✓ taklitte geçti — `kuyrugu temizle`
- ✓ taklitte geçti — `dogrulama raporu`
- ✓ taklitte geçti — `acilislar dogrulandi mi`
- ✓ taklitte geçti — `son acilanlar`
- ⛔ engelli — `ilkini oynat` · internet
- ✓ taklitte geçti — `pencereyi kapat`
- ✓ taklitte geçti — `videoyu kapat`
- ✓ taklitte geçti — `sayfayi kapat`

### merkez (1)

- ✓ taklitte geçti — `sozluge ekle fizyovita`

### metabilis (33)

- ✓ taklitte geçti — `ustbilis motoru testi`
- ✓ taklitte geçti — `metacognition testi`
- ✓ taklitte geçti — `metabilis testi`
- ✓ taklitte geçti — `ustbilis motoru`
- ✓ taklitte geçti — `metacognition`
- ✓ taklitte geçti — `metabilis`
- ✓ taklitte geçti — `muhakeme denetimi`
- ✓ taklitte geçti — `muhakeme hatalarin`
- ✓ taklitte geçti — `muhakemeni denetle`
- ✓ taklitte geçti — `cevabini denetle`
- ✓ taklitte geçti — `belirsizlik analizi`
- ✓ taklitte geçti — `ne kadar belirsiz`
- ✓ taklitte geçti — `belirsizligi analiz et`
- ⛔ engelli — `sonucu duzelt`
- ⛔ engelli — `cevabini duzelt`
- ⛔ engelli — `hatani duzelt`
- ⛔ engelli — `cevabi duzelt`
- ✓ taklitte geçti — `dusunme yontemlerim`
- ✓ taklitte geçti — `dusunme yontemlerin`
- ✓ taklitte geçti — `alternatif yontemler`
- ✓ taklitte geçti — `kararlarimi degerlendir`
- ✓ taklitte geçti — `kararlarini degerlendir`
- ✓ taklitte geçti — `karar degerlendirmesi`
- ✓ taklitte geçti — `oz degerlendirme`
- ✓ taklitte geçti — `kanita dayali oz degerlendirme`
- ✓ taklitte geçti — `kendini degerlendir`
- ✓ taklitte geçti — `bilissel iyilestirme`
- ✓ taklitte geçti — `iyilestirme gunlugu`
- ✓ taklitte geçti — `bilissel iyilestirme yap`
- ✓ taklitte geçti — `iyilestirme derslerini sifirla`
- ✓ taklitte geçti — `uzmana danis`
- ✓ taklitte geçti — `uzman ajanlara sor`
- ✓ taklitte geçti — `uzmanlara danis`

### mimar (8)

- ✓ taklitte geçti — `aylik gelir grafigi`
- ✓ taklitte geçti — `aylik ciro grafigi`
- ✓ taklitte geçti — `aylik kazanc grafigi`
- ✓ taklitte geçti — `gelir grafigi`
- ✓ taklitte geçti — `ciro grafigi`
- ✓ taklitte geçti — `kazanc grafigi`
- ✓ taklitte geçti — `aylik gider grafigi`
- ✓ taklitte geçti — `gider grafigi`

### mucit (10)

- ✓ taklitte geçti — `mucit testi`
- ✓ taklitte geçti — `mucit zeka testi`
- ✓ taklitte geçti — `mucit zeka`
- ✓ taklitte geçti — `mucit`
- ✓ taklitte geçti — `arenam`
- ✓ taklitte geçti — `algoritma arenasi`
- ✓ taklitte geçti — `kristallerim`
- ✓ taklitte geçti — `gorunmeyeni kesfet`
- ✓ taklitte geçti — `gizli oruntuler`
- ✓ taklitte geçti — `kimsenin gormedigi`

### nesil (32)

- ✓ taklitte geçti — `yeni nesil testi`
- ✓ taklitte geçti — `yeni nesil zeka testi`
- ✓ taklitte geçti — `ileri zeka testi`
- ✓ taklitte geçti — `yeni nesil`
- ✓ taklitte geçti — `yeni nesil zeka`
- ✓ taklitte geçti — `ileri zeka`
- ✓ taklitte geçti — `dunya modeli`
- ✓ taklitte geçti — `dunya modelim`
- ✓ taklitte geçti — `kesif raporu`
- ✓ taklitte geçti — `kesif hedeflerim`
- ✓ taklitte geçti — `simdi kesfet`
- ✓ taklitte geçti — `sezgilerim`
- ✓ taklitte geçti — `sezgisel analiz`
- ✓ taklitte geçti — `gizli iliskiler`
- ✓ taklitte geçti — `ikizden uygula`
- ✓ taklitte geçti — `kaynak butcesi`
- ✓ taklitte geçti — `dinamik kaynak`
- ✓ taklitte geçti — `kolektif ogrenme`
- ✓ taklitte geçti — `kolektif ogrenme agi`
- ✓ taklitte geçti — `neden modelim`
- ✓ taklitte geçti — `merak sorulari`
- ✓ taklitte geçti — `bilgi bosluklari`
- ✓ taklitte geçti — `merak ve bilgi boslugu`
- ✓ taklitte geçti — `merak sorusunu arastir`
- ✓ taklitte geçti — `anayasa`
- ✓ taklitte geçti — `bilissel anayasa`
- ✓ taklitte geçti — `anayasan`
- ✓ taklitte geçti — `supervizor raporu`
- ✓ taklitte geçti — `supervizor`
- ✓ taklitte geçti — `ust zeka raporu`
- ✓ taklitte geçti — `supervizor tam test`
- ✓ taklitte geçti — `supervizor tam denetim`

### nexus (10)

- ✓ taklitte geçti — `nexus`
- ✓ taklitte geçti — `nexus durumu`
- ✓ taklitte geçti — `nexus advanced technology`
- ✓ taklitte geçti — `nexus teknolojileri`
- ✓ taklitte geçti — `nexus olcumu`
- ✓ taklitte geçti — `nexus performansi`
- ✓ taklitte geçti — `nexus testi`
- ✓ taklitte geçti — `son islemin kaniti`
- ✓ taklitte geçti — `kritik islem kaniti`
- ✓ taklitte geçti — `islem kaniti`

### odak (14)

- ✓ taklitte geçti — `ses odagi komutlari`
- ✓ taklitte geçti — `ses odagi yardim`
- ✓ taklitte geçti — `ses odagini ac`
- ✓ taklitte geçti — `ses odagi ac`
- ✓ taklitte geçti — `sadece konusana odaklan`
- ✓ taklitte geçti — `disaridaki seslere tepki verme`
- ✓ taklitte geçti — `disaridan gelen seslere tepki verme`
- ✓ taklitte geçti — `ortam seslerini yok say`
- ✓ taklitte geçti — `ses odagini kapat`
- ✓ taklitte geçti — `ses odagi kapat`
- ✓ taklitte geçti — `ortam seslerini dinle`
- ✓ taklitte geçti — `ses odagi durumu`
- ✓ taklitte geçti — `ses odagi`
- ✓ taklitte geçti — `ses odagi testi`

### omega (132)

- ✓ taklitte geçti — `acil durdur`
- ✓ taklitte geçti — `acil stop`
- ✓ taklitte geçti — `acil durum durdur`
- ✓ taklitte geçti — `her seyi durdur`
- ✓ taklitte geçti — `tum otonomiyi durdur`
- ✓ taklitte geçti — `acil durdurmayi kaldir`
- ✓ taklitte geçti — `acil durdurmayi kapat`
- ✓ taklitte geçti — `otonomiyi geri ac`
- ✓ taklitte geçti — `durdurmayi kaldir`
- ✓ taklitte geçti — `omega`
- ✓ taklitte geçti — `omega durumu`
- ✓ taklitte geçti — `omega panosu`
- ✓ taklitte geçti — `jarvis omega`
- ✓ taklitte geçti — `150 madde`
- ✓ taklitte geçti — `planin durumu`
- ✓ taklitte geçti — `eksik yeteneklerin`
- ✓ taklitte geçti — `yetenek haritasi`
- ✓ taklitte geçti — `omega tam liste`
- ✓ taklitte geçti — `omega oz testi`
- ✓ taklitte geçti — `motorlari test et`
- ✓ taklitte geçti — `calisma dongun`
- ✓ taklitte geçti — `calisma dongusu`
- ✓ taklitte geçti — `nasil dusunuyorsun`
- ✓ taklitte geçti — `bilissel modelin`
- ✓ taklitte geçti — `ajanlar`
- ✓ taklitte geçti — `ajanlarim`
- ✓ taklitte geçti — `ajan listesi`
- ✓ taklitte geçti — `hipotezler`
- ✓ taklitte geçti — `hipotezlerim`
- ✓ taklitte geçti — `riskleri tara`
- ✓ taklitte geçti — `risk taramasi`
- ✓ taklitte geçti — `yaklasan riskler`
- ✓ taklitte geçti — `olasi riskler`
- ⛔ engelli — `araci kur`
- ⛔ engelli — `aracı kur`
- ✓ taklitte geçti — `araclarim`
- ✓ taklitte geçti — `urettigin araclar`
- ✓ taklitte geçti — `kendi araclarin`
- ✓ taklitte geçti — `onarim testi`
- ✓ taklitte geçti — `onarim tatbikati`
- ✓ taklitte geçti — `kendini onarma testi`
- ✓ taklitte geçti — `kendini onarmayi test et`
- ✓ taklitte geçti — `onarim durumu`
- ✓ taklitte geçti — `kendini onarma`
- ✓ taklitte geçti — `kendini onar durumu`
- ✓ taklitte geçti — `onarim`
- ✓ taklitte geçti — `saglik kontrolu`
- ✓ taklitte geçti — `surum saglik kontrolu`
- ✓ taklitte geçti — `surum kontrolu`
- ✓ taklitte geçti — `optimize et`
- ✓ taklitte geçti — `performansi iyilestir`
- ✓ taklitte geçti — `bellegi temizle`
- ✓ taklitte geçti — `hizlandir`
- ✓ taklitte geçti — `onceki surume don`
- ✓ taklitte geçti — `eski surume don`
- ✓ taklitte geçti — `kararli surume don`
- ✓ taklitte geçti — `en son surume don`
- ↻ sayfa yenilendi — `son surume gec` · komut sayfayı yeniledi (taklitte sonucu ölçülemedi)
- ✓ taklitte geçti — `guncel surume don`
- ↻ sayfa yenilendi — `performans analizi` · komut sayfayı yeniledi (taklitte sonucu ölçülemedi)
- ✓ taklitte geçti — `darbogaz`
- ✓ taklitte geçti — `darbogazlar`
- ✓ taklitte geçti — `bellek sizintisi var mi`
- ✓ taklitte geçti — `sistem performansi`
- ⛔ engelli — `performans raporu`
- ✓ taklitte geçti — `performansin nasil`
- ⛔ engelli — `basari oranin`
- ✓ taklitte geçti — `denetim kaydi`
- ✓ taklitte geçti — `islem kaydi`
- ✓ taklitte geçti — `audit`
- ✓ taklitte geçti — `ruya gunlugu`
- ✓ taklitte geçti — `ruyalarin`
- ✓ taklitte geçti — `ne ruya gordun`
- ✓ taklitte geçti — `ruya raporu`
- ✓ taklitte geçti — `ruya motoru`
- ✓ taklitte geçti — `ruya motorun nasil calisiyor`
- ✓ taklitte geçti — `simdi ruya gor`
- ✓ taklitte geçti — `ruya motorunu calistir`
- ⛔ engelli — `emin misin`
- ⛔ engelli — `ne kadar eminsin`
- ⛔ engelli — `bu cevaba ne kadar guveniyorsun`
- ⛔ engelli — `guven olc`
- ⛔ engelli — `guvenini olc`
- ✓ taklitte geçti — `amaclarim celisiyor mu`
- ✓ taklitte geçti — `hedeflerim celisiyor mu`
- ✓ taklitte geçti — `amac celiskisi`
- ✓ taklitte geçti — `bilgi grafigi olustur`
- ✓ taklitte geçti — `bilgi grafigini guncelle`
- ✓ taklitte geçti — `bilgi grafigi`
- ✓ taklitte geçti — `bilgi grafigim`
- ✓ taklitte geçti — `celiskili bilgiler`
- ✓ taklitte geçti — `eski bilgiler`
- ✓ taklitte geçti — `yanlis bilgiler`
- ✓ taklitte geçti — `hafiza turleri`
- ✓ taklitte geçti — `hafizan nasil calisiyor`
- ✓ taklitte geçti — `guvenlik denetimi`
- ✓ taklitte geçti — `gelisim`
- ✓ taklitte geçti — `gelisimin`
- ✓ taklitte geçti — `gelisim gecmisi`
- ✓ taklitte geçti — `ne kadar gelistin`
- ✓ taklitte geçti — `otopilot`
- ✓ taklitte geçti — `omega otopilot`
- ✓ taklitte geçti — `otopilot durumu`
- ✓ taklitte geçti — `kendi basina ne kullandin`
- ✓ taklitte geçti — `kod analizi`
- ✓ taklitte geçti — `kodunu analiz et`
- ✓ taklitte geçti — `kendi kodunu incele`
- ✓ taklitte geçti — `kod taramasi`
- ✓ taklitte geçti — `eksik yeteneklerim`
- ✓ taklitte geçti — `neleri yapamiyorsun`
- ✓ taklitte geçti — `eksiklerin`
- ✓ taklitte geçti — `arac bekcisi`
- ✓ taklitte geçti — `araclarini test et`
- ⛔ engelli — `model durumu` · API anahtarı, internet
- ⛔ engelli — `modeller` · API anahtarı, internet
- ⛔ engelli — `hangi modeller` · API anahtarı, internet
- ⛔ engelli — `hangi model` · API anahtarı, internet
- ⛔ engelli — `coklu model` · API anahtarı, internet
- ⛔ engelli — `beyin durumu` · API anahtarı, internet
- ⛔ engelli — `modellerin` · API anahtarı, internet
- ✓ taklitte geçti — `ustbilis`
- ✓ taklitte geçti — `ustbilis raporu`
- ✓ taklitte geçti — `kendini nasil degerlendiriyorsun`
- ✓ taklitte geçti — `kararlarim`
- ✓ taklitte geçti — `karar karnesi`
- ✓ taklitte geçti — `karar gunlugu`
- ✓ taklitte geçti — `vizyon testi`
- ✓ taklitte geçti — `vizyon kriterleri`
- ✓ taklitte geçti — `vizyonu test et`
- ✓ taklitte geçti — `nihai vizyon`
- ✓ taklitte geçti — `kriterleri test et`
- ✓ taklitte geçti — `ortak ag`

### ongoru (32)

- ✓ taklitte geçti — `ongoru testi`
- ✓ taklitte geçti — `proaktif test`
- ✓ taklitte geçti — `proaktif asistan testi`
- ✓ taklitte geçti — `ihtiyac tahminim`
- ✓ taklitte geçti — `ihtiyac tahminlerin`
- ✓ taklitte geçti — `ne isteyecegimi biliyor musun`
- ✓ taklitte geçti — `beni tahmin et`
- ✓ taklitte geçti — `proje durumu`
- ✓ taklitte geçti — `projelerim nasil`
- ✓ taklitte geçti — `projelerin durumu`
- ✓ taklitte geçti — `proje ilerlemesi`
- ✓ taklitte geçti — `unuttuklarim`
- ✓ taklitte geçti — `unuttugum bir sey var mi`
- ✓ taklitte geçti — `unutulanlar`
- ✓ taklitte geçti — `neyi unuttum`
- ✓ taklitte geçti — `erken uyari`
- ✓ taklitte geçti — `erken uyarilar`
- ✓ taklitte geçti — `yaklasan sorunlar`
- ✓ taklitte geçti — `sorun var mi`
- ✓ taklitte geçti — `beni uyar`
- ✓ taklitte geçti — `zaman tasarrufum`
- ✓ taklitte geçti — `ne kadar zaman kazandim`
- ✓ taklitte geçti — `zaman kazancim`
- ✓ taklitte geçti — `zaman tasarrufu`
- ✓ taklitte geçti — `ekosistemim`
- ✓ taklitte geçti — `calisma ekosistemim`
- ✓ taklitte geçti — `benim icin ne ogrendin`
- ✓ taklitte geçti — `bana ozel ne ogrendin`
- ✓ taklitte geçti — `onerileri kapat`
- ✓ taklitte geçti — `tahmin onerilerini kapat`
- ✓ taklitte geçti — `onerileri ac`
- ✓ taklitte geçti — `tahmin onerilerini ac`

### orkestra (23)

- ✓ taklitte geçti — `orkestra testi`
- ✓ taklitte geçti — `zeka orkestrasi testi`
- ✓ taklitte geçti — `zeka orkestrasi`
- ✓ taklitte geçti — `orkestra durumu`
- ✓ taklitte geçti — `yapay zekalarim`
- ✓ taklitte geçti — `bagli yapay zekalar`
- ✓ taklitte geçti — `kok neden analizi`
- ✓ taklitte geçti — `sistem kok neden`
- ✓ taklitte geçti — `neden bozuluyor`
- ✓ taklitte geçti — `api baglayicilarim`
- ✓ taklitte geçti — `apilerim`
- ✓ taklitte geçti — `stratejik ongoru`
- ✓ taklitte geçti — `riskleri ongor`
- ✓ taklitte geçti — `firsatlari ongor`
- ✓ taklitte geçti — `oncu gostergeler`
- ✓ taklitte geçti — `sifir tekrar`
- ✓ taklitte geçti — `tekrar ettiklerim`
- ✓ taklitte geçti — `deneylerim`
- ✓ taklitte geçti — `buluslarim`
- ✓ taklitte geçti — `zeka evrimi`
- ✓ taklitte geçti — `dinamik zeka evrimi`
- ✓ taklitte geçti — `nasil gelistin`
- ✓ taklitte geçti — `projeye donustur`

### otonomi (44)

- ✓ taklitte geçti — `uyuyanlari modulleri uyandir`
- ✓ taklitte geçti — `uyuyanlari modulleri aktif et`
- ✓ taklitte geçti — `uyuyanlari modulleri ac`
- ✓ taklitte geçti — `uyuyanlari ozellikleri uyandir`
- ✓ taklitte geçti — `uyuyanlari ozellikleri aktif et`
- ✓ taklitte geçti — `uyuyanlari ozellikleri ac`
- ✓ taklitte geçti — `uyuyanlari kodlari uyandir`
- ✓ taklitte geçti — `uyuyanlari kodlari aktif et`
- ✓ taklitte geçti — `uyuyanlari kodlari ac`
- ✓ taklitte geçti — `uyuyanlari uyandir`
- ✓ taklitte geçti — `uyuyanlari aktif et`
- ✓ taklitte geçti — `uyuyanlari ac`
- ✓ taklitte geçti — `uyuyan modulleri uyandir`
- ✓ taklitte geçti — `uyuyan modulleri aktif et`
- ✓ taklitte geçti — `uyuyan modulleri ac`
- ✓ taklitte geçti — `uyuyan ozellikleri uyandir`
- ✓ taklitte geçti — `uyuyan ozellikleri aktif et`
- ✓ taklitte geçti — `uyuyan ozellikleri ac`
- ✓ taklitte geçti — `uyuyan kodlari uyandir`
- ✓ taklitte geçti — `uyuyan kodlari aktif et`
- ✓ taklitte geçti — `uyuyan kodlari ac`
- ✓ taklitte geçti — `uyuyan uyandir`
- ✓ taklitte geçti — `uyuyan aktif et`
- ✓ taklitte geçti — `uyuyan ac`
- ✓ taklitte geçti — `hepsini aktif et`
- ✓ taklitte geçti — `tum ozellikleri aktif et`
- ✓ taklitte geçti — `butun ozellikleri aktif et`
- ✓ taklitte geçti — `her seyi aktif et`
- ✓ taklitte geçti — `tum modulleri aktif et`
- ✓ taklitte geçti — `tum sistemi aktive et`
- ✓ taklitte geçti — `tum sistemi aktif et`
- ✓ taklitte geçti — `her seyi ac`
- ✓ taklitte geçti — `otonomi merkezi`
- ✓ taklitte geçti — `guvenli otonomi`
- ✓ taklitte geçti — `otonomi paneli`
- ✓ taklitte geçti — `otonomi testi`
- ✓ taklitte geçti — `gelisim defteri`
- ✓ taklitte geçti — `degisiklik defteri`
- ✓ taklitte geçti — `otonom degisiklikler`
- ✓ taklitte geçti — `son otonom degisikligi geri al`
- ✓ taklitte geçti — `saglik puani`
- ✓ taklitte geçti — `sistem saglik puani`
- ✓ taklitte geçti — `evrensel kontrol`
- ✓ taklitte geçti — `cihazlari tek komutla yonet`

### oztest (6)

- ✓ taklitte geçti — `sistem testi`
- ✓ taklitte geçti — `oz test`
- ✓ taklitte geçti — `oztest`
- ✓ taklitte geçti — `kendini test et`
- ✓ taklitte geçti — `tum sistemi test et`
- ✓ taklitte geçti — `calisiyor musun`

### pencere (5)

- ◇ ekran açık olmalı — `bunu kapat` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `paneli kapat`
- ✓ taklitte geçti — `pencereyi kapat`
- ✓ taklitte geçti — `hepsini kapat`
- ✓ taklitte geçti — `tum pencereleri kapat`

### picks (4)

- ✓ taklitte geçti — `seçim sicilim`
- ✓ taklitte geçti — `haftalık sicil`
- ✓ taklitte geçti — `token sicilim`
- ✓ taklitte geçti — `seçimler ne kadar tuttu`

### piton (3)

- ✓ taklitte geçti — `python testi`
- ✓ taklitte geçti — `piton testi`
- ✓ taklitte geçti — `python durumu`

### platform (20)

- ✓ taklitte geçti — `platform testi`
- ✓ taklitte geçti — `iphone testi`
- ✓ taklitte geçti — `windows testi`
- ✓ taklitte geçti — `siri kurulumu`
- ✓ taklitte geçti — `siri`
- ✓ taklitte geçti — `kestirme kurulumu`
- ✓ taklitte geçti — `kestirmeler`
- ✓ taklitte geçti — `siri komutlari`
- ✓ taklitte geçti — `kanal durumu`
- ✓ taklitte geçti — `arka plan durumu`
- ✓ taklitte geçti — `arka plan`
- ✓ taklitte geçti — `hey jarvis`
- ✓ taklitte geçti — `uyandirma durumu`
- ✓ taklitte geçti — `windows durumu`
- ✓ taklitte geçti — `tepsi durumu`
- ✓ taklitte geçti — `bulut kurulumu`
- ✓ taklitte geçti — `baglanti durumu`
- ✓ taklitte geçti — `baglanti kurtarma`
- ✓ taklitte geçti — `sesli bildirimi kapat`
- ✓ taklitte geçti — `sesli bildirimi ac`

### pratik (27)

- ✓ taklitte geçti — `hazır metinler`
- ✓ taklitte geçti — `hazır metinlerim`
- ✓ taklitte geçti — `kayıtlı metinler`
- ✓ taklitte geçti — `mesaiye başladım`
- ✓ taklitte geçti — `mesai başla`
- ✓ taklitte geçti — `işe başladım`
- ✓ taklitte geçti — `mesai başladı`
- ✓ taklitte geçti — `mesai bitti`
- ✓ taklitte geçti — `mesaiyi bitir`
- ✓ taklitte geçti — `işten çıktım`
- ✓ taklitte geçti — `mesai bitir`
- ✓ taklitte geçti — `mesai durumu`
- ✓ taklitte geçti — `mesai raporu`
- ✓ taklitte geçti — `mesai`
- ✓ taklitte geçti — `bu hafta kaç saat çalıştım`
- ✓ taklitte geçti — `ne kadar çalıştım`
- ✓ taklitte geçti — `fiş tara`
- ✓ taklitte geçti — `fiş oku`
- ✓ taklitte geçti — `fişi kaydet`
- ✓ taklitte geçti — `fiş ekle`
- ✓ taklitte geçti — `önceliklerim`
- ✓ taklitte geçti — `bugünün öncelikleri`
- ✓ taklitte geçti — `öncelikler`
- ✓ taklitte geçti — `bütçelerim`
- ✓ taklitte geçti — `bütçe durumu`
- ✓ taklitte geçti — `bütçem`
- ✓ taklitte geçti — `iş araçları`

### pro (27)

- ✓ taklitte geçti — `ne kadar kaldı`
- ✓ taklitte geçti — `kaç dakika kaldı`
- ✓ taklitte geçti — `becerilerim`
- ✓ taklitte geçti — `beceri listesi`
- ✓ taklitte geçti — `hangi becerileri biliyorsun`
- ✓ taklitte geçti — `dikte modunu aç`
- ✓ taklitte geçti — `dikte modunu başlat`
- ✓ taklitte geçti — `dikte aç`
- ✓ taklitte geçti — `dikte başlat`
- ◇ ekran açık olmalı — `jarvis dikteyi kapat` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `jarvis dikteyi bitir` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `jarvis dikteyi durdur` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `jarvis dikte modunu kapat` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `jarvis dikte modunu bitir` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `jarvis dikte modunu durdur` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `jarvis dikte kapat` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `jarvis dikte bitir` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `jarvis dikte durdur` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikteyi kapat` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikteyi bitir` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikteyi durdur` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikte modunu kapat` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikte modunu bitir` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikte modunu durdur` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikte kapat` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikte bitir` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `dikte durdur` · ilgili ekran açık olmalı

### proaktif (9)

- ◐ yalnız yükleniyor görüldü — `oneriler`
- ◐ yalnız yükleniyor görüldü — `oneri`
- ◐ yalnız yükleniyor görüldü — `neyi kaciriyorum`
- ◐ yalnız yükleniyor görüldü — `bugun ne yapmaliyim`
- ◐ yalnız yükleniyor görüldü — `eksik ne var`
- ✓ taklitte geçti — `gunaydin`
- ◐ yalnız yükleniyor görüldü — `sabah karti`
- ✓ taklitte geçti — `sabah ozeti`
- ✓ taklitte geçti — `gunun ozeti`

### pusula (3)

- denetim_bekliyor — `bugunku planimi oku`
- denetim_bekliyor — `yarinki gorevlerimi listele`
- denetim_bekliyor — `son islemi iptal et`

### radyoloji (14)

- ✓ taklitte geçti — `mr oku`
- ✓ taklitte geçti — `mr raporunu oku`
- ✓ taklitte geçti — `rontgen oku`
- ✓ taklitte geçti — `rontgen raporunu oku`
- ✓ taklitte geçti — `tomografi oku`
- ✓ taklitte geçti — `radyoloji raporunu oku`
- ✓ taklitte geçti — `goruntuyu yorumla`
- ✓ taklitte geçti — `mr oku ve anatomide goster`
- ✓ taklitte geçti — `raporu anatomide goster`
- ✓ taklitte geçti — `sorunu anatomide goster`
- ✓ taklitte geçti — `sorun nerede`
- ✓ taklitte geçti — `sonraki bulgu`
- ✓ taklitte geçti — `onceki bulgu`
- ✓ taklitte geçti — `2. bulguyu goster`

### refleks (30)

- ✓ taklitte geçti — `refleks testi`
- ✓ taklitte geçti — `gorunmez os testi`
- ✓ taklitte geçti — `tum sistem aktif mi`
- ✓ taklitte geçti — `aktivasyon raporu`
- ✓ taklitte geçti — `aktivasyon durumu`
- ✓ taklitte geçti — `yetenek dna`
- ✓ taklitte geçti — `yetenek dnasi`
- ✓ taklitte geçti — `becerilerim dna`
- ✓ taklitte geçti — `reflekslerim`
- ✓ taklitte geçti — `dijital refleks`
- ✓ taklitte geçti — `refleksler`
- ✓ taklitte geçti — `refleksleri kapat`
- ✓ taklitte geçti — `refleksleri ac`
- ✓ taklitte geçti — `isim bitti`
- ✓ taklitte geçti — `gecici uygulamalari kaldir`
- ✓ taklitte geçti — `hata asisi`
- ✓ taklitte geçti — `asilar`
- ✓ taklitte geçti — `asilarim`
- ✓ taklitte geçti — `cevrimdisi paket`
- ✓ taklitte geçti — `zeka sikistirma`
- ✓ taklitte geçti — `bilgi paketi`
- ✓ taklitte geçti — `baglami tasi`
- ✓ taklitte geçti — `teleport`
- ✓ taklitte geçti — `dijital teleportasyon`
- ✓ taklitte geçti — `baglam paketi olustur`
- ◐ yalnız yükleniyor görüldü — `baglami ice al`
- ◐ yalnız yükleniyor görüldü — `baglam paketi yukle`
- ◐ yalnız yükleniyor görüldü — `teleport al`
- ✓ taklitte geçti — `gorunmez isletim sistemi`
- ✓ taklitte geçti — `gorunmez os`

### renk (6)

- ✓ taklitte geçti — `renk takimlari`
- ✓ taklitte geçti — `renk takimini altin yap`
- ✓ taklitte geçti — `renk takimini zumrut yap`
- ✓ taklitte geçti — `renk takimini mor yap`
- ✓ taklitte geçti — `renk takimini degistir`
- ✓ taklitte geçti — `renkleri normale dondur`

### ruh (2)

- ✓ taklitte geçti — `kufur serbest`
- ✓ taklitte geçti — `kufurlu konus`

### ruya (9)

- ✓ taklitte geçti — `ruya testi`
- ✓ taklitte geçti — `dream testi`
- ✓ taklitte geçti — `ruya ve simulasyon raporu`
- ✓ taklitte geçti — `dream raporu`
- ✓ taklitte geçti — `simdi ruya simulasyonu`
- ✓ taklitte geçti — `ruya simulasyonu`
- ✓ taklitte geçti — `simulasyonlari calistir`
- ✓ taklitte geçti — `ruya yetkileri`
- ✓ taklitte geçti — `ruya izinleri`

### sade (23)

- ✓ taklitte geçti — `yazim modu`
- ✓ taklitte geçti — `yazim moduna gec`
- ✓ taklitte geçti — `yazim modunu ac`
- ✓ taklitte geçti — `klavyeyi ac`
- ✓ taklitte geçti — `klavye ac`
- ✓ taklitte geçti — `yazarak konusacagim`
- ✓ taklitte geçti — `yazmak istiyorum`
- ✓ taklitte geçti — `yazim modunu kapat`
- ✓ taklitte geçti — `klavyeyi kapat`
- ✓ taklitte geçti — `yazim modundan cik`
- ✓ taklitte geçti — `sade gorunum`
- ✓ taklitte geçti — `sade gorunumu ac`
- ✓ taklitte geçti — `sade ekran`
- ✓ taklitte geçti — `ekrani sadelestir`
- ✓ taklitte geçti — `tam gorunum`
- ✓ taklitte geçti — `sade gorunumu kapat`
- ✓ taklitte geçti — `panelleri goster`
- ✓ taklitte geçti — `tum paneller`
- ✓ taklitte geçti — `sade gorunum testi`
- ✓ taklitte geçti — `komutlar`
- ✓ taklitte geçti — `komut menusu`
- ✓ taklitte geçti — `komutlari goster`
- ✓ taklitte geçti — `menuyu ac`

### sarki (6)

- ✓ taklitte geçti — `sarki tanima komutlari`
- ✓ taklitte geçti — `sarki tanima testi`
- ✓ taklitte geçti — `taniddigim sarkilar`
- ✓ taklitte geçti — `tanidigim sarkilar`
- ✓ taklitte geçti — `tanidigin sarkilar`
- ✓ taklitte geçti — `sarki gecmisi`

### sekil (4)

- ✓ taklitte geçti — `konu sekillerini ac`
- ✓ taklitte geçti — `konu sekillerini kapat`
- ✓ taklitte geçti — `konusma altyazisini ac`
- ✓ taklitte geçti — `konusma altyazisini kapat`

### sinema (16)

- ✓ taklitte geçti — `ucretsiz bilim kurgu filmi ac`
- ✓ taklitte geçti — `ucretsiz korku filmi ac`
- ✓ taklitte geçti — `yesilcam filmi ac`
- ✓ taklitte geçti — `nosferatu filmini ac`
- ✓ taklitte geçti — `interstellar filmini ac`
- ✓ taklitte geçti — `interstellar nerede izlenir`
- ✓ taklitte geçti — `bana bir film oner`
- ✓ taklitte geçti — `izleme gecmisi`
- ✓ taklitte geçti — `baska bir platformda bul`
- ✓ taklitte geçti — `filmi televizyona yansit`
- ✓ taklitte geçti — `turkce dublaj ac`
- ✓ taklitte geçti — `altyaziyi degistir`
- ✓ taklitte geçti — `basarisiz islemleri goster`
- ✓ taklitte geçti — `bilgisayarda filmi durdur`
- ✓ taklitte geçti — `bilgisayarda on dakika ileri al`
- ✓ taklitte geçti — `jellyfin bagla`

### sorun (4)

- ✓ taklitte geçti — `sorun gunlugu`
- ✓ taklitte geçti — `sorun gunlugunu temizle`
- ✓ taklitte geçti — `hata gunlugu`
- ✓ taklitte geçti — `son sorunlar`

### tamtarama (14)

- ✓ taklitte geçti — `saglik taramasi`
- ✓ taklitte geçti — `sistemi aktif et`
- ✓ taklitte geçti — `tum ozellikleri ac`
- ✓ taklitte geçti — `sistemi aktiflestir`
- ✓ taklitte geçti — `tarama gecmisi`
- ✓ taklitte geçti — `derin tarama`
- ⛔ engelli — `derin sistem taramasi`
- ⛔ engelli — `tum testleri calistir`
- ⛔ engelli — `hatalari bul ve ayikla`
- ⛔ engelli — `sistemi tara ve aktif et`
- ⛔ engelli — `tara ve aktif et`
- ⛔ engelli — `tum sistemi tara ve aktif et`
- ✓ taklitte geçti — `guvenli tarama`
- ✓ taklitte geçti — `hizli tarama`

### ultra (28)

- ✓ taklitte geçti — `kendini kontrol et`
- ✓ taklitte geçti — `sistem teşhisi`
- ◐ yalnız yükleniyor görüldü — `teşhis yap`
- ◐ yalnız yükleniyor görüldü — `sağlık kontrolü yap`
- ◐ yalnız yükleniyor görüldü — `her şey yolunda mı`
- ✓ taklitte geçti — `misafir modunu aç`
- ✓ taklitte geçti — `misafir modunu başlat`
- ✓ taklitte geçti — `misafir modun aç`
- ✓ taklitte geçti — `misafir modun başlat`
- ✓ taklitte geçti — `misafir modunu kapat`
- ✓ taklitte geçti — `misafir modunu bitir`
- ✓ taklitte geçti — `misafir modun kapat`
- ✓ taklitte geçti — `misafir modun bitir`
- ◇ ekran açık olmalı — `sağlık günlüğüm` · internet, ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `bu hafta nasılım` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `mini pencereyi aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `mini pencereyi` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `mini pencere aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `mini pencere` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `mini jarvisyi aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `mini jarvisyi` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `mini jarvis aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `mini jarvis` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `yüzen pencereyi aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `yüzen pencere aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `yedek al` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `tam yedek al` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `verilerimi yedekle` · ilgili ekran açık olmalı

### ultron (12)

- ◇ ekran açık olmalı — `ultron modu aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `ultron modu açık` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `ultron mod aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `ultron mod açık` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `ultron aç` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `ultron açık` · ilgili ekran açık olmalı
- ◇ ekran açık olmalı — `ultron modu kapat` · ilgili ekran açık olmalı
- ✓ taklitte geçti — `ultron modu kapalı`
- ✓ taklitte geçti — `ultron mod kapat`
- ✓ taklitte geçti — `ultron mod kapalı`
- ✓ taklitte geçti — `ultron kapat`
- ✓ taklitte geçti — `ultron kapalı`

### uretken (23)

- ✓ taklitte geçti — `odak dur`
- ✓ taklitte geçti — `odak bitir`
- ✓ taklitte geçti — `odak kapat`
- ✓ taklitte geçti — `pomodoro dur`
- ✓ taklitte geçti — `pomodoro bitir`
- ✓ taklitte geçti — `pomodoro kapat`
- ✓ taklitte geçti — `alışkanlıklarım`
- ✓ taklitte geçti — `alışkanlıklar`
- ✓ taklitte geçti — `serilerim`
- ✓ taklitte geçti — `alacaklar`
- ✓ taklitte geçti — `alacaklarım`
- ✓ taklitte geçti — `borçlular`
- ✓ taklitte geçti — `kim borçlu`
- ✓ taklitte geçti — `yorum qr`
- ✓ taklitte geçti — `qr yorum`
- ✓ taklitte geçti — `haftalık özet`
- ✓ taklitte geçti — `haftanın özeti`
- ✓ taklitte geçti — `bu hafta nasıl geçti`
- ✓ taklitte geçti — `pdf özetle`
- ✓ taklitte geçti — `pdf oku`
- ✓ taklitte geçti — `pdf özeti`
- ✓ taklitte geçti — `belge özetle`
- ✓ taklitte geçti — `üretken araçlar`

### usta (3)

- ◐ yalnız yükleniyor görüldü — `tasarim kontrol`
- ◐ yalnız yükleniyor görüldü — `tasarimi kontrol et`
- ◐ yalnız yükleniyor görüldü — `kalite kontrol`

### ustbilis (32)

- ✓ taklitte geçti — `ustbilis testi`
- ✓ taklitte geçti — `farkindalik testi`
- ✓ taklitte geçti — `ustbilis durumu`
- ✓ taklitte geçti — `yetenek haritam`
- ✓ taklitte geçti — `ne yapabiliyorsun`
- ✓ taklitte geçti — `sinirlarim`
- ✓ taklitte geçti — `sinirlarin`
- ✓ taklitte geçti — `sinirlarin neler`
- ✓ taklitte geçti — `neleri yapamazsin`
- ⛔ engelli — `ne yapamazsin` · bilgisayar yardımcısı, internet, Home Assistant
- ⛔ engelli — `sinirlarini bil` · bilgisayar yardımcısı, internet, Home Assistant
- ✓ taklitte geçti — `neden boyle yaptin`
- ✓ taklitte geçti — `neden boyle cevap verdin`
- ✓ taklitte geçti — `nasil karar verdin`
- ✓ taklitte geçti — `karar gerekcesi`
- ✓ taklitte geçti — `gerekcen ne`
- ✓ taklitte geçti — `neden`
- ✓ taklitte geçti — `performans karnem`
- ✓ taklitte geçti — `performans karnesi`
- ✓ taklitte geçti — `ne kadar iyisin`
- ✓ taklitte geçti — `bilgi eksiklerin`
- ✓ taklitte geçti — `bilgi eksiklerim`
- ✓ taklitte geçti — `neyi bilmiyorsun`
- ✓ taklitte geçti — `eksiklerin neler`
- ✓ taklitte geçti — `stratejini sorgula`
- ✓ taklitte geçti — `stratejimi sorgula`
- ✓ taklitte geçti — `yontemlerin ise yariyor mu`
- ✓ taklitte geçti — `strateji sorgula`
- ✓ taklitte geçti — `bilissel modelim`
- ✓ taklitte geçti — `dusunme surecin`
- ✓ taklitte geçti — `bilissel model`
- ✓ taklitte geçti — `bilissel surec modelin`

### ustun (35)

- ✓ taklitte geçti — `amac hiyerarsisi`
- ✓ taklitte geçti — `hedef agaci`
- ✓ taklitte geçti — `hedef hiyerarsisi`
- ✓ taklitte geçti — `bugun neye odaklanayim`
- ✓ taklitte geçti — `bugunun odagi`
- ✓ taklitte geçti — `neye odaklanayim`
- ✓ taklitte geçti — `odak listesi`
- ✓ taklitte geçti — `bilgi soy agaci`
- ✓ taklitte geçti — `bilgi kaynaklari`
- ✓ taklitte geçti — `bilgilerin kaynagi`
- ✓ taklitte geçti — `gorev sirasi`
- ✓ taklitte geçti — `bagimliliklar`
- ✓ taklitte geçti — `neyi engelliyor`
- ✓ taklitte geçti — `engellenen gorevler`
- ✓ taklitte geçti — `gorev bagimliliklari`
- ✓ taklitte geçti — `kaynak plani`
- ✓ taklitte geçti — `stratejik kaynak plani`
- ✓ taklitte geçti — `zaman ve butce plani`
- ✓ taklitte geçti — `islem defteri`
- ✓ taklitte geçti — `bilissel islem defteri`
- ✓ taklitte geçti — `bagimsiz denetim`
- ✓ taklitte geçti — `bagimsiz denetci`
- ✓ taklitte geçti — `denetci raporu`
- ✓ taklitte geçti — `regresyon kalkani`
- ✓ taklitte geçti — `regresyon testi`
- ✓ taklitte geçti — `bozulan yetenekler`
- ✓ taklitte geçti — `ustun mimari`
- ✓ taklitte geçti — `ustun bilissel mimari`
- ✓ taklitte geçti — `superior cognitive architecture`
- ✓ taklitte geçti — `bitirdim`
- ✓ taklitte geçti — `isi bitirdim`
- ✓ taklitte geçti — `tamamladim`
- ✓ taklitte geçti — `is bitti`
- ✓ taklitte geçti — `ustun mimari testi`
- ✓ taklitte geçti — `mimari testi`

### uzman (5)

- ✓ taklitte geçti — `bu bitki ne`
- ✓ taklitte geçti — `bitkiyi tani`
- ✓ taklitte geçti — `bu cicek ne`
- ✓ taklitte geçti — `bolgem ne`
- ✓ taklitte geçti — `hangi alanlarda uzmansin`

### verim (52)

- ✓ taklitte geçti — `varlıklarım`
- ✓ taklitte geçti — `portföyüm`
- ✓ taklitte geçti — `servetim`
- ✓ taklitte geçti — `varlıklarım ne kadar`
- ✓ taklitte geçti — `birikimim ne kadar`
- ✓ taklitte geçti — `kart çalış`
- ✓ taklitte geçti — `kelime çalış`
- ✓ taklitte geçti — `kartları çalış`
- ✓ taklitte geçti — `tekrar yap`
- ✓ taklitte geçti — `kelime tekrarı`
- ✓ taklitte geçti — `hedeflerim`
- ✓ taklitte geçti — `hedefler`
- ✓ taklitte geçti — `hedef durumu`
- ✓ taklitte geçti — `okuma listem`
- ✓ taklitte geçti — `okuma listesi`
- ✓ taklitte geçti — `sonra okunacaklar`
- ✓ taklitte geçti — `dünya saatleri`
- ✓ taklitte geçti — `saat dilimleri`
- ✓ taklitte geçti — `yazı tura`
- ✓ taklitte geçti — `yazı mı tura mı`
- ✓ taklitte geçti — `para at`
- ✓ taklitte geçti — `kolay şifre üret`
- ✓ taklitte geçti — `kolay şifre oluştur`
- ✓ taklitte geçti — `kolay şifre ver`
- ✓ taklitte geçti — `kolay şifre`
- ✓ taklitte geçti — `kolay parola üret`
- ✓ taklitte geçti — `kolay parola oluştur`
- ✓ taklitte geçti — `kolay parola ver`
- ✓ taklitte geçti — `kolay parola`
- ✓ taklitte geçti — `hatırlanabilir şifre üret`
- ✓ taklitte geçti — `hatırlanabilir şifre oluştur`
- ✓ taklitte geçti — `hatırlanabilir şifre ver`
- ✓ taklitte geçti — `hatırlanabilir şifre`
- ✓ taklitte geçti — `hatırlanabilir parola üret`
- ✓ taklitte geçti — `hatırlanabilir parola oluştur`
- ✓ taklitte geçti — `hatırlanabilir parola ver`
- ✓ taklitte geçti — `hatırlanabilir parola`
- ✓ taklitte geçti — `akılda kalıcı şifre üret`
- ✓ taklitte geçti — `akılda kalıcı şifre oluştur`
- ✓ taklitte geçti — `akılda kalıcı şifre ver`
- ✓ taklitte geçti — `akılda kalıcı şifre`
- ✓ taklitte geçti — `akılda kalıcı parola üret`
- ✓ taklitte geçti — `akılda kalıcı parola oluştur`
- ✓ taklitte geçti — `akılda kalıcı parola ver`
- ✓ taklitte geçti — `akılda kalıcı parola`
- ✓ taklitte geçti — `öncelik matrisi`
- ✓ taklitte geçti — `görevlerimi önceliklendir`
- ✓ taklitte geçti — `eisenhower`
- ✓ taklitte geçti — `neye öncelik vereyim`
- ✓ taklitte geçti — `verim araçları`
- ✓ taklitte geçti — `genel araçlar`
- ✓ taklitte geçti — `klinik dışı araçlar`

### visual (4)

- ✓ taklitte geçti — `sahneyi kapat`
- ✓ taklitte geçti — `sahneyi temizle`
- ✓ taklitte geçti — `ekranı kapat`
- ✓ taklitte geçti — `ekranı temizle`

### voice2 (17)

- ✓ taklitte geçti — `canli modu varsayilan yap`
- ✓ taklitte geçti — `canli mod varsayilan yap`
- ✓ taklitte geçti — `mikrofonu canli yap`
- ✓ taklitte geçti — `mikrofon canli yap`
- ✓ taklitte geçti — `akici konus`
- ✓ taklitte geçti — `guncelle`
- ✓ taklitte geçti — `uygulamayi guncelle`
- ✓ taklitte geçti — `guncellemeleri kontrol et`
- ✓ taklitte geçti — `guncellemeleri denetle`
- ✓ taklitte geçti — `guncellemeler kontrol et`
- ✓ taklitte geçti — `guncellemeler denetle`
- ✓ taklitte geçti — `surum kac`
- ✓ taklitte geçti — `hangi surumdesin`
- ✓ taklitte geçti — `klasik moda gec`
- ✓ taklitte geçti — `klasik dinleme`
- ✓ taklitte geçti — `mikrofonu klasik yap`
- ✓ taklitte geçti — `mikrofon klasik yap`

### voices (54)

- ✓ taklitte geçti — `sesleri listele`
- ✓ taklitte geçti — `sesleri say`
- ✓ taklitte geçti — `hangi seslerin var`
- ✓ taklitte geçti — `hangi sesler var`
- ✓ taklitte geçti — `seslerin neler`
- ✓ taklitte geçti — `sesin neler`
- ✓ taklitte geçti — `erkek sesi`
- ✓ taklitte geçti — `erkek sesine gec`
- ✓ taklitte geçti — `erkek sesle konus`
- ✓ taklitte geçti — `erkek ses`
- ✓ taklitte geçti — `erkek sesiyle konus`
- ✓ taklitte geçti — `kadin sesi`
- ✓ taklitte geçti — `kadin sesine gec`
- ✓ taklitte geçti — `kadin sesle konus`
- ✓ taklitte geçti — `kadin ses`
- ✓ taklitte geçti — `kadin sesiyle konus`
- ✓ taklitte geçti — `sesini degistir`
- ✓ taklitte geçti — `baska bir ses`
- ✓ taklitte geçti — `baska ses`
- ✓ taklitte geçti — `sonraki ses`
- ✓ taklitte geçti — `ses degistir`
- ✓ taklitte geçti — `kalin sesle konus`
- ✓ taklitte geçti — `kalin ses`
- ✓ taklitte geçti — `tok sesle konus`
- ✓ taklitte geçti — `tok ses`
- ✓ taklitte geçti — `daha kalin sesle konus`
- ✓ taklitte geçti — `daha kalin ses`
- ✓ taklitte geçti — `daha tok sesle konus`
- ✓ taklitte geçti — `daha tok ses`
- ✓ taklitte geçti — `dogal sesi ac`
- ✓ taklitte geçti — `dogal ses ac`
- ✓ taklitte geçti — `kaliteli sese gec`
- ✓ taklitte geçti — `kaliteli ses`
- ✓ taklitte geçti — `dogal sese gec`
- ✓ taklitte geçti — `dogal sesi kapat`
- ✓ taklitte geçti — `dogal ses kapat`
- ✓ taklitte geçti — `cihaz sesine gec`
- ✓ taklitte geçti — `telefon sesine gec`
- ✓ taklitte geçti — `daha sakin konus`
- ✓ taklitte geçti — `sakin konus`
- ✓ taklitte geçti — `daha enerjik konus`
- ✓ taklitte geçti — `daha neseli konus`
- ✓ taklitte geçti — `daha canli konus`
- ✓ taklitte geçti — `enerjik konus`
- ✓ taklitte geçti — `neseli konus`
- ✓ taklitte geçti — `canli konus`
- ✓ taklitte geçti — `daha resmi konus`
- ✓ taklitte geçti — `daha ciddi konus`
- ✓ taklitte geçti — `resmi konus`
- ✓ taklitte geçti — `ciddi konus`
- ✓ taklitte geçti — `daha sicak konus`
- ✓ taklitte geçti — `daha samimi konus`
- ✓ taklitte geçti — `sicak konus`
- ✓ taklitte geçti — `samimi konus`

### yasam (38)

- ✓ taklitte geçti — `yasam testi`
- ✓ taklitte geçti — `yasam asistani testi`
- ✓ taklitte geçti — `yasam asistani`
- ✓ taklitte geçti — `ajanda`
- ✓ taklitte geçti — `ajandam`
- ✓ taklitte geçti — `sekreter`
- ✓ taklitte geçti — `haftam`
- ✓ taklitte geçti — `bu hafta neler var`
- ✓ taklitte geçti — `haftalik ajanda`
- ✓ taklitte geçti — `ozel gunler`
- ✓ taklitte geçti — `ozel gunlerim`
- ✓ taklitte geçti — `aile`
- ✓ taklitte geçti — `ev yonetimi`
- ✓ taklitte geçti — `aile ve ev`
- ✓ taklitte geçti — `mesajlari ayikla`
- ✓ taklitte geçti — `mesajlarim`
- ✓ taklitte geçti — `iletisim merkezi`
- ✓ taklitte geçti — `onemli mesajlar`
- ✓ taklitte geçti — `firsat radari`
- ✓ taklitte geçti — `firsatlar`
- ✓ taklitte geçti — `simdi firsat tara`
- ✓ taklitte geçti — `egitim`
- ✓ taklitte geçti — `derslerim`
- ✓ taklitte geçti — `egitim motoru`
- ✓ taklitte geçti — `belge yoneticisi`
- ✓ taklitte geçti — `belgeleri siniflandir`
- ✓ taklitte geçti — `tasarruf firsatlari`
- ✓ taklitte geçti — `nereden tasarruf ederim`
- ✓ taklitte geçti — `gereksiz harcamalarim`
- ✓ taklitte geçti — `akislarim`
- ✓ taklitte geçti — `is akislarim`
- ⛔ engelli — `sonuc odakli` · internet
- ⛔ engelli — `hedef takibi` · internet
- ✓ taklitte geçti — `bildirim filtresi`
- ✓ taklitte geçti — `bildirimler`
- ✓ taklitte geçti — `bildirim filtresini kapat`
- ✓ taklitte geçti — `bildirim filtresini ac`
- ✓ taklitte geçti — `sesli brifing`

### yeni (34)

- ⛔ engelli — `bist` · internet
- ⛔ engelli — `thyao` · internet
- ⛔ engelli — `aselsan` · internet
- ◐ yalnız yükleniyor görüldü — `kapalicarsi`
- ◐ yalnız yükleniyor görüldü — `kapali carsi`
- ◐ yalnız yükleniyor görüldü — `altin fiyatlari`
- ◐ yalnız yükleniyor görüldü — `altin tablosu`
- ◐ yalnız yükleniyor görüldü — `doviz tablosu`
- ◐ yalnız yükleniyor görüldü — `kapalicarsi fiyatlari`
- ◐ yalnız yükleniyor görüldü — `resmi tatiller`
- ✓ taklitte geçti — `tatiller`
- ✓ taklitte geçti — `bayramlar`
- ✓ taklitte geçti — `siradaki tatil`
- ◐ yalnız yükleniyor görüldü — `resmi tatil`
- ✓ taklitte geçti — `klinik panosu`
- ✓ taklitte geçti — `klinik istatistikleri`
- ✓ taklitte geçti — `hasta istatistikleri`
- ✓ taklitte geçti — `klinik paneli`
- ✓ taklitte geçti — `bugun ne yaptim`
- ✓ taklitte geçti — `gun gunlugu`
- ✓ taklitte geçti — `bugunun ozeti`
- ✓ taklitte geçti — `gunluk rapor`
- ✓ taklitte geçti — `dun ne yaptim`
- ✓ taklitte geçti — `yeni ozellikler`
- ✓ taklitte geçti — `yeni araclar`
- ✓ taklitte geçti — `surum 26`
- ✓ taklitte geçti — `surum 30`
- ✓ taklitte geçti — `surum 31`
- ✓ taklitte geçti — `surum 32`
- ✓ taklitte geçti — `surum 33`
- ✓ taklitte geçti — `surum 34`
- ✓ taklitte geçti — `surum 35`
- ✓ taklitte geçti — `surum 36`
- ✓ taklitte geçti — `surum 37`

### yeni2 (6)

- ✓ taklitte geçti — `zamanlayicilar`
- ✓ taklitte geçti — `cihaz zamanlayicilari`
- ✓ taklitte geçti — `cihazlar`
- ✓ taklitte geçti — `isletme analizi`
- ✓ taklitte geçti — `isletme raporu`
- ✓ taklitte geçti — `klinik performansi`

### yeni3 (20)

- ✓ taklitte geçti — `tarayici`
- ✓ taklitte geçti — `tarama yap`
- ✓ taklitte geçti — `nakit akisi`
- ✓ taklitte geçti — `nakit akisim`
- ✓ taklitte geçti — `nakit projeksiyonu`
- ✓ taklitte geçti — `vergi takvimi`
- ✓ taklitte geçti — `vergi tarihleri`
- ✓ taklitte geçti — `beyanname tarihleri`
- ✓ taklitte geçti — `vergi son gunleri`
- ✓ taklitte geçti — `vergi takvimini gorevlere ekle`
- ✓ taklitte geçti — `sure takibi`
- ✓ taklitte geçti — `bitecek belgeler`
- ✓ taklitte geçti — `suresi dolacaklar`
- ✓ taklitte geçti — `ilaclarim`
- ✓ taklitte geçti — `ilac listesi`
- ◐ yalnız yükleniyor görüldü — `toz var mi`
- ◐ yalnız yükleniyor görüldü — `toz tasinimi var mi`
- ✓ taklitte geçti — `bugun yagmur yagacak mi`
- ✓ taklitte geçti — `indirilenleri analiz et`
- ✓ taklitte geçti — `indirilenler klasorunu analiz et`

### zaman (33)

- ✓ taklitte geçti — `zaman cizelgesi bugun`
- ✓ taklitte geçti — `zaman cizelgesi yarin`
- ✓ taklitte geçti — `zaman cizelgesi bu hafta`
- ✓ taklitte geçti — `zaman cizelgesi hafta`
- ✓ taklitte geçti — `zaman cizelgesi gecen hafta`
- ✓ taklitte geçti — `zaman cizelgesi`
- ✓ taklitte geçti — `olay cizelgesi bugun`
- ✓ taklitte geçti — `olay cizelgesi yarin`
- ✓ taklitte geçti — `olay cizelgesi bu hafta`
- ✓ taklitte geçti — `olay cizelgesi hafta`
- ✓ taklitte geçti — `olay cizelgesi gecen hafta`
- ✓ taklitte geçti — `olay cizelgesi`
- ✓ taklitte geçti — `zaman grafigi bugun`
- ✓ taklitte geçti — `zaman grafigi yarin`
- ✓ taklitte geçti — `zaman grafigi bu hafta`
- ✓ taklitte geçti — `zaman grafigi hafta`
- ✓ taklitte geçti — `zaman grafigi gecen hafta`
- ✓ taklitte geçti — `zaman grafigi`
- ✓ taklitte geçti — `cakismalar`
- ✓ taklitte geçti — `cakisan randevular`
- ✓ taklitte geçti — `cakisan isler`
- ✓ taklitte geçti — `zaman cakismalari`
- ✓ taklitte geçti — `olay zincirleri`
- ✓ taklitte geçti — `konu zincirleri`
- ✓ taklitte geçti — `e-postalarimi oku`
- ✓ taklitte geçti — `epostalarimi oku`
- ✓ taklitte geçti — `e-postalarim`
- ✓ taklitte geçti — `epostalarim`
- ✓ taklitte geçti — `gelen e-postalar`
- ✓ taklitte geçti — `gelen epostalar`
- ✓ taklitte geçti — `maillerimi oku`
- ✓ taklitte geçti — `maillerim`
- ✓ taklitte geçti — `posta kutum`

### zeki (11)

- ✓ taklitte geçti — `geri al`
- ✓ taklitte geçti — `son islemi geri al`
- ✓ taklitte geçti — `yanlis kaydettim`
- ✓ taklitte geçti — `iptal et son kaydi`
- ✓ taklitte geçti — `kontrol cagrisi`
- ✓ taklitte geçti — `eski hastalar`
- ✓ taklitte geçti — `eski hastalari cagir`
- ✓ taklitte geçti — `geri cagir`
- ✓ taklitte geçti — `yedekler`
- ✓ taklitte geçti — `otomatik yedekler`
- ✓ taklitte geçti — `yedek listesi`

### zihin (36)

- ✓ taklitte geçti — `konusmadan ogren`
- ✓ taklitte geçti — `bunu ogren`
- ◐ yalnız yükleniyor görüldü — `ogren bunlari`
- ✓ taklitte geçti — `amaclarim`
- ✓ taklitte geçti — `amaclarim neler`
- ✓ taklitte geçti — `benim hakkimda ne biliyorsun`
- ✓ taklitte geçti — `beni ne kadar taniyorsun`
- ✓ taklitte geçti — `hakkimda neler biliyorsun`
- ✓ taklitte geçti — `neler hatirliyorsun`
- ✓ taklitte geçti — `hafiza raporu`
- ✓ taklitte geçti — `zihin gunlugu`
- ✓ taklitte geçti — `kararlarin`
- ✓ taklitte geçti — `kendi kararlarin`
- ✓ taklitte geçti — `neler yaptin kendi basina`
- ✓ taklitte geçti — `ne dusunuyorsun`
- ✓ taklitte geçti — `neden bunu yaptin`
- ✓ taklitte geçti — `neden yaptin`
- ✓ taklitte geçti — `son kararin neden`
- ✓ taklitte geçti — `ogrendigin tercihler`
- ✓ taklitte geçti — `tercihlerimi ne kadar biliyorsun`
- ✓ taklitte geçti — `neyi seviyorum`
- ✓ taklitte geçti — `ne ogrendin`
- ✓ taklitte geçti — `kendini tanit`
- ✓ taklitte geçti — `nasilsin satürn`
- ✓ taklitte geçti — `nasilsin saturn`
- ✓ taklitte geçti — `durumun ne`
- ✓ taklitte geçti — `oz durum`
- ✓ taklitte geçti — `kendin hakkinda`
- ✓ taklitte geçti — `kendi karar ver`
- ✓ taklitte geçti — `simdi bir karar ver`
- ✓ taklitte geçti — `kendin bir is sec`
- ✓ taklitte geçti — `inisiyatif al`
- ◐ yalnız yükleniyor görüldü — `ne yapmak istersin`
- ✓ taklitte geçti — `hafizayi duzenle`
- ✓ taklitte geçti — `hafizayi temizle`
- ✓ taklitte geçti — `kopyalari birlestir`

