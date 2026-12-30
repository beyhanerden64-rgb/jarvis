/* Arka plan AI kapısı: açılış penceresinde kendiliğinden Gemini isteği ertelenir (503); kullanıcı isteği geçer. */
const { open } = require('./ortak.cjs');
(async () => {
  // Genel sınama düzeneği her saniye yapay kullanıcı etkinliği işaretler. Bu test gerçek
  // arka plan davranışını ölçtüğü için o işaret kapalı olmalı.
  const H = await open({ reply: () => 'x', extra: { __noMark: true } }); const p = H.p; await p.waitForTimeout(1500);
  let requests = 0;
  await p.context().route('https://generativelanguage.googleapis.com/v1beta/models/x:generateContent',async route=>{
    requests++;await route.fulfill({status:200,contentType:'application/json',body:'{}'});
  });
  const gem = () => p.evaluate(async () => { try { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/x:generateContent', { method: 'POST', body: '{}' }); return r.status; } catch (e) { return 'err:' + e.message; } });
  let ok = 0, bad = 0; const chk = (ad, c, d = '') => { c ? ok++ : bad++; console.log((c ? 'PASS ' : 'FAIL ') + ad + (c ? '' : ' ' + d)); };
  await p.evaluate(() => { window.jarvisButce._bootAgo(0); window.jarvisButce._userAgo(10 * 60e3); });
  chk('arka plan başlangıç koşulu', await p.evaluate(() => !window.jarvisButce.foreground() && !!window.jarvisButce.why()));
  const a = await gem(); chk('kendiliğinden istek açılışta ertelenir (503)', a === 503 && requests === 0, String(a)+' / ağ isteği '+requests);
  await p.evaluate(() => window.jarvisButce._userAgo(0)); const b = await gem(); chk('kullanıcı isteği geçer', b === 200 && requests === 1, String(b)+' / ağ isteği '+requests);
  console.log(`SONUÇ ${ok}/${ok + bad}`); await H.b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çökme ' + e.message); process.exit(1); });
