// CI: yayındaki SATÜRN — GERÇEK ağla iddia kontrolü (Vikipedi TR/EN + Europe PMC) ve envanter. Gerçek cihaz testi DEĞİLDİR.
const pw = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
const BR = process.env.BR || 'chromium', DEV = process.env.DEV || '';
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).replace(/\s+/g, ' ').slice(0, 700) : '')); };
(async () => {
  const b = await pw[BR].launch(); const ctx = await b.newContext({ ...(DEV ? pw.devices[DEV] : { viewport: { width: 1280, height: 860 } }), locale: 'tr-TR', timezoneId: 'Europe/Istanbul', serviceWorkers: 'block' });
  await ctx.addInitScript(() => { for (const [k, v] of [['set.karsilamaAcilis', '"0"'], ['sade.on', 'false'], ['teklif.acik', 'false'], ['set.openGreet', '"0"']]) if (localStorage.getItem('jarvisapp.' + k) === null) localStorage.setItem('jarvisapp.' + k, v); sessionStorage.setItem('jarvis.booted', '1'); });
  const p = await ctx.newPage(); await p.goto(URL0 + '?e2e=' + Date.now()); await p.waitForTimeout(6000);
  console.log('PLATFORM', BR, DEV || 'masaüstü', process.platform, '· SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js?v="]')?.src.match(/v=([\d.]+)/)?.[1]));
  for (const [iddia, beklenen] of [['Ankara Türkiye’nin başkentidir', true], ['Everest dünyanın en yüksek dağıdır', true], ['Bel fıtığı (lumbar disc herniation) çoğu hastada ameliyatsız iyileşir', null]]) {
    const t0 = Date.now(); const r = await p.evaluate(async i => { const x = await window.jarvisOtoCekirdek.isle('Bu iddiayı iki güvenilir kaynakla kontrol et: ' + i, { yetenek: 'iddia_kontrol', tekrarMs: 0 }); return { ok: x.ok, durum: x.durum, metin: x.metin }; }, iddia);
    if (beklenen === null) console.log(`BİLGİ GERÇEK AĞ (${Date.now() - t0} ms, ${r.ok ? 'doğrulandı' : 'doğrulanamadı'}): “${iddia}” · ${String(r.metin).replace(/\s+/g, ' ').slice(0, 700)}`); else ok(`GERÇEK AĞ iddia kontrolü (${Date.now() - t0} ms): “${iddia}”`, r.ok === beklenen, r.metin);
  }
  const env = await p.evaluate(() => localCommand('envanter')); ok('envanter (gerçek ortam)', /YETENEK ENVANTERİ/.test(env), env.split('\n').slice(0, 6).join(' | '));
  console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await b.close(); process.exit(F ? 1 : 0);
})();
