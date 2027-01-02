// CI (55.6.0): sesli cevapta konu şekli + büyük rakam + kelime altyazısı. Gerçek ses yolundan (voiceSession.read) geçer. Dış ağ yok.
const { open } = require('./ortak.cjs');
let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + ' · ' + JSON.stringify(x).slice(0, 260)); };
const SES = () => { const kur = () => { const sp = window.speechSynthesis; if (!sp) return; sp.cancel = () => {}; sp.speak = u => { const s = Math.max(1200, u.text.length * 55); setTimeout(() => { u.onstart?.({}); let t0 = Date.now(); const L = [...u.text.matchAll(/\S+/g)], iv = setInterval(() => { const o = (Date.now() - t0) / s, m = L[Math.min(L.length - 1, Math.floor(o * L.length))]; if (window.__sinir !== false) u.onboundary?.({ name: 'word', charIndex: m.index }); if (m[0] !== window.__soylenen) { window.__onceki = window.__soylenen; window.__soylenen = m[0]; } }, 60); setTimeout(() => { clearInterval(iv); u.onend?.({}); }, s); }, 20); }; }; kur(); };
(async () => {
  for (const [ad, vp, sade] of [['telefon', { width: 390, height: 844 }, true], ['telefon tam', { width: 390, height: 844 }, false], ['bilgisayar', { width: 1280, height: 800 }, false]]) {
    const H = await open({ viewport: vp, extra: { 'set.autoListen': '0', 'set.speakOn': '1' } }); await H.p.waitForTimeout(3500); await H.p.evaluate(SES);
    if (!(await H.p.evaluate(() => !!window.jarvisSekil))) { ok('modül yüklü', false); await H.b.close(); continue; }
    const R = await H.p.evaluate(async sade => {
      const bek = z => new Promise(r => setTimeout(r, z)), o = {}; document.body.classList.toggle('sade', sade); const D = () => jarvisSekil.durum(), d = new Date(), ay = k => { const x = new Date(d.getFullYear(), d.getMonth() - k, 3); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-03`; };
      store.set('ledger', [5, 4, 3, 2, 1, 0].map((k, i) => ({ d: ay(k), type: 'gelir', amt: 10000 + i * 7000 })));
      window.dispatchEvent(new CustomEvent('jarvis-speech', { detail: 'Dolar 41 lira.' })); o.aninda = D().sahne; jarvisSekil.kapat(); await bek(600);
      const oku = async (t, z = 900) => { voiceSession.read(t); await bek(z); return D(); };
      o.kasa = await oku('Bu ay toplam gelir 45.000 lira oldu, geçen aydan yüzde 18 fazla.', 500); let es = 0, say = 0; for (let i = 0; i < 14; i++) { await bek(150); const x = D(); if (x.simdi) { say++; if (x.simdi === window.__soylenen || x.simdi === window.__onceki) es++; /* yavaş CI: bir kare gecikme serbest */ } } o.es = [es, say]; o.rakam = D().rakam; 
      const kt = document.querySelector('#sekil .yazi').getBoundingClientRect(), k = D().kutu; o.yer = { alt: kt.bottom, ust: kt.top, sol: kt.left, sag: kt.right, sekilAlt: k.my + k.R * 1.05, sekilUst: k.my - k.R * 1.05, W: innerWidth, H: innerHeight, comp: document.getElementById('composer').getBoundingClientRect().top };
      const cv = document.querySelector('#sekil canvas'), px = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let dolu = 0; for (let i = 3; i < px.length; i += 4 * 7) if (px[i] > 60) dolu++; o.dolu = dolu; { const pr = getComputedStyle(document.querySelector('#sekil .perde')); o.perde = /gradient/.test(pr.backgroundImage) && +pr.opacity > 0.9; } o.tikla = getComputedStyle(document.getElementById('sekil')).pointerEvents;
      voiceSession.stop(); o.anindaDur = D(); o.anindaGor = getComputedStyle(document.getElementById('sekil')).visibility; await bek(2600); o.son = D(); o.gorunur = getComputedStyle(document.getElementById('sekil')).visibility;
      return o;
    }, sade);
    ok(`${ad}: şekil ses başlar başlamaz kurulur (kare beklemez)`, R.aninda === 'para', R.aninda);
    ok(`${ad}: gelir cümlesi kasa sütunlarına döner`, R.kasa.sahne === 'kasa', R.kasa); ok(`${ad}: sütunlar gerçek kayıttan`, JSON.stringify(R.kasa.gercek) === '[10000,17000,24000,31000,38000,45000]', R.kasa.gercek);
    ok(`${ad}: rakam söylenince büyük çıkar`, /45\.000 ₺|%18/.test(R.rakam), R.rakam); ok(`${ad}: parlayan kelime söylenen kelimedir`, R.es[1] >= 8 && R.es[0] / R.es[1] >= 0.75, R.es);
    ok(`${ad}: şekil çizildi, yazıyla çakışmaz, ekrandan taşmaz`, R.dolu > 150 && R.yer.sekilAlt < R.yer.ust + 4 && R.yer.sekilUst > 40 && R.yer.sol >= 0 && R.yer.sag <= R.yer.W && R.yer.alt <= R.yer.H, [R.dolu, R.yer]);
    ok(`${ad}: arkası karartılır (parlak yıldızda okunur)`, R.perde === true, R.perde);
    ok(`${ad}: dokunuşu engellemez`, R.tikla === 'none'); ok(`${ad}: durdur komutu bir sonraki kareyi beklemez`, !R.anindaDur.acik && !R.anindaDur.calisiyor && !R.anindaDur.soz && R.anindaGor === 'hidden', R.anindaDur); ok(`${ad}: susunca kaybolur, döngü durur`, !R.son.acik && !R.son.calisiyor && R.gorunur === 'hidden', R.son);
    if (sade) {
      const Q = await H.p.evaluate(async () => { const o = {}, bek = z => new Promise(r => setTimeout(r, z)), k = t => { const x = jarvisSekil.konu(t); return x ? x.ad + (x.bolge ? ':' + x.bolge : '') + (x.simge || '') + (x.yer?.length ? ':' + x.yer[0] : '') : ''; };
        o.k = Object.fromEntries(['Cizre’de hava şu an 12 derece.', 'Van’da 4,2 büyüklüğünde deprem oldu.', 'Bel ağrısı için şu egzersizleri yap.', 'Omuz ekleminde sıkışma sendromu olabilir.', 'Dolar 41 lira.', 'Bitcoin yükseldi.', 'Alarm kuruldu.', 'Merhaba Beyhan, nasılsın?', 'Aklıma bir şey gelirse söylerim.', 'Belki yarın yaparız.', 'Giderek iyileşiyor.', 'Kaset çalmaya başladı.', 'Denizler tuzludur çünkü ırmaklar mineral taşır.', 'Masanın altında duruyor.', 'Gram altın 5.900 lira.', 'Ağrı gelir geçer.', 'Kasap yarın açık.', 'Yarın 3 hasta gelir.', 'İnmeden önce haber ver.', 'İnme sonrası rehabilitasyon uzun sürer.', 'Fırını 180 derece ısıt.', 'Dizini 30 derece bük.', 'Şırnak’ta 14 derece.'].map(t => [t, k(t)]));
        o.r = ['Gelir 45.300 lira', 'yüzde 12 arttı', '12 derece', 'büyüklüğü 4,2 olan', '3 hasta var', 'Saat 14.30', '2026 yılında', 'Sıcaklık eksi 5 derece', '-3 derece'].map(t => jarvisSekil.rakamlar(t)[0]?.v || '');
        window.dispatchEvent(new CustomEvent('jarvis-speech', { detail: 'Gelirin 5.000 lira, giderin 2.000 lira oldu.' })); setPhase('speaking', ''); await bek(1100); o.iki1 = jarvisSekil.durum(); await bek(1900); o.iki2 = jarvisSekil.durum(); setPhase('idle', ''); await bek(1900);
        store.set('ledger', []); voiceSession.read('Bu ay gelir kaydı yok.'); await bek(700); o.bosKasa = jarvisSekil.durum(); voiceSession.stop(); await bek(1900);
        voiceSession.read('Denizler tuzludur, çünkü ırmaklar mineral taşır.'); await bek(700); o.duz = jarvisSekil.durum(); voiceSession.stop(); await bek(1900);
        // Yavaş kare hızına bağlı temizlemeyi beklemeden yeni bir okuma başlat.
        voiceSession.read('Bu ay gelir kaydı yok.'); await bek(650); o.onceki = jarvisSekil.durum();
        voiceSession.read('Denizler tuzludur, çünkü ırmaklar mineral taşır.'); await bek(650);
        o.yeni = jarvisSekil.durum(); voiceSession.stop(); await bek(1900);
        /* sahneler arası geçiş (brifing) */ voiceSession.read('Cizre’de hava 12 derece.'); await bek(700); o.a = jarvisSekil.durum().sahne; window.dispatchEvent(new CustomEvent('jarvis-speech', { detail: 'Bel ağrısı için egzersiz vakti.' })); await bek(500); o.b = jarvisSekil.durum().sahne; voiceSession.stop(); await bek(1900);
        window.__sinir = false; voiceSession.read('Kelime sınırı bildirmeyen seste de altyazı akmaya devam eder.'); await bek(600); const i1 = jarvisSekil.durum().simdi; await bek(900); o.sinirsiz = [i1, jarvisSekil.durum().simdi]; voiceSession.stop(); await bek(1900);
        const L = q => { const c = jarvisYerelCoz(q).local; return String(c?.text || c || ''); }; o.kapa = L('Satürn, konu şekillerini kapat') + L('konuşma altyazısını kapat'); voiceSession.read('Cizre’de hava 12 derece.'); await bek(700); o.kapali = jarvisSekil.durum(); voiceSession.stop(); await bek(300); o.ac = L('konu şekillerini aç') + L('konuşma altyazısını aç'); return o; });
      const B = ['dunya:cizre', 'dunya:van', 'insan:bel', 'insan:omuz', 'para$', 'para₿', 'saat', '', '', '', '', '', '', '', 'paraAu', '', '', '', '', 'insan', '', '', 'dunya:sirnak']; Object.entries(Q.k).forEach(([t, v], i) => ok(`konu “${t}” → ${B[i] || 'şekil yok'}`, v === B[i], v));
      ok('rakam yalnız birimli sayıdan', JSON.stringify(Q.r) === JSON.stringify(['45.300 ₺', '%12', '12°', '4,2', '3 hasta', '', '', '−5°', '−3°']), Q.r); ok('gelir ve gider rakamı kendi başlığında', /^GELİR/.test(Q.iki1.bas) && !/2\.000/.test(Q.iki1.rakam) && /^GİDER|^KASA/.test(Q.iki2.bas) && /2\.000/.test(Q.iki2.rakam), [Q.iki1.bas, Q.iki1.rakam, Q.iki2.bas, Q.iki2.rakam]); ok('kayıt yokken uydurma sütun çizilmez', Q.bosKasa.sahne === 'para' && !Q.bosKasa.gercek, Q.bosKasa);
      ok('yeni okuma eski kasa şeklini, başlığı ve rakamı devralmaz', Q.onceki.sahne==='para' && Q.yeni.acik && !Q.yeni.sahne && !Q.yeni.bas && !Q.yeni.rakam && /Denizler/.test(Q.yeni.soz), [Q.onceki.sahne,Q.yeni]);
      ok('konusuz cevapta yalnız altyazı', Q.duz.acik && !Q.duz.sahne && /Denizler/.test(Q.duz.soz), Q.duz); ok('konu değişince şekil değişir', Q.a === 'dunya' && Q.b === 'insan', [Q.a, Q.b]); ok('sınır bildirmeyen seste altyazı ilerler', Q.sinirsiz[0] && Q.sinirsiz[1] && Q.sinirsiz[0] !== Q.sinirsiz[1], Q.sinirsiz);
      ok('kapatma komutları çalışır', /kapalı/.test(Q.kapa) && !Q.kapali.acik && /açık/.test(Q.ac), [Q.kapa, Q.kapali.acik, Q.ac]);
    }
    await H.b.close();
  }
  process.exit(F ? 1 : 0);
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
