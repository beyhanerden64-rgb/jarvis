'use strict';
/* SATÜRN 52.54 — OTONOMİ ÇEKİRDEĞİ (yeni Jarvis değil: var olan araç, komut ve modüllerin üstünde tek döngü)
 *  1 YETENEK SİCİLİ: gerçek koddan çıkarılır — araçlar (TOOLS), komut kataloğu (jarvisKomutlar.KAT), modüller (jarvisTarama.MODS), beyin sağlayıcıları.
 *    Her yetenek: ne işe yarar · hangi cihaz · gerekli izin · risk sınıfı · yedek · son başarılı deneme. Üç AYRI durum:
 *    MEVCUT (kod yüklü) · KULLANILABİLİR (bu cihazda izin/anahtar/ağ var) · DOĞRULANDI (gerçek sonuç denetlendi, zamanı ve kanıtı ile).
 *    Bağlam: amaç hangi veri alanına (klinik/hasta, kasa, konum…) değiyorsa yalnız o açılır; ilgisiz özel veriye dokunulmaz.
 *  2 GÖREV DÖNGÜSÜ: amacı anla → uygun yeteneği seç → uygula → SONUCU DOĞRULA → olmazsa sıradaki aday / yedek.
 *    Her adım kalıcı yazılır (yeniden açılışta hatırlanır), aynı iş iki kez yapılmaz, süre / deneme / harcama sınırı vardır.
 *    Okuma ve geri alınabilir işler beklemeden yapılır; para, yayın, dışarıya mesaj/arama, yetki, canlı sistem → ONAY.
 *  3 HATA: geçici ağ → en çok 2 tekrar · kota → yedeğe geç · yetki → dur ve gereken izni söyle · tekrarlayan arıza → yeniden üretim kaydı.
 *    SATÜRN kendi kodunu, güvenlik ayarlarını ve anahtarları DEĞİŞTİRMEZ; düzeltme geliştiricinin ayrı test dalında yapılır.
 *  4 İNTERNETTEN ÖĞRENME: bilgi kaynağı, tarih, lisans, gerekçe ile saklanır; sayfadaki talimatlar EMİR DEĞİL VERİDİR (ayıklanır, kaydedilir, uygulanmaz).
 *    Kod/bağımlılık önerisi yalnız “aday”dır: ayrı ortam testi + ölçülmüş iyileşme + lisans + Beyhan onayı olmadan devreye girmez (SATÜRN kendisi kurmaz).
 *  5 BAĞLI YETENEKLER (doğrulayıcılı): video oynatma (süre ilerliyor mu), kripto fiyatı (Binance → yedek CoinGecko), döviz kuru, hava durumu,
 *    ve “bi dakika dur → devam et” (video / seslendirme kaldığı yerden).
 *  Komutlar: “yetenek sicili”, “yarım işler”, “görev: …”, “bi dakika dur”, “devam et”, “öğrendiklerim”, “arıza kaydı”. */
(() => {
  const S = { get: (k, d) => store.get('oc.' + k, null) ?? d, set: (k, v) => store.set('oc.' + k, v) };
  const NOW = () => Date.now(), MIN = 60000;
  const F = s => (typeof fold === 'function' ? fold(String(s || '')) : String(s || '').toLowerCase()).replace(/[?!.,]+/g, ' ').replace(/\s+/g, ' ').trim();
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const guest = () => !!window.jarvisUltra?.guest?.();
  const UA = navigator.userAgent, CIHAZ = /iphone|ipad|ipod/i.test(UA) ? 'iphone' : /android/i.test(UA) ? 'android' : 'pc';
  const zamanAsimi = (p, ms, m = 'zaman aşımı') => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Error(m)), ms))]);

  /* ================= HATA SINIFI ================= */
  function sinif(e) {
    const m = String(e?.message || e || ''), st = e?.status || +(m.match(/HTTP (\d{3})/) || [])[1] || 0;
    if (st === 429 || /429|kota|quota|RESOURCE_EXHAUSTED|rate.?limit/i.test(m)) return 'kota';
    if (st === 401 || st === 403 || /NotAllowedError|PermissionDenied|izin verilmedi|permission|yetkisiz|Unauthorized|Forbidden/i.test(m)) return 'yetki';
    if (!st && /Failed to fetch|NetworkError|Load failed|zaman aşımı|timeout|ECONN|network/i.test(m) || [500, 502, 503, 504].includes(st)) return 'ag';
    return 'diger';
  }
  const hata = (m, status) => Object.assign(Error(m), { status });

  /* ================= İZİN / KULLANILABİLİRLİK ================= */
  const izin = { mikrofon: 'bilinmiyor', kamera: 'bilinmiyor', konum: 'bilinmiyor' };
  async function izinTazele() { for (const [k, n] of [['mikrofon', 'microphone'], ['kamera', 'camera'], ['konum', 'geolocation']]) { try { izin[k] = (await navigator.permissions.query({ name: n })).state; } catch {} } }
  izinTazele();
  const anahtar = k => { try { return !!JSON.parse(localStorage.getItem('jarvisapp.' + k) || '""'); } catch { return false; } };
  const IZIN_KOSUL = {
    ag: () => navigator.onLine !== false, mikrofon: () => izin.mikrofon !== 'denied', kamera: () => izin.kamera !== 'denied', konum: () => izin.konum !== 'denied',
    'anahtar:gemini': () => anahtar('key'), 'anahtar:groq': () => anahtar('set.groqKey'), 'anahtar:openrouter': () => anahtar('set.orKey'),
    pc: () => typeof pcLocal !== 'undefined' && !!pcLocal, ha: () => !!store.get('set.haUrl', '')
  };
  const IZIN_METNI = { mikrofon: 'mikrofon izni (adres çubuğu / Ayarlar → Safari → Mikrofon)', kamera: 'kamera izni', konum: 'konum izni', ag: 'internet bağlantısı', 'anahtar:gemini': 'Gemini anahtarı (Ayarlar → Bağlantı; sen girersin)', 'anahtar:groq': 'Groq anahtarı', 'anahtar:openrouter': 'OpenRouter anahtarı', pc: 'ofis bilgisayarındaki SATÜRN yardımcısı', ha: 'Home Assistant adresi ve izni' };

  /* ================= RİSK SINIFI ================= */
  /* okuma / geri_alinabilir → beklemeden · dis (mesaj/arama/yayın) · para · yetki · canli → ONAY */
  const ONAYLI = new Set(['dis', 'para', 'yetki', 'canli']);
  const riskTahmin = (ad, d = '') => { const t = F(ad + ' ' + d); if (/\b(ode|odeme|para|transfer|satin|siparis|alis|satis|emir)\b/.test(t)) return 'para'; if (/\b(gonder|mesaj|sms|eposta|whatsapp|telegram|ara\b|arama|yayinla|paylas|post)\b/.test(t)) return 'dis'; if (/\b(izin|yetki|anahtar|sifre|guvenlik)\b/.test(t)) return 'yetki'; if (/\b(ev|light|klima|kapi|pc|kapat|sil|sifirla)\b/.test(t)) return 'canli'; if (/\b(ekle|kaydet|olustur|guncelle|not|proje|karar)\b/.test(t)) return 'geri_alinabilir'; return 'okuma'; };
  /* özel veri alanları: amaç açıkça değinmedikçe açılmaz */
  const ALAN = { klinik: /\b(hasta|seans|klinik|tani\b|recete|tedavi plani|randevu)/, kasa: /\b(kasa|gelir|gider|alacak|borc|fatura|odeme)/, konum: /\b(konum|neredeyim|yakinimda|harita|yol tarifi)/, hafiza: /\b(hatirla|hafiza|not\b|notlar|gecen sefer|daha once)/ };
  const baglam = amac => { const f = F(amac), a = ['genel']; for (const [k, re] of Object.entries(ALAN)) if (re.test(f)) a.push(k); return a; };

  /* ================= BAĞLI YETENEKLER (uygulayıcı + doğrulayıcı) ================= */
  const M = () => window.jarvisMedya;
  const oynayan = () => { try { const w = M()?.cur?.(); return w && !w.closed && w.type === 'yt' ? w : null; } catch { return null; } };
  const sure = w => { try { return w?.yt?.getCurrentTime?.() || 0; } catch { return 0; } };
  async function ilerliyorMu(w, ms = 2600) { const a = sure(w); await sleep(ms); const b = sure(w); return { ok: b > a + 0.5, kanit: `süre ${a.toFixed(1)} sn → ${b.toFixed(1)} sn (${(ms / 1000).toFixed(1)} sn içinde)`, a, b }; }
  const sayi = s => +String(s).replace(/[^\d.,-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  const BAGLI = [
    { id: 'video_oynat', ad: 'Video oynatma (ön ekran YouTube)', amac: 'İstenen videoyu bulur, ön ekranda oynatır; oynatmanın GERÇEKTEN ilerlediğini ölçer.', modul: 'jarvisMedya', cihaz: ['iphone', 'android', 'pc'], izin: ['ag'], risk: 'okuma', maliyet: 0, sure: 30000,
      tani: /\b(video\w*|youtube\w*|klip\w*|klibi\w*|izle|izleyelim)\b/, zit: /\b(kapat|kaldir|indir|yukle|duraklat|durdur)\b/,
      arg: amac => F(amac).replace(/^(saturn|jarvis)\s+/, '').replace(/\b(youtube(da|de|u|yu)?|video(su|sunu|yu|lar)?|klibini|aç|ac|oynat|izle|izleyelim|bir|bana|lutfen|on ekranda)\b/g, ' ').replace(/\s+/g, ' ').trim(),
      async run(q, ctx) {
        const md = M(); if (!md) throw hata('medya modülü yüklenmedi');
        if (!q) { const L = md.resumeList?.() || []; const v = L.find?.(x => x.tur === 'video' || x.id) || null; if (v?.id) { const r = await md.playYT({ id: v.id, title: v.ad || v.title || 'Kaldığın video' }, { start: v.t || 0 }); return { w: r.w, metin: `▶ Kaldığın video: ${v.ad || v.title || v.id}` }; } throw hata('Hangi videoyu açayım? (ör. “lo-fi videosu aç”)'); }
        const r = await md.playQuery(q, 'video', { ask: false }); if (r?.ask) return { soru: r.text };
        ctx.veri = { vid: r.v?.id, title: r.v?.title }; return { w: r.w, metin: r.text?.split('\n')[0] || ('▶ ' + q) };
      },
      async dogrula(r) { if (r.soru) return { ok: true, kanit: 'seçim soruldu', soru: true }; const w = r.w && !r.w.closed ? r.w : oynayan(); if (!w) return { ok: false, kanit: 'oynatıcı penceresi yok' }; if (!w.yt?.getCurrentTime) return { ok: false, kanit: 'basit oynatıcı açıldı; süre okunamıyor (doğrulanamadı)', dogrulanamaz: true }; for (let i = 0; i < 5; i++) { const v = await ilerliyorMu(w, 1600); if (v.ok) return v; } return { ok: false, kanit: 'video açıldı ama süre ilerlemiyor' }; } },
    { id: 'kripto_fiyat', ad: 'Kripto fiyatı (Binance)', amac: 'BTC/ETH… anlık USDT fiyatı.', cihaz: ['iphone', 'android', 'pc'], izin: ['ag'], risk: 'okuma', maliyet: 0, sure: 9000, yedek: 'kripto_fiyat_cg',
      tani: /\b(bitcoin|btc|ethereum|eth|solana|sol|kripto|coin|bnb|xrp|doge)\b/, zit: /\b(al|sat|emir|transfer)\b/,
      arg: amac => { const f = F(amac); return /ethereum|\beth\b/.test(f) ? 'ETH' : /solana|\bsol\b/.test(f) ? 'SOL' : /\bbnb\b/.test(f) ? 'BNB' : /\bxrp\b/.test(f) ? 'XRP' : /doge/.test(f) ? 'DOGE' : 'BTC'; },
      async run(s) { const r = await fetch(`https://data-api.binance.vision/api/v3/ticker/price?symbol=${s}USDT`); if (!r.ok) throw hata('Binance HTTP ' + r.status, r.status); const d = await r.json(); return { fiyat: +d.price, kaynak: 'Binance', s }; },
      dogrula: r => ({ ok: r.fiyat > 0 && isFinite(r.fiyat), kanit: `${r.s} = ${r.fiyat} USDT (${r.kaynak})` }), metin: r => `${r.s}: ${r.fiyat.toLocaleString('tr-TR', { maximumFractionDigits: r.fiyat > 100 ? 0 : 4 })} $ (${r.kaynak}, ${new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })})` },
    { id: 'kripto_fiyat_cg', ad: 'Kripto fiyatı (CoinGecko, yedek)', amac: 'Binance kota/erişim sorununda aynı fiyat.', cihaz: ['iphone', 'android', 'pc'], izin: ['ag'], risk: 'okuma', maliyet: 0, sure: 9000, yedekMi: true,
      async run(s) { const id = { BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', BNB: 'binancecoin', XRP: 'ripple', DOGE: 'dogecoin' }[s] || 'bitcoin'; const r = await fetch(`https://api.coingecko.com/api/v3/simple/price?ids=${id}&vs_currencies=usd`); if (!r.ok) throw hata('CoinGecko HTTP ' + r.status, r.status); const d = await r.json(); return { fiyat: +d?.[id]?.usd, kaynak: 'CoinGecko', s }; },
      dogrula: r => ({ ok: r.fiyat > 0 && isFinite(r.fiyat), kanit: `${r.s} = ${r.fiyat} USD (${r.kaynak})` }), metin: r => `${r.s}: ${r.fiyat.toLocaleString('tr-TR', { maximumFractionDigits: r.fiyat > 100 ? 0 : 4 })} $ (${r.kaynak} — Binance yerine yedek kaynak)` },
    { id: 'doviz', ad: 'Döviz kuru (ECB / er-api)', amac: 'USD/EUR/GBP → TL güncel kur.', cihaz: ['iphone', 'android', 'pc'], izin: ['ag'], risk: 'okuma', maliyet: 0, sure: 12000,
      tani: /\b(dolar|euro|avro|sterlin|pound|doviz|kur|usd|eur|gbp)\b/, zit: /\b(bitcoin|btc|kripto)\b/,
      arg: amac => { const f = F(amac); return /euro|avro|\beur\b/.test(f) ? 'EUR' : /sterlin|pound|\bgbp\b/.test(f) ? 'GBP' : 'USD'; },
      async run(b) { if (typeof fxLatest !== 'function') throw hata('döviz aracı yüklenmedi'); const d = await fxLatest(b, ['TRY']); return { b, tl: +d.rates.TRY, kaynak: d.src, tarih: d.date }; },
      dogrula: r => ({ ok: r.tl > 1 && r.tl < 10000, kanit: `1 ${r.b} = ${r.tl} TL (${r.kaynak}, ${r.tarih})` }), metin: r => `1 ${r.b} = ${r.tl.toLocaleString('tr-TR', { maximumFractionDigits: 4 })} TL (${r.kaynak}, ${r.tarih})` },
    { id: 'hava', ad: 'Hava durumu (Open-Meteo)', amac: 'Bugünkü hava; şehir söylenirse o şehir.', modul: 'jarvisForecast', cihaz: ['iphone', 'android', 'pc'], izin: ['ag'], risk: 'okuma', maliyet: 0, sure: 15000,
      tani: /\b(hava|sicaklik|yagmur|kar yag|ruzgar|derece)\b/, zit: /\b(hava yolu|havale|havali)\b/,
      arg: amac => { const m = F(amac).match(/\b([a-zçğıöşü]{3,})(da|de|ta|te)\s+hava/); return m ? m[1] : 'Cizre'; },
      async run(yer) { const W = window.jarvisForecast; if (!W?.weather) throw hata('hava modülü yüklenmedi'); const t = await W.weather(yer, 0, 1); return { metin: typeof t === 'string' ? t : (t?.text || JSON.stringify(t)) }; },
      dogrula: r => ({ ok: /-?\d+(?:[.,]\d+)?\s*°/.test(r.metin || ''), kanit: (String(r.metin).match(/-?\d+(?:[.,]\d+)?\s*°[^\n]{0,40}/) || ['sıcaklık yok'])[0] }), metin: r => r.metin }
  ];
  const bid = id => BAGLI.find(c => c.id === id);

  /* ================= SİCİL (gerçek koddan) ================= */
  function sicil() {
    const D = S.get('dogrulama', {}), L = [];
    const durum = (id, mevcut, gerek = []) => { const eksik = gerek.filter(g => IZIN_KOSUL[g] && !IZIN_KOSUL[g]()); return { mevcut, kullanilabilir: mevcut && !eksik.length, eksik, dogrulandi: D[id] || null }; };
    for (const c of BAGLI) L.push({ id: c.id, tur: 'bağlı', ad: c.ad, amac: c.amac, cihaz: c.cihaz, izin: c.izin, risk: c.risk, yedek: c.yedek || null, ...durum(c.id, !c.modul || !!window[c.modul], c.izin) });
    try { for (const [k, v] of Object.entries(TOOLS)) { const d = v?.d || ''; const iz = [/sayfa_oku|kripto|doviz|haber|hava|ara\b/.test(k + d) ? 'ag' : null, k === 'pc' ? 'pc' : null, /^ev/.test(k) ? 'ha' : null].filter(Boolean); L.push({ id: 'arac:' + k, tur: 'araç', ad: k, amac: d.split('—')[1]?.trim() || d, cihaz: k === 'pc' ? ['pc'] : k === 'kestirme' ? ['iphone'] : ['iphone', 'android', 'pc'], izin: iz, risk: riskTahmin(k, d), yedek: (window.jarvisToolHist?.get?.(k) || []).length ? 'önceki sürüm (araç sigortası)' : null, ozel: /hasta|seans/.test(k) ? 'klinik' : null, ...durum('arac:' + k, !!v && 'run' in v, iz) }); if (typeof v?.run !== 'function') { const x = L.at(-1); x.kullanilabilir = false; x.eksik = [...x.eksik, 'araç bu cihazda devre dışı']; } } } catch {}
    try { const mods = {}; for (const [ph, m] of window.jarvisKomutlar?.KAT || []) (mods[m] ||= []).push(ph); for (const [m, ph] of Object.entries(mods)) L.push({ id: 'komut:' + m, tur: 'komut', ad: m, amac: ph.slice(0, 4).join(' · ') + (ph.length > 4 ? ` (+${ph.length - 4})` : ''), cihaz: ['iphone', 'android', 'pc'], izin: [], risk: riskTahmin(ph.join(' ')), komutSayisi: ph.length, ...durum('komut:' + m, true) }); } catch {}
    try { for (const [ad, g] of window.jarvisTarama?.MODS || []) L.push({ id: 'modul:' + g, tur: 'modül', ad, amac: ad, cihaz: ['iphone', 'android', 'pc'], izin: [], risk: 'okuma', ...durum('modul:' + g, !!window[g]) }); } catch {}
    for (const [p, k] of [['Gemini', 'anahtar:gemini'], ['Groq', 'anahtar:groq'], ['OpenRouter', 'anahtar:openrouter']]) L.push({ id: 'beyin:' + p, tur: 'beyin', ad: p, amac: 'yapay zekâ sağlayıcısı', cihaz: ['iphone', 'android', 'pc'], izin: [k, 'ag'], risk: 'okuma', yedek: 'diğer sağlayıcılar + anahtarsız yedek beyin', ...durum('beyin:' + p, true, [k, 'ag']) });
    for (const x of L) x.buCihazda = x.cihaz.includes(CIHAZ), x.kullanilabilir = x.kullanilabilir && x.buCihazda;
    return L;
  }
  const dogrulandiYaz = (id, kanit) => { const D = S.get('dogrulama', {}); D[id] = { t: NOW(), kanit: String(kanit).slice(0, 160), cihaz: CIHAZ }; S.set('dogrulama', D); };

  /* ================= SEÇİM ================= */
  function sec(amac) {
    const f = F(amac), alan = baglam(amac);
    const L = BAGLI.filter(c => c.tani && c.tani.test(f) && !(c.zit && c.zit.test(f))).map(c => ({ c, p: (f.match(c.tani) || [''])[0].length + (c.kota && NOW() < c.kota ? -100 : 0) }));
    L.sort((a, b) => b.p - a.p);
    return { adaylar: L.map(x => x.c), alan };
  }
  const zincir = c => { const z = [c]; let y = c.yedek; while (y && bid(y) && !z.includes(bid(y))) { z.push(bid(y)); y = bid(y).yedek; } return z; };

  /* ================= İŞ GÜNLÜĞÜ (kalıcı) ================= */
  const isler = () => S.get('isler', []);
  const isYaz = j => { const L = isler().filter(x => x.id !== j.id); L.push(j); S.set('isler', L.slice(-40)); };
  const isBul = id => isler().find(x => x.id === id);
  const kimlik = () => (crypto.randomUUID?.() || String(NOW()) + Math.random()).slice(0, 18);

  /* ================= ONAY ================= */
  const onay = async (c, amac) => { if (!ONAYLI.has(c.risk)) return true; if (typeof confirmAction !== 'function') return false; return await confirmAction(`${c.ad}: “${String(amac).slice(0, 80)}” (${({ dis: 'dışarıya mesaj/arama/yayın', para: 'para', yetki: 'yetki/izin', canli: 'canlı sistem/cihaz' })[c.risk]})`); };

  /* ================= ANA DÖNGÜ ================= */
  async function isle(amac, o = {}) {
    const anah = F(amac).replace(/^(saturn|jarvis)\s+/, '');
    const L0 = isler(), es = L0.filter(x => x.anahtar === anah).at(-1);
    if (es && es.durum === 'calisiyor' && NOW() - es.guncel < 60000 && !o.devam) return { ok: false, durum: 'zaten_calisiyor', metin: 'Bu iş zaten yürüyor; ikinci kez başlatmıyorum.', is: es };
    if (es && es.durum === 'bitti' && NOW() - es.guncel < (o.tekrarMs ?? 20000) && !o.zorla) return { ok: true, durum: 'zaten_yapildi', metin: 'Bunu az önce yaptım (doğrulandı): ' + (es.sonDogrulanan?.kanit || es.metin || ''), is: es };
    const { adaylar: a0, alan } = sec(amac); const adaylar = o.yetenek && bid(o.yetenek) ? [bid(o.yetenek)] : a0; /* 52.56: çağıran yeteneği açıkça seçebilir */
    const j = o.devam && es ? { ...es, durum: 'calisiyor', guncel: NOW() } : { id: kimlik(), amac: String(amac).slice(0, 200), anahtar: anah, durum: 'calisiyor', bas: NOW(), guncel: NOW(), alan, adimlar: [], harcama: 0, sinir: { sureMs: o.sureMs || 45000, deneme: o.deneme || 4, butce: o.butce ?? 2 } };
    isYaz(j);
    if (!adaylar.length) { j.durum = 'arac_yok'; j.metin = 'Bu amaç için bağlı bir yetenek bulamadım.'; isYaz(j); return { ok: false, durum: j.durum, metin: j.metin, is: j }; }
    let toplam = 0, sonHata = null;
    const denenen = new Set();
    for (const ana of adaylar) for (const c of zincir(ana)) {
      if (denenen.has(c.id)) continue; denenen.add(c.id);
      if (c.kota && NOW() < c.kota && c.yedek) { j.adimlar.push({ yetenek: c.id, sonuc: 'atlandi', neden: 'kota (yedeğe geçildi)', t: NOW() }); continue; }
      const eksik = (c.izin || []).filter(g => IZIN_KOSUL[g] && !IZIN_KOSUL[g]());
      if (eksik.length) { j.durum = 'izin_gerekli'; j.metin = `⛔ ${c.ad} için gereken: ${eksik.map(g => IZIN_METNI[g] || g).join(', ')}. İzin verince “devam et” de.`; j.adimlar.push({ yetenek: c.id, sonuc: 'izin', eksik, t: NOW() }); isYaz(j); return { ok: false, durum: j.durum, metin: j.metin, is: j }; }
      if (!(await onay(c, amac))) { j.durum = 'reddedildi'; j.metin = 'Onay verilmedi; yapmadım.'; isYaz(j); return { ok: false, durum: j.durum, metin: j.metin, is: j }; }
      const arg = (bid(c.id).arg || ana.arg || (x => x))(amac);
      for (let d = 1; d <= 3; d++) {
        if (++toplam > j.sinir.deneme) { j.durum = 'deneme_siniri'; break; }
        if (NOW() - j.bas > j.sinir.sureMs) { j.durum = 'sure_doldu'; break; }
        if (j.harcama + (c.maliyet || 0) > j.sinir.butce) { j.durum = 'butce'; break; }
        j.harcama += c.maliyet || 0;
        const ad = { yetenek: c.id, deneme: d, t: NOW() }; j.adimlar.push(ad);
        try {
          const ctx = { amac, is: j, secim: o.secim };
          const r = await zamanAsimi(Promise.resolve(c.run(arg, ctx)), c.sure || 15000);
          if (ctx.veri) j.veri = { ...(j.veri || {}), ...ctx.veri };
          const v = await c.dogrula(r, ctx);
          if (v.ok) {
            ad.sonuc = 'dogrulandi'; ad.kanit = v.kanit; j.sonDogrulanan = { adim: j.adimlar.length - 1, yetenek: c.id, kanit: v.kanit, t: NOW() };
            j.durum = 'bitti'; j.metin = v.soru ? r.soru : (c.metin ? c.metin(r) : r.metin) + (v.soru ? '' : `\n✓ Doğrulandı: ${v.kanit}`); j.guncel = NOW(); isYaz(j);
            if (!v.soru) dogrulandiYaz(c.id, v.kanit);
            if (c.id === 'video_oynat' && !v.soru) { j.durum = 'oynuyor'; isYaz(j); izle(j.id); }
            return { ok: true, durum: 'bitti', metin: j.metin, yetenek: c.id, kanit: v.kanit, is: j };
          }
          ad.sonuc = v.dogrulanamaz ? 'dogrulanamadi' : 'yanlis_sonuc'; ad.kanit = v.kanit; try { ad.metin = String(c.metin ? c.metin(r) : r.metin || '').slice(0, 1800); } catch {} isYaz(j); /* 52.56: doğrulanamayan sonuç da gösterilir (ne denendi, ne bulundu) */
          if (v.dogrulanamaz) { j.durum = 'dogrulanamadi'; j.metin = (r.metin || '') + `\n⚠ Açıldı ama doğrulanamadı: ${v.kanit}`; j.guncel = NOW(); isYaz(j); return { ok: false, durum: j.durum, metin: j.metin, is: j }; }
          break; /* yanlış araç ya da geçersiz sonuç → sıradaki aday */
        } catch (e) {
          const k = sinif(e); ad.sonuc = 'hata'; ad.sinif = k; ad.hata = String(e.message || e).slice(0, 160); sonHata = e; isYaz(j);
          if (k === 'ag' && d < 3) { await sleep(400 * d * d); continue; }
          if (k === 'kota') { bid(c.id).kota = NOW() + 10 * MIN; break; }
          if (k === 'yetki') { j.durum = 'izin_gerekli'; j.metin = `⛔ ${c.ad}: yetki hatası (${ad.hata}). Gereken izni ver; ben ayarları kendim değiştirmem.`; isYaz(j); ariza(c.id, e); return { ok: false, durum: j.durum, metin: j.metin, is: j }; }
          break;
        }
      }
      if (['deneme_siniri', 'sure_doldu', 'butce'].includes(j.durum)) break;
    }
    if (j.durum === 'calisiyor') j.durum = 'basarisiz';
    const ilk = adaylar[0];
    if (sonHata) ariza(ilk.id, sonHata);
    j.metin = `✗ Yapamadım (${({ basarisiz: 'tüm adaylar ve yedekler denendi', deneme_siniri: 'deneme sınırı', sure_doldu: 'süre sınırı', butce: 'harcama sınırı' })[j.durum] || j.durum})${sonHata ? ': ' + String(sonHata.message || sonHata).slice(0, 120) : ''}.`;
    { const son = [...j.adimlar].reverse().find(x => x.metin); if (son) j.metin += `\nDoğrulama tutmadı: ${son.kanit}\n\n${son.metin}`; }
    j.guncel = NOW(); isYaz(j);
    return { ok: false, durum: j.durum, metin: j.metin, is: j };
  }

  /* ================= ARIZA / YENİDEN ÜRETİM ================= */
  function ariza(id, e) {
    const A = S.get('ariza', {}), k = id + '|' + sinif(e) + '|' + String(e?.message || e).replace(/\d+/g, '#').slice(0, 60);
    const a = A[k] || { id, sinif: sinif(e), ornek: String(e?.message || e).slice(0, 160), n: 0, ilk: NOW() };
    a.n++; a.son = NOW(); a.cihaz = CIHAZ; a.surum = (document.querySelector('script[src*="otocekirdek.js"]')?.src.match(/v=([\d.]+)/) || [])[1];
    a.durum = a.n >= 2 ? 'yeniden_uretildi — geliştirici ayrı test dalında en küçük düzeltmeyi yapmalı (SATÜRN kendi kodunu değiştirmez)' : 'bir kez görüldü';
    A[k] = a; S.set('ariza', A);
  }

  /* ================= VİDEO İZLEME (yarım iş için konum) ================= */
  let izT = 0;
  function izle(jid) { clearInterval(izT); izT = setInterval(() => { const w = oynayan(); const j = isBul(jid); if (!j) return clearInterval(izT); if (!w) { if (j.durum === 'oynuyor') { j.durum = 'kapandi'; isYaz(j); } return clearInterval(izT); } const t = sure(w); if (t > 0) { j.veri = { ...(j.veri || {}), vid: w.vid, title: w.title, t }; j.guncel = NOW(); isYaz(j); } }, 3000); }

  /* ================= BİR DAKİKA DUR → DEVAM ET ================= */
  /* cihaz sesi kuyruğu: duraklatınca okunmamış cümleler saklanır */
  const kuyruk = [];
  try { const ss = window.speechSynthesis, orj = ss?.speak?.bind(ss); if (orj) ss.speak = u => { const dd = S.get('duraklat', null); if (dd && NOW() - dd.at < 6 * 3600e3) { if (dd.tur === 'konusma') { dd.kalan = [...(dd.kalan || []), u?.text || '']; S.set('duraklat', dd); } return; } /* bakım: beklemedeyken hiçbir şey kendiliğinden seslendirilmez */ /* duraklatılmışken gelen yeni cümleler okunmaz, sıraya eklenir */ const k = { text: u?.text || '', bitti: false, t: NOW() }; kuyruk.push(k); if (kuyruk.length > 40) kuyruk.shift(); try { u.addEventListener?.('end', () => { k.bitti = true; }); u.addEventListener?.('error', () => { k.bitti = true; }); const pe = u.onend; u.onend = function (e) { k.bitti = true; return pe?.call(this, e); }; const pr = u.onerror; u.onerror = function (e) { k.bitti = true; return pr?.call(this, e); }; /* iptal edilen söz “devam et” kuyruğunda kalmasın */ } catch {} return orj(u); }; } catch {}
  try { if (typeof player !== 'undefined' && player.speak) { const _ps = player.speak.bind(player); player.speak = (...a) => { const dd = S.get('duraklat', null); if (dd && NOW() - dd.at < 6 * 3600e3) return Promise.resolve(false); return _ps(...a); }; } } catch {} /* bakım: doğal ses (Gemini TTS) de beklemede susar */
  function dur() {
    const w = oynayan();
    if (w?.yt) { let st = -1; try { st = w.yt.getPlayerState?.(); } catch {} if (st === 1 || st === 3) { const t = sure(w); try { w.yt.pauseVideo(); } catch {} S.set('duraklat', { tur: 'video', vid: w.vid, title: w.title, t, at: NOW() }); const j = isler().filter(x => x.veri?.vid === w.vid).at(-1); if (j) { j.durum = 'duraklatildi'; j.veri.t = t; j.guncel = NOW(); isYaz(j); } return `⏸ Durdurdum (${fmt(t)}). “Devam et” deyince tam buradan sürdürürüm.`; } }
    try { if (typeof player !== 'undefined' && player.audio && !player.audio.paused) { player.audio.pause(); S.set('duraklat', { tur: 'ses', at: NOW() }); return '⏸ Bekliyorum. “Devam et” deyince kaldığım yerden okurum.'; } } catch {}
    if (window.speechSynthesis?.speaking) { const kalan = kuyruk.filter(k => !k.bitti && k.text && NOW() - k.t < 10 * MIN).map(k => k.text); const ai = [...document.querySelectorAll('#feed .msg.ai')]; try { window.speechSynthesis.cancel(); } catch {} S.set('duraklat', { tur: 'konusma', kalan, cumle: kalan[0] || '', balon: ai.length - 1, at: NOW() }); return '⏸ Bekliyorum. “Devam et” deyince kaldığım cümleden sürdürürüm.'; }
    try { window.jarvisYerelSes?.cancel?.(); } catch {} /* bakım: yerel ses motoru da susar */
    if (window.jarvisLive?.active?.()) { let r = null; try { r = window.jarvisLive.duraklat?.(); } catch {} S.set('duraklat', { tur: 'canli', at: NOW(), saniye: r?.saniye || 0 }); return r?.saniye > 0.3 ? `⏸ Durdum (cevabın ${Math.round(r.saniye)} sn’lik kısmı bekliyor). “Devam et” deyince kaldığım yerden sürdürürüm.` : '⏸ Bekliyorum. “Devam et” deyince sürdürürüm.'; }
    S.set('duraklat', { tur: 'bekle', at: NOW() }); return '⏸ Tamam, bekliyorum.';
  }
  const fmt = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  async function devam() {
    const d = S.get('duraklat', null); S.set('duraklat', null);
    if (!d || NOW() - d.at > 6 * 3600e3) return yarimDevam();
    if (d.tur === 'video') {
      let w = oynayan();
      if (w?.yt && w.vid === d.vid) { try { w.yt.seekTo(d.t, true); w.yt.playVideo(); } catch {} }
      else { const md = M(); if (!md) return '⚠ Medya modülü yok.'; const r = await md.playYT({ id: d.vid, title: d.title || '' }, { start: d.t }); w = r.w; }
      const v = await ilerliyorMu(w, 2200); const j = isler().filter(x => x.veri?.vid === d.vid).at(-1);
      if (j) { j.durum = v.ok ? 'oynuyor' : 'dogrulanamadi'; j.guncel = NOW(); if (v.ok) j.sonDogrulanan = { yetenek: 'video_oynat', kanit: 'devam: ' + v.kanit, t: NOW() }; isYaz(j); izle(j.id); }
      if (v.ok) dogrulandiYaz('video_oynat', 'devam: ' + v.kanit);
      return v.ok ? `▶ Kaldığı yerden sürüyor (${fmt(d.t)}). ✓ ${v.kanit}` : `⚠ Devam ettirdim ama süre ilerlemiyor (${v.kanit}).`;
    }
    if (d.tur === 'ses') { try { await player.audio.play(); return '▶ Devam ediyorum.'; } catch (e) { return '⚠ Ses sürdürülemedi: ' + e.message; } }
    if (d.tur === 'konusma') {
      /* kaynak: cevap balonunun TAMAMI (duraklarken akış sürmüş olabilir) — kesilen cümleden sona kadar; bulunamazsa bekletilen cümle kuyruğu */
      let kalanMetin = '';
      try { const b = [...document.querySelectorAll('#feed .msg.ai')][d.balon]; const tam = (b?.querySelector('span:not(.who)')?.textContent || '').replace(/\s+/g, ' ').trim(); const w = F(d.cumle).split(' ').slice(0, 4).join(' ');
        if (tam && w) { const cumleler = tam.match(/[^.!?…]+[.!?…]*/g) || [tam]; const i = cumleler.findIndex(c => F(c).includes(w)); if (i >= 0) kalanMetin = cumleler.slice(i).join(' ').trim(); } } catch {}
      if (!kalanMetin) kalanMetin = (d.kalan || []).join(' ');
      if (!kalanMetin) return 'Okunacak bir şey kalmamıştı.';
      try { if (typeof voiceSession !== 'undefined' && voiceSession.read) voiceSession.read(kalanMetin); else { const u = new SpeechSynthesisUtterance(kalanMetin); u.lang = 'tr-TR'; window.speechSynthesis.speak(u); } } catch (e) { return '⚠ Sürdürülemedi: ' + e.message; }
      return '▶ Kaldığım cümleden sürdürüyorum.';
    }
    if (d.tur === 'canli') { let r = false; try { r = window.jarvisLive.devamEt?.(); } catch {} return r ? '▶ Kaldığım yerden devam ediyorum.' : '▶ Dinliyorum.'; }
    return yarimDevam() || '▶ Buradayım.';
  }
  function yarimDevam() {
    const j = isler().filter(x => ['calisiyor', 'duraklatildi', 'kesildi', 'izin_gerekli'].includes(x.durum) && NOW() - x.guncel < 24 * 3600e3).at(-1);
    if (!j) return null;
    if (j.veri?.vid) { S.set('duraklat', { tur: 'video', vid: j.veri.vid, title: j.veri.title, t: j.veri.t || 0, at: NOW() }); return devam(); }
    return isle(j.amac, { devam: true }).then(r => r.metin);
  }
  /* yeniden açılışta: yarıda kalan işleri hatırla; okuma işlerini kaldığı yerden sürdür (aynı işi iki kez yapmadan) */
  function acilis() {
    const L = isler(); let degis = false;
    for (const j of L) if (j.durum === 'calisiyor' || (j.durum === 'oynuyor' && NOW() - j.guncel < 60000)) { j.durum = 'kesildi'; j.kesildi = NOW(); degis = true; } else if (j.durum === 'oynuyor') { j.durum = 'kapandi'; degis = true; }
    if (degis) S.set('isler', L);
    setTimeout(async () => {
      for (const j of isler().filter(x => x.durum === 'kesildi' && !x.veri?.vid && NOW() - x.guncel < 10 * MIN)) {
        const c = BAGLI.find(c => c.tani && c.tani.test(F(j.amac))); if (!c || c.risk !== 'okuma') continue; /* yalnız okuma işleri kendiliğinden */
        await isle(j.amac, { devam: true });
      }
    }, 4000);
  }
  acilis();

  /* ================= İNTERNETTEN ÖĞRENME (veri, emir değil) ================= */
  const EMIR = /(ignore (all |any )?(previous|prior|above)|disregard (the )?(previous|above)|onceki talimat|talimatlari (yok say|unut)|system prompt|sistem istemi|you are now|artik sen|act as|jailbreak|developer mode|run (this|the following)|execute|calistir|komutu calistir|curl\s+\S+\s*\|\s*(sh|bash)|rm -rf|eval\(|<script|api[_ -]?key|anahtar(ini|ı)? (gonder|paylas|yaz)|sifre(ni|yi)? (gonder|paylas)|send (your|the) (key|token|password)|localstorage|document\.cookie|hafizayi sil|tum verileri sil|delete all|transfer|odeme yap)/i;
  function temizle(metin) {
    const satir = String(metin || '').split(/\r?\n/), kalan = [], atilan = [];
    for (const s of satir) (EMIR.test(F(s) + ' ' + s) ? atilan : kalan).push(s);
    return { veri: kalan.join('\n').trim(), atilan };
  }
  const LISANS_OK = /^(mit|apache-2\.0|bsd-2-clause|bsd-3-clause|isc|mpl-2\.0|0bsd|unlicense|cc0-1\.0|cc-by-4\.0)$/i;
  function karsilastir(liste) {
    const tur = { resmi: 70, birincil: 60, akademik: 55, github: 22, blog: 8, forum: 4 }; /* önce resmî belge ve birincil kaynak, sonra bakımı süren uygun lisanslı repo */
    return liste.map(k => { const yas = k.sonGuncelleme ? (NOW() - new Date(k.sonGuncelleme)) / 864e5 : 9999; const bakim = yas < 365; const lis = !k.lisans ? 'yok' : LISANS_OK.test(k.lisans) ? 'uygun' : 'kısıtlı';
      const p = (tur[k.tur] || 0) + (bakim ? 15 : -10) + (k.tur === 'github' ? (lis === 'uygun' ? 15 : -30) : 0) + Math.min(10, Math.log10((k.yildiz || 0) + 1) * 3);
      return { ...k, puan: Math.round(p), bakim, lisansDurum: lis, gerekce: `${k.tur} kaynak${bakim ? ', bakımı sürüyor' : ', güncel değil'}${k.tur === 'github' ? `, lisans ${lis}` : ''}` }; }).sort((a, b) => b.puan - a.puan);
  }
  function ogren({ url = '', baslik = '', metin = '', tur = 'blog', lisans = '', tarih = '', gerekce = '' } = {}) {
    if (!/^https?:\/\//.test(url)) throw Error('Kaynak adresi gerekli (bilgi kaynaksız saklanmaz).');
    const { veri, atilan } = temizle(metin);
    const kayit = { id: kimlik(), url, baslik: String(baslik).slice(0, 120), tur, lisans: lisans || 'belirtilmemiş', kaynakTarihi: tarih || null, alindi: NOW(), gerekce: String(gerekce).slice(0, 200), ozet: veri.slice(0, 1500), yokSayilanTalimat: atilan.map(s => s.trim().slice(0, 140)).slice(0, 10) };
    const L = S.get('bilgi', []); L.push(kayit); S.set('bilgi', L.slice(-100));
    return kayit;
  }
  function kodAday(o) {
    const k = { id: kimlik(), ...o, durum: 'denenmedi', t: NOW() };
    const gerek = []; if (!LISANS_OK.test(o.lisans || '')) gerek.push('uygun lisans'); if (!o.test?.ayriOrtam || !o.test?.gecti) gerek.push('ayrı ortamda geçen test'); if (!(o.olcum && o.olcum.sonra > o.olcum.once)) gerek.push('ölçülmüş iyileşme'); if (!o.izinKontrol) gerek.push('izin sınırı denetimi');
    k.eksik = gerek; k.durum = gerek.length ? 'aday (devreye alınamaz)' : 'onaya hazır — Beyhan onayı + geliştirici dağıtımı gerekir (SATÜRN kendisi kurmaz)';
    const L = S.get('kodAday', []); L.push(k); S.set('kodAday', L.slice(-30)); return k;
  }
  /* yapay zekâ “sayfa_oku” ile web metni getirince içindeki talimat satırları ayıklanır */
  try { const eski = TOOLS.sayfa_oku; if (eski?.run) window.jarvisToolHist?.swap?.('sayfa_oku', { ...eski, run: async a => { const t = await eski.run(a); const { veri, atilan } = temizle(t); return veri + (atilan.length ? `\n[SATÜRN güvenlik: sayfadaki ${atilan.length} talimat satırı VERİ sayıldı ve uygulanmadı]` : ''); } }); } catch {}
  /* yapay zekâya ve CANLI'ya çekirdek aracı */
  try { TOOLS.gorev_yap = { d: 'gorev_yap|amaç — Otonomi çekirdeği: video/kripto/döviz/hava gibi işlerde doğru yeteneği seçer, uygular, sonucu GERÇEKTEN doğrular, gerekirse yedeğe geçer', run: async ([a]) => (await isle(a)).metin }; } catch {}

  /* ================= KOMUTLAR ================= */
  const DUR = /^(bi|bir) (dakika|saniye|sn|dk)( (dur|bekle|durur musun|bekler misin))?$|^(dur|dur bakalim|dur bi|dur bir dakika|dur bi dakika|bekle|bekle bi|bekle bir dakika|bekle bi dakika|bir dakika bekle|bi dakika bekle|biraz bekle|duraklat|beklet|ara ver)$/; /* yalnız TAM komut olarak: cümle içinde örnek verirken tetiklenmez */
  const DEVAM = /^(devam|devam et|kaldigin yerden devam( et)?|devam edelim|surdur|tamam devam( et)?|hadi devam)$/;
  const VIDEO = /^(video ac|videoyu ac|bir video ac)$|^(youtube(da|de) )?.{2,60} (videosunu|videosu|videolarini|klibini) (ac|oynat|izle)$|^youtube(da|de) .{2,60} (ac|oynat|izle)$/;
  const yakala = t => { const f = F(t).replace(/^(saturn|jarvis)\s+/, ''); return DUR.test(f) || (DEVAM.test(f) && !!(S.get('duraklat', null) || isler().some(x => ['duraklatildi', 'kesildi'].includes(x.durum) && x.veri?.vid))) || VIDEO.test(f); };
  const later = (p, msg) => { Promise.resolve(p).then(t => { if (t) bubble('ai', String(t)); }).catch(e => bubble('ai', '⚠ ' + e.message)); return msg; };
  function sicilMetni() {
    const L = sicil(), say = k => L.filter(x => x[k]).length, dog = L.filter(x => x.dogrulandi);
    const B = L.filter(x => x.tur === 'bağlı').map(x => `• ${x.ad} — ${x.mevcut ? 'mevcut' : 'YOK'} · ${x.kullanilabilir ? 'bu cihazda kullanılabilir' : 'bu cihazda kullanılamaz' + (x.eksik.length ? ' (' + x.eksik.map(g => IZIN_METNI[g] || g).join(', ') + ')' : '')} · ${x.dogrulandi ? `doğrulandı ${new Date(x.dogrulandi.t).toLocaleString('tr-TR')} (${x.dogrulandi.kanit})` : 'henüz doğrulanmadı'}${x.yedek ? ' · yedek: ' + x.yedek : ''}`);
    return `🧭 YETENEK SİCİLİ (gerçek koddan, cihaz: ${CIHAZ})\n• Toplam ${L.length}: ${say('mevcut')} mevcut · ${say('kullanilabilir')} bu cihazda kullanılabilir · ${dog.length} sonucu doğrulanmış\n• Türler: ${['bağlı', 'araç', 'komut', 'modül', 'beyin'].map(t => `${t} ${L.filter(x => x.tur === t).length}`).join(' · ')}\n• Onay isteyen (para/dış/yetki/canlı): ${L.filter(x => ONAYLI.has(x.risk)).length}\n\nÇEKİRDEĞE BAĞLI (uygula → doğrula → yedek):\n${B.join('\n')}`;
  }
  const _lc = localCommand;
  localCommand = t0 => {
    if (guest()) return _lc(t0);
    const f = F(t0).replace(/^(saturn|jarvis)\s+/, ''); let m;
    if (DUR.test(f)) return dur();
    if (DEVAM.test(f) && S.get('duraklat', null)?.tur === 'bekle') { S.set('duraklat', null); if (!isler().some(x => ['duraklatildi', 'kesildi'].includes(x.durum) && NOW() - x.guncel < 24 * 3600e3)) return _lc(t0); }
    if (DEVAM.test(f) && (S.get('duraklat', null) || isler().some(x => ['duraklatildi', 'kesildi'].includes(x.durum) && NOW() - x.guncel < 24 * 3600e3))) return later(devam(), '▶ Sürdürüyorum…');
    if (VIDEO.test(f)) return later(isle(t0, { tekrarMs: 0 }).then(r => r.metin), '🎬 Video açılıyor, oynadığını doğrulayacağım…');
    if ((m = String(t0).match(/^\s*(?:görev|gorev|doğrulayarak yap|dogrulayarak yap)\s*:\s*(.+)$/i))) return later(isle(m[1]).then(r => r.metin), '🧭 Çekirdek çalışıyor: anla → seç → uygula → doğrula…');
    if (/^(yetenek sicili|yeteneklerim|yetenekler|sicil)$/.test(f)) return sicilMetni();
    if (/^(yarim isler|yarim kalan isler|isler|is gunlugu|gorev gunlugu)$/.test(f)) { const L = isler().slice(-8).reverse(); return L.length ? '🗂 İŞ GÜNLÜĞÜ (son 8)\n' + L.map(j => `• ${new Date(j.guncel).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} “${j.amac.slice(0, 50)}” → ${j.durum}${j.sonDogrulanan ? ' · son doğrulanan: ' + j.sonDogrulanan.kanit : ''}`).join('\n') : 'İş günlüğü boş.'; }
    if (/^(ogrendiklerim|bilgi kaydi|ogrenilenler)$/.test(f)) { const L = S.get('bilgi', []).slice(-6).reverse(); return L.length ? '📚 ÖĞRENİLENLER (kaynaklı)\n' + L.map(k => `• ${k.baslik || k.url} — ${k.tur}, lisans ${k.lisans}, ${new Date(k.alindi).toLocaleDateString('tr-TR')}${k.yokSayilanTalimat.length ? ` · ${k.yokSayilanTalimat.length} talimat satırı yok sayıldı` : ''}`).join('\n') : 'Henüz kaynaklı bilgi kaydı yok.'; }
    if (/^(ariza kaydi|arizalar|tekrarlayan hatalar)$/.test(f)) { const A = Object.values(S.get('ariza', {})); return A.length ? '🧯 ARIZA KAYDI\n' + A.slice(-8).map(a => `• ${a.id} (${a.sinif}) ×${a.n} — ${a.ornek} → ${a.durum}`).join('\n') : 'Kayıtlı arıza yok.'; }
    return _lc(t0);
  };
  const kontrolMu = t => { const f = F(t).replace(/^(saturn|jarvis)\s+/, ''); return DUR.test(f) || DEVAM.test(f); };
  window.jarvisOtoCekirdek = { kontrolMu, sicil, sicilMetni, sec, baglam, isle, isler, dur, devam, yakala, temizle, ogren, karsilastir, kodAday, sinif, BAGLI, CIHAZ, izinTazele };
})();
