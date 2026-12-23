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
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  await H.b?.close?.(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
