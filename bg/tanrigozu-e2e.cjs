// CI (54.7): God's Eye View köprüsü — komut yönlendirme, bağlantı biçimi, PC yardımcı çağrıları (SAHTE pcCall; gerçek GEV kurulumu 23 Ara'da gevtest ile sınandı).
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 300))); };
(async () => {
  const H = await open({ reply: () => 'YZ-CEVABI' }); const p = H.p;
  await p.route(/nominatim/, r => r.fulfill({ contentType: 'application/json', body: '[{"lat":"35.68","lon":"139.69","display_name":"Tokyo, Japonya","boundingbox":["35.5","35.9","139.5","139.9"]}]' }));
  const r = await p.evaluate(async () => {
    const calls = [], opened = [], bub = []; window.pcCall = async (t, a, o) => { calls.push([t, ...(a || []), o].join('|')); return t === 'gev_durum' ? { text: 'ok', data: { kurulu: true, acik: false } } : { text: t + ' ok' }; };
    window.pcPing = async () => true; window.open = u => { opened.push(u); return null; }; window.bubble = (w, m) => { bub.push(m); const d = document.createElement('div'); return { el: d, body: d }; };
    const run = async q => { calls.length = opened.length = bub.length = 0; const a = await localCommand(q); await new Promise(r => setTimeout(r, 600)); return { a: String(a ?? '∅'), calls: [...calls], opened: [...opened], bub: bub.join(' / ') }; };
    return { ac: await run("Satürn, God's Eye View'da Tokyo'yu göster"), kur: await run("god's eye kur"), ucak: await run('istanbul üstündeki uçaklar'), gemi: await run('basra körfezindeki gemiler'), merhaba: await run('merhaba'), risky: PC_RISKY.has('gev_kur') && PC_READONLY.has('gev_sor') };
  });
  ok('aç: yer çözülüp bağlantı #lat/lon/alt ile açılıyor', r.ac.opened[0] === 'http://localhost:4173/#lat=35.68000&lon=139.69000&alt=56000', JSON.stringify(r.ac));
  ok('aç: kapalıysa önce gev_baslat', r.ac.calls.join() === 'gev_durum|false,gev_baslat|false', JSON.stringify(r.ac.calls));
  ok('kur: onaylı gev_kur', r.kur.calls[0] === 'gev_kur|true', JSON.stringify(r.kur));
  ok('uçak sorusu → gev_sor aircraft_in_area', r.ucak.calls[0] === 'gev_sor|aircraft_in_area|{"area":{"place":"istanbul"}}|false', JSON.stringify(r.ucak.calls));
  ok('“…körfezindeki gemiler” eki doğru ayrılıyor', /"place":"basra körfez"/.test(r.gemi.calls[0] || ''), JSON.stringify(r.gemi.calls));
  ok('ilgisiz cümle köprüye takılmıyor', !r.merhaba.calls.length && !r.merhaba.opened.length, JSON.stringify(r.merhaba));
  ok('kurulum onaylı, sorgu salt okunur listede', r.risky);
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  await H.b?.close?.(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
