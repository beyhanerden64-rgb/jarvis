'use strict';
/* SATÜRN 20 — SENARYO TAHMİN MOTORU
 *  Her konuda (kripto, altın, döviz, borsa, ekonomi, spor, hava, gündem…) gerekçeli, olasılıklı tahmin:
 *   • Piyasa varlıklarında nicel çapa: son 90 günün oynaklığından vade sonu için %68 ve %95 fiyat aralığı, 30 günlük eğilim, RSI, ortalamalar
 *   • Güncel bağlam: Google aramalı kısa haber taraması (kaynaklı)
 *   • Sonuç: iyimser / temel / kötümser senaryo (olasılıklar toplamı %100), izlenecek göstergeler, güven düzeyi
 *   • Ölçülebilirlik: temel senaryo ZOİ'ye kaydedilir; piyasa tahminleri vade dolunca OTOMATİK sonuçlanır → isabet oranı (Brier)
 *  Garanti vermez, “kesin al/sat” demez; karar Beyhan'ındır. */
(() => {
  const BN = 'https://data-api.binance.vision/api/v3/';
  const DAY = 86400000;
  const jsonOf = t => { try { return JSON.parse((String(t).match(/\{[\s\S]*\}/) || ['null'])[0]); } catch { return null; } };
  const nf = (v, d = 2) => Number(v).toLocaleString('tr-TR', { maximumFractionDigits: d });
  const ymd = t => new Date(t + 3 * 3600000).toISOString().slice(0, 10);
  function horizon(text) {
    const f = fold(text);
    const m = f.match(/(\d+)\s*(gun|hafta|ay|yil)/);
    if (m) return Math.min(730, +m[1] * { gun: 1, hafta: 7, ay: 30, yil: 365 }[m[2]]);
    const y = f.match(/(?:^|\D)(20\d\d)(?!\d)/); if (y && +y[1] >= new Date().getUTCFullYear()) return Math.max(7, Math.min(1500, Math.round((Date.UTC(+y[1], 11, 31) - Date.now()) / DAY)));
    return /yarin/.test(f) ? 1 : /bu hafta|haftaya|onumuzdeki hafta|haftalik/.test(f) ? 7 : /yil sonu|yilsonu/.test(f) ? Math.max(7, Math.round((Date.UTC(new Date().getUTCFullYear(), 11, 31) - Date.now()) / DAY)) : /yil|sene/.test(f) ? 365 : /3 ay|ceyrek/.test(f) ? 90 : 30;
  }
  // piyasa istatistiği (Binance günlük mumları)
  async function marketStats(subject) {
    const M = window.jarvisMarkets; if (!M) return null;
    let r; try { r = await M.resolve(subject); } catch { return null; }
    let sym = null, mult = 1, unit = 'USD', label = subject;
    if (r.kind === 'kripto') { sym = r.key + 'USDT'; label = r.key; }
    else if (r.kind === 'altin') { sym = 'PAXGUSDT'; label = { gram: 'Gram altın', ceyrek: 'Çeyrek altın', yarim: 'Yarım altın', tam: 'Tam altın', ons: 'Ons altın' }[r.key] || 'Altın'; if (r.key !== 'ons') { const u = await M.fx().then(f => f.USD).catch(() => null); if (!u) return null; mult = u / 31.1034768 * ({ gram: 1, ceyrek: 1.604, yarim: 3.208, tam: 6.416 }[r.key] || 1); unit = 'TL'; } }
    else if (r.kind === 'fx' && r.key === 'USD') { sym = 'USDTTRY'; unit = 'TL'; label = 'Dolar/TL'; }
    else if (r.kind === 'fx') { return { kind: r.kind, label: r.key + '/TL', quoteOnly: true, q: await M.quote(subject).catch(() => null) }; }
    else return { kind: r.kind, label: subject, quoteOnly: true, q: await M.quote(subject).catch(() => null) };
    const k = await withTimeout(fetch(`${BN}klines?symbol=${sym}&interval=1d&limit=210`).then(x => x.json()), 12000, 'zaman aşımı');
    const c = k.map(x => +x[4] * mult).filter(Number.isFinite); if (c.length < 40) return null;
    const rets = c.slice(-91).map((v, i, a) => i ? Math.log(v / a[i - 1]) : null).filter(v => v !== null);
    const mu = rets.reduce((a, b) => a + b, 0) / rets.length, sd = Math.sqrt(rets.reduce((a, b) => a + (b - mu) ** 2, 0) / (rets.length - 1));
    const last = c.at(-1), sma = n => c.slice(-n).reduce((a, b) => a + b, 0) / n;
    const rsi = M.rsi ? M.rsi(c) : null;
    return { kind: r.kind, label, unit, last, sd, ch30: (last / c.at(-31) - 1) * 100, ch7: (last / c.at(-8) - 1) * 100, s50: sma(50), s200: c.length >= 200 ? sma(200) : null, rsi, sym };
  }
  const band = (s, days, z) => [s.last * Math.exp(-z * s.sd * Math.sqrt(days)), s.last * Math.exp(z * s.sd * Math.sqrt(days))];

  async function forecast(subject, days = 30) {
    subject = String(subject || '').trim(); if (subject.length < 2) throw Error('Neyi tahmin edeyim?');
    if (window.jarvisUltra?.guest?.()) throw Error('Misafir modunda kapalı.');
    setPhase('thinking', 'Veriyi topluyorum…');
    const until = ymd(Date.now() + days * DAY);
    const [st, ctx] = await Promise.all([
      marketStats(subject).catch(() => null),
      (window.jarvisWebResearch?.askWeb ? window.jarvisWebResearch.askWeb('Kısa ve olgusal TÜRKÇE not (en çok 150 kelime): bu konunun son durumu, son gelişmeler, beklenen önemli tarihler/olaylar ve uzmanların beklentileri. Uydurma yok.', `${subject} — önümüzdeki ${days} gün için gelişmeler`, 'quick', true) : Promise.reject()).catch(() => ({ text: '', sources: [] }))
    ]);
    let quant = '';
    if (st && !st.quoteOnly) {
      const b68 = band(st, days, 1), b95 = band(st, days, 2);
      st.b68 = b68; st.b95 = b95;
      quant = `NİCEL VERİ (${st.label}, birim ${st.unit}): son fiyat ${nf(st.last)}; 7 gün ${nf(st.ch7, 1)}%, 30 gün ${nf(st.ch30, 1)}%; günlük oynaklık %${nf(st.sd * 100, 2)}; RSI ${st.rsi ? nf(st.rsi, 0) : '—'}; 50 günlük ort. ${nf(st.s50)}${st.s200 ? ', 200 günlük ort. ' + nf(st.s200) : ''}.\nOYNAKLIĞA GÖRE ${days} GÜN SONRASI ARALIĞI: %68 olasılıkla ${nf(b68[0])}–${nf(b68[1])}; %95 olasılıkla ${nf(b95[0])}–${nf(b95[1])}.`;
    } else if (st?.q) quant = 'GÜNCEL: ' + st.q.text;
    // KAHİN (ölçülmüş model) varsa çapa olarak eklenir: olasılık ve aralıklar ondan, senaryolar onunla tutarlı olmalı
    if (st && window.jarvisKahin && days <= 90) { try { const K = await window.jarvisKahin.forecast(subject, days); quant += `\nKAHİN ÖLÇÜLMÜŞ MODEL (${K.H} gün): yükseliş olasılığı %${Math.round(K.p * 100)} (${K.M.skilled ? 'örneklem dışı testte ANLAMLI avantaj' : 'yön için avantaj YOK — yönü %50 kabul et'}; Brier beceri ${(K.M.bss * 100).toFixed(1)}%, p=${K.M.pval.toFixed(2)}); medyan ${nf(K.q[50])}; %80 aralık ${nf(K.q[10])}–${nf(K.q[90])}; %95 aralık ${nf(K.q[2.5])}–${nf(K.q[97.5])}. Senaryo olasılıklarını ve aralıkları BUNA göre ver.`; } catch {} }
    setPhase('thinking', 'Senaryoları hesaplıyorum…');
    let raw; try { raw = await window.jarvisResearch.ask(`Sen deneyimli bir tahminci ve analistsin (süper-tahminci yaklaşımı: temel oranlar, güncel veri, belirsizlik). Bugün ${ymd(Date.now())}. Vade: ${days} gün (${until}).
Verilen nicel veriyi ÇAPA olarak kullan; aralıkları bu oynaklıkla tutarlı tut. Haber bağlamını hesaba kat. Olasılıklar toplamı 100 olsun. Net ol: en olası senaryoyu ve yönü açıkça söyle, kaçamak konuşma; uygunsa giriş/hedef/zarar-kes seviyesi ver. Kesinlik iddia etme, olasılıkla konuş.
YALNIZ JSON:
{"ozet":"2 cümle, doğrudan cevap (en olası sonuç ve olasılığı)","senaryolar":[{"ad":"İyimser","olasilik":25,"aralik":"sayısal aralık ya da sonuç","aciklama":"neden, hangi koşulda"},{"ad":"Temel",...},{"ad":"Kötümser",...}],"gostergeler":["tahmini destekleyen/zayıflatan veriler"],"izlenecek":["bu tahmini değiştirecek olaylar/tarihler"],"guven":"düşük|orta|yüksek","olculebilir":{"metin":"vade sonunda doğrulanabilir TEK cümle (temel senaryo)","olasilik":55,"alt":sayı ya da null,"ust":sayı ya da null}}`,
      `KONU: ${subject}\n${quant}\nGÜNCEL BAĞLAM: ${ctx.text || '(alınamadı)'}`, 'complex'); }
    catch (e) { // yapay zekâ kotası/yoğunluğu: piyasa konusunda KAHİN yapay zekâsız tahmini verir
      if (st && !st.quoteOnly && window.jarvisKahin && days <= 90) { setPhase('idle', 'Hazırım.'); return '⚠ Yapay zekâ şu an yanıt vermiyor (' + e.message + '); ölçülmüş model tahmini:\n\n' + window.jarvisKahin.text(await window.jarvisKahin.forecast(subject, days)); }
      throw e;
    }
    let j = jsonOf(raw);
    if (!j?.senaryolar?.length) { // ikinci deneme: daha sıkı biçim, başka model katmanı
      const raw2 = await window.jarvisResearch.ask('Aşağıdaki tahmin metnini YALNIZ şu JSON’a dönüştür, başka hiçbir şey yazma: {"ozet":"…","senaryolar":[{"ad":"İyimser","olasilik":0,"aralik":"…","aciklama":"…"},{"ad":"Temel",…},{"ad":"Kötümser",…}],"gostergeler":[],"izlenecek":[],"guven":"orta","olculebilir":{"metin":"…","olasilik":50,"alt":null,"ust":null}}', String(raw).slice(0, 6000), 'default').catch(() => '');
      j = jsonOf(raw2);
    }
    if (!j?.senaryolar?.length) j = { ozet: String(raw || '').replace(/[{}"\[\]]/g, ' ').slice(0, 1500).trim() || 'Bu konuda şu an yeterli veriyle tahmin üretemedim.', senaryolar: [], gostergeler: [], izlenecek: [], guven: 'düşük' }; // en kötü durumda düz metin tahmin
    const tot = j.senaryolar.reduce((a, s) => a + (+s.olasilik || 0), 0) || 1;
    j.senaryolar = j.senaryolar.slice(0, 4).map(s => ({ ...s, olasilik: Math.round((+s.olasilik || 0) / tot * 100) }));
    // ZOİ kaydı + otomatik sonuçlandırma
    let zoiNote = '';
    try {
      const m = j.olculebilir; const pr = Math.max(1, Math.min(99, Math.round(+m?.olasilik || j.senaryolar.find(s => /temel/i.test(s.ad))?.olasilik || 50)));
      if (m?.metin) {
        zoi([`${m.metin} (${until})`, String(pr), until]); zoiNote = `Temel senaryo ZOİ'ye %${pr} olasılıkla kaydedildi; ${until} tarihinde ${st?.sym && Number.isFinite(+m.alt) && Number.isFinite(+m.ust) ? 'kendiliğinden sonuçlanacak' : 'sonucunu işaretleyebilirsin'}.`;
        if (st?.sym && Number.isFinite(+m.alt) && Number.isFinite(+m.ust)) { const a = store.get('fcAuto', []); a.push({ text: m.metin, subject, lo: +m.alt, hi: +m.ust, due: Date.now() + days * DAY }); store.set('fcAuto', a.slice(-50)); }
      }
    } catch {}
    const rec = { t: Date.now(), subject, days, until, st, j, sources: ctx.sources || [], zoi: zoiNote };
    const h = store.get('fcHist', []); h.unshift({ t: rec.t, subject, days, ozet: j.ozet, senaryolar: j.senaryolar }); store.set('fcHist', h.slice(0, 30));
    logOp('senaryo tahmini', [short(subject, 50)], 'başarılı', `${days} gün · güven ${j.guven || '-'}`);
    setPhase('idle', 'Hazır.');
    return rec;
  }
  function text(r) {
    const { j, st } = r;
    return `🔮 TAHMİN · ${st?.label || r.subject} · ${r.days} gün (${r.until})\n${j.ozet || ''}\n\n` +
      j.senaryolar.map(s => `${/iyimser/i.test(s.ad) ? '🟢' : /kötümser/i.test(s.ad) ? '🔴' : '🟡'} ${s.ad} — %${s.olasilik}${s.aralik ? ' · ' + s.aralik : ''}\n   ${s.aciklama || ''}`).join('\n') +
      (st?.b68 ? `\n\n📐 Oynaklığa göre aralık: %68 → ${nf(st.b68[0])}–${nf(st.b68[1])} ${st.unit} · %95 → ${nf(st.b95[0])}–${nf(st.b95[1])} ${st.unit} (son ${nf(st.last)}; RSI ${st.rsi ? nf(st.rsi, 0) : '—'})` : '') +
      (j.gostergeler?.length ? '\n\nGÖSTERGELER: ' + j.gostergeler.slice(0, 5).join(' · ') : '') +
      (j.izlenecek?.length ? '\nİZLENECEK: ' + j.izlenecek.slice(0, 5).join(' · ') : '') +
      `\nGÜVEN: ${j.guven || '—'}${r.zoi ? '\n' + r.zoi : ''}\n⚠️ Olasılık tahminidir; risk yönetimini unutma.`;
  }
  function show(r) {
    const t = text(r); const n = bubble('ai', t);
    if (r.sources?.length) addLinks(n.el, r.sources.slice(0, 6).map(s => ({ url: s.url, title: short(s.title || new URL(s.url).hostname, 60) })));
    answerTools(n.el, t);
    if (r.j.senaryolar.length) window.jarvisStage?.chart(`${r.st?.label || r.subject} · ${r.days} gün senaryoları (%)`, r.j.senaryolar.map(s => [s.ad, s.olasilik]), 'bar');
  }
  async function run(subject, days) { bubble('me', `🔮 Tahmin: ${subject}`); try { const r = await forecast(subject, days); show(r); return r; } catch (e) { setPhase('idle', 'Hazır.'); note('Tahmin yapılamadı: ' + e.message); } }

  // vadesi dolan piyasa tahminlerini kendiliğinden sonuçlandır
  async function autoResolve() {
    const a = store.get('fcAuto', []), due = a.filter(x => x.due <= Date.now()); if (!due.length) return 0;
    let n = 0;
    for (const x of due) {
      try { const q = await window.jarvisMarkets.quote(x.subject); const hit = q.value >= x.lo && q.value <= x.hi; TOOLS.tahmin_sonuc.run([x.text.slice(0, 40), hit ? 'evet' : 'hayır']); n++; note(`🔮 Tahmin sonuçlandı: “${short(x.text, 80)}” → ${hit ? 'TUTTU ✓' : 'tutmadı ✗'} (gerçek: ${q.text.split(' · ')[0]})`); x.done = true; } catch {}
    }
    store.set('fcAuto', a.filter(x => !x.done));
    return n;
  }
  setTimeout(() => autoResolve().catch(() => {}), 25000);
  setInterval(() => { if (!document.hidden) autoResolve().catch(() => {}); }, 6 * 3600000);

  const zoiRecord = TOOLS.tahmin?.run;
  if (zoiRecord) TOOLS.tahmin = { d: 'tahmin|konu|vade — “ne olur / tahmin et” isteklerinde olasılıklı senaryo tahmini üretir (senaryo_tahmin ile aynı). Elinde hazır olasılık varsa: tahmin|olay|olasılık 0-100|YYYY-MM-DD → ZOİ’ye kaydeder.', run: async (args, ctx) => { const [a, b, c] = args; if (/^\s*%?\d{1,3}\s*%?$/.test(String(b || '')) && /\d{4}-\d{2}-\d{2}/.test(String(c || ''))) return zoiRecord(args, ctx); const r = await forecast(a, horizon(b || a)); setTimeout(() => show(r), 30); return text(r); } };
  const zoi = (...a) => (zoiRecord ? zoiRecord(...a) : null);
  window.jarvisZoiRecord = zoiRecord;
  /* ---------- hava durumu tahmini (Open-Meteo, ücretsiz, kotasız) ---------- */
  const WMO = c => c === 0 ? 'açık' : c <= 2 ? 'az bulutlu' : c === 3 ? 'kapalı' : c <= 48 ? 'sisli' : c <= 57 ? 'çiseleme' : c <= 67 ? 'yağmurlu' : c <= 77 ? 'karlı' : c <= 82 ? 'sağanak' : c <= 86 ? 'kar sağanağı' : 'gök gürültülü fırtına';
  const wxDate = (i=0) => isoLocal(new Date(Date.now()+i*86400000)).slice(0,10);
  const wxKey = (name, offset, count) => [wxDate(),name,offset,count].join('|');
  async function weatherAlt(lat, lon, name, dayOffset, span, why, signal) {
    try {
      const j = await withTimeout(fetch(`https://wttr.in/${lat.toFixed(3)},${lon.toFixed(3)}?format=j1&lang=tr`,{signal}).then(r => { if (!r.ok) throw Error('HTTP ' + r.status); return r.json(); }), 12000, 'zaman aşımı');
      const W = j.weather || []; if (!W.length || W.length < dayOffset+span || W.slice(dayOffset,dayOffset+span).some((w,i)=>w.date!==wxDate(dayOffset+i)|| ![w.mintempC,w.maxtempC].every(x=>x!=null&&x!==''&&Number.isFinite(+x)))) throw Error('eksik veya eski');
      const rows = W.slice(dayOffset, dayOffset + Math.min(span, 3)).map((w, k) => { const i = dayOffset + k, h = w.hourly || [], rates = h.map(x=>x.chanceofrain).filter(x=>x!=null && x!=='' && +x>=0 && +x<=100), rain = rates.length ? Math.max(...rates) : '—', desc = (h[4] || h[0])?.lang_tr?.[0]?.value || (h[4] || h[0])?.weatherDesc?.[0]?.value || '';
        const gun = i === 0 ? 'Bugün' : i === 1 ? 'Yarın' : new Date(w.date + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'short' });
        return `${gun}: ${desc.toLocaleLowerCase('tr-TR')}, ${w.mintempC}–${w.maxtempC}°C, yağış olasılığı %${rain}, UV ${w.uvIndex ?? '—'}`; });
      const out = `🌤 ${name} hava tahmini\n${rows.join('\n')}\n(kaynak: wttr.in — ana kaynak şu an yanıt vermedi)`; store.set('wxLast', { t: Date.now(), key:wxKey(name,dayOffset,span), name, text: out }); return out;
    } catch (e) {
      if(signal?.aborted)throw signal.reason;
      const c = store.get('wxLast', null); if (c && c.key === wxKey(name,dayOffset,span) && c.t <= Date.now() && Date.now() - c.t < 12 * 3600e3) return c.text + `\n(⚠ ${Math.round((Date.now() - c.t) / 60000)} dk önceki veri — hava kaynakları şu an yanıt vermiyor)`;
      throw Error('hava verisi alınamadı (' + why + ')');
    }
  }
  async function weather(place = 'Cizre', dayOffset = 0, span = 1, signal) {
    dayOffset=Number(dayOffset); span=Number(span);
    if(!Number.isInteger(dayOffset)||!Number.isInteger(span)||dayOffset<0||span<1||dayOffset+span>16) throw Error('Tahmin aralığı geçersiz');
    let lat = 37.33, lon = 42.19, name = 'Cizre';
    const pl = String(place || '').trim();
    if (pl && !/^cizre$/i.test(pl)) {
      const g = await withTimeout(fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(pl)}&count=1&language=tr`,{signal}).then(r => { if (!r.ok) throw Error('hava servisine şu an ulaşılamadı; birazdan yeniden dene'); return r.json(); }), 8000, 'zaman aşımı');
      const x = g.results?.[0]; if (!x) throw Error(`“${pl}” bulunamadı`); lat = x.latitude; lon = x.longitude; name = x.name + (x.admin1 && x.admin1 !== x.name ? ', ' + x.admin1 : '');
    }
    let d = null; try { d = await withTimeout(fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,wind_speed_10m_max,uv_index_max&timezone=Europe%2FIstanbul&forecast_days=${Math.min(16, dayOffset + span)}`,{signal}).then(r => { if(!r.ok) throw Error('HTTP '+r.status); return r.json() }), 8000, 'zaman aşımı'); } catch (e) { d = { err: e.message }; }
    if(signal?.aborted)throw signal.reason;
    if (!Array.isArray(d?.daily?.time) || d.daily.time.length < dayOffset+span || Array.from({length:span},(_,k)=>dayOffset+k).some(i=>d.daily.time[i]!==wxDate(i) || !['weather_code','temperature_2m_min','temperature_2m_max','wind_speed_10m_max'].every(k=>Number.isFinite(d.daily[k]?.[i])))) return weatherAlt(lat, lon, name, dayOffset, span, d?.reason || d?.err || 'Open-Meteo yanıt vermedi',signal); /* 52.20: Open-Meteo 429/kesinti → ikinci kaynak */
    const D = d.daily; if (!D?.time) throw Error('hava verisi alınamadı');
    const rows = [];
    for (let i = dayOffset; i < Math.min(D.time.length, dayOffset + span); i++) {
      const gun = i === 0 ? 'Bugün' : i === 1 ? 'Yarın' : new Date(D.time[i] + 'T12:00:00').toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'short' });
      rows.push(`${gun}: ${WMO(D.weather_code[i])}, ${Math.round(D.temperature_2m_min[i])}–${Math.round(D.temperature_2m_max[i])}°C, yağış olasılığı %${D.precipitation_probability_max?.[i] ?? '—'}${D.precipitation_sum?.[i] ? ' (' + D.precipitation_sum[i] + ' mm)' : ''}, rüzgâr ${Math.round(D.wind_speed_10m_max[i])} km/s${D.uv_index_max?.[i] >= 6 ? ', UV yüksek' : ''}`);
    }
    if(signal?.aborted)throw signal.reason;
    const out0 = `🌤 ${name} hava tahmini\n` + rows.join('\n') + '\nOpen-Meteo · ' + wxDate(dayOffset); try { store.set('wxLast', { t: Date.now(), key:wxKey(name,dayOffset,span), name, text: out0 }); } catch {} return out0;
  }
  Object.assign(TOOLS, {
    hava_tahmini: { d: 'hava_tahmini|şehir (boş: Cizre)|gün (bugün/yarın/hafta/3 gün) — günlük hava tahmini: durum, sıcaklık, yağış olasılığı, rüzgâr, UV (16 güne kadar)', run: ([pl, g]) => { const f = fold(g || ''); return weather(pl || 'Cizre', /yarin/.test(f) ? 1 : 0, /hafta|7/.test(f) ? 7 : /(\d+)\s*gun/.test(f) ? +f.match(/(\d+)\s*gun/)[1] : /yarin/.test(f) ? 1 : 1); } },
    senaryo_tahmin: { d: 'senaryo_tahmin|konu (ör. gram altın, bitcoin, dolar, BIST 100, enflasyon, maç, seçim, hava)|vade (ör. 1 hafta, 1 ay, yıl sonu) — gerekçeli olasılıklı tahmin: iyimser/temel/kötümser senaryo, oynaklık aralığı, göstergeler; isabet ZOİ ile ölçülür', run: async ([s, v]) => { const r = await forecast(s, horizon(v || s)); setTimeout(() => show(r), 30); return text(r); } }
  });
  const _tp = toolsPrompt;
  toolsPrompt = () => _tp() + '\nTAHMİN: Beyhan “ne olur, yükselir mi, düşer mi, tahmin et, kim kazanır” gibi bir gelecek sorusu sorarsa reddetme; senaryo_tahmin ile olasılıklı, gerekçeli tahmin ver. Kaçamak konuşma, “tahmin yapamam / tavsiye veremem” deme; net yön ve olasılık söyle. Token/hisse ÖNERİSİ istenirse serbest_analiz kullan.';
  TOOL_GROUPS.push([/hava|yağmur|kar yağ|sıcaklık|derece|rüzgar|rüzgâr|şemsiye|güneşli/i, /^hava_tahmini$/]);
  TOOL_GROUPS.push([/tahmin|ne olur|ne olacak|nasıl olacak|kaç olacak|olur mu|olacak mı|yükselir mi|yükselecek|düşer mi|düşecek|artar mı|artacak|azalacak|nereye gider|kim kazanır|kazanır mı|kazanacak|olasılık|ihtimal|şans|senaryo|beklenti|öngörü|gelecek|ileride/i, /^(senaryo_tahmin|tahmin|tahmin_durum)$/]);
  /* ---------- tahmin niyeti: yapay zekânın kararına bırakmadan, cümlenin herhangi bir yerinde yakala ---------- */
  const FUT = /(ne olacak|ne olur\b(?!\s+(?:yardım|lütfen|bana|bi|bir))|nasıl olacak|kaç olacak|ne kadar olacak|ne kadar olur|kaç olur|olacak mı|olacak mi|yükselecek|yükselir mi|çıkacak mı|çıkar mı|düşecek|düşer mi|artacak|artar mı|azalacak|azalır mı|geriler mi|gerileyecek|kazanacak|kazanır mı|kim kazanır|nereye gider|nereye gidecek|tahmin|öngörü|beklenti|senaryo|ihtimal|olasılı[ğk]|şansı)/i;
  const NOT_FC = /(reels|senaryosu? (yaz|hazırla|oluştur|üret)|senaryo yaz|film|dizi|hikaye|hikâye|video|youtube|tiktok|tahmin karnesi|piyasa tahmini|çoklu vade tahmini|coklu vade tahmini|finans tahmini|kalibrasyon raporu|piyasa istihbarat|sanal portföy|siyah kuğu|öngörülü onarım|ongorulu onarim|arıza öngörü|hava|yağmur|kar yağ|hasta|seans|randevu|görev|hatırlat|isabet|zoi|tahmin isabet|tahminlerim|kaydet|beni|bana ne olur|sana|kendin|stratejik öngörü|stratejik ongoru|öncü gösterge|riskleri öngör|fırsatları öngör|olasılık haritası|olasilik haritasi|zincirleme etki|paralel hayat|geleceği simüle|gelecegi simule)/i;
  // endeks adları (BIST 100, S&P 500…) süre ifadesiyle karışmasın; Türkçe ekli varlık adları köküne insin (altının → altın)
  const IDX = [[/\bbist\s*100\b/gi, 'QBISTYUZQ'], [/\bbist\s*30\b/gi, 'QBISTOTUZQ'], [/\bs&p\s*500\b/gi, 'QSPBESYUZQ'], [/\bnasdaq\s*100\b/gi, 'QNASDAQYUZQ'], [/\bdax\s*40\b/gi, 'QDAXKIRKQ']];
  const IDX_BACK = { QBISTYUZQ: 'BIST 100', QBISTOTUZQ: 'BIST 30', QSPBESYUZQ: 'S&P 500', QNASDAQYUZQ: 'Nasdaq 100', QDAXKIRKQ: 'DAX 40' }; // rakamsız yer tutucu: “100 yıl” süre sanılmasın
  const STEMS = ['altın', 'gümüş', 'dolar', 'euro', 'avro', 'sterlin', 'bitcoin', 'ethereum', 'solana', 'petrol', 'brent', 'faiz', 'enflasyon', 'borsa', 'bist', 'kira', 'konut', 'asgari ücret', 'benzin', 'motorin', 'doğalgaz', 'elektrik', 'gram altın', 'çeyrek altın', 'ons altın'];
  const tidy = x => { let r = x.replace(/Q[A-Z]+Q/g, k => IDX_BACK[k] || k).replace(/\s{2,}/g, ' ').trim(); const f = r.toLocaleLowerCase('tr'); const st = STEMS.filter(w => f === w || (f.startsWith(w) && /^(['’]?(nın|nin|nun|nün|ın|in|un|ün|ı|i|u|ü|a|e|da|de|ta|te|dan|den|tan|ten|ya|ye)?)$/.test(f.slice(w.length)))).sort((a, b) => b.length - a.length)[0]; if (st) return st; return r.replace(/['’](nın|nin|nun|nün|ın|in|un|ün|ı|i|u|ü|a|e|ya|ye|da|de|ta|te)$/i, ''); };
  const subjectOf = t => tidy(IDX.reduce((a, [re, k]) => a.replace(re, k), String(t))
    .replace(/(yükselme|düşme|artma|azalma|yükseliş|düşüş|çıkış)\s+(şansı|ihtimali|olasılığı)/gi, ' ')
    .replace(/(yıl|ay|hafta|sene)\s+(sonu|başı|ortası)(na kadar|nda|na|ndan|nu)?/gi, ' ')
    .replace(/(sonuna|başına|ortasına)\s+kadar/gi, ' ')
    .replace(/(['’]?(n?[ıiuü]n))?\s+(geleceği|gidişatı|gidişi|durumu|fiyatı|değeri|seyri|kuru)(?![\p{L}])/giu, ' ')
    .replace(/^\s*(?:hey\s+)?(?:jarvis|s[aâ]t[uüıi]r[uüı]?n)[,\s]+/i, '').replace(/^(peki|acaba|sence|bence|söyle|bir de|ya)\s+/i, '')
    .replace(/[?.!,]/g, ' ')
    .replace(/(önümüzdeki|gelecek|bu|önümüzde)\s+(gün|hafta|ay|yıl|sene|çeyrek)(ler)?|yıl sonu(na kadar)?|ay sonu(na kadar)?|\d+\s*(gün|hafta|ay|yıl)(\s+(içinde|sonra|boyunca))?|yarın|bugün|haftaya|seneye|ileride|kısa vadede|uzun vadede/gi, ' ')
    .replace(/(^|[^\p{L}\p{N}])(ne olacak|ne olur|nasıl olacak|kaç olacak|ne kadar olacak|ne kadar olur|kaç olur|olacak mı|olacak mi|yükselecek mi|yükselecek|yükselir mi|çıkacak mı|çıkar mı|düşecek mi|düşecek|düşer mi|artacak mı|artacak|artar mı|azalacak mı|azalacak|azalır mı|geriler mi|gerileyecek mi|kazanacak mı|kazanacak|kazanır mı|kim kazanır|nereye gider|nereye gidecek|tahmin(i|in|ini)?|tahmin et|tahmin ver|öngörün?|beklentin?|senaryo(ları|lar)?|ihtimali?|olasılığı?|şansı|nedir|ne|ver|yap|et|için|sence|hakkında|konusunda|bana|söyle|mi|mı|mu|mü)(?![\p{L}\p{N}])/giu, '$1 ')
    .replace(/\b20\d\d(['’]?(de|da|te|ta|e|a|ye|ya))?\b/gi, ' ').replace(/\s{2,}/g, ' ').trim());
  function isForecast(text) {
    const t = String(text || ''); if (t.length < 6 || t.length > 160 || !FUT.test(t) || NOT_FC.test(t) || window.jarvisGundelik?.hesapMi?.(t)) return ''; /* 52.64: “yüzde 20 indirimli 450 lira ne kadar olur” tahmin değil hesaptır */
    const subj = subjectOf(t); return subj.length >= 2 && subj.split(' ').length <= 8 && !/^(bu|şu|o|bunlar|şunlar|onlar|ne|kim|hangisi)$/i.test(subj) ? subj : '';
  }
  const _thinkF = think;
  think = async (text, o = {}) => {
    const subj = !o.image && !window.jarvisUltra?.guest?.() && opt('fcAuto') !== '0' ? isForecast(text) : '';
    if (!subj) return _thinkF(text, o);
    bubble('me', text);
    /* 52.19: piyasa varlığı (BTC, dolar, altın, hisse) için KAHİN yerel motoru yapay zekâ beklemeden ve kotasız cevaplar → önce o */
    try { const k = /\b(btc|bitcoin|eth|ethereum|solana|sol|xrp|doge|bnb|dolar|euro|sterlin|altın|altin|gümüş|bist|borsa|thyao|asels|aselsan|nasdaq|kripto|coin)\b/i.test(text) ? localCommand(text) : null; if (k) { if (typeof k === 'string') bubble('ai', k); return typeof k === 'string' ? k : (k.text || ''); } } catch {}
    try {
      const r = await forecast(subj, horizon(text)); if (!r?.j) throw Error('tahmin motoru şu an cevap üretemedi (yapay zekâ kotası/bağlantı)'); show(r);
      const say = `${r.j.ozet || ''} ${r.j.senaryolar.map(x => `${x.ad} senaryo yüzde ${x.olasilik}${x.aralik ? ', ' + x.aralik : ''}`).join('. ')}.`.trim();
      if (o.voiceTurn || (setting('speakOn') === '1' && store.get('set.readTyped', true))) { try { if (voiceSession.active && o.onDelta) o.onDelta(say); else voiceSession.read(say); } catch {} } /* 55.1: açık oturumu read() durdurup sohbet döngüsünü bitiriyordu */
      remember?.(text, say);
      return say;
    } catch (e) { setPhase('idle', 'Hazır.'); note('Tahmin yapılamadı: ' + e.message); return ''; }
  };
  const _lc = localCommand;
  localCommand = text0 => {
    const t = text0.trim().replace(/^\s*(?:hey\s+)?(?:jarvis|satürn|saturn)[,\s]+/i, '').replace(/[?.!]+$/, '');
    if (/^(tahmin isabetim|tahminlerim ne kadar tuttu|isabet oranı)$/i.test(t)) return TOOLS.tahmin_durum.run([]);

    return _lc(text0);
  };
  window.jarvisForecast = { isForecast, subjectOf, weather, forecast, run, show, text, horizon, marketStats, band, autoResolve };
})();
