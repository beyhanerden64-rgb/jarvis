// SATÜRN 52.52 — karşılama ekranı (modül kartları) + CANLI kota koruması (boşta/arka planda kapanma, ses ölçümü, proaktif seslendirme CANLI kotasını yemez)
const { chromium } = require('playwright');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const mk = async (init = {}) => {
    const ctx = await b.newContext({ permissions: ['microphone'], viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(init => { try { for (const [k, v] of [...Object.entries(init), ['sade.on', 'false'], ['gunaydin.oto', 'false'], ['canli.v1', 'true'], ['gelisim.v1', 'true'], ['isimSarti.v1', 'true'], ['pilot.max.v1', 'true'], ['oto.v1', 'true']]) if (localStorage.getItem('jarvisapp.' + k) === null) localStorage.setItem('jarvisapp.' + k, v);
      localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); sessionStorage.setItem('jarvis.booted', '1'); } catch {} }, init);
    await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' }));
    await ctx.route(/open-meteo|binance|frankfurter|usgs|gdelt|coingecko|fonts\.g|huggingface|yahoo|jina|ntfy|er-api|truncgil|overpass|celestrak/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const L = { socks: [], opened: 0, audio: 0 };
    await ctx.routeWebSocket(/BidiGenerateContent/, ws => { L.opened++; L.socks.push(ws); ws.onMessage(raw => { const m = JSON.parse(raw); if (m.setup) ws.send(JSON.stringify({ setupComplete: {} })); if (m.realtimeInput) L.audio++; }); });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8080/'); await p.waitForTimeout(3000);
    return { ctx, p, L, errs };
  };
  const A = await mk({ 'sade.on': 'true' });
  const s = await A.p.evaluate(() => { const w = document.getElementById('krsHos'); return w && { h: w.querySelector('h1').textContent, k: w.querySelectorAll('.krsK').length, d: w.querySelector('.durum').textContent, pe: getComputedStyle(w).pointerEvents, sade: document.body.classList.contains('sade'), sw: document.documentElement.scrollWidth, ww: innerWidth }; });
  ok('açılışta sade ekranda karşılama: “… hoş geldiniz Beyhan Bey”', !!s && /hoş geldiniz Beyhan Bey/.test(s.h) && s.sade, JSON.stringify(s));
  ok('yalnız 6 şeffaf karo + tek satır durum (ekranı kaplamaz, dokunuşu kilitlemez)', s && s.k === 6 && s.pe === 'none' && /Beyin/.test(s.d) && /Kota/.test(s.d), JSON.stringify(s));
  ok('telefonda yatay taşma yok', s && s.sw <= s.ww + 1, s && s.sw + '/' + s.ww);
  await A.p.screenshot({ path: '/tmp/krs_hos.png' });
  await A.p.mouse.click(195, 300); await A.p.waitForTimeout(900);
  ok('boş yere dokununca karşılama söner', await A.p.evaluate(() => !document.getElementById('krsHos')));
  await A.p.evaluate(() => { try { voiceSession.active && voiceSession.stop(''); } catch {} try { recorder.active && recorder.stop?.(); } catch {} try { window.jarvisLive.active() && window.jarvisLive.stop(); } catch {} });
  await A.p.waitForTimeout(500);
  const r1 = await A.p.evaluate(() => localCommand('kartlar')); await A.p.waitForTimeout(300);
  const t = await A.p.evaluate(() => { const w = document.getElementById('krsAll'); return w && { k: w.querySelectorAll('.krsK').length, yok: [...w.querySelectorAll('.krsK.kr')].map(x => x.textContent), bg: getComputedStyle(w).backgroundImage }; });
  ok('“kartlar”: şeffaf modül ızgarası (≥30 karo)', /ön ekranda/.test(r1) && t && t.k >= 30, JSON.stringify(t).slice(0, 200));
  ok('yüklü modüller “yüklenmedi” görünmüyor', t && !t.yok.length, t && t.yok.join('|'));
  await A.p.waitForTimeout(900); await A.p.screenshot({ path: '/tmp/krs_tum.png' });
  const yk = await A.p.evaluate(() => { const g = window.jarvisGozcu; delete window.jarvisGozcu; window.jarvisKarsilama.goster(); const r = [...document.querySelectorAll('#krsAll .krsK')].filter(c => /Tanrının Gözü/.test(c.textContent)).map(c => c.getAttribute('aria-label')); window.jarvisGozcu = g; return r; });
  ok('modül yüklenmemişse karo “yüklenmedi” der (aktifmiş gibi göstermez)', /yüklenmedi/.test(yk[0] || ''), yk);
  await A.p.evaluate(() => window.jarvisKarsilama.goster());
  await A.p.locator('#krsAll .krsK', { hasText: 'Tanıma defteri' }).click(); await A.p.waitForTimeout(800);
  ok('karoya dokununca o özellik çalıştı ve ızgara kapandı', await A.p.evaluate(() => !document.getElementById('krsAll') && /Tanıma defteri/.test([...document.querySelectorAll('.msg.ai')].at(-1)?.textContent || '')));
  const r2 = await A.p.evaluate(() => localCommand('modülleri göster'));
  ok('“modülleri göster” resim aramasına gitmiyor', /Modüller/.test(r2), r2);
  await A.p.evaluate(() => window.jarvisKarsilama.kapat());
  const r3 = await A.p.evaluate(() => localCommand('karşılama')); await A.p.waitForTimeout(400);
  ok('“karşılama” komutu hoş geldin ekranını yeniden getirir', /Karşılama/.test(r3) && await A.p.evaluate(() => !!document.getElementById('krsHos')));
  await A.p.locator('#krsHos .krsK', { hasText: 'Tümü' }).click(); await A.p.waitForTimeout(1000);
  ok('“Tümü” karosu ızgarayı açar', await A.p.evaluate(() => !!document.getElementById('krsAll') && !document.getElementById('krsHos')));
  await A.p.evaluate(() => window.jarvisKarsilama.kapat()); await A.p.evaluate(() => window.jarvisKarsilama.hos());
  // konuşmaya başla → CANLI açılır, kartlar çekilir
  await A.p.evaluate(() => { try { voiceSession.active && voiceSession.stop(''); } catch {} try { recorder.active && recorder.stop?.(); } catch {} }); await A.p.waitForTimeout(600);
  await A.p.evaluate(() => { window.jarvisVAD = undefined; }); /* sahte mikrofon bip sesi insan sesi değil: test için ses düzeyi kapısı */
  await A.p.locator('#krsHos .krsK', { hasText: 'Konuş' }).first().click(); await A.p.waitForTimeout(3000);
  ok('“Konuş” karosu CANLI’yı açtı, karşılama çekildi', await A.p.evaluate(() => window.jarvisLive.active() && !document.getElementById('krsHos')));
  // kota ölçümü
  const k = await A.p.evaluate(() => store.get('live.kullanim', null));
  ok('modele giden ses cihazda ölçülüyor', k && k.ms > 0 && A.L.audio > 0, JSON.stringify(k) + ' paket ' + A.L.audio);
  const kr = await A.p.evaluate(() => localCommand('canlı kota'));
  ok('“canlı kota”: ölçülen süre + kotanın neden dolduğu', /bugün modele giden ses \d/.test(kr) && /SESSİZLİK/.test(kr) && /kendiliğinden kapanmıyordu/.test(kr), kr);
  // boşta kapanma (süre ayarı kısaltılarak)
  await A.p.evaluate(() => store.set('live.bosKapanma', 4000)); await A.p.waitForTimeout(11000);
  const bos = await A.p.evaluate(() => ({ a: window.jarvisLive.active(), n: [...document.querySelectorAll('.msg.note')].map(x => x.textContent).join(' | ') }));
  ok('CANLI boşta kalınca kendiliğinden kapandı ve söyledi', !bos.a && /boştaydı; kota harcamasın/.test(bos.n), JSON.stringify(bos).slice(0, 300));
  ok('boşta kapanma arıza sayılmadı (klasik/kota işareti yok)', await A.p.evaluate(() => !window.jarvisVoice2.broken()));
  // arka planda kapanma
  await A.p.evaluate(() => store.set('live.bosKapanma', 120000)); await A.p.evaluate(() => window.jarvisLive.start?.()); await A.p.waitForTimeout(2500);
  const acti = await A.p.evaluate(() => window.jarvisLive.active());
  await A.p.evaluate(() => { store.set('live.gizliKapanma', 2000); Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); });
  await A.p.waitForTimeout(8000);
  ok('uygulama arka plandayken CANLI kapandı', acti && await A.p.evaluate(() => !window.jarvisLive.active()), 'açıktı:' + acti);
  await A.p.evaluate(() => { delete document.hidden; document.dispatchEvent(new Event('visibilitychange')); });
  // proaktif seslendirme CANLI hattını kullanmaz
  const tts = await A.p.evaluate(async () => { window.__lastUserMsg = Date.now() - 10 * 60e3; try { await window.jarvisLiveTts('deneme'); return 'kullandı'; } catch (e) { return e.message; } });
  ok('kullanıcı istemeden (proaktif) konuşma CANLI kotasını yemez', tts === 'kapalı', tts);
  ok('sayfa hatası yok (A)', !A.errs.length, A.errs.join(' | '));
  await A.ctx.close();
  // açılışta gösterme ayarı
  const B = await mk({ 'set.karsilamaAcilis': '"0"' });
  ok('“açılışta kartları gösterme” ayarına uyar', await B.p.evaluate(() => !document.getElementById('krsHos')));
  const r4 = await B.p.evaluate(() => localCommand('açılışta kartları göster'));
  ok('ayar komutla geri açılır', /Her açılışta/.test(r4) && await B.p.evaluate(() => store.get('set.karsilamaAcilis') === '1'));
  await B.ctx.close();
  console.log(F ? `${F} HATA` : ' HEPSİ GEÇTİ'); await b.close(); process.exit(F ? 1 : 0);
})();
