// 52.51 KESİNTİSİZ SOHBET: CANLI konuşma sırasında kota dolar/koparsa SATÜRN susmaz → klasik dinlemeye geçer; kota gününde CANLI tekrar denenmez
const { chromium } = require('playwright');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const mk = async () => {
    const ctx = await b.newContext({ permissions: ['microphone'], viewport: { width: 390, height: 844 } });
    await ctx.addInitScript(() => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { localStorage.setItem('jarvisapp.sade.on', 'false'); localStorage.setItem('jarvisapp.key', JSON.stringify('AIzaTEST_KEY_1234567890123456789012345')); for (const [k, v] of [['set.ultronProactive', '0'], ['set.ultronEvolve', '0'], ['set.newsLive', '0'], ['set.autoListen', '0'], ['gunaydin.oto', false], ['pilot.max.v1', true], ['set.openGreet', '0'], ['set.proLevel', 'kapali']]) localStorage.setItem('jarvisapp.' + k, JSON.stringify(v)); } catch {} });
    await ctx.route('https://generativelanguage.googleapis.com/**', r => r.fulfill({ status: 200, contentType: 'application/json', body: '{"models":[]}' }));
    await ctx.route(/open-meteo|binance|frankfurter|usgs|gdelt|coingecko|fonts\.g|huggingface/, r => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    const L = { socks: [], opened: 0 };
    await ctx.routeWebSocket(/BidiGenerateContent/, ws => { L.opened++; L.socks.push(ws); if (L.kotaAcilis) { ws.close({ code: 1011, reason: 'You exceeded your current quota (RESOURCE_EXHAUSTED)' }); return; } ws.onMessage(raw => { const m = JSON.parse(raw); if (m.setup) ws.send(JSON.stringify({ setupComplete: {} })); }); });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('http://localhost:8080/'); await p.waitForTimeout(2500);
    return { ctx, p, L, errs };
  };
  const A = await mk();
  await A.p.click('#mic'); await A.p.waitForTimeout(3500);
  ok('CANLI açıldı', await A.p.evaluate(() => window.jarvisLive.active() && window.jarvisLive.state().ready));
  const t0 = Date.now(); A.L.socks.at(-1).close({ code: 1011, reason: 'You exceeded your current quota, please check your plan (RESOURCE_EXHAUSTED)' });
  await A.p.waitForTimeout(2500);
  const st = await A.p.evaluate(() => ({ live: window.jarvisLive.active(), rec: (typeof recorder !== 'undefined' && recorder.active) || (typeof voiceSession !== 'undefined' && voiceSession.active), broken: window.jarvisVoice2.broken(), notes: [...document.querySelectorAll('.msg')].slice(-4).map(x => x.textContent).join(' ¦ '), opened: 0 }));
  ok('konuşma sırasında kota → 2 dk sessiz döngü YOK, CANLI hemen bırakıldı', !st.live && A.L.opened === 1, JSON.stringify({ ...st, opened: A.L.opened }));
  ok('kullanıcıya söylendi + KLASİK dinleme kendiliğinden başladı (kesintisiz)', /KLASİK yolla devam ediyorum/.test(st.notes) && st.rec, JSON.stringify(st));
  ok('kota günü işaretlendi (TSİ 11:00’e kadar)', st.broken === 'kota' && await A.p.evaluate(() => { const u = store.get('live.kotaUntil', 0); return u > Date.now() && new Date(u).getUTCHours() === 8; }));
  await A.p.evaluate(() => { try { recorder.active && recorder.stop?.(); } catch {} try { voiceSession.active && voiceSession.stop(''); } catch {} }); await A.p.waitForTimeout(500);
  const n0 = A.L.opened; await A.p.click('#mic'); await A.p.waitForTimeout(2000);
  ok('sonraki dokunuşta CANLI denenmedi, klasik açıldı', A.L.opened === n0 && await A.p.evaluate(() => !window.jarvisLive.active()), A.L.opened + ' ' + n0);
  // kullanıcı kendisi kapatınca arıza sayılmaz
  const B = await mk(); await B.p.click('#mic'); await B.p.waitForTimeout(3500); await B.p.click('#mic'); await B.p.waitForTimeout(1500);
  ok('kullanıcı CANLI’yı kapatınca klasik kendiliğinden AÇILMADI', await B.p.evaluate(() => !window.jarvisLive.active() && !((typeof recorder !== 'undefined' && recorder.active) || (typeof voiceSession !== 'undefined' && voiceSession.active)) && !window.jarvisVoice2.broken()));
  // geçici kopma (kota değil): yeniden bağlanır
  await B.p.click('#mic'); await B.p.waitForTimeout(3500); const o1 = B.L.opened; B.L.socks.at(-1).close({ code: 1006, reason: '' }); await B.p.waitForTimeout(3000);
  ok('geçici kopmada CANLI kendiliğinden yeniden bağlandı (klasiğe düşmedi)', B.L.opened > o1 && await B.p.evaluate(() => window.jarvisLive.active()), B.L.opened + ' ' + o1);
  ok('sayfa hatası yok', !A.errs.length && !B.errs.length, [...A.errs, ...B.errs].join(' | '));
  console.log(F ? `\n${F} HATA` : '\nHEPSİ GEÇTİ'); await b.close(); process.exit(F ? 1 : 0);
})();
