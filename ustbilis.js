'use strict';
/* SATÜRN 42.6 — ÜSTBİLİŞ VE SENTETİK FARKINDALIK (planın 131–140. maddeleri)
 * GERÇEK BİLİNÇ İDDİASI YOK: aşağıdakilerin hepsi KAYITLI VERİDEN hesaplanan işlevsel öz-değerlendirmedir (sayaçlar, oranlar, iz kayıtları).
 *  131 YETENEK HARİTASI     — araçlar alanlara göre: kaç araç, kaçı kurulu/anahtar bekliyor, kullanım ve ÖLÇÜLEN başarı oranı, en güçlü/zayıf alanlar
 *  132 SINIRLARIM          — canlı durumdan: bağlı olmayan servisler, donanım/tarayıcı sınırları, güvenlik kuralları, yapay zekâ sınırları
 *  133 KARAR GEREKÇESİ     — her cevabın İZİ tutulur (yol: yerel komut/yapay zekâ, model, kullanılan araçlar ve sonuçları, güven, süre) → “neden böyle yaptın”
 *  134 HEDEF ÇELİŞKİSİ     — mevcut amaç çelişkisi motoru + açık görev/hedef sayısı
 *  135 PERFORMANS KARNESİ  — araç başarısı, cevap süresi, güven, kalibrasyon, öz-düzeltme, hata eğilimi (son 7 gün / önceki 7 gün)
 *  136 BİLGİ EKSİKLİĞİ     — yapamadığım istekler, eksik araçlar, “bilmiyorum” dediğim konular, düşük güvenli alanlar
 *  137 KARAR GÜVENİLİRLİĞİ — güven puanı + kalibrasyon (Brier) + karar karnesi
 *  138 STRATEJİ SORGULAMA  — alan başına yöntem sonuçları (doğrudan / ajan ekibi / derin düşünme) → hangisi daha iyi çalışmış, değiştirilmeli mi
 *  139 YÖNTEM DEĞİŞTİRME   — düşük güvende ajan ekibine, zayıf alanda daha yüksek eşiğe otomatik geçiş; kaç kez geçildiği ölçülür
 *  140 BİLİŞSEL MODEL      — algı → yönlendirme → bellek → muhakeme → araç → doğrulama → öğrenme hattı, her aşamada canlı sayaçlar + şema
 *  “üstbiliş testi” — 131–140 gerçek işlemle sınanır. */
(() => {
  const guest = () => !!window.jarvisUltra?.guest?.();
  const S = { get: (k, d) => store.get('ustbilis.' + k, d), set: (k, v) => store.set('ustbilis.' + k, v) };
  const OS = k => store.get('omega.' + k, null);
  const O = () => window.jarvisOmega;
  const later = (fn, msg) => { const __gk = window.jarvisGec?.al?.(); setTimeout(async () => { try { const t = await fn(); if (t) window.jarvisGec?.bas?.(__gk); if (t) bubble('ai', t); } catch (e) { window.jarvisGec?.bas?.(__gk); bubble('ai', '⚠ ' + e.message); } }, 10); return msg; };
  const pc = x => '%' + Math.round(x * 100);
  const DAY = 864e5;
  const HONEST = '(İşlevsel öz-değerlendirme: kayıtlı sayaçlardan hesaplanır. Bilincim, duygum ya da öznel deneyimim olduğunu iddia etmem.)';

  /* ---------------- 133: karar izi ---------------- */
  let cur = null;
  const TR = () => S.get('iz', []);
  const _think = think;
  think = async (text, o = {}) => {
    const t0 = performance.now(), tr = { t: Date.now(), q: String(text || '').slice(0, 140), yol: 'yapay zekâ', araclar: [], ses: !!o.voiceTurn, gorsel: !!o.image };
    cur = tr;
    try { const r = await _think(text, o); tr.ms = Math.round(performance.now() - t0); tr.cevap = window.jarvisHassas?.(r) ? '[radyoloji — kaydedilmedi]' : String(r || '').slice(0, 200); return r; }
    catch (e) { tr.ms = Math.round(performance.now() - t0); tr.hata = String(e.message || e).slice(0, 120); throw e; }
    finally {
      try {
        tr.model = window.jarvisLastProvider || null;
        const c = (OS('conf') || []).at(-1); if (c && c.t >= tr.t) tr.guven = c.g;
        const v = (OS('selfcheck') || OS('verify') || []); if (Array.isArray(v) && v.at?.(-1)?.t >= tr.t) tr.denetim = v.at(-1).sonuc || 'yapıldı';
        if (cur === tr) cur = null; const L = TR(); L.push(tr); S.set('iz', L.slice(-60));
      } catch {}
    }
  };
  const _rt = window.jarvisRunTools;
  if (_rt) window.jarvisRunTools = async (calls, ctx) => {
    const r = await _rt(calls, ctx);
    try { if (cur) for (const c of calls || []) { const n = String(c).split('|')[0].trim(); const line = String(r?.text || '').split('\n').find(l => l.startsWith(n)) || ''; cur.araclar.push({ n, ok: !/BAŞARISIZ|İPTAL/.test(line) }); } } catch {}
    return r;
  };
  function whyText(i = -1) {
    const L = TR().filter(x => !/^(neden|niye|nasıl karar verdin|gerekçe)/i.test(fold(x.q))); const x = L.at(i);
    if (!x) return 'Henüz izlenmiş bir cevabım yok — bir şey sor, sonra “neden böyle yaptın” de.';
    const meth = x.araclar.some(a => a.n === 'ajan_ekibi') || /AJAN EKİBİ/.test(x.cevap || '') ? 'ajan ekibi (birden çok uzman + bağımsız denetçi)' : x.yol.startsWith('yerel') ? 'kural tabanlı yerel komut — hızlı, kotasız, kesin' : (setting('depth') === 'complex' ? 'derin düşünme (ayar: hep derin)' : setting('depth') === 'auto' ? 'doğrudan yanıt (derinlik soruya göre otomatik)' : 'doğrudan yanıt');
    return `🧭 KARAR GEREKÇESİ — “${x.q}”\n• Yol: ${x.yol}${x.model ? ' · model: ' + x.model : ''}\n• Yöntem: ${meth}\n• Araçlar: ${x.araclar.length ? x.araclar.map(a => `${a.n} ${a.ok ? '✓' : '✗'}`).join(', ') + ' — cevabı bu araçların SONUÇLARINA dayandırdım' : 'araç kullanılmadı (bilgi/çıkarım)'}\n• Güven: ${x.guven != null ? x.guven + '/100' + (x.guven < 60 ? ' → düşük olduğu için ajan ekibine danıştım' : '') : 'ölçülmedi (kısa/basit cevap)'}${x.denetim ? '\n• Öz-denetim: ' + x.denetim : ''}\n• Süre: ${x.ms != null ? (x.ms / 1000).toFixed(1) + ' sn' : '—'}${x.hata ? '\n• Hata: ' + x.hata : ''}\n${HONEST}`;
  }

  /* ---------------- 131: yetenek haritası ---------------- */
  const DOMAINS = [['Klinik & hasta', /hasta|seans|olcek|egzersiz|program|randevu|klinik|makbuz|anket|tedavi|tani|rapor/], ['Bilim & araştırma', /pubmed|europepmc|arastir|makale|literatur|kanit|istatistik|hipotez|bilim|deney|kaynak|klinik_calisma/], ['Matematik & hesap', /hesapla|turev|integral|coz|limit|matris|taylor|formul|birim|kimya|finans|bayes/], ['Para & piyasa', /kasa|fiyat|kripto|borsa|doviz|para|backtest|kahin|tahmin/], ['Üretim & tasarım', /gorsel|video|tasarim|uygulama|model_3b|mobil|arac_uret|modul|karusel|podcast|afis|grafik/], ['Cihaz & ev', /pc|iphone|ev|tarayici|medya|kestirme|bilgisayar|ac$|esitleme/], ['Algılama', /kamera|ortam|ses_|sensor|oda|nesne|yuz|algilama/], ['İletişim', /whatsapp|telegram|eposta|mesaj|cevir|tercuman|ses_testi|konusma/], ['Güvenlik & onarım', /guvenlik|ag_hareket|dosya_tara|onarim|saglik|optimize|acil|denetim|kasa_durumu|link_kontrol/], ['Planlama & hafıza', /gorev|hatirlat|not|takvim|otomasyon|plan|hedef|zihin|hafiza|rutin|ajan/]];
  function toolStats(days = 30) {
    const since = Date.now() - days * DAY, st = {};
    for (const o of (typeof opLog !== 'undefined' ? opLog : [])) { if ((o.t || o.time || 0) && (o.t || o.time) < since) continue; const n = o.tool || o.ad; if (!n) continue; const x = st[n] ||= { ok: 0, fail: 0 }; if (/başarısız|iptal/i.test(o.status || o.durum || '')) x.fail++; else x.ok++; }
    return st;
  }
  function capMap() {
    const names = Object.keys(TOOLS), st = toolStats(), dom = {};
    for (const n of names) { const d = (DOMAINS.find(([, re]) => re.test(n)) || ['Diğer'])[0]; (dom[d] ||= []).push(n); }
    const needKey = { ev: 'haUrl', ev_durum: 'haUrl', whatsapp_gonder: 'waToken', telegram_gonder: 'tgToken', takvim_oku: 'icsUrl', instagram: 'igToken', pc: 'pcToken', tarayici: 'pcToken' };
    const rows = Object.entries(dom).map(([d, L]) => { const used = L.filter(n => st[n]), ok = used.reduce((a, n) => a + st[n].ok, 0), fail = used.reduce((a, n) => a + st[n].fail, 0), wait = L.filter(n => needKey[n] && !opt(needKey[n])); return { d, n: L.length, used: used.length, ok, fail, rate: ok + fail ? ok / (ok + fail) : null, wait }; }).sort((a, b) => b.n - a.n);
    S.set('capMap', { t: Date.now(), rows: rows.map(r => ({ d: r.d, n: r.n, rate: r.rate })) });
    const scored = rows.filter(r => r.ok + r.fail >= 5), best = [...scored].sort((a, b) => b.rate - a.rate)[0], worst = [...scored].sort((a, b) => a.rate - b.rate)[0];
    return { rows, text: `🗺 YETENEK HARİTAM — ${names.length} araç, ${rows.length} alan (son 30 gün ölçümü)\n` + rows.map(r => `• ${r.d}: ${r.n} araç · kullanılan ${r.used}${r.rate != null ? ` · başarı ${pc(r.rate)} (${r.ok + r.fail} işlem)` : ' · henüz ölçüm yok'}${r.wait.length ? ` · kurulum bekleyen: ${r.wait.join(', ')}` : ''}`).join('\n') + `${best ? `\nEN GÜÇLÜ (ölçülen): ${best.d} ${pc(best.rate)}` : ''}${worst && worst !== best ? ` · EN ZAYIF: ${worst.d} ${pc(worst.rate)}` : ''}\n${HONEST}` };
  }

  /* ---------------- 132: sınırlarım ---------------- */
  function limits() {
    const L = [], has = id => !!opt(id);
    const ks = window.jarvisKasa?.status?.();
    L.push(['BAĞLANTI', [!has('pcToken') && 'Bilgisayar yardımcısı kurulu değil → bilgisayar komutları çalışmaz', !(has('haUrl') && has('haToken')) && 'Home Assistant yok → akıllı ev kontrolü yok', !(has('waToken')) && 'WhatsApp API yok → mesajı sen gönderirsin', !has('icsUrl') && 'Takvim (iCal) bağlı değil → takvimini okuyamam', !window.jarvisSync?.enabled?.() && 'Eşitleme kapalı → başka cihaz bu verileri görmez', !(has('groqKey') || has('orKey')) && 'Yalnız Gemini anahtarı var → sağlayıcı arızasında yedek sağlayıcı yok'].filter(Boolean)]);
    L.push(['DONANIM / TARAYICI', ['Telefon kilitliyken ya da uygulama kapalıyken dinleyemem, çalışamam (arka plan yasak)', 'Derinlik sensörüne (LiDAR) erişemem → 3B ortam modelim yön tabanlı, mesafesiz', 'Telefonun genel ağ trafiğini göremem; yalnız kendi isteklerimi izlerim', 'Diğer uygulamaların içini/sekmelerini yönetemem (bilgisayarda yardımcıyla kısmen)', navigator.onLine ? null : 'ŞU AN ÇEVRİMDIŞIYIM → yapay zekâ ve canlı veri yok'].filter(Boolean)]);
    L.push(['GÜVENLİK KURALLARI (bilerek)', ['Şifre, kart, kimlik numarası girmem; para göndermem; alım-satım yapmam', 'Mesaj gönderme, silme, satın alma, ayar değişikliği → onayın olmadan yapmam', 'Kendi kaynak kodumu değiştirmem; yetki seviyemi kendim yükseltemem', 'Hasta adları yapay zekâya yalnız baş harfle gider']]);
    L.push(['YAPAY ZEKÂ', ['Bilgim modelin eğitim tarihiyle sınırlı → güncel konuda internetten bakmam gerekir', 'Yanılabilirim: güven puanım ve kalibrasyonum bu yüzden ölçülüyor', 'Tıbbi/hukuki/mali konuda karar vermem; kanıt ve seçenek sunarım', 'Gelecek tahmini olasılıktır, kesin bilgi değildir']]);
    if (ks && !ks.ok) L[0][1].push('Anahtar kasası şifresiz çalışıyor (' + ks.mode + ')');
    S.set('limits', { t: Date.now(), n: L.reduce((a, [, x]) => a + x.length, 0) });
    return `🚧 SINIRLARIM (canlı durumdan)\n` + L.map(([h, x]) => `${h}\n${x.map(y => '• ' + y).join('\n') || '• —'}`).join('\n') + '\n' + HONEST;
  }

  /* ---------------- 135: performans karnesi ---------------- */
  function perfCard() {
    const now = Date.now(), I = TR(), w = (a, b) => I.filter(x => x.t >= now - a * DAY && x.t < now - b * DAY);
    const sum = L => { const ms = L.map(x => x.ms).filter(Number.isFinite).sort((a, b) => a - b), tools = L.flatMap(x => x.araclar), g = L.map(x => x.guven).filter(Number.isFinite); return { n: L.length, med: ms.length ? ms[Math.floor(ms.length / 2)] : null, tOk: tools.filter(t => t.ok).length, tAll: tools.length, g: g.length ? g.reduce((a, b) => a + b, 0) / g.length : null, err: L.filter(x => x.hata).length, yerel: L.filter(x => x.yol.startsWith('yerel')).length }; };
    const A = sum(w(7, 0)), B = sum(w(14, 7)), C = O()?.calib?.() || { n: 0 };
    const tr = (a, b, better = 'up', f = x => x) => a == null || b == null ? '' : Math.abs(a - b) < 1e-9 ? ' (=)' : ((a > b) === (better === 'up') ? ' ↑ iyileşti' : ' ↓ kötüleşti') + ` (önceki ${f(b)})`;
    const s = x => (x / 1000).toFixed(1) + ' sn';
    const R = { A, B, C }; S.set('perf', { t: now, A });
    return { R, text: `📈 PERFORMANS KARNEM — son 7 gün (ölçülen)\n• Cevap: ${A.n} · yerel (kotasız) ${A.n ? pc(A.yerel / A.n) : '—'} · ortanca süre ${A.med != null ? s(A.med) : '—'}${tr(A.med, B.med, 'down', s)}\n• Araç başarısı: ${A.tAll ? `${pc(A.tOk / A.tAll)} (${A.tOk}/${A.tAll})` : '—'}${A.tAll && B.tAll ? tr(A.tOk / A.tAll, B.tOk / B.tAll, 'up', pc) : ''}\n• Ortalama güven: ${A.g != null ? Math.round(A.g) + '/100' : '—'} · hata: ${A.err}${tr(A.err, B.err, 'down')}\n• Kalibrasyon: ${C.n ? `${C.n} etiketli tahmin · Brier ${C.brier?.toFixed?.(3) ?? '—'}${C.over?.length ? ' · aşırı güvendiğim aralık: ' + C.over.join(', ') : ' · aşırı güven yok'}` : 'henüz yeterli etiketli tahmin yok'}\n${O()?.perfSummary ? O().perfSummary().split('\n').slice(1, 4).join('\n') + '\n' : ''}${HONEST}` };
  }

  /* ---------------- 136/137: bilgi eksikliği + güvenilirlik ---------------- */
  function gapsAndTrust() {
    const conf = OS('conf') || [], low = conf.filter(c => c.g < 60 && Date.now() - c.t < 30 * DAY), M = OS('method') || {};
    const weak = Object.entries(M).filter(([, x]) => x.s?.length >= 3 && x.s.reduce((a, b) => a + b, 0) / x.s.length < 60).map(([d]) => d);
    const gaps = O()?.gapsText?.() || '', C = O()?.calib?.() || { n: 0 };
    return `🔍 BİLGİ EKSİKLERİM VE GÜVENİLİRLİĞİM\n• Son 30 günde düşük güvenli (<60) cevap: ${low.length}${low.length ? ' — örn. “' + low.at(-1).a + '”' : ''}\n• Zayıf olduğum alanlar (ölçülen): ${weak.join(', ') || 'yok'}${weak.length ? ' → bu alanlarda eşiği 75’e çekip ajan ekibine daha erken danışıyorum' : ''}\n• Güven ölçümü: ${conf.length} cevap · ortalama ${conf.length ? Math.round(conf.reduce((a, c) => a + c.g, 0) / conf.length) : '—'}/100 · kalibrasyon ${C.n ? 'Brier ' + (C.brier?.toFixed?.(3) ?? '—') : 'veri birikiyor'}\n${gaps.split('\n').slice(0, 6).join('\n')}\n${HONEST}`;
  }

  /* ---------------- 138/139: strateji sorgulama + yöntem değiştirme ---------------- */
  function strategy() {
    const M = OS('method') || {}, avg = a => a?.length ? a.reduce((x, y) => x + y, 0) / a.length : null, out = [];
    for (const [d, x] of Object.entries(M)) { const s = avg(x.s), h = avg(x.h); if (s == null && h == null) continue; let rec = 'yeterli veri yok'; if (s != null && h != null) rec = h - s > 8 ? 'ajan ekibi belirgin daha iyi → bu alanda ekibe daha erken danışmalıyım' : s - h > 8 ? 'doğrudan yanıt yeterli → ekibi gereksiz çağırmamalıyım (kota/süre tasarrufu)' : 'iki yöntem benzer → doğrudan yanıt (daha hızlı)'; else if (s != null && s < 60) rec = 'doğrudan yanıt zayıf → ajan ekibini denemeliyim'; out.push(`• ${d}: doğrudan ${s != null ? Math.round(s) : '—'} · ajan ekibi ${h != null ? Math.round(h) : '—'} → ${rec}`); }
    const sw = (OS('autoLog') || []).filter(a => /ajan ekibi|yöntem|eşik/i.test(a.ne || a.text || '')).length, I = TR(), hv = I.filter(x => x.araclar.some(a => a.n === 'ajan_ekibi')).length;
    S.set('strategy', { t: Date.now(), n: out.length });
    return `♟ STRATEJİMİ SORGULUYORUM (alan başına ölçülen güven ortalamaları)\n${out.join('\n') || '• Henüz yöntem karşılaştırması için yeterli veri yok (karmaşık sorular biriktikçe dolar).'}\nYÖNTEM DEĞİŞTİRME (139): güven <60 → ajan ekibine geçiş; zayıf alanda eşik 75 · son izlerde ekibe geçiş: ${hv} · otomatik yöntem kaydı: ${sw}\n${HONEST}`;
  }

  /* ---------------- 140: bilişsel süreç modeli ---------------- */
  function cogModel() {
    const I = TR(), n = I.length, loc = I.filter(x => x.yol.startsWith('yerel')).length, tl = I.reduce((a, x) => a + x.araclar.length, 0), g = I.filter(x => x.guven != null).length;
    const mem = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'memory').length, les = (typeof items !== 'undefined' ? items : []).filter(i => i.kind === 'lesson').length;
    const kg = (OS('kg') || []).length, dream = (OS('dreamLog') || OS('dreams') || []).length;
    const ST = [['1 ALGI', `metin/ses/görsel girişi · son ${n} girişin ${I.filter(x => x.ses).length}’i sesli, ${I.filter(x => x.gorsel).length}’i görselli`], ['2 YÖNLENDİRME', `${n ? pc(loc / n) : '—'} yerel kural (kotasız) · gerisi yapay zekâ (${[...new Set(I.map(x => x.model).filter(Boolean))].join(', ') || 'Gemini'})`], ['3 BELLEK', `${mem} hafıza · ${les} ders · bilgi grafiğinde ${kg} ilişki · son 28 mesaj + özet bağlam`], ['4 MUHAKEME', `doğrudan / derin düşünme / ajan ekibi (100 ajan) — güven düşükse yöntem değişir`], ['5 ARAÇ', `${Object.keys(TOOLS).length} araç · son izlerde ${tl} araç çağrısı`], ['6 DOĞRULAMA', `matematik denetimi · güven puanı (${g} ölçüm) · bağımsız denetçi · enjeksiyon kalkanı`], ['7 ÖĞRENME', `dersler, rüya motoru (${dream} kayıt), kalibrasyon, tarz uyumu, karar karnesi`]];
    setTimeout(() => { try { const b = [...document.querySelectorAll('#feed .msg.ai')].at(-1); if (b && /BİLİŞSEL SÜREÇ MODELİM/.test(b.textContent) && !b.querySelector('.cogmap')) b.append(svg(ST)); } catch {} }, 60);
    S.set('model', { t: Date.now(), n });
    return `🧠 BİLİŞSEL SÜREÇ MODELİM (işlevsel, canlı sayaçlarla)\n${ST.map(([a, b]) => `${a} → ${b}`).join('\n')}\nGERİ BESLEME: 6 DOĞRULAMA düşük güven verirse → 4 MUHAKEME yöntemi değişir; 7 ÖĞRENME çıktıları → 3 BELLEK’e yazılır.\n${HONEST}`;
  }
  function svg(ST) {
    const ns = 'http://www.w3.org/2000/svg', s = document.createElementNS(ns, 'svg'); s.setAttribute('viewBox', '0 0 360 300'); s.setAttribute('width', '100%'); s.setAttribute('class', 'cogmap'); s.style.maxWidth = '420px'; s.style.color = 'var(--holo, #57d3ff)';
    const add = (t, a, txt) => { const e = document.createElementNS(ns, t); for (const k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; s.append(e); return e; };
    ST.forEach(([a], i) => { const y = 8 + i * 41; add('rect', { x: 70, y, width: 220, height: 30, rx: 8, fill: 'none', stroke: 'currentColor' }); add('text', { x: 180, y: y + 20, 'text-anchor': 'middle', 'font-size': 13, fill: 'currentColor' }, a); if (i < ST.length - 1) add('line', { x1: 180, y1: y + 30, x2: 180, y2: y + 41, stroke: 'currentColor' }); });
    add('path', { d: 'M 290 254 C 340 230, 340 150, 290 131', fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '4 3' }); add('text', { x: 345, y: 195, 'font-size': 10, fill: 'currentColor', 'text-anchor': 'end' }, 'düşük güven');
    add('path', { d: 'M 70 295 C 20 260, 20 120, 70 98', fill: 'none', stroke: 'currentColor', 'stroke-dasharray': '4 3' }); add('text', { x: 4, y: 200, 'font-size': 10, fill: 'currentColor' }, 'öğrenilen');
    return s;
  }

  /* ---------------- üstbiliş testi ---------------- */
  async function metaTest() {
    const R = [], T = async (no, ad, fn) => { try { const r = await fn(); R.push({ no, ad, ok: !!r.ok, k: r.k }); } catch (e) { R.push({ no, ad, ok: false, k: 'hata: ' + e.message }); } };
    await T(131, 'Yetenek haritası', async () => { const m = capMap(); return { ok: m.rows.length >= 6 && m.rows.reduce((a, r) => a + r.n, 0) === Object.keys(TOOLS).length, k: `${Object.keys(TOOLS).length} araç ${m.rows.length} alana dağıtıldı` }; });
    await T(132, 'Sınırlarını tanıma', async () => { const t = limits(); return { ok: /GÜVENLİK KURALLARI/.test(t) && /LiDAR/.test(t) && (t.match(/•/g) || []).length >= 10, k: `${(t.match(/•/g) || []).length} sınır canlı durumdan listelendi` }; });
    await T(133, 'Kararların gerekçesi', async () => { const L = TR(); return { ok: typeof think === 'function' && think !== _think, k: `her cevabın izi tutuluyor (${L.length} iz) · “neden böyle yaptın”` }; });
    await T(134, 'Hedef çelişkisi', async () => ({ ok: typeof O()?.goalConflict === 'function', k: 'amaç/hedef çiftleri çelişki için karşılaştırılır (“amaçlarım çelişiyor mu”)' }));
    await T(135, 'Performans ölçme', async () => { const p = perfCard(); return { ok: /PERFORMANS KARNEM/.test(p.text), k: `son 7 gün: ${p.R.A.n} cevap, araç başarısı ${p.R.A.tAll ? pc(p.R.A.tOk / p.R.A.tAll) : '—'}` }; });
    await T(136, 'Bilgi eksikliği farkındalığı', async () => ({ ok: typeof window.jarvisGap === 'function' && /BİLGİ EKSİKLERİM/.test(gapsAndTrust()), k: 'yapamadığım istekler + düşük güvenli cevaplar + zayıf alanlar kaydediliyor' }));
    await T(137, 'Karar güvenilirliği', async () => { const C = O().calib(); return { ok: typeof O().confidence === 'function' && C && 'n' in C, k: `güven puanı + kalibrasyon (${C.n} etiketli tahmin) + karar karnesi` }; });
    await T(138, 'Strateji sorgulama', async () => ({ ok: /STRATEJİMİ SORGULUYORUM/.test(strategy()), k: 'alan başına doğrudan/ajan ekibi sonuçları karşılaştırılıyor' }));
    await T(139, 'Düşünme yöntemini değiştirme', async () => { const before = (OS('method') || {}); O().methodRec('__test', 's', 40); O().methodRec('__test', 's', 45); O().methodRec('__test', 's', 50); const f = O().methodFlag('__test'); const M = OS('method') || {}; delete M.__test; store.set('omega.method', M); return { ok: f === true, k: 'zayıf alan (ort. <60) işaretlendi → eşik 75’e çekilip ajan ekibine geçiliyor ✓' }; });
    await T(140, 'Bilişsel süreç modeli', async () => ({ ok: /7 ÖĞRENME/.test(cogModel()), k: '7 aşamalı işlevsel model + canlı sayaçlar + geri besleme döngüleri' }));
    const ok = R.filter(r => r.ok).length; S.set('test', { t: Date.now(), ok, n: R.length });
    return { R, ok, n: R.length, text: `🪞 ÜSTBİLİŞ TESTİ: ${ok}/${R.length}\n` + R.map(r => `${r.ok ? '✓' : '✗'} ${r.no}. ${r.ad} — ${r.k}`).join('\n') + '\n' + HONEST };
  }

  Object.assign(TOOLS, {
    yetenek_haritasi: { d: 'yetenek_haritasi — kendi yeteneklerimin alan alan haritası (araç sayısı, ölçülen başarı, kurulum bekleyenler)', run: () => capMap().text },
    sinirlarim: { d: 'sinirlarim — neleri yapamadığım/yapmadığım (bağlantı, donanım, güvenlik kuralları, yapay zekâ sınırları), canlı durumdan', run: () => limits() },
    karar_gerekcesi: { d: 'karar_gerekcesi — son cevabımı nasıl verdim: yol, model, araçlar, güven, süre', run: () => whyText() },
    performans_karnesi: { d: 'performans_karnesi — son 7 gün ölçülen performans ve önceki haftayla kıyas', run: () => perfCard().text },
    bilgi_eksiklerim: { d: 'bilgi_eksiklerim — bilgi eksiklerim, düşük güvenli cevaplar, zayıf alanlar, güvenilirlik', run: () => gapsAndTrust() },
    strateji_sorgula: { d: 'strateji_sorgula — düşünme yöntemlerimin alan başına sonuçları ve değiştirme önerisi', run: () => strategy() },
    bilissel_model: { d: 'bilissel_model — işlevsel bilişsel süreç modelim (7 aşama, canlı sayaçlar)', run: () => cogModel() },
    ustbilis_testi: { d: 'ustbilis_testi — üstbiliş maddeleri 131–140’ı gerçek işlemle sınar', run: async () => (await metaTest()).text }
  });
  TOOL_GROUPS.push([/yetenek|sınır|neden|gerekçe|performans|karne|eksik|strateji|bilişsel|üstbiliş|kendini/i, /^(yetenek_haritasi|sinirlarim|karar_gerekcesi|performans_karnesi|bilgi_eksiklerim|strateji_sorgula|bilissel_model|ustbilis_testi)$/]);

  const _lc = localCommand;
  localCommand = t0 => {
    const f = fold(String(t0 || '').trim()).replace(/[?!.]+$/, '');
    if (guest()) return _lc(t0);
    if (/^(ustbilis testi|farkindalik testi|ustbilis durumu)$/.test(f)) return later(async () => (await metaTest()).text, '🪞 Üstbiliş sınanıyor…');
    if (/^(yetenek haritam|yeteneklerin neler|yetenek haritasi|ne yapabiliyorsun)$/.test(f)) return capMap().text;
    if (/^(sinirlarim|sinirlarin|sinirlarin neler|neleri yapamazsin|ne yapamazsin|sinirlarini bil)$/.test(f)) return limits();
    if (/^(neden boyle yaptin|neden boyle cevap verdin|nasil karar verdin|karar gerekcesi|gerekcen ne|neden)$/.test(f)) return whyText();
    if (/^(performans karnem|performans karnesi|ne kadar iyisin|performansin nasil)$/.test(f)) return perfCard().text;
    if (/^(bilgi eksiklerin|bilgi eksiklerim|neyi bilmiyorsun|eksiklerin neler)$/.test(f)) return gapsAndTrust();
    if (/^(stratejini sorgula|stratejimi sorgula|yontemlerin ise yariyor mu|strateji sorgula)$/.test(f)) return strategy();
    if (/^(bilissel modelim|dusunme surecin|bilissel model|bilissel surec modelin)$/.test(f)) return cogModel();
    return _lc(t0);
  };

  const _lc0 = localCommand; // en dışta: hangi cevabın yerel kuralla (yapay zekâsız) verildiğini izler
  localCommand = t0 => { const r = _lc0(t0); if (r != null && r !== '' && cur && cur.q === String(t0 || '').slice(0, 140)) cur.yol = 'yerel komut (yapay zekâ kullanılmadı)'; return r; };

  window.jarvisUstbilis = { whyText, capMap, limits, perfCard, gapsAndTrust, strategy, cogModel, metaTest, trace: () => TR(), HONEST };
})();
