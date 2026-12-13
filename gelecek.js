'use strict';
/* SATÜRN 52.17 — KÜRESEL GELECEK ÇEKİRDEĞİ (Global Future Super Core)
 * Var olanlar YENİDEN YAZILMADI: finans.js (30 sistem, 7/24 tarama, kalibrasyon, sanal portföy, karne), finans-core.js (walk-forward, Brier,
 * rejim, manipülasyon, siyah kuğu), kahin.js (GARCH, 3 model + taban, karne), forecast.js (senaryolar), picks.js (haftalık seçim, canlı fiyat).
 * Bu dosya yalnız açıkları kapatır:
 *  1 UZUN VADE (6 ay / 12 ay): mevcut motor en çok 90 gün ölçüyor. Uzun vadede bağımsız örnek sayısı ~1–5 olduğundan YÖN OLASILIĞI ÖLÇÜLEMEZ —
 *    bu yüzden yüzde UYDURULMAZ; yalnız fiyat dağılımı verilir: blok-bootstrap Monte Carlo (geçmiş günlük getiriler 5 günlük bloklarla,
 *    oynaklık kümelenmesi korunur), 10.000'den başlayıp yüzdelikler oturana dek 100.000'e kadar artırılır; YAKINSAMA ve süre raporlanır.
 *    “Simülasyon sayısı doğruluk kanıtı değildir” raporda yazılır. Veri eskiyse (kripto > 2 gün, diğer > 5 gün) sonuç üretilmez.
 *  2 PLANLI RAPORLAR 08:00 / 12:00 / 18:00 / 22:00 (uygulama açıkken; kendiliğinden konuşma kapalıysa, uyku ya da SESSİZ modda gönderilmez).
 *  3 60 MOTORLUK HARİTA: her motorun hangi gerçek fonksiyonla çalıştığı CANLI yoklanır; karşılığı olmayanlar “YOK” yazılır.
 * Otomatik alım-satım, emir, transfer YOK. Bilgi amaçlıdır. */
(() => {
  const S = { get: (k, d) => store.get('gelecek.' + k, null) ?? d, set: (k, v) => store.set('gelecek.' + k, v) };
  const C = () => window.FinansCore, FN = () => window.jarvisFinans, DAY = 864e5;
  const fmt = (v, u = '') => !isFinite(v) ? '—' : (Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('tr-TR') : (+v.toPrecision(5)).toLocaleString('tr-TR')) + (u ? ' ' + u : '');
  const pc = v => (v >= 0 ? '+' : '') + (v * 100).toFixed(1) + '%';

  /* ---------- 1 Monte Carlo (blok bootstrap) + yakınsama ---------- */
  function quant(a, p) { const i = (a.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i); return a[lo] + (a[hi] - a[lo]) * (i - lo); }
  function mcBoot(rets, H, o = {}) {
    const rng = (C()?.rng || (s => () => Math.random()))(o.seed ?? 12345), B = o.block || 5, n = rets.length, P = [0.05, 0.1, 0.5, 0.9, 0.95];
    if (n < B * 20) throw Error(`geçmiş çok kısa (${n} gün)`);
    const t0 = performance.now(); let N = o.start || 10000; const max = o.max || 100000, ends = [], dd = []; let prevQ = null, conv = false, rel = null;
    const run = k => { for (let s = 0; s < k; s++) { let lp = 0, peak = 0, mdd = 0, d = 0; while (d < H) { const st = Math.floor(rng() * (n - B)); for (let j = 0; j < B && d < H; j++, d++) { lp += rets[st + j]; if (lp > peak) peak = lp; if (peak - lp > mdd) mdd = peak - lp; } } ends.push(lp); dd.push(mdd); } };
    run(N);
    while (true) {
      const sorted = Float64Array.from(ends).sort(), q = P.map(p => quant(sorted, p));
      if (prevQ) { rel = Math.max(...q.map((v, i) => Math.abs(Math.exp(v) - Math.exp(prevQ[i])) / Math.exp(prevQ[i]))); if (rel < (o.tol || 0.005)) { conv = true; break; } }
      if (ends.length >= max) break; prevQ = q; const add = Math.min(ends.length, max - ends.length); run(add);
    }
    const sorted = Float64Array.from(ends).sort(), dds = Float64Array.from(dd).sort();
    return { N: ends.length, conv, rel, ms: Math.round(performance.now() - t0), q: Object.fromEntries(P.map(p => [p, Math.exp(quant(sorted, p)) - 1])), dd95: 1 - Math.exp(-quant(dds, 0.95)), ddMed: 1 - Math.exp(-quant(dds, 0.5)), drift: rets.reduce((a, b) => a + b, 0) / n };
  }
  async function findAsset(q) {
    const AL = { bitcoin: 'btc', btc: 'btc', ethereum: 'eth', ether: 'eth', solana: 'sol', ripple: 'xrp', cardano: 'ada', dogecoin: 'doge', altin: 'altin(ons)', onsaltin: 'altin(ons)', gramaltin: 'altin(paxg)', paxg: 'altin(paxg)', gumus: 'gumus', petrol: 'hampetrolwti', brent: 'brentpetrol', dogalgaz: 'dogalgaz', bakir: 'bakir', dolar: 'usd/try', dolartl: 'usd/try', euro: 'eur/try', avro: 'eur/try', bist: 'bist100', bist100: 'bist100', borsaistanbul: 'bist100', nasdaq: 'nasdaq', sp500: 's&p500', 'sp 500': 's&p500', dax: 'dax', nikkei: 'nikkei225' };
    const U = await FN().universe(25).catch(() => []), f0 = fold(q).replace(/\s+/g, ''), f = AL[f0] || f0;
    return U.find(x => fold(x.ad).replace(/\s+/g, '') === f || fold(x.sym) === f || fold(x.sym) === f + 'usdt' || fold(x.ad).replace(/\s+/g, '').startsWith(f)) || (/^[a-z0-9]{2,10}$/.test(f) ? { sym: f.toUpperCase() + 'USDT', ad: f.toUpperCase(), sinif: 'kripto', birim: '$', kaynak: 'binance' } : null);
  }
  async function longRun(q) {
    if (!FN()) throw Error('finans motoru yüklü değil');
    const a = await findAsset(q); if (!a) throw Error(`“${q}” bulunamadı (ör. BTC, ETH, Altın (ons), S&P 500, THYAO, USD/TRY)`);
    const Sx = a.kaynak === 'binance' ? await FN().bnSeries(a.sym, '1d', 1000) : await FN().yhSeries(a.sym, '1d');
    const c = Sx.c.filter(v => v > 0), last = Sx.t.at(-1), age = (Date.now() - last) / DAY, lim = a.sinif === 'kripto' ? 2 : 5;
    if (age > lim) throw Error(`veri ${age.toFixed(1)} gün eski (son mum ${new Date(last).toLocaleDateString('tr-TR')}) — eski veriyle senaryo üretmiyorum`);
    const rets = []; for (let i = 1; i < c.length; i++) rets.push(Math.log(c[i] / c[i - 1]));
    const out = []; for (const [H, ad] of [[30, '30 gün'], [90, '90 gün'], [180, '6 ay'], [365, '12 ay']]) { const r = mcBoot(rets, H, { seed: 1000 + H }); out.push({ H, ad, r, neff: Math.floor((rets.length - 60) / H) }); await new Promise(z => setTimeout(z, 0)); }
    return { a, p0: c.at(-1), n: rets.length, age, out };
  }
  async function longText(q) {
    const R = await longRun(q), u = R.a.birim || '';
    return `🔭 UZUN VADE SENARYOLARI — ${R.a.ad} · şimdi ${fmt(R.p0, u)} · ${R.n} günlük geçmiş (${R.age < 1 ? 'güncel' : R.age.toFixed(1) + ' gün önce'})\n` +
      R.out.map(({ ad, r, neff }) => `${ad.padEnd(7)} %5–%95: ${fmt(R.p0 * (1 + r.q[0.05]), u)} … ${fmt(R.p0 * (1 + r.q[0.95]), u)} · %10–%90: ${pc(r.q[0.1])} … ${pc(r.q[0.9])} · ortanca ${pc(r.q[0.5])}\n        olumsuz senaryo (%10): ${pc(r.q[0.1])} · aşırı risk (%5): ${pc(r.q[0.05])} · yol boyunca tepeden düşüş: ortanca ${pc(-r.ddMed)}, kötü %5 ${pc(-r.dd95)}\n        ${r.N.toLocaleString('tr-TR')} simülasyon · ${r.ms} ms · ${r.conv ? 'yakınsadı (yüzdelik değişimi < %0,5)' : 'tam yakınsamadı (' + ((r.rel || 0) * 100).toFixed(2) + '%)'} · bağımsız geçmiş örnek ≈ ${neff} → YÖN OLASILIĞI ${neff < 30 ? 'ÖLÇÜLEMEZ (yüzde verilmedi)' : 'ölçülebilir'}`).join('\n') +
      `\nYöntem: geçmiş günlük getirilerden 5 günlük blok-bootstrap (oynaklık kümelenmesi korunur). Bu bir dağılım varsayımıdır: geçmiş eğilim (günlük ort. ${(R.out[0].r.drift * 100).toFixed(3)}%) aynen sürerse. Simülasyon sayısı doğruluk kanıtı değildir; rejim değişimi, haber ve likidite şokları bu aralıkların dışına taşabilir. Kısa vade (1 saat–90 gün) kalibre olasılıklar için: “piyasa tahmini: ${R.a.ad}”. Bilgi amaçlıdır, al-sat önerisi değildir; otomatik işlem yapılmaz.`;
  }

  /* ---------- 2 planlı raporlar ---------- */
  const SLOT = [[8, 'KÜRESEL PİYASA VE HABER ÖZETİ', 'piyasa haberleri'], [12, 'FIRSAT ARAŞTIRMASI', 'piyasa fırsatları'], [18, 'RİSK VE PİYASA DEĞİŞİMİ', 'tahmin karnesi'], [22, 'GELECEK SENARYOLARI', 'uzun vade: bitcoin']];
  const allowed = () => S.get('rapor', true) && store.get('sz.konus', true) && !window.jarvisRuh?.asleep?.() && window.jarvisRuh?.mode?.() !== 'SESSİZ' && !window.jarvisUltra?.guest?.() && navigator.onLine !== false;
  function due(now = new Date()) { const h = now.getHours(), m = now.getMinutes(), day = isoLocal(now).slice(0, 10), done = S.get('yapildi', {}); return SLOT.find(([H]) => h === H && m < 50 && done[day + '|' + H] !== true) || null; }
  function runSlot(sl, force) { if (!sl || (!force && !allowed())) return false; const day = isoLocal(new Date()).slice(0, 10), done = S.get('yapildi', {}); done[day + '|' + sl[0]] = true; for (const k of Object.keys(done)) if (k.slice(0, 10) < isoLocal(new Date(Date.now() - 3 * DAY)).slice(0, 10)) delete done[k]; S.set('yapildi', done);
    bubble('ai', `🕗 ${String(sl[0]).padStart(2, '0')}:00 — ${sl[1]}`); try { const r = localCommand(sl[2]); if (typeof r === 'string' && r) bubble('ai', r); } catch (e) { bubble('ai', '⚠ ' + e.message); } return true; }
  setInterval(() => { try { if (document.visibilityState === 'visible') runSlot(due()); } catch {} }, 60e3);

  /* ---------- 3 60 motorluk harita ---------- */
  const has = (o, f) => { const x = window[o]; return !!x && (!f || typeof x[f] === 'function'); };
  const MAP = [
    ['Küresel piyasa istihbaratı', 'jarvisFinans', 'scan'], ['Kripto tahmin', 'jarvisKahin', 'forecast'], ['Altın istihbaratı', 'jarvisFinans', 'universe'], ['Hisse (BIST/NASDAQ/NYSE)', 'jarvisFinans', 'yhSeries'], ['Emtia', 'jarvisFinans', 'yhSeries'],
    ['Döviz + merkez bankaları', 'jarvisFinans', 'centralBanks'], ['Küresel haber radarı', 'jarvisFinans', 'newsIntel'], ['Jeopolitik etki', 'jarvisFinans', 'causeCmd'], ['Savaş ekonomik etkisi', 'jarvisFinans', 'causeCmd'], ['Teknoloji fırsat radarı', null, null],
    ['Yapay zekâ sektör radarı', null, null], ['Enerji dönüşümü radarı', null, null], ['Yarı iletken istihbaratı', null, null], ['Tedarik zinciri', null, null], ['Merkez bankası istihbaratı', 'jarvisFinans', 'centralBanks'],
    ['Enflasyon senaryoları', 'jarvisForecast', null], ['Faiz senaryoları', 'jarvisFinans', 'macroCtx'], ['Küresel likidite (DXY/faiz vekili)', 'jarvisFinans', 'macroCtx'], ['Akıllı para (vekil)', 'jarvisFinans', 'scan'], ['Balina (BTC zincir üstü, ücretsiz kısım)', 'jarvisFinans', 'onchain'],
    ['Paralel dünya / senaryo', 'jarvisForecast', null], ['Monte Carlo (yakınsamalı)', 'jarvisGelecek', 'mcBoot'], ['Bayes güncelleme', 'FinansCore', 'analyze'], ['Karşı-olgusal', 'jarvisCekirdek', null], ['Nedensellik', 'jarvisFinans', 'causes'],
    ['Siyah kuğu stres testi', 'FinansCore', 'analyze'], ['Ekonomik domino', 'jarvisFinans', 'causes'], ['Resesyon radarı (makro vekil)', 'jarvisFinans', 'macroCtx'], ['Çöküş radarı', 'FinansCore', 'regime'], ['Rejim tespiti', 'FinansCore', 'regime'],
    ['Gizli fırsat', 'jarvisPicks', null], ['Sektör rotasyonu', null, null], ['Varlıklar arası', 'jarvisFinans', 'macroCtx'], ['Öncü-gecikmeli (Granger)', 'jarvisFinans2', 'leadLag'], ['Portföy dijital ikizi', 'jarvisFinans', 'paperText'],
    ['Gölge (sanal) işlem', 'jarvisFinans', 'paperText'], ['Karşıt zekâ', 'FinansCore', 'analyze'], ['Olasılık kalibrasyonu', 'FinansCore', 'calibration'], ['Uyarlamalı topluluk', 'FinansCore', 'analyze'], ['Oyun teorisi', null, null],
    ['Uzun vade (1–12 ay)', 'jarvisGelecek', 'longRun'], ['Kısa vade (1–72 saat)', 'jarvisFinans', 'analyzeAsset'], ['Anlık olay etkisi', 'jarvisFinans', 'alertSignal'], ['Söylenti ayırma (kaynak sayısı)', 'jarvisFinans', 'verifySource'], ['Manipülasyon filtresi', 'FinansCore', 'analyze'],
    ['Temel değerleme', null, null], ['Bilanço/kazanç istihbaratı', null, null], ['Token kilit açılımı', null, null], ['Türev (fonlama oranı)', 'jarvisFinans', 'scan'], ['Likidasyon riski', null, null],
    ['Kendi kendine öğrenme', 'jarvisFinans', 'resolveDue'], ['Tahmin karnesi', 'jarvisFinans', 'karneText'], ['Sesli uyarı', 'jarvisProaktif', 'card'], ['Kişisel yatırım hafızası', 'jarvisZihin', null], ['Sermaye koruma', 'jarvisFinans', 'portfolioCheck'],
    ['Beklenen değer (maliyet sonrası)', 'FinansCore', 'slippage'], ['Fırsat sıralama', 'jarvisPicks', null], ['Gelecek zaman çizelgesi', 'jarvisForecast', null], ['Otonom araştırma ajanları', 'jarvisFinans', 'scan'], ['Birleşik süper çekirdek', 'jarvisGelecek', 'mapText']];
  function mapRows() { return MAP.map(([ad, o, f], i) => ({ no: i + 1, ad, ok: !!o && has(o, f), motor: o ? (o + (f ? '.' + f : '')) : '—' })); }
  function mapText() { const R = mapRows(), ok = R.filter(r => r.ok); return `🌐 KÜRESEL GELECEK ÇEKİRDEĞİ — 60 motor: ${ok.length} çalışıyor (var olan motora bağlı), ${60 - ok.length} YOK\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${String(r.no).padStart(2, '0')} ${r.ad}${r.ok ? '' : ' — karşılığı yok (ücretsiz/güvenilir veri kaynağı gerekli)'}`).join('\n') + `\nPlanlı raporlar: ${S.get('rapor', true) ? 'AÇIK (08/12/18/22, uygulama açıkken)' : 'KAPALI'} · “uzun vade: bitcoin” · “finans raporu 08”`; }

  const _lc = localCommand;
  localCommand = t0 => {
    const raw = String(t0 || '').trim(), f = fold(raw).replace(/[?!.]+$/, '').trim(); let m;
    if ((m = raw.match(/^(?:satürn[, ]+)?(?:uzun vade(?: senaryoları| tahmini)?|6 ay(?:lık)? (?:ve )?12 ay(?:lık)?(?: tahmin)?|gelecek senaryoları)\s*[:\-]?\s*(.{2,30})$/i))) { const q = m[1].trim(); setTimeout(async () => { try { bubble('ai', await longText(q)); } catch (e) { bubble('ai', '⚠ Uzun vade: ' + e.message); } }, 10); return `🔭 ${q}: 30 gün → 12 ay senaryoları hesaplanıyor (Monte Carlo, yakınsamalı)…`; }
    if (/^(kuresel gelecek cekirdegi|global future super core|gelecek cekirdegi|60 motor|finans super cekirdek)$/.test(f)) return mapText();
    if (/^(planli raporlari|finans raporlarini|gunluk raporlari) (kapat|durdur)$/.test(f)) { S.set('rapor', false); return '🔕 Planlı finans raporları KAPALI.'; }
    if (/^(planli raporlari|finans raporlarini|gunluk raporlari) (ac|baslat)$/.test(f)) { S.set('rapor', true); return '🔔 Planlı finans raporları AÇIK (08:00 / 12:00 / 18:00 / 22:00, uygulama açıkken).'; }
    if ((m = f.match(/^finans raporu (08|8|12|18|22)$/))) { const sl = SLOT.find(s => s[0] === +m[1]); setTimeout(() => runSlot(sl, true), 10); return `🕗 ${m[1].padStart(2, '0')}:00 raporu hazırlanıyor…`; }
    return _lc(t0);
  };
  window.jarvisGelecek = { mcBoot, longRun, longText, mapRows, mapText, due, runSlot, SLOT };
})();
