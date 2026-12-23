// CI (54.0.0): doğal söyleyiş ön işleme — “Hemen X!”, “X lütfen” ve çift harfli yazım hataları, kullanıcının gerçek yolu olan
// yerelCoz() üzerinden temel komutla AYNI yerel cevaba gitmeli. SAHTE Gemini: gerçek cihaz testi DEĞİLDİR.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + String(x).slice(0, 300))); };
const CIFT = [ // [kullanıcının dediği, temel komut]
  ['Hemen Gonyometreyi aç!', 'gonyometreyi aç'], ['Hemen Canlı modu aç!', 'canlı modu aç'], ['Hemen Sistem durumu!', 'sistem durumu'],
  ['Hemen Tasarımı denetle!', 'tasarımı denetle'], ['Hemen Bagimlilik denetimi!', 'bagimlilik denetimi'], ['Hemen Kendini kontrol et!', 'kendini kontrol et'],
  ['Hemen Zaman cizelgesi bugun!', 'zaman cizelgesi bugun'], ['uygulama üret lütfen', 'uygulama üret'],
  ['gonnyometreyi aç', 'gonyometreyi aç'], ['terrcüman ekranı', 'tercüman ekranı'], ['belge küütphanesi', 'belge kütüphanesi'],
  ['anket sonnuçları', 'anket sonuçları'], ['viddeodan yuruyus analizi', 'videodan yuruyus analizi'], ['viddeodan yürüyüş analizi', 'videodan yuruyus analizi'], ['zaman cizzelgesi bugun', 'zaman cizelgesi bugun'],
];
(async () => {
  const H = await open({ reply: () => 'YZ-CEVABI' }); const p = H.p;
  const bas = s => String(s ?? '').replace(/\s+/g, ' ').slice(0, 2);
  for (const [v, t] of CIFT) {
    const r = await p.evaluate(async ([v, t]) => { window.open = () => null; const b = localCommand(t); await new Promise(r => setTimeout(r, 30)); const x = window.jarvisYerelCoz(v); return { b: String(b ?? ''), r: String(x.local ?? ''), text: x.text }; }, [v, t]);
    const fo = x => x.toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c]));
    ok(`“${v}” → temel komutla aynı`, r.b && r.r && (r.b.slice(0, 2) === r.r.slice(0, 2) || (r.r.startsWith('↪') && fo(r.r).includes(fo(r.b).split('\n')[0].slice(0, 12)))), `temel=${bas(r.b)} sonuç=${bas(r.r)} metin=${r.text}`);
  }
  const s = await p.evaluate(() => ['Hava nasıl?', 'Satürn bugün ne var?', 'hemen'].map(window.jarvisOnIsle));
  ok('soru işareti ve tek kelime korunur', s[0] === 'Hava nasıl?' && s[2] === 'hemen', JSON.stringify(s));
  ok('sayfa hatası yok', !H.errs.length, H.errs.join(' | '));
  await H.b?.close?.(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü → ' + e.message); process.exit(1); });
