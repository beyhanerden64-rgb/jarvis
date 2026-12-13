'use strict';
/* SATÜRN 52.10 — ÖZELLİK REHBERİ: “var olduğu halde kullanılmayan” özellikleri Beyhan'ın KENDİ kullanım kaydından bulur.
 * Kaynak: usageLog (son 500 istek, cihazda). Her özelliğin örnek komutu bu sürümde yerel olarak çalıştığı sınanmış cümlelerdir.
 * Kendiliğinden balon açmaz; yalnız sorulunca: “kullanmadığım özellikler”, “ne yapabilirsin” listesinin sonuna tek satır ipucu. */
(() => {
  const F = [
    ['Klinik', 'Randevular', 'randevularım', /randevu/],
    ['Klinik', 'Kasa özeti', 'kasa özeti', /kasa|gelir|gider/],
    ['Klinik', 'Egzersiz programı', 'bel ağrısı egzersiz programı', /egzersiz|program/],
    ['Klinik', 'Gün planı (randevu + mola)', 'günümü planla', /planla|gün planı/],
    ['Klinik', 'Hasta bilgilendirme PDF’i', 'pdf hazırla: diz protezi sonrası ev egzersizleri', /pdf/],
    ['İçerik', 'Instagram karuseli', 'karusel: diz ağrısı için 5 egzersiz', /karusel|instagram/],
    ['Düzen', 'Dijital sekreter (7 gün)', 'ajandam', /ajanda|sekreter/],
    ['Düzen', 'Hatırlatma', '10 dakika sonra hatırlat su iç', /hatırlat|alarm|sayaç|uyandır/],
    ['Düzen', 'Not', 'not al: …', /not/],
    ['Düzen', 'Görev', 'görev ekle: …', /görev|yapılacak/],
    ['Düzen', 'Yedek', 'yedekle', /yedek/],
    ['Ses', 'Canlı sesli sohbet (söz kesebilirsin)', 'canlı moda geç', /canlı/],
    ['Ses', 'Şarkı tanıma', 'bu şarkı ne', /şarkı ne|şarkıyı tanı|bu şarkı/],
    ['Görme', 'Kamera ile bakma', 'ön kamerayı aç', /kamera/],
    ['Görme', '3B anatomi (el ile döndür)', 'anatomiyi aç', /anatomi/],
    ['Bilim', '3B molekül', 'molekül göster: kafein', /molekül/],
    ['Bilim', 'Gökyüzü (Cizre)', 'gökyüzünü aç', /gökyüzü|gezegen|yıldız/],
    ['Bilgi', 'Haberler', 'haberler', /haber|gündem/],
    ['Piyasa', 'KAHİN 7 günlük tahmin', 'bitcoin yükselecek mi', /yükselecek|kahin|tahmin/],
    ['Konum', 'Konum paylaşma', 'konumumu gönder', /konum/],
    ['Bilgisayar', 'Bilgisayarda uygulama açma', 'bilgisayarda not defterini aç', /bilgisayar/],
    ['Bilgisayar', 'MCP araçları', 'mcp araçlarım', /mcp/],
    ['Sistem', 'SKILL.md beceri yükleme', 'beceri yükle', /beceri/],
    ['Sistem', 'Yapay zekâ kota durumu', 'arka plan bütçesi', /bütçe|kota/],
    ['Görünüm', 'ULTRON 3B hologram', 'arka planı ultron yap', /ultron|hologram/],
  ];
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR');
  function unused() {
    const L = (store.get('usageLog', []) || []).map(x => fold(x.t)), n = L.length;
    return { n, list: F.filter(([, , , re]) => !L.some(t => re.test(t))) };
  }
  function text(k = 8) {
    const { n, list } = unused();
    if (!n) return '💡 Henüz kullanım kaydın yok; birkaç gün kullandıktan sonra hangi özellikleri hiç denemediğini gösterebilirim. Başlamak için: ' + F.slice(0, 5).map(x => `“${x[2]}”`).join(' · ');
    if (!list.length) return `💡 Son ${n} isteğine göre rehberdeki ${F.length} özelliğin hepsini en az bir kez kullanmışsın.`;
    const pick = list.slice(0, k);
    return `💡 HİÇ KULLANMADIĞIN ÖZELLİKLER (son ${n} isteğine göre, ${list.length}/${F.length})\n` + pick.map(([g, ad, ex]) => `• ${ad} (${g}) — dene: “${ex}”`).join('\n') + (list.length > k ? `\n…ve ${list.length - k} tane daha: “kullanmadığım özellikler hepsi”` : '');
  }
  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(t0).replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/, '').replace(/[.!?]+$/, '').trim();
    if (/^(kullanmadığım özellikler( hepsi)?|hiç kullanmadığım özellikler|neleri kullanmıyorum|keşfedilmemiş özellikler|özellik rehberi)$/.test(f)) return text(/hepsi$/.test(f) ? 99 : 8);
    const r = _lc(t0);
    if (typeof r === 'string' && /^(neler yapabilirsin|ne yapabilirsin|yardım)$/.test(f)) { const u = unused(); if (u.n && u.list.length) return r + `\n\n💡 Hiç denemediğin bir özellik: ${u.list[0][1]} — “${u.list[0][2]}”. Hepsi: “kullanmadığım özellikler”.`; }
    return r;
  };
  window.jarvisRehber = { unused, text, F };
})();
