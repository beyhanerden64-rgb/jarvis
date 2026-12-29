// CI (55.0.0): BÜYÜK TARAMA — 4 bağımsız denetçi (sharp-edges + sistematik hata ayıklama) + tsc statik tarama bulguları.
// Her satır kullanıcının gerçek yolundan (yerelCoz → localCommand) sınanır. SAHTE Gemini, dış ağ kapalı.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 220))); };
// [söylenen, beklenen RegExp | null (yerel komut çalışmamalı → YZ), yasak RegExp, açılmaması gereken sekme RegExp]
const D = [
  ['5 metre çelik kiriş', /açıklık ve yük gerekli/],                                       // statik: gundelik.js t0 tanımsız → sessiz çökme
  ['görsel arama', null, /yapmıyorum/], ['görev ekleme', null, /yapmıyorum/], ['video indirme', null, /yapmıyorum/], // olumsuz emir yanlış pozitif
  ['alarmı silme', /^Sayaç ve hatırlatmalarda değişiklik yapmadım\.$/], ['beni arama', /yapmıyorum/],
  ['sistem durum raporu', null, /Tanrı|God/i], ['klinik durum özeti', null, /Tanrı|God/i], ['canlı dünya haberlerini anlat', null, /Tanrı|God/i],
  ['yemek tarifi söyle', null, null, /yemeksepeti|getir/i], ['kebap nasıl yapılır söyle', null, null, /yemeksepeti|getir/i],
  ['bana bir fıkra de', null, /hitap|diyeceğim|sesleneceğim/i],
  ['Ayşe 1500 kartla ödedi', null, /1\.500\.000/], ['kira geliri 15000 aldım', null, /gider/i],
  ['1200 tl kdv dahil', /1\.000/], ['10 inç kaç cm', /25[,.]4/],
  ['saat 15:00 boş mu', null, /^Tamam/], ['17:00 hatırlatmasını sil', null, /kuruldu|Tamam:.*sil/i],
  ['gece 2de ilacı hatırlat', /02:00/], ['hasta kaydı göster', /hasta/i, /Göster/], ['ultrason nedir', null, /sayaç|zamanlayıcı|⏱/i],
  ['bundan sonra ne kadar vaktim var', null, /rota|yol tarifi|🗺/i], ['dolardan euroya ne kadar', null, /rota|yol tarifi|🗺/i],
  ['kiraya 5000 tl ödedi', null, /gelir/i],
  ['eğer pil 20 altına düşerse ne olur', null, /kural/i], ['önemli haberler neler', null, /sabitle|📌/i],
  ['Trabzonspor için haberler', null, /Çin/], ['Yüksel hakkında haberler', null, /afet|deprem/i],
  ['Ayşe 500 ödedi', /Ayşe 500 TL ödedi/], ['kira 1500tl ödedim', /1\.500 TL/], ["İstanbul'dan Ankara'ya kaç saat sürer", /Rota/], // 55.0 inceleme gerilemeleri
  ["her sabah 8'de hava nasıl söyle", /Zamanlan/], ["yarın 10'da aboneliği iptal etmeyi hatırlat", /Hatırlatma kuruldu/],
  ['1,2,3,4 ortalaması', /Ortalama = 2,5/], ['sağlık raporu', /Sağlık günlüğü/], ['masaj kampanyası tasarla', null, /teknik|ölçülü çizim|CAD/i], // 55.1
  ["her pazartesi 9'da eski kayıtları sil", /Zamanlan|Tamam/], // 55.1 inceleme: tekrarlayan “… sil” işi kurulabilmeli
  ['mobil uygulama nedir', null, /üretiyorum|uygulama.*hazırla/i], ['uçak bileti alma yol haritası çıkar', null, /uçuş|✈/i],
];
(async () => {
  for (let i = 0; i < D.length; i += 8) {
    const H = await open({ reply: () => 'YZ-CEVABI' });
    const R = await H.p.evaluate(async L => { const sek = []; window.open = u => { sek.push(String(u)); return null; }; window.confirm = () => false; const o = [];
      for (const v of L) { const verify=v==='alarmı silme'; if(verify){startTimer(420000,'alarm A');startTimer(480000,'alarm B');} const state=()=>JSON.stringify([timers.map(t=>[t.id,t.end,t.label]),store.get('sayaclar',[]),store.get('jobs',[])]); const before=verify?state():null; sek.length = 0; let r = ''; try { r = window.jarvisYerelCoz(v).local; if (r?.then) r = await Promise.race([r, new Promise(z => setTimeout(() => z('(bekliyor)'), 1500))]); r = String(r ?? ''); } catch (e) { r = 'HATA ' + e.message; }
        await new Promise(z => setTimeout(z, 300)); if(verify){if(before!==state() || timers.length<2||sek.length)throw Error('Alarm veya görev değişti');timers.slice(-2).forEach(t=>cancelTimer(t.id));} o.push({ r, sek: sek.join(' ') }); } return o; }, D.slice(i, i + 8).map(x => x[0]));
    D.slice(i, i + 8).forEach(([v, bek, yasak, sekYasak], j) => { const { r, sek } = R[j]; const yok = !r || /^🤔/.test(r);
      ok(`“${v}”`, (bek ? bek.test(r) : (yok || !yasak || !yasak.test(r))) && !(yasak && yasak.test(r)) && !(sekYasak && sekYasak.test(sek)), (r || '(yerel yok → YZ)') + (sek ? ' | sekme: ' + sek : '')); });
    await H.b.close();
  }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });

