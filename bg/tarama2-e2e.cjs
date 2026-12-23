// CI (55.0.0): BÜYÜK TARAMA — kod içi (kullanıcı cümlesiyle tetiklenmeyen) kritik/önemli bulgular. Araç arayüzlerinden sınanır. SAHTE Gemini.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 260))); };
(async () => {
  const H = await open({ reply: () => 'YZ-CEVABI' });
  const R = await H.p.evaluate(async () => {
    const o = {};
    // omega: “acil_durdur|acil” DURDURMALI (içindeki “ac” yüzünden durdurmayı kaldırıyordu)
    try { localStorage.removeItem('jarvisapp.omega.estop'); } catch {}
    try { const r1 = await TOOLS.acil_durdur.run(['acil']); o.estop = String(r1); } catch (e) { o.estop = 'HATA ' + e.message; }
    // hızlı kayıt: “1500 kartla” → 1500 (k harfi bin sanılmasın)
    o.tutar = window.jarvisHizli?.amount ? window.jarvisHizli.amount('Ayşe 1500 kartla ödedi') : null;
    // tahmin sonucu: “gerçekleşti” → evet, “engellendi” → hayır
    // ışınlama paketi ve yedek: hiçbir anahtar girmez
    for (const [k, v] of [['set.tgBot', 'TGB-GIZLI'], ['set.freellmKey', 'FLK-GIZLI'], ['set.vsKey', 'VSK-GIZLI'], ['set.elevenKey', 'ELV-GIZLI'], ['yetenek.haToken', 'HAT-GIZLI']]) localStorage.setItem('jarvisapp.' + k, v);
    try { const enc = crypto.subtle.encrypt.bind(crypto.subtle); let duz = ''; crypto.subtle.encrypt = async (a, k, d) => { duz = new TextDecoder().decode(d); return enc(a, k, d); };
      await window.jarvisRefleks.teleportPack('parola123'); crypto.subtle.encrypt = enc; o.paket = duz; } catch (e) { o.paket = 'HATA ' + e.message; }
    // haber kuyruğu: bir GDELT hatası sonraki çağrıları kilitlememeli
    // fiyat alarmı: “0.125” = 0,125 (125 değil)
    o.fiyat = ['0.125', '1.085', '1.250.000'].map(v => { window.jarvisMarkets.addAlarm('DOGE', '<', v); return window.jarvisMarkets.alarms().at(-1).val; });
    // hasta adı maskesi: “Nur Can” → “onur … canlı” bozulmamalı; “İbrahim Işıl” küçük harfle de maskelenmeli
    // dijital ikiz: geri yükleme / dönüş soruları asla kendiliğinden onaylanmaz
    { const I = window.jarvisIkiz; o.ikiz = ['Son değişiklik geri alınsın mı?', 'Otomatik yedeğe dönülsün mü?', 'Tüm kayıtlar boşaltılsın mı?'].map(q => { for (let i = 0; i < 6; i++) I.learn(q, true); try { I.grant(I.catOf(q)); } catch {} return I.delegable(q) === null; }); }
    // görev onayı: REDDEDİLEN adımın aracı onaylı listesine eklenmemeli
    // geri al: sonradan eklenen hasta silinmemeli
    try {
      const Z = window.jarvisZeki; localStorage.setItem('jarvisapp.ledger', '[]');
      await window.jarvisRunTools(['kasa|gider|100|test'], {}).catch(() => {});
      const once = JSON.parse(localStorage.getItem('jarvisapp.patients') || '[]'); once.push({ id: 'tst', name: 'Sonradan Eklenen' }); localStorage.setItem('jarvisapp.patients', JSON.stringify(once));
      const r = Z.undo(); o.geri = { r, kaldi: (JSON.parse(localStorage.getItem('jarvisapp.patients') || '[]')).some(p => p.id === 'tst') };
    } catch (e) { o.geri = { r: 'HATA ' + e.message, kaldi: false }; }
    return o;
  });
  ok('“acil_durdur|acil” durdurur (kaldırmaz)', !/Acil durdurma açık değil|kaldırıldı|geri açıldı/i.test(R.estop) && /durdur/i.test(R.estop), R.estop);
  ok('“1500 kartla” = 1500 TL', R.tutar === 1500, R.tutar);
  ok('ışınlama paketine hiçbir anahtar girmez', !/GIZLI/.test(R.paket) && !/^HATA/.test(R.paket) && R.paket.length > 50, R.paket.slice(0, 200));
  ok('fiyat sayısı: 0.125 / 1.085 (TR binlik=1085) / 1.250.000', JSON.stringify(R.fiyat) === '[0.125,1085,1250000]', JSON.stringify(R.fiyat));
  ok('dijital ikiz geri yükleme / boşaltma sorularını asla kendi onaylamaz', R.ikiz && R.ikiz.every(Boolean), JSON.stringify(R.ikiz));
  ok('“geri al” sonradan eklenen hastayı silmez', R.geri.kaldi, JSON.stringify(R.geri));
  if (H.errs.length) ok('sayfa hatası yok', false, H.errs.join(' | '));
  await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
