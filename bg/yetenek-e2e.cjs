// CI (55.9.5): “YAPAMIYORUM” DENETİMİ. 2.661 komut gerçek internetle ölçülünce çıkan boşluklar: yanıltıcı “ekranı yok” sözü, küçük nota düşüp sesle OKUNMAYAN sonuçlar, bulunamayan fiyatlar, yanlış grafiğe giden sözler, öz-testin yalancı saldırı uyarısı, sayfa kaydırma. Dış ağ TAKLİT; gerçek cihaz kanıtı değildir.
const { open } = require('./ortak.cjs'); let F = 0; const ok = (n, c, x = '') => { if (!c) F++; console.log((c ? 'PASS ' : 'FAIL ') + n + (c ? '' : ' → ' + JSON.stringify(x ?? null).slice(0, 500))); };
const j = (o, status = 200) => ({ status, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: JSON.stringify(o) });
let EM = 'var';
(async () => {
  const H = await open({ reply: () => 'YAPAYZEKA', extra: { 'set.autoListen': '0', 'set.speakOn': '1', 'set.voice': 'device', ledger: [{ d: '2026-10-05', type: 'gelir', amt: 900 }, { d: '2026-11-05', type: 'gelir', amt: 700 }, { d: '2026-12-05', type: 'gelir', amt: 750 }] }, setup: async c => {
    await c.route(/er-api|frankfurter/, r => r.fulfill(j({ result: 'success', base: 'USD', base_code: 'USD', rates: { TRY: 51.56, EUR: 0.85, GBP: 0.75, CHF: 0.8 } })));
    await c.route(/earthquake\.usgs/, r => r.fulfill(j({ features: [] })));
    await c.route(/seismicportal/, r => EM === 'var' ? r.fulfill(j({ features: [{ properties: { mag: 4.1, flynn_region: 'EASTERN TURKEY', time: new Date(Date.now() - 36e5).toISOString(), depth: 7, lat: 38.9, lon: 43.8 } }] })) : EM === 'bos' ? r.fulfill(j({ features: [] })) : r.fulfill(j({}, 503)));
    await c.route(/binance/, r => /USDTTRY/.test(r.request().url()) ? r.fulfill(j({ symbol: 'USDTTRY', lastPrice: '51.56', priceChangePercent: '-0.04', quoteVolume: '1000000' })) : r.fulfill(j({ code: -1121 }, 400)));
    await c.route(/api\.adsb\.lol/, r => r.abort()); await c.route(/r\.jina\.ai/, r => /adsb/.test(r.request().url()) ? r.fulfill(j({ now: Date.now(), ac: [{ hex: 'a1', flight: 'THY168', t: 'A359', lat: 37.4, lon: 42.2, alt_baro: 37000, gs: 500, track: 90 }] })) : r.fulfill(j({}, 401))); } });
  const p = H.p; await p.waitForTimeout(2500);
  await p.evaluate(() => { window.open = () => null; window.__S = []; addEventListener('jarvis-speech', e => __S.push(String(e.detail))); const s = window.speechSynthesis; if (s) s.speak = u => { setTimeout(() => { u.onstart?.({}); setTimeout(() => u.onend?.({}), 200); }, 20); }; });
  const yer = q => p.evaluate(async q => { let c = jarvisYerelCoz(q).local; if (c?.then) c = await c; return c == null ? null : String(c.text || c); }, q);
  const son = (q, ms = 2500) => p.evaluate(async ([q, ms]) => { const f = document.getElementById('feed'), n = f.children.length; let c = jarvisYerelCoz(q).local; await new Promise(r => setTimeout(r, ms)); return [c, ...[...f.children].slice(n).map(b => b.textContent)].join(' | '); }, [q, ms]);
  const sor = (q, ms = 4000) => p.evaluate(async ([q, ms]) => { __S.length = 0; typedTurn(q, true).catch(() => {}); await new Promise(r => setTimeout(r, ms)); return __S.slice(); }, [q, ms]);

  for (const q of ['usdt kaç', 'tether fiyatı', 'usdtry', 'tether kaç tl']) { const r = await son(q); ok(`“${q}” fiyatı söyler`, /51,56/.test(r) && !/bulunamadı|alınamadı/.test(r), r); }
  { const r = await p.evaluate(async () => { const f = document.getElementById('feed'), n = f.children.length; jarvisYerelCoz('tether'); await new Promise(r => setTimeout(r, 2500)); return [...f.children].slice(n).filter(b => /51,56/.test(b.textContent)).length; }); ok('tek kelimelik fiyat BİR kez söylenir (komut iki kez çalışmaz)', r === 1, r); }
  { let r = await son('deprem oldu mu', 3000); ok('deprem: USGS boşken Avrupa kataloğundaki deprem söylenir', /M4[.,]1 · Doğu Türkiye/.test(r) && !/deprem yok/.test(r), r); EM = 'bos'; r = await son('deprem oldu mu', 3000); ok('deprem: iki kaynak da boşsa “yok” + kaynak adı', /deprem yok \(USGS ve EMSC/.test(r), r); EM = 'ariza'; r = await son('deprem oldu mu', 3000); ok('deprem: kaynağın biri susarsa açıkça söylenir', /EMSC yanıt vermedi/.test(r), r); }
  ok('“kasa grafiği” kendi kasanın grafiğidir', !/Geçmiş verisi|Yeterli veri yok/.test(await son('kasa grafiği', 1500)), await yer('kasa grafiği'));
  ok('“BTC geçmişi” yine fiyat grafiğidir', /Geçmiş verisini/.test(await yer('BTC geçmişi')));
  { const r = await son('kahin karnesi', 2500); ok('“kahin karnesi” karnedir, para birimi değil', !/KARNES[Iİ]:|320 günlük/.test(r) && /karne|sicil|tahmin/i.test(r), r); }
  { const r = await son('uçuşlar', 3500); ok('uçuşlar: doğrudan kaynak kapalıysa geçitten gelir', /1 uçak/.test(r) && !/CORS/.test(r), r); }

  ok('“tasarımı kontrol et”: sonuç söylenir', /Henüz tasarım yok/.test(await son('tasarımı kontrol et', 1200))); ok('“gelen mesajlar”: ne eksik, ne yapılır belli', /kurulu değil.*WhatsApp’ı aç/.test(await son('gelen mesajlar', 1500)));
  for (const q of ['kamerayı kapat', 'dikteyi kapat', 'el takibini kapat', 'tam ekran yap', 'yakınlaştır', 'bölge raporu', 'has altın']) { const r = await yer(q); ok(`“${q}”: iç ad yok, ne yapılacağı belli`, r && !/kayıtlı bir|çalıştıracak açık/.test(r), r); }
  ok('“kamerayı kapat”: zaten kapalı', /kapalı/.test(await yer('kamerayı kapat')));
  { const r = await p.evaluate(async () => { const f = document.getElementById('feed'); for (let i = 0; i < 40; i++) bubble('ai', 'satır ' + i + '\nuzun metin'); await new Promise(r => setTimeout(r, 300)); jarvisYerelCoz('sohbet geçmişi'); await new Promise(r => setTimeout(r, 900)); const y = () => Math.round(f.lastElementChild.getBoundingClientRect().top), a = y(); const c = jarvisYerelCoz('yukarı kaydır').local; await new Promise(r => setTimeout(r, 900)); const b = y(); jarvisYerelCoz('en üste çık'); await new Promise(r => setTimeout(r, 900)); const d = y(); jarvisYerelCoz('aşağı kaydır'); await new Promise(r => setTimeout(r, 900)); return { c, a, b, d, e: y() }; }); ok('“yukarı/aşağı kaydır”, “en üste çık” sohbeti kaydırır (kayıt sözle açılır)', r.b > r.a && r.d > r.b && r.e < r.d, r); }

  await p.evaluate(() => document.getElementById('drawer').classList.remove('open'));
  for (const q of ['gelir', 'gider']) { const r = await yer(q); ok(`“${q}” tek başına: bu ayın toplamı`, r && /TL/.test(r), r); }
  { const r = await sor('bugün ne yapmalıyım', 6000); ok('sesli: küçük nota düşen sonuç da okunur', r.some(x => /öneri|yolunda/i.test(x)), r); }
  { const r = await sor('usdt kaç', 4000); ok('sesli: fiyat okunur', r.filter(x => /51,56|51 virgül|51\.56/.test(x)).length === 1, r); }
  { const r = await p.evaluate(async () => { __S.length = 0; typedTurn('bugün ne yapmalıyım', true).catch(() => {}); await new Promise(r => setTimeout(r, 30)); note('📊 Haftalık nicel seçim (otomatik)'); await new Promise(r => setTimeout(r, 5000)); return __S.slice(); }); ok('araya giren otomatik not okunmaz', !r.some(x => /nicel/.test(x)), r); }

  { const r = await p.evaluate(async () => { store.set('bagisiklik.olay', []); await jarvisBagisiklik?.test?.(); jarvisYerelCoz('güvenlik testi'); await new Promise(r => setTimeout(r, 9000)); const f = document.getElementById('feed'), n = f.children.length; jarvisYerelCoz('güvenlik taraması'); await new Promise(r => setTimeout(r, 5000)); return [...f.children].slice(n).map(b => b.textContent).join(' | '); }); ok('güvenlik öz-testi yalancı saldırı uyarısı bırakmaz', /GÜVENLİK TARAMASI/.test(r) && !/evil-exfil|sızdırma girişimi ENGELLENDİ/.test(r), r); }

  { const r = await p.evaluate(() => { jarvisYerelCoz('misafir modunu aç'); const c = jarvisYerelCoz('yedek al').local; const k = jarvisYerelCoz('misafir modunu kapat').local; return [String(c), String(k), jarvisUltra.guest()]; }); ok('misafir modunda engel açıkça söylenir', /misafir modu/i.test(r[0]) && !/ekranı yok/.test(r[0]), r); }
  ok('sayfa hatası yok', !H.errs.filter(e => !/network|fetch/i.test(e)).length, H.errs.slice(0, 3)); console.log(F ? F + ' HATA' : 'TÜMÜ GEÇTİ'); process.exit(F ? 1 : 0);
})();
