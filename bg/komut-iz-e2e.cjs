// CI (bakım 2026-12-17): tanımlı komut TAM BİR KEZ doğru özelliği açar; sohbet cümlesi özellik açmaz; DENEME İZİ (algıladı→karar→işlem→ses)
// yalnız bellekte tutulur, anahtar/uzun rakam maskelenir, varsayılan kapalıdır. SAHTE tanıma/sağlayıcı: gerçek cihaz testi DEĞİLDİR.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 500))); };
const SOHBET = ['dün takvimi açmayı unuttum, sence neden hep unutuyorum', 'takvim gibi düzenli biri olmak istiyorum', 'bugün çok yoğun bir gündü', 'müzik dinlemeyi seviyorum ama şimdi değil'];
(async () => {
  // 1) varsayılan: panel yok
  let H = await open({ reply: () => 'Sohbet cevabı.' }); let p = H.p;
  ok('deneme izi paneli varsayılan olarak KAPALI (arayüz değişmedi)', await p.evaluate(() => !document.getElementById('denemeIzi')));
  const reqs = []; p.on('request', r => { try { const u = new URL(r.url()); if (!/localhost|127\.0\.0\.1/.test(u.host)) reqs.push(r.method() + ' ' + u.host + u.pathname.slice(0, 50)); } catch {} });
  await p.evaluate(() => { window.__opens = []; const o = window.open; window.open = function (u, ...a) { window.__opens.push(String(u)); return null; }; window.open.__iz = o.__iz; });
  const durum = () => p.evaluate(() => ({ link: [...document.querySelectorAll('#feed .msg.ai')].reduce((n, m) => n + [...m.querySelectorAll('a,button')].filter(b => /^Takvim$/.test(b.textContent.trim())).length, 0), opens: window.__opens.length, medya: (window.jarvisMedya?.W || []).length, kart: document.querySelectorAll('.wcard,.mwin,.media-win').length, kartlar: [...document.querySelectorAll('.wcard,.mwin,.media-win')].map(e => (e.id || e.className) + ':' + e.textContent.slice(0, 60)), karar: (window.jarvisSesAgi?.T.ev || []).filter(e => e.k === 'karar').map(e => `${e.x}|${e.d}`) }));
  const d0 = await durum(), a0 = H.asked.length;
  await p.evaluate(() => typedTurn('takvimi aç', false)); await p.waitForTimeout(2500);
  const d1 = await durum();
  const kk = d1.karar.slice(d0.karar.length).filter(k => /^takvimi aç\|/.test(k));
  ok('“takvimi aç” → Takvim bağlantısı TAM BİR KEZ hazırlandı', d1.link - d0.link === 1, JSON.stringify({ d0, d1 }));
  ok('“takvimi aç” → komut olarak sayıldı (tek karar), yapay zekâya gitmedi', kk.length === 1 && /KOMUT/.test(kk[0]) && H.asked.length === a0, JSON.stringify({ kk, yz: H.asked.length - a0 }));
  // sesle (sahte tanıma) — aynı komut yine bir kez
  await p.evaluate(() => { voiceSession.start(); }); await p.waitForTimeout(500);
  const d2 = await durum(); await p.evaluate(() => window.__say('takvimi aç')); await p.waitForTimeout(3000); const d3 = await durum();
  ok('sesle “takvimi aç” → yine TAM BİR KEZ', d3.link - d2.link === 1, JSON.stringify({ d2: d2.link, d3: d3.link, karar: d3.karar.slice(d2.karar.length) }));
  await p.evaluate(() => { try { voiceSession.stop(''); } catch {} }); await p.waitForTimeout(400);
  for (const s of SOHBET) {
    const x0 = await durum(), q0 = H.asked.length, r0 = reqs.length; await p.evaluate(t => typedTurn(t, false), s); await p.waitForTimeout(2500); const x1 = await durum();
    const kr = x1.karar.slice(x0.karar.length);
    ok(`sohbet cümlesi özellik AÇMADI: “${s}”`, x1.link === x0.link && x1.opens === x0.opens && x1.medya === x0.medya && x1.kart <= x0.kart && kr.some(k => /komut değil/.test(k)) && !kr.some(k => /KOMUT/.test(k)), JSON.stringify({ x0, x1, kr }));
    const son = await p.evaluate(() => [...document.querySelectorAll('#feed .msg.ai')].at(-1)?.textContent.slice(0, 160));
    if (process.env.BR === 'webkit') { console.log(`ATLANDI (WebKit: sahte Gemini yolu akış isteğini yakalayamıyor, gerçek uca gidip 401 alıyor — düzenek sınırı): yapay zekâ cevabı “${s}”`); continue; }
    ok(`sohbet cümlesi yapay zekâya gitti ve cevaplandı: “${s}”`, H.asked.length > q0 && /Sohbet cevabı/.test(son || ''), JSON.stringify({ yz: H.asked.length - q0, son, istekler: reqs.slice(r0) }));
  }
  // maskeleme + kalıcı kayıt yok
  const m = await p.evaluate(() => { const A = window.jarvisSesAgi; A.ev('karar', { x: A.MASK('anahtarım AIzaSyABCDEFGHIJKLMNOP123 numaram 0530 154 69 00'), d: 'komut değil → yapay zekâya/sohbete' }); const t = A.izMetni(200);
    const ls = Object.keys(localStorage).filter(k => { const v = localStorage.getItem(k) || ''; return /DENEME İZİ|🧪|jarvisSesAgi/.test(k + v); }); return { t: t.slice(-300), ls }; });
  ok('izde anahtar ve telefon numarası maskeli', !/SyABCDEF|154 69|5301546900/.test(m.t) && /AIza\*\*\*/.test(m.t), m.t);
  ok('iz kalıcı depoya (localStorage) yazılmadı', !m.ls.length, JSON.stringify(m.ls));
  ok('sayfa hatası yok (1)', !H.errs.length, H.errs.join(' | ')); await H.b.close();
  // 2) ?iz=1 → panel açık, satırlar görünür
  H = await open({ reply: () => 'Sohbet cevabı.', path: '/?iz=1' }); p = H.p;
  await p.evaluate(() => typedTurn('takvimi aç', false)); await p.waitForTimeout(2000);
  const pn = await p.evaluate(() => ({ var: !!document.getElementById('denemeIzi'), t: document.querySelector('#denemeIzi pre')?.textContent || '' }));
  ok('?iz=1 → deneme izi paneli açık; algıladı + karar satırı görünüyor', pn.var && /algıladı/.test(pn.t) && /karar: “takvimi aç” → KOMUT/.test(pn.t), JSON.stringify(pn).slice(0, 400));
  const kp = await p.evaluate(() => localCommand('deneme izini kapat')); await p.waitForTimeout(300);
  ok('“deneme izini kapat” → panel kalktı', await p.evaluate(() => !document.getElementById('denemeIzi')), kp);
  ok('sayfa hatası yok (2)', !H.errs.length, H.errs.join(' | '));
  console.log('SONUÇ', F ? `${F} HATA` : 'HEPSİ GEÇTİ'); await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });
