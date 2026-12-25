/* Kota koruması: kendiliğinden (arka plan) Gemini çağrıları günde en çok 4, en az 15 dk aralıklı olmalı. */
const { open } = require('./ortak.cjs');
(async () => {
  const H = await open({ reply: () => 'x' }); const p = H.p; await p.waitForTimeout(1500);
  const c = await p.evaluate(() => window.jarvisButce.stat().cfg);
  let ok = 0, bad = 0; const chk = (ad, t, d = '') => { t ? ok++ : bad++; console.log((t ? 'PASS ' : 'FAIL ') + ad + (t ? '' : ' ' + d)); };
  chk('arka plan günlük sınırı 4', c.gunluk === 4, String(c.gunluk));
  chk('arka plan çağrı aralığı 15 dk', c.aralik === 15 * 60e3, String(c.aralik));
  console.log(`SONUÇ ${ok}/${ok + bad}`); await H.b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çökme ' + e.message); process.exit(1); });
