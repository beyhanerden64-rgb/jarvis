'use strict';
/* SATÜRN 54.7 — GOD'S EYE VIEW köprüsü (bilawalsidhu/gods-eye-view, MIT; kod kopyalanmadı, yalnız bağlanıldı).
 * Canlı 3B dünya: uçak, gemi, uydu, deprem, yangın, hava, trafik. Ücretsiz: Beyhan'ın bilgisayarında çalışır (localhost:4173).
 * Komutlar: “god's eye aç [yer]”, “tanrı gözü cizre”, “god's eye kur”, “god's eye durumu”, “god's eye adresi http://192.168.1.5:4173”,
 *           “cizre üstündeki uçaklar”, “basra körfezindeki gemiler”, “istanbul üstünden geçen uydular”, “türkiye durum özeti”.
 * Sorgular bilgisayar yardımcısındaki (9.7.0) gev_sor ile gider; yalnız SALT OKUNUR araçlar onaysız çalışır. */
(() => {
  const KEY = 'jarvisapp.gev.url', DEF = 'http://localhost:4173';
  const base = () => { try { return (localStorage.getItem(KEY) || DEF).replace(/\/+$/, ''); } catch { return DEF; } };
  const isMob = () => typeof mobile === 'function' ? mobile() : /iPhone|iPad|Android/i.test(navigator.userAgent);
  const say = m => { try { bubble('ai', m); } catch {} };
  const later = (fn, first) => { setTimeout(async () => { let m; try { m = await fn(); } catch (e) { m = '⚠ ' + e.message; } if (m) say(m); }, 20); return first; };
  const pcVar = async () => !isMob() && typeof pcCall === 'function' && ((typeof pcLocal !== 'undefined' && pcLocal) || (typeof pcPing === 'function' && await pcPing().catch(() => false)));
  const pc = async (t, a = [], onay = false) => { const r = await pcCall(t, a, onay); return r?.text ? r : { text: String(r || '') }; };
  const KW = /(god['’]?s? ?eyes?(?: ?views?(?:['’]?[yn]?[iıuü])?(?![a-zçğıöşü]))*|tanr[ıi](?:n[ıi]n)? g[öo]z[üu](?:n[üu])?|canl[ıi] d[üu]nya(?: haritas[ıi](?:n[ıi])?)?|3 ?b(?:oyutlu)? d[üu]nya)/i;
  /* 55.5.1: Türkçe ses tanıma “God's Eye View”i “got say view / gods ay / gat say viyu” diye yazıyor → komutun başında ve ardından görünüm/aç sözü varsa düzeltilir */
  const SES = /^g[oa][dt]['’]? ?[sz] ?(?:ay|ai|ey|eye)(?: ?(?:views?|viyu\w?|viv\w?|vyu\w?|viu\w?))?(?=\s+(?:.*\s)?(?:aç|göster|başlat|kur|durumu?)$|\s*$)/i;

  try { PC_RISKY.add('gev_kur'); ['gev_durum', 'gev_sor'].forEach(x => PC_READONLY.add(x)); } catch {}
  try { if (TOOLS.pc && !/gev_sor/.test(TOOLS.pc.d)) TOOLS.pc.d += " · God's Eye View (canlı 3B dünya, bilgisayarda): gev_durum, gev_baslat, gev_kur (onaylı), gev_sor|araç|JSON — salt okunur sorgu; araçlar: aircraft_in_area {\"area\":{\"place\":\"Cizre\"}}, find_aircraft, vessels_in_area {\"area\":{\"place\":\"Basra Körfezi\"}}, satellites_overhead {\"location\":{\"place\":\"İstanbul\"}}, next_satellite_pass, get_earthquakes, get_active_fires {\"area\":…}, situation_brief {\"area\":…}, get_traffic_flow, get_air_quality, get_wind, search_places, plan_route. area: place | bbox | lat+lon+radius_km."; } catch {}

  async function yerBul(q) {
    if (!q) return null;
    try { const h = window.jarvisHarita?.geocode; if (h && /^(burasi|burası|konumum|ev|evim|klinik|klinigim|kliniğim)$/i.test(q)) return await h(q); } catch {}
    const r = await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=tr&q=' + encodeURIComponent(q), { signal: AbortSignal.timeout(10000) });
    const d = await r.json(); if (!d[0]) throw Error(`“${q}” haritada bulunamadı — daha açık yaz.`);
    const k = d[0].boundingbox || [], cap = k.length ? Math.max(Math.abs(k[1] - k[0]), Math.abs(k[3] - k[2])) : 0.05;
    return { lat: +d[0].lat, lon: +d[0].lon, ad: d[0].display_name.split(',')[0], alt: Math.round(Math.min(4e6, Math.max(1500, cap * 140000))) };
  }
  const link = y => base() + '/' + (y ? `#lat=${y.lat.toFixed(5)}&lon=${y.lon.toFixed(5)}&alt=${y.alt || 8000}` : '');

  async function ac(q) {
    const y = q ? await yerBul(q) : null, u = link(y);
    if (isMob() && /localhost|127\.0\.0\.1/.test(base()))
      return `🌍 God's Eye View bilgisayarında çalışıyor; iPhone “localhost”a ulaşamaz. Bilgisayarda çalışırken “god's eye adresi http://BİLGİSAYAR-IP:4173” de (ör. 192.168.1.5). Bağlantı: ${u}`;
    if (await pcVar()) { const d = await pc('gev_durum'); if (!d.data?.kurulu) return "🌍 God's Eye View bilgisayarda kurulu değil. “god's eye kur” de — Git + Node.js 24 yeterli, ücretsiz."; if (!d.data?.acik) { say('🌍 God’s Eye View başlatılıyor (ilk açılış 20-40 sn)…'); await pc('gev_baslat'); } }
    const w = window.open(u, '_blank'); try { if (w) w.opener = null; } catch {}
    return `🌍 God's Eye View açıldı${y ? ` — ${y.ad}` : ''}. Canlı uçak, gemi, uydu, deprem katmanlarını sağ panelden aç. ${w ? '' : `(Açılır pencere engellendiyse: ${u})`}`.trim();
  }

  async function sor(arac, arg, etiket) {
    if (isMob()) return `🌍 Bu sorgu bilgisayardaki God's Eye View ile çalışır; bilgisayar yardımcısı açıkken PC'de sor ya da “god's eye aç” de.`;
    if (!(await pcVar())) return "🌍 Bilgisayar yardımcısı bağlı değil — God's Eye View sorguları onun üzerinden çalışır.";
    const r = await pc('gev_sor', [arac, JSON.stringify(arg)]);
    const t = String(r.text || '').trim(); return `🌍 ${etiket}\n` + (t.length > 1800 ? t.slice(0, 1800) + '…' : t || 'Sonuç yok.');
  }

  const SORU = [
    [/^(.{2,50}?)(?:['’]?n[ıiuü]n)?\s+(?:üst[üu]ndeki|üzerindeki|semalar[ıi]ndaki|havas[ıi]ndaki)\s+uçaklar(?:[ıi])?\s*(?:neler|hangileri|göster|ne var)?\??$/i, q => ['aircraft_in_area', { area: { place: q } }, `${q} üzerindeki uçaklar`]],
    [/^(.{2,50}?)(?:['’]?(?:[ıiuü]?n)?[dt][ae]ki|\s+yak[ıi]n[ıi]ndaki|\s+aç[ıi]klar[ıi]ndaki)\s+gemiler(?:[ıi])?\s*(?:neler|göster|ne var)?\??$/i, q => ['vessels_in_area', { area: { place: q } }, `${q} çevresindeki gemiler`]],
    [/^(.{2,50}?)(?:['’]?n[ıiuü]n)?\s+(?:üst[üu]nden geçen|üst[üu]ndeki|üzerinden geçen)\s+uydular(?:[ıi])?\s*(?:neler|göster)?\??$/i, q => ['satellites_overhead', { location: { place: q } }, `${q} üzerindeki uydular`]],
    [/^(?!.*\bsonra\b)(.{2,50}?)\s+(?:durum özeti|durum raporu|anl[ıi]k durum)\s*(?:ver|göster|nedir)?\??$/i, q => ['situation_brief', { area: { place: q } }, `${q} anlık durum özeti`]],
  ];

  const _lc = localCommand;
  localCommand = t0 => {
    const t = String(t0 || '').trim().replace(/^(hey\s+)?(satürn|saturn|jarvis)[,\s]+/i, '').replace(/[.!]+$/, '').replace(SES, "god's eye view");
    if (KW.test(t) && !/haber|anlat|nedir|nasıl|ne demek/i.test(t)) { /* 55.0: “canlı dünya haberlerini anlat” 3B haritayı açıyordu */
      let m;
      if ((m = t.match(/adres(?:i|ini)?\s*(?:yap|ayarla|olarak)?\s*[:=]?\s*(https?:\/\/[^\s]+)/i))) { try { localStorage.setItem(KEY, m[1].replace(/\/+$/, '')); } catch {} return `🌍 God's Eye View adresi kaydedildi: ${base()}`; }
      if (/\b(kur|yükle|indir|güncelle)(?:\s|$|ar m[ıi]s[ıi]n)/i.test(t)) return later(async () => { if (!(await pcVar())) return "🌍 Kurulum bilgisayar yardımcısıyla yapılır (yardımcı 9.7.0+, “yardımcıyı güncelle” de). Elle: git clone https://github.com/bilawalsidhu/gods-eye-view → npm ci → npm run dev."; return '🌍 ' + (await pc('gev_kur', [], true)).text; }, "🌍 God's Eye View bilgisayarına kuruluyor (indirme + paketler birkaç dakika sürer)…");
      if (/durum|çalış[ıi]yor mu|açık m[ıi]/i.test(t)) return later(async () => (await pcVar()) ? '🌍 ' + (await pc('gev_durum')).text : `🌍 Adres: ${base()} — bilgisayar yardımcısı bağlı olmadığından durumu kontrol edemiyorum.`, '🌍');
      const yer = t.replace(KW, ' ').replace(/['’](?:[dt][ae]|y?[ıiuüae]|n[ıiuüae])\b/gi, ' ').replace(/(^|\s)(aç|göster|başlat|ile|üzerinde|üstünde|de|da|bana|lütfen|view)(?=\s|$)/gi, ' ').replace(/\s+/g, ' ').trim();
      return later(() => ac(yer), `🌍 God's Eye View${yer ? ` — ${yer}` : ''} hazırlanıyor…`);
    }
    for (const [re, f] of SORU) { const m = t.match(re); if (m && !/^(bugün|şu an|şimdi)$/i.test(m[1])) { const [a, g, e] = f(m[1].trim()); return later(() => sor(a, g, e), `🌍 ${e} soruluyor…`); } }
    return _lc(t0);
  };
  window.jarvisGev = { base, link, yerBul, KW, SORU };
})();
