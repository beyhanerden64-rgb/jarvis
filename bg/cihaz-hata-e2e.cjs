// CI (55.2.1): yalnız GERÇEK cihazda görülen üç hata (24.12) — büyük depoda bağlam paketi, kısa yol nesnesi, yanıt vermeyen mikrofon.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' · ' + String(typeof x === 'string' ? x : JSON.stringify(x)).slice(0, 300))); };
(async () => {
  const { b, p } = await open({ extra: { 'kolay.kisayol': { sabah: { ad: 'sabah', steps: ['ajanda', 'kasa özeti'] }, 'deneme kisa': { ad: 'deneme kisa', steps: ['ajanda', 'gündem'] } } } }); await p.waitForTimeout(5000);
  const r = await p.evaluate(async () => {
    const o = {}, satir = (t, re) => (t.R || []).map(x => typeof x === 'string' ? x : JSON.stringify(x)).find(x => re.test(x)) || t.text?.split('\n').find(x => re.test(x)) || '';
    store.set('buyuk.sinama', 'ş'.repeat(1_500_000)); try { const { file } = await jarvisRefleks.teleportPack('parola99'); await jarvisRefleks.teleportOpen(file, 'parola99', { apply: false }); o.tele = '✓ ' + file.length; } catch (e) { o.tele = 'HATA ' + e.message; } finally { localStorage.removeItem('jarvisapp.buyuk.sinama'); }
    store.set('yasam.kmt', Array.from({ length: 24 }, (_, i) => ({ t: Date.now() - (24 - i) * 3600e3, k: 'dolar kaç' })));
    o.yasam = satir(await jarvisOtonomi.selfTest(), /Yaşam optimizasyonu/); try { o.komut = String(await (async () => { const x = localCommand('yaşam optimizasyonu'); return typeof x === 'string' ? x : x?.text || ''; })()); } catch (e) { o.komut = 'HATA ' + e.message; }
    /* kısa yol geri alma: yalnız o kısa yol silinmeli */
    const L = store.get('otonomi.defter', []) || []; const id = 99001; L.push({ id, t: Date.now(), tur: 'yaşam optimizasyonu', ne: 'deneme', undo: { kind: 'kisayol', ad: 'deneme kisa' }, geri: false }); store.set('otonomi.defter', L);
    try { o.geri = String(localCommand('değişikliği geri al: ' + id)?.text || localCommand('değişikliği geri al: ' + id)); } catch (e) { o.geri = 'HATA ' + e.message; } await new Promise(z => setTimeout(z, 500)); o.kisayol = store.get('kolay.kisayol', null);
    /* izin verilmiş ama aygıt hiç yanıt vermiyor */
    const iz = navigator.permissions.query.bind(navigator.permissions); navigator.permissions.query = q => q?.name === 'microphone' ? Promise.resolve({ state: 'granted' }) : iz(q);
    let ver; const durdu = []; navigator.mediaDevices.getUserMedia = () => new Promise(z => { ver = () => z({ getTracks: () => [{ stop: () => durdu.push(1) }], getAudioTracks: () => [{ muted: false, readyState: 'live', label: 'x' }] }); });
    const t0 = performance.now(), f = await Promise.race([jarvisKurtarma.facts(), new Promise(z => setTimeout(() => z(null), 15000))]); o.ms = Math.round(performance.now() - t0); o.sinyal = f && f.sinyal; ver?.(); await new Promise(z => setTimeout(z, 200)); localCommand('mikrofonu test et'); await new Promise(z => setTimeout(z, 8000)); o.mikYazi = document.getElementById('feed').textContent.slice(-900); await new Promise(z => setTimeout(z, 200)); o.durdu = durdu.length;
    return o;
  });
  ok('1,5 MB kayıtla bağlam paketi oluşup geri açılıyor', /"ok":true|✓/.test(r.tele), r.tele || 'satır yok');
  ok('yaşam optimizasyonu kısa yol nesnesiyle çalışıyor', /"ok":true|✓/.test(r.yasam), r.yasam || 'satır yok');
  ok('“yaşam optimizasyonu” komutu hata vermiyor', !/HATA|is not a function/.test(r.komut), r.komut);
  ok('kısa yolu geri al yalnız onu siler', r.kisayol && r.kisayol.sabah && !r.kisayol['deneme kisa'], { g: r.geri, k: r.kisayol });
  ok('mikrofon testi nedenini söylüyor', /cevap vermedi/.test(r.mikYazi), r.mikYazi);
  ok('mikrofon yanıt vermeyince tanı takılmıyor', !!r.sinyal && r.sinyal.ok === false && r.ms < 12000, { ms: r.ms, s: r.sinyal });
  ok('geç gelen mikrofon akışı kapatılıyor', r.durdu === 1, r.durdu);
  await b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
