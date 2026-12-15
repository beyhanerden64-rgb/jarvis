// OMEGA X — GERÇEK VERİ SINAMASI (Actions, yayındaki SATÜRN): gezegen konumları JPL Horizons ile, ISS konumu bağımsız API ile kıyaslanır;
// CelesTrak/NOAA/NASA Exoplanet/OpenAlex/Crossref canlı; SymPy/SciPy (Pyodide) gerçek çalıştırılır ve sonuçlar bilinen değerlerle denetlenir.
const { chromium } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader'] }), ctx = await b.newContext({ viewport: { width: 1280, height: 860 }, locale: 'tr-TR', timezoneId: 'Europe/Istanbul' });
  await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { void window.localStorage; } catch { return; } localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); for (const [k, v] of Object.entries({ 'set.openGreet': '0', 'set.omegaAuto': '0', 'set.proLevel': 'kapali', 'set.ultronProactive': '0', 'set.picksAuto': '0', 'set.merakOn': '0', 'set.autoCore': '0', 'set.eodOn': '0' })) localStorage.setItem('jarvisapp.' + k, JSON.stringify(v)); sessionStorage.setItem('jarvis.booted', '1'); });
  await p.goto(URL0 + '?e2e=' + Date.now()); await p.waitForTimeout(6000);
  console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js?v="]')?.src.match(/v=([\d.]+)/)?.[1]));
  const R = []; const ok = (ad, c, x = '') => { R.push([ad, !!c]); console.log((c ? 'PASS ' : 'FAIL ') + ad + (x ? ' · ' + String(x).replace(/\s+/g, ' ').slice(0, 320) : '')); };
  let N0 = 0; // yalnız son komuttan SONRA gelen yanıtlara bak (eski ⚠ balonları karışmasın)
  const waitAI = async (re, ms = 150000) => { await p.waitForFunction(([r, n]) => [...document.querySelectorAll('#feed .msg.ai')].slice(n).some(b => new RegExp(r).test(b.textContent)), [re, N0], { timeout: ms }).catch(() => {}); return p.evaluate(([r, n]) => [...document.querySelectorAll('#feed .msg.ai')].slice(n).filter(b => new RegExp(r).test(b.textContent)).at(-1)?.textContent || '', [re, N0]); };
  const say = async q => { N0 = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); return p.evaluate(q => typedTurn(q), q); };

  await say('gözlemevi testi'); let a = await waitAI('GÖZLEMEVİ TESTİ'); ok('gözlemevi öz-test', /TESTİ 5\/5/.test(a), a);
  await say('bilimsel hesap testi'); a = await waitAI('BİLİMSEL HESAP TESTİ'); ok('hesap merkezi öz-test', /TESTİ 4\/4/.test(a), a);

  /* JPL Horizons karşılaştırması (J2000 astrometrik RA/Dek) */
  const when = new Date(Math.floor(Date.now() / 3600e3) * 3600e3), ts = when.toISOString().slice(0, 16).replace('T', ' ');
  for (const [id, key, lim] of [['299', 'venus', 0.1], ['499', 'mars', 0.1], ['599', 'jupiter', 0.1], ['699', 'saturn', 0.1], ['301', 'ay', 0.8]]) {
    try {
      const u = `https://ssd.jpl.nasa.gov/api/horizons.api?format=json&COMMAND='${id}'&EPHEM_TYPE='OBSERVER'&CENTER='500@399'&START_TIME='${ts}'&STOP_TIME='${new Date(when.getTime() + 60e3).toISOString().slice(0, 16).replace('T', ' ')}'&STEP_SIZE='1m'&QUANTITIES='1'&ANG_FORMAT='DEG'`;
      const j = await (await fetch(u)).json(), line = j.result.split('$$SOE')[1].trim().split('\n')[0], nums = line.trim().split(/\s+/).slice(-2).map(Number), [ra, dec] = nums;
      const me = await p.evaluate(([k, t]) => { const g = window.jarvisGok.geo(k, new Date(t), true); return [g.ra, g.dec]; }, [key, when.getTime()]);
      const d2r = Math.PI / 180, sep = Math.acos(Math.sin(dec * d2r) * Math.sin(me[1] * d2r) + Math.cos(dec * d2r) * Math.cos(me[1] * d2r) * Math.cos((ra - me[0]) * d2r)) / d2r;
      ok(`${key}: JPL Horizons ile fark < ${lim}°`, sep < lim, `JPL RA ${ra.toFixed(3)} Dek ${dec.toFixed(3)} · SATÜRN RA ${me[0].toFixed(3)} Dek ${me[1].toFixed(3)} · fark ${sep.toFixed(4)}°`);
    } catch (e) { ok(`${key}: JPL Horizons`, false, e.message); }
  }
  /* ISS: bağımsız kaynakla konum */
  try { let w, src = 'wheretheiss.at'; try { const o = await (await fetch('https://api.wheretheiss.at/v1/satellites/25544', { signal: AbortSignal.timeout(15000) })).json(); w = { latitude: o.latitude, longitude: o.longitude, ts: o.timestamp }; } catch { const o = await (await fetch('http://api.open-notify.org/iss-now.json', { signal: AbortSignal.timeout(15000) })).json(); w = { latitude: +o.iss_position.latitude, longitude: +o.iss_position.longitude, ts: +o.timestamp }; src = 'open-notify'; } // iki bağımsız referans
    const age = Math.round(Date.now() / 1000 - w.ts);
    a = await p.evaluate(async ts => await window.jarvisGok.issNow(new Date(ts * 1000)), w.ts); const m = a.match(/([\d.]+)° ([KG]), ([\d.]+)° ([DB])/); const lat = m ? (+m[1]) * (m[2] === 'K' ? 1 : -1) : NaN, lon = m ? (+m[3]) * (m[4] === 'D' ? 1 : -1) : NaN;
    const dkm = 6371 * Math.acos(Math.min(1, Math.sin(lat * Math.PI / 180) * Math.sin(w.latitude * Math.PI / 180) + Math.cos(lat * Math.PI / 180) * Math.cos(w.latitude * Math.PI / 180) * Math.cos((lon - w.longitude) * Math.PI / 180)));
    ok('ISS konumu bağımsız API ile AYNI ANDA < 150 km', dkm < 150, `${a.slice(0, 90)} · ${src} ${w.latitude.toFixed(1)},${w.longitude.toFixed(1)} (veri yaşı ${age} sn) · fark ${dkm.toFixed(0)} km`);
    await say('ISS nerede'); const a2 = await waitAI('ISS ŞU AN', 60000); ok('“ISS nerede” sesli komutu cevap verdi', /ISS ŞU AN/.test(a2), a2.slice(0, 120)); } catch (e) { ok('ISS konumu', false, e.message); }
  await say('ISS ne zaman geçecek'); a = await waitAI('ISS GEÇİŞLERİ|⚠', 90000); ok('ISS geçiş tahmini (CelesTrak + SGP4)', /ISS GEÇİŞLERİ/.test(a) && /TLE \(yaş/.test(a), a);
  await say('güneş aktivitesi'); a = await waitAI('GÜNEŞ ETKİNLİĞİ|⚠', 60000); ok('NOAA güneş etkinliği', /GÜNEŞ ETKİNLİĞİ/.test(a), a);
  await say('ötegezegen: TRAPPIST-1'); a = await waitAI('ÖTEGEZEGENLER|⚠', 60000); ok('NASA Exoplanet Archive: TRAPPIST-1 (7 gezegen)', /ÖTEGEZEGENLER — “TRAPPIST-1” \((7|[89])\)/.test(a), a);
  await say('gök olayları 30 gün'); a = await waitAI('GÖK OLAYLARI', 60000); ok('olay radarı (ay evreleri)', (a.match(/🌙/g) || []).length >= 3, a);
  await say('literatür: patellofemoral pain exercise therapy'); a = await waitAI('LİTERATÜR|⚠', 60000); ok('OpenAlex + Crossref', /LİTERATÜR/.test(a) && /doi\.org/.test(a), a);
  await say('gökyüzü haritası'); await p.waitForTimeout(4000); const px = await p.evaluate(() => { const c = document.querySelector('.gokov canvas'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }); ok('gökyüzü haritası çizildi', px > 2000, String(px)); await p.evaluate(() => document.querySelector('.gokov')?.remove());

  /* SymPy / SciPy — gerçek Pyodide */
  const cases = [['türev: x^2 sin(x)', /2x · sin\(x\) \+ x\^2 · cos\(x\)|x\*\(x\*cos\(x\) \+ 2\*sin\(x\)\)|x\*\*2\*cos\(x\) \+ 2\*x\*sin\(x\)/, 'TÜREV'], ['integral: sin(x), 0, pi', /= 2\b/, 'İNTEGRAL'], ['denklem çöz: x^2-5x+6=0', /x = 2(,| ·) x = 3/, 'DENKLEM'], ["diferansiyel denklem: y'' + y = 0", /C1\*sin\(x\) \+ C2\*cos\(x\)|C1\*cos\(x\) \+ C2\*sin\(x\)/, 'DİFERANSİYEL'], ['birim: 90 km/h → m/s', /→ 25\.0*\*meter\/second|→ 25\*meter\/second/, 'BİRİM'], ['birim: 5 m + 3 s', /UYUMSUZ/, 'BİRİM'], ['sayısal ode: dy/dt = -0.5*y, y(0)=1, t=0..10', /y\(10\) = 0\.00673794/, 'SAYISAL ODE']];
  for (const [q, re, tag] of cases) { const n0 = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await say(q); await p.waitForFunction(([n, t]) => [...document.querySelectorAll('#feed .msg.ai')].slice(n).some(b => new RegExp('(🧮|∂) ' + t + '|⚠').test(b.textContent)), [n0, tag], { timeout: 180000 }).catch(() => {}); a = await p.evaluate(([n, t]) => [...document.querySelectorAll('#feed .msg.ai')].slice(n).filter(b => new RegExp('(🧮|∂) ' + t + '|⚠').test(b.textContent)).at(-1)?.textContent || '', [n0, tag]); ok('SymPy/SciPy veya mevcut lab: ' + q, re.test(a) && (/✓ Doğrulama/.test(a) || /UYUMSUZ/.test(a) || /^SATÜRN(∂ TÜREV|🧮 DENKLEM:)/.test(a)), a); }
  /* 51.5 ŞARKI TANIMA: doğrulama kaynakları TARAYICIDAN (CORS) gerçekten erişilebilir mi + öz-test; SİTEDE FİLM gerçek arama */
  { const S = await p.evaluate(async () => (await window.jarvisSarki.selfTest())).catch(e => ({ ok: 0, n: 1, text: e.message })); ok('şarkı tanıma öz-testi', S.ok === S.n, S.text.replace(/\n/g, ' · ')); }
  { const L = await p.evaluate(async () => { try { const x = await window.jarvisSarki.lrclib('Bohemian Rhapsody', 'Queen'); return x ? x.trackName + ' · ' + (x.plainLyrics || '').slice(0, 40) : 'bulunamadı'; } catch (e) { return 'HATA ' + e.message; } }); ok('LRCLIB söz doğrulama kaynağı tarayıcıdan erişilebilir', /Bohemian/i.test(L) && /real life|fantasy/i.test(L), L); }
  { const I = await p.evaluate(async () => { try { const x = await window.jarvisSarki.itunes('Bohemian Rhapsody', 'Queen'); return x ? x.trackName + ' — ' + x.artistName : 'bulunamadı'; } catch (e) { return 'HATA ' + e.message; } }); ok('iTunes künye kaynağı tarayıcıdan erişilebilir', /Queen/.test(I), I); }
  { const M = await p.evaluate(async () => { try { return await window.jarvisMedya.filmOnSite('archive.org', 'Metropolis 1927', 'film'); } catch (e) { return 'HATA ' + e.message; } }); ok('sitede film: archive.org’da Metropolis gerçek aramayla bulundu', /Sitede bulunan sayfa ön ekranda açıldı/.test(M) && /archive\.org\/details\//.test(M), M.slice(0, 200)); }
  ok('sayfa hatası yok', !errs.length, errs.join(' | '));
  const n = R.filter(x => x[1]).length; console.log(`SONUÇ ${n}/${R.length}`); await b.close(); process.exit(n === R.length ? 0 : 1);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
