// MEDYA ÖLÇÜMÜ (GERÇEK İNTERNET, CI): YouTube/film komutları dalın yerel kopyasında çalıştırılır; arama geçidi, süre, oynatıcı durumu ölçülür.
// Otomatik oynatma izni verilmiş Chromium = “kullanıcı bir kez dokunmuş” durum. Yapay zekâ anahtarı YOK (Gemini geçidi denenemez). Gerçek telefon değildir.
const { open } = require('./ortak.cjs');
const L = (process.env.KOMUTLAR || "youtube'da tarkan şımarık aç;;şu bilim kurgu filmini ara bul ön ekranda oynat;;korku filmi izlet;;kemal sunal filmi aç;;youtube'da lofi hip hop aç;;inception filminin fragmanını aç;;yüzüklerin efendisi fragmanı;;charlie chaplin the kid filmini aç;;youtube aç;;video durdur;;videoya devam et").split(';;');
(async () => {
  const H = await open({ reply: () => 'Sohbet cevabı.', args: ['--autoplay-policy=no-user-gesture-required'] }); const p = H.p;
  for (const t of L) {
    const n = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length), t0 = Date.now();
    await p.evaluate(t => typedTurn(t, false).catch(() => {}), t);
    let son = null; for (let i = 0; i < 45; i++) { await p.waitForTimeout(1000); son = await p.evaluate(() => { const W = [...document.querySelectorAll('iframe')].filter(f => /youtube/.test(f.src)); let st = null; try { const m = window.jarvisMedya; st = m?.players?.(); } catch {} return { iframe: W.length, oynatici: st }; }); const txt = await p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => b.innerText).join(' || '), n); if (/oynatılıyor|doğrulandı|bulamadım|vermedi|⚠|Hangisi|hangisi|açıldı|ön ekranda|dokun/.test(txt) && i > 2) { son.txt = txt; break; } son.txt = txt; }
    const dog = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('jarvisapp.medya.dogrula') || '[]').slice(-1)[0] || null; } catch { return null; } });
    const gecit = await p.evaluate(() => { try { return JSON.parse(localStorage.getItem('jarvisapp.medya.ytGecit') || localStorage.getItem('jarvisapp.ytGecit') || '{}'); } catch { return {}; } });
    console.log('ÖLÇÜM ' + JSON.stringify({ komut: t, sn: Math.round((Date.now() - t0) / 1000), ...son, txt: String(son.txt).replace(/\s+/g, ' ').slice(-260), dogrulama: dog, gecitler: Object.fromEntries(Object.entries(gecit).map(([k, v]) => [k.replace(/^https:\/\//, ''), v > 0 ? 'çalıştı' : 'başarısız'])) }));
  }
  console.log('HATALAR ' + H.errs.slice(0, 5).join(' | ')); await H.b.close(); process.exit(0);
})().catch(e => { console.error('ÇÖKTÜ', e.message); process.exit(1); });
