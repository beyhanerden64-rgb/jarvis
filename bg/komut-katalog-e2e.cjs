// CI (55.5.0): KOMUT KATALOĞUNUN TAMAMI — her komut kullanıcının gerçek yolundan (yerelCoz → localCommand) çalıştırılır.
// Kırmızı sayılan: istisna, “undefined / NaN / [object Object] / is not a function” içeren cevap, sayfa hatası, >1500 ms donma, yapay zekâya düşen (tanınmayan) katalog komutu.
// SAHTE Gemini, dış ağ yok: komutun TANINDIĞINI ve çökmediğini kanıtlar; dış servisin cevabını kanıtlamaz.
const { open } = require('./ortak.cjs'); const fs = require('fs');
const PARCA = 75, BIL = require('./komut-katalog-bilinen.json'); /* tek kelimelik bağlam sözleri, ikinci söyleyişte durumu değişenler (yazı-tura, “zaten açık”), sayfayı yenileyenler */
/* Söyleyişler art arda koşar; ilki paneli açarsa ikincisi haklı olarak “zaten açık” der. Fark çıkınca iki söyleyiş AYRI temiz sayfada (aynı başlangıçta) karşılaştırılır: gerçek fark yine kırmızıdır. */
async function sinirli(is) {
  let t;
  try { return await Promise.race([is,new Promise((_,reject)=>{t=setTimeout(()=>reject(Error('sayfa dondu')),20000)})]); }
  finally { clearTimeout(t); }
}
async function esitMi(k, v) {
  const C = []; for (const q of [k, v]) { const H = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '0' } }); try { await H.p.waitForTimeout(3500); C.push(await sinirli(H.p.evaluate(q => { window.open = () => null; const c = jarvisYerelCoz(q.replace(/^\s*Satürn[\s,]+/u, '')).local, y = typeof c === 'string' ? c : c?.text || (c ? '(nesne)' : ''); return y && fold(y).replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' '); }, q))); } catch { C.push(null); } await H.b.close(); }
  return !!C[0] && C[0] === C[1];
}
(async () => {
  let kat = null, i = 0, tekrar = -1; const kotu = [], say = { toplam: 0, ok: 0 };
  while (!kat || i < kat.length) {
    const H = await open({ extra: { 'set.autoListen': '0', 'set.speakOn': '0' } }); const p = H.p; await p.waitForTimeout(3500);
    if (!kat) { kat = await p.evaluate(() => jarvisKomutlar.KAT); const [x, n] = (process.env.PARCA || '0/1').split('/').map(Number), boy = Math.ceil(kat.length / n); kat = kat.slice(x * boy, (x + 1) * boy); console.log('BİLGİ parça', x + '/' + n, kat.length, 'komut'); }
    await p.evaluate(() => { window.__h = []; addEventListener('error', e => __h.push(e.message)); addEventListener('unhandledrejection', e => __h.push('söz: ' + (e.reason?.message || e.reason))); window.open = () => null; window.print = () => {}; try { confirmAction = async () => false; } catch {} window.confirm = () => false; window.prompt = () => null; window.alert = () => {}; HTMLAnchorElement.prototype.click = function () {}; });
    const son = Math.min(kat.length, i + PARCA);
    while (i < son) { const [k, m] = kat[i]; let r;
      try { r = await sinirli(p.evaluate(async ([k, soyleyis]) => { __h.length = 0;
        const yaz = c => (typeof c === 'string' ? c : c?.text || (c ? '(nesne)' : '')); /* yerelCoz {metin, local} döndürür: çalışan cevap .local'dadır (dönüşü doğrudan okumak her komutu “tanındı” gösteriyordu) */
        const calis = q => yaz(window.jarvisYerelCoz(q.replace(/^\s*Satürn[\s,]+/u, '')).local);
        const oz = x => fold(x).replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').slice(0, 3).join(' ');
        const t = performance.now(); let y = '', hata = '', fark = ''; try { y = calis(k); } catch (e) { hata = e.message; } const ms = performance.now() - t; await new Promise(z => setTimeout(z, 40));
        if (y && soyleyis) for (const v of ['Satürn, ' + k, k + ' lütfen']) { let b = ''; try { b = calis(v); } catch (e) { b = 'HATA ' + e.message; } if (!b) { fark = `“${v}” TANINMADI`; break; } if (oz(b) !== oz(y) && !/\bzaten (kapali|acik)\b/.test(fold(b))) { /* ilki açtı/kapattı, ikincisi “zaten kapalı” der: doğru davranış */ fark = `“${v}” BAŞKA İŞ: ${y.slice(0, 70)} ≠ ${b.slice(0, 70)}`; break; } }
        try { document.querySelectorAll('dialog[open]').forEach(d => d.close()); } catch {} return { y: y.slice(0, 400), hata, ms: Math.round(ms), h: __h.filter(x => !/__tatbikat_|vizyon-test-hatasi/.test(x)).slice(0, 2), bos: !y, fark: fark.replace(/\n/g, ' ') }; }, [k, process.env.SOYLEYIS !== '0'])); }
      catch (e) { r = { kop: e.message.slice(0, 120) }; }
      if (r.kop && tekrar !== i) { tekrar = i; console.log(`BİLGİ “${k}” sayfayı dondurdu (${r.kop}) → temiz sayfada yeniden deneniyor`); break; } /* ekran kartsız CI'da 3B sahne yavaş; komutun kendisi bozuksa ikinci denemede de kırmızı olur */
      say.toplam++; let neden = r.kop ? 'KOPTU ' + r.kop : r.hata ? 'İSTİSNA ' + r.hata : r.h.length ? 'SAYFA HATASI ' + r.h.join(' | ') : /\bundefined\b|\bNaN\b|\[object Object\]|is not a function|Cannot read prop/.test(r.y) ? 'BOZUK CEVAP ' + r.y.replace(/\n/g, ' ').slice(0, 160) : r.ms > 1500 ? 'YAVAŞ ' + r.ms + ' ms' : r.bos ? 'TANINMADI' : r.fark;
      if (/BAŞKA İŞ/.test(neden) && !BIL.durumlu.includes(k) && await esitMi(k, neden.match(/“(.+?)” BAŞKA/)[1])) { console.log(`BİLGİ “${k}” önceki komutun bıraktığı duruma göre değişti; aynı başlangıçta iki söyleyiş eşit`); neden = ''; }
      if (neden && !(neden === 'TANINMADI' && BIL.taninmaz.includes(k)) && !(/BAŞKA İŞ/.test(neden) && BIL.durumlu.includes(k))) { kotu.push(k); console.log(`FAIL “${k}” (${m}) → ${neden}`); } else say.ok++;
      if (say.toplam % 100 === 0) console.log('BİLGİ', say.toplam);
      i++; if (r.kop || BIL.yenileyen.includes(k)) break; }
    { const bz = await sinirli(p.evaluate(async () => {
      // 46. tatbikatın oluşturduğu geçici karantina kaydının silinmesini bekle.
      // Kalıcı tatbikat artığı ve normal bozuk kayıtlar yine hata sayılır.
      const oku = () => Object.keys(localStorage).filter(k => k.startsWith('jarvisapp.bozuk.'));
      let keys = oku();
      for (let n=0; n<40 && keys.length && keys.every(k => /^jarvisapp\.bozuk\.__tatbikat_kayit\.\d+$/.test(k)); n++) {
        await new Promise(r => setTimeout(r,50)); keys = oku();
      }
      return keys;
    })).catch(e => {if (e.message==='sayfa dondu' && tekrar!==i) {kotu.push('kayıt denetimi');console.log('FAIL kayıt denetimi zaman aşımı')} return []}); if (bz.length) { kotu.push('kayıt türü'); console.log('FAIL kayıt türü çelişkisi (varsayılan ile saklanan tür farklı) → ' + bz.join(', ')); } } /* 55.9 */
    await H.b.close();
  }
  console.log(`${kotu.length ? '' : 'PASS '}katalog: ${say.ok}/${say.toplam} komut sağlam`);
  process.exit(kotu.length ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
