// SATÜRN 7/24 OTONOM PİYASA İSTİHBARATI — GitHub Actions'ta SAATTE BİR (uygulama, telefon ve bilgisayar kapalıyken de).
// Uygulamadaki finans-core.js ile AYNI matematik (bu klasöre kopyalanır). Yalnız herkese açık piyasa verisi + piyasaya ayrılmış ntfy kanalı.
// Kapıların hepsini geçen fırsat yoksa SESSİZ kalır. Otomatik alım-satım YOKTUR. Aynı varlık 24 saatte bir kez bildirilir (ntfy geçmişine bakar).
import { readFileSync } from 'node:fs';
const code = readFileSync(new URL('./finans-core.js', import.meta.url), 'utf8');
new Function(code)(); const F = globalThis.FinansCore;
const cfg = JSON.parse(readFileSync(new URL('./config.json', import.meta.url), 'utf8'));
const BN = 'https://data-api.binance.vision/api/v3/', NTFY = 'https://ntfy.sh', DAY = 864e5, HOUR = 36e5;
const STABLE = /^(USDC|FDUSD|TUSD|BUSD|DAI|USDP|USDD|PYUSD|USD1|EUR|EURI|AEUR|XUSD|USDE|BFUSD|RLUSD|WBTC|WBETH|BETH|STETH|TRY|BRL|GBP)USDT$|(UP|DOWN|BULL|BEAR)USDT$/;
const YH = [['GC=F', 'Altın (ons)', 'altin'], ['SI=F', 'Gümüş', 'emtia'], ['CL=F', 'Ham petrol WTI', 'emtia'], ['^GSPC', 'S&P 500', 'hisse'], ['^IXIC', 'Nasdaq', 'hisse'], ['XU100.IS', 'BIST 100', 'hisse'], ['USDTRY=X', 'USD/TRY', 'doviz'], ['EURUSD=X', 'EUR/USD', 'doviz']];
const log = (...a) => console.log('[istihbarat]', ...a);
export async function getJ(f, url, o) { const r = await f(url, o); if (!r.ok) throw Error(url.slice(0, 60) + ' HTTP ' + r.status); return r.json(); }
const bnS = K => { if (!Array.isArray(K) || !K.length) throw Error('mum verisi geçersiz'); const cl = K.filter(k => k[6] <= Date.now() + 1000); return { t: cl.map(k => k[0]), o: cl.map(k => +k[1]), h: cl.map(k => +k[2]), l: cl.map(k => +k[3]), c: cl.map(k => +k[4]), v: cl.map(k => +k[5]), n: cl.map(k => +k[8]), tb: cl.map(k => +k[9]) }; };
async function yh(f, sym) { const j = await getJ(f, `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=5y&interval=1d`, { headers: { 'user-agent': 'Mozilla/5.0' } }), R = j.chart.result[0], q = R.indicators.quote[0], ix = q.close.map((v, i) => i).filter(i => q.close[i] > 0); return { t: ix.map(i => R.timestamp[i] * 1000), o: ix.map(i => q.open[i] || q.close[i]), h: ix.map(i => q.high[i] || q.close[i]), l: ix.map(i => q.low[i] || q.close[i]), c: ix.map(i => q.close[i]), v: ix.map(i => q.volume[i] || 0) }; }
const dkey = t => Math.floor(t / DAY);
function ff(t, v) { const m = new Map(t.map((x, i) => [dkey(x), v[i]])), K = [...m.keys()].sort((a, b) => a - b); return d => { if (m.has(d)) return m.get(d); let r = null; for (const k of K) { if (k <= d) r = k; else break; } return r == null || d - r > 5 ? null : m.get(r); }; }
const REF = { 'GC=F': ['bn', 'PAXGUSDT', 0.03], PAXGUSDT: ['cb', 'PAXG-USD', 0.01], 'USDTRY=X': ['bn', 'USDTTRY', 0.015], 'EURUSD=X': ['bn', 'EURUSDT', 0.01] };
async function verify(f, a, x) {
  try {
    const live = a.bn ? +(await getJ(f, `${BN}ticker/price?symbol=${a.sym}`)).price : null; let ref = null, tol = 0.01;
    if (REF[a.sym]) { const [k, s2, t] = REF[a.sym]; tol = t; ref = k === 'bn' ? +(await getJ(f, `${BN}ticker/price?symbol=${s2}`)).price : +(await getJ(f, `https://api.exchange.coinbase.com/products/${s2}/ticker`)).price; }
    else if (a.bn) ref = +(await getJ(f, `https://api.exchange.coinbase.com/products/${a.ad}-USD/ticker`)).price;
    if (!(ref > 0)) return { ok: false, neden: 'bağımsız ikinci kaynak yok' };
    const p = live || x.plan.fiyat, fark = Math.abs(p / ref - 1); if (fark > tol) return { ok: false, neden: `kaynaklar çelişiyor (%${(fark * 100).toFixed(2)})` };
    if (live && (live < x.plan.giris[0] * 0.995 || live > x.plan.giris[1] * 1.005)) return { ok: false, neden: 'canlı fiyat giriş aralığının dışında (bayat sinyal)' };
    return { ok: true, live, ref, fark };
  } catch (e) { return { ok: false, neden: 'ikinci kaynak okunamadı' }; }
}
export async function run(f = fetch, now = Date.now()) {
  const topic = cfg.topic, sent = [];
  /* tekrar engeli: son 24 saatte gönderilen istihbarat sinyalleri */
  const seen = new Set(); try { const t = await (await f(`${NTFY}/${topic}/json?poll=1&since=24h&tags=istihbarat`)).text(); for (const l of t.trim().split('\n').filter(Boolean)) { const m = JSON.parse(l).message?.match(/kod: ([A-Z0-9.=^\-]+)\|/); if (m) seen.add(m[1]); } } catch {}
  /* makro: dolar endeksi, ABD 10 yıl, VIX (güne göre, ileriye dönük testte sızıntısız) + korku-açgözlülük geçmişi */
  const parts = []; for (const s of ['DX-Y.NYB', '^TNX', '^VIX']) { try { const y = await yh(f, s), ch = y.c.map((x, i) => i >= 20 ? Math.log(x / y.c[i - 20]) : 0), sd = F.std(ch.slice(-500)) || 1; parts.push(ff(y.t, ch.map(x => x / sd))); } catch (e) { log('makro atlandı', s, e.message); } }
  const macro = parts.length ? t => { const v = parts.map(p => p(dkey(t))).filter(x => x != null); return v.length ? -F.mean(v) : null; } : null;
  let fng = null; try { const g = await getJ(f, 'https://api.alternative.me/fng/?limit=0&format=json'), D = g.data.map(x => [x.timestamp * 1000, +x.value]).reverse(), m = ff(D.map(x => x[0]), D.map(x => x[1])); fng = t => m(dkey(t)); } catch {}
  /* evren: hacmi en yüksek 12 kripto + PAXG + Yahoo varlıkları */
  const T = await getJ(f, BN + 'ticker/24hr'); if (!Array.isArray(T)) throw Error('Binance yanıtı geçersiz: ' + JSON.stringify(T).slice(0, 80));
  const U = T.filter(x => /USDT$/.test(x.symbol) && !STABLE.test(x.symbol)).sort((a, b) => +b.quoteVolume - +a.quoteVolume).slice(0, 12).map(x => ({ sym: x.symbol, ad: x.symbol.replace(/USDT$/, ''), sinif: 'kripto', qv: +x.quoteVolume, bn: true }));
  const pg = T.find(x => x.symbol === 'PAXGUSDT'); if (pg && !U.some(a => a.sym === 'PAXGUSDT')) U.push({ sym: 'PAXGUSDT', ad: 'Altın (PAXG)', sinif: 'altin', qv: +pg.quoteVolume, bn: true });
  for (const [sym, ad, sinif] of YH) U.push({ sym, ad, sinif, bn: false });
  let n = 0, sessiz = 0;
  for (const a of U) {
    let D; try { D = a.bn ? bnS(await getJ(f, `${BN}klines?symbol=${a.sym}&interval=1d&limit=1000`)) : await yh(f, a.sym); } catch (e) { log('veri yok', a.sym, e.message); continue; }
    const X = { macro, fng: a.sinif === 'kripto' ? fng : null }, R = [];
    for (const [H, vade] of [[7, '7 gün'], [30, '30 gün']]) R.push({ H, vade, ms: H * DAY, x: F.analyze(D, { H, X, sinif: a.sinif, meta: { quoteVol24: a.qv, minLiq: a.bn ? 5e6 : 0 }, now, stock: !a.bn, minLen: 250 }) });
    if (a.bn && n < 5) { try { const Hh = bnS(await getJ(f, `${BN}klines?symbol=${a.sym}&interval=1h&limit=1000`)); for (const [H, vade] of [[24, '24 saat'], [72, '72 saat']]) R.push({ H, vade, ms: H * HOUR, x: F.analyze(Hh, { H, X: { macro: null, fng: null }, sinif: a.sinif, meta: { quoteVol24: a.qv }, stepMs: HOUR, now, stock: false, minLen: 400 }) }); } catch {} }
    n++;
    const best = R.filter(r => r.x.kapi.gec).sort((p, q) => (q.x.ens.p - q.x.ens.base) - (p.x.ens.p - p.x.ens.base))[0];
    if (!best) { sessiz++; continue; }
    if (seen.has(a.sym)) { log('zaten bildirildi (24s)', a.sym); continue; }
    if (a.bn) { try { const ob = F.orderbook(await getJ(f, `${BN}depth?symbol=${a.sym}&limit=100`)); best.x.manip = F.manipulation(D, { quoteVol24: a.qv, spread: ob.spread }); } catch {} }
    /* bağımsız ikinci kaynak: canlı fiyat Coinbase (kripto) / çapraz Binance (altın, kur); teyit yoksa bildirim YOK */
    best.x.kaynak = await verify(f, a, best.x); best.x.kapi = F.gate(best.x);
    if (!best.x.kapi.gec) { sessiz++; log('son doğrulamada elendi', a.sym, best.x.kapi.N[0]); continue; }
    const p = best.x.plan, msg = F.alertText({ ad: a.ad, birim: a.bn ? '$' : '' }, best.x, best.vade) + `\nkod: ${a.sym}|${now}|${p.fiyat}|${p.stop}|${p.hedef}|${Math.round(best.ms / HOUR)}|${best.x.ens.p.toFixed(3)}|${a.sinif}`;
    const r = await f(NTFY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic, title: `SATÜRN fırsat: ${a.ad}`, message: msg.slice(0, 3900), tags: ['istihbarat', 'chart_with_upwards_trend'], priority: 4, click: cfg.click }) });
    if (r.ok) { sent.push(a.sym); seen.add(a.sym); log('BİLDİRİLDİ', a.sym, best.vade, best.x.ens.p.toFixed(2)); }
  }
  log(`${n} varlık analiz edildi · ${sent.length} bildirim · ${sessiz} varlıkta kanıt yetersiz → sessiz`);
  /* 18 nabız: abone OLUNMAYAN ayrı kanala özet (telefonu rahatsız etmez); uygulama buradan bulutun gerçekten çalıştığını denetler */
  try { await f(NTFY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic: topic + '-nabiz', message: JSON.stringify({ n, sinyal: sent.length, hata: U.length - n, t: now }), tags: ['nabiz'] }) }); } catch {}
  return { n, sent, sessiz };
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  if (process.env.RUN_IST !== '1') { log('saatlik istihbarat zamanı değil — atlandı'); process.exit(0); }
  run().catch(e => { console.error('HATA', e.message); process.exit(1); });
}
