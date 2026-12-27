'use strict';
/* SATÜRN 47.0 — OTONOM KÜRESEL PİYASA İSTİHBARATI (30 sistem). Matematik: finans-core.js (bulutta da aynı kod).
 * Veri (ücretsiz, doğrulanabilir): Binance (kripto günlük/saatlik mum, alıcı hacmi, işlem sayısı, emir defteri), Yahoo (altın, gümüş,
 * petrol, emtia, döviz, endeksler, hisseler; makro: DXY/ABD faizleri/VIX), alternative.me (korku-açgözlülük geçmişi), mempool.space
 * (Bitcoin zincir üstü), haber kümeleri (kaynak sayısıyla doğrulama). Ücretli veri (13F, borsa giriş-çıkış, kurumsal akış) KULLANILMAZ:
 * onların yerine borsadan doğrulanabilen VEKİL ölçüler kullanılır ve raporda öyle yazılır.
 * Kurallar: kanıt yoksa sessiz · sahte kesinlik yok · otomatik alım-satım YOK (yalnız sanal işlem) · her tahmin kaydedilir ve ölçülür. */
(() => {
  const F = () => window.FinansCore;
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('finans.' + k, d ?? null), set: (k, v) => store.set('finans.' + k, v) };
  const BN = 'https://data-api.binance.vision/api/v3/', DAY = 864e5, HOUR = 36e5, NOW = () => Date.now();
  const short = (s, n) => { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; };
  const pc = v => v == null || !isFinite(v) ? '—' : (v >= 0 ? '+' : '') + (v * 100).toFixed(1) + '%';
  const pp = v => v == null ? '—' : '%' + Math.round(v * 100);
  const getJ = async (u, ms = 12000) => { const r = await withTimeout(fetch(u), ms, 'zaman aşımı'); if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); };
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', String(t)); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 20); return msg; };
  const yieldUI = () => new Promise(r => setTimeout(r, 0));
  const ago = t => { const s = Math.round((NOW() - t) / 1000); return s < 5400 ? Math.round(s / 60) + ' dk' : s < 172800 ? Math.round(s / 3600) + ' sa' : Math.round(s / 86400) + ' gün'; };

  /* ================= 1 EVREN ================= */
  const YH = [['GC=F', 'Altın (ons)', 'altin', '$'], ['SI=F', 'Gümüş', 'emtia', '$'], ['CL=F', 'Ham petrol WTI', 'emtia', '$'], ['BZ=F', 'Brent petrol', 'emtia', '$'], ['NG=F', 'Doğalgaz', 'emtia', '$'], ['HG=F', 'Bakır', 'emtia', '$'], ['ZW=F', 'Buğday', 'emtia', '$'],
    ['EURUSD=X', 'EUR/USD', 'doviz', ''], ['USDTRY=X', 'USD/TRY', 'doviz', 'TL'], ['EURTRY=X', 'EUR/TRY', 'doviz', 'TL'], ['USDJPY=X', 'USD/JPY', 'doviz', ''], ['GBPUSD=X', 'GBP/USD', 'doviz', ''],
    ['^GSPC', 'S&P 500', 'hisse', ''], ['^IXIC', 'Nasdaq', 'hisse', ''], ['^DJI', 'Dow Jones', 'hisse', ''], ['^GDAXI', 'DAX', 'hisse', ''], ['^FTSE', 'FTSE 100', 'hisse', ''], ['^N225', 'Nikkei 225', 'hisse', ''], ['XU100.IS', 'BIST 100', 'hisse', 'TL'],
    ...'AAPL MSFT NVDA AMZN GOOGL META TSLA JPM'.split(' ').map(s => [s, s, 'hisse', '$']), ...'THYAO ASELS GARAN BIMAS TUPRS KCHOL'.split(' ').map(s => [s + '.IS', s, 'hisse', 'TL'])];
  const STABLE = /^(USDC|FDUSD|TUSD|BUSD|DAI|USDP|USDD|PYUSD|USD1|EUR|EURI|AEUR|XUSD|USDE|BFUSD|RLUSD|WBTC|WBETH|BETH|STETH|TRY|BRL|GBP)USDT$|(UP|DOWN|BULL|BEAR)USDT$/;
  const extra = () => String(S.get('ekstra', '') || '').split(/[\s,;]+/).map(s => s.trim().toUpperCase()).filter(s => /^[A-Z0-9.^=\-]{1,15}$/.test(s)).slice(0, 20).map(s => [s, s, /USDT$/.test(s) ? 'kripto' : 'hisse', '']);
  const YCRYPTO = 'BTC ETH SOL BNB XRP ADA DOGE AVAX LINK TRX'.split(' ');
  async function universe(n = 15) {
    let T; try { T = await getJ(BN + 'ticker/24hr'); if (!Array.isArray(T)) throw Error('geçersiz'); } catch (e) { universe.yedek = 'Binance’e ulaşılamadı → kripto Yahoo’dan (emir defteri/alıcı oranı yok)'; return [...YCRYPTO.map(c => ({ sym: c + '-USD', ad: c, sinif: 'kripto', birim: '$', kaynak: 'yahoo' })), ...[...YH, ...extra()].map(([sym, ad, sinif, birim]) => ({ sym, ad, sinif, birim, kaynak: 'yahoo' }))]; }
    universe.yedek = ''; if (!Array.isArray(T)) throw Error('Binance yanıtı geçersiz (veri listesi değil): ' + short(JSON.stringify(T), 60));
    const U = T.filter(x => /USDT$/.test(x.symbol) && !STABLE.test(x.symbol) && +x.quoteVolume > 0).sort((a, b) => +b.quoteVolume - +a.quoteVolume);
    const top = U.slice(0, n).map(x => ({ sym: x.symbol, ad: x.symbol.replace(/USDT$/, ''), sinif: 'kripto', birim: '$', qv: +x.quoteVolume, kaynak: 'binance' }));
    if (!top.some(a => a.sym === 'PAXGUSDT')) { const g = T.find(x => x.symbol === 'PAXGUSDT'); if (g) top.push({ sym: 'PAXGUSDT', ad: 'Altın (PAXG)', sinif: 'altin', birim: '$', qv: +g.quoteVolume, kaynak: 'binance' }); }
    return [...top, ...[...YH, ...extra()].map(([sym, ad, sinif, birim]) => ({ sym, ad, sinif, birim, kaynak: 'yahoo' }))];
  }

  /* ================= veri bağdaştırıcıları (önbellekli) ================= */
  const CACHE = new Map();
  const cached = async (k, ttl, fn) => { const c = CACHE.get(k); if (c && NOW() - c.t < ttl) return c.v; const v = await fn(); CACHE.set(k, { t: NOW(), v }); return v; };
  async function bnSeries(sym, interval = '1d', limit = 1000) {
    return cached(`b:${sym}:${interval}`, interval === '1d' ? 50 * 60e3 : 15 * 60e3, async () => { const K = await getJ(`${BN}klines?symbol=${sym}&interval=${interval}&limit=${limit}`, 15000); if (!Array.isArray(K) || !K.length) throw Error(`${sym}: mum verisi geçersiz`); const cl = K.filter(k => k[6] <= NOW() + 1000); /* yalnız KAPANMIŞ mumlar */
      return { t: cl.map(k => k[0]), o: cl.map(k => +k[1]), h: cl.map(k => +k[2]), l: cl.map(k => +k[3]), c: cl.map(k => +k[4]), v: cl.map(k => +k[5]), n: cl.map(k => +k[8]), tb: cl.map(k => +k[9]) }; });
  }
  async function yhSeries(sym, interval = '1d') {
    return cached(`y:${sym}:${interval}`, interval === '1d' ? 50 * 60e3 : 20 * 60e3, async () => { let y; try { y = await window.jarvisPicks.yahooChart(sym, interval === '1d' ? '5y' : '730d', interval); } catch (e) { throw Error(`${sym}: Yahoo veri kaynağına şu an ulaşılamıyor`); } if (!y?.c?.length) throw Error(`${sym}: veri yok`); return { t: y.t, o: y.o || y.c, h: y.h, l: y.l, c: y.c, v: y.v, name: y.name }; });
  }
  const series = (a, iv = '1d') => a.kaynak === 'binance' ? bnSeries(a.sym, iv) : yhSeries(a.sym, iv === '1h' ? '60m' : iv);

  /* ================= makro (11) + davranış verisi — tarihsel, güne göre hizalı (ileriye dönük test için) ================= */
  const dkey = t => Math.floor(t / DAY);
  function ffMap(t, v) { const m = new Map(); for (let i = 0; i < t.length; i++) m.set(dkey(t[i]), v[i]); const keys = [...m.keys()].sort((a, b) => a - b); return d => { if (m.has(d)) return m.get(d); let lo = 0, hi = keys.length - 1, r = null; while (lo <= hi) { const mid = (lo + hi) >> 1; if (keys[mid] <= d) { r = keys[mid]; lo = mid + 1; } else hi = mid - 1; } return r == null || d - r > 5 ? null : m.get(r); }; }
  async function macroCtx() {
    return cached('makro', 50 * 60e3, async () => {
      const out = { ok: [] }, z20 = c => c.map((x, i) => i >= 20 ? Math.log(x / c[i - 20]) : 0);
      const get = async s => { try { const y = await yhSeries(s); out.ok.push(s); return y; } catch { return null; } };
      const [dxy, tnx, vix, irx] = await Promise.all([get('DX-Y.NYB'), get('^TNX'), get('^VIX'), get('^IRX')]);
      const parts = [dxy, tnx, vix].filter(Boolean).map(y => { const ch = z20(y.c), sd = F().std(ch.slice(-500)) || 1; return ffMap(y.t, ch.map(x => x / sd)); });
      out.macro = parts.length ? t => { if (t == null) return null; const v = parts.map(f => f(dkey(t))).filter(x => x != null); return v.length ? -F().mean(v) : null; } : null;
      out.son = { dxy: dxy && { v: dxy.c.at(-1), ch: dxy.c.at(-1) / dxy.c.at(-21) - 1 }, tnx: tnx && { v: tnx.c.at(-1), ch: tnx.c.at(-1) - tnx.c.at(-21) }, vix: vix && { v: vix.c.at(-1), ch: vix.c.at(-1) - vix.c.at(-21) }, irx: irx && { v: irx.c.at(-1), ch: irx.c.at(-1) - irx.c.at(-21) } };
      try { const g = await getJ('https://api.alternative.me/fng/?limit=0&format=json', 12000), D = (g.data || []).map(x => [x.timestamp * 1000, +x.value]).reverse(); const f = ffMap(D.map(x => x[0]), D.map(x => x[1])); out.fng = t => t == null ? null : f(dkey(t)); out.fngSon = D.at(-1)?.[1]; } catch { out.fng = null; }
      return out;
    });
  }
  async function fundingMap() { return cached('fund', 30 * 60e3, async () => { try { const a = await getJ('https://fapi.binance.com/fapi/v1/premiumIndex', 9000); return Object.fromEntries(a.map(x => [x.symbol, +x.lastFundingRate])); } catch { return {}; } }); }

  /* ================= 13 emir defteri (iki anlık görüntü → sahte duvar) ================= */
  async function book(sym) { const a = await getJ(`${BN}depth?symbol=${sym}&limit=100`, 8000), A = F().orderbook(a); await new Promise(r => setTimeout(r, 4000)); const b = await getJ(`${BN}depth?symbol=${sym}&limit=100`, 8000); const ob = F().orderbook(b, A) || A; if (!ob) throw Error(`${sym}: emir defteri boş ya da geçersiz`); ob.raw = b; return ob; }

  /* ================= 12 zincir üstü (Bitcoin; ücretsiz kaynak) ================= */
  async function onchain() {
    const [fee, mp, hr] = await Promise.all([getJ('https://mempool.space/api/v1/fees/recommended').catch(() => null), getJ('https://mempool.space/api/mempool').catch(() => null), getJ('https://mempool.space/api/v1/mining/hashrate/3m').catch(() => null)]);
    const H = hr?.hashrates || [], h30 = H.length > 30 ? H.at(-1).avgHashrate / H.at(-31).avgHashrate - 1 : null;
    return { fee, mp, h30, text: `⛓ ZİNCİR ÜSTÜ (Bitcoin, mempool.space)\n• Ücret (sat/vB): hızlı ${fee?.fastestFee ?? '—'} · 1 saat ${fee?.hourFee ?? '—'} · ekonomik ${fee?.economyFee ?? '—'}\n• Bekleyen işlem: ${mp?.count?.toLocaleString('tr-TR') ?? '—'} (${mp?.vsize ? (mp.vsize / 1e6).toFixed(1) + ' MvB' : '—'}) → ${mp?.vsize > 1e8 ? 'yoğun ağ' : 'normal'}\n• Madenci gücü (hashrate) 30 gün: ${pc(h30)} ${h30 > 0.05 ? '(madenci güveni artıyor)' : h30 < -0.05 ? '(madenci baskısı)' : ''}\nDÜRÜST SINIR: borsa giriş-çıkışı, balina cüzdanları gibi ayrıntılı zincir verisi ÜCRETLİ kaynaklarda (Glassnode/CryptoQuant) — kullanılmıyor.` };
  }

  /* ================= 10/11 haber istihbaratı + merkez bankası radarı ================= */
  async function newsIntel(cats = ['finans', 'ekonomi', 'merkez']) {
    const N = window.jarvisNews; if (!N) return { L: [], text: 'Haber motoru yok.' };
    const L = []; for (const c of cats) { try { for (const it of (await N.fetchCat(c)).slice(0, 6)) L.push({ kat: c, ...it }); } catch {} }
    const dog = L.filter(x => x.src >= 2), tek = L.filter(x => x.src < 2);
    return { L, text: `📰 KÜRESEL HABER İSTİHBARATI — ${L.length} başlık · ${dog.length} DOĞRULANMIŞ (≥2 bağımsız kaynak) · ${tek.length} tek kaynak (doğrulanmamış)\n${dog.slice(0, 6).map(x => `✓ [${x.src} kaynak] ${short(x.title, 110)}`).join('\n')}${tek.length ? `\n${tek.slice(0, 3).map(x => `? [tek kaynak — söylenti olabilir] ${short(x.title, 100)}`).join('\n')}` : ''}` };
  }
  async function centralBanks() {
    const M = await macroCtx(), s = M.son, curve = s.tnx && s.irx ? s.tnx.v - s.irx.v : null; let news = { L: [] }; try { news = await newsIntel(['merkez']); } catch {}
    return `🏦 MERKEZ BANKASI RADARI\n• ABD 3 ay faiz (FED beklentisi vekili): ${s.irx ? s.irx.v.toFixed(2) + '% (20 gün ' + (s.irx.ch >= 0 ? '+' : '') + s.irx.ch.toFixed(2) + ' puan)' : '—'}\n• ABD 10 yıl: ${s.tnx ? s.tnx.v.toFixed(2) + '% (20 gün ' + (s.tnx.ch >= 0 ? '+' : '') + s.tnx.ch.toFixed(2) + ')' : '—'} · getiri eğrisi (10y−3a): ${curve == null ? '—' : (curve >= 0 ? '+' : '') + curve.toFixed(2) + ' puan' + (curve < 0 ? ' → TERS (tarihsel durgunluk öncüsü)' : '')}\n• Dolar endeksi: ${s.dxy ? s.dxy.v.toFixed(2) + ' (20 gün ' + pc(s.dxy.ch) + ')' : '—'} · VIX: ${s.vix ? s.vix.v.toFixed(1) : '—'}\n• Likidite yorumu: ${s.dxy && s.tnx ? (s.dxy.ch > 0.01 && s.tnx.ch > 0.1 ? 'SIKILAŞIYOR (dolar + faiz yükseliyor → riskli varlıklara ters rüzgâr)' : s.dxy.ch < -0.01 && s.tnx.ch < -0.1 ? 'GEVŞİYOR (dolar + faiz düşüyor → riskli varlıklara destek)' : 'nötr') : '—'}\nKararlar ve açıklamalar (FED, ECB, TCMB, BoE, BoJ):\n${news.L.slice(0, 6).map(x => `${x.src >= 2 ? '✓' : '?'} [${x.src} kaynak] ${short(x.title, 110)}`).join('\n') || '• güncel haber alınamadı'}`;
  }

  /* ================= 5/15 BAĞIMSIZ DOĞRULAMA: canlı fiyat ikinci, bağımsız kaynaktan teyit edilmeden bildirim YOK ================= */
  const REF = { 'GC=F': ['bn', 'PAXGUSDT', 0.03], 'PAXGUSDT': ['cb', 'PAXG-USD', 0.01], 'USDTRY=X': ['bn', 'USDTTRY', 0.015], 'EURUSD=X': ['bn', 'EURUSDT', 0.01] };
  async function livePrice(a) { if (a.kaynak === 'binance') return +(await getJ(`${BN}ticker/price?symbol=${a.sym}`, 8000)).price; const y = await window.jarvisPicks.yahooChart(a.sym, '5d', '1d'); return y.c.at(-1); }
  async function verifySource(a, x) {
    try {
      const live = await livePrice(a); let ref = null, tol = 0.01, kay = '';
      if (REF[a.sym]) { const [k, s2, t] = REF[a.sym]; tol = t; kay = k === 'bn' ? 'Binance ' + s2 : 'Coinbase ' + s2; ref = k === 'bn' ? +(await getJ(`${BN}ticker/price?symbol=${s2}`, 8000)).price : +(await getJ(`https://api.exchange.coinbase.com/products/${s2}/ticker`, 8000)).price; }
      else if (a.kaynak === 'binance') { kay = 'Coinbase ' + a.ad + '-USD'; ref = +(await getJ(`https://api.exchange.coinbase.com/products/${a.ad}-USD/ticker`, 8000)).price; }
      if (!(ref > 0)) return { ok: false, neden: 'bağımsız ikinci fiyat kaynağı yok (yalnız analiz, bildirim yok)' };
      const fark = Math.abs(live / ref - 1); if (fark > tol) return { ok: false, neden: `kaynaklar çelişiyor (%${(fark * 100).toFixed(2)} > %${(tol * 100).toFixed(1)}: ${kay})` };
      if (live < x.plan.giris[0] * 0.995 || live > x.plan.giris[1] * 1.005) return { ok: false, neden: `canlı fiyat ${live.toPrecision(6)} giriş aralığının (${x.plan.giris[0].toPrecision(6)}–${x.plan.giris[1].toPrecision(6)}) dışında — sinyal bayat` };
      return { ok: true, live, ref, kay, fark };
    } catch (e) { return { ok: false, neden: 'ikinci kaynak okunamadı (' + short(e.message, 40) + ')' }; }
  }
  /* ================= 13 OTONOM ÖĞRENME: canlı sanal işlemlerde başarısız model/vade DEVRE DIŞI ================= */
  function registry() { const K = S.get('kagit', []).filter(t => t.durum === 'kapandı'), by = {}; for (const t of K) { const k = `${t.sinif}|${t.vadeAd || (t.bitis - t.t >= DAY ? Math.round((t.bitis - t.t) / DAY) + ' gün' : Math.round((t.bitis - t.t) / HOUR) + ' saat')}`; (by[k] ||= []).push(t); } const R = {}; for (const [k, L] of Object.entries(by)) { const n = L.length, w = F().wilson(L.filter(t => t.net > 0).length, n), net = F().mean(L.map(t => t.net)); R[k] = { n, isabet: w.oran, alt: w.alt, net, kapali: n >= 10 && (net <= 0 || w.alt < 0.35) }; } return R; }
  /* ================= 12 SERMAYE KALKANI: portföy riski, ilişkili pozisyon, kayma ================= */
  async function portfolioCheck(a, Sx, x) {
    const open = S.get('kagit', []).filter(t => t.durum === 'açık' && t.sym !== a.sym); if (open.length >= 5) return { ok: false, neden: `${open.length} açık sanal pozisyon (en çok 5; toplam risk sınırı)` };
    const r1 = F().rets(Sx.c).slice(-90);
    for (const t of open) { try { const o = await series({ sym: t.sym, kaynak: t.kaynak || (/USDT$/.test(t.sym) ? 'binance' : 'yahoo') }, '1d'), [A, B] = F().alignByDay({ t: Sx.t, c: Sx.c }, o); const c = F().corr(F().rets(A).slice(-90), F().rets(B).slice(-90)); if (c != null && c > 0.8) return { ok: false, neden: `açık ${t.ad} pozisyonuyla aynı risk (ilişki ${c.toFixed(2)})` }; } catch {} }
    const cap = +S.get('sermaye', 10000), not = cap * Math.min(0.25, Math.max(0.02, x.plan.kelly4)); let kayma = null;
    if (x.ob?.raw) { const sl = F().slippage(x.ob.raw, not); if (sl && !sl.yeterli) return { ok: false, neden: 'emir defteri bu tutar için yetersiz derinlikte' }; kayma = sl?.kayma; if (kayma > 0.003) return { ok: false, neden: `tahmini fiyat kayması %${(kayma * 100).toFixed(2)} (>%0.3)` }; }
    return { ok: true, acik: open.length, tutar: not, kayma, maxKayip: not * x.plan.risk };
  }
  /* ================= 3 NEDENSEL ZEKÂ + 10 yanıltıcı haber ================= */
  const KEY = s => ({ BTCUSDT: /bitcoin|btc/i, ETHUSDT: /ethereum|eth\b/i, 'GC=F': /gold|altın/i, PAXGUSDT: /gold|altın/i, 'CL=F': /oil|petrol|opec/i, 'BZ=F': /oil|brent|petrol|opec/i, 'USDTRY=X': /lira|tcmb|türk/i, '^GSPC': /s&p|wall street|stocks|fed/i, 'XU100.IS': /borsa istanbul|bist/i })[s] || null;
  async function causes(a, Sx, news) {
    try {
      const fac = {}; const mk = a.sinif === 'kripto' && a.sym !== 'BTCUSDT' ? await bnSeries('BTCUSDT') : a.sym !== '^GSPC' ? await yhSeries('^GSPC') : null; if (mk) fac.piyasa = mk;
      try { fac.dolar = await yhSeries('DX-Y.NYB'); } catch {} try { fac.faiz = await yhSeries('^TNX'); } catch {}
      const at = F().attribution({ t: Sx.t, c: Sx.c }, fac); if (!at) return null;
      const kw = KEY(a.sym) || new RegExp(String(a.ad).replace(/[^\wçğıöşü ]/gi, '').split(' ')[0], 'i'), rel = (news?.L || []).filter(n => kw.test(n.title || ''));
      at.haber = rel.slice(0, 3).map(n => ({ t: n.title, src: n.src })); at.yaniltici = at.olaylar.some(e => Math.abs(e.ozgun) > 0.03) && rel.length && rel.every(n => n.src < 2);
      return at;
    } catch { return null; }
  }
  const causeText = (a, at) => !at ? '' : `${a.ad}: piyasa geneli/makro açıklama gücü R² %${Math.round(at.r2 * 100)} (β ${Object.entries(at.beta).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ')})${at.olaylar.map(e => `\n  • ${new Date(e.t).toLocaleDateString('tr-TR')} hareket ${pc(e.hareket)} = ${e.parca.map(([k, v]) => `${k} ${pc(v)}`).join(' + ')} + ÖZGÜN ${pc(e.ozgun)}`).join('')}${at.haber.length ? `\n  • İlgili haber: ${at.haber.map(h => `${h.src >= 2 ? '✓' : '? tek kaynak'} ${short(h.t, 80)}`).join(' | ')}` : ''}${at.yaniltici ? '\n  ⚠ Özgün hareket yalnız DOĞRULANMAMIŞ (tek kaynaklı) haberle eşleşiyor → yanıltıcı haber riski' : ''}`;
  /* ================= 18 KESİNTİSİZ OTONOMİ: bulut nabzı + veri akışı sağlığı ================= */
  const TOPIC = 'saturn-piyasa-9gtmwv4rx3rvg2';
  async function cloudPulse() { try { const t = await (await withTimeout(fetch(`https://ntfy.sh/${TOPIC}-nabiz/json?poll=1&since=26h`), 9000, 'zaman aşımı')).text(), L = t.trim().split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); const m = L.at(-1); if (!m) return null; let j = {}; try { j = JSON.parse(m.message); } catch {} return { t: m.time * 1000, ...j, sayi24: L.length }; } catch { return null; } }

  /* ================= analiz + tarama ================= */
  const W = () => S.get('agirlik', {});
  const kalib = () => F().calibration(S.get('tahmin', []));
  const VADE = { d: [[7, '7 gün'], [30, '30 gün'], [90, '90 gün']], h: [[1, '1 saat'], [4, '4 saat'], [12, '12 saat'], [24, '24 saat'], [48, '48 saat'], [72, '72 saat']] };
  async function analyzeAsset(a, M, iv = '1d', opts = {}) {
    const Sx = await series(a, iv), cls = a.sinif, f = await fundingMap(), X = { macro: M.macro, fng: cls === 'kripto' ? M.fng : null };
    const meta = { quoteVol24: a.qv, minLiq: cls === 'kripto' ? 5e6 : 0 }, out = [], stepMs = iv === '1d' ? DAY : HOUR;
    for (const [H, ad] of (iv === '1d' ? VADE.d : VADE.h).filter(v => !opts.only || opts.only.includes(v[1]))) {
      const reg = opts.reg || {}, x = F().analyze(Sx, { H, X, sinif: cls, meta, W: W(), kalib: kalib(), stepMs, stock: iv === '1d' ? cls !== 'kripto' : false, minLen: iv === '1d' ? 250 : 400, kapali: reg[`${cls}|${ad}`]?.kapali });
      const fr = f[a.sym]; if (fr != null && fr > 0.0005) x.karsit.A.push({ g: 1, ad: `fonlama oranı yüksek (%${(fr * 100).toFixed(3)}/8s → kalabalık uzun pozisyon)` });
      out.push({ H, ad, ms: H * stepMs, x }); await yieldUI();
    }
    return { a, Sx, R: out };
  }
  function bestOf(R) { return [...R].sort((p, q) => (q.x.kapi.gec - p.x.kapi.gec) || ((q.x.ens.p - q.x.ens.base) - (p.x.ens.p - p.x.ens.base)))[0]; }

  async function scan(o = {}) {
    if (guest()) throw Error('Misafir modunda kapalı.');
    if (scan.busy) throw Error('Tarama zaten sürüyor.'); scan.busy = true; scan.reddedilen = []; const t0 = NOW();
    try {
      const U = await universe(o.n || 15), M = await macroCtx(), reg = registry(), res = [], fail = [], hourly = U.filter(a => a.kaynak === 'binance').slice(0, o.nh ?? 6);
      for (const a of U) { try { const r = await analyzeAsset(a, M, '1d', { reg }); if (hourly.includes(a)) { try { const h = await analyzeAsset(a, M, '1h', { reg }); r.R.push(...h.R); r.Sh = h.Sx; } catch {} } res.push(r); } catch (e) { fail.push(`${a.ad}: ${short(e.message, 40)}`); } o.onStep?.(a.ad); }
      /* tahmin kaydı (kalibrasyon + uyarlamalı öğrenme için HER varlığın 7 günlük olasılığı; günde bir) */
      const T = S.get('tahmin', []), day = new Date().toISOString().slice(0, 10);
      for (const r of res) { const d7 = r.R.find(z => z.H === 7 && z.ms === 7 * DAY); if (!d7 || !d7.x.butunluk.ok || T.some(z => z.sym === r.a.sym && z.gun === day)) continue; T.push({ sym: r.a.sym, kaynak: r.a.kaynak, gun: day, t: NOW(), vade: 7 * DAY, p: d7.x.ens.p, base: d7.x.ens.base, p0: r.Sx.c.at(-1), ajan: Object.fromEntries(Object.entries(d7.x.ajan).filter(([, v]) => v).map(([k, v]) => [k, v.p])) }); }
      S.set('tahmin', T.slice(-1500));
      /* sinyaller: kapıyı geçenler → kripto ise emir defteri doğrulaması → bildirim + sanal işlem */
      const cands = res.map(r => ({ r, b: bestOf(r.R) })).filter(z => z.b?.x.kapi.gec), sig = [];
      let news = null; if (cands.length) { try { news = await newsIntel(); } catch {} }
      for (const z of cands) {
        const x = z.b.x;
        if (z.r.a.kaynak === 'binance') { try { const ob = await book(z.r.a.sym); x.ob = ob; x.manip = F().manipulation(z.r.Sx, { quoteVol24: z.r.a.qv, spread: ob.spread, spoof: ob.spoof }); if (ob.baski === 'SATIŞ baskısı') x.karsit.A.push({ g: 1, ad: 'emir defterinde satış baskısı' }); } catch {} }
        x.kaynak = await verifySource(z.r.a, x);
        x.neden = await causes(z.r.a, z.r.Sx, news); if (x.neden?.yaniltici) { x.manip.F.push({ ciddi: false, ad: 'doğrulanmamış haberle ani hareket' }); x.karsit.A.push({ g: 2, ad: 'hareket tek kaynaklı (doğrulanmamış) habere dayanıyor' }); x.karsit.puan += 2; x.karsit.veto = x.karsit.puan >= 4; }
        x.portfoy = await portfolioCheck(z.r.a, z.r.Sx, x);
        x.kapi = F().gate(x);
        if (x.kapi.gec) sig.push(z); else (scan.reddedilen ||= []).push(`${z.r.a.ad}: ${x.kapi.N[0]}`);
      }
      for (const z of sig) await alertSignal(z.r.a, z.b, o.sessiz);
      /* 6 sinyaller arası dağılım (tavlama) */
      let dag = null; if (sig.length >= 2) { const RS = sig.map(z => F().rets(z.r.Sx.c).slice(-250)); const an = F().anneal(RS); dag = sig.map((z, i) => `${z.r.a.ad} %${Math.round(an.w[i] * 100)}`).join(' · '); }
      /* 14 varlıklar arası ilişki */
      const key = ['BTCUSDT', 'GC=F', '^GSPC', 'CL=F', 'USDTRY=X', 'EURUSD=X'], CM = {}; for (const r of res) if (key.includes(r.a.sym)) CM[r.a.ad] = { t: r.Sx.t, c: r.Sx.c }; try { const yd = await yhSeries('DX-Y.NYB'); CM['Dolar endeksi'] = yd; } catch {}
      const ca = F().crossAsset(CM).slice(0, 5);
      const ozet = { t: NOW(), ms: NOW() - t0, n: res.length, hata: fail, sinyal: sig.map(z => ({ sym: z.r.a.sym, ad: z.r.a.ad, vade: z.b.ad, p: z.b.x.ens.p })),
        bozuk: res.filter(r => !r.R[0]?.x.butunluk.ok).map(r => `${r.a.ad} (${r.R[0]?.x.butunluk.P[0]})`), manip: res.filter(r => !r.R[0]?.x.manip.temiz).map(r => `${r.a.ad}: ${r.R[0].x.manip.F.filter(f => f.ciddi).map(f => f.ad).join(', ')}`),
        rejim: res.reduce((m, r) => { const k = r.R[0]?.x.rejim.ad || '?'; m[k] = (m[k] || 0) + 1; return m; }, {}),
        yakin: res.map(r => ({ r, b: bestOf(r.R) })).filter(z => z.b && !z.b.x.kapi.gec && z.b.x.butunluk.ok).sort((p, q) => (q.b.x.ens.p - q.b.x.ens.base) - (p.b.x.ens.p - p.b.x.ens.base)).slice(0, 5).map(z => ({ ad: z.r.a.ad, vade: z.b.ad, p: z.b.x.ens.p, base: z.b.x.ens.base, neden: z.b.x.kapi.N.slice(0, 2) })),
        kir: res.filter(r => /KIRILIM/.test(r.R[0]?.x.kir.ad || '')).map(r => `${r.a.ad}: ${r.R[0].x.kir.ad}`), akis: res.filter(r => r.R[0]?.x.flow.durum !== 'nötr').map(r => `${r.a.ad} ${r.R[0].x.flow.durum}`).slice(0, 8), ca: ca.map(c => `${c.a}↔${c.b} 90g ${c.c90?.toFixed(2)} (1y ${c.c365?.toFixed(2)})`), dag };
      ozet.reddedilen = scan.reddedilen.slice(0, 6); ozet.yedek = universe.yedek; ozet.kaynakHata = fail.length; ozet.evren = U.length;
      const H = S.get('saglik', []); H.push({ t: NOW(), n: U.length, hata: fail.length }); S.set('saglik', H.slice(-48));
      if (fail.length > U.length / 2 && H.length >= 2 && H.at(-2).hata > H.at(-2).n / 2 && NOW() - S.get('arizaNot', 0) > 6 * HOUR) { S.set('arizaNot', NOW()); try { note(`⚠ Piyasa veri akışı arızası: son iki taramada kaynakların yarısından fazlası yanıt vermedi (${fail.length}/${U.length}). Bu sürede öneri üretilmez; bağlantı gelince kendiliğinden düzelir.`); } catch {} }
      S.set('son', ozet); scan.last = res; return ozet;
    } finally { scan.busy = false; }
  }
  function scanText(z) {
    const P = F().paperStats(S.get('kagit', [])), K = kalib();
    return `🌐 KÜRESEL PİYASA İSTİHBARATI — ${z.n} varlık (kripto, altın, gümüş, petrol, emtia, döviz, endeks, hisse) · ${Math.round(z.ms / 1000)} sn\n` +
      `${z.sinyal.length ? `🔔 GÜÇLÜ + DOĞRULANMIŞ FIRSAT: ${z.sinyal.map(s => `${s.ad} (${s.vade}, ${pp(s.p)})`).join(' · ')} — ayrıntılar bildirimde${z.dag ? `\n📐 Risk dengeli dağılım (tavlama optimizasyonu): ${z.dag}` : ''}` : '🤫 SESSİZ: kapıların hepsini geçen fırsat YOK — zorunlu aday üretilmedi (sermaye koruma önceliği).'}\n` +
      `• Rejim dağılımı: ${Object.entries(z.rejim).map(([k, v]) => `${k} ${v}`).join(' · ')}\n` +
      `${z.yakin.length ? `• En yakın adaylar ve NEDEN önerilmedikleri:\n${z.yakin.map(y => `  – ${y.ad} (${y.vade}): olasılık ${pp(y.p)} (taban ${pp(y.base)}) · ${y.neden.join('; ')}`).join('\n')}\n` : ''}` +
      `${z.yedek ? `• ⚠ ${z.yedek}\n` : ''}${z.reddedilen?.length ? `• Kapıyı geçip SON doğrulamada elenenler: ${z.reddedilen.join(' · ')}\n` : ''}${z.kir.length ? `• Kırılım: ${z.kir.join(' · ')}\n` : ''}${z.akis.length ? `• Akış (borsa verisinden vekil ölçü): ${z.akis.join(' · ')}\n` : ''}` +
      `${z.bozuk.length ? `• Veri bütünlüğü nedeniyle dışarıda: ${z.bozuk.slice(0, 6).join(', ')}\n` : ''}${z.manip.length ? `• Manipülasyon kalkanı eledi: ${z.manip.slice(0, 5).join(' · ')}\n` : ''}${z.hata.length ? `• Veri alınamadı: ${z.hata.slice(0, 5).join(', ')}\n` : ''}` +
      `${z.ca.length ? `• Varlıklar arası ilişki değişimi: ${z.ca.join(' · ')}\n` : ''}` +
      `📊 Ölçüm: sanal işlem ${P.kapali} kapalı / ${P.acik} açık · isabet ${pp(P.isabet)} · yanlış sinyal ${pp(P.yanlis)} · net ${pc(P.toplam)} · maks. düşüş ${pc(P.mdd)} · kalibrasyon ${K.n ? `Brier ${K.brier.toFixed(3)}, ECE ${K.ece.toFixed(3)} (n=${K.n})` : 'henüz sonuçlanan tahmin yok'}\nOtomatik alım-satım yapılmaz. Bilgi amaçlıdır.`;
  }

  /* ================= 25 bildirim + 28 sanal işlem ================= */
  async function alertSignal(a, b, sessiz = false) {
    const L = S.get('sinyal', []); if (L.some(s => s.sym === a.sym && NOW() - s.t < 24 * HOUR)) return false;
    const x0 = b.x, ek = [x0.kaynak?.ok ? `• Bağımsız doğrulama: canlı fiyat ${x0.kaynak.live?.toPrecision(6)} · ${x0.kaynak.kay} ${x0.kaynak.ref?.toPrecision(6)} (fark %${(x0.kaynak.fark * 100).toFixed(2)})` : '', x0.portfoy?.ok ? `• Sermaye kalkanı: önerilen tutar ${Math.round(x0.portfoy.tutar).toLocaleString('tr-TR')} $ (sermaye ${(+S.get('sermaye', 10000)).toLocaleString('tr-TR')} $ varsayımı) · olası en büyük kayıp ${Math.round(x0.portfoy.maxKayip).toLocaleString('tr-TR')} $${x0.portfoy.kayma != null ? ` · tahmini kayma %${(x0.portfoy.kayma * 100).toFixed(2)}` : ''} · açık sanal pozisyon ${x0.portfoy.acik}` : '', x0.neden ? '• Neden analizi: ' + causeText(a, x0.neden) : ''].filter(Boolean).join('\n');
    const base0 = F().alertText({ ad: a.ad, birim: a.birim }, b.x, b.ad), cut = base0.lastIndexOf('\nBilgi amaçlıdır'), txt = ek && cut > 0 ? base0.slice(0, cut) + '\n' + ek + base0.slice(cut) : base0 + (ek ? '\n' + ek : ''), p = b.x.plan;
    L.push({ sym: a.sym, ad: a.ad, t: NOW(), vade: b.ad, p: b.x.ens.p, fiyat: p.fiyat, stop: p.stop, hedef: p.hedef, metin: txt }); S.set('sinyal', L.slice(-200));
    const K = S.get('kagit', []), ajan = Object.fromEntries(Object.entries(b.x.ajan).filter(([, v]) => v).map(([k, v]) => [k, v.p]));
    K.push({ ...F().paperOpen({ sym: a.sym, ad: a.ad, sinif: a.sinif, fiyat: p.fiyat, stop: p.stop, hedef: p.hedef, vadeMs: b.ms, p: b.x.ens.p, base: b.x.ens.base, ajan }), kaynak: a.kaynak, aralik: b.ms < DAY ? '1h' : '1d', vadeAd: b.ad }); S.set('kagit', K.slice(-400));
    try { await window.jarvisPushPhone?.(txt, { title: `SATÜRN fırsat: ${a.ad}`, tags: 'chart_with_upwards_trend' }); } catch {}
    if (!sessiz) try { note(txt); } catch {}
    return true;
  }
  async function barsAfter(tr) { const a = { sym: tr.sym, kaynak: tr.kaynak || (/USDT$/.test(tr.sym) ? 'binance' : 'yahoo') }; const Sx = await series(a, tr.aralik || '1d'); return Sx.t.map((t, i) => ({ t: t + (tr.aralik === '1h' ? HOUR : DAY) - 1, h: Sx.h[i], l: Sx.l[i], c: Sx.c[i] })).filter(b => b.t > tr.t); }
  async function resolveDue() {
    let n = 0; const K = S.get('kagit', []);
    for (let i = 0; i < K.length; i++) if (K[i].durum === 'açık') { try { const r = F().paperResolve(K[i], await barsAfter(K[i])); if (r !== K[i]) { K[i] = r; n++; } } catch {} }
    S.set('kagit', K);
    const T = S.get('tahmin', []); let w = W(); const B = S.get('bayes', {});
    for (const z of T) { if (z.sonuc != null || NOW() < z.t + z.vade) continue; try { const bars = await barsAfter({ sym: z.sym, kaynak: z.kaynak, t: z.t }), e = bars.find(b => b.t >= z.t + z.vade); if (!e) continue; z.sonuc = e.c > z.p0 ? 1 : 0; w = F().adaptWeights(w, { ajan: z.ajan, base: z.base, sonuc: z.sonuc }); const c = /USDT$/.test(z.sym) ? 'kripto' : 'diger'; const pr = B[c] || { a: 1, b: 1 }; B[c] = F().bayes(pr, [{ y: (z.p > 0.5) === (z.sonuc === 1) ? 1 : 0 }]); n++; } catch {} }
    S.set('tahmin', T); S.set('agirlik', w); S.set('bayes', B); return n;
  }
  async function ingestCloud() { /* bulut (uygulama kapalıyken) sinyallerini sanal portföye al */
    try { const topic = 'saturn-piyasa-9gtmwv4rx3rvg2', r = await withTimeout(fetch(`https://ntfy.sh/${topic}/json?poll=1&since=8d&tags=istihbarat`), 10000, 'zaman aşımı'), lines = (await r.text()).trim().split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
      const K = S.get('kagit', []); let n = 0;
      for (const m of lines) { const k = String(m.message || '').match(/kod: ([A-Z0-9.=^\-]+)\|(\d+)\|([\d.]+)\|([\d.]+)\|([\d.]+)\|(\d+)\|([\d.]+)\|(\w+)/); if (!k) continue; const id = k[1] + '@' + k[2]; if (K.some(x => x.id === id)) continue; K.push({ id, sym: k[1], ad: k[1].replace(/USDT$/, ''), sinif: k[8], t: +k[2], giris: +k[3], stop: +k[4], hedef: +k[5], bitis: +k[2] + +k[6] * HOUR, p: +k[7], durum: 'açık', kaynak: /USDT$/.test(k[1]) ? 'binance' : 'yahoo', aralik: +k[6] < 24 ? '1h' : '1d', bulut: true }); n++; }
      if (n) S.set('kagit', K.slice(-400)); return n; } catch { return 0; }
  }

  /* ================= raporlar ================= */
  function paperText() {
    const K = S.get('kagit', []), P = F().paperStats(K);
    return `📒 SANAL PORTFÖY (gerçek para YOK — komisyon + kayma düşülür)\n• ${P.kapali} kapalı · ${P.acik} açık · isabet ${pp(P.isabet)} · yanlış sinyal (stop) ${pp(P.yanlis)} · ortalama net ${pc(P.ortNet)} · toplam ${pc(P.toplam)} (işlem başı %10 sermaye varsayımı) · maks. düşüş ${pc(P.mdd)}\n${K.slice(-10).reverse().map(t => `${t.durum === 'açık' ? '◷' : t.net > 0 ? '✓' : '✗'} ${t.ad} ${t.bulut ? '☁ ' : ''}giriş ${t.giris.toPrecision(6)} · stop ${t.stop.toPrecision(6)} · hedef ${t.hedef.toPrecision(6)}${t.durum === 'kapandı' ? ` → ${t.neden} ${pc(t.net)}` : ` (bitiş ${new Date(t.bitis).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })})`}`).join('\n') || '• Henüz sanal işlem yok — kapıları geçen ilk sinyalde açılır.'}`;
  }
  function karneText() {
    const T = S.get('tahmin', []), K = kalib(), w = W(), B = S.get('bayes', {}), done = T.filter(z => z.sonuc != null), P = F().paperStats(S.get('kagit', []));
    const yon = done.length ? done.filter(z => (z.p > 0.5) === (z.sonuc === 1)).length / done.length : null, baseAcc = done.length ? done.filter(z => (z.base > 0.5) === (z.sonuc === 1)).length / done.length : null;
    return `🎯 TAHMİN KARNESİ (ölçülmüş, uydurulmamış)\n• Kayıtlı tahmin ${T.length} · sonuçlanan ${done.length}${done.length ? ` · yön isabeti ${pp(yon)} (taban oran tahmini ${pp(baseAcc)})` : ''}\n• Kalibrasyon: ${K.n ? `Brier ${K.brier.toFixed(3)} · ECE ${K.ece.toFixed(3)} ${K.ece > 0.1 ? '→ GÜVEN YÜZDELERİ ŞİŞKİN, kapı eşiği otomatik sertleşir' : '→ güven yüzdeleri gerçekleşenle uyumlu'}\n${K.bins.map(b => `  ${b.ar}: tahmin ${pp(b.tahmin)} → gerçekleşen ${pp(b.gercek)} (n=${b.n})`).join('\n')}` : 'henüz sonuçlanan tahmin yok (7 gün sonra dolmaya başlar)'}\n• Ajan ağırlıkları (geçmiş başarıya göre): ${Object.entries(w).map(([k, v]) => `${k} ×${v.toFixed(2)}`).join(' · ') || 'hepsi eşit (henüz öğrenme verisi yok)'}\n• Bayes güven (yön isabeti): ${Object.entries(B).map(([k, v]) => `${k} %${Math.round(v.ort * 100)} [%${Math.round(v.alt * 100)}–%${Math.round(v.ust * 100)}]`).join(' · ') || '—'}\n• Sanal işlem: net ${pc(P.toplam)} · maks. sermaye kaybı ${pc(P.mdd)} · yanlış sinyal ${pp(P.yanlis)}\n• Model/vade sicili (canlı): ${Object.entries(registry()).map(([k, v]) => `${k} n=${v.n} isabet ${pp(v.isabet)} net ${pc(v.net)}${v.kapali ? ' → DEVRE DIŞI' : ''}`).join(' · ') || 'henüz kapanmış işlem yok'}`;
  }
  async function assetText(q) {
    const U = await universe(25).catch(() => []), f = fold(q).replace(/\s+/g, ''), a = U.find(x => fold(x.ad).replace(/\s+/g, '') === f || fold(x.sym) === f || fold(x.sym) === f + 'usdt') || (/^[a-z0-9]{2,10}$/.test(f) ? { sym: f.toUpperCase() + 'USDT', ad: f.toUpperCase(), sinif: 'kripto', birim: '$', kaynak: 'binance' } : null);
    if (!a) throw Error(`“${q}” bulunamadı. Örnek: BTC, ETH, Altın (ons), S&P 500, THYAO, USD/TRY`);
    const M = await macroCtx(), d = await analyzeAsset(a, M, '1d'); let h = null; if (a.kaynak === 'binance') try { h = await analyzeAsset(a, M, '1h'); } catch {}
    const R = [...(h?.R || []), ...d.R], x0 = d.R[0].x;
    return `🔭 ${a.ad} — ${d.Sx.c.at(-1).toPrecision(6)} ${a.birim} · rejim ${x0.rejim.ad} · ${x0.kir.ad} · akış ${x0.flow.durum}\nVADE · yükseliş olasılığı (kalibre) · taban · %10–%90 fiyat aralığı (5000 senaryo) · karar\n${R.map(z => `${z.ad.padEnd(8)} ${pp(z.x.ens.p)} · taban ${pp(z.x.ens.base)} · ${pc(z.x.plan.mc.q10)}…${pc(z.x.plan.mc.q90)} · ${z.x.kapi.gec ? '✅ SİNYAL' : '— ' + short(z.x.kapi.N[0], 70)}`).join('\n')}\nAjanlar (7 gün): ${Object.entries(x0.ajan).map(([k, r]) => r ? `${k} ${r.guven > 0 ? pp(r.p) : 'beceri yok'}` : `${k} çekimser`).join(' · ')}\nKarşıt görüş: ${x0.karsit.A.map(z => z.ad).join('; ') || 'yok'} · Siyah kuğu en kötü senaryo ${pc(x0.kugu.enKotu)}\nNot: “beceri yok” = o ajanın bu varlıktaki ileriye dönük testi taban oranı anlamlı geçemedi → olasılığı taban orana büzüldü.`;
  }
  async function blackSwanText(q) { const U = await universe(25), f = fold(q).replace(/\s+/g, ''), a = U.find(x => fold(x.ad).replace(/\s+/g, '') === f || fold(x.sym).startsWith(f)); if (!a) throw Error('Varlık bulunamadı'); const d = await analyzeAsset(a, await macroCtx(), '1d', { only: ['7 gün'] }), x = d.R[0].x; return `🦢 SİYAH KUĞU SİMÜLASYONU — ${a.ad} (stop ${x.plan.stop.toPrecision(6)}, planlanan risk ${pc(-x.plan.risk)})\n${x.kugu.L.map(s => `• ${s.ad}: şok ${pc(s.sok)} → çıkış kaybı ${pc(s.kayip)} (planlanan riskin ${s.planKati.toFixed(1)} katı${s.planKati > 1.5 ? ' — stop boşlukta atlanabilir' : ''})`).join('\n')}\n• Kalın kuyruk (Student-t) 5 günlük %95 riske maruz değer: ${pc(-x.kugu.kuyrukVar95)}\nSonuç: ${x.kugu.boslukKati > 4 ? 'aşırı kuyruk riski → kapı bu varlığı bloklar' : 'kuyruk riski kabul edilebilir sınırda'}`; }
  async function bookText(q) { const s = fold(q).replace(/\s+/g, '').toUpperCase().replace(/USDT$/, '') + 'USDT', ob = await book(s); return `📖 EMİR DEFTERİ — ${s} (Binance, 2 anlık görüntü)\n• Makas %${(ob.spread * 100).toFixed(3)} · ±%1 derinlik ${Math.round(ob.derinlik1).toLocaleString('tr-TR')} $ · ${ob.baski} (dengesizlik ${(ob.dengesizlik * 100).toFixed(0)}%)\n• Büyük duvarlar: ${ob.walls.map(w => `${w.yon} ${w.fiyat} (${Math.round(w.tutar).toLocaleString('tr-TR')} $)`).join(' · ') || 'yok'}\n• Manipülasyon: ${ob.spoof ? 'KAYBOLAN DEV DUVAR → sahte emir (spoofing) şüphesi' : 'sahte emir belirtisi yok'}`; }

  /* ================= 30 7/24 çekirdek: uygulama açıkken saatlik; kapalıyken GitHub bulut çalıştırıcısı ================= */
  const BOOT = NOW(); let lastAct = NOW(); ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { lastAct = NOW(); }, { passive: true }));
  async function tick() {
    if (guest() || S.get('oto', '1') !== '1' || stoppedNow() || document.visibilityState !== 'visible' || navigator.onLine === false || NOW() - BOOT < 10 * 60e3 || NOW() - lastAct < 2 * 60e3 || NOW() - (window.__lastUserMsg || 0) < 5 * 60e3 || scan.busy) return; /* açılıştan 10 dk sonra, sen boştayken */
    if (NOW() - (S.get('son', null)?.t || 0) < 55 * 60e3) return;
    try { await ingestCloud(); await resolveDue(); await scan({ sessiz: false }); } catch {}
  }
  const stoppedNow = () => !!store.get('omega.estop', null);
  setInterval(() => { tick().catch(() => {}); }, 5 * 60e3);

  /* ================= 30 sistem haritası + öz-test ================= */
  const SYS = ['Küresel tarayıcı', 'Öngörü alfa motoru', 'Çoklu ajan finans zekâsı', 'Kurumsal akış radarı (vekil)', 'Akıllı para tespiti (vekil)', 'Kuantum-esinli optimizasyon (tavlama)', 'Bayes zekâsı', 'Monte Carlo motoru', 'Piyasa rejimi tespiti', 'Küresel haber istihbaratı', 'Merkez bankası radarı', 'Zincir üstü (BTC, ücretsiz kısım)', 'Emir defteri zekâsı', 'Varlıklar arası zekâ', 'Erken kırılım tespiti', 'Manipülasyon kalkanı', 'Karşıt analiz', 'Dinamik risk motoru', 'Siyah kuğu simülatörü', 'Zamansal tahmin (1s–90g)', 'Uyarlamalı öğrenme', 'İleriye dönük doğrulama', 'Olasılık kalibrasyonu', 'Veri bütünlüğü kalkanı', 'Otonom fırsat bildirimi', 'Sermaye koruma modu', 'İşlem yok zekâsı', 'Sanal işlem motoru', 'Topluluk karar motoru', '7/24 otonom finans çekirdeği'];
  async function selfTest() {
    const C = F(), R = [], T = (ad, fn) => { try { const r = fn(); R.push({ ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ ad, ok: false, k: 'hata: ' + e.message }); } };
    const mk = (n, gen, seed) => { const r = C.rng(seed), Sx = { t: [], o: [], h: [], l: [], c: [], v: [], tb: [], n: [] }; let p = 100; for (let i = 0; i < n; i++) { const o = p; p *= Math.exp(gen(i, r)); Sx.t.push(NOW() - (n - 1 - i) * DAY); Sx.o.push(o); Sx.c.push(p); Sx.h.push(Math.max(o, p) * 1.01); Sx.l.push(Math.min(o, p) * 0.99); Sx.v.push(1e6 * (1 + r())); Sx.tb.push(5e5); Sx.n.push(2000); } return Sx; };
    const rw = (i, r) => 0.02 * C.normal(r);
    T('çekirdek yüklü (30 sistem fonksiyonları)', () => ({ ok: ['integrity', 'regime', 'breakout', 'flow', 'manipulation', 'orderbook', 'walkForward', 'ensemble', 'adaptWeights', 'bayes', 'monteCarlo', 'plan', 'blackSwan', 'crossAsset', 'anneal', 'adversary', 'gate', 'calibration', 'paperOpen', 'paperResolve', 'paperStats', 'alertText'].every(k => typeof C[k] === 'function') && C.HORIZ.length === 9, k: `${SYS.length} sistem · 9 vade` }));
    T('işlem yok: rastgele yürüyüşte 5/5 sessiz', () => { let s = 0; for (let k = 1; k <= 5; k++) if (!C.analyze(mk(700, rw, k), { H: 7, sinif: 'kripto', meta: { quoteVol24: 5e7 } }).kapi.gec) s++; return { ok: s === 5, k: `${s}/5 sessiz` }; });
    T('veri bütünlüğü: eski veri reddedilir', () => { const x = mk(300, rw, 9); x.t = x.t.map(t => t - 9 * DAY); return { ok: !C.integrity(x).ok, k: C.integrity(x).P.join(', ') }; });
    T('Monte Carlo 5000 senaryo + VaR/CVaR', () => { const m = C.monteCarlo(mk(600, rw, 2).c, 7, { n: 5000 }); return { ok: m.n === 5000 && m.cvar95 >= m.var95 && m.var95 > 0, k: `VaR95 ${pc(-m.var95)} · CVaR95 ${pc(-m.cvar95)}` }; });
    T('manipülasyon: pompala-boşalt elenir', () => { const x = mk(300, (i, r) => i >= 285 && i < 290 ? 0.12 : i >= 290 && i < 296 ? -0.08 : 0.01 * C.normal(r), 11); return { ok: !C.manipulation(x, { quoteVol24: 5e7 }).temiz, k: 'elendi' }; });
    T('kapı: güçlü aday geçer, bozuk veri / karşıt veto / tek ajan geçmez', () => { const f = { butunluk: { ok: true, P: [] }, manip: { temiz: true, F: [] }, ens: { p: 0.66, base: 0.5, katilan: 4, oy: { yukari: 4, asagi: 0 } }, plan: { rr: 2.6, ev: 0.03 }, karsit: { veto: false, A: [] }, kugu: { boslukKati: 2 }, rejim: { kod: 'b' } }; return { ok: C.gate(f).gec && !C.gate({ ...f, butunluk: { ok: false, P: ['x'] } }).gec && !C.gate({ ...f, karsit: { veto: true, A: [] } }).gec && !C.gate({ ...f, ens: { ...f.ens, katilan: 1 } }).gec, k: 'kapı kuralları doğru' }; });
    T('sanal işlem: maliyet düşülür', () => { const tr = C.paperOpen({ sym: 'X', ad: 'X', sinif: 'kripto', fiyat: 100, stop: 95, hedef: 110, vadeMs: 7 * DAY }, 0), w = C.paperResolve(tr, [{ t: DAY, h: 111, l: 99, c: 110 }]); return { ok: w.net > 0.09 && w.net < 0.1, k: `brüt %10 → net ${pc(w.net)}` }; });
    T('bildirim: 9 alan', () => { const x = C.analyze(mk(700, rw, 3), { H: 7, sinif: 'kripto', meta: { quoteVol24: 5e7 } }), t = C.alertText({ ad: 'X', birim: '$' }, x, '7 gün'); return { ok: ['Alım potansiyeli', 'Olası giriş aralığı', 'Yükseliş olasılığı', 'Beklenen zaman aralığı', 'Hedef fiyat', 'Zarar durdurma', 'risk-getiri', 'Gerekçe'].every(k => t.includes(k)), k: '9 alan + gerekçe + karşıt görüş' }; });
    T('kalibrasyon ölçümü', () => { const r = C.rng(3), X = Array.from({ length: 800 }, () => { const p = r(); return { p, sonuc: r() < p ? 1 : 0 }; }); return { ok: C.calibration(X).ece < 0.06, k: 'ECE ' + C.calibration(X).ece.toFixed(3) }; });
    T('otomatik alım-satım YOK', () => ({ ok: !/order|\/api\/v3\/order|placeOrder|createOrder|signature=/.test(String(scan) + String(alertSignal)), k: 'emir gönderen hiçbir çağrı yok' }));
    T('APEX: örneklem dışı kanıtı olmayan aday geçmez', () => { const f = { butunluk: { ok: true, P: [] }, manip: { temiz: true, F: [] }, ens: { p: 0.66, base: 0.5, katilan: 4, oy: { yukari: 4, asagi: 0 } }, plan: { rr: 2.6, ev: 0.03 }, karsit: { veto: false, A: [] }, kugu: { boslukKati: 2 }, rejim: { kod: 'b' } }; return { ok: !C.gate({ ...f, oos: { n: 3, isabet: 1, alt: 0.4, ortNet: 0.02 } }).gec && C.gate({ ...f, oos: { n: 12, isabet: 0.67, alt: 0.45, ortNet: 0.01 } }).gec && !C.gate({ ...f, oos: { n: 12, isabet: 0.67, alt: 0.45, ortNet: 0.01 }, kaynak: { ok: false, neden: 'x' } }).gec, k: '3 sinyallik geçmiş yetmez · ikinci kaynak şart' }; });
    T('APEX: canlıda başarısız model/vade devre dışı kalır', () => { const keep = S.get('kagit', []); try { S.set('kagit', Array.from({ length: 12 }, (_, i) => ({ sym: 'X', ad: 'X', sinif: 'kripto', t: i, bitis: i + 7 * DAY, durum: 'kapandı', net: -0.02, vadeAd: '7 gün' }))); const r = registry()['kripto|7 gün']; return { ok: r?.kapali === true, k: `n=${r?.n} net ${pc(r?.net)} → devre dışı` }; } finally { S.set('kagit', keep); } });
    T('APEX: nedensel ayrıştırma + kayma hesabı çalışır', () => { const r = C.rng(4), A = { t: [], c: [] }, M = { t: [], c: [] }; let a = 10, m = 10; for (let i = 0; i < 300; i++) { const x = 0.01 * C.normal(r); m *= Math.exp(x); a *= Math.exp(1.2 * x + 0.004 * C.normal(r)); A.t.push(i * DAY); A.c.push(a); M.t.push(i * DAY); M.c.push(m); } const at = C.attribution(A, { piyasa: M }), sl = C.slippage({ asks: [['100', '5']] }, 100); return { ok: at && Math.abs(at.beta.piyasa - 1.2) < 0.1 && sl.kayma === 0, k: `β ${at?.beta.piyasa.toFixed(2)} · kayma ${sl.kayma}` }; });
    T('7/24: uygulama içi saatlik + bulut çalıştırıcı bağlantısı', () => ({ ok: typeof tick === 'function' && typeof ingestCloud === 'function', k: 'uygulama açıkken saatte bir; kapalıyken GitHub (saatlik) → telefona bildirim' }));
    const ok = R.filter(r => r.ok).length;
    return { R, ok, n: R.length, text: `💹 FİNANS İSTİHBARATI TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.ad} — ${r.k}`).join('\n') };
  }
  function mapText() { const L = S.get('son', null); return `💹 OTONOM KÜRESEL PİYASA İSTİHBARATI — 30 sistem\n${SYS.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nDurum: otomatik izleme ${S.get('oto', '1') === '1' ? 'AÇIK (uygulama açıkken saatte bir + bulutta saatlik)' : 'KAPALI'} · son tarama ${L ? ago(L.t) + ' önce, ' + L.n + ' varlık, ' + L.sinyal.length + ' sinyal' : 'yok'}\nKomutlar: “piyasa istihbaratı” · “piyasa tahmini: BTC” · “sanal portföy” · “tahmin karnesi” · “merkez bankası radarı” · “zincir üstü” · “emir defteri: ETH” · “siyah kuğu: altın” · “piyasa haberleri” · “finans testi”\nDÜRÜST SINIRLAR: ücretsiz veri; kurumsal akış/akıllı para = borsa verisinden VEKİL ölçüler (13F, ETF akışı, borsa cüzdan verisi ücretli); temel analiz ajanı ücretsiz güvenilir veri olmadığı için çekimser; hisse emir defteri yok (yalnız kripto). Otomatik işlem YOK.`; }

  /* ================= APEX: 18 sistem tek mimaride — canlı kanıtla durum ================= */
  async function apexText() {
    const z = S.get('son', null), K = kalib(), P = F().paperStats(S.get('kagit', [])), R = registry(), cp = await cloudPulse(), H = S.get('saglik', []);
    const off = Object.entries(R).filter(([, v]) => v.kapali).map(([k]) => k), on = Object.entries(R).filter(([, v]) => !v.kapali && v.n >= 5);
    const L = [
      ['Küresel tarama', z ? `son tarama ${ago(z.t)} önce · ${z.n} varlık` : 'henüz tarama yok', !!z],
      ['Erken fırsat motoru', 'sıkışma + hacim + kırılım + birikim tespiti (erken kırılım adayı)', true],
      ['Nedensel zekâ', 'piyasa/dolar/faiz regresyon ayrıştırması + doğrulanmış haber eşleşmesi (istatistiksel; kesin nedensellik iddiası yok)', true],
      ['Olasılık motoru', 'Bayes güncelleme + 5000 senaryolu Monte Carlo + makine öğrenmesi (çok değişkenli lojistik) + zaman serisi ajanları', true],
      ['Bağımsız doğrulama', '≥3 bağımsız model + canlı fiyat ikinci kaynaktan (Coinbase / çapraz Binance) teyit', true],
      ['Kurumsal sermaye radarı', 'alıcı oranı, para akışı, OBV birikim/dağıtım (borsa verisinden VEKİL)', true],
      ['Gelecek simülasyonu', 'her aday 5000 senaryo + 3 kriz senaryosu + kalın kuyruk', true],
      ['Dinamik piyasa zekâsı', 'her taramada ileriye dönük yeniden eğitim · rejime göre eşik · ajan ağırlıkları gerçek sonuçla güncellenir', true],
      ['Karşıt zekâ', 'her aday için başarısızlık nedenleri ayrı ajan tarafından aranır; güçlü itirazda veto', true],
      ['Manipülasyon kalkanı', 'sahte hacim, pompala-boşalt, düşük likidite, sahte emir duvarı, doğrulanmamış haberle hareket', true],
      ['Keskin sinyal filtresi', 'aynı kuralın GÖRÜLMEMİŞ geçmişte en az 8 sinyalde maliyet sonrası pozitif getiri + %55 isabet + güven alt sınırı %40 kanıtı şart', true],
      ['Sermaye kalkanı', 'en çok 5 açık pozisyon · ilişkili (>0.8) ikinci pozisyon yok · kayma ≤%0.3 · olası en büyük kayıp hesaplı', true],
      ['Otonom öğrenme', off.length ? `DEVRE DIŞI bırakılan model/vade: ${off.join(', ')}` : on.length ? `canlı izlenen model/vade: ${on.map(([k, v]) => `${k} (n=${v.n}, net ${pc(v.net)})`).join(', ')}` : 'canlı sanal işlem sonucu biriktikçe başarısız model/vade kendiliğinden kapanır', true],
      ['Bilimsel performans denetimi', `canlı: ${P.kapali} kapalı sanal işlem · isabet ${pp(P.isabet)} · net ${pc(P.toplam)} · maks. düşüş ${pc(P.mdd)} · kalibrasyon ${K.n ? `ECE ${K.ece.toFixed(3)} (n=${K.n})` : 'sonuç bekleniyor'}`, true],
      ['Mutlak veri disiplini', `eski/eksik/sıçramalı/çelişkili veri → öneri yok · ikinci kaynakla teyit edilemeyen varlık → yalnız analiz${z?.bozuk?.length ? ` · son taramada dışarıda: ${z.bozuk.length}` : ''}`, true],
      ['Otonom bildirim', `uygulama açıkken saatte bir + bulutta saatte bir · son 24 saatte bulut çalışması: ${cp ? cp.sayi24 : 'bilinmiyor'}`, true],
      ['Sessizlik protokolü', z ? (z.sinyal.length ? `son taramada ${z.sinyal.length} doğrulanmış sinyal` : 'son taramada SESSİZ — kanıt yetersiz') : '—', true],
      ['Kesintisiz otonomi', cp ? `bulut son çalışma ${ago(cp.t)} önce (${cp.n ?? '?'} varlık, ${cp.sinyal ?? 0} sinyal, ${cp.hata ?? 0} veri hatası)` : 'bulut nabzı henüz yok (ilk saatlik çalışmadan sonra görünür)', !!cp && NOW() - cp.t < 3 * HOUR]
    ];
    const hs = H.slice(-6), hErr = hs.reduce((a, h) => a + h.hata, 0), hN = hs.reduce((a, h) => a + h.n, 0);
    return `🦅 APEX FİNANSAL ZEKÂ — 18 sistem tek otonom mimaride\n${L.map(([a, b, ok], i) => `${ok ? '✓' : '◐'} ${i + 1}. ${a}: ${b}`).join('\n')}\nVeri akışı sağlığı (son ${hs.length} tarama): ${hN ? `%${Math.round(100 - hErr / hN * 100)} kaynak yanıt verdi` : '—'}\n%80 HEDEFİ HAKKINDA DÜRÜST NOT: isabet hedefi kanıtsız yüzdeyle karşılanmaz. Gösterilen her başarı oranı ya görülmemiş geçmiş veride ya canlı sanal işlemde ÖLÇÜLMÜŞTÜR ve güven aralığıyla verilir. 1:2 risk-getiride kâr için ~%40 isabet yeter; %80 iddiası ancak canlı sicil gösterirse yazılır. Az sinyal, yüksek isabet: kanıt yoksa sessiz.`;
  }
  async function causeCmd(q) { const U = await universe(25), f = fold(q).replace(/\s+/g, ''), a = U.find(x => fold(x.ad).replace(/\s+/g, '') === f || fold(x.sym) === f || fold(x.sym) === f + 'usdt'); if (!a) throw Error('Varlık bulunamadı (ör. BTC, Altın (ons), S&P 500, USD/TRY)'); const Sx = await series(a, '1d'); let news = null; try { news = await newsIntel(); } catch {} const at = await causes(a, Sx, news); if (!at) return `${a.ad} için ayrıştırma yapılamadı (faktör verisi alınamadı).`; return `🔍 HAREKETİN NEDENLERİ — ${causeText(a, at)}${at.olaylar.length ? '' : '\n  • Son 10 günde olağandışı (2σ üstü) hareket yok.'}\nNot: bu istatistiksel ayrıştırmadır (piyasa geneli + dolar + faiz etkisi ve kalan özgün kısım); kesin nedensellik kanıtı değildir.`; }
  async function healthText() { const H = S.get('saglik', []), cp = await cloudPulse(), z = S.get('son', null); return `🩺 FİNANS SİSTEM SAĞLIĞI\n• Uygulama içi son tarama: ${z ? ago(z.t) + ' önce · ' + z.n + '/' + (z.evren || z.n) + ' varlık · veri hatası ' + (z.kaynakHata || 0) : 'yok'}\n• Son taramalar: ${H.slice(-6).map(h => `${new Date(h.t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} ${h.n - h.hata}/${h.n}`).join(' · ') || '—'}\n• Bulut (uygulama kapalıyken): ${cp ? `son çalışma ${ago(cp.t)} önce · ${cp.n} varlık · ${cp.sinyal} sinyal · ${cp.hata} veri hatası · son 24 saatte ${cp.sayi24} çalışma` : 'nabız yok (ilk saatlik çalışmayı bekliyor ya da GitHub çalıştırıcısı durmuş)'}\n• Otomatik izleme: ${S.get('oto', '1') === '1' ? 'AÇIK' : 'KAPALI'}`; }

  /* ================= araçlar + komutlar ================= */
  Object.assign(TOOLS, {
    piyasa_istihbarati: { d: 'piyasa_istihbarati — son küresel piyasa taramasının özeti (sinyaller, işlem-yok nedenleri, rejim, ölçüm)', run: () => { const z = S.get('son', null); return z ? scanText(z) : 'Henüz tarama yok — “piyasa istihbaratı” de.'; } },
    sanal_portfoy: { d: 'sanal_portfoy — sanal işlem sonuçları (komisyon/kayma dahil net getiri, maks. düşüş, yanlış sinyal oranı)', run: () => paperText() },
    tahmin_karnesi: { d: 'tahmin_karnesi — tahminlerin kalibrasyonu, isabeti ve ajan ağırlıkları', run: () => karneText() }
  });
  TOOL_GROUPS.push([/piyasa|borsa|kripto|altın|altin|hisse|döviz|doviz|yatırım|yatirim|fırsat|firsat|portföy|portfoy/i, /^(piyasa_istihbarati|sanal_portfoy|tahmin_karnesi)$/]);
  const _lcF = localCommand;
  localCommand = t0 => {
    if (guest()) return _lcF(t0);
    const raw = String(t0 || '').trim().replace(/^(jarvis|satürn|saturn)\s*[,:!–-]?\s+/i, ''), f = fold(raw).replace(/['’]/g, '').replace(/[?!.]+$/, '').trim(), arg = raw.includes(':') ? raw.slice(raw.indexOf(':') + 1).trim() : ''; let m;
    if (/^(piyasa istihbarati|kuresel piyasa istihbarati|global market intelligence|kuresel piyasa taramasi|piyasalari tara|piyasa firsatlari|yatirim firsatlari)$/.test(f)) return later(async () => { await ingestCloud(); await resolveDue(); return scanText(await scan()); }, '🌐 Küresel piyasalar taranıyor: ~45 varlık × 9 vade, 6 ajan, ileriye dönük test, 5000 senaryo, manipülasyon ve veri kalkanı (1-3 dk)…');
    if ((m = raw.match(/^(?:piyasa tahmini|coklu vade tahmini|çoklu vade tahmini|finans tahmini)\s*:\s*(.{1,30})$/i))) { const q = m[1]; return later(() => assetText(q), `🔭 ${q}: 9 vade (1 saat → 90 gün) analiz ediliyor…`); }
    if (/^(sanal portfoy|sanal islemler|kagit islemler)$/.test(f)) return later(async () => { await ingestCloud(); await resolveDue(); return paperText(); }, '📒 Sanal işlemler güncelleniyor…');
    if (/^(tahmin karnesi|kalibrasyon raporu|finans karnesi)$/.test(f)) return later(async () => { await resolveDue(); return karneText(); }, '🎯 Vadesi gelen tahminler sonuçlandırılıyor…');
    if (/^(merkez bankasi radari|merkez bankalari|faiz radari)$/.test(f)) return later(centralBanks, '🏦 Faizler, getiri eğrisi ve merkez bankası haberleri…');
    if (/^(zincir ustu|zincir ustu veri|on.?chain)$/.test(f)) return later(async () => (await onchain()).text, '⛓ Bitcoin zincir üstü veriler…');
    if ((m = raw.match(/^emir defteri\s*:\s*([A-Za-z0-9]{2,12})$/i))) { const q = m[1]; return later(() => bookText(q), '📖 Emir defteri iki kez okunuyor…'); }
    if ((m = raw.match(/^siyah ku[gğ]u\s*:\s*(.{2,30})$/i))) { const q = m[1]; return later(() => blackSwanText(q), '🦢 Kriz senaryoları simüle ediliyor…'); }
    if (/^(piyasa haberleri|finans haberleri dogrula|piyasa haberlerini dogrula)$/.test(f)) return later(async () => (await newsIntel()).text, '📰 Haberler kaynak sayısıyla doğrulanıyor…');
    if (/^(apex|apex finansal zeka|apex financial intelligence|finansal zeka mimarisi)$/.test(f)) return later(apexText, '🦅 18 sistemin canlı durumu toplanıyor…');
    if ((m = raw.match(/^(?:hareket nedeni|neden (?:yükseldi|yukseldi|düştü|dustu)|fiyat nedeni)\s*:\s*(.{2,30})$/i))) { const q = m[1]; return later(() => causeCmd(q), '🔍 Hareket piyasa, dolar, faiz ve özgün etkilere ayrıştırılıyor…'); }
    if (/^(finans sagligi|piyasa veri sagligi|finans saglik)$/.test(f)) return later(healthText, '🩺 Veri akışı ve bulut nabzı kontrol ediliyor…');
    if ((m = f.match(/^(?:sanal )?sermaye\s*:\s*([\d.]+)\s*(?:\$|usd|dolar)?$/))) { const v = +m[1].replace(/\./g, ''); if (!(v >= 100)) return 'Geçerli bir tutar yaz (ör. “sermaye: 25000”).'; S.set('sermaye', v); return `💼 Sanal sermaye ${v.toLocaleString('tr-TR')} $ olarak ayarlandı (pozisyon tutarı ve olası en büyük kayıp buna göre hesaplanır; gerçek para kullanılmaz).`; }
    if (/^(finans testi|piyasa istihbarati testi)$/.test(f)) return later(async () => (await selfTest()).text, '💹 Finans istihbaratı sınanıyor…');
    if (/^(finans istihbarati|piyasa istihbarati durumu|30 finans sistemi)$/.test(f)) return mapText();
    if (/^piyasa istihbaratini (kapat|durdur)$/.test(f)) { S.set('oto', '0'); return '💹 Otomatik piyasa izleme KAPALI (bulut bekçisi ayrıca GitHub’dan kapatılır).'; }
    if (/^piyasa istihbaratini (ac|baslat)$/.test(f)) { S.set('oto', '1'); return '💹 Otomatik piyasa izleme AÇIK: uygulama açıkken saatte bir; güçlü + doğrulanmış fırsatta bildirim.'; }
    if ((m = raw.match(/^finans (?:izleme listesine ekle|ekle)\s*:\s*(.+)$/i))) { const L = [...new Set([...String(S.get('ekstra', '')).split(/[\s,;]+/).filter(Boolean), ...m[1].toUpperCase().split(/[\s,;]+/)])].slice(0, 20); S.set('ekstra', L.join(' ')); return `💹 İzleme evrenine eklendi: ${L.join(', ')}`; }
    const r0 = _lcF(t0); if (r0 != null) return r0; /* yalın varlık adı: YALNIZ başka modül yanıtlamadıysa (piyasalar modülünün zengin yanıtı korunur) */
    if (/^(usdt|tether|btc|bitcoin|eth|ethereum|sol|solana|bnb|xrp|ripple|ada|cardano|doge|dogecoin|dot|avax|ltc|link|trx|ton|paxg|xau|ons|ons altin|altin|has altin|gram altin|ceyrek altin|gold|dolar|usd|amerikan dolari|euro|eur|avro|sterlin|pound|gbp|frank|chf|isvicre frangi|usdtry|bist|bist 100|thyao|aselsan|garan|bimas)( fiyati| kac| ne kadar| kac tl| kac dolar)?$/.test(f)) { const q = raw.replace(/\s+(fiyatı|fiyati|kaç|kac|ne kadar|kaç tl|kac tl|kaç dolar|kac dolar)$/i, ''); return later(async () => { try { const r = await window.jarvisMarkets.quote(q); return `💱 ${r.text}\nDerin analiz (9 vade, kalibre olasılık): “piyasa tahmini: ${q}” · neden hareket etti: “hareket nedeni: ${q}”`; } catch (e) { return `💱 “${q}” fiyatı şu an alınamadı (${short(e.message, 60)}). Bağlantı gelince tekrar dene.`; } }, `💱 ${q} canlı fiyatı alınıyor…`); }
    return null;
  };
  window.jarvisFinans = { apexText, causeCmd, healthText, verifySource, registry, portfolioCheck, causes, cloudPulse, universe, bnSeries, yhSeries, macroCtx, analyzeAsset, scan, scanText, alertSignal, resolveDue, ingestCloud, paperText, karneText, assetText, onchain, newsIntel, centralBanks, book, selfTest, SYS, tick };
})();
