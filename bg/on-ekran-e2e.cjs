// CI (54.2.0): kullanıcının örnek komutları ÖN EKRANDA bir şey göstermeli, yalnız yazıyla geçiştirilmemeli.
// “film aç” → film ön ekranda açılır (öneri listesi değil); “borsa fiyatlarını göster/yansıt” → piyasa panosu ön ekranda (görsel arama değil).
// SAHTE Gemini; internet içeriği (film akışı, canlı fiyat) burada yüklenmez — sınanan, ön ekran penceresinin doğru kaynakla açılması.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 300))); };
(async () => {
  const H = await open({ reply: () => 'YZ-CEVABI' }); const p = H.p; await p.waitForTimeout(2000);
  const say = q => p.evaluate(async q => { window.open = () => null; document.querySelectorAll('.mw').forEach(w => w.remove()); let v = window.jarvisYerelCoz(q).local; if (v?.then) v = await v; await new Promise(r => setTimeout(r, 900));
    const w = [...document.querySelectorAll('.mw')]; return { v: String(v ?? ''), pencere: w.length, kaynak: w.map(x => (x.querySelector('iframe,video')?.src || '') + ' ' + (x.getAttribute('aria-label') || '')).join(' | ') }; }, q);
  for (const q of ['satürn bir film aç', 'bir film aç', 'film aç']) { const r = await say(q);
    ok(`“${q}” → öneri listesi değil, seçilen film ön ekran oynatıcısına gönderildi`, !/FİLM ÖNERİLERİM/.test(r.v) && (r.pencere > 0 || /film seçtim[\s\S]*(tam hâli aranıyor|aranıyor|açıl)/.test(r.v)), JSON.stringify(r)); }
  /* not: film akışı internetten (Internet Archive) gelir; burada internet yok, pencerenin video ile açılması gerçek cihazda doğrulanır */
  { const r = await say('film öner'); ok('“film öner” → öneri listesi kalır', /FİLM ÖNERİLERİM/.test(r.v), r.v); }
  for (const q of ['satürn bana borsa fiyatlarını yansıt', 'borsa fiyatlarını göster', 'borsa', 'piyasa panosu', 'kripto fiyatlarını göster', 'hisse fiyatları', 'döviz kurlarını göster']) { const r = await say(q);
    ok(`“${q}” → ön ekranda piyasa panosu`, r.pencere > 0 && /tradingview/.test(r.kaynak) && !/görsellerini/.test(r.v), JSON.stringify(r)); }
  /* 54.9 (Context7 + TradingView belgeleri): ücretsiz widget BIST verisi VERMİYOR → BIST tablosu Satürn'ün kendi kaynağından (markets.js) */
  { const r = await p.evaluate(async () => { window.jarvisMarkets.equities = async L => L.map((s, i) => ({ sym: s, name: s.replace('.IS', ''), price: 100 + i, ch: i % 2 ? -1.5 : 2.25 }));
      document.querySelectorAll('.mw').forEach(w => w.remove()); window.jarvisYerelCoz('borsa fiyatlarını göster'); await new Promise(z => setTimeout(z, 1200));
      const w = document.querySelector('.mw'); const k = w?.querySelector('.bist-kutu'); const src = w?.querySelector('iframe')?.src || '';
      return { satir: k ? k.querySelectorAll('tr').length : 0, metin: k?.textContent.slice(0, 120) || '', bistSekme: /BIST%3A|BIST:/.test(decodeURIComponent(src)) }; });
    ok('Borsa İstanbul tablosu ön ekranda (Satürn verisiyle)', r.satir >= 5 && /XU100|BIST 100/.test(r.metin), JSON.stringify(r));
    ok('TradingView içinde boş BIST sekmesi yok', !r.bistSekme, JSON.stringify(r)); }
  { const e = H.errs.filter(x => !/A network error occurred\.?$/.test(x)); ok('sayfa hatası yok', !e.length, e.join(' | ')); } /* ağı açık CI'da gömülü YouTube/site çerçevesinin kendi ağ hatası; Satürn'ün istekleri “Failed to fetch” der */
  await H.b?.close?.(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
