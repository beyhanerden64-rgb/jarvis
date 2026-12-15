// SATÜRN — GERÇEK VERİYLE FİNANS TESTİ (yayındaki site, gerçek Binance/Yahoo; anahtar gerekmez)
const { chromium } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
let F = 0, N = 0; const ok = (n, c, x = '') => { N++; if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).slice(0, 300) : '')); };
(async () => {
  const b = await chromium.launch(), p = await (await b.newContext()).newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { localStorage.setItem('jarvisapp.sade.on', 'false'); localStorage.setItem('jarvisapp.set.omegaAuto', JSON.stringify('0')); } catch {} setInterval(() => window.jarvisButce?.mark?.(), 1000); });
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(6000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1]));
  const run = async (fn, arg) => { try { return await p.evaluate(fn, arg); } catch (e) { return 'HATA ' + e.message; } };
  for (const q of ['bitcoin', 'altın', 'S&P 500', 'dolar']) {
    const t0 = Date.now(), t = await run(async q => { try { return await window.jarvisGelecek.longText(q); } catch (e) { return 'HATA ' + e.message; } }, q);
    ok(`uzun vade (gerçek veri): ${q}`, /UZUN VADE SENARYOLARI/.test(t) && /12 ay/.test(t) && /ÖLÇÜLEMEZ/.test(t), `${Date.now() - t0} ms · ` + t.split('\n').slice(0, 2).join(' / '));
  }
  const a = await run(async () => { try { return await window.jarvisFinans.assetText('BTC'); } catch (e) { return 'HATA ' + e.message; } });
  ok('kısa vade kalibre tahmin (1 saat → 90 gün, gerçek Binance)', /VADE/.test(a) && /1 saat/.test(a) && /90 gün/.test(a), a.split('\n').slice(0, 3).join(' / '));
  const T2 = async (name, fn, re) => { const t0 = Date.now(), t = await run(async f => { try { return await window.jarvisFinans2[f[0]](...f.slice(1)); } catch (e) { return 'HATA ' + e.message; } }, fn); ok(name, re.test(t), `${Date.now() - t0} ms · ` + String(t).split('\n').slice(0, 3).join(' / ')); };
  await T2('DeFi radarı (gerçek DefiLlama)', ['defiText'], /Toplam kilitli değer/);
  await T2('rejim kırılımı (gerçek BTC)', ['breakText', 'bitcoin'], /REJİM KIRILIMLARI/);
  await T2('öncü-gecikmeli (gerçek BTC, altın, S&P 500, dolar)', ['leadLagText', ['bitcoin', 'altın', 'S&P 500', 'dolar']], /ÖNCÜ-GECİKMELİ/);
  await T2('portföy optimizasyonu + örnek dışı test (gerçek veri)', ['portfolioText', ['bitcoin', 'altın', 'S&P 500']], /ÖRNEK DIŞI TEST/);
  const m = await run(() => window.jarvisGelecek.mapText()); ok('60 motor haritası', /60 motor/.test(m), m.split('\n')[0]);
  ok('sayfa hatası yok', !errs.length, errs.slice(0, 2).join(' | '));
  console.log('SONUÇ', `${N - F}/${N}`); await b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
