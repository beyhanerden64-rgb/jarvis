// SATÜRN — TANRININ GÖZÜ gerçek testi (yayındaki site; gerçek Overpass, CelesTrak, NASA GIBS)
const { chromium, webkit } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
let F = 0, N = 0; const ok = (n, c, x = '') => { N++; if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).slice(0, 400) : '')); };
(async () => {
  const B = (process.env.BR || 'chromium') === 'webkit' ? webkit : chromium;
  const b = await B.launch(), cx = await b.newContext(), p = await cx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { localStorage.setItem('jarvisapp.sade.on', 'false'); localStorage.setItem('jarvisapp.set.omegaAuto', JSON.stringify('0')); localStorage.setItem('jarvisapp.gunaydin.oto', 'false'); } catch {} });
  await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(5000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1]));
  const st = await p.evaluate(async () => (await window.jarvisGozcu.selfTest()).text);
  for (const line of st.split('\n').slice(1)) ok('öz-test: ' + line.slice(2), line.startsWith('✓'), line);
  const tile = await cx.request.get('https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/VIIRS_Black_Marble/default/2016-01-01/GoogleMapsCompatible_Level8/3/2/4.png');
  ok('NASA gece ışıkları karosu', tile.ok() && /image/.test(tile.headers()['content-type'] || ''), tile.status() + ' ' + tile.headers()['content-type']);
  const ge = await p.evaluate(async () => { window.jarvisKure.panel(); window.jarvisKure.K.map.view(41.0082, 28.9784, 12); return await window.jarvisGozcu.godsEye(); });
  ok('tanrının gözü: deprem + afet + uydu + kamera birlikte', /deprem/.test(ge) && /uydu/.test(ge) && /açık kamera/.test(ge) && !/⚠/.test(ge), ge.split('\n')[0]);
  ok('haritada işaretler (uydu + kamera)', await p.evaluate(() => window.jarvisKure.K.map.layers.marks.filter(m => m.gz).length > 30), await p.evaluate(() => window.jarvisKure.K.map.layers.marks.length));
  await p.waitForTimeout(6000);
  ok('uydular 5 sn’de bir hareket ediyor', await p.evaluate(async () => { const a = window.jarvisGozcu.G.sat.find(s => s.no === 25544); await new Promise(r => setTimeout(r, 5500)); const c = window.jarvisGozcu.G.sat.find(s => s.no === 25544); return a && c && (a.lat !== c.lat || a.lon !== c.lon); }));
  ok('sayfa hatası yok', !errs.length, errs.slice(0, 2).join(' | '));
  console.log('SONUÇ', `${N - F}/${N}`); await b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
