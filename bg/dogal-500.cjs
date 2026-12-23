// 500 DOĞAL TÜRKÇE KOMUT SINAMASI (MASTER §15) — komut kaydında taklitte geçen komutlardan modüllere yayılmış 125 komut × 4 söyleyiş:
// hitaplı (“Satürn, …”), nezaketli (“… lütfen”), yazım hatalı (bir harf çift), büyük harf + noktalama (“Hemen …!”).
// 54.5: söyleyişler kullanıcının gerçek yolundan (yerelCoz: ön işleme + yazım düzeltme + yerel komut) geçer.
// Geçme ölçütü: söyleyiş, temel cümleyle AYNI yerel işleyiciye ulaşır (cevabın başı aynı) — yapay zekâya düşmez. Taklit ortam; gerçek cihaz kanıtı değildir.
const fs = require('fs'), path = require('path');
const { open } = require('./ortak.cjs');
const K = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'komut-kaydi.json'), 'utf8')).komutlar.filter(k => k.durum === 'taklitte_gecti' && k.ph.split(' ').length >= 2 && !/sayfa|yenile|guncelle|son surum|sifirla|sil|temizle|kapat|cikis/.test(k.ph));
const byMod = {}; for (const k of K) (byMod[k.mod] = byMod[k.mod] || []).push(k);
const mods = Object.keys(byMod).sort(); const sec = []; let i = 0;
while (sec.length < 125 && i < 400) { for (const m of mods) { const L = byMod[m]; const k = L[(i * 7) % L.length]; if (k && !sec.includes(k)) sec.push(k); if (sec.length >= 125) break; } i++; }
let yc = 0;
const yaz = ph => { const tur = ph.length % 3; const w = ph.split(' '); let j = 0; w.forEach((x, n) => { if (x.length > w[j].length) j = n; }); const x = w[j]; const p = Math.min(x.length - 2, 2); w[j] = tur === 0 ? x.slice(0, p) + x[p] + x.slice(p) : tur === 1 ? x.slice(0, p) + x.slice(p + 1) : x.slice(0, p) + x[p + 1] + x[p] + x.slice(p + 2); return w.join(' '); }; // çift harf / harf düşmesi / yan harf yer değiştirmesi
const VAR = [['hitap', ph => 'Satürn, ' + ph], ['nezaket', ph => ph + ' lütfen'], ['yazim', yaz], ['noktalama', ph => 'Hemen ' + ph[0].toLocaleUpperCase('tr-TR') + ph.slice(1) + '!']];
(async () => {
  const sonuc = { hitap: [0, 0], nezaket: [0, 0], yazim: [0, 0], noktalama: [0, 0] }, kotu = [];
  for (let parca = 0; parca < sec.length; parca += 25) {
    const H = await open({ reply: () => 'YZ_CEVABI' }); const p = H.p;
    const grup = sec.slice(parca, parca + 25).map(k => k.ph);
    const R = await p.evaluate(async ({ grup, VARS }) => {
      const V = VARS.map(([ad, f]) => [ad, new Function('ph', 'return (' + f + ')(ph)')]);
      const bas = r => String(typeof r === 'string' ? r : r?.text || '').replace(/\s+/g, ' ').slice(0, 8);
      const fo = x => String(x).toLocaleLowerCase('tr-TR').replace(/[çğıöşü]/g, c => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }[c]));
      const out = [];
      for (const ph of grup) { let b0; try { b0 = localCommand(ph); } catch (e) { b0 = null; } await new Promise(r => setTimeout(r, 30));
        for (const [ad, f] of V) { const v = f(ph); let r; try { r = window.jarvisYerelCoz ? window.jarvisYerelCoz(v).local : localCommand(v); } catch (e) { r = null; } /* 54.5: kullanıcının gerçek yolu (think → yerelCoz) ölçülür */ out.push({ ph, ad, v, ok: !!r && !!b0 && (bas(r) === bas(b0) || bas(r).slice(0, 2) === bas(b0).slice(0, 2) || (String(r).startsWith('↪') && fo(String(r)).includes(fo(ph)))), b0: bas(b0), r: bas(r) }); await new Promise(r => setTimeout(r, 20)); } }
      return out;
    }, { grup, VARS: VAR.map(([a, f]) => [a, f.toString()]) });
    for (const x of R) { sonuc[x.ad][1]++; if (x.ok) sonuc[x.ad][0]++; else kotu.push(x); }
    await H.b.close();
  }
  let top = 0, gec = 0; for (const [ad, [g, n]] of Object.entries(sonuc)) { top += n; gec += g; console.log(`${g === n ? 'PASS' : 'BİLGİ'} ${ad}: ${g}/${n} (%${Math.round(100 * g / n)})`); }
  console.log(`TOPLAM ${gec}/${top} (%${Math.round(100 * gec / top)}) — ${sec.length} komut, ${mods.length} modül`);
  for (const x of kotu.slice(0, 60)) console.log(`KAÇTI [${x.ad}] “${x.v}” → ${JSON.stringify(x.r)} (temel: ${JSON.stringify(x.b0)})`);
  fs.writeFileSync(path.join(require('os').tmpdir(), 'dogal-500.json'), JSON.stringify({ sonuc, kotu }, null, 1));
  const oran = gec / top; console.log(oran >= 0.9 ? 'PASS genel oran ≥ %90' : `FAIL genel oran %${Math.round(100 * oran)} < %90`); process.exit(oran >= 0.9 ? 0 : 1);
})().catch(e => { console.log('FAIL çöktü', e.message); process.exit(1); });
