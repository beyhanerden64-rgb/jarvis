// CI (54.7.0): ARKA PLAN YAPAY ZEKÂ İSTEKLERİ kullanıcı konuşurken GİTMEZ.
// Ölçüm (23.12.2026): boşta 4 dakikada 5 arka plan isteği (merak araştırması, haber editörü, ULTRON araştırma + evrim, fikir fabrikası);
// üçü ana modelde. Ücretsiz Gemini kotasını tüketip kullanıcının cevabını geciktiriyordu. Kural: son kullanıcı mesajından 3 dk geçmeden
// ve cevap/ses sürerken arka plan yapay zekâ çağrısı yok. SAHTE Gemini, dış ağ kapalı. ~2,5 dk sürer.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
const ARKA = /meraklı, bilimsel düşünen|haber ajansı editörüsün|araştırma birimisin|evrim çekirdeğisin|FİKİR FABRİKASI/;
(async () => {
  const H = await open({ reply: () => 'Tamam.' }); const p = H.p, t0 = Date.now(), arka = [];
  p.on('request', r => { if (!/generatecontent/i.test(r.url())) return; let b = ''; try { const j = JSON.parse(r.postData() || '{}'); b = (j.systemInstruction?.parts?.[0]?.text || '') + ' ' + JSON.stringify(j.contents || '').slice(0, 300); } catch {} if (ARKA.test(b)) arka.push(Math.round((Date.now() - t0) / 1000) + 's ' + b.match(ARKA)[0]); });
  const yaz = async q => { await p.fill('#prompt', q); await p.keyboard.press('Enter'); };
  await p.waitForTimeout(15000); await yaz('bugün nasılsın');
  await p.waitForTimeout(55000); await yaz('bana kısa bir tavsiye ver');
  await p.waitForTimeout(55000); await yaz('teşekkürler');
  await p.waitForTimeout(25000);
  ok('kullanıcı konuşurken arka plan yapay zekâ isteği gitmedi (150 sn)', !arka.length, arka.join(' | '));
  const B = await p.evaluate(() => { const o = []; const eski = Date.now() - 200000; window.__acilis = eski; window.__lastUserMsg = eski; o.push(window.jarvisBosta());
    window.__lastUserMsg = Date.now(); o.push(window.jarvisBosta()); window.__lastUserMsg = eski;
    const sp = player.speaking; player.speaking = true; o.push(window.jarvisBosta()); player.speaking = sp;
    const L = window.jarvisLive; window.jarvisLive = { ...(L || {}), active: () => true }; o.push(window.jarvisBosta()); window.jarvisLive = L; return o; });
  ok('3 dk sessizlikten sonra “boşta”', B[0] === true, JSON.stringify(B));
  ok('yeni mesajdan hemen sonra “boşta değil”', B[1] === false, JSON.stringify(B));
  ok('doğal ses (Gemini/Piper) okurken “boşta değil”', B[2] === false, JSON.stringify(B));
  ok('Gemini Live konuşması sürerken “boşta değil”', B[3] === false, JSON.stringify(B));
  if (H.errs.length) ok('sayfa hatası yok', false, H.errs.join(' | '));
  await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
