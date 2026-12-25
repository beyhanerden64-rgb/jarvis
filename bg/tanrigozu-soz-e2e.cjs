// CI (55.5.1): God's Eye View söyleyişleri — ses tanımanın Türkçe yazdığı biçimler de açar, takılar yer adı sanılmaz, benzer sözler açmaz. Dış ağ yok.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' · ' + JSON.stringify(x).slice(0, 200)); };
(async () => {
  const H = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '0' } }); await H.p.waitForTimeout(3500);
  const de = q => H.p.evaluate(q => { window.open = () => null; const c = jarvisYerelCoz(q).local; return c ? String(c.text || c) : ''; }, q);
  const YALIN = /God's Eye View hazırlanıyor/;
  for (const q of ["god's eye aç", 'gods eye view aç', 'gods eye views aç', "Gods Eye Views'u aç", 'gods eye viewsu aç', 'god eye aç', 'god eyes view aç', 'got say aç', 'gotsay view aç', 'god say view aç', 'gods ay view aç', 'gat say viyu aç', 'gatsay viv aç', 'gats ay vivu aç', 'tanrı gözü aç', 'tanrının gözü aç', 'tanrının gözünü aç', 'tanrı gözünü aç', 'canlı dünya aç', 'canlı dünya haritası aç', 'canlı dünya haritasını göster', 'gods eye views']) { const r = await de(q); ok(`“${q}” açar, yer aramaz`, YALIN.test(r), r); }
  for (const [q, y] of [['gods eye views cizre aç', 'cizre'], ['got say view istanbul göster', 'istanbul'], ['tanrının gözü cizre', 'cizre']]) { const r = await de(q); ok(`“${q}” → ${y}`, new RegExp(`View — ${y} hazırlanıyor`, 'i').test(r), r); }
  for (const q of ['godzilla aç', 'got talent aç', 'gotik müzik aç', 'gods eye view nedir', 'canlı dünya haberlerini anlat']) { const r = await de(q); ok(`“${q}” bunu açmaz`, !/God's Eye View.*hazırlanıyor/.test(r), r); }
  await H.b.close(); process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
