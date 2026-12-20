'use strict';
/* SATÜRN 50.5 — 40 MADDENİN KALAN İKİSİ
 *  #33 BAĞIMLILIK ZEKÂSI: SATÜRN’ün yüklediği dış kütüphaneler npm’deki en son sürümle ve OSV.dev güvenlik açığı veritabanıyla CANLI karşılaştırılır.
 *      (Bu denetim 08.12.2026’da iki gerçek açık buldu ve kapatıldı: PDF.js CVE-2024-4367 → 6.5.438, MapLibre CVE-2026-85061 → 5.24.1.)
 *  #36 ÖNEME GÖRE TOKEN BÜTÇESİ: günlük bütçenin %80’i dolunca DÜŞÜK önemli istekler (kısa sohbet) hafif moda geçer (yanıt sınırı yarıya iner, derin düşünme kapanır; Claude anahtarında Haiku); klinik, finans, hukuk,
 *      rapor, araştırma gibi ÖNEMLİ işler tam güçte kalır. Hiçbir istek reddedilmez. */
(() => {
  const S = { get: (k, d) => store.get('denetim.' + k, null) ?? d, set: (k, v) => store.set('denetim.' + k, v) };
  const fold = s => String(s || '').toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c])).replace(/['’]/g, '').replace(/\s+/g, ' ').trim();
  const guest = () => !!window.jarvisUltra?.guest?.();
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const DEPS = [['@mediapipe/tasks-vision', '0.10.35', 'görüntü/el/poz modelleri'], ['@mediapipe/tasks-audio', '0.10.35', 'ses sınıflandırma'], ['maplibre-gl', '5.24.1', '3B harita'], ['pdfjs-dist', '6.5.438', 'PDF görüntüleyici'], ['@vladmandic/face-api', '1.7.15', 'yüz algılama'], ['three', '0.187.0', '3B anatomi'], ['pyodide', '0.29.3', 'Python kum havuzu']];
  const cmpV = (a, b) => { const A = String(a).split('.').map(Number), B = String(b).split('.').map(Number); for (let i = 0; i < Math.max(A.length, B.length); i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return d; } return 0; };
  async function audit() {
    const rows = await Promise.all(DEPS.map(async ([n, v, ad]) => {
      let latest = '?', vulns = [];
      try { const j = await (await fetch('https://registry.npmjs.org/' + n.replace('/', '%2F') + '/latest')).json(); latest = j.version || '?'; } catch {}
      try { const j = await (await fetch('https://api.osv.dev/v1/query', { method: 'POST', body: JSON.stringify({ package: { name: n, ecosystem: 'npm' }, version: v }) })).json(); vulns = (j.vulns || []).map(x => ({ id: (x.aliases || []).find(a => /^CVE/.test(a)) || x.id, s: x.summary || '' })); } catch { vulns = null; }
      return { n, v, ad, latest, vulns, eski: latest !== '?' && cmpV(latest, v) > 0, major: latest !== '?' && +latest.split('.')[0] > +v.split('.')[0] };
    }));
    const bad = rows.filter(r => r.vulns?.length), L = { t: Date.now(), acik: bad.length, eski: rows.filter(r => r.eski).length }; S.set('son', L);
    return `🛡 BAĞIMLILIK DENETİMİ (canlı: npm + OSV.dev)\n` + rows.map(r => `${r.vulns?.length ? '🔴' : r.vulns === null ? '⚪' : '🟢'} ${r.n} ${r.v} (${r.ad}) — en son ${r.latest}${r.eski ? (r.major ? ' · ANA sürüm farkı: test etmeden yükseltilmez' : ' · daha yeni var') : ''}${r.vulns?.length ? '\n   AÇIK: ' + r.vulns.map(x => `${x.id} ${x.s}`).join(' | ') : r.vulns === null ? ' · OSV’ye ulaşılamadı' : ''}`).join('\n') + `\n${bad.length ? '⚠ Bilinen güvenlik açığı var — yükseltme gerekir.' : '✓ Kullanılan sürümlerde bilinen güvenlik açığı yok.'}`;
  }
  // #36 öneme göre bütçe
  const HIGH = /hasta|seans|tani|tedavi|ilac|klinik|rapor|recete|fatura|vergi|odeme|kasa|gelir|gider|finans|yatirim|borsa|kripto|sozlesme|hukuk|dilekce|arastir|analiz|plan|strateji|kod|python|veri sor|ekip|acil|guvenlik/;
  const importance = (text, tier) => tier === 'complex' || HIGH.test(fold(text)) ? 'yuksek' : String(text).length < 140 ? 'dusuk' : 'normal';
  const ratio = () => { const b = store.get('gecit.defter', null) || {}, lim = store.get('gecit.butce', 0) || 0, today = new Date().toLocaleDateString('sv-SE'); return lim && b.gun === today ? (b.top || 0) / lim : 0; };
  const M = () => S.get('dagitim', { gun: '', yuksek: 0, normal: 0, dusuk: 0, hafif: 0 });
  // önem, yapay zekâya giden (bağlam eklenmiş) metinden değil, kullanıcının GERÇEKTEN yazdığı/söylediği cümleden ölçülür
  let said = { t: 0, x: '' }; const _tt = typedTurn; typedTurn = async (text, v) => { said = { t: Date.now(), x: String(text || '') }; return _tt(text, v); };
  const _api = api;
  api = async (path, options = {}) => {
    try {
      if (String(path).includes('/api/chat') && options.method === 'POST' && typeof options.body === 'string') {
        const b = JSON.parse(options.body), last = (b.messages || []).filter(m => m.role === 'user').at(-1), txt = typeof last?.content === 'string' ? last.content : JSON.stringify(last?.content || '');
        const imp = importance(Date.now() - said.t < 90e3 && said.x ? said.x : txt, b.tier), m = M(), d = new Date().toLocaleDateString('sv-SE'); if (m.gun !== d) Object.assign(m, { gun: d, yuksek: 0, normal: 0, dusuk: 0, hafif: 0 }); m[imp]++;
        if (ratio() >= 0.8 && imp === 'dusuk' && b.tier !== 'quick') { b.tier = 'quick'; b.think = false; options = { ...options, body: JSON.stringify(b) }; m.hafif++; }
        S.set('dagitim', m);
      }
    } catch {}
    return _api(path, options);
  };
  function distText() { const m = M(), r = ratio(); return `🎚 TOKEN DAĞITIMI (önem sırasına göre) — bugün\n• Önemli: ${m.yuksek} · normal: ${m.normal} · düşük önemli: ${m.dusuk}\n• Bütçe doluluğu: ${store.get('gecit.butce', 0) ? '%' + Math.round(r * 100) : 'bütçe yok (“token bütçesi 500000”)'}\n• Hafif moda alınan düşük önemli istek: ${m.hafif}\nKural: bütçe %80’i geçince yalnız kısa/sohbet türü istekler hafif moda geçer (yanıt sınırı yarıya, derin düşünme kapalı); klinik, finans, hukuk, rapor, araştırma, kod tam güçte kalır.`; }
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const f = fold(String(t0 || '').replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, '')).replace(/[.!?]+$/, '');
    if (/^(bagimlilik denetimi|kutuphane denetimi|kutuphane guvenligi|bagimliliklari denetle)$/.test(f)) return later(audit, '🛡 Kütüphaneler npm ve OSV.dev ile karşılaştırılıyor…');
    if (/^(token dagitimi|butce dagitimi|onem dagitimi)$/.test(f)) return distText();
    // komut taraması (08.12.2026): bu tek kelimelik cümleler katalogda vardı ama yanıtsız kalıyordu → doğru komuta yönlendir
    const ALIAS = { konumum: 'neredeyim', 'bulundugum yer': 'neredeyim', 'bulundugum konum': 'neredeyim', burasi: 'neredeyim', gramaltin: 'gram altın', gram: 'gram altın' };
    if (ALIAS[f]) return localCommand(ALIAS[f]);
    if (/^(denetim testi)$/.test(f)) return later(async () => (await selfTest()).text, '🛡 Sınanıyor…');
    return _lc(t0);
  };
  async function selfTest() {
    const R = [], T = async (ad, fn) => { try { const r = await fn(); R.push({ ad, ok: !!r.ok, k: r.k || '' }); } catch (e) { R.push({ ad, ok: false, k: e.message }); } };
    await T('sürüm karşılaştırma', () => ({ ok: cmpV('6.5.438', '3.11.174') > 0 && cmpV('0.10.35', '0.10.35') === 0 && cmpV('5.24.1', '5.24.10') < 0, k: '6.5.438 > 3.11.174' }));
    await T('önem sınıflandırma', () => { const a = [importance('merhaba nasılsın'), importance('hasta A.B. için seans raporu'), importance('x', 'complex')]; return { ok: a.join() === 'dusuk,yuksek,yuksek', k: a.join(',') }; });
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `🛡 DENETİM TESTİ ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  window.jarvisDenetim = { audit, importance, DEPS, cmpV, distText, selfTest };
})();
