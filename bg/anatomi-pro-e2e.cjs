// Prism Anatomi Pro: katman soyma, hareket/biyomekanik, hasta eğitimi, yan yana görüntü + seviye kesiti (taklit; gerçek cihaz kanıtı değildir).
const { open } = require('./ortak.cjs');
(async () => {
  const H = await open({ reply: () => 'x' }); const p = H.p; let bad = 0;
  const ok = (c, ad, x = '') => { if (!c) bad++; console.log(`${c ? 'PASS' : 'FAIL'} ${ad}${x ? ' — ' + x : ''}`); };
  const say = async (t, w = 2200) => { const n = await p.evaluate(() => document.querySelectorAll('#feed .msg.ai').length); await p.evaluate(t => typedTurn(t, false), t); await p.waitForTimeout(w); return p.evaluate(n => [...document.querySelectorAll('#feed .msg.ai')].slice(n).map(b => b.innerText).join(' || '), n); };
  await say('anatomiyi aç', 7000);
  let r = await say('katman soy'); ok(/deri kaldırıldı/.test(r) && await p.evaluate(() => !jarvisAnatomi.A.L.deri.on), 'katman soy → deri kapandı');
  r = await say('katman soy'); ok(/kaslar kaldırıldı/.test(r), 'ikinci soyma → kaslar');
  r = await say('katman geri'); ok(/kaslar geri geldi/.test(r) && await p.evaluate(() => jarvisAnatomi.A.L.kas.on), 'katman geri');
  r = await say('omuz abdüksiyonu'); const ids = await p.evaluate(() => jarvisAnatomi.isaretli().map(id => jarvisAnatomi.parca().find(x => x.id === id)?.base));
  ok(/0–180°/.test(r) && ids.includes('supraspinatus') && ids.includes('acromial part of deltoid'), 'omuz abdüksiyonu → supraspinatus + orta deltoid işaretli', ids.length + ' yapı');
  r = await say('sol diz fleksiyonunda hangi kaslar çalışır'); const sol = await p.evaluate(() => jarvisAnatomi.isaretli().map(id => jarvisAnatomi.parca().find(x => x.id === id)?.s));
  ok(/Sol taraf/.test(r) && /0–135°/.test(r) && sol.length > 5 && /yalnız SAĞ tarafta/.test(r), 'sol diz fleksiyonu: kaslar işaretli + sağ-ayna notu dürüst');
  r = await say('ayak bileği dorsifleksiyonu'); ok(/AYAK BİLEĞİ/.test(r) && /tibialis anterior/i.test(r), 'dorsifleksiyon + Türkçe büyük harf');
  r = await say('supraspinatus hakkında bilgi'); ok(/Köken: fossa supraspinata/.test(r), 'eksik kas bilgisi eklendi (supraspinatus)');
  r = await say('hasta modu: bel fıtığı'); ok(/HASTA EĞİTİMİ — Bel fıtığı/.test(r) && await p.evaluate(() => /amortisör/.test(document.querySelector('.anHasta')?.innerText || '')), 'hasta modu kartı açık');
  r = await say('hasta modunu kapat'); ok(await p.evaluate(() => !document.querySelector('.anHasta')), 'hasta modu kapandı');
  r = await say('kesit L4 hizasında'); const k = await p.evaluate(() => { const A = jarvisAnatomi.A, T = A.T, P = jarvisAnatomi.parca().find(x => x.base === 'fourth lumbar vertebra'); const c = new T.Box3().setFromObject(P.mesh).getCenter(new T.Vector3()); return Math.abs(A.clip.constant - c.y); });
  ok(/L4 omuru hizasından/.test(r) && k < 0.03, 'kesit L4 hizasında', 'fark ' + k.toFixed(3));
  r = await say('görüntüyü yan yana göster'); ok(/gösterecek görüntü yok/.test(r), 'görüntü yokken dürüst cevap');
  await p.evaluate(async () => { const c = document.createElement('canvas'); c.width = c.height = 8; const b = await new Promise(r => c.toBlob(r, 'image/png')); try { await jarvisRadyoloji.oku(new File([b], 'mr.png', { type: 'image/png' })); } catch {} });
  r = await say('görüntüyü yan yana göster'); ok(/yanında açıldı/.test(r) && await p.evaluate(() => !!document.querySelector('.anGoruntu img')), 'görüntü 3B modelin yanında');
  r = await say('görüntüyü kapat', 600); ok(await p.evaluate(() => !document.querySelector('.anGoruntu')), 'görüntü kapandı');
  r = await say('dizi izle', 800); ok(!/🦾/.test(r), '“dizi izle” anatomiye kaçmadı');
  await H.b.close(); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL çöktü', e.message); process.exit(1); });
