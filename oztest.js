'use strict';
/* SATÜRN 37 — ÖZ-TEST (Satürn kendini senin cihazında sınar; verine dokunmaz)
 *  “sistem testi” → bilim (matematik, calculus, istatistik, kimya, formüller, birim, finans), tasarım (şablon, karusel, kat planı,
 *  palet, grafik kalite puanları), hafıza (ilgili anı seçimi), otonomi (güvenlik sözleşmesi, amaç ölçümü, karar motoru),
 *  altyapı (modüller, araçlar, komut yönlendirme) için ~50 bilinen cevaplı kontrol. Günde bir kez sessizce çalışır; hata varsa haber verir. */
(() => {
  const near = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol * (1 + Math.abs(b));
  const has = (s, x) => String(s).includes(x);
  async function run() {
    const B = window.jarvisBilim, B2 = window.jarvisBilim2, U = window.jarvisUsta, Mi = window.jarvisMimar, K = window.jarvisKarusel, Z = window.jarvisZihin, I = window.jarvisIrade;
    const R = [], t0 = performance.now();
    const T = async (grp, name, fn) => { try { const ok = await fn(); R.push({ grp, name, ok: !!ok }); } catch (e) { R.push({ grp, name, ok: false, err: e.message }); } };
    // ALTYAPI
    await T('Altyapı', 'tüm modüller yüklü', () => ['jarvisBilim', 'jarvisBilim2', 'jarvisMimar', 'jarvisUsta', 'jarvisKarusel', 'jarvisZihin', 'jarvisIrade', 'jarvisDeha', 'jarvisAkil', 'jarvisZeki', 'jarvisHizli', 'jarvisProaktif', 'jarvisKahin', 'jarvisUltron', 'jarvisStage', 'jarvisResearch', 'jarvisRunTools'].every(k => window[k]));
    await T('Altyapı', '250+ araç kayıtlı', () => Object.keys(TOOLS).length >= 250);
    await T('Altyapı', 'komut yönlendirme (8 komut)', () => ['hesapla: 2+2', 'türev: x^2', 'saat kaç', 'formüller', 'amaç panosu', 'kendini tanıt', 'sabitler', 'mol kütlesi H2O'].every(c => typeof localCommand(c) === 'string') /* 52.10: “5 km kaç mil” sonucu eşzamansız balon olarak Beyhan'ın sohbetine düşüyordu → aynı yönlendirmeyi sınayan, balon açmayan komutla değiştirildi */);
    // MATEMATİK
    await T('Matematik', '2^10 = 1024', () => B.ev(B.parse('2^10')) === 1024);
    await T('Matematik', 'sin(30°) = 0,5', () => near(B.ev(B.parse('sin(30°)')), 0.5));
    await T('Matematik', 'E değişken, e sabit', () => near(B.ev(B.parse('E*2'), { E: 3 }), 6) && near(B.ev(B.parse('e')), Math.E));
    await T('Calculus', 'türev x³·sin(x)', () => has(B.B.turev('x^3*sin(x)'), '3x^2·sin(x) + x^3·cos(x)'));
    await T('Calculus', 'integral x² [0,3] = 9', () => has(B.B.integral('x^2', 0, 3), '= 9'));
    await T('Calculus', 'kısmi integrasyon x·eˣ', () => has(B.B.integral('x*e^x'), 'x·e^x - e^x'));
    await T('Calculus', 'Gauss integrali = √π', () => near(B.numInt(x => Math.exp(-x * x), -Infinity, Infinity), Math.sqrt(Math.PI), 1e-7));
    await T('Calculus', 'lim sin(x)/x = 1', () => has(B.B.limit('sin(x)/x', '0'), '= 1'));
    await T('Calculus', 'Taylor eˣ', () => has(B.B.taylor('e^x', 0, 3), 'x^2/2 + x^3/6'));
    await T('Calculus', 'ADD y′=y → e', () => near(B2.ode('y', 1, 0, 1).at(-1)[1], Math.E, 1e-9));
    await T('Calculus', 'maks x·e⁻ˣ → x=1', () => has(localCommand('maksimum: x*exp(-x) 0 ile 5'), 'MAKSİMUM') && has(localCommand('maksimum: x*exp(-x) 0 ile 5'), 'x = 1 '));
    await T('Calculus', 'min x²−2x → x=1', () => has(B2.extremum('x^2-2x', -5, 5, 'min'), 'x = 1 '));
    await T('Calculus', 'Σ1/n² = π²/6', () => has(B2.series('1/n^2', 1, Infinity), 'π²/6'));
    await T('Cebir', 'x²−5x+6=0 → 2, 3', () => has(B.solve('x^2-5x+6=0'), 'x₁ = 2, x₂ = 3'));
    await T('Cebir', 'karmaşık kök −1±2i', () => has(B.solve('x^2+2x+5=0'), '-1 ± 2i'));
    await T('Cebir', 'doğrusal sistem', () => has(B.solve('2x+y=5; x-y=1'), 'x = 2, y = 1'));
    await T('Cebir', 'det [[1,2],[3,4]] = −2', () => near(B.det([[1, 2], [3, 4]]), -2));
    // İSTATİSTİK
    await T('İstatistik', 'Φ(1,96) = 0,975', () => near(B.Phi(1.96), 0.9750021, 1e-6));
    await T('İstatistik', 'z⁻¹(0,975) = 1,95996', () => near(B.zInv(0.975), 1.959964, 1e-5));
    await T('İstatistik', 't(10) kritik 2,228 → p 0,05', () => near(B.tP2(2.228139, 10), 0.05, 1e-4));
    await T('İstatistik', 'χ²(1)=3,841 → p 0,05', () => near(B.chiP(3.841459, 1), 0.05, 1e-4));
    await T('İstatistik', 'betimsel ortalama 14,6', () => has(B.describe([12, 15, 14, 10, 18, 20, 11, 13, 16, 17]), 'Ortalama 14,6'));
    await T('İstatistik', 'korelasyon r = 0,9157', () => has(B.corr([1, 2, 3, 4, 5, 6], [2, 4, 5, 4, 6, 7]), 'r = 0,9157'));
    await T('İstatistik', 'ANOVA p = 0,00159', () => has(B.anova([[5, 6, 7, 6], [8, 9, 7, 8], [4, 5, 4, 6]]), 'p = 0,00159'));
    await T('İstatistik', 'ki-kare = 4', () => has(B.chiSq([[20, 30], [30, 20]]), 'χ²(1) = 4,'));
    await T('İstatistik', 'Fisher p = 0,486', () => has(B2.fisher(3, 1, 1, 3), 'p = 0,486'));
    await T('İstatistik', 'Wilcoxon kesin p = 0,0312', () => has(B2.wilcoxon([10, 9, 8, 7, 6, 5], [9, 7, 5, 3, 1, -1]), 'p = 0,0313 (kesin)'));
    await T('İstatistik', 'çoklu regresyon R² = 1', () => has(B2.mreg([3, 5, 7, 10, 11], [[1, 2, 3, 4, 5], [0, 0, 0, 1, 0]], ['x1', 'x2']), 'R² = 1'));
    await T('İstatistik', 'örneklem d=0,5 → 64', () => has(B.sampleSize({ d: 0.5 }), 'Grup başına 64'));
    // KİMYA · FORMÜL · BİRİM · FİNANS
    await T('Kimya', 'C6H12O6 = 180,156 g/mol', () => has(B.molar('C6H12O6'), '180,156'));
    await T('Kimya', 'propan yanması denkleşir', () => has(B.balance('C3H8 + O2 -> CO2 + H2O'), 'C3H8 + 5O2 → 3CO2 + 4H2O'));
    await T('Kimya', 'KMnO4 + HCl denkleşir', () => has(B.balance('KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2'), '2KMnO4 + 16HCl'));
    await T('Fizik', 'kinetik enerji 875 J', () => has(localCommand('kinetik enerji m=70 v=5'), 'E = 875'));
    await T('Mühendislik', 'kiriş sehimi 1,04e-4 m', () => has(localCommand('basit kiriş ortada tekil yük sehim P=1000 L=2 E=2e11 I=8e-6'), '0,0001041667'));
    await T('Birim', '5 km = 3,106856 mil', () => has(B.convert(5, 'km', 'mil'), '3,106856'));
    await T('Birim', '37 °C = 98,6 °F', () => has(B.convert(37, 'c', 'f'), '98,6'));
    await T('Ekonomi', 'NPV 5.778,29', () => /5\.?778,29/.test(B.cashflow(0.1, [-50000, 15000, 20000, 25000, 10000])));
    await T('Ekonomi', 'kredi taksiti 31.136,4', () => has(B.loan(500000, 3.5, 24), '31.136,4'));
    await T('Ekonomi', 'Monte Carlo çalışır', () => has(B2.monteCarlo({ yatirim: 100000, nakit: 40000, sapma: 10000, yil: 4, iskonto: 0.1, n: 3000 }), 'Zarar'));
    // TASARIM
    const b = U.brand();
    for (const [k, d] of [['bilgi', { baslik: 'Bel ağrısına 4 öneri', alt: 'Küçük alışkanlıklar', maddeler: ['Her 30 dakikada kalkın', 'Ekranı göz hizasına getirin', 'Dizden bükülerek kaldırın', 'Günde 10 dakika esneyin'] }], ['kampanya', { baslik: 'Aralık ayına özel değerlendirme', alt: 'Postür analizi ve kişisel plan', vurgu: '%20 İNDİRİM', cta: 'WhatsApp’tan yazın' }], ['istatistik', { baslik: 'Bel ağrısı yaşayan yetişkin', vurgu: '%80', alt: 'Hayatın bir döneminde' }]])
      await T('Tasarım', `${k} şablonu ≥ 90 puan`, async () => (await U.audit(U.TPL[k](d, 1080, 1080, b), 1080, 1080)).score >= 90);
    await T('Tasarım', 'karusel 6 slayt ≥ 90 puan', async () => { const S = K.build({ baslik: 'Diz sağlığı için 4 adım', alt: 'Basit ve etkili', maddeler: [{ baslik: 'Kilo kontrolü', aciklama: 'Her kilo dize dört kat yük demektir.' }, { baslik: 'Ön uyluk güçlendirme', aciklama: 'Diz eklemini destekler.' }, { baslik: 'Doğru ayakkabı', aciklama: 'Darbeyi emer.' }, { baslik: 'Düzenli yürüyüş', aciklama: 'Kıkırdağı besler.' }] }, b); if (S.length !== 6) return false; for (const s of S) if ((await U.audit(s, 1080, 1350)).score < 90) return false; return true; });
    await T('Tasarım', 'kat planı çizilir', () => { const p = Mi.plan({ W: 14, D: 10, rooms: [['Bekleme', 20], ['Tedavi', 12], ['Tedavi', 12], ['Egzersiz salonu', 30], ['WC', 5]], title: 'Test' }); return has(p.svg, 'KORİDOR') && p.R.length === 5; });
    await T('Tasarım', 'renk paleti + kontrast', () => Mi.palette('#0e7c86').brandSet.length === 4);
    await T('Tasarım', 'veri grafiği + eğilim', () => has(Mi.chart([['Oca', 10], ['Şub', 12], ['Mar', 15]], { title: 't' }).svg, 'eğilim'));
    await T('Tasarım', 'tasarım eleştirmeni taşmayı düzeltir', async () => { const r = await U.audit('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="1080" height="1080"><rect width="1080" height="1080" fill="#0b2530"/><text x="60" y="300" font-size="140" fill="#fff">Bu başlık kesinlikle taşacak kadar uzun</text></svg>', 1080, 1080); return r.fixed.length > 0 && !r.issues.some(i => i.k === 'taşma'); });
    // HAFIZA
    await T('Hafıza', 'ilgili anı seçimi (100 → ≤60, sabitlenen önde)', () => { const arr = Array.from({ length: 100 }, (_, i) => ({ id: 'x' + i, kind: 'memory', text: 'deneme kaydı ' + i, created: Date.now() - i * 1e6 })); arr.push({ id: 'pin', kind: 'memory', text: 'sabit bilgi', pin: true, created: 0 }); const old = window.jarvisCurText; window.jarvisCurText = 'alakasız'; const s = window.jarvisMemSelect(arr); window.jarvisCurText = old; return s.length <= 60 && s[0].id === 'pin'; });
    // OTONOMİ
    await T('Otonomi', 'güvenlik sözleşmesi yazma aracını engeller', async () => { let ran = false; TOOLS.__oztest_yaz = { d: '', run: () => { ran = true; return 'yazdı'; } }; WRITE_TOOLS.add('__oztest_yaz'); Z.setAuto(true); let r; try { r = await window.jarvisRunTools(['__oztest_yaz|x'], { say: () => {}, zihinAuto: true }); } finally { Z.setAuto(false); delete TOOLS.__oztest_yaz; WRITE_TOOLS.delete('__oztest_yaz'); } return !ran && has(r.text, 'ENGELLENDİ'); });
    await T('Otonomi', 'normal modda araçlar çalışır', async () => has((await window.jarvisRunTools(['hesapla|2+3'], { ozTest:true, say: () => {} })).text, '= 5'));
    await T('Otonomi', 'karar motoru seçim yapar', () => { const m = Z.choose(); return m === null || !!m.id; });
    await T('Otonomi', 'amaç ölçümü “ayda 150 bin ciro”', () => { const g = I.parseGoal('ayda 150 bin ciro'); return g && g.metric === 'gelir' && g.target === 150000 && g.per === 'ay'; });
    await T('Otonomi', 'amaç ölçümü “haftada 60 seans”', () => { const g = I.parseGoal('haftada 60 seans'); return g && g.metric === 'seans' && g.target === 60 && g.per === 'hafta'; });
    const ms = Math.round(performance.now() - t0), fail = R.filter(r => !r.ok);
    store.set('oztest.last', { t: Date.now(), n: R.length, fail: fail.length, ms });
    return { R, fail, ms };
  }
  const text = ({ R, fail, ms }) => { const by = {}; R.forEach(r => { (by[r.grp] ||= [0, 0]); by[r.grp][0]++; if (r.ok) by[r.grp][1]++; }); return `${fail.length ? '⚠' : '✅'} SATÜRN ÖZ-TEST: ${R.length - fail.length}/${R.length} geçti (${ms} ms)\n` + Object.entries(by).map(([g, [n, ok]]) => `${ok === n ? '✓' : '✗'} ${g}: ${ok}/${n}`).join(' · ') + (fail.length ? '\n\nBAŞARISIZ:\n' + fail.map(f => `• ${f.grp} — ${f.name}${f.err ? ': ' + f.err : ''}`).join('\n') : '\nTüm bilim, tasarım, hafıza ve otonomi bileşenleri bilinen cevaplarla doğrulandı.'); };
  // günde bir kez sessiz test
  setTimeout(async () => { const L = store.get('oztest.last'); if (L && Date.now() - L.t < 20 * 3600000) return; try { const r = await run(); if (r.fail.length) note(text(r)); } catch {} }, 45000);
  TOOLS.oz_test = { d: 'oz_test — Satürn’ün kendi kendini sınaması: ~50 bilinen cevaplı kontrol (bilim, tasarım, hafıza, otonomi, altyapı)', run: async () => text(await run()) };
  const _lc = localCommand;
  localCommand = t0 => { const f = fold(String(t0 || '')).replace(/[?!.]+$/, '').trim(); if (/^(sistem testi|oz test|oztest|kendini test et|tum sistemi test et|calisiyor musun)$/.test(f)) { run().then(r => bubble('ai', text(r))).catch(e => note(e.message)); return '🧪 Kendimi sınıyorum…'; } return _lc(t0); };
  window.jarvisOzTest = { run, text };
})();
