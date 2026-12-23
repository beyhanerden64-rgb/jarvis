// CI (54.7.0): KAYITLI FİLM SİTESİ — “film sitem: filmmodu.net” dendikten sonra “filmmodu’dan X aç” o GERÇEK adreste açılmalı
// (önce filmmodu.com tahmin ediliyordu) ve hemen gerçek sekme açılmalı (çoğu site çerçevede gösterilmeyi yasaklar; ön ekran boş kalır).
// SAHTE Gemini, dış ağ kapalı: gerçek site oynatması DOĞRULANMAZ, yalnız doğru adresin açıldığı.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 220))); };
(async () => {
  const H = await open({ reply: () => 'YZ-CEVABI' });
  const R = await H.p.evaluate(async () => {
    const sek = []; window.open = u => { sek.push(String(u)); return null; };
    const kos = async (v, ms = 1500) => { sek.length = 0; const r = String(window.jarvisYerelCoz(v).local ?? ''); await new Promise(z => setTimeout(z, ms)); const w = window.jarvisMedya?.cur?.(); return { r, sek: sek.slice(), on: w?.body?.querySelector('iframe')?.src || '' }; };
    const a = await kos('film sitem: filmmodu.net', 300);
    const b = await kos("filmmodu'dan inception aç");
    const c = await kos('filmmodu sitesinden matrix filmini aç');
    return { a, b, c };
  });
  ok('film sitesi kaydedildi', /filmmodu\.net/.test(R.a.r), R.a.r);
  ok('“filmmodu’dan inception aç” → kayıtlı adres (filmmodu.net), .com tahmini değil', /filmmodu\.net/.test(R.b.on + R.b.sek.join()) && !/filmmodu\.com/.test(R.b.on + R.b.sek.join()), JSON.stringify(R.b));
  ok('kayıtlı sitede arama HEMEN gerçek sekmede açılır', R.b.sek.some(u => /^https:\/\/filmmodu\.net\/\?s=inception/.test(u)), JSON.stringify(R.b.sek));
  ok('“filmmodu sitesinden matrix filmini aç” → filmmodu.net', /filmmodu\.net/.test(R.c.on + R.c.sek.join()) && !/filmmodu\.com/.test(R.c.on + R.c.sek.join()), JSON.stringify(R.c));
  if (H.errs.length) ok('sayfa hatası yok', false, H.errs.join(' | '));
  await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
