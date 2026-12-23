// CI (54.3.0): açılış selamı — iPhone gibi “dokunmadan ses yok” kuralıyla (taklit) sade ekranda:
//  1) dokunmadan önce ses çalınamaz (tarayıcı kuralı) → selam KAYBOLMAMALI, ilk dokunuşta okunmalı;
//  2) ilk dokunuş sade ekranın tek düğmesine (komut paleti) gelse de selam okunmalı (önceden düğme dokunuşu selamı yutuyordu);
//  3) tek selam: “Merhaba/Günaydın Beyhan” iki kez üst üste okunmamalı; 4) mikrofona basılırsa selam okunmaz (konuşmayla çakışmasın).
// SAHTE Gemini, sahte konuşma motoru (iPhone kuralı taklit edilir: etkinleşmeden önceki speak() düşer).
process.env.DEV ||= 'iPhone 15 Pro';
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
const iphoneSes = (c, p) => p.addInitScript(() => { window.__iph = []; window.__dusen = []; /* ortak.cjs'in kendi __spoken kaydıyla karışmasın */ let akt = false; for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, () => { akt = true; }, true);
  const ss = window.speechSynthesis; if (ss) { const o = ss.speak.bind(ss); ss.speak = u => { (akt ? window.__iph : window.__dusen).push(u?.text || ''); if (akt) { try { o(u); } catch {} try { u.onstart?.({}); } catch {} setTimeout(() => { try { u.onend?.({}); } catch {} }, Math.max(300, (u?.text || "").length * 55)); /* gerçekçi okuma süresi: çok erken biten okuma, uygulamanın “okunamadı” yeniden denemesini tetikler */ } }; } });
const EX = { 'gunaydin.oto': false, lastGreet: 0, 'set.openGreet': '1', 'set.speakOn': '1', 'sade.on': true };
const selamSay = a => a.filter(x => /(Merhaba|Günaydın|İyi günler|İyi akşamlar|İyi geceler)[^.!?]{0,12}Beyhan/i.test(x)).length;
(async () => {
  { const H = await open({ reply: () => 'Tamam.', extra: EX, setup: iphoneSes }); await H.p.waitForTimeout(5000);
    const once = await H.p.evaluate(() => window.__iph.length); ok('dokunmadan önce ses çalınmadı (iPhone kuralı taklidi)', once === 0);
    await H.p.click("#sadeBtn"); await H.p.waitForTimeout(2500);
    const s = await H.p.evaluate(() => window.__iph); ok('ilk dokunuş komut düğmesine gelse de selam okundu', selamSay(s) >= 1, JSON.stringify(s));
    ok('selam tek kez (çift “Merhaba Beyhan” yok)', selamSay(s) <= 1, JSON.stringify(s));
    ok('sayfa hatası yok (1)', !H.errs.length, H.errs.join(' | ')); await H.b?.close?.(); }
  { const H = await open({ reply: () => 'Tamam.', extra: { ...EX, 'sade.on': false }, setup: iphoneSes }); await H.p.waitForTimeout(5000);
    await H.p.click('#mic').catch(() => {}); await H.p.waitForTimeout(1500);
    const s = await H.p.evaluate(() => window.__iph); ok('ilk dokunuş mikrofonsa selam okunmaz (konuşmayla çakışmaz)', selamSay(s) === 0, JSON.stringify(s));
    ok('sayfa hatası yok (2)', !H.errs.length, H.errs.join(' | ')); await H.b?.close?.(); }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
