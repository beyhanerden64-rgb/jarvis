'use strict';
/* SATÜRN 52.9 — SÖYLEYİŞ NORMALLEŞTİRİCİ (en dış katman)
 * 100 Türkçe komutluk ölçümde (önceden yazılmış beklentilerle) %75,2 doğru niyet çıktı. Kaçanların kök nedeni:
 *  • nezaket/dolgu: “saat kaç acaba”, “sesi biraz kısar mısın”  • zaman eki: “hava nasıl olacak bugün”
 *  • iyelik/hâl ekleri: “bilgisayarın ekran görüntüsünü al”, “1500 liranın kdv si”, “200 ün yüzde 15 i”, “beni 7de uyandır”
 *  • eksik eşanlamlı: “müziği durdur”, “tam ekran” (pencere yokken), “salonun ışığını aç” (akıllı ev bağlı değilken)
 * Yöntem: önce asıl cümle denenir; yerel karşılığı yoksa aşağıdaki DÖNÜŞÜMLER sırayla denenir ve ilk karşılanan kullanılır.
 * Yeni motor değildir — yalnız var olan komutlara giden söyleyişi düzeltir. Riskli işlem eklenmez (hepsi var olan komutlara gider). */
(() => {
  const low = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim();
  const stat = { kurtarilan: 0, son: '' };
  const FILL = /\b(acaba|biraz|bi|lütfen|rica etsem|rica ederim|hemen|şimdi|bakalım|bana|benim için|bir zahmet)\b/g;
  const haOn = () => { try { return !!(store.get('set.haUrl', '') && store.get('set.haToken', '')); } catch { return false; } };
  const frontOpen = () => !!document.querySelector('.mw:not(.closed), .medyaWin, .liveWin');
  function variants(raw) {
    const v = [], f = low(raw).replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/, '').replace(/[.!?]+$/, '');
    const push = x => { x = String(x || '').replace(/\s+/g, ' ').trim(); if (x && x !== f && !v.includes(x)) v.push(x); };
    let m;
    // doğrudan eşlemeler (var olan komut söyleyişine)
    if (/^(bugünün tarihi|bugün tarih|tarih|bugün ayın kaçı)( ne| nedir| ne acaba)?$/.test(f)) push('bugün tarih ne');
    if ((m = f.match(/^(\d+(?:[.,]\d+)?)\s*'?[a-zçğıöşü]{0,3}\s+yüzde\s*(\d+(?:[.,]\d+)?)\s*'?[a-zçğıöşü]{0,3}( kaç( eder)?)?$/))) push(`${m[1]}in yüzde ${m[2]}i kaç`);
    if ((m = f.match(/^yüzde\s*(\d+(?:[.,]\d+)?)\s*'?[a-zçğıöşü]{0,3}\s+(\d+(?:[.,]\d+)?)\s*'?[a-zçğıöşü]{0,4}( kaç( eder)?)?$/))) push(`${m[2]}in yüzde ${m[1]}i kaç`);
    if ((m = f.match(/(\d[\d.,]*)\s*(lira|tl|₺)?[a-zçğıöşü']*\s*(?:'?n?[ıiuü]n\s*)?kdv/)) || (m = f.match(/kdv\s*(?:hesapla|ekle|dahil)?\s*:?\s*(\d[\d.,]*)/))) push(`${m[1]} kdv`);
    if ((m = f.match(/^(?:beni\s+)?(?:saat\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*'?(?:de|da|te|ta)\s+(?:uyandır|alarm kur|alarm çal)$/))) push(`saat ${m[1].padStart(2, '0')}${m[2] ? ':' + m[2] : ''}de alarm kur`);
    if (/^(müziği|müzik|şarkıyı|şarkı|videoyu|medyayı|çalanı)\s*(durdur|duraklat|kes|sustur)$/.test(f)) push('müziği kapat');
    if (/^(durdur|yeter|kes artık|tamam yeter)$/.test(f)) push('sus');
    if (/^(tam ekran( yap| ol| moduna geç)?|tam ekrana (geç|al)|ekranı kapla)$/.test(f) && !frontOpen()) v.push('__tamekran');
    if ((m = f.match(/^bilgisayar(?:ın|da|ımın|ımda)\s+ekran\s*görüntüsü(?:nü)?\s+(al|çek)$/))) push('bilgisayarda ekran görüntüsü al');
    if (!haOn() && (m = f.match(/(ışı[kğ][a-zçğıöşü]*|lamba[a-zçğıöşü]*|avize[a-zçğıöşü]*)\s+(aç|yak|kapat|söndür)/))) push(/aç|yak/.test(m[2]) ? 'ışığı aç' : 'ışığı kapat');
    // nezaket/dolgu kelimelerini at
    const g = f.replace(FILL, ' ').replace(/\s+/g, ' ').trim(); if (g !== f) push(g);
    // “X-ar/er/ır mısın” → emir kipi (iki aday: ünsüzle biten kök “kıs-ar”, ünlüyle biten kök “söyle-r”)
    const pol = s => { const mm = s.match(/^(.*?)(\S+?)(ar|er|ır|ir|ur|ür) m[ıiuü]s[ıiuü]n(ız)?$/); return mm ? [mm[1] + mm[2], mm[1] + mm[2] + mm[3][0]] : []; };
    for (const x of [f, g]) for (const y of pol(x)) push(y);
    // zaman dolgusu: “olacak”, sonda “bugün”
    for (const x of [f, g]) { push(x.replace(/\b(olacak|olur mu|olacak mı)\b/g, '').replace(/\s+bugün$/, '')); }
    return v;
  }
  const _lc = localCommand;
  let depth = 0;
  localCommand = t0 => {
    const r = _lc(t0); if (r != null || depth) return r;
    const raw = String(t0 || ''); if (!raw.trim() || raw.length > 160) return r;
    depth++;
    try {
      for (const v of variants(raw)) {
        if (v === '__tamekran') { const b = document.getElementById('fullBtn'); if (b) { b.click(); stat.kurtarilan++; stat.son = 'tam ekran'; return '⛶ Tam ekran.'; } continue; }
        const x = _lc(v); if (x != null && !/demek istedin/.test(String(x))) { stat.kurtarilan++; stat.son = `${raw} → ${v}`; return x; }
      }
    } catch {} finally { depth--; }
    return r;
  };
  window.jarvisSoyleyis = { variants, stat: () => ({ ...stat }) };
})();
