# SATÜRN — iki çalışma kolu birleştirildi (38.0, 30.11.2026)

Bu dala iki ayrı Claude oturumu yayın yapıyordu:
- **A kolu** (kaynak: `jarvis-app/src`, sürümler 25.0–32.0): ek26–ek33, bilim.js (window.SB), bilim laboratuvarı (window.jarvisBilimLab).
- **B kolu** (sürümler 26.0.0–37.0.0): kaynak, yeni, entegre, yeni2, yeni3, kahin, proaktif, hizli, zeki, akil, deha, usta, mimar, zihin, bilim2, karusel, oztest, irade
  ve **bilim35.js** (B kolunun bilim çekirdeği, window.jarvisBilim — eski adı bilim.js idi; A koluyla ad çakıştığı için yeniden adlandırıldı).

A kolunun 30.0–32.0 yayınları index.html'i kendi listesiyle yazdığı için B kolunun 18 modülü canlıdan düşmüştü; 38.0 bunları geri aldı
ve ortak dosyaları üç yönlü birleştirdi (direct.js: B'nin canlı model listesi + A'nın derin düşünme ayarı).

**Yayın kuralı (her iki kol için):** yayından önce canlı `index.html`'deki her `<script>` yeni derlemede de olmalı.
A kolunda bu `deploy-guard.sh` ile otomatik denetlenir. Yeni modül eklerken var olan bir dosya adını ya da `window.jarvis*` adını yeniden kullanmayın.
