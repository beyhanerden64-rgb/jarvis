// CI (bakım 2026-12-20): yapay zekâ kotası/internet olmadan çalışması gereken yerel komutlar — regresyon testi.
// Her satır: komut → yerel cevap beklenir ve yapay zekâya GİTMEMELİ. SAHTE Gemini: gerçek cihaz testi DEĞİLDİR.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 400))); };
const DURUM = [
  ['yol tarifi cizre', /“cizre” için rota/],                                  // eskiden “cizr” (son harf ek sanılıp kesiliyordu)
  ['cizreye nasıl giderim', /“cizre” için rota/],
  ["Mardin'e nasıl giderim", /“Mardin” için rota/],
  ['video yap', /Hangi konuda video/],                                         // eskiden konu “yap” sanılıyordu
  ['video yap: diz ağrısı egzersizleri', /“diz ağrısı egzersizleri” için .*video/], // eskiden egzersiz programına kaçıyordu
  ['diz egzersizleri', /Egzersiz programı/],
  ['alarm kur 7:30', /07:30 için alarm/],                                      // eskiden yapay zekâya gidiyordu
  ["hatırlat yarın 9'da toplantı", /Hatırlatma kuruldu: toplantı · .*09:00/],
  ["yarın saat 14:30'da ilacımı hatırlat", /Hatırlatma kuruldu: ilacımı · .*14:30/],
  ['yarın 10da hatırlat', /Neyi hatırlatayım/],
  ['hatırla: Annem İstanbul’da yaşıyor', /“Annem İstanbul’da yaşıyor”/],      // büyük harf korunur
  ['beni hatırla, adım Beyhan', /“adım Beyhan”/],
  ['film aç inception', /inception/i],                                         // fiil başta
  ['ses kıs', /🔊/],
];
(async () => {
  const H = await open({ reply: () => 'YZ-CEVABI' }); const p = H.p;
  for (const [q, re] of DURUM) {
    const a = await p.evaluate(async q => { window.open = () => null; try { return String(await localCommand(q) ?? '∅'); } catch (e) { return 'İSTİSNA ' + e.message; } }, q);
    ok(`“${q}” → yerel cevap (yapay zekâya düşmedi)`, a !== '∅' && re.test(a), a); /* arka planda başlayan işler (video üretimi) yapay zekâyı ayrıca çağırabilir; ölçüt yönlendirmedir */
  }
  const hafiza = await p.evaluate(() => items.filter(i => i.kind === 'memory').map(i => i.text));
  ok('hafıza kayıtları gerçekten kaydedildi', hafiza.includes('Annem İstanbul’da yaşıyor') && hafiza.includes('adım Beyhan'), JSON.stringify(hafiza));
  const gorev = await p.evaluate(() => items.filter(i => i.kind === 'task' && i.due).map(i => i.text));
  ok('hatırlatmalar görev listesine tarihli kaydedildi', gorev.includes('toplantı') && gorev.includes('ilacımı'), JSON.stringify(gorev));
  const taramaProof = await p.evaluate(() => {
    store.set('finans.oto','0');window.jarvisCurText='PASIF TARAMA BAGLAM KANITI';
    const before={market:store.get('finans.oto',null),context:window.jarvisCurText};
    const report=window.jarvisTarama.safeScan();
    return {before,after:{market:store.get('finans.oto',null),context:window.jarvisCurText},routeChecked:report.routeChecked,routePending:report.routePending,dormant:report.dormant};
  });
  ok('pasif tarama piyasa ayarını ve komut bağlamını değiştirmedi',taramaProof.before.market===taramaProof.after.market&&taramaProof.before.context===taramaProof.after.context&&taramaProof.routeChecked===0&&taramaProof.routePending>0,JSON.stringify(taramaProof));
  const tarama=taramaProof.dormant;
  ok('tarama, varsayılan açık olan “kalıcı öğrenme”yi kapalı göstermiyor', !tarama.includes('kalıcı bilgileri öğrenme'), JSON.stringify(tarama));
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  await H.b?.close?.(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
