// SATÜRN — TAM SİSTEM TARAMASI, GERÇEK İNTERNETLE (yayındaki site). Hem masaüstü hem iPhone görünümünde:
// 1) sayfa/konsol hataları  2) iç test paketlerinin hepsi (derin tarama)  3) bekçi: bütün veri kaynakları gerçek istekle
// 4) salt-okur araçlar tek tek gerçek veriyle  5) gündelik cümleler (yerel komut → cevap balonu hata içeriyor mu)
// Hiçbir mesaj gönderilmez, hiçbir kişisel veri kullanılmaz; Gemini anahtarı yoksa yapay zekâ gerektirenler atlanır.
const { chromium } = require('playwright');
const URL0 = process.env.SATURN_URL || 'https://beyhanerden64-rgb.github.io/jarvis/';
const KEY = process.env.GEMINI_KEY || '';
const UA = {
  PC: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
  TEL: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
};
const TOOLS = ['hava_tahmini|Cizre|bugün', 'hava_tahmini|İstanbul|yarın', 'namaz|Cizre', 'deprem|3', 'fiyat|BTC', 'fiyat|ETH', 'fiyat|dolar', 'fiyat|euro', 'fiyat|gram altın', 'fiyat|çeyrek altın',
  'fiyat|BIST 100', 'fiyat|THYAO', 'borsa_tara|bist|yukselen', 'borsa_tara|abd|yukselen', 'haber|son', 'haber|ekonomi', 'gundem_brifing|', 'pubmed|low back pain exercise', 'europepmc|knee osteoarthritis',
  'vikipedi|Cizre', 'birim|1|inç|cm', 'hesapla|2^10', 'youtube|durum', 'instagram|durum', 'ag_testi', 'konum', 'egzersiz_kutuphanesi|bel|orta', 'olcek|vki|80 175', 'kasa_ozet|', 'randevular|bugün',
  'portfoy|durum', 'doviz|USD', 'kripto|BTC', 'ilac_bilgi|ibuprofen', 'klinik_calisma|stroke rehabilitation', 'ansiklopedi|menisküs', 'link_kontrol|https://www.google.com'];
const SAY = ['saat kaç', 'hava nasıl', 'yarın Cizre’de hava nasıl', 'akşam ezanı ne zaman', 'iftara ne kadar var', 'deprem var mı', 'dolar kaç', 'euro ne kadar', 'gram altın kaç lira', 'çeyrek altın ne kadar',
  'bitcoin ne kadar', 'solana kaç dolar', 'borsa nasıl', 'nasdaq nasıl', 'haberler', 'gündemde ne var', 'ekonomi haberleri', 'kripto piyasası nasıl', '100 dolar kaç tl', '70 kg kaç pound',
  'Tarkan çal', 'youtube aç', 'youtube kapat', 'kanalımın istatistikleri', 'instagram hesabım nasıl', 'internet hızım', 'neredeyim', 'kasa raporu', 'görevlerim', 'notlarım', 'hatırlatmalarımı göster',
  'bel ağrısı egzersiz programı', 'vki hesapla 80 kilo 175 boy', 'bitcoin yükselecek mi', 'portföyüm', 'piyasalar nasıl', 'yardım', 'sistemi tara'];
const BAD = /⚠|BAŞARISIZ|başarısız|yanıt vermedi|alınamadı|bulunamadı|hata|HATA|çalışmadı|undefined|NaN|\[object Object\]|null\b/;
let F = 0, N = 0; const out = [];
const ok = (n, c, x = '') => { N++; if (!c) F++; const l = (c ? 'PASS ' : 'FAIL ') + n + (x ? ' · ' + String(x).replace(/AIza[\w-]{20,}/g, '«anahtar»').replace(/\s+/g, ' ').slice(0, 300) : ''); console.log(l); out.push(l); };
(async () => {
  const b = await chromium.launch({ args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  for (const [tag, ua] of Object.entries(UA)) {
    console.log(`\n=========== ${tag} ===========`);
    const ctx = await b.newContext({ userAgent: ua, permissions: ['microphone', 'camera', 'geolocation'], geolocation: { latitude: 37.33, longitude: 42.19 }, viewport: tag === 'TEL' ? { width: 390, height: 844 } : { width: 1280, height: 860 }, isMobile: tag === 'TEL', hasTouch: tag === 'TEL' });
    await ctx.addInitScript(k => { try { if (localStorage.getItem('jarvisapp.set.karsilamaAcilis') === null) localStorage.setItem('jarvisapp.set.karsilamaAcilis', '"0"'); } catch {} try { if (k) localStorage.setItem('jarvisapp.key', JSON.stringify(k)); localStorage.setItem('jarvisapp.sade.on', 'false'); } catch {} window.alert = () => {}; window.confirm = () => true; }, KEY);
    const p = await ctx.newPage(); const errs = [], cons = [];
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') cons.push(((m.location() || {}).url || '').split('?')[0].slice(0, 90) + ' :: ' + m.text().slice(0, 140)); });
    await p.goto(URL0 + '?t=' + Date.now(), { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.waitForTimeout(9000);
    console.log('SÜRÜM', await p.evaluate(() => document.querySelector('script[src*="app.js"]')?.src.match(/v=([\d.]+)/)?.[1]));
    ok(`${tag} açılışta sayfa hatası yok`, errs.length === 0, errs.slice(0, 4).join(' | '));
    /* 2 derin tarama */
    const D = await p.evaluate(async () => { try { const r = await window.jarvisTarama.fullScan(); return { real: r.real, env: r.env, text: r.text.split('\n')[0], mods: r.safe.mods, route: r.safe.route }; } catch (e) { return { err: e.message }; } });
    if (D.err) ok(`${tag} derin tarama çalıştı`, false, D.err);
    else { ok(`${tag} derin tarama: ${D.text}`, !D.real.length && !D.env.length, [...D.real, ...D.env].slice(0, 12).join(' | ')); for (const x of [...D.real, ...D.env]) ok(`${tag} paket`, false, x); ok(`${tag} modüller yüklü`, !D.mods.length, D.mods.join(', ')); ok(`${tag} komut yönlendirme`, !D.route.length, D.route.join(' | ')); }
    /* 3 bekçi: veri kaynakları */
    const G = await p.evaluate(async () => { try { return await TOOLS.sistem_tarama.run(); } catch (e) { return 'HATA ' + e.message; } });
    const dead = String(G).split('\n').filter(l => /✗/.test(l)); ok(`${tag} bekçi veri kaynakları`, !dead.length, dead.slice(0, 15).join(' | ') || String(G).split('\n')[0]);
    for (const d of dead) ok(`${tag} kaynak`, false, d);
    /* 4 araçlar */
    if (tag === 'PC') for (const spec of TOOLS) {
      const r = await p.evaluate(async s => { const t0 = Date.now(); try { const x = await Promise.race([window.jarvisRunTools([s], { say: false }), new Promise(r => setTimeout(() => r({ text: 'ZAMAN AŞIMI 45 sn' }), 45000))]); return { t: String(x?.text || ''), ms: Date.now() - t0 }; } catch (e) { return { t: 'HATA ' + e.message, ms: Date.now() - t0 }; } }, spec);
      ok(`araç ${spec}`, !/BAŞARISIZ|ZAMAN AŞIMI|^HATA|bilinmeyen araç/i.test(r.t) && r.t.length > 15, `${r.ms} ms · ${r.t.slice(0, 220)}`);
    }
    /* 5 gündelik cümleler */
    for (const q of SAY) {
      const r = await p.evaluate(async q => {
        document.querySelectorAll('.mw .x').forEach(b => b.click()); $('drawer')?.classList.remove('open');
        const feed = document.querySelector('#feed'), n0 = feed.children.length; let ai = 0; const of = window.fetch;
        window.fetch = function (u) { if (/generativelanguage|\/api\/chat/.test(String(u?.url || u)) && !/embed|models\?/.test(String(u?.url || u))) ai++; return of.apply(this, arguments); };
        try { await Promise.race([typedTurn(q, false), new Promise(r => setTimeout(r, 25000))]); } catch (e) { window.fetch = of; return { t: 'HATA ' + e.message, ai }; }
        await new Promise(r => setTimeout(r, 7000)); window.fetch = of;
        const t = [...feed.children].slice(n0).filter(e => !e.classList.contains('me')).map(e => (e.querySelector('span:not(.who)') || e).innerText).join(' ¦ ');
        return { t, ai };
      }, q);
      const tt = r.t.replace(/hatırlat\w*/gi, '').replace(/⚠️ Olasılığa dayalı görünümdür[^¦]*/g, '').replace(/⚠ Oynatma doğrulanamadı[^¦]*/g, '');
      const bad = !r.t || BAD.test(tt) && !/sorun yok|SORUN YOK|bağlı değil \(Bağlantı|EGZERSİZ PROGRAMI|GÜNDEM BAŞLIKLARI/.test(tt);
      ok(`${tag} “${q}”${r.ai ? ' [AI]' : ''}`, !bad, r.t.slice(0, 240));
    }
    const C = {}; for (const c of cons) C[c] = (C[c] || 0) + 1;
    console.log(`--- ${tag} konsol hataları (${cons.length}) ---`); for (const [k, n] of Object.entries(C).sort((a, b) => b[1] - a[1]).slice(0, 30)) console.log(`${n}× ${k}`);
    ok(`${tag} çalışma sırasında sayfa hatası yok`, errs.length === 0, errs.slice(0, 6).join(' | '));
    await ctx.close();
  }
  console.log('\nÖZET — BAŞARISIZLAR:'); out.filter(l => l.startsWith('FAIL')).forEach(l => console.log(l));
  console.log('SONUÇ', `${N - F}/${N}`); await b.close(); process.exit(F ? 1 : 0); /* bakım: başarısız test CI'ı yeşil geçirmez */
})().catch(e => { console.log('ÇÖKTÜ', e.message); process.exit(1); });
