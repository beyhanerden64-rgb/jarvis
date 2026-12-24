/* Arka plan AI kapısı: açılış penceresinde kendiliğinden Gemini isteği ertelenir (503); kullanıcı isteği geçer. */
const { open } = require('./ortak.cjs');
(async () => {
  const H = await open({ reply: () => 'x' }); const p = H.p; await p.waitForTimeout(1500);
  const gem = () => p.evaluate(async () => { try { const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models/x:generateContent', { method: 'POST', body: '{}' }); return r.status; } catch (e) { return 'err:' + e.message; } });
  let ok = 0, bad = 0; const chk = (ad, c, d = '') => { c ? ok++ : bad++; console.log((c ? 'PASS ' : 'FAIL ') + ad + (c ? '' : ' ' + d)); };
  await p.evaluate(() => { window.jarvisButce._bootAgo(0); window.jarvisButce._userAgo(10 * 60e3); });
  const a = await gem(); chk('kendiliğinden istek açılışta ertelenir (503)', a === 503, String(a));
  await p.evaluate(() => window.jarvisButce._userAgo(0)); const b = await gem(); chk('kullanıcı isteği geçer', typeof b === 'number' && b !== 503, String(b));
  console.log(`SONUÇ ${ok}/${ok + bad}`); await H.b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çökme ' + e.message); process.exit(1); });
