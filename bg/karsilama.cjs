// SATÜRN 52.52 — karşılama ekranı (modül kartları) + CANLI kota koruması (boşta/arka planda kapanma, ses ölçümü, proaktif seslendirme CANLI kotasını yemez)
const { chromium } = require('playwright');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const mk = async (init = {}) => {
    const ctx = await b.newContext({ permissions: ['microphone'], viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(init => { try { for (const [k, v] of [['sade.on', 'false'], ['gunaydin.oto', 'false'], ['canli.v1', 'true'], ['gelisim.v1', 'true'], ['isimSarti.v1', 'true'], ['pilot.max.v1', 'true'], ['oto.v1', 'true'], ...Object.entries(init)]) if (localStorage.getItem('jarvisapp.' + k) === null) localStorage.setItem('jarvisapp.' + k, v);
      localStorage.setItem('jarvisapp.key', JSON.stringify('AIza' + 'x'.repeat(35))); sessionStorage.setItem('jarvis.booted', '1'); } catch {} }, init);
    await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' }));
    await ctx.route(/open-meteo|binance|frankfurter|usgs|gdelt|coingecko|fonts\.g|huggingface|yahoo|jina|ntfy|er-api|truncgil|overpass|celestrak/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const L = { socks: [], opened: 0, audio: 0 };
    await ctx.routeWebSocket(/BidiGenerateContent/, ws => { L.opened++; L.socks.push(ws); ws.onMessage(raw => { const m = JSON.parse(raw); if (m.setup) ws.send(JSON.stringify({ setupComplete: {} })); if (m.realtimeInput) L.audio++; }); });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8080/'); await p.waitForTimeout(3000);
    return { ctx, p, L, errs };
  };
  const A = await mk();
  const s = await A.p.evaluate(() => { const w = document.getElementById('karsilama'); return w && { h: w.querySelector('h1').textContent, kart: w.querySelectorAll('.kc').length, ozet: w.querySelector('.ks').textContent, yok: [...w.querySelectorAll('.kb.yok')].map(x => x.closest('.kc').textContent), sw: document.documentElement.scrollWidth, ww: innerWidth }; });
  ok('açılışta karşılama ekranı: “… hoş geldiniz Beyhan Bey”', !!s && /hoş geldiniz Beyhan Bey/.test(s.h), JSON.stringify(s));
  ok('tüm modül kartları ön ekranda (≥30)', s && s.kart >= 30, s && s.kart);
  ok('özet şeridi gerçek durum: beyin / konuşma / kota / modül sayısı', s && /Gemini/.test(s.ozet) && /CANLI kota/.test(s.ozet) && /kart hazır/.test(s.ozet), s && s.ozet);
  ok('yüklü modüller “yüklenmedi” görünmüyor', s && !s.yok.length, s && s.yok.join(' | '));
  ok('telefonda yatay taşma yok', s && s.sw <= s.ww + 1, s && s.sw + '/' + s.ww);
  await A.p.screenshot({ path: '/tmp/karsilama.png' });
  // dürüst rozet: modül yoksa
  const yk = await A.p.evaluate(() => { const g = window.jarvisGozcu; delete window.jarvisGozcu; window.jarvisKarsilama.goster(); const r = [...document.querySelectorAll('#karsilama .kc')].filter(c => /Tanrının Gözü/.test(c.textContent)).map(c => c.querySelector('.kb').textContent); window.jarvisGozcu = g; return r; });
  ok('modül yüklenmemişse kart “YÜKLENMEDİ” der (aktifmiş gibi göstermez)', yk[0] === 'YÜKLENMEDİ', yk);
  await A.p.evaluate(() => window.jarvisKarsilama.goster());
  // karta dokun → komut çalışır, ekran kapanır
  await A.p.locator('#karsilama .kc', { hasText: 'Tanıma defteri' }).click(); await A.p.waitForTimeout(800);
  ok('karta dokununca o özellik çalıştı ve kartlar çekildi', await A.p.evaluate(() => !document.getElementById('karsilama') && /Tanıma defteri/.test([...document.querySelectorAll('.msg.ai')].at(-1)?.textContent || '')));
  await A.p.click('#krsBtn'); await A.p.waitForTimeout(300);
  ok('▦ düğmesi kartları her an yeniden açar', await A.p.evaluate(() => !!document.getElementById('karsilama')));
  await A.p.click('#karsilama .kx'); const r1 = await A.p.evaluate(() => localCommand('kartlar')); await A.p.waitForTimeout(200);
  ok('“kartlar” komutu ön ekrana getirir', /ön ekranda/.test(r1) && await A.p.evaluate(() => !!document.getElementById('karsilama')));
  const r2 = await A.p.evaluate(() => localCommand('modülleri göster'));
  ok('“modülleri göster” artık resim aramasına gitmiyor', /Modül kartları/.test(r2), r2);
  // konuşmaya başla → CANLI açılır, kartlar çekilir
  await A.p.evaluate(() => { try { voiceSession.active && voiceSession.stop(''); } catch {} try { recorder.active && recorder.stop?.(); } catch {} }); await A.p.waitForTimeout(600);
  await A.p.evaluate(() => { window.jarvisVAD = undefined; }); /* sahte mikrofon bip sesi insan sesi değil: test için ses düzeyi kapısı */
  await A.p.locator('#karsilama .kf .bas').click(); await A.p.waitForTimeout(3000);
  ok('“Konuşmaya başla” CANLI’yı açtı, kartlar çekildi', await A.p.evaluate(() => window.jarvisLive.active() && !document.getElementById('karsilama')));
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
  ok('“açılışta kartları gösterme” ayarına uyar', await B.p.evaluate(() => !document.getElementById('karsilama') && !!document.getElementById('krsBtn')));
  const r3 = await B.p.evaluate(() => localCommand('açılışta kartları göster'));
  ok('ayar komutla geri açılır', /Her açılışta/.test(r3) && await B.p.evaluate(() => store.get('set.karsilamaAcilis') === '1'));
  await B.ctx.close();
  console.log(F ? `${F} HATA` : ' HEPSİ GEÇTİ'); await b.close(); process.exit(F ? 1 : 0);
})();
