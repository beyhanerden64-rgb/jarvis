# Satürn tam tarama — uygulama planı

**Amaç:** Kalan hataları kök nedeniyle bulup düzeltmek; her düzeltme önce başarısız olan bir testle kanıtlanır.
**Skill'ler:** systematic-debugging (kök neden), karpathy-guidelines (cerrahi değişiklik), ui-ux-pro-max (erişilebilirlik/dokunma), verification-before-completion (kanıt), limit-tasarrufu.

1. "viddeodan yürüyüş analizi" yanlış modüle gidiyor → kök nedeni bul, testi kırmızı→yeşil.
2. Açılışta sayfa hataları (iPhone + masaüstü görünümü) → konsol/pageerror topla, kök nedeni düzelt.
3. Arayüz denetimi (ui-ux-pro-max öncelik 1-2): yakınlaştırma kilidi, etiketsiz ikon düğmeleri, 44px dokunma hedefi.
4. Tüm yerel test paketi yeşil → dal: bakim/2026-12-23-skill.
