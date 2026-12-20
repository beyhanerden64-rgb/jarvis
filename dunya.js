'use strict';
/* SATÜRN 50.3 — WORLDMONITOR’DAN (koala73/worldmonitor, AGPL-3.0) VERİ KAYNAKLARI. Kod kopyalanmadı (AGPL); yalnız kullandığı AÇIK, ücretsiz,
 * anahtarsız kamu veri kaynakları SATÜRN’e bağlandı (Küre modülünde olmayanlar):
 *  • Dünya Bankası göstergeleri (api.worldbank.org): büyüme, enflasyon, işsizlik, kişi başı gelir, nüfus — her ülke için SON YAYIMLANAN yıl.
 *  • NOAA SWPC uzay havası (services.swpc.noaa.gov): gezegensel Kp indeksi (jeomanyetik fırtına G-ölçeği).
 *  • DSÖ salgın haberleri (who.int Disease Outbreak News).
 * Rakamlar kaynaktan geldiği gibi, yılıyla birlikte gösterilir; tahmin yok. */
(() => {
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const get = async (u, ms = 35000) => { const ac = new AbortController(), to = setTimeout(() => ac.abort(), ms); try { const r = await fetch(u, { signal: ac.signal }); if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); } finally { clearTimeout(to); } };
  const ISO = { turkiye: 'TUR', abd: 'USA', amerika: 'USA', almanya: 'DEU', fransa: 'FRA', ingiltere: 'GBR', italya: 'ITA', ispanya: 'ESP', rusya: 'RUS', cin: 'CHN', japonya: 'JPN', hindistan: 'IND', irak: 'IRQ', iran: 'IRN', suriye: 'SYR', yunanistan: 'GRC', azerbaycan: 'AZE', gurcistan: 'GEO', ermenistan: 'ARM', bulgaristan: 'BGR', misir: 'EGY', suudi: 'SAU', 'suudi arabistan': 'SAU', israil: 'ISR', ukrayna: 'UKR', polonya: 'POL', hollanda: 'NLD', brezilya: 'BRA', kanada: 'CAN', avustralya: 'AUS', 'guney kore': 'KOR', pakistan: 'PAK', endonezya: 'IDN', meksika: 'MEX', arjantin: 'ARG', katar: 'QAT', 'birlesik arap emirlikleri': 'ARE', bae: 'ARE', urdun: 'JOR', lubnan: 'LBN', kazakistan: 'KAZ', ozbekistan: 'UZB', dunya: 'WLD' };
  const IND = [['NY.GDP.MKTP.KD.ZG', 'GSYH büyümesi', '%'], ['FP.CPI.TOTL.ZG', 'Enflasyon (TÜFE)', '%'], ['SL.UEM.TOTL.ZS', 'İşsizlik', '%'], ['NY.GDP.PCAP.CD', 'Kişi başı GSYH', 'ABD$'], ['SP.POP.TOTL', 'Nüfus', '']];
  async function country(name) {
    const k = fold(name).replace(/(nin|nın|nun|nün|in|ın|un|ün)$/, ''), iso = ISO[k] || ISO[fold(name)] || (/^[a-z]{3}$/i.test(name) ? name.toUpperCase() : null);
    if (!iso) throw Error(`“${name}” ülke kodunu bilmiyorum. Örnek: Türkiye, Almanya, Irak, ABD (ya da 3 harfli ISO kodu).`);
    const rows = await Promise.all(IND.map(async ([c, ad, u]) => { try { const j = await get(`https://api.worldbank.org/v2/country/${iso}/indicator/${c}?format=json&mrnev=1&per_page=1`); const d = j?.[1]?.[0]; return d && d.value != null ? `• ${ad}: ${u === 'ABD$' ? Math.round(d.value).toLocaleString('tr-TR') + ' ' + u : c === 'SP.POP.TOTL' ? Math.round(d.value).toLocaleString('tr-TR') : d.value.toFixed(1) + u} (${d.date})` : `• ${ad}: veri yok`; } catch (e) { return `• ${ad}: alınamadı (${e.message})`; } }));
    return `🌍 ÜLKE GÖSTERGELERİ — ${name} (${iso})\n${rows.join('\n')}\nKaynak: Dünya Bankası açık verisi (her gösterge için son yayımlanan yıl; yıllar farklı olabilir).`;
  }
  const gOf = kp => kp >= 9 ? 'G5 (aşırı)' : kp >= 8 ? 'G4 (şiddetli)' : kp >= 7 ? 'G3 (güçlü)' : kp >= 6 ? 'G2 (orta)' : kp >= 5 ? 'G1 (küçük fırtına)' : 'fırtına yok';
  async function space() {
    const j = await get('https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json');
    const rows = Array.isArray(j[0]) ? j.slice(1).map(r => ({ t: r[0], kp: +r[1] })) : j.map(r => ({ t: r.time_tag, kp: +(r.Kp ?? r.kp_index ?? r.estimated_kp) }));
    const last = rows.filter(r => Number.isFinite(r.kp)).slice(-8); if (!last.length) throw Error('Kp verisi boş');
    const kp = last.at(-1).kp, g = gOf(kp);
    return `🌌 UZAY HAVASI — gezegensel Kp ${kp} → ${g}\nSon 24 saat (3 saatlik): ${last.map(r => r.kp).join(' · ')}\nÖlçüm: ${String(last.at(-1).t).replace('T', ' ').slice(0, 16)} UTC · Kaynak: NOAA SWPC (canlı). G1+ fırtınalarda GPS/telsiz bozulabilir.`;
  }
  async function outbreaks() {
    const j = await get("https://www.who.int/api/news/diseaseoutbreaknews?$orderby=PublicationDateAndTime%20desc&$top=6");
    const L = (j.value || []).map(x => `• ${String(x.PublicationDateAndTime || x.PublicationDate || '').slice(0, 10)} — ${x.Title || x.OverrideTitle || '?'}`);
    if (!L.length) throw Error('DSÖ listesi boş döndü');
    return `🦠 DSÖ SALGIN HABERLERİ (son ${L.length})\n${L.join('\n')}\nKaynak: who.int Disease Outbreak News (canlı).`;
  }
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/[.!?]+$/, ''); let m;
    if ((m = raw.match(/^(?:ülke göstergeleri|ulke gostergeleri|ülke ekonomisi|ulke ekonomisi|ülke verisi)\s*:?\s*(.{2,40})$/i))) return later(() => country(m[1].trim()), '🌍 Dünya Bankası verisi alınıyor…');
    if ((m = f.match(/^(.{3,30}?) (?:ekonomik gostergeleri|ekonomisi nasil|gostergeleri)$/)) && ISO[m[1].replace(/(nin|nun|in|un)$/, '')]) return later(() => country(m[1]), '🌍 Dünya Bankası verisi alınıyor…');
    if (/^(uzay havasi|jeomanyetik firtina|kp indeksi|gunes firtinasi var mi)$/.test(f)) return later(() => space().catch(e => { throw Error('NOAA uzay havası verisine ulaşılamadı (' + e.message + '). İnternet bağlantısını kontrol et.'); }), '🌌 NOAA verisi alınıyor…');
    if (/^(salgin haberleri|dso salgin haberleri|who salgin|salgin var mi)$/.test(f)) return later(() => outbreaks().catch(e => { throw Error('DSÖ salgın haberlerine ulaşılamadı (' + e.message + '). İnternet bağlantısını kontrol et.'); }), '🦠 DSÖ verisi alınıyor…');
    if (/^(dunya verisi testi|dunya kaynaklari testi)$/.test(f)) return later(async () => (await selfTest()).text, '🌍 Sınanıyor…');
    return _lc(t0);
  };
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('ülke adı → ISO kodu', () => ({ ok: ISO.turkiye === 'TUR' && ISO.irak === 'IRQ', k: 'Türkiye=TUR' }));
    await T('Kp → G ölçeği (NOAA tablosu)', () => { const a = [4.67, 5, 6.33, 7, 8, 9].map(gOf).map(x => x.slice(0, 2)); return { ok: a.join() === 'fı,G1,G2,G3,G4,G5', k: a.join(' ') }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🌍 DÜNYA VERİ KAYNAKLARI TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') + '\nCanlı: “ülke göstergeleri: Türkiye” · “uzay havası” · “salgın haberleri”.' };
  }
  window.jarvisDunya = { country, space, outbreaks, ISO, selfTest };
})();
