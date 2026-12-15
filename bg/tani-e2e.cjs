// SATÜRN — HER ŞEYİ TANI gerçek testi (yayındaki site; gerçek modeller iner, gerçek fotoğraflar cihaz içinde tanınır)
const { chromium, webkit } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
const UA = { 'User-Agent': 'SATURN-test/1.0 (github.com/beyhanerden64-rgb/jarvis)' };
let F = 0, N = 0; const ok = (n, c, x = '') => { N++; if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).slice(0, 400) : '')); };
(async () => {
  const B = (process.env.BR || 'chromium') === 'webkit' ? webkit : chromium;
  const b = await B.launch(), cx = await b.newContext(), p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { localStorage.setItem('jarvisapp.sade.on', 'false'); localStorage.setItem('jarvisapp.set.omegaAuto', JSON.stringify('0')); localStorage.setItem('jarvisapp.tani.sesli', 'false'); } catch {} });
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(5000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1]));
  const img = async title => { const s = await (await cx.request.get(`https://en.wikipedia.org/api/rest_v1/page/summary/${title}`, { headers: UA })).json(); const u = s.thumbnail?.source || s.originalimage?.source; const r = await cx.request.get(u, { headers: UA }); return { u, d: 'data:' + (r.headers()['content-type'] || 'image/jpeg') + ';base64,' + (await r.body()).toString('base64') }; };
  const run = d => p.evaluate(async d0 => { const im = new Image(); im.src = d0; await im.decode(); const t = performance.now(); const rec = await window.jarvisTani.analyze(im, 'test'); return { rec, ms: Math.round(performance.now() - t), say: window.jarvisTani.sayText(rec) }; }, d);
  const st = await p.evaluate(async () => (await window.jarvisTani.selfTest()).text);
  ok('tanıma öz-testi (1000 sınıflı model cihazda çalıştı)', /✓ 1000 sınıflı model/.test(st), st);
  for (const [title, want, ad] of [['Giant_panda', r => r.rec.tur.some(t => /panda/i.test(t.en)), 'dev panda'], ['Pickup_truck', r => r.rec.nesneler.some(n => n.kat === 'araç') || r.rec.tur.some(t => t.kat === 'araç'), 'pikap/araç'], ['Golden_Retriever', r => r.rec.tur.some(t => t.kat === 'köpek') || r.rec.nesneler.some(n => n.en === 'dog'), 'köpek']]) {
    try { const { u, d } = await img(title); const r = await run(d); ok(`gerçek fotoğraf: ${ad} tanındı (${r.ms} ms)`, want(r), r.say + ' · ' + JSON.stringify(r.rec.tur) + ' · ' + u); } catch (e) { ok(`gerçek fotoğraf: ${ad}`, false, e.message); }
  }
  ok('1000 türün tamamı Türkçe', await p.evaluate(() => window.jarvisTani.TRI.length === 1000 && window.jarvisTani.trName('giant panda', 388) === 'dev panda'));
  try { const { u, d } = await img('QR_code'); const r = await p.evaluate(async d0 => { const im = new Image(); im.src = d0; await im.decode(); return await window.jarvisTani.barcodes(im); }, d); ok('QR kod okundu (iPhone dahil)', Array.isArray(r) && r.some(x => /wikipedia/i.test(x.deger)), JSON.stringify(r) + ' · ' + u); } catch (e) { ok('QR kod okundu', false, e.message); }
  for (const [title, want, ad] of [['Stop_sign', r => /STOP/i.test(r.text) || (r.text === '' && r.guven < 40), 'sahne yazısı (STOP): okur ya da çöp üretmeden dürüstçe boş döner'], ['Lorem_ipsum', r => /lorem|ipsum|dolor/i.test(r.text), 'basılı metin (Lorem ipsum)']]) {
    try { const { u, d } = await img(title); const t = Date.now(); const r = await p.evaluate(async d0 => { const im = new Image(); im.src = d0; await im.decode(); return await window.jarvisTani.ocr(im); }, d); ok(`yazı okuma: ${ad} (${Date.now() - t} ms)`, want(r), JSON.stringify(r).slice(0, 300) + ' · ' + u); } catch (e) { ok(`yazı okuma: ${ad}`, false, e.message); }
  }
  ok('tanıma defterine veri olarak yazıldı', await p.evaluate(() => (store.get('tani.defter', []) || []).length >= 2));
  ok('sayfa hatası yok', !errs.length, errs.slice(0, 2).join(' | '));
  console.log('SONUÇ', `${N - F}/${N}`); await b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
