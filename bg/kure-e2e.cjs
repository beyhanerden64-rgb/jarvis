// GERÇEK İNTERNETLE UÇTAN UCA SINAMA (GitHub Actions): yayındaki SATÜRN’ü gerçek tarayıcıda açar, küresel görüş + navigasyon
// komutlarını GERÇEK veri kaynaklarıyla çalıştırır (taklit yok; yalnız yapay zekâ çağrıları kapatılır). Sonuçları günlüğe yazar.
const { chromium } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, permissions: ['geolocation'], geolocation: { latitude: 37.3253, longitude: 42.1903, accuracy: 15 }, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('requestfailed', r => { if (/maplibre|overpass|seismicportal/.test(r.url())) console.log('İSTEK BAŞARISIZ:', r.url().slice(0, 110), '→', r.failure()?.errorText); }); p.on('console', m => { if (/maplibre|overpass|CSP|Content Security|blocked/i.test(m.text())) console.log('KONSOL:', m.text().slice(0, 200)); });
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); for (const [k, v] of Object.entries({ 'set.openGreet': '0', 'set.omegaAuto': '0', 'set.proLevel': 'kapali', 'kure.uyari': false, 'set.eodOn': '0' })) localStorage.setItem('jarvisapp.' + k, JSON.stringify(v)); sessionStorage.setItem('jarvis.booted', '1'); });
  await p.goto(URL0 + '?e2e=' + Date.now()); await p.waitForTimeout(5000);
  console.log('SÜRÜM', await p.evaluate(() => window.jarvisOmega?.APPV || document.title));
  const lastN = n => p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(-n).map(b => b.innerText.replace(/\s+\n/g, '\n')).join('\n---\n'), n);
  const waitRe = async (re, ms) => { const t0 = Date.now(); await p.waitForFunction(r => [...document.querySelectorAll('#feed .msg.ai')].some(b => new RegExp(r).test(b.textContent)), re, { timeout: ms }).catch(() => {}); return Date.now() - t0; };
  const run = async (ad, q, re, ms = 30000) => { const n0 = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await p.evaluate(q => typedTurn(q), q); const t = await waitRe(re, ms); const txt = await p.evaluate(n0 => [...document.querySelectorAll('#feed .msg.ai')].slice(n0).map(b => b.innerText).join('\n---\n'), n0); const ok = new RegExp(re).test(txt); console.log(`\n### ${ok ? 'BAŞARILI' : 'BAŞARISIZ'} · ${ad} · ${t} ms\n${txt.slice(0, 1500)}`); return ok; };
  const info = async () => p.evaluate(() => document.getElementById('kInfo')?.innerText || '');
  const R = [];
  R.push(await run('deprem radarı (USGS+EMSC gerçek)', 'deprem radarı', 'Haritada son 24 saatin \\d+ depremi', 40000));
  await p.waitForTimeout(20000); console.log('EMSC canlı akış durumu:', await p.evaluate(() => JSON.stringify(window.jarvisKure.SRC['EMSC canlı akış'] || null)));
  R.push(await run('afetler (EONET+GDACS gerçek)', 'afetler', 'NASA EONET \\d+ açık olay', 40000)); console.log(await info());
  R.push(await run('yağış radarı (RainViewer gerçek)', 'yağış radarı', 'Radar \\(hareketli', 30000)); await p.waitForTimeout(3000);
  console.log('radar karoları yüklendi:', await p.evaluate(() => [...document.querySelectorAll('#kMap img')].filter(i => /rainviewer/.test(i.src) && i.complete && i.naturalWidth > 0).length));
  R.push(await run('uydu altlığı (Sentinel-2 gerçek)', 'uydu görüntüsü', 'Uydu altlığı', 10000)); await p.waitForTimeout(4000);
  console.log('uydu karoları yüklendi:', await p.evaluate(() => [...document.querySelectorAll('#kMap img')].filter(i => /eox/.test(i.src) && i.complete && i.naturalWidth > 0).length));
  await p.evaluate(() => document.querySelector('#kurePanel [data-b]').click()); await p.waitForTimeout(5000);
  console.log('NASA GIBS günlük karoları yüklendi:', await p.evaluate(() => [...document.querySelectorAll('#kMap img')].filter(i => /gibs/.test(i.src) && i.complete && i.naturalWidth > 0).length));
  R.push(await run('haritada göster (Nominatim gerçek)', 'haritada göster: Japonya', 'Haritada: ', 20000));
  await p.evaluate(() => { window.jarvisKure.K.sel = [37.3253, 42.1903]; });
  R.push(await run('bölge araştırması (4 gerçek kaynak)', 'burayı araştır', 'Kaynaklar: Nominatim', 40000));
  R.push(await run('uçuşlar (tarayıcıya kapalı kaynak — dürüst hata beklenir)', 'uçuşlar', 'tarayıcıdan erişilemiyor|uçak haritada', 30000));
  console.log('TANI fetch:', await p.evaluate(async () => { const o = []; for (const u of ['https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist/maplibre-gl.js', 'https://overpass-api.de/api/interpreter?data=' + encodeURIComponent('[out:json];node(1);out;'), 'https://overpass.kumi.systems/api/interpreter?data=' + encodeURIComponent('[out:json];node(1);out;')]) { const t0 = performance.now(); try { const r = await fetch(u); o.push(u.slice(8, 40) + ' ' + r.status + ' ' + Math.round(performance.now() - t0) + 'ms ' + (r.headers.get('content-type') || '')); } catch (e) { o.push(u.slice(8, 40) + ' HATA ' + e.message + ' ' + Math.round(performance.now() - t0) + 'ms'); } } return o.join(' | '); }));
  console.log('TANI webgl:', await p.evaluate(() => { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }));
  R.push(await run('3B küre (MapLibre GL, WebGL gerçek)', '3b dünya', '3B küre açıldı|3B küre:|God.s Eye View açıldı', 60000));
  R.push(await run('kaynak durumu', 'kaynak durumu', 'KÜRESEL VERİ KAYNAKLARI', 5000));
  await p.evaluate(() => window.jarvisKure.close());
  R.push(await run('yol tarifi (OSRM gerçek)', "Cizre'den Mardin'e yol tarifi", 'Mardin.* — \\d', 40000)); await p.evaluate(() => window.jarvisHarita.closePanel());
  R.push(await run('ekonomik rota (Valhalla gerçek, Türkçe)', "gişesiz yoldan Mardin'e yol tarifi", '💰 .* — \\d', 40000));
  console.log('Valhalla adımları:', await p.evaluate(() => [...document.querySelectorAll('#navList li')].slice(0, 5).map(l => l.innerText).join(' | ')), '·', await p.evaluate(() => document.getElementById('navSub')?.innerText)); await p.evaluate(() => window.jarvisHarita.closePanel());
  R.push(await run('yakındaki hastane (Overpass/Photon gerçek)', 'en yakın hastane', 'YAKINDAKİ HASTANE|bulunamadı|yanıt vermiyor', 80000)); await p.evaluate(() => window.jarvisHarita.closePanel());
  console.log('\nSAYFA HATALARI:', errs.length ? errs.join(' | ') : 'yok');
  console.log(`\n=== SONUÇ: ${R.filter(Boolean).length}/${R.length} gerçek veri sınaması başarılı ===`);
  await b.close(); process.exit(R.every(Boolean) ? 0 : 1); /* bakım: başarısız sınama CI'ı yeşil geçirmez */
})().catch(e => { console.error('E2E hata:', e.message); process.exit(1); });
